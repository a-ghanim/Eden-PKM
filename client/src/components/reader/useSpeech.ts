import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Block } from "@shared/schema";
import { isSpeakable, SPEEDS } from "./lib";

const NOVELTY = new Set([
  "Albert", "Bad News", "Bahh", "Bells", "Boing", "Bubbles", "Cellos", "Good News", "Jester",
  "Organ", "Superstar", "Trinoids", "Whisper", "Wobble", "Zarvox", "Fred", "Junior", "Kathy", "Ralph",
]);

const QUALITY = /premium|enhanced|natural|google/i;

function voiceBaseName(voice: SpeechSynthesisVoice): string {
  return voice.name.replace(/\s*\(.*\)\s*$/, "").trim();
}

/** Pick the voice for a language: the default one, then a good one, then any; never a novelty voice. */
export function pickVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  const prefix = lang.toLowerCase();
  const ofLang = voices.filter(
    (v) => v.lang.toLowerCase().split(/[-_]/)[0] === prefix && !NOVELTY.has(voiceBaseName(v)),
  );
  if (ofLang.length === 0) return null;
  return ofLang.find((v) => v.default) ?? ofLang.find((v) => QUALITY.test(v.name)) ?? ofLang[0];
}

/** Chrome stops a single utterance after about 15 seconds, so a paragraph is spoken in pieces this long at most. */
const CHUNK_CHARS = 200;
/** How long to wait for the browser to list its voices before the first utterance. */
const VOICES_WAIT_MS = 1500;

