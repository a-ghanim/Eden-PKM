import { useMemo } from "react";
import { useLocation } from "wouter";
import { openReader } from "@/lib/nav";
import { useEden } from "@/lib/store";
import type { ItemSummary } from "@shared/schema";

const TOPICS = 12;
const SHOWN = 4;

interface Shelf {
  id: string;
  name: string;
  /** Claude's word for it, not the reader's. */
  topic: boolean;
  items: ItemSummary[];
}

/** A row for each collection, with its first few saves. The topics are Claude's words, so they are blue. */
export function CollectionsView() {
  const { items, collections, setSelectedTags } = useEden();
  const [, go] = useLocation();

  const shelves = useMemo<Shelf[]>(() => {
    const topics = new Map<string, ItemSummary[]>();
    for (const item of items) for (const tag of item.tags) topics.set(tag, [...(topics.get(tag) ?? []), item]);
    return [
      ...collections.map((c) => ({ id: c.id, name: c.name, topic: false, items: items.filter((item) => c.itemIds.includes(item.id)) })),
      ...Array.from(topics, ([name, of]) => ({ id: `topic ${name}`, name, topic: true, items: of }))
        .sort((a, b) => b.items.length - a.items.length)
        .slice(0, TOPICS),
    ];
  }, [items, collections]);

  if (!shelves.length) return <p className="text-[17px] text-quiet">Save a few pages and they show up here, sorted.</p>;

  const search = (name: string) => {
    setSelectedTags([name]);
    go("/search");
  };
  return (
    <div className="border-t border-rule-strong">
      {shelves.map((shelf) => (
        <section key={shelf.id} className="grid gap-x-12 gap-y-3 border-b border-rule py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 className={`text-[24px] font-medium leading-tight ${shelf.topic ? "text-claude" : "font-serif"}`}>
              {shelf.topic ? (
                <button type="button" className="text-start underline decoration-transparent underline-offset-[6px] hover:decoration-current" onClick={() => search(shelf.name)}>
                  {shelf.name}
                </button>
              ) : (
                shelf.name
              )}
            </h2>
            <p className="mt-1 text-[15px] text-quiet">{shelf.items.length === 1 ? "1 save" : `${shelf.items.length} saves`}</p>
          </div>
          <ul className="min-w-0">
            {shelf.items.slice(0, SHOWN).map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  dir="auto"
                  className="min-h-11 w-full truncate text-start font-serif text-[21px] underline decoration-transparent underline-offset-[5px] hover:decoration-current"
                  onClick={() => openReader(go, item.id)}
                >
                  {item.title}
                </button>
              </li>
            ))}
            {shelf.topic && shelf.items.length > SHOWN && (
              <li>
                <button type="button" className="link min-h-11 text-[15px]" onClick={() => search(shelf.name)}>
                  All {shelf.items.length}
                </button>
              </li>
            )}
          </ul>
        </section>
      ))}
    </div>
  );
}
