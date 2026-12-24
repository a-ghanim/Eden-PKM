/** Where the worlds lie, and what the reader's own hand did to them. It stays in this browser until the lever is pulled. */
import { MOST, canSplit, deal, join, mend, place, reach, same, split, type Group, type Library } from "./engine";

/** Where the reader dropped a world: across as a share of the width, so it holds when the window changes. */
type Spot = { x: number; y: number } | null;

export interface World extends Group {
  id: number;
  /** Its place in the grid, and where it was dropped instead, if it was. */
  cell: number;
  at: Spot;
  /** Of a joined world: where its two lay before. */
  homes?: [{ cell: number; at: Spot }, { cell: number; at: Spot }];
}

export interface Field {
  worlds: World[];
  /** How many worlds were dealt, and how many saves the biggest had. The grid is cut to that, so nothing shifts afterwards. */
  dealt: number;
  biggest: number;
  /** What was in the library then: anything newer finds its own world. */
  known: string[];
}

export function dealt(lib: Library, k: number, not?: Field): Field {
  const seed = 1 + Math.floor(Math.random() * 999_999);
  let groups = deal(lib, k, seed, not?.worlds);
  // With few saves there may be only one deal of this many worlds, and it is on screen: then one of another number.
  const { fewest, most } = reach(lib);
  for (let step = 1; not && same(groups, not.worlds) && step < 8; step++) {
    for (const n of [k + step, k - step]) if (n >= fewest && n <= most && same(groups, not.worlds)) groups = deal(lib, n, seed, not.worlds);
  }
  return {
    worlds: groups.map((group, i) => ({ ...group, id: i + 1 + highest(not), cell: i, at: null })),
    dealt: groups.length,
    biggest: Math.max(1, ...groups.map((group) => group.saves.length)),
    known: lib.ids,
  };
}
const highest = (field?: Field) => Math.max(0, ...(field?.worlds.map((world) => world.id) ?? []));

/** The field as the library is now: without what was deleted, and with what is new where it belongs. */
export function current(lib: Library, field: Field): Field {
  const known = new Set(field.known);
  const fresh = lib.ids.filter((id) => !known.has(id));
  const kept = mend(lib, field.worlds);
  return { ...field, worlds: fresh.length ? place(lib, kept, fresh) : kept, known: lib.ids };
}

const freeCell = (worlds: World[]) => {
  let cell = 0;
  while (worlds.some((world) => world.cell === cell && !world.at)) cell++;
  return cell;
};

/** One world laid on another: they are one, where the other was. */
export function joined(lib: Library, field: Field, a: World, b: World): Field {
  const strip = ({ saves, names, from }: World): Group => ({ saves, names, from });
  const one: World = { ...join(lib, strip(a), strip(b)), id: highest(field) + 1, cell: b.cell, at: b.at, homes: [{ cell: a.cell, at: a.at }, { cell: b.cell, at: b.at }] };
  return { ...field, worlds: field.worlds.filter((world) => world !== a).map((world) => (world === b ? one : world)) };
}

/** A world in two. What was joined goes back to where it lay. Otherwise one half stays and the other takes the first free place. */
export function parted(lib: Library, field: Field, world: World): Field {
  if (!canSplit(world)) return field;
  const rest = field.worlds.filter((other) => other !== world);
  const [a, b] = split(lib, world, rest);
  const id = highest(field);
  const stay = { cell: world.cell, at: world.at };
  const open = (home: { cell: number; at: Spot }) => !!home.at || !rest.some((other) => other.cell === home.cell && !other.at);
  const two: World = { ...b, id: id + 2, ...stay };
  const back = world.from && world.homes && open(world.homes[0]) ? world.homes[0] : { cell: freeCell([...rest, two]), at: null };
  const one: World = { ...a, id: id + 1, ...back };
  return { ...field, worlds: field.worlds.flatMap((other) => (other === world ? [one, two] : [other])) };
}

export const tidied = (field: Field): Field => ({ ...field, worlds: field.worlds.map((world, i) => ({ ...world, cell: i, at: null })) });
export const isMoved = (field: Field) => field.worlds.some((world) => world.at);

// ---- the drawing: a dot's place in its world, and a world's place on the page ----
const STEP = 17;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const GAP = 32;
/** The words of a world take this much height, whatever they say, so worlds in a row line up. */
export const WORDS = 272;
export const radius = (saves: number) => STEP * Math.sqrt(saves) + 26;

export interface Shape {
  width: number;
  cols: number;
  /** One world's room. */
  cell: number;
  height: number;
  /** The biggest circle there is room for. */
  disc: number;
  /** The words lie beside the circle rather than under it. */
  beside: boolean;
  /** With one world under another, its name comes first and takes this much height over the circle. */
  head: number;
}

export function shape(width: number, field: Field): Shape {
  const fit = Math.max(1, Math.floor((width + GAP) / (280 + GAP)));
  const rows = Math.ceil(Math.max(1, field.dealt) / fit);
  const cols = Math.max(1, Math.ceil(field.dealt / rows));
  const room = (width - GAP * (cols - 1)) / cols;
  const beside = room >= 500;
  const cell = Math.min(room, 760);
  const disc = Math.min(beside ? 290 : 250, beside ? cell * 0.45 : cell * 0.72, 2 * radius(Math.min(MOST, field.biggest)) * 2.4);
  const head = cols === 1 && !beside ? 42 : 0;
  return { width, cols, cell, disc, beside, head, height: beside ? Math.max(disc, WORDS) + 40 : disc + 18 + WORDS + 34 };
}

export function where(shape: Shape, world: World): { x: number; y: number } {
  if (world.at) return { x: Math.max(0, Math.min(shape.width - shape.disc, world.at.x * shape.width)), y: world.at.y };
  const room = (shape.width + GAP) / shape.cols;
  return { x: (world.cell % shape.cols) * room, y: Math.floor(world.cell / shape.cols) * shape.height };
}

/** The circle of one world: as big as what it holds, never bigger than its room. */
export function circle(shape: Shape, world: World, biggest: number) {
  // On a phone, one under the other, every circle takes the same room, and the dots are easier to press.
  const size = shape.cols === 1 && !shape.beside ? world.saves.length : Math.max(biggest, world.saves.length);
  const scale = shape.disc / (2 * radius(size));
  const r = radius(world.saves.length) * scale;
  const dots = world.saves.map((id, i) => {
    const angle = i * GOLDEN + world.saves[0].charCodeAt(0);
    const out = i ? STEP * Math.sqrt(i + 0.4) * scale : 0;
    return { id, x: r + Math.cos(angle) * out, y: r + Math.sin(angle) * out };
  });
  // Few saves in a wide room: their dots grow with it.
  return { r, dots, grow: Math.max(1, Math.min(1.5, Math.sqrt(scale))) };
}

/** Where a world's words go: beside its circle or under it, and never past the edge of the page. */
export function wordsAt(shape: Shape, x: number) {
  if (shape.beside && x + shape.cell <= shape.width + 1) return { left: shape.disc + 28, top: 0, width: shape.cell - shape.disc - 28, maxWidth: shape.cell - shape.disc - 28 };
  const room = shape.width - x;
  const width = Math.min(shape.cell, 420, Math.max(room, 236));
  return { left: Math.min(0, room - width), top: shape.head + shape.disc + 18, width, maxWidth: width };
}
