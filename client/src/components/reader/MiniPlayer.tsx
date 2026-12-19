import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { moveWithArrows, SPEEDS } from "./lib";
import type { SpeechStatus } from "./useSpeech";

const STRINGS = {
  pause: "Pause",
  resume: "Resume",
  previous: "Previous paragraph",
  next: "Next paragraph",
  stop: "Stop listening",
  speed: "Speed",
} as const;

const SPEED_MENU = [...SPEEDS].sort((a, b) => a - b);

interface MiniPlayerProps {
  visible: boolean;
  isPhone: boolean;
  status: SpeechStatus;
  /** 1-based paragraph number and the total, both counting paragraphs only. */
  paragraph: number;
  paragraphs: number;
  minutesLeft: number;
  rate: number;
  canPrevious: boolean;
  canNext: boolean;
  voiceOffscreen: boolean;
  /** The desktop panel is open: centre in the space left. */
  panelOpen: boolean;
  onToggle: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSpeed: (rate: number) => void;
  onStop: () => void;
  onBackToVoice: () => void;
}

function rateLabel(rate: number): string {
  return `${rate}×`;
}

export function MiniPlayer(props: MiniPlayerProps) {
  const {
    visible, isPhone, status, paragraph, paragraphs, minutesLeft, rate, canPrevious, canNext,
    voiceOffscreen, panelOpen, onToggle, onPrevious, onNext, onSpeed, onStop, onBackToVoice,
  } = props;
  const reduce = useReducedMotion();
  const playing = status === "speaking";
  const icon = isPhone ? "h-11 w-11" : "";
  const [speedOpen, setSpeedOpen] = useState(false);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 16 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 flex flex-col items-center gap-2 pointer-events-none ${panelOpen ? "pe-[400px]" : ""}`}
          data-testid="player-mini"
        >
          {voiceOffscreen && (
            <Button
              variant="outline"
              size="sm"
              onClick={onBackToVoice}
              className="pointer-events-auto rounded-full bg-popover border-popover-border shadow-lg"
              data-testid="button-back-to-voice"
            >
              {`Back to paragraph ${paragraph}`}
            </Button>
          )}
          <div
            role="group"
            aria-label="Listening"
            className="pointer-events-auto flex items-center gap-1 max-w-[calc(100vw-1rem)] rounded-full bg-popover border border-popover-border shadow-lg p-1 font-sans tabular-nums"
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={onPrevious}
              disabled={!canPrevious}
              aria-label={STRINGS.previous}
              className={icon}
              data-testid="button-player-previous"
            >
              <SkipBack className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              aria-label={playing ? STRINGS.pause : STRINGS.resume}
              className={icon}
              data-testid="button-player-toggle"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onNext}
              disabled={!canNext}
              aria-label={STRINGS.next}
              className={icon}
              data-testid="button-player-next"
            >
              <SkipForward className="w-4 h-4" />
            </Button>
            <span className="px-2 text-sm text-muted-foreground whitespace-nowrap" dir="ltr" data-testid="text-player-position">
              {isPhone
                ? `${paragraph}/${paragraphs} · ${minutesLeft} min`
                : `Paragraph ${paragraph} of ${paragraphs} · ${minutesLeft} min left`}
            </span>
            <Popover open={speedOpen} onOpenChange={setSpeedOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`${STRINGS.speed} ${rateLabel(rate)}`}
                  className={`min-w-11 tabular-nums ${isPhone ? "min-h-11" : ""}`}
                  data-testid="button-player-speed"
                >
                  {rateLabel(rate)}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                side="top"
                align="center"
                sideOffset={8}
                role="group"
                aria-label={STRINGS.speed}
                className="w-auto p-1 rounded-xl flex flex-col gap-0.5 duration-100"
                onKeyDown={moveWithArrows}
                data-testid="menu-player-speed"
              >
                {SPEED_MENU.map((value) => (
                  <Button
                    key={value}
                    variant="ghost"
                    size="sm"
                    aria-pressed={value === rate}
                    onClick={() => {
                      onSpeed(value);
                      setSpeedOpen(false);
                    }}
                    className={`justify-between min-w-20 tabular-nums ${isPhone ? "min-h-11" : ""} ${value === rate ? "toggle-elevated" : ""}`}
                    data-testid={`button-speed-${value}`}
                  >
                    {rateLabel(value)}
                    {value === rate ? <Check className="w-4 h-4 ms-3" aria-hidden="true" /> : <span className="w-4 ms-3" aria-hidden="true" />}
                  </Button>
                ))}
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              onClick={onStop}
              aria-label={STRINGS.stop}
              className={icon}
              data-testid="button-player-stop"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
