import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, Check, Copy, CornerDownRight, RotateCcw, Square, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Block, Highlight, ItemSummary, SavedItem } from "@shared/schema";
import { isArabicItem, partLang, paragraphNumber, shortDate, sortHighlights, sourceName } from "./lib";
import type { PanelTab } from "./ReaderTopBar";
import { MAX_QUESTION, type AskController, type AskStatus, type AskTurn } from "./useAsk";

const STRINGS = {
  keptHeading: "Kept in your Orchard",
  keptEmpty: "Select any passage to keep it. Kept passages collect here.",
  connectedHeading: "In your Orchard",
  connectedEmpty: "Nothing connects to this yet.",
  tags: "Tags",
  inShort: "In short",
  askIntro: "Reads this article and the rest of your Orchard.",
  askWait: "Wait for this answer, then send.",
  thread: "Questions and answers",
  askPassagePlaceholder: "Ask about this passage…",
  askArticlePlaceholder: "Ask about this article…",
  askUnavailable: "Answers aren't available right now.",
  // A fixed set per scope and per language of the article, not written for each article. The starter is
  // sent as the reader's own words, so it is in the article's language, and so is the answer.
  starters: {
    article: {
      en: ["Explain this simply", "What's the argument here?", "Where else in my Orchard does this come up?"],
      ar: ["اشرح المقال ببساطة", "ما حجة الكاتب هنا؟", "أين يرد هذا في محفوظاتي الأخرى؟"],
    },
    passage: {
      en: ["Explain this passage simply", "Why does the author say this?", "Where else in my Orchard does this come up?"],
      ar: ["اشرح هذا المقطع ببساطة", "لماذا يقول الكاتب هذا؟", "أين يرد هذا في محفوظاتي الأخرى؟"],
    },
  },
  send: "Send question",
  stop: "Stop answer",
  copyAnswer: "Copy answer",
  copied: "Copied",
  copyFailed: "Couldn't copy.",
  askAgain: "Ask again",
  clearPassage: "Use the whole article",
  closePanel: "Close panel",
  answerFailed: "Couldn't get an answer.",
  answerBusy: "Answers are busy right now. Try again in a minute.",
  answerLimit: "You've reached the limit for now. Try again later.",
  answerRefused: "No answer to this one. Try asking another way.",
  answerCut: "The answer was cut short. Ask for a shorter one.",
  answerStopped: "The connection dropped.",
  answerCancelled: "You stopped this answer.",
  answering: "Answering…",
  answerReady: "Answer ready",
  answerReadyCut: "Answer ready. It was cut short.",
  tryAgain: "Try again",
} as const;

export interface AskPassage {
  text: string;
  /** Where the passage sits in the article, so the text can keep it underlined while Ask holds it. */
  ranges: { block: number; start: number; end: number }[];
}

export interface ConnectedEntry {
  item: ItemSummary;
  reason: string;
}

interface ReaderPanelProps {
  item: SavedItem;
  blocks: Block[];
  highlights: Highlight[];
  connected: ConnectedEntry[];
  tab: PanelTab;
  /** "sheet" is the phone bottom sheet, which has its own close button. */
  variant: "panel" | "sheet";
  askPassage: AskPassage | null;
  focusAsk: boolean;
  /** The Ask thread for this visit. Held by the reader, so it outlives the panel closing or the sheet swapping in. */
  ask: AskController;
  keptCount: number;
  onTabChange: (tab: PanelTab) => void;
  onJump: (highlight: Highlight) => void;
  onOpenItem: (id: string) => void;
  onClearPassage: () => void;
  onClose: () => void;
}

