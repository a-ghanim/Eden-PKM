import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { AssistGloss, AssistNote } from "@shared/assist";
import type { Block } from "@shared/schema";
import { isParagraph, scrollBlockToThird } from "../lib";
import { useAssist } from "./AssistProvider";
import type { Ann } from "./annotate";
import { noteKey, plainKey } from "./annotate";

/** Every string Claude's layer shows (target section 9). */
export const S = {
  legendClaude: "Blue is Claude.",
  legendAuthor: "Black is the author.",
  gotIt: "Got it",
  whereYouWere: "Where you were",
  dismiss: "Dismiss",
  keepInMind: "Keep in mind:",
  inArabic: "In Arabic:",
  inPlainArabic: "In plain Arabic:",
  know: "I know this word",
  wrong: "Wrong?",
  hide: "Hide",
  close: "Close",
  plainWords: "Plain words",
  inPlainWords: "In plain words:",
  inPlainWordsAr: "بكلمات بسيطة:",
  fold: "Fold",
  plainFailed: "Couldn't put this in plain words.",
  tryAgain: "Try again",
  unreachable: "Claude isn't reachable right now. The text is all here.",
} as const;

// ---- gloss -----------------------------------------------------------------------------------------------------

let measureCtx: CanvasRenderingContext2D | null = null;
function labelWidth(text: string): number {
  if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * 6;
  measureCtx.font = '500 11px "IBM Plex Sans", system-ui, sans-serif';
  return measureCtx.measureText(text).width;
}

/** A label above a word that would leave the column is moved back inside it. */
function useLabelClamp(ref: RefObject<HTMLElement>, label: string, active: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    const fit = () => {
      const col = el.closest<HTMLElement>(".matn");
      if (!col) return;
      const c = col.getBoundingClientRect();
      const w = el.getBoundingClientRect();
      const half = labelWidth(label) / 2;
      const center = w.left + w.width / 2;
      let dx = 0;
      if (center + half > c.right) dx = c.right - (center + half);
      else if (center - half < c.left) dx = c.left - (center - half);
      el.style.setProperty("--dx", `${dx.toFixed(1)}px`);
    };
    fit();
    window.addEventListener("resize", fit);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, [ref, label, active]);
}

export function GlossWord({ ann, children }: { ann: Extract<Ann, { kind: "gloss" }>; children: ReactNode }) {
  const a = useAssist()!;
  const ref = useRef<HTMLButtonElement>(null);
  const g = ann.gloss;
  const open = a.openGloss?.key === ann.key;
  const marked = a.settings.hard === "marked";
  useLabelClamp(ref, g.label, a.settings.hard === "above");
  return (
    <button
      ref={ref}
      type="button"
      className={`gloss-word assist-in${marked ? " is-marked" : ""}${marked && a.tapped.has(ann.key) ? " is-tapped" : ""}${open ? " is-open" : ""}`}
      data-label={g.label}
      data-ann={ann.key}
      aria-expanded={open}
      aria-label={`${g.word}, gloss: ${g.label}`}
      onClick={(e) => {
        e.stopPropagation();
        a.pressGloss(ann, e.currentTarget);
      }}
    >
      {children}
    </button>
  );
}

export function GlossFull({ gloss, ann, ar }: { gloss: AssistGloss; ann: string; ar: boolean }) {
  const a = useAssist()!;
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <span
      ref={ref}
      data-assist
      role="region"
      tabIndex={-1}
      aria-label={`Gloss for ${gloss.word}`}
      className={`gloss-full${ar ? " is-rtl" : ""}`}
      dir={ar ? "rtl" : "ltr"}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          a.closeGloss(true);
        }
      }}
    >
      <span className="gf-line">
        {ar && (
          <>
            <bdi lang="ar" className="ar-w">
              {gloss.word}
            </bdi>
            {": "}
          </>
        )}
        <span className="ltr-run" dir="ltr">
          {gloss.meaning}
        </span>
      </span>
      {gloss.other && (
        <span className="gf-line">
          <b className="ltr-run" dir="ltr">
            {ar ? S.inPlainArabic : S.inArabic}
          </b>{" "}
          <bdi lang="ar" className="ar-w">
            {gloss.other}
          </bdi>
        </span>
      )}
      <span className="gf-actions">
        <button type="button" onClick={() => a.knowWord(gloss.word)}>
          {S.know}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={() => a.hideItem(ann, true)}>
          {S.wrong}
        </button>
      </span>
    </span>
  );
}

