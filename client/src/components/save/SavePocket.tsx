import { useState } from "react";
import type { ItemSummary, Kind } from "@shared/schema";
import { kindOf } from "@/lib/kinds";
import { useEden } from "@/lib/store";
import "./pocket.css";

/** One save, no bigger than a stamp. */
function Bit({ kind, image, name }: { kind: Kind; image?: string; name: string }) {
  const [broken, setBroken] = useState(false);
  const letter = Array.from(name.trim())[0]?.toUpperCase() ?? "";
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
      {/* A page has its address bar and the first letter of its name; a post has the face of who said it. */}
      {kind === "article" && (
        <>
          <path d="M0 11h44M6 6h14" />
          <text x="7" y="35" className="pocket-letter">
            {letter}
          </text>
        </>
      )}
      {kind === "post" && (
        <>
          <circle cx="14" cy="14" r="9" fill="currentColor" stroke="none" />
          <text x="14" y="18" className="pocket-face">
            {letter}
          </text>
          <path d="M27 14h11M6 30h32M6 37h22" />
        </>
      )}
      {kind === "video" && <path d="M16 14v16l13-8z" fill="currentColor" />}
      {kind === "image" && <path d="M0 40l14-16 11 11 7-6 12 12" />}
    </svg>
  );
}

const EXAMPLES: Pick<ItemSummary, "id" | "kind" | "imageUrl" | "title" | "byline">[] = [
  { id: "a page", kind: "article", title: "Aa" },
  { id: "a video", kind: "video", title: "" },
  { id: "a post", kind: "post", title: "@" },
];

/**
 * The one big button: a pocket. The last three things saved look out of it, they come up when a hand is near, and a
 * new save drops in from above. While something is dragged over the window it opens. Small, it stands in the top bar.
 */
export function SavePocket({ onOpen, small }: { onOpen?: () => void; small?: boolean }) {
  const { items, itemsLoaded, isCapturing, setIsCapturing } = useEden();
  const [seen, setSeen] = useState<{ items: ItemSummary[]; loaded: boolean; fresh: string[]; known: Set<string> }>({ items, loaded: itemsLoaded, fresh: [], known: new Set() });
  // Compared while drawing, so the new one never stands in its place before it falls. It waits for the window to close, or nobody would see it.
  if (!isCapturing && (seen.items !== items || seen.loaded !== itemsLoaded)) {
    // Everything that was ever in it, so a delete that is undone doesn't come back as a new save.
    const known = new Set([...Array.from(seen.known), ...seen.items.map((item) => item.id)]);
    const came = items.filter((item) => !known.has(item.id)).map((item) => item.id);
    setSeen({ items, loaded: itemsLoaded, fresh: seen.loaded ? (came.length ? came : seen.fresh) : [], known });
  }

  const three = seen.items.length ? seen.items.slice(0, 3) : EXAMPLES;

  return (
    <button
      type="button"
      className="pocket"
      data-small={small || undefined}
      onClick={() => {
        onOpen?.();
        setIsCapturing(true);
      }}
      data-testid={small ? "button-save-top" : "button-save-something"}
    >
      <span className="pocket-things" aria-hidden="true">
        {three.map((item, i) => (
          <i key={item.id} data-place={i} data-kind={kindOf(item)} data-fresh={seen.fresh.includes(item.id) || undefined}>
            <Bit kind={kindOf(item)} image={item.imageUrl} name={(kindOf(item) === "post" && item.byline) || item.title} />
          </i>
        ))}
      </span>
      <span className="pocket-front">
        <span className="pocket-say">Save</span>
        <span className="pocket-drop" aria-hidden="true">
          {small ? "Drop it" : "Drop it in"}
        </span>
      </span>
    </button>
  );
}
