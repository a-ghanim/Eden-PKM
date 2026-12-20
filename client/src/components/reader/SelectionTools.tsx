import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Copy, Highlighter, PenLine, MessageSquareText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import type { Highlight } from "@shared/schema";
import { moveWithArrows, partLang } from "./lib";

const STRINGS = {
  keep: "Keep",
  note: "Note",
  ask: "Ask",
  copy: "Copy",
  addNote: "Add note",
  editNote: "Edit note",
  remove: "Remove",
  save: "Save",
  noteHint: "Enter to save · Esc to cancel",
  notePlaceholder: "Your note",
  selectionLabel: "Selected passage",
  passageLabel: "Kept passage",
} as const;

function virtualAnchor(rect: DOMRect | null) {
  return {
    current: {
      getBoundingClientRect: () => rect ?? new DOMRect(),
    },
  };
}

interface SelectionToolbarProps {
  /** Viewport rectangle of the selection, or null when nothing is selected. */
  rect: DOMRect | null;
  onKeep: () => void;
  onNote: () => void;
  onAsk: () => void;
  onCopy: () => void;
  /** `restoreFocus` is true when the person closed it from the keyboard. */
  onClose: (restoreFocus: boolean) => void;
}

/** The floating toolbar for a mouse or trackpad selection. */
export function SelectionToolbar({ rect, onKeep, onNote, onAsk, onCopy, onClose }: SelectionToolbarProps) {
  // While the toolbar fades out its anchor stays where the selection was, so it does not jump to a corner.
  const lastRect = useRef<DOMRect | null>(null);
  if (rect) lastRect.current = rect;
  const anchor = useMemo(() => virtualAnchor(rect ?? lastRect.current), [rect]);
  const escaped = useRef(false);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Tab") {
      // Tab leaves the toolbar; the arrow keys move inside it.
      e.preventDefault();
      onClose(true);
      return;
    }
    moveWithArrows(e);
  };

  return (
    <Popover
      open={rect !== null}
      onOpenChange={(open) => {
        if (open) return;
        const viaKeyboard = escaped.current;
        escaped.current = false;
        onClose(viaKeyboard);
      }}
    >
      <PopoverAnchor virtualRef={anchor} />
      <PopoverContent
        side="top"
        align="center"
        sideOffset={8}
        role="toolbar"
        aria-label={STRINGS.selectionLabel}
        className="w-auto p-1 rounded-xl flex items-center gap-1 duration-100"
        onCloseAutoFocus={(e) => e.preventDefault()}
        onEscapeKeyDown={() => {
          escaped.current = true;
        }}
        onKeyDown={onKeyDown}
        data-testid="toolbar-selection"
      >
        <Button variant="ghost" size="sm" onClick={onKeep} data-testid="button-selection-keep">
          <Highlighter className="w-4 h-4 me-2" />
          {STRINGS.keep}
        </Button>
        <Button variant="ghost" size="sm" onClick={onNote} data-testid="button-selection-note">
          <PenLine className="w-4 h-4 me-2" />
          {STRINGS.note}
        </Button>
        <Button variant="ghost" size="sm" onClick={onAsk} data-testid="button-selection-ask">
          <MessageSquareText className="w-4 h-4 me-2" />
          {STRINGS.ask}
        </Button>
        <Button variant="ghost" size="sm" onClick={onCopy} data-testid="button-selection-copy">
          <Copy className="w-4 h-4 me-2" />
          {STRINGS.copy}
        </Button>
      </PopoverContent>
    </Popover>
  );
}

interface SelectionBarProps {
  visible: boolean;
  /** Raise the bar above the mini player. */
  abovePlayer: boolean;
  onKeep: () => void;
  onNote: () => void;
  onAsk: () => void;
}

/** On a touch screen the toolbar docks at the bottom; the system's own callout keeps Copy. */
export function SelectionBar({ visible, abovePlayer, onKeep, onNote, onAsk }: SelectionBarProps) {
  if (!visible) return null;
  // Keep the text selected while the bar is pressed.
  const hold = (e: { preventDefault: () => void }) => e.preventDefault();
  return (
    <div
      role="toolbar"
      aria-label={STRINGS.selectionLabel}
      className={`fixed inset-x-0 z-10 flex justify-center pointer-events-none ${
        abovePlayer
          ? "bottom-[calc(5rem+env(safe-area-inset-bottom))]"
          : "bottom-[calc(1rem+env(safe-area-inset-bottom))]"
      }`}
      data-testid="bar-selection"
    >
      <div className="selection-bar pointer-events-auto flex items-center gap-1 rounded-md bg-popover border border-popover-border p-1">
        <Button variant="ghost" className="min-h-11 rounded-md px-4" onPointerDown={hold} onClick={onKeep} data-testid="button-bar-keep">
          <Highlighter className="w-4 h-4 me-2" />
          {STRINGS.keep}
        </Button>
        <Button variant="ghost" className="min-h-11 rounded-md px-4" onPointerDown={hold} onClick={onNote} data-testid="button-bar-note">
          <PenLine className="w-4 h-4 me-2" />
          {STRINGS.note}
        </Button>
        <Button variant="ghost" className="min-h-11 rounded-md px-4" onPointerDown={hold} onClick={onAsk} data-testid="button-bar-ask">
          <MessageSquareText className="w-4 h-4 me-2" />
          {STRINGS.ask}
        </Button>
      </div>
    </div>
  );
}

