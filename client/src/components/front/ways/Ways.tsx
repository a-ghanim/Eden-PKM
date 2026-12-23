import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./ways.css";
import { Row } from "../stack/Thing";
import { PAGE, PICTURE, TAB } from "../stack/things";

/** How long one scene runs, and how far each starts behind the one before it. */
const RUN = 4000;
const APART = 500;

function Hand({ children }: { children?: ReactNode }) {
  return (
    <div className="hand">
      <svg viewBox="0 0 16 22">
        <path d="M1.5 1.5v16l4-3.8 2.6 6.2 3-1.3-2.6-6h5.6z" />
      </svg>
      {children}
    </div>
  );
}

const LINK = "info.cern.ch/hypertext/WWW";
/** The row in the scene is narrow, so the name is the one Claude would shorten it to. */
const BUG = { ...PICTURE, title: "First case of bug", from: "Uploaded" };

function Link() {
  return (
    <>
      <div className="w-field is-address">
        <span className="w-picked">{LINK}</span>
      </div>
      <span className="w-tag is-copy">Copy</span>
      <div className="w-field is-paste">
        <span className="w-hint">Paste a link</span>
        <span className="w-pasted">{LINK}</span>
      </div>
      <span className="w-tag is-put">Paste</span>
      <Row saved={PAGE} />
      <Hand />
    </>
  );
}

function Button() {
  return (
    <>
      <div className="w-window">
        <div className="w-bar">
          <span>Mail</span>
          <span>Maps</span>
          <span className="w-save">Save to Orchard</span>
        </div>
        <b>{TAB.title}</b>
        <i />
        <i />
        <i />
        <div className="w-notice">Saved to Orchard</div>
      </div>
      <Row saved={TAB} />
      <Hand />
    </>
  );
}

function File() {
  return (
    <>
      <div className="w-ghost" />
      <div className="w-drop">
        <span>Drop it here</span>
      </div>
      <Row saved={BUG} />
      <div className="w-sheet is-picture">
        <img src="/demo/first-bug-s.jpg" alt="" draggable={false} loading="lazy" />
      </div>
      <Hand />
    </>
  );
}

/** How long each link is, and how far along it lies. The first is at the bottom. */
const HEAP: [number, number][] = [
  [17, 0],
  [14, 2],
  [16, 0.5],
  [12, 3],
  [15, 1],
  [13, 2.6],
  [15.5, 0.4],
  [11, 3.4],
  [13.5, 1.6],
];

function Bookmarks() {
  return (
    <>
      <div className="w-upload">
        <span className="w-send">Upload 1 file</span>
      </div>
      <div className="w-sheet is-list">
        <i />
        <i />
        <i />
        <i />
        <span>bookmarks.html</span>
      </div>
      <div className="w-count" />
      <div className="w-heap">
        {HEAP.map(([w, x], i) => (
          <i key={i} style={{ width: `${w}em`, marginInlineStart: `${x}em`, "--i": i } as CSSProperties} />
        ))}
      </div>
      <Hand />
    </>
  );
}

const WAYS = [
  { name: "link", title: "A link", says: "To a page, a video or a post. Orchard keeps the words and drops the rest of the page.", Scene: Link },
  { name: "button", title: "A button in your browser", says: "Add it once. After that, one click on a computer saves most pages.", Scene: Button },
  { name: "file", title: "A screenshot or a file", says: "Paste it or drop it anywhere in your library. Claude copies the words out of pictures. PDF, HTML, Markdown and plain text work too.", Scene: File },
  { name: "bookmarks", title: "Your old bookmarks", says: "Upload your browser’s export file. Orchard takes the first 100 links.", Scene: Bookmarks },
] as const;

/** One way in, acted out once when it comes into view, and again when it is pointed at or tapped. */
function Way({ name, title, says, Scene, wait }: (typeof WAYS)[number] & { wait: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const until = useRef(Infinity);
  const [take, setTake] = useState(0);

  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        until.current = performance.now() + RUN + wait;
        setTake(1);
      },
      { threshold: 0.6 },
    );
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, [wait]);

  const again = () => {
    if (performance.now() < until.current) return;
    until.current = performance.now() + RUN;
    setTake((n) => n + 1);
  };

  return (
    <li>
      <div ref={stage} className="way" aria-hidden="true" onPointerEnter={(e) => e.pointerType === "mouse" && again()} onClick={again}>
        <div key={Math.max(1, take)} className={`way-in is-${name}`} data-on={take > 0 || undefined} style={{ "--late": take > 1 ? "0ms" : `${wait}ms` } as CSSProperties}>
          <Scene />
        </div>
      </div>
      <h4>{title}</h4>
      <p>{says}</p>
    </li>
  );
}

export function Ways() {
  return (
    <div className="ways">
      <h3 className="shelf-label">Ways to save</h3>
      <ul>
        {WAYS.map((way, i) => (
          <Way key={way.name} {...way} wait={i * APART} />
        ))}
      </ul>
    </div>
  );
}
