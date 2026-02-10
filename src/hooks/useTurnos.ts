import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuthContext } from '@/contexts/AuthContext';
import pb from '@/lib/pocketbase';
import { toast } from '@/hooks/use-toast';
import type { Turno, TurnoAtivo, DadosDiarios, Gasto } from '@/types';
import type { RecordModel } from 'pocketbase';

export interface WeeklyChartData {
  dia: string;
  ganhos: number;
  gastos: number;
}

function getDataAtual(): string {
  return new Date().toISOString().split('T')[0];
}

function getHoraAtual(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function parseIniciadoEm(record: RecordModel): number {
  try {
    // Try PocketBase 'created' field first (ISO 8601)
    if (record.created) {
      const created = new Date(record.created);
      if (!isNaN(created.getTime())) return created.getTime();
    }
    // Try the 'data' field
    if (record.data) {
      const d = new Date(record.data);
      if (!isNaN(d.getTime())) return d.getTime();
    }
    // Try hora_inicio as time-only "HH:MM" (build a date from today)
    if (record.hora_inicio) {
      const [h, m] = record.hora_inicio.split(':').map(Number);
      if (!isNaN(h) && !isNaN(m)) {
        const today = new Date();
        today.setHours(h, m, 0, 0);
        return today.getTime();
      }
    }
  } catch { /* fallback */ }
  return Date.now();
}

function extractTime(value: string | undefined | null): string | null {
  if (!value) return null;
  try {
    // If it's already "HH:MM" format
    if (/^\d{2}:\d{2}$/.test(value)) return value;
    // Try parsing as ISO date
    const d = new Date(value);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
  } catch { /* ignore */ }
  return null;
}

function formatTimeFromRecord(record: RecordModel, field: 'inicio' | 'fim' = 'inicio'): string {
  if (field === 'inicio') {
    return extractTime(record.hora_inicio) || extractTime(record.created) || '--:--';
  } else {
    return extractTime(record.hora_fim)
      || (record.status === 'finalizado' ? (extractTime(record.updated) || '--:--') : '--:--');
  }
}

function mapToTurno(record: RecordModel): Turno {
  const dataStr = record.data ? record.data.split('T')[0] || record.data.split(' ')[0] : '';
  return {
    id: record.id,
    data: dataStr,
    hora_inicio: formatTimeFromRecord(record, 'inicio'),
    hora_fim: formatTimeFromRecord(record, 'fim') !== '--:--' ? formatTimeFromRecord(record, 'fim') : undefined,
    km_inicial: Number(record.km_inicial) || 0,
    km_final: record.km_final != null ? Number(record.km_final) : undefined,
    ganho_bruto: record.ganho_bruto != null ? Number(record.ganho_bruto) : undefined,
    status: (record.status === 'encerrado' || record.status === 'finalizado') ? 'finalizado' : 'ativo',
  };
}

function mapToGasto(record: RecordModel): Gasto {
  return {
    id: record.id,
    data: record.data ? record.data.split('T')[0] : '',
    tipo: (record.categoria as Gasto['tipo']) || 'outros',
    valor: Number(record.valor) || 0,
    descricao: record.descricao || '',
  };
}

export function useTurnos() {
  const { user, updateProfile } = useAuthContext();
  const [turnoAtivo, setTurnoAtivo] = useState<TurnoAtivo | null>(null);
  const [turnosHoje, setTurnosHoje] = useState<Turno[]>([]);
  const [gastosHoje, setGastosHoje] = useState<Gasto[]>([]);
  const [ganhosExtraHoje, setGanhosExtraHoje] = useState<number>(0);
  const [dadosSemana, setDadosSemana] = useState<WeeklyChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Auto-fix stale turnos: fix status AND missing hora_fim
  const fixStaleTurnos = useCallback(async () => {
    if (!user) return;
    try {
      // Fix turnos still 'ativo' but with data filled
      const stale = await pb.collection('turnos').getList(1, 100, {
        filter: `user = "${user.id}" && status = "ativo" && (km_final > 0 || ganho_bruto > 0)`,
      });
      for (const record of stale.items) {
        await pb.collection('turnos').update(record.id, {
          status: 'finalizado',
          hora_fim: record.hora_fim || new Date().toISOString(),
        });
      }

      const total = stale.items.length;
      if (total > 0) {
        console.log(`Corrigidos ${total} turnos pendentes.`);
      }
    } catch (error) {
      console.error('Erro ao corrigir turnos pendentes:', error);
    }
  }, [user]);

  const fetchData = useCallback(async () => {
    if (!user) { setIsLoading(false); return; }

    try {
      // Fix stale turnos before fetching
      await fixStaleTurnos();

      const hoje = getDataAtual();

      const [turnosResult, ativoResult, gastosResult, ganhosResult] = await Promise.all([
        pb.collection('turnos').getList(1, 50, {
          filter: `user = "${user.id}" && data ~ "${hoje}"`,
        }),
        pb.collection('turnos').getList(1, 1, {
          filter: `user = "${user.id}" && status = "ativo"`,
        }),
        pb.collection('gastos_ganhos').getList(1, 100, {
          filter: `user = "${user.id}" && data ~ "${hoje}" && tipo = "gasto"`,
        }),
        pb.collection('gastos_ganhos').getList(1, 100, {
          filter: `user = "${user.id}" && data ~ "${hoje}" && tipo = "ganho"`,
        }),
      ]);

      setTurnosHoje(turnosResult.items.map(mapToTurno));

      if (ativoResult.items.length > 0) {
        const rawRecord = ativoResult.items[0];
        const rec = mapToTurno(rawRecord);
        setTurnoAtivo({
          turno: rec,
          iniciadoEm: parseIniciadoEm(rawRecord),
        });
      } else {
        setTurnoAtivo(null);
      }

      setGastosHoje(gastosResult.items.map(mapToGasto));
      setGanhosExtraHoje(
        ganhosResult.items.reduce((sum, g) => sum + (Number(g.valor) || 0), 0)
      );

      // Weekly chart data
      const inicioSemana = new Date();
      inicioSemana.setDate(inicioSemana.getDate() - 6);
      const inicioStr = inicioSemana.toISOString().split('T')[0] + ' 00:00:00';

      const [turnosSemana, gastosSemana, ganhosSemana] = await Promise.all([
        pb.collection('turnos').getList(1, 200, {
          filter: `user = "${user.id}" && data >= "${inicioStr}" && status = "finalizado"`,
        }),
        pb.collection('gastos_ganhos').getList(1, 200, {
          filter: `user = "${user.id}" && data >= "${inicioStr}" && tipo = "gasto"`,
        }),
        pb.collection('gastos_ganhos').getList(1, 200, {
          filter: `user = "${user.id}" && data >= "${inicioStr}" && tipo = "ganho"`,
        }),
      ]);

      const diasNomes = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      const chartData: WeeklyChartData[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const diaNome = diasNomes[d.getDay()];

        const ganhosTurnos = turnosSemana.items
          .filter(t => (t.data as string).startsWith(dateStr))
          .reduce((sum, t) => sum + (Number(t.ganho_bruto) || 0), 0);
        const ganhosExtras = ganhosSemana.items
          .filter(g => (g.data as string).startsWith(dateStr))
          .reduce((sum, g) => sum + (Number(g.valor) || 0), 0);
        const gastosDia = gastosSemana.items
          .filter(g => (g.data as string).startsWith(dateStr))
          .reduce((sum, g) => sum + (Number(g.valor) || 0), 0);

        chartData.push({ dia: diaNome, ganhos: ganhosTurnos + ganhosExtras, gastos: gastosDia });
      }
      setDadosSemana(chartData);
    } catch (error) {
      console.error('Erro ao carregar turnos:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, fixStaleTurnos]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const iniciarTurno = useCallback(async (kmInicial: number) => {
    if (!user) return;
    try {
      // Block if there's already an active turno
      const existing = await pb.collection('turnos').getList(1, 1, {
        filter: `user = "${user.id}" && status = "ativo"`,
      });
      if (existing.items.length > 0) {
        toast({ title: 'Atenção', description: 'Você já possui um turno ativo. Encerre-o antes de iniciar outro.', variant: 'destructive' });
        return;
      }

      await pb.collection('turnos').create({
        user: user.id,
        data: new Date().toISOString(),
        hora_inicio: new Date().toISOString(),
        km_inicial: kmInicial,
        status: 'ativo',
      });
      await updateProfile({ km_atual: kmInicial });
      toast({ title: 'Turno iniciado!', description: `KM inicial: ${kmInicial.toLocaleString('pt-BR')}` });
      await fetchData();
    } catch (error) {
      console.error('Erro ao iniciar turno:', error);
      toast({ title: 'Erro', description: 'Não foi possível iniciar o turno.', variant: 'destructive' });
    }
  }, [user, updateProfile, fetchData]);

  const encerrarTurno = useCallback(async (kmFinal: number, ganhoBruto: number) => {
    if (!user || !turnoAtivo) return;
    try {
      await pb.collection('turnos').update(turnoAtivo.turno.id, {
        hora_fim: new Date().toISOString(),
        km_final: kmFinal,
        ganho_bruto: ganhoBruto,
        status: 'finalizado',
      });
      await updateProfile({ km_atual: kmFinal });
      toast({ title: 'Turno encerrado!', description: `Ganho: R$ ${ganhoBruto.toFixed(2)}` });
      await fetchData();
    } catch (error) {
      console.error('Erro ao encerrar turno:', error);
      toast({ title: 'Erro', description: 'Não foi possível encerrar o turno.', variant: 'destructive' });
    }
  }, [user, turnoAtivo, updateProfile, fetchData]);

  const adicionarGasto = useCallback(async (gasto: Omit<Gasto, 'id' | 'data'>) => {
    if (!user) return;
    try {
      await pb.collection('gastos_ganhos').create({
        user: user.id,
        tipo: 'gasto',
        categoria: gasto.tipo,
        valor: gasto.valor,
        descricao: gasto.descricao,
        data: new Date().toISOString(),
      });
      toast({ title: 'Gasto registrado!', description: `R$ ${gasto.valor.toFixed(2)}` });
      await fetchData();
    } catch (error) {
      console.error('Erro ao adicionar gasto:', error);
      toast({ title: 'Erro', description: 'Não foi possível registrar o gasto.', variant: 'destructive' });
    }
  }, [user, fetchData]);

  const dadosDiarios: DadosDiarios = useMemo(() => {
    const finalizados = turnosHoje.filter(t => t.status === 'finalizado');
    const totalKm = finalizados.reduce((acc, t) => {
      if (t.km_final && t.km_inicial) return acc + (t.km_final - t.km_inicial);
      return acc;
    }, 0);
    const totalGanhosTurnos = finalizados.reduce((acc, t) => acc + (t.ganho_bruto || 0), 0);
    const totalGanhos = totalGanhosTurnos + ganhosExtraHoje;
    const totalGastos = gastosHoje.reduce((acc, g) => acc + g.valor, 0);

    return {
      data: getDataAtual(),
      turnos: turnosHoje,
      totalKm,
      totalGanhos,
      totalGastos,
      lucroLiquido: totalGanhos - totalGastos,
    };
  }, [turnosHoje, gastosHoje, ganhosExtraHoje]);

  const getKmAtual = useCallback((): number => {
    return user?.km_atual || 0;
  }, [user]);

  return {
    turnoAtivo,
    turnosHoje,
    gastosHoje,
    dadosDiarios,
    dadosSemana,
    isLoading,
    iniciarTurno,
    encerrarTurno,
    adicionarGasto,
    getKmAtual,
    emTurno: turnoAtivo !== null,
    refetch: fetchData,
  };
}
