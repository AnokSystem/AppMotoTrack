import { useState, useEffect } from 'react';
import { TrendingUp, Gauge, Play, Square, Wallet, ArrowDown, Clock, List, User, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { getFileUrl } from '@/lib/pocketbase';
import { BottomNav } from '@/components/BottomNav';
import { FAB } from '@/components/FAB';
import { StatCard } from '@/components/StatCard';
import { MaintenanceCard } from '@/components/MaintenanceCard';
import { TurnoModal } from '@/components/TurnoModal';
import { AddCorridaModal } from '@/components/AddCorridaModal';
import { AddAbastecimentoModal } from '@/components/AddAbastecimentoModal';
import { AddManutencaoModal } from '@/components/AddManutencaoModal';
import { AddDespesaDiariaModal } from '@/components/AddDespesaDiariaModal';
import { AddRevisaoModal } from '@/components/AddRevisaoModal';
import { KmInicialAlert } from '@/components/KmInicialAlert';
import { WeeklyChart } from '@/components/WeeklyChart';
import { Button } from '@/components/ui/button';
import { useTurnos } from '@/hooks/useTurnos';
import { useManutencoes } from '@/hooks/useManutencoes';
import { useRevisoes } from '@/hooks/useRevisoes';
import { useAuthContext } from '@/contexts/AuthContext';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const {
    turnoAtivo,
    turnosHoje,
    dadosDiarios,
    dadosSemana,
    emTurno,
    isLoading,
    iniciarTurno,
    encerrarTurno,
    adicionarGasto,
    getKmAtual,
    refetch: refetchTurnos,
  } = useTurnos();

  const { manutencoes, calcularProgresso, kmAtual: kmManutencao, setKmAtual: setKmManutencao } = useManutencoes();
  const { adicionarRevisao } = useRevisoes();

  // Modal states
  const [turnoModalOpen, setTurnoModalOpen] = useState(false);
  const [turnoModalType, setTurnoModalType] = useState<'start' | 'end'>('start');
  const [corridaModalOpen, setCorridaModalOpen] = useState(false);
  const [abastecimentoModalOpen, setAbastecimentoModalOpen] = useState(false);
  const [manutencaoModalOpen, setManutencaoModalOpen] = useState(false);
  const [despesaDiariaModalOpen, setDespesaDiariaModalOpen] = useState(false);
  const [revisaoModalOpen, setRevisaoModalOpen] = useState(false);
  const [kmAlertOpen, setKmAlertOpen] = useState(false);

  // Show KM alert if user has km_atual = 0 or undefined
  useEffect(() => {
    if (!isLoading && user && (!user.km_atual || user.km_atual === 0)) {
      const dismissed = sessionStorage.getItem('mototrack_km_alert_dismissed');
      if (!dismissed) {
        setKmAlertOpen(true);
      }
    }
  }, [isLoading, user]);

  const handleKmAlertChange = (open: boolean) => {
    setKmAlertOpen(open);
    if (!open) {
      sessionStorage.setItem('mototrack_km_alert_dismissed', 'true');
    }
  };

  const handleTurnoAction = () => {
    setTurnoModalType(emTurno ? 'end' : 'start');
    setTurnoModalOpen(true);
  };

  const handleTurnoSubmit = (data: { km: number; ganhos?: number }) => {
    if (turnoModalType === 'start') {
      iniciarTurno(data.km);
    } else {
      encerrarTurno(data.km, data.ganhos || 0);
    }
  };

  const handleAddCorrida = (data: { plataforma: string; valor: number }) => {
    console.log('Nova corrida:', data);
  };

  const handleAddGasto = (data: { tipo: string; valor: number; descricao: string }) => {
    adicionarGasto({
      tipo: data.tipo as 'combustivel' | 'manutencao' | 'outros',
      valor: data.valor,
      descricao: data.descricao,
    });
  };

  const handleAddRevisao = async (data: {
    titulo: string;
    kmAtual: number;
    valorTotal: number;
    servicos: string;
    fotoUrl: string | null;
    fotoFile?: File;
  }) => {
    await adicionarRevisao({ ...data, fotoFile: data.fotoFile });
    if (data.kmAtual !== kmManutencao) {
      await setKmManutencao(data.kmAtual);
    }
    refetchTurnos();
  };

  const formatDuration = (startTimestamp: number): string => {
    const now = Date.now();
    const diff = now - startTimestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}min`;
  };

  const userName = user?.nome || 'Motorista';

  // if (isLoading) {
  //   return (
  //     <div className="min-h-screen bg-background flex items-center justify-center">
  //       <div className="animate-pulse text-primary">Carregando...</div>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen bg-background safe-bottom">
      {/* Header */}
      <header className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10 border border-primary/30">
              {user?.foto && user?.id ? (
                <AvatarImage src={getFileUrl('usuarios', user.id, user.foto)} alt="Foto" className="object-cover" />
              ) : null}
              <AvatarFallback className="bg-primary/20">
                <User className="h-5 w-5 text-primary" />
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-muted-foreground text-sm">Olá, {userName} 👋</p>
              <h1 className="text-xl font-bold text-foreground">
                {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h1>
            </div>
          </div>
          <Button
            onClick={handleTurnoAction}
            variant="outline"
            size="sm"
            className={emTurno
              ? "border-destructive text-destructive hover:bg-destructive/10"
              : "border-success text-success hover:bg-success/10"
            }
          >
            {emTurno ? (
              <>
                <Square className="h-4 w-4 mr-2" />
                Encerrar Turno
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Iniciar Turno
              </>
            )}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 space-y-4 pb-4">
        {/* Turno Ativo Banner */}
        {emTurno && turnoAtivo && (
          <div className="bg-success/10 border border-success/30 rounded-xl p-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-success animate-pulse" />
                <div>
                  <p className="text-success font-semibold text-sm">Em Turno</p>
                  <p className="text-muted-foreground text-xs">
                    Início: {turnoAtivo.turno.hora_inicio} • {formatDuration(turnoAtivo.iniciadoEm)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">KM Inicial</p>
                <p className="text-foreground font-semibold">
                  {turnoAtivo.turno.km_inicial.toLocaleString('pt-BR')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Hero Card - Lucro do Dia */}
        <div className="gradient-primary rounded-2xl p-6 animate-fade-in">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-5 w-5 text-white/80" />
            <span className="text-white/80 text-sm font-medium">Lucro Líquido Hoje</span>
          </div>
          <p className="text-4xl font-extrabold text-white tracking-tight">
            R$ {dadosDiarios.lucroLiquido.toFixed(2).replace('.', ',')}
          </p>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/20">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-success" />
                <span className="text-white text-sm">
                  +R$ {dadosDiarios.totalGanhos.toFixed(2).replace('.', ',')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowDown className="h-4 w-4 text-destructive" />
                <span className="text-white/80 text-sm">
                  -R$ {dadosDiarios.totalGastos.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
            <button
              onClick={() => navigate('/financas')}
              className="flex items-center gap-1 text-white/80 text-xs hover:text-white transition-colors"
            >
              Detalhes <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            title="KM Hoje"
            value={`${dadosDiarios.totalKm} km`}
            subtitle={getKmAtual() > 0 ? `Odômetro: ${getKmAtual().toLocaleString('pt-BR')} km` : 'Nenhum turno'}
            icon={Gauge}
            variant="primary"
          />
          <StatCard
            title="Turnos Hoje"
            value={turnosHoje.filter(t => t.status === 'finalizado').length.toString()}
            subtitle={emTurno ? '1 em andamento' : 'Nenhum ativo'}
            icon={List}
            variant="success"
          />
        </div>

        {/* Turnos do Dia */}
        {turnosHoje.filter(t => t.status === 'finalizado').length > 0 && (
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Turnos de Hoje</h3>
            </div>
            <div className="space-y-2">
              {turnosHoje.filter(t => t.status === 'finalizado').map((turno, index) => (
                <div
                  key={turno.id}
                  className="flex items-center justify-between py-2 px-3 bg-secondary/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-primary bg-primary/20 px-2 py-1 rounded">
                      #{index + 1}
                    </span>
                    <div>
                      <p className="text-sm text-foreground">
                        {turno.hora_inicio} - {turno.hora_fim || (turno.status === 'finalizado' ? 'Finalizado' : 'Em andamento')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {turno.km_final
                          ? `${turno.km_final - turno.km_inicial} km rodados`
                          : `Início: ${turno.km_inicial.toLocaleString('pt-BR')} km`
                        }
                      </p>
                    </div>
                  </div>
                  {turno.ganho_bruto !== undefined && (
                    <span className="text-success font-semibold text-sm">
                      +R$ {turno.ganho_bruto.toFixed(2).replace('.', ',')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weekly Chart */}
        <WeeklyChart data={dadosSemana} />

        {/* Maintenance Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-foreground">Manutenções</h2>
            <span className="text-sm text-primary">Ver todas</span>
          </div>
          {manutencoes.length > 0 ? (
            <div className="space-y-3">
              {manutencoes.slice(0, 2).map((item) => {
                const { progresso, kmRestante } = calcularProgresso(item);
                return (
                  <MaintenanceCard
                    key={item.id}
                    nome={item.nome}
                    tipo={item.tipo}
                    progresso={progresso}
                    kmRestante={kmRestante}
                    kmUltimaTroca={item.kmUltimaTroca}
                  />
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 glass-card rounded-xl">
              <p className="text-muted-foreground text-sm">Nenhuma manutenção cadastrada.</p>
              <p className="text-muted-foreground/60 text-xs mt-1">Vá em Manutenções para adicionar.</p>
            </div>
          )}
        </div>
      </main>

      {/* FAB */}
      <FAB
        onAddCorrida={() => setCorridaModalOpen(true)}
        onAddGasto={() => setAbastecimentoModalOpen(true)}
        onAddManutencao={() => setManutencaoModalOpen(true)}
        onAddDespesaDiaria={() => setDespesaDiariaModalOpen(true)}
        onAddRevisao={() => setRevisaoModalOpen(true)}
      />

      {/* Bottom Navigation */}
      <BottomNav />

      {/* Modals */}
      <TurnoModal
        open={turnoModalOpen}
        onOpenChange={setTurnoModalOpen}
        type={turnoModalType}
        turnoAtivo={turnoAtivo}
        kmAtual={user?.km_atual}
        onSubmit={handleTurnoSubmit}
      />

      <AddCorridaModal
        open={corridaModalOpen}
        onOpenChange={setCorridaModalOpen}
        onSubmit={handleAddCorrida}
      />

      <AddAbastecimentoModal
        open={abastecimentoModalOpen}
        onOpenChange={setAbastecimentoModalOpen}
        onSubmit={handleAddGasto}
      />

      <AddManutencaoModal
        open={manutencaoModalOpen}
        onOpenChange={setManutencaoModalOpen}
        onSubmit={handleAddGasto}
      />

      <AddDespesaDiariaModal
        open={despesaDiariaModalOpen}
        onOpenChange={setDespesaDiariaModalOpen}
        onSubmit={handleAddGasto}
      />

      <AddRevisaoModal
        open={revisaoModalOpen}
        onOpenChange={setRevisaoModalOpen}
        kmAtual={kmManutencao}
        onSubmit={handleAddRevisao}
      />

      <KmInicialAlert open={kmAlertOpen} onOpenChange={handleKmAlertChange} />
    </div>
  );
};

export default Index;
