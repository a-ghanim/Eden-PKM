# Augmented reading interfaces: AI and computational help placed inside the text as it is read (focus 2022–2026)

Scope note for the report writer: Orchard's four assists map onto this literature as follows. Glosses above hard words map to ScholarPhi, Paper Plain's term definitions, Kindle Word Wise and the second-language glossing research. Margin notes on names and references map to CiteRead, CiteSee, Kindle X-Ray and Ask This Book, and the Fang et al. 2025 side-pane agents. Dense paragraphs that unfold in place map to Qlarify, Paper Plain's section gists, Google's Simplify and Fluid Documents. The recap on return maps to Kindle Recaps and Story So Far. I found no peer-reviewed study of recaps on return (see Gaps under Q2 and Q4). Numbers are as the sources give them. Where a number comes from an overview, a search snippet or a third-party copy rather than the original paper, the entry says so.

## Q1. Semantic Reader project systems (Allen Institute for AI and partners): what each puts in the text, and what the studies found

### Takeaway
The Semantic Reader prototypes are the best-evidenced set of in-text assists. Three patterns kept their gains without hurting comprehension. ScholarPhi's click-to-open, position-sensitive definitions cut answer time by about 45 s against a plain PDF, with no loss of correctness. Paper Plain's on-demand plain-language gists and question index cut reported difficulty and were non-inferior on comprehension. Scim's faceted highlights were faster only when the answer sat inside a highlight. Each paper also reports the same tensions: density versus distraction, model errors readers cannot see, and help that should supplement the author's text, not replace it.

### Cited Findings

**The project as a whole**
- Citation: Lo, K., Chang, J. C., Head, A., Bragg, J., Zhang, A. X., … Hearst, M. A., & Weld, D. S. (2023). "The Semantic Reader Project: Augmenting Scholarly Documents through AI-Powered Interactive Reading Interfaces." arXiv:2303.14334 (later in Communications of the ACM, 2024; the CACM version was not fetched). The project reports "ten research prototype interfaces" and usability studies with "more than 300 participants and real-world users," plus a production reader. The production reader had "10k weekly users" as of late February 2023. — [arXiv abs](https://arxiv.org/abs/2303.14334); [full text](https://arxiv.org/html/2303.14334v2)
- The overview organises the work under five challenges: Discovery, Efficiency, Comprehension, Synthesis and Accessibility. — [arXiv abs](https://arxiv.org/abs/2303.14334)
- Design statements in the overview:
  - ScholarPhi aims to "reduce distraction by showing definitions with high economy."
  - On Scim's highlight density: "too few highlights will present the guise of an inept tool, and too many will slow a reader down."
  - "even slight errors in these models can have detrimental effects on the readers."
  - LLMs "can occasionally make critical errors or generate factually incorrect text."
  - Efficiency tools may encourage shortcuts that lead to misunderstanding. The authors favour triage that supports careful reading and provenance tracing over uniform speed-up.
  - The overview does not describe a method for labelling AI-generated content apart from the author's text.
  — [full text](https://arxiv.org/html/2303.14334v2)

**ScholarPhi (just-in-time definitions of terms and symbols; CHI 2021, foundational)**
- Citation: Head, A., Lo, K., Kang, D., Fok, R., Skjonsberg, S., Weld, D. S., & Hearst, M. A. "Augmenting Scientific Papers with Just-in-Time, Position-Sensitive Definitions of Terms and Symbols." CHI 2021. arXiv:2009.14237. — [arXiv](https://arxiv.org/abs/2009.14237)
- Interface: four features.
  - Tooltips with position-sensitive definitions. Each shows "the definition that appeared most recently before that appearance of the word," or "Defined here" inside the defining sentence.
  - A "declutter" filter that fades every sentence not containing the term.
  - Automatic equation diagrams that label all defined symbols with leader lines.
  - An auto-generated "priming glossary."
  — [ar5iv full text](https://ar5iv.labs.arxiv.org/html/2009.14237)
- Tooltip mechanics:
  - Opened by clicking a term marked with "a subtle dotted gray underline" as visual scent. The underline is omitted in the term's own defining sentence.
  - Placed directly beneath the word.
  - Width "never exceeds half the page"; height "never exceeds four lines."
  - Includes a "page N" link to the definition in context, plus buttons for lists of definitions, defining formulae and usages in a sidebar.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2009.14237)
- Stated design principles M1–M7:
  1. Tailor definitions to location of appearance.
  2. Connect readers to definitions in context.
  3. Consolidate information.
  4. Provide scent.
  5. Minimize occlusion.
  6. Minimize distractions. The team removed features "that, while originally envisioned as being helpful, distracted from the reading task."
  7. Support error recovery.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2009.14237)
- Formative study (9 readers):
  - All but one were confused by a term.
  - Symbols were a common source of confusion.
  - One reader called looking up a definition a "context switch" that takes them out of the "headspace" of a complicated passage.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2009.14237)
- Usability study design: N = 27 researchers (18 PhD, 5 Master's, 3 undergraduate, 1 professional). Within-participants comparison of Basic PDF with Ctrl-F, Declutter only, and full ScholarPhi. One paper (LISA). Three timed questions of 4 min each, then 15–20 min of free reading. Analysed with a generalized linear mixed-effects model. — [ar5iv](https://ar5iv.labs.arxiv.org/html/2009.14237)
- Results:
  - Mean time per question: ScholarPhi 2.2 min (SD 1.19), Declutter 2.7 (1.08), Basic 3.0 (0.88).
  - Area of paper viewed: 25% / 37% / 51%.
  - ScholarPhi − Basic: time −45.4 s, p = 0.0001; ease +1.70, p < 0.0001; confidence +0.78, p = 0.020; area −25%, p < 0.0001.
  - Correctness did not differ: ScholarPhi 16 correct / 11 incorrect; Basic 16 / 11; difference 0%, p = 1.000.
  - Weak performance on the symbol question came from the definitions list not showing every sense. Participants "had the expectation that the definitions list showed all senses of the symbol."
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2009.14237)
- Feature use during free reading:
  - 26 of 27 used at least one feature.
  - Symbol tooltips: median 10 opens (max 54).
  - Term tooltips: median 5 opens (max 14).
  - Equation diagrams: opened by 21 of 27.
  - Priming glossary: only 6 of 27 spent 10 s or more on it.
  - Anticipated future use, "always"/"often": symbol tooltips 16/8; term tooltips 15/9. No one chose "never" for any feature.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2009.14237)
- Extraction accuracy (pre-LLM pipeline):
  - Symbol detection: 96% precision, 88% recall.
  - Definition recognition (HEDDEx, W00 dataset): 73% precision, 74% recall.
  - On the stimulus paper, term and symbol definitions: 24% precision, 6% recall.
  - Abbreviation expansion: 55% precision, 43% recall.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2009.14237)

