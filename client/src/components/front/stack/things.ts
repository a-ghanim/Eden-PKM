import type { Kind } from "@shared/schema";

export type Shape = "page" | "tab" | "link" | "video" | "post" | "picture" | "file";

/** Something saved, drawn the way it looks where it came from. All of them are real; what the demo holds is `inDemo`. */
export interface Saved {
  shape: Shape;
  kind: Kind;
  title: string;
  /** Where it is from, as the library says it. */
  from: string;
  url: string;
  /** What it is, said when it is picked up. */
  line: string;
  what: string;
  /** Claude's words on how it goes with another one here: the same as in the demo (server/demo/index.ts). */
  tie?: string;
  inDemo: boolean;
}

export const PAGE: Saved = {
  shape: "page",
  kind: "article",
  title: "World Wide Web",
  from: "CERN",
  url: "http://info.cern.ch/hypertext/WWW/TheProject.html",
  line: "The first website, back at its original address.",
  what: "A page · CERN",
  inDemo: true,
};
export const TAB: Saved = {
  shape: "tab",
  kind: "article",
  title: "Darwin among the Machines",
  from: "Project Gutenberg",
  url: "https://www.gutenberg.org/ebooks/6173",
  line: "Machines are evolving faster than we are, says a letter to a newspaper.",
  what: "An open tab · Samuel Butler, 1863",
  tie: "Lovelace says a machine can’t begin anything. Butler, twenty years later, thinks it won’t have to.",
  inDemo: true,
};
export const LINK: Saved = {
  shape: "link",
  kind: "article",
  title: "Note G, on the Analytical Engine",
  from: "Fourmilab",
  url: "https://www.fourmilab.ch/babbage/sketch.html",
  line: "What a computer can and can’t do, a century before there was one.",
  what: "A link · Ada Lovelace, 1843",
  tie: TAB.tie,
  inDemo: true,
};
export const VIDEO: Saved = {
  shape: "video",
  kind: "video",
  title: "The Mother of All Demos",
  from: "YouTube",
  url: "https://www.youtube.com/watch?v=yJDv-zdhzMY",
  line: "Douglas Engelbart shows the mouse and the link, in 1968.",
  what: "A video · YouTube",
  tie: "Engelbart shows links between documents working, two decades before the web.",
  inDemo: true,
};
PAGE.tie = VIDEO.tie;
export const POST: Saved = {
  shape: "post",
  kind: "post",
  title: "just setting up my twttr",
  from: "jack on X",
  url: "https://x.com/jack/status/20",
  line: "Twitter, on the day it began to speak.",
  what: "A post · X, 2006",
  inDemo: true,
};
export const PICTURE: Saved = {
  shape: "picture",
  kind: "image",
  title: "First actual case of bug being found",
  from: "Wikimedia Commons",
  url: "https://commons.wikimedia.org/wiki/File:First_Computer_Bug,_1947.jpg",
  line: "The moth that stopped the Harvard Mark II.",
  what: "A picture · 1947",
  inDemo: true,
};
export const FILE: Saved = {
  shape: "file",
  kind: "article",
  title: "cyborgs.pdf",
  from: "438 KB",
  url: "",
  line: "The paper that gave us the word cyborg.",
  what: "A PDF · Clynes and Kline, 1960",
  inDemo: false,
};

/** The ones Claude ties together. */
export const TIES: [Saved, Saved][] = [
  [PAGE, VIDEO],
  [TAB, LINK],
];
