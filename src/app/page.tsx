'use client';

import { useRepos } from '@/hooks/use-repos';
import { RepoCard } from '@/components/dashboard/repo-card';
import { StatsGrid } from '@/components/dashboard/stats-grid';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { GitBranch, Plus } from 'lucide-react';

export default function DashboardPage() {
  const { repos, loading } = useRepos();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const totalPRs = repos.reduce((sum, r) => sum + (r.openPRs || 0), 0);
  const healthScores = repos.filter((r) => r.healthScore !== null);
  const avgHealth =
    healthScores.length > 0
      ? Math.round(
          healthScores.reduce((sum, r) => sum + (r.healthScore ?? 0), 0) /
            healthScores.length,
        )
      : null;
  const criticalCount = repos.filter((r) => r.topSeverity === 'critical').length;

  if (repos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <GitBranch className="h-16 w-16 text-muted-foreground/30" />
        <h2 className="text-xl font-semibold">Sin repositorios</h2>
        <p className="text-muted-foreground text-sm">
          Agregá tu primer repositorio para empezar a analizar código.
        </p>
        <Link href="/repos">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Agregar Repositorio
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StatsGrid
        totalRepos={repos.length}
        totalPRs={totalPRs}
        criticalFindings={criticalCount}
        avgHealth={avgHealth}
      />

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Repositorios</h2>
        <Link href="/repos">
          <Button variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Gestionar
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {repos.map((repo) => (
          <RepoCard key={`${repo.owner}/${repo.repo}`} repo={repo} />
        ))}
      </div>
    </div>
  );
}
