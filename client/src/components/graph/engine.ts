/**
 * The combinator: it deals what is saved into little worlds, each gathered around one idea its saves share. It is the
 * engine of Ideas on abdou-ghanim.pages.dev (canvas-src/combine.js there), moved from lines of writing to saves. The ideas
 * are the topics Claude gave each save, and the ties are the ones Claude wrote a reason for.
 */
import type { ItemSummary } from "@shared/schema";

export type Save = Pick<ItemSummary, "id" | "title" | "summary" | "tags" | "concepts" | "connections" | "connectionReasons" | "highlights" | "isRead">;

export interface Group {
  /** The ids of its saves, the one it is gathered around first. */
  saves: string[];
  /** The ideas it stands for, in Claude's words. A joined world has one of each side. */
  names: string[];
  /** The two it was joined from, as they were. */
  from?: [Group, Group];
}

type Vec = Map<string, number>;

export interface Library {
  ids: string[];
  save: Map<string, Save>;
  vec: Map<string, Vec>;
  /** How much a save has going on: its ties, what was kept from it, whether it was read. 3 to 7, and the size of its dot. */
  weight: Map<string, number>;
  /** Each idea two saves or more hold: how it is written, and who holds it, 3 when it is a topic and 2 when it is mentioned. */
  ideas: Map<string, { name: string; holders: Map<string, number> }>;
  ties: Map<string, Set<string>>;
}

export const MOST = 14;
/** Two saves are a world. In a bigger library an idea has to run through a few more. */
const LEAST = 2;
const least = (lib: Library) => (lib.ids.length < 20 ? 2 : lib.ids.length < 200 ? 3 : 4);
/** From here on a world can be split. */
export const SPLITS = 6;
const TRIES = 24;

