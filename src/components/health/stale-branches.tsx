'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GitBranch, Clock } from 'lucide-react';

interface StaleBranch {
  name: string;
  lastCommitDate: string;
  lastCommitAuthor: string;
}

interface StaleBranchesProps {
  branches: StaleBranch[];
}

function daysAgo(dateStr: string): number {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / (24 * 60 * 60 * 1000));
}

export function StaleBranches({ branches }: StaleBranchesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <GitBranch className="h-4 w-4" />
          Stale Branches
          <span className="text-sm font-normal text-muted-foreground">
            ({branches.length})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {branches.length === 0 ? (
          <p className="text-sm text-muted-foreground">No stale branches found.</p>
        ) : (
          <div className="space-y-2">
            {branches.map((branch) => (
              <div
                key={branch.name}
                className="flex items-center justify-between p-2 rounded border"
              >
                <div className="flex items-center gap-2">
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded">
                    {branch.name}
                  </code>
                  <span className="text-xs text-muted-foreground">
                    by {branch.lastCommitAuthor}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {daysAgo(branch.lastCommitDate)} days ago
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
