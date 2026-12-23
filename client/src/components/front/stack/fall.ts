import * as CANNON from "cannon-es";

/** Where a thing lies: the middle of it, in pixels from the top left of the layer. */
export interface Place {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Where one is right now, and how far it is turned. */
export type Pose = Pick<Place, "x" | "y" | "w" | "h"> & { turn: number };

export interface Bounds {
  left: number;
  right: number;
  floor: number;
  /** Words standing over the pile: nothing should come to rest in front of them. */
  words?: HTMLElement;
}

export interface Fall {
  shake: () => void;
  nudge: (i: number) => void;
  /** The page changed shape: everything falls again, into these places. */
  drop: (places: Place[], bounds: Bounds) => void;
  dispose: () => void;
}

export function put(el: HTMLElement, x: number, y: number, turn: number) {
  el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn}rad)`;
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

const PX = 100;
/** Small steps: at sixty a second the things tremble where they touch. */
const STEP = 1 / 240;
const LOOSE = 1;
const FIXED = 2;
const WALL = 4;
/** How often one hops to a better place before it is left where it lies. */
const TRIES = 5;
const ALL = LOOSE | FIXED | WALL;
/** A finger that rests this long on a thing takes it; one that moves on sooner scrolls the page. */
const REST_MS = 170;

interface Loose {
  place: Place;
  body: CANNON.Body;
  was: [number, number, number];
  tries: number;
  /** How long it has lain still, in seconds. */
  still: number;
  /** Let go in the middle of the others: it comes up through them until it is clear. */
  rising: boolean;
  /** Once clear it goes to a better place, not straight down where it was. */
  moves: boolean;
}
interface Held {
  it: Loose;
  id: number;
  touch: boolean;
  /** Where the hand wants the middle of it, and how far that is from the pointer. */
  x: number;
  y: number;
  dx: number;
  dy: number;
  from: [number, number];
  /** Taken: it follows the hand. Until then it is only pressed. */
  taken: boolean;
  timer: number;
}

/** Lets the things fall, be thrown, and come to rest. They are plain page elements; this only moves them. */
export function startFall(layer: HTMLElement, onPress: (i: number) => void, onMove: (poses: Pose[]) => void): Fall {
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -24, 0) });
  world.allowSleep = true;
  (world.solver as CANNON.GSSolver).iterations = 14;
  world.defaultContactMaterial.friction = 0.5;
  world.defaultContactMaterial.restitution = 0;
  // Contacts push back softly, so a pile settles instead of buzzing.
  world.defaultContactMaterial.contactEquationRelaxation = 6;
  world.defaultContactMaterial.frictionEquationRelaxation = 6;

  let loose: Loose[] = [];
  const touching = new Set<CANNON.Body>();
  let fixed: CANNON.Body[] = [];
  /** Until somebody touches it, each thing comes straight down onto its own place. */
  let landing = false;
  let box: Bounds = { left: 0, right: 0, floor: 0 };
  let held: Held | null = null;

  const angle = (b: CANNON.Body) => 2 * Math.atan2(b.quaternion.z, b.quaternion.w);

  function wall(group: number, x: number, y: number, w: number, h: number) {
    const b = new CANNON.Body({ mass: 0, collisionFilterGroup: group, collisionFilterMask: LOOSE });
    b.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, 2)));
    b.position.set(x, y, 0);
    world.addBody(b);
    fixed.push(b);
  }

  function drop(places: Place[], bounds: Bounds) {
    letGo(false);
    landing = true;
    for (const b of [...fixed, ...loose.map((l) => l.body)]) world.removeBody(b);
    fixed = [];
    box = bounds;
    const floor = -bounds.floor / PX;
    wall(FIXED, 0, floor - 2, 100, 4);
    wall(WALL, bounds.left / PX - 2, floor + 30, 4, 80);
    wall(WALL, bounds.right / PX + 2, floor + 30, 4, 80);
    loose = places.map((place, i) => {
      const body = new CANNON.Body({
        mass: (place.w * place.h) / PX / PX,
        // Each comes down over its own place, one after the other.
        position: new CANNON.Vec3(place.x / PX, -place.y / PX + bounds.floor / PX + 1 + i * 1.1, 0),
        angularDamping: 0.3,
        linearDamping: 0.02,
        sleepSpeedLimit: 0.12,
        sleepTimeLimit: 0.25,
        collisionFilterGroup: LOOSE,
        collisionFilterMask: ALL & ~WALL,
      });
      // Everything happens on the page: nothing leaves it, and nothing turns out of it.
      body.linearFactor.set(0, 1, 0);
      body.angularFactor.set(0, 0, 1);
      body.addShape(new CANNON.Box(new CANNON.Vec3(place.w / 2 / PX, place.h / 2 / PX, 0.5)));
      body.quaternion.setFromEuler(0, 0, (Math.random() - 0.5) * 0.1);
      world.addBody(body);
      return { place, body, was: [body.position.x, body.position.y, angle(body)], tries: 0, still: 0, rising: false, moves: false };
    });
    stir(4);
  }

  function advance() {
    loose.forEach((it) => {
      const { body, was } = it;
      was[0] = body.position.x;
      was[1] = body.position.y;
      was[2] = angle(body);
      if (body.sleepState === CANNON.Body.SLEEPING) return;
      // In the air a thing turns the right way up. Once it touches something, only one that is far over is helped:
      // holding the others straight would leave them hanging on nothing.
      const off = wrap(-was[2]);
      const over = Math.min(Math.abs(off) - (touching.has(body) && it !== held?.it ? 0.9 : 0.02), 0.6);
      if (over > 0) body.torque.z += (Math.sign(off) * over * 300 - body.angularVelocity.z * 28) * body.inertia.z;
    });
    if (held) {
      const { body } = held.it;
      body.wakeUp();
      body.velocity.set((held.x / PX - body.position.x) * 22, (-held.y / PX - body.position.y) * 22, 0);
    }
    for (const it of loose) if (it.rising) it.body.velocity.set(0, 11, 0);
    world.step(STEP);
    // What touches and is slow gets gripped, so the end of a landing dies out.
    touching.clear();
    for (const { bi, bj } of world.contacts) touching.add(bi).add(bj);
    loose.forEach((it) => {
      const { body } = it;
      if (it.rising && clear(it) && Math.abs(wrap(angle(body))) < 0.15) land(it);
      // Whoever was let go beside the pile gets the walls back once it is between them.
      if (!landing && !it.rising && it !== held?.it && !(body.collisionFilterMask & WALL) && inside(it)) body.collisionFilterMask = ALL;
      if (it === held?.it || !touching.has(body)) return void (it.still = 0);
      const speed = body.velocity.length() + Math.abs(body.angularVelocity.z);
      it.still = speed < 0.7 ? it.still + STEP : 0;
      const grip = 1 - 0.05 * Math.max(0, 1 - speed / 3);
      body.velocity.scale(grip, body.velocity);
      body.angularVelocity.z *= grip * 0.97;
    });
  }
  /** Between two steps, `part` of the way: a screen does not refresh in time with them. */
  function draw(part: number) {
    const poses = loose.map(({ place, body, was }) => {
      const x = (was[0] + (body.position.x - was[0]) * part) * PX;
      const y = -(was[1] + (body.position.y - was[1]) * part) * PX;
      const turn = -(was[2] + wrap(angle(body) - was[2]) * part);
      put(place.el, x, y, turn);
      return { x, y, w: place.w, h: place.h, turn };
    });
    onMove(poses);
  }

  const inside = ({ place, body }: Loose) => {
    const x = body.position.x * PX;
    return x - place.w / 2 > box.left - 2 && x + place.w / 2 < box.right + 2;
  };

  /** Nothing else is where this one is. */
  const clear = ({ body, place }: Loose) =>
    loose.every(
      (o) =>
        o.body === body ||
        o === held?.it ||
        o.rising ||
        Math.abs(o.body.position.x - body.position.x) * PX > (o.place.w + place.w) / 2 - 1 ||
        Math.abs(o.body.position.y - body.position.y) * PX > (o.place.h + place.h) / 2 - 1,
    );

  /** Among the others again. Beside the pile, over the page's own words, it goes back at once. */
  function land(it: Loose) {
    if (it.rising) it.body.velocity.set(0, 0, 0);
    it.rising = false;
    it.body.collisionFilterMask = ALL;
    if (it.moves || !inside(it)) hop(it);
    it.moves = false;
  }

  /** Where the words are now: they change with what is picked. */
  function wordsBox() {
    if (!box.words) return null;
    const [w, l] = [box.words.getBoundingClientRect(), layer.getBoundingClientRect()];
    return { left: w.left - l.left, right: w.right - l.left, bottom: w.bottom - l.top };
  }

  /** The best place to put one down: low, not in front of the words, and near its own. */
  function spot(it: Loose): number {
    const { w, h, x: home } = it.place;
    const words = wordsBox();
    let best = home;
    let least = Infinity;
    for (let x = box.left + w / 2; x <= box.right - w / 2; x += 12) {
      let top = box.floor;
      let under: Loose | null = null;
      for (const other of loose) {
        const o = other.body.position;
        const over = -o.y * PX - other.place.h / 2;
        if (other !== it && over < top && Math.abs(o.x * PX - x) < (other.place.w + w) / 2 - 4) [top, under] = [over, other];
      }
      // With its middle past the edge of what is under it, it would only tip over.
      const tips = under && (Math.abs(under.body.position.x * PX - x) > under.place.w / 2 - 16 || Math.abs(wrap(angle(under.body))) > 0.3);
      const covers = words && top - h < words.bottom && x - w / 2 < words.right && x + w / 2 > words.left;
      const cost = box.floor - top + Math.abs(x - home) * 0.4 + (covers ? 5000 : 0) + (tips ? 600 : 0);
      if (cost < least) [best, least] = [x, cost];
    }
    return best;
  }

  /** Off it goes, in one hop that comes down on the spot. */
  function hop(it: Loose) {
    const { body } = it;
    const far = spot(it) / PX - body.position.x;
    const up = Math.min(13, 6.5 + Math.abs(far) * 0.7);
    if (!inside(it)) body.collisionFilterMask &= ~WALL;
    body.wakeUp();
    body.velocity.set(far * (12 / up), up, 0);
    body.angularVelocity.set(0, 0, 0);
  }

  /** One that lies on its side, beside the pile or in front of the words doesn't stay there. */
  function tidy() {
    const words = wordsBox();
    for (const it of loose) {
      const { place, body } = it;
      if (it.rising || it.tries >= TRIES || (it.still < 0.3 && body.sleepState !== CANNON.Body.SLEEPING)) continue;
      const [x, y] = [body.position.x * PX, -body.position.y * PX];
      const covers = words && y - place.h / 2 < words.bottom && x - place.w / 2 < words.right && x + place.w / 2 > words.left;
      if (!covers && inside(it) && Math.abs(wrap(angle(body))) < 0.4) continue;
      it.tries++;
      it.still = 0;
      // It may be wedged between two others, so it comes out through them first.
      it.rising = it.moves = true;
      body.collisionFilterMask = 0;
      body.wakeUp();
    }
  }

  let frame = 0;
  let last = 0;
  let owed = 0;
  let lively = 0;
  let seen = true;
  function tick(now: number) {
    frame = 0;
    owed += Math.min(0.05, last ? (now - last) / 1000 : STEP);
    last = now;
    for (; owed >= STEP; owed -= STEP) {
      advance();
      lively = Math.max(0, lively - STEP);
    }
    // What only trembles is put to sleep, so nothing on the page moves for long by itself.
    if (!lively && !held) loose.forEach(({ body }) => touching.has(body) && body.velocity.length() < 0.6 && body.sleep());
    if (!held && !landing) tidy();
    const moving = held || loose.some(({ body }) => body.sleepState !== CANNON.Body.SLEEPING);
    draw(moving ? owed / STEP : 1);
    if (moving) run();
    else last = 0;
  }
  function run() {
    if (!frame && seen && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function free() {
    if (!landing) return;
    landing = false;
    for (const { body } of loose) {
      body.linearFactor.set(1, 1, 0);
      body.collisionFilterMask = ALL;
    }
  }
  function stir(seconds: number) {
    lively = Math.max(lively, seconds);
    loose.forEach((it) => {
      it.tries = 0;
      it.body.wakeUp();
    });
    run();
  }

  // ---------- hands ----------
  const at = (e: PointerEvent): [number, number] => {
    const r = layer.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  /** The thing goes anywhere the hand does, as long as it stays on the layer and off the floor. */
  function follow([x, y]: [number, number]) {
    if (!held) return;
    const { w, h } = held.it.place;
    held.x = Math.min(layer.clientWidth - w / 2, Math.max(w / 2, x + held.dx));
    held.y = Math.min(box.floor - h / 2, Math.max(h / 2, y + held.dy));
  }
  function take() {
    if (!held || held.taken) return;
    window.clearTimeout(held.timer);
    held.taken = true;
    free();
    // It is lifted off the page and goes over the others, so none of them can keep it from the hand.
    held.it.rising = held.it.moves = false;
    held.it.body.collisionFilterMask = 0;
    held.it.place.el.dataset.held = "true";
    layer.dataset.holding = "true";
    stir(1);
  }
  /** Every way a hold can end comes through here, so nothing stays stuck to the pointer. */
  function letGo(thrown: boolean) {
    if (!held) return;
    const { it, id, taken, timer } = held;
    held = null;
    window.clearTimeout(timer);
    delete it.place.el.dataset.held;
    delete layer.dataset.holding;
    if (layer.hasPointerCapture(id)) layer.releasePointerCapture(id);
    if (!taken) return;
    const { velocity } = it.body;
    const fast = velocity.length();
    if (!thrown) velocity.set(0, 0, 0);
    else if (fast > 16) velocity.scale(16 / fast, velocity);
    stir(2);
    if (clear(it)) land(it);
    else it.rising = true;
  }

  function down(e: PointerEvent) {
    const it = loose.find(({ place }) => place.el.contains(e.target as Node));
    if (e.button !== 0 || !e.isPrimary || !it) return;
    letGo(false);
    const [x, y] = at(e);
    const { position } = it.body;
    const touch = e.pointerType === "touch";
    held = { it, id: e.pointerId, touch, x: position.x * PX, y: -position.y * PX, dx: position.x * PX - x, dy: -position.y * PX - y, from: [x, y], taken: false, timer: 0 };
    if (touch) held.timer = window.setTimeout(take, REST_MS);
    layer.setPointerCapture(e.pointerId);
    run();
  }
  function move(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    // The button came up where nobody could hear it: outside the window, or under a menu.
    if (!held.touch && !(e.buttons & 1)) return letGo(false);
    const [x, y] = at(e);
    if (!held.taken) {
      const [across, along] = [Math.abs(x - held.from[0]), Math.abs(y - held.from[1])];
      if (held.touch ? across > 8 && across > along : Math.hypot(across, along) > 4) take();
      if (!held.taken) return;
    }
    follow([x, y]);
    stir(1);
  }
  function up(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    const { it, taken } = held;
    letGo(true);
    if (!taken) onPress(loose.indexOf(it));
  }
  /** Taken by the system: a scroll, a call, another window. It drops where it is. */
  const lost = (e: PointerEvent) => held?.id === e.pointerId && letGo(false);
  const away = () => letGo(false);
  // While a finger holds something, the page under it must not scroll.
  const scroll = (e: TouchEvent) => held?.taken && e.cancelable && e.preventDefault();
  // A long press asks for a menu, and a dragged picture or selection starts the browser's own drag. Neither belongs here.
  const no = (e: globalThis.Event) => e.preventDefault();
  layer.addEventListener("pointerdown", down);
  layer.addEventListener("pointermove", move);
  layer.addEventListener("pointerup", up);
  layer.addEventListener("pointercancel", lost);
  layer.addEventListener("lostpointercapture", lost);
  layer.addEventListener("touchmove", scroll, { passive: false });
  layer.addEventListener("dragstart", no);
  layer.addEventListener("contextmenu", no);
  window.addEventListener("blur", away);

  const wake = () => {
    last = 0;
    run();
  };
  const watch = new IntersectionObserver((entries) => {
    seen = entries[entries.length - 1].isIntersecting;
    wake();
  });
  watch.observe(layer);
  document.addEventListener("visibilitychange", wake);

  return {
    drop,
    shake: () => {
      free();
      for (const { body } of loose) {
        body.velocity.set((Math.random() - 0.5) * 5, 5 + Math.random() * 5, 0);
        body.angularVelocity.set(0, 0, (Math.random() - 0.5) * 6);
      }
      stir(2);
    },
    nudge: (i) => {
      free();
      const { body } = loose[i];
      stir(3);
      body.velocity.set(0, 4, 0);
    },
    dispose: () => {
      letGo(false);
      cancelAnimationFrame(frame);
      seen = false;
      watch.disconnect();
      document.removeEventListener("visibilitychange", wake);
      layer.removeEventListener("pointerdown", down);
      layer.removeEventListener("pointermove", move);
      layer.removeEventListener("pointerup", up);
      layer.removeEventListener("pointercancel", lost);
      layer.removeEventListener("lostpointercapture", lost);
      layer.removeEventListener("touchmove", scroll);
      layer.removeEventListener("dragstart", no);
      layer.removeEventListener("contextmenu", no);
      window.removeEventListener("blur", away);
    },
  };
}
