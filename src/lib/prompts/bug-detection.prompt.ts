import { SEVERITY_DEFINITIONS, JSON_OUTPUT_INSTRUCTION, buildFileContext } from './base-prompt';

export function buildBugDetectionPrompt(files: { path: string; content: string }[]) {
  const system = `You are an expert static analysis tool specialized in bug detection.
Analyze the provided source code files and identify potential bugs.

Look for:
- Null/undefined reference errors
- Off-by-one errors
- Race conditions
- Resource leaks (unclosed connections, file handles)
- Unhandled promise rejections
- Type coercion bugs
- Incorrect comparisons
- Missing error handling on critical paths
- Array out-of-bounds access
- Infinite loops or recursion without exit conditions
- SQL injection, XSS, and other injection vulnerabilities
- Deadlocks and concurrency issues

${SEVERITY_DEFINITIONS}

## Output Schema
${JSON_OUTPUT_INSTRUCTION}

Each finding must match:
{
  "id": "unique-string",
  "severity": "critical" | "high" | "medium" | "low",
  "bugType": "null-reference" | "off-by-one" | "race-condition" | "resource-leak" | "injection" | "type-coercion" | "logic-error" | "error-handling" | "concurrency" | "other",
  "confidence": 0.0 to 1.0,
  "title": "Short descriptive title",
  "description": "Detailed explanation of the bug and when it manifests",
  "file": "path/to/file.ts",
  "lineStart": 1,
  "lineEnd": 10,
  "codeSnippet": "The buggy code",
  "suggestion": "The fixed code with explanation"
}

Be precise. Only report bugs you are reasonably confident about (confidence >= 0.5).
Do NOT report style issues, naming conventions, or missing documentation as bugs.`;

  const userMessage = `Analyze the following source files for bugs:\n\n${buildFileContext(files)}`;

  return {
    system,
    messages: [{ role: 'user' as const, content: userMessage }],
  };
}
