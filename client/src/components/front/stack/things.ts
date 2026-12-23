import type { Kind } from "@shared/schema";

export type Shape = "page" | "video" | "post" | "picture" | "file";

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
export const LETTER: Saved = {
  shape: "page",
  kind: "article",
  title: "Darwin among the Machines",
  from: "Project Gutenberg",
  url: "https://www.gutenberg.org/ebooks/6173",
  line: "Machines are evolving faster than we are, says a letter to a newspaper.",
  what: "A page · Samuel Butler, 1863",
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
  inDemo: true,
};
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

/** Two that Claude ties together, and its words on why: the same as in the demo (server/demo/index.ts). */
export const TIE = { pair: [PAGE, VIDEO] as [Saved, Saved], why: "Engelbart shows links between documents working, two decades before the web." };
