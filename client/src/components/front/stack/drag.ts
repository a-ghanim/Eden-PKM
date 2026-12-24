/** Where a thing lies: the middle of it, in pixels from the top left of the layer. */
export interface Place {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The room there is: a thing can lie anywhere in it. */
export interface Bounds {
  left: number;
  right: number;
  top: number;
  floor: number;
}

export interface Drag {
  /** Everything to its own place. What somebody has moved stays where they put it, unless `all`. */
  lay: (places: Place[], bounds: Bounds, all?: boolean) => void;
  /** Over the others. */
  raise: (i: number) => void;
  dispose: () => void;
}

/** A finger that rests this long on a thing takes it; one that moves on sooner scrolls the page. */
const REST_MS = 170;

interface Held {
  i: number;
  id: number;
  touch: boolean;
  /** How far the middle of the thing is from the pointer. */
  dx: number;
  dy: number;
  from: [number, number];
  /** Taken: it follows the hand. Until then it is only pressed. */
  taken: boolean;
  timer: number;
}

/** A thing goes where the hand takes it and stays where it is let go. Nothing else on the pile moves. */
export function startDrag(layer: HTMLElement, onPress: (i: number) => void, onMove: (places: Place[]) => void, onMoved: () => void): Drag {
  let places: Place[] = [];
  let box: Bounds = { left: 0, right: 0, top: 0, floor: 0 };
  const moved = new Set<HTMLElement>();
  let held: Held | null = null;
  let top = 1;

  const between = (low: number, n: number, high: number) => Math.max(low, Math.min(high, n));
  function put(p: Place, x: number, y: number) {
    p.x = between(box.left + p.w / 2, x, box.right - p.w / 2);
    p.y = between(box.top + p.h / 2, y, box.floor - p.h / 2);
    // Not `transform`: a held thing is a little larger, and that would scale the way it has come too.
    p.el.style.translate = `calc(${p.x}px - 50%) calc(${p.y}px - 50%)`;
  }
  const raise = (i: number) => void (places[i].el.style.zIndex = String(++top));

  function lay(next: Place[], bounds: Bounds, all = false) {
    letGo();
    if (all) moved.clear();
    const [old, was] = [places, box];
    [places, box] = [next, bounds];
    places.forEach((p, i) => {
      // In another width it keeps its share of the way across, and its height over the ground.
      const o = moved.has(p.el) ? old[i] : null;
      if (o) put(p, box.left + ((o.x - was.left) / (was.right - was.left)) * (box.right - box.left), box.floor - (was.floor - o.y));
      else {
        p.el.style.zIndex = "1";
        put(p, p.x, p.y);
      }
    });
    onMove(places);
  }

  const at = (e: PointerEvent): [number, number] => {
    const r = layer.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  function take() {
    if (!held || held.taken) return;
    window.clearTimeout(held.timer);
    held.taken = true;
    const { el } = places[held.i];
    el.dataset.held = "true";
    layer.dataset.holding = "true";
    raise(held.i);
    moved.add(el);
    onMoved();
  }
  /** Every way a hold can end comes through here, so nothing stays stuck to the pointer. */
  function letGo() {
    if (!held) return;
    const { i, id, timer } = held;
    held = null;
    window.clearTimeout(timer);
    delete places[i].el.dataset.held;
    delete layer.dataset.holding;
    if (layer.hasPointerCapture(id)) layer.releasePointerCapture(id);
  }

  function down(e: PointerEvent) {
    const i = places.findIndex(({ el }) => el.contains(e.target as Node));
    if (e.button !== 0 || !e.isPrimary || i < 0) return;
    letGo();
    const [x, y] = at(e);
    const touch = e.pointerType === "touch";
    held = { i, id: e.pointerId, touch, dx: places[i].x - x, dy: places[i].y - y, from: [x, y], taken: false, timer: 0 };
    if (touch) held.timer = window.setTimeout(take, REST_MS);
    layer.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    // The button came up where nobody could hear it: outside the window, or under a menu.
    if (!held.touch && !(e.buttons & 1)) return letGo();
    const [x, y] = at(e);
    if (!held.taken) {
      const [across, along] = [Math.abs(x - held.from[0]), Math.abs(y - held.from[1])];
      if (held.touch ? across > 8 && across > along : Math.hypot(across, along) > 4) take();
      if (!held.taken) return;
    }
    put(places[held.i], x + held.dx, y + held.dy);
    onMove(places);
  }
  function up(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    const { i, taken } = held;
    letGo();
    if (!taken) onPress(i);
  }
  /** Taken by the system: a scroll, a call, another window. It stays where it is. */
  const lost = (e: PointerEvent) => held?.id === e.pointerId && letGo();
  // While a finger holds something, the page under it must not scroll.
  const scroll = (e: TouchEvent) => held?.taken && e.cancelable && e.preventDefault();
  // A long press asks for a menu, and a dragged picture or selection starts the browser's own drag. Neither belongs here.
  const no = (e: globalThis.Event) => e.preventDefault();

  const over = new AbortController();
  const { signal } = over;
  layer.addEventListener("pointerdown", down, { signal });
  layer.addEventListener("pointermove", move, { signal });
  layer.addEventListener("pointerup", up, { signal });
  layer.addEventListener("pointercancel", lost, { signal });
  layer.addEventListener("lostpointercapture", lost, { signal });
  layer.addEventListener("touchmove", scroll, { passive: false, signal });
  layer.addEventListener("dragstart", no, { signal });
  layer.addEventListener("contextmenu", no, { signal });
  window.addEventListener("blur", letGo, { signal });

  return {
    lay,
    raise,
    dispose: () => {
      letGo();
      over.abort();
    },
  };
}
