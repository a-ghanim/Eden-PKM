import { randomUUID } from "crypto";
import { and, eq, lt } from "drizzle-orm";
import type { AssistGloss, AssistNote, PlainPart } from "@shared/assist";
import { assistCache, assistFeedback, pictures, savedItems, users, type Block, type SavedItem } from "@shared/schema";
import { validateAssists } from "../assist";
import { db } from "../db";
import { addSample } from "../sample";
import { FIRST_PAGE, MACHINES, NOTE_G } from "./texts";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** One save in the demo, and Claude's side of it, written ahead so that opening it makes no call. */
interface Piece {
  about: Pick<SavedItem, "url" | "title" | "domain" | "summary" | "tags" | "concepts"> & Partial<SavedItem>;
  blocks: Block[];
  glosses?: Omit<AssistGloss, "other">[];
  notes?: AssistNote[];
  dense?: number[];
  plain?: Record<number, PlainPart[]>;
}

const CREATING = "we are ourselves creating our own successors";

const PIECES: Record<"machines" | "bug" | "engelbart" | "firstPost" | "noteG" | "firstPage", Piece> = {
  machines: {
    about: {
      url: "https://www.gutenberg.org/ebooks/6173",
      title: "Darwin among the Machines",
      byline: "Samuel Butler, 1863",
      siteName: "Project Gutenberg",
      domain: "gutenberg.org",
      summary: "A letter to a New Zealand newspaper, four years after Darwin’s Origin. Machines are evolving faster than we are, and we are the ones doing it for them.",
      tags: ["Machines"],
      concepts: ["Evolution", "Machines", "Dependence", "Thinking machines"],
    },
    blocks: MACHINES,
    glosses: [
      { block: 2, word: "advisedly", label: "on purpose", meaning: "After thinking about it. Here: calling machines a “kingdom” is no slip." },
      { block: 2, word: "antediluvian", label: "from before Noah", meaning: "From before the biblical flood, so very old. Here: how today’s machines will look one day." },
      { block: 3, word: "subservience", label: "usefulness", meaning: "Serving as a means to something. Here: machines survive when they are useful to people." },
      { block: 4, word: "diffidence", label: "shyness", meaning: "Lack of confidence in oneself. Here: he is only half serious about it." },
      { block: 4, word: "cumbrous", label: "bulky", meaning: "Large and awkward. Here: the tower clocks that watches came from." },
      { block: 4, word: "saurians", label: "great reptiles", meaning: "Lizards and their kin. Here: the dinosaurs." },
      { block: 5, word: "acme", label: "peak", meaning: "The highest point. Here: the most a wise person could hope to become." },
      { block: 6, word: "parturition", label: "birth", meaning: "Giving birth. Here: machines need us to make more machines." },
      { block: 8, word: "acquiescent", label: "giving in", meaning: "Accepting without protest. Here: we don’t even mind being tied to them." },
    ],
    notes: [
      { block: 1, name: "Great Eastern", title: "Great Eastern", text: "The largest ship of its day, launched in 1858, with paddles, a screw and sails." },
      { block: 5, name: "insolence of office", title: "Hamlet", text: "From “To be, or not to be”: the list of what people put up with in life." },
      { block: 10, name: "CELLARIUS", title: "Cellarius", text: "Butler’s pen name here. The idea grew into the machine chapters of Erewhon, 1872." },
    ],
    dense: [3, 6],
    plain: {
      3: [
        { text: "We don’t know enough to sort machines into families and species, the way naturalists sort animals.", source: "our knowledge both of natural history and of machinery is too small to enable us to undertake the gigantic task of classifying machines into the genera and sub-genera, species, varieties and sub-varieties" },
        { text: "What decides which machines last is how useful they are to people.", source: "subservience to the use of man has played that part among machines which natural selection has performed in the animal and vegetable kingdom" },
        { text: "Some even carry leftover parts that do nothing now, from the machines they came from.", source: "feebly developed and perfectly useless, yet serving to mark descent from some ancestral type" },
      ],
      6: [
        { text: "One day we will be to machines what dogs and horses are to us.", source: "man will have become to the machine what the horse and the dog are to man" },
        { text: "They will treat us well, because they can’t live without us.", source: "it is reasonable to suppose that the machines will treat us kindly, for their existence is as dependent upon ours as ours is upon the lower animals" },
        { text: "Neither side can do without the other, and for now they need us even to have offspring.", source: "Each race is dependent upon the other for innumerable benefits" },
      ],
    },
  },
  bug: {
    about: {
      kind: "image",
      url: "https://commons.wikimedia.org/wiki/File:First_Computer_Bug,_1947.jpg",
      title: "First actual case of bug being found",
      siteName: "Wikimedia Commons",
      domain: "commons.wikimedia.org",
      imageUrl: "/demo/first-bug.jpg",
      summary: "The logbook of the Harvard Mark II, 9 September 1947, with the moth that stopped it taped to the page.",
      tags: ["Machines"],
      concepts: ["Debugging", "Machines", "Firsts"],
      whole: true,
    },
    blocks: [
      { type: "p", text: "1545. Relay #70 Panel F (moth) in relay." },
      { type: "p", text: "First actual case of bug being found." },
      { type: "p", text: "1630 arctangent started. 1700 closed down." },
    ],
    glosses: [{ block: 0, word: "relay", label: "switch", meaning: "A switch worked by electricity. Here: one of the thousands that did the machine’s arithmetic." }],
  },
  engelbart: {
    about: {
      kind: "video",
      url: "https://www.youtube.com/watch?v=yJDv-zdhzMY",
      title: "The Mother of All Demos, presented by Douglas Engelbart (1968)",
      byline: "Marcel",
      siteName: "YouTube",
      domain: "youtube.com",
      imageUrl: "https://i.ytimg.com/vi/yJDv-zdhzMY/hqdefault.jpg",
      summary: "",
      tags: ["The web"],
      concepts: ["Augmentation", "Hypertext", "Tools for thought", "Firsts"],
      whole: true,
    },
    blocks: [],
  },
  firstPost: {
    about: {
      kind: "post",
      url: "https://x.com/jack/status/20",
      title: "jack on X",
      byline: "jack",
      siteName: "X",
      domain: "x.com",
      summary: "just setting up my twttr",
      tags: ["The web"],
      concepts: ["The web", "Firsts"],
      whole: true,
    },
    blocks: [{ type: "p", text: "just setting up my twttr" }],
  },
  noteG: {
    about: {
      url: "https://www.fourmilab.ch/babbage/sketch.html",
      title: "Note G, on the Analytical Engine",
      byline: "Ada Lovelace, 1843",
      siteName: "Fourmilab",
      domain: "fourmilab.ch",
      summary: "What a computer can and can’t do, written a century before there was one. It can’t start anything by itself, but it may change how we think.",
      tags: ["Machines"],
      concepts: ["Machines", "Originality", "Thinking machines", "Tools for thought"],
    },
    blocks: NOTE_G,
    glosses: [
      { block: 0, word: "tenable", label: "defensible", meaning: "Able to be held against criticism. Here: what can fairly be claimed for the engine." },
      { block: 1, word: "pretensions", label: "claims", meaning: "Claims to be something. Here: the engine doesn’t claim to think anything up." },
      { block: 1, word: "amenable", label: "open", meaning: "Easily handled in some way. Here: rewritten so that the engine can work on it." },
      { block: 1, word: "collateral", label: "side", meaning: "Happening alongside the main thing. Here: effects nobody built the engine for." },
    ],
    notes: [{ block: 0, name: "Analytical Engine", title: "Analytical Engine", text: "Charles Babbage’s design for a general computer, run by punched cards. Never finished." }],
  },
  firstPage: {
    about: {
      url: "http://info.cern.ch/hypertext/WWW/TheProject.html",
      title: "World Wide Web",
      siteName: "CERN",
      domain: "info.cern.ch",
      summary: "The first website, back at its original address. It explains what a web is to people who had never seen one.",
      tags: ["The web"],
      concepts: ["Hypertext", "The web", "Firsts"],
      whole: true,
    },
    blocks: FIRST_PAGE,
    glosses: [{ block: 0, word: "hypermedia", label: "linked media", meaning: "Text, pictures and sound joined by links. Here: the plain description of what we now call the web." }],
    notes: [],
  },
};

