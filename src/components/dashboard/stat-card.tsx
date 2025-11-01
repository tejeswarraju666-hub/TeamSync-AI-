import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LucideIcon, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    description?: string;
    trend?: string;
    trendDirection?: 'up' | 'down';
}

export function StatCard({ title, value, icon: Icon, description, trend, trendDirection }: StatCardProps) {
    const trendIcon = trendDirection === 'up' ? <TrendingUp className="h-4 w-4 text-emerald-500" /> : trendDirection === 'down' ? <TrendingDown className="h-4 w-4 text-destructive" /> : <ArrowRight className="h-4 w-4 text-muted-foreground" />;
    const trendColor = trendDirection === 'up' ? 'text-emerald-500' : 'text-destructive';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {trend && (
                <div className={cn("flex items-center gap-1", trendColor)}>
                    {trendIcon}
                    <span>{trend}</span>
                </div>
            )}
            {description && <span>{description}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
