import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuthContext } from '@/contexts/AuthContext';
import pb from '@/lib/pocketbase';
import { toast } from '@/hooks/use-toast';
import type { Cliente, PagamentoCliente, TrechoAgenda, Trecho } from '@/types';
import type { RecordModel } from 'pocketbase';

const REALIZADOS_KEY = 'motoapp_trechos_realizados';
export const DIAS_SEMANA_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function getDiaSemanaHoje(): string {
  const dias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return dias[new Date().getDay()];
}

function getRealizadosKey(): string {
  const hoje = new Date().toISOString().split('T')[0];
  return `${REALIZADOS_KEY}_${hoje}`;
}

function mapToCliente(record: RecordModel): Cliente {
  let trechos: Trecho[] = [];
  let diasSemana: string[] = [];

  try {
    const agendaRaw = record.agenda_horarios;
    console.log('DEBUG mapToCliente:', record.id, record.nome, agendaRaw);
    if (agendaRaw) {
      // Tenta parsear o JSON
      const parsed = typeof agendaRaw === 'string' ? JSON.parse(agendaRaw) : agendaRaw;

      if (Array.isArray(parsed)) {
        // Formato Antigo: Apenas array de trechos
        trechos = parsed;
      } else if (typeof parsed === 'object' && parsed !== null) {
        // Novo Formato: Objeto com trechos e dias
        trechos = Array.isArray(parsed.trechos) ? parsed.trechos : [];
        if (Array.isArray(parsed.dias)) {
          diasSemana = parsed.dias;
        }
      }
    }
  } catch (e) {
    console.error('Erro ao fazer parse da agenda para cliente:', record.id, e);
  }

  // Fallback: se não achou dias no JSON, tenta o campo antigo (se existir)
  if (diasSemana.length === 0 && record.dias_semana) {
    if (Array.isArray(record.dias_semana)) {
      diasSemana = record.dias_semana;
    } else if (typeof record.dias_semana === 'string') {
      diasSemana = record.dias_semana.split(',').map(s => s.trim());
    }
  }

  return {
    id: record.id,
    nome: record.nome || '',
    celular: record.telefone || record.whatsapp || '',
    valor_corrida: Number(record.valor_corrida) || 0,
    ativo: record.ativo !== false, // default true
    tipo: (record.tipo as 'avulso' | 'mensalista') || 'avulso',
    endereco_origem: record.endereco || record.endereco_origem || undefined,
    endereco_destino: record.endereco_destino || undefined,
    dias_semana: diasSemana,
    valor_mensal: record.valor_mensal != null ? Number(record.valor_mensal) : undefined,
    dia_vencimento: record.dia_vencimento != null ? Number(record.dia_vencimento) : undefined,
    trechos,
  };
}

export { getDiaSemanaHoje };

