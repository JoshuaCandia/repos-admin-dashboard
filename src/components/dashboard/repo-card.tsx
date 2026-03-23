import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitPullRequest, GitBranch } from 'lucide-react';
import { HealthGauge } from '@/components/health/health-gauge';
import { SeverityBadge } from '@/components/analysis/severity-badge';
import type { RepoSummary } from '@/lib/types';

interface RepoCardProps {
  repo: RepoSummary;
}

export function RepoCard({ repo }: RepoCardProps) {
  return (
    <Link href={`/repos/${repo.owner}/${repo.repo}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <CardTitle className="text-base truncate">
                {repo.owner}/{repo.repo}
              </CardTitle>
              {repo.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {repo.description}
                </p>
              )}
            </div>
            <HealthGauge score={repo.healthScore} size="sm" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <GitPullRequest className="h-3.5 w-3.5" />
              <span>{repo.openPRs} PRs</span>
            </div>
            {repo.language && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <GitBranch className="h-3.5 w-3.5" />
                <span>{repo.language}</span>
              </div>
            )}
            {repo.topSeverity && (
              <SeverityBadge severity={repo.topSeverity} />
            )}
            {repo.lastScanDate && (
              <Badge variant="outline" className="text-xs">
                Escaneado
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
