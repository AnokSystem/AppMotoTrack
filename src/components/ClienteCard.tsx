import { Phone, MapPin, Clock, DollarSign, MessageCircle, AlertTriangle, CalendarClock, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { Cliente } from '@/types';

interface ClienteCardProps {
  client: Cliente;
  index: number;
  vencimentoStatus?: 'vencido' | 'proximo' | 'ok';
  onWhatsApp: (celular: string, mensagem: string) => void;
  onRegistrarPagamento: (cliente: Cliente) => void;
  onOpenMaps: (endereco: string) => void;
  onEdit?: (cliente: Cliente) => void;
  onDelete?: (cliente: Cliente) => void;
}

export function ClienteCard({ client, index, vencimentoStatus = 'ok', onWhatsApp, onRegistrarPagamento, onOpenMaps, onEdit, onDelete }: ClienteCardProps) {
  console.log('ClienteCard render:', { id: client.id, nome: client.nome, hasOnDelete: !!onDelete });
  const handleCall = () => {
    window.open(`tel:${client.celular}`, '_self');
  };

  const trechosCount = client.trechos?.length || 0;

  return (
    <div
      className={`glass-card rounded-2xl p-4 animate-fade-in ${vencimentoStatus === 'vencido' ? 'border-destructive/50' :
        vencimentoStatus === 'proximo' ? 'border-warning/50' : ''
        }`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Vencimento Alert */}
      {vencimentoStatus !== 'ok' && client.tipo === 'mensalista' && (
        <div className={`flex items-center gap-2 mb-3 p-2 rounded-lg text-xs font-medium ${vencimentoStatus === 'vencido'
          ? 'bg-destructive/10 text-destructive'
          : 'bg-warning/10 text-warning'
          }`}>
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          {vencimentoStatus === 'vencido'
            ? `Pagamento vencido! (dia ${client.dia_vencimento})`
            : `Vencimento próximo (dia ${client.dia_vencimento})`
          }
        </div>
      )}

      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-foreground">{client.nome}</h3>
          {!client.ativo && (
            <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
              Inativo
            </span>
          )}
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${client.tipo === 'mensalista'
            ? 'bg-primary/20 text-primary'
            : 'bg-secondary text-muted-foreground'
            }`}>
            {client.tipo === 'mensalista' ? 'Mensal' : 'Avulso'}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="space-y-1.5 mb-3">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Phone className="h-3.5 w-3.5 shrink-0" />
          <span className="text-sm">{client.celular}</span>
        </div>

        {/* Trechos summary for mensalistas */}
        {client.tipo === 'mensalista' && trechosCount > 0 && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5 shrink-0" />
            <span className="text-sm">
              {trechosCount} {trechosCount === 1 ? 'trecho' : 'trechos'} diários
            </span>
            <div className="flex gap-1 ml-1">
              {client.trechos!.slice(0, 4).map(t => (
                <span key={t.id} className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                  {t.horario}
                </span>
              ))}
              {trechosCount > 4 && (
                <span className="text-xs text-muted-foreground">+{trechosCount - 4}</span>
              )}
            </div>
          </div>
        )}

        {client.tipo === 'mensalista' && client.dias_semana && client.dias_semana.length > 0 && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="text-xs text-primary">
              {client.dias_semana.join(', ')}
            </span>
          </div>
        )}

        {/* Avulso addresses */}
        {client.tipo === 'avulso' && client.endereco_origem && (
          <button
            onClick={() => onOpenMaps(client.endereco_origem!)}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors w-full text-left"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="text-sm truncate">{client.endereco_origem}</span>
          </button>
        )}

        {client.tipo === 'avulso' && client.endereco_destino && (
          <button
            onClick={() => onOpenMaps(client.endereco_destino!)}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors w-full text-left"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-destructive" />
            <span className="text-sm truncate">{client.endereco_destino}</span>
          </button>
        )}

        {/* Financial info */}
        {client.tipo === 'mensalista' && client.valor_mensal && (
          <div className="flex items-center gap-1.5 text-success">
            <DollarSign className="h-3.5 w-3.5 shrink-0" />
            <span className="text-sm font-medium">
              R$ {client.valor_mensal.toFixed(2).replace('.', ',')} /mês
            </span>
            {client.dia_vencimento && (
              <span className="text-xs text-muted-foreground ml-1">
                (venc. dia {client.dia_vencimento})
              </span>
            )}
          </div>
        )}

        {client.tipo === 'avulso' && client.valor_corrida > 0 && (
          <div className="flex items-center gap-1.5 text-success">
            <DollarSign className="h-3.5 w-3.5 shrink-0" />
            <span className="text-sm font-medium">
              R$ {client.valor_corrida.toFixed(2).replace('.', ',')} /corrida
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="h-9 w-9 p-0 border-border"
          onClick={handleCall}
        >
          <Phone className="h-4 w-4" />
        </Button>

        {onDelete && (
          <Button
            size="sm"
            variant="destructive"
            className="h-9 w-9 p-0"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(client);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}

        <Popover>
          <PopoverTrigger asChild>
            <Button
              size="sm"
              className="h-9 flex-1 gradient-success text-sm font-medium"
            >
              <MessageCircle className="h-4 w-4 mr-1" />
              WhatsApp
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-2 glass-card border-border" align="start">
            <div className="space-y-1">
              <button
                onClick={() => onWhatsApp(client.celular, 'Estou a caminho!')}
                className="w-full text-left text-sm px-3 py-2.5 rounded-lg hover:bg-secondary transition-colors text-foreground"
              >
                🏍️ Estou a caminho!
              </button>
              <button
                onClick={() => onWhatsApp(client.celular, 'Cheguei no local de busca!')}
                className="w-full text-left text-sm px-3 py-2.5 rounded-lg hover:bg-secondary transition-colors text-foreground"
              >
                📍 Cheguei no local de busca!
              </button>
              <button
                onClick={() => onWhatsApp(client.celular, '')}
                className="w-full text-left text-sm px-3 py-2.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground"
              >
                ✉️ Mensagem livre...
              </button>
            </div>
          </PopoverContent>
        </Popover>

        {client.tipo === 'mensalista' && (
          <Button
            size="sm"
            variant="outline"
            className={`h-9 text-sm ${vencimentoStatus === 'vencido'
              ? 'border-destructive text-destructive hover:bg-destructive/10'
              : 'border-success text-success hover:bg-success/10'
              }`}
            onClick={() => onRegistrarPagamento(client)}
          >
            <DollarSign className="h-4 w-4 mr-1" />
            Pgto
          </Button>
        )}

        <Button
          size="sm"
          variant="ghost"
          className="h-9 w-9 p-0 hover:bg-secondary"
          onClick={() => onEdit && onEdit(client)}
        >
          <Pencil className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}
