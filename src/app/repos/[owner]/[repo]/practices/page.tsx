'use client';

import { use } from 'react';
import { useScan } from '@/hooks/use-scan';
import { ScanTrigger } from '@/components/analysis/scan-trigger';
import { FindingsList } from '@/components/analysis/findings-list';
import { Badge } from '@/components/ui/badge';
import type { PracticeFinding } from '@/lib/types';

interface PracticesPageProps {
  params: Promise<{ owner: string; repo: string }>;
}

export default function PracticesPage({ params }: PracticesPageProps) {
  const { owner, repo } = use(params);
  const { findings, scanning, error, scan } = useScan<PracticeFinding>({
    url: `/api/repos/${owner}/${repo}/scan/practices`,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Malas Prácticas</h1>
        <p className="text-sm text-muted-foreground">
          Anti-patterns, code smells, vulnerabilidades y problemas de performance.
        </p>
      </div>

      <ScanTrigger
        label="Escanear Prácticas"
        scanning={scanning}
        onScan={scan}
      />

      {error && <p className="text-sm text-destructive">{error}</p>}

      {findings.length > 0 && (
        <FindingsList
          findings={findings}
          title="Malas Prácticas Detectadas"
          renderExtra={(f: PracticeFinding) => (
            <div className="flex gap-2">
              <Badge variant="outline" className="text-xs">
                {f.category}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {f.pattern}
              </Badge>
            </div>
          )}
        />
      )}
    </div>
  );
}
