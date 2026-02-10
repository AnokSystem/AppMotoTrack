import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';

interface WeeklyChartProps {
  data: Array<{
    dia: string;
    ganhos: number;
    gastos: number;
  }>;
}

export function WeeklyChart({ data }: WeeklyChartProps) {
  return (
    <div className="glass-card rounded-2xl p-4 animate-fade-in">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">Resumo Semanal</h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2}>
            <XAxis 
              dataKey="dia" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: 'hsl(240, 5%, 65%)', fontSize: 11 }}
            />
            <YAxis hide />
            <Bar dataKey="ganhos" radius={[4, 4, 0, 0]} maxBarSize={24}>
              {data.map((_, index) => (
                <Cell key={`ganhos-${index}`} fill="hsl(142, 76%, 36%)" />
              ))}
            </Bar>
            <Bar dataKey="gastos" radius={[4, 4, 0, 0]} maxBarSize={24}>
              {data.map((_, index) => (
                <Cell key={`gastos-${index}`} fill="hsl(0, 72%, 51%)" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-center gap-6 mt-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-success" />
          <span className="text-xs text-muted-foreground">Ganhos</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-destructive" />
          <span className="text-xs text-muted-foreground">Gastos</span>
        </div>
      </div>
    </div>
  );
}
