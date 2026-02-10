import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuthContext } from '@/contexts/AuthContext';
import pb from '@/lib/pocketbase';
import { toast } from '@/hooks/use-toast';
import type { RecordModel } from 'pocketbase';

export interface ManutencaoItem {
  id: string;
  nome: string;
  tipo: 'oleo' | 'pneu' | 'relacao' | 'pastilha' | 'corrente' | 'filtro_ar' | 'vela' | 'revisao_geral';
  kmUltimaTroca: number;
  intervaloRecomendado: number;
  alertaKm: number;
  icone: string;
  ativo: boolean;
}

const defaultNameByType: Record<string, string> = {
  oleo: 'Troca de Óleo',
  relacao: 'Kit Relação',
  pneu: 'Pneu',
  pastilha: 'Pastilha de Freio',
  corrente: 'Lubrificar Corrente',
  filtro_ar: 'Filtro de Ar',
  vela: 'Vela de Ignição',
  revisao_geral: 'Revisão Geral',
};

function mapToManutencao(record: RecordModel): ManutencaoItem {
  const tipo = (record.tipo as ManutencaoItem['tipo']) || 'oleo';
  const nome = record.nome || defaultNameByType[tipo] || 'Manutenção';

  console.log(`📋 Mapeando registro:`, {
    id: record.id,
    nome_raw: record.nome,
    tipo_raw: record.tipo,
    nome_final: nome,
  });

  return {
    id: record.id,
    nome,
    tipo,
    kmUltimaTroca: Number(record.kmUltimaTroca) || 0,
    intervaloRecomendado: Number(record.intervaloKm) || 3000,
    alertaKm: Number(record.alertaKm) || 200,
    icone: tipo,
    ativo: record.ativo !== false,
  };
}

const defaultManutencoes = [
  { nome: 'Troca de Óleo', tipo: 'oleo', intervaloKm: 2000, alertaKm: 200, kmUltimaTroca: 0, ativo: true },
  { nome: 'Kit Relação', tipo: 'relacao', intervaloKm: 15000, alertaKm: 1000, kmUltimaTroca: 0, ativo: true },
  { nome: 'Pneu Traseiro', tipo: 'pneu', intervaloKm: 10000, alertaKm: 500, kmUltimaTroca: 0, ativo: true },
  { nome: 'Pneu Dianteiro', tipo: 'pneu', intervaloKm: 10000, alertaKm: 500, kmUltimaTroca: 0, ativo: true },
  { nome: 'Pastilha de Freio', tipo: 'pastilha', intervaloKm: 10000, alertaKm: 500, kmUltimaTroca: 0, ativo: true },
  { nome: 'Lubrificar Corrente', tipo: 'corrente', intervaloKm: 1000, alertaKm: 100, kmUltimaTroca: 0, ativo: true },
  { nome: 'Filtro de Ar', tipo: 'filtro_ar', intervaloKm: 5000, alertaKm: 300, kmUltimaTroca: 0, ativo: true },
  { nome: 'Vela de Ignição', tipo: 'vela', intervaloKm: 10000, alertaKm: 500, kmUltimaTroca: 0, ativo: true },
  { nome: 'Revisão Geral', tipo: 'revisao_geral', intervaloKm: 10000, alertaKm: 500, kmUltimaTroca: 0, ativo: true },
];

