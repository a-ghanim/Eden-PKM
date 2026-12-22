import * as CANNON from "cannon-es";

/** Where a spine stands: the middle of it, in pixels from the top left of the layer. */
export interface Place {
  el: HTMLElement;
  x: number;
  y: number;
  /** Its own size, before it is stood on end. */
  w: number;
  h: number;
  upright: boolean;
}

export interface Bounds {
  left: number;
  right: number;
  floor: number;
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

const PX = 100;
const STEP = 1 / 60;
const LOOSE = 1;
const FIXED = 2;

/** Lets the spines fall, be thrown, and come to rest. They are plain page elements; this only moves them. */
export function startFall(layer: HTMLElement, onPress: (i: number) => void): Fall {
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -24, 0) });
  world.allowSleep = true;
  (world.solver as CANNON.GSSolver).iterations = 14;
  world.defaultContactMaterial.friction = 0.5;
  world.defaultContactMaterial.restitution = 0.12;

  let loose: { place: Place; body: CANNON.Body; turn: number }[] = [];
  let fixed: CANNON.Body[] = [];
  let box: Bounds = { left: 0, right: 0, floor: 0 };
  let held: { i: number; x: number; y: number; dx: number; dy: number; from: [number, number]; at: number; moved: boolean; id: number } | null = null;

  const angle = (b: CANNON.Body) => 2 * Math.atan2(b.quaternion.z, b.quaternion.w);

  function wall(x: number, y: number, w: number, h: number) {
    const b = new CANNON.Body({ mass: 0, collisionFilterGroup: FIXED, collisionFilterMask: LOOSE });
    b.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, 2)));
    b.position.set(x, y, 0);
    world.addBody(b);
    fixed.push(b);
  }

  function drop(places: Place[], bounds: Bounds) {
    held = null;
    for (const b of [...fixed, ...loose.map((l) => l.body)]) world.removeBody(b);
    fixed = [];
    box = bounds;
    const floor = -bounds.floor / PX;
    wall(0, floor - 2, 100, 4);
    wall(bounds.left / PX - 2, floor + 30, 4, 80);
    wall(bounds.right / PX + 2, floor + 30, 4, 80);
    loose = places.map((place, i) => {
      const body = new CANNON.Body({
        mass: (place.w * place.h) / PX / PX,
        // Each comes down over its own place, one after the other.
        position: new CANNON.Vec3(place.x / PX, -place.y / PX + bounds.floor / PX + 1 + i * 1.1, 0),
        angularDamping: 0.3,
        linearDamping: 0.02,
        sleepSpeedLimit: 0.2,
        sleepTimeLimit: 0.3,
        collisionFilterGroup: LOOSE,
        collisionFilterMask: LOOSE | FIXED,
      });
      // Everything happens on the page: nothing leaves it, and nothing turns out of it.
      body.linearFactor.set(1, 1, 0);
      body.angularFactor.set(0, 0, 1);
      body.addShape(new CANNON.Box(new CANNON.Vec3(place.w / 2 / PX, place.h / 2 / PX, 0.5)));
      const turn = place.upright ? -Math.PI / 2 : 0;
      body.quaternion.setFromEuler(0, 0, turn + (Math.random() - 0.5) * 0.16);
      world.addBody(body);
      return { place, body, turn };
    });
    stir(6);
  }

  function advance() {
    loose.forEach(({ body, turn }, i) => {
      if (body.sleepState === CANNON.Body.SLEEPING || i === held?.i) return;
      // A spine may lean, but not so far that it cannot be read.
      const off = Math.atan2(Math.sin(turn - angle(body)), Math.cos(turn - angle(body)));
      const w = body.angularVelocity;
      if (Math.abs(off) > 0.07) w.z += (off * 14 - w.z) * 0.22;
    });
    if (held) {
      const { body } = loose[held.i];
      body.wakeUp();
      body.velocity.set((held.x / PX - body.position.x) * 16, (-held.y / PX - body.position.y) * 16, 0);
    }
    world.step(STEP);
  }
  function draw() {
    for (const { place, body } of loose) put(place.el, body.position.x * PX, -body.position.y * PX, -angle(body));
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
    draw();
    // What only trembles is put to sleep, so nothing on the page moves for long by itself.
    if (!lively && !held) loose.forEach(({ body }) => body.velocity.length() < 0.6 && body.sleep());
    if (held || loose.some(({ body }) => body.sleepState !== CANNON.Body.SLEEPING)) run();
    else last = 0;
  }
  function run() {
    if (!frame && seen && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function stir(seconds: number) {
    lively = Math.max(lively, seconds);
    loose.forEach(({ body }) => body.wakeUp());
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
      stir(4.5);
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
      for (const { body } of loose) {
        body.velocity.set((Math.random() - 0.5) * 5, 5 + Math.random() * 5, 0);
        body.angularVelocity.set(0, 0, (Math.random() - 0.5) * 6);
      }
      stir(5);
    },
    nudge: (i) => {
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
