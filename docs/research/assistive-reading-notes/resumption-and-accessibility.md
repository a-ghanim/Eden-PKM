# Assistive reading for Orchard: resuming after a break, assistive reading tools, and simplification versus in-place elaboration

Scope note: compiled 20 December 2026 for Orchard, a bilingual English/Arabic reader. It has two planned features: (A) a two-line recap of where the argument stood when the reader returns, and (B) a dense paragraph that unfolds into plain words in place, plus other in-text assists. Work from before 2022 is labelled "(foundational, YEAR)". Some details come only from search-result summaries, not from the paper itself; those are marked "unverified". Numbers are given as the sources report them.

## (A) Resuming after a break: what does interruption research say about reading, and is there evidence for recaps, last-read markers, or LLM running summaries?

### Takeaway
Two problems need solving when a reader comes back, and they are separate:
- **Where was I?** Spatial memory for the place in the text. Marking the last-read word is the one tested resumption cue in reading research. It cut rereading time on return from 5.90 s to 3.71 s. Comprehension did not change, and it was near ceiling in every condition.
- **What was being argued?** Interruptions damage the cross-passage synthesis that comprehension questions test. They do not damage recognition of facts.

The second problem is the one a two-line argument recap targets. However, no study tests a recap, a "previously on" summary or an LLM running summary as a resumption aid within a text. Kindle Recaps (2025) is series-level and has no published evaluation.

### Cited Findings

