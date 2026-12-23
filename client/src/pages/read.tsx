import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@/components/reader/reader.css";
import { useLocation, useRoute } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { apiRequest } from "@/lib/queryClient";
import { goBack, openReader } from "@/lib/nav";
import { useEden } from "@/lib/store";
import type { Highlight, ItemSummary, SavedItem } from "@shared/schema";
import { MiniPlayer } from "@/components/reader/MiniPlayer";
import { ReaderArticle } from "@/components/reader/ReaderArticle";
import { ReaderHeader } from "@/components/reader/ReaderHeader";
import { ReaderPanel, type AskPassage, type ConnectedEntry } from "@/components/reader/ReaderPanel";
import {
  ExtractionFailed,
  NoText,
  LoadErrorState,
  MinimalBar,
  NotFoundState,
  PartialNotice,
  ReaderEnd,
  ReaderSkeleton,
} from "@/components/reader/ReaderStates";
import { ReaderTopBar, type PanelTab } from "@/components/reader/ReaderTopBar";
import {
  PassagePopover,
  SelectionBar,
  SelectionToolbar,
  type PassageTarget,
} from "@/components/reader/SelectionTools";
import {
  blockElement,
  lastVisibleWord,
  bodyWords,
  focusQuietly,
  isArabicItem,
  isParagraph,
  isSpeakable,
  keepRanges,
  listenMinutes,
  paragraphCount,
  paragraphNumber,
  readingMinutes,
  readSelection,
  scrollBlockToThird,
  scrollPageTo,
  sortHighlights,
  speakableWordsFrom,
  speechLang,
  type BlockRange,
  type SelectionInfo,
} from "@/components/reader/lib";
import { cancelDelete, commitDelete, holdDelete } from "@/components/reader/pendingDelete";
import { AssistProvider, useAssist } from "@/components/reader/assist/AssistProvider";
import { AssistToast, Legend, NoteOverlay } from "@/components/reader/assist/parts";
import { saveLastWord } from "@/components/reader/assist/store";
import { useAsk } from "@/components/reader/useAsk";
import { useSpeech } from "@/components/reader/useSpeech";

const STRINGS = {
  linkCopied: "Link copied",
  removed: "Passage removed",
  removeFailed: "Couldn't remove that passage.",
  undo: "Undo",
  deleted: "Save deleted",
  keepFailed: "Couldn't keep that passage.",
  noteFailed: "Couldn't save the note.",
  tryAgain: "Try again",
  noArabicVoice: "No Arabic voice",
  noVoice: "No voice",
  markedRead: "Marked as read",
  backAtTop: "Back at the top",
  panelName: "Kept, connected and ask",
  panelDescription: "Kept passages, connected saves and questions for this article.",
  listening: "Listening",
  paused: "Paused",
  stopped: "Stopped",
} as const;

/** What the reader changes on a save; each is also a field of the library list, so the list can follow without a refetch. */
type ReaderPatch = Partial<Pick<SavedItem, "highlights" | "lastBlock" | "readingProgress" | "isRead">>;

/** After a saved change: the open copy of the save and its row in the library list both take it, in place. */
function writeThrough(queryClient: QueryClient, id: string, updates: ReaderPatch) {
  queryClient.setQueryData<SavedItem>(["/api/items", id], (old) => (old ? { ...old, ...updates } : old));
  queryClient.setQueryData<ItemSummary[]>(["/api/items"], (old) =>
    old?.map((row) => (row.id === id ? { ...row, ...updates } : row)),
  );
}

/** The scroll of the page has to move this far from where reading resumed before it counts as the person's. */
const USER_SCROLL_PX = 40;

/** The desktop side panel is 400 px wide. */
const PANEL_WIDTH = 400;
/** Under this width the panel opens as a bottom sheet, as on the phone, instead of squeezing the text. */
const PANEL_MIN_VIEWPORT = 1100;
const PARTIAL_WORDS = 250;
/** How long a toast with Undo (or Try again) stays up. */
const ACTION_TOAST_MS = 10000;
/** Past this share of the article, pressing Next counts it as read. */
const READ_PAST = 0.9;

