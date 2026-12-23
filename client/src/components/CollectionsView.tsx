import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useEden } from "@/lib/store";
import { SavedSmall } from "./SavedItemCard";
import type { ItemSummary } from "@shared/schema";

const TOPICS = 12;
const SHOWN = 4;

interface Shelf {
  id: string;
  name: string;
  /** Claude's word for it, not the reader's. */
  topic?: boolean;
  items: ItemSummary[];
}

/** What goes together, together: each topic with the things saved about it, as they look everywhere else. */
export function CollectionsView() {
  const { items, collections } = useEden();

  const shelves = useMemo<Shelf[]>(() => {
    const topics = new Map<string, ItemSummary[]>();
    for (const item of items) for (const tag of item.tags) topics.set(tag, [...(topics.get(tag) ?? []), item]);
    const named: Shelf[] = [
      ...collections.map((c) => ({ id: c.id, name: c.name, items: items.filter((item) => c.itemIds.includes(item.id)) })),
      ...Array.from(topics, ([name, of]) => ({ id: `topic ${name}`, name, topic: true, items: of }))
        .sort((a, b) => b.items.length - a.items.length)
        .slice(0, TOPICS),
    ];
    // Nothing saved is missing from this page.
    const placed = new Set(named.flatMap((shelf) => shelf.items.map((item) => item.id)));
    const rest = items.filter((item) => !placed.has(item.id));
    return rest.length ? [...named, { id: "rest", name: named.length ? "Everything else" : "Not sorted yet", items: rest }] : named;
  }, [items, collections]);

  if (!shelves.length) return <p className="text-[17px] text-quiet">Save a few pages and they show up here, sorted.</p>;
  return (
    <div className="border-t border-rule-strong">
      {shelves.map((shelf) => (
        <Row key={shelf.id} shelf={shelf} />
      ))}
    </div>
  );
}

function Row({ shelf }: { shelf: Shelf }) {
  const { setSearchQuery, setSelectedKind, setSelectedTags } = useEden();
  const [all, setAll] = useState(false);
  const count = shelf.items.length;
  // Search opens on this topic alone, whatever was looked for before.
  const look = () => {
    setSearchQuery("");
    setSelectedKind(null);
    setSelectedTags([shelf.name]);
  };
  return (
    <section className="border-b border-rule pb-9 pt-6">
      <div className="mb-4 flex flex-wrap items-baseline gap-x-4">
        <h2 className={shelf.topic ? "text-[24px] font-medium leading-tight text-claude" : "subtitle"}>
          {shelf.topic ? (
            <Link href="/search" onClick={look} className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-[6px] hover:decoration-2">
              {shelf.name}
            </Link>
          ) : (
            shelf.name
          )}
        </h2>
        <p className="text-[15px] text-quiet">{count === 1 ? "1 save" : `${count} saves`}</p>
      </div>
      <ul className="saved-few">
        {(all ? shelf.items : shelf.items.slice(0, SHOWN)).map((item) => (
          <li key={item.id}>
            <SavedSmall item={item} />
          </li>
        ))}
      </ul>
      {count > SHOWN && !all && (
        <button type="button" className="link mt-4 min-h-11 text-[16px]" onClick={() => setAll(true)}>
          All {count}
        </button>
      )}
    </section>
  );
}
