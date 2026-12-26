import { useSyncExternalStore } from "react";

/** A line about something that wasn't saved. */
export interface Outcome {
  name: string;
  problem?: string;
  /** The file it is about, when it is about one. */
  file?: File;
  /** What the reader can do about it, as the server says. */
  action?: "signup";
  /** About something chosen and not taken: nothing waits behind it, so it goes when the window closes. */
  passing?: boolean;
}

/** What is in the Save window and not saved yet. */
export interface Waiting {
  text: string;
  files: File[];
  problems: Outcome[];
  /** How many the last Save saved, when it left something behind. */
  savedNow: number;
  saving: { done: number; total: number; stop: () => void } | null;
  /** What the last Save had no answer about. Some of it may still arrive in the library, among saves not in `before`. */
  unsure: { before: Set<string>; links: Set<string>; files: Set<File> } | null;
}

export const NOTHING: Waiting = { text: "", files: [], problems: [], savedNow: 0, saving: null, unsure: null };

/**
 * It is kept here, not in the window, which is not there on the reading and sign-up pages. In memory only, so it
 * lasts for the visit.
 */
let held: Waiting & { owner: string } = { ...NOTHING, owner: "" };
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** What this reader has waiting. Somebody else who signs in on this page is never shown it. */
export function waiting(owner: string): Waiting {
  return held.owner === owner ? held : NOTHING;
}

export function keep(owner: string, change: Partial<Waiting>) {
  held = { ...waiting(owner), ...change, owner };
  listeners.forEach((listener) => listener());
}

export function useWaiting(owner: string): Waiting {
  return useSyncExternalStore(subscribe, () => waiting(owner));
}
