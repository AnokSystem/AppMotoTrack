import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Fuel } from 'lucide-react';

interface AddAbastecimentoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { tipo: string; valor: number; descricao: string }) => void;
}

export function AddAbastecimentoModal({ open, onOpenChange, onSubmit }: AddAbastecimentoModalProps) {
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      tipo: 'combustivel',
      valor: parseFloat(valor) || 0,
      descricao: descricao || 'Combustível',
    });
    setValor('');
    setDescricao('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Fuel className="h-5 w-5 text-destructive" />
            Registrar Abastecimento
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="valor-abastecimento" className="text-foreground">Valor (R$)</Label>
            <Input
              id="valor-abastecimento"
              type="number"
              inputMode="decimal"
              step="0.01"
              placeholder="Ex: 25,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="bg-secondary border-border text-foreground text-lg h-14"
              required
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao-abastecimento" className="text-foreground">
              Descrição (opcional)
            </Label>
            <Input
              id="descricao-abastecimento"
              type="text"
              placeholder="Ex: Gasolina aditivada"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold bg-destructive hover:bg-destructive/90"
          >
            Registrar Abastecimento
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
