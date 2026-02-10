import { useState } from 'react';
import { ClipboardCheck, Image, Calendar, MapPin, DollarSign } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { Revisao } from '@/hooks/useRevisoes';

interface RevisaoHistoricoProps {
  revisoes: Revisao[];
}

export function RevisaoHistorico({ revisoes }: RevisaoHistoricoProps) {
  const [fotoAberta, setFotoAberta] = useState<string | null>(null);

  if (revisoes.length === 0) return null;

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold text-foreground">Histórico de Revisões</h2>
        </div>

        {revisoes.map((revisao) => (
          <div
            key={revisao.id}
            className="glass-card rounded-xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-foreground font-semibold">{revisao.titulo}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {formatDate(revisao.data)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {revisao.kmAtual.toLocaleString('pt-BR')} km
                  </span>
                </div>
              </div>
              <span className="flex items-center gap-1 text-destructive font-bold text-sm">
                <DollarSign className="h-4 w-4" />
                R$ {revisao.valorTotal.toFixed(2).replace('.', ',')}
              </span>
            </div>

            {revisao.servicos && (
              <p className="text-sm text-muted-foreground bg-secondary/50 rounded-lg p-3">
                {revisao.servicos}
              </p>
            )}

            {revisao.fotoUrl && (
              <button
                onClick={() => setFotoAberta(revisao.fotoUrl)}
                className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 transition-colors"
              >
                <Image className="h-4 w-4" />
                Ver Nota Fiscal
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Full-screen Photo Viewer */}
      <Dialog open={!!fotoAberta} onOpenChange={(open) => !open && setFotoAberta(null)}>
        <DialogContent className="bg-background border-border max-w-lg mx-4 p-2">
          {fotoAberta && (
            <img
              src={fotoAberta}
              alt="Nota Fiscal"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg mt-6"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
