import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "@/components/reader/reader.css";
import "@/components/front/front.css";
import { DemoAssist, usePutBack } from "@/components/front/DemoAssist";
import { FrontBar } from "@/components/front/FrontBar";
import { Stack } from "@/components/front/stack/Stack";
import { InkKey, Noted, Specimen, useInked } from "@/components/front/Specimen";
import { ASKS, LAST_WORD, SHELF, PLATO_KEPT, PLATO_LATER } from "@/components/front/content";
import { SAMPLE_ASSISTS, SAMPLE_PLAIN, SILENCE, STORY } from "@shared/sample";
import { ReaderArticle } from "@/components/reader/ReaderArticle";
import { minutesForWords } from "@/components/reader/lib";
import { useAssist } from "@/components/reader/assist/AssistProvider";
import { useSpeech } from "@/components/reader/useSpeech";
import { useTheme } from "@/components/ThemeProvider";
import { useIsMobile } from "@/hooks/use-mobile";

const GLOSS = "g:1:specific";
const NOTE = "n:0:Theuth;";
const DENSE = 2;
const NO_HIGHLIGHTS: never[] = [];

function useWide(px: number): boolean {
  const [wide, setWide] = useState(() => window.innerWidth >= px);
  useEffect(() => {
    const query = window.matchMedia(`(min-width: ${px}px)`);
    const read = () => setWide(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, [px]);
  return wide;
}

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Brings what a button changed into view, only when it is out of view. */
function show(el: Element | null) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top < 80 || r.bottom > window.innerHeight - 80) el.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
}

