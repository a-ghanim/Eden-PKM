import { useState } from "react";
import type { ItemSummary, Kind } from "@shared/schema";
import { kindOf } from "@/lib/kinds";
import { useEden } from "@/lib/store";
import "./pocket.css";

/** One save, no bigger than a stamp. */
function Bit({ kind, image }: { kind: Kind; image?: string }) {
  const [broken, setBroken] = useState(false);
  if (image && !broken) {
    return (
      <>
        <img src={image} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
        {kind === "video" && <b />}
      </>
    );
  }
  return (
    <svg viewBox="0 0 44 52" fill="none" stroke="currentColor" strokeWidth="1.5">
      {kind === "article" && <path d="M0 10h44M6 18h24M6 25h32M6 31h32M6 37h20" />}
      {kind === "post" && (
        <>
          <circle cx="11" cy="12" r="5" fill="currentColor" />
          <path d="M20 12h14M6 24h32M6 31h24" />
        </>
      )}
      {kind === "video" && <path d="M16 14v16l13-8z" fill="currentColor" />}
      {kind === "image" && <path d="M0 40l14-16 11 11 7-6 12 12" />}
    </svg>
  );
}

const EXAMPLES: Pick<ItemSummary, "id" | "kind" | "imageUrl">[] = [
  { id: "a page", kind: "article" },
  { id: "a video", kind: "video" },
  { id: "a post", kind: "post" },
];

/**
 * The one big button: a pocket. The last three things saved look out of it, they come up when a hand is near, and a
 * new save drops in from above. While something is dragged over the window it opens.
 */
export function SavePocket({ onOpen }: { onOpen?: () => void }) {
  const { items, itemsLoaded, isCapturing, setIsCapturing } = useEden();
  const [seen, setSeen] = useState<{ items: ItemSummary[]; loaded: boolean; fresh: string[] }>({ items, loaded: itemsLoaded, fresh: [] });
  // Compared while drawing, so the new one never stands in its place before it falls. It waits for the window to close, or nobody would see it.
  if (!isCapturing && (seen.items !== items || seen.loaded !== itemsLoaded)) {
    const known = new Set(seen.items.map((item) => item.id));
    const came = items.filter((item) => !known.has(item.id)).map((item) => item.id);
    setSeen({ items, loaded: itemsLoaded, fresh: seen.loaded ? (came.length ? came : seen.fresh) : [] });
  }

  const three = seen.items.length ? seen.items.slice(0, 3) : EXAMPLES;

  return (
    <button type="button" className="pocket" onClick={() => {
        onOpen?.();
        setIsCapturing(true);
      }} data-testid="button-save-something">
      <span className="pocket-things" aria-hidden="true">
        {three.map((item, i) => (
          <i key={item.id} data-place={i} data-kind={kindOf(item)} data-fresh={seen.fresh.includes(item.id) || undefined}>
            <Bit kind={kindOf(item)} image={item.imageUrl} />
          </i>
        ))}
      </span>
      <span className="pocket-front">
        <span className="pocket-say">Save</span>
        <span className="pocket-drop" aria-hidden="true">
          Drop it in
        </span>
      </span>
    </button>
  );
}
