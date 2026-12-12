# Animated AI chatbot avatar (React + Rive)

An open-source **animated avatar for an AI chatbot or assistant**, in React. The character **listens** while the user types, **thinks** while the model works, **talks** while the reply streams in, looks **sad** when a request fails and **falls asleep** when nobody is around. It is one Rive (`.riv`) file driven by a single number, so it stays small and sharp at any size. No video, no model calls in the demo.

**[Live demo](https://charmotion.github.io/animated-ai-chatbot-avatar/)** · Vite + React 19 + TypeScript · `@rive-app/react-canvas` 4.43

<img src="docs/screenshot.png" width="640" alt="Chat UI with an animated fox avatar that talks while the assistant's reply streams in">

## How it works

The chat keeps a **phase**, and one table maps each phase to an avatar **mood**:

| Chat phase | Avatar mood | When |
|---|---|---|
| `greeting` | wave | The chat opens |
| `idle` | idle | Nothing happening |
| `typing` | listening | The user is writing |
| `waiting` | thinking | Message sent, no token yet |
| `streaming` | talking | Reply tokens arriving |
| `done` | happy | Reply finished (settles to idle) |
| `error` | sad | The request failed (settles to idle) |
| `asleep` | sleeping | 25 s without activity |

```ts
// src/avatarMood.ts
export const MOOD_FOR_PHASE: Record<ChatPhase, Mood> = {
  greeting: "wave", idle: "idle", typing: "listening", waiting: "thinking",
  streaming: "talking", done: "happy", error: "sad", asleep: "sleeping",
};
```

Your chat code only calls `setPhase(...)` at the moments it already knows about (input change, send, first token, end of stream, error). The `<Mascot mood={...} />` component writes the mood number into the Rive file through Data Binding, and the file blends between the animations.

## Run it

```bash
git clone https://github.com/charmotion/animated-ai-chatbot-avatar
cd animated-ai-chatbot-avatar
npm install
npm run dev
```

## Files

| File | What it does |
|---|---|
| [`src/avatarMood.ts`](src/avatarMood.ts) | Chat phases, the phase → mood table, and `useChatPhase()` (settles back to idle, falls asleep) |
| [`src/Mascot.tsx`](src/Mascot.tsx) | The Rive avatar: `useRive` + Data Binding hooks, takes a `mood` prop |
| [`src/App.tsx`](src/App.tsx) | Chat UI: sets the phase on typing, send, first token, done, error and stop |
| [`src/fakeReply.ts`](src/fakeReply.ts) | Canned streaming replies for the demo |
| [`src/streamFromApi.ts`](src/streamFromApi.ts) | The same signature against your own `/api/chat` route that streams text |

## Connect it to a real model

Replace `fakeReply` with `streamFromApi` in `App.tsx`. It posts the messages to `/api/chat` and yields the text as it streams. Your server route calls your model provider (OpenAI, Anthropic, Gemini, a local model...) and returns its text deltas as a streamed response. Keep API keys on the server.

The avatar code does not change: the first chunk sets `streaming`, the end sets `done`, a thrown error sets `error`.

## Questions this repo answers

### How do I make an avatar talk while the LLM response streams?

Switch the avatar to a talking state on the first chunk and back when the stream ends:

```ts
setPhase("waiting");
let first = true;
for await (const chunk of streamFromApi(history, controller.signal)) {
  if (first) { setPhase("streaming"); first = false; }
  appendToReply(chunk);
}
setPhase("done");
```

### How do I show that the AI is thinking?

Use a separate phase for the time between sending and the first token (`waiting` → `thinking` here). That gap is when users wonder if anything is happening, so it is the most useful moment to animate.

### Why Rive and not a video or GIF?

A video plays one clip. An assistant avatar needs to change state at any moment and blend smoothly between states, which a Rive state machine does from one small file. It also stays sharp on any screen and needs no per-state video files.

### Can it lip-sync to text-to-speech?

The `talking` mood is a generic talking loop, not phoneme lip sync. For voice, switch to `talking` while audio plays and to `listening` while the microphone is open. True lip sync needs mouth shapes driven by the audio, which these files do not include.

### How do I use my own character?

Any Rive file with a state machine works. Give it a number (or enum) for the mood and keep the phase → mood table. These characters were made with [Charmotion](https://charmotion.app), which builds this same contract (10 moods, Data Binding, React code) from one character image.

## The characters

Owly, Gummo and Kiko come from [free-rive-mascots](https://github.com/charmotion/free-rive-mascots). Each `.riv` has a view model `Character` with a number `mood` (0 idle, 1 happy, 2 wave, 3 thinking, 4 sad, 5 loading, 6 listening, 7 talking, 8 sleeping, 9 attention) and a boolean `accents`, played by `CharacterViewModelMachine`.

## More examples

- [react-rive-state-machine-example](https://github.com/charmotion/react-rive-state-machine-example): React state → Rive, with Data Binding hooks and state machine inputs
- [rive-data-binding-example](https://github.com/charmotion/rive-data-binding-example): Data Binding in plain JavaScript
- [swiftui-mascot-example](https://github.com/charmotion/swiftui-mascot-example): SwiftUI and Xcode

## License

Code: MIT ([LICENSE](LICENSE)). Characters (`public/characters/*.riv`): CC BY 4.0 ([LICENSE-CHARACTERS](LICENSE-CHARACTERS)). Credit them as "Mascot by Charmotion (charmotion.app)".

---

Want your own assistant character? [Charmotion](https://charmotion.app) turns one character image into a Rive file with these moods, React code and videos. Not affiliated with Rive.
