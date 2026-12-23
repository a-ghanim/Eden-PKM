import type { HTMLAttributes, Ref } from "react";
import { Globe, Image, FileText, MessageSquare, Play } from "lucide-react";
import type { Saved, Shape } from "./things";

function Inside({ saved }: { saved: Saved }) {
  switch (saved.shape) {
    case "page":
      return (
        <>
          <span className="t-address">info.cern.ch/hypertext/WWW/TheProject.html</span>
          <b>World Wide Web</b>
          <p>
            The WorldWideWeb (W3) is a wide-area <u>hypermedia</u> information retrieval initiative aiming to give universal access to a large universe of documents.
          </p>
        </>
      );
    case "video":
      return (
        <>
          <b>{saved.title}</b>
          <span className="t-by">Douglas Engelbart, 1968</span>
          <span className="t-play">
            <Play />
          </span>
          <span className="t-time">1:40:52</span>
        </>
      );
    case "post":
      return (
        <>
          <span className="t-who">
            <i>j</i>
            <b>jack</b> @jack
          </span>
          <p>{saved.title}</p>
          <span className="t-when">21 March 2006</span>
        </>
      );
    case "picture":
      return <img src="/demo/first-bug-s.jpg" alt="" draggable={false} />;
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
export function Thing({ saved, thingRef, ...rest }: { saved: Saved; thingRef?: Ref<HTMLDivElement> } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div ref={thingRef} className={`thing is-${saved.shape}`} {...rest}>
      <Inside saved={saved} />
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
