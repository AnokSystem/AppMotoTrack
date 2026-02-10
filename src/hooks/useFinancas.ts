import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuthContext } from '@/contexts/AuthContext';
import pb from '@/lib/pocketbase';
import type { RecordModel } from 'pocketbase';

export type PeriodoFiltro = 'hoje' | 'semana' | 'mes';

export interface TransacaoFinanceira {
  id: string;
  data: string;
  dataCompleta: string;
  tipo: 'gasto' | 'ganho';
  categoria: string;
  valor: number;
  descricao: string;
  origem: 'turno' | 'manual';
  fotoNotaUrl?: string;
  fotoNotaRecordId?: string;
}

export interface CategoriaResumo {
  categoria: string;
  total: number;
  percentual: number;
}

/** Format a Date to YYYY-MM-DD using LOCAL components (no UTC shift) */
function toLocalDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Get local day start/end as LOCAL strings for PocketBase queries (avoids UTC shift) */
function getLocalBounds(date: Date): { start: string; end: string } {
  const ds = toLocalDateStr(date);
  return { start: `${ds} 00:00:00`, end: `${ds} 23:59:59` };
}

function getDateRange(periodo: PeriodoFiltro): { startISO: string; endISO: string } {
  const now = new Date();

  if (periodo === 'hoje') {
    return { startISO: toLocalDateStr(now), endISO: toLocalDateStr(now) };
  }

  if (periodo === 'semana') {
    const day = now.getDay();
    const diffToMonday = day === 0 ? 6 : day - 1;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
    const start = toLocalDateStr(monday);
    const end = toLocalDateStr(now);
    return { startISO: start, endISO: end };
  }

  // mes - return just the local date (no time)
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const start = toLocalDateStr(firstDay);
  const end = toLocalDateStr(now);
  return { startISO: start, endISO: end };
}

function mapGastoGanho(record: RecordModel): TransacaoFinanceira {
  const raw = (record.data as string) || '';
  const datePart = raw.includes('T') ? raw.split('T')[0] : raw.split(' ')[0];
  return {
    id: record.id,
    data: datePart,
    dataCompleta: raw || record.created || '',
    tipo: record.tipo as 'gasto' | 'ganho',
    categoria: record.categoria || 'outros',
    valor: Number(record.valor) || 0,
    descricao: record.descricao || '',
    origem: 'manual',
    fotoNotaUrl: record.foto_nota || undefined,
    fotoNotaRecordId: record.foto_nota ? record.id : undefined,
  };
}

function mapTurnoToGanho(record: RecordModel): TransacaoFinanceira | null {
  const ganho = Number(record.ganho_bruto) || 0;
  if (ganho <= 0) return null;

  const raw = (record.data as string) || '';
  const datePart = raw.includes('T') ? raw.split('T')[0] : raw.split(' ')[0];
  const hora = record.hora_inicio || '';

  return {
    id: `turno-${record.id}`,
    data: datePart,
    dataCompleta: raw || record.created || '',
    tipo: 'ganho',
    categoria: 'corridas',
    valor: ganho,
    descricao: `Turno ${hora}`,
    origem: 'turno',
  };
}

export function useFinancas() {
  const { user } = useAuthContext();
  const [periodo, setPeriodo] = useState<PeriodoFiltro>('hoje');
  const [transacoes, setTransacoes] = useState<TransacaoFinanceira[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) { setIsLoading(false); return; }

    setIsLoading(true);
    try {
      const { startISO, endISO } = getDateRange(periodo);

      // For "hoje", use contains (~). For range periods, use >= start AND < (end + 1 day)
      let filter = '';
      if (periodo === 'hoje') {
        filter = `user = "${user.id}" && data ~ "${startISO}"`;
      } else {
        // Calculate the day AFTER endISO
        const endParts = endISO.split('-');
        const endDate = new Date(parseInt(endParts[0]), parseInt(endParts[1]) - 1, parseInt(endParts[2]));
        endDate.setDate(endDate.getDate() + 1);
        const nextDay = toLocalDateStr(endDate);
        filter = `user = "${user.id}" && data >= "${startISO}" && data < "${nextDay}"`;
      }

      const [gastosResult, turnosResult] = await Promise.all([
        pb.collection('gastos_ganhos').getList(1, 1000, { filter, sort: '-data' }),
        pb.collection('turnos').getList(1, 1000, { filter, sort: '-data' }),
      ]);

      const manuais = gastosResult.items.map(mapGastoGanho);
      const turnoGanhos = turnosResult.items
        .map(mapTurnoToGanho)
        .filter((t): t is TransacaoFinanceira => t !== null);

      const all = [...manuais, ...turnoGanhos].sort((a, b) => b.data.localeCompare(a.data));
      setTransacoes(all);
    } catch (error) {
      console.error('Erro ao carregar finanças:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, periodo]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totais = useMemo(() => {
    const totalGanhos = transacoes.filter(t => t.tipo === 'ganho').reduce((sum, t) => sum + t.valor, 0);
    const totalGastos = transacoes.filter(t => t.tipo === 'gasto').reduce((sum, t) => sum + t.valor, 0);
    return { ganhos: totalGanhos, gastos: totalGastos, lucro: totalGanhos - totalGastos };
  }, [transacoes]);

  const categorias = useMemo((): CategoriaResumo[] => {
    const gastos = transacoes.filter(t => t.tipo === 'gasto');
    const totalGastos = gastos.reduce((sum, t) => sum + t.valor, 0);
    if (totalGastos === 0) return [];

    const porCategoria: Record<string, number> = {};
    gastos.forEach(g => {
      const cat = g.categoria || 'outros';
      porCategoria[cat] = (porCategoria[cat] || 0) + g.valor;
    });

    return Object.entries(porCategoria)
      .map(([categoria, total]) => ({
        categoria,
        total,
        percentual: Math.round((total / totalGastos) * 100),
      }))
      .sort((a, b) => b.total - a.total);
  }, [transacoes]);

  return { periodo, setPeriodo, transacoes, totais, categorias, isLoading, refetch: fetchData };
}
