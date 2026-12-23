import { AuthorInk } from "@/components/AuthorInk";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAssist } from "./AssistProvider";
import type { HardMode } from "./store";
import { S } from "./parts";

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

function Row({ name, master, children }: { name: string; master?: boolean; children: ReactNode }) {
  return (
    <div className={`am-row${master ? " master" : ""}`}>
      <span className="am-name">{name}</span>
      {children}
    </div>
  );
}

function OnOff({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return <Seg label={label} value={value ? "on" : "off"} options={[["on", "On"], ["off", "Off"]]} onChange={(v) => onChange(v === "on")} />;
}

/** "Assist" in the reader's bar, and the menu under it: the legend, then one switch for each kind of help. */
export function AssistMenu({ buttonRef }: { buttonRef?: React.Ref<HTMLButtonElement> }) {
  const a = useAssist();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      button.current?.focus({ preventScroll: true });
    };
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  if (!a) return null;
  const { settings, setSettings, status } = a;
  const unavailable = status === "unavailable";
  const label = unavailable ? "Assist unavailable" : settings.on ? "Assist" : "Assist off";

  return (
    <span ref={wrap} className="assist-wrap">
      <button
        ref={(el) => {
          button.current = el;
          if (typeof buttonRef === "function") buttonRef(el);
          else if (buttonRef) (buttonRef as React.MutableRefObject<HTMLButtonElement | null>).current = el;
        }}
        type="button"
        className={`bar-btn${unavailable || !settings.on ? " is-off" : " strong"}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        data-testid="button-assist"
      >
        {label}
      </button>
      {open && (
        <div className="assist-menu" role="dialog" aria-label="Assist">
          <div className="am-legend">
            <span className="l-claude">{S.legendClaude}</span>
            <span className="l-author"><AuthorInk /> is the author.</span>
          </div>
          {unavailable ? (
            <p className="am-note">{S.unreachable}</p>
          ) : (
            <>
              <Row name="Assist" master>
                <OnOff label="Assist" value={settings.on} onChange={(on) => setSettings({ on })} />
              </Row>
              <Row name="Hard words">
                <Seg<HardMode>
                  label="Hard words"
                  value={settings.hard}
                  options={[["above", "Shown above"], ["marked", "Marked"], ["off", "Off"]]}
                  onChange={(hard) => setSettings({ hard })}
                />
              </Row>
              <Row name="Names and references">
                <OnOff label="Names and references" value={settings.notes} onChange={(notes) => setSettings({ notes })} />
              </Row>
              <Row name="Plain words">
                <OnOff label="Plain words" value={settings.plain} onChange={(plain) => setSettings({ plain })} />
              </Row>
              <Row name="Recap when I come back">
                <OnOff label="Recap when I come back" value={settings.recap} onChange={(recap) => setSettings({ recap })} />
              </Row>
              {a.rtl && (
                <Row name="Arabic vowel marks">
                  <OnOff label="Arabic vowel marks" value={settings.marks} onChange={(marks) => setSettings({ marks })} />
                </Row>
              )}
            </>
          )}
        </div>
      )}
    </span>
  );
}