export function useManutencoes() {
  const { user, updateProfile } = useAuthContext();
  const [manutencoes, setManutencoes] = useState<ManutencaoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const kmAtual = user?.km_atual || 0;

  const seedDefaults = useCallback(async (userId: string) => {
    try {
      console.log('🔧 Criando planos de manutenção padrão...');
      // Create sequentially to avoid race conditions
      for (const item of defaultManutencoes) {
        console.log(`  ➡️ Criando: ${item.nome} (${item.tipo})`);
        await pb.collection('config_manutencao').create({ ...item, user: userId });
      }
      console.log('✅ Todos os 9 planos criados com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao criar manutenções padrão:', error);
    }
  }, []);

  const fixCorruptedRecords = useCallback(async (records: RecordModel[], userId: string) => {
    // Detect corrupted records (empty item_nome) and replace them
    const corrupted = records.filter(r => !r.item_nome);
    if (corrupted.length === 0) return false;

    try {
      // Delete corrupted records
      await Promise.all(corrupted.map(r => pb.collection('config_manutencao').delete(r.id)));
      // Re-seed only if all records were corrupted (fresh user)
      const remaining = records.filter(r => !!r.item_nome);
      if (remaining.length === 0) {
        await seedDefaults(userId);
      }
      return true;
    } catch (error) {
      console.error('Erro ao corrigir registros corrompidos:', error);
      return false;
    }
  }, [seedDefaults]);

  const fetchData = useCallback(async () => {
    if (!user) { setIsLoading(false); return; }
    try {
      let items: RecordModel[] = [];

      // Try filtered query first, fallback to unfiltered + client-side filter
      try {
        const result = await pb.collection('config_manutencao').getList(1, 100, {
          filter: `user = "${user.id}"`,
        });
        items = result.items;
      } catch {
        // Relation filter broken — fetch all and filter client-side
        console.warn('Filtro de relação falhou, usando fallback client-side');
        try {
          const all = await pb.collection('config_manutencao').getList(1, 500);
          items = all.items.filter(r => r.user === user.id);
        } catch (fallbackErr) {
          console.error('Fallback também falhou:', fallbackErr);
        }
      }

      // Check for corrupted (empty item_nome) records
      const hasCorrupted = items.some(r => !r.item_nome);

      if (items.length === 0 || hasCorrupted) {
        if (hasCorrupted) {
          await fixCorruptedRecords(items, user.id);
        } else {
          await seedDefaults(user.id);
        }
        // Re-fetch with fallback
        try {
          const result = await pb.collection('config_manutencao').getList(1, 100, {
            filter: `user = "${user.id}"`,
          });
          items = result.items;
        } catch {
          const all = await pb.collection('config_manutencao').getList(1, 500);
          items = all.items.filter(r => r.user === user.id);
        }
        setManutencoes(items.map(mapToManutencao));
      } else {
        setManutencoes(items.map(mapToManutencao));
      }
    } catch (error) {
      console.error('Erro ao carregar manutenções:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, seedDefaults, fixCorruptedRecords]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const setKmAtual = useCallback(async (km: number) => {
    await updateProfile({ km_atual: km });
  }, [updateProfile]);

  const confirmarTroca = useCallback(async (id: string) => {
    const item = manutencoes.find(m => m.id === id);
    if (!item) return;
    try {
      // Update the confirmed maintenance
      await pb.collection('config_manutencao').update(id, { kmUltimaTroca: kmAtual, nome: item.nome });

      // If it's "Revisão Geral", reset ALL other maintenances automatically
      if (item.tipo === 'revisao_geral') {
        const outrasManutenções = manutencoes.filter(m => m.id !== id);

        toast({
          title: '🔄 Resetando todas as manutenções...',
          description: `Revisão geral confirmada. Zerando ${outrasManutenções.length} itens.`
        });

        // Reset all other maintenances sequentially
        for (const m of outrasManutenções) {
          await pb.collection('config_manutencao').update(m.id, {
            kmUltimaTroca: kmAtual,
            nome: m.nome,  // Include to avoid validation error
          });
        }

        toast({
          title: '✅ Revisão Geral Completa!',
          description: `Todas as manutenções foram resetadas no KM ${kmAtual.toLocaleString('pt-BR')}`
        });
      } else {
        toast({ title: 'Troca confirmada!', description: `${item.nome} no KM ${kmAtual.toLocaleString('pt-BR')}` });
      }

      await fetchData();
    } catch (error) {
      console.error('Erro ao confirmar troca:', error);
      toast({ title: 'Erro', description: 'Não foi possível confirmar a troca.', variant: 'destructive' });
    }
  }, [manutencoes, kmAtual, fetchData]);

  const resetarManutencoes = useCallback(async (ids: string[], km: number) => {
    try {
      let count = 0;
      for (const id of ids) {
        const item = manutencoes.find(m => m.id === id);
        if (item) {
          await pb.collection('config_manutencao').update(id, {
            kmUltimaTroca: km,
            nome: item.nome
          });
          count++;
        }
      }
      if (count > 0) {
        toast({ title: 'Manutenções atualizadas!', description: `${count} itens resetados para ${km.toLocaleString('pt-BR')} km` });
        await fetchData();
      }
    } catch (error) {
      console.error('Erro ao resetar manutenções:', error);
      toast({ title: 'Erro', description: 'Falha ao atualizar manutenções.', variant: 'destructive' });
    }
  }, [manutencoes, fetchData]);

  const adicionarManutencao = useCallback(async (item: {
    nome: string;
    tipo: string;
    kmUltimaTroca: number;
    intervaloRecomendado: number;
    icone: string;
  }) => {
    if (!user) return;
    try {
      await pb.collection('config_manutencao').create({
        user: user.id,
        nome: item.nome,
        tipo: item.tipo,
        intervaloKm: item.intervaloRecomendado,
        alertaKm: Math.round(item.intervaloRecomendado * 0.1),
        kmUltimaTroca: item.kmUltimaTroca,
        ativo: true,
      });
      toast({ title: 'Manutenção adicionada!', description: item.nome });
      await fetchData();
    } catch (error) {
      console.error('Erro ao adicionar manutenção:', error);
      toast({ title: 'Erro', description: 'Não foi possível adicionar a manutenção.', variant: 'destructive' });
    }
  }, [user, fetchData]);

  const updateManutencao = useCallback(async (id: string, updates: { intervaloKm?: number; alertaKm?: number; ativo?: boolean }) => {
    try {
      // Include nome in the update to avoid required field validation error
      const item = manutencoes.find(m => m.id === id);
      const payload: Record<string, unknown> = { ...updates };
      if (item && item.nome) {
        payload.nome = item.nome;
      }
      await pb.collection('config_manutencao').update(id, payload);
      // Optimistic local update
      setManutencoes(prev => prev.map(m => {
        if (m.id !== id) return m;
        return {
          ...m,
          intervaloRecomendado: updates.intervaloKm ?? m.intervaloRecomendado,
          alertaKm: updates.alertaKm ?? m.alertaKm,
          ativo: updates.ativo ?? m.ativo,
        };
      }));
    } catch (error) {
      console.error('Erro ao atualizar manutenção:', error);
      toast({ title: 'Erro', description: 'Não foi possível atualizar.', variant: 'destructive' });
      await fetchData(); // revert to server state on error
    }
  }, [fetchData, manutencoes]);

  const calcularProgresso = useCallback((item: ManutencaoItem) => {
    const intervalo = item.intervaloRecomendado;
    const aviso = item.alertaKm || 0;
    const kmPercorrida = kmAtual - item.kmUltimaTroca;
    const progresso = Math.min((kmPercorrida / intervalo) * 100, 100);
    const kmRestante = Math.max(intervalo - kmPercorrida, 0);
    const emAlerta = kmRestante <= aviso && kmRestante > 0;
    return { progresso, kmRestante, kmPercorrida, emAlerta, ativo: item.ativo };
  }, [kmAtual]);

  const allManutencoes = useMemo(() => {
    return [...manutencoes].sort((a, b) => {
      const { progresso: pA } = calcularProgresso(a);
      const { progresso: pB } = calcularProgresso(b);
      return pB - pA;
    });
  }, [manutencoes, calcularProgresso]);

  const manutencoesSorted = useMemo(() => {
    return allManutencoes.filter(item => item.ativo);
  }, [allManutencoes]);

  return {
    manutencoes: manutencoesSorted,
    allManutencoes,
    kmAtual,
    isLoading,
    setKmAtual,
    confirmarTroca,
    adicionarManutencao,
    updateManutencao,
    resetarManutencoes,
    calcularProgresso,
    refetch: fetchData,
  };
}
