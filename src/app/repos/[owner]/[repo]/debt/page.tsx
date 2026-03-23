'use client';

import { use, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScanTrigger } from '@/components/analysis/scan-trigger';
import { SeverityBadge } from '@/components/analysis/severity-badge';
import { HealthGauge } from '@/components/health/health-gauge';
import type { DebtAnalysis } from '@/lib/types';

interface DebtPageProps {
  params: Promise<{ owner: string; repo: string }>;
}

export default function DebtPage({ params }: DebtPageProps) {
  const { owner, repo } = use(params);
  const [analysis, setAnalysis] = useState<DebtAnalysis | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async () => {
    setScanning(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${owner}/${repo}/debt`, {
        method: 'POST',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed');
      }
      const data = await res.json();
      setAnalysis(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Deuda Técnica</h1>
        <p className="text-sm text-muted-foreground">
          Análisis de TODOs, complejidad, archivos grandes y patrones problemáticos.
        </p>
      </div>

      <ScanTrigger
        label="Analizar Deuda Técnica"
        scanning={scanning}
        onScan={handleScan}
      />

      {error && <p className="text-sm text-destructive">{error}</p>}

      {analysis && (
        <>
          <div className="flex items-center gap-6">
            <HealthGauge score={analysis.score} size="lg" />
            <div>
              <h3 className="font-semibold">Score de Deuda</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {analysis.summary}
              </p>
            </div>
          </div>

          {analysis.items.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  Items de Deuda ({analysis.items.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.items.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 py-2 border-b last:border-0"
                    >
                      <SeverityBadge severity={item.severity} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {item.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground font-mono">
                            {item.file}:{item.line}
                          </span>
                        </div>
                        <p className="text-sm mt-1">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