// ---- notes -----------------------------------------------------------------------------------------------------

export function NoteDot({ ann }: { ann: Extract<Ann, { kind: "note" }> }) {
  const a = useAssist()!;
  const n = ann.note;
  return (
    <button
      type="button"
      className="note-dot assist-in"
      id={`d-${domId(ann.key)}`}
      data-ann={ann.key}
      aria-describedby={a.lane ? `n-${domId(ann.key)}` : undefined}
      aria-label={`Note on ${n.title}`}
      aria-haspopup={a.lane ? undefined : "dialog"}
      onClick={(e) => {
        e.stopPropagation();
        if (a.lane) a.lightNote(ann.key);
        else a.setOpenNote(a.openNote?.key === ann.key ? null : { key: ann.key, anchor: e.currentTarget });
      }}
    />
  );
}

/** A title that mixes scripts: each Arabic run is isolated so it keeps its own order inside a left-to-right line. */
function MixedTitle({ text }: { text: string }) {
  const parts = text.split(/([\u0600-\u06FF][\u0600-\u06FF\u064B-\u065F\s]*[\u0600-\u06FF\u064B-\u065F]|[\u0600-\u06FF])/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <bdi key={i} lang="ar" dir="rtl">
            {part}
          </bdi>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function domId(key: string): string {
  return key.replace(/[^\p{L}\p{N}]+/gu, "-");
}

export function NoteBody({ note, k, className, onClose }: { note: AssistNote; k: string; className?: string; onClose?: () => void }) {
  const a = useAssist()!;
  const arTitle = /[؀-ۿ]/.test(note.title);
  return (
    <aside
      id={`n-${domId(k)}`}
      className={`note assist-in ${className ?? ""}${a.litNote === k ? " is-hover" : ""}`}
      aria-label={`Note on ${note.title}`}
      tabIndex={-1}
    >
      <h2>
        <MixedTitle text={note.title} />
      </h2>
      <p>{note.text}</p>
      <div className="note-actions">
        <button type="button" onClick={() => (onClose?.(), a.hideItem(k, false))}>
          {S.hide}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={() => (onClose?.(), a.hideItem(k, true))}>
          {S.wrong}
        </button>
      </div>
    </aside>
  );
}

/** Where a narrow window's note opens: a small popover under the line, or on a phone a sheet from the bottom. */
export function NoteOverlay() {
  const a = useAssist()!;
  const open = a.openNote;
  const note = open ? a.data?.notes.find((n) => noteKey(n) === open.key) : undefined;
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const anchor = open?.anchor;

  useLayoutEffect(() => {
    if (!anchor || a.phone) return setPos(null);
    const r = anchor.getBoundingClientRect();
    const width = 280;
    const left = Math.min(Math.max(12, r.left + r.width / 2 - width / 2), window.innerWidth - width - 12);
    setPos({ top: r.bottom + 10, left });
  }, [anchor, a.phone]);

  useEffect(() => {
    if (!open) return;
    const close = (focus: boolean) => {
      a.setOpenNote(null);
      if (focus) window.setTimeout(() => open.anchor.focus({ preventScroll: true }), 0);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close(true);
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || open.anchor.contains(t)) return;
      close(false);
    };
    const onScroll = () => !a.phone && close(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    ref.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open?.key]);

  if (!open || !note) return null;
  if (a.phone) {
    return (
      <div ref={ref} className="sheet assist-sheet" role="dialog" aria-label={`Note on ${note.title}`}>
        <span className="handle" aria-hidden="true" />
        <div className="sheet-head">
          <h2>
            <MixedTitle text={note.title} />
          </h2>
          <button type="button" className="close" onClick={() => a.setOpenNote(null)}>
            {S.close}
          </button>
        </div>
        <p>{note.text}</p>
        <div className="sheet-actions">
          <button type="button" onClick={() => a.hideItem(open.key, false)}>
            {S.hide}
          </button>
          <button type="button" onClick={() => a.hideItem(open.key, true)}>
            {S.wrong}
          </button>
        </div>
      </div>
    );
  }
  return (
    <div ref={ref} className="note-pop" role="dialog" aria-label={`Note on ${note.title}`} style={{ top: pos?.top, left: pos?.left }}>
      <NoteBody note={note} k={open.key} className="in-flow" onClose={() => a.setOpenNote(null)} />
    </div>
  );
}

// ---- margin lane -----------------------------------------------------------------------------------------------

export interface LaneItem {
  id: string;
  /** The element the item sits level with: the note's dot, or a paragraph's first line. */
  anchor: string;
  kind: "dot" | "para";
  node: ReactNode;
}

/**
 * The margin beside the column. Items sit level with what they are about; a later one moves below an
 * earlier one and never over it. The lane is reserved even when empty, so the column never moves.
 */
export function MarginLane({ items, watch }: { items: LaneItem[]; watch: RefObject<HTMLElement> }) {
  const laneRef = useRef<HTMLDivElement>(null);
  const [tops, setTops] = useState<Record<string, number>>({});
  const a = useAssist()!;
  const signature = items.map((i) => i.id).join("|") + (a.openGloss?.key ?? "") + Object.values(a.plain).map((p) => (p.open ? p.status : "-")).join("");

  useLayoutEffect(() => {
    const lane = laneRef.current;
    if (!lane) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const laneTop = lane.getBoundingClientRect().top;
        const placed = items
          .map((it) => {
            const target = document.querySelector<HTMLElement>(it.anchor);
            const own = lane.querySelector<HTMLElement>(`[data-lane-item="${CSS.escape(it.id)}"]`);
            if (!target || !own) return null;
            const r = target.getBoundingClientRect();
            const first = (own.firstElementChild as HTMLElement | null)?.getBoundingClientRect().height ?? 19;
            const center = it.kind === "dot" ? r.top + r.height / 2 : r.top + (parseFloat(getComputedStyle(target).lineHeight) || 38) / 2;
            return { it, own, top: center - laneTop - Math.min(first, 19) / 2 };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null)
          .sort((x, y) => x.top - y.top);
        const next: Record<string, number> = {};
        let prev = -1e9;
        for (const p of placed) {
          const top = Math.max(p.top, prev + 10);
          next[p.it.id] = Math.round(top);
          prev = top + p.own.getBoundingClientRect().height;
        }
        setTops((old) => {
          const keys = Object.keys(next);
          return keys.length === Object.keys(old).length && keys.every((k) => old[k] === next[k]) ? old : next;
        });
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (watch.current) ro.observe(watch.current);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, watch]);

  return (
    <div ref={laneRef} className="hashiya" data-testid="margin-lane">
      {items.map((it) => (
        <div key={it.id} data-lane-item={it.id} className="lane-item" style={{ top: tops[it.id] ?? 0, visibility: tops[it.id] === undefined ? "hidden" : undefined }}>
          {it.node}
        </div>
      ))}
    </div>
  );
}

// ---- plain words -----------------------------------------------------------------------------------------------

export function PlainTag({ block, inline }: { block: number; inline?: boolean }) {
  const a = useAssist()!;
  const open = a.plain[block]?.open ?? false;
  return (
    <button
      type="button"
      className={`plain-tag assist-in${inline ? " inline" : ""}`}
      aria-expanded={open}
      aria-controls={`unfold-${block}`}
      data-assist={inline ? "" : undefined}
      onClick={(e) => {
        e.stopPropagation();
        a.togglePlain(block);
      }}
    >
      {open ? S.fold : S.plainWords}
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <path d={open ? "M1.5 6.5 5 3l3.5 3.5" : "M1.5 3.5 5 7l3.5-3.5"} fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </button>
  );
}

export function Unfold({ block, ar }: { block: number; ar: boolean }) {
  const a = useAssist()!;
  const state = a.plain[block];
  if (!state?.open) return null;
  return (
    <div id={`unfold-${block}`} data-assist="" className={`unfold assist-in${ar ? " ar" : ""}`} role="region" aria-label={S.plainWords} aria-busy={state.status === "loading"} dir={ar ? "rtl" : "ltr"}>
      {state.status === "loading" && (
        <>
          <p>
            <b>{ar ? S.inPlainWordsAr : S.inPlainWords}</b>
          </p>
          <span className="skel" />
          <span className="skel s2" />
        </>
      )}
      {state.status === "error" && (
        <p>
          {S.plainFailed}{" "}
          <button type="button" className="retry" onClick={() => a.retryPlain(block)}>
            {S.tryAgain}
          </button>
        </p>
      )}
      {state.status === "ready" && (
        <p>
          <b>{ar ? S.inPlainWordsAr : S.inPlainWords}</b>{" "}
          {state.parts.map((part, i) => (
            <span
              key={i}
              className="ps"
              tabIndex={part.source ? 0 : undefined}
              onMouseEnter={() => part.source && a.setTrace({ block, source: part.source })}
              onMouseLeave={() => a.setTrace(null)}
              onFocus={() => part.source && a.setTrace({ block, source: part.source })}
              onBlur={() => a.setTrace(null)}
            >
              {part.text}{" "}
            </span>
          ))}
        </p>
      )}
      <button
        type="button"
        className="fold"
        onClick={() => {
          a.togglePlain(block);
          a.setTrace(null);
        }}
      >
        {S.fold}
      </button>
    </div>
  );
}

// ---- recap -----------------------------------------------------------------------------------------------------

export function RecapBlock({ blocks }: { blocks: Block[] }) {
  const a = useAssist()!;
  const [leaving, setLeaving] = useState(false);
  const r = a.recap;
  useLayoutEffect(() => {
    if (r) a.recapShown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!r]);
  if (!r) return null;
  const jump = () => {
    let n = 0;
    const at = blocks.findIndex((b) => isParagraph(b) && ++n === r.recap.from);
    if (at >= 0) scrollBlockToThird(at, !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };
  const range = r.recap.from === r.recap.to ? `¶ ${r.recap.from}` : `¶ ${r.recap.from}–${r.recap.to}`;
  return (
    <section className={`recap assist-in${leaving ? " is-leaving" : ""}`} role="region" aria-label={S.whereYouWere} dir="ltr" data-testid="assist-recap">
      <div className="recap-head">
        <span>{S.whereYouWere}</span>
        <button
          type="button"
          onClick={() => {
            setLeaving(true);
            window.setTimeout(a.dismissRecap, 200);
          }}
        >
          {S.dismiss}
        </button>
      </div>
      <p>
        {r.recap.where}{" "}
        <a
          href={`#${range}`}
          onClick={(e) => {
            e.preventDefault();
            jump();
          }}
        >
          {range}
        </a>
      </p>
      <p>
        <b>{S.keepInMind}</b> {r.recap.question}
      </p>
    </section>
  );
}

// ---- legend, toast ----------------------------------------------------------------------------------------------

export function Legend() {
  const a = useAssist()!;
  if (!a.settings.on || a.settings.legendSeen || a.status === "unavailable") return null;
  return (
    <div className="legend" role="note" data-testid="assist-legend">
      <span className="l-claude">{S.legendClaude}</span>
      <span className="l-author">{S.legendAuthor}</span>
      <button type="button" className="l-got" onClick={() => a.setSettings({ legendSeen: true })}>
        {S.gotIt}
      </button>
    </div>
  );
}

export function AssistToast() {
  const a = useAssist();
  if (!a?.toast) return null;
  const t = a.toast;
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      <div className="toast" key={t.id}>
        <span>{t.message}</span>
        {t.action && (
          <button
            type="button"
            onClick={() => {
              t.action!.run();
              a.clearToast();
            }}
          >
            {t.action.label}
          </button>
        )}
      </div>
    </div>
  );
}

export { noteKey, plainKey };
