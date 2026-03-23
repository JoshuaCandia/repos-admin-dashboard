"use client";

import { useState, useCallback, useRef } from "react";

interface UseStreamingAnalysisReturn<T> {
  data: T[];
  isLoading: boolean;
  error: string | null;
  progress: string | null;
  trigger: (body?: Record<string, unknown>) => void;
}

export function useStreamingAnalysis<T>(
  endpoint: string
): UseStreamingAnalysisReturn<T> {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const trigger = useCallback(
    (body?: Record<string, unknown>) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setData([]);
      setIsLoading(true);
      setError(null);
      setProgress(null);

      const run = async () => {
        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
          }

          const reader = response.body?.getReader();
          if (!reader) {
            throw new Error("Response body is not readable");
          }

          const decoder = new TextDecoder();
          let buffer = "";

          while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            // Keep the last incomplete line in the buffer
            buffer = lines.pop() ?? "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              try {
                const parsed = JSON.parse(trimmed);

                if (parsed.progress) {
                  setProgress(parsed.progress);
                } else {
                  setData((prev) => [...prev, parsed as T]);
                }
              } catch {
                // Skip malformed lines
              }
            }
          }

          // Process any remaining data in the buffer
          if (buffer.trim()) {
            try {
              const parsed = JSON.parse(buffer.trim());
              if (parsed.progress) {
                setProgress(parsed.progress);
              } else {
                setData((prev) => [...prev, parsed as T]);
              }
            } catch {
              // Skip malformed trailing data
            }
          }
        } catch (err) {
          if (err instanceof Error && err.name !== "AbortError") {
            setError(err.message);
          }
        } finally {
          setIsLoading(false);
        }
      };

      run();
    },
    [endpoint]
  );

  return { data, isLoading, error, progress, trigger };
}
