import type { ReactNode } from "react";

interface PageProps {
  title: string;
  note?: ReactNode;
  /** What can be done here, beside the name. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Every page inside Orchard: its name the way the front page writes a name, one line about it, and the same margins. */
export function Page({ title, note, actions, children }: PageProps) {
  return (
    <div className="w-full px-5 pb-24 pt-6 md:px-[clamp(32px,4vw,88px)] md:pt-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 md:mb-10">
        <div>
          <h1 className="title">{title}</h1>
          {note && <p className="mt-2.5 max-w-[36em] md:mt-4 text-[17px] text-quiet">{note}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-6">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

interface PickProps<T> {
  label: string;
  options: { value: T; label: string }[];
  picked: (value: T) => boolean;
  onPick: (value: T) => void;
  /** Words Claude chose, so they are blue. */
  claude?: boolean;
}

/** A row of words to choose from. The chosen one is underlined in full. */
export function Pick<T extends string | null>({ label, options, picked, onPick, claude }: PickProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-5 text-[16px] md:gap-x-6">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={picked(option.value)}
          onClick={() => onPick(option.value)}
          className={`min-h-11 min-w-6 text-start underline decoration-transparent decoration-2 underline-offset-[7px] transition-colors aria-pressed:decoration-current ${claude ? "text-claude hover:decoration-current" : "text-quiet hover:text-foreground aria-pressed:text-foreground"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
