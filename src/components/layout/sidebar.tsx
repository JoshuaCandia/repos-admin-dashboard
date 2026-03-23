'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  GitBranch,
  Settings,
  FileText,
  Bug,
  ShieldAlert,
  Heart,
  CreditCard,
  GitPullRequest,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface RepoNav {
  owner: string;
  repo: string;
}

interface SidebarProps {
  repos: RepoNav[];
  open: boolean;
  onClose: () => void;
}

const mainNav = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/repos', label: 'Repositorios', icon: GitBranch },
  { href: '/reports', label: 'Reportes', icon: FileText },
  { href: '/settings', label: 'Configuración', icon: Settings },
];

const repoNav = [
  { href: '', label: 'Overview', icon: LayoutDashboard },
  { href: '/prs', label: 'Pull Requests', icon: GitPullRequest },
  { href: '/bugs', label: 'Bugs', icon: Bug },
  { href: '/practices', label: 'Prácticas', icon: ShieldAlert },
  { href: '/health', label: 'Salud', icon: Heart },
  { href: '/debt', label: 'Deuda Técnica', icon: CreditCard },
];

export function Sidebar({ repos, open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 items-center justify-between px-4 border-b border-sidebar-border">
          <Link href="/" className="font-semibold text-lg text-sidebar-foreground tracking-tight">
            GitPulse
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="h-[calc(100vh-3.5rem)]">
          <nav className="p-3 space-y-1">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                  pathname === item.href
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          {repos.length > 0 && (
            <>
              <Separator className="mx-3" />
              <div className="p-3">
                <p className="px-3 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-2">
                  Repos
                </p>
                {repos.map(({ owner, repo }) => {
                  const basePath = `/repos/${owner}/${repo}`;
                  const isActive = pathname.startsWith(basePath);

                  return (
                    <div key={`${owner}/${repo}`} className="mb-2">
                      <Link
                        href={basePath}
                        className={cn(
                          'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                          isActive
                            ? 'text-sidebar-primary'
                            : 'text-sidebar-foreground/70 hover:text-sidebar-foreground',
                        )}
                      >
                        <GitBranch className="h-3.5 w-3.5" />
                        <span className="truncate">{owner}/{repo}</span>
                      </Link>

                      {isActive && (
                        <div className="ml-6 mt-1 space-y-0.5">
                          {repoNav.map((nav) => {
                            const fullPath = `${basePath}${nav.href}`;
                            const isNavActive =
                              nav.href === ''
                                ? pathname === basePath
                                : pathname === fullPath;

                            return (
                              <Link
                                key={nav.href}
                                href={fullPath}
                                className={cn(
                                  'flex items-center gap-2 px-3 py-1 rounded-md text-xs transition-colors',
                                  isNavActive
                                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                                    : 'text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50',
                                )}
                              >
                                <nav.icon className="h-3 w-3" />
                                {nav.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </ScrollArea>
      </aside>
    </>
  );
}
