import { Fragment, useState } from "react";
import type { SavedItem } from "@shared/schema";
import { partLang, repeatsStart, savedAgo, sourceName } from "./lib";

interface ReaderHeaderProps {
  item: SavedItem;
  rtl: boolean;
  isPhone: boolean;
  /** Reading time, e.g. "13 min read". Left out for a failed extraction. */
  minutes: string | null;
  /** Text of the first paragraph, so a standfirst that only repeats it can be left out. */
  firstParagraph?: string;
}

interface Part {
  text: string;
  lang: string;
}

export function ReaderHeader({ item, rtl, isPhone, minutes, firstParagraph }: ReaderHeaderProps) {
  const [heroFailed, setHeroFailed] = useState(false);

  // The source and the author are the publisher's words and carry their own language; the reading time
  // and the saved time are Orchard's, which ships in English.
  const parts: Part[] = [{ text: sourceName(item), lang: partLang(sourceName(item)) }];
  if (!isPhone && item.byline) parts.push({ text: item.byline, lang: partLang(item.byline) });
  if (minutes) parts.push({ text: minutes, lang: "en" });
  if (!isPhone) parts.push({ text: savedAgo(item.savedAt), lang: "en" });

  const metaText = "text-sm text-muted-foreground";
  const showStandfirst = Boolean(item.excerpt) && !repeatsStart(item.excerpt ?? "", firstParagraph);

  return (
    <header className="pt-8 md:pt-12 pb-6">
      <p dir={rtl ? "rtl" : undefined} className={`${metaText} ${rtl ? "text-right" : ""}`} data-testid="text-reader-meta">
        {parts.map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            <bdi lang={part.lang}>{part.text}</bdi>
          </Fragment>
        ))}
      </p>

      <h1
        dir="auto"
        lang={rtl ? "ar" : undefined}
        className={
          rtl
            ? "font-reader mt-3 text-[36px] md:text-[46px] leading-[1.35] font-semibold text-balance [overflow-wrap:anywhere]"
            : "font-serif mt-3 text-display-sm font-medium leading-tight text-balance [overflow-wrap:anywhere]"
        }
        data-testid="text-reader-title"
      >
        {item.title}
      </h1>

      {showStandfirst && (
        <p
          dir="auto"
          lang={rtl ? "ar" : undefined}
          className={`mt-4 text-muted-foreground line-clamp-3 [overflow-wrap:anywhere] ${rtl ? "font-reader text-lg leading-[1.8]" : "font-reader text-xl leading-snug"}`}
          data-testid="text-reader-standfirst"
        >
          {item.excerpt}
        </p>
      )}

      {item.imageUrl && !heroFailed && (
        <img
          src={item.imageUrl}
          alt=""
          referrerPolicy="no-referrer"
          decoding="async"
          className="mt-6 w-full h-[180px] md:h-[200px] object-cover rounded-xl bg-muted/30"
          onError={() => setHeroFailed(true)}
          data-testid="image-reader-hero"
        />
      )}
    </header>
  );
}
