import { SEVERITY_DEFINITIONS, JSON_OUTPUT_INSTRUCTION, buildFileContext } from './base-prompt';

export function buildTechDebtPrompt(files: { path: string; content: string }[]) {
  const system = `You are an expert technical debt analyzer. Evaluate the provided codebase for technical debt.

Assess:
1. TODO/FIXME/HACK comments — unfinished work or known workarounds
2. Complex functions — high cyclomatic complexity, hard to test or understand
3. Large files — files doing too much, candidates for splitting
4. Missing or inadequate error handling
5. Outdated patterns — using deprecated APIs or old-style code
6. Test coverage gaps — critical logic without test coverage indicators

Provide a debt score from 0-100 where:
- 90-100: Excellent — minimal debt
- 70-89: Good — some debt but manageable
- 50-69: Fair — significant debt, should address soon
- 30-49: Poor — heavy debt, impacting velocity
- 0-29: Critical — debt is blocking progress

${SEVERITY_DEFINITIONS}

## Output Schema
${JSON_OUTPUT_INSTRUCTION}

Return a single JSON object:
{
  "score": 0-100,
  "summary": "2-3 sentence overall assessment",
  "items": [
    {
      "type": "todo" | "fixme" | "hack" | "complex-function" | "large-file" | "missing-tests" | "deprecated-api" | "poor-error-handling",
      "severity": "critical" | "high" | "medium" | "low",
      "file": "path/to/file.ts",
      "line": 42,
      "description": "What the debt item is and why it matters"
    }
  ]
}`;

  const userMessage = `Analyze the following codebase for technical debt:\n\n${buildFileContext(files)}`;

  return {
    system,
    messages: [{ role: 'user' as const, content: userMessage }],
  };
}
