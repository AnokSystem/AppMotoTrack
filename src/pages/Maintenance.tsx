import { useState } from 'react';
import { Plus, Wrench, Pencil } from 'lucide-react';
import { BottomNav } from '@/components/BottomNav';
import { MaintenanceCard } from '@/components/MaintenanceCard';
import { AddRevisaoModal } from '@/components/AddRevisaoModal';
import { RevisaoHistorico } from '@/components/RevisaoHistorico';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useManutencoes } from '@/hooks/useManutencoes';
import { useRevisoes } from '@/hooks/useRevisoes';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const pecasDisponiveis = [
  { tipo: 'oleo' as const, nome: 'Troca de Óleo', emoji: '🛢️', intervalo: 2000 },
  { tipo: 'pneu' as const, nome: 'Pneu Traseiro', emoji: '🔘', intervalo: 10000 },
  { tipo: 'pneu' as const, nome: 'Pneu Dianteiro', emoji: '🔘', intervalo: 10000 },
  { tipo: 'relacao' as const, nome: 'Kit Relação', emoji: '⚙️', intervalo: 15000 },
  { tipo: 'pastilha' as const, nome: 'Pastilha de Freio', emoji: '🔧', intervalo: 10000 },
  { tipo: 'corrente' as const, nome: 'Lubrificar Corrente', emoji: '🔗', intervalo: 1000 },
  { tipo: 'revisao_geral' as const, nome: 'Revisão Geral', emoji: '📋', intervalo: 10000 },
];

