import { Clock, MapPin, MessageCircle, Navigation, CheckCircle2, Circle } from 'lucide-react';
import type { TrechoAgenda } from '@/types';

interface AgendaDiaProps {
  agenda: TrechoAgenda[];
  onWhatsApp: (celular: string, mensagem: string) => void;
  onOpenMaps: (endereco: string) => void;
  onToggleRealizado: (clienteId: string, trechoId: string) => void;
}

export function AgendaDia({ agenda, onWhatsApp, onOpenMaps, onToggleRealizado }: AgendaDiaProps) {
  if (agenda.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Nenhum trecho agendado para hoje.</p>
        <p className="text-xs text-muted-foreground mt-1">Cadastre mensalistas com dias da semana para ver a agenda.</p>
      </div>
    );
  }

  const realizadosCount = agenda.filter(t => t.realizado).length;

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Roteiro do Dia</h3>
          </div>
          <span className="text-xs font-bold bg-primary/20 text-primary px-2.5 py-1 rounded-full">
            {realizadosCount}/{agenda.length} feitos
          </span>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-border" />

        <div className="space-y-1">
          {agenda.map((item, idx) => {
            const trechoKey = `${item.clienteId}_${item.trechoId}`;
            return (
              <div
                key={trechoKey}
                className={`relative flex gap-3 p-3 rounded-xl transition-all ${
                  item.realizado
                    ? 'opacity-60'
                    : 'glass-card'
                }`}
              >
                {/* Timeline Dot */}
                <button
                  onClick={() => onToggleRealizado(item.clienteId, item.trechoId)}
                  className="relative z-10 shrink-0 mt-0.5"
                >
                  {item.realizado ? (
                    <CheckCircle2 className="h-6 w-6 text-success" />
                  ) : (
                    <Circle className="h-6 w-6 text-primary" />
                  )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-sm font-bold ${item.realizado ? 'text-muted-foreground line-through' : 'text-primary'}`}>
                      {item.horario}
                    </span>
                    <span className={`text-sm font-semibold truncate ${item.realizado ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                      {item.clienteNome}
                    </span>
                  </div>

                  <div className={`text-xs font-medium mb-2 ${item.realizado ? 'text-muted-foreground' : 'text-accent'}`}>
                    {item.trajeto}
                  </div>

                  {/* Addresses */}
                  {item.origem && (
                    <button
                      onClick={() => onOpenMaps(item.origem)}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors mb-0.5"
                    >
                      <MapPin className="h-3 w-3 shrink-0 text-success" />
                      <span className="truncate">{item.origem}</span>
                    </button>
                  )}
                  {item.destino && (
                    <button
                      onClick={() => onOpenMaps(item.destino)}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                    >
                      <MapPin className="h-3 w-3 shrink-0 text-destructive" />
                      <span className="truncate">{item.destino}</span>
                    </button>
                  )}

                  {/* Quick Actions */}
                  {!item.realizado && (
                    <div className="flex gap-1.5 mt-2">
                      <button
                        onClick={() => onWhatsApp(
                          item.clienteCelular,
                          `Estou chegando para o trecho das ${item.horario}!`
                        )}
                        className="text-xs bg-success/20 text-success px-2.5 py-1.5 rounded-lg font-medium hover:bg-success/30 transition-colors flex items-center gap-1"
                      >
                        <MessageCircle className="h-3 w-3" />
                        A caminho
                      </button>

                      {item.origem && (
                        <button
                          onClick={() => {
                            const origin = encodeURIComponent(item.origem);
                            const dest = encodeURIComponent(item.destino);
                            window.open(
                              `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}`,
                              '_blank'
                            );
                          }}
                          className="text-xs bg-primary/20 text-primary px-2.5 py-1.5 rounded-lg font-medium hover:bg-primary/30 transition-colors flex items-center gap-1"
                        >
                          <Navigation className="h-3 w-3" />
                          Rota
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
