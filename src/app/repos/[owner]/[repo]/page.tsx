'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HealthGauge } from '@/components/health/health-gauge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  GitPullRequest,
  Bug,
  ShieldAlert,
  Heart,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import type { HealthMetrics } from '@/lib/types';

interface RepoOverviewProps {
  params: Promise<{ owner: string; repo: string }>;
}

export default function RepoOverviewPage({ params }: RepoOverviewProps) {
  const { owner, repo } = use(params);
  const [health, setHealth] = useState<HealthMetrics | null>(null);
  const [prsCount, setPrsCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/repos/${owner}/${repo}/health`).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch(`/api/repos/${owner}/${repo}/prs`).then((r) =>
        r.ok ? r.json() : [],
      ),
    ])
      .then(([h, prs]) => {
        setHealth(h);
        setPrsCount(Array.isArray(prs) ? prs.length : 0);
      })
      .finally(() => setLoading(false));
  }, [owner, repo]);

  const basePath = `/repos/${owner}/${repo}`;

  const sections = [
    {
      href: `${basePath}/prs`,
      icon: GitPullRequest,
      title: 'Pull Requests',
      desc: prsCount !== null ? `${prsCount} PRs abiertas` : 'Cargando...',
      color: 'text-purple-600',
    },
    {
      href: `${basePath}/bugs`,
      icon: Bug,
      title: 'Bugs',
      desc: 'Detectar bugs potenciales con Claude',
      color: 'text-red-600',
    },
    {
      href: `${basePath}/practices`,
      icon: ShieldAlert,
      title: 'Malas Prácticas',
      desc: 'Anti-patterns, code smells, seguridad',
      color: 'text-orange-600',
    },
    {
      href: `${basePath}/health`,
      icon: Heart,
      title: 'Salud del Repo',
      desc: 'Branches, PRs viejas, actividad',
      color: 'text-green-600',
    },
    {
      href: `${basePath}/debt`,
      icon: CreditCard,
      title: 'Deuda Técnica',
      desc: 'TODOs, complejidad, archivos grandes',
      color: 'text-blue-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {owner}/{repo}
          </h1>
          <p className="text-sm text-muted-foreground">
            Vista general del repositorio
          </p>
        </div>
        {loading ? (
          <Skeleton className="h-24 w-24 rounded-full" />
        ) : (
          <HealthGauge score={health?.score ?? null} size="lg" />
        )}
      </div>

      {health && (
        <div className="flex gap-4 flex-wrap">
          <Badge variant="outline">
            {health.staleBranches} branches stale
          </Badge>
          <Badge variant="outline">{health.oldPRs} PRs viejas</Badge>
          <Badge variant="outline">
            {health.openIssuesCount} issues abiertas
          </Badge>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((section) => (
          <Link key={section.href} href={section.href}>
            <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <section.icon className={`h-5 w-5 ${section.color}`} />
                  <CardTitle className="text-base">{section.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{section.desc}</p>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
