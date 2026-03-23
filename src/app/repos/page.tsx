'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRepos } from '@/hooks/use-repos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Trash2,
  Plus,
  Loader2,
  Search,
  GitBranch,
  Star,
  Clock,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
} from 'lucide-react';

type SortKey = 'recent' | 'name' | 'stars' | 'active-first';

const sortLabels: Record<SortKey, string> = {
  'recent': 'Más recientes',
  'name': 'Nombre A-Z',
  'stars': 'Más estrellas',
  'active-first': 'Activos primero',
};

interface GitHubRepo {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;
}

const langColors: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Go: '#00ADD8',
  Rust: '#dea584',
  Java: '#b07219',
  'C#': '#178600',
  'C++': '#f34b7d',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Vue: '#41b883',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  Dart: '#00B4AB',
};

export default function ReposPage() {
  const { repos, loading: reposLoading, addRepo, removeRepo, refresh } = useRepos();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('active-first');
  const [ownerFilter, setOwnerFilter] = useState<string | null>(null);
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [manualAdding, setManualAdding] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);

  // Auto-discover
  const [githubRepos, setGithubRepos] = useState<GitHubRepo[]>([]);
  const [discovering, setDiscovering] = useState(true);
  const [importing, setImporting] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch('/api/repos/discover')
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setGithubRepos(Array.isArray(data) ? data : []))
      .catch(() => setGithubRepos([]))
      .finally(() => setDiscovering(false));
  }, []);

  const addedSet = useMemo(
    () => new Set(repos.map((r) => `${r.owner}/${r.repo}`)),
    [repos],
  );

  const owners = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of githubRepos) {
      map.set(r.owner, (map.get(r.owner) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [githubRepos]);

  const filtered = useMemo(() => {
    let list = githubRepos;

    if (ownerFilter) {
      list = list.filter((r) => r.owner === ownerFilter);
    }

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.fullName.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.language?.toLowerCase().includes(q),
      );
    }

    const sorted = [...list];
    switch (sortBy) {
      case 'recent':
        sorted.sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime());
        break;
      case 'name':
        sorted.sort((a, b) => a.fullName.localeCompare(b.fullName));
        break;
      case 'stars':
        sorted.sort((a, b) => b.stars - a.stars);
        break;
      case 'active-first': {
        sorted.sort((a, b) => {
          const aAdded = addedSet.has(`${a.owner}/${a.repo}`) ? 0 : 1;
          const bAdded = addedSet.has(`${b.owner}/${b.repo}`) ? 0 : 1;
          if (aAdded !== bAdded) return aAdded - bAdded;
          return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime();
        });
        break;
      }
    }

    return sorted;
  }, [githubRepos, search, sortBy, addedSet, ownerFilter]);

  const handleImport = async (r: GitHubRepo) => {
    const key = `${r.owner}/${r.repo}`;
    setImporting((prev) => new Set(prev).add(key));
    try {
      await addRepo(r.owner, r.repo);
    } catch {
      // ignore
    } finally {
      setImporting((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const handleManualAdd = async () => {
    const parts = manualInput.trim().split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      setManualError('Formato: owner/repo');
      return;
    }
    setManualAdding(true);
    setManualError(null);
    try {
      await addRepo(parts[0], parts[1]);
      setManualInput('');
    } catch (e) {
      setManualError(e instanceof Error ? e.message : 'Error');
    } finally {
      setManualAdding(false);
    }
  };

  const handleRemove = async (owner: string, repo: string) => {
    await removeRepo(owner, repo);
    await refresh();
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'hoy';
    if (diffDays === 1) return 'ayer';
    if (diffDays < 7) return `${diffDays}d`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo`;
    return `${Math.floor(diffDays / 365)}y`;
  };

  const cycleSortBy = () => {
    const keys: SortKey[] = ['active-first', 'recent', 'name', 'stars'];
    const idx = keys.indexOf(sortBy);
    setSortBy(keys[(idx + 1) % keys.length]);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Repositorios</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {repos.length} agregados · {githubRepos.length} disponibles en GitHub
          </p>
        </div>
      </div>

      {/* Search + Sort */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar repositorios..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 bg-muted/50 border-border/50 focus:border-foreground/20 transition-colors"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-10 px-3 text-xs text-muted-foreground shrink-0"
          onClick={cycleSortBy}
        >
          <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" />
          {sortLabels[sortBy]}
        </Button>
      </div>

      {/* Owner filter */}
      {owners.length > 1 && (
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setOwnerFilter(null)}
            className={`px-2.5 py-1 rounded-full text-xs transition-colors ${
              ownerFilter === null
                ? 'bg-foreground text-background'
                : 'bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            Todos ({githubRepos.length})
          </button>
          {owners.map(({ name, count }) => (
            <button
              key={name}
              onClick={() => setOwnerFilter(ownerFilter === name ? null : name)}
              className={`px-2.5 py-1 rounded-full text-xs transition-colors ${
                ownerFilter === name
                  ? 'bg-foreground text-background'
                  : 'bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              {name} ({count})
            </button>
          ))}
        </div>
      )}

      {/* Repos list */}
      {discovering ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <GitBranch className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">
            {search
              ? 'No se encontraron repos con ese filtro.'
              : 'No se encontraron repos en tu cuenta.'}
          </p>
        </div>
      ) : (
        <div className="border border-border/50 rounded-lg overflow-hidden divide-y divide-border/50">
          {filtered.map((r) => {
            const key = `${r.owner}/${r.repo}`;
            const isAdded = addedSet.has(key);
            const isImporting = importing.has(key);

            return (
              <div
                key={key}
                className="flex items-center gap-4 px-4 py-3 hover:bg-muted/30 transition-colors group"
              >
                {/* Repo info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {isAdded ? (
                      <Link
                        href={`/repos/${r.owner}/${r.repo}`}
                        className="font-medium text-sm hover:underline underline-offset-4"
                      >
                        {r.fullName}
                      </Link>
                    ) : (
                      <span className="font-medium text-sm text-muted-foreground">
                        {r.fullName}
                      </span>
                    )}
                    {isAdded && (
                      <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] px-1.5 py-0">
                        activo
                      </Badge>
                    )}
                  </div>
                  {r.description && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5 max-w-xl">
                      {r.description}
                    </p>
                  )}
                </div>

                {/* Meta */}
                <div className="hidden sm:flex items-center gap-4 shrink-0 text-xs text-muted-foreground">
                  {r.language && (
                    <span className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor: langColors[r.language] ?? '#888',
                        }}
                      />
                      {r.language}
                    </span>
                  )}
                  {r.stars > 0 && (
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      {r.stars}
                    </span>
                  )}
                  <span className="flex items-center gap-1 whitespace-nowrap">
                    <Clock className="h-3 w-3" />
                    {formatDate(r.pushedAt)}
                  </span>
                </div>

                {/* Action */}
                <div className="shrink-0">
                  {isAdded ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleRemove(r.owner, r.repo)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={() => handleImport(r)}
                      disabled={isImporting}
                    >
                      {isImporting ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <>
                          <Plus className="h-3 w-3 mr-1" />
                          Agregar
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual add (secondary, collapsible) */}
      <div className="border border-border/30 rounded-lg">
        <button
          className="flex items-center justify-between w-full px-4 py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => setShowManualAdd(!showManualAdd)}
        >
          <span>Agregar repo manualmente</span>
          {showManualAdd ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showManualAdd && (
          <div className="px-4 pb-4">
            <div className="flex gap-2">
              <Input
                placeholder="owner/repo (ej: facebook/react)"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleManualAdd()}
                className="bg-muted/50"
              />
              <Button
                onClick={handleManualAdd}
                disabled={manualAdding}
                size="sm"
              >
                {manualAdding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </Button>
            </div>
            {manualError && (
              <p className="text-xs text-destructive mt-2">{manualError}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
