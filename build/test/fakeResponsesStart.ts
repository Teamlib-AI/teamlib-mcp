import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

/** A running fake Responses API: its base URL, the request bodies it got, and a stop. */
export interface FakeResponses {
  baseUrl: string;
  requestBodies: string[];
  stop: () => Promise<void>;
}

/**
 * Starts a local stand-in for the OpenAI Responses API on a free loopback port. Every `POST .../responses` gets the
 * same one-message answer as server-sent events, so a `codex exec` run makes no model call and costs nothing;
 * anything else gets 404. It keeps each request body, so a test can check what reached the model.
 * Used by: codexSessionPlay, for the Codex specs.
 * @see build/test/TESTING.md#flow-10-codex
 */
export async function fakeResponsesStart(answer: string): Promise<FakeResponses> {
  const requestBodies: string[] = [];
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => {
      if (request.method !== 'POST' || !(request.url ?? '').endsWith('/responses')) {
        response.writeHead(404).end();
        return;
      }
      requestBodies.push(Buffer.concat(chunks).toString('utf8'));
      const usage = { input_tokens: 1, input_tokens_details: null, output_tokens: 1, output_tokens_details: null, total_tokens: 2 };
      const message = { type: 'message', role: 'assistant', id: 'msg_fake', content: [{ type: 'output_text', text: answer }] };
      const events = [
        { type: 'response.created', response: { id: 'resp_fake' } },
        { type: 'response.output_item.done', item: message },
        { type: 'response.completed', response: { id: 'resp_fake', usage } },
      ];
      response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
      for (const event of events) response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
      response.end();
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}/v1`,
    requestBodies,
    stop: () => new Promise((resolve) => server.close(() => resolve())),
  };
}
