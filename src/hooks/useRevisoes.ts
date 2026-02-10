import { useState, useEffect, useCallback } from 'react';
import { useAuthContext } from '@/contexts/AuthContext';
import pb from '@/lib/pocketbase';
import { toast } from '@/hooks/use-toast';
import type { RecordModel } from 'pocketbase';

export interface Revisao {
  id: string;
  titulo: string;
  data: string;
  kmAtual: number;
  valorTotal: number;
  servicos: string;
  fotoUrl: string | null;
  fotoRecordId?: string;
}

function mapToRevisao(record: RecordModel): Revisao {
  const descricao = (record.descricao as string) || '';
  const parts = descricao.split('|');
  return {
    id: record.id,
    titulo: parts[0] || 'Revisão',
    data: record.data ? (record.data as string).split('T')[0] : '',
    kmAtual: parts.length > 2 ? parseInt(parts[2]) || 0 : 0,
    valorTotal: Number(record.valor) || 0,
    servicos: parts.length > 1 ? parts[1] : '',
    fotoUrl: null,
    fotoRecordId: undefined,
  };
}

export function useRevisoes() {
  const { user } = useAuthContext();
  const [revisoes, setRevisoes] = useState<Revisao[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) { setIsLoading(false); return; }
    try {
      let items;
      try {
        const result = await pb.collection('gastos_ganhos').getList(1, 100, {
          filter: `user = "${user.id}" && tipo = "gasto" && categoria = "manutencao"`,
          sort: '-created',
        });
        items = result.items;
      } catch {
        // Fallback: fetch all gastos and filter client-side
        const all = await pb.collection('gastos_ganhos').getList(1, 500, { sort: '-created' });
        items = all.items.filter(r => r.user === user.id && r.tipo === 'gasto' && r.categoria === 'manutencao');
      }
      setRevisoes(items.map(mapToRevisao));
    } catch (error) {
      console.error('Erro ao carregar revisões:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const adicionarRevisao = useCallback(async (revisao: Omit<Revisao, 'id' | 'data'> & { fotoFile?: File }) => {
    if (!user) return;
    try {
      // Prepare FormData for file upload
      const formData = new FormData();
      formData.append('user', user.id);
      formData.append('tipo', 'gasto');
      formData.append('categoria', 'manutencao');
      formData.append('valor', revisao.valorTotal.toString());
      formData.append('descricao', `${revisao.titulo}|${revisao.servicos}|${revisao.kmAtual}`);
      formData.append('data', new Date().toISOString());

      // Add photo if provided
      if (revisao.fotoFile) {
        formData.append('foto_nota', revisao.fotoFile);
      }

      await pb.collection('gastos_ganhos').create(formData);
      toast({
        title: '✅ Manutenção registrada!',
        description: `R$ ${revisao.valorTotal.toFixed(2)} ${revisao.fotoFile ? '(com comprovante)' : ''}`
      });
      await fetchData();
    } catch (error) {
      console.error('Erro ao adicionar revisão:', error);
      toast({ title: 'Erro', description: 'Não foi possível registrar a revisão.', variant: 'destructive' });
    }
  }, [user, fetchData]);

  const gastoTotalMes = useCallback(() => {
    const now = new Date();
    const mesAtual = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return revisoes.filter(r => r.data.startsWith(mesAtual)).reduce((sum, r) => sum + r.valorTotal, 0);
  }, [revisoes]);

  return { revisoes, isLoading, adicionarRevisao, gastoTotalMes, refetch: fetchData };
}
