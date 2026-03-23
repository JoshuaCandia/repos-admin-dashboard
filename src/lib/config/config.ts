import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import path from 'path';
import type { DashboardConfig, RepoEntry } from '@/lib/types';
import { DEFAULT_CONFIG } from '@/lib/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');

function ensureDataDir(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getConfig(): DashboardConfig {
  ensureDataDir();

  if (!existsSync(CONFIG_PATH)) {
    writeFileSync(CONFIG_PATH, JSON.stringify(DEFAULT_CONFIG, null, 2));
    return { ...DEFAULT_CONFIG };
  }

  const raw = readFileSync(CONFIG_PATH, 'utf-8');
  return JSON.parse(raw) as DashboardConfig;
}

export function saveConfig(config: DashboardConfig): void {
  ensureDataDir();
  writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

export function addRepo(owner: string, repo: string): DashboardConfig {
  const config = getConfig();
  const exists = config.repos.some(
    (r) => r.owner === owner && r.repo === repo,
  );

  if (exists) return config;

  const entry: RepoEntry = {
    owner,
    repo,
    addedAt: new Date().toISOString(),
  };

  config.repos.push(entry);
  saveConfig(config);
  return config;
}

export function removeRepo(owner: string, repo: string): DashboardConfig {
  const config = getConfig();
  config.repos = config.repos.filter(
    (r) => !(r.owner === owner && r.repo === repo),
  );
  saveConfig(config);
  return config;
}

export function updateSettings(
  settings: Partial<DashboardConfig['settings']>,
): DashboardConfig {
  const config = getConfig();
  config.settings = { ...config.settings, ...settings };
  saveConfig(config);
  return config;
}

export function isConfigured(): boolean {
  return !!process.env.GITHUB_TOKEN;
}
