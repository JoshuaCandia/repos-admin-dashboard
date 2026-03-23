import * as github from '@/lib/providers/github.provider';
import { analyze } from '@/lib/providers/claude.provider';
import { buildBadPracticesPrompt } from '@/lib/prompts/bad-practices.prompt';
import { cacheGet, cacheSet, buildCacheKey } from '@/lib/cache/file-cache';
import { filterFiles } from '@/lib/utils/file-filter';
import { batchFilesByTokens } from '@/lib/utils/token-counter';
import { getConfig } from '@/lib/config/config';
import type { PracticeFinding } from '@/lib/types';
import { tryCatch } from '@/lib/utils/result';
import type { Result } from '@/lib/types';

export async function scanForBadPractices(
  owner: string,
  repo: string,
): Promise<Result<PracticeFinding[]>> {
  return tryCatch(async () => {
    const commitSha = await github.getLatestCommitSha(owner, repo);
    const cacheKey = buildCacheKey(owner, repo, 'practices', commitSha);
    const cached = cacheGet<PracticeFinding[]>(cacheKey);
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

    const allFindings: PracticeFinding[] = [];

    for (const batch of batches) {
      const prompt = buildBadPracticesPrompt(batch);
      const response = await analyze({
        system: prompt.system,
        messages: prompt.messages,
        maxTokens: 4096,
      });

      const findings = parseFindings<PracticeFinding>(response);
      allFindings.push(...findings);
    }

    cacheSet(cacheKey, allFindings, commitSha);
    return allFindings;
  }, 'PRACTICES_SCAN_ERROR');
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
