import type { AssistGloss, AssistMark, AssistNote, Assists } from "@shared/assist";
import { findWord } from "@shared/assist";
import type { Block } from "@shared/schema";
import type { AssistSettings } from "./store";

/** A stretch of one block's text that Claude has something to say about. Ranges never overlap. */
export type Ann =
  | { kind: "gloss"; key: string; start: number; end: number; gloss: AssistGloss }
  | { kind: "mark"; key: string; start: number; end: number; mark: AssistMark }
  | { kind: "note"; key: string; start: number; end: number; note: AssistNote }
  | { kind: "last"; key: string; start: number; end: number };

export const glossKey = (g: AssistGloss) => `g:${g.block}:${g.word}`;
export const noteKey = (n: AssistNote) => `n:${n.block}:${n.name}`;
export const plainKey = (block: number) => `p:${block}`;

export interface AnnotateInput {
  blocks: Block[];
  data: Assists | null;
  settings: AssistSettings;
  hidden: Set<string>;
  known: Set<string>;
  /** Block and character range of the last-read caret, if it is showing. */
  last: { block: number; start: number; end: number } | null;
  rtl: boolean;
}

/**
 * What goes where, block by block. Priority when two things claim the same text: the last-read caret,
 * then a gloss, then a vowel mark; a note's dot goes after its name and is dropped if it would land inside another range.
 */
export function annotate({ blocks, data, settings, hidden, known, last }: AnnotateInput): Map<number, Ann[]> {
  const byBlock = new Map<number, Ann[]>();
  if (!settings.on) return byBlock;
  const push = (block: number, ann: Ann) => {
    const list = byBlock.get(block) ?? [];
    list.push(ann);
    byBlock.set(block, list);
  };
  const free = (block: number, start: number, end: number) =>
    !(byBlock.get(block) ?? []).some((a) => a.kind !== "note" && start < a.end && end > a.start);

  if (last && blocks[last.block]) push(last.block, { kind: "last", key: "last", start: last.start, end: last.end });

  if (data) {
    if (settings.hard !== "off") {
      for (const g of data.glosses) {
        const text = blocks[g.block]?.text;
        if (text === undefined || hidden.has(glossKey(g)) || known.has(g.word.toLowerCase())) continue;
        const start = findWord(text, g.word);
        if (start === -1 || !free(g.block, start, start + g.word.length)) continue;
        push(g.block, { kind: "gloss", key: glossKey(g), start, end: start + g.word.length, gloss: g });
      }
    }
    if (settings.marks && data.lang === "ar") {
      for (const m of data.marks) {
        const text = blocks[m.block]?.text;
        if (text === undefined) continue;
        const start = findWord(text, m.word);
        if (start === -1 || !free(m.block, start, start + m.word.length)) continue;
        push(m.block, { kind: "mark", key: `m:${m.block}:${m.word}`, start, end: start + m.word.length, mark: m });
      }
    }
    if (settings.notes) {
      for (const n of data.notes) {
        const text = blocks[n.block]?.text;
        if (text === undefined || hidden.has(noteKey(n))) continue;
        const start = findWord(text, n.name);
        if (start === -1) continue;
        const end = start + n.name.length;
        // The dot may not land inside another range (it may sit at a range's end).
        if ((byBlock.get(n.block) ?? []).some((a) => a.kind !== "note" && end > a.start && end < a.end)) continue;
        push(n.block, { kind: "note", key: noteKey(n), start, end, note: n });
      }
    }
  }
  byBlock.forEach((list) => list.sort((a, b) => a.start - b.start || a.end - b.end));
  return byBlock;
}
