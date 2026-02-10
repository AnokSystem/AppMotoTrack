import { useState } from 'react';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Wallet,
  Fuel,
  Wrench,
  UtensilsCrossed,
  Car,
  MoreHorizontal,
  Paperclip,
  PieChart as PieChartIcon,
  Bike,
  DollarSign,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BottomNav } from '@/components/BottomNav';
import { FotoNotaModal } from '@/components/FotoNotaModal';
import { useFinancas, type PeriodoFiltro, type TransacaoFinanceira } from '@/hooks/useFinancas';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { PieChart, Pie, Cell } from 'recharts';

const CATEGORIA_META: Record<string, { label: string; icon: typeof Fuel; color: string }> = {
  corridas: { label: 'Corridas (Turnos)', icon: Bike, color: 'hsl(142, 76%, 36%)' },
  combustivel: { label: 'Combustível', icon: Fuel, color: 'hsl(0, 72%, 51%)' },
  manutencao: { label: 'Manutenção', icon: Wrench, color: 'hsl(262, 83%, 58%)' },
  lanche: { label: 'Alimentação', icon: UtensilsCrossed, color: 'hsl(45, 93%, 47%)' },
  app: { label: 'App / Corrida', icon: Car, color: 'hsl(170, 60%, 45%)' },
  particular: { label: 'Particular', icon: DollarSign, color: 'hsl(200, 70%, 50%)' },
  outros: { label: 'Outros', icon: MoreHorizontal, color: 'hsl(240, 5%, 50%)' },
};

function getCategoriaInfo(cat: string) {
  return CATEGORIA_META[cat] || CATEGORIA_META['outros'];
}

const PIE_COLORS = [
  'hsl(0, 72%, 51%)',
  'hsl(262, 83%, 58%)',
  'hsl(45, 93%, 47%)',
  'hsl(170, 60%, 45%)',
  'hsl(200, 70%, 50%)',
  'hsl(240, 5%, 50%)',
];

function formatCurrency(value: number): string {
  return `R$ ${Math.abs(value).toFixed(2).replace('.', ',')}`;
}

