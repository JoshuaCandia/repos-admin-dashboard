'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DebtAnalysis } from '@/lib/types';

interface DebtScoreCardProps {
  analysis: DebtAnalysis | null;
  isLoading?: boolean;
}

function getScoreColor(score: number): string {
  if (score >= 75) return 'text-green-600 dark:text-green-400';
  if (score >= 50) return 'text-yellow-600 dark:text-yellow-400';
  if (score >= 25) return 'text-orange-600 dark:text-orange-400';
  return 'text-red-600 dark:text-red-400';
}

function getScoreLabel(score: number): string {
  if (score >= 75) return 'Healthy';
  if (score >= 50) return 'Moderate Debt';
  if (score >= 25) return 'Significant Debt';
  return 'Critical Debt';
}

export function DebtScoreCard({ analysis, isLoading }: DebtScoreCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tech Debt Score</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-muted-foreground">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            Analyzing...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analysis) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tech Debt Score</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Run a debt analysis to see your score.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tech Debt Score</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className={`text-5xl font-bold ${getScoreColor(analysis.score)}`}>
              {analysis.score}
            </div>
            <div className={`text-sm font-medium mt-1 ${getScoreColor(analysis.score)}`}>
              {getScoreLabel(analysis.score)}
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">{analysis.summary}</p>
            <div className="mt-2 text-xs text-muted-foreground">
              {analysis.items.length} items found
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
