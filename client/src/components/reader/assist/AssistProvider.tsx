import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { AssistGloss, Assists, PlainPart, Recap } from "@shared/assist";
import { ASSIST_LIMITS, isParagraphBlock, paragraphNumberOf } from "@shared/assist";
import type { Block, SavedItem } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { annotate, glossKey, noteKey, plainKey, type Ann } from "./annotate";
import { flagItem, lastSeen, markSeen, readLastWord, useAssistSettings, useHiddenKeys, useKnownWords, type AssistSettings } from "./store";
import { kindOfKey, sendFeedback } from "./feedback";
import { splitAfterLine, wordAt } from "../lib";

export type AssistStatus = "off" | "loading" | "ready" | "unavailable";

export interface PlainState {
  open: boolean;
  status: "loading" | "ready" | "error";
  parts: PlainPart[];
}

export interface OpenGloss {
  key: string;
  block: number;
  /** Where in the block's text the gloss opens (the start of the next line), or null for the end of the block. */
  splitAt: number | null;
}

export interface OpenNote {
  key: string;
  anchor: HTMLElement;
}

export interface ToastState {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
}

export interface AssistContextValue {
  status: AssistStatus;
  settings: AssistSettings;
  setSettings: (patch: Partial<AssistSettings>) => void;
  rtl: boolean;
  /** True where the margin lane fits beside the column. */
  lane: boolean;
  phone: boolean;
  annotations: Map<number, Ann[]>;
  data: Assists | null;
  denseBlocks: Set<number>;
  openGloss: OpenGloss | null;
  tapped: Set<string>;
  pressGloss: (ann: Extract<Ann, { kind: "gloss" }>, el: HTMLElement) => void;
  /** Glosses whose label would collide with a neighbour's: they show as Marked instead. Set by the label layout. */
  forcedMarked: Set<string>;
  setForcedMarked: (keys: Set<string>) => void;
  /** Glosses Claude could not explain, and the ones being tried again. */
  glossFailed: (g: AssistGloss) => boolean;
  glossRetrying: Set<string>;
  retryGloss: (key: string) => void;
  closeGloss: (returnFocus?: boolean) => void;
  knowWord: (word: string) => void;
  hideItem: (key: string, flag: boolean) => void;
  openNote: OpenNote | null;
  setOpenNote: (note: OpenNote | null) => void;
  litNote: string | null;
  lightNote: (key: string | null) => void;
  plain: Record<number, PlainState>;
  togglePlain: (block: number) => void;
  retryPlain: (block: number) => void;
  trace: { block: number; source: string } | null;
  setTrace: (trace: { block: number; source: string } | null) => void;
  recap: { block: number; recap: Recap } | null;
  dismissRecap: () => void;
  recapShown: () => void;
  dismissCaret: () => void;
  toast: ToastState | null;
  showToast: (message: string, action?: ToastState["action"]) => void;
  clearToast: () => void;
  itemId: string;
}

export const AssistContext = createContext<AssistContextValue | null>(null);

export function useAssist(): AssistContextValue | null {
  return useContext(AssistContext);
}

/** Development only: ?assistFixture=1 stands in for Claude so the reader can be checked without a key. Never true in a build. */
function useFixture(): boolean {
  return useMemo(
    () => import.meta.env.DEV && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("assistFixture") === "1",
    [],
  );
}

interface AssistProviderProps {
  item: SavedItem;
  blocks: Block[];
  rtl: boolean;
  lane: boolean;
  phone: boolean;
  /** Called when the recap has appeared, so the page can put the resumed paragraph back where it was. */
  onRecapShown?: () => void;
  children: ReactNode;
}

const MINUTE = 60_000;

