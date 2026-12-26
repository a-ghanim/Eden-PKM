import { useSyncExternalStore } from "react";
import { linksOf, type Unsure } from "./links.ts";

/** A line about something that wasn't saved. */
export interface Outcome {
  name: string;
  problem?: string;
  /** The file it is about, when it is about one. */
  file?: File;
  /** What the reader can do about it, as the server says. */
  action?: "signup";
  /** A day's limit: nothing more can be kept (`all`), or only no more of this sort (`some`). */
  limit?: "all" | "some";
  /** About something chosen and not taken: nothing waits behind it, so it goes when the window closes. */
  passing?: boolean;
  /** True only for now, like a day's limit or no connection: it goes when the window closes, and what waits stays. */
  brief?: boolean;
  /** About an address Orchard will never open (its `name`): both go when the window closes. */
  refused?: boolean;
}

/** What is in the Save window and not saved yet. */
export interface Waiting {
  text: string;
  files: File[];
  problems: Outcome[];
  /** How many the last Save saved, when it left something behind. */
  savedNow: number;
  /** `left` is the links the running Save has not saved yet. */
  saving: { done: number; total: number; stop: () => void; left: string[] } | null;
  unsure: Unsure | null;
  /** They left to make an account: open the window again once there is one. */
  back: boolean;
}

export const NOTHING: Waiting = { text: "", files: [], problems: [], savedNow: 0, saving: null, unsure: null, back: false };

type Held = Waiting & { owner: string; guest: boolean };

/**
 * It is kept here, not in the window, which is not there on the reading and sign-up pages. The links, and only the
 * links, are also written to this tab's session storage, so they are still here after a page load, such as the way
 * through Google's sign-in. Files can't be written there.
 */
const KEY = "orchard-waiting";

function restore(): Held {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (typeof kept?.owner === "string" && typeof kept.text === "string") return { ...NOTHING, owner: kept.owner, guest: kept.guest === true, text: kept.text, back: kept.back === true };
  } catch {
    // No storage, or something else under this name: nothing was kept.
  }
  return { ...NOTHING, owner: "", guest: false };
}

let held = restore();
/** The demo libraries seen on this page. */
const demos = new Set<string>();
const listeners = new Set<() => void>();

function set(next: Held) {
  held = next;
  try {
    const links = next.saving ? next.saving.left : linksOf(next.text);
    if (links.length) sessionStorage.setItem(KEY, JSON.stringify({ owner: next.owner, guest: next.guest, text: links.join("\n"), back: next.back }));
    else sessionStorage.removeItem(KEY);
  } catch {
    // No storage: it lasts until the page is left.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** What this reader has waiting. Another account on this tab is never shown it. */
export function waiting(owner: string): Waiting {
  return held.owner === owner ? held : NOTHING;
}

export function keep(owner: string, change: Partial<Waiting>) {
  set({ ...waiting(owner), ...change, owner, guest: demos.has(owner) });
}

/**
 * Says who is here. What a demo visitor had waiting goes with them into their account, whether they made a new one or
 * signed in to one they had. What was said about the demo's library stays behind.
 */
export function here(owner: string, guest: boolean) {
  if (guest) demos.add(owner);
  else demos.delete(owner);
  if (held.owner === owner) {
    if (held.guest !== guest) set({ ...held, guest });
  } else if (!guest && held.guest) set({ ...held, owner, guest, problems: [], savedNow: 0, saving: null, unsure: null });
}

/** Drops it all: somebody left the demo. */
export function forget() {
  set({ ...NOTHING, owner: "", guest: false });
}

export function useWaiting(owner: string): Waiting {
  return useSyncExternalStore(subscribe, () => waiting(owner));
}
