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
  words?: { left: number; right: number; bottom: number };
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
/** How often one tries to get back to its place before it is left where it lies. */
const TRIES = 4;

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

  let loose: { place: Place; body: CANNON.Body; was: [number, number, number]; tries: number }[] = [];
  const touching = new Set<CANNON.Body>();
  let fixed: CANNON.Body[] = [];
  /** Until somebody touches it, each thing comes straight down onto its own place. */
  let landing = false;
  let box: Bounds = { left: 0, right: 0, floor: 0 };
  let held: { i: number; x: number; y: number; dx: number; dy: number; from: [number, number]; at: number; moved: boolean; id: number } | null = null;

  const angle = (b: CANNON.Body) => 2 * Math.atan2(b.quaternion.z, b.quaternion.w);

  function wall(group: number, x: number, y: number, w: number, h: number) {
    const b = new CANNON.Body({ mass: 0, collisionFilterGroup: group, collisionFilterMask: LOOSE });
    b.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, 2)));
    b.position.set(x, y, 0);
    world.addBody(b);
    fixed.push(b);
  }

  function drop(places: Place[], bounds: Bounds) {
    held = null;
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
        collisionFilterMask: LOOSE | FIXED,
      });
      // Everything happens on the page: nothing leaves it, and nothing turns out of it.
      body.linearFactor.set(0, 1, 0);
      body.angularFactor.set(0, 0, 1);
      body.addShape(new CANNON.Box(new CANNON.Vec3(place.w / 2 / PX, place.h / 2 / PX, 0.5)));
      body.quaternion.setFromEuler(0, 0, (Math.random() - 0.5) * 0.1);
      world.addBody(body);
      return { place, body, was: [body.position.x, body.position.y, angle(body)], tries: 0 };
    });
    stir(4);
  }

  function advance() {
    loose.forEach(({ body, was }, i) => {
      was[0] = body.position.x;
      was[1] = body.position.y;
      was[2] = angle(body);
      if (body.sleepState === CANNON.Body.SLEEPING || i === held?.i) return;
      // In the air a thing turns the right way up. Once it touches something, only one that is far over is helped:
      // holding the others straight would leave them hanging on nothing.
      const off = wrap(-was[2]);
      const over = Math.min(Math.abs(off) - (touching.has(body) ? 0.9 : 0.02), 0.6);
      if (over > 0) body.torque.z += (Math.sign(off) * over * 300 - body.angularVelocity.z * 28) * body.inertia.z;
    });
    if (held) {
      const { body } = loose[held.i];
      body.wakeUp();
      body.velocity.set((held.x / PX - body.position.x) * 16, (-held.y / PX - body.position.y) * 16, 0);
    }
    world.step(STEP);
    // What touches and is slow gets gripped, so the end of a landing dies out.
    touching.clear();
    for (const { bi, bj } of world.contacts) touching.add(bi).add(bj);
    loose.forEach(({ body }, i) => {
      if (i === held?.i || !touching.has(body)) return;
      const speed = body.velocity.length() + Math.abs(body.angularVelocity.z);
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

  /** One that came to rest on its side, or in front of the words, hops back towards its own place. */
  function tidy(): boolean {
    let any = false;
    for (const it of loose) {
      const { place, body } = it;
      const [x, y] = [body.position.x * PX, -body.position.y * PX];
      const w = box.words;
      const amiss = Math.abs(wrap(angle(body))) > 0.4 || (w && y - place.h / 2 < w.bottom && x - place.w / 2 < w.right && x + place.w / 2 > w.left);
      if (!amiss || it.tries >= TRIES) continue;
      it.tries++;
      any = true;
      const up = 6 + it.tries;
      body.wakeUp();
      body.velocity.set(Math.max(-9, Math.min(9, ((place.x - x) / PX) * (12 / up))), up, 0);
      body.angularVelocity.set(0, 0, 0);
    }
    return any;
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
    if (!lively && !held && !landing && tidy()) lively = 1.5;
    if (!lively && !held) loose.forEach(({ body }) => body.velocity.length() < 0.6 && body.sleep());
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
      body.collisionFilterMask = LOOSE | FIXED | WALL;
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
  function down(e: PointerEvent) {
    const i = loose.findIndex(({ place }) => place.el.contains(e.target as Node));
    if (held || e.button !== 0 || i < 0) return;
    const [x, y] = at(e);
    const { position } = loose[i].body;
    held = { i, x: position.x * PX, y: -position.y * PX, dx: position.x * PX - x, dy: -position.y * PX - y, from: [x, y], at: e.timeStamp, moved: false, id: e.pointerId };
    layer.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    const [x, y] = at(e);
    if (!held.moved && Math.hypot(x - held.from[0], y - held.from[1]) > 6) {
      held.moved = true;
      free();
      layer.dataset.holding = "true";
    }
    if (!held.moved) return;
    held.x = Math.min(box.right, Math.max(box.left, x + held.dx));
    held.y = Math.min(box.floor, y + held.dy);
    stir(1);
  }
  function up(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    const { i, moved, at: since } = held;
    held = null;
    delete layer.dataset.holding;
    if (moved) {
      const { velocity } = loose[i].body;
      const fast = velocity.length();
      if (fast > 16) velocity.scale(16 / fast, velocity);
      stir(4);
    } else if (e.type === "pointerup" && e.timeStamp - since < 600) onPress(i);
  }
  layer.addEventListener("pointerdown", down);
  layer.addEventListener("pointermove", move);
  layer.addEventListener("pointerup", up);
  layer.addEventListener("pointercancel", up);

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
      stir(4);
    },
    nudge: (i) => {
      free();
      const { body } = loose[i];
      stir(3);
      body.velocity.set(0, 4, 0);
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      seen = false;
      watch.disconnect();
      document.removeEventListener("visibilitychange", wake);
      layer.removeEventListener("pointerdown", down);
      layer.removeEventListener("pointermove", move);
      layer.removeEventListener("pointerup", up);
      layer.removeEventListener("pointercancel", up);
    },
  };
}
