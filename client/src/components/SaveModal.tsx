import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { X } from "lucide-react";
import type { SavedItem } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ToastAction } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import { openReader } from "@/lib/nav";
import { isPicture, shrink } from "@/lib/shrink";
import { useEden } from "@/lib/store";

const MAX_FILES = 10;
const MAX_LINKS = 50;
const ACCEPT = "image/*,.pdf,.html,.htm,.md,.txt";
const FILE = /\.(pdf|html?|md|txt)$/i;

const linksIn = (text: string) => Array.from(new Set(text.match(/https?:\/\/[^\s<>"]+/g) ?? []));
const size = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);

interface Outcome {
  name: string;
  problem?: string;
}
type Event =
  | { type: "start"; total: number }
  | { type: "item"; item: SavedItem; index?: number; file?: number; url?: string }
  | { type: "links"; file: number; urls: string[] }
  | { type: "error"; url?: string; message: string }
  | { type: "complete" | "connections" };

/** Sends something to save and hands back what the server says, one event at a time. */
async function stream(path: string, body: BodyInit, signal: AbortSignal, onEvent: (event: Event) => void): Promise<void> {
  const headers = typeof body === "string" ? { "Content-Type": "application/json" } : undefined;
  const response = await fetch(path, { method: "POST", body, headers, signal, credentials: "include" });
  if (!response.ok || !response.body) throw new Error("Orchard couldn’t save that. Try again in a minute.");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    const parts = (rest + value).split("\n\n");
    rest = parts.pop() ?? "";
    for (const part of parts) if (part.startsWith("data: ")) onEvent(JSON.parse(part.slice(6)) as Event);
  }
}

/**
 * The one way in: links to anything, pictures and files, together. It also opens by itself when something is
 * pasted or dropped anywhere in the library.
 */
export function SaveModal() {
  const { isCapturing: open, setIsCapturing: setOpen } = useEden();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, go] = useLocation();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  /** Something that can be saved is being dragged over the window. */
  const [coming, setComing] = useState(false);
  const [saving, setSaving] = useState<{ done: number; total: number } | null>(null);
  const [problems, setProblems] = useState<Outcome[]>([]);
  /** How many the last Save saved, when it left something behind. */
  const [savedNow, setSavedNow] = useState(0);
  const stop = useRef<AbortController | null>(null);

  const add = (chosen: Iterable<File>) => {
    const list = Array.from(chosen);
    const taken = list.filter((f) => isPicture(f) || FILE.test(f.name));
    setProblems(list.filter((f) => !taken.includes(f)).map((f) => ({ name: f.name, problem: "Orchard can’t read this kind of file." })));
    const room = MAX_FILES - files.length;
    if (taken.length > room) setProblems((now) => [...now, { name: "", problem: `Orchard takes ${MAX_FILES} files at a time. The rest were left out.` }]);
    setFiles([...files, ...taken.slice(0, room)]);
  };

  // The bookmark comes here from a page that doesn't let it save by itself. Nothing is saved until they press Save.
  const search = useSearch();
  useEffect(() => {
    const links = linksIn(new URLSearchParams(window.location.search).get("save") ?? "");
    if (!links.length) return;
    setText(links[0]);
    setOpen(true);
    go(window.location.pathname, { replace: true });
  }, [search, go, setOpen]);

  // Paste or drop anywhere: the window opens with it already in place.
  const busy = saving !== null;
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const paste = (e: globalThis.ClipboardEvent) => {
      if (open || typing(e.target)) return;
      const pasted = Array.from(e.clipboardData?.files ?? []);
      const links = linksIn(e.clipboardData?.getData("text") ?? "");
      if (!pasted.length && !links.length) return;
      e.preventDefault();
      if (pasted.length) add(pasted);
      else setText(links.join("\n"));
      setOpen(true);
    };
    // Links and pictures picked up on this page are not coming in from outside.
    let ours = false;
    let quiet = 0;
    const holds = (e: globalThis.DragEvent, type: string) => Boolean(e.dataTransfer?.types.includes(type));
    const wanted = (e: globalThis.DragEvent) => !ours && (holds(e, "Files") || (holds(e, "text/uri-list") && !typing(e.target)));
    const over = () => {
      window.clearTimeout(quiet);
      setComing(false);
    };
    const dragstart = () => (ours = true);
    const dragend = () => {
      ours = false;
      over();
    };
    const dragover = (e: globalThis.DragEvent) => {
      if (!wanted(e)) return;
      e.preventDefault();
      e.dataTransfer!.dropEffect = busy ? "none" : "copy";
      if (busy) return;
      setComing(true);
      // Leaving the window is not always told, but this event stops coming.
      window.clearTimeout(quiet);
      quiet = window.setTimeout(over, 400);
    };
    const drop = (e: globalThis.DragEvent) => {
      over();
      if (!wanted(e)) return void (ours = false);
      // Not caught, the browser would leave Orchard and open what was dropped.
      const handled = e.defaultPrevented;
      e.preventDefault();
      if (handled || busy) return;
      const { files: dropped } = e.dataTransfer!;
      const links = linksIn(e.dataTransfer!.getData("text/uri-list"));
      if (dropped.length) add(dropped);
      else if (links.length) setText((now) => [now.trim(), ...links].filter(Boolean).join("\n"));
      else return;
      setOpen(true);
    };
    window.addEventListener("paste", paste);
    window.addEventListener("dragstart", dragstart);
    window.addEventListener("dragend", dragend);
    window.addEventListener("dragover", dragover);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("paste", paste);
      window.clearTimeout(quiet);
      window.removeEventListener("dragstart", dragstart);
      window.removeEventListener("dragend", dragend);
      window.removeEventListener("dragover", dragover);
      window.removeEventListener("drop", drop);
    };
  }, [open, busy, files, setOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // The pocket opens for it too (pocket.css).
  useEffect(() => {
    document.documentElement.toggleAttribute("data-dropping", coming && !open);
    return () => document.documentElement.removeAttribute("data-dropping");
  }, [coming, open]);

  const close = () => {
    stop.current?.abort();
    stop.current = null;
    setOpen(false);
    setText("");
    setFiles([]);
    setProblems([]);
    setSavedNow(0);
    setSaving(null);
  };

  // A bare address, typed without its https://, is a link too.
  const typed = text.trim();
  const given = linksIn(typed).length ? linksIn(typed) : /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(typed) ? [`https://${typed}`] : [];
  const links = given.slice(0, MAX_LINKS);
  const count = links.length + files.length;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!count || busy) return;
    const mine = new AbortController();
    stop.current = mine;
    const saved: SavedItem[] = [];
    const failed: Outcome[] = [];
    const totals = { links: links.length, files: files.length };
    // What is still to be saved: it stays in the window, so Save tries it again.
    const left = { links: new Set(given), files: new Set(files) };
    /** The files as they were sent: the server speaks of them by their place. */
    const sent: File[] = [];
    const show = () => stop.current === mine && setSaving({ done: saved.length + failed.length, total: totals.links + totals.files });
    const hear = (part: "links" | "files") => (event: Event) => {
      if (event.type === "start") totals[part] = event.total;
      if (event.type === "links") {
        // A bookmarks file turned out to be these links, and from here on they are what is left of it.
        left.files.delete(sent[event.file]);
        event.urls.forEach((url) => left.links.add(url));
      }
      if (event.type === "item") {
        saved.push(event.item);
        if (part === "links" && event.index !== undefined) left.links.delete(links[event.index]);
        else if (event.file !== undefined) left.files.delete(sent[event.file]);
        else if (event.url) left.links.delete(event.url);
        void queryClient.invalidateQueries({ queryKey: ["/api/items"], exact: true });
      }
      // Links and files go as two requests, and a day's limit comes without a name from each: it is said once.
      if (event.type === "error" && (event.url || !failed.some((f) => !f.name && f.problem === event.message))) failed.push({ name: event.url ?? "", problem: event.message });
      show();
    };
    setProblems([]);
    setSavedNow(0);
    show();
    try {
      if (links.length) await stream("/api/items/batch/stream", JSON.stringify({ urls: links }), mine.signal, hear("links"));
      if (files.length) {
        const form = new FormData();
        for (const file of files) {
          try {
            form.append("files", isPicture(file) ? await shrink(file) : file);
            sent.push(file);
          } catch (error) {
            totals.files--;
            failed.push({ name: file.name, problem: (error as Error).message });
          }
        }
        const refused = files.length - totals.files;
        if (form.has("files")) {
          await stream("/api/items/upload/stream", form, mine.signal, (event) =>
            hear("files")(event.type === "start" ? { ...event, total: event.total + refused } : event),
          );
        }
      }
    } catch (error) {
      if (mine.signal.aborted) return;
      failed.push({ name: "", problem: error instanceof TypeError ? "Couldn’t reach Orchard. Check your connection and try again." : (error as Error).message });
    }
    if (stop.current !== mine) return;
    void queryClient.invalidateQueries({ queryKey: ["/api/items"], exact: true });
    if (failed.length || left.links.size || left.files.size) {
      // Something is left, so the window stays and says itself what was saved.
      setSaving(null);
      setText(Array.from(left.links).join("\n"));
      setFiles(files.filter((file) => left.files.has(file)));
      setProblems(failed);
      setSavedNow(saved.length);
      return;
    }
    if (saved.length) {
      const [only] = saved;
      toast({
        title: saved.length === 1 ? `Saved: ${only.title}` : `${saved.length} saved`,
        action:
          saved.length === 1 ? (
            <ToastAction altText="Open it" onClick={() => openReader(go, only.id)}>
              Open
            </ToastAction>
          ) : undefined,
      });
    }
    close();
  };

  const onPaste = (e: ClipboardEvent) => {
    if (!e.clipboardData.files.length) return;
    e.preventDefault();
    add(e.clipboardData.files);
  };
  const onDrop = (e: DragEvent) => {
    setOver(false);
    if (!e.dataTransfer.files.length) return;
    e.preventDefault();
    if (!busy) add(e.dataTransfer.files);
  };

  return (
    <>
      {coming &&
        !open &&
        createPortal(
          <div role="status" className="pointer-events-none absolute inset-3 z-50 grid place-items-center border-2 border-dashed border-foreground bg-background" data-testid="drop-anywhere">
            <p className="title">Drop it to save it</p>
          </div>,
          document.getElementById("main")?.parentElement ?? document.body,
        )}
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <DialogContent className="gap-5 sm:max-w-lg" onPaste={onPaste}>
        <DialogHeader>
          <DialogTitle>Save something</DialogTitle>
          <DialogDescription>A page, a video, a post, a screenshot, a PDF.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <Textarea
            aria-label="Links"
            placeholder="Paste a link, or several"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && links.length) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            disabled={busy}
            rows={3}
            className="resize-none"
            data-testid="input-save-links"
          />
          <label
            onDragOver={(e) => {
              e.preventDefault();
              if (!busy) setOver(true);
            }}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(false)}
            onDrop={onDrop}
            className={`block cursor-pointer border border-dashed p-5 text-[15px] text-quiet transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-foreground ${over ? "border-foreground bg-shade" : "border-field hover:border-foreground"}`}
            data-testid="dropzone-save"
          >
            <input
              type="file"
              multiple
              accept={ACCEPT}
              disabled={busy}
              onChange={(e) => {
                add(e.target.files ?? []);
                e.target.value = "";
              }}
              className="sr-only"
              data-testid="input-save-files"
            />
            <span className="font-medium text-foreground">Choose files</span>
            <span className="[@media(pointer:coarse)]:hidden">, or drop or paste them here</span>. Screenshots, PDF, HTML, Markdown, plain text, or your browser’s bookmarks file.
          </label>
          {files.length > 0 && (
            <ul className="max-h-44 space-y-1 overflow-y-auto text-[15px]">
              {files.map((file, i) => (
                <li key={`${file.name}-${i}`} className="flex items-center gap-3">
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="shrink-0 text-quiet">{size(file.size)}</span>
                  <Button type="button" variant="ghost" size="icon" className="shrink-0" disabled={busy} onClick={() => setFiles(files.filter((_, n) => n !== i))} aria-label={`Remove ${file.name}`}>
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {problems.length > 0 && (
            <ul role="alert" className="max-h-44 space-y-2 overflow-y-auto text-[15px] text-danger">
              {problems.map((p, i) => (
                <li key={i} className="[overflow-wrap:anywhere]">
                  {p.name && <span className="block font-medium">{p.name}</span>}
                  {p.problem}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p role="status" className="text-[15px] text-quiet empty:hidden">
              {saving
                ? saving.total > 1
                  ? `Saving, ${saving.done} of ${saving.total} done`
                  : "Reading it and saving…"
                : [
                    savedNow > 0 && `${savedNow} saved.`,
                    given.length > MAX_LINKS && `${given.length} links${savedNow ? " left" : ""}. Orchard saves ${MAX_LINKS} at a time, and the rest wait here.`,
                  ]
                    .filter(Boolean)
                    .join(" ")}
            </p>
            <div className="flex justify-end gap-2 sm:ms-auto">
              <Button type="button" variant="outline" onClick={close}>
                {busy ? "Stop" : savedNow ? "Close" : "Cancel"}
              </Button>
              <Button type="submit" disabled={!count || busy} data-testid="button-save">
                {count > 1 ? `Save ${count}` : "Save"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}
