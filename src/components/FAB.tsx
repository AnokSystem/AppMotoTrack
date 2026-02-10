import { Plus, X, Route, Fuel, Wrench, Coffee, ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface FABProps {
  onAddCorrida: () => void;
  onAddGasto: () => void;
  onAddManutencao: () => void;
  onAddDespesaDiaria: () => void;
  onAddRevisao?: () => void;
}

export function FAB({ onAddCorrida, onAddGasto, onAddManutencao, onAddDespesaDiaria, onAddRevisao }: FABProps) {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { icon: Route, label: 'Corrida', onClick: onAddCorrida, color: 'bg-success' },
    { icon: Coffee, label: 'Extras/Lanche', onClick: onAddDespesaDiaria, color: 'bg-warning' },
    { icon: Fuel, label: 'Combustível', onClick: onAddGasto, color: 'bg-destructive' },
    { icon: Wrench, label: 'Manutenção', onClick: onAddManutencao, color: 'bg-accent' },
    ...(onAddRevisao ? [{ icon: ClipboardCheck, label: 'Revisão Geral', onClick: onAddRevisao, color: 'bg-primary' }] : []),
  ];

  return (
    <div className="fixed bottom-20 right-4 z-40 flex flex-col-reverse items-end gap-3">
      {/* Action buttons */}
      {isOpen && actions.map((action, index) => (
        <button
          key={action.label}
          onClick={() => {
            action.onClick();
            setIsOpen(false);
          }}
          className={cn(
            "flex items-center gap-3 pl-4 pr-3 py-3 rounded-full shadow-lg transition-all duration-200",
            action.color,
            "animate-fade-in"
          )}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <span className="text-sm font-medium text-white">{action.label}</span>
          <action.icon className="h-5 w-5 text-white" />
        </button>
      ))}

      {/* Main FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-14 h-14 rounded-full gradient-primary shadow-lg flex items-center justify-center transition-all duration-300",
          isOpen ? "rotate-45" : "animate-pulse-glow"
        )}
      >
        {isOpen ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <Plus className="h-6 w-6 text-white" />
        )}
      </button>
    </div>
  );
}
