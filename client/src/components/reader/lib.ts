import type { Block, Highlight, SavedItem } from "@shared/schema";

/** A character range inside one block's text. */
export interface BlockRange {
  block: number;
  start: number;
  end: number;
}

export interface Segment {
  start: number;
  end: number;
  /** Highlight that owns the wash for this segment (null for plain text). */
  highlight: Highlight | null;
}

export const READ_WPM = 230;
export const LISTEN_WPM = 180;
/** The reading column: the page, its skeleton and its end all sit in it. */
export const READER_COLUMN = "mx-auto w-full max-w-[560px] px-5";
export const SPEEDS = [1, 1.25, 1.5, 2, 0.75] as const;

/** Blocks counted as paragraphs in "¶ 9 of 24": p, quote, li. */
export function isParagraph(block: Block): boolean {
  return block.type === "p" || block.type === "quote" || block.type === "li";
}

/** Blocks the voice reads: paragraphs and headings. Images and code are skipped. */
export function isSpeakable(block: Block): boolean {
  return isParagraph(block) || block.type === "h2" || block.type === "h3";
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function bodyWords(blocks: Block[]): number {
  return blocks.reduce((n, b) => (b.type === "img" || b.type === "pre" ? n : n + countWords(b.text)), 0);
}

export function minutesForWords(words: number): number {
  return Math.max(1, Math.round(words / READ_WPM));
}

export function readingMinutes(blocks: Block[]): number {
  return minutesForWords(bodyWords(blocks));
}

export function listenMinutes(words: number, rate: number): number {
  return Math.max(1, Math.round(words / (LISTEN_WPM * rate)));
}

export function speakableWordsFrom(blocks: Block[], from: number): number {
  let n = 0;
  for (let i = from; i < blocks.length; i++) {
    if (isSpeakable(blocks[i])) n += countWords(blocks[i].text);
  }
  return n;
}

/** Number of the paragraph a block is, or the paragraph it sits before (1-based). */
export function paragraphNumber(blocks: Block[], index: number): number {
  let n = 0;
  for (let i = 0; i <= index && i < blocks.length; i++) {
    if (isParagraph(blocks[i])) n++;
  }
  return Math.max(1, n);
}

export function paragraphCount(blocks: Block[]): number {
  return blocks.filter(isParagraph).length;
}

export function isArabicText(text: string): boolean {
  const letters = text.match(/\p{L}/gu) ?? [];
  if (letters.length === 0) return false;
  const arabic = text.match(/[؀-ۿݐ-ݿࢠ-ࣿ]/g) ?? [];
  return arabic.length / letters.length > 0.5;
}

export function isArabicItem(item: Pick<SavedItem, "lang" | "title">): boolean {
  if (item.lang && item.lang.toLowerCase().startsWith("ar")) return true;
  return isArabicText(item.title);
}

export function speechLang(item: Pick<SavedItem, "lang" | "title">): string {
  if (isArabicItem(item)) return "ar";
  return (item.lang ?? "en").split("-")[0].toLowerCase();
}

export function sourceName(item: Pick<SavedItem, "siteName" | "domain">): string {
  if (item.domain === "local") return "Uploaded";
  return item.siteName || item.domain;
}

export function savedAgo(timestamp: number, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - timestamp) / 60000));
  if (minutes < 1) return "Saved just now";
  if (minutes < 60) return `Saved ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Saved ${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `Saved ${days} ${days === 1 ? "day" : "days"} ago`;
  return `Saved ${new Date(timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
}

/** "19 Dec", or "19 Dec 2025" when it is not this year. */
export function shortDate(timestamp: number): string {
  const date = new Date(timestamp);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString("en-GB", thisYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
}

/** Language of a piece of text that sits outside the article, for `lang` on its element. */
export function partLang(text: string): "ar" | "en" {
  return isArabicText(text) ? "ar" : "en";
}

function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[….]+$/u, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** True when a standfirst only repeats how the first paragraph begins (compared without punctuation). */
export function repeatsStart(standfirst: string, firstParagraph: string | undefined): boolean {
  if (!firstParagraph) return false;
  const a = normalise(standfirst);
  const b = normalise(firstParagraph);
  if (a.length < 20 || b.length < 20) return false;
  const n = Math.min(80, a.length, b.length);
  return a.slice(0, n) === b.slice(0, n);
}

/** The first `n` words of a passage, for a name that says what the passage is. */
export function firstWords(text: string, n: number): string {
  const words = text.trim().split(/\s+/);
  return words.length > n ? `${words.slice(0, n).join(" ")}…` : words.join(" ");
}

let quietUntil = 0;

/** Move focus without waking tooltips: used when focus goes back to a control after a panel closes. */
export function focusQuietly(el: HTMLElement | null | undefined) {
  if (!el) return;
  quietUntil = performance.now() + 400;
  el.focus({ preventScroll: true });
}

export function isQuiet(): boolean {
  return performance.now() < quietUntil;
}

/** Arrow keys move between the buttons of a toolbar or small menu. */
export function moveWithArrows(e: { key: string; currentTarget: HTMLElement; preventDefault: () => void }) {
  const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"];
  if (!keys.includes(e.key)) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled)"));
  if (items.length === 0) return;
  const at = items.indexOf(document.activeElement as HTMLElement);
  let to = at;
  if (e.key === "Home") to = 0;
  else if (e.key === "End") to = items.length - 1;
  else {
    const forward = e.key === "ArrowRight" || e.key === "ArrowDown";
    to = at < 0 ? 0 : (at + (forward ? 1 : -1) + items.length) % items.length;
  }
  e.preventDefault();
  items[to]?.focus();
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `h-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Highlights in reading order. */
export function sortHighlights(highlights: Highlight[]): Highlight[] {
  return [...highlights].sort((a, b) => a.block - b.block || a.start - b.start);
}

/**
 * Split one block's text into plain and highlighted segments. Overlapping or adjacent
 * highlights merge into one segment; the first one's id and note win.
 */
export function segmentsForBlock(text: string, highlights: Highlight[], block: number): Segment[] {
  const own = highlights
    .filter((h) => h.block === block && h.end > h.start && h.start < text.length)
    .sort((a, b) => a.start - b.start);
  if (own.length === 0) return [{ start: 0, end: text.length, highlight: null }];

  const merged: { start: number; end: number; highlight: Highlight }[] = [];
  for (const h of own) {
    const end = Math.min(h.end, text.length);
    const last = merged[merged.length - 1];
    if (last && h.start <= last.end) {
      last.end = Math.max(last.end, end);
      if (!last.highlight.note && h.note) last.highlight = { ...last.highlight, note: h.note };
    } else {
      merged.push({ start: h.start, end, highlight: h });
    }
  }

  const segments: Segment[] = [];
  let cursor = 0;
  for (const m of merged) {
    if (m.start > cursor) segments.push({ start: cursor, end: m.start, highlight: null });
    segments.push({ start: m.start, end: m.end, highlight: m.highlight });
    cursor = m.end;
  }
  if (cursor < text.length) segments.push({ start: cursor, end: text.length, highlight: null });
  return segments;
}

/** Add ranges to the highlights, merging with any highlight they overlap or touch. */
export function keepRanges(
  blocks: Block[],
  highlights: Highlight[],
  ranges: BlockRange[],
): { next: Highlight[]; kept: Highlight[] } {
  let next = [...highlights];
  const kept: Highlight[] = [];
  for (const r of ranges) {
    const text = blocks[r.block]?.text ?? "";
    let start = r.start;
    let end = Math.min(r.end, text.length);
    if (end <= start) continue;
    const touching = next.filter((h) => h.block === r.block && h.start <= end && h.end >= start);
    let id = newId();
    let note: string | undefined;
    let createdAt = Date.now();
    if (touching.length > 0) {
      const first = [...touching].sort((a, b) => a.start - b.start)[0];
      id = first.id;
      createdAt = first.createdAt;
      note = touching.map((h) => h.note).filter(Boolean).join(" ") || undefined;
      start = Math.min(start, ...touching.map((h) => h.start));
      end = Math.max(end, ...touching.map((h) => h.end));
      const touchingIds = new Set(touching.map((h) => h.id));
      next = next.filter((h) => !touchingIds.has(h.id));
    }
    const created: Highlight = { id, block: r.block, start, end, text: text.slice(start, end), createdAt };
    if (note) created.note = note;
    next.push(created);
    kept.push(created);
  }
  return { next: sortHighlights(next), kept };
}

/** Scripts written without spaces between words: a word cannot be found by looking for its edges. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;
const WORD_CHAR = /[\p{L}\p{N}\p{M}\u200C\u200D]/u;

/** The whole character at `i`, so a letter outside the basic plane (a surrogate pair) is read as one. */
function charAt(text: string, i: number): string {
  const code = text.codePointAt(i);
  return code === undefined ? "" : String.fromCodePoint(code);
}

/** The character that ends just before `i`. */
function charBefore(text: string, i: number): string {
  if (i <= 0) return "";
  const low = text.charCodeAt(i - 1);
  if (low >= 0xdc00 && low <= 0xdfff && i >= 2) {
    const high = text.charCodeAt(i - 2);
    if (high >= 0xd800 && high <= 0xdbff) return text.slice(i - 2, i);
  }
  return text[i - 1];
}

function isWordChar(ch: string, before: string, after: string): boolean {
  if (ch === "") return false;
  if (WORD_CHAR.test(ch)) return true;
  // An apostrophe between two letters stays inside the word.
  return /['’]/.test(ch) && /\p{L}/u.test(before) && /\p{L}/u.test(after);
}

/** Is the position `i` inside a word, that is, is the character there a word character? */
function wordCharAt(text: string, i: number): boolean {
  const ch = charAt(text, i);
  return isWordChar(ch, charBefore(text, i), charAt(text, i + ch.length));
}

function wordCharBefore(text: string, i: number): boolean {
  const ch = charBefore(text, i);
  return isWordChar(ch, charBefore(text, i - ch.length), charAt(text, i));
}

/** Widen a range so it starts and ends on whole words. Han, Hiragana, Katakana and Thai are left as picked. */
export function snapToWords(text: string, start: number, end: number): { start: number; end: number } {
  const edge = (i: number) => UNSPACED.test(charAt(text, i)) || UNSPACED.test(charBefore(text, i));
  while (start > 0 && !edge(start) && wordCharAt(text, start) && wordCharBefore(text, start)) {
    start -= charBefore(text, start).length;
  }
  while (end < text.length && end > 0 && !edge(end) && wordCharAt(text, end) && wordCharBefore(text, end)) {
    end += charAt(text, end).length;
  }
  return { start, end };
}

/** Text Claude put inside a paragraph (a gloss under a line, a Plain words tag) is marked data-assist and is never the author's text. */
function isAssistText(node: Node, root: HTMLElement): boolean {
  const el = node.parentElement?.closest("[data-assist]");
  return !!el && root.contains(el);
}

/** Count of characters in the author's text nodes of `root` that come before (node, offset). */
export function offsetWithin(root: HTMLElement, node: Node, offset: number): number {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (isAssistText(n, root) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let total = 0;
  let current = walker.nextNode();
  while (current) {
    if (current === node) return total + offset;
    total += current.textContent?.length ?? 0;
    current = walker.nextNode();
  }
  // The container is an element: offset counts child nodes.
  if (node.nodeType === Node.ELEMENT_NODE) {
    const range = document.createRange();
    range.selectNodeContents(root);
    range.setEnd(node, offset);
    const fragment = range.cloneContents();
    fragment.querySelectorAll("[data-assist]").forEach((el) => el.remove());
    return fragment.textContent?.length ?? 0;
  }
  return total;
}

/**
 * Where in its block's text the line after the one holding `el` begins, or null when `el` is on the last line:
 * a full gloss opens there, under the line, without breaking the paragraph into two.
 */
export function splitAfterLine(el: HTMLElement): number | null {
  const block = el.closest<HTMLElement>("[data-block]");
  if (!block) return null;
  const lineBottom = el.getBoundingClientRect().bottom;
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (isAssistText(n, block) || el.contains(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const range = document.createRange();
  let n = walker.nextNode();
  while (n) {
    if (el.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING) {
      const t = n.nodeValue ?? "";
      for (let i = 0; i < t.length; i++) {
        if (/\s/.test(t[i])) continue;
        range.setStart(n, i);
        range.setEnd(n, i + 1);
        const r = range.getClientRects()[0];
        if (r && r.top >= lineBottom - 2) return offsetWithin(block, n, i);
      }
    }
    n = walker.nextNode();
  }
  return null;
}

export interface SelectionInfo {
  ranges: BlockRange[];
  text: string;
  rect: DOMRect;
}

/** Read the current selection as one range per block, offsets into block.text. */
export function readSelection(article: HTMLElement | null, blocks: Block[]): SelectionInfo | null {
  if (!article) return null;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  if (!article.contains(range.commonAncestorContainer)) return null;

  const ranges: BlockRange[] = [];
  const elements = article.querySelectorAll<HTMLElement>("[data-block]");
  elements.forEach((el) => {
    if (!range.intersectsNode(el)) return;
    const index = Number(el.dataset.block);
    const text = blocks[index]?.text ?? "";
    let start = el.contains(range.startContainer) ? offsetWithin(el, range.startContainer, range.startOffset) : 0;
    let end = el.contains(range.endContainer) ? offsetWithin(el, range.endContainer, range.endOffset) : text.length;
    start = Math.max(0, Math.min(start, text.length));
    end = Math.max(0, Math.min(end, text.length));
    // Trim whitespace at the edges, then widen to whole words, so a passage never starts or ends mid-word.
    while (start < end && /\s/.test(text[start])) start++;
    while (end > start && /\s/.test(text[end - 1])) end--;
    if (end > start) {
      const snapped = snapToWords(text, start, end);
      ranges.push({ block: index, start: snapped.start, end: snapped.end });
    }
  });

  if (ranges.length === 0) return null;
  const text = ranges.map((r) => blocks[r.block].text.slice(r.start, r.end)).join("\n\n");
  return { ranges, text, rect: range.getBoundingClientRect() };
}

export function blockElement(block: number): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-block="${block}"]`);
}

