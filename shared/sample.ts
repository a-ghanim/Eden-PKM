import type { Assists, PlainPart } from "./assist";
import type { Block } from "./schema";

/**
 * Plato, Phaedrus, translated by Benjamin Jowett (out of copyright), word for word, and what Claude wrote for it:
 * https://www.gutenberg.org/ebooks/1636. The front page runs the reader on it and every new account starts with it.
 * Claude's side was written ahead; it keeps to the reader's own limits (ASSIST_LIMITS).
 */
const p = (text: string): Block => ({ type: "p", text });

export const STORY: Block[] = [
  p(
    "At the Egyptian city of Naucratis, there was a famous old god, whose name was Theuth; the bird which is called the Ibis is sacred to him, and he was the inventor of many arts, such as arithmetic and calculation and geometry and astronomy and draughts and dice, but his great discovery was the use of letters. […]",
  ),
  p(
    "But when they came to letters, This, said Theuth, will make the Egyptians wiser and give them better memories; it is a specific both for the memory and for the wit.",
  ),
  p(
    "Thamus replied: O most ingenious Theuth, the parent or inventor of an art is not always the best judge of the utility or inutility of his own inventions to the users of them. And in this instance, you who are the father of letters, from a paternal love of your own children have been led to attribute to them a quality which they cannot have; for this discovery of yours will create forgetfulness in the learners’ souls, because they will not use their memories; they will trust to the external written characters and not remember of themselves.",
  ),
  p(
    "The specific which you have discovered is an aid not to memory, but to reminiscence, and you give your disciples not truth, but only the semblance of truth; they will be hearers of many things and will have learned nothing; they will appear to be omniscient and will generally know nothing; they will be tiresome company, having the show of wisdom without the reality.",
  ),
];

export const SAMPLE_ASSISTS: Assists = {
  lang: "en",
  glosses: [
    { block: 0, word: "draughts", label: "checkers", meaning: "The board game checkers. Here: a game counts as an art, next to geometry.", other: "" },
    { block: 1, word: "specific", label: "remedy", meaning: "A medicine for one illness. Here: writing, sold as a cure for forgetting.", other: "" },
    { block: 2, word: "inutility", label: "uselessness", meaning: "The state of being no use. Here: an inventor can’t see it in his own invention.", other: "" },
    { block: 3, word: "semblance", label: "outward look", meaning: "How a thing looks, whatever it is. Here: students who sound wise and aren’t.", other: "" },
  ],
  notes: [
    { block: 0, name: "Theuth;", title: "Theuth", text: "Thoth, Egypt’s god of scribes. Plato borrows him to put writing on trial." },
    { block: 2, name: "Thamus", title: "Thamus", text: "King of Egypt in the story. He judges each invention as it is shown to him." },
  ],
  dense: [2],
  marks: [],
};

export const SAMPLE_PLAIN: Record<number, PlainPart[]> = {
  2: [
    {
      text: "The person who invents a thing is a poor judge of what it will do to people.",
      source: "the parent or inventor of an art is not always the best judge of the utility or inutility of his own inventions to the users of them",
    },
    {
      text: "You love writing like a child of yours, so you promise something it can’t do.",
      source: "from a paternal love of your own children have been led to attribute to them a quality which they cannot have",
    },
    {
      text: "People will stop using their memories, because the page remembers for them.",
      source: "because they will not use their memories; they will trust to the external written characters",
    },
  ],
};

/** Later in the same piece. The front page asks about it, and comes back to its last sentence. */
export const SILENCE =
  "I cannot help feeling, Phaedrus, that writing is unfortunately like painting; for the creations of the painter have the attitude of life, and yet if you ask them a question they preserve a solemn silence. And the same may be said of speeches. You would imagine that they had intelligence, but if you want to know anything and put a question to one of them, the speaker always gives one unvarying answer.";
export const TUMBLED =
  "And when they have been once written down they are tumbled about anywhere among those who may or may not understand them, and know not to whom they should reply, to whom not: and, if they are maltreated or abused, they have no parent to protect them; and they cannot protect or defend themselves.";

/** The piece a new account starts with: the story, then that passage. */
export const SAMPLE_BLOCKS: Block[] = [...STORY.slice(0, 3), p(`${STORY[3].text} […]`), p(`${SILENCE} ${TUMBLED}`)];