function formatDate(dateStr: string, isHoje: boolean): string {
  if (!dateStr) return '';
  try {
    if (isHoje) {
      // Show time only for "hoje" — extract from description or show date
      return dateStr; // will be overridden per-item
    }
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}`;
  } catch {
    return dateStr;
  }
}

const periodoLabels: Record<PeriodoFiltro, string> = {
  hoje: 'Hoje',
  semana: 'Esta Semana',
  mes: 'Este Mês',
};

const Financas = () => {
  const navigate = useNavigate();
  const { periodo, setPeriodo, transacoes, totais, categorias, isLoading } = useFinancas();
  const [fotoModal, setFotoModal] = useState<{ url: string; recordId?: string } | null>(null);

  const chartConfig: ChartConfig = Object.fromEntries(
    categorias.map((c, i) => [
      c.categoria,
      { label: getCategoriaInfo(c.categoria).label, color: PIE_COLORS[i % PIE_COLORS.length] },
    ])
  );

  const chartData = categorias.map((c, i) => ({
    name: getCategoriaInfo(c.categoria).label,
    value: c.total,
    fill: PIE_COLORS[i % PIE_COLORS.length],
  }));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-bottom">
      {/* Header */}
      <header className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Relatório de Fechamento</h1>
        </div>

        {/* Period Filters */}
        <div className="flex gap-2">
          {(['hoje', 'semana', 'mes'] as PeriodoFiltro[]).map((p) => (
            <Button
              key={p}
              variant={periodo === p ? 'default' : 'outline'}
              size="sm"
              className={
                periodo === p
                  ? 'gradient-primary text-primary-foreground border-0'
                  : 'border-border text-muted-foreground'
              }
              onClick={() => setPeriodo(p)}
            >
              {periodoLabels[p]}
            </Button>
          ))}
        </div>
      </header>

      <main className="px-4 space-y-4 pb-24">
        {/* Lucro Líquido Destaque */}
        <div className="glass-card rounded-xl p-5 text-center border border-primary/30">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Lucro Líquido</p>
          <p className={`text-3xl font-extrabold ${totais.lucro >= 0 ? 'text-success' : 'text-destructive'}`}>
            {totais.lucro >= 0 ? '+' : '-'}{formatCurrency(totais.lucro)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{periodoLabels[periodo]}</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-success" />
              <p className="text-xs text-muted-foreground">Ganhos Totais</p>
            </div>
            <p className="text-lg font-bold text-success">{formatCurrency(totais.ganhos)}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="h-4 w-4 text-destructive" />
              <p className="text-xs text-muted-foreground">Gastos Totais</p>
            </div>
            <p className="text-lg font-bold text-destructive">{formatCurrency(totais.gastos)}</p>
          </div>
        </div>

        {/* Pie Chart */}
        {categorias.length > 0 && (
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <PieChartIcon className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Distribuição de Gastos</h3>
            </div>
            <div className="flex items-center gap-4">
              <ChartContainer config={chartConfig} className="h-[160px] w-[160px] flex-shrink-0">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={70}
                    strokeWidth={2}
                    stroke="hsl(var(--background))"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="flex-1 space-y-2">
                {categorias.map((c, i) => {
                  const info = getCategoriaInfo(c.categoria);
                  return (
                    <div key={c.categoria} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                        />
                        <span className="text-muted-foreground">{info.label}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-foreground font-medium">{c.percentual}%</span>
                        <span className="text-muted-foreground ml-1 text-[10px]">{formatCurrency(c.total)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Transaction List */}
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold text-foreground">Movimentações</h3>
            <p className="text-xs text-muted-foreground">{transacoes.length} registros</p>
          </div>

          {transacoes.length === 0 ? (
            <div className="text-center py-10">
              <Wallet className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">Nenhum registro no período.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {transacoes.map((t) => (
                <TransacaoItem key={t.id} transacao={t} periodo={periodo} onVerFoto={(url, recordId) => setFotoModal({ url, recordId })} />
              ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav />

      {fotoModal && (
        <FotoNotaModal
          open={!!fotoModal}
          onOpenChange={() => setFotoModal(null)}
          fotoUrl={fotoModal.url}
          recordId={fotoModal.recordId}
        />
      )}
    </div>
  );
};

function TransacaoItem({
  transacao,
  periodo,
  onVerFoto,
}: {
  transacao: TransacaoFinanceira;
  periodo: PeriodoFiltro;
  onVerFoto: (url: string, recordId?: string) => void;
}) {
  const info = getCategoriaInfo(transacao.categoria);
  const Icon = info.icon;
  const isGanho = transacao.tipo === 'ganho';

  // For "hoje", show time; otherwise show dd/mm
  let dateDisplay = '';
  if (periodo === 'hoje' && transacao.dataCompleta) {
    try {
      const d = new Date(transacao.dataCompleta);
      if (!isNaN(d.getTime())) {
        dateDisplay = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      }
    } catch { /* fallback */ }
  }
  if (!dateDisplay) {
    dateDisplay = formatDate(transacao.data, false);
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${info.color}20` }}
      >
        <Icon className="h-4 w-4" style={{ color: info.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground truncate">
          {transacao.descricao || info.label}
        </p>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{dateDisplay}</span>
          {transacao.origem === 'turno' && (
            <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">turno</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {transacao.fotoNotaUrl && (
          <button
            onClick={() => onVerFoto(transacao.fotoNotaUrl!, transacao.fotoNotaRecordId)}
            className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center"
          >
            <Paperclip className="h-3 w-3 text-primary" />
          </button>
        )}
        <span className={`text-sm font-semibold ${isGanho ? 'text-success' : 'text-destructive'}`}>
          {isGanho ? '+' : '-'}{formatCurrency(transacao.valor)}
        </span>
      </div>
    </div>
  );
}

export default Financas;