function useMinWidth(px: number): boolean {
  const query = `(min-width: ${px}px)`;
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

export default function ReadPage() {
  const [, params] = useRoute("/read/:id");
  const id = params?.id ?? "";
  const [, setLocation] = useLocation();
  const isPhone = useIsMobile();
  const reduceMotion = useReducedMotion();

  const { data: item, isLoading, error, refetch } = useQuery<SavedItem>({
    queryKey: ["/api/items", id],
    enabled: id !== "",
  });

  const back = () => goBack(setLocation);

  if (isLoading) {
    return (
      <div className="reader-page min-h-screen bg-background text-foreground">
        <MinimalBar isPhone={isPhone} onBack={back} />
        <ReaderSkeleton />
      </div>
    );
  }

  if (error || !item) {
    const notFound = error instanceof Error && error.message.startsWith("404");
    return (
      <div className="reader-page min-h-screen bg-background text-foreground">
        <MinimalBar isPhone={isPhone} onBack={back} />
        <motion.main
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {notFound ? (
            <NotFoundState onBack={back} />
          ) : (
            <LoadErrorState onRetry={() => refetch()} onBack={back} />
          )}
        </motion.main>
      </div>
    );
  }

  return <ReaderView key={item.id} item={item} isPhone={isPhone} />;
}

interface ReaderViewProps {
  item: SavedItem;
  isPhone: boolean;
}

/** Claude's help (glosses, notes, plain words, recap) lives in a provider around the reader proper. */
function ReaderView({ item, isPhone }: ReaderViewProps) {
  const blocks = useMemo(() => item.blocks ?? [], [item.blocks]);
  const wide = useMinWidth(PANEL_MIN_VIEWPORT);
  // Put the resumed paragraph back where it was once the recap has opened above it.
  const afterRecap = useRef<(() => void) | null>(null);
  return (
    <AssistProvider
      item={item}
      blocks={blocks}
      rtl={isArabicItem(item)}
      lane={wide && !isPhone}
      phone={isPhone}
      onRecapShown={() => afterRecap.current?.()}
    >
      <ReaderViewInner item={item} isPhone={isPhone} afterRecap={afterRecap} />
    </AssistProvider>
  );
}

function ReaderViewInner({ item, isPhone, afterRecap }: ReaderViewProps & { afterRecap: React.MutableRefObject<(() => void) | null> }) {
  const assist = useAssist();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const reduceMotion = useReducedMotion();
  const { items, setItems } = useEden();
  const wide = useMinWidth(PANEL_MIN_VIEWPORT);
  // The panel is a side panel only where there is room for it beside the text.
  const sheetMode = isPhone || !wide;

  const blocks = useMemo(() => item.blocks ?? [], [item.blocks]);
  const hasText = blocks.length > 0;
  const rtl = isArabicItem(item);
  const articleLang = rtl ? "ar" : item.lang || "en";
  const coarse = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches,
    [],
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const deletingRef = useRef(false);
  const speech = useSpeech({ blocks, lang: speechLang(item) });

  // ---- saving changes to this item ------------------------------------------------------------
  // One PATCH, then the cached item and its row in the list are updated in place: nothing is downloaded
  // again after a change, not the article's text and not the list. The server merges the patch into the stored item.
  const patchItem = useCallback(
    (updates: ReaderPatch): Promise<void> =>
      apiRequest("PATCH", `/api/items/${item.id}`, updates).then(() => {
        if (!deletingRef.current) writeThrough(queryClient, item.id, updates);
      }),
    [item.id, queryClient],
  );

  // ---- page chrome ------------------------------------------------------------------------------
  useEffect(() => {
    const previous = document.title;
    document.title = `${item.title} · Orchard`;
    return () => {
      document.title = previous;
    };
  }, [item.title]);

  // Focus and scrolling into view keep clear of the bar above and the player below.
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.scrollPadding;
    html.style.scrollPadding = "64px 0 96px";
    return () => {
      html.style.scrollPadding = previous;
    };
  }, []);

  // The bar shows the article's title once the title on the page has scrolled out of sight.
  const [showTitle, setShowTitle] = useState(false);
  useEffect(() => {
    const title = document.querySelector('[data-testid="text-reader-title"]');
    if (!title) return;
    const observer = new IntersectionObserver(([entry]) => setShowTitle(!entry.isIntersecting && entry.boundingClientRect.top < 0), {
      rootMargin: "-48px 0px 0px 0px",
    });
    observer.observe(title);
    return () => observer.disconnect();
  }, [hasText]);

  // The side panel starts under the bar, whatever height the bar has.
  const barRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = barRef.current;
    const root = rootRef.current;
    if (!bar || !root) return;
    const set = () => root.style.setProperty("--reader-bar-h", `${bar.getBoundingClientRect().height}px`);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  // ---- kept passages -------------------------------------------------------------------------
  const [highlights, setHighlights] = useState<Highlight[]>(item.highlights ?? []);
  const hlRef = useRef(highlights);
  const patchChain = useRef<Promise<unknown>>(Promise.resolve());
  const articleRef = useRef<HTMLElement>(null);

  const persist = useCallback(
    (next: Highlight[], failure: { title: string; retry: () => void }) => {
      const previous = hlRef.current;
      hlRef.current = next;
      setHighlights(next);
      const run = patchChain.current.then(() => patchItem({ highlights: next }));
      patchChain.current = run.then(
        () => undefined,
        () => undefined,
      );
      run.catch(() => {
        if (hlRef.current === next) {
          hlRef.current = previous;
          setHighlights(previous);
        }
        toast({
          variant: "destructive",
          title: failure.title,
          duration: ACTION_TOAST_MS,
          action: (
            <ToastAction altText={STRINGS.tryAgain} onClick={failure.retry} data-testid="button-toast-retry">
              {STRINGS.tryAgain}
            </ToastAction>
          ),
        });
      });
    },
    [patchItem],
  );

  const markElement = (highlightId: string) =>
    document.querySelector<HTMLElement>(`[data-highlight-id="${highlightId}"]`);
  const focusMarkSoon = (highlightId: string) =>
    window.setTimeout(() => focusQuietly(markElement(highlightId)), 60);

  const keep = useCallback(
    (ranges: BlockRange[]): Highlight[] => {
      const { next, kept } = keepRanges(blocks, hlRef.current, ranges);
      persist(next, { title: STRINGS.keepFailed, retry: () => keep(ranges) });
      return kept;
    },
    [blocks, persist],
  );

  const [passage, setPassage] = useState<PassageTarget | null>(null);
  // The kept passages as they were before Note kept one; Esc on an empty note puts them back.
  const noteSnapshot = useRef<Highlight[] | null>(null);

  const saveNote = useCallback(
    (highlightId: string, note: string) => {
      noteSnapshot.current = null;
      const next = hlRef.current.map((h) => {
        if (h.id !== highlightId) return h;
        const { note: _old, ...rest } = h;
        return note ? { ...rest, note } : rest;
      });
      persist(next, { title: STRINGS.noteFailed, retry: () => saveNote(highlightId, note) });
      setPassage(null);
      focusMarkSoon(highlightId);
    },
    [persist],
  );

  const restoreKept = useCallback(
    (to: Highlight[]) => {
      persist(to, { title: STRINGS.removeFailed, retry: () => restoreKept(to) });
    },
    [persist],
  );

  const cancelNote = (highlightId: string, draft: string, restoreFocus = true) => {
    const before = noteSnapshot.current;
    noteSnapshot.current = null;
    const held = hlRef.current.find((h) => h.id === highlightId);
    setPassage(null);
    // Note kept the passage first. Leaving the note empty takes that back; text already typed is kept.
    if (before && !draft.trim() && !held?.note) restoreKept(before);
    if (restoreFocus) window.setTimeout(() => focusQuietly(articleRef.current), 60);
  };

  const removeHighlight = useCallback(
    (highlight: Highlight) => {
      const next = hlRef.current.filter((h) => h.id !== highlight.id);
      persist(next, { title: STRINGS.removeFailed, retry: () => removeHighlight(highlight) });
      setPassage(null);
      window.setTimeout(() => focusQuietly(articleRef.current), 60);
      toast({
        title: STRINGS.removed,
        duration: ACTION_TOAST_MS,
        action: (
          <ToastAction
            altText={STRINGS.undo}
            // Undo puts back only this passage, whatever was kept or noted since.
            onClick={() =>
              persist(sortHighlights([...hlRef.current.filter((h) => h.id !== highlight.id), highlight]), {
                title: STRINGS.keepFailed,
                retry: () => removeHighlight(highlight),
              })
            }
            data-testid="button-toast-undo-remove"
          >
            {STRINGS.undo}
          </ToastAction>
        ),
      });
    },
    [persist],
  );

  // ---- panel ----------------------------------------------------------------------------------
  const [panelTab, setPanelTab] = useState<PanelTab | null>(null);
  const [askPassage, setAskPassage] = useState<AskPassage | null>(null);
  const [focusAsk, setFocusAsk] = useState(false);
  // The Ask thread lives here, so it survives the panel closing and the phone sheet swapping in.
  const ask = useAsk(item.id);
  const keptRef = useRef<HTMLButtonElement>(null);
  const askRef = useRef<HTMLButtonElement>(null);
  const listenRef = useRef<HTMLButtonElement>(null);
  const panelOpen = panelTab !== null;
  const panelTabRef = useRef(panelTab);
  panelTabRef.current = panelTab;

  // Closing the panel lets go of the passage it was asking about.
  useEffect(() => {
    if (panelTab === null) setAskPassage(null);
  }, [panelTab]);

  const openAsk = useCallback((asked: AskPassage | null) => {
    setAskPassage(asked);
    setFocusAsk(true);
    setPanelTab("ask");
  }, []);

  const toggleTab = (tab: PanelTab) => {
    setFocusAsk(false);
    if (panelTab !== tab && tab === "ask") setAskPassage(null);
    setPanelTab(panelTab === tab ? null : tab);
  };

  const closePanel = useCallback(() => {
    const toggle = panelTabRef.current === "ask" ? askRef.current ?? keptRef.current : keptRef.current;
    setPanelTab(null);
    setFocusAsk(false);
    window.setTimeout(() => focusQuietly(toggle), 0);
  }, []);

  // Panel open: focus goes to its active tab (unless Ask was opened to type a question).
  useEffect(() => {
    if (panelTab === null || focusAsk) return;
    const handle = window.setTimeout(() => {
      document.querySelector<HTMLElement>('[data-testid="panel-reader"] [role="tab"][data-state="active"]')?.focus({ preventScroll: true });
    }, 50);
    return () => window.clearTimeout(handle);
  }, [panelTab === null, focusAsk]); // eslint-disable-line react-hooks/exhaustive-deps

  const connected: ConnectedEntry[] = useMemo(() => {
    return items
      .filter(
        (other) =>
          other.id !== item.id &&
          (item.connections.includes(other.id) ||
            other.connections.includes(item.id) ||
            other.tags.some((tag) => item.tags.includes(tag))),
      )
      .sort((a, b) => b.savedAt - a.savedAt)
      .slice(0, 5)
      .map((other) => {
        const shared = other.tags.find((tag) => item.tags.includes(tag));
        const stored = item.connectionReasons?.[other.id] ?? other.connectionReasons?.[item.id];
        return { item: other, reason: stored ?? (shared ? `Shares #${shared}` : "") };
      });
  }, [items, item]);

  // ---- reading position and progress ----------------------------------------------------------
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const currentBlockRef = useRef(Math.max(0, item.lastBlock ?? 0));
  const resumedRef = useRef(false);
  // The place is saved only after the person has moved the page themselves, never from the page settling.
  const userScrolled = useRef(false);
  const savedBlockRef = useRef(item.lastBlock ?? 0);
  const savedPctRef = useRef(Math.round(item.readingProgress ?? 0));
  const [isRead, setIsReadState] = useState(item.isRead);
  const isReadRef = useRef(isRead);

  // The app saves the paragraph; the last word of it that was on screen is kept beside it, in this browser, for the last-read mark.
  const rememberWord = useCallback(
    (block: number) => {
      const el = blockElement(block);
      const text = blocks[block]?.text;
      if (!el || text === undefined) return;
      const word = lastVisibleWord(el, text);
      if (word !== null) saveLastWord(item.id, { block, word });
    },
    [blocks, item.id],
  );
  const rememberWordRef = useRef(rememberWord);
  rememberWordRef.current = rememberWord;

  const flush = useCallback(() => {
    if (!resumedRef.current || !hasText || !userScrolled.current || deletingRef.current) return;
    const block = currentBlockRef.current;
    rememberWord(block);
    const pct = isReadRef.current ? 100 : Math.round(progressRef.current * 100);
    if (block === savedBlockRef.current && pct === savedPctRef.current) return;
    savedBlockRef.current = block;
    savedPctRef.current = pct;
    patchItem({ lastBlock: block, readingProgress: pct }).catch(() => undefined);
  }, [hasText, patchItem, rememberWord]);
  const flushRef = useRef(flush);
  flushRef.current = flush;
  const saveTimer = useRef<number | undefined>(undefined);

  const scheduleSave = useCallback(() => {
    if (!userScrolled.current) return;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => flushRef.current(), 1500);
  }, []);

  // Resume where the person stopped; silent, no toast. Near the end or already read: top.
  const restY = useRef(0);
  const dismissCaretRef = useRef(() => {});
  dismissCaretRef.current = () => assist?.dismissCaret();
  afterRecap.current = () => {
    const last = item.lastBlock ?? 0;
    if (!userScrolled.current && last > 0) {
      scrollBlockToThird(last, false);
      restY.current = window.scrollY;
    }
  };
  useEffect(() => {
    let alive = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    const last = item.lastBlock ?? 0;
    const resume = hasText && last > 0 && last < blocks.length - 2 && !item.isRead;
    if (resume) scrollBlockToThird(last, false);
    // Opened at the top (near the end, or already read): Listen and the saved place start from the top too.
    else currentBlockRef.current = 0;
    restY.current = window.scrollY;
    resumedRef.current = true;
    // Only the page itself moving counts: a key or wheel turn inside the panel, or Tab, moves nothing.
    // Programmatic moves (listening, jumping, starting from the top) mark the place themselves.
    const onScroll = () => {
      if (Math.abs(window.scrollY - restY.current) > USER_SCROLL_PX) {
        userScrolled.current = true;
        dismissCaretRef.current();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // Fonts arriving late move the text; put the place back if nobody has scrolled yet.
    document.fonts?.ready.then(() => {
      if (!alive || !resume || userScrolled.current) return;
      scrollBlockToThird(last, false);
      restY.current = window.scrollY;
    });
    return () => {
      alive = false;
      window.removeEventListener("scroll", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Which paragraph is in view: a thin band a third of the way down.
  useEffect(() => {
    if (!hasText) return;
    const inBand = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.block);
          if (entry.isIntersecting) inBand.add(index);
          else inBand.delete(index);
        }
        if (inBand.size > 0) {
          currentBlockRef.current = Math.min(...Array.from(inBand));
          scheduleSave();
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    articleRef.current?.querySelectorAll("[data-block]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [hasText, blocks, scheduleSave]);

  // Save on leaving: unmount and page hide.
  useEffect(() => {
    const onHide = () => {
      if (!resumedRef.current || !hasText || !userScrolled.current || deletingRef.current) return;
      const block = currentBlockRef.current;
      rememberWordRef.current(block);
      const pct = isReadRef.current ? 100 : Math.round(progressRef.current * 100);
      if (block === savedBlockRef.current && pct === savedPctRef.current) return;
      savedBlockRef.current = block;
      savedPctRef.current = pct;
      fetch(`/api/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        keepalive: true,
        body: JSON.stringify({ lastBlock: block, readingProgress: pct }),
      }).catch(() => undefined);
    };
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      window.clearTimeout(saveTimer.current);
      flushRef.current();
    };
  }, [hasText, item.id]);

  // ---- scroll: progress hairline and "Back to paragraph" --------------------------------------
  const [voiceOffscreen, setVoiceOffscreen] = useState(false);
  const speakingRef = useRef<number | null>(null);
  speakingRef.current = speech.current;

  const measure = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressRef.current = value;
    setProgress(value);
    const speaking = speakingRef.current;
    if (speaking === null) {
      setVoiceOffscreen(false);
    } else {
      const el = blockElement(speaking);
      if (el) {
        const rect = el.getBoundingClientRect();
        setVoiceOffscreen(rect.bottom < 0 || rect.top > window.innerHeight);
      }
    }
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        measure();
        scheduleSave();
      });
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [measure, scheduleSave]);

  // ---- listening ------------------------------------------------------------------------------
  const previousSpeaking = useRef<number | null>(null);
  useEffect(() => {
    const previous = previousSpeaking.current;
    previousSpeaking.current = speech.current;
    if (speech.current === null) {
      setVoiceOffscreen(false);
      return;
    }
    // Listening moves the place, so the place is worth saving.
    userScrolled.current = true;
    // Follow the voice only while the person is still looking at the paragraph it just left.
    if (previous !== null && previous !== speech.current) {
      const el = blockElement(previous);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) scrollBlockToThird(speech.current, !reduceMotion);
      }
    }
    requestAnimationFrame(measure);
  }, [speech.current]); // eslint-disable-line react-hooks/exhaustive-deps

  // The live region says what the voice is doing, not which paragraph it is on.
  const [announcement, setAnnouncement] = useState("");
  const previousStatus = useRef(speech.status);
  useEffect(() => {
    const before = previousStatus.current;
    previousStatus.current = speech.status;
    if (before === speech.status) return;
    setAnnouncement(
      speech.status === "speaking" ? STRINGS.listening : speech.status === "paused" ? STRINGS.paused : STRINGS.stopped,
    );
  }, [speech.status]);

  const onListen = () => {
    if (speech.status === "idle") speech.start(currentBlockRef.current);
    else if (speech.status === "speaking") speech.pause();
    else speech.resume();
  };

  const onStopListening = () => {
    speech.stop();
    window.setTimeout(() => focusQuietly(listenRef.current), 80);
  };

  const noVoiceLabel = speech.noVoice ? (speechLang(item) === "ar" ? STRINGS.noArabicVoice : STRINGS.noVoice) : null;
  const listenMin = listenMinutes(speakableWordsFrom(blocks, 0), speech.rate);
  const totalParagraphs = paragraphCount(blocks);
  const current = speech.current;
  const canPrevious = current !== null && blocks.slice(0, current).some(isSpeakable);
  const canNext = current !== null && blocks.slice(current + 1).some(isSpeakable);
  const playerVisible = hasText && speech.status !== "idle";

  // ---- selection ------------------------------------------------------------------------------
  const [selection, setSelection] = useState<SelectionInfo | null>(null);
  const [touchSelection, setTouchSelection] = useState<SelectionInfo | null>(null);
  const [flashId, setFlashId] = useState<string | null>(null);

  useEffect(() => {
    if (!hasText || coarse) return;
    const read = (e: Event) => {
      const target = e.target as Element | null;
      if (target?.closest?.('[data-testid="toolbar-selection"], [data-testid="popover-passage"]')) return;
      window.setTimeout(() => {
        const info = readSelection(articleRef.current, blocks);
        setSelection(info);
        if (info) setPassage(null);
      }, 0);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.shiftKey || e.key === "Shift") read(e);
    };
    document.addEventListener("mouseup", read);
    document.addEventListener("keyup", onKeyUp);
    return () => {
      document.removeEventListener("mouseup", read);
      document.removeEventListener("keyup", onKeyUp);
    };
  }, [hasText, coarse, blocks]);

  useEffect(() => {
    if (!hasText || !coarse) return;
    let timer = 0;
    const onChange = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setTouchSelection(readSelection(articleRef.current, blocks)), 150);
    };
    document.addEventListener("selectionchange", onChange);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("selectionchange", onChange);
    };
  }, [hasText, coarse, blocks]);

  // The tools float at the selection; moving the page moves the text out from under them. A note being
  // typed stays: the page may move under it, but the words are not lost.
  const closesOnScroll = selection !== null || (passage !== null && passage.mode !== "note");
  useEffect(() => {
    if (!closesOnScroll) return;
    const close = () => {
      setSelection(null);
      setPassage((p) => (p && p.mode === "note" ? p : null));
    };
    window.addEventListener("scroll", close, { passive: true, once: true });
    return () => window.removeEventListener("scroll", close);
  }, [closesOnScroll]);

  const clearSelection = () => {
    window.getSelection()?.removeAllRanges();
    setSelection(null);
    setTouchSelection(null);
  };

  const onKeepSelection = (info: SelectionInfo) => {
    const kept = keep(info.ranges);
    clearSelection();
    if (kept[0] && !coarse) focusMarkSoon(kept[0].id);
  };

  const onNoteSelection = (info: SelectionInfo) => {
    const before = hlRef.current;
    const kept = keep(info.ranges);
    clearSelection();
    if (kept[0]) {
      noteSnapshot.current = before;
      setPassage({ id: kept[0].id, rect: info.rect, mode: "note" });
    }
  };

  const onAskSelection = (info: SelectionInfo) => {
    openAsk({ text: info.text, ranges: info.ranges });
    clearSelection();
  };

  const onCopySelection = (info: SelectionInfo) => {
    navigator.clipboard?.writeText(info.text).catch(() => undefined);
    clearSelection();
  };

  const passageHighlight = passage ? highlights.find((h) => h.id === passage.id) ?? null : null;
  useEffect(() => {
    if (passage && !passageHighlight) setPassage(null);
  }, [passage, passageHighlight]);

  const onMarkOpen = (highlightId: string, el: HTMLElement) => {
    setSelection(null);
    noteSnapshot.current = null;
    setPassage({ id: highlightId, rect: el.getBoundingClientRect(), mode: "menu" });
  };

  const closePassage = (restoreFocus: boolean) => {
    const closing = passage?.id;
    noteSnapshot.current = null;
    setPassage(null);
    if (restoreFocus && closing) window.setTimeout(() => focusQuietly(markElement(closing)), 60);
  };

  const closeToolbar = (restoreFocus: boolean) => {
    setSelection(null);
    if (restoreFocus) window.setTimeout(() => focusQuietly(articleRef.current), 60);
  };

  const jumpToHighlight = (highlight: Highlight) => {
    if (sheetMode) setPanelTab(null);
    userScrolled.current = true;
    blockElement(highlight.block)?.scrollIntoView({ block: "center", behavior: reduceMotion ? "instant" : "smooth" });
    setFlashId(highlight.id);
    window.setTimeout(() => setFlashId(null), reduceMotion ? 1100 : 700);
  };

  // The passage the Ask tab holds stays underlined in the text while the tab is showing.
  const askedRanges = useMemo(
    () => (panelTab === "ask" && askPassage ? askPassage.ranges : []),
    [panelTab, askPassage],
  );

  // On the phone the sheet covers the lower part of the screen: bring the passage being asked about
  // into the strip of text above it, so the reader can see what they are asking about.
  useEffect(() => {
    if (!sheetMode || panelTab !== "ask" || !askPassage) return;
    const timer = window.setTimeout(() => {
      const marks = document.querySelectorAll<HTMLElement>('[data-testid="text-asked-passage"]');
      const sheet = document.querySelector<HTMLElement>('[data-testid="sheet-reader"]');
      if (!marks.length || !sheet) return;
      const first = marks[0].getBoundingClientRect();
      const last = marks[marks.length - 1].getBoundingClientRect();
      const visibleTop = 72; // under the top bar
      const visibleBottom = sheet.getBoundingClientRect().top - 16;
      if (first.top >= visibleTop && last.bottom <= visibleBottom) return;
      // A passage taller than the strip shows its end, the part nearest the question.
      const by = last.bottom - first.top > visibleBottom - visibleTop ? last.bottom - visibleBottom : first.top - visibleTop - Math.max(0, (visibleBottom - visibleTop - (last.bottom - first.top)) / 2);
      userScrolled.current = true;
      window.scrollBy({ top: by, behavior: reduceMotion ? "instant" : "smooth" });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [sheetMode, panelTab, askPassage, reduceMotion]);

  // ---- actions ---------------------------------------------------------------------------------
  const setRead = (value: boolean, restorePct?: number) => {
    isReadRef.current = value;
    setIsReadState(value);
    patchItem(
      value
        ? { isRead: true, readingProgress: 100 }
        : { isRead: false, ...(restorePct !== undefined ? { readingProgress: restorePct } : {}) },
    ).catch(() => undefined);
    savedPctRef.current = value ? 100 : restorePct ?? savedPctRef.current;
  };

  const markReadWithUndo = () => {
    const previousPct = Math.round(progressRef.current * 100);
    setRead(true);
    toast({
      title: STRINGS.markedRead,
      duration: ACTION_TOAST_MS,
      action: (
        <ToastAction altText={STRINGS.undo} onClick={() => setRead(false, previousPct)} data-testid="button-toast-undo-read">
          {STRINGS.undo}
        </ToastAction>
      ),
    });
  };

  const startFromTop = () => {
    const previousBlock = currentBlockRef.current;
    const previousPct = Math.round(progressRef.current * 100);
    userScrolled.current = true;
    scrollPageTo(0, !reduceMotion);
    currentBlockRef.current = 0;
    savedBlockRef.current = 0;
    savedPctRef.current = 0;
    patchItem({ lastBlock: 0, readingProgress: 0 }).catch(() => undefined);
    if (previousBlock === 0) return;
    toast({
      title: STRINGS.backAtTop,
      duration: ACTION_TOAST_MS,
      action: (
        <ToastAction
          altText={STRINGS.undo}
          onClick={() => {
            currentBlockRef.current = previousBlock;
            savedBlockRef.current = previousBlock;
            savedPctRef.current = previousPct;
            scrollBlockToThird(previousBlock, !reduceMotion);
            patchItem({ lastBlock: previousBlock, readingProgress: previousPct }).catch(() => undefined);
          }}
          data-testid="button-toast-undo-top"
        >
          {STRINGS.undo}
        </ToastAction>
      ),
    });
  };

  // "Keep this paragraph": the keyboard's way to keep text, since the page has no caret to select with.
  const menuFocus = useRef<(() => void) | null>(null);
  const keepParagraph = () => {
    const at = (from: number, step: 1 | -1): number => {
      for (let i = from; i >= 0 && i < blocks.length; i += step) if (isParagraph(blocks[i])) return i;
      return -1;
    };
    let index = at(currentBlockRef.current, 1);
    if (index < 0) index = at(currentBlockRef.current, -1);
    if (index < 0) return;
    const kept = keep([{ block: index, start: 0, end: blocks[index].text.length }]);
    if (kept[0]) menuFocus.current = () => focusMarkSoon(kept[0].id);
  };

  const openOriginal = () => window.open(item.url, "_blank", "noopener,noreferrer");

  const copyLink = () => {
    navigator.clipboard?.writeText(item.url).catch(() => undefined);
    toast({ title: STRINGS.linkCopied });
  };

  const deleteSave = () => {
    const snapshot = queryClient.getQueryData<ItemSummary[]>(["/api/items"]) ?? items;
    const row = snapshot.find((other) => other.id === item.id);
    deletingRef.current = true;
    window.clearTimeout(saveTimer.current);
    setItems(snapshot.filter((other) => other.id !== item.id));
    // The server hears about it when the toast closes without Undo (or the page is hidden), never before.
    holdDelete(item.id);
    toast({
      title: STRINGS.deleted,
      duration: ACTION_TOAST_MS,
      onOpenChange: (open) => {
        if (!open) commitDelete(item.id);
      },
      action: (
        <ToastAction
          altText={STRINGS.undo}
          onClick={() => {
            // Once the delete has been sent there is nothing to undo (the toast is still fading out).
            if (!cancelDelete(item.id)) return;
            // Only this save comes back; the list is otherwise as it is now.
            if (row) {
              queryClient.setQueryData<ItemSummary[]>(["/api/items"], (old) =>
                !old || old.some((other) => other.id === row.id)
                  ? old
                  : [...old, row].sort((a, b) => b.savedAt - a.savedAt),
              );
            }
            openReader(setLocation, item.id);
          }}
          data-testid="button-toast-undo-delete"
        >
          {STRINGS.undo}
        </ToastAction>
      ),
    });
    setLocation("/", { replace: true });
  };

  // The next save to read: the newest unread one that has text and is not this one.
  const unreadOthers = useMemo(
    () =>
      items
        .filter((other) => other.id !== item.id && !other.isRead && other.blockCount > 0)
        .sort((a, b) => b.savedAt - a.savedAt),
    [items, item.id],
  );
  const nextItem = unreadOthers[0] ?? null;

  const goNext = (nextId: string) => {
    // Reading to the end and pressing Next is finishing: it counts as read, and Undo is there.
    if (!isReadRef.current && progressRef.current >= READ_PAST) {
      const previousPct = Math.round(progressRef.current * 100);
      const id = item.id;
      isReadRef.current = true;
      savedPctRef.current = 100;
      patchItem({ isRead: true, readingProgress: 100 }).catch(() => undefined);
      toast({
        title: STRINGS.markedRead,
        duration: ACTION_TOAST_MS,
        action: (
          <ToastAction
            altText={STRINGS.undo}
            onClick={() => {
              const undone: ReaderPatch = { isRead: false, readingProgress: previousPct };
              apiRequest("PATCH", `/api/items/${id}`, undone)
                .then(() => writeThrough(queryClient, id, undone))
                .catch(() => undefined);
            }}
            data-testid="button-toast-undo-read"
          >
            {STRINGS.undo}
          </ToastAction>
        ),
      });
    }
    openReader(setLocation, nextId);
  };

  const words = bodyWords(blocks);
  const partial = hasText && !item.whole && words < PARTIAL_WORDS;
  const minutes = hasText ? `${readingMinutes(blocks)} min read` : null;
  const firstParagraph = blocks.find(isParagraph)?.text;

  // The panel keeps showing what it showed while it slides away, instead of emptying first.
  const shownTab = useRef<PanelTab>("kept");
  const shownAsk = useRef<AskPassage | null>(null);
  if (panelTab) {
    shownTab.current = panelTab;
    shownAsk.current = askPassage;
  }
  const panelNode = (
    <ReaderPanel
      item={item}
      blocks={blocks}
      highlights={highlights}
      connected={connected}
      tab={panelTab ?? shownTab.current}
      variant={sheetMode ? "sheet" : "panel"}
      askPassage={panelTab ? askPassage : shownAsk.current}
      focusAsk={focusAsk}
      ask={ask}
      keptCount={highlights.length}
      onTabChange={(tab) => {
        setFocusAsk(false);
        setPanelTab(tab);
      }}
      onJump={jumpToHighlight}
      onOpenItem={(otherId) => openReader(setLocation, otherId)}
      onClearPassage={() => setAskPassage(null)}
      onClose={closePanel}
    />
  );

  return (
    <div ref={rootRef} className="reader-page min-h-screen bg-background text-foreground">
      <ReaderTopBar
        ref={barRef}
        item={item}
        hasText={hasText}
        isPhone={isPhone}
        isRead={isRead}
        progress={progress}
        rtl={rtl}
        listenMinutes={listenMin}
        speechStatus={speech.status}
        noVoiceLabel={noVoiceLabel}
        keptCount={highlights.length}
        panelTab={panelTab}
        keptRef={keptRef}
        askRef={askRef}
        listenRef={listenRef}
        showTitle={showTitle}
        onBack={() => goBack(setLocation)}
        onListen={onListen}
        onToggleKept={() => toggleTab("kept")}
        onToggleAsk={() => toggleTab("ask")}
        onOpenOriginal={openOriginal}
        onCopyLink={copyLink}
        onMarkRead={markReadWithUndo}
        onStartTop={startFromTop}
        onDelete={deleteSave}
        onAskArticle={() => openAsk(null)}
        onKeepParagraph={keepParagraph}
        onMenuCloseFocus={(e) => {
          const move = menuFocus.current;
          if (!move) return;
          e.preventDefault();
          menuFocus.current = null;
          move();
        }}
      />

      {/* The column moves by transform, not by padding, so opening the panel does not reflow the text. */}
      <div
        className="transition-transform duration-300 motion-reduce:transition-none"
        style={{ transform: panelOpen && !sheetMode ? `translateX(-${PANEL_WIDTH / 2}px)` : undefined }}
      >
        <motion.main
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          // With the phone sheet open, the end of the article can still be scrolled up above it.
          className={`reader-main${assist?.lane ? " has-lane" : ""}${rtl ? " is-rtl" : ""} ${sheetMode && panelOpen ? "pb-[calc(50dvh+2.5rem)]" : "pb-40"}`}
          data-testid="page-reader"
        >
          <Legend />
          <ReaderHeader item={item} rtl={rtl} isPhone={isPhone} minutes={minutes} firstParagraph={firstParagraph} />

          {hasText ? (
            <>
              <ReaderArticle
                ref={articleRef}
                blocks={blocks}
                highlights={highlights}
                rtl={rtl}
                lang={articleLang}
                speaking={current}
                flashId={flashId}
                asked={askedRanges}
                onMarkOpen={onMarkOpen}
              />
              {partial && <PartialNotice onOpenOriginal={openOriginal} />}
              <ReaderEnd
                rtl={rtl}
                isRead={isRead}
                keptCount={highlights.length}
                connectedCount={connected.length}
                next={nextItem}
                unreadLeft={unreadOthers.length}
                onOpenTab={(tab) => {
                  setFocusAsk(false);
                  setPanelTab(tab);
                }}
                onToggleRead={() => setRead(!isRead)}
                onNext={goNext}
                onBack={() => goBack(setLocation)}
              />
            </>
          ) : (
            item.kind && item.kind !== "article" ? <NoText item={item} onOpenOriginal={openOriginal} /> : <ExtractionFailed item={item} onOpenOriginal={openOriginal} />
          )}
        </motion.main>
      </div>

      {hasText && !sheetMode && (
        <AnimatePresence>
          {panelOpen && (
            <motion.aside
              initial={reduceMotion ? false : { opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: "100%" }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", damping: 25, stiffness: 200 }}
              style={{ width: PANEL_WIDTH }}
              className="fixed right-0 bottom-0 top-[var(--reader-bar-h)] z-10 glass border-l border-border/30 flex flex-col"
              aria-label={STRINGS.panelName}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  closePanel();
                }
              }}
              data-testid="panel-reader-desktop"
            >
              {panelNode}
            </motion.aside>
          )}
        </AnimatePresence>
      )}

      {hasText && sheetMode && (
        // Not modal: the article stays readable and scrollable above the sheet while the reader asks about it.
        // Escape and the close button close it; a tap on the article does not.
        <Sheet open={panelOpen} onOpenChange={(open) => !open && closePanel()} modal={false}>
          <SheetContent
            side="bottom"
            // One height for every tab and every state, so the tab bar never moves under the thumb.
            className="h-[50dvh] p-0 rounded-t-2xl"
            onInteractOutside={(event) => event.preventDefault()}
            data-testid="sheet-reader"
          >
            <SheetTitle className="sr-only">{STRINGS.panelName}</SheetTitle>
            <SheetDescription className="sr-only">{STRINGS.panelDescription}</SheetDescription>
            {/* On a tablet the sheet spans the screen; its contents keep a reading width, centred. */}
            <div className="mx-auto flex h-full w-full max-w-2xl min-h-0 flex-col">{panelNode}</div>
          </SheetContent>
        </Sheet>
      )}

      {hasText && (
        <MiniPlayer
          visible={playerVisible && !(sheetMode && panelOpen)}
          isPhone={isPhone}
          status={speech.status}
          paragraph={current === null ? 1 : paragraphNumber(blocks, current)}
          paragraphs={totalParagraphs}
          minutesLeft={listenMinutes(speakableWordsFrom(blocks, current ?? 0), speech.rate)}
          rate={speech.rate}
          canPrevious={canPrevious}
          canNext={canNext}
          voiceOffscreen={voiceOffscreen}
          panelOpen={panelOpen && !sheetMode}
          onToggle={onListen}
          onPrevious={speech.previous}
          onNext={speech.next}
          onSpeed={speech.setRate}
          onStop={onStopListening}
          onBackToVoice={() => current !== null && scrollBlockToThird(current, !reduceMotion)}
        />
      )}

      {hasText && !coarse && (
        <SelectionToolbar
          rect={selection?.rect ?? null}
          onKeep={() => selection && onKeepSelection(selection)}
          onNote={() => selection && onNoteSelection(selection)}
          onAsk={() => selection && onAskSelection(selection)}
          onCopy={() => selection && onCopySelection(selection)}
          onClose={closeToolbar}
        />
      )}

      {hasText && coarse && (
        <SelectionBar
          visible={touchSelection !== null && !panelOpen}
          abovePlayer={playerVisible}
          onKeep={() => touchSelection && onKeepSelection(touchSelection)}
          onNote={() => touchSelection && onNoteSelection(touchSelection)}
          onAsk={() => touchSelection && onAskSelection(touchSelection)}
        />
      )}

      {hasText && (
        <PassagePopover
          target={passageHighlight ? passage : null}
          highlight={passageHighlight}
          onModeChange={(mode) => setPassage((p) => (p ? { ...p, mode } : p))}
          onSaveNote={saveNote}
          onCancelNote={cancelNote}
          onAsk={(h) => {
            setPassage(null);
            openAsk({ text: h.text, ranges: [{ block: h.block, start: h.start, end: h.end }] });
          }}
          onRemove={removeHighlight}
          onClose={closePassage}
        />
      )}

      <NoteOverlay />
      <AssistToast />

      <div className="sr-only" aria-live="polite" data-testid="text-player-live">
        {announcement}
      </div>
    </div>
  );
}
