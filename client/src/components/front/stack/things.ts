import type { Kind } from "@shared/schema";

export type Shape = "page" | "video" | "post" | "picture" | "file";

/** Where a thing really is. Nothing lies on the front page that can't be opened. */
export type Address = `http${string}`;

/** Something saved, drawn the way it looks where it came from. All of them are real; what the demo holds is `inDemo`. */
export interface Saved {
  shape: Shape;
  kind: Kind;
  title: string;
  /** Where it is from, as the library says it. */
  from: string;
  url: Address;
  /** What it is, said when it is picked up. */
  line: string;
  what: string;
  inDemo: boolean;
  /** What its card shows besides the title: a page's address and first words, who made a video and how long it is, who posted and when, a picture. */
  address?: string;
  words?: string;
  by?: string;
  time?: string;
  handle?: string;
  when?: string;
  src?: string;
  ratio?: number;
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
  address: "info.cern.ch/hypertext/WWW/TheProject.html",
  words: "The WorldWideWeb (W3) is a wide-area hypermedia information retrieval initiative aiming to give universal access to a large universe of documents.",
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
  address: "gutenberg.org/ebooks/6173",
  words: "Day by day, however, the machines are gaining ground upon us; day by day we are becoming more subservient to them …",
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
  by: "Douglas Engelbart, 1968",
  time: "1:40:52",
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
  by: "jack",
  handle: "@jack",
  when: "21 March 2006",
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
  src: "/demo/first-bug-s.jpg",
  ratio: 1200 / 949,
};
export const FILE: Saved = {
  shape: "file",
  kind: "article",
  title: "cyborgs.pdf",
  from: "438 KB",
  url: "https://web.mit.edu/digitalapollo/Documents/Chapter1/cyborgs.pdf",
  line: "The paper that gave us the word cyborg.",
  what: "A PDF · Clynes and Kline, 1960",
  inDemo: false,
};