function add(userId: string, { about, blocks, glosses = [], notes = [], dense = [], plain = {} }: Piece): string {
  const item: SavedItem = {
    id: randomUUID(),
    userId,
    content: blocks.map((b) => b.text).join("\n\n"),
    blocks,
    lang: "en",
    expiresAt: null,
    savedAt: Date.now(),
    lastAccessed: Date.now(),
    readingProgress: 0,
    notes: "",
    highlights: [],
    connections: [],
    isRead: false,
    ...about,
  };
  const assists = validateAssists({ glosses: glosses.map((g) => ({ ...g, other: "" })), notes, dense, marks: [] }, blocks, false);
  const answers: [string, unknown][] = [
    [`assists:${item.id}`, assists],
    ...Object.entries(plain).map(([block, parts]): [string, unknown] => [`plain:${item.id}:${block}`, { parts }]),
  ];
  db.insert(savedItems).values({ id: item.id, userId, savedAt: item.savedAt, data: item }).run();
  for (const [key, data] of answers) db.insert(assistCache).values({ key, itemId: item.id, userId, data, createdAt: Date.now() }).run();
  return item.id;
}

/** Fills a visitor's library. Everything in it is an ordinary save: it can be read, marked, asked about and deleted. */
export function addDemo(userId: string): void {
  const now = Date.now();
  const at = MACHINES.findIndex((b) => b.text.includes(CREATING));
  const start = MACHINES[at].text.indexOf(CREATING);
  db.transaction(() => {
    const phaedrus = addSample(userId, {
      savedAt: now - 9 * DAY,
      tags: ["Writing"],
      concepts: ["Writing", "Memory", "Dependence", "Tools for thought"],
      summary: "A god offers writing as a cure for forgetting. A king says it will do the opposite.",
    });
    const noteG = add(userId, { ...PIECES.noteG, about: { ...PIECES.noteG.about, savedAt: now - 5 * DAY } });
    const firstPage = add(userId, { ...PIECES.firstPage, about: { ...PIECES.firstPage.about, savedAt: now - 4 * DAY } });
    add(userId, { ...PIECES.firstPost, about: { ...PIECES.firstPost.about, savedAt: now - 3 * DAY } });
    add(userId, {
      ...PIECES.engelbart,
      about: {
        ...PIECES.engelbart.about,
        savedAt: now - 2 * DAY,
        connections: [firstPage],
        connectionReasons: { [firstPage]: "Engelbart shows links between documents working, two decades before the web." },
      },
    });
    add(userId, { ...PIECES.bug, about: { ...PIECES.bug.about, savedAt: now - DAY } });
    add(userId, {
      ...PIECES.machines,
      about: {
        ...PIECES.machines.about,
        savedAt: now - 3 * HOUR,
        readingProgress: 45,
        lastBlock: at,
        highlights: [{ id: randomUUID(), block: at, start, end: start + CREATING.length, text: CREATING, createdAt: now - 2 * HOUR }],
        connections: [noteG, phaedrus],
        connectionReasons: {
          [noteG]: "Lovelace says a machine can’t begin anything. Butler, twenty years later, thinks it won’t have to.",
          [phaedrus]: "Both ask what a new tool does to the people who come to depend on it.",
        },
      },
    });
  });
}

/** A visitor and everything in their library. */
export function deleteGuest(userId: string): void {
  db.transaction((tx) => {
    const gone = tx.delete(users).where(and(eq(users.id, userId), eq(users.guest, true))).returning({ id: users.id }).all();
    if (!gone.length) return;
    tx.delete(savedItems).where(eq(savedItems.userId, userId)).run();
    tx.delete(pictures).where(eq(pictures.userId, userId)).run();
    tx.delete(assistCache).where(eq(assistCache.userId, userId)).run();
    tx.delete(assistFeedback).where(eq(assistFeedback.userId, userId)).run();
  });
}

/** The daily alarm clears demos opened more than a day ago. */
export function deleteOldGuests(): void {
  const old = db.select({ id: users.id }).from(users).where(and(eq(users.guest, true), lt(users.createdAt, new Date(Date.now() - DAY)))).all();
  for (const { id } of old) deleteGuest(id);
}
