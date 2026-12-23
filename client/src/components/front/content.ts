import { TUMBLED, STORY } from "@shared/sample";
import { PAGE, PICTURE, POST, LETTER, VIDEO } from "./stack/things";
import type { Block, Highlight } from "@shared/schema";

const KEPT = "they will be hearers of many things and will have learned nothing";
const keptAt = STORY[3].text.indexOf(KEPT);
export const PLATO_KEPT: Highlight = { id: "front-kept", block: 3, start: keptAt, end: keptAt + KEPT.length, text: KEPT, createdAt: 0 };

/** The passage the reader comes back to, in the night band. */
export const PLATO_LATER: Block[] = [{ type: "p", text: TUMBLED }];
export const LAST_WORD = "reply";

/** The demo's own library (server/demo/index.ts), as it says it there. */
export const SHELF = [
  { ...LETTER, at: "4 min left" },
  { ...VIDEO, at: "Video" },
  { ...PICTURE, at: "Picture" },
  { ...POST, at: "Post" },
  { ...PAGE, at: "1 min" },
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