export function useClientes() {
  const { user } = useAuthContext();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [pagamentos, setPagamentos] = useState<PagamentoCliente[]>([]);
  const [realizados, setRealizados] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedRealizados = localStorage.getItem(getRealizadosKey());
      if (savedRealizados) setRealizados(JSON.parse(savedRealizados));
    } catch { /* ignore */ }
  }, []);

  const fetchClientes = useCallback(async () => {
    if (!user) { setIsLoading(false); return; }
    try {
      // Tenta buscar sem sort para evitar erro 400 se o campo created nao existir
      const result = await pb.collection('clientes').getList(1, 200, {
        filter: `user = "${user.id}"`,
        // sort: '-created', // Comentado temporariamente para debug
      });
      setClientes(result.items.map(mapToCliente));
    } catch (error: any) {
      console.error('Erro ao carregar clientes:', error);
      if (error.data) console.error('Detalhes do erro:', error.data);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // ... (fetchPagamentos omitido pois não mudou nesta parte de cima, mas mantendo estrutura)
  const fetchPagamentos = useCallback(async () => {
    if (!user) return;
    try {
      const result = await pb.collection('gastos_ganhos').getList(1, 500, {
        filter: `user = "${user.id}" && tipo = "ganho" && categoria = "particular"`,
      });
      setPagamentos(result.items.map(r => ({
        id: r.id,
        cliente_id: r.turno || '',
        data: r.data ? (r.data as string).split('T')[0] : '',
        valor: Number(r.valor) || 0,
        referencia: r.descricao || '',
      })));
    } catch (error) {
      console.error('Erro ao carregar pagamentos:', error);
    }
  }, [user]);

  useEffect(() => {
    fetchClientes();
    fetchPagamentos();
  }, [fetchClientes, fetchPagamentos]);

  const salvarRealizados = useCallback((novos: string[]) => {
    setRealizados(novos);
    localStorage.setItem(getRealizadosKey(), JSON.stringify(novos));
  }, []);

  const adicionarCliente = useCallback(async (data: Omit<Cliente, 'id'>) => {
    if (!user) return;
    try {
      // Prepara o JSON hibrido para agenda_horarios
      const agendaPayload = JSON.stringify({
        trechos: data.trechos || [],
        dias: data.dias_semana || []
      });

      await pb.collection('clientes').create({
        user: user.id,
        nome: data.nome,
        telefone: data.celular,
        tipo: data.tipo,
        endereco: data.endereco_origem,
        endereco_origem: data.endereco_origem,
        endereco_destino: data.endereco_destino,
        valor_mensal: data.valor_mensal || null,
        valor_corrida: data.valor_corrida || null,
        agenda_horarios: agendaPayload, // Salvando dias aqui dentro!
        dias_semana: data.dias_semana, // Tenta salvar no campo tbm, vai que existe
        dia_vencimento: data.dia_vencimento,
      });
      toast({ title: 'Cliente adicionado!' });
      await fetchClientes();
    } catch (error) {
      console.error('Erro ao adicionar cliente:', error);
      toast({ title: 'Erro', description: 'Não foi possível adicionar o cliente.', variant: 'destructive' });
    }
  }, [user, fetchClientes]);

  const atualizarCliente = useCallback(async (id: string, data: Partial<Cliente>) => {
    if (!user) return;
    try {
      const updateData: Record<string, unknown> = {};
      if (data.nome !== undefined) updateData.nome = data.nome;
      if (data.celular !== undefined) updateData.telefone = data.celular;
      if (data.tipo !== undefined) updateData.tipo = data.tipo;

      if (data.endereco_origem !== undefined) {
        updateData.endereco = data.endereco_origem;
        updateData.endereco_origem = data.endereco_origem;
      }
      if (data.endereco_destino !== undefined) updateData.endereco_destino = data.endereco_destino;

      if (data.valor_mensal !== undefined) updateData.valor_mensal = data.valor_mensal;
      if (data.valor_corrida !== undefined) updateData.valor_corrida = data.valor_corrida;

      // Lógica crucial: Se atualizou trechos OU dias, re-salva o JSON completo
      if (data.trechos !== undefined || data.dias_semana !== undefined) {
        // Precisamos dos dados atuais se for parcial, mas aqui assumimos que quem chama (modal) tem tudo
        // O AddClienteModal passa tudo. Se for update parcial sem trechos, perigoso?
        // O hook recebe Partial. Se vier só dias, apagaria trechos?
        // Vamos buscar cliente atual no state para merge seguro
        const current = clientes.find(c => c.id === id);
        if (current) {
          const newTrechos = data.trechos !== undefined ? data.trechos : current.trechos;
          const newDias = data.dias_semana !== undefined ? data.dias_semana : current.dias_semana;

          updateData.agenda_horarios = JSON.stringify({
            trechos: newTrechos,
            dias: newDias
          });
          // Tenta salvar no campo especifico tbm
          updateData.dias_semana = newDias;
        }
      }

      if (data.dia_vencimento !== undefined) updateData.dia_vencimento = data.dia_vencimento;
      if (data.ativo !== undefined) updateData.ativo = data.ativo;

      await pb.collection('clientes').update(id, updateData);
      await fetchClientes();
    } catch (error) {
      console.error('Erro ao atualizar cliente:', error);
      toast({ title: 'Erro', description: 'Não foi possível atualizar o cliente.', variant: 'destructive' });
    }
  }, [user, fetchClientes, clientes]);

  const removerCliente = useCallback(async (id: string) => {
    if (!user) return;
    try {
      await pb.collection('clientes').delete(id);
      toast({ title: 'Cliente removido!' });
      await fetchClientes();
    } catch (error) {
      console.error('Erro ao remover cliente:', error);
      toast({ title: 'Erro', description: 'Não foi possível remover o cliente.', variant: 'destructive' });
    }
  }, [user, fetchClientes]);

  const registrarPagamento = useCallback(async (clienteId: string, valor: number, referencia: string) => {
    if (!user) return;
    try {
      const cliente = clientes.find(c => c.id === clienteId);
      await pb.collection('gastos_ganhos').create({
        user: user.id,
        turno: clienteId, // store client reference
        tipo: 'ganho',
        categoria: 'particular',
        valor,
        descricao: `${cliente?.nome || ''} - ${referencia}`,
        data: new Date().toISOString(),
      });
      toast({ title: 'Pagamento registrado!', description: `R$ ${valor.toFixed(2)}` });
      await fetchPagamentos();
    } catch (error) {
      console.error('Erro ao registrar pagamento:', error);
      toast({ title: 'Erro', description: 'Não foi possível registrar o pagamento.', variant: 'destructive' });
    }
  }, [user, clientes, fetchPagamentos]);

  const toggleRealizado = useCallback((trechoKey: string) => {
    const novos = realizados.includes(trechoKey)
      ? realizados.filter(r => r !== trechoKey)
      : [...realizados, trechoKey];
    salvarRealizados(novos);
  }, [realizados, salvarRealizados]);

  const mensalistas = useMemo(() => clientes.filter(c => c.tipo === 'mensalista' && c.ativo), [clientes]);
  const avulsos = useMemo(() => clientes.filter(c => c.tipo === 'avulso'), [clientes]);

  const agendaHoje: TrechoAgenda[] = useMemo(() => {
    const hoje = getDiaSemanaHoje();
    const items: TrechoAgenda[] = [];

    mensalistas.forEach(cliente => {
      if (!cliente.dias_semana?.includes(hoje)) return;
      if (cliente.trechos && cliente.trechos.length > 0) {
        cliente.trechos.forEach(trecho => {
          const trechoKey = `${cliente.id}_${trecho.id}`;
          items.push({
            trechoId: trecho.id,
            clienteId: cliente.id,
            clienteNome: cliente.nome,
            clienteCelular: cliente.celular,
            horario: trecho.horario,
            origem: trecho.origem,
            destino: trecho.destino,
            trajeto: trecho.trajeto,
            realizado: realizados.includes(trechoKey),
          });
        });
      }
    });

    return items.sort((a, b) => a.horario.localeCompare(b.horario));
  }, [mensalistas, realizados]);

  const verificarVencimento = useCallback((cliente: Cliente): 'vencido' | 'proximo' | 'ok' => {
    if (!cliente.dia_vencimento) return 'ok';
    const diaHoje = new Date().getDate();
    const diff = cliente.dia_vencimento - diaHoje;
    if (diff < 0) return 'vencido';
    if (diff <= 3) return 'proximo';
    return 'ok';
  }, []);

  const pagamentosMes = useCallback(() => {
    const now = new Date();
    const mesAtual = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return pagamentos.filter(p => p.data.startsWith(mesAtual)).reduce((acc, p) => acc + p.valor, 0);
  }, [pagamentos]);

  const pagamentosDoCliente = useCallback((clienteId: string) => {
    return pagamentos.filter(p => p.cliente_id === clienteId);
  }, [pagamentos]);

  useEffect(() => {
    console.log('DEBUG state clientes:', clientes.length);
    console.log('DEBUG derived mensalistas:', mensalistas.length, mensalistas);
    console.log('DEBUG derived avulsos:', avulsos.length, avulsos);
  }, [clientes, mensalistas, avulsos]);

  return {
    clientes, mensalistas, avulsos, agendaHoje, pagamentos, realizados, isLoading,
    adicionarCliente, atualizarCliente, removerCliente, registrarPagamento,
    toggleRealizado, verificarVencimento, pagamentosMes, pagamentosDoCliente,
    refetch: fetchClientes,
  };
}
