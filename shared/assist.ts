import type { Block } from "./schema";

/**
 * What Claude adds to a saved article while it is read: glosses, notes, dense paragraphs and (Arabic only)
 * vowel marks. Block numbers index the article's blocks. The server checks every item against the text
 * before it is sent, so a word that is not in its block never reaches the reader.
 */
export interface AssistGloss {
  block: number;
  /** The word as written in the block, the whole token including joined prefixes. */
  word: string;
  /** One to three words, plainer than the word. */
  label: string;
  /** What the word means in this sentence, one sentence. */
  meaning: string;
  /** English article: the Arabic word. Arabic article: the plain Arabic word. */
  other: string;
}

export interface AssistNote {
  block: number;
  /** The name as written in the block; the dot sits after it. */
  name: string;
  title: string;
  text: string;
}

export interface AssistMark {
  block: number;
  word: string;
  vowelled: string;
}

export interface Assists {
  lang: "en" | "ar";
  glosses: AssistGloss[];
  notes: AssistNote[];
  /** Blocks Claude flags as dense. */
  dense: number[];
  marks: AssistMark[];
}

export interface PlainPart {
  text: string;
  /** A verbatim stretch of the author's paragraph this sentence restates, or "". */
  source: string;
}

export interface PlainWords {
  parts: PlainPart[];
}

export interface Recap {
  where: string;
  question: string;
  /** Paragraph numbers (1-based, counting p, quote and li blocks) the first line points to. */
  from: number;
  to: number;
}

export const ASSIST_LIMITS = {
  wordsPerGloss: 60,
  noteChars: 88,
  labelWords: 3,
  plainSentences: 3,
  recapWhereChars: 90,
  recapQuestionChars: 80,
  denseOneIn: 5,
  marksOneInWords: 15,
  recapMinMinutes: 30,
} as const;

/** Blocks counted as paragraphs in "¶ 9 of 24": p, quote, li. Same rule as the reader. */
export function isParagraphBlock(block: Block): boolean {
  return block.type === "p" || block.type === "quote" || block.type === "li";
}

export function paragraphNumberOf(blocks: Block[], index: number): number {
  let n = 0;
  for (let i = 0; i <= index && i < blocks.length; i++) if (isParagraphBlock(blocks[i])) n++;
  return Math.max(1, n);
}

export function isArabicLetters(text: string): boolean {
  const letters = text.match(/\p{L}/gu) ?? [];
  if (letters.length === 0) return false;
  const arabic = text.match(/[؀-ۿݐ-ݿࢠ-ࣿ]/g) ?? [];
  return arabic.length / letters.length > 0.5;
}

/** Arabic vowel and recitation marks (harakat, tanwin, shadda, sukun, dagger alif, Quranic annotation signs). */
const ARABIC_MARKS = /[ً-ٰٟۖ-ۜ۟-۪ۤۧۨ-ۭ]/g;

export function stripArabicMarks(text: string): string {
  return text.replace(ARABIC_MARKS, "");
}

const BOUNDARY_CHAR = /[\p{L}\p{N}\p{M}]/u;

/**
 * Where `word` first stands as a whole word in `text` at or after `from`, or -1. A word is whole when the
 * characters on both sides are not letters, digits or marks, so "art" is not found in "start", and an
 * Arabic word is not found inside a longer word that carries a joined prefix.
 */
export function findWord(text: string, word: string, from = 0, caseless = false): number {
  if (!word) return -1;
  const hay = caseless ? text.toLowerCase() : text;
  const needle = caseless ? word.toLowerCase() : word;
  let at = hay.indexOf(needle, from);
  while (at !== -1) {
    const before = at > 0 ? text.slice(Math.max(0, at - 2), at) : "";
    const after = text.slice(at + word.length, at + word.length + 2);
    const prevChar = before ? Array.from(before).pop()! : "";
    const nextChar = after ? Array.from(after)[0] : "";
    const okBefore = !prevChar || !BOUNDARY_CHAR.test(prevChar);
    // Marks that follow the word belong to it only when the word itself ends in one; a letter or mark after is a longer word.
    const okAfter = !nextChar || !BOUNDARY_CHAR.test(nextChar);
    if (okBefore && okAfter) return at;
    at = hay.indexOf(needle, at + 1);
  }
  return -1;
}

/** What a reader can say about one piece of Claude's help. `restore` takes back an earlier `hide`, `wrong` or `known`. */
export const FEEDBACK_KINDS = ["gloss", "note", "plain", "recap"] as const;
export const FEEDBACK_ACTIONS = ["wrong", "hide", "known", "restore"] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];
export type FeedbackAction = (typeof FEEDBACK_ACTIONS)[number];

/** The keys a reader's hide/wrong calls use, the same on the client and the server. */
export const glossFeedbackKey = (g: { block: number; word: string }) => `g:${g.block}:${g.word}`;
export const noteFeedbackKey = (n: { block: number; name: string }) => `n:${n.block}:${n.name}`;
export const plainFeedbackKey = (block: number) => `p:${block}`;
export const recapFeedbackKey = (lastBlock: number) => `r:${lastBlock}`;
