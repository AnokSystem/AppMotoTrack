import { AlertTriangle, Gauge } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';

interface KmInicialAlertProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function KmInicialAlert({ open, onOpenChange }: KmInicialAlertProps) {
  const navigate = useNavigate();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-sm mx-4">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center">
              <Gauge className="h-5 w-5 text-warning" />
            </div>
            <AlertDialogTitle className="text-foreground">
              Configure seu Odômetro
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-muted-foreground">
            Para que o controle de manutenção e quilometragem funcione corretamente,
            informe o <span className="text-foreground font-medium">KM atual da sua moto</span> nas
            configurações do veículo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="border-border">Depois</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => navigate('/config-moto')}
            className="bg-primary text-primary-foreground"
          >
            Ir para Configurações
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
