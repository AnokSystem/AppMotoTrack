export interface Corrida {
  id: string;
  data: string;
  km_inicial: number;
  km_final: number;
  ganho_bruto: number;
  plataforma: 'uber' | '99' | 'particular';
  cliente_id?: string;
}

export interface Gasto {
  id: string;
  data: string;
  tipo: 'combustivel' | 'manutencao' | 'outros';
  valor: number;
  descricao: string;
  km_atual?: number;
}

export interface Manutencao {
  id: string;
  tipo_manutencao: 'oleo' | 'pneu' | 'relacao' | 'pastilha' | 'corrente';
  km_ultima_troca: number;
  km_proxima_troca: number;
  descricao: string;
  icone: string;
}

export interface Trecho {
  id: string;
  horario: string;
  origem: string;
  destino: string;
  trajeto: string; // Ex: "Casa → Trabalho"
}

export interface Cliente {
  id: string;
  nome: string;
  celular: string;
  valor_corrida: number;
  ativo: boolean;
  tipo: 'avulso' | 'mensalista';
  endereco_origem?: string;
  endereco_destino?: string;
  // Mensalista fields
  horario_busca?: string; // Legacy, kept for compat
  dias_semana?: string[];
  valor_mensal?: number;
  dia_vencimento?: number; // 1-31
  trechos?: Trecho[];
}

export interface TrechoAgenda {
  trechoId: string;
  clienteId: string;
  clienteNome: string;
  clienteCelular: string;
  horario: string;
  origem: string;
  destino: string;
  trajeto: string;
  realizado: boolean;
}

export interface PagamentoCliente {
  id: string;
  cliente_id: string;
  data: string;
  valor: number;
  referencia: string;
}

export interface Turno {
  id: string;
  data: string;
  hora_inicio: string;
  hora_fim?: string;
  km_inicial: number;
  km_final?: number;
  ganho_bruto?: number;
  status: 'ativo' | 'finalizado';
}

export interface TurnoAtivo {
  turno: Turno;
  iniciadoEm: number;
}

export interface DadosDiarios {
  data: string;
  turnos: Turno[];
  totalKm: number;
  totalGanhos: number;
  totalGastos: number;
  lucroLiquido: number;
}

export interface JornadaDia {
  data: string;
  km_inicial: number;
  km_final: number;
  ganho_bruto: number;
  gastos_total: number;
  lucro_liquido: number;
}

export interface DashboardData {
  lucro_dia: number;
  km_dia: number;
  ganhos_semana: number;
  gastos_semana: number;
}
