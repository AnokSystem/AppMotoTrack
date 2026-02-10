import { Droplets, Circle, Link2, Disc, Settings, ClipboardCheck, Wind, Zap } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  oleo: Droplets,
  pneu: Circle,
  relacao: Link2,
  pastilha: Disc,
  corrente: Settings,
  filtro_ar: Wind,
  vela: Zap,
  revisao_geral: ClipboardCheck,
};

interface MaintenanceCardProps {
  nome: string;
  tipo: string;
  progresso: number;
  kmRestante: number;
  kmUltimaTroca: number;
  emAlerta?: boolean;
  onClick?: () => void;
}

export function MaintenanceCard({ nome, tipo, progresso, kmRestante, kmUltimaTroca, emAlerta, onClick }: MaintenanceCardProps) {
  const Icon = iconMap[tipo] || Settings;
  
  const isUrgent = progresso >= 100;
  const isWarning = emAlerta || (progresso >= 80 && progresso < 100);

  return (
    <button
      onClick={onClick}
      className="w-full glass-card rounded-2xl p-4 text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] animate-fade-in"
    >
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center",
          isUrgent ? "bg-destructive/20" : isWarning ? "bg-warning/20" : "bg-primary/20"
        )}>
          <Icon className={cn(
            "h-6 w-6",
            isUrgent ? "text-destructive" : isWarning ? "text-warning" : "text-primary"
          )} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-foreground truncate">{nome}</h3>
            <span className={cn(
              "text-sm font-medium",
              isUrgent ? "text-destructive" : isWarning ? "text-warning" : "text-muted-foreground"
            )}>
              {isUrgent ? 'VENCIDO' : `${kmRestante.toLocaleString('pt-BR')} km`}
            </span>
          </div>
          
          <Progress 
            value={progresso} 
            className={cn(
              "h-2",
              isUrgent && "[&>div]:bg-destructive",
              isWarning && "[&>div]:bg-warning"
            )}
          />
          
          <p className="text-xs text-muted-foreground mt-1">
            Última troca: {kmUltimaTroca.toLocaleString('pt-BR')} km
          </p>
        </div>
      </div>
    </button>
  );
}
