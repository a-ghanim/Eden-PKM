import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./ways.css";
import { Spine, type Volume } from "../stack/Spine";
import { EMERSON } from "../stack/volumes";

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

const LINK = "classics.mit.edu/Plato/phaedrus.html";
const PHAEDRUS: Volume = { title: "Phaedrus", by: "Plato", line: "", size: "m", cloth: "paper" };
/** A PDF goes by its file name; Orchard doesn't know who wrote it. */
const STUDIES: Volume = { title: "Of Studies", by: "", line: "", size: "m", cloth: "paper" };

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
      <Spine volume={PHAEDRUS} />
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
        <b>Self-Reliance</b>
        <i />
        <i />
        <i />
        <div className="w-notice">Saved to Orchard</div>
      </div>
      <Spine volume={EMERSON} />
      <Hand />
    </>
  );
}

function File() {
  return (
    <>
      <div className="w-ghost" />
      <div className="w-drop">
        <span>Drop a file</span>
      </div>
      <Spine volume={STUDIES} />
      <div className="w-sheet">
        <i />
        <i />
        <i />
        <i />
        <span>Of Studies.pdf</span>
      </div>
      <Hand />
    </>
  );
}

/** Width, how far along it lies, and what it is printed on. The first is at the bottom. */
const HEAP: [number, number, string][] = [
  [17, 0, "ink"],
  [14, 2, "paper"],
  [16, 0.5, "tint"],
  [12, 3, "paper"],
  [15, 1, "ink"],
  [13, 2.6, "tint"],
  [15.5, 0.4, "paper"],
  [11, 3.4, "paper"],
  [13.5, 1.6, "ink"],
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
        {HEAP.map(([w, x, cloth], i) => (
          <i key={i} className={`on-${cloth}`} style={{ width: `${w}em`, marginInlineStart: `${x}em`, "--i": i } as CSSProperties} />
        ))}
      </div>
      <Hand />
    </>
  );
}

const WAYS = [
  { name: "link", title: "A link", says: "Paste it. Orchard keeps the text and drops the rest of the page.", Scene: Link },
  { name: "button", title: "A button in your browser", says: "Add it once. After that, one click on a computer saves most pages.", Scene: Button },
  { name: "file", title: "A file", says: "PDF, HTML, Markdown or plain text. Orchard keeps the first 50,000 characters.", Scene: File },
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