**Paper Plain (plain-language section gists, key-question index, term definitions; TOCHI 2023)**
- Citation: August, T., Wang, L. L., Bragg, J., Hearst, M. A., Head, A., & Lo, K. "Paper Plain: Making Medical Research Papers Approachable to Healthcare Consumers with Natural Language Processing." arXiv:2203.00130 (2022). The Semantic Reader overview lists it as ACM TOCHI, "to appear"; TOCHI DOI not verified. — [arXiv](https://arxiv.org/abs/2203.00130); [overview](https://arxiv.org/html/2303.14334v2)
- Interface:
  - Term definitions are underlined in the text. Clicking one opens a tooltip with the definition and its source (UMLS or Wiktionary).
  - Section gists open from a flag next to the section title. They appear as a tooltip beside the section text, "on demand," placed "as close to the original text as possible without overlapping."
  - A Key Question Index links common reader questions to answering passages, each with an "answer gist."
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2203.00130)
- Study design: N = 24 Upwork participants, non-experts. 19 of 24 had taken 3 or fewer STEM courses since high school; none had medical experience. Within-subjects comparison of four variants (full Paper Plain; Questions and Answers only; Sections and Terms only; PDF baseline) on two medical papers, 10 min per paper. — [ar5iv](https://ar5iv.labs.arxiv.org/html/2203.00130)
- Results:
  - Difficulty, Paper Plain − PDF: −1.983, p < .0001.
  - Understanding: +1.177, p = .0020.
  - Relevance or confidence of getting all information: +1.167, p = .0030.
  - Questions and Answers only − PDF: difficulty −1.639, p = .0003. Sections and Terms only − PDF: not significant (difficulty −0.498, p = .4786).
  - Median ratings, Paper Plain vs PDF: difficulty 2.00 vs 4.00; understanding 3.50 vs 2.00.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2203.00130)
- Comprehension (7 MCQs per paper): Paper Plain μ = 3.67 (σ = 1.78) vs PDF μ = 3.50 (σ = 1.31). A non-inferiority test gave t₂₈ = 1.82, p < 0.05, so Paper Plain did not hurt comprehension. It did not measurably improve it either. — [ar5iv, part 2](https://ar5iv.labs.arxiv.org/html/2203.00130)
- Usage:
  - 18 of 20 participants who had the Key Question Index chose it as the most helpful feature.
  - With all features available, readers used Key Questions more than Section Gists or Term Definitions. Only 8 of 12 clicked a section gist or definition, averaging 7 and 4 among those who did.
  - Every participant who had plain-language features used them.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2203.00130)
- Illusion-of-understanding example: participant P11 read only the Answer Gists, rated understanding 5 and difficulty 1, and scored 2 of 7. — [ar5iv, part 2](https://ar5iv.labs.arxiv.org/html/2203.00130)
- Errors and verification:
  - Prototyping produced hallucinated content (for example, calling peptides a surgery), repeated sentences and copied text. Gists were regenerated up to five times, and the most fluent or correct output was picked by hand.
  - Participants double-checked gists against the source. This led the designers to supplement rather than replace the paper's text.
  - Several participants (P10, P22, P24) found gists vague or incomplete.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2203.00130)

**Scim (faceted skimming highlights; IUI 2023)**
- Citation: Fok, R., Kambhamettu, H., Soldaini, L., Bragg, J., Lo, K., Head, A., Hearst, M. A., & Weld, D. S. "Scim: Intelligent Skimming Support for Scientific Papers." IUI 2023. DOI 10.1145/3581641.3584034; arXiv:2205.04561. — [arXiv](https://arxiv.org/abs/2205.04561)
- Interface:
  - Four colour-coded facets drawn as solid background highlights: Objective (green), Novelty (orange), Method (blue), Result (red).
  - Sidebar sliders set paper-level density per facet.
  - "+/−" buttons in the margin, shown on hover, add or remove highlights in one paragraph.
  - Scrollbar markers show where highlights fall.
  - A sidebar lists highlighted passages; clicking one scrolls to it.
  - Underlining was rejected as too subtle, and lowlighting as distracting.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2205.04561)
- Lab study: N = 19 readers with NLP experience, within-subjects.
  - Time on all questions: Scim 94.3 s (σ 74.9) vs standard reader 117.7 s (σ 76.4), F(1,126) = 4.17, p < .05.
  - Answer inside the highlights: 93.8 s vs 127.3 s, p < .05.
  - Answer outside the highlights: 94.8 s vs 108.0 s, p = .45 (not significant).
  - Accuracy: 0.80 vs 0.76, p = .64.
  - Perceived difficulty: 2.32 vs 2.31, p = .92.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2205.04561)
- Diary study: N = 12, 10 days, 177 diary responses.
  - 74 of 105 responses (70.4%) said the highlights helped them skim.
  - Most readers set the density on day one and kept it.
  - Some needed time to trust the highlights.
  - Highlighted sentences lacked context, leading to "more back and forth instead of a linear reading."
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2205.04561)
- Model quality and trust:
  - Classifier F1 = 0.533, against human–human agreement of F1 = 0.725.
  - Readers grew sceptical when a facet label clashed with their expectations.
  - Some said they would trust highlights from other researchers more than AI highlights.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2205.04561)