const Maintenance = () => {
  const {
    manutencoes,
    kmAtual,
    isLoading,
    setKmAtual,
    confirmarTroca,
    adicionarManutencao,
    resetarManutencoes,
    calcularProgresso,
  } = useManutencoes();

  const { revisoes, adicionarRevisao } = useRevisoes();

  const [confirmItem, setConfirmItem] = useState<{ id: string; nome: string } | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [revisaoModalOpen, setRevisaoModalOpen] = useState(false);
  const [editKmOpen, setEditKmOpen] = useState(false);
  const [novoKm, setNovoKm] = useState('');
  const [selectedPeca, setSelectedPeca] = useState(0);

  const handleConfirmTroca = () => {
    if (confirmItem) {
      confirmarTroca(confirmItem.id);
      setConfirmItem(null);
    }
  };

  const handleAddManutencao = (e: React.FormEvent) => {
    e.preventDefault();
    const peca = pecasDisponiveis[selectedPeca];
    adicionarManutencao({
      nome: peca.nome,
      tipo: peca.tipo,
      kmUltimaTroca: kmAtual,
      intervaloRecomendado: peca.intervalo,
      icone: peca.tipo,
    });
    setAddModalOpen(false);
    setSelectedPeca(0);
  };

  const handleUpdateKm = (e: React.FormEvent) => {
    e.preventDefault();
    const km = parseInt(novoKm, 10);
    if (km > 0) {
      setKmAtual(km);
      setEditKmOpen(false);
      setNovoKm('');
    }
  };

  const handleAddRevisao = async (data: {
    titulo: string;
    kmAtual: number;
    valorTotal: number;
    servicos: string;
    fotoUrl: string | null;
    manutencoesSelecionadas: string[];
  }) => {
    await adicionarRevisao(data);

    // Reset selected maintenances
    if (data.manutencoesSelecionadas && data.manutencoesSelecionadas.length > 0) {
      await resetarManutencoes(data.manutencoesSelecionadas, data.kmAtual);
    }

    // Update KM if user changed it in the revisão form
    if (data.kmAtual !== kmAtual) {
      setKmAtual(data.kmAtual);
    }
  };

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
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Wrench className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Manutenções</h1>
              <button
                onClick={() => { setNovoKm(kmAtual.toString()); setEditKmOpen(true); }}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                KM Atual: {kmAtual.toLocaleString('pt-BR')}
                <Pencil className="h-3 w-3" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="border-accent text-accent hover:bg-accent/10"
              onClick={() => setRevisaoModalOpen(true)}
            >
              Revisão
            </Button>
            <Button
              size="icon"
              className="gradient-primary"
              onClick={() => setAddModalOpen(true)}
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Maintenance List */}
      <main className="px-4 pb-4 space-y-3">
        {manutencoes.map((item, index) => {
          const { progresso, kmRestante, emAlerta } = calcularProgresso(item);
          return (
            <div
              key={item.id}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <MaintenanceCard
                nome={item.nome}
                tipo={item.tipo}
                progresso={progresso}
                kmRestante={kmRestante}
                kmUltimaTroca={item.kmUltimaTroca}
                emAlerta={emAlerta}
                onClick={() => setConfirmItem({ id: item.id, nome: item.nome })}
              />
            </div>
          );
        })}

        {manutencoes.length === 0 && (
          <div className="text-center py-12">
            <Wrench className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Nenhuma manutenção cadastrada</p>
            <p className="text-sm text-muted-foreground/60 mt-1">
              Toque no "+" para adicionar
            </p>
          </div>
        )}

        {/* Revisão History Section */}
        <div className="pt-4">
          <RevisaoHistorico revisoes={revisoes} />
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />

      {/* Confirm Troca Dialog */}
      <AlertDialog open={!!confirmItem} onOpenChange={(open) => !open && setConfirmItem(null)}>
        <AlertDialogContent className="glass-card border-border max-w-sm mx-4">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Confirmar Troca
            </AlertDialogTitle>
            <AlertDialogDescription>
              Deseja confirmar a troca de <strong className="text-foreground">{confirmItem?.nome}</strong> no KM atual ({kmAtual.toLocaleString('pt-BR')})?
              <br /><br />
              A barra de progresso será resetada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-secondary text-foreground border-border">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmTroca}
              className="bg-success hover:bg-success/90 text-success-foreground"
            >
              Confirmar Troca
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Manutenção Modal */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="glass-card border-border max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <Wrench className="h-5 w-5 text-accent" />
              Nova Manutenção
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddManutencao} className="space-y-5 mt-4">
            <div className="space-y-2">
              <Label className="text-foreground">Peça / Serviço</Label>
              <div className="grid grid-cols-2 gap-2">
                {pecasDisponiveis.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedPeca(i)}
                    className={cn(
                      "py-3 px-3 rounded-xl font-medium transition-all text-sm flex items-center gap-2",
                      selectedPeca === i
                        ? "bg-accent text-accent-foreground ring-2 ring-accent/50"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span className="text-lg">{p.emoji}</span>
                    {p.nome}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-secondary/50 rounded-xl p-3">
              <p className="text-xs text-muted-foreground">KM da troca será registrado como</p>
              <p className="text-foreground font-semibold">{kmAtual.toLocaleString('pt-BR')} km</p>
              <p className="text-xs text-muted-foreground mt-1">
                Intervalo: {pecasDisponiveis[selectedPeca].intervalo.toLocaleString('pt-BR')} km
              </p>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              Adicionar Manutenção
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit KM Modal */}
      <Dialog open={editKmOpen} onOpenChange={setEditKmOpen}>
        <DialogContent className="glass-card border-border max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-foreground">Atualizar KM Atual</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateKm} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="novo-km" className="text-foreground">Quilometragem Atual</Label>
              <Input
                id="novo-km"
                type="number"
                inputMode="numeric"
                placeholder="Ex: 46000"
                value={novoKm}
                onChange={(e) => setNovoKm(e.target.value)}
                className="bg-secondary border-border text-foreground text-lg h-14"
                required
                autoFocus
              />
            </div>
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold gradient-primary text-primary-foreground"
            >
              Atualizar KM
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Revisão Modal */}
      <AddRevisaoModal
        open={revisaoModalOpen}
        onOpenChange={setRevisaoModalOpen}
        kmAtual={kmAtual}
        manutencoes={manutencoes}
        onSubmit={handleAddRevisao}
      />
    </div>
  );
};

export default Maintenance;
