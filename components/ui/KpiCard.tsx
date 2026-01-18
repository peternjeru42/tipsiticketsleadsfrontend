import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  title: string;
  value: number | string;
  delta?: {
    value: number;
    isPositive: boolean;
  };
  helperText?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function KpiCard({
  title,
  value,
  delta,
  helperText,
  icon,
  className,
}: KpiCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {delta && (
          <div className={cn('text-xs font-medium', delta.isPositive ? 'text-green-600' : 'text-red-600')}>
            <span className="inline-flex items-center gap-1">
              {delta.isPositive ? (
                <ArrowUp className="h-3 w-3" />
              ) : (
                <ArrowDown className="h-3 w-3" />
              )}
              {Math.abs(delta.value)}% vs last period
            </span>
          </div>
        )}
        {helperText && <p className="text-xs text-muted-foreground mt-1">{helperText}</p>}
      </CardContent>
    </Card>
  );
}
