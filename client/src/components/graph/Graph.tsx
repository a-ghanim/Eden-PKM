import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "wouter";
import type { ItemSummary } from "@shared/schema";
import { partLang } from "@/components/reader/lib";
import { openReader } from "@/lib/nav";
import { useEden } from "@/lib/store";
import { SavedSmall, from as source, words as says } from "@/components/SavedItemCard";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { another, library, reach, why } from "./engine";
import { circle, current, dealt, isMoved, joined, parted, shape as shapeOf, tidied, where, type Field, type World as WorldOf } from "./field";
import { Lever } from "./Lever";
import { World } from "./World";
import "./graph.css";

const USUAL = 5;
const keep = (user: string) => `orchard-worlds-${user}`;

function kept(user: string): Field | null {
  try {
    const field = JSON.parse(localStorage.getItem(keep(user)) ?? "null") as Field | null;
    return Array.isArray(field?.worlds) && Array.isArray(field.known) ? field : null;
  } catch {
    return null;
  }
}

/** What was saved, dealt into worlds. The worlds lie where they were left until the reader does something to them. */
export function Graph() {
  const { items } = useEden();
  const user = items[0]?.userId ?? "";
  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const lib = useMemo(() => library(items), [items]);
  const { fewest, most } = useMemo(() => reach(lib), [lib]);

  const [left, setField] = useState<Field | null>(() => kept(user));
  const field = useMemo(() => {
    const now = left && current(lib, left);
    return now?.worlds.length ? now : dealt(lib, Math.max(fewest, Math.min(most, USUAL)));
  }, [left, lib, fewest, most]);
  useEffect(() => {
    try {
      if (user && field.worlds.length) localStorage.setItem(keep(user), JSON.stringify(field));
    } catch {
      // Without storage the worlds last as long as the page.
    }
  }, [user, field]);
  // A first deal is kept like any other, so a save that comes in later doesn't deal it again.
  useEffect(() => {
    if (!left?.worlds.length && field.worlds.length) setField(field);
  }, [left, field]);
  const more = useMemo(() => another(lib, field.worlds), [lib, field]);

  const stage = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    watch.observe(stage.current!);
    setWidth(stage.current!.clientWidth);
    return () => watch.disconnect();
  }, []);
  const shape = useMemo(() => shapeOf(width, field), [width, field]);

  const [lit, setLit] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  /** Every save of one world, or those in none, written out. */
  const [all, setAll] = useState<{ name: string; ids: string[] } | null>(null);
  /** The worlds as they lay before the lever was pulled. */
  const [before, setBefore] = useState<Field | null>(null);
  const dot = useRef<HTMLElement | null>(null);
  const [joining, setJoining] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [said, setSaid] = useState("");

  /** Changes the worlds, and has every dot travel from where it was to where it now belongs. */
  const change = useCallback((next: Field, words: string, focus?: number) => {
    const root = stage.current!;
    const spots = () => new Map(Array.from(root.querySelectorAll<HTMLElement>("[data-dot]"), (el) => [el.dataset.dot!, el.getBoundingClientRect()]));
    const old = spots();
    flushSync(() => {
      setField(next);
      setJoining(null);
      setOver(null);
      setOpen(null);
      setAll(null);
      setLit(null);
      setSaid(words);
    });
    if (focus !== undefined) root.querySelector<HTMLElement>(`#world-${focus}`)?.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    spots().forEach((now, id) => {
      const was = old.get(id);
      const el = root.querySelector<HTMLElement>(`[data-dot="${CSS.escape(id)}"]`)!;
      if (!was) el.animate({ opacity: [0, 1] }, { duration: 500, easing: "ease-out" });
      else if (Math.hypot(was.x - now.x, was.y - now.y) > 1) el.animate({ translate: [`${was.x - now.x}px ${was.y - now.y}px`, "0 0"] }, { duration: 650, easing: "cubic-bezier(0.3, 0, 0.1, 1)" });
    });
  }, []);

  const count = (n: number) => `${n} ${n === 1 ? "world" : "worlds"}`;
  const pull = (k: number) => {
    const next = dealt(lib, k, field);
    setBefore(field);
    change(next, `Dealt again: ${count(next.worlds.length)}`);
  };
  const lay = (a: WorldOf, b: WorldOf) => {
    const next = joined(lib, field, a, b);
    const one = next.worlds.find((world) => !field.worlds.includes(world))!;
    change(next, `Joined: ${one.names.join(" and ")}`, one.id);
  };
  const part = (world: WorldOf) => {
    const next = parted(lib, field, world);
    const two = next.worlds.filter((other) => !field.worlds.includes(other));
    change(next, `Now two worlds: ${two.map((one) => one.names[0]).join(" and ")}`, two[1]?.id);
  };
  const press = (world: WorldOf) => {
    const from = field.worlds.find((other) => other.id === joining);
    if (!from) setJoining(world.id);
    else if (from === world) setJoining(null);
    else lay(from, world);
  };

  // A world goes where the pointer takes it and stays where it is let go. Only a world let go on another joins it.
  const moved = useRef(false);
  const grab = (e: PointerEvent<HTMLElement>, world: WorldOf) => {
    moved.current = false;
    if (e.button || e.pointerType === "touch") return;
    const disc = e.currentTarget;
    const el = disc.closest<HTMLElement>(".world")!;
    const { pointerId, clientX, clientY } = e;
    const start = where(shape, world);
    const box = stage.current!.getBoundingClientRect();
    const off = { x: clientX - box.x - start.x, y: clientY - box.y - start.y };
    const mine = circle(shape, world, field.biggest).r;
    const middle = (at: { x: number; y: number }, r: number) => ({ x: at.x + r, y: at.y + shape.disc - r });
    let at = start;
    let under: WorldOf | undefined;

    const move = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (!moved.current) {
        if (Math.hypot(ev.clientX - clientX, ev.clientY - clientY) < 5) return;
        moved.current = true;
        disc.setPointerCapture(pointerId);
        el.dataset.held = "";
        setLit(null);
        setOpen(null);
      }
      const now = stage.current!.getBoundingClientRect();
      at = { x: Math.max(0, Math.min(shape.width - shape.disc, ev.clientX - now.x - off.x)), y: Math.max(0, ev.clientY - now.y - off.y) };
      el.style.translate = `${at.x}px ${at.y}px`;
      const c = middle(at, mine);
      const near = (other: WorldOf) => {
        const r = circle(shape, other, field.biggest).r;
        const o = middle(where(shape, other), r);
        return Math.hypot(o.x - c.x, o.y - c.y) / (r + mine);
      };
      under = field.worlds.filter((other) => other.id !== world.id && near(other) < 0.75).sort((a, b) => near(a) - near(b))[0];
      setOver(under?.id ?? null);
    };
    const drop = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
      delete el.dataset.held;
      if (!moved.current) return;
      setTimeout(() => (moved.current = false)); // after the click that ends the drag
      if (ev.type === "pointercancel") {
        el.style.translate = `${start.x}px ${start.y}px`;
        setOver(null);
      } else if (under) lay(world, under);
      else setField({ ...field, worlds: [...field.worlds.filter((other) => other.id !== world.id), { ...world, at: { x: at.x / shape.width, y: at.y } }] });
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
  };

  const here = field.worlds.reduce((sum, world) => sum + world.saves.length, 0);
  const apart = items.filter((item) => !field.worlds.some((world) => world.saves.includes(item.id)));
  const out = apart.length;
  const height = Math.max(0, ...field.worlds.map((world) => where(shape, world).y + shape.height));
  const seen = open ?? lit;
  const kin = seen === null ? undefined : lib.ties.get(seen);
  const list = (button: HTMLElement, name: string, ids: string[]) => {
    dot.current = button;
    setOpen(null);
    setAll({ name, ids });
  };
  const label = lit !== null && open === null && byId.has(lit) ? lit : null;

  const ties = open === null ? [] : Array.from(lib.ties.get(open) ?? [], (other) => ({ other, reason: why(lib, open, other) })).filter(({ reason }) => reason).slice(0, 3);

  if (!field.worlds.length) {
    return <p className="max-w-[36em] text-[17px] text-quiet">{items.length ? "Nothing here goes together yet. Save a few more things and they gather here by what they share." : "Save a few things and they gather here by what they share."}</p>;
  }
  return (
    <div onKeyDown={(e) => e.key === "Escape" && setJoining(null)}>
      <div className="graph-bar">
        {more && <Lever count={field.worlds.length} fewest={fewest} most={most} onPull={pull} />}
        {out > 0 && <p>{more ? `${here} of your ${items.length} saves are in these worlds.` : `${out === 1 ? "One save doesn’t" : `${out} saves don’t`} go with anything yet.`}</p>}
        {out > 0 && (
          <button type="button" className="link" aria-haspopup="dialog" onClick={(e) => list(e.currentTarget, "In none of these worlds", apart.map((item) => item.id))}>
            {out === 1 ? "See the other one" : `See the other ${out}`}
          </button>
        )}
        {before && (
          <button
            type="button"
            className="link"
            onClick={() => {
              setBefore(null);
              change(before, "The worlds are back as they were");
            }}
          >
            Put back
          </button>
        )}
        {isMoved(field) && (
          <button type="button" className="link" onClick={() => change(tidied(field), "Tidied up")}>
            Tidy up
          </button>
        )}
      </div>
      <p role="status" className="sr-only">
        {said}
      </p>
      <Popover open={open !== null || all !== null} onOpenChange={(on) => !on && (setOpen(null), setAll(null))}>
        <PopoverAnchor virtualRef={dot as React.RefObject<HTMLElement>} />
        <div ref={stage} className="worlds" style={{ height }} onClickCapture={(e) => moved.current && (e.preventDefault(), e.stopPropagation())}>
          {width > 0 &&
            field.worlds.map((world) => (
              <World
                key={world.id}
                {...{ world, shape, lib, kin }}
                lit={seen}
                biggest={field.biggest}
                items={byId}
                target={over === world.id}
                joining={joining === null ? null : joining === world.id ? "this" : "other"}
                alone={field.worlds.length < 2}
                onLight={setLit}
                onOpen={(id, el) => {
                  dot.current = el;
                  setAll(null);
                  setOpen(id);
                }}
                onAll={(button) => list(button, world.names.join(" + "), world.saves)}
                onGrab={grab}
                onJoin={() => press(world)}
                onSplit={() => part(world)}
              />
            ))}
          {label && <Label key={label} id={label} text={says(byId.get(label)!)} stage={stage.current!} />}
        </div>
        {open !== null && byId.has(open) && (
          <PopoverContent className="graph-save" side={shape.cols === 1 ? "bottom" : "right"} collisionPadding={12} sideOffset={10} aria-label={byId.get(open)!.title} onCloseAutoFocus={(e) => (e.preventDefault(), dot.current?.isConnected && dot.current.focus({ preventScroll: true }))}>
            <SavedSmall item={byId.get(open)!} />
            {ties.length > 0 && <h3>Goes with</h3>}
            {ties.map(({ other, reason }) => (
              <p key={other}>
                <SaveLink item={byId.get(other)!} />
                {reason}
              </p>
            ))}
          </PopoverContent>
        )}
        {open === null && all && (
          <PopoverContent className="graph-save" align="start" collisionPadding={12} sideOffset={6} aria-label={all.name} onCloseAutoFocus={(e) => (e.preventDefault(), dot.current?.isConnected && dot.current.focus({ preventScroll: true }))}>
            <ul className="graph-all">
              {all.ids.map((id) => byId.get(id)).filter((item) => item !== undefined).map((item) => (
                <li key={item.id}>
                  <SaveLink item={item} />
                  <bdi>{source(item)}</bdi>
                </li>
              ))}
            </ul>
          </PopoverContent>
        )}
      </Popover>
    </div>
  );
}

/** A save by its name, for where its look is already on the page. */
function SaveLink({ item }: { item: ItemSummary }) {
  const [, setLocation] = useLocation();
  return (
    <a
      href={`/read/${item.id}`}
      dir="auto"
      lang={partLang(says(item))}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openReader(setLocation, item.id);
      }}
    >
      {says(item)}
    </a>
  );
}

/** The name of the save under the pointer, over its dot and never past the edge of the page. */
function Label({ id, text, stage }: { id: string; text: string; stage: HTMLElement }) {
  const label = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const at = stage.querySelector(`[data-dot="${CSS.escape(id)}"]`)?.getBoundingClientRect();
    if (!at) return;
    const box = stage.getBoundingClientRect();
    const el = label.current!;
    const x = Math.max(0, Math.min(box.width - el.offsetWidth, at.x + at.width / 2 - box.x - el.offsetWidth / 2));
    el.style.translate = `${x}px ${at.y - box.y - el.offsetHeight - 4}px`;
  }, [id, text, stage]);
  return (
    <span ref={label} className="world-label" aria-hidden="true" dir="auto">
      {text}
    </span>
  );
}
