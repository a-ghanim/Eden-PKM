import { AuthorInk } from "@/components/AuthorInk";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import type { AssistGloss, AssistNote } from "@shared/assist";
import type { Block } from "@shared/schema";
import { isParagraph, scrollBlockToThird } from "../lib";
import { useAssist } from "./AssistProvider";
import type { Ann } from "./annotate";
import { noteKey, plainKey } from "./annotate";

/** Every string Claude's layer shows (target section 9). */
export const S = {
  legendClaude: "Blue is Claude.",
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
  glossFailedLabel: "Couldn't explain this",
  glossFailedFull: "Couldn't explain this word.",
} as const;

// ---- gloss -----------------------------------------------------------------------------------------------------

let measureCtx: CanvasRenderingContext2D | null = null;
function labelWidth(text: string): number {
  if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * 6;
  measureCtx.font = '500 11px "IBM Plex Sans", system-ui, sans-serif';
  return measureCtx.measureText(text).width;
}

/**
 * Where each gloss label sits, settled after layout and again whenever the column or the fonts change:
 * a label that would leave the column is moved back inside it; when two labels in one line would overlap,
 * the later one shifts toward the end of its word; if it still collides (or still does not fit), that word
 * is shown as Marked instead (dotted underline, label on tap). Same as the still's clampLabels().
 */
export function useGlossLabelLayout(root: RefObject<HTMLElement>) {
  const a = useAssist();
  const setForced = a?.setForcedMarked;
  const hard = a?.settings.hard;
  const on = a?.settings.on;
  const annotations = a?.annotations;
  const openKey = a?.openGloss?.key;
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !setForced) return;
    let frame = 0;
    const run = () => {
      const words = Array.from(el.querySelectorAll<HTMLElement>(".gloss-word"));
      words.forEach((w) => w.style.removeProperty("--dx"));
      if (!on || hard !== "above" || words.length === 0) return setForced(new Set());
      const cs = getComputedStyle(el);
      const col = el.getBoundingClientRect();
      const left = col.left + (parseFloat(cs.paddingLeft) || 0);
      const right = col.right - (parseFloat(cs.paddingRight) || 0);
      const rtl = cs.direction === "rtl";
      const gap = 6;
      const items = words.map((w) => {
        const r = w.getBoundingClientRect();
        const half = labelWidth(w.dataset.label ?? "") / 2;
        const center = r.left + r.width / 2;
        // Clamp to the column first.
        let dx = 0;
        if (center + half > right) dx = right - (center + half);
        else if (center - half < left) dx = left - (center - half);
        return { w, key: w.dataset.ann ?? "", r, half, center, dx };
      });
      // Group by line.
      items.sort((x, y) => x.r.top - y.r.top);
      const lines: (typeof items)[] = [];
      for (const it of items) {
        const line = lines[lines.length - 1];
        if (line && it.r.top - line[0].r.top < 6) line.push(it);
        else lines.push([it]);
      }
      const forced = new Set<string>();
      for (const line of lines) {
        line.sort((x, y) => (rtl ? y.center - x.center : x.center - y.center));
        let edge: number | null = null; // far edge of the last label shown: its right edge (LTR) or left edge (RTL)
        for (const it of line) {
          let x0 = it.center - it.half + it.dx;
          let x1 = it.center + it.half + it.dx;
          let dx = it.dx;
          if (edge !== null) {
            if (!rtl && x0 < edge + gap) {
              const shift = edge + gap - x0;
              dx += shift;
              x0 += shift;
              x1 += shift;
            } else if (rtl && x1 > edge - gap) {
              const shift = x1 - (edge - gap);
              dx -= shift;
              x0 -= shift;
              x1 -= shift;
            }
          }
          // It may start no later than its word's end, and must stay inside the column.
          const tooFar = rtl ? x1 < it.r.left + 4 : x0 > it.r.right - 4;
          if (tooFar || x1 > right + 0.5 || x0 < left - 0.5) {
            forced.add(it.key);
            continue;
          }
          it.w.style.setProperty("--dx", `${dx.toFixed(1)}px`);
          edge = rtl ? x0 : x1;
        }
      }
      setForced(forced);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(run);
    };
    run();
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [root, setForced, hard, on, annotations, openKey]);
}

export function GlossWord({ ann, children }: { ann: Extract<Ann, { kind: "gloss" }>; children: ReactNode }) {
  const a = useAssist()!;
  const ref = useRef<HTMLButtonElement>(null);
  const g = ann.gloss;
  const open = a.openGloss?.key === ann.key;
  const failed = a.glossFailed(g);
  const retrying = a.glossRetrying.has(ann.key);
  const marked = a.settings.hard === "marked" || a.forcedMarked.has(ann.key);
  const label = retrying ? "…" : failed ? S.glossFailedLabel : g.label;
  return (
    <button
      ref={ref}
      type="button"
      className={`gloss-word assist-in${marked ? " is-marked" : ""}${marked && a.tapped.has(ann.key) ? " is-tapped" : ""}${open ? " is-open" : ""}${failed ? " is-failed" : ""}${retrying ? " is-loading" : ""}`}
      data-label={label}
      data-ann={ann.key}
      aria-expanded={open}
      aria-busy={retrying || undefined}
      aria-label={failed ? `${g.word}, ${S.glossFailedLabel.toLowerCase()}. Press to try again` : `${g.word}, gloss: ${g.label}`}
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
  const failed = a.glossFailed(gloss);
  const retrying = a.glossRetrying.has(ann);
  return (
    <span
      ref={ref}
      data-assist
      role="region"
      tabIndex={-1}
      aria-label={`Gloss for ${gloss.word}`}
      aria-busy={retrying || undefined}
      className={`gloss-full${ar ? " is-rtl" : ""}${failed ? " is-failed" : ""}`}
      dir={ar ? "rtl" : "ltr"}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          a.closeGloss(true);
        }
      }}
    >
      {failed ? (
        <>
          <span className="gf-line">
            <span className="ltr-run" dir="ltr">
              {S.glossFailedFull}
            </span>
          </span>
          <span className="gf-actions">
            <button type="button" className="retry" disabled={retrying} onClick={() => a.retryGloss(ann)}>
              {S.tryAgain}
            </button>
          </span>
        </>
      ) : (
        <>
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
        </>
      )}
    </span>
  );
}

