import { forwardRef, useState, type ReactNode, type RefObject } from "react";
import {
  ArrowLeft,
  ExternalLink,
  Headphones,
  Highlighter,
  MoreHorizontal,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
  /** The menu closed; call preventDefault to place focus somewhere other than the trigger. */
  onMenuCloseFocus: (e: Event) => void;
}

export const ReaderTopBar = forwardRef<HTMLElement, ReaderTopBarProps>(function ReaderTopBar(props, ref) {
  const {
    item, hasText, isPhone, isRead, progress, rtl, listenMinutes, speechStatus, noVoiceLabel, keptCount,
    panelTab, keptRef, askRef, listenRef, onBack, onListen, onToggleKept, onToggleAsk, onOpenOriginal, onCopyLink,
    onMarkRead, onStartTop, onDelete, onAskArticle, onKeepParagraph, onMenuCloseFocus,
  } = props;

  const source = sourceName(item);
  const keptLabel = keptCount > 0 ? `${keptCount} kept` : STRINGS.kept;
  const keptAria = keptCount > 0 ? `${keptCount} kept in your Orchard` : "Kept in your Orchard";
  const keptSelected = panelTab === "kept";
  const askSelected = panelTab === "ask";
  // Touch targets are 44 px on the phone.
  const touch = isPhone ? "min-h-11" : "";
  const touchSquare = isPhone ? "h-11 w-11" : "";

  // While the player is up on the phone it carries Pause; the bar keeps one control for it, not two.
  const hideListen = isPhone && speechStatus !== "idle";

  let listenLabel: string;
  let ListenIcon = Headphones;
  if (noVoiceLabel) {
    listenLabel = noVoiceLabel;
  } else if (speechStatus === "speaking") {
    listenLabel = STRINGS.pause;
    ListenIcon = Pause;
  } else if (speechStatus === "paused") {
    listenLabel = STRINGS.resume;
    ListenIcon = Play;
  } else {
    listenLabel = `${STRINGS.listen} · ${listenMinutes} min`;
  }
  const listenAria = noVoiceLabel
    ? noVoiceLabel
    : speechStatus === "idle"
      ? `${STRINGS.listen}, ${listenMinutes} minutes`
      : listenLabel;
  // On the phone the idle button is the headphones alone, so it says nothing that could be read as the reading time.
  const listenIconOnly = isPhone && !noVoiceLabel;

  return (
    <header ref={ref} className={TOP_BAR_CLASS}>
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {isPhone ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label={STRINGS.back}
            className={`shrink-0 ${touchSquare}`}
            data-testid="button-reader-back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            aria-label={STRINGS.back}
            className="shrink-0"
            data-testid="button-reader-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {STRINGS.library}
          </Button>
        )}
        <div className="flex items-center gap-2 min-w-0 flex-1 text-sm text-muted-foreground" data-testid="text-reader-source">
          {item.favicon && (
            <img
              src={item.favicon}
              alt=""
              className="w-4 h-4 rounded shrink-0 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
          <bdi lang={partLang(source)} className="truncate">
            {source}
          </bdi>
        </div>
      </div>

      <div className={`flex items-center shrink-0 ${isPhone ? "gap-1" : "gap-2"}`}>
        {hasText && !hideListen && (
          <Button
            ref={listenRef}
            variant="ghost"
            size={listenIconOnly ? "icon" : "sm"}
            onClick={noVoiceLabel ? undefined : onListen}
            aria-disabled={noVoiceLabel ? true : undefined}
            aria-label={listenAria}
            className={`${listenIconOnly ? touchSquare : touch} ${
              noVoiceLabel
                ? "text-muted-foreground opacity-50 cursor-not-allowed"
                : speechStatus !== "idle"
                  ? "text-accent"
                  : ""
            }`}
            data-testid="button-listen"
          >
            <ListenIcon className={listenIconOnly ? "w-4 h-4" : "w-4 h-4 mr-2"} />
            {!listenIconOnly && listenLabel}
          </Button>
        )}

        {hasText && (
          <IconTip label={keptAria}>
            <Button
              ref={keptRef}
              variant="ghost"
              size="sm"
              onClick={onToggleKept}
              aria-label={keptAria}
              aria-pressed={keptSelected}
              className={`${touch} ${isPhone && keptCount === 0 ? "min-w-11" : ""} toggle-elevate ${keptSelected ? "toggle-elevated" : ""}`}
              data-testid="button-kept-toggle"
            >
              <Highlighter className={isPhone && keptCount === 0 ? "w-4 h-4" : "w-4 h-4 mr-2"} />
              {isPhone ? (keptCount > 0 ? keptCount : null) : keptLabel}
            </Button>
          </IconTip>
        )}

        {hasText && !isPhone && (
          <Button
            ref={askRef}
            variant="ghost"
            size="sm"
            onClick={onToggleAsk}
            aria-pressed={askSelected}
            className={`toggle-elevate ${askSelected ? "toggle-elevated" : ""}`}
            data-testid="button-ask-toggle"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {STRINGS.ask}
          </Button>
        )}

        {!isPhone && (
          <IconTip label={STRINGS.openOriginal}>
            <Button
              variant="ghost"
              size="icon"
              onClick={onOpenOriginal}
              aria-label={STRINGS.openOriginal}
              data-testid="button-open-original"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </IconTip>
        )}

        <DropdownMenu>
          <IconTip label={STRINGS.more}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={STRINGS.more}
                className={touchSquare}
                data-testid="button-reader-more"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
          </IconTip>
          <DropdownMenuContent align="end" onCloseAutoFocus={onMenuCloseFocus}>
            {isPhone && hasText && (
              <DropdownMenuItem onSelect={onAskArticle} className={touch} data-testid="menu-item-ask-article">
                {STRINGS.askArticle}
              </DropdownMenuItem>
            )}
            {isPhone && (
              <DropdownMenuItem onSelect={onOpenOriginal} className={touch} data-testid="menu-item-open-original">
                {STRINGS.openOriginal}
              </DropdownMenuItem>
            )}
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
        <div className="absolute inset-x-0 -bottom-px h-0.5 flex justify-start" aria-hidden="true" dir={rtl ? "rtl" : "ltr"}>
          <div
            className="h-full w-full bg-accent"
            style={{
              transform: `scaleX(${progress})`,
              transformOrigin: rtl ? "right" : "left",
            }}
            data-testid="progress-reader"
          />
        </div>
      )}
    </header>
  );
});
