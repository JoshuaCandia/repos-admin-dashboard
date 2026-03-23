'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SeverityBadge } from '@/components/analysis/severity-badge';
import type { DependencyInfo } from '@/lib/types';
import { Package } from 'lucide-react';

interface DependencyTableProps {
  title: string;
  dependencies: DependencyInfo[];
  showSeverity?: boolean;
}

export function DependencyTable({
  title,
  dependencies,
  showSeverity = false,
}: DependencyTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Package className="h-4 w-4" />
          {title}
          <span className="text-sm font-normal text-muted-foreground">
            ({dependencies.length})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {dependencies.length === 0 ? (
          <p className="text-sm text-muted-foreground">None found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Package</TableHead>
                <TableHead>Current</TableHead>
                <TableHead>Latest</TableHead>
                {showSeverity && <TableHead>Severity</TableHead>}
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dependencies.map((dep) => (
                <TableRow key={dep.name}>
                  <TableCell className="font-mono text-sm">{dep.name}</TableCell>
                  <TableCell className="text-sm">{dep.currentVersion}</TableCell>
                  <TableCell className="text-sm">
                    {dep.latestVersion ?? '—'}
                  </TableCell>
                  {showSeverity && (
                    <TableCell>
                      {dep.severity && <SeverityBadge severity={dep.severity} />}
                    </TableCell>
                  )}
                  <TableCell className="text-sm text-muted-foreground">
                    {dep.advisory ?? '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
