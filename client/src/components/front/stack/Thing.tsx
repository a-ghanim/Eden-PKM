import type { HTMLAttributes, Ref } from "react";
import { Globe, Image, FileText, MessageSquare, Play } from "lucide-react";
import type { Saved, Shape } from "./things";

function Inside({ saved, onLost }: { saved: Saved; onLost?: () => void }) {
  switch (saved.shape) {
    case "page":
      return (
        <>
          <span className="t-address">{saved.address}</span>
          <b>{saved.title}</b>
          <p>{saved.words}</p>
        </>
      );
    case "video":
      return (
        <>
          <b>{saved.title}</b>
          <span className="t-by">{saved.by}</span>
          <span className="t-play">
            <Play />
          </span>
          <span className="t-time">{saved.time}</span>
        </>
      );
    case "post":
      return (
        <>
          <span className="t-who">
            <i>{saved.by?.[0]}</i>
            <b>{saved.by}</b>
            <span>{saved.handle}</span>
          </span>
          <p>{saved.title}</p>
          <span className="t-when">{saved.when}</span>
        </>
      );
    case "picture":
      return <img src={saved.src} style={{ aspectRatio: saved.ratio }} alt="" draggable={false} referrerPolicy="no-referrer" onError={onLost} />;
    case "file":
      return (
        <>
          <i className="t-sheet">PDF</i>
          <span>
            <b>{saved.title}</b>
            {saved.from}
          </span>
        </>
      );
  }
}

/** Something saved, as it looks on a screen. */
/** `onLost`: its picture didn’t come. */
export function Thing({ saved, thingRef, onLost, ...rest }: { saved: Saved; thingRef?: Ref<HTMLDivElement>; onLost?: () => void } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div ref={thingRef} className={`thing is-${saved.shape}`} {...rest}>
      <Inside saved={saved} onLost={onLost} />
    </div>
  );
}

const MARKS: Record<Shape, typeof Globe> = { page: Globe, video: Play, post: MessageSquare, picture: Image, file: FileText };

/** The same thing once it is in the library: one line. */
export function Row({ saved }: { saved: Saved }) {
  const Mark = MARKS[saved.shape];
  return (
    <div className="saved-row">
      <Mark />
      <b>{saved.title}</b>
      {saved.from && <span>{saved.from}</span>}
    </div>
  );
}
