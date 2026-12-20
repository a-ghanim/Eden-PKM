# Target: the assistive reader (`/read/:id` with assists), still only, version 2 (after gate r1)

What the owner means by "the AI reader". Orchard helps inside the text while you read, without being asked: small glosses above hard words, margin notes on names and references, a dense paragraph that unfolds into plain words in place, a two-line recap of where the argument stood when you come back, and for Arabic, vowel marks on the words that need them plus an English–Arabic gloss. The text stays the author's; everything Claude adds is visibly Claude's.

This is also the pilot of the redesign. The old look (near-black, warm off-white, sage, Instrument Serif over Inter, glass panels, shadcn defaults, rounded cards) was rejected on 20 Dec 2026 and is not used anywhere here.

Evidence: the literature notes in `/Users/Files/Downloads/Portfolio-Full/claude/research_notes/AI assistive reading literature/` (five files) and `references/assistive-reading.md`. Each design rule names its source in brackets. (Gate r1 thought Agrawal & Carpuat, Asthana and Lew et al. 2024 were missing from the notes: they are in `resumption_and_accessibility.md` and `glossing_and_vocabulary.md`, checked by grep.)

Changes from version 1, by gate finding: G1 the legend on the first screen; G2 resumed frame leads with the author's text and the last-read mark, recap inline and quieter; G3 notes fixed and cut, glossed words changed; G4 recap says where the argument stood, two lines everywhere; G5 ink 2 gets structural jobs, never a solid underline, contrast corrected; G6 Plain words has a resting tag, "dense" defined, departure declared; G7 a dark frame; G8 new states and rules; G9 frames rebuilt (ten), density caps.

## 0. The direction: two inks

The page is printed in two inks, like a riso print or a manuscript with commentary. The author's text is black ink in a reading serif. Everything Claude adds is a second ink, cobalt, in a sans. You can tell who is speaking by ink and by typeface. This is the Arabic manuscript tradition of matn (the text), sharh (commentary) and hashiya (the marginal gloss); Quran.com's word-by-word reader is its shipped form [references]. The owner's rule: AI work is fine when the human and AI parts can be told apart.

- **Light** (default): paper `#F7F6F2`; ink 1 (author) `#16151A` (16.8:1), secondary grey `#5B5A60` (6.3:1); ink 2 (Claude) cobalt `#2440C2` (7.5:1); ink-2 tints at 8 % (grounds) and 14 % (a word being explained).
- **Dark** (frame 9): ground `#141519`; ink 1 `#E6E4DE` (14.4:1); grey `#9C9AA1`; ink 2 `#9AABFF` (8.4:1); same tint rule. Cool near-black and neutral light, not the rejected warm off-white.
- **Type**: the author in Newsreader (Latin, roman; optical size on) and Noto Naskh Arabic. Claude and the app's chrome in IBM Plex Sans and IBM Plex Sans Arabic. The app speaks in grey sans, Claude in blue sans, the author in black serif.
- **Ink 2 only ever means Claude.** It has structural jobs as well as text: the 2 px start-edge rule of the recap and of an unfolded block, the last-read caret, the note dots, the ¶ links in Claude's text, the dotted underline under a glossed word. Nothing of the app (links, buttons, progress) uses cobalt, so blue never reads as an ordinary link. Never a solid ink-2 underline.
- **One large gesture**: the article title, Newsreader 60 px at 1440, tight (1.05), on fresh-visit frames (2, 4). Resumed frames have no title on screen by design; the bar carries it.
- No shadows, no glass, no blur, no rounded cards, no gradients. Hairline rules (1 px, ink 1 at 15 %). Corners square or 2 px.
- **The legend** on first use, under the bar, one line: "**Blue is Claude.**" set in ink 2 Plex Sans, then "**Black is the author.**" set in ink 1 Newsreader, so the sentence is itself printed in the two inks; then "Got it" (grey). It stays until dismissed and then lives at the top of the Assist menu.

## 1. Who, and what they came to do

