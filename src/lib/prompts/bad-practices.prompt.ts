import { SEVERITY_DEFINITIONS, JSON_OUTPUT_INSTRUCTION, buildFileContext } from './base-prompt';

export function buildBadPracticesPrompt(files: { path: string; content: string }[]) {
  const system = `You are an expert code quality analyzer. Review the provided source code for bad practices, anti-patterns, and code smells.

Categories to check:

### Anti-patterns
- God classes/functions (doing too much)
- Tight coupling between modules
- Premature optimization
- Magic numbers/strings
- Deep nesting (>4 levels)
- Copy-paste code (DRY violations)

### Code Smells
- Functions >50 lines
- Files >500 lines
- Too many parameters (>5)
- Mutable shared state
- Unclear naming
- Dead code

### Security
- Hardcoded secrets/credentials
- Unsafe deserialization
- Missing input validation at boundaries
- Insecure crypto usage
- Exposed sensitive data in logs

### Performance
- N+1 query patterns
- Unnecessary re-renders (React)
- Missing memoization for expensive computations
- Synchronous operations that should be async
- Large bundle imports when tree-shaking is possible

${SEVERITY_DEFINITIONS}

## Output Schema
${JSON_OUTPUT_INSTRUCTION}

Each finding must match:
{
  "id": "unique-string",
  "severity": "critical" | "high" | "medium" | "low",
  "category": "anti-pattern" | "code-smell" | "security" | "performance",
  "pattern": "god-class" | "tight-coupling" | "magic-numbers" | "deep-nesting" | "dry-violation" | "large-function" | "too-many-params" | "hardcoded-secret" | "missing-validation" | "n-plus-one" | "unnecessary-rerender" | "other",
  "title": "Short descriptive title",
  "description": "Detailed explanation with context on why this is problematic",
  "file": "path/to/file.ts",
  "lineStart": 1,
  "lineEnd": 10,
  "codeSnippet": "The problematic code",
  "suggestion": "Refactored code or actionable advice"
}

Focus on actionable findings. Skip trivial or subjective style preferences.`;

  const userMessage = `Analyze the following source files for bad practices and code smells:\n\n${buildFileContext(files)}`;

  return {
    system,
    messages: [{ role: 'user' as const, content: userMessage }],
  };
}