// ---- notes -----------------------------------------------------------------------------------------------------

export function NoteDot({ ann }: { ann: Extract<Ann, { kind: "note" }> }) {
  const a = useAssist()!;
  const n = ann.note;
  // The anchor is an empty inline box and the dot is positioned out of the line, so the dot arriving moves no word.
  return (
    <span className="note-anchor assist-in">
      <button
        type="button"
        className="note-dot"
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
    </span>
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
      <p className="note-title">
        <MixedTitle text={note.title} />
      </p>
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
  /** The block the item belongs to: it is rendered right after that paragraph, so keyboard order follows the text. */
  block: number;
  /** The element the item sits level with: the note's dot, or a paragraph's first line. */
  anchor: string;
  kind: "dot" | "para";
  node: ReactNode;
}

/** One lane item, in the article right after its paragraph; the margin lane places it beside the text with CSS (position: absolute). */
export function LaneSlot({ item }: { item: LaneItem }) {
  return (
    <div data-lane-item={item.id} className="lane-item">
      {item.node}
    </div>
  );
}

/**
 * The margin beside the column. Its items live in the article, each right after its paragraph (so Tab reaches a
 * note after the text it is about), and are placed here: level with what they are about, a later one below an
 * earlier one and never over it. The lane is reserved even when empty, so the column never moves.
 */
export function MarginLane({ items, watch }: { items: LaneItem[]; watch: RefObject<HTMLElement> }) {
  const a = useAssist()!;
  const signature = items.map((i) => i.id).join("|") + (a.openGloss?.key ?? "") + Object.values(a.plain).map((p) => (p.open ? p.status : "-")).join("");

  useLayoutEffect(() => {
    const article = watch.current;
    if (!article) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const articleTop = article.getBoundingClientRect().top;
        const placed = items
          .map((it) => {
            const target = document.querySelector<HTMLElement>(it.anchor);
            const own = article.querySelector<HTMLElement>(`[data-lane-item="${CSS.escape(it.id)}"]`);
            if (!target || !own) return null;
            const r = target.getBoundingClientRect();
            const first = (own.firstElementChild as HTMLElement | null)?.getBoundingClientRect().height ?? 19;
            const center = it.kind === "dot" ? r.top + r.height / 2 : r.top + (parseFloat(getComputedStyle(target).lineHeight) || 38) / 2;
            return { own, top: center - articleTop - Math.min(first, 19) / 2 };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null)
          .sort((x, y) => x.top - y.top);
        let prev = -1e9;
        for (const p of placed) {
          const top = Math.max(p.top, prev + 10);
          p.own.style.top = `${Math.round(top)}px`;
          p.own.dataset.placed = "1";
          prev = top + p.own.getBoundingClientRect().height;
        }
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(article);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, watch]);

  return <div className="hashiya" data-testid="margin-lane" aria-hidden="true" />;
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
  const ref = useRef<HTMLElement>(null);
  const r = a.recap;
  useLayoutEffect(() => {
    if (r) a.recapShown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!r]);

  // It goes with Dismiss or when the reader has scrolled past it (its bottom has left the top of the window): a 200 ms fade, then
  // it is removed for the rest of the visit. Removing it from above the window must not move the text, so the page is put back.
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    setLeaving(true);
    window.setTimeout(() => {
      const anchor = Array.from(document.querySelectorAll<HTMLElement>("[data-block]")).find((b) => b.getBoundingClientRect().bottom > 0);
      const before = anchor?.getBoundingClientRect().top;
      flushSync(() => a.dismissRecap());
      if (anchor && before !== undefined) {
        const drift = anchor.getBoundingClientRect().top - before;
        if (Math.abs(drift) > 0.5) window.scrollBy({ top: drift, behavior: "instant" });
      }
    }, 200);
  };
  const leaveRef = useRef(leave);
  leaveRef.current = leave;
  const gone = useRef(false);
  useEffect(() => {
    if (!r) return;
    const shownAt = performance.now();
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // The jump to the resumed paragraph, right after it opens, is not the reader scrolling past.
        if (gone.current || performance.now() - shownAt < 800) return;
        const box = ref.current?.getBoundingClientRect();
        if (box && box.bottom < 0) {
          gone.current = true;
          leaveRef.current();
        }
      });
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
    };
  }, [!!r]);
  if (!r) return null;
  const jump = () => {
    let n = 0;
    const at = blocks.findIndex((b) => isParagraph(b) && ++n === r.recap.from);
    if (at >= 0) scrollBlockToThird(at, !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };
  const range = r.recap.from === r.recap.to ? `¶ ${r.recap.from}` : `¶ ${r.recap.from}–${r.recap.to}`;
  return (
    <section ref={ref} className={`recap assist-in${leaving ? " is-leaving" : ""}`} role="region" aria-label={S.whereYouWere} dir="ltr" data-testid="assist-recap">
      <div className="recap-head">
        <span>{S.whereYouWere}</span>
        <button
          type="button"
          onClick={() => {
            gone.current = true;
            leave();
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
      <span className="l-author"><AuthorInk /> is the author.</span>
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