**CiteSee (personalised, colour-coded inline citations with expandable cards; CHI 2023)**
- Citation: Chang, J. C., Zhang, A. X., Bragg, J., Head, A., Lo, K., Downey, D., & Weld, D. S. "CiteSee: Augmenting Citations in Scientific Papers with Persistent and Personalized Historical Context." arXiv:2302.07302. Related DOI 10.1145/3544548.3580847; the arXiv page does not name the venue, and CHI 2023 is inferred from the DOI. — [arXiv](https://arxiv.org/abs/2302.07302)
- Interface:
  - Inline citations are colour-coded by the reader's history: unexplored but repeatedly encountered (yellow to orange), visited (green), saved (red), cited by the reader (red quotation mark).
  - Clicking a citation opens a Paper Card with title, abstract, a summary, and personal context, such as citing sentences from papers the reader has already read.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2302.07302)
- Lab study, N = 10:
  - "Reencountered" highlighting had a positive effect on rated relevance (β = 2.23, p = 3.3e-22).
  - It beat Specter semantic similarity (β difference 1.59, p = 3.91e-8).
  - Global citation count was not significant (β = −0.43, p = 0.12).
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2302.07302)
- Field deployment, N = 6, about 1–2 weeks:
  - 88.6% of inline citations were not augmented.
  - Reencountered citations were 8.2% of citations but 37% of card opens.
  - 57% of saved papers came from inline citations.
  - 4 of 6 participants were still using it 62–121 days later.
  - Some participants were initially overwhelmed by five augmentation types but adapted within the week.
  — [ar5iv](https://ar5iv.labs.arxiv.org/html/2302.07302)

**CiteRead (margin notes from citing papers; IUI 2022)**
- Citation: Rachatasumrit, N., Bragg, J., Zhang, A. X., & Weld, D. S. "CiteRead: Integrating Localized Citation Contexts into Scientific Paper Reading." IUI 2022, pp. 707–719. DOI 10.1145/3490099.3511162. — [researchr](https://researchr.org/publication/RachatasumritBZ22/references)
- Interface: citation sentences from later papers appear as margin notes beside the passage they comment on. A note is anchored to a sentence when the model is confident enough, otherwise to the nearest section header. — [search summary of paper; Semantic Scholar project page](https://openreader.semanticscholar.org/CiteRead)
- Study: the overview says only that "in a lab study, CiteRead helped readers better understand a research paper and its follow-on work." — [overview](https://arxiv.org/html/2303.14334v2)
- The N of 12 scientists and the finding of "better comprehension and retention of follow-on work" than a plain list of citing papers come from a search-result summary of the Semantic Scholar project page, not from the paper. Treat both as unverified. — [Semantic Scholar project page](https://openreader.semanticscholar.org/CiteRead)

**Threddy, Relatedly, PaperWeaver (synthesis and discovery; the help is less in the text itself)**
- **Threddy** (Kang, Chang, Kim & Kittur, 2022; arXiv:2208.03455): a sidebar where readers clip sentences from related-work sections into threads, keeping provenance. The overview says it "was able to lower the interaction costs of saving clips while maintaining context." The overview gives no N or numbers. — [overview](https://arxiv.org/html/2303.14334v2)
- **Relatedly** (Palani, Naik, Downey, Zhang, Bragg & Chang, 2023): related-work paragraphs from many papers with model-generated titles, plus highlighting of references the reader has not yet explored. Against a document-centric baseline, participants wrote summaries rated "significantly more coherent, insightful, and detailed after 20 minutes of literature review." No N or p-value appears in the overview. — [overview](https://arxiv.org/html/2303.14334v2)
- **PaperWeaver** (Lee, Kang, Latzke, Kim, Bragg, Chang & Siangliulue, CHI 2024; DOI 10.1145/3613904.3642196; arXiv:2403.02939): LLM-written descriptions that explain recommended papers in terms of papers the user has already collected. In a study with N = 15, participants "better understand the relevance of recommended papers" and triaged them more confidently than with a related-work-section baseline. The abstract gives no numbers. — [arXiv](https://arxiv.org/abs/2403.02939)
- **Ocean** (Park et al., CSCW 2022): viewport-preserving links for low-vision readers. The overview says reader-created links "can increase trust." — [overview](https://arxiv.org/html/2303.14334v2)

### Inferences
- **Glosses.** ScholarPhi's constraints transfer directly to Orchard's glosses: a dotted underline as scent, open on tap, the content tied to this occurrence, a size cap (half the page width, four lines), and a link back to where the term is explained. Its gains came in time and ease, not correctness. A gloss should be judged by whether it keeps the reader in the passage, not by quiz scores.
- **Plain-language unfolding.** Paper Plain gives the strongest evidence that plain-language help on demand, placed beside the source, lowers felt difficulty without hurting comprehension. Its P11 case is a warning that readers who rely only on generated help can feel they understood more than they did. "Supplement, don't replace" is the stated design rule.
- **Density.** Scim and CiteSee both suggest augmenting a minority of the text: CiteSee left 88.6% of citations plain. Give readers one density control, set once. Readers in both studies wanted control but used it little after the first day.

### Gaps
- Exact TOCHI DOI and issue for Paper Plain, and the CHI DOI for ScholarPhi: not verified on a publisher page.
- CiteRead's N and its quantitative results: not verified from the paper. Only an overview sentence and a secondary summary were found.
- Threddy and Relatedly: venues (often cited as UIST 2022 and CHI 2023) and participant numbers were not verified. The overview gives only qualitative results.
- ScholarPhi: the definition-extraction precision on the stimulus paper was low (24%). The fetched text did not make clear whether study definitions were hand-corrected.
- The CACM 2024 version of the Semantic Reader overview was not fetched. It may add later systems.

## Q2. LLM-era (2023–2026) assistants that generate explanations, margin notes or expansions while reading, and what evaluations showed

### Takeaway
LLM-generated in-text help works: comprehension rose by a modest amount, felt difficulty fell, and readers explored more. The errors are real and readers mostly do not catch them. In Qlarify, 87.5% of sampled expansions were fully accurate, and no participant noticed the errors. Explanations raise reliance on wrong answers as well as right ones. Showing sources lowers reliance on wrong answers. The best-tested defences are grounding help in the document, a one-tap link to the source passage, and keeping the help visibly separate from the author's text.

### Cited Findings

**Qlarify: recursively expandable abstracts (UIST 2024)**
- Citation: Fok, R., et al. "Qlarify: Recursively Expandable Abstracts for Dynamic Information Retrieval over Scientific Papers." UIST 2024, DOI 10.1145/3654777.3676397 (venue and DOI per secondary listings). arXiv:2310.07581. — [arXiv HTML](https://arxiv.org/html/2310.07581v2); [UIST listing](https://experts.illinois.edu/en/publications/qlarify-recursively-expandable-abstracts-for-dynamic-information-/); [DOI per notes page](https://notes.andymatuschak.org/zYDaEHgMh5jBEwnvSF8bE2q)
- Interface:
  - GPT-4 pre-selects expandable entities (jargon, acronyms, vague phrases) and marks them with a blue underline.
  - Brushing a span opens a palette with Define / Expand / Why plus one AI-suggested question.
  - The answer (up to three sentences, gpt-3.5-turbo) appears as an indented block under the source sentence, with a vertical bar and a question tag. The text starts blue and fades to light gray. The seed text is underlined in purple.
  - Expansions can be expanded again (threaded) and collapsed by a tag.
  - A quote button shows the supporting paragraph and opens the PDF with it highlighted.
  — [arXiv HTML](https://arxiv.org/html/2310.07581v2)
- Interview study, N = 9:
  - Average of 20.8 expansions per participant (SD 7.8); 58% threaded.
  - 77.5% of expansions started from a pre-selected entity.
  - Participants warned that the endless underlines could distract and make it hard to feel finished.
  — [arXiv HTML](https://arxiv.org/html/2310.07581v2)
- Field deployment, N = 275, at VLDB 2023:
  - Mean of 3.3 expansions per user (SD 4.6, median 2.0).
  - 80.4% of interactions used suggested entities.
  - Expand 41.6%, Define 31.5%, Why 15.1%.
  - Users opened the attributed evidence in 14.8% of expansions.
  — [arXiv HTML](https://arxiv.org/html/2310.07581v2)
- Comparative study, N = 12, within-subjects, comparing Manual, free-text QA, and Qlarify:
  - Questions asked: 15.0 vs 9.6 for QA (p = .02).
  - Satisfaction (7-point): 6.2 / 5.5 / 4.8 for Qlarify / QA / Manual (χ²(2) = 8.4, p = .01).
  - Motivation to explore deeper: 6.3 / 5.8 / 4.2 (p = .0004).
  - Time in PDFs: 201.1 s Qlarify vs 538.8 s Manual.
  - 10 of 12 used attribution to open the PDF.
  - Qlarify vs QA differences were not significant after correction.
  — [arXiv HTML](https://arxiv.org/html/2310.07581v2)
- Accuracy:
  - Of 120 sampled expansions, 105 (87.5%) were fully accurate. The abstract rounds this to "over 88%."
  - 7 (5.8%) had wrong details (numbers, section references, acronyms).
  - 8 (6.7%) were missing content, often because the answer was in a table.
  - "No interview participants noticed errors."
  - The authors warn that relying on expansions could weaken full reading and triage skills.
  — [arXiv HTML](https://arxiv.org/html/2310.07581v2)

**Google Research: minimally-lossy LLM text simplification (2025; ships as "Simplify" in the Google app on iOS)**
- Citation: "LLM-based Text Simplification and its Effect on User Comprehension and Cognitive Load." arXiv:2505.01980, 2025. Blog by Ardila & Kakarmath, May 6, 2025. — [Google Research blog](https://www.research.google/blog/making-complex-text-understandable-minimally-lossy-text-simplification-with-gemini/); [arXiv](https://arxiv.org/abs/2505.01980)
- Method:
  - Gemini 1.5 Flash simplifies the text.
  - Gemini 1.5 Pro maps claims from the original to the simplified version and flags information loss, gain or distortion, weighted by severity.
  - An auto-refinement loop improved the prompt over 824 iterations.
  - The goal is "minimally-lossy (high fidelity)" simplification. The blog distinguishes this from summarization (which may drop information) and explanation (which may add it).
  — [Google Research blog](https://www.research.google/blog/making-complex-text-understandable-minimally-lossy-text-simplification-with-gemini/)
- Study:
  - 4,563 participants; 31 texts across medicine, biology, law, finance, literature, philosophy, aerospace and computer science; randomized complete block design.
  - Nearly 50,000 MCQ answers.
  - Overall MCQ accuracy +4 percentage points (absolute) with simplified text. By domain: PubMed +15, finance +6, legal +4, aeronautics and computer science +4.
  - Gains held when participants could not refer back to the text.
  - Confidence +0.24 and perceived ease +0.33 on a −2 to 2 scale.
  - Stated limitations: survey-platform participants, and possible LLM errors. No error rate is given.
  — [Google Research blog](https://www.research.google/blog/making-complex-text-understandable-minimally-lossy-text-simplification-with-gemini/)
- Product: select text in the Google app, tap "Simplify," and a simpler version appears without leaving the page. A search summary of the blog.google post says it uses Gemini Flash with the prompt from this research. That post was not fetched, and the fetched Research blog does not say so. — [Google Research blog](https://www.research.google/blog/making-complex-text-understandable-minimally-lossy-text-simplification-with-gemini/); [Google blog](https://blog.google/products-and-platforms/products/search/google-app-simplify-ios-development/)

**Fang et al. 2025: in-situ agent comments for critical reading (margin-pane cards)**
- Citation: Fang, X., Xu, A., Yang, C.-L., Lin, Y.-F., Malacria, S., & Yatani, K. "LLM-based In-situ Thought Exchanges for Critical Paper Reading." arXiv:2510.15234, Oct 2025. Venue unconfirmed (the template is unfilled). — [arXiv HTML](https://arxiv.org/html/2510.15234v1)
- Interface: agent replies appear as cards in a side Comment Pane, linked to sentences the reader highlighted. They are on demand: an agent responds only when the reader clicks a card's label or a question button beside a section title. — [arXiv HTML](https://arxiv.org/html/2510.15234v1)
- Study: N = 46 junior researchers over two weeks, comparing multi-agent (15), single-agent (15) and none (16).
  - Critical-thinking rubric, pre to post: multi d = 1.28, single d = 1.18. The none group did not change, except on one dimension (d = 0.67).
  - Unique viewpoints: condition effect F[2,43] = 5.68, p < .01, ηp² = 0.21. The pairwise contrasts as extracted (multi +0.50 vs none; single −0.39 vs none; multi vs single not significant) do not hang together and may be mis-extracted, so draw no inference from them.
  - "Most useful feature": thought exchange with agents, named by 12/15 single and 11/15 multi. Perceived critical thinking (CTSAS): single 5.13, multi 5.16, none 3.94. Self-reported analysis gains: 8/15 multi vs 2/15 single.
  - Workload (NASA-TLX): no differences.
  — [arXiv HTML](https://arxiv.org/html/2510.15234v1)
- Costs:
  - Some multi-agent participants described the feedback as formulaic and nitpicking and said it undermined their confidence (4 multi vs 0 single).
  - 3 multi and 1 single participant said feedback drifted beyond the paper.
  - 12 of 15 multi participants never used annotations.
  — [arXiv HTML](https://arxiv.org/html/2510.15234v1)

**Google "Learn Your Way" (AI-augmented textbook, 2025–2026)**
- Study:
  - All figures in this entry come from a search summary; the pages were not fetched. 60 students aged 15–18 in the US, with up to 40 minutes on one textbook chapter, randomly assigned to Learn Your Way or a digital PDF reader.
  - Immediate quiz: 77% vs 68%.
  - Retention test 3–5 days later: 78% vs 67%.
  - Paper: "An Experimental Evaluation of an AI-Powered Interactive Learning Platform." Google Research lists it as Frontiers in AI 2026 (to appear). Search returned two arXiv IDs (2509.18664 and 2509.13348); which one is the efficacy paper was not verified.
  — [Google Research blog](https://research.google/blog/learn-your-way-reimagining-textbooks-with-generative-ai/); [arXiv](https://arxiv.org/html/2509.18664v2); [Google Research pub page](https://research.google/pubs/an-experimental-evaluation-of-an-ai-powered-interactive-learning-platform/)
- A secondary report notes the trial covered one chapter and that it is unclear which features drove the gains. — [Maginative](https://www.maginative.com/article/learn-your-way-googles-new-ai-transforms-static-textbooks-into-interactive-personalized-lessons/)

**Trust, reliance and error in LLM explanations**
- Kim, S. S. Y., Vaughan, J. W., Liao, Q. V., Lombrozo, T., & Russakovsky, O. "Fostering Appropriate Reliance on Large Language Models: The Role of Explanations, Sources, and Inconsistencies." CHI 2025, arXiv:2502.08554. A think-aloud study plus a pre-registered experiment (N = 308). Findings, per the abstract:
  - "the presence of explanations increases reliance on both correct and incorrect responses."
  - There is "less reliance on incorrect responses when sources are provided or when explanations exhibit inconsistencies."
  — [arXiv](https://arxiv.org/abs/2502.08554)
- Personalised jargon detection: Guo, Y., et al. "Personalized Jargon Identification for Enhanced Interdisciplinary Communication." NAACL 2024. 11k familiarity annotations from 11 computer science researchers on terms from 100 abstracts (per search summary; page not fetched). This models which terms a given reader does not know; it is not a reading-interface study. — [ACL Anthology](https://aclanthology.org/2024.naacl-long.255); [ar5iv](https://ar5iv.labs.arxiv.org/html/2311.09481)
- Follow-up: Wu, Wang & Guo (2025), "Explain Less, Understand More: Jargon Detection via Personalized Parameter-Efficient Fine-tuning." Reports better results than GPT-4 prompting on the same dataset. — [arXiv](https://arxiv.org/html/2505.16227v3)
- A 2024 pilot found that GPT-4 "tends to overpredict jargon terms regardless of the reader's expertise" but has fairly high recall of jargon. Source: arXiv 2410.12069, a Northwestern pilot for journalists; per search summary, not fetched. — [arXiv](https://arxiv.org/html/2410.12069v1)

### Inferences
- **Unfolding.** Qlarify is the closest published analogue to Orchard's "dense paragraph unfolds in place."
  - The tested visual grammar: an indented block under the source, a vertical rule, a question tag, a distinct colour that fades, a collapse control, and a quote button back to the source.
  - Expect roughly one in eight expansions to contain an error the reader will not notice. Unfolded text that stays close to the original wording (Google's "minimally lossy" framing) is the safer target than free explanation, which "may add" information.
- **Proactive marking.** Pre-marking entities drove most use (77.5–80.4% of expansions) but drew complaints about endless underlines. Orchard's glosses should mark few words, with density capped or set by the reader.
- **Margin notes.** Fang et al. show a trade-off, not a winner. Single-agent and multi-agent cards were rated about equally useful (12/15 vs 11/15 named them the most useful feature) and gave similar critical-thinking gains (d 1.18 vs 1.28; perceived critical thinking 5.13 vs 5.16). Multi-agent users reported more gains in analysis (8/15 vs 2/15) but also more confidence-undermining, nitpicking remarks (4 vs 0). For Orchard's factual notes on names and references, one plain voice is the lower-risk default.
- **Credibility.** Because explanations raise reliance even when wrong (Kim et al. 2025), a fluent gloss or note is not self-checking. A visible, tappable anchor to the source passage, or a "from the text" quote, is the evidence-backed counterweight.

### Gaps
- I found no peer-reviewed study of a general-article (non-scientific) LLM reading assistant that measures in-text glosses and margin notes together. Most LLM-era evaluations use scientific papers, medical texts or textbooks.
- I found no study of a reader returning after a break to an LLM recap. Re-entry recaps appear only in products (Kindle; see Q4), with no published evaluation.
- No hallucination rate is published for Google's Simplify output or for Kindle Recaps.
- I found no study of LLM glossing for Arabic or English–Arabic bilingual reading. Searches did not target it, and it was not covered.
- Learn Your Way: whether it was formally published in Frontiers in AI was not confirmed.

## Q3. Presentation choices: inline vs margin vs popover, on-demand vs always-on, how much the help may add, and marking machine-written help

### Takeaway
The evidence favours help placed next to the word or passage. Nearby glosses are used faster (Fluid Documents, 2000), and Paper Plain and ScholarPhi place help as close as possible without covering the text. For anything longer than a gloss, it favours help on demand. Always-on help is acceptable only when it is short and its density can be adjusted: Kindle Word Wise, Scim's sliders. For second-language reading, glossing reliably helps vocabulary, and glosses in the reader's first language beat glosses in the second. Marking help as "AI" alone lowers trust even in accurate content. A link to the source text is better supported than a label.

### Cited Findings

**Placement and distance (foundational)**
- Zellweger, P., Regli, S. H., Mackinlay, J. D., & Chang, B.-W. "The impact of fluid documents on reading and browsing: an observational study." CHI 2000, DOI 10.1145/332040.332440.
  - Fluid Documents add glosses by adjusting typography with animation.
  - Six conditions varied the typographic adjustment and the gloss's distance from its anchor.
  - "Gloss placement was significant: subjects required less time to use nearby glosses."
  - Subjective reactions were "highly varied," with several conditions rated both best and worst.
  — [bibliographic record](https://bibtex.github.io/CHI-2000-ZellwegerRMC.html); [abstract via Springer Professional](https://www.springerprofessional.de/doi/10.1145/332040.332440)
- ScholarPhi tooltips open directly beneath the word, capped at half the page width and four lines (principle "Minimize occlusion"). Paper Plain gists open "on demand," "as close to the original text as possible without overlapping." — [ScholarPhi ar5iv](https://ar5iv.labs.arxiv.org/html/2009.14237); [Paper Plain ar5iv](https://ar5iv.labs.arxiv.org/html/2203.00130)
- Qlarify puts the expansion in the flow, indented under its source sentence, rather than in a popover or sidebar. Fang et al. put agent comments in a side pane linked to highlights. CiteRead puts citing-paper commentary in the margin beside the passage. — [Qlarify](https://arxiv.org/html/2310.07581v2); [Fang et al.](https://arxiv.org/html/2510.15234v1); [overview](https://arxiv.org/html/2303.14334v2)

**On-demand vs always-on, and density**
- Always-on, readable at a glance:
  - Kindle Word Wise displays "short and simple definitions automatically … above difficult words." Tapping a hint lists other senses.
  - A five-level slider from Fewer Hints to More Hints sets how many hints show. This comes from a ManualsLib copy of the Kindle User's Guide and third-party guides, not Amazon's current help page.
  — [Kindle User's Guide (ManualsLib copy)](https://www.manualslib.com/manual/824780/Amazon-Kindle.html?page=22); [The eBook Reader review, 2014](https://blog.the-ebook-reader.com/2014/11/16/kindle-word-wise-review-and-free-ebook-samples/)
- Always-on highlights with controls (Scim):
  - Solid background highlights were chosen to be noticeable but not distracting. Underlining was judged too subtle; lowlighting distracted.
  - Readers set density once, usually on day one.
  - The speed gain held only when the answer was inside a highlight (p < .05 vs p = .45).
  - Stated tension: "too few highlights will present the guise of an inept tool, and too many will slow a reader down."
  — [Scim ar5iv](https://ar5iv.labs.arxiv.org/html/2205.04561); [overview](https://arxiv.org/html/2303.14334v2)
- Pre-marking (Qlarify's blue underlines) drove most use, but participants said it could distract and make it hard to feel finished. — [Qlarify](https://arxiv.org/html/2310.07581v2)
- CiteSee left 88.6% of citations unaugmented. The augmented 8.2% drew 37% of card opens. — [CiteSee ar5iv](https://ar5iv.labs.arxiv.org/html/2302.07302)
- Paper Plain: with every feature available, readers favoured the question index and opened fewer section gists and definitions. "Every participant with plain-language features used them." — [Paper Plain ar5iv](https://ar5iv.labs.arxiv.org/html/2203.00130)

**Second-language glossing research (relevant to Orchard's bilingual glosses)**
- Yanagisawa, A., Webb, S., & Uchihara, T. (2020). "How do different forms of glossing contribute to L2 vocabulary learning from reading? A meta-regression analysis." *Studies in Second Language Acquisition* 42(2), 411–438. DOI 10.1017/S0272263119000688.
  - 359 effect sizes from 42 studies (N = 3,802).
  - Word learning, glossed vs non-glossed reading: 45.3% vs 26.6% on immediate posttests; 33.4% vs 19.8% on delayed posttests.
  - "Multiple-choice glosses were the most effective"; in-text glosses and glossaries were the least effective.
  - L1 glosses produced greater learning than L2 glosses, with no interaction with proficiency.
  - Textual, pictorial and auditory glosses did not differ significantly.
  — [Cambridge Core](https://cambridge.org/core/journals/studies-in-second-language-acquisition/article/how-do-different-forms-of-glossing-contribute-to-l2-vocabulary-learning-from-reading/38124150D59DF3039EE1FF5AE88FE922)
- A 2024 meta-analysis of L2 vocabulary learning through digital reading (*Education and Information Technologies*) reports d = .86, moderated by proficiency, test format and digital resources. This is from the abstract via a search snippet; the full text was not fetched. — [Springer](https://link.springer.com/article/10.1007/s10639-023-11969-1)
- A CALICO meta-analysis ("The Effects of CALL Versus Traditional L1 Glosses on L2 Reading Comprehension"; author and year not verified) reports, for reading comprehension, g = 1.09 for computer-assisted L1 glosses vs g = .39 for traditional (paper) L1 glosses. Also abstract via search snippet, not fetched. — [CALICO / Equinox](https://journal.equinoxpub.com/Calico/article/view/17377)
- Mahdi, Mohsen & Almanea (2024, *Acta Psychologica*) is a second-order meta-analysis of multimedia glosses and L2 vocabulary. Listed only; no figures fetched. — [DOAJ](https://doaj.org/article/d4e748b431a644d080453ea22b22db8e)

**Marking machine-written help apart from the author's text**
- Qlarify marks generated text by indentation, a vertical bar, a question tag and a colour that fades from blue to gray. It separately underlines the source span in purple. — [Qlarify](https://arxiv.org/html/2310.07581v2)
- Paper Plain cites the source of each definition (UMLS or Wiktionary) in the tooltip. The fetched text does not describe a disclaimer on gists. — [Paper Plain ar5iv](https://ar5iv.labs.arxiv.org/html/2203.00130)
- Altay, S., & Gilardi, F. (2024). *PNAS Nexus* 3(10), pgae403 (exact title not checked against the journal page).
  - Two experiments, 4,976 US and UK participants (per search summary; page not fetched).
  - An "AI-generated" label lowered perceived accuracy and willingness to share, even for true or human-made headlines.
  - The effect was about a third the size of a "false" label (per search summary; page not fetched).
  - The authors attribute it to an assumption of full AI automation, and recommend labels with clear definitions.
  — [PNAS Nexus](https://academic.oup.com/pnasnexus/article/3/10/pgae403/7795946); [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11443540)
- Kim et al. (CHI 2025): sources reduce reliance on incorrect LLM answers; explanations raise reliance on correct and incorrect answers alike. — [arXiv](https://arxiv.org/abs/2502.08554)
- The Semantic Reader overview names no method for labelling generated content. It proposes letting the community correct extraction and generated-text errors. — [overview](https://arxiv.org/html/2303.14334v2)
- Scim: some readers would trust highlights from other researchers more than AI highlights. Ocean: reader-created links "can increase trust." — [Scim ar5iv](https://ar5iv.labs.arxiv.org/html/2205.04561); [overview](https://arxiv.org/html/2303.14334v2)

### Inferences
- **How much text.** The tested ceilings are small:
  - ScholarPhi tooltip: four lines at most.
  - Qlarify expansion: three sentences.
  - Kindle Word Wise hint: a short phrase above the line.
  - A gloss of a few words above the line and an unfolding of about three sentences sit inside the tested range. Longer help belongs on demand.
- **Help in Arabic for English text, and the reverse.** The second-language result (L1 glosses beat L2 glosses for vocabulary, with no proficiency interaction) supports glossing in the reader's other language. The measured outcome there is vocabulary learning, not comprehension or reading flow.
- **Gloss format.** "In-text glosses" ranked lowest for vocabulary learning in the meta-regression. How that review defines "in-text" (inserted into the running text, as opposed to above the line or in the margin) was not checked. Do not read it as a verdict on interlinear glosses.
- **Marking help.** A visual system (indent, rule, colour, tag) plus a link to the source, rather than an "AI" word on every gloss, is the arrangement with the most support. Labels alone carry a credibility penalty even for accurate content. Sources reduce over-reliance.

### Gaps
- I found no controlled study comparing inline, margin and popover placement for LLM-generated explanations. The placement evidence is the 2000 Fluid Documents study, design rationale in ScholarPhi and Paper Plain, and the second-language glossing literature.
- The full Fluid Documents paper (N and statistics) was not fetched.
- Abraham (2008, *Computer Assisted Language Learning*), the foundational meta-analysis of computer-mediated glosses, came up in search. Its effect sizes were not verified, so they are not reported.
- I found no study of how much added text distracts in words or lines, or of a reading-speed penalty from always-on interlinear glosses such as Word Wise.
- No study was found on visual marking of generated text in readers (as distinct from labels on whole items) and its effect on trust.

## Q4. Commercial patterns, from the companies' own documentation or credible reporting

### Takeaway
Shipping products have settled on four patterns:
- Always-on interlinear hints with a density slider (Kindle Word Wise).
- Select-then-act lookups that show the answer without leaving the page: Readwise Ghostreader, Google Simplify, Matter Co-Reader, Kindle Ask This Book.
- Accessibility tools that change how the text is shown: Microsoft Immersive Reader.
- Return-to-reading recaps limited to the reader's position: Kindle Recaps and Story So Far.

None publishes an accuracy evaluation except Google's Simplify research. Kindle's recaps drew accuracy concerns and an Authors Guild objection.

### Cited Findings

**Amazon Kindle**
- **Word Wise:** "short and simple definitions" display automatically above difficult words. For words with several meanings it shows a best guess, and tapping lists all meanings. A slider sets the number of hints. Third-party sources say five levels from Fewer to More Hints, and English and Chinese only; these are not verified on Amazon's current help pages. — [Kindle User's Guide, ManualsLib copy](https://www.manualslib.com/manual/824780/Amazon-Kindle.html?page=22); [The eBook Reader](https://blog.the-ebook-reader.com/2014/11/16/kindle-word-wise-review-and-free-ebook-samples/)
- **Recaps** (launched April 2025):
  - A "previously on" summary for books in a series, opened by a "View Recaps" button on the series page.
  - At launch: best-selling English-language series, on US Kindle devices.
  - An Amazon spokesperson said it uses "technology, including GenAI and Amazon moderators, to create short recaps of books that accurately reflect book content." The press release did not mention AI. The launch scope and this quote come from a search summary; the pages were not fetched.
  — [TechCrunch, Apr 3 2025](https://techcrunch.com/2025/04/03/amazon-kindles-new-feature-uses-ai-to-generate-recaps-for-books-in-a-series/); [About Amazon](https://aboutamazon.com/news/books-and-authors/kindle-recaps-feature-ebook-series-refreshers)
- **Story So Far** (announced late September 2025):
  - AI-generated "limited summaries based on the user's progress with a title," covering "the current story up to the page they're on."
  - Opened by pressing and holding a title in the Library (Read Recap), or from the in-book menu.
  - US only. Requires Kindle software 5.19.4.0.1 or later.
  — [BGR](https://www.bgr.com/2192985/kindle-cool-new-feature-story-so-far-june/)
- **Ask This Book** (September 2025): highlight a passage and ask about a plot point, a character or the book. At first iOS-only. The Authors Guild objected that authors and publishers could not opt in or out. — [BGR](https://www.bgr.com/2192985/kindle-cool-new-feature-story-so-far-june/)
- **X-Ray:** not documented in the sources fetched; see Gaps.

**Readwise Reader: Ghostreader** (from Readwise's own docs)
- Mobile: selecting 1–3 words opens a Quick Lookup panel automatically, with Define, Lookup and Translate tabs.
- A "Define word" prompt exists.
- Saved documents are summarised automatically; feed items only with the user's own OpenAI key.
- Prompts can be edited (on web) and turned off one by one.
- Global Ghostreader "searches across your entire library, answers with citations that link to the source."
- Default model: GPT-5 Mini. With the user's own key, a model can be chosen per prompt.
- Only the part of the document named by the prompt is sent.
- The fetched page does not say whether output is marked as AI.
— [Readwise docs](https://docs.readwise.io/reader/docs/faqs/ghostreader)

**Google: Simplify (Google app, iOS, May 2025)**
- Select text on a web page, tap Simplify, and a simpler version appears in place without leaving the page.
- Built on the minimally-lossy simplification research and its 4,563-participant study (see Q2).
— [Google Research blog](https://www.research.google/blog/making-complex-text-understandable-minimally-lossy-text-simplification-with-gemini/); [Google blog](https://blog.google/products-and-platforms/products/search/google-app-simplify-ios-development/); [TechCrunch](https://techcrunch.com/2025/05/06/googles-new-simplify-feature-for-ios-uses-ai-to-make-dense-text-easier-to-understand/)
- **Learn Your Way** (Google Research experiment, 2025): textbook content re-presented in several formats, with an efficacy study (see Q2). — [Google Research blog](https://research.google/blog/learn-your-way-reimagining-textbooks-with-generative-ai/)

**Microsoft Immersive Reader** (Microsoft support and Learn docs)
- Line Focus highlights sets of one, three or five lines.
- Picture Dictionary: select a word to hear it read aloud and see an image. One school help sheet says this works in the online versions only.
- Syllables splits words to aid sounding out.
- Translate works on single words or whole documents, into 80+ languages (40 read aloud, per one Learn page).
- All Immersive Reader details above come from search summaries; the pages were not fetched.
- Microsoft notes some features are not supported in all languages.
— [Microsoft Support, OneNote](https://support.microsoft.com/en-US/education/use-immersive-reader-for-onenote); [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/research-learn-using-microsoft-edge/immersive-reader); [Microsoft Education blog, 2023](https://www.microsoft.com/en-us/education/blog/2023/06/how-to-enhance-reading-instruction-a-guide-to-immersive-reader-for-educators/); [Bradford help sheet](https://bso.bradford.gov.uk/userfiles/file/!Learning%20Support/Help%20Sheet%20-%20Microsoft%20Immersive%20Reader%20and%20Dictate.pdf)

**Matter: Co-Reader**
- Described in the App Store listing and secondary sites:
  - An AI assistant in a sheet that appears when the reader selects text.
  - Answers questions about passages "without interrupting your flow," with "sourced answers" (store copy, quoted from a search summary; page not fetched).
  - A recent update prefetches questions on selection.
  - Premium only.
- Only store and marketing copy was found; no Matter documentation.
— [App Store](https://apps.apple.com/us/app/matter-read-listen-learn/id1501592184); [TechCrunch](https://techcrunch.com/?p=2595696)

### Inferences
- **Recap on return.** Kindle's Story So Far gives a working convention: the recap covers only what the reader has read, up to the current page, and opens from the library or the book's menu, not automatically.
- **Recap accuracy.** Amazon's statement pairs GenAI with human moderators, and readers still questioned accuracy. A recap of the reader's own path (what they glossed, unfolded and highlighted, and where they stopped) can be checked against the text. A summary of the book's plot carries more risk.
- **Glosses.** Word Wise's density slider is the shipped answer to Scim's and Qlarify's density problem. It suits Orchard's always-visible glosses.
- **Right-to-left reading.** Immersive Reader's uneven language support shows that bilingual and right-to-left support cannot be assumed from English-first products.

### Gaps
- **Kindle X-Ray:** Amazon's own documentation (characters, terms and places, with locations in the book) was not fetched, so its interface is not described here.
- **Word Wise:** Amazon's current official help page was not retrieved. Its density levels and language list come from third-party or older sources.
- **Matter Co-Reader:** no first-party documentation or launch details were found beyond store copy.
- **Readwise Ghostreader:** the fetched docs page did not list all default prompts (whether "Simplify" or "Encyclopedia" prompts exist was not confirmed) and did not say where output appears or how it is marked.
- **Arabic:** I found no commercial reader documented as offering LLM glosses or recaps in Arabic. Not searched in depth.
- **Product evaluations:** none of these products publishes an evaluation of comprehension or error rates, except Google's Simplify research.
