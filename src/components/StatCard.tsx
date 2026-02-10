import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'destructive' | 'primary';
  className?: string;
}

export function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  variant = 'default',
  className 
}: StatCardProps) {
  const iconColors = {
    default: 'text-muted-foreground',
    success: 'text-success',
    destructive: 'text-destructive',
    primary: 'text-primary',
  };

  const valueColors = {
    default: 'text-foreground',
    success: 'text-success',
    destructive: 'text-destructive',
    primary: 'text-gradient',
  };

  return (
    <div className={cn(
      "glass-card rounded-2xl p-4 animate-fade-in",
      className
    )}>
      <div className="flex items-start justify-between mb-2">
        <span className="text-sm text-muted-foreground font-medium">{title}</span>
        <Icon className={cn("h-5 w-5", iconColors[variant])} />
      </div>
      <p className={cn("text-2xl font-bold tracking-tight", valueColors[variant])}>
        {value}
      </p>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      )}
    </div>
  );
}
