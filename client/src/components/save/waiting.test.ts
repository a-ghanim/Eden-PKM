import assert from "node:assert/strict";
import { test } from "node:test";

/** A tab's session storage, which Node doesn't have. */
const tab = new Map<string, string>();
Object.defineProperty(globalThis, "sessionStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => tab.get(key) ?? null,
    setItem: (key: string, value: string) => void tab.set(key, value),
    removeItem: (key: string) => void tab.delete(key),
  },
});

const stored = () => JSON.parse(tab.get("orchard-waiting") ?? "null");
/** The module as a page that has just loaded would have it. */
let loads = 0;
const load = async (): Promise<typeof import("./waiting.ts")> => import(`./waiting.ts?load=${++loads}`);

const file = new File(["x"], "private.txt");

test("only the links are written to the tab, never a file or other words", async () => {
  tab.clear();
  const store = await load();
  store.here("demo", true);
  store.keep("demo", { text: "a note to myself\nexample.com\nhttps://a.example", files: [file] });
  assert.deepEqual(stored(), { owner: "demo", guest: true, text: "https://example.com\nhttps://a.example", back: false });
  assert.ok(!tab.get("orchard-waiting")!.includes("private"));
});

test("after a page load the links are there for the same account and no other", async () => {
  tab.clear();
  (await load()).keep("ann", { text: "https://a.example" });
  const store = await load();
  assert.equal(store.waiting("ann").text, "https://a.example");
  assert.equal(store.waiting("ann"), store.waiting("ann"));
  assert.equal(store.waiting("bob"), store.NOTHING);
  store.here("bob", false);
  assert.equal(store.waiting("bob").text, "");
});

test("they are cleared once saved or cleared", async () => {
  tab.clear();
  const store = await load();
  store.keep("ann", { text: "https://a.example" });
  store.keep("ann", store.NOTHING);
  assert.equal(stored(), null);
});

test("while a save runs, only what it has not saved is written", async () => {
  tab.clear();
  const store = await load();
  store.keep("ann", { text: "https://a.example\nhttps://b.example", saving: { done: 1, total: 2, stop: () => {}, left: ["https://b.example"] } });
  assert.equal(stored().text, "https://b.example");
});

test("a demo visitor's list follows them into an account they had, through a page load", async () => {
  tab.clear();
  const before = await load();
  before.here("demo", true);
  before.keep("demo", { text: "https://a.example", back: true });
  const store = await load();
  store.here("ann", false);
  assert.equal(store.waiting("ann").text, "https://a.example");
  assert.equal(store.waiting("ann").back, true);
  assert.equal(stored().guest, false);
  assert.equal(store.waiting("demo"), store.NOTHING);
});

test("files follow too where the page was not left, without what was said about the demo", async () => {
  tab.clear();
  const store = await load();
  store.here("demo", true);
  store.keep("demo", { files: [file], problems: [{ name: "", problem: "Full." }], savedNow: 2 });
  store.here("ann", false);
  const now = store.waiting("ann");
  assert.deepEqual([now.files, now.problems, now.savedNow], [[file], [], 0]);
});

test("leaving the demo drops it, and a new demo is not given it", async () => {
  tab.clear();
  const store = await load();
  store.here("demo", true);
  store.keep("demo", { text: "https://a.example" });
  store.here("other-demo", true);
  assert.equal(store.waiting("other-demo"), store.NOTHING);
  store.forget();
  store.here("bob", false);
  assert.equal(store.waiting("bob"), store.NOTHING);
  assert.equal(stored(), null);
});
