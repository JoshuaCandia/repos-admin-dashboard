'use client';

import { use } from 'react';
import { useScan } from '@/hooks/use-scan';
import { ScanTrigger } from '@/components/analysis/scan-trigger';
import { FindingsList } from '@/components/analysis/findings-list';
import { Badge } from '@/components/ui/badge';
import type { BugFinding } from '@/lib/types';

interface BugsPageProps {
  params: Promise<{ owner: string; repo: string }>;
}

export default function BugsPage({ params }: BugsPageProps) {
  const { owner, repo } = use(params);
  const { findings, scanning, error, scan } = useScan<BugFinding>({
    url: `/api/repos/${owner}/${repo}/scan/bugs`,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Detección de Bugs</h1>
        <p className="text-sm text-muted-foreground">
          Escaneo de código con Claude para detectar bugs potenciales.
        </p>
      </div>

      <ScanTrigger
        label="Escanear Bugs"
        scanning={scanning}
        onScan={scan}
      />

      {error && <p className="text-sm text-destructive">{error}</p>}

      {findings.length > 0 && (
        <FindingsList
          findings={findings}
          title="Bugs Detectados"
          renderExtra={(f: BugFinding) => (
            <div className="flex gap-2">
              <Badge variant="outline" className="text-xs">
                {f.bugType}
              </Badge>
              <Badge variant="outline" className="text-xs">
                Confianza: {Math.round(f.confidence * 100)}%
              </Badge>
            </div>
          )}
        />
      )}
    </div>
  );
}
