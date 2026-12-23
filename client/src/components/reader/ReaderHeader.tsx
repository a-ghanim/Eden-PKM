import { Fragment, useState } from "react";
import type { SavedItem } from "@shared/schema";
import { videoOf } from "@shared/video";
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

  const player = item.kind === "video" ? videoOf(item.url) : null;
  const metaText = "meta";
  const showStandfirst = Boolean(item.excerpt) && !repeatsStart(item.excerpt ?? "", firstParagraph);

  return (
    <header className="article-head">
      <p dir={rtl ? "rtl" : undefined} className={`${metaText}${rtl ? " is-rtl" : ""}`} data-testid="text-reader-meta">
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
        className={rtl ? "head-title is-ar" : "head-title"}
        data-testid="text-reader-title"
      >
        {item.title}
      </h1>

      {showStandfirst && (
        <p
          dir="auto"
          lang={rtl ? "ar" : undefined}
          className={rtl ? "standfirst is-ar" : "standfirst"}
          data-testid="text-reader-standfirst"
        >
          {item.excerpt}
        </p>
      )}

      {player && (
        <iframe
          src={player.src}
          title={item.title}
          className={player.tall ? "head-player is-tall" : "head-player"}
          allow="encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          allowFullScreen
          loading="lazy"
        />
      )}

      {item.kind === "image" && item.imageUrl && !heroFailed && (
        <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" className="head-picture">
          <img src={item.imageUrl} alt={item.summary || item.title} onError={() => setHeroFailed(true)} />
          <span className="sr-only">Open the picture at full size</span>
        </a>
      )}

      {item.imageUrl && !heroFailed && !player && item.kind !== "image" && (
        <img
          src={item.imageUrl}
          alt=""
          referrerPolicy="no-referrer"
          decoding="async"
          className="head-image"
          onError={() => setHeroFailed(true)}
          data-testid="image-reader-hero"
        />
      )}
    </header>
  );
}
