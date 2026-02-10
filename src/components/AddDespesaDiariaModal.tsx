import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Coffee } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AddDespesaDiariaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { tipo: string; valor: number; descricao: string }) => void;
}

const categorias = [
  { id: 'lanche', label: 'Lanche', emoji: '🍔' },
  { id: 'agua', label: 'Água', emoji: '💧' },
  { id: 'estacionamento', label: 'Estacionamento', emoji: '🅿️' },
  { id: 'outros', label: 'Outros', emoji: '📦' },
] as const;

export function AddDespesaDiariaModal({ open, onOpenChange, onSubmit }: AddDespesaDiariaModalProps) {
  const [categoria, setCategoria] = useState<string>('lanche');
  const [valor, setValor] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cat = categorias.find(c => c.id === categoria);
    onSubmit({
      tipo: 'outros',
      valor: parseFloat(valor) || 0,
      descricao: cat?.label || 'Despesa diária',
    });
    setValor('');
    setCategoria('lanche');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Coffee className="h-5 w-5 text-warning" />
            Extras / Lanche
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div className="space-y-2">
            <Label className="text-foreground">Categoria</Label>
            <div className="grid grid-cols-2 gap-2">
              {categorias.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoria(cat.id)}
                  className={cn(
                    "py-3 px-3 rounded-xl font-medium transition-all text-sm flex items-center justify-center gap-2",
                    categoria === cat.id
                      ? "bg-primary text-primary-foreground ring-2 ring-primary/50"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span>{cat.emoji}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="valor-despesa" className="text-foreground">Valor (R$)</Label>
            <Input
              id="valor-despesa"
              type="number"
              inputMode="decimal"
              step="0.01"
              placeholder="Ex: 15,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="bg-secondary border-border text-foreground text-lg h-14"
              required
              autoFocus
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold gradient-primary"
          >
            Confirmar Despesa
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
