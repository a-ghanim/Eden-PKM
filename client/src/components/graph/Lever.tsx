import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const TRAVEL = 44;

interface LeverProps {
  count: number;
  fewest: number;
  most: number;
  onPull: (count: number) => void;
}

/** Pull it and the saves are dealt again. The further down, the more worlds. A press deals the same number. */
export function Lever({ count, fewest, most, onPull }: LeverProps) {
  const [down, setDown] = useState(0);
  const held = useRef<{ id: number; y: number; moved: boolean } | null>(null);
  const within = (n: number) => Math.max(fewest, Math.min(most, n));
  const at = (d: number) => within(fewest + Math.round((d / TRAVEL) * (most - fewest)));
  const next = down > 4 ? at(down) : within(count);

  const press = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    held.current = { id: e.pointerId, y: e.clientY, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (held.current?.id !== e.pointerId) return;
    const d = Math.max(0, Math.min(TRAVEL, e.clientY - held.current.y));
    if (d > 4) held.current.moved = true;
    setDown(d);
  };
  const release = (e: PointerEvent) => {
    if (held.current?.id !== e.pointerId) return;
    held.current = null;
    setDown(0);
    if (e.type === "pointerup") onPull(next);
  };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!e.repeat) onPull(within(count + (step ?? 0)));
  };

  return (
    <button
      type="button"
      className="lever"
      data-held={down > 0 || undefined}
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={keys}
      // A screen reader presses without a pointer or a key.
      onClick={(e) => e.detail === 0 && onPull(within(count))}
      aria-label={`Deal again, ${next} ${next === 1 ? "world" : "worlds"}`}
    >
      <span className="lever-track" aria-hidden="true">
        <i style={{ translate: `0 ${down}px` }} />
      </span>
      <span aria-hidden="true">
        <b>Deal again</b>
        <span>
          {next} {next === 1 ? "world" : "worlds"}
          {fewest < most && down <= 4 && ". Pull to pick how many"}
        </span>
      </span>
    </button>
  );
}
