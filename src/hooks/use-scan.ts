'use client';

import { useState, useCallback } from 'react';
import type { Finding } from '@/lib/types';

interface UseScanOptions {
  url: string;
  method?: 'GET' | 'POST';
}

export function useScan<T extends Finding>({ url, method = 'POST' }: UseScanOptions) {
  const [findings, setFindings] = useState<T[]>([]);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scan = useCallback(async () => {
    setScanning(true);
    setError(null);
    setFindings([]);

    try {
      const res = await fetch(url, { method });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Scan failed');
      }

      const data = await res.json();
      setFindings(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setScanning(false);
    }
  }, [url, method]);

  return { findings, scanning, error, scan };
}
