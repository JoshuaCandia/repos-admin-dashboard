'use client';

import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { PullRequest } from '@/lib/types';
import { GitPullRequest, Clock } from 'lucide-react';

interface PRListProps {
  prs: PullRequest[];
  owner: string;
  repo: string;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function PRList({ prs, owner, repo }: PRListProps) {
  if (prs.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <GitPullRequest className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p>No open pull requests</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Author</TableHead>
          <TableHead>Branch</TableHead>
          <TableHead>Updated</TableHead>
          <TableHead className="text-right">Changes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {prs.map((pr) => (
          <TableRow key={pr.number}>
            <TableCell>
              <Link
                href={`/repos/${owner}/${repo}/prs/${pr.number}`}
                className="font-mono text-primary hover:underline"
              >
                #{pr.number}
              </Link>
            </TableCell>
            <TableCell>
              <Link
                href={`/repos/${owner}/${repo}/prs/${pr.number}`}
                className="hover:underline font-medium"
              >
                {pr.title}
              </Link>
              <div className="flex gap-1 mt-1">
                {pr.draft && (
                  <Badge variant="outline" className="text-xs">
                    Draft
                  </Badge>
                )}
                {pr.labels.map((label) => (
                  <Badge key={label} variant="secondary" className="text-xs">
                    {label}
                  </Badge>
                ))}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {pr.authorAvatar && (
                  <img
                    src={pr.authorAvatar}
                    alt={pr.author}
                    className="w-5 h-5 rounded-full"
                  />
                )}
                <span className="text-sm">{pr.author}</span>
              </div>
            </TableCell>
            <TableCell>
              <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                {pr.headBranch}
              </code>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                {timeAgo(pr.updatedAt)}
              </div>
            </TableCell>
            <TableCell className="text-right">
              <span className="text-green-600 text-sm">+{pr.additions}</span>
              {' / '}
              <span className="text-red-600 text-sm">-{pr.deletions}</span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
