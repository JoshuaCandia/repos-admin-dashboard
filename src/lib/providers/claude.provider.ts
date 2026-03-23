import { spawn } from 'child_process';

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

function spawnClaude(args: string[]): ReturnType<typeof spawn> {
  return spawn(
    'npx',
    ['@anthropic-ai/claude-code', ...args],
    {
      shell: true,
      env: { ...process.env },
      stdio: ['pipe', 'pipe', 'pipe'],
    },
  );
}

export async function analyze(request: AnalysisRequest): Promise<string> {
  const prompt = buildPrompt(request);

  return new Promise((resolve, reject) => {
    const child = spawnClaude([
      '--print',
      '--output-format', 'text',
      '--max-turns', '1',
      '-',
    ]);

    let stdout = '';
    let stderr = '';

    child.stdout!.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });

    child.stderr!.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    child.on('close', (code) => {
      if (code !== 0 && !stdout.trim()) {
        reject(new Error(`Claude CLI exited with code ${code}: ${stderr}`));
      } else {
        resolve(stdout.trim());
      }
    });

    child.on('error', reject);

    child.stdin!.write(prompt);
    child.stdin!.end();
  });
}

export async function* analyzeStream(
  request: AnalysisRequest,
): AsyncGenerator<string> {
  const prompt = buildPrompt(request);

  const child = spawnClaude([
    '--print',
    '--output-format', 'stream-json',
    '--max-turns', '1',
    '-',
  ]);

  child.stdin!.write(prompt);
  child.stdin!.end();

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
