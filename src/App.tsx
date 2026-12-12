import { useEffect, useRef, useState, type FormEvent } from "react";
import { Mascot } from "./Mascot";
import { MOOD_FOR_PHASE, useChatPhase } from "./avatarMood";
import { fakeReply } from "./fakeReply";
import { CHARACTERS, MOODS, type Character } from "./moods";

type Message = { id: number; role: "user" | "assistant"; content: string; failed?: boolean };

const SUGGESTIONS = ["How does the avatar work?", "What is Rive?", "Can I use my own character?", "Show me an error"];

let nextId = 1;

export function App() {
  const [character, setCharacter] = useState<Character>("kiko");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [phase, setPhase] = useChatPhase();
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const busy = phase === "waiting" || phase === "streaming";
  const mood = MOOD_FOR_PHASE[phase];

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  function onDraftChange(text: string) {
    setDraft(text);
    if (!busy) setPhase(text.trim() ? "typing" : "idle");
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setDraft("");
    const history: Message[] = [...messages, { id: nextId++, role: "user", content }];
    const replyId = nextId++;
    setMessages([...history, { id: replyId, role: "assistant", content: "" }]);
    setPhase("waiting");

    const controller = new AbortController();
    abortRef.current = controller;
    let first = true;
    try {
      for await (const chunk of fakeReply(history, controller.signal)) {
        if (first) {
          setPhase("streaming");
          first = false;
        }
        setMessages((all) => all.map((m) => (m.id === replyId ? { ...m, content: m.content + chunk } : m)));
      }
      setPhase("done");
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setPhase("idle");
      } else {
        setMessages((all) => all.map((m) => (m.id === replyId ? { ...m, content: (err as Error).message, failed: true } : m)));
        setPhase("error");
      }
    } finally {
      abortRef.current = null;
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(draft);
  }

  return (
    <main>
      <header>
        <h1>Animated AI chatbot avatar</h1>
        <p className="lede">
          A Rive character for your assistant UI. It listens while you type, thinks while the model works, talks while the
          reply streams in, and falls asleep when nobody is around. React + one <code>.riv</code> file, no video.
        </p>
      </header>

      <div className="layout">
        <aside className="avatar card">
          <Mascot key={character} character={character} mood={mood} size={260} />
          <p className="phase">
            phase <code>{phase}</code> → mood <code>{mood}</code> <span className="num">({MOODS[mood]})</span>
          </p>
          <div className="pick" role="group" aria-label="Character">
            {CHARACTERS.map((c) => (
              <button key={c} aria-pressed={c === character} onClick={() => setCharacter(c)}>
                {c[0].toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
        </aside>

        <section className="chat card" aria-label="Chat">
          <div className="messages" ref={listRef} aria-live="polite">
            {messages.length === 0 && (
              <div className="empty">
                <p>Say something, or try one of these:</p>
                <div className="pick">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`msg ${m.role}${m.failed ? " failed" : ""}`}>
                {m.content || <span className="dots" aria-label="Thinking">...</span>}
              </div>
            ))}
          </div>
          <form onSubmit={onSubmit}>
            <input
              aria-label="Message"
              placeholder="Message the assistant"
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              onBlur={() => phase === "typing" && !draft.trim() && setPhase("idle")}
            />
            {busy ? (
              <button type="button" onClick={() => abortRef.current?.abort()}>
                Stop
              </button>
            ) : (
              <button type="submit" disabled={!draft.trim()}>
                Send
              </button>
            )}
          </form>
        </section>
      </div>

      <footer>
        Source on <a href="https://github.com/charmotion/animated-ai-chatbot-avatar">GitHub</a>. Code MIT, characters CC BY
        4.0 from <a href="https://github.com/charmotion/free-rive-mascots">free-rive-mascots</a>. Replies are canned; no
        model is called. Characters made with <a href="https://charmotion.app">Charmotion</a>. Not affiliated with Rive.
      </footer>
    </main>
  );
}
