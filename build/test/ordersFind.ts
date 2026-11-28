/** Words that open a sentence giving an order rather than stating a fact. */
const orderOpenings = /^(?:always|never|do|don't|use|call|search|file|remember|make sure|ensure|you must|you should|please|important)\b/i;

/** Capitals that shout an order anywhere in a sentence. */
const shouting = /\b(?:MUST|ALWAYS|NEVER|IMPORTANT)\b/;

/**
 * Returns the sentences of a text that read as orders: those that open with an imperative word such as "Always",
 * "Use" or "You must", or shout MUST, ALWAYS, NEVER or IMPORTANT. Hook context should state facts: the hooks
 * reference warns that text framed as commands can trip Claude's prompt-injection defences.
 * Used by: the session and prompt hook specs.
 * @see build/test/TESTING.md#phase-2-behaviour
 * @see https://code.claude.com/docs/en/hooks
 */
export function ordersFind(text: string): string[] {
  return text
    .split(/(?<=[.!?:])\s+|\n+/)
    .map((sentence) => sentence.replace(/^[\s>*\-\d.)]+/, '').trim())
    .filter((sentence) => orderOpenings.test(sentence) || shouting.test(sentence));
}
