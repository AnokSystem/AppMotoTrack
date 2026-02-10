import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AddManutencaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { tipo: string; valor: number; descricao: string }) => void;
}

const pecas = [
  { id: 'oleo', label: 'Óleo', emoji: '🛢️' },
  { id: 'pneu', label: 'Pneu', emoji: '🔘' },
  { id: 'relacao', label: 'Relação', emoji: '⚙️' },
  { id: 'pastilha', label: 'Pastilha', emoji: '🔧' },
  { id: 'corrente', label: 'Corrente', emoji: '🔗' },
  { id: 'outros', label: 'Outros', emoji: '📦' },
] as const;

export function AddManutencaoModal({ open, onOpenChange, onSubmit }: AddManutencaoModalProps) {
  const [peca, setPeca] = useState<string>('oleo');
  const [valor, setValor] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selected = pecas.find(p => p.id === peca);
    onSubmit({
      tipo: 'manutencao',
      valor: parseFloat(valor) || 0,
      descricao: selected?.label || 'Manutenção',
    });
    setValor('');
    setPeca('oleo');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Wrench className="h-5 w-5 text-accent" />
            Nova Manutenção
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div className="space-y-2">
            <Label className="text-foreground">Peça / Serviço</Label>
            <div className="grid grid-cols-3 gap-2">
              {pecas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeca(p.id)}
                  className={cn(
                    "py-3 px-2 rounded-xl font-medium transition-all text-sm flex flex-col items-center gap-1",
                    peca === p.id
                      ? "bg-accent text-accent-foreground ring-2 ring-accent/50"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="text-lg">{p.emoji}</span>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="valor-manutencao" className="text-foreground">Valor (R$)</Label>
            <Input
              id="valor-manutencao"
              type="number"
              inputMode="decimal"
              step="0.01"
              placeholder="Ex: 80,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="bg-secondary border-border text-foreground text-lg h-14"
              required
              autoFocus
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            Registrar Manutenção
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