export function ReaderPanel(props: ReaderPanelProps) {
  const {
    item, blocks, highlights, connected, tab, variant, askPassage, focusAsk, ask, keptCount,
    onTabChange, onJump, onOpenItem, onClearPassage, onClose,
  } = props;
  const questionRef = useRef<HTMLTextAreaElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const question = ask.draft;
  const answersConnected = ask.connected;
  const hasTurns = ask.turns.length > 0;
  const activeTurn = ask.turns.find((turn) => turn.id === ask.activeId);
  const lastTurn = ask.turns[ask.turns.length - 1];
  const [waiting, setWaiting] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<number | null>(null);
  const copyTimer = useRef<number>();
  const composerRef = useRef<HTMLDivElement>(null);
  // A starter on a touch screen sends without the keyboard; focus goes to the new turn once it exists.
  const focusNewTurn = useRef(false);
  const [viewportHeight, setViewportHeight] = useState(0);
  const finePointer = () => window.matchMedia("(pointer: fine)").matches;

  // The thread is the only part of the Ask tab that scrolls; its height sets the last turn's room.
  useEffect(() => {
    if (tab !== "ask") return;
    const viewport = threadRef.current?.closest<HTMLElement>("[data-radix-scroll-area-viewport]");
    if (!viewport) return;
    const measure = () => setViewportHeight(viewport.clientHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [tab]);

  // A new question scrolls the thread so it sits at the top, with its answer coming in below.
  // The last turn is as tall as the viewport, so there is room to scroll before the answer exists.
  // Only the panel's own viewport moves: scrollIntoView would also shift the clipped frame around it.
  const turnCount = ask.turns.length;
  useEffect(() => {
    if (turnCount === 0) return;
    if (focusNewTurn.current) {
      focusNewTurn.current = false;
      const newest = ask.turns[turnCount - 1];
      if (newest) document.getElementById(`ask-turn-article-${newest.id}`)?.focus({ preventScroll: true });
    }
    const frame = requestAnimationFrame(() => {
      const turn = document.querySelector<HTMLElement>(`[data-testid="ask-turn-${turnCount - 1}"]`);
      const viewport = turn?.closest<HTMLElement>("[data-radix-scroll-area-viewport]");
      if (!turn || !viewport) return;
      const top = turn.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop - 16;
      viewport.scrollTo({
        top: Math.max(0, top),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [turnCount]);

  // Opened to type a question: the cursor goes to the field, but never on a touch screen, where it would raise the keyboard.
  useEffect(() => {
    if (tab !== "ask" || !focusAsk || !finePointer()) return;
    const handle = window.setTimeout(() => questionRef.current?.focus({ preventScroll: true }), 50);
    return () => window.clearTimeout(handle);
  }, [tab, focusAsk, askPassage]);

  // The field grows from one line to five (the cap is its max height), then scrolls. The draft also
  // changes from outside, when it is cleared after sending or refilled after a declined question.
  useLayoutEffect(() => {
    const field = questionRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  }, [question, tab]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // The wait note goes when the answer ends.
  useEffect(() => {
    if (!ask.busy) setWaiting(false);
  }, [ask.busy]);

  // A declined question is back in the field; put the cursor there unless that would raise a phone keyboard.
  useEffect(() => {
    if (lastTurn?.status === "refused" && finePointer()) questionRef.current?.focus();
  }, [lastTurn?.id, lastTurn?.status]);

  const sorted = sortHighlights(highlights);
  const summaryShown = item.summary && item.summary.trim() && item.summary.trim() !== (item.excerpt ?? "").trim();

  const send = (text: string): boolean => {
    if (!ask.ask(text, askPassage?.text)) return false;
    // The passage is used once; the turn keeps its own copy.
    if (askPassage) onClearPassage();
    return true;
  };

  const sendStarter = (text: string) => {
    if (!send(text)) return;
    if (finePointer()) questionRef.current?.focus();
    else focusNewTurn.current = true;
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = question.trim();
    if (!answersConnected || ask.checking || !text) return;
    if (ask.busy) {
      setWaiting(true);
      return;
    }
    if (!send(text)) return;
    ask.setDraft("");
    if (finePointer()) questionRef.current?.focus();
  };

  // Stop keeps the text that arrived. Focus goes to the field, or on a touch screen to the turn, so it is never dropped.
  // The second click of a double-click on Send lands on this button as Stop; it is not a Stop.
  const stop = (event: React.MouseEvent) => {
    if (event.detail > 1) return;
    ask.stop();
    if (finePointer()) questionRef.current?.focus();
    else if (activeTurn) document.getElementById(`ask-turn-article-${activeTurn.id}`)?.focus({ preventScroll: true });
  };

  const clearPassage = () => {
    onClearPassage();
    // On a touch screen the box takes focus, not the field, so no keyboard comes up.
    if (finePointer()) questionRef.current?.focus();
    else composerRef.current?.focus({ preventScroll: true });
  };

  const copy = async (turn: AskTurn) => {
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(turn.answer);
    } catch {
      setCopiedId(null);
      setCopyFailedId(turn.id);
      copyTimer.current = window.setTimeout(() => setCopyFailedId(null), 2000);
      return;
    }
    setCopyFailedId(null);
    setCopiedId(turn.id);
    copyTimer.current = window.setTimeout(() => setCopiedId(null), 2000);
  };

  const arabicArticle = isArabicItem(item);
  const starters = STRINGS.starters[askPassage ? "passage" : "article"][arabicArticle ? "ar" : "en"];
  const scopeLabel = askPassage ? STRINGS.askPassagePlaceholder : STRINGS.askArticlePlaceholder;
  const canSend = answersConnected && !ask.checking && question.trim().length > 0;
  const passageArabic = askPassage ? partLang(askPassage.text) === "ar" : false;
  const charsLeft = MAX_QUESTION - question.length;
  // With earlier turns the line above the field is gone; say it there unless the last turn already did.
  const unavailableShown = !answersConnected && (!hasTurns || lastTurn?.status !== "no_ai");

  const retry = (id: number) => {
    if (!ask.retry(id)) return;
    document.getElementById(`ask-turn-article-${id}`)?.focus({ preventScroll: true });
  };

  const triggerClass =
    "rounded-none bg-transparent px-3 py-3 h-auto border-b-2 border-transparent -mb-px data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-accent data-[state=active]:text-foreground";

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => onTabChange(v as PanelTab)}
      className="flex flex-col h-full min-h-0"
      data-testid="panel-reader"
    >
      <div className="flex items-center justify-between gap-2 px-4 border-b border-border/30 shrink-0">
        <TabsList className="h-auto bg-transparent p-0 justify-start gap-1 rounded-none">
          <TabsTrigger value="kept" className={triggerClass} data-testid="tab-kept">
            {keptCount > 0 ? `${keptCount} kept` : "Kept"}
          </TabsTrigger>
          <TabsTrigger value="connected" className={triggerClass} data-testid="tab-connected">
            Connected
          </TabsTrigger>
          <TabsTrigger value="ask" className={triggerClass} data-testid="tab-ask">
            Ask
          </TabsTrigger>
        </TabsList>
        {variant === "panel" && (
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={STRINGS.closePanel} data-testid="button-panel-close">
            <X className="w-5 h-5" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <TabsContent value="kept" className="mt-0 p-4" data-testid="panel-kept">
          <h2 className="font-sans text-[15px] font-semibold mb-4">{STRINGS.keptHeading}</h2>
          {sorted.length === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid="text-kept-empty">
              {STRINGS.keptEmpty}
            </p>
          ) : (
            <ul className="space-y-1">
              {sorted.map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    onClick={() => onJump(h)}
                    className="w-full text-start rounded-xl p-3 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                    data-testid={`row-kept-${h.id}`}
                  >
                    <p
                      dir="auto"
                      lang={partLang(h.text)}
                      className="reader-kept-rule ps-3 font-reader text-lg leading-snug text-foreground line-clamp-6"
                    >
                      {h.text}
                    </p>
                    {h.note && (
                      <p dir="auto" lang={partLang(h.note)} className="mt-2 ps-3 font-sans text-sm text-muted-foreground">
                        {h.note}
                      </p>
                    )}
                    <p
                      dir={partLang(h.text) === "ar" ? "rtl" : "ltr"}
                      lang="en"
                      className="mt-2 ps-3 font-sans text-xs text-muted-foreground tabular-nums text-start"
                    >
                      {`Paragraph ${paragraphNumber(blocks, h.block)} · ${shortDate(h.createdAt)}`}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="connected" className="mt-0 p-4" data-testid="panel-connected">
          <h2 className="font-sans text-[15px] font-semibold mb-4">{STRINGS.connectedHeading}</h2>
          {connected.length === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid="text-connected-empty">
              {STRINGS.connectedEmpty}
            </p>
          ) : (
            <ul className="space-y-1">
              {connected.map(({ item: other, reason }) => (
                <li key={other.id}>
                  <button
                    type="button"
                    onClick={() => onOpenItem(other.id)}
                    className="w-full text-start flex items-start gap-3 rounded-xl p-3 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                    data-testid={`row-connected-${other.id}`}
                  >
                    {other.favicon ? (
                      <img
                        src={other.favicon}
                        alt=""
                        className="w-4 h-4 mt-1 rounded shrink-0 object-contain"
                        onError={(e) => {
                          e.currentTarget.style.visibility = "hidden";
                        }}
                      />
                    ) : (
                      <span className="w-4 h-4 mt-1 shrink-0" aria-hidden="true" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span
                        dir="auto"
                        lang={partLang(other.title)}
                        className="block font-reader text-lg leading-snug text-foreground line-clamp-2"
                      >
                        {other.title}
                      </span>
                      <span className="mt-1 block font-sans text-xs text-muted-foreground truncate">
                        <bdi lang={partLang(sourceName(other))}>{sourceName(other)}</bdi>
                      </span>
                      {reason && (
                        <span dir="auto" lang={partLang(reason)} className="mt-1 block font-sans text-xs text-muted-foreground line-clamp-2">
                          {reason}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {item.tags.length > 0 && (
            <div className="mt-6" data-testid="list-reader-tags">
              <h3 className="mb-2 text-xs font-medium text-muted-foreground">{STRINGS.tags}</h3>
              <div className="flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" dir="auto" lang={partLang(tag)} data-testid={`badge-tag-${tag}`}>
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="ask" className={`mt-0 ${hasTurns ? "p-4" : "p-0"}`} tabIndex={hasTurns ? 0 : -1} data-testid="panel-ask">
          <div ref={threadRef}>
            {hasTurns && (
              <section aria-label={STRINGS.thread} className="space-y-10" data-testid="area-ask-answer">
                {ask.turns.map((turn, index) => (
                  <AskTurnView
                    key={turn.id}
                    turn={turn}
                    index={index}
                    isLast={turn === lastTurn}
                    minHeight={Math.max(0, viewportHeight - 32)}
                    canRetry={!ask.busy}
                    copied={copiedId === turn.id}
                    copyFailed={copyFailedId === turn.id}
                    onRetry={() => retry(turn.id)}
                    onCopy={() => copy(turn)}
                  />
                ))}
              </section>
            )}
          </div>
        </TabsContent>
      </ScrollArea>

      {tab === "ask" && (
        <div
          className={`flex min-h-0 shrink flex-col px-4 pt-3 ${hasTurns ? "border-t border-border/30" : ""} ${
            variant === "sheet" ? "pb-[max(1rem,env(safe-area-inset-bottom))]" : "pb-4"
          }`}
          data-testid="footer-ask"
        >
          {!hasTurns && (
            // Nothing sits above this cluster: the article is what the eye is on, and this is where the hand goes.
            <div className="mb-3 min-h-0 overflow-y-auto" data-testid="area-ask-start">
              {summaryShown && (
                <section className="mb-5">
                  <h2 className="font-sans text-[15px] font-semibold mb-1.5">{STRINGS.inShort}</h2>
                  <p dir="auto" className="text-sm text-muted-foreground leading-relaxed line-clamp-3" data-testid="text-reader-summary">
                    {item.summary}
                  </p>
                </section>
              )}
              {answersConnected ? (
                <>
                  <p
                    dir={arabicArticle ? "rtl" : "ltr"}
                    className="mb-1 px-2 text-start text-sm text-muted-foreground"
                    data-testid="text-ask-intro"
                  >
                    <bdi dir="ltr">{STRINGS.askIntro}</bdi>
                  </p>
                  <ul className="divide-y divide-border/40" data-testid="list-ask-starters">
                    {starters.map((starter, i) => (
                      <li key={starter}>
                        <Button
                          variant="ghost"
                          dir={arabicArticle ? "rtl" : "ltr"}
                          lang={arabicArticle ? "ar" : "en"}
                          className={`h-auto w-full justify-start gap-3 rounded-lg px-2 py-2.5 text-start font-normal whitespace-normal focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-offset-0 [@media(pointer:coarse)]:min-h-11 ${
                            arabicArticle ? "font-reader text-base" : "text-sm"
                          }`}
                          disabled={ask.checking || ask.busy}
                          onClick={() => sendStarter(starter)}
                          data-testid={`button-starter-${i + 1}`}
                        >
                          <CornerDownRight className="text-muted-foreground rtl:-scale-x-100" aria-hidden="true" />
                          <span>{starter}</span>
                        </Button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p id="ask-unavailable" className="text-sm text-muted-foreground" data-testid="text-ask-unavailable">
                  {STRINGS.askUnavailable}
                </p>
              )}
            </div>
          )}

          {hasTurns && unavailableShown && (
            <p id="ask-unavailable" className="mb-2 text-sm text-muted-foreground" data-testid="text-ask-unavailable">
              {STRINGS.askUnavailable}
            </p>
          )}
          <form onSubmit={submit} className="shrink-0" data-testid="form-ask">
          <div
            ref={composerRef}
            tabIndex={-1}
            className="flex flex-col rounded-2xl border border-input bg-card focus:outline-none focus-within:border-ring"
            data-testid="composer-ask"
          >
            {askPassage && (
              <div
                dir={passageArabic ? "rtl" : "ltr"}
                className="flex items-center gap-1 ps-3 pe-1 pt-2"
                data-testid="chip-ask-passage"
              >
                <p
                  dir="auto"
                  lang={partLang(askPassage.text)}
                  className={`min-w-0 flex-1 truncate border-s-2 border-muted-foreground/40 ps-3 font-reader text-muted-foreground ${
                    passageArabic ? "text-base" : "text-sm"
                  }`}
                >
                  {quoted(askPassage.text)}
                </p>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11"
                      onClick={clearPassage}
                      aria-label={STRINGS.clearPassage}
                      data-testid="button-ask-clear-passage"
                    >
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{STRINGS.clearPassage}</TooltipContent>
                </Tooltip>
              </div>
            )}
            {/* The row stays left to right: an Arabic question runs right to left inside the field, and Send stays at the row's end. */}
            <div dir="ltr" className="flex items-end gap-1 p-1.5">
              <Textarea
                ref={questionRef}
                rows={1}
                value={question}
                onChange={(e) => ask.setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    submit();
                  }
                }}
                placeholder={scopeLabel}
                aria-label={scopeLabel}
                aria-describedby={
                  [unavailableShown ? "ask-unavailable" : "", charsLeft <= 100 ? "ask-chars-left" : ""].filter(Boolean).join(" ") || undefined
                }
                dir="auto"
                enterKeyHint="send"
                disabled={!answersConnected}
                maxLength={MAX_QUESTION}
                className="max-h-[8.25rem] min-h-9 min-w-0 flex-1 resize-none rounded-none border-0 bg-transparent px-2 py-1.5 text-base leading-6 focus-visible:ring-0 focus-visible:ring-offset-0 md:text-base [@media(pointer:coarse)]:max-h-[8.75rem] [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:py-2.5"
                data-testid="input-ask-question"
              />
              {/* One button for Send and Stop, so focus stays put when it changes. */}
              <Button
                type={ask.busy ? "button" : "submit"}
                variant={ask.busy || canSend ? "default" : "ghost"}
                size="icon"
                className={`shrink-0 rounded-md [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11 ${
                  ask.busy || canSend ? "" : "bg-muted text-muted-foreground disabled:opacity-100"
                }`}
                disabled={ask.busy ? false : !canSend}
                onClick={ask.busy ? (event) => stop(event) : undefined}
                aria-label={ask.busy ? STRINGS.stop : STRINGS.send}
                data-testid={ask.busy ? "button-ask-stop" : "button-ask-send"}
              >
                {ask.busy ? <Square className="!size-3 fill-current" /> : <ArrowUp />}
              </Button>
            </div>
            {charsLeft <= 100 && (
              <p
                id="ask-chars-left"
                dir="ltr"
                className="px-3.5 pb-2 text-end text-xs text-muted-foreground tabular-nums"
                data-testid="text-ask-chars-left"
              >
                {charsLeft} left
              </p>
            )}
          </div>
          </form>
          {waiting && ask.busy && (
            <p className="mt-2 text-xs text-muted-foreground" data-testid="text-ask-hint">
              {STRINGS.askWait}
            </p>
          )}
          <p className="sr-only" aria-live="polite" data-testid="text-ask-live">
            {waiting && ask.busy ? STRINGS.askWait : activeTurn ? liveText(activeTurn.failure ?? activeTurn.status) : ""}
          </p>
          <p className="sr-only" aria-live="polite" data-testid="text-ask-copied">
            {copiedId !== null ? STRINGS.copied : copyFailedId !== null ? STRINGS.copyFailed : ""}
          </p>
        </div>
      )}
    </Tabs>
  );
}

/** Quotation marks that match the quoted text's language. */
function quoted(text: string): string {
  return partLang(text) === "ar" ? `«${text}»` : `“${text}”`;
}

function liveText(status: AskStatus): string {
  switch (status) {
    case "streaming": return STRINGS.answering;
    case "done": return STRINGS.answerReady;
    case "cut": return STRINGS.answerReadyCut;
    case "stopped": return STRINGS.answerStopped;
    case "cancelled": return STRINGS.answerCancelled;
    case "refused": return STRINGS.answerRefused;
    case "busy": return STRINGS.answerBusy;
    case "limit": return STRINGS.answerLimit;
    case "no_ai": return STRINGS.askUnavailable;
    case "failed": return STRINGS.answerFailed;
  }
}

function AskTurnView({
  turn,
  index,
  isLast,
  minHeight,
  canRetry,
  copied,
  copyFailed,
  onRetry,
  onCopy,
}: {
  turn: AskTurn;
  index: number;
  isLast: boolean;
  minHeight: number;
  canRetry: boolean;
  copied: boolean;
  copyFailed: boolean;
  onRetry: () => void;
  onCopy: () => void;
}) {
  const streaming = turn.status === "streaming";
  const questionArabic = partLang(turn.question) === "ar";
  const passageArabic = turn.passage ? partLang(turn.passage) === "ar" : false;
  // Ask again keeps the old answer on screen, dimmed, until the first new text arrives.
  const replaced = streaming && !turn.answer && turn.previous ? turn.previous.answer : "";
  const shownAnswer = turn.answer || replaced;
  const answerArabic = partLang(shownAnswer) === "ar";
  // Without an answer, the notes sit on the side the question's language reads from.
  const noteArabic = shownAnswer ? answerArabic : questionArabic;
  const finished = (turn.status === "done" || turn.status === "cut") && turn.answer !== "";
  const ending = turn.failure ?? turn.status;
  // A restored answer has Ask again beside it; Try again is for a turn with no answer.
  const retryable = !finished && ["failed", "busy", "limit", "stopped", "cancelled"].includes(ending);
  const note =
    ending === "cut" ? STRINGS.answerCut
    : ending === "stopped" ? STRINGS.answerStopped
    : ending === "cancelled" ? STRINGS.answerCancelled
    : ending === "refused" ? STRINGS.answerRefused
    : ending === "no_ai" ? STRINGS.askUnavailable
    : ending === "busy" ? STRINGS.answerBusy
    : ending === "limit" ? STRINGS.answerLimit
    : ending === "failed" ? STRINGS.answerFailed
    : null;
  const actionClass =
    "h-8 w-8 text-muted-foreground hover:text-foreground [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11";
  return (
    <article
      id={`ask-turn-article-${turn.id}`}
      tabIndex={-1}
      aria-labelledby={`ask-question-${turn.id}`}
      aria-busy={streaming}
      className="space-y-4 focus:outline-none"
      style={isLast ? { minHeight } : undefined}
      data-testid={`ask-turn-${index}`}
    >
      <div className="flex justify-end">
        <div className="ask-question w-fit max-w-[85%] space-y-1.5 rounded-2xl bg-secondary px-4 py-2.5 text-secondary-foreground">
          {turn.passage && (
            <p
              dir="auto"
              lang={partLang(turn.passage)}
              className={`font-reader leading-snug line-clamp-2 border-s-2 border-muted-foreground/40 ps-3 ${
                passageArabic ? "text-base text-foreground/70" : "text-sm text-muted-foreground"
              }`}
            >
              {quoted(turn.passage)}
            </p>
          )}
          <p
            id={`ask-question-${turn.id}`}
            dir={questionArabic ? "rtl" : "ltr"}
            lang={partLang(turn.question)}
            className={`break-words ${questionArabic ? "font-reader text-base font-semibold" : "text-sm font-medium"}`}
            data-testid={`text-ask-question-${index}`}
          >
            {turn.question}
          </p>
        </div>
      </div>
      {streaming && !shownAnswer && (
        <div className="space-y-2" data-testid="skeleton-ask-answer">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      )}
      {shownAnswer && (
        <div
          // The base direction follows the answer's main language, so an English answer that opens
          // a line with an Arabic title stays left to right (and the other way round).
          dir={answerArabic ? "rtl" : "ltr"}
          lang={partLang(shownAnswer)}
          className={`ask-answer font-reader max-w-[34rem] space-y-3 ${answerArabic ? "text-[1.1875rem] leading-[1.9]" : "text-lg leading-[1.7]"} ${
            replaced ? "opacity-50" : ""
          }`}
          data-testid={`text-ask-answer-${index}`}
        >
          <AnswerText text={shownAnswer} arabic={answerArabic} />
        </div>
      )}
      {/* The answer is still coming: under the growing text, or under the old one while Ask again runs. */}
      {streaming && shownAnswer && (
        <div dir={answerArabic ? "rtl" : "ltr"} className="flex gap-1.5" aria-hidden="true" data-testid={`dots-ask-${index}`}>
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="h-1.5 w-1.5 rounded-[1px] bg-muted-foreground motion-safe:animate-pulse"
              style={{ animationDelay: `${dot * 200}ms` }}
            />
          ))}
        </div>
      )}
      {finished && (
        <div dir={answerArabic ? "rtl" : "ltr"} className="-mx-2 flex items-center gap-3" data-testid={`actions-ask-${index}`}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={actionClass}
                onClick={onCopy}
                aria-label={STRINGS.copyAnswer}
                data-testid={`button-ask-copy-${index}`}
              >
                <span className="relative block h-4 w-4">
                  <Copy
                    className={`absolute inset-0 transition-opacity duration-150 motion-reduce:transition-none ${copied ? "opacity-0" : "opacity-100"}`}
                  />
                  <Check
                    className={`absolute inset-0 transition-opacity duration-150 motion-reduce:transition-none ${copied ? "opacity-100" : "opacity-0"}`}
                  />
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{STRINGS.copyAnswer}</TooltipContent>
          </Tooltip>
          {canRetry && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={actionClass}
                  onClick={onRetry}
                  aria-label={STRINGS.askAgain}
                  data-testid={`button-ask-again-${index}`}
                >
                  <RotateCcw />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{STRINGS.askAgain}</TooltipContent>
            </Tooltip>
          )}
          {copyFailed && (
            <span dir="ltr" className="text-xs text-muted-foreground" data-testid={`text-ask-copy-failed-${index}`}>
              {STRINGS.copyFailed}
            </span>
          )}
        </div>
      )}
      {note && (
        <div dir={noteArabic ? "rtl" : "ltr"} className="flex flex-wrap items-center gap-3">
          <p dir="ltr" className="text-sm text-muted-foreground">{note}</p>
          {retryable && canRetry && (
            <Button
              variant="ghost"
              size="sm"
              className="[@media(pointer:coarse)]:min-h-11"
              onClick={onRetry}
              data-testid="button-ask-retry"
            >
              {STRINGS.tryAgain}
            </Button>
          )}
        </div>
      )}
    </article>
  );
}

const MARKER = /^\s*(?:[-•*]|\d+[.)])\s+/;
const ARABIC = "[\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF\\uFE70-\\uFEFF]";
const ARABIC_RUN = new RegExp(`(${ARABIC}+(?:[ \\u00A0\\u060C\\u061B\\u061F]*${ARABIC}+)*)`);

/** In a Latin answer, an Arabic run is isolated in direction and sized to sit level with the Latin text. */
function Inline({ text, arabic }: { text: string; arabic: boolean }) {
  if (arabic) return <>{text}</>;
  return (
    <>
      {text.split(ARABIC_RUN).map((part, i) =>
        i % 2 === 1 ? (
          <bdi key={i} lang="ar" className="text-[1.1em]">
            {part}
          </bdi>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

type Run = { kind: "p" | "ul" | "ol"; lines: string[] };

/** Consecutive lines of one kind make a run: prose, bullets or numbers. */
function runsOf(chunk: string): Run[] {
  const runs: Run[] = [];
  for (const line of chunk.split("\n").filter((l) => l.trim())) {
    const kind: Run["kind"] = !MARKER.test(line) ? "p" : /^\s*\d/.test(line) ? "ol" : "ul";
    const last = runs[runs.length - 1];
    if (last && last.kind === kind) last.lines.push(line);
    else runs.push({ kind, lines: [line] });
  }
  return runs;
}

/** Answers are plain text: blank lines part paragraphs, and a run of "- " or "1. " lines is a list, even inside a paragraph. */
function AnswerText({ text, arabic }: { text: string; arabic: boolean }) {
  return (
    <>
      {text.split(/\n{2,}/).flatMap((chunk, i) =>
        runsOf(chunk).map((run, j) => {
          const key = `${i}-${j}`;
          if (run.kind === "p") {
            return (
              <p key={key} className="whitespace-pre-wrap">
                <Inline text={run.lines.join("\n").trim()} arabic={arabic} />
              </p>
            );
          }
          const List = run.kind === "ol" ? "ol" : "ul";
          const start = run.kind === "ol" ? parseInt(run.lines[0], 10) || 1 : undefined;
          return (
            <List
              key={key}
              start={start}
              className={`${run.kind === "ol" ? "list-decimal" : "list-disc"} ps-5 space-y-1.5`}
            >
              {run.lines.map((line, k) => (
                <li key={k} className="ps-1">
                  <Inline text={line.replace(MARKER, "")} arabic={arabic} />
                </li>
              ))}
            </List>
          );
        }),
      )}
    </>
  );
}
