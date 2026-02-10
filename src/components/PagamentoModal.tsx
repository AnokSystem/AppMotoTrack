import { useState } from 'react';
import { DollarSign } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { Cliente } from '@/types';

interface PagamentoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cliente: Cliente | null;
  onSubmit: (clienteId: string, valor: number, referencia: string) => void;
}

export function PagamentoModal({ open, onOpenChange, cliente, onSubmit }: PagamentoModalProps) {
  const now = new Date();
  const mesAtual = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const [valor, setValor] = useState('');
  const [referencia, setReferencia] = useState(mesAtual);

  const handleOpenChange = (value: boolean) => {
    if (value && cliente?.valor_mensal) {
      setValor(cliente.valor_mensal.toString());
    }
    if (!value) {
      setValor('');
      setReferencia(mesAtual);
    }
    onOpenChange(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliente) return;
    const parsedValor = parseFloat(valor);
    if (isNaN(parsedValor) || parsedValor <= 0) return;

    onSubmit(cliente.id, parsedValor, referencia.trim());
    onOpenChange(false);
  };

  if (!cliente) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="glass-card border-border max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <DollarSign className="h-5 w-5 text-success" />
            Registrar Pagamento
          </DialogTitle>
        </DialogHeader>

        <div className="bg-secondary/50 rounded-xl p-3 mt-2">
          <p className="text-sm text-muted-foreground">Cliente</p>
          <p className="text-foreground font-semibold">{cliente.nome}</p>
          {cliente.valor_mensal && (
            <p className="text-xs text-success mt-1">
              Contrato: R$ {cliente.valor_mensal.toFixed(2).replace('.', ',')} /mês
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label className="text-foreground">Valor (R$)</Label>
            <Input
              type="number"
              inputMode="decimal"
              step="0.01"
              placeholder="450,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
              autoFocus
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Referência</Label>
            <Input
              type="text"
              placeholder="Janeiro/2026"
              value={referencia}
              onChange={(e) => setReferencia(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
              maxLength={50}
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold gradient-success hover:opacity-90"
          >
            Confirmar Pagamento
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
