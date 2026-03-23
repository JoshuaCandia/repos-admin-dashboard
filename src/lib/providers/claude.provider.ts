import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export interface AnalysisMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AnalysisRequest {
  system: string;
  messages: AnalysisMessage[];
  maxTokens?: number;
}

function buildPrompt(request: AnalysisRequest): string {
  const parts: string[] = [];

  if (request.system) {
    parts.push(request.system);
  }

  for (const msg of request.messages) {
    parts.push(msg.content);
  }

  return parts.join('\n\n');
}

export async function analyze(request: AnalysisRequest): Promise<string> {
  const prompt = buildPrompt(request);

  const { stdout } = await execFileAsync(
    'npx',
    [
      '@anthropic-ai/claude-code',
      '--print',
      '--output-format', 'text',
      '--max-turns', '1',
      prompt,
    ],
    {
      timeout: 120_000,
      maxBuffer: 10 * 1024 * 1024,
      shell: true,
      env: { ...process.env },
    },
  );

  return stdout.trim();
}

export async function* analyzeStream(
  request: AnalysisRequest,
): AsyncGenerator<string> {
  const { spawn } = await import('child_process');
  const prompt = buildPrompt(request);

  const child = spawn(
    'npx',
    [
      '@anthropic-ai/claude-code',
      '--print',
      '--output-format', 'stream-json',
      '--max-turns', '1',
      prompt,
    ],
    {
      shell: true,
      env: { ...process.env },
    },
  );

  let buffer = '';

  for await (const chunk of child.stdout!) {
    buffer += chunk.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const event = JSON.parse(line);
        if (event.type === 'assistant' && event.message) {
          yield event.message;
        } else if (event.type === 'result' && event.result) {
          yield event.result;
        }
      } catch {
        if (line.trim()) yield line;
      }
    }
  }

  if (buffer.trim()) {
    try {
      const event = JSON.parse(buffer);
      if (event.type === 'result' && event.result) {
        yield event.result;
      }
    } catch {
      if (buffer.trim()) yield buffer;
    }
  }
}

export async function analyzeAndParseJSON<T>(request: AnalysisRequest): Promise<T> {
  const raw = await analyze(request);
  const jsonMatch = raw.match(/```json\s*([\s\S]*?)```/) ?? raw.match(/\[[\s\S]*\]/) ?? raw.match(/\{[\s\S]*\}/);
  const jsonStr = jsonMatch ? (jsonMatch[1] ?? jsonMatch[0]) : raw;
  return JSON.parse(jsonStr.trim()) as T;
}
