import { useEffect, useRef, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Spine, type Volume } from "./Spine";
import type { Bounds, Fall, Place } from "./fall";
import { BACON, EMERSON, HAZLITT, MONTAIGNE, PLATO, READING, SWIFT, WALKING } from "./volumes";

/** From left to right. A group lies in a heap, the last on top; one by itself stands on end. */
const WIDE: Volume[][] = [[PLATO, SWIFT, HAZLITT, BACON], [EMERSON], [WALKING], [MONTAIGNE, READING]];
const SMALL: Volume[][] = [[PLATO, HAZLITT, SWIFT, BACON], [WALKING]];
/** How far each one in a heap sits from the middle, as a share of the room it has. */
const SLIP = [0, 0.55, -0.5, 0.2];

/** Data saver, a slow line, or somebody who asked for less motion: the stack is simply there, and nothing more is fetched. */
function still(): boolean {
  const n = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  return Boolean(n.connection?.saveData) || /2g|3g/.test(n.connection?.effectiveType ?? "") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const quiet = () =>
  new Promise<void>((done) => {
    const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(() => done(), { timeout: 1200 }) : setTimeout(done, 200));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  });

/** Works out where every spine rests, as large as the room allows. */
function arrange(layer: HTMLElement, ground: HTMLElement, words: HTMLElement, spines: HTMLElement[], groups: Volume[][]): { places: Place[]; bounds: Bounds } {
  const outer = layer.getBoundingClientRect();
  const g = ground.getBoundingClientRect();
  const beside = words.offsetTop < g.height ? words.offsetHeight + 24 : 0;
  const gap = 10;
  const measure = (unit: number) => {
    layer.style.setProperty("--u", `${unit}px`);
    let n = 0;
    const heaps = groups.map((group) => group.map(() => spines[n++]).map((el) => ({ el, w: el.offsetWidth, h: el.offsetHeight })));
    const wide = heaps.map((h) => (h.length > 1 ? Math.max(...h.map((s) => s.w)) : h[0].h));
    const tall = Math.max(...heaps.map((h) => (h.length > 1 ? h.reduce((sum, s) => sum + s.h, 0) : h[0].w)));
    return { heaps, wide, tall, row: wide.reduce((a, b) => a + b, 0) + gap * (groups.length - 1) };
  };
  const first = measure(40);
  const fit = Math.min(64, (40 * g.width * 0.98) / first.row, (40 * (g.height - beside)) / first.tall);
  const { heaps, wide, row } = measure(Math.floor(fit * 2) / 2);
  const floor = g.bottom - outer.top;
  const left = g.left - outer.left;
  let edge = left + g.width - row;
  const places: Place[] = [];
  heaps.forEach((heap, i) => {
    let top = floor;
    heap.forEach(({ el, w, h }, j) => {
      const upright = heap.length === 1;
      const slip = upright ? 0 : ((wide[i] - w) / 2) * SLIP[j];
      const high = upright ? w : h;
      places.push({ el, x: edge + wide[i] / 2 + slip, y: top - high / 2, w, h, upright });
      top -= high;
    });
    edge += wide[i] + gap;
  });
  return { places, bounds: { left, right: left + g.width, floor } };
}

/** Everything saved and not yet read. Press a spine for its first line, or throw it. */
export function Stack() {
  const small = useIsMobile();
  const groups = small ? SMALL : WIDE;
  const volumes = groups.flat();
  const layer = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const spines = useRef<(HTMLDivElement | null)[]>([]);
  const fall = useRef<Fall | null>(null);
  const turn = useRef(0);
  const [ready, setReady] = useState(false);
  const [loose, setLoose] = useState(false);
  const [open, setOpen] = useState<Volume | null>(null);

  useEffect(() => {
    let live = true;
    let later = 0;
    let width = 0;
    const lay = () => {
      const els = spines.current.filter((el): el is HTMLDivElement => el !== null);
      if (!layer.current || !ground.current || !words.current) return;
      const { places, bounds } = arrange(layer.current, ground.current, words.current, els, groups);
      if (fall.current) return fall.current.drop(places, bounds);
      for (const p of places) p.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.upright ? 90 : 0}deg)`;
    };
    const watch = new ResizeObserver(([entry]) => {
      if (!width || entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      window.clearTimeout(later);
      later = window.setTimeout(lay, 200);
    });
    const start = async () => {
      await Promise.all([document.fonts?.load("500 40px Newsreader"), document.fonts?.load("italic 400 20px Newsreader")]).catch(() => {});
      if (!still()) {
        await quiet();
        try {
          const { startFall } = await import("./fall");
          if (!live || !layer.current) return;
          fall.current = startFall(layer.current, (i) => setOpen(volumes[i]));
          setLoose(true);
        } catch {
          // A newer version of the page went up while this one was open: the stack stands still.
        }
      }
      if (!live || !layer.current) return;
      width = layer.current.clientWidth;
      lay();
      setReady(true);
      watch.observe(layer.current);
    };
    void start();
    return () => {
      live = false;
      window.clearTimeout(later);
      watch.disconnect();
      fall.current?.dispose();
      fall.current = null;
    };
  }, [groups]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => {
    const i = turn.current++ % volumes.length;
    setOpen(volumes[i]);
    fall.current?.nudge(i);
  };

  return (
    <>
      <div ref={ground} className="hero-ground">
        <div ref={words} className="ground-words">
          <p role="status">
            {open ? (
              <>
                <q>{open.line}</q>
                <cite>
                  {open.title} · {open.by}
                </cite>
              </>
            ) : (
              <q>Everything you saved and didn’t finish.</q>
            )}
          </p>
          <div>
            <button type="button" className="front-link" onClick={next}>
              Read a first line
            </button>
            {loose && (
              <button type="button" className="front-link" onClick={() => fall.current?.shake()}>
                Shake
              </button>
            )}
          </div>
        </div>
      </div>
      <div ref={layer} className="stack" data-ready={ready || undefined} aria-hidden="true" data-testid="stack">
        {volumes.map((v, i) => (
          <Spine key={v.title} volume={v} spineRef={(el) => (spines.current[i] = el)} onClick={loose ? undefined : () => setOpen(v)} />
        ))}
      </div>
    </>
  );
}
