import type { DeviceContext } from '../types/cisco';

export interface AskPayloadMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function streamCiscoAssistant(options: {
  messages: AskPayloadMessage[];
  deviceContext: DeviceContext;
  taskMode?: 'ask' | 'debug_config' | 'explain_output';
  signal?: AbortSignal;
  onChunk: (deltaText: string) => void;
}): Promise<void> {
  const response = await fetch('/api/ask/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: options.messages,
      deviceContext: options.deviceContext,
      taskMode: options.taskMode ?? 'ask',
    }),
    signal: options.signal,
  });

  if (!response.ok || !response.body) {
    let errMessage = 'Impossible de joindre le service Cisco Command Helper.';
    try {
      const data = (await response.json()) as { error?: string };
      if (data.error) errMessage = data.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(errMessage);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const rawEvent of events) {
      const lines = rawEvent.split('\n');
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const jsonPart = line.slice(6).trim();
        if (!jsonPart) continue;
        const parsed = JSON.parse(jsonPart) as {
          text?: string;
          error?: string;
          done?: boolean;
        };
        if (parsed.error) {
          throw new Error(parsed.error);
        }
        if (parsed.text) {
          options.onChunk(parsed.text);
        }
      }
    }
  }
}