export interface PassageTarget {
  id: string;
  rect: DOMRect;
  mode: "menu" | "note";
}

interface PassagePopoverProps {
  target: PassageTarget | null;
  highlight: Highlight | null;
  onModeChange: (mode: "menu" | "note") => void;
  onSaveNote: (id: string, note: string) => void;
  /** Esc in the note field: leave it without a note. `draft` is what was typed. */
  onCancelNote: (id: string, draft: string, restoreFocus?: boolean) => void;
  onAsk: (highlight: Highlight) => void;
  onRemove: (highlight: Highlight) => void;
  /** `restoreFocus` is true when the person closed it from the keyboard. */
  onClose: (restoreFocus: boolean) => void;
}

/** What a click on a kept passage opens: add or edit a note, ask about it, or remove it. */
export function PassagePopover({ target, highlight, onModeChange, onSaveNote, onCancelNote, onAsk, onRemove, onClose }: PassagePopoverProps) {
  const anchor = useMemo(() => virtualAnchor(target?.rect ?? null), [target?.rect]);
  const [draft, setDraft] = useState("");
  // What was typed in each passage's note, kept while the popover is away, so the words come back with it.
  const drafts = useRef(new Map<string, string>());
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const escaped = useRef(false);
  const open = target !== null && highlight !== null;

  useEffect(() => {
    if (target?.mode === "note") setDraft(drafts.current.get(target.id) ?? highlight?.note ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target?.id, target?.mode]);

  const type = (value: string) => {
    setDraft(value);
    if (!target) return;
    if (value.trim()) drafts.current.set(target.id, value);
    else drafts.current.delete(target.id);
  };

  const save = () => {
    if (!target) return;
    drafts.current.delete(target.id);
    onSaveNote(target.id, draft.trim());
  };

  const onFieldKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      save();
    }
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (target?.mode === "note") return;
    if (e.key === "Tab") {
      // Tab leaves the menu; the arrow keys move inside it.
      e.preventDefault();
      onClose(true);
      return;
    }
    moveWithArrows(e);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) return;
        const viaKeyboard = escaped.current;
        escaped.current = false;
        if (target?.mode === "note" && (viaKeyboard || !draft.trim())) {
          // Esc, or a click elsewhere with nothing typed, leaves the note without keeping the words.
          drafts.current.delete(target.id);
          onCancelNote(target.id, draft, viaKeyboard);
        }
        else onClose(viaKeyboard);
      }}
    >
      <PopoverAnchor virtualRef={anchor} />
      <PopoverContent
        side="top"
        align="center"
        sideOffset={8}
        aria-label={STRINGS.passageLabel}
        className="w-auto min-w-[18rem] max-w-[calc(100vw-2rem)] p-2 rounded-xl duration-100"
        onOpenAutoFocus={(e) => {
          if (target?.mode === "note") {
            e.preventDefault();
            fieldRef.current?.focus();
          }
        }}
        onCloseAutoFocus={(e) => e.preventDefault()}
        // Words typed in a note are not thrown away by a click elsewhere; Save or Esc ends the note.
        onInteractOutside={(e) => {
          if (target?.mode === "note" && draft.trim()) e.preventDefault();
        }}
        onEscapeKeyDown={() => {
          escaped.current = true;
        }}
        onKeyDown={onMenuKeyDown}
        data-testid="popover-passage"
      >
        {target?.mode === "note" ? (
          <div className="flex flex-col gap-2">
            <Textarea
              ref={fieldRef}
              value={draft}
              onChange={(e) => type(e.target.value)}
              onKeyDown={onFieldKeyDown}
              placeholder={STRINGS.notePlaceholder}
              dir="auto"
              rows={3}
              autoFocus
              className="resize-none text-base md:text-sm"
              aria-label={STRINGS.notePlaceholder}
              aria-describedby="passage-note-hint"
              data-testid="input-passage-note"
            />
            <div className="flex items-center justify-between gap-3 px-1">
              <span id="passage-note-hint" className="text-xs text-muted-foreground">
                {STRINGS.noteHint}
              </span>
              <Button size="sm" onClick={save} data-testid="button-passage-note-save">
                {STRINGS.save}
              </Button>
            </div>
          </div>
        ) : (
          highlight && (
            <div className="flex flex-col gap-1">
              {highlight.note && (
                <p
                  dir="auto"
                  lang={partLang(highlight.note)}
                  className="px-2 pt-1 pb-2 text-sm text-muted-foreground max-w-[22rem]"
                  data-testid="text-passage-note"
                >
                  {highlight.note}
                </p>
              )}
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" onClick={() => onModeChange("note")} data-testid="button-passage-note">
                  <PenLine className="w-4 h-4 me-2" />
                  {highlight.note ? STRINGS.editNote : STRINGS.addNote}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onAsk(highlight)} data-testid="button-passage-ask">
                  <MessageSquareText className="w-4 h-4 me-2" />
                  {STRINGS.ask}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onRemove(highlight)} data-testid="button-passage-remove">
                  <Trash2 className="w-4 h-4 me-2" />
                  {STRINGS.remove}
                </Button>
              </div>
            </div>
          )
        )}
      </PopoverContent>
    </Popover>
  );
}
