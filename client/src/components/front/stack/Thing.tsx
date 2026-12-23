import type { HTMLAttributes, Ref } from "react";
import { Globe, Image, FileText, MessageSquare, Play } from "lucide-react";
import type { Saved, Shape } from "./things";

/** What is on the screen at the start of Engelbart's demo. */
const LIST = ["ORANGES", "APPLES", "BANANAS", "CARROTS", "SOUP", "NEWSPAPER", "LETTUCE", "FRENCH BREAD"];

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
          <ol>
            {LIST.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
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
    case "tab":
      return (
        <>
          <Globe />
          <span>{saved.title}</span>
          <i className="t-shut" />
        </>
      );
    case "link":
      return <span>fourmilab.ch/babbage/sketch.html</span>;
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

const MARKS: Record<Shape, typeof Globe> = { page: Globe, tab: Globe, link: Globe, video: Play, post: MessageSquare, picture: Image, file: FileText };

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