/** Scroll so a block sits about a third down the viewport. */
export function scrollBlockToThird(block: number, smooth: boolean) {
  const el = blockElement(block);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 3;
  // The same frame-by-frame scroll as Start from the top: a native smooth scroll stops short when anything else moves the page.
  scrollPageTo(Math.max(0, top), smooth);
}

let scrollRun = 0;

/**
 * Scroll the page to `top`. With `smooth`, the page is moved frame by frame to absolute positions, so
 * nothing that moves the page meanwhile (a menu giving back its scroll lock, scroll anchoring after a
 * layout change) can stop it short; it ends exactly on `top`. Wheel or touch by the person ends it early.
 */
export function scrollPageTo(top: number, smooth: boolean) {
  const run = ++scrollRun;
  const from = window.scrollY;
  const distance = top - from;
  if (!smooth || Math.abs(distance) < 2) {
    window.scrollTo({ top, behavior: "instant" });
    return;
  }
  const duration = Math.min(600, Math.max(250, Math.abs(distance) / 4));
  const start = performance.now();
  const stop = () => {
    scrollRun++;
  };
  window.addEventListener("wheel", stop, { passive: true, once: true });
  window.addEventListener("touchmove", stop, { passive: true, once: true });
  const finish = () => {
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchmove", stop);
  };
  const step = (now: number) => {
    if (run !== scrollRun) return finish();
    const t = Math.min(1, (now - start) / duration);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo({ top: from + distance * eased, behavior: "instant" });
    if (t < 1) {
      requestAnimationFrame(step);
      return;
    }
    // One more frame, then check: if the page was moved on the way, put it where it was asked to be.
    requestAnimationFrame(() => {
      if (run === scrollRun && Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: "instant" });
      finish();
    });
  };
  requestAnimationFrame(step);
}

