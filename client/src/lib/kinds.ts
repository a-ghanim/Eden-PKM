import type { Kind } from "@shared/schema";

export const KINDS: { kind: Kind; label: string }[] = [
  { kind: "article", label: "Articles" },
  { kind: "video", label: "Videos" },
  { kind: "post", label: "Posts" },
  { kind: "image", label: "Pictures" },
];

/** Saves from before there were kinds are articles. */
export const kindOf = (item: { kind?: Kind }): Kind => item.kind ?? "article";
