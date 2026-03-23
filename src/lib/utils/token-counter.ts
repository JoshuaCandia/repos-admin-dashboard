const AVG_CHARS_PER_TOKEN = 4;

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / AVG_CHARS_PER_TOKEN);
}

export function batchFilesByTokens(
  files: { path: string; content: string }[],
  maxTokensPerBatch: number = 80_000,
): { path: string; content: string }[][] {
  const batches: { path: string; content: string }[][] = [];
  let currentBatch: { path: string; content: string }[] = [];
  let currentTokens = 0;

  for (const file of files) {
    const fileTokens = estimateTokens(file.content);

    if (currentTokens + fileTokens > maxTokensPerBatch && currentBatch.length > 0) {
      batches.push(currentBatch);
      currentBatch = [];
      currentTokens = 0;
    }

    currentBatch.push(file);
    currentTokens += fileTokens;
  }

  if (currentBatch.length > 0) {
    batches.push(currentBatch);
  }

  return batches;
}
