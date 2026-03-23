'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { GitPullRequest, Clock, User } from 'lucide-react';
import type { PullRequest } from '@/lib/types';

interface PRsPageProps {
  params: Promise<{ owner: string; repo: string }>;
}

export default function PRsPage({ params }: PRsPageProps) {
  const { owner, repo } = use(params);
  const [prs, setPrs] = useState<PullRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/repos/${owner}/${repo}/prs`)
      .then((r) => r.json())
      .then((data) => setPrs(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, [owner, repo]);

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'hoy';
    if (diffDays === 1) return 'ayer';
    return `hace ${diffDays} días`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pull Requests</h1>
        <Badge variant="secondary">
          {loading ? '...' : `${prs.length} abiertas`}
        </Badge>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      ) : prs.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No hay PRs abiertas en este repositorio.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {prs.map((pr) => (
            <Link
              key={pr.number}
              href={`/repos/${owner}/${repo}/prs/${pr.number}`}
            >
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <GitPullRequest className="h-4 w-4 text-green-600 shrink-0" />
                        <span className="font-medium text-sm truncate">
                          #{pr.number} {pr.title}
                        </span>
                        {pr.draft && (
                          <Badge variant="outline" className="text-xs">
                            Draft
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {pr.author}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(pr.createdAt)}
                        </span>
                        <span>{pr.headBranch} → {pr.baseBranch}</span>
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {pr.labels.map((label) => (
                        <Badge key={label} variant="outline" className="text-xs">
                          {label}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
