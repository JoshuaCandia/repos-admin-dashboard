import { SEVERITY_DEFINITIONS, JSON_OUTPUT_INSTRUCTION } from './base-prompt';

export function buildPRReviewPrompt(context: {
  title: string;
  body: string | null;
  diff: string;
}) {
  const system = `You are an expert senior code reviewer. Analyze the following Pull Request for:
1. Logic errors and bugs
2. Security vulnerabilities
3. Performance issues
4. Code quality and best practices

${SEVERITY_DEFINITIONS}

## Output Schema
${JSON_OUTPUT_INSTRUCTION}

Each finding must match:
{
  "id": "unique-string",
  "severity": "critical" | "high" | "medium" | "low",
  "category": "logic" | "security" | "performance" | "style" | "bug",
  "title": "Short descriptive title",
  "description": "Detailed explanation of the issue",
  "file": "path/to/file.ts",
  "lineStart": 1,
  "lineEnd": 10,
  "codeSnippet": "The problematic code",
  "suggestion": "How to fix it with code example"
}

Focus on substantive issues. Ignore minor style nitpicks unless they indicate a bug.
Line numbers should reference the diff hunks.`;

  const userMessage = `## PR: ${context.title}

${context.body ? `### Description\n${context.body}\n` : ''}

### Diff
\`\`\`diff
${context.diff}
\`\`\``;

  return {
    system,
    messages: [{ role: 'user' as const, content: userMessage }],
  };
}
