# How Orchard looks

One design, for the front page, the library and the reading page. It is locked: `npm run check` fails on a colour, corner, shadow or typeface that isn't here. To change the look, change this file and `client/src/index.css` together, in a change of their own.

## The idea

Orchard shows what you saved as it looks on a screen: a page with its address, a video in its player, a post with who said it. It is paper and ink, but digital. Never a book, a shelf or an orchard, and never anything glossy.

## Two voices

| Voice | How it looks |
|---|---|
| The author, and names and titles | ink, Newsreader |
| Claude | blue, IBM Plex Sans |
| Orchard itself | ink for what you can do, grey for the rest, IBM Plex Sans |

**Blue is Claude and nothing else.** Not links, not focus, not a chosen tab. If blue is on the screen, Claude wrote it. If Claude couldn't be asked, say nothing in its place. A video's or a post's description is its author's, so it is never blue.

## Tokens

All in `client/src/index.css`. Dark is the greys of Claude's desktop app.

| Token | Tailwind | Dark | Light | For |
|---|---|---|---|---|
| `--paper` | `background` | #191919 | #f7f6f2 | the page |
| `--sheet` | `sheet` | #262626 | #fffefb | something saved, lying on the page |
| `--ink1` | `foreground` | #efefef | #16151a | words, buttons, the focus outline |
| `--grey` | `quiet` | #a6a6a6 | #5b5a60 | the app speaking quietly |
| `--ink2` | `claude` | #a3b2ff | #2440c2 | Claude |
| `--red` | `danger` | #f88a8a | #b3261e | deleting, and what went wrong |
| `--rule` | `rule` | ink 15% | ink 15% | a line between things |
| `--rule-strong` | `rule-strong` | ink 35% | ink 35% | the edge of a thing |
| `--field` | `field` | ink 50% | ink 50% | the edge of a field |
| `--shade` | `shade` | ink 7% | ink 7% | under the pointer |
| `--player*` | | #16151a | #16151a | a video, dark in both themes |

Every ink reads at 4.5:1 or better on paper and on a sheet, in both themes. The check measures it.

## Type

- `.title`: a page's name. Newsreader 500, 40 to 64 px.
- `.subtitle`: a name inside a page or a window. Newsreader 500, 28 px.
- Everything the app says: IBM Plex Sans, 14 px at the smallest, 16 to 17 px for sentences. The reading page's margin notes and bar may go to 13.
- Arabic: Noto Naskh for the author, IBM Plex Sans Arabic for Claude and the app.

## Shape

- Corners are square. Only a face, a dot, a play button and a world in the graph are round.
- Things are set apart by a line. No shadows, no gradients, no glass.
- Pages use the full width (`Page`) and start at the left. Nothing is centred in the middle of an empty page.
- A thing is as tall as it is. Neighbours aren't stretched to match.

## Parts

- **Button**: ink on paper, and the other way round under the pointer. One filled button in view, besides Save; the rest are lines or `.link`.
- **`.link`**: words that do something. Underlined, always.
- **`Pick`**: words to choose from. The chosen one has a full underline. No pills, no chips.
- **`SavedItemCard`**: a save, looking like what it is. The same as the cards on the front page, where five are dealt at random from `pool.ts`, each checked at its source. **`SavedSmall`** is the same save in a row of things that go together. A save is never a bare name in a list.
- **The graph** (`components/graph`): a dot is a save, a circle is a world, and a world is what goes together. It is the engine of Ideas on Abdou's site, with saves in place of lines. A world is named in blue by the idea its saves share, since the topics are Claude's. The two saves Claude tied are ringed and written out with where they came from and the reason; without a reason, the three at its middle. Looking at a dot rings in blue every save tied to it, in any world, and a press shows the save as it looks everywhere else, with links to what it goes with. The lever deals again, and what it dealt over can be put back. A world stays where it is dropped, dropped on another it joins it, and nothing else ever moves. Whatever a drag does, a button does too.
- **`ItemsReady`**: around anything that speaks about what is saved. It says when the library is loading and when it didn't come.
- **`Page`**: name, one line about it, what can be done, and the same margins everywhere.

### The pocket

The Save button is the one toy inside. Your last three saves look out of it, they come up when the pointer is near, they duck when you press, they make room when you drag something over the window, and a new save drops in from above. While the menu is out of sight, on a phone or put away, the same pocket stands small in the top bar, so Save is always in reach. It moves only when you do something. Nothing else inside the app gets to be this loud.

## Motion

Short, and only as an answer to something the reader did. All of it is off under reduced motion.

## Words

Plain and short. "Library", "Save", "Ask". Never "knowledge", "second brain", "insights" or "AI-powered". An error says what happened and what to do. English only in the interface.

## Breaking a rule

A line that must (Google's mark, the black around a film) says why above itself:

```css
/* look: colour the bars around a film are black */
```
