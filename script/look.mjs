/**
 * Holds the interface to DESIGN.md. It runs inside `npm run check` and fails on any colour, corner, shadow, blur or
 * typeface that does not come from the tokens in client/src/index.css. It also refuses an effect that gives something
 * back by accident, because that blanks the page.
 *
 * A line that has to break a rule says so above itself: `look: <rule> <why>`.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "client/src");
const TOKENS = "client/src/index.css";

const palette = "slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white|primary|secondary|accent|muted|card|popover|destructive|input|ring|sidebar";
const RULES = [
  { name: "colour", why: "a colour is a token from index.css", test: /#[0-9a-f]{3,8}\b(?![^\s]*\/)|\b(?:rgb|hsl|oklch|lab|lch)a?\(/i, tokensMay: true },
  { name: "palette", why: "this colour name does not exist here; use one from tailwind.config.ts", test: new RegExp(`(?:^|[\\s"'\`:])(?:bg|text|border|ring|fill|stroke|from|via|to|decoration|outline|divide|accent|caret)-(?:${palette})(?:-(?:\\d+|foreground|border))?(?=[\\s"'\`/])`) },
  { name: "gradient", why: "nothing is painted with a gradient", test: /\b(?:linear|radial|conic)-gradient\(|\bbg-gradient-/ },
  { name: "glass", why: "nothing is seen through frosted glass", test: /backdrop-(?:blur|filter)|\bglass\b(?=[^"]*")/ },
  { name: "shadow", why: "things are set apart by a line, not a shadow", test: /(?:^|[\s"'`:])(?:drop-)?shadow(?:-[\w[]+)?(?=[\s"'`])(?!.*[a-z] shadow [a-z])|box-shadow:(?!\s*(?:none|inset|0 0 0 ))|drop-shadow\(/ },
  { name: "corner", why: "corners are square; only a face, a dot and a play button are round", test: /(?:^|[\s"'`:])rounded(?!-full|-none)(?:-[\w[\]]+)?(?=[\s"'`])|border-radius:(?!\s*(?:0|50%|9999px|inherit))/ },
  { name: "effect", why: "an effect gives back its cleanup or nothing; put the body in braces (scrollIntoView gives back a promise, and React then breaks the page)", test: /\buse(?:Layout)?Effect\(\(\) => (?!\{|\(\) =>)/ },
  { name: "type", why: "the type is Newsreader and IBM Plex Sans, through --serif and --sans", test: /\bInter\b(?=["',])|Instrument Serif|font-family:(?!\s*(?:var\(|inherit))/ },
];

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.(tsx?|css)$/.test(e.name) ? [join(dir, e.name)] : []));
const bare = (line) => line.replace(/\/\*.*?\*\//g, "").replace(/^\s*(?:\*|\/\/).*$/, "");

let broken = 0;
for (const file of files(src)) {
  const name = relative(root, file);
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (rule.tokensMay && name === TOKENS) continue;
      if (!rule.test.test(bare(line))) continue;
      if (lines[i].includes(`look: ${rule.name} `) || lines[i - 1]?.includes(`look: ${rule.name} `)) continue;
      broken++;
      console.error(`${name}:${i + 1}  ${rule.name}: ${rule.why}\n    ${line.trim().slice(0, 140)}`);
    }
  });
}
// A name that nothing defines draws nothing, and says nothing about it.
const everything = files(src).map((file) => [relative(root, file), readFileSync(file, "utf8")]);
const whole = everything.map(([, text]) => text).join("\n");
for (const [name, text] of everything) {
  for (const token of new Set([...text.matchAll(/var\((--[\w-]+)\)/g)].map((found) => found[1]))) {
    if (/^--(?:radix|tw)-/.test(token) || new RegExp(`["'\\[]?${token}["'\\]]*\\s*[:,]`).test(whole.replaceAll(`var(${token})`, ""))) continue;
    broken++;
    console.error(`${name}  undefined: ${token} is used here and set nowhere`);
  }
}

// The tokens themselves: every ink is readable on every ground, in both themes (WCAG AA).
const css = readFileSync(join(root, TOKENS), "utf8");
const block = (start) => Object.fromEntries([...css.slice(css.indexOf(start)).split("}")[0].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2]]));
const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
const dark = block(":root,");
for (const [theme, t] of [["dark", dark], ["light", { ...dark, ...block("html.light {") }]]) {
  for (const [ink, grounds] of [["ink1", ["paper", "sheet"]], ["grey", ["paper", "sheet"]], ["ink2", ["paper", "sheet"]], ["red", ["paper", "sheet"]], ["player-ink", ["player"]], ["player-grey", ["player"]]]) {
    for (const ground of grounds) {
      const ratio = contrast(t[ink], t[ground]);
      if (ratio >= 4.5) continue;
      broken++;
      console.error(`${TOKENS}  contrast: --${ink} on --${ground} is ${ratio.toFixed(2)} in ${theme}, and needs 4.5`);
    }
  }
}
if (broken) {
  console.error(`\n${broken} ${broken === 1 ? "line breaks" : "lines break"} DESIGN.md.`);
  process.exit(1);
}
console.log("The interface follows DESIGN.md.");
