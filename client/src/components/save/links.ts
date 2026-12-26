/**
 * What the Save window makes of its box and of a save, apart from drawing it. No React here, and imports by file name,
 * so `npm test` can run it.
 */
import { isPicture } from "../../lib/shrink.ts";

/** The full web addresses in a piece of text. */
export const linksIn = (text: string) => Array.from(new Set(text.match(/https?:\/\/[^\s<>"]+/g) ?? []));

/** An address typed without its https://. */
const BARE = /^[\w-]+(\.[\w-]+)+(:\d+)?([/?#]\S*)?$/;

/** A line of the box. When it holds nothing but addresses, each bare one gets its https://. */
function full(line: string): string {
  const typed = line.trim();
  const pieces = typed.split(/\s+/).map((piece) => piece.replace(/,$/, "")).filter(Boolean);
  const whole = (piece: string) => /^https?:\/\//.test(piece);
  if (!pieces.every((piece) => whole(piece) || BARE.test(piece))) return typed;
  return pieces.map((piece) => (whole(piece) ? piece : `https://${piece}`)).join(" ");
}

/** Every link in the box: the full ones, and the bare ones on a line of nothing but addresses. */
export const linksOf = (text: string) => Array.from(new Set(text.split("\n").flatMap((line) => linksIn(full(line)))));

/** Ends on a new line, so what is pasted next does not join the last address. */
const open = (text: string) => (text ? `${text}\n` : "");

/** The box with more links after what is in it, never over it. */
export function withLinks(text: string, more: string[]): string {
  const there = linksOf(text);
  return open([...text.trim().split("\n").map(full), ...more.filter((link) => !there.includes(link))].filter(Boolean).join("\n"));
}

/** The box without these links. A line that holds none of them stays as it was typed. */
export function withoutLinks(text: string, gone: Set<string>): string {
  return text
    .split("\n")
    .flatMap((line) => {
      const here = linksIn(full(line));
      const kept = here.filter((link) => !gone.has(link));
      return kept.length === here.length ? [line] : kept;
    })
    .join("\n");
}

/** What was sent and has had no answer. Some of it may still arrive in the library, among saves not in `before`. */
export interface Unsure {
  before: Set<string>;
  links: Set<string>;
  files: Set<File>;
}

/**
 * What a save leaves in the window. `cut` means it was stopped or lost the connection, so some of it may still arrive.
 * `before` is what the library held, or null when that was not known; `saved` is what this save has already kept, which
 * must not be taken for something arriving later.
 */
export function remaining(
  left: { links: Set<string>; files: Set<File> },
  chosen: File[],
  before: Set<string> | null,
  saved: { id: string }[],
  cut: boolean,
): { text: string; files: File[]; unsure: Unsure | null } {
  return {
    text: open(Array.from(left.links).join("\n")),
    files: chosen.filter((file) => left.files.has(file)),
    unsure: cut && before ? { before: new Set([...Array.from(before), ...saved.map((item) => item.id)]), links: new Set(left.links), files: new Set(left.files) } : null,
  };
}

/** The addresses a file may have in the library. A picture made smaller went up as a JPEG. */
function addressesOf(file: File): string[] {
  const names = isPicture(file) ? [file.name, `${file.name.replace(/\.\w+$/, "")}.jpg`] : [file.name];
  return names.map((name) => `file:///${encodeURIComponent(name)}`);
}

/**
 * What was on its way and has now arrived, taken out of `unsure`. One new save answers for one link or one file, and is
 * then counted as old, so two files of one name don't both go when one arrives.
 */
export function arrived(unsure: Unsure, items: { id: string; url: string }[]): { links: string[]; files: File[] } {
  const fresh = items.filter((item) => !unsure.before.has(item.id));
  const claim = (addresses: string[]) => {
    const at = fresh.findIndex((item) => addresses.includes(item.url));
    if (at < 0) return false;
    unsure.before.add(fresh.splice(at, 1)[0].id);
    return true;
  };
  const links = Array.from(unsure.links).filter((link) => claim([link]));
  const files = Array.from(unsure.files).filter((file) => claim(addressesOf(file)));
  links.forEach((link) => unsure.links.delete(link));
  files.forEach((file) => unsure.files.delete(file));
  return { links, files };
}

/**
 * The red line where an account is offered. `said` is the server's sentence, which the bookmark shows too, so what is
 * true only of this window is added here: links are kept when the page is left, files are not.
 */
export function offerLine(said: string, wholeDemo: boolean, links: number, filesLostToGoogle: boolean): string {
  const line = wholeDemo && links ? said.replace(/\.$/, links === 1 ? ", and your link waits for you." : ", and your links wait for you.") : said;
  return filesLostToGoogle ? `${line} Files need choosing again if you continue with Google.` : line;
}
