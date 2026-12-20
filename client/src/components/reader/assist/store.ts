import { useSyncExternalStore } from "react";

/**
 * What the reader chose about Claude's help, kept in this browser (localStorage) for now: the menu's
 * switches, whether the legend was dismissed, words they know, and what they hid. Not synced to the account yet.
 */
export type HardMode = "above" | "marked" | "off";

export interface AssistSettings {
  on: boolean;
  hard: HardMode;
  notes: boolean;
  plain: boolean;
  recap: boolean;
  marks: boolean;
  legendSeen: boolean;
}

export const DEFAULT_SETTINGS: AssistSettings = {
  on: true,
  hard: "above",
  notes: true,
  plain: true,
  recap: true,
  marks: true,
  legendSeen: false,
};

const SETTINGS_KEY = "orchard.assist.settings";
const KNOWN_KEY = "orchard.assist.known";
const HIDDEN_KEY = "orchard.assist.hidden";
const FLAGGED_KEY = "orchard.assist.flagged";
const SEEN_PREFIX = "orchard.assist.seen.";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { ...(Array.isArray(fallback) ? [] : {}), ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function readArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    const value = raw ? JSON.parse(raw) : [];
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a full store: the choice holds for this visit only.
  }
}

let settings: AssistSettings | null = null;
let known: Set<string> | null = null;
let hidden: Record<string, string[]> | null = null;

function getSettings(): AssistSettings {
  if (!settings) settings = { ...DEFAULT_SETTINGS, ...read<Partial<AssistSettings>>(SETTINGS_KEY, {}) };
  return settings;
}
function getKnown(): Set<string> {
  if (!known) known = new Set(readArray<string>(KNOWN_KEY));
  return known;
}
function getHidden(): Record<string, string[]> {
  if (!hidden) {
    try {
      const raw = window.localStorage.getItem(HIDDEN_KEY);
      hidden = raw ? JSON.parse(raw) : {};
    } catch {
      hidden = {};
    }
  }
  return hidden!;
}

export function useAssistSettings(): [AssistSettings, (patch: Partial<AssistSettings>) => void] {
  const value = useSyncExternalStore(subscribe, getSettings, () => DEFAULT_SETTINGS);
  const set = (patch: Partial<AssistSettings>) => {
    settings = { ...getSettings(), ...patch };
    write(SETTINGS_KEY, settings);
    emit();
  };
  return [value, set];
}

export function useKnownWords(): { known: Set<string>; add: (word: string) => void; remove: (word: string) => void } {
  const value = useSyncExternalStore(subscribe, getKnown, () => new Set<string>());
  return {
    known: value,
    add: (word) => {
      known = new Set(getKnown()).add(word.toLowerCase());
      write(KNOWN_KEY, Array.from(known));
      emit();
    },
    remove: (word) => {
      const next = new Set(getKnown());
      next.delete(word.toLowerCase());
      known = next;
      write(KNOWN_KEY, Array.from(known));
      emit();
    },
  };
}

export function useHiddenKeys(itemId: string): { hidden: Set<string>; hide: (key: string) => void; unhide: (key: string) => void } {
  const all = useSyncExternalStore(subscribe, getHidden, () => ({}) as Record<string, string[]>);
  const mine = new Set(all[itemId] ?? []);
  const update = (next: string[]) => {
    hidden = { ...getHidden(), [itemId]: next };
    write(HIDDEN_KEY, hidden);
    emit();
  };
  return {
    hidden: mine,
    hide: (key) => update(Array.from(new Set([...(getHidden()[itemId] ?? []), key]))),
    unhide: (key) => update((getHidden()[itemId] ?? []).filter((k) => k !== key)),
  };
}

/** Wrong? flags: kept here at once, and sent to the server (see feedback.ts), which then leaves the item out of this reader's assists. */
export function flagItem(itemId: string, key: string) {
  const list = readArray<{ item: string; key: string; at: number }>(FLAGGED_KEY).slice(-200);
  list.push({ item: itemId, key, at: Date.now() });
  write(FLAGGED_KEY, list);
}

const LAST_WORD_PREFIX = "orchard.assist.lastword.";

/** The last word of the saved paragraph that was on screen, for the last-read mark. The app itself saves only the paragraph. */
export interface LastWord {
  block: number;
  /** Index among the paragraph's words (runs of letters and digits). */
  word: number;
}
export function saveLastWord(itemId: string, value: LastWord) {
  write(LAST_WORD_PREFIX + itemId, value);
}
export function readLastWord(itemId: string): LastWord | null {
  try {
    const raw = window.localStorage.getItem(LAST_WORD_PREFIX + itemId);
    const v = raw ? JSON.parse(raw) : null;
    return v && Number.isInteger(v.block) && Number.isInteger(v.word) && v.word >= 0 ? { block: v.block, word: v.word } : null;
  } catch {
    return null;
  }
}

/** When this reader last had the article open, for the recap's "more than 30 minutes ago". */
export function lastSeen(itemId: string): number {
  try {
    return Number(window.localStorage.getItem(SEEN_PREFIX + itemId)) || 0;
  } catch {
    return 0;
  }
}
export function markSeen(itemId: string) {
  try {
    window.localStorage.setItem(SEEN_PREFIX + itemId, String(Date.now()));
  } catch {
    // Not kept.
  }
}
