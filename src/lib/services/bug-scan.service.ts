import * as github from '@/lib/providers/github.provider';
import { analyze } from '@/lib/providers/claude.provider';
import { buildBugDetectionPrompt } from '@/lib/prompts/bug-detection.prompt';
import { cacheGet, cacheSet, buildCacheKey } from '@/lib/cache/file-cache';
import { filterFiles } from '@/lib/utils/file-filter';
import { batchFilesByTokens } from '@/lib/utils/token-counter';
import { getConfig } from '@/lib/config/config';
import type { BugFinding } from '@/lib/types';
import { tryCatch } from '@/lib/utils/result';
import type { Result } from '@/lib/types';

export async function scanForBugs(
  owner: string,
  repo: string,
): Promise<Result<BugFinding[]>> {
  return tryCatch(async () => {
    const commitSha = await github.getLatestCommitSha(owner, repo);
    const cacheKey = buildCacheKey(owner, repo, 'bugs', commitSha);
    const cached = cacheGet<BugFinding[]>(cacheKey);
    if (cached) return cached;

    const config = getConfig();
    const tree = await github.getRepoTree(owner, repo, commitSha);
    const filteredTree = filterFiles(
      tree,
      config.settings.fileExtensions,
      config.settings.ignorePaths,
    );

    const filePaths = filteredTree
      .slice(0, config.settings.maxFilesPerScan)
      .map((f) => f.path);

    const fileContents = await github.getMultipleFileContents(owner, repo, filePaths, commitSha);
    const batches = batchFilesByTokens(fileContents);

    const allFindings: BugFinding[] = [];

    for (const batch of batches) {
      const prompt = buildBugDetectionPrompt(batch);
      const response = await analyze({
        system: prompt.system,
        messages: prompt.messages,
        maxTokens: 4096,
      });

      const findings = parseFindings<BugFinding>(response);
      allFindings.push(...findings);
    }

    cacheSet(cacheKey, allFindings, commitSha);
    return allFindings;
  }, 'BUG_SCAN_ERROR');
}

function parseFindings<T>(response: string): T[] {
  try {
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    return JSON.parse(jsonMatch[0]) as T[];
  } catch {
    return [];
  }
}
