const DEFAULT_EXTENSIONS = [
  '.ts', '.tsx', '.js', '.jsx',
  '.py', '.go', '.rs', '.java',
  '.rb', '.php', '.cs', '.cpp',
  '.c', '.h', '.swift', '.kt',
  '.vue', '.svelte',
];

const DEFAULT_IGNORE_PATHS = [
  'node_modules', 'dist', 'build', '.next', 'vendor',
  '__pycache__', '.git', 'coverage', '.turbo',
  'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml',
  '.env', '.DS_Store',
];

export function shouldIncludeFile(
  path: string,
  extensions: string[] = DEFAULT_EXTENSIONS,
  ignorePaths: string[] = DEFAULT_IGNORE_PATHS,
): boolean {
  if (ignorePaths.some((ignore) => path.includes(ignore))) {
    return false;
  }

  const ext = '.' + path.split('.').pop();
  return extensions.includes(ext);
}

export function filterFiles<T extends { path: string }>(
  files: T[],
  extensions?: string[],
  ignorePaths?: string[],
): T[] {
  return files.filter((f) => shouldIncludeFile(f.path, extensions, ignorePaths));
}

export { DEFAULT_EXTENSIONS, DEFAULT_IGNORE_PATHS };
