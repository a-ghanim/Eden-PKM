import { useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { useLocation } from "wouter";
import type { ItemSummary } from "@shared/schema";
import { partLang } from "@/components/reader/lib";
import { words as says } from "@/components/SavedItemCard";
import { openReader } from "@/lib/nav";
import { bridge, canSplit, type Library } from "./engine";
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
  lit: string | null;
  onLight: (id: string | null) => void;
  onOpen: (id: string, dot: HTMLElement) => void;
  onGrab: (e: PointerEvent<HTMLElement>, world: WorldOf) => void;
  onJoin: () => void;
  onSplit: () => void;
}

/** One world: a dot for every save in it, and in words what it is about and the three saves at its middle. */
export function World({ world, shape, biggest, lib, items, target, joining, alone, lit, onLight, onOpen, onGrab, onJoin, onSplit }: WorldProps) {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState(world.saves[0]);
  const { x, y } = where(shape, world);
  const { r, dots, grow } = circle(shape, world, biggest);
  // Joined worlds show the two saves that tie them and why. Any other shows the three at its middle.
  const tie = bridge(lib, world);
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
    <section className="world" data-world={world.id} data-target={target || undefined} data-moved={!!world.at || undefined} aria-labelledby={`world-${world.id}`} style={{ translate: `${x}px ${y}px`, width: shape.disc }}>
      <div className="world-room" style={{ height: shape.disc }}>
        <div className="world-disc" role="group" aria-label={`${world.saves.length} saves about ${name}`} style={{ width: 2 * r, height: 2 * r }} onPointerDown={(e) => onGrab(e, world)} onKeyDown={walk}>
          {dots.map((dot, i) => (
            <button
              key={dot.id}
              type="button"
              className="dot"
              data-dot={dot.id}
              data-said={shown.includes(dot.id) || undefined}
              data-lit={lit === dot.id || undefined}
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
        <h2 id={`world-${world.id}`} tabIndex={-1}>
          <span>{name}</span> <small>{world.saves.length} saves</small>
        </h2>
        {shown.map((id, i) => (
          <a
            key={id}
            href={`/read/${id}`}
            className={i || tie ? "world-near" : "world-core"}
            data-tied={!!tie || undefined}
            data-lit={lit === id || undefined}
            dir="auto"
            lang={partLang(title(id))}
            onClick={(e) => follow(e, id)}
            onPointerEnter={(e) => e.pointerType === "mouse" && onLight(id)}
            onPointerLeave={() => onLight(null)}
          >
            {title(id)}
          </a>
        ))}
        {tie && <p className="world-why">{tie.reason}</p>}
        <div className="world-does">
          {!alone && (
            <button type="button" className="link" onClick={onJoin}>
              {joining === "this" ? "Cancel" : joining === "other" ? "Join with this one" : "Join"}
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
