import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number | null;
  icon: LucideIcon;
  description?: string;
  className?: string;
  onClick?: () => void;
  isSelected?: boolean;
}

export const MetricCard = ({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  description,
  className,
  onClick,
  isSelected = false
}: MetricCardProps) => {
  const formatChange = (change: number) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(1)}%`;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-metric-positive';
    if (change < 0) return 'text-metric-negative';
    return 'text-metric-neutral';
  };

  return (
    <Card 
      className={cn(
        "metric-card cursor-pointer transition-all duration-300", 
        isSelected && "border-primary/50 bg-primary/5 shadow-lg shadow-primary/20",
        onClick && "hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10",
        className
      )}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-5 w-5 text-primary" />
      </CardHeader>
      
      <CardContent>
        <div className="space-y-1">
          <div className="text-2xl font-bold text-foreground">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </div>
          
          {change !== undefined && (
            <p
              className={cn(
                "text-xs font-medium",
                change === null ? "text-metric-neutral" : getChangeColor(change)
              )}
            >
              {change === null ? "—" : formatChange(change)} from last period
            </p>
          )}
          
          {description && (
            <p className="text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
