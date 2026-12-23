import { useState } from "react";
import { Link } from "wouter";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SavedItemCard } from "@/components/SavedItemCard";
import { KINDS, kindOf } from "@/lib/kinds";
import { useEden } from "@/lib/store";

const SHOWN = 24;

export default function HomePage() {
  const { items, selectedKind, setSelectedKind, setIsCapturing, setIsChatOpen } = useEden();
  const [all, setAll] = useState(false);

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] max-w-xl flex-col items-start justify-center px-4 md:px-8">
        <h1 className="font-reader text-5xl font-medium tracking-[-0.02em]">Nothing saved yet.</h1>
        <p className="mb-8 mt-4 text-lg text-muted-foreground">Paste a link to anything, or a screenshot. It waits here until you have time.</p>
        <Button size="lg" onClick={() => setIsCapturing(true)} data-testid="button-empty-capture">
          <Plus className="mr-2 h-4 w-4" />
          Save something
        </Button>
      </div>
    );
  }

  const unread = items.filter((item) => !item.isRead).length;
  const kinds = KINDS.filter(({ kind }) => items.some((item) => kindOf(item) === kind));
  const picked = kinds.some(({ kind }) => kind === selectedKind) ? selectedKind : null;
  const some = picked ? items.filter((item) => kindOf(item) === picked) : items;
  const shown = all ? some : some.slice(0, SHOWN);

  return (
    <div className="px-4 pb-16 pt-8 md:px-8 md:pt-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="font-reader text-[40px] font-medium leading-none tracking-[-0.02em]">Library</h1>
          <p className="mt-3 text-[15px] text-muted-foreground">
            {items.length} saved{unread === items.length ? "" : `, ${unread} to read`}
          </p>
        </div>
        <div className="flex items-center gap-5 text-[15px]">
          <button type="button" className="underline underline-offset-4 decoration-border hover:decoration-foreground" onClick={() => setIsChatOpen(true)}>
            Ask about all of it
          </button>
          <Link href="/search" className="underline underline-offset-4 decoration-border hover:decoration-foreground">
            Search
          </Link>
        </div>
      </div>
      {kinds.length > 1 && (
        <div role="group" aria-label="Show" className="mb-6 flex flex-wrap gap-2 text-[15px]">
          {[{ kind: null, label: "All" }, ...kinds].map(({ kind, label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={picked === kind}
              onClick={() => setSelectedKind(kind)}
              className="min-h-9 rounded-full border border-border px-4 text-muted-foreground transition-colors hover:border-muted-foreground hover:text-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4">
        {shown.map((item) => (
          <li key={item.id}>
            <SavedItemCard item={item} />
          </li>
        ))}
      </ul>
      {shown.length < some.length && (
        <Button variant="outline" className="mt-8" onClick={() => setAll(true)}>
          Show all {some.length}
        </Button>
      )}
    </div>
  );
}
