import { useEffect } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TOP_BAR_CLASS } from "@/lib/layout";
import type { ItemSummary, SavedItem } from "@shared/schema";
import { minutesForWords, partLang, READER_COLUMN, sourceName } from "./lib";
import type { PanelTab } from "./ReaderTopBar";

const STRINGS = {
  back: "Back to library",
  library: "Library",
  loading: "Loading article",
  notFound: "This save isn't in your Orchard.",
  loadError: "Couldn't load this save.",
  loadErrorHint: "Check your connection and try again.",
  tryAgain: "Try again",
  failed: "Orchard couldn't get the text of this page.",
  failedHint: "Some sites only show their text in a browser.",
  failedHeld: "Orchard kept the link, not the text.",
  openOriginal: "Open the original",
  partial: "This may be only part of the article.",
  markRead: "Mark as read",
  read: "Read",
  next: "Next",
} as const;

interface MinimalBarProps {
  isPhone: boolean;
  onBack: () => void;
}

/** The bar with only a way back: used while loading and when there is no save to show. */
export function MinimalBar({ isPhone, onBack }: MinimalBarProps) {
  return (
    <header className={TOP_BAR_CLASS}>
      {isPhone ? (
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          aria-label={STRINGS.back}
          className="shrink-0 h-11 w-11"
          data-testid="button-reader-back"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
      ) : (
        <Button variant="ghost" size="sm" onClick={onBack} aria-label={STRINGS.back} data-testid="button-reader-back">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {STRINGS.library}
        </Button>
      )}
    </header>
  );
}

/** First load: one short meta line, a two-line title, eight lines of body at the column width. */
export function ReaderSkeleton() {
  return (
    <div
      className={`${READER_COLUMN} pt-8 md:pt-12`}
      role="status"
      aria-busy="true"
      data-testid="skeleton-reader"
    >
      <span className="sr-only">{STRINGS.loading}</span>
      <Skeleton className="h-4 w-48 mb-6" />
      <Skeleton className="h-10 w-full mb-3" />
      <Skeleton className="h-10 w-2/3 mb-10" />
      <div className="space-y-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className={`h-4 ${i % 4 === 3 ? "w-3/4" : "w-full"}`} />
        ))}
      </div>
    </div>
  );
}

interface EmptyProps {
  title: string;
  hint?: string;
  children: React.ReactNode;
  testId: string;
}

