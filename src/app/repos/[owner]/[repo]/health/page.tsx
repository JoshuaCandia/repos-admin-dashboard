'use client';

import { use, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { HealthGauge } from '@/components/health/health-gauge';
import { GitBranch, GitPullRequest, AlertCircle, Clock } from 'lucide-react';
import type { HealthMetrics } from '@/lib/types';

interface HealthPageProps {
  params: Promise<{ owner: string; repo: string }>;
}

export default function HealthPage({ params }: HealthPageProps) {
  const { owner, repo } = use(params);
  const [health, setHealth] = useState<HealthMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/repos/${owner}/${repo}/health`)
      .then((r) => {
        if (!r.ok) throw new Error('Failed');
        return r.json();
      })
      .then(setHealth)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [owner, repo]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !health) {
    return <p className="text-destructive">{error || 'No se pudo cargar'}</p>;
  }

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Salud del Repo</h1>
          <p className="text-sm text-muted-foreground">
            Métricas de salud basadas en actividad y mantenimiento.
          </p>
        </div>
        <HealthGauge score={health.score} size="lg" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <GitBranch className="h-4 w-4" />
              Branches Stale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{health.staleBranches}</p>
            <p className="text-xs text-muted-foreground">(&gt;30 días sin actividad)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <GitPullRequest className="h-4 w-4" />
              PRs Viejas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{health.oldPRs}</p>
            <p className="text-xs text-muted-foreground">(&gt;7 días abiertas)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Issues Abiertas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{health.openIssuesCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Último Commit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold">{formatDate(health.lastCommitDate)}</p>
          </CardContent>
        </Card>
      </div>

      {health.commitFrequency.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Actividad (últimas 12 semanas)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-24">
              {health.commitFrequency.map((count, i) => {
                const max = Math.max(...health.commitFrequency, 1);
                const height = (count / max) * 100;
                return (
                  <div
                    key={i}
                    className="flex-1 bg-primary/80 rounded-t-sm min-h-[2px] transition-all"
                    style={{ height: `${height}%` }}
                    title={`Semana ${i + 1}: ${count} commits`}
                  />
                );
              })}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>12 sem atrás</span>
              <span>Esta semana</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
