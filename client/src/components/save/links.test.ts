import assert from "node:assert/strict";
import { test } from "node:test";
import { arrived, linksOf, offerLine, remaining, withLinks, withoutLinks } from "./links.ts";

const file = (name: string, type = "text/plain") => new File(["x"], name, { type });

test("a bare address counts on any line, not only when it is alone", () => {
  assert.deepEqual(linksOf("example.com"), ["https://example.com"]);
  assert.deepEqual(linksOf("https://a.example/x\nexample.com/page\n"), ["https://a.example/x", "https://example.com/page"]);
  assert.deepEqual(linksOf("hello there\nhttps://web.archive.org/web/http://old.example"), ["https://web.archive.org/web/http://old.example"]);
  assert.deepEqual(linksOf("just words"), []);
});

test("bare addresses that share a line all count, and so do ones with a port or a question mark", () => {
  assert.deepEqual(linksOf("a.com b.com"), ["https://a.com", "https://b.com"]);
  assert.deepEqual(linksOf("a.com, https://b.com/x"), ["https://a.com", "https://b.com/x"]);
  assert.deepEqual(linksOf("example.com?x=1"), ["https://example.com?x=1"]);
  assert.deepEqual(linksOf("example.com:8080/x"), ["https://example.com:8080/x"]);
  assert.deepEqual(linksOf("see a.com and https://b.com/x"), ["https://b.com/x"]);
  assert.equal(withLinks("a.com b.com", ["https://c.example"]), "https://a.com https://b.com\nhttps://c.example\n");
  assert.equal(withoutLinks("a.com b.com", new Set(["https://a.com"])), "https://b.com");
});

test("adding links gives a bare address in the box its https://", () => {
  assert.equal(withLinks("example.com", ["https://a.example/x"]), "https://example.com\nhttps://a.example/x\n");
  assert.equal(withLinks("https://a.example/x\n", ["https://a.example/x"]), "https://a.example/x\n");
  assert.equal(withLinks("", ["https://a.example/x"]), "https://a.example/x\n");
  assert.equal(withLinks("", []), "");
});

test("taking links out leaves the other lines as typed", () => {
  assert.equal(withoutLinks("a note\nexample.com\nhttps://a.example/x", new Set(["https://example.com"])), "a note\nhttps://a.example/x");
  assert.equal(withoutLinks("https://a.example https://b.example", new Set(["https://a.example"])), "https://b.example");
});

test("what was already saved is not taken for something that arrived", () => {
  const first = file("notes.txt");
  const second = file("notes.txt");
  const address = "file:///notes.txt";
  const left = remaining({ links: new Set(), files: new Set([second]) }, [first, second], new Set(["old"]), [{ id: "from-first" }], true);
  assert.deepEqual(left.files, [second]);
  assert.deepEqual(arrived(left.unsure!, [{ id: "old", url: address }, { id: "from-first", url: address }]), { links: [], files: [] });
});

test("one arrived save answers for one waiting file of its name, once", () => {
  const first = file("notes.txt");
  const second = file("notes.txt");
  const { unsure } = remaining({ links: new Set(), files: new Set([first, second]) }, [first, second], new Set(), [], true);
  const items = [{ id: "one", url: "file:///notes.txt" }];
  assert.deepEqual(arrived(unsure!, items).files, [first]);
  // The library is asked again, and the same save is still there.
  assert.deepEqual(arrived(unsure!, items).files, []);
  assert.equal(unsure!.files.size, 1);
});

test("a link and a picture made smaller are known when they arrive", () => {
  const shot = file("shot.png", "image/png");
  const { text, unsure } = remaining({ links: new Set(["https://a.example"]), files: new Set([shot]) }, [shot], new Set(), [], true);
  assert.equal(text, "https://a.example\n");
  assert.deepEqual(arrived(unsure!, [{ id: "1", url: "https://a.example" }, { id: "2", url: "file:///shot.jpg" }]), { links: ["https://a.example"], files: [shot] });
});

test("nothing is unsure after a save that finished, or when the library was not known", () => {
  const left = { links: new Set(["https://a.example"]), files: new Set<File>() };
  assert.equal(remaining(left, [], new Set(), [], false).unsure, null);
  assert.equal(remaining(left, [], null, [], true).unsure, null);
});

test("the offer of an account says only what is true of this window", () => {
  const said = "The demo is full for today. With an account you can keep saving.";
  assert.equal(offerLine(said, true, 2, false), "The demo is full for today. With an account you can keep saving, and your links wait for you.");
  assert.equal(offerLine(said, true, 1, false), "The demo is full for today. With an account you can keep saving, and your link waits for you.");
  assert.equal(offerLine(said, true, 0, true), `${said} Files need choosing again if you continue with Google.`);
  assert.equal(offerLine("No more pictures.", false, 2, false), "No more pictures.");
});