/** The reader's empty pattern: a line, a muted line, a button. */
function ReaderEmpty({ title, hint, children, testId }: EmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-24" data-testid={testId}>
      <h1 className="font-sans text-xl font-semibold mb-3">{title}</h1>
      {hint && <p className="text-muted-foreground mb-6">{hint}</p>}
      {!hint && <div className="mb-3" />}
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export function NotFoundState({ onBack }: { onBack: () => void }) {
  // The tab says what happened, not just the app's name.
  useEffect(() => {
    const previous = document.title;
    document.title = "Save not found · Orchard";
    return () => {
      document.title = previous;
    };
  }, []);
  return (
    <ReaderEmpty title={STRINGS.notFound} testId="state-reader-not-found">
      <Button variant="outline" onClick={onBack} data-testid="button-not-found-back">
        {STRINGS.back}
      </Button>
    </ReaderEmpty>
  );
}

export function LoadErrorState({ onRetry, onBack }: { onRetry: () => void; onBack: () => void }) {
  return (
    <ReaderEmpty title={STRINGS.loadError} hint={STRINGS.loadErrorHint} testId="state-reader-error">
      <Button variant="outline" onClick={onRetry} data-testid="button-error-retry">
        {STRINGS.tryAgain}
      </Button>
      <Button variant="ghost" onClick={onBack} data-testid="button-error-back">
        {STRINGS.back}
      </Button>
    </ReaderEmpty>
  );
}

/** The link as a person reads it: host and path, no scheme or trailing slash. */
function displayUrl(url: string): string {
  try {
    const u = new URL(url);
    return (u.hostname.replace(/^www\./, "") + u.pathname + u.search).replace(/\/$/, "");
  } catch {
    return url;
  }
}

/** Extraction found no text: say so, offer the original, and show what Orchard does hold. */
export function ExtractionFailed({ item, onOpenOriginal }: { item: SavedItem; onOpenOriginal: () => void }) {
  const held = item.summary?.trim() || item.excerpt?.trim() || "";
  return (
    <div className="py-8" data-testid="state-reader-failed">
      <p className="font-reader text-2xl leading-snug mb-2">{STRINGS.failed}</p>
      <p className="text-muted-foreground mb-6">{STRINGS.failedHint}</p>
      <Button variant="outline" onClick={onOpenOriginal} data-testid="button-failed-open-original">
        {STRINGS.openOriginal}
      </Button>

      <div className="mt-10 pt-6 border-t border-border/30" data-testid="container-failed-held">
        <p className="text-sm text-muted-foreground mb-3">{STRINGS.failedHeld}</p>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="block mb-4 text-sm text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground truncate"
            data-testid="link-failed-url"
          >
            {displayUrl(item.url)}
          </a>
        )}
        {held && (
          <p
            dir="auto"
            lang={partLang(held)}
            className="font-reader text-lg leading-snug text-foreground mb-4 [overflow-wrap:anywhere]"
            data-testid="text-failed-summary"
          >
            {held}
          </p>
        )}
        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-2" data-testid="list-failed-tags">
            {item.tags.map((tag) => (
              <Badge key={tag} variant="secondary" dir="auto" lang={partLang(tag)}>
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** A video, a post or a picture with no words to read: only the way to where it came from. */
export function NoText({ item, onOpenOriginal }: { item: SavedItem; onOpenOriginal: () => void }) {
  const from = item.siteName || item.domain;
  const upload = item.url.startsWith("file:");
  if (item.kind === "image") {
    return <p className="py-6 text-muted-foreground">{item.summary || "No words were copied out of this picture."}</p>;
  }
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 py-6">
      {item.kind === "post" && <p className="basis-full text-muted-foreground">{from} doesn’t show this post to other sites, so Orchard kept only the link.</p>}
      {!upload && (
        <Button variant="outline" onClick={onOpenOriginal}>
          {item.kind === "video" ? `Watch on ${from}` : `Open on ${from}`}
        </Button>
      )}
    </div>
  );
}

/** Under 250 words of body: the text is shown, with a plain note after it. */
export function PartialNotice({ onOpenOriginal }: { onOpenOriginal: () => void }) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground" data-testid="text-reader-partial">
      <span>{STRINGS.partial}</span>
      <Button variant="ghost" size="sm" onClick={onOpenOriginal} data-testid="button-partial-open-original">
        {STRINGS.openOriginal}
      </Button>
    </div>
  );
}

interface ReaderEndProps {
  /** The article reads right to left: the block starts at its right edge. */
  rtl: boolean;
  isRead: boolean;
  keptCount: number;
  connectedCount: number;
  next: ItemSummary | null;
  unreadLeft: number;
  onOpenTab: (tab: PanelTab) => void;
  onToggleRead: () => void;
  onNext: (id: string) => void;
  onBack: () => void;
}

const linkClass =
  "px-1.5 -mx-1.5 min-h-8 text-sm text-muted-foreground underline underline-offset-4 decoration-border hover:decoration-foreground";

/** At the end of the text: what the reading produced, then on to the next unread save. */
export function ReaderEnd({
  rtl, isRead, keptCount, connectedCount, next, unreadLeft, onOpenTab, onToggleRead, onNext, onBack,
}: ReaderEndProps) {
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="mt-12 pt-6 border-t border-border/30 font-sans"
      data-testid="container-reader-end"
    >
      {(keptCount > 0 || connectedCount > 0) && (
        <p lang="en" className="mb-4 text-sm text-muted-foreground" data-testid="text-reader-end-summary">
          <bdi dir="ltr">
          {keptCount > 0 && (
            <Button variant="ghost" size="sm" className={linkClass} onClick={() => onOpenTab("kept")} data-testid="button-end-kept">
              {keptCount} kept
            </Button>
          )}
          {keptCount > 0 && connectedCount > 0 && <span aria-hidden="true"> · </span>}
          {connectedCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className={linkClass}
              onClick={() => onOpenTab("connected")}
              data-testid="button-end-connected"
            >
              {connectedCount} connected
            </Button>
          )}
          <span> in your Orchard</span>
          </bdi>
        </p>
      )}

      {next && (
        <button
          type="button"
          onClick={() => onNext(next.id)}
          className="w-full text-start flex items-center gap-4 rounded-xl border border-border/50 p-4 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          data-testid="button-next-item"
        >
          {next.favicon ? (
            <img
              src={next.favicon}
              alt=""
              className="w-5 h-5 rounded shrink-0 object-contain"
              onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
              }}
            />
          ) : (
            <span className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span className="min-w-0 flex-1">
            <span lang="en" className="block text-xs text-muted-foreground mb-1">
              {STRINGS.next}
            </span>
            <span
              dir="auto"
              lang={partLang(next.title)}
              className={`block font-reader text-xl leading-snug line-clamp-2 [overflow-wrap:anywhere] ${rtl ? "text-right" : "text-left"}`}
            >
              {next.title}
            </span>
            <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <bdi lang={partLang(sourceName(next))} className="truncate">
                {sourceName(next)}
              </bdi>
              <span aria-hidden="true">·</span>
              <bdi lang="en" className="whitespace-nowrap">
                {`${minutesForWords(next.words)} min read`}
              </bdi>
            </span>
          </span>
          <ArrowRight className="w-4 h-4 shrink-0 text-muted-foreground rtl:-scale-x-100" aria-hidden="true" />
        </button>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleRead}
            aria-pressed={isRead}
            className="text-muted-foreground"
            data-testid="button-mark-read"
          >
            {isRead && <Check className="w-4 h-4 me-2" />}
            {isRead ? STRINGS.read : STRINGS.markRead}
          </Button>
          {!next && isRead && (
            <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground" data-testid="button-end-back">
              {STRINGS.back}
            </Button>
          )}
        </div>
        {unreadLeft > 0 && (
          <span lang="en" dir="ltr" className="text-sm text-muted-foreground" data-testid="text-unread-left">
            {unreadLeft} unread left
          </span>
        )}
      </div>
    </div>
  );
}
