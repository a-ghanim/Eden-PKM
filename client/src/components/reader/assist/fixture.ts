// Development only: stands in for Claude when the page is opened with ?assistFixture=1 (see AssistProvider).
// It is imported dynamically behind import.meta.env.DEV and does not exist in the production build.
import type { Assists, PlainWords, Recap } from "@shared/assist";
import { findWord, isParagraphBlock, paragraphNumberOf } from "@shared/assist";
import type { Block } from "@shared/schema";

const MARK = "assist-fixture-only-string";

function words(text: string): string[] {
  return (text.match(/[\p{L}\p{M}]{4,}/gu) ?? []).filter((w, i, all) => all.indexOf(w) === i);
}

/** ?glossFail=1: the first gloss comes back empty once (a retry fixes it); =2: it keeps failing. ?plainFail=1: Plain words fails once; =2 keeps failing. */
const flag = (name: string) => new URLSearchParams(window.location.search).get(name);
let assistCalls = 0;
let plainCalls = 0;
export function fixturePlainFails(): boolean {
  plainCalls++;
  const f = flag("plainFail");
  return f === "2" || (f === "1" && plainCalls === 1);
}

export function fixtureAssists(blocks: Block[], ar: boolean): Assists {
  const out = fixtureAssistsWhole(blocks, ar);
  assistCalls++;
  // ?crowd=1: three glossed words side by side in the first paragraph that has them, to see two labels collide.
  if (flag("crowd") === "1") {
    const at = blocks.findIndex((b) => /ancient Roman philosopher/.test(b.text));
    if (at >= 0) {
      out.glosses = out.glosses.filter((g) => g.block !== at);
      for (const [word, label] of [["ancient", "from long ago"], ["Roman", "of old Rome"], ["philosopher", "a thinker"]]) {
        out.glosses.push({ block: at, word, label, meaning: `${word}: a stand-in. (${MARK})`, other: "كلمة" });
      }
      out.glosses.sort((x, y) => x.block - y.block);
    }
  }
  const f = flag("glossFail");
  if (out.glosses[0] && (f === "2" || (f === "1" && assistCalls === 1))) out.glosses[0] = { ...out.glosses[0], meaning: "" };
  return out;
}

function fixtureAssistsWhole(blocks: Block[], ar: boolean): Assists {
  const seen = new Set<string>();
  const out: Assists = { lang: ar ? "ar" : "en", glosses: [], notes: [], dense: [], marks: [] };
  const paragraphs = blocks.map((b, i) => (isParagraphBlock(b) ? i : -1)).filter((i) => i >= 0);
  let glossed = 0;
  const earlier: string[] = [];
  blocks.forEach((b, i) => {
    if (!isParagraphBlock(b)) return;
    const text = b.text;
    const cap = Math.max(1, Math.ceil(text.split(/\s+/).length / 60));
    let n = 0;
    for (const w of words(text).sort((a, c) => c.length - a.length)) {
      if (n >= cap || glossed > 14) break;
      const key = w.toLowerCase();
      if (seen.has(key) || w.length < (ar ? 4 : 9)) continue;
      if (earlier.some((e) => findWord(e, w, 0, true) !== -1)) continue;
      seen.add(key);
      n++;
      glossed++;
      out.glosses.push({
        block: i,
        word: w,
        label: ar ? "edifice" : w.length > 11 ? "easier word" : "plain word",
        meaning: ar
          ? `A tall, grand building. Here: every great house of learning. (${MARK})`
          : `What “${w}” means as used in this sentence. Here: a stand-in for the real gloss. (${MARK})`,
        other: ar ? "بناء شامخ" : "كلمة",
      });
    }
    earlier.push(text);
    if (!ar) {
      const m = text.match(/(?<=[a-z,] )([A-Z][a-z]+ (?:[A-Z]\.? )?[A-Z][a-z]+)/);
      if (m && out.notes.length < 4 && !out.notes.some((x) => i - x.block < 3)) {
        out.notes.push({ block: i, name: m[1], title: m[1].split(" ").slice(-1)[0], text: "A stand-in for a person or work: who it is, and why it matters at this point." });
      }
    } else if (out.notes.length === 0 && paragraphs.indexOf(i) === 0) {
      const w = words(text)[0];
      if (w) out.notes.push({ block: i, name: w, title: `${w} (Read)`, text: "The first word of the Quran revealed (96:1). The article's case for reading rests on it." });
    }
  });
  const want = Math.max(1, Math.floor(paragraphs.length / 5));
  const long = paragraphs.filter((i) => blocks[i].text.length > 200).sort((a, c) => blocks[c].text.length - blocks[a].text.length);
  out.dense = long.slice(0, want).sort((a, c) => a - c);
  if (ar) {
    let marks = 0;
    for (const i of paragraphs) {
      for (const w of words(blocks[i].text)) {
        if (marks >= 4 || out.glosses.some((g) => g.word === w)) continue;
        if (w.length === 4) {
          // A passive-looking reading: damma on the first letter, fatha before the last.
          const v = w[0] + "ُ" + w.slice(1, -1) + "َ" + w.slice(-1);
          if (!out.marks.some((m) => m.word === w)) {
            out.marks.push({ block: i, word: w, vowelled: v });
            marks++;
          }
        }
      }
    }
  }
  return out;
}

export function fixturePlain(): PlainWords {
  return {
    parts: [
      { text: `In plain words: the first sentence, a stand-in. (${MARK})`, source: "" },
      { text: "The second sentence restates a later stretch.", source: "" },
      { text: "The third ends it.", source: "" },
    ],
  };
}

export function fixtureRecap(blocks: Block[], last: number): Recap {
  const n = paragraphNumberOf(blocks, last) - 1;
  return { where: "The argument so far, in one line. A stand-in for Claude's.", question: "what changes if the first claim is wrong?", from: Math.max(1, n - 1), to: Math.max(1, n) };
}
