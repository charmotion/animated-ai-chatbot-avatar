import { useEffect, useState } from "react";
import type { Mood } from "./moods";

/** Everything a chat UI can be doing, from the avatar's point of view. */
export type ChatPhase =
  | "greeting" // first open
  | "idle" // nothing happening
  | "typing" // the user is writing
  | "waiting" // message sent, no reply token yet
  | "streaming" // reply tokens are arriving
  | "done" // reply finished
  | "error" // the request failed
  | "asleep"; // no activity for a while

/** The one mapping you will tweak: chat phase -> avatar mood. */
export const MOOD_FOR_PHASE: Record<ChatPhase, Mood> = {
  greeting: "wave",
  idle: "idle",
  typing: "listening",
  waiting: "thinking",
  streaming: "talking",
  done: "happy",
  error: "sad",
  asleep: "sleeping",
};

const SETTLE_MS: Partial<Record<ChatPhase, number>> = { greeting: 3200, done: 1800, error: 3500 };
const SLEEP_AFTER_MS = 25_000;

/**
 * Holds the chat phase and moves it along on its own: greeting, done and error settle back
 * to idle, and idle falls asleep after a while. Call setPhase from your chat events.
 */
export function useChatPhase() {
  const [phase, setPhase] = useState<ChatPhase>("greeting");

  useEffect(() => {
    const settle = SETTLE_MS[phase];
    if (settle) {
      const t = setTimeout(() => setPhase("idle"), settle);
      return () => clearTimeout(t);
    }
    if (phase === "idle") {
      const t = setTimeout(() => setPhase("asleep"), SLEEP_AFTER_MS);
      return () => clearTimeout(t);
    }
  }, [phase]);

  return [phase, setPhase] as const;
}
