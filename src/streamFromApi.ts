/**
 * The real thing: stream plain text from your own backend route (which calls your model).
 * Not used by the demo; swap it in for fakeReply in App.tsx.
 *
 * Your route should respond with a text stream (for example a Response whose body is the
 * model's text deltas). Keep your API key on the server, never in the browser.
 */
export async function* streamFromApi(
  messages: { role: "user" | "assistant"; content: string }[],
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`Chat request failed: ${res.status}`);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    if (value) yield value;
  }
}
