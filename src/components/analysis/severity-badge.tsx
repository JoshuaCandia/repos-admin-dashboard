import { Badge } from '@/components/ui/badge';
import type { Severity } from '@/lib/types';
import { cn } from '@/lib/utils';

const severityConfig: Record<Severity, { label: string; className: string }> = {
  critical: { label: 'Crítico', className: 'bg-red-600 text-white hover:bg-red-700' },
  high: { label: 'Alto', className: 'bg-orange-500 text-white hover:bg-orange-600' },
  medium: { label: 'Medio', className: 'bg-yellow-500 text-black hover:bg-yellow-600' },
  low: { label: 'Bajo', className: 'bg-blue-500 text-white hover:bg-blue-600' },
};

interface SeverityBadgeProps {
  severity: Severity;
  className?: string;
}

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  const config = severityConfig[severity];
  return (
    <Badge className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}