// ---- the last word read ---------------------------------------------------------------------------------------

const WORD_RUN = /[\p{L}\p{N}]+/gu;

/** Character range of the word with this index in a block's text (words are runs of letters and digits), or null. */
export function wordAt(text: string, index: number): { start: number; end: number } | null {
  let i = 0;
  for (const m of text.matchAll(WORD_RUN)) {
    if (i === index) return { start: m.index!, end: m.index! + m[0].length };
    i++;
  }
  return null;
}

/**
 * Index of the last word of this paragraph that is on screen: the word nearest the bottom of the viewport, or
 * the paragraph's last word when all of it is visible. Null when the paragraph is not on screen or not laid out.
 */
export function lastVisibleWord(el: HTMLElement, text: string): number | null {
  if (!el.isConnected) return null;
  const box = el.getBoundingClientRect();
  if (box.height === 0 || box.bottom < 0 || box.top > window.innerHeight) return null;
  const nodes: { node: Text; from: number }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (isAssistText(n, el) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let total = 0;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    nodes.push({ node: n as Text, from: total });
    total += n.textContent?.length ?? 0;
  }
  const at = (offset: number, end: boolean) => {
    for (const { node, from } of nodes) {
      const len = node.textContent?.length ?? 0;
      if (offset > from && offset < from + len) return { node, offset: offset - from };
      if (!end && offset === from) return { node, offset: 0 };
      if (end && offset === from + len) return { node, offset: len };
    }
    return null;
  };
  const range = document.createRange();
  let found: number | null = null;
  let i = 0;
  for (const m of text.matchAll(WORD_RUN)) {
    const a = at(m.index!, false);
    const b = at(m.index! + m[0].length, true);
    if (a && b) {
      range.setStart(a.node, a.offset);
      range.setEnd(b.node, b.offset);
      const r = range.getClientRects()[0];
      if (r && r.top < window.innerHeight - 4) found = i;
    }
    i++;
  }
  return found;
}