export function AssistProvider({ item, blocks, rtl, lane, phone, onRecapShown, children }: AssistProviderProps) {
  const [settings, setSettings] = useAssistSettings();
  const { known, add: addKnown, remove: removeKnown } = useKnownWords();
  const { hidden, hide, unhide } = useHiddenKeys(item.id);
  const fixture = useFixture();
  const hasText = blocks.length > 0;

  // ---- is Claude there, and what it made ----------------------------------------------------------------
  const statusQuery = useQuery<{ connected: boolean }>({
    queryKey: ["/api/ai/status"],
    staleTime: 5 * MINUTE,
    enabled: !fixture && hasText && settings.on,
  });
  const connected: boolean | undefined = fixture ? true : statusQuery.isError ? false : statusQuery.data?.connected;

  const assistsQuery = useQuery<Assists>({
    queryKey: ["/api/items", item.id, "assists"],
    // Asked for even when Claude is not connected: notes made earlier are stored and still show.
    enabled: hasText && settings.on && connected !== undefined,
    queryFn: async () => {
      if (import.meta.env.DEV && fixture) {
        const { fixtureAssists } = await import("./fixture");
        await new Promise((r) => setTimeout(r, 400));
        return fixtureAssists(blocks, rtl);
      }
      const res = await fetch(`/api/items/${item.id}/assists`, { credentials: "include" });
      if (!res.ok) throw new Error(String(res.status));
      return (await res.json()) as Assists;
    },
  });

  let status: AssistStatus;
  if (!settings.on || !hasText) status = "off";
  else if (assistsQuery.data) status = "ready";
  else if (assistsQuery.isError) status = "unavailable";
  else status = "loading";
  const data = status === "ready" ? assistsQuery.data ?? null : null;

  // ---- resume: the caret and the recap ------------------------------------------------------------------
  const resumeBlock = useMemo(() => {
    const last = item.lastBlock ?? 0;
    return hasText && last > 0 && last < blocks.length - 2 && !item.isRead ? last : null;
    // Decided once, when the article opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [caretOn, setCaretOn] = useState(resumeBlock !== null);
  const caret = useMemo(() => {
    if (!caretOn || resumeBlock === null) return null;
    const text = blocks[resumeBlock]?.text ?? "";
    // The last word of this paragraph that was on screen when the reader left; the paragraph's first word when none was kept.
    const kept = readLastWord(item.id);
    const word = kept && kept.block === resumeBlock ? wordAt(text, kept.word) : null;
    if (word) return { block: resumeBlock, ...word };
    const m = /[\p{L}\p{N}]+/u.exec(text);
    return m ? { block: resumeBlock, start: m.index, end: m.index + m[0].length } : null;
  }, [caretOn, resumeBlock, blocks, item.id]);
  const dismissCaret = useCallback(() => setCaretOn(false), []);

  const recapBase = useMemo(() => {
    if (resumeBlock === null) return false;
    const total = blocks.filter(isParagraphBlock).length;
    const at = paragraphNumberOf(blocks, resumeBlock);
    if (at <= 2 || at > total - 2) return false;
    if (import.meta.env.DEV && fixture) return true;
    return Date.now() - Math.max(item.lastAccessed ?? 0, lastSeen(item.id)) > ASSIST_LIMITS.recapMinMinutes * MINUTE;
    // Once per return: decided when the article opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [recapDismissed, setRecapDismissed] = useState(false);
  const recapQuery = useQuery<Recap>({
    queryKey: ["/api/items", item.id, "recap", resumeBlock],
    enabled: recapBase && resumeBlock !== null && settings.on && settings.recap && connected === true && !recapDismissed,
    queryFn: async () => {
      if (import.meta.env.DEV && fixture) {
        const { fixtureRecap } = await import("./fixture");
        return fixtureRecap(blocks, resumeBlock!);
      }
      const res = await apiRequest("POST", `/api/items/${item.id}/recap`, { lastBlock: resumeBlock });
      return (await res.json()) as Recap;
    },
  });
  const recap = recapQuery.data && resumeBlock !== null && !recapDismissed && settings.on && settings.recap ? { block: resumeBlock, recap: recapQuery.data } : null;

  // The reader was here: the next visit measures its 30 minutes from now.
  useEffect(() => {
    const seen = () => markSeen(item.id);
    window.addEventListener("pagehide", seen);
    return () => {
      window.removeEventListener("pagehide", seen);
      seen();
    };
  }, [item.id]);

  // ---- toast -----------------------------------------------------------------------------------------------
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const clearToast = useCallback(() => {
    window.clearTimeout(toastTimer.current);
    setToast(null);
  }, []);
  const showToast = useCallback((message: string, action?: ToastState["action"]) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, action });
    toastTimer.current = window.setTimeout(() => setToast(null), 9000);
  }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // ---- hiding ------------------------------------------------------------------------------------------------
  const hideItem = useCallback(
    (key: string, flag: boolean) => {
      hide(key);
      if (flag) flagItem(item.id, key);
      sendFeedback(item.id, kindOfKey(key), key, flag ? "wrong" : "hide");
      setOpenGloss(null);
      setOpenNote(null);
      showToast(flag ? "Hidden. Thanks for flagging it." : "Hidden.", {
        label: "Undo",
        run: () => {
          unhide(key);
          sendFeedback(item.id, kindOfKey(key), key, "restore");
        },
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hide, unhide, item.id, showToast],
  );

  const knowWord = useCallback(
    (word: string) => {
      addKnown(word);
      sendFeedback(item.id, "gloss", word.toLowerCase(), "known");
      setOpenGloss(null);
      showToast("Hidden.", {
        label: "Undo",
        run: () => {
          removeKnown(word);
          sendFeedback(item.id, "gloss", word.toLowerCase(), "restore");
        },
      });
    },
    [addKnown, removeKnown, showToast, item.id],
  );

  // ---- glosses -----------------------------------------------------------------------------------------------
  const [openGloss, setOpenGloss] = useState<OpenGloss | null>(null);
  const [tapped, setTapped] = useState<Set<string>>(new Set());
  const glossOpener = useRef<HTMLElement | null>(null);

  // Collisions between two labels in one line are settled after layout (useGlossLabelLayout); the later word shows as Marked.
  const [forcedMarked, setForcedMarkedState] = useState<Set<string>>(new Set());
  const setForcedMarked = useCallback(
    (next: Set<string>) =>
      setForcedMarkedState((prev) => (prev.size === next.size && Array.from(next).every((k) => prev.has(k)) ? prev : next)),
    [],
  );

  // A gloss Claude could not explain (empty, or its retry failed): the label says so in grey, and a tap tries again.
  const [failedKeys, setFailedKeys] = useState<Set<string>>(new Set());
  const [glossRetrying, setGlossRetrying] = useState<Set<string>>(new Set());
  const glossFailed = useCallback((g: AssistGloss) => failedKeys.has(glossKey(g)) || !g.meaning.trim(), [failedKeys]);
  const refetchAssists = assistsQuery.refetch;
  const retryGloss = useCallback(
    (key: string) => {
      setGlossRetrying((r) => new Set(r).add(key));
      void refetchAssists()
        .then((res) => {
          const g = res.data?.glosses.find((x) => glossKey(x) === key);
          const ok = !res.isError && !!g && !!g.meaning.trim();
          setFailedKeys((f) => {
            const next = new Set(f);
            if (ok) next.delete(key);
            else next.add(key);
            return next;
          });
          // Still failing: the full gloss opens so it can say so, with Try again.
          if (!ok && glossOpener.current) setOpenGloss({ key, block: Number(key.split(":")[1]), splitAt: splitAfterLine(glossOpener.current) });
          if (ok) setOpenGloss((o) => (o?.key === key ? null : o));
        })
        .finally(() => setGlossRetrying((r) => (r.has(key) ? new Set(Array.from(r).filter((k) => k !== key)) : r)));
    },
    [refetchAssists],
  );

  const closeGloss = useCallback((returnFocus = false) => {
    setOpenGloss(null);
    if (returnFocus) window.setTimeout(() => glossOpener.current?.focus({ preventScroll: true }), 0);
  }, []);

  const pressGloss = useCallback(
    (ann: Extract<Ann, { kind: "gloss" }>, el: HTMLElement) => {
      // A gloss that failed tries again; the label says "…" meanwhile.
      if (failedKeys.has(ann.key) || !ann.gloss.meaning.trim()) {
        glossOpener.current = el;
        retryGloss(ann.key);
        return;
      }
      // Marked words (set so, or set so by a collision) show their label on the first tap, and the full gloss on the second.
      if ((settings.hard === "marked" || forcedMarked.has(ann.key)) && !tapped.has(ann.key)) {
        setTapped((t) => new Set(t).add(ann.key));
        return;
      }
      if (openGloss?.key === ann.key) return closeGloss();
      glossOpener.current = el;
      setOpenGloss({ key: ann.key, block: ann.gloss.block, splitAt: splitAfterLine(el) });
    },
    [settings.hard, tapped, openGloss, closeGloss, forcedMarked, failedKeys, retryGloss],
  );

  // A narrower or wider window re-wraps the lines, so the gloss would no longer sit under its line.
  useEffect(() => {
    if (!openGloss) return;
    const close = () => setOpenGloss(null);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [openGloss]);

  // ---- notes ---------------------------------------------------------------------------------------------------
  const [openNote, setOpenNote] = useState<OpenNote | null>(null);
  const [litNote, setLitNote] = useState<string | null>(null);
  const litTimer = useRef<number | undefined>(undefined);
  const lightNote = useCallback((key: string | null) => {
    window.clearTimeout(litTimer.current);
    setLitNote(key);
    if (key) litTimer.current = window.setTimeout(() => setLitNote(null), 1600);
  }, []);

  // ---- plain words -----------------------------------------------------------------------------------------
  const [plain, setPlain] = useState<Record<number, PlainState>>({});
  const plainRef = useRef(plain);
  plainRef.current = plain;
  const fetchPlain = useCallback(
    async (block: number) => {
      setPlain((p) => ({ ...p, [block]: { open: true, status: "loading", parts: [] } }));
      try {
        let parts: PlainPart[];
        if (import.meta.env.DEV && fixture) {
          const { fixturePlain, fixturePlainFails } = await import("./fixture");
          await new Promise((r) => setTimeout(r, 700));
          if (fixturePlainFails()) throw new Error("fixture");
          parts = fixturePlain().parts;
        } else {
          const res = await apiRequest("POST", `/api/items/${item.id}/plain`, { block });
          parts = ((await res.json()) as { parts: PlainPart[] }).parts;
        }
        setPlain((p) => ({ ...p, [block]: { open: p[block]?.open ?? true, status: "ready", parts } }));
      } catch {
        setPlain((p) => ({ ...p, [block]: { open: p[block]?.open ?? true, status: "error", parts: [] } }));
      }
    },
    [item.id, fixture],
  );
  const togglePlain = useCallback(
    (block: number) => {
      const now = plainRef.current[block];
      if (now?.open) {
        setPlain((p) => ({ ...p, [block]: { ...now, open: false } }));
        return;
      }
      if (now && now.status === "ready") setPlain((p) => ({ ...p, [block]: { ...now, open: true } }));
      else void fetchPlain(block);
    },
    [fetchPlain],
  );
  const [trace, setTrace] = useState<{ block: number; source: string } | null>(null);

  const denseBlocks = useMemo(() => new Set(settings.on && settings.plain && data ? data.dense : []), [settings.on, settings.plain, data]);

  const annotations = useMemo(
    () => annotate({ blocks, data, settings, hidden, known, last: caret, rtl }),
    // `hidden` and `known` are new sets whenever they change.
    [blocks, data, settings, hidden, known, caret, rtl],
  );

  const recapShown = useCallback(() => onRecapShown?.(), [onRecapShown]);

  const value: AssistContextValue = {
    status,
    settings,
    setSettings,
    rtl,
    lane,
    phone,
    annotations,
    data,
    denseBlocks,
    openGloss: settings.on && settings.hard !== "off" ? openGloss : null,
    tapped,
    pressGloss,
    forcedMarked,
    setForcedMarked,
    glossFailed,
    glossRetrying,
    retryGloss,
    closeGloss,
    knowWord,
    hideItem,
    openNote,
    setOpenNote,
    litNote,
    lightNote,
    plain,
    togglePlain,
    retryPlain: (block) => void fetchPlain(block),
    trace,
    setTrace,
    recap,
    dismissRecap: () => setRecapDismissed(true),
    recapShown,
    dismissCaret,
    toast,
    showToast,
    clearToast,
    itemId: item.id,
  };

  return <AssistContext.Provider value={value}>{children}</AssistContext.Provider>;
}

export { glossKey, noteKey, plainKey };
