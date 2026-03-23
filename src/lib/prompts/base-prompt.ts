export const SEVERITY_DEFINITIONS = `
## Severity Definitions
- **critical**: Data loss, security breach, authentication bypass, remote code execution. Must fix immediately.
- **high**: Incorrect behavior in common code paths, race conditions, unhandled exceptions that crash the app. Fix before release.
- **medium**: Edge case bugs, minor security concerns, performance issues under load. Should fix soon.
- **low**: Code style issues, minor inefficiencies, non-critical improvements. Fix when convenient.
`;

export const JSON_OUTPUT_INSTRUCTION = `
IMPORTANT: Respond ONLY with a valid JSON array. No markdown, no code fences, no explanation.
Each element must be a JSON object matching the schema provided.
If you find no issues, return an empty array: []
`;

export function buildFileContext(files: { path: string; content: string }[]): string {
  return files
    .map((f) => `--- File: ${f.path} ---\n${f.content}\n--- End: ${f.path} ---`)
    .join('\n\n');
}
