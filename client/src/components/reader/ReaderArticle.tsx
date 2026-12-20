import { Fragment, forwardRef, useCallback, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { Block, Highlight } from "@shared/schema";
import { firstWords, segmentsForBlock, type BlockRange } from "./lib";
import { useAssist } from "./assist/AssistProvider";
import type { Ann } from "./assist/annotate";
import { plainKey } from "./assist/annotate";
import { GlossFull, GlossWord, LaneSlot, MarginLane, NoteBody, NoteDot, PlainTag, RecapBlock, Unfold, domId, useGlossLabelLayout, type LaneItem } from "./assist/parts";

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
  const a = useAssist();
  // One ref for the caller and one for the margin lane, which watches the article's height.
  const inner = useRef<HTMLElement | null>(null);
  const setRef = useCallback(
    (el: HTMLElement | null) => {
      inner.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as { current: HTMLElement | null }).current = el;
    },
    [ref],
  );
  const open = a?.openGloss ?? null;
  const trace = a?.trace ?? null;
  useGlossLabelLayout(inner as React.RefObject<HTMLElement>);

  // The margin lane's items (notes, Plain words tags) sit in the article right after their paragraph, so keyboard order follows the text.
  // CSS places them beside the column; MarginLane measures where.
  const laneItems: LaneItem[] = [];
  if (a?.lane) {
    a.annotations.forEach((list) => {
      for (const n of list) {
        if (n.kind !== "note") continue;
        laneItems.push({
          id: n.key,
          block: n.note.block,
          anchor: `#d-${domId(n.key)}`,
          kind: "dot",
          node: <NoteBody note={n.note} k={n.key} />,
        });
      }
    });
    a.denseBlocks.forEach((block) => {
      laneItems.push({ id: plainKey(block), block, anchor: `[data-block="${block}"]`, kind: "para", node: <PlainTag block={block} /> });
    });
  }
  const laneAfter = (index: number) => laneItems.filter((it) => it.block === index).map((it) => <LaneSlot key={`lane-${it.id}`} item={it} />);

  // One piece of a block's text, cut again where the asked passage starts or ends, and where Claude's marks do.
  const pieces = (block: Block, index: number, start: number, end: number, anns: Ann[], split: number | null): ReactNode[] => {
    const own = asked.filter((r) => r.block === index && r.end > start && r.start < end);
    // A mark that an asked passage starts or ends inside is left out rather than split.
    const fits = (n: Ann) =>
      n.start >= start && n.end <= end && !own.some((r) => (r.start > n.start && r.start < n.end) || (r.end > n.start && r.end < n.end));
    const marks = anns.filter(fits);
    const traceAt = trace && trace.block === index ? block.text.indexOf(trace.source) : -1;
    const traced = traceAt >= 0 ? { start: traceAt, end: traceAt + trace!.source.length } : null;
    if (own.length === 0 && marks.length === 0 && !traced && split === null) return [block.text.slice(start, end)];
    const cuts = new Set<number>([start, end]);
    for (const r of own) {
      if (r.start > start) cuts.add(Math.min(r.start, end));
      if (r.end < end) cuts.add(Math.max(r.end, start));
    }
    for (const n of marks) {
      cuts.add(n.end);
      if (n.kind !== "note") cuts.add(n.start);
    }
    if (traced) {
      cuts.add(Math.min(Math.max(traced.start, start), end));
      cuts.add(Math.min(Math.max(traced.end, start), end));
    }
    if (split !== null && split > start && split < end) cuts.add(split);
    const points = Array.from(cuts).sort((x, y) => x - y);
    const out: ReactNode[] = [];
    for (let k = 0; k < points.length - 1; k++) {
      const from = points[k];
      const to = points[k + 1];
      const text = block.text.slice(from, to);
      let node: ReactNode = text;
      const ann = marks.find((m) => m.kind !== "note" && m.start === from && m.end === to);
      if (ann?.kind === "gloss") node = <GlossWord ann={ann}>{text}</GlossWord>;
      else if (ann?.kind === "mark") node = <span className="tashkeel assist-in" data-v={ann.mark.vowelled}>{text}</span>;
      else if (ann?.kind === "last") node = <span className="last-read">{text}</span>;
      if (traced && from >= traced.start && to <= traced.end) node = <span className="src is-lit">{node}</span>;
      const inside = own.some((r) => r.start <= from && r.end >= to);
      out.push(
        inside ? (
          <span key={`${index}-${from}`} className="reader-asked" data-testid="text-asked-passage">
            {node}
          </span>
        ) : (
          <Fragment key={`${index}-${from}`}>{node}</Fragment>
        ),
      );
      for (const n of marks) if (n.kind === "note" && n.end === to) out.push(<NoteDot key={`${index}-dot-${n.key}`} ann={n} />);
      if (open && open.block === index && split !== null && split === to) {
        const g = marks.find((m) => m.kind === "gloss" && m.key === open.key) ?? a?.annotations.get(index)?.find((m) => m.key === open.key);
        if (g?.kind === "gloss") out.push(<GlossFull key={`${index}-full`} gloss={g.gloss} ann={g.key} ar={rtl} />);
      }
    }
    return out;
  };

  const renderText = (block: Block, index: number) => {
    const segments = segmentsForBlock(block.text, highlights, index);
    const anns = a?.annotations.get(index) ?? [];
    // A gloss opens where the next line begins; inside a kept passage it opens at that passage's end.
    let split: number | null = open && open.block === index ? open.splitAt : null;
    if (split !== null) {
      const around = segments.find((sg) => sg.highlight && split! > sg.start && split! < sg.end);
      if (around) split = around.end;
    }
    const wantsEnd = open && open.block === index && open.splitAt === null;
    const rendered = segments.map((segment) => {
      const h = segment.highlight;
      const inner = pieces(block, index, segment.start, segment.end, h ? [] : anns, split);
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
    if (wantsEnd) {
      const g = anns.find((m) => m.key === open!.key);
      if (g?.kind === "gloss") rendered.push(<GlossFull key={`${index}-full`} gloss={g.gloss} ann={g.key} ar={rtl} />);
    }
    // Where there is no margin lane, a dense paragraph's Plain words tag sits at its end.
    if (a && !a.lane && a.denseBlocks.has(index)) rendered.push(<PlainTag key={`${index}-tag`} block={index} inline />);
    return rendered;
  };

  const common = (index: number) => ({
    "data-block": index,
    "data-speaking": speaking === index ? "true" : "false",
    "aria-current": speaking === index ? ("true" as const) : undefined,
    dir: "auto" as const,
  });

  // The article's highest heading level sits one level under the page title, whatever the site called it.
  const hasH2 = blocks.some((b) => b.type === "h2");

  const nodes: JSX.Element[] = [];
  let recapPlaced = false;
  let i = 0;
  while (i < blocks.length) {
    const block = blocks[i];
    // The recap sits at the break, just before the paragraph the reader resumes at (before its list, if it is in one).
    if (a?.recap && !recapPlaced) {
      let runEnd = i;
      if (block.type === "li") while (runEnd + 1 < blocks.length && blocks[runEnd + 1].type === "li") runEnd++;
      if (a.recap.block >= i && a.recap.block <= runEnd) {
        nodes.push(<RecapBlock key="recap" blocks={blocks} />);
        recapPlaced = true;
      }
    }
    if (block.type === "li") {
      const items: JSX.Element[] = [];
      while (i < blocks.length && blocks[i].type === "li") {
        const idx = i;
        items.push(
          <li
            key={idx}
            {...common(idx)}
            className="reader-block matn-li"
            data-testid={`text-block-${idx}`}
          >
            {renderText(blocks[idx], idx)}
            {laneAfter(idx)}
            {a?.denseBlocks.has(idx) && <Unfold block={idx} ar={rtl} />}
          </li>,
        );
        i++;
      }
      nodes.push(
        <ul key={`list-${i}`} className="matn-ul">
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
          className="reader-block matn-h2"
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </h2>,
        ...laneAfter(idx),
      );
    } else if (block.type === "h3") {
      const Heading = hasH2 ? "h3" : "h2";
      nodes.push(
        <Heading
          key={idx}
          {...common(idx)}
          className="reader-block matn-h3"
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </Heading>,
        ...laneAfter(idx),
      );
    } else if (block.type === "quote") {
      nodes.push(
        <blockquote
          key={idx}
          {...common(idx)}
          className="reader-block matn-quote"
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </blockquote>,
        ...laneAfter(idx),
      );
      if (a?.denseBlocks.has(idx)) nodes.push(<Unfold key={`u-${idx}`} block={idx} ar={rtl} />);
    } else if (block.type === "pre") {
      nodes.push(
        <pre
          key={idx}
          data-block={idx}
          dir="ltr"
          className="reader-block matn-pre"
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </pre>,
      );
    } else if (block.type === "img") {
      // Only web addresses are shown; saves made before that was enforced may hold others.
      if (block.src && /^https?:\/\//i.test(block.src)) {
        nodes.push(
          <figure key={idx} className="matn-figure" data-testid={`image-block-${idx}`}>
            <img
              src={block.src}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="matn-img"
              onError={(e) => {
                e.currentTarget.parentElement?.setAttribute("hidden", "");
              }}
            />
            {block.text && (
              <figcaption dir="auto" className="matn-caption">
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
          className="reader-block matn-p"
          data-testid={`text-block-${idx}`}
        >
          {renderText(block, idx)}
        </p>,
        ...laneAfter(idx),
      );
      if (a?.denseBlocks.has(idx)) nodes.push(<Unfold key={`u-${idx}`} block={idx} ar={rtl} />);
    }
    i++;
  }

  return (
    <div className={`page${a?.lane ? " has-lane" : ""}`} dir={rtl ? "rtl" : "ltr"}>
      <article
        ref={setRef}
        lang={lang}
        dir={rtl ? "rtl" : "ltr"}
        tabIndex={-1}
        className={`matn reader-article text-foreground outline-none${rtl ? " is-ar" : ""}`}
        data-testid="article-reader-body"
      >
        {nodes}
      </article>
      {a?.lane && <MarginLane items={laneItems} watch={inner} />}
    </div>
  );
});
