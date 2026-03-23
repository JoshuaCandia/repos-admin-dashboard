import * as github from '@/lib/providers/github.provider';
import { analyze } from '@/lib/providers/claude.provider';
import { buildTechDebtPrompt } from '@/lib/prompts/tech-debt.prompt';
import { cacheGet, cacheSet, buildCacheKey } from '@/lib/cache/file-cache';
import { filterFiles } from '@/lib/utils/file-filter';
import { getConfig } from '@/lib/config/config';
import type { DebtAnalysis } from '@/lib/types';
import { tryCatch } from '@/lib/utils/result';
import type { Result } from '@/lib/types';

export async function analyzeDebt(
  owner: string,
  repo: string,
): Promise<Result<DebtAnalysis>> {
  return tryCatch(async () => {
    const commitSha = await github.getLatestCommitSha(owner, repo);
    const cacheKey = buildCacheKey(owner, repo, 'debt', commitSha);
    const cached = cacheGet<DebtAnalysis>(cacheKey);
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
    const prompt = buildTechDebtPrompt(fileContents);

    const response = await analyze({
      system: prompt.system,
      messages: prompt.messages,
      maxTokens: 4096,
    });

    const analysis = parseDebtAnalysis(response);
    cacheSet(cacheKey, analysis, commitSha);
    return analysis;
  }, 'DEBT_ANALYSIS_ERROR');
}

function parseDebtAnalysis(response: string): DebtAnalysis {
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return { score: 50, items: [], summary: 'Could not parse analysis.' };
    return JSON.parse(jsonMatch[0]) as DebtAnalysis;
  } catch {
    return { score: 50, items: [], summary: 'Could not parse analysis.' };
  }
}
