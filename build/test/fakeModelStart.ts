import { createServer } from 'node:http';
import type { ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

/** A running fake model endpoint: its base URL, the request bodies it got, and a stop. */
export interface FakeModel {
  baseUrl: string;
  requestBodies: string[];
  stop: () => Promise<void>;
}

/**
 * Starts a local stand-in for the Anthropic Messages API on a free loopback port. Every `POST /v1/messages` gets the
 * same one-text answer, streamed or not, so a headless Claude Code session runs with no model call and no cost;
 * anything else gets 404 (Claude Code treats a 404 on token counting as "not available"). It keeps each request
 * body, so a test can check what reached the model.
 * Used by: sessionPlay, for the capture spec.
 * @see build/test/TESTING.md#flow-5-capture
 */
export async function fakeModelStart(answer: string): Promise<FakeModel> {
  const requestBodies: string[] = [];
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => {
      const body = Buffer.concat(chunks).toString('utf8');
      if (request.method !== 'POST' || !(request.url ?? '').startsWith('/v1/messages') || (request.url ?? '').includes('count_tokens')) {
        response.writeHead(404).end();
        return;
      }
      requestBodies.push(body);
      const parsed = JSON.parse(body || '{}') as { model?: string; stream?: boolean };
      messageAnswer(response, parsed.model ?? 'fake', parsed.stream === true, answer);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    requestBodies,
    stop: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

/**
 * Writes one assistant message with a single text block, as JSON or as the Messages API's server-sent events.
 * Used by: fakeModelStart.
 */
function messageAnswer(response: ServerResponse, model: string, stream: boolean, text: string): void {
  const usage = { input_tokens: 1, output_tokens: 1 };
  const message = { id: 'msg_fake', type: 'message', role: 'assistant', model, stop_sequence: null, usage };
  if (!stream) {
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ ...message, content: [{ type: 'text', text }], stop_reason: 'end_turn' }));
    return;
  }

  response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
  const events: [string, unknown][] = [
    ['message_start', { type: 'message_start', message: { ...message, content: [], stop_reason: null } }],
    ['content_block_start', { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }],
    ['content_block_delta', { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } }],
    ['content_block_stop', { type: 'content_block_stop', index: 0 }],
    ['message_delta', { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 1 } }],
    ['message_stop', { type: 'message_stop' }],
  ];
  for (const [name, data] of events) response.write(`event: ${name}\ndata: ${JSON.stringify(data)}\n\n`);
  response.end();
}
