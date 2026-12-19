import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Block, Highlight, ItemSummary, SavedItem } from "@shared/schema";
import { partLang, paragraphNumber, shortDate, sortHighlights, sourceName } from "./lib";
import type { PanelTab } from "./ReaderTopBar";
import { MAX_QUESTION, type AskController, type AskStatus, type AskTurn } from "./useAsk";

const STRINGS = {
  keptHeading: "Kept in your Orchard",
  keptEmpty: "Select any passage to keep it. Kept passages collect here.",
  connectedHeading: "In your Orchard",
  connectedEmpty: "Nothing connects to this yet.",
  tags: "Tags",
  inShort: "In short",
  wholeArticle: "About the whole article",
  askIntro: "Reads this article and your other saves.",
  askWait: "Wait for this answer, then send.",
  thread: "Questions and answers",
  askPassagePlaceholder: "Ask about this passage…",
  askArticlePlaceholder: "Ask about this article…",
  askUnavailable: "Answers aren't available right now.",
  starters: ["Explain this simply", "What's the argument here?", "Where else in your Orchard does this come up?"],
  send: "Send question",
  clearPassage: "Use the whole article",
  closePanel: "Close panel",
  answerFailed: "Couldn't get an answer.",
  answerBusy: "Answers are busy right now. Try again in a minute.",
  answerLimit: "You've asked a lot this hour. Try again later.",
  answerRefused: "No answer to this one. Try asking another way.",
  answerCut: "The answer was cut short. Ask for a shorter one.",
  answerStopped: "The answer stopped early.",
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
  const questionRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const question = ask.draft;
  const answersConnected = ask.connected;
  const hasTurns = ask.turns.length > 0;
  const activeTurn = ask.turns.find((turn) => turn.id === ask.activeId);
  const lastTurn = ask.turns[ask.turns.length - 1];
  const [waiting, setWaiting] = useState(false);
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

  const send = (text: string) => {
    ask.ask(text, askPassage?.text);
    // The passage is used once; the turn keeps its own copy.
    if (askPassage) onClearPassage();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = question.trim();
    if (!answersConnected || !text) return;
    if (ask.busy) {
      setWaiting(true);
      return;
    }
    send(text);
    ask.setDraft("");
    if (finePointer()) questionRef.current?.focus();
  };

  const retry = (id: number) => {
    ask.retry(id);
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
          <h2 className="font-serif text-xl mb-4">{STRINGS.keptHeading}</h2>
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
          <h2 className="font-serif text-xl mb-4">{STRINGS.connectedHeading}</h2>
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

        <TabsContent value="ask" className="mt-0 p-4" data-testid="panel-ask">
          <div ref={threadRef}>
            {summaryShown && !hasTurns && (
              <section className="mb-6">
                <h2 className="font-serif text-xl mb-2">{STRINGS.inShort}</h2>
                <p dir="auto" className="text-sm text-muted-foreground leading-relaxed" data-testid="text-reader-summary">
                  {item.summary}
                </p>
              </section>
            )}

            {hasTurns && (
              <section aria-label={STRINGS.thread} className="space-y-8" data-testid="area-ask-answer">
                {ask.turns.map((turn, index) => (
                  <AskTurnView
                    key={turn.id}
                    turn={turn}
                    index={index}
                    isLast={turn === lastTurn}
                    minHeight={Math.max(0, viewportHeight - 32)}
                    canRetry={!ask.busy}
                    onRetry={() => retry(turn.id)}
                  />
                ))}
              </section>
            )}

            {!hasTurns && (
              <div>
                <p className="mb-2 text-sm text-muted-foreground" data-testid="text-ask-intro">
                  {STRINGS.askIntro}
                </p>
                <div>
                  {STRINGS.starters.map((starter, i) => (
                    <Button
                      key={starter}
                      variant="ghost"
                      className="h-auto w-[calc(100%+1.5rem)] justify-start rounded-lg px-3 py-2.5 -mx-3 text-start text-sm whitespace-normal"
                      disabled={!answersConnected || ask.busy}
                      onClick={() => send(starter)}
                      data-testid={`button-starter-${i + 1}`}
                    >
                      {starter}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </ScrollArea>

      {tab === "ask" && (
        <div
          className={`shrink-0 border-t border-border/30 p-4 ${variant === "sheet" ? "pb-[max(1rem,env(safe-area-inset-bottom))]" : ""}`}
          data-testid="footer-ask"
        >
          <div className="mb-3" data-testid="chip-ask-passage">
            {askPassage ? (
              <div dir={partLang(askPassage.text) === "ar" ? "rtl" : "ltr"} className="flex items-start gap-2">
                <p
                  dir="auto"
                  lang={partLang(askPassage.text)}
                  className={`flex-1 min-w-0 font-reader leading-snug line-clamp-2 border-s-2 border-border ps-3 text-muted-foreground ${
                    partLang(askPassage.text) === "ar" ? "text-base" : "text-sm"
                  }`}
                >
                  “{askPassage.text}”
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11"
                  onClick={onClearPassage}
                  aria-label={STRINGS.clearPassage}
                  data-testid="button-ask-clear-passage"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground" data-testid="text-ask-scope">
                {STRINGS.wholeArticle}
              </p>
            )}
          </div>

          <form onSubmit={submit} className="flex items-center gap-2" data-testid="form-ask">
            <Input
              ref={questionRef}
              value={question}
              onChange={(e) => ask.setDraft(e.target.value)}
              placeholder={askPassage ? STRINGS.askPassagePlaceholder : STRINGS.askArticlePlaceholder}
              aria-label={askPassage ? STRINGS.askPassagePlaceholder : STRINGS.askArticlePlaceholder}
              aria-describedby={answersConnected ? undefined : "ask-unavailable"}
              dir="auto"
              className="[@media(pointer:coarse)]:h-11"
              autoFocus={focusAsk}
              maxLength={MAX_QUESTION}
              data-testid="input-ask-question"
            />
            <Button
              type="submit"
              size="icon"
              className="shrink-0 disabled:opacity-30 [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11"
              disabled={!answersConnected || ask.busy || !question.trim()}
              aria-label={STRINGS.send}
              data-testid="button-ask-send"
            >
              <ArrowUp className="w-4 h-4" />
            </Button>
          </form>
          {!answersConnected && (
            <p id="ask-unavailable" className="mt-2 text-sm text-muted-foreground" data-testid="text-ask-unavailable">
              {STRINGS.askUnavailable}
            </p>
          )}
          {waiting && ask.busy && (
            <p className="mt-2 text-xs text-muted-foreground" data-testid="text-ask-hint">
              {STRINGS.askWait}
            </p>
          )}
          <p className="sr-only" aria-live="polite" data-testid="text-ask-live">
            {activeTurn ? liveText(activeTurn.status) : ""}
          </p>
        </div>
      )}
    </Tabs>
  );
}

function liveText(status: AskStatus): string {
  switch (status) {
    case "streaming": return STRINGS.answering;
    case "done": return STRINGS.answerReady;
    case "cut": return STRINGS.answerReadyCut;
    case "stopped": return STRINGS.answerStopped;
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
  onRetry,
}: {
  turn: AskTurn;
  index: number;
  isLast: boolean;
  minHeight: number;
  canRetry: boolean;
  onRetry: () => void;
}) {
  const streaming = turn.status === "streaming";
  const questionArabic = partLang(turn.question) === "ar";
  const passageArabic = turn.passage ? partLang(turn.passage) === "ar" : false;
  const answerArabic = partLang(turn.answer) === "ar";
  const retryable = ["failed", "busy", "limit", "stopped"].includes(turn.status);
  const note =
    turn.status === "cut" ? STRINGS.answerCut
    : turn.status === "stopped" ? STRINGS.answerStopped
    : turn.status === "refused" ? STRINGS.answerRefused
    : turn.status === "no_ai" ? STRINGS.askUnavailable
    : turn.status === "busy" ? STRINGS.answerBusy
    : turn.status === "limit" ? STRINGS.answerLimit
    : turn.status === "failed" ? STRINGS.answerFailed
    : null;
  return (
    <article
      id={`ask-turn-article-${turn.id}`}
      tabIndex={-1}
      aria-labelledby={`ask-question-${turn.id}`}
      aria-busy={streaming}
      className={`space-y-3 focus:outline-none ${index > 0 ? "border-t border-border/30 pt-8" : ""}`}
      style={isLast ? { minHeight } : undefined}
      data-testid={`ask-turn-${index}`}
    >
      <div className="space-y-1.5">
        {turn.passage && (
          <p
            dir="auto"
            lang={partLang(turn.passage)}
            className={`font-reader leading-snug line-clamp-2 border-s-2 border-border ps-3 ${
              passageArabic ? "text-base text-foreground/70" : "text-sm text-muted-foreground"
            }`}
          >
            “{turn.passage}”
          </p>
        )}
        <p
          id={`ask-question-${turn.id}`}
          dir={questionArabic ? "rtl" : "ltr"}
          lang={partLang(turn.question)}
          className={questionArabic ? "font-reader text-base font-semibold" : "text-sm font-medium"}
          data-testid={`text-ask-question-${index}`}
        >
          {turn.question}
        </p>
      </div>
      {streaming && !turn.answer && (
        <div className="space-y-2" data-testid="skeleton-ask-answer">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      )}
      {turn.answer && (
        <div
          // The base direction follows the answer's main language, so an English answer that opens
          // a line with an Arabic title stays left to right (and the other way round).
          dir={answerArabic ? "rtl" : "ltr"}
          lang={partLang(turn.answer)}
          className={`font-reader max-w-[34rem] space-y-3 ${answerArabic ? "text-[1.1875rem] leading-[1.9]" : "text-base leading-relaxed"}`}
          data-testid={`text-ask-answer-${index}`}
        >
          <AnswerText text={turn.answer} arabic={answerArabic} />
        </div>
      )}
      {note && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted-foreground">{note}</p>
          {retryable && canRetry && (
            <Button
              variant="outline"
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