/** The four things to try, beside the text they work on. A second press puts each one back. */
function TryList({ kept, onKeep }: { kept: boolean; onKeep: () => void }) {
  const a = useAssist()!;
  const putBack = usePutBack();
  // Pressing outside an open note closes it before the click arrives, so what was open is remembered from the press.
  const openAtPress = useRef(false);
  const root = () => document.getElementById("try");
  const byAnn = (key: string) => root()?.querySelector<HTMLElement>(`[data-ann="${key}"]`) ?? null;
  const glossGone = !a.annotations.get(1)?.some((x) => x.key === GLOSS);
  const noteGone = !a.annotations.get(0)?.some((x) => x.key === NOTE);
  const rows = [
    {
      label: "Explain a hard word",
      on: a.openGloss?.key === GLOSS,
      gone: glossGone,
      run: () => {
        const el = byAnn(GLOSS);
        show(el);
        el?.click();
      },
    },
    {
      label: "Say who someone is",
      on: a.litNote === NOTE || a.openNote?.key === NOTE,
      gone: noteGone,
      run: () => {
        const el = byAnn(NOTE);
        const wasOpen = openAtPress.current;
        openAtPress.current = false;
        if (!el || (wasOpen && !a.lane)) return a.setOpenNote(null);
        if (a.lane) {
          show(el);
          el.click();
          return;
        }
        // A scroll closes the note, and on a phone it covers the lower half: bring the word up first, then open it.
        const r = el.getBoundingClientRect();
        if (r.top < 80 || r.bottom > window.innerHeight * 0.55) window.scrollBy({ top: r.top - 140, behavior: "instant" });
        window.setTimeout(() => el.click(), 80);
      },
    },
    {
      label: "Put a paragraph in plain words",
      on: Boolean(a.plain[DENSE]?.open),
      gone: false,
      run: () => {
        a.togglePlain(DENSE);
        window.setTimeout(() => show(document.getElementById(`unfold-${DENSE}`)), 30);
      },
    },
    {
      label: "Keep a line",
      on: kept,
      gone: false,
      run: () => {
        onKeep();
        window.setTimeout(() => show(root()?.querySelector(".reader-wash") ?? null), 30);
      },
    },
  ];
  return (
    <ul className="try-list">
      {rows.map((row) => (
        <li key={row.label}>
          <button type="button" aria-pressed={row.on} onPointerDown={() => (openAtPress.current = a.openNote?.key === NOTE)} onClick={row.gone ? putBack : row.run}>
            {row.gone ? "Put it back" : row.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

function PlatoReader({ kept, setKept, onSignUp }: { kept: boolean; setKept: (kept: boolean) => void; onSignUp: () => void }) {
  const a = useAssist()!;
  return (
    <div className="desk">
      <div className="desk-rail">
        <h2>Help stays beside the text.</h2>
        <p>This is the reader itself. Press an underlined word or a dot, or start here.</p>
        <TryList kept={kept} onKeep={() => setKept(!kept)} />
      </div>
      <div className="desk-text">
        <div className="piece">
          <h3>Phaedrus</h3>
          <p>Plato, translated by Benjamin Jowett</p>
        </div>
        <ReaderArticle
          blocks={STORY}
          highlights={kept ? [PLATO_KEPT] : NO_HIGHLIGHTS}
          rtl={false}
          lang="en"
          speaking={null}
          flashId={null}
          asked={NO_HIGHLIGHTS}
          onMarkOpen={() => a.showToast("In your account this line is kept.", { label: "Remove", run: () => setKept(false) })}
        />
        <p className="after-text">
          Your own articles get the same help.{" "}
          <button type="button" className="front-link" onClick={onSignUp}>
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
}

const ASKED = "if you ask them a question they preserve a solemn silence";
const askedAt = SILENCE.indexOf(ASKED);

function Ask() {
  const [at, setAt] = useState(0);
  return (
    <section className="ask" aria-labelledby="ask-title">
      <h2 id="ask-title">Ask about what you’re reading.</h2>
      <div className="ask-body">
        <blockquote className="ask-passage">
          <p>
            {SILENCE.slice(0, askedAt)}
            <mark>{ASKED}</mark>
            {SILENCE.slice(askedAt + ASKED.length)}
          </p>
          <footer>Plato, Phaedrus. Socrates is speaking.</footer>
        </blockquote>
        <div>
          <ul className="ask-list">
            {ASKS.map((item, i) => (
              <li key={item.q}>
                <button type="button" aria-pressed={at === i} aria-controls="ask-answer" onClick={() => setAt(i)}>
                  {item.q}
                </button>
              </li>
            ))}
          </ul>
          <div id="ask-answer" className="ask-answer front-answer" role="region" aria-label="Claude’s answer" aria-live="polite">
            <span className="answer-from">Claude</span>
            <p key={at} className="assist-in">
              {ASKS[at].a}
            </p>
          </div>
          <p className="ask-note">
            Sample answers. In your account Claude answers live.
          </p>
        </div>
      </div>
    </section>
  );
}

function Night() {
  const speech = useSpeech({ blocks: PLATO_LATER, lang: "en" });
  const text = PLATO_LATER[0].text;
  const cut = text.indexOf(LAST_WORD);
  const speaking = speech.status !== "idle";
  const listenButton = useRef<HTMLButtonElement>(null);
  const listen = speech.noVoice
    ? "No voice on this device"
    : speech.status === "speaking"
      ? "Pause"
      : speech.status === "paused"
        ? "Resume"
        : "Listen to it";
  const press = () => {
    if (speech.status === "speaking") speech.pause();
    else if (speech.status === "paused") speech.resume();
    else speech.start(0);
  };
  return (
    <section className="night" aria-labelledby="night-title">
      <div className="night-in">
        <div className="night-words">
          <h2 id="night-title">Stop anywhere.</h2>
          <p className="night-lead">Orchard marks where you stopped. Come back days later and Claude says where the argument was. Or have Orchard read it to you.</p>
          <div className="recap" role="region" aria-label="Where you were">
            <div className="recap-head">
              <span>Where you were</span>
            </div>
            <p>Thamus: writing gives the look of wisdom. Socrates adds that it can’t reply.</p>
            <p>
              <b>Keep in mind:</b> what would a page need before it could defend itself?
            </p>
          </div>
          <div className="night-listen">
            <button ref={listenButton} type="button" className="front-button is-line" disabled={speech.noVoice} onClick={press} data-testid="button-front-listen">
              {listen}
            </button>
            {speaking && (
              <button type="button" className="front-link" onClick={() => (speech.stop(), listenButton.current?.focus())}>
                Stop
              </button>
            )}
            <span role="status">{speech.failed ? "This browser couldn’t read it aloud." : ""}</span>
          </div>
        </div>
        <div className="matn" lang="en">
          <p className="reader-block matn-p" data-speaking={speaking ? "true" : "false"}>
            {text.slice(0, cut)}
            <span className="last-read">{LAST_WORD}</span>
            {text.slice(cut + LAST_WORD.length)}
          </p>
        </div>
      </div>
    </section>
  );
}

interface LandingPageProps {
  onSignUp: () => void;
  onSignIn: () => void;
}

export default function LandingPage({ onSignUp, onSignIn }: LandingPageProps) {
  const { holdTheme } = useTheme();
  const inked = useInked();
  const phone = useIsMobile();
  const lane = useWide(980) && !phone;
  const [kept, setKept] = useState(false);
  const demo = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    holdTheme("light");
    return () => holdTheme(null);
  }, [holdTheme]);

  return (
    <div className="reader-page front">
      <FrontBar action={{ label: "Sign in", run: onSignIn }} />
      <main>
        <section className="hero">
          <div className="hero-in">
            <h1 className={inked ? "is-inked" : undefined}>
              Read what you <Noted note="and never open">save.</Noted>
            </h1>
            <div className="hero-words">
              <p className="hero-lead">
                Orchard is a reader for the articles you keep meaning to get to. Claude helps in the margin and leaves the author’s words alone.
              </p>
              <div className="hero-actions">
                <button type="button" className="front-button" onClick={onSignUp} data-testid="button-get-started">
                  Create an account
                </button>
                <button
                  type="button"
                  className="front-link"
                  onClick={() => demo.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" })}
                  data-testid="button-try"
                >
                  Try it below
                </button>
              </div>
              <InkKey />
            </div>
          </div>
          <Stack />
        </section>

        <section id="try" ref={demo} className="try" aria-label="Try the reader">
          <DemoAssist id="front-plato" blocks={STORY} data={SAMPLE_ASSISTS} plainWords={SAMPLE_PLAIN} lane={lane} phone={phone}>
            <PlatoReader kept={kept} setKept={setKept} onSignUp={onSignUp} />
          </DemoAssist>
        </section>

        <Ask />

        <Night />

        <section className="saving" aria-labelledby="saving-title">
          <div>
            <h2 id="saving-title">Start with one article.</h2>
            <button type="button" className="front-button" onClick={onSignUp}>
              Create an account
            </button>
            <Specimen className="sleeve" />
          </div>
          <div className="saving-body">
            <h3 className="shelf-label">An example shelf</h3>
            <ul className="shelf">
              {SHELF.map((piece) => (
                <li key={piece.title}>
                  <span className="shelf-title">{piece.title}</span>
                  <span className="shelf-by">
                    {piece.by} · {minutesForWords(piece.words)} min
                  </span>
                  <span className={piece.at === "Not opened yet" ? "shelf-at" : "shelf-at is-open"}>{piece.at}</span>
                </li>
              ))}
            </ul>
            <h3 className="shelf-label">Ways to save</h3>
            <dl className="ways">
              <div>
                <dt>A link</dt>
                <dd>Paste it. Orchard keeps the text and drops the rest of the page.</dd>
              </div>
              <div>
                <dt>A button in your browser</dt>
                <dd>Add it once. After that, one click on a computer saves most pages.</dd>
              </div>
              <div>
                <dt>A file</dt>
                <dd>PDF, HTML, Markdown or plain text. Orchard keeps the first 50,000 characters.</dd>
              </div>
              <div>
                <dt>Your old bookmarks</dt>
                <dd>The first 100 links from your browser’s export file.</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
      <footer className="front-foot">
        <p>
          Made by <a href="https://abdou-ghanim.pages.dev">Abdou Ghanim</a>. The code is on <a href="https://github.com/a-ghanim/Eden-PKM">GitHub</a>.
        </p>
        <p>
          Text: Plato’s <a href="https://www.gutenberg.org/ebooks/1636">Phaedrus</a>, tr. Jowett.
        </p>
      </footer>
    </div>
  );
}
