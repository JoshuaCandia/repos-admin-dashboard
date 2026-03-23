'use client';

import { use, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScanTrigger } from '@/components/analysis/scan-trigger';
import { FindingsList } from '@/components/analysis/findings-list';
import { SeverityBadge } from '@/components/analysis/severity-badge';
import type { PullRequest, PRFile, ReviewFinding } from '@/lib/types';

interface PRDetailPageProps {
  params: Promise<{ owner: string; repo: string; number: string }>;
}

export default function PRDetailPage({ params }: PRDetailPageProps) {
  const { owner, repo, number } = use(params);
  const [pr, setPr] = useState<PullRequest | null>(null);
  const [files, setFiles] = useState<PRFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [findings, setFindings] = useState<ReviewFinding[]>([]);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/repos/${owner}/${repo}/prs/${number}`)
      .then((r) => r.json())
      .then((data) => {
        setPr(data.pr);
        setFiles(data.files || []);
      })
      .finally(() => setLoading(false));
  }, [owner, repo, number]);

  const handleReview = async () => {
    setReviewing(true);
    setReviewError(null);
    try {
      const res = await fetch(
        `/api/repos/${owner}/${repo}/prs/${number}/review`,
        { method: 'POST' },
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Review failed');
      }
      const data = await res.json();
      setFindings(Array.isArray(data) ? data : []);
    } catch (e) {
      setReviewError(e instanceof Error ? e.message : 'Error');
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 rounded-lg" />
      </div>
    );
  }

  if (!pr) {
    return <p className="text-muted-foreground">PR no encontrada.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          #{pr.number} {pr.title}
        </h1>
        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
          <span>{pr.author}</span>
          <span>{pr.headBranch} → {pr.baseBranch}</span>
          <Badge variant="outline">
            +{pr.additions} -{pr.deletions}
          </Badge>
          <Badge variant="outline">
            {pr.changedFiles} archivos
          </Badge>
        </div>
      </div>

      {pr.body && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Descripción</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{pr.body}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Archivos Modificados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {files.map((f) => (
              <div
                key={f.filename}
                className="flex items-center justify-between text-xs py-1"
              >
                <span className="font-mono truncate">{f.filename}</span>
                <span className="text-muted-foreground">
                  +{f.additions} -{f.deletions}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <ScanTrigger
          label="Review con Claude"
          scanning={reviewing}
          onScan={handleReview}
        />

        {reviewError && (
          <p className="text-sm text-destructive">{reviewError}</p>
        )}

        {findings.length > 0 && (
          <FindingsList
            findings={findings}
            title="Resultados del Review"
            renderExtra={(f: ReviewFinding) => (
              <Badge variant="outline" className="text-xs">
                {f.category}
              </Badge>
            )}
          />
        )}
      </div>
    </div>
  );
}
