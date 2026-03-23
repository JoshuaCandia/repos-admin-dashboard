import { cn } from '@/lib/utils';

interface HealthGaugeProps {
  score: number | null;
  size?: 'sm' | 'md' | 'lg';
}

function getScoreColor(score: number): string {
  if (score >= 90) return 'text-green-600';
  if (score >= 70) return 'text-emerald-500';
  if (score >= 50) return 'text-yellow-500';
  if (score >= 30) return 'text-orange-500';
  return 'text-red-600';
}

function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excelente';
  if (score >= 70) return 'Bueno';
  if (score >= 50) return 'Regular';
  if (score >= 30) return 'Pobre';
  return 'Crítico';
}

const sizes = {
  sm: 'h-16 w-16 text-lg',
  md: 'h-24 w-24 text-2xl',
  lg: 'h-32 w-32 text-3xl',
};

export function HealthGauge({ score, size = 'md' }: HealthGaugeProps) {
  if (score === null) {
    return (
      <div className={cn('flex items-center justify-center rounded-full bg-muted', sizes[size])}>
        <span className="text-muted-foreground text-sm">N/A</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={cn(
          'flex items-center justify-center rounded-full border-4 font-bold',
          sizes[size],
          getScoreColor(score),
          score >= 70 ? 'border-green-200' : score >= 50 ? 'border-yellow-200' : 'border-red-200',
        )}
      >
        {score}
      </div>
      <span className={cn('text-xs font-medium', getScoreColor(score))}>
        {getScoreLabel(score)}
      </span>
    </div>
  );
}
