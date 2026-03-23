'use client';

import { Button } from '@/components/ui/button';
import { Loader2, Play } from 'lucide-react';

interface ScanTriggerProps {
  label: string;
  scanning: boolean;
  onScan: () => void;
  progress?: string;
}

export function ScanTrigger({ label, scanning, onScan, progress }: ScanTriggerProps) {
  return (
    <div className="flex items-center gap-3">
      <Button onClick={onScan} disabled={scanning}>
        {scanning ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analizando...
          </>
        ) : (
          <>
            <Play className="mr-2 h-4 w-4" />
            {label}
          </>
        )}
      </Button>
      {scanning && progress && (
        <span className="text-sm text-muted-foreground">{progress}</span>
      )}
    </div>
  );
}
