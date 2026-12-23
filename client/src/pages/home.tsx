import { useState } from "react";
import { Link } from "wouter";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SavedItemCard } from "@/components/SavedItemCard";
import { useEden } from "@/lib/store";

const SHOWN = 24;

export default function HomePage() {
  const { items, setIsCapturing, setIsChatOpen } = useEden();
  const [all, setAll] = useState(false);

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] max-w-xl flex-col items-start justify-center px-4 md:px-8">
        <h1 className="font-reader text-5xl font-medium tracking-[-0.02em]">Nothing saved yet.</h1>
        <p className="mb-8 mt-4 text-lg text-muted-foreground">Paste a link, and Orchard keeps the text for when you have time.</p>
        <Button size="lg" onClick={() => setIsCapturing(true)} data-testid="button-empty-capture">
          <Plus className="mr-2 h-4 w-4" />
          Save something
        </Button>
      </div>
    );
  }

  const unread = items.filter((item) => !item.isRead).length;
  const shown = all ? items : items.slice(0, SHOWN);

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
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4">
        {shown.map((item) => (
          <li key={item.id}>
            <SavedItemCard item={item} />
          </li>
        ))}
      </ul>
      {shown.length < items.length && (
        <Button variant="outline" className="mt-8" onClick={() => setAll(true)}>
          Show all {items.length}
        </Button>
      )}
    </div>
  );
}
