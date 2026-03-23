import * as github from '@/lib/providers/github.provider';
import { analyze } from '@/lib/providers/claude.provider';
import { buildPRReviewPrompt } from '@/lib/prompts/pr-review.prompt';
import { cacheGet, cacheSet, buildCacheKey } from '@/lib/cache/file-cache';
import type { ReviewFinding } from '@/lib/types';
import { tryCatch } from '@/lib/utils/result';
import type { Result } from '@/lib/types';

export async function reviewPR(
  owner: string,
  repo: string,
  number: number,
): Promise<Result<ReviewFinding[]>> {
  return tryCatch(async () => {
    const pr = await github.getPRDetails(owner, repo, number);
    const cacheKey = buildCacheKey(owner, repo, `pr-review-${number}`, pr.updatedAt);
    const cached = cacheGet<ReviewFinding[]>(cacheKey);
    if (cached) return cached;

    const diff = await github.getPRDiff(owner, repo, number);
    const prompt = buildPRReviewPrompt({
      title: pr.title,
      body: pr.body,
      diff,
    });

    const response = await analyze({
      system: prompt.system,
      messages: prompt.messages,
      maxTokens: 4096,
    });

    const findings = parseFindings<ReviewFinding>(response);
    cacheSet(cacheKey, findings);
    return findings;
  }, 'PR_REVIEW_ERROR');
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
