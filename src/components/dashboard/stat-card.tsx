import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  iconColor?: string;
  iconBg?: string;
  className?: string;
}

export function StatCard({ title, value, change, changeLabel, icon, iconColor, iconBg, className }: StatCardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div className={cn('card p-5 card-hover', className)}>
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm text-muted-foreground font-medium">{title}</p>
        <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0', iconBg ?? 'bg-[#2563EB]/10')}>
          <span className={cn('text-[#2563EB]', iconColor)}>{icon}</span>
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        {change !== undefined && (
          <div className="flex items-center gap-1.5 mt-1.5">
            {isPositive && <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />}
            {isNegative && <TrendingDown className="w-3.5 h-3.5 text-red-500" />}
            {!isPositive && !isNegative && <Minus className="w-3.5 h-3.5 text-muted-foreground" />}
            <span className={cn('text-xs font-medium',
              isPositive && 'text-emerald-600 dark:text-emerald-400',
              isNegative && 'text-red-600 dark:text-red-400',
              !isPositive && !isNegative && 'text-muted-foreground'
            )}>
              {isPositive && '+'}{change}%
            </span>
            {changeLabel && <span className="text-xs text-muted-foreground">{changeLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
