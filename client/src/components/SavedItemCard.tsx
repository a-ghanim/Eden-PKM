import { useLocation } from "wouter";
import { ExternalLink, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ItemSummary } from "@shared/schema";
import { minutesForWords, partLang, sourceName } from "@/components/reader/lib";
import { openReader } from "@/lib/nav";
import { useEden } from "@/lib/store";

function ItemMenu({ item }: { item: ItemSummary }) {
  const { deleteItem } = useEden();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <Button variant="ghost" size="icon" className="-my-2 -mr-2 h-8 w-8 shrink-0 text-muted-foreground" aria-label={`Actions for ${item.title}`}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onClick={() => window.open(item.url, "_blank", "noopener")}>
          <ExternalLink className="mr-2 h-4 w-4" />
          Open original
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => deleteItem(item.id)} className="text-destructive-text focus:text-destructive-text">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Where the reader is with it: how long it is, how far they got, or that it is done. */
function standing(item: ItemSummary): string {
  if (item.isRead) return "Read";
  if (!item.words) return "Link only";
  const minutes = minutesForWords(item.words);
  if (item.readingProgress > 2) return `${Math.max(1, Math.round(minutes * (1 - item.readingProgress / 100)))} min left`;
  return `${minutes} min`;
}

/** One save. It opens on a click anywhere; the title is the link that the keyboard and screen readers use. */
export function SavedItemCard({ item }: { item: ItemSummary }) {
  const [, setLocation] = useLocation();
  const open = () => openReader(setLocation, item.id);
  const kept = item.highlights.length;
  return (
    <article
      className="group flex h-full cursor-pointer flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:border-muted-foreground has-[h3_a:focus-visible]:outline has-[h3_a:focus-visible]:outline-2 has-[h3_a:focus-visible]:outline-offset-2 has-[h3_a:focus-visible]:outline-ring"
      onClick={open}
      data-testid={`card-item-${item.id}`}
    >
      <div className="flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
        <span className="flex min-w-0 items-center gap-2">
          {item.favicon && <img src={item.favicon} alt="" className="h-4 w-4 shrink-0 rounded-sm" onError={(e) => (e.currentTarget.style.display = "none")} />}
          <bdi className="truncate">{sourceName(item)}</bdi>
        </span>
        <ItemMenu item={item} />
      </div>
      {item.imageUrl && (
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="mt-4 aspect-[16/9] w-full rounded object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      )}
      <h3 dir="auto" lang={partLang(item.title)} className="mt-4 font-reader text-[23px] font-medium leading-[1.2] tracking-[-0.01em] text-foreground [overflow-wrap:anywhere] line-clamp-3">
        <a
          href={`/read/${item.id}`}
          className="focus:outline-none"
          onClick={(e) => {
            e.stopPropagation();
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            open();
          }}
        >
          {item.title}
        </a>
      </h3>
      {item.summary && (
        <p dir="auto" lang={partLang(item.summary)} className={`mt-2.5 text-[15px] leading-normal text-muted-foreground ${item.imageUrl ? "line-clamp-2" : "line-clamp-4"}`}>
          {item.summary}
        </p>
      )}
      <p className="mt-auto pt-5 text-[13px] text-muted-foreground">
        {standing(item)}
        {kept > 0 && ` · ${kept} kept`}
      </p>
      {item.readingProgress > 2 && !item.isRead && (
        <div className="mt-2 h-px bg-border" aria-hidden="true">
          <div className="h-px bg-foreground" style={{ width: `${Math.min(100, item.readingProgress)}%` }} />
        </div>
      )}
    </article>
  );
}
