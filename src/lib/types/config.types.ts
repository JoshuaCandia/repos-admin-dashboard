export interface RepoEntry {
  owner: string;
  repo: string;
  addedAt: string;
}

export interface DashboardSettings {
  claudeModel: string;
  maxFilesPerScan: number;
  fileExtensions: string[];
  ignorePaths: string[];
}

export interface DashboardConfig {
  repos: RepoEntry[];
  settings: DashboardSettings;
}

export const DEFAULT_SETTINGS: DashboardSettings = {
  claudeModel: 'claude-sonnet-4-20250514',
  maxFilesPerScan: 50,
  fileExtensions: [
    '.ts', '.tsx', '.js', '.jsx',
    '.py', '.go', '.rs', '.java',
    '.rb', '.php', '.cs', '.cpp',
    '.c', '.h', '.swift', '.kt',
    '.vue', '.svelte',
  ],
  ignorePaths: [
    'node_modules', 'dist', 'build', '.next', 'vendor',
    '__pycache__', '.git', 'coverage', '.turbo',
  ],
};

export const DEFAULT_CONFIG: DashboardConfig = {
  repos: [],
  settings: DEFAULT_SETTINGS,
};
