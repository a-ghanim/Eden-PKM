import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Thing } from "./Thing";
import { startDrag, type Bounds, type Drag, type Place } from "./drag";
import { deal } from "./pool";
import { PICTURE, type Saved, type Shape } from "./things";

/** From left to right, each heap from the bottom up. The two that are tied always lie on top, where the line can be seen. */
const WIDE: Shape[][] = [["page"], ["video"], ["picture", "post", "file"]];
const MIDDLE: Shape[][] = [["page"], ["post", "video"]];
const SMALL: Shape[][] = [
  ["picture", "page"],
  ["post", "video"],
];
/** How far each one in a heap sits from the middle, as a share of the room it has. */
const SLIP = [0, -0.5, 0.7];
/** Air over a heap for the line. */
const AIR = 56;

/** Whether a point lies on a thing, or just beside it. */
const covers = (p: Place, x: number, y: number) => Math.abs(x - p.x) < p.w / 2 + 3 && Math.abs(y - p.y) < p.h / 2 + 3;

/** Where the line may leave a thing, best first, as shares of its size: the top, then the sides. `side` is 1 when the other one is to the right. */
const EXITS = [[0.3, -0.5], [0, -0.5], [-0.3, -0.5], [0.45, -0.5], [-0.45, -0.5], [0.5, 0], [-0.5, 0], [0.5, -0.35], [-0.5, -0.35]];

/** Claude's line from one thing to the other: out of an edge that can be seen on each, and over, but not through the words above. */
function wire(a: Place, b: Place, all: Place[], ceiling: number): string {
  const [l, r] = a.x < b.x ? [a, b] : [b, a];
  const end = (p: Place, side: number) => {
    const spots = EXITS.map(([sx, sy]) => [p.x + sx * side * p.w, p.y + sy * p.h]);
    return spots.find(([x, y]) => !all.some((o) => o !== p && covers(o, x, y))) ?? spots[0];
  };
  const [x1, y1] = end(l, 1);
  const [x2, y2] = end(r, -1);
  const high = Math.min(y1, y2);
  const top = high - 20 - Math.abs(x2 - x1) * 0.22;
  const over = high > ceiling ? Math.max(top, ceiling) : top;
  return `M${x1} ${y1}C${x1} ${over} ${x2} ${over} ${x2} ${y2}`;
}

function useHeaps(): Shape[][] {
  const small = useIsMobile();
  const [middle, setMiddle] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 980px) and (max-width: 1199px)");
    const read = () => setMiddle(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return small ? SMALL : middle ? MIDDLE : WIDE;
}

/** Works out where everything rests, as large as the room allows. */
function arrange(layer: HTMLElement, ground: HTMLElement, words: HTMLElement, things: HTMLElement[], heaps: Shape[][]): { places: Place[]; bounds: Bounds; ceiling: number } {
  const outer = layer.getBoundingClientRect();
  const g = ground.getBoundingClientRect();
  // On a wide window the words stand over the low heaps; on a narrow one they are under the ground.
  const over = words.offsetTop < g.height;
  const low = heaps.length > 2 ? heaps.length - 1 : heaps.length;
  const measure = (unit: number) => {
    layer.style.setProperty("--u", `${unit}px`);
    let n = 0;
    const sizes = heaps.map((heap) => heap.map(() => things[n++]).map((el) => ({ el, w: el.offsetWidth, h: el.offsetHeight })));
    const wide = sizes.map((h) => Math.max(...h.map((s) => s.w)));
    const tall = sizes.map((h) => h.reduce((sum, s) => sum + s.h, 0));
    return { sizes, wide, tall, row: wide.reduce((a, b) => a + b, 0) };
  };
  const first = measure(16);
  const under = g.height - AIR - (over ? words.offsetHeight : 0);
  const fit = Math.min(23, (16 * g.width * 0.95) / first.row, (16 * g.height) / Math.max(...first.tall), (16 * under) / Math.max(...first.tall.slice(0, low)));
  const { sizes, wide, tall, row } = measure(Math.floor(fit * 4) / 4);
  const floor = g.bottom - outer.top;
  const left = g.left - outer.left;
  const gap = (g.width - row) / (heaps.length - 1);
  if (over) {
    const lowTop = Math.max(...tall.slice(0, low)) + AIR;
    words.style.setProperty("--over", `${lowTop}px`);
    words.style.setProperty("--span", `${low < heaps.length ? g.width - wide[low] - gap : g.width}px`);
  }
  let edge = left;
  const places: Place[] = [];
  sizes.forEach((heap, i) => {
    let top = floor;
    heap.forEach(({ el, w, h }, j) => {
      places.push({ el, x: edge + wide[i] / 2 + ((wide[i] - w) / 2) * SLIP[j], y: top - h / 2, w, h });
      top -= h;
    });
    edge += wide[i] + gap;
  });
  // Anywhere but over the bar at the top, or on a narrow window over the words under the ground.
  return { places, bounds: { left: 0, right: outer.width, top: -layer.offsetTop, floor }, ceiling: over ? words.getBoundingClientRect().bottom - outer.top + 4 : -Infinity };
}

