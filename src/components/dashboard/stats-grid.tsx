import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GitPullRequest, Bug, ShieldAlert, Heart } from 'lucide-react';

interface StatsGridProps {
  totalRepos: number;
  totalPRs: number;
  criticalFindings: number;
  avgHealth: number | null;
}

export function StatsGrid({ totalRepos, totalPRs, criticalFindings, avgHealth }: StatsGridProps) {
  const stats = [
    {
      label: 'Repositorios',
      value: totalRepos,
      icon: GitPullRequest,
      color: 'text-blue-600',
    },
    {
      label: 'PRs Abiertas',
      value: totalPRs,
      icon: GitPullRequest,
      color: 'text-purple-600',
    },
    {
      label: 'Hallazgos Críticos',
      value: criticalFindings,
      icon: Bug,
      color: criticalFindings > 0 ? 'text-red-600' : 'text-green-600',
    },
    {
      label: 'Salud Promedio',
      value: avgHealth !== null ? `${avgHealth}%` : 'N/A',
      icon: Heart,
      color: avgHealth !== null && avgHealth >= 70 ? 'text-green-600' : 'text-yellow-600',
    },
  ];

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stat.color}`}>
              {stat.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