**Theory: memory for goals and resumption lag (foundational)**
- Altmann & Trafton (foundational, 2002), "Memory for goals: an activation-based model", *Cognitive Science* 26(1): 39–83.
  - The model treats goal-directed cognition in terms of memory activation and associative priming, under three constraints: interference from old goals, strengthening (the time needed to encode a new goal), and priming (the role of cues in retrieving pending goals).
  - DOI conflict: records list either 10.1016/S0364-0213(01)00058-1 or 10.1207/s15516709cog2601_2. Neither was checked to resolve. An erratum appeared in 26(2): 233.
  - Sources: [dblp](https://dblp.uni-trier.de/rec/journals/cogsci/AltmannT02.html); [PDF](https://www.interruptions.net/literature/Altmann-CogSci02.pdf)
- Altmann & Trafton (foundational, 2004), "Task Interruption: Resumption Lag and the Role of Cues", *Proceedings of the Annual Meeting of the Cognitive Science Society* 26 — [eScholarship](https://escholarship.org/uc/item/18b4r661)
  - Resumption lag is the time from the end of the interruption to the first action back on the main task.
  - In their task, the resumption lag "was double the interval between uninterrupted actions (3.8 s vs. 1.9 s)".
  - Cues available immediately before an interruption made performance immediately after it better.
  - Design: 24 participants. In the cue condition the primary-task display stayed visible during the interruption lag. In the no-cue condition the screen went blank.
- Trafton, Altmann, Brock & Mintz (foundational, 2003): a warning period before interruptions in a computer-based procedural task reduced resumption time. Foroughi et al. (2015) summarise it as participants encoding cues during the warning. The original paper was not retrieved this session. — [cited in Foroughi et al. 2015](https://www.interruptions.net/literature/Foroughi-JExpPsycholGen15.pdf)

**Interruptions during reading specifically**
- Foroughi, Werner, Barragán & Boehm-Davis (foundational, 2015), "Interruptions Disrupt Reading Comprehension", *Journal of Experimental Psychology: General* 144(3): 704–709, [DOI 10.1037/xge0000074](https://doi.org/10.1037/xge0000074). Full text: [PDF](https://www.interruptions.net/literature/Foroughi-JExpPsycholGen15.pdf)
  - **Experiment 1 (N = 24).**
    - Materials: SAT reading passages of four paragraphs each, with questions that required connecting and synthesising information across the passage.
    - Interruptions: 15-s blocks of math problems between paragraphs, three per passage.
    - Correct answers: interruption M = 9.04 (SD 2.03); no interruption M = 10.8 (SD 2.11); t(23) = 11.63, p < .001, d = 2.37.
    - No participant scored higher when interrupted.
  - **Experiment 2 (N = 24).**
    - Comprehension questions: interruption M = 4.38 (SD .97); no interruption M = 5.42 (SD 1.21).
    - Recognition questions: no reliable difference (interruption M = 6.46, SD 1.28; reported "p .249", with the comparison operator lost in text extraction).
  - **Experiment 3 (N = 24).** A 15-s blank-screen time-out *before* each interruption removed the deficit.
    - Interruption M = 4.54 (SD 1.47).
    - No interruption M = 5.63 (SD 1.61), d = 1.51 against interruption.
    - Interruption with time-out M = 5.58 (SD 1.38), d = 1.39 against interruption.
  - The authors offer two explanations for the time-out: processing may finish before the break, or readers may encode a "mental bookmark".
  - They list an open question for future work: whether a reader interrupted mid-paragraph should return to the start of that paragraph or the start of the chapter.
- Cane, Cauchard & Weger (foundational, 2012), "The time-course of recovery from interruption during reading: Eye movement evidence for the role of interruption lag and spatial memory", *Quarterly Journal of Experimental Psychology* 65(7): 1397–1413, [DOI 10.1080/17470218.2012.656666](https://doi.org/10.1080/17470218.2012.656666). Full text: [PDF](https://www.interruptions.net/literature/Cane-QJExpPsychol12.pdf)
  - **Setup.** The interruption was a 60-s spoken news story, triggered when the reader's gaze reached a target word. The text disappeared during it.
  - **Experiment 1:** N = 32.
  - **Experiment 2:** N = 28 analysed (38 recruited).
    - Highlighting the word where the interruption happened cut rereading of the pre-interruption text from 5.90 s to 3.71 s (p < .001; effect of interruption type F(2, 54) = 13.57, ηp² = .33).
    - With the highlight, readers made fewer fixations (17.77 vs 28.68), had shorter fixations (193 vs 201 ms) and regressed less (4.8% vs 6.4%).
    - An 8-s interruption lag, giving time to consolidate before the interruption, did not help (5.26 s vs 5.90 s, p = .17). Across the experiments, neither a 3-s nor an 8-s lag helped.
    - Comprehension did not differ and was near ceiling: .90 interrupted, .89 highlighted, .89 delayed.
  - Reading of new text after the interruption was not impaired.
  - The authors conclude that finding the interruption point is a central part of resuming, because spatial memory for text is "very weak and short-lived". Neither the memory-for-goals model nor long-term working memory theory models this spatial component.
- Zermiani, Dhar, Strohm, Baumbach, Bulling & Wirzberger (2024), "Individual differences in visuo-spatial working memory capacity and prior knowledge during interrupted reading", *Frontiers in Cognition* 3, [DOI 10.3389/fcogn.2024.1434642](https://doi.org/10.3389/fcogn.2024.1434642). Full text: [Frontiers](https://www.frontiersin.org/journals/cognition/articles/10.3389/fcogn.2024.1434642/full)
  - **Design.**
    - N = 47 analysed (50 recruited).
    - Readers read a 28-page Conan Doyle excerpt with eye tracking.
    - Six interruptions were triggered by gaze on a target word: an unrelated opinion question, answered within 60 s.
    - Resumption lag was annotated by hand from the gaze data.
  - **Results.**
    - Visuo-spatial working memory capacity alone did not predict resumption lag (β = –0.19, p = 0.327).
    - Prior knowledge alone did not either (β = 0.02, p = 0.916).
    - Their interaction did (β = –0.34, p = 0.043).
  - The authors build on earlier findings that highlighting the last-read word shortens resumption. They suggest that reading apps could offer personalised resumption support.
- Chevet et al. (2022), *Frontiers in Psychology*, [DOI 10.3389/fpsyg.2022.987964](https://www.frontiersin.org/articles/10.3389/fpsyg.2022.987964): in digital reading, media-unrelated interruptions were associated with *better* performance on inferential and surface questions. Unverified: search snippet only; methods not read.
- Foroughi (2016), doctoral dissertation, George Mason University: interruptions disrupted comprehension, and also disrupted recognition after reading in readers with low working-memory capacity. Unverified: snippet only. — [MARS](https://mars.gmu.edu/handle/1920/10418)

**Recaps in products and LLM running summaries (2023–2026)**
- **Amazon Kindle Recaps.** Sources: [TechCrunch, 3 Apr 2025](https://techcrunch.com/2025/04/03/amazon-kindles-new-feature-uses-ai-to-generate-recaps-for-books-in-a-series/); [Engadget](https://www.engadget.com/ai/amazon-will-use-ai-to-generate-recaps-for-book-series-on-the-kindle-170018503.html)
  - Launched April 2025 for best-selling English-language *series* in the US, on Kindle devices, with iOS following (iOS timing is inconsistent across reports).
  - Readers open it from a "View Recaps" button on the series page, behind a spoiler warning.
  - Amazon confirmed to TechCrunch that recaps are AI-generated, combining human moderators with generative AI.
  - Readers raised accuracy concerns on Reddit.
  - It recaps earlier books in a series, not the reader's place within a book. No evaluation has been published.
- Chang, Lo, Goyal & Iyyer (2024), "BooookScore: A systematic exploration of book-length summarization in the era of LLMs", ICLR 2024. — [arXiv 2310.00785](https://arxiv.org/abs/2310.00785)
  - 1,193 fine-grained human annotations on GPT-4 summaries of 100 recent books, identifying eight types of coherence error.
  - Two workflows compared: hierarchical merging of chunk summaries, and incremental updating of a running summary.
  - Incremental updating scores lower on BooookScore but keeps more detail, which annotators sometimes prefer.
  - GPT-4 and Claude 2 scored higher than open models.
- Lee et al. (2024), "A Human-Inspired Reading Agent with Gist Memory of Very Long Contexts" (ReadAgent), ICML 2024, PMLR v235. — [arXiv 2402.09727](https://arxiv.org/abs/2402.09727); [PMLR](https://proceedings.mlr.press/v235/lee24c.html)
  - Method: the LLM splits the text into pages, compresses each page into a "gist" memory, then looks up original pages when it needs detail.
  - It outperformed baselines on QuALITY, NarrativeQA and QMSum, and extended the effective context window 3.5–20x.
  - This is a model-side reading method, not a reader-facing recap.
- TreeReader (2025): each section is first shown as an LLM summary, with the full text revealed on demand.
  - Its user study had five participants.
  - Venue not confirmed; from a search summary.
  - Source: [arXiv 2507.18945](https://arxiv.org/pdf/2507.18945)
- Quologue ("Dust Off Kindle Highlights With Quologue: Surfacing Personal Data With Generative AI for Reflective Experiences"): generative AI applied to readers' own Kindle highlights to prompt reflection, studied in the field with avid e-book readers. It is not a resumption study. ACM DOI prefix; venue and year unverified. — [DOI 10.1145/3772318.3790664](https://doi.org/10.1145/3772318.3790664)

### Inferences
- **Orchard should mark the last-read position as well as showing the recap.** This is the one resumption cue tested in reading, and it is cheap. The effect of the highlight is on re-finding the place, not on comprehension (Cane et al. 2012). A recap answers the "what" problem; a marker answers the "where" problem.
- **The recap targets the right damage, but its benefit is untested.** Interruptions harm synthesis across paragraphs, not recall of facts (Foroughi 2015). An argument-state recap aims at exactly that.
- **Saving state at the moment of leaving is consistent with the evidence.**
  - Help came from cues available before the break (Altmann & Trafton 2004) or from a time-out before it (Foroughi 2015). An 8-s lag did not help (Cane 2012).
  - The studies measured different things: comprehension score in Foroughi, rereading time in Cane. They are not strictly contradictory.
  - For Orchard, this means capturing the recap at the moment the reader leaves, not generating it cold on return. Letting the reader confirm or edit the gist would be a "prospective encoding" analogue. This is untested.
- **Orchard's breaks are far longer than anything studied.**
  - Lab interruptions lasted 15–60 s, with unrelated tasks. Orchard breaks are hours to days.
  - The size and type of the effect over days is extrapolation.
- **Orchard's running recap is the incremental-updating pattern, and it may drift.**
  - BooookScore found incremental updating less coherent than hierarchical merging.
  - Possible mitigations: regenerate from section-level summaries (hierarchical), and anchor each recap line to the passage it came from.
- **Recaps should stay optional and grounded.** Individual differences in resumption (Zermiani 2024) and the accuracy complaints about Kindle Recaps both point the same way: recaps should be dismissible and linked to the source text.

### Gaps
- No experimental study found that tests:
  - a recap or "previously on" summary for resuming inside a text, or
  - an LLM-generated running summary as a resumption aid,
  measured on comprehension. Kindle Recaps has no published evaluation; Amazon's process and accuracy are undocumented.
- No study found on how long a recap should be. The "two lines" format is untested.
- No study found on breaks of hours or days, as opposed to seconds.
- No study found on resumption in Arabic or right-to-left text, or in bilingual or parallel-text reading.
- Not found or not retrieved:
  - advance-organizer meta-analyses, an adjacent literature that might bear on re-entry summaries;
  - e-reader "last read" or progress-indicator studies;
  - the original Trafton et al. (2003) paper;
  - the Chevet et al. (2022) methods.

## (B1) Assistive reading tools: Immersive Reader, text-to-speech with highlighting, Bionic Reading, and font and spacing changes. Which have solid evidence?

### Takeaway
- **Solid evidence:** text-to-speech for students with reading disabilities (meta-analytic g = .35). The benefit of reading while listening, however, appears only when the audio sets the pace (g = 0.41), not when reading is self-paced (g = 0.06).
- **No added benefit shown:** word-level highlighting during TTS adds nothing measurable over plain TTS.
- **Consistent evidence of no benefit:** Bionic Reading (null results from 2024 and 2026 studies), and dyslexia fonts (2026 meta-analysis, g = –0.04).
- **Mixed:** extra letter spacing reduces errors but does not increase speed, and only works when word spacing grows with it.
- **No independent effectiveness trial:** Microsoft Immersive Reader.
- **Personalisation:** the fastest font differs by reader, by about 35% between a person's best and worst fonts.

### Cited Findings

**Text-to-speech and read-aloud**
- Wood et al. (2018), meta-analysis in *Journal of Learning Disabilities*, [DOI 10.1177/0022219416688170](https://doi.org/10.1177/0022219416688170). Full text: [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5494021)
  - 22 group-design studies (1995–2014) of text-to-speech and read-aloud tools for students with reading disabilities.
  - Average weighted effect on reading comprehension g = .35, 95% CI [.14, .56].
- Clinton-Lisell (2023), "Does Reading while Listening to Text Improve Comprehension Compared to Reading Only?", *Educational Research: Theory and Practice* 34(3): 133–155. — [ERIC PDF](https://files.eric.ed.gov/fulltext/EJ1403866.pdf); [UND Commons](https://commons.und.edu/ehb-fac/75)
  - 30 studies, N = 1,945, 62 effect sizes.
  - Overall benefit g = .18 (SE = .07, p = .01), which the author calls "trivial".
  - Experimenter-paced reading: g = 0.41. Self-paced reading: g = 0.06, no reliable effect.
  - Too few studies to generalise about struggling readers or L2 vocabulary.
- Clinton-Lisell (2022), *Review of Educational Research* meta-analysis: 46 studies, N = 4,687; reading versus listening comprehension g = 0.07, p = .23. Details from a search summary; unverified. — [record](https://www.x-mol.com/paper/1476650676912693248)
- "Impact of text-to-speech features on the reading comprehension of children with reading and language difficulties" (2023; Annals of Dyslexia per search summary; authors not checked because the fetch was refused). — [PubMed 37119436](https://pubmed.ncbi.nlm.nih.gov/37119436/)
  - Children aged 8–12.
  - TTS with highlighting and TTS without highlighting both beat silent reading on comprehension.
  - There was no significant difference between TTS with and without highlighting.
  - Students with dyslexia only gained more from TTS than those with broader language impairment.
- Bonifacci et al. (2021), *Journal of Computer Assisted Learning*: in a text-to-speech condition, students showed better comprehension and less mind wandering. Snippet-level; unverified. — [PDF](https://cris.unibo.it/retrieve/160edfa7-6b61-4ca8-816f-813a0a3c6e1a/Computer%20Assisted%20Learning%20-%202021%20-%20Bonifacci%20-%20Text%25E2%2580%2590to%25E2%2580%2590speech%20applications%20to%20reduce%20mind%20wandering%20in%20students%20with.pdf)

**Microsoft Immersive Reader (line focus, syllables, read aloud, picture dictionary)**
- The only formal evaluation found is a LearnPlatform report commissioned by Microsoft.
  - It is rated ESSA Level IV ("Demonstrates a Rationale"): a logic model built on prior research, not an effectiveness trial.
  - It says the next phase is planning a Level III study of literacy outcomes.
  - Source: [Microsoft ESSA Level IV report, 2023](https://microsoft.com/en-us/education/msdownloads/Microsoft_Immersive%20Reader_ESSA_Level_4_Report_2023.pdf)
- Microsoft describes line focus as highlighting one, three or five lines. Its claims that line focus sustains attention and improves speed, and that syllabification aids word recognition, link to no study in these results. — [Microsoft Support](https://support.microsoft.com/en-US/education/use-line-focus-in-immersive-reader-for-office-for-the-web-and-onenote); [Learning Tools page](https://support.microsoft.com/en-us/education/student-help-center/boost-reading-comprehension-with-learning-tools)
- Lo (Southern Taiwan University of Science and Technology): an EFL pre/post study with two intact classes.
  - Instruction assisted by Immersive Reader and Reading Progress benefited reading aloud and comprehension and reduced pronunciation anxiety.
  - Improvements did not differ significantly between the groups.
  - Venue and year unverified (conference-style abstract).
  - Source: [KoreaTESOL](https://koreatesol.org/node/5014)

**Bionic Reading (first half of each word in bold)**
- Snell (2024), "No, Bionic Reading does not work", *Acta Psychologica* 247: 104304, [DOI 10.1016/j.actpsy.2024.104304](https://doi.org/10.1016/j.actpsy.2024.104304) (also [PubMed 38723450](https://pubmed.ncbi.nlm.nih.gov/38723450/))
  - Readers read 100 paragraphs in Bionic or normal font.
  - There was no significant difference in reading times.
  - Sample of 32 reported only by secondary coverage; unverified.
- Parker, Wang, Lee et al. (2026), "Does the selective bolding of characters within words improve reading performance in skilled adult readers? Evidence from eye movements", *Royal Society Open Science*, registered report, [DOI 10.1098/rsos.250177](https://doi.org/10.1098/rsos.250177). Details come only through [ScienceBlog's report](https://scienceblog.com/s-bionic-reading-bolds-the-first-half-of-each-word-on-the-promise-of-more-efficient-reading-and-a-registered-eye-tracking-study-of-90-skilled-adult-readers-found-the-bolding-moved-their-first/); unverified against the journal.
  - **Sample:** 90 skilled adults analysed.
  - **Eye movements:** bolding the start of words pulled the first fixation toward the start of 8-letter words.
  - **Speed:** gaze duration, total time and whole-sentence reading time showed no difference (Bayes factors < 1/3).
  - **Comprehension:** about 95% in all conditions.
  - **Preference:** 43 of 90 rated unbolded text most readable, 31 start-bolded and 16 middle-bolded.
  - Readers with dyslexia were not tested.
- Beelders (2025), "Guiding the Gaze: How Bionic Reading Influences Eye Movements": no significant change in eye movements with Bionic font. Snippet-level. — [PMC12565662](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12565662/)
- Readwise (blog, not peer-reviewed): 2,074 testers read 2.6 words per minute *slower* with Bionic Reading; comprehension was virtually identical. — [Readwise blog](https://blog.readwise.io/bionic-reading-results/)
- Kaya & Kara (2024), Turkish 6th graders: Bionic Reading reportedly sped reading and comprehension. Design and effect sizes unverified. — [DergiPark PDF](https://dergipark.org.tr/en/download/article-file/3928695)

**Dyslexia fonts, letter spacing and individual differences**
- Azzarello, Paek, Hodge, Jameson & Lewis (2026), "Does font improve reading in dyslexic children? Meta-analysis of dyslexia-friendly fonts and dyslexic children's reading performance", *Annals of Dyslexia*, [DOI 10.1007/s11881-026-00389-8](https://doi.org/10.1007/s11881-026-00389-8). Accepted manuscript: [Strathprints](https://strathprints.strath.ac.uk/97732/1/Azzarello-etal-AD-2026-Does-font-improve-reading-in-dyslexic-children-meta-analysis.pdf)
  - 15 studies, 91 effect sizes, N = 688.
  - Overall g = –0.04, 95% CI [–0.15, 0.07], z = –0.67, p = 0.5.
  - **By font:**
    - Dyslexie: k = 48, g = –0.10 [–0.27, 0.07]
    - OpenDyslexic: k = 29, g = 0.07 [–0.05, 0.18]
    - Other fonts: k = 13, g = –0.11 [–0.36, 0.15]
  - **By outcome:** speed g = 0.00 [–0.14, 0.14]; accuracy g = –0.08 [–0.22, 0.07].
  - **Moderators:** none significant. Mixed-age samples showed g = 0.21 [0.09, 0.33]; school-aged samples g = –0.10.
  - The authors note a gap between subjective preference and objective performance, and possible publication bias.
- Wery & Diliberto (2017), *Annals of Dyslexia*, single-subject design: OpenDyslexic gave no improvement in accuracy or speed over Arial or Times New Roman. — [DOI 10.1007/s11881-016-0127-1](https://doi.org/10.1007/s11881-016-0127-1)
- Galliussi et al. (foundational, 2020), *Annals of Dyslexia*:
  - Extra spacing significantly reduced errors in children with dyslexia but did not increase speed.
  - Larger inter-letter spacing *impaired* speed when inter-word spacing was not increased to match.
  - Source: [PDF](https://arts.units.it/retrieve/handle/11368/2960158/339575/Galliussi2020_Article_Inter-letterSpacingInter-wordS.pdf)
- "Influence of increased letter spacing and font type on the reading ability of dyslexic children" (2018; Annals of Dyslexia per search summary; authors unverified): extra inter-letter spacing removed the penalty of hard fonts such as Times New Roman Italic and Curlz MT. — [PubMed 30094714](https://pubmed.ncbi.nlm.nih.gov/30094714/)
- "A Special Font for People with Dyslexia: Does it Work and, if so, why?" (2016; journal and authors not checked this session): any effect of the Dyslexie font comes from its spacing, not its letter shapes. — [PubMed 27194598](https://pubmed.ncbi.nlm.nih.gov/27194598/)
- Wallace et al. (2022), "Towards Individuated Reading Experiences: Different Fonts Increase Reading Speed for Different Individuals", *ACM TOCHI* 29(4). — [PDF](https://jeffhuang.com/papers/Readability_TOCHI22.pdf); [Adobe Research](https://research.adobe.com/publication/towards-individuated-reading-experiences-different-fonts-increase-reading-speed-for-different-individuals)
  - Crowdsourced study of 16 fonts.
  - Words per minute differed by 35% between each reader's fastest and slowest font, with no loss of comprehension. This is a within-person spread, not a gain from switching everyone to one font.
  - No single factor predicted speed.
  - Preference did not predict speed.

### Inferences
- **Read-aloud** is the best-evidenced assist for readers who find reading hard. Because self-paced reading-while-listening showed no reliable benefit (Clinton-Lisell 2023), Orchard's read-aloud should probably be an audio-led mode, not a passive overlay.
- **Word highlighting during TTS** can be offered for comfort and attention, but it should not be claimed to improve comprehension.
- **Bionic Reading and "dyslexia fonts"** should not be presented as evidence-based. If offered, they belong among personal preferences.
- **Spacing controls** should change letter and word spacing together (Galliussi 2020). In Arabic's joined script, letter spacing (tracking) cannot be applied the way it is in Latin script. This is general typographic knowledge, not from these sources; Arabic was not tested in any of them.
- **Typography should be set per reader, not by one house default** (Wallace 2022). Measuring a reader's own speed would be more reliable than asking for their preference, since preference did not predict speed.
- **Immersive Reader** is a reasonable feature checklist, not evidence of benefit.

### Gaps
- No peer-reviewed independent trial of Immersive Reader, line focus or a reading ruler was found. Picture dictionary and syllable splitting were not evaluated in any source retrieved.
- No study isolates a comprehension benefit of synchronised word highlighting over plain TTS.
- No source tested Arabic script for fonts, spacing, Bionic Reading or TTS highlighting.
- Bionic Reading in dyslexic readers is untested in the sources found.
- Zorzi et al. (2012, PNAS) on extra-large letter spacing was not retrieved.

## (B2) Text simplification, plain language and elaboration: LLM simplification, simplifying versus explaining, effects on L2, dyslexic and low-literacy readers, meaning loss, and reversible in-place expansion (stretchtext)

### Takeaway
LLM simplification raises comprehension, but modestly. The best-powered study found a "3.9% absolute increase" overall, larger for medical text, from a non-peer-reviewed preprint.

Meaning loss is measurable:
- the best supervised system still left at least 14% of comprehension questions unanswerable;
- LLMs cannot reliably detect information loss.

The evidence leans toward explanation over replacement:
- judges preferred explanations of a hard concept to simplification of it;
- dyslexic readers rated on-demand synonyms easier than automatic substitution;
- elaborated texts helped L2 readers.

All of this supports Orchard's unfold-in-place design, in which the original stays one tap away. Stretchtext, the expand-in-place idea, dates back to Ted Nelson; its evaluations are small and old.

### Cited Findings

**LLM simplification: comprehension gains and meaning loss**
- Guidroz et al. (2025, Google), "LLM-based Text Simplification and its Effect on User Comprehension and Cognitive Load", arXiv preprint, not peer-reviewed. — [arXiv 2505.01980](https://arxiv.org/abs/2505.01980)
  - 4,563 participants, 31 texts, 6 domains.
  - Simplified versus original: "3.9% absolute increase, p<0.05".
  - By domain: PubMed 14.6%, finance 5.5%, aerospace/computer science 3.8%, legal 3.5%.
  - Without the option to refer back to the text, accuracy fell by up to about 9%, but the roughly 4% improvement persisted.
  - Perceived ease on a simplified NASA-TLX: "absolute change 0.33".
- Agrawal & Carpuat (2024), "Do Text Simplification Systems Preserve Meaning? A Human Evaluation via Reading Comprehension", *TACL* 12: 432–448, [DOI 10.1162/tacl_a_00653](https://doi.org/10.1162/tacl_a_00653). Also [ACL Anthology](https://aclanthology.org/2024.tacl-1.24); [arXiv 2312.10126](https://arxiv.org/abs/2312.10126)
  - Human reading-comprehension evaluation of human-written simplifications and nine automatic systems.
  - Supervised systems using pre-training scored best among the automatic systems.
  - Yet "even the best-performing supervised system struggles with at least 14% of the questions": those questions were unanswerable from the simplified text.
  - Existing metrics and automatic QA only partly approximate these human judgements.
- Trienes et al. (2024), "InfoLossQA: Characterizing and Recovering Information Loss in Text Simplification", ACL 2024, pp. 4263–4294. — [ACL Anthology](https://aclanthology.org/2024.acl-long.234); [arXiv 2401.16475](https://arxiv.org/abs/2401.16475)
  - Information loss is represented as question–answer pairs grounded in the original text. The aim is to show lay readers what a simplification omitted.
  - Two types of loss: deletion, and oversimplification that leaves content vague.
  - Models generate and answer the questions well but "struggle to reliably detect information loss".

**Simplifying versus explaining**
- Asthana, Rashkin, Clark, Huot & Lapata (2024), "Evaluating LLMs for Targeted Concept Simplification for Domain-Specific Texts", EMNLP 2024, pp. 6208–6226. — [ACL Anthology](https://aclanthology.org/2024.emnlp-main.357); [arXiv 2410.20763](https://arxiv.org/abs/2410.20763)
  - WikiDomains dataset: 22k definitions across 13 domains, each with one difficult concept.
  - Human judges preferred explanations of the difficult concept to simplification of the concept phrase.
  - A dictionary-definition baseline was comparable to LLMs on some aspects.
  - Automatic metrics correlated only about 0.2 with human judgements.
- Srikanth & Li (foundational, 2021), "Elaborative Simplification: Content Addition and Explanation Generation in Text Simplification", Findings of ACL-IJCNLP 2021, pp. 5123–5137, [DOI 10.18653/v1/2021.findings-acl.455](https://doi.org/10.18653/v1/2021.findings-acl.455). Also [ACL Anthology](https://aclanthology.org/2021.findings-acl.455)
  - Defines content addition (definitions, explanations) as part of simplification.
  - About 1.3K elaborations annotated from Newsela.
  - Taking contextual specificity into account improves the elaborations generated.
- Rello, Baeza-Yates, Bott & Saggion (foundational, 2013), "Simplify or Help? Text Simplification Strategies for People with Dyslexia", W4A 2013 (Rio de Janeiro). — [PDF](https://changedyslexia.org/publications/pdfs/2013-W4A-Text%20Simplification%20Dyslexia.pdf)
  - 96 participants: 47 with dyslexia, 49 controls.
  - Four conditions: original text; automatic replacement with the simplest synonym; synonyms shown on demand; manual gold-standard simplification.
  - **Objective measures.** Simplification had no significant effect on comprehension for readers with dyslexia (F(3, 186) = 0.741, p = 0.529), nor on reading time or fixation duration.
  - **Ratings by readers with dyslexia.**
    - On-demand synonyms were rated significantly easier to read than gold (p = 0.034) and original (p = 0.015).
    - They were rated easier to understand than original (p = 0.001) and automatic replacement (p = 0.013).
    - Mean understandability: 4.36 for on-demand synonyms, 3.24 for original.
  - **Ratings by controls.** Automatic replacement was rated harder to understand than the original (p = 0.003).
  - DOI not captured.

**L2 readers: elaboration versus simplification**
- Huang & Supasiraprapa, "The effects of input modification on L2 reading comprehension and incidental vocabulary learning", *PASAA* vol. 71 (listed 2025, publication date 2026; year inconsistent). — [PASAA](https://so11.tci-thaijo.org/index.php/PASAA/article/view/2305)
  - 143 intermediate Chinese EFL university students.
  - Elaborated and modified-elaborated texts both significantly improved comprehension and incidental vocabulary learning over the unmodified text.
  - The two elaboration types did not differ.
  - No simplified condition; no statistics on the page.
- Ross, Long & Yano (foundational, 1991) and related Hawai'i studies: elaborative modification raised L2 comprehension even though it made texts longer; different modifications helped different levels of comprehension depending on the task. From an abstract and secondary summaries. — [ScholarSpace](https://scholarspace.manoa.hawaii.edu/items/7dd82e2b-2131-46e7-bd36-a3558dd1eccd/full)
- Adjacent: a 2025 meta-analysis of *typographic* textual enhancement for L2 development pooled 29 studies, g = 0.54 between subjects. It concerns enhancement, not simplification or comprehension. — [IRAL, DOI 10.1515/iral-2025-0118](https://www.degruyterbrill.com/document/doi/10.1515/iral-2025-0118/pdf)
- Chung, Jeon, Shin & Hoque (2025), "Reading.help: Supporting EFL Readers with Proactive and On-Demand Explanation of English Grammar and Semantics", arXiv preprint. — [arXiv 2505.14031](https://arxiv.org/abs/2505.14031)
  - An LLM tool that explains grammar and meaning in place.
  - Formative study with 15 Korean EFL readers; final evaluation with 5 readers and 2 educators.
  - Qualitative only.

**Low literacy and intellectual disability (Easy-to-Read)**
- LREC-COLING 2024 study of ChatGPT for Easy-to-Read adaptation, evaluated with metrics, a checklist and users with cognitive disabilities: the output does not follow E2R rules and is often unsuitable for the target audience. Authors unverified. — [ACL Anthology PDF](https://aclanthology.org/2024.lrec-main.126.pdf)
- Spanish Easy-to-Read generation with fine-tuned Llama 2, with qualitative evaluation by an expert in E2R adaptation. — [Frontiers in Computer Science 2024, DOI 10.3389/fcomp.2024.1394705](https://doi.org/10.3389/fcomp.2024.1394705)

**Arabic resources (bilingual relevance)**
- Alhafni et al. (2024), "The SAMER Arabic Text Simplification Corpus", LREC-COLING 2024, pp. 16079–16093. — [ACL Anthology](https://aclanthology.org/2024.lrec-main.1398); [arXiv 2404.18615](https://arxiv.org/abs/2404.18615); [CAMeL Lab download](https://camel.abudhabi.nyu.edu/samer-simplification-corpus/)
  - Described as the first manually annotated Arabic parallel simplification corpus, aimed at school-aged learners.
  - 159K words from 15 Arabic fiction novels, 14 of them published 1865–1950s.
  - Readability labels at document and word level.
  - Two simplified parallel versions at two readability levels.
  - Licensed for research and evaluation only.
  - The same group earlier released a five-level Arabic readability lexicon and a Google Docs add-on (Hazim et al., EMNLP 2022 demo, per the SAMER sources).

**Reversible in-place expansion: stretchtext and levels of detail**
- Stretchtext, coined by Ted Nelson (about 1967 per Wikipedia), expands or contracts content in place rather than replacing the page the way a link does. It "has not gained mass adoption" on the web. — [Wikipedia: StretchText](https://en.wikipedia.org/wiki/StretchText)
- Tsandilas & schraefel (foundational, 2003), "Adaptive Presentation Supporting Focus and Context", Adaptive Hypermedia 2003 workshop: a fisheye technique proposed as an alternative to stretchtext. A pilot comparison with stretchtext was "promising"; no numbers in the abstract. — [Southampton ePrints](https://eprints.soton.ac.uk/258804/)
- PUSH adaptive hypermedia system (Höök et al., 1990s; details unverified): stretchtext opened or closed content according to the user's inferred task. In evaluation, subjects took substantially fewer actions in the adaptive condition and preferred it. — [record](https://datalearner.com/academic/journal-papers/0950-7051/volumes-and-issues/47/paper-detail/93791)
- August, Wang, Bragg, Hearst, Head & Lo (2023), "Paper Plain: Making Medical Research Papers Approachable to Healthcare Consumers with Natural Language Processing", *ACM TOCHI*, [DOI 10.1145/3589955](https://doi.org/10.1145/3589955) (issue details conflict between sources). Also [arXiv 2203.00130](https://arxiv.org/abs/2203.00130)
  - Four features sit alongside the original text: term definitions, in-place plain-language section summaries, key questions linked to the passages that answer them, and plain-language summaries of those passages.
  - Within-participant study against a standard PDF reader: readers found papers easier to read, with no loss of comprehension.
  - The formative study had 12 non-expert readers.
- TreeReader (2025): each section and subsection appears first as an LLM summary, with the full text revealed on demand. A modern stretchtext pattern; 5-participant study; venue unconfirmed. — [arXiv 2507.18945](https://arxiv.org/pdf/2507.18945)
- Malleable Overview-Detail Interfaces (CHI 2025; Min, Chen, Cao & Xia): users expand chosen parts of a high-level view into finer detail. Applied to workflows, not prose. — [ResearchGate](https://www.researchgate.net/publication/391270460_Malleable_Overview-Detail_Interfaces)

### Inferences
- **Orchard's unfold-in-place design matches the evidence.** Each piece points the same way:
  - simplification loses meaning (Agrawal & Carpuat; InfoLossQA);
  - readers prefer explanations (Asthana; Rello's on-demand synonyms);
  - elaboration helps L2 readers (Huang & Supasiraprapa; Ross et al.).
  The original paragraph should stay the primary text, and the plain version should be added beside it or unfolded in place, not swapped in silently.
- **Expect modest gains.**
  - Average gains are a few percentage points (Guidroz 2025), larger in dense technical domains such as medicine.
  - Dense argumentative prose is plausibly closer to PubMed than to literature, but no study tested it.
- **The expansion should be triggered by the reader.**
  - Readers with dyslexia rated on-demand help easiest. Automatic substitution was rated harder to understand than the original by readers without dyslexia.
  - Explaining a hard term in context (Asthana; Paper Plain definitions; Reading.help) may give more for less than rewriting the whole paragraph.
- **Grounding is needed because loss is not reliably detectable.**
  - An InfoLossQA-style check could show "what this plain version leaves out", or link each plain sentence back to its source span.
  - Automatic metrics are weak proxies (r ≈ 0.2 in Asthana), so Orchard's simplification quality needs human or reader-comprehension checks.
- **For Arabic:**
  - SAMER's two readability levels and word-level labels are a plausible evaluation set, or target scale, for Orchard's Arabic plain-words mode. Its research-only licence would restrict use in a product.
  - The Easy-to-Read results suggest that LLM output will not meet plain-language rules unless it is checked.

### Gaps
- No study found that measured comprehension in readers with dyslexia using LLM-simplified text, at CHI, ASSETS or elsewhere. Rello (2013) predates LLMs.
  - LaMPost (an LLM writing aid for adults with dyslexia) came up only in passing and concerns writing, not reading. Unverified.
- No meta-analysis found that pits simplification against elaboration for L2 comprehension.
  - Crossley, Yang & McNamara (2014) reported that beginning-level simplified texts were read faster and understood better. This was seen only in a search summary, with no venue or URL in hand.
  - A Korean study of 507 ninth graders found no significant difference between simplified and elaborated texts. Seen in a search summary only; no citation details.
- No controlled user study of stretchtext or expand-in-place prose with comprehension outcomes was found from 2022–2026. The older evaluations (PUSH, Tsandilas & schraefel) are small and not about simplification.
- Not retrieved:
  - ScholarPhi and the Semantic Reader project, which cover in-place definitions;
  - Fluid Documents (Zellweger et al., about 2000).
- No source evaluated LLM simplification or elaboration in Arabic with readers. SAMER is a corpus, not a user study.
- How Arabic diglossia, Modern Standard Arabic versus dialect, should shape "plain words" was not covered by any source found.
