'use client';

import type { ReviewFinding } from '@/lib/types';
import { FindingsList } from '@/components/analysis/findings-list';
import { Badge } from '@/components/ui/badge';

interface PRReviewPanelProps {
  findings: ReviewFinding[];
}

export function PRReviewPanel({ findings }: PRReviewPanelProps) {
  return (
    <FindingsList<ReviewFinding>
      findings={findings}
      title="Claude Review"
      renderExtra={(finding) => (
        <Badge variant="outline" className="text-xs shrink-0">
          {finding.category}
        </Badge>
      )}
    />
  );
}
