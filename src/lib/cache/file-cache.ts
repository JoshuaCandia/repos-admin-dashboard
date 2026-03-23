import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'fs';
import path from 'path';

const CACHE_DIR = path.join(process.cwd(), 'data', 'cache');

function ensureCacheDir(): void {
  if (!existsSync(CACHE_DIR)) {
    mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function keyToFilename(key: string): string {
  return key.replace(/[^a-zA-Z0-9-_]/g, '_') + '.json';
}

interface CacheEntry<T> {
  data: T;
  commitSha?: string;
  cachedAt: string;
}

export function cacheGet<T>(key: string): T | null {
  ensureCacheDir();
  const filePath = path.join(CACHE_DIR, keyToFilename(key));

  if (!existsSync(filePath)) return null;

  const raw = readFileSync(filePath, 'utf-8');
  const entry = JSON.parse(raw) as CacheEntry<T>;
  return entry.data;
}

export function cacheSet<T>(
  key: string,
  data: T,
  commitSha?: string,
): void {
  ensureCacheDir();
  const filePath = path.join(CACHE_DIR, keyToFilename(key));
  const entry: CacheEntry<T> = {
    data,
    commitSha,
    cachedAt: new Date().toISOString(),
  };
  writeFileSync(filePath, JSON.stringify(entry, null, 2));
}

export function cacheIsStale(key: string, currentSha: string): boolean {
  ensureCacheDir();
  const filePath = path.join(CACHE_DIR, keyToFilename(key));

  if (!existsSync(filePath)) return true;

  const raw = readFileSync(filePath, 'utf-8');
  const entry = JSON.parse(raw) as CacheEntry<unknown>;

  if (!entry.commitSha) return true;
  return entry.commitSha !== currentSha;
}

export function cacheClear(prefix?: string): void {
  ensureCacheDir();
  const files = readdirSync(CACHE_DIR);

  for (const file of files) {
    if (!prefix || file.startsWith(prefix.replace(/[^a-zA-Z0-9-_]/g, '_'))) {
      unlinkSync(path.join(CACHE_DIR, file));
    }
  }
}

export function buildCacheKey(
  owner: string,
  repo: string,
  feature: string,
  commitSha?: string,
): string {
  const base = `${owner}-${repo}-${feature}`;
  return commitSha ? `${base}-${commitSha}` : base;
}
