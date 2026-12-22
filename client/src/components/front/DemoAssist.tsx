import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Assists, PlainPart } from "@shared/assist";
import type { Block } from "@shared/schema";
import { AssistContext, type AssistContextValue, type OpenGloss, type OpenNote, type PlainState, type ToastState } from "@/components/reader/assist/AssistProvider";
import { annotate } from "@/components/reader/assist/annotate";
import { AssistToast, NoteOverlay } from "@/components/reader/assist/parts";
import { DEFAULT_SETTINGS } from "@/components/reader/assist/store";
import { splitAfterLine } from "@/components/reader/lib";

interface DemoAssistProps {
  id: string;
  blocks: Block[];
  data: Assists;
  plainWords?: Record<number, PlainPart[]>;
  rtl?: boolean;
  lane: boolean;
  phone: boolean;
  children: ReactNode;
}

const NOTHING = () => {};

const PutBack = createContext<() => void>(NOTHING);
/** Brings back everything the visitor hid. */
export const usePutBack = () => useContext(PutBack);

/** What was pressed has gone, so the keyboard moves to Undo. */
const focusUndo = () => window.setTimeout(() => document.querySelector<HTMLElement>(".toast button")?.focus({ preventScroll: true }), 30);

/**
 * The reader's assist layer for the front page: the same context the reader's parts read, filled from
 * content written ahead. It calls no server and keeps nothing in the browser.
 */
export function DemoAssist({ id, blocks, data, plainWords, rtl = false, lane, phone, children }: DemoAssistProps) {
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [openGloss, setOpenGloss] = useState<OpenGloss | null>(null);
  const [tapped, setTapped] = useState<Set<string>>(new Set());
  const [forcedMarked, setForced] = useState<Set<string>>(new Set());
  const [openNote, setOpenNote] = useState<OpenNote | null>(null);
  const [litNote, setLitNote] = useState<string | null>(null);
  const [plain, setPlain] = useState<Record<number, PlainState>>({});
  const [trace, setTrace] = useState<AssistContextValue["trace"]>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const timers = useRef<{ toast?: number }>({});

  useEffect(() => {
    const all = timers.current;
    return () => {
      window.clearTimeout(all.toast);
    };
  }, []);

  const setForcedMarked = useCallback(
    (next: Set<string>) => setForced((prev) => (prev.size === next.size && Array.from(next).every((k) => prev.has(k)) ? prev : next)),
    [],
  );
  const clearToast = () => {
    window.clearTimeout(timers.current.toast);
    setToast(null);
  };
  const showToast: AssistContextValue["showToast"] = (message, action) => {
    window.clearTimeout(timers.current.toast);
    setToast({ id: Date.now(), message, action });
    timers.current.toast = window.setTimeout(() => setToast(null), 9000);
  };
  const without = (set: Set<string>, key: string) => new Set(Array.from(set).filter((k) => k !== key));
  const closeGloss = (returnFocus = false) => {
    setOpenGloss(null);
    if (returnFocus) window.setTimeout(() => opener.current?.focus({ preventScroll: true }), 0);
  };

  // A new width wraps the lines again, so an open gloss would no longer sit under its line.
  useEffect(() => {
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      setOpenGloss(null);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const annotations = useMemo(
    () => annotate({ blocks, data, settings: DEFAULT_SETTINGS, hidden, known, last: null, rtl }),
    [blocks, data, hidden, known, rtl],
  );
  const denseBlocks = useMemo(() => new Set(data.dense), [data]);

  const value: AssistContextValue = {
    status: "ready",
    settings: DEFAULT_SETTINGS,
    setSettings: NOTHING,
    rtl,
    lane,
    phone,
    annotations,
    data,
    denseBlocks,
    openGloss,
    tapped,
    pressGloss: (ann, el) => {
      if (forcedMarked.has(ann.key) && !tapped.has(ann.key)) {
        setTapped((t) => new Set(t).add(ann.key));
        return;
      }
      if (openGloss?.key === ann.key) return closeGloss();
      // Opened from the list of things to try: closing goes back there, not to the word.
      const from = document.activeElement;
      opener.current = from instanceof HTMLElement && from.closest(".try-list") ? from : el;
      setOpenGloss({ key: ann.key, block: ann.gloss.block, splitAt: splitAfterLine(el) });
    },
    forcedMarked,
    setForcedMarked,
    glossFailed: () => false,
    glossRetrying: new Set(),
    retryGloss: NOTHING,
    closeGloss,
    knowWord: (word) => {
      const key = word.toLowerCase();
      setKnown((k) => new Set(k).add(key));
      setOpenGloss(null);
      showToast("Hidden.", { label: "Undo", run: () => setKnown((k) => without(k, key)) });
      focusUndo();
    },
    hideItem: (key) => {
      setHidden((h) => new Set(h).add(key));
      setOpenGloss(null);
      setOpenNote(null);
      showToast("Hidden.", { label: "Undo", run: () => setHidden((h) => without(h, key)) });
      focusUndo();
    },
    openNote,
    setOpenNote,
    litNote,
    // On this page a lit note stays lit until it is pressed again.
    lightNote: (key) => setLitNote((lit) => (lit === key ? null : key)),
    plain,
    togglePlain: (block) =>
      setPlain((p) => ({ ...p, [block]: { open: !p[block]?.open, status: "ready", parts: plainWords?.[block] ?? [] } })),
    retryPlain: NOTHING,
    trace,
    setTrace,
    recap: null,
    dismissRecap: NOTHING,
    recapShown: NOTHING,
    dismissCaret: NOTHING,
    toast,
    showToast,
    clearToast,
    itemId: id,
  };

  return (
    <AssistContext.Provider value={value}>
      <PutBack.Provider
        value={() => {
          setKnown(new Set());
          setHidden(new Set());
          clearToast();
        }}
      >
        {children}
      </PutBack.Provider>
      <NoteOverlay />
      <AssistToast />
    </AssistContext.Provider>
  );
}
