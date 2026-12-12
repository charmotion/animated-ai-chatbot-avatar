/**
 * A stand-in for your model: waits like a model would, then streams words.
 * Same signature as streamFromApi (src/streamFromApi.ts), so you can swap one for the other.
 */
const ANSWERS: [RegExp, string][] = [
  [/error|fail|broken/i, ""],
  [/how|work/i, "The avatar is one Rive file with a state machine. The chat UI keeps a phase (typing, waiting, streaming, done, error) and maps it to a number called mood. Setting that number is the only thing the code does; the file blends the animations."],
  [/rive|riv/i, "Rive is a format and runtime for interactive animations. This avatar is a .riv file with a view model called Character. Its number property mood picks one of ten animations: idle, happy, wave, thinking, sad, loading, listening, talking, sleeping and attention."],
  [/own|custom|my (character|mascot|brand)/i, "Any Rive file with a state machine works. Keep the same idea: one number or enum for the mood, and map your chat phases to it. These characters were made with Charmotion, which builds that contract from one character image."],
];
const DEFAULT =
  "Hi! Watch me while we talk: I listen while you type, think while the model works, talk while the reply streams in and fall asleep if you leave me alone. Type the word error to see me sad.";

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

export async function* fakeReply(
  messages: { role: "user" | "assistant"; content: string }[],
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const prompt = messages.filter((m) => m.role === "user").at(-1)?.content ?? "";
  await sleep(1100 + Math.random() * 600, signal); // "time to first token"
  const answer = ANSWERS.find(([re]) => re.test(prompt))?.[1] ?? DEFAULT;
  if (answer === "") throw new Error("The model did not answer (simulated error).");
  for (const word of answer.split(/(?<= )/)) {
    await sleep(35 + Math.random() * 55, signal);
    yield word;
  }
}
