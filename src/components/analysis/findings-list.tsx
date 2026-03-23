'use client';

import { useState } from 'react';
import type { Finding, Severity } from '@/lib/types';
import { SeverityBadge } from './severity-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface FindingsListProps<T extends Finding> {
  findings: T[];
  title: string;
  renderExtra?: (finding: T) => React.ReactNode;
}

const severityOrder: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function FindingsList<T extends Finding>({
  findings,
  title,
  renderExtra,
}: FindingsListProps<T>) {
  const [filter, setFilter] = useState<Severity | 'all'>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const filtered = findings
    .filter((f) => filter === 'all' || f.severity === filter)
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const counts = findings.reduce(
    (acc, f) => {
      acc[f.severity] = (acc[f.severity] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Badge variant="secondary">{findings.length} hallazgos</Badge>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button
          size="sm"
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
        >
          Todos ({findings.length})
        </Button>
        {(['critical', 'high', 'medium', 'low'] as Severity[]).map((sev) => (
          <Button
            key={sev}
            size="sm"
            variant={filter === sev ? 'default' : 'outline'}
            onClick={() => setFilter(sev)}
          >
            <SeverityBadge severity={sev} className="mr-1" />
            {counts[sev] || 0}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No se encontraron hallazgos
            {filter !== 'all' && ' con este filtro'}.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((finding) => {
            const isExpanded = expandedIds.has(finding.id);
            return (
              <Card key={finding.id}>
                <CardHeader
                  className="cursor-pointer py-3"
                  onClick={() => toggleExpanded(finding.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <SeverityBadge severity={finding.severity} />
                      <CardTitle className="text-sm font-medium truncate">
                        {finding.title}
                      </CardTitle>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">
                        {finding.file}:{finding.lineStart}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="pt-0 space-y-3">
                    <p className="text-sm text-muted-foreground">
                      {finding.description}
                    </p>

                    {finding.codeSnippet && (
                      <div>
                        <p className="text-xs font-semibold mb-1">Código:</p>
                        <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
                          <code>{finding.codeSnippet}</code>
                        </pre>
                      </div>
                    )}

                    {finding.suggestion && (
                      <div>
                        <p className="text-xs font-semibold mb-1">Sugerencia:</p>
                        <pre className="bg-green-50 dark:bg-green-950 p-3 rounded-md text-xs overflow-x-auto">
                          <code>{finding.suggestion}</code>
                        </pre>
                      </div>
                    )}

                    {renderExtra?.(finding)}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