/** Everything saved and not yet opened. Press one to hear what it is, again to open it, or put it somewhere else. */
export function Pile({ onOpen }: { onOpen: (saved: Saved) => void }) {
  const heaps = useHeaps();
  const [hand, setHand] = useState(() => deal());
  const all = useMemo(() => heaps.flat().map((shape) => hand[shape]), [heaps, hand]);
  const layer = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const things = useRef<(HTMLDivElement | null)[]>([]);
  const line = useRef<SVGPathElement>(null);
  const drag = useRef<Drag | null>(null);
  const lay = useRef<(everything: boolean) => void>(() => {});
  const turn = useRef(0);
  const [ready, setReady] = useState(false);
  const [moved, setMoved] = useState(false);
  const [open, setOpen] = useState<Saved | null>(null);

  const partner = open === hand.page ? hand.video : open === hand.video ? hand.page : null;
  const show = (i: number) => {
    setOpen(all[i]);
    drag.current?.raise(i);
  };
  /** One press says what it is, a second opens it. */
  const press = (i: number) => (all[i] === open ? void window.open(open.url, "_blank", "noopener,noreferrer") : show(i));
  const lucky = () => {
    setHand(deal(hand));
    setOpen(null);
  };

  /** The hands are set up once; what they do always speaks of what lies there now. */
  const now = useRef({ press, tie: (_: Place[]) => {} });
  now.current.press = press;
  lay.current = (everything) => {
    const els = things.current.slice(0, all.length).filter((el): el is HTMLDivElement => el !== null);
    if (!drag.current || !layer.current || !ground.current || !words.current) return;
    const { places, bounds, ceiling } = arrange(layer.current, ground.current, words.current, els, heaps);
    now.current.tie = (at) => line.current?.setAttribute("d", wire(at[all.indexOf(hand.page)], at[all.indexOf(hand.video)], at, ceiling));
    drag.current.lay(places, bounds, everything);
    if (everything) setMoved(false);
  };

  // Others were dealt, or the window took another shape: they are in place before anybody sees them.
  useLayoutEffect(() => {
    lay.current(true);
  }, [all]);

  useEffect(() => {
    let live = true;
    let later = 0;
    let width = 0;
    const watch = new ResizeObserver(([entry]) => {
      if (!width || entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      window.clearTimeout(later);
      later = window.setTimeout(() => lay.current(false), 200);
    });
    const start = async () => {
      await Promise.all([document.fonts?.load("500 24px Newsreader"), document.fonts?.load("400 16px 'IBM Plex Sans'")]).catch(() => {});
      if (!live || !layer.current) return;
      drag.current = startDrag(layer.current, (i) => now.current.press(i), (places) => now.current.tie(places), () => setMoved(true));
      width = layer.current.clientWidth;
      lay.current(true);
      setReady(true);
      watch.observe(layer.current);
    };
    void start();
    return () => {
      live = false;
      window.clearTimeout(later);
      watch.disconnect();
      drag.current?.dispose();
      drag.current = null;
    };
  }, []);

  return (
    <>
      <div ref={ground} className="hero-ground">
        <div ref={words} className="ground-words">
          <p role="status">
            {open ? (
              <>
                <b>{open.line}</b>
                <span>{open.what}</span>
                {partner && (
                  <span className="is-claude">
                    Goes with {partner.title}. {hand.why}
                  </span>
                )}
              </>
            ) : (
              <>
                <b>Saved, never opened.</b>
                <span className="is-claude">Claude links the ones that go together.</span>
              </>
            )}
          </p>
          <div>
            {open && (
              <a className="front-link" href={open.url} target="_blank" rel="noopener noreferrer">
                Open the original
              </a>
            )}
            {open?.inDemo && (
              <button type="button" className="front-link" onClick={() => onOpen(open)}>
                See it in the demo
              </button>
            )}
            <button type="button" className="front-link" onClick={() => show(turn.current++ % all.length)}>
              {open ? "Next" : "Pick one"}
            </button>
            <button type="button" className="front-link" onClick={lucky}>
              I’m feeling lucky
            </button>
            {moved && (
              <button type="button" className="front-link" onClick={() => lay.current(true)}>
                Tidy up
              </button>
            )}
          </div>
        </div>
      </div>
      <div ref={layer} className="pile" data-ready={ready || undefined} aria-hidden="true" data-testid="pile">
        <svg className="wires">
          <path ref={line} data-lit={partner ? true : undefined} />
        </svg>
        {all.map((saved, i) => (
          <Thing key={saved.title} saved={saved} thingRef={(el) => (things.current[i] = el)} data-picked={open === saved || undefined} data-partner={partner === saved || undefined} onLost={saved === PICTURE ? undefined : () => setHand((h) => (h.picture === saved ? { ...h, picture: PICTURE } : h))} />
        ))}
      </div>
    </>
  );
}
