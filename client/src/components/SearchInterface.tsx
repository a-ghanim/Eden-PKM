import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pick } from "@/components/Page";
import { useEden } from "@/lib/store";
import { SavedGrid } from "./SavedItemCard";
import { KINDS, kindOf } from "@/lib/kinds";
import type { ItemSummary } from "@shared/schema";

const TOPICS = 14;
type When = "all" | "today" | "week" | "month";
const DATES: { value: When; label: string }[] = [
  { value: "all", label: "Any time" },
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
];

export function SearchInterface() {
  const { items, searchQuery, setSearchQuery, selectedKind, setSelectedKind, selectedTags, setSelectedTags } = useEden();
  /** On a phone the rest of the filters wait behind a word, so what was found is in view. */
  const [more, setMore] = useState(selectedTags.length > 0);
  const [allTopics, setAllTopics] = useState(false);
  const [dateFilter, setDateFilter] = useState<When>("all");

  // The list carries no article text, so a word that is only in the text is looked up by the server.
  const [term, setTerm] = useState("");
  useEffect(() => {
    const handle = window.setTimeout(() => setTerm(searchQuery.trim()), 250);
    return () => window.clearTimeout(handle);
  }, [searchQuery]);
  const { data: textMatches, isFetching: looking, isError: lookFailed, refetch: lookAgain } = useQuery<ItemSummary[]>({
    queryKey: ["/api/search", term],
    queryFn: async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
    enabled: term !== "",
    staleTime: 30000,
  });
  // Matches for an older spelling of the query are not shown against the new one.
  const settled = term === searchQuery.trim();
  const waiting = searchQuery.trim() !== "" && (!settled || looking);
  const textIds = useMemo(
    () => new Set(settled ? (textMatches ?? []).map((match) => match.id) : []),
    [textMatches, settled],
  );

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    items.forEach((item) => item.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    let filtered = items;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.summary.toLowerCase().includes(query) ||
          textIds.has(item.id) ||
          item.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          item.concepts.some((concept) => concept.toLowerCase().includes(query))
      );
    }

    if (selectedKind) {
      filtered = filtered.filter((item) =>
        kindOf(item) === selectedKind
      );
    }

    if (selectedTags.length > 0) {
      filtered = filtered.filter((item) =>
        selectedTags.some((tag) => item.tags.includes(tag))
      );
    }

    if (dateFilter !== "all") {
      const now = Date.now();
      const dayMs = 24 * 60 * 60 * 1000;
      filtered = filtered.filter((item) => {
        const age = now - item.savedAt;
        switch (dateFilter) {
          case "today":
            return age < dayMs;
          case "week":
            return age < 7 * dayMs;
          case "month":
            return age < 30 * dayMs;
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [items, searchQuery, textIds, selectedKind, selectedTags, dateFilter]);

  const toggleTag = (tag: string) => setSelectedTags(selectedTags.includes(tag) ? selectedTags.filter((t) => t !== tag) : [...selectedTags, tag]);
  const clear = () => {
    setSearchQuery("");
    setSelectedKind(null);
    setSelectedTags([]);
    setDateFilter("all");
  };
  const narrowed = searchQuery !== "" || selectedKind !== null || selectedTags.length > 0 || dateFilter !== "all";
  // The ones in use stay in view, wherever they stand in the list.
  const topics = allTopics ? allTags : allTags.filter((tag, i) => i < TOPICS || selectedTags.includes(tag));

  return (
    <div>
      <div className="flex items-end gap-4 border-b border-field pb-0.5 transition-colors focus-within:border-b-[3px] focus-within:border-foreground focus-within:pb-0">
        <input
          type="search"
          placeholder="A word or a name"
          aria-label="Search your library"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="min-w-0 flex-1 bg-transparent py-2 font-serif text-[clamp(24px,3vw,40px)] leading-tight tracking-[-0.015em] placeholder:text-quiet focus:outline-none"
          autoFocus
          data-testid="input-search"
        />
        {narrowed && (
          <button type="button" className="link mb-2 min-h-11 shrink-0" onClick={clear}>
            Clear
          </button>
        )}
      </div>

      <dl className="mt-3 grid gap-x-8 md:mt-6 md:grid-cols-[auto_1fr]">
        <dt className="hidden pt-2.5 text-[15px] text-quiet md:block">What</dt>
        <dd>
          <Pick
            label="What"
            options={[{ value: null, label: "All" }, ...KINDS.map(({ kind, label }) => ({ value: kind, label }))]}
            picked={(kind) => selectedKind === kind}
            onPick={setSelectedKind}
          />
        </dd>
        {!more && (
          <div className="md:hidden">
            <button type="button" className="link min-h-11 text-[16px]" onClick={() => setMore(true)}>
              More filters
            </button>
          </div>
        )}
        <dt className={`pt-2.5 text-[15px] text-quiet ${more ? "" : "max-md:hidden"}`}>Saved</dt>
        <dd className={more ? "" : "max-md:hidden"}>
          <Pick label="Saved" options={DATES} picked={(date) => dateFilter === date} onPick={setDateFilter} />
        </dd>
        {allTags.length > 0 && (
          <>
            <dt className={`pt-2.5 text-[15px] text-quiet ${more ? "" : "max-md:hidden"}`}>About</dt>
            <dd className={more ? "" : "max-md:hidden"}>
              <Pick label="About" options={topics.map((tag) => ({ value: tag, label: tag }))} picked={(tag) => selectedTags.includes(tag)} onPick={toggleTag} claude />
              {topics.length < allTags.length && (
                <button type="button" className="link min-h-11 text-[15px]" onClick={() => setAllTopics(true)}>
                  All {allTags.length} topics
                </button>
              )}
            </dd>
          </>
        )}
      </dl>

      <h2 className="mb-5 mt-5 text-[17px] text-quiet" aria-live="polite">
        {filteredItems.length === 0 ? (waiting ? "Looking…" : items.length ? "Nothing you saved matches that." : "Nothing saved yet.") : filteredItems.length === 1 ? "1 save" : `${filteredItems.length} saves`}
      </h2>
      {settled && term !== "" && lookFailed && !looking && (
        <p role="alert" className="mb-5 text-[16px]">
          Orchard couldn’t look inside your saves, only at their names.{" "}
          <button type="button" className="link min-h-11" onClick={() => lookAgain()}>
            Try again
          </button>
        </p>
      )}
      <SavedGrid items={filteredItems} />
    </div>
  );
}
