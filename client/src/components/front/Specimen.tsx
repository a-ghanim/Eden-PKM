import { AuthorInk } from "@/components/AuthorInk";
import { useEffect, useState, type ReactNode } from "react";
import { Row } from "./stack/Thing";
import { PAGE, POST, VIDEO } from "./stack/things";

/**
 * The headline carries Claude's note on one word. The black is there first; the blue arrives once the fonts have.
 */
export function useInked(): boolean {
  const [inked, setInked] = useState(false);
  useEffect(() => {
    let live = true;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    void Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).finally(() => live && setInked(true));
    return () => {
      live = false;
    };
  }, []);
  return inked;
}

export function Noted({ note, children }: { note: string; children: ReactNode }) {
  return (
    <span className="noted" data-note={note}>
      {children}
    </span>
  );
}

export function InkKey() {
  return (
    <p className="ink-key">
      <span className="k-author"><AuthorInk /> is the author.</span> <span className="k-claude">Blue is Claude.</span>
    </p>
  );
}

/** Where the name comes from. It stands beside the sign-in form, and under the last button on the front page. */
export function Specimen({ className = "specimen" }: { className?: string }) {
  return (
    <figure className={className}>
      <div className="heap">
        {[VIDEO, POST, PAGE].map((saved) => (
          <a key={saved.title} href={saved.url} target="_blank" rel="noopener noreferrer">
            <Row saved={saved} />
          </a>
        ))}
      </div>
      <blockquote>“An orchard carried in a sleeve.”</blockquote>
      <figcaption>Why it’s called Orchard: al-Jahiz, ninth century, on what a book is.</figcaption>
    </figure>
  );
}