/** A paragraph cut into sentence-sized pieces of about `max` characters, in order, with nothing lost. */
export function speechChunks(text: string, max = CHUNK_CHARS): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed ? [trimmed] : [];
  const sentences = trimmed.match(/[^.!?؟。！？]+[.!?؟。！？]+["'”’)\]]*\s*|[^.!?؟。！？]+$/g) ?? [trimmed];
  const pieces: string[] = [];
  for (const sentence of sentences) {
    let rest = sentence.trim();
    // One very long sentence is cut at the last space (or comma) before the limit.
    while (rest.length > max) {
      let cut = Math.max(rest.lastIndexOf(" ", max), rest.lastIndexOf("،", max), rest.lastIndexOf(",", max));
      if (cut < max / 2) cut = max;
      pieces.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) pieces.push(rest);
  }
  const chunks: string[] = [];
  for (const piece of pieces) {
    const last = chunks[chunks.length - 1];
    if (last !== undefined && last.length + 1 + piece.length <= max) chunks[chunks.length - 1] = `${last} ${piece}`;
    else chunks.push(piece);
  }
  return chunks;
}

/** The browser's voices; when it has not listed them yet, wait for them (or give up after a moment). */
function voicesReady(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  return new Promise((resolve) => {
    const now = synth.getVoices();
    if (now.length > 0) return resolve(now);
    const finish = () => {
      window.clearTimeout(timer);
      synth.removeEventListener("voiceschanged", onChange);
      resolve(synth.getVoices());
    };
    const onChange = () => {
      if (synth.getVoices().length > 0) finish();
    };
    const timer = window.setTimeout(finish, VOICES_WAIT_MS);
    synth.addEventListener("voiceschanged", onChange);
  });
}

export type SpeechStatus = "idle" | "speaking" | "paused";

interface Options {
  blocks: Block[];
  lang: string;
}

export function useSpeech({ blocks, lang }: Options) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [current, setCurrent] = useState<number | null>(null);
  /** The browser refused to speak, or its voice broke. Cleared by the next try. */
  const [failed, setFailed] = useState(false);
  const [rateIndex, setRateIndex] = useState(0);
  const rate = SPEEDS[rateIndex];

  // Each utterance gets a token; a cancelled one must not move the reader on.
  const token = useRef(0);
  const rateRef = useRef(rate);
  rateRef.current = rate;
  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, [supported]);

  const voice = useMemo(() => pickVoice(voices, lang), [voices, lang]);
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const voicesRef = useRef(voices);
  voicesRef.current = voices;
  const langRef = useRef(lang);
  langRef.current = lang;

  const nextSpeakable = useCallback((from: number, step: 1 | -1): number | null => {
    const list = blocksRef.current;
    for (let i = from; i >= 0 && i < list.length; i += step) {
      if (isSpeakable(list[i])) return i;
    }
    return null;
  }, []);

  const stop = useCallback(() => {
    token.current++;
    if (supported) {
      window.speechSynthesis.cancel();
      // A voice that was paused stays paused after cancel(); the next Listen would sit silent.
      window.speechSynthesis.resume();
    }
    setStatus("idle");
    setCurrent(null);
  }, [supported]);

  const speak = useCallback(
    (index: number) => {
      if (!supported) return;
      const first = nextSpeakable(index, 1);
      if (first === null) {
        stop();
        return;
      }
      const mine = ++token.current;
      window.speechSynthesis.cancel();
      // Next, Previous, or Listen after Stop, while paused: the engine must be running to say the new paragraph.
      window.speechSynthesis.resume();

      const say = (list: SpeechSynthesisVoice[]) => {
        const chosen = list === voicesRef.current ? voiceRef.current : pickVoice(list, langRef.current);
        // Voices are known and none speaks this language: say nothing, and let the bar say "No Arabic voice".
        if (list.length > 0 && !chosen) {
          setVoices(list);
          setStatus("idle");
          setCurrent(null);
          return;
        }
        const chunks = speechChunks(blocksRef.current[first].text);
        if (chunks.length === 0) {
          const following = nextSpeakable(first + 1, 1);
          if (following === null) {
            setStatus("idle");
            setCurrent(null);
          } else speak(following);
          return;
        }
        chunks.forEach((chunk, i) => {
          const utterance = new SpeechSynthesisUtterance(chunk);
          utterance.lang = chosen?.lang ?? langRef.current;
          if (chosen) utterance.voice = chosen;
          utterance.rate = rateRef.current;
          utterance.onerror = () => {
            if (token.current !== mine) return;
            setFailed(true);
            setStatus("idle");
            setCurrent(null);
          };
          // The paragraph is done only when its last piece is.
          if (i === chunks.length - 1) {
            utterance.onend = () => {
              if (token.current !== mine) return;
              const following = nextSpeakable(first + 1, 1);
              if (following === null) {
                setStatus("idle");
                setCurrent(null);
              } else {
                speak(following);
              }
            };
          }
          window.speechSynthesis.speak(utterance);
        });
      };

      setFailed(false);
      setCurrent(first);
      setStatus("speaking");
      if (voicesRef.current.length > 0) {
        say(voicesRef.current);
      } else if (window.speechSynthesis.getVoices().length > 0) {
        say(window.speechSynthesis.getVoices());
      } else {
        // The first utterance of the page: the voice list may not have arrived yet.
        voicesReady().then((list) => {
          if (token.current === mine) say(list);
        });
      }
    },
    [supported, nextSpeakable, stop],
  );

  const pause = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setStatus("paused");
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.resume();
    setStatus("speaking");
  }, [supported]);

  const next = useCallback(() => {
    if (current === null) return;
    const to = nextSpeakable(current + 1, 1);
    if (to !== null) speak(to);
  }, [current, nextSpeakable, speak]);

  const previous = useCallback(() => {
    if (current === null) return;
    const to = nextSpeakable(current - 1, -1);
    if (to !== null) speak(to);
  }, [current, nextSpeakable, speak]);

  const setRate = useCallback((value: number) => {
    const index = SPEEDS.indexOf(value as (typeof SPEEDS)[number]);
    if (index >= 0) setRateIndex(index);
  }, []);

  // A new rate applies from the next utterance, so restart the current paragraph at it, once.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (status === "speaking" && current !== null) speak(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rateIndex]);

  // Leaving the page stops the voice.
  useEffect(() => {
    return () => {
      token.current++;
      if (supported) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
      }
    };
  }, [supported]);

  const hasVoice = supported && voice !== null;
  // Voices load late on some browsers; until the list is known, don't claim there is none.
  const voicesKnown = voices.length > 0;

  return {
    supported,
    hasVoice,
    noVoice: supported ? voicesKnown && voice === null : true,
    status,
    failed,
    current,
    rate,
    start: speak,
    pause,
    resume,
    stop,
    next,
    previous,
    setRate,
  };
}
