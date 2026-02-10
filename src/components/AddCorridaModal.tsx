import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Route } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AddCorridaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { plataforma: string; valor: number }) => void;
}

export function AddCorridaModal({ open, onOpenChange, onSubmit }: AddCorridaModalProps) {
  const [plataforma, setPlataforma] = useState<'uber' | '99' | 'particular'>('uber');
  const [valor, setValor] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      plataforma,
      valor: parseFloat(valor) || 0,
    });
    setValor('');
    onOpenChange(false);
  };

  const plataformas = [
    { id: 'uber', label: 'Uber', color: 'bg-foreground' },
    { id: '99', label: '99', color: 'bg-accent' },
    { id: 'particular', label: 'Particular', color: 'bg-primary' },
  ] as const;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Route className="h-5 w-5 text-success" />
            Nova Corrida
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label className="text-foreground">Plataforma</Label>
            <div className="grid grid-cols-3 gap-2">
              {plataformas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlataforma(p.id)}
                  className={cn(
                    "py-3 px-4 rounded-xl font-medium transition-all",
                    plataforma === p.id
                      ? "gradient-primary text-white"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="valor" className="text-foreground">Valor da Corrida (R$)</Label>
            <Input
              id="valor"
              type="number"
              inputMode="decimal"
              step="0.01"
              placeholder="Ex: 15,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="bg-secondary border-border text-foreground text-lg h-12"
              required
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold gradient-success hover:opacity-90"
          >
            Registrar Corrida
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
