import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { useLocation } from "wouter";
import { ExternalLink, MoreHorizontal, Play, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { ItemSummary } from "@shared/schema";
import { minutesForWords, partLang, sourceName } from "@/components/reader/lib";
import { openReader } from "@/lib/nav";
import { kindOf } from "@/lib/kinds";
import { useEden } from "@/lib/store";
import "./saved.css";

function ItemMenu({ item }: { item: ItemSummary }) {
  const { deleteItem } = useEden();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <button type="button" className="saved-menu" aria-label={`Actions for ${item.title}`}>
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        {!item.url.startsWith("file:") && (
          <DropdownMenuItem onClick={() => window.open(item.url, "_blank", "noopener")}>
            <ExternalLink className="h-4 w-4" />
            Open original
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => deleteItem(item.id)} className="text-danger focus:text-danger">
          <Trash2 className="h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Where the reader is with it: how long it is, how far they got, or that it is done. */
function standing(item: ItemSummary): string {
  if (item.isRead) return "Read";
  if (!item.words) return { article: "Link only", video: "Video", post: "Link only", image: "Picture" }[kindOf(item)];
  if (item.kind === "post") return "Post";
  if (item.kind === "image") return "Picture";
  const minutes = minutesForWords(item.words);
  if (item.readingProgress > 2) return `${Math.max(1, Math.round(minutes * (1 - item.readingProgress / 100)))} min left`;
  return `${minutes} min`;
}

/** What stands in a page's address bar. */
function address(item: ItemSummary): string {
  if (!/^https?:/.test(item.url)) return sourceName(item);
  return item.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/**
 * One save, looking like what it is: a page with its address, a video in its player, a post with who said it. They are the
 * same things that lie in the pile on the front page. It opens on a click anywhere; the title is the link that the
 * keyboard and screen readers use.
 */
export function SavedItemCard({ item }: { item: ItemSummary }) {
  const [, setLocation] = useLocation();
  const open = () => openReader(setLocation, item.id);
  const kept = item.highlights.length;
  const kind = kindOf(item);
  // A post is what it says, so its words take the title's place.
  const says = kind === "post" && item.summary ? item.summary : item.title;
  const by = item.byline ? `${item.byline}, ${sourceName(item)}` : sourceName(item);
  const follow = (e: MouseEvent) => {
    e.stopPropagation();
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open();
  };
  return (
    <article className="saved" data-kind={kind} onClick={open} data-testid={`card-item-${item.id}`}>
      <div className="saved-top">
        {kind === "post" && (
          <i className="saved-face" aria-hidden="true">
            {(item.byline || sourceName(item)).trim().charAt(0).toUpperCase()}
          </i>
        )}
        <bdi className="saved-from">{kind === "article" ? address(item) : by}</bdi>
        <ItemMenu item={item} />
      </div>
      {item.imageUrl && (
        <div className="saved-picture">
          <img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e) => (e.currentTarget.parentElement!.style.display = "none")} />
          {kind === "video" && (
            <span className="saved-play" aria-hidden="true">
              <Play />
            </span>
          )}
        </div>
      )}
      <h3 dir="auto" lang={partLang(says)}>
        <a href={`/read/${item.id}`} onClick={follow}>
          {says}
        </a>
      </h3>
      {/* Claude wrote the summary of a page or a picture. A video's is only what its page said. */}
      {item.summary && (kind === "article" || kind === "image") && (
        <p dir="auto" lang={partLang(item.summary)} className="saved-claude">
          {item.summary}
        </p>
      )}
      <p className="saved-foot">
        {standing(item)}
        {kept > 0 && ` · ${kept} kept`}
      </p>
      {item.readingProgress > 2 && !item.isRead && <div className="saved-progress" style={{ width: `${Math.min(100, item.readingProgress)}%` }} aria-hidden="true" />}
    </article>
  );
}

/** One place in the grid: it spans as many of the grid's thin rows as its save is tall, so nothing is stretched to match its neighbour. */
function Place({ children }: { children: ReactNode }) {
  const place = useRef<HTMLLIElement>(null);
  useLayoutEffect(() => {
    const li = place.current!;
    const card = li.firstElementChild!;
    const fit = () => (li.style.gridRowEnd = `span ${Math.ceil(card.getBoundingClientRect().height) + GAP}`);
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(card);
    return () => watch.disconnect();
  }, []);
  return <li ref={place}>{children}</li>;
}
const GAP = 20;

/** Saves, side by side, each as tall as it is. */
export function SavedGrid({ items }: { items: ItemSummary[] }) {
  return (
    <ul className="saved-grid">
      {items.map((item) => (
        <Place key={item.id}>
          <SavedItemCard item={item} />
        </Place>
      ))}
    </ul>
  );
}
