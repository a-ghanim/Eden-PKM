import { useRef, useState } from "react";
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

const STRINGS = {
  keptHeading: "Kept in your Orchard",
  keptEmpty: "Select any passage to keep it. Kept passages collect here.",
  connectedHeading: "In your Orchard",
  connectedEmpty: "Nothing connects to this yet.",
  tags: "Tags",
  inShort: "In short",
  wholeArticle: "The whole article",
  askPassagePlaceholder: "Ask about this passage…",
  askArticlePlaceholder: "Ask about this article…",
  askUnavailable: "Answers aren't connected yet.",
  starters: ["Explain this simply", "What's the argument here?", "Where else in your Orchard does this come up?"],
  send: "Send question",
  clearPassage: "Use the whole article",
  closePanel: "Close panel",
  answerFailed: "Couldn't get an answer.",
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
  /** Answers are not connected yet: Send stays off and the panel says so. The states below are for when they are. */
  askState?: "idle" | "loading" | "error";
  keptCount: number;
  onTabChange: (tab: PanelTab) => void;
  onJump: (highlight: Highlight) => void;
  onOpenItem: (id: string) => void;
  onClearPassage: () => void;
  onClose: () => void;
}

export function ReaderPanel(props: ReaderPanelProps) {
  const {
    item, blocks, highlights, connected, tab, variant, askPassage, focusAsk, askState = "idle", keptCount,
    onTabChange, onJump, onOpenItem, onClearPassage, onClose,
  } = props;
  const [question, setQuestion] = useState("");
  const questionRef = useRef<HTMLInputElement>(null);
  const answersConnected = false;

  const sorted = sortHighlights(highlights);
  const summaryShown = item.summary && item.summary.trim() && item.summary.trim() !== (item.excerpt ?? "").trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // Until answers are connected nothing is sent and nothing is faked.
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
          {summaryShown && (
            <section className="mb-6">
              <h2 className="font-serif text-xl mb-2">{STRINGS.inShort}</h2>
              <p dir="auto" className="text-sm text-muted-foreground leading-relaxed" data-testid="text-reader-summary">
                {item.summary}
              </p>
            </section>
          )}

          <div className="rounded-xl border border-border/50 p-4 flex items-start gap-2 mb-4" data-testid="chip-ask-passage">
            {askPassage ? (
              <>
                <p dir="auto" lang={partLang(askPassage.text)} className="flex-1 font-reader text-base leading-snug line-clamp-4">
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
              </>
            ) : (
              <p className="text-sm text-muted-foreground">{STRINGS.wholeArticle}</p>
            )}
          </div>

          <div className="space-y-2 mb-4">
            {STRINGS.starters.map((starter, i) => (
              <Button
                key={starter}
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4 rounded-xl whitespace-normal"
                onClick={() => {
                  setQuestion(starter);
                  questionRef.current?.focus();
                }}
                data-testid={`button-starter-${i + 1}`}
              >
                <span className="text-sm">{starter}</span>
              </Button>
            ))}
          </div>

          <form onSubmit={submit} className="flex items-center gap-2" data-testid="form-ask">
            <Input
              ref={questionRef}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={askPassage ? STRINGS.askPassagePlaceholder : STRINGS.askArticlePlaceholder}
              aria-label={askPassage ? STRINGS.askPassagePlaceholder : STRINGS.askArticlePlaceholder}
              aria-describedby={answersConnected ? undefined : "ask-unavailable"}
              dir="auto"
              autoFocus={focusAsk}
              data-testid="input-ask-question"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!answersConnected || !question.trim()}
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

          <div className="mt-6" aria-live="polite" data-testid="area-ask-answer">
            {askState === "loading" && (
              <div className="space-y-2" data-testid="skeleton-ask-answer">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            )}
            {askState === "error" && (
              <div className="flex items-center gap-3">
                <p className="text-sm text-muted-foreground">{STRINGS.answerFailed}</p>
                <Button variant="outline" size="sm" data-testid="button-ask-retry">
                  {STRINGS.tryAgain}
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </ScrollArea>
    </Tabs>
  );
}