- **Who**: the owner and readers like them. Bilingual, English and Arabic. Laptop at night, phone in bed. Saves more than they read. Sometimes in a second language or above their level.
- **Job**: read what was saved and actually understand it. **Execute** (reading).
- **Primary task**: read the article. The assists serve it and never replace it.
- **From / to**: from the library; back to it, or to the next unread save.
- **Frequency** high. **Data** high (400 to 10,000 words). **Cost of a mistake**: low for the person, high for trust, because a wrong gloss or a false recap misleads silently [Qlarify: 12.5 % of expansions inaccurate, no participant noticed; Chan, Pataranutaporn et al. 2024: chatbots induced false memories]. So every Claude item can be hidden and flagged wrong in one step.
- **Posture**: lived in, 5 to 45 minutes.

## 2. What they see, in order

1. **First thing seen**: on a resumed article, the author's paragraph where the reader stopped, with the last word read marked [Cane et al. 2012: marking the last word read cut re-reading from 5.90 s to 3.71 s]. Directly above that paragraph, at the break, the quieter recap, and above the recap the last lines of the previous paragraph, so the reader sees text, then the bridge, then text. On a fresh article, the title.
2. Blocks, ranked:
   - **primary**: the author's text column.
   - **secondary**: Claude's layer: gloss labels, margin notes, the recap, an unfolded block, the last-read caret, the "Plain words" tag.
   - **tertiary**: the bar (back, title, Listen, Kept, Ask, Assist).
   - **metadata**: source, author, minutes, saved when, progress hairline.
