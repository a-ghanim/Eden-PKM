import type { HTMLAttributes, Ref } from "react";

/** A saved piece, seen by its spine. */
export interface Volume {
  title: string;
  by: string;
  /** How it opens. */
  line: string;
  /** How thick it is, and what it is printed on. */
  size: "l" | "m" | "s";
  cloth: "paper" | "tint" | "ink";
}

export function Spine({ volume, spineRef, ...rest }: { volume: Volume; spineRef?: Ref<HTMLDivElement> } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div ref={spineRef} className={`spine is-${volume.size} on-${volume.cloth}`} {...rest}>
      <span className="spine-title">{volume.title}</span>
      {volume.by && <span className="spine-by">{volume.by}</span>}
    </div>
  );
}
