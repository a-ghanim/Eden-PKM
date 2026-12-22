import { SAMPLE_BLOCKS, TUMBLED, STORY } from "@shared/sample";
import type { Block, Highlight } from "@shared/schema";

const KEPT = "they will be hearers of many things and will have learned nothing";
const keptAt = STORY[3].text.indexOf(KEPT);
export const PLATO_KEPT: Highlight = { id: "front-kept", block: 3, start: keptAt, end: keptAt + KEPT.length, text: KEPT, createdAt: 0 };

/** The passage the reader comes back to, in the night band. */
export const PLATO_LATER: Block[] = [{ type: "p", text: TUMBLED }];
export const LAST_WORD = "reply";

/** Words in each piece, counted from the Project Gutenberg texts (ebooks 1636, 575, 205 and 3600). */
export const SHELF = [
  { title: "Is writing bad for memory?", by: "Plato", words: SAMPLE_BLOCKS.reduce((n, b) => n + b.text.split(/\s+/).length, 0), at: `Stopped at “${LAST_WORD}”` },
  { title: "Of Studies", by: "Francis Bacon", words: 505, at: "Not opened yet" },
  { title: "Reading", by: "Henry David Thoreau", words: 3767, at: "Not opened yet" },
  { title: "Of Books", by: "Michel de Montaigne", words: 5989, at: "Not opened yet" },
] as const;

export const ASKS = [
  {
    q: "Was Socrates right?",
    a: "About paper, yes. A page says the same thing however often you ask it. But his complaint only reached you because Plato wrote it down, and now you have put a question to it.",
  },
  {
    q: "Say it more simply",
    a: "Writing looks alive, the way a portrait does, but it can’t answer you. Ask it what it meant and it repeats itself.",
  },
  {
    q: "Is that what Thamus said?",
    a: "Not quite. Thamus feared for the reader, who would stop remembering and only seem wise. Socrates is worried about the page. It can’t explain itself or choose who picks it up.",
  },
] as const;
