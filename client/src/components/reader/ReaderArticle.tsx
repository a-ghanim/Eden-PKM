import { Fragment, forwardRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { Block, Highlight } from "@shared/schema";
import { firstWords, segmentsForBlock, type BlockRange } from "./lib";

interface ReaderArticleProps {
  blocks: Block[];
  highlights: Highlight[];
  rtl: boolean;
  lang: string;
  speaking: number | null;
  flashId: string | null;
  /** Passage the Ask tab is holding: underlined in the text while it is. */
  asked: BlockRange[];
  onMarkOpen: (id: string, el: HTMLElement) => void;
}

export const ReaderArticle = forwardRef<HTMLElement, ReaderArticleProps>(function ReaderArticle(
  { blocks, highlights, rtl, lang, speaking, flashId, asked, onMarkOpen },
  ref,
) {
  // One piece of a block's text, cut again where the asked passage starts or ends.
  const pieces = (block: Block, index: number, start: number, end: number): ReactNode[] => {
    const own = asked.filter((r) => r.block === index && r.end > start && r.start < end);
    if (own.length === 0) return [block.text.slice(start, end)];
    const cuts = new Set<number>([start, end]);
    for (const r of own) {
      if (r.start > start) cuts.add(Math.min(r.start, end));
      if (r.end < end) cuts.add(Math.max(r.end, start));
    }
    const points = Array.from(cuts).sort((a, b) => a - b);
    const out: ReactNode[] = [];
    for (let k = 0; k < points.length - 1; k++) {
      const from = points[k];
      const to = points[k + 1];
      const text = block.text.slice(from, to);
      const inside = own.some((r) => r.start <= from && r.end >= to);
      out.push(
        inside ? (
          <span key={`${index}-${from}`} className="reader-asked" data-testid="text-asked-passage">
            {text}
          </span>
        ) : (
          <Fragment key={`${index}-${from}`}>{text}</Fragment>
        ),
      );
    }
    return out;
  };

  const renderText = (block: Block, index: number) => {
    const segments = segmentsForBlock(block.text, highlights, index);
    return segments.map((segment) => {
      const h = segment.highlight;
      const inner = pieces(block, index, segment.start, segment.end);
      if (!h) return <Fragment key={`${index}-${segment.start}`}>{inner}</Fragment>;
      const open = (el: HTMLElement) => onMarkOpen(h.id, el);
      return (
        <mark
          key={`${index}-${segment.start}-${h.id}`}
          role="button"
          tabIndex={0}
          aria-haspopup="dialog"
          aria-roledescription="kept passage"
          aria-label={`Kept passage: ${firstWords(h.text, 6)}`}
          className="reader-wash"
          data-highlight-id={h.id}
          data-flash={flashId === h.id ? "true" : undefined}
          data-testid={`mark-highlight-${h.id}`}
          onClick={(e: MouseEvent<HTMLElement>) => {
            // A drag selects text as usual; only a plain click opens the passage.
            const selection = window.getSelection();
            if (selection && !selection.isCollapsed) return;
            open(e.currentTarget);
          }}
          onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              open(e.currentTarget);
            }
          }}
        >
          {inner}
        </mark>
      );
    });
  };

  const bodySize = rtl ? "text-[20px] md:text-[22px] leading-[1.9]" : "text-[20px] md:text-[23px] leading-[1.6]";

  const common = (index: number) => ({
    "data-block": index,
    "data-speaking": speaking === index ? "true" : "false",
    "aria-current": speaking === index ? ("true" as const) : undefined,
    dir: "auto" as const,
  });

  // The article's highest heading level sits one level under the page title, whatever the site called it.
  const hasH2 = blocks.some((b) => b.type === "h2");

  const nodes: JSX.Element[] = [];
  let i = 0;
  while (i < blocks.length) {
    const block = blocks[i];
    if (block.type === "li") {
      const items: JSX.Element[] = [];
      while (i < blocks.length && blocks[i].type === "li") {
        const idx = i;
        items.push(
          <li
            key={idx}
            {...common(idx)}
            className={`reader-block my-2 ${bodySize}`}
            data-testid={`text-block-${idx}`}
          >
            {renderText(blocks[idx], idx)}
          </li>,
        );
        i++;
      }
      nodes.push(
        <ul key={`list-${i}`} className="my-5 ms-6 list-disc marker:text-muted-foreground">
          {items}
        </ul>,
      );
      continue;
    }

    const idx = i;
    if (block.type === "h2") {
      nodes.push(
        <h2
          key={idx}
          {...common(idx)}
          className={`reader-block mt-12 mb-4 text-3xl leading-tight ${rtl ? "font-semibold leading-[1.5]" : ""}`}
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </h2>,
      );
    } else if (block.type === "h3") {
      const Heading = hasH2 ? "h3" : "h2";
      nodes.push(
        <Heading
          key={idx}
          {...common(idx)}
          className={`reader-block mt-8 mb-3 text-2xl leading-tight ${rtl ? "font-semibold leading-[1.5]" : ""}`}
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </Heading>,
      );
    } else if (block.type === "quote") {
      nodes.push(
        <blockquote
          key={idx}
          {...common(idx)}
          className={`reader-block my-6 text-foreground/90 ${rtl ? "reader-quote-rtl" : "italic"} ${bodySize}`}
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </blockquote>,
      );
    } else if (block.type === "pre") {
      nodes.push(
        <pre
          key={idx}
          data-block={idx}
          dir="ltr"
          className="reader-block my-6 p-4 rounded-xl border border-border/50 bg-muted/30 font-mono text-sm leading-relaxed overflow-x-auto"
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </pre>,
      );
    } else if (block.type === "img") {
      // Only web addresses are shown; saves made before that was enforced may hold others.
      if (block.src && /^https?:\/\//i.test(block.src)) {
        nodes.push(
          <figure key={idx} className="my-8" data-testid={`image-block-${idx}`}>
            <img
              src={block.src}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full aspect-video object-cover rounded-xl bg-muted/30"
              onError={(e) => {
                e.currentTarget.parentElement?.setAttribute("hidden", "");
              }}
            />
            {block.text && (
              <figcaption dir="auto" className="mt-2 font-sans text-sm text-muted-foreground">
                {block.text}
              </figcaption>
            )}
          </figure>,
        );
      }
    } else {
      nodes.push(
        <p
          key={idx}
          {...common(idx)}
          className={`reader-block my-5 ${bodySize}`}
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </p>,
      );
    }
    i++;
  }

  return (
    <article
      ref={ref}
      lang={lang}
      dir={rtl ? "rtl" : "ltr"}
      tabIndex={-1}
      className="reader-article font-reader text-foreground outline-none"
      data-testid="article-reader-body"
    >
      {nodes}
    </article>
  );
});