3. What each carries:
   - **Glossed word** (a hard word): by default its short gloss sits above it, unasked: one to three words, Plex Sans 11 px, ink 2, centred over the word in the gap between lines ("hopeful" over "sanguine"); a 1 px dotted ink-2 underline on the word. The label is plainer than the word it explains. At most one glossed word per 60 words of visible text, because pre-marking drives use but distracts when dense [Qlarify: pre-marks drove 77–80 % of use and were found distracting] and more salience raises attention without raising learning [Révész et al. 2023]. Body leading is fixed (Newsreader 21 px / 1.85, about 39 px) so labels fit in the gap and no line moves when labels appear. A gloss is given on a word's first occurrence only.
   - **Full gloss** (tap or click the word or its label; Enter when focused): the word tints at 14 % and a block opens under the line: the meaning as used in this sentence, in one sentence, then "In Arabic: متفائل" [ScholarPhi: definition directly beneath the term, at most four lines, 45.4 s faster per question; Yanagisawa et al. 2020: first-language glosses teach more words; Lew et al. 2024: bilingual beat monolingual for comprehension]. Under it, two quiet grey actions: "I know this word" (no more glosses for that word, for this reader, everywhere) and "Wrong?" (hides this gloss and flags it). The page keeps the clicked line where it was; text below moves down (scroll anchoring on the clicked line).
   - **Margin note** (a person, a work, a reference, on first mention only): a 5 px ink-2 dot after the name in the text. The note sits in the margin lane level with that line: name in Plex Sans 13 px semibold ink 2, then at most three lines (88 characters) in Plex Sans 13 px / 1.45 ink 2: who or what, and why it matters at this point. On hover or focus the note shows "Hide" and "Wrong?" in grey. At most two notes per screen. Notes never overlap: a later note moves below an earlier one, and its dot stays put.
   - **Plain words**: Claude flags at most one paragraph in five as dense (average sentence over 30 words, or 4 or more hard words per 100, or a quotation in older or translated prose). A flagged paragraph shows, at rest, a small "Plain words" tag in ink 2 in the margin lane level with its first line (on phone, at the paragraph's end, after the last word). Click or tap opens, under the author's paragraph and never replacing it, an indented block with a 2 px ink-2 start-edge rule on the 8 % ground: "In plain words:" and at most three sentences. Then "Fold". Hovering or focusing a plain sentence tints the author's sentence it restates [CHI 2025: showing sources lowered over-reliance; Qlarify: up to three sentences, indented with a side rule; Asthana et al. 2024: explaining beats rewriting; Agrawal & Carpuat 2024: simplification left at least 14 % of questions unanswerable; Google Simplify: keeping the original close, +4 points, +15 on medical text]. The tag is in the focus order after its paragraph's glossed words.
   - **Recap**: shown when the reader opens an article they left more than 30 minutes ago, past ¶ 2 and before the last two paragraphs; once per return; Dismiss or scrolling past removes it. It sits at the break, between the last paragraph read and the paragraph resumed, in the column. A 2 px ink-2 start-edge rule, no ground tint. A grey label "Where you were" with "Dismiss" at the line's end, then two lines in ink 2, Plex Sans 15 px, each 72 characters or fewer: line one says where the argument stood, ending in the ¶ link; line two is a question to carry forward [Danry, Pataranutaporn et al. CHI 2023: explanations framed as questions beat answers; Bastani et al. 2025: hints, not answers, preserved learning]. Generated only from paragraphs before the resume point [Kindle Story So Far: up to the current page only]. Above it, the last three lines of the previous paragraph show, so the bridge is between two pieces of the author's text.
   - **Last-read mark**: a 2 px ink-2 caret before the last word read and that word tinted at 14 %. Gone after the first scroll.
   - **Arabic vowel marks**: only on hard words whose reading depends on context, chiefly where the intended reading is the less common one (a passive verb that reads as active without marks); about one in 15 to 20 words at most; never every word; never case endings [Hermena et al. 2015 and 2021; diacritizers err most on case endings]. The marks are ink 2 and the letters ink 1. A mark is shown only when the letters under it match the original exactly (LLMs sometimes change letters; Sadeed 2025).
   - **Arabic gloss**: as the English gloss. The reader in the still is a skilled bilingual reader whose stronger reading language may be English (the owner's own case), so the label above is English ("edifice") and the full gloss adds the plain Arabic word: "In plain Arabic: بناء شامخ". A reader whose first language is Arabic would get the plain Arabic word as the label; not in this still.
   - **Bar**: back ("Library"), then the article's title in Plex Sans 13 px grey once the header has scrolled away (the source name before that), then right: "Listen · 13 min", "3 kept", "Ask", "Assist", More. A 1 px grey progress hairline under the bar.
   - **Assist menu** (under "Assist"): first line the legend; then switches: "Assist" On / Off (master); "Hard words": Shown above / Marked / Off; "Names and references" On / Off; "Plain words" On / Off; "Recap when I come back" On / Off; "Arabic vowel marks" On / Off. Defaults: On, Shown above, On, On, On, On, because the owner asked for help without being asked. No study compares always-shown with on-demand help [gap in all five notes], so the reader can turn each down.
4. Decisions in view: keep reading; open a gloss or note; unfold. Three.
5. No main button. Reading is the action.

**Layout**: one centred block at 1440: column 620 px (about 62 characters) + 48 px gutter + 240 px margin lane = 908 px, starting at x 266. The margin lane is reserved even when empty, so the column never moves when a note appears. Below 1100 px wide, the lane is dropped: notes become dots that open a small popover under the line (desktop) or a sheet (phone), and the "Plain words" tag moves to the paragraph's end.

## 3. The real content

Two saved articles from the seed, real text in `/private/tmp/claude-501/s/060899587242/scratchpad/loop/2026-12-19-eden-reader/pack-r3/01-D-en-top.txt` and `06-D-ar-top.txt`:

- English: Aeon, Joe Stadolnik, "We’ve always been distracted, or at least worried that we are", 13 min. ¶ 1 "If you suspect…", ¶ 2 the Petrarch quotation, ¶ 3 "Technological advances…", ¶ 4 "In the 21st century…", ¶ 5 "Plato would have us believe…", ¶ 6 Thamus's speech "For this invention will produce forgetfulness…", ¶ 7 "The gods’ predictions contradict one another…". Resumed at ¶ 7.
- Arabic: الجزيرة نت، أشرقت رمضان، «تكنولوجيا القراءة»، 2 min. After the standfirst: ¶ 1 «ليست مجرد كلمة تنحت…», ¶ 2 the quotation «الفكر هو الأداة…», ¶ 3 «في عملية بسيطة…», ¶ 4 «في الماضي كانت ثقافة الإنسان تحدد…», ¶ 5 «هذا التغيّر يعزى إلى…» (checked against the text file).

Claude's words for the still (the builder uses these exactly):

**English, resumed (frames 1, 6, 9)**
- Recap: label "Where you were", action "Dismiss". Line one (65 characters): "Theuth: writing will aid memory. Thamus: it will weaken it. ¶ 5–6" ("¶ 5–6" is the link). Line two (61): "Keep in mind: can a tool extend a mind and weaken it at once?"
- Last word read: "share" in "but they share an underlying theory of cognition".
- Glosses shown above, in ¶ 7: "cognition" → "thinking"; "sanguine" → "hopeful"; "forerunning" → "coming before".
- Note on "Andy Clark and David J Chalmers": title "Clark and Chalmers"; text (88): "Philosophers. In 1998 they argued a notebook can be part of a mind, as both gods assume."
- "Plain words" tag at rest beside ¶ 6 (the tail visible above the recap).

**English, fresh (frame 2)**
- Note on "Seneca the Younger": title "Seneca"; text (81): "Roman Stoic, 1st century CE. First in the essay's line of complaints about books."
- Note on "Zhu Xi": title "Zhu Xi"; text (67): "Chinese philosopher, 12th century. Blamed print for sloppy reading."
- Glosses shown above: "frenzied" → "frantic" (¶ 2); "torrent" → "flood" (¶ 3).
- The legend line under the bar.

**English, unfold and full gloss (frames 3, 7)**
- Under ¶ 6: "In plain words: writing will make people forget, because they will lean on marks outside themselves instead of their own memory. It helps you be reminded, not remember. And readers will seem to know many things without understanding them." Then "Fold". Traces: sentence 1 → "For this invention will produce forgetfulness … they will not practise their memory."; sentence 2 → "You have invented an elixir not of memory, but of reminding"; sentence 3 → "they will read many things without instruction and will therefore seem to know many things".
- Full gloss on "sanguine": "Confident that things will turn out well. Here: other scholars were less hopeful that a mind extended by writing is a good thing." Then "In Arabic: متفائل". Then "I know this word" · "Wrong?".
- Unused but written, for a later screen: note on "Ayelet Even-Ezra" (87): "Intellectual historian. Reads medieval branching diagrams as thinking done on the page."

**Arabic (frames 4, 8)**
- Vowel marks in ink 2, no case endings: ¶ 1 «تنحت» → «تُنحَت» (is carved, not she carves); ¶ 4 «تحدد» → «تُحدَّد» (was defined) and «تقاس» → «تُقاس» (is measured). Only these three.
- Glosses shown above: «صرح» (¶ 1) → "edifice"; «العريقة» (¶ 4) → "time-honoured".
- Full gloss open on «صرح» (frame 4): "صَرْح: a tall, grand building. Here: every great house of learning." then "In plain Arabic: بناء شامخ" then "I know this word" · "Wrong?".
- Note in the left margin on «اقرأ» (¶ 1): title "اقرأ (Read)"; text (88): "The first word of the Quran revealed (96:1). The article's case for reading rests on it."
- ¶ 5 flagged dense; unfolded in frame 8, in Plex Sans Arabic, ink 2, right-to-left, start-edge rule on the right: «بكلمات بسيطة: سبب هذا التغيّر أن التكنولوجيا الجديدة تتسارع فأنستنا القراءة. والقراءة نفسها تكنولوجيا، ولولاها ما وصلنا إلى أجهزتنا الحديثة. ولمّا تركناها صارت الأجهزة تفكر عنّا، فضعفت عقولنا.» Then "Fold".

**Worst cases** (shown on the states board, frame 10, or stated as a rule): a note longer than its line block (moves down, never overlaps); two glossed words in one line whose labels would collide (the later label shifts toward its word's end; if it still collides, that word falls back to Marked); a glossed word at the column's end (the label stays inside the column); a Latin name inside an Arabic line (`<bdi>`); a resume in ¶ 1 or 2 (no recap; the last-read mark only); a repeated name (no second note).

## 4. The steps that are not the task

Read: zero. Resume: zero (silent jump, recap at the break). A word's short meaning: zero (shown above); full meaning: one tap. Who someone is: zero on desktop, one tap on phone. Plain words: one tap on the resting tag. Hide anything Claude added: one (Hide, Wrong?, I know this word) or two (Assist → a switch). Dismiss the recap: one, or just scroll.

## 5. Every state

**The page**

| State | What the person sees | What they can do |
|---|---|---|
| First visit, first use of Assist | The article from the top, the legend line under the bar, glosses and notes | Read, tap, unfold, Got it |
| Usual, fresh | The same without the legend | Same |
| Resumed (frame 1) | ¶ 6's tail, the recap at the break, ¶ 7 with the last-read mark | Read on, ¶ link, Dismiss |
| Resumed in ¶ 1–2, or within 30 minutes | No recap; the last-read mark only | Read |
| Assist off (master) | The plain reader: no labels, dots, tags or marks; the margin lane stays empty so nothing moves; "Assist" in the bar reads "Assist off" | Turn it on |
| Hard words: Marked | Dotted underlines only; a tap shows the label, a second tap the full gloss | Same |
| Claude unavailable (`/api/ai/status` false) | No Claude items, no banner. "Assist unavailable" in grey in the bar; its menu says "Claude isn't reachable right now. The text is all here." | Read |
| Assists not ready yet for a new save | The text alone; items fade in (200 ms) without moving any line | Read |
| A gloss fails | The label reads "Couldn't explain this" in grey; a tap retries | Retry, ignore |
| An unfold fails | The block says "Couldn't put this in plain words." and "Try again" | Retry, Fold |
| Something hidden | Toast "Hidden." with "Undo" (Wrong? adds "Thanks for flagging it.") | Undo |
| Extraction failed | As the current reader; no assists | Open the original |

**Elements**

| Element | default | hover | focus | pressed / open | disabled | loading | error |
|---|---|---|---|---|---|---|---|
| Glossed word | dotted ink-2 underline, label above (or no label in Marked) | ground tint 8 %, label shows in Marked | 2 px ink-2 outline, 2 px offset | tint 14 %, full gloss under the line | setting Off: plain word, not focusable | label "…" | label "Couldn't explain this" |
| Gloss label | ink 2, 11 px, above the word | none of its own (the word's hover) | none of its own: focus is on the word | opens the full gloss | hidden in Marked until tapped | "…" | as above |
| Full gloss | block under the line | actions underline | focus moves into it on open; Esc returns to the word | open | none | two grey lines | "Couldn't explain this word." + "Try again" |
| I know this word, Wrong?, Hide | grey Plex 12 px | underline | outline | hides, toast with Undo | none | none | toast "Couldn't save that." + "Try again" |
| Note dot | 5 px ink-2 dot, 24 px hit area | grows to 7 px, its note tints 8 % | outline | phone and narrow desktop: sheet or popover | setting Off: none | dot at 40 % | none |
| Margin note | ink-2 title and text | tint 8 %, shows Hide · Wrong? | outline, shows Hide · Wrong? | none | setting Off: none | three short grey lines | none shown |
| Plain words tag | ink-2 "Plain words" beside a flagged paragraph, at rest | underline (dotted) | outline | becomes "Fold", block opens | setting Off: none | block shows two grey lines | as the page table |
| Recap | grey label, two ink-2 lines, start-edge rule | ¶ link: dotted underline | outline per link and Dismiss | ¶ link scrolls to ¶ 5 and flashes it | setting Off: none | never a skeleton above the text: shown only when ready | not shown |
| Last-read caret | ink-2 caret + 14 % tint | none | none (not interactive) | none | gone after the first scroll | none | none |
| Vowel marks | ink-2 marks on ink-1 letters | none | none | none | setting Off: plain letters | plain letters until ready | a word whose letters don't match stays unmarked |
| Legend line | two-ink sentence + "Got it" | Got it underlines | outline on Got it | dismissed for good | none | none | none |
| Assist menu | "Assist" | underline | outline | menu open; Esc closes, focus back on "Assist" | "Assist unavailable" (still opens to say why) | none | none |

**Flow**: glosses, notes and unfolds are independent; one full gloss open at a time (opening another closes the first); Esc closes the open gloss or sheet; unfolds stay until folded.

**Mistakes**: every Claude item can be hidden in one step, with Undo. A wrong item is flagged by the reader, never by a confirmation box.

## 6. The page as parts, and the frames

The look is new; this still defines its parts. Name them in the CSS: `reader-bar`, `legend`, `article-head`, `matn` (column), `hashiya` (margin lane), `gloss-word`, `gloss-label`, `gloss-full`, `note-dot`, `note`, `plain-tag`, `unfold`, `recap`, `last-read`, `assist-menu`, `tashkeel`, `toast`, `sheet`.

`tashkeel`: colouring an added mark separately inside an Arabic word is not reliable in HTML shaping. Method to test first: the vowelled word in ink 2 underneath, the same word without marks in ink 1 exactly on top (Noto Naskh marks have no advance, so the letters coincide). Also try a span around each mark. Use whichever renders cleanly in Chrome at 22 px and 18 px; say which, with a zoomed crop on the states board.

Ten frames, each its own HTML page in `still/`, plus `index.html` linking them:

1. `01-desktop-en-resumed.html` (1440 × 900, light): bar with the title and progress; legend line; ¶ 6's last three lines with the "Plain words" tag beside them; the recap at the break; ¶ 7 with the caret on "share", three glosses above, the Clark and Chalmers note.
2. `02-desktop-en-fresh.html`: the title at 60 px, meta line, standfirst, ¶ 1–3 with the Seneca and Zhu Xi notes and two glosses; the legend line.
3. `03-desktop-en-unfold.html`: ¶ 6 unfolded under itself (one plain sentence in its hover state, its source sentence tinted), and the full gloss on "sanguine" open in ¶ 7.
4. `04-desktop-ar-fresh.html`: right to left; title in Noto Naskh 600, 52 px; the margin lane on the left; the «اقرأ» note; «تُنحَت» marked; «صرح» full gloss open; «العريقة» label if in view.
5. `05-desktop-assist-menu.html`: frame 2 with the Assist menu open.
6. `06-phone-en-resumed.html` (390 × 844): recap at the break, ¶ 7 with labels; the Clark and Chalmers note open as a sheet (at most half the height, handle, "Close", Hide · Wrong?).
7. `07-phone-en-unfold.html`: ¶ 6 unfolded, the tag at the paragraph's end now reading "Fold".
8. `08-phone-ar-unfold.html`: ¶ 4 with «تُحدَّد», «تُقاس» marked and «العريقة» labelled; ¶ 5 unfolded in plain Arabic.
9. `09-phone-en-resumed-dark.html`: frame 6 in dark, no sheet.
10. `10-states.html` (desktop, one page): labelled crops of Marked, Assist off, Assist unavailable, gloss failed, unfold loading, full gloss with "I know this word" and "Wrong?", a note with Hide · Wrong?, the toast with Undo, a label collision falling back to Marked, an Arabic word left unmarked, and a zoom of the ink-2 marks at 22 px and 18 px.

Desktop, frame 1:
```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ ← Library   We’ve always been distracted, or at least …     Listen · 13 min  3 kept  Ask  Assist  ⋯ │
├──────────────────────────────────────────────── (progress hairline) ───────────────────┤
│                  Blue is Claude. Black is the author.   Got it                          │
│                                                                                         │
│                  …will read many things without instruction and will        Plain words │
│                  therefore seem to know many things, when they are …                    │
│                ┃ Where you were                                  Dismiss                │
│                ┃ Theuth: writing will aid memory. Thamus: it will weaken it. ¶ 5–6      │
│                ┃ Keep in mind: can a tool extend a mind and weaken it at once?          │
│                                                     thinking                            │
│                  The gods’ predictions contradict one another, but they ▌share an       │
│                  underlying theory of cognition. … In 1998, the philosophers   Clark and Chalmers │
│                  Andy Clark and David J Chalmers• called this …                Philosophers. In 1998 … │
│                                                 hopeful                                 │
│                  … other scholars have been less sanguine about the ways …              │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Phone, frame 6:
```
┌──────────────────────────────┐
│ ← We’ve always been dist… Assist ⋯ │
├──────────────────────────────┤
│ …seem to know many things.   │
│ ┃ Where you were     Dismiss │
│ ┃ Theuth: writing will aid   │
│ ┃ memory. Thamus: it will …  │
│ The gods’ predictions …  ▌share│
├────── sheet (≤ 50 %) ────────┤
│ Clark and Chalmers     Close │
│ Philosophers. In 1998 …      │
│ Hide · Wrong?                │
└──────────────────────────────┘
```
(On phone the recap's two lines may wrap to three or four; the 72-character cap is for desktop.)

## 7. Phone

No margin lane: notes are dots that open a bottom sheet (at most 50 % height, handle, "Close", Hide · Wrong?). The "Plain words" tag sits at the paragraph's end. Body Newsreader 19 px / 1.85, 20 px side margins; labels 11 px. The bar: back, title (truncated), Assist, More; Listen and Kept move into More. Inline glossed words can't be 44 px tall; WCAG 2.2's target-size rule exempts inline targets, and each word's hit area is its full line box (about 35 px). Every control outside the text (sheet, bar, Fold, Dismiss) is 44 px.

## 8. Arabic, right to left

- The article is `dir=rtl lang=ar`; the margin lane is on the left; the recap's and the unfold's rules are on the right edge.
- Interface chrome stays English, left to right. Claude's notes on an Arabic article are in English (the still's reader setting), with the Arabic word kept in the note's title; plain words for an Arabic paragraph are in Arabic, in Plex Sans Arabic.
- Latin inside Arabic lines and Arabic inside English notes each in `<bdi>`.
- Noto Naskh Arabic 22 px / 2.0 body on desktop, 20 px / 2.0 on phone (the added marks need the height); title 52 px 600 / 1.4. No letter spacing on Arabic.
- Numerals: the publisher's as written; the interface's Latin.

## 9. Words

Bar: "Library", the title, "Listen · 13 min", "3 kept", "Ask", "Assist", "Assist off", "Assist unavailable", "More". Legend: "Blue is Claude." "Black is the author." "Got it". Menu: "Assist", "Hard words" (Shown above / Marked / Off), "Names and references", "Plain words", "Recap when I come back", "Arabic vowel marks", On / Off, "Claude isn't reachable right now. The text is all here." Recap: "Where you were", "Dismiss", "Keep in mind:". Gloss: "In Arabic:", "In plain Arabic:", "I know this word", "Wrong?", "Couldn't explain this", "Couldn't explain this word.", "Try again". Notes: "Hide", "Wrong?", "Close". Plain words: "Plain words", "In plain words:", "بكلمات بسيطة:", "Fold", "Couldn't put this in plain words.", "Try again". Toasts: "Hidden." + "Undo"; "Hidden. Thanks for flagging it." + "Undo"; "Couldn't save that." + "Try again". No sparkle icon anywhere: the ink and the typeface are the mark.

## 10. Motion

Gloss label fade 120 ms; full gloss and unfold height and opacity 200–250 ms with the clicked line anchored; recap fade on dismiss 200 ms; items appearing 200 ms; sheet 300 ms. Transform and opacity only where possible. Reduced motion: instant.

## 11. Access

WCAG 2.2 AA. Contrast in section 0; the grey actions at 12 px are 6.3:1. Colour is never the only signal: Claude's text is also in another typeface, notes have a title, glosses sit in labelled regions. Glossed words are `<button>`s styled inline with `aria-expanded` and an accessible name ("sanguine, gloss: hopeful"). Notes are `aside` with `aria-label` "Note on Clark and Chalmers", tied to the dot by `aria-describedby`. The recap is a `region` named "Where you were". Focus order: bar → legend → recap → text, with glossed words, dots and the Plain words tag in reading order → each note after its paragraph. Esc closes a gloss, sheet or menu and returns focus to what opened it.

## 12. What would make this wrong

- Wrong even if polished: blue everywhere so the author reads like the footnote, or a chatbot's voice between the author's lines. Measure it: outside an open unfold, ink 2 covers under 15 % of the text area of any frame, and the first paragraph-sized block on every frame is the author's.
- Title covered: two inks, a serif column with a thin sans margin in blue, a recap at the break, "Plain words" tags: a reader with a commentator.
- Unrelated product? The two-ink commentary page, ink-2 vowel marks in Arabic, the "Keep in mind" question, English–Arabic glosses, the legend printed in its own two inks.
- Squint: one dark column dominates; blue appears as a thin margin lane, small labels and one rule at the break. Nothing else competes.
- Cobalt as a link colour: avoided by giving cobalt to Claude only.

## 13. Open for the owner

- **Departures from what the owner approved**, each said in one line when the still is shown: (1) vowel marks only on hard words whose reading depends on context, not every hard word, because skilled readers skip marks when there are many and the one that mattered stops helping (Hermena et al. 2015, 2021); (2) plain words unfold under the paragraph, keeping the author's text, and open on a tap of a tag that is always visible, because rewrites lose meaning and a reader who used only summaries scored 2 of 7 (Agrawal & Carpuat 2024; Paper Plain); (3) each assist can be turned down, because no study shows always-shown beats on-demand. Built as approved: glosses above hard words by default, notes, recap, Arabic marks and bilingual glosses.
- The second ink: cobalt. Brick red (rubrication) is the alternative if the owner prefers it.
- The direction itself (two inks, Newsreader, Plex Sans, paper white, cool dark) is the owner's to lock.
- Interface language for Arabic readers: English in the still.