const key = (word: string) => word.trim().toLocaleLowerCase();
const DULL = new Set("the and for with that this from are was were has have had not but his her its their they you your our who what when how why which into than then there here about over after before more most some any all can will would could should one two may also been being out off just only very where while these those such".split(" "));
const wordsOf = (text: string) => (text.toLocaleLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter((word) => !DULL.has(word));

/** mulberry32: the same seed deals the same worlds. */
export function seeded(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function dot(a: Vec, b: Vec): number {
  if (a.size > b.size) [a, b] = [b, a];
  let sum = 0;
  a.forEach((x, word) => (sum += x * (b.get(word) ?? 0)));
  return sum;
}
function unit(vec: Vec): Vec {
  let sum = 0;
  vec.forEach((x) => (sum += x * x));
  const length = Math.sqrt(sum) || 1;
  return new Map(Array.from(vec, ([word, x]) => [word, x / length]));
}
function centroid(lib: Library, ids: string[]): Vec {
  const sum: Vec = new Map();
  for (const id of ids) lib.vec.get(id)!.forEach((x, word) => sum.set(word, (sum.get(word) ?? 0) + x));
  return unit(sum);
}

/** Reads the library once: what each save is about, who shares it, and how near any two are. */
export function library(items: Save[]): Library {
  const save = new Map(items.map((item) => [item.id, item]));
  const ids = items.map((item) => item.id);
  const ties = new Map(ids.map((id) => [id, new Set<string>()]));
  for (const item of items) {
    for (const other of item.connections) {
      if (other === item.id || !save.has(other)) continue;
      ties.get(item.id)!.add(other);
      ties.get(other)!.add(item.id);
    }
  }

  const ideas: Library["ideas"] = new Map();
  const hold = (id: string, words: string[], score: number) => {
    for (const word of words) {
      if (!key(word)) continue;
      const idea = ideas.get(key(word)) ?? { name: word.trim().replace(/^./u, (letter) => letter.toUpperCase()), holders: new Map<string, number>() };
      idea.holders.set(id, Math.max(score, idea.holders.get(id) ?? 0));
      ideas.set(key(word), idea);
    }
  };
  for (const item of items) {
    hold(item.id, item.tags, 3);
    hold(item.id, item.concepts, 2);
  }
  ideas.forEach((idea, word) => idea.holders.size < LEAST && ideas.delete(word));

  // Nearness: the words of its title and summary, more for its topics, and most for a tie Claude gave a reason for.
  const raw = items.map((item) => {
    const vec: Vec = new Map();
    const add = (word: string, x: number) => vec.set(word, (vec.get(word) ?? 0) + x);
    for (const word of wordsOf(`${item.title} ${item.summary}`)) add(word, 1);
    for (const word of item.concepts) add(`idea ${key(word)}`, 2);
    for (const word of item.tags) add(`idea ${key(word)}`, 3);
    return vec;
  });
  const seen = new Map<string, number>();
  for (const vec of raw) vec.forEach((_, word) => seen.set(word, (seen.get(word) ?? 0) + 1));
  const vec = new Map(
    items.map((item, i) => {
      const own = unit(new Map(Array.from(raw[i], ([word, x]) => [word, x * Math.log(1 + items.length / seen.get(word)!)])));
      own.set(`tie ${item.id}`, 0.6);
      ties.get(item.id)!.forEach((other) => own.set(`tie ${other}`, 0.6));
      return [item.id, unit(own)];
    }),
  );
  const weight = new Map(items.map((item) => [item.id, Math.min(7, 3 + ties.get(item.id)!.size + (item.highlights.length ? 1 : 0) + (item.isRead ? 0.5 : 0))]));
  return { ids, save, vec, weight, ideas, ties };
}

/** Gathers one pull: k heavy saves dealt at random, each opening one of its ideas and taking the saves that share it. No two worlds share an idea. */
function themes(lib: Library, k: number, rand: () => number): Group[] {
  const order = shuffled(lib.ids, rand);
  const used = new Set<string>();
  const taken = new Set<string>();
  const out: Group[] = [];
  const held = new Map<string, string[]>();
  lib.ideas.forEach((idea, word) => idea.holders.forEach((_, id) => held.set(id, [...(held.get(id) ?? []), word])));
  for (const start of order) {
    if (out.length === k) break;
    if (taken.has(start)) continue;
    for (const word of shuffled(held.get(start) ?? [], rand)) {
      if (used.has(word)) continue;
      const free = company(lib, start, word, rand).filter((id) => !taken.has(id));
      if (free.length + 1 < least(lib)) continue;
      const saves = [start, ...free].slice(0, MOST);
      used.add(word);
      saves.forEach((id) => taken.add(id));
      out.push({ saves: ordered(lib, saves), names: [lib.ideas.get(word)!.name] });
      break;
    }
  }
  return out;
}
/** Who else holds an idea, best company first: those it is the topic of, and those nearest in meaning. */
function company(lib: Library, start: string, word: string, rand: () => number): string[] {
  const from = lib.vec.get(start)!;
  return Array.from(lib.ideas.get(word)!.holders)
    .filter(([id]) => id !== start)
    .map(([id, score]) => ({ id, near: dot(lib.vec.get(id)!, from) + (score >= 3 ? 0.25 : 0) + (rand() - 0.5) * 0.3 }))
    .sort((a, b) => b.near - a.near)
    .map(({ id }) => id);
}
function shuffled<T>(list: T[], rand: () => number): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Saves no world took go where they belong: where Claude tied them, or where they share an idea with half the world. The
 * rest sit out. A world is then named by the idea most of it holds.
 */
export function place<G extends Group>(lib: Library, groups: G[], ids = lib.ids): G[] {
  const taken = new Set(groups.flatMap((group) => group.saves));
  const out = groups.map((group) => ({ ...group, saves: group.saves.slice() }));
  const ideasOf = new Map<string, string[]>();
  lib.ideas.forEach((idea, word) => idea.holders.forEach((_, id) => ideasOf.set(id, [...(ideasOf.get(id) ?? []), word])));
  for (const id of ids) {
    if (taken.has(id)) continue;
    let best: G | null = null;
    let top = 0;
    for (const group of out) {
      if (group.from || group.saves.length >= MOST) continue;
      const tied = group.saves.filter((other) => lib.ties.get(id)!.has(other)).length;
      const share = group.saves.filter((other) => ideasOf.get(id)?.some((word) => lib.ideas.get(word)!.holders.has(other))).length;
      const score = tied * 10 + (share * 2 >= group.saves.length ? share / group.saves.length : 0);
      if (score > top) [best, top] = [group, score];
    }
    if (!best) continue;
    best.saves.push(id);
    taken.add(id);
  }
  const names = namesOf(out.filter((group, i) => group.saves.length === groups[i].saves.length));
  return out.map((group, i) => {
    if (group.saves.length === groups[i].saves.length) return group;
    const name = nameOf(lib, group.saves, [], names) || group.names[0];
    names.add(name);
    return { ...group, saves: ordered(lib, group.saves), names: [name] };
  });
}

/** The save the others gather around first, then nearest first. */
function ordered(lib: Library, saves: string[]): string[] {
  const middle = centroid(lib, saves);
  const score = (id: string) => dot(lib.vec.get(id)!, middle) + 0.06 * lib.weight.get(id)!;
  const core = saves.reduce((a, b) => (score(b) > score(a) ? b : a));
  const near = (id: string) => dot(lib.vec.get(id)!, lib.vec.get(core)!);
  return [core, ...saves.filter((id) => id !== core).sort((a, b) => near(b) - near(a))];
}

/** How many worlds the lever can ask for. */
export function reach(lib: Library): { fewest: number; most: number } {
  const held = new Set<string>();
  lib.ideas.forEach((idea) => idea.holders.forEach((_, id) => held.add(id)));
  const most = Math.max(lib.ideas.size ? 1 : 0, Math.min(8, lib.ideas.size, Math.floor(held.size / (lib.ids.length < 20 ? 2 : 3))));
  return { fewest: Math.min(most, most > 4 ? 3 : 2), most };
}

const print = (groups: Group[]) => groups.map((group) => group.saves.slice().sort().join()).sort().join("|");

export const same = (a: Group[], b: Group[]) => print(a) === print(b);

/**
 * One pull of the lever: of a few deals, the one that leaves the fewest saves out. A deal like the one on screen is
 * dealt again, as long as there is another.
 */
export function deal(lib: Library, k: number, seed: number, not?: Group[]): Group[] {
  const old = not && print(not);
  let best: Group[] = [];
  let top = -Infinity;
  for (let i = 0; i < TRIES; i++) {
    const rand = seeded(seed + i * 7919);
    const groups = place(lib, themes(lib, k, rand));
    const score = groups.reduce((sum, group) => sum + group.saves.length, 0) - 2 * (k - groups.length) - (old === print(groups) ? 1e6 : 0) + rand();
    if (score > top) [best, top] = [groups, score];
  }
  return best;
}

/** Whether the lever has anything else to deal. */
export function another(lib: Library, groups: Group[]): boolean {
  const { fewest, most } = reach(lib);
  for (let k = fewest; k <= most; k++) if (!same(deal(lib, k, 1, groups), groups)) return true;
  return false;
}

/** Two worlds in one. Its middle is the save nearest both, then the nearest of each side. */
export function join(lib: Library, a: Group, b: Group): Group {
  const [ca, cb] = [centroid(lib, a.saves), centroid(lib, b.saves)];
  const both = (id: string) => Math.min(dot(lib.vec.get(id)!, ca), dot(lib.vec.get(id)!, cb)) + 0.02 * lib.weight.get(id)!;
  const all = [...a.saves, ...b.saves];
  const middle = all.reduce((x, y) => (both(y) > both(x) ? y : x));
  const near = (x: string, y: string) => dot(lib.vec.get(y)!, lib.vec.get(middle)!) - dot(lib.vec.get(x)!, lib.vec.get(middle)!);
  const [first, second] = [a, b].map((side) => side.saves.filter((id) => id !== middle).sort(near));
  const rest = [...first.slice(1), ...second.slice(1)].sort(near);
  return { saves: [middle, first[0], second[0], ...rest].filter(Boolean), names: [...new Set([a, b].map((side) => side.names[0]).filter(Boolean))], from: [a, b] };
}

export const canSplit = (group: Group) => !!group.from || group.saves.length >= SPLITS;

/** Two worlds out of one: the two it was joined from, or the saves parted by which of two far-apart saves they sit nearer. */
export function split(lib: Library, group: Group, others: Group[] = []): [Group, Group] {
  if (group.from) return group.from;
  const vec = (id: string) => lib.vec.get(id)!;
  const saves = group.saves;
  let ca = vec(saves[0]);
  let cb = vec(saves.reduce((x, y) => (dot(vec(y), ca) < dot(vec(x), ca) ? y : x)));
  let sides: [string[], string[]] = [[], []];
  for (let i = 0; i < 6; i++) {
    sides = [[], []];
    for (const id of saves) sides[dot(vec(id), ca) >= dot(vec(id), cb) ? 0 : 1].push(id);
    if (sides[0].length < 2 || sides[1].length < 2) {
      sides = [saves.slice(0, saves.length >> 1), saves.slice(saves.length >> 1)];
      break;
    }
    ca = centroid(lib, sides[0]);
    cb = centroid(lib, sides[1]);
  }
  const [a, b] = sides.map((side) => ordered(lib, side));
  // Each half takes a name no other world has. Only when the library runs out of ideas do both keep the old one.
  const names = namesOf(others);
  const na = nameOf(lib, a, b, names) || group.names[0];
  names.add(na);
  return [
    { saves: a, names: [na] },
    { saves: b, names: [nameOf(lib, b, a, names) || group.names[0]] },
  ];
}
/** Every name in use, and those a joined world gives back when it is taken apart. */
function namesOf(groups: Group[]): Set<string> {
  return new Set(groups.flatMap((group) => [...group.names, ...(group.from ? namesOf(group.from) : [])]));
}
/** What some saves are about: the idea most of them hold and the others mostly don't. */
function nameOf(lib: Library, saves: string[], others: string[], but?: Set<string>): string | null {
  let best: string | null = null;
  let top = -Infinity;
  lib.ideas.forEach(({ name, holders }) => {
    if (but?.has(name)) return;
    const mine = saves.reduce((sum, id) => sum + (holders.get(id) ?? 0) / 3, 0);
    const theirs = others.length ? others.filter((id) => holders.has(id)).length / others.length : 0;
    if (!mine) return;
    // An idea only one of them holds is the last resort.
    const score = mine / saves.length - theirs - (mine <= 1 ? 2 : 0);
    if (score > top) [best, top] = [name, score];
  });
  return best;
}

/** Why two saves go together, in Claude's words. The reason is written on whichever was saved last. */
export function why(lib: Library, a: string, b: string): string | undefined {
  return lib.save.get(a)?.connectionReasons?.[b] ?? lib.save.get(b)?.connectionReasons?.[a];
}

/**
 * Two saves that show why a world is one, and the reason Claude gave for them: of a joined world one from each side, of any
 * other the two nearest its middle.
 */
export function bond(lib: Library, { from, saves }: Group): { pair: [string, string]; reason: string } | undefined {
  for (const a of from ? from[0].saves : saves) for (const b of from ? from[1].saves : saves) {
    const reason = a !== b && lib.ties.get(a)?.has(b) && why(lib, a, b);
    if (reason) return { pair: [a, b], reason };
  }
  return undefined;
}

/** A field kept from last time, without what was deleted since. A world that lost all but one save is let go. */
export function mend<G extends Group>(lib: Library, groups: G[]): G[] {
  const clean = <T extends Group>(group: T): T | null => {
    const saves = group.saves.filter((id) => lib.save.has(id));
    if (saves.length < LEAST) return null;
    if (!group.from) return { ...group, saves };
    const [a, b] = group.from.map((side) => clean(side));
    return a && b ? { ...group, saves, from: [a, b] } : { ...group, saves, names: (a ?? b ?? group).names, from: undefined };
  };
  return groups.map((group) => clean(group)).filter((group): group is G => group !== null);
}
