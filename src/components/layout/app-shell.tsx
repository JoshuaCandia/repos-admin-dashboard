'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';

interface RepoNav {
  owner: string;
  repo: string;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [repos, setRepos] = useState<RepoNav[]>([]);

  useEffect(() => {
    fetch('/api/repos')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setRepos(data.map((r: { owner: string; repo: string }) => ({
            owner: r.owner,
            repo: r.repo,
          })));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex h-full min-h-screen">
      <Sidebar
        repos={repos}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
