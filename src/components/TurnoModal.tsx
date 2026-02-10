import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Play, Square, Clock } from 'lucide-react';
import type { TurnoAtivo } from '@/types';

interface TurnoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'start' | 'end';
  turnoAtivo?: TurnoAtivo | null;
  kmAtual?: number;
  onSubmit: (data: { km: number; ganhos?: number }) => void;
}

export function TurnoModal({ open, onOpenChange, type, turnoAtivo, kmAtual, onSubmit }: TurnoModalProps) {
  const [km, setKm] = useState('');
  const [ganhos, setGanhos] = useState('');

  // Pre-fill KM when modal opens
  useEffect(() => {
    if (open) {
      if (type === 'start' && kmAtual && kmAtual > 0) {
        setKm(String(kmAtual));
      } else {
        setKm('');
      }
      setGanhos('');
    }
  }, [open, type, kmAtual]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      km: parseFloat(km) || 0,
      ganhos: type === 'end' ? parseFloat(ganhos) || 0 : undefined,
    });
    setKm('');
    setGanhos('');
    onOpenChange(false);
  };

  const formatDuration = (startTimestamp: number): string => {
    const now = Date.now();
    const diff = now - startTimestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}min`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            {type === 'start' ? (
              <>
                <Play className="h-5 w-5 text-success" />
                Iniciar Turno
              </>
            ) : (
              <>
                <Square className="h-5 w-5 text-destructive" />
                Encerrar Turno
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* Mostrar info do turno ativo ao encerrar */}
        {type === 'end' && turnoAtivo && (
          <div className="bg-secondary/50 rounded-lg p-3 space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Turno iniciado às {turnoAtivo.turno.hora_inicio}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Duração:</span>
              <span className="text-foreground font-medium">
                {formatDuration(turnoAtivo.iniciadoEm)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">KM Inicial:</span>
              <span className="text-foreground font-medium">
                {turnoAtivo.turno.km_inicial.toLocaleString('pt-BR')} km
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="km" className="text-foreground">
              {type === 'start' ? 'KM Inicial da Moto' : 'KM Final da Moto'}
            </Label>
            <Input
              id="km"
              type="number"
              inputMode="decimal"
              placeholder={type === 'start' ? 'Ex: 45.230' : 'Ex: 45.280'}
              value={km}
              onChange={(e) => setKm(e.target.value)}
              className="bg-secondary border-border text-foreground text-lg h-12"
              required
            />
            {type === 'end' && turnoAtivo && km && (
              <p className="text-xs text-muted-foreground">
                KM rodados neste turno: {Math.max(0, parseFloat(km) - turnoAtivo.turno.km_inicial).toFixed(1)} km
              </p>
            )}
          </div>

          {type === 'end' && (
            <div className="space-y-2">
              <Label htmlFor="ganhos" className="text-foreground">
                Ganhos deste Turno (R$)
              </Label>
              <Input
                id="ganhos"
                type="number"
                inputMode="decimal"
                step="0.01"
                placeholder="Ex: 150,00"
                value={ganhos}
                onChange={(e) => setGanhos(e.target.value)}
                className="bg-secondary border-border text-foreground text-lg h-12"
                required
              />
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold gradient-primary hover:opacity-90"
          >
            {type === 'start' ? 'Iniciar Turno' : 'Finalizar Turno'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
