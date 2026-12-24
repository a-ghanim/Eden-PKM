import { useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { useLocation } from "wouter";
import type { ItemSummary } from "@shared/schema";
import { partLang } from "@/components/reader/lib";
import { from as source, words as says } from "@/components/SavedItemCard";
import { openReader } from "@/lib/nav";
import { bond, canSplit, type Library } from "./engine";
import { circle, where, wordsAt, type Shape, type World as WorldOf } from "./field";

interface WorldProps {
  world: WorldOf;
  shape: Shape;
  biggest: number;
  lib: Library;
  items: Map<string, ItemSummary>;
  /** Another world is about to be laid on this one. */
  target: boolean;
  /** A join was begun with the button: by this world, by another, or not at all. */
  joining: "this" | "other" | null;
  alone: boolean;
  /** The save being looked at, and those Claude tied to it, wherever they lie. */
  lit: string | null;
  kin?: Set<string>;
  onLight: (id: string | null) => void;
  onOpen: (id: string, dot: HTMLElement) => void;
  onAll: (button: HTMLElement) => void;
  onGrab: (e: PointerEvent<HTMLElement>, world: WorldOf) => void;
  onJoin: () => void;
  onSplit: () => void;
}

/** One world: a dot for every save in it, and in words what it is about and the saves that show it. */
export function World({ world, shape, biggest, lib, items, target, joining, alone, lit, kin, onLight, onOpen, onAll, onGrab, onJoin, onSplit }: WorldProps) {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState(world.saves[0]);
  const { x, y } = where(shape, world);
  const { r, dots, grow } = circle(shape, world, biggest);
  // The two saves Claude tied, and why. Without a reason, the three at its middle.
  const tie = bond(lib, world);
  const shown = tie?.pair ?? world.saves.slice(0, 3);
  const stop = world.saves.includes(tab) ? tab : world.saves[0];
  const name = world.names.join(" + ") || "These go together";
  const title = (id: string) => says(items.get(id)!);

  const walk = (e: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = world.saves[(world.saves.indexOf(stop) + step + world.saves.length) % world.saves.length];
    setTab(to);
    e.currentTarget.querySelector<HTMLElement>(`[data-dot="${CSS.escape(to)}"]`)?.focus();
  };
  const follow = (e: MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    openReader(setLocation, id);
  };

  return (
    <section className="world" data-world={world.id} data-target={target || undefined} data-moved={!!world.at || undefined} data-joining={joining === "this" || undefined} aria-labelledby={`world-${world.id}`} style={{ translate: `${x}px ${y}px`, width: shape.disc }}>
      <div className="world-room" style={{ height: shape.disc, marginTop: shape.head }}>
        <div className="world-disc" role="group" aria-label={`${world.saves.length} saves about ${name}`} style={{ width: 2 * r, height: 2 * r }} onPointerDown={(e) => onGrab(e, world)} onKeyDown={walk}>
          {dots.map((dot, i) => (
            <button
              key={dot.id}
              type="button"
              className="dot"
              data-dot={dot.id}
              data-said={shown.includes(dot.id) || undefined}
              data-lit={lit === dot.id || undefined}
              data-kin={kin?.has(dot.id) || undefined}
              tabIndex={dot.id === stop ? 0 : -1}
              aria-label={title(dot.id)}
              aria-haspopup="dialog"
              style={{ left: dot.x, top: dot.y }}
              onClick={(e) => {
                setTab(dot.id);
                onOpen(dot.id, e.currentTarget);
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && onLight(dot.id)}
              onPointerLeave={() => onLight(null)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && onLight(dot.id)}
              onBlur={() => onLight(null)}
            >
              <i style={{ width: grow * size(lib, dot.id, !i), height: grow * size(lib, dot.id, !i) }} />
            </button>
          ))}
        </div>
      </div>
      <div className="world-words" style={wordsAt(shape, x)}>
        <h2 id={`world-${world.id}`} tabIndex={-1} style={shape.head ? { position: "absolute", bottom: `calc(100% + ${shape.disc + 18}px)` } : undefined}>
          <span>{name}</span> <small>{world.saves.length} saves</small>
        </h2>
        {shown.map((id, i) => (
          <p key={id} className={i || world.from ? "world-near" : "world-core"}>
            <a
              href={`/read/${id}`}
              data-lit={lit === id || undefined}
              dir="auto"
              lang={partLang(title(id))}
              onClick={(e) => follow(e, id)}
              onPointerEnter={(e) => e.pointerType === "mouse" && onLight(id)}
              onPointerLeave={() => onLight(null)}
            >
              {title(id)}
            </a>
            <bdi>{source(items.get(id)!)}</bdi>
          </p>
        ))}
        {tie && <p className="world-why">{tie.reason}</p>}
        <div className="world-does">
          {!alone && (
            <button type="button" className="link" onClick={onJoin}>
              {joining === "this" ? "Cancel" : joining === "other" ? "Join with this one" : "Join"}
            </button>
          )}
          {!joining && world.saves.length > shown.length && (
            <button type="button" className="link" aria-haspopup="dialog" aria-label={`All ${world.saves.length} saves in ${name}`} onClick={(e) => onAll(e.currentTarget)}>
              All {world.saves.length}
            </button>
          )}
          {!joining && canSplit(world) && (
            <button type="button" className="link" onClick={onSplit}>
              {world.from ? "Take apart" : "Split"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

const size = (lib: Library, id: string, core: boolean) => 8 + 1.5 * (lib.weight.get(id)! - 3) + (core ? 6 : 0);
