import { forwardRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowLeft, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TOP_BAR_CLASS } from "@/lib/layout";
import type { SavedItem } from "@shared/schema";
import type { SpeechStatus } from "./useSpeech";
import { isQuiet, partLang, sourceName } from "./lib";
import { AssistMenu } from "./assist/AssistMenu";

export type PanelTab = "kept" | "connected" | "ask";

const STRINGS = {
  back: "Back to library",
  library: "Library",
  listen: "Listen",
  pause: "Pause",
  resume: "Resume",
  kept: "Kept",
  ask: "Ask",
  openOriginal: "Open the original",
  more: "More",
  askArticle: "Ask about this article",
  keepParagraph: "Keep this paragraph",
  copyLink: "Copy link",
  markRead: "Mark as read",
  startTop: "Start from the top",
  deleteSave: "Delete this save",
} as const;

interface IconTipProps {
  label: string;
  children: ReactNode;
}

/** A tooltip that opens on hover and on a person's own focus, not when the app hands focus back. */
function IconTip({ label, children }: IconTipProps) {
  const [open, setOpen] = useState(false);
  return (
    <Tooltip
      open={open}
      onOpenChange={(next) => {
        if (next && isQuiet()) return;
        setOpen(next);
      }}
    >
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

interface ReaderTopBarProps {
  item: SavedItem;
  /** False when extraction failed: Listen, Kept and Ask are hidden. */
  hasText: boolean;
  isPhone: boolean;
  isRead: boolean;
  /** 0 to 1 */
  progress: number;
  rtl: boolean;
  listenMinutes: number;
  speechStatus: SpeechStatus;
  noVoiceLabel: string | null;
  keptCount: number;
  panelTab: PanelTab | null;
  keptRef: RefObject<HTMLButtonElement>;
  askRef: RefObject<HTMLButtonElement>;
  listenRef: RefObject<HTMLButtonElement>;
  onBack: () => void;
  onListen: () => void;
  onToggleKept: () => void;
  onToggleAsk: () => void;
  onOpenOriginal: () => void;
  onCopyLink: () => void;
  onMarkRead: () => void;
  onStartTop: () => void;
  onDelete: () => void;
  onAskArticle: () => void;
  onKeepParagraph: () => void;
  /** The title shows in the bar once the page's own title has scrolled away; before that, the source. */
  showTitle: boolean;
  /** The menu closed; call preventDefault to place focus somewhere other than the trigger. */
  onMenuCloseFocus: (e: Event) => void;
}

export const ReaderTopBar = forwardRef<HTMLElement, ReaderTopBarProps>(function ReaderTopBar(props, ref) {
  const {
    item, hasText, isPhone, isRead, progress, rtl, listenMinutes, speechStatus, noVoiceLabel, keptCount,
    panelTab, keptRef, askRef, listenRef, showTitle, onBack, onListen, onToggleKept, onToggleAsk, onOpenOriginal, onCopyLink,
    onMarkRead, onStartTop, onDelete, onAskArticle, onKeepParagraph, onMenuCloseFocus,
  } = props;

  const source = sourceName(item);
  const keptLabel = keptCount > 0 ? `${keptCount} kept` : STRINGS.kept;
  const keptAria = keptCount > 0 ? `${keptCount} kept in your Orchard` : "Kept in your Orchard";
  const touch = isPhone ? "min-h-11" : "";

  let listenLabel: string;
  if (noVoiceLabel) listenLabel = noVoiceLabel;
  else if (speechStatus === "speaking") listenLabel = STRINGS.pause;
  else if (speechStatus === "paused") listenLabel = STRINGS.resume;
  else listenLabel = `${STRINGS.listen} · ${listenMinutes} min`;
  const listenAria = noVoiceLabel
    ? noVoiceLabel
    : speechStatus === "idle"
      ? `${STRINGS.listen}, ${listenMinutes} minutes`
      : listenLabel;

  return (
    <header ref={ref} className={`${TOP_BAR_CLASS} reader-bar`}>
      <button type="button" onClick={onBack} aria-label={STRINGS.back} className="back" data-testid="button-reader-back">
        <ArrowLeft className="bar-icon" aria-hidden="true" />
        {!isPhone && <span>{STRINGS.library}</span>}
      </button>
      <div className="bar-title" data-testid="text-reader-source">
        <bdi lang={partLang(showTitle ? item.title : source)}>{showTitle ? item.title : source}</bdi>
      </div>

      <div className="bar-actions">
        {hasText && !isPhone && (
          <button
            ref={listenRef}
            type="button"
            className={`bar-btn${speechStatus !== "idle" ? " strong" : ""}${noVoiceLabel ? " is-off" : ""}`}
            onClick={noVoiceLabel ? undefined : onListen}
            aria-disabled={noVoiceLabel ? true : undefined}
            aria-label={listenAria}
            data-testid="button-listen"
          >
            {listenLabel}
          </button>
        )}

        {hasText && !isPhone && (
          <button
            ref={keptRef}
            type="button"
            className={`bar-btn${panelTab === "kept" ? " strong" : ""}`}
            onClick={onToggleKept}
            aria-label={keptAria}
            aria-pressed={panelTab === "kept"}
            data-testid="button-kept-toggle"
          >
            {keptLabel}
          </button>
        )}

        {hasText && !isPhone && (
          <button
            ref={askRef}
            type="button"
            className={`bar-btn${panelTab === "ask" ? " strong" : ""}`}
            onClick={onToggleAsk}
            aria-pressed={panelTab === "ask"}
            data-testid="button-ask-toggle"
          >
            {STRINGS.ask}
          </button>
        )}

        {hasText && <AssistMenu />}

        <DropdownMenu>
          <IconTip label={STRINGS.more}>
            <DropdownMenuTrigger asChild>
              <button type="button" className="bar-btn" aria-label={STRINGS.more} data-testid="button-reader-more">
                <MoreHorizontal className="bar-icon" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
          </IconTip>
          <DropdownMenuContent align="end" onCloseAutoFocus={onMenuCloseFocus}>
            {isPhone && hasText && (
              <DropdownMenuItem onSelect={onListen} className={touch} data-testid="menu-item-listen">
                {listenLabel}
              </DropdownMenuItem>
            )}
            {isPhone && hasText && (
              <DropdownMenuItem onSelect={onToggleKept} className={touch} data-testid="menu-item-kept">
                {keptLabel}
              </DropdownMenuItem>
            )}
            {isPhone && hasText && (
              <DropdownMenuItem onSelect={onAskArticle} className={touch} data-testid="menu-item-ask-article">
                {STRINGS.askArticle}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={onOpenOriginal} className={touch} data-testid="menu-item-open-original">
              {STRINGS.openOriginal}
            </DropdownMenuItem>
            {hasText && (
              <DropdownMenuItem onSelect={onKeepParagraph} className={touch} data-testid="menu-item-keep-paragraph">
                {STRINGS.keepParagraph}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={onCopyLink} className={touch} data-testid="menu-item-copy-link">
              {STRINGS.copyLink}
            </DropdownMenuItem>
            {!isRead && (
              <DropdownMenuItem onSelect={onMarkRead} className={touch} data-testid="menu-item-mark-read">
                {STRINGS.markRead}
              </DropdownMenuItem>
            )}
            {hasText && (
              <DropdownMenuItem onSelect={onStartTop} className={touch} data-testid="menu-item-start-top">
                {STRINGS.startTop}
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator className="my-2" />
            <DropdownMenuItem
              onSelect={onDelete}
              className={`${touch} text-destructive-text focus:text-destructive-text`}
              data-testid="menu-item-delete-save"
            >
              {STRINGS.deleteSave}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {hasText && (
        <div className="reader-progress" aria-hidden="true" dir={rtl ? "rtl" : "ltr"}>
          <div
            className="reader-progress-fill"
            style={{ transform: `scaleX(${progress})`, transformOrigin: rtl ? "right" : "left" }}
            data-testid="progress-reader"
          />
        </div>
      )}
    </header>
  );
});
