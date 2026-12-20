# Put the AI beside the text

*Literature review for Orchard's assistive reader, December 2026. The research notes behind it, with every source, are in [assistive-reading-notes/](assistive-reading-notes/).*

The research since 2022 supports Orchard's basic bet. AI help that sits beside the author's text, opens when the reader asks and links back to its source makes hard reading faster and easier without costing comprehension, and sometimes adds a few points of it. What hurts readers is help that hands them a conclusion, and summaries that drop content and are read instead of the passage: these cost strong readers comprehension and inflate everyone's confidence. In the cleanest reading study, an AI summary used instead of the passage cut strong readers from **76.5% to 67.6% correct**, while chat help beside the full passage did not significantly hurt them. Yet a Google rewrite built to lose no information raised comprehension by **3.9 points** even when read instead of the original. So the real dividing line is lost meaning, and the original text matters because neither readers nor models reliably see what a rewrite dropped. Such errors are common and invisible: **about one in eight LLM expansions in Qlarify contained a mistake, and no participant noticed**. Explanations raise reliance on wrong answers as well as right ones, while showing sources lowers reliance on wrong ones. The evidence is uneven across Orchard's assists. Glosses rest on decades of second-language research: glossed reading teaches about 45% of target words against 27% without glosses, and glosses in the reader's first language beat glosses in the second. Plain-language unfolding has good recent studies. Arabic vowel marks have solid eye-tracking evidence for marking only ambiguous words. Margin notes have thin evidence, and no study has tested a recap for a reader resuming a text. Orchard's rule of marking everything the AI adds is supported, but not as a badge. A generic "AI-generated" label lowers belief in accurate content. A visible anchor to the source passage keeps trust in proportion to accuracy, and a consistent visual form helps readers remember which words were the author's. The largest open questions are whether always-visible help costs anything against help on request, how LLM glosses perform in Arabic, and whether a recap helps after a break of days.

## Glosses and vowel marks rest on evidence; recaps rest on none

The table gives the verdict for each assist, and the sections that follow give the evidence and sources. "Supports" means a controlled study or meta-analysis found a benefit for something close to Orchard's design. "Untested" means no study found tests it.

| Assist | What the evidence supports | What it warns against | What is untested |
|---|---|---|---|
| Glosses on hard words | Glossed reading teaches more words (45% vs 27% of targets). Click-to-open definitions tied to this occurrence cut answer time with no loss of correctness. LLM definitions now match dictionary quality. Word selection that combines frequency, context and the reader's own taps. | Marking too many words ("endless underlines"). Definitions that use words harder than the word. Louder glosses (more fixations, no more learning). Letting an LLM alone pick the words. | Orchard's form, a gloss set above the word. Always visible vs on tap. LLM glosses written for one sentence vs human glosses. Retention days later. |
| English–Arabic glosses | Glosses in the reader's first language beat glosses in the second. A bilingual dictionary held its own against ChatGPT for reading. Saudi learners did better with Arabic glosses on English text. | Using difficulty scales built for native Arabic readers (SAMER) as a stand-in for learners. | Any LLM gloss in Arabic or for Arabic speakers. Heritage readers. Side-by-side text. Gloss layout in right-to-left lines. |
| Margin notes on names and references | Notes beside the passage helped readers understand a paper and its follow-on work. Augmenting a few references concentrates use (8% of citations drew 37% of opens). Questions sharpen judgment more than statements. | Fluent notes that raise reliance on wrong content. Several agent voices that read as nitpicking and drift off the text. | Factual notes on people, places and allusions in essays or literature, and how often they are wrong. |
| Dense paragraph unfolding in place | On-demand plain-language aids beside the original cut felt difficulty without hurting comprehension (in Paper Plain, the question index did most of the work). A rewrite checked claim by claim for loss added 3.9 points of comprehension (14.6 on medical text). Explaining a hard concept beats simplifying it. Elaboration helps second-language readers. | Rewrites that drop content, especially summaries read instead of the text. Undetected errors (12.5% of Qlarify expansions, none noticed). Meaning loss (at least 14% of questions unanswerable after the best simplifier). | Essays, literature, religious text. Arabic. Readers with dyslexia using LLM output. Retention days later. |
| Recap on return | Marking the last-read word cut rereading from 5.9 to 3.7 s. Interruptions damage the cross-paragraph synthesis an argument recap targets. Short AI previews sped reading 7% with no comprehension loss. | Recaps that replace rereading. Running summaries that drift. Fluent wrong restatements that become false memories. | Any recap within a text. The two-line length. Breaks of hours or days. Arabic. |
| Arabic vowel marks | For skilled readers, marks only on words whose reading depends on context (homographs, especially the less common reading). Fuller marking for learners, children and poor readers. | Full marking for skilled readers (crowding; the one useful mark gets lost). Marking rare words for rarity alone. Raw LLM diacritization, which alters words. | Partial marking for learners and heritage readers. Whether marks build dependence. Error rates on the words actually selected. Line spacing on screens. |
| Marking AI additions | Source anchors reduce reliance on wrong answers. A separate visual form (indent, rule, colour, tag) is the tested pattern. First-person hedges lower over-reliance. | A generic "AI-generated" badge, which lowers belief in accurate content too. | Visual marking inside a reader, and its effect on trust or on remembering who said what. |

Three cautions apply to every number below. First, most of the evidence comes from scientific papers, medical text, textbooks and second-language vocabulary studies, not from essays, literature or religious text, and almost none of it from Arabic. Second, the outcomes differ by literature, so each figure below names what it measures. Gloss meta-analyses measure words learned. The Semantic Reader studies measure time, felt difficulty and quiz accuracy. Studies of reliance and learning measure what people can do once the AI is gone. Third, several figures show direction and rough size, not precise estimates. Bastani et al.'s percentages come from Wharton's write-up, Melumad and Yun's from press coverage, and Taylor's gloss meta-analyses from abstracts. Google's simplification study, Shen and Tamkin, Kosmyna et al., Chan et al. and the newest Arabic diacritization benchmarks are preprints.

## Lost content and handed-over verdicts are what cost readers

### Reading studies

The cleanest reading result is narrow and useful. In a preregistered crossover study, **195 young US adults** read ACT passages under five conditions, then answered questions without the passage ([Etkin et al. 2025](https://doi.org/10.3389/feduc.2025.1506752)). Grouped by their SAT/ACT scores, strong readers lost ground in only one condition: **an AI summary that replaced the passage cut them from 76.5% to 67.6% correct (d = 0.35)**. A tutor chatbot and a Socratic chatbot shown beside the full passage did not significantly hurt them. The Socratic chatbot was the only tool that significantly helped weaker readers (d = 0.26). The paper's larger headline effects come from grouping readers by their score on the no-AI passage itself, which inflates them through regression to the mean.

The Semantic Reader project's in-text assists sit on the safe side of that result. ScholarPhi's click-to-open definitions cut time per question by **45 seconds** for 27 researchers, with identical correctness: 16 right and 11 wrong in both conditions ([Head et al. 2021](https://ar5iv.labs.arxiv.org/html/2009.14237)). Paper Plain's plain-language aids sharply cut felt difficulty for 24 non-expert readers of medical papers. Comprehension held at 3.67 against 3.50 of 7 correct: statistically no worse, but not better ([August et al.](https://ar5iv.labs.arxiv.org/html/2203.00130)).

Google's simplification study is the important counter-case, because readers used the rewrite instead of the original and it still helped. Of **4,563 participants**, those who read the LLM-simplified version scored **3.9 percentage points** higher on multiple-choice questions than those who read the original, and 14.6 points higher on biomedical text. The gain held when readers could not look back ([Guidroz et al. 2025, preprint](https://arxiv.org/abs/2505.01980)). The rewrite was built to lose nothing: a second model mapped every claim in the original to the simplified version and flagged anything lost, added or distorted ([Google Research](https://www.research.google/blog/making-complex-text-understandable-minimally-lossy-text-simplification-with-gemini/)). Etkin's summary, by contrast, dropped content by design.

So the line the evidence draws is not simply beside versus instead. A rewrite that keeps every claim helped as a stand-in, and a summary that drops content hurt strong readers. Letting an LLM do the synthesis made learning shallower even with the facts held constant. Across seven experiments, people who learned a topic from LLM summaries rather than web links wrote shorter, more generic advice, and blind evaluators rated it less helpful ([Melumad & Yun 2025, via Science News](https://www.sciencenews.org/article/ai-chatbots-learning-superficial-llm)). What costs readers is losing content or losing the work of synthesis. The original text matters because readers cannot see the first loss.

### Studies of learning and reliance outside reading

Outside reading, controlled studies show how the second loss works. In a field experiment with nearly 1,000 Turkish high-school students, an unrestricted GPT-4 interface raised practice scores 48% but left students **17% worse** than controls on the exam without AI, while a version built to give hints instead of answers raised practice scores 127% and left exam scores level with controls ([Bastani et al., PNAS 2025, via Wharton](https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/)). Junior engineers learning a new Python library with AI scored about 17% lower on a follow-up quiz, but those who asked the AI conceptual questions kept their learning ([Shen & Tamkin 2026, preprint](https://arxiv.org/abs/2601.20245)). When an AI gave a recommendation plus an explanation, people decided better but learned nothing; an explanation with no verdict, which left the decision to them, produced both better decisions and learning ([Gajos & Mamykina 2022](https://arxiv.org/abs/2202.05402)). At the MIT Media Lab, **an AI that framed its reasoning as questions improved people's detection of flawed arguments more than explanations from an always-correct AI** (204 participants; [Danry et al. 2023](https://www.media.mit.edu/publications/don-t-just-tell-me-ask-me-ai-systems-that-intelligently-frame-explanations-as-questions-improve-human-logical-discernment-accuracy/)). Designs that make people commit to an answer before seeing the AI's cut over-reliance, though people liked them least and those who enjoy effortful thinking benefited most ([Buçinca et al. 2021](https://arxiv.org/abs/2102.09692)).

An EEG study is often cited here: over four months, essay writers using ChatGPT showed the weakest brain connectivity and the weakest sense of owning their essays. It is a 54-person preprint, and its authors call its conclusions preliminary ([Kosmyna et al. 2025](https://arxiv.org/abs/2506.08872)).

### Confidence and false memories

The risk that transfers most directly to Orchard is inflated confidence rather than lost skill. With AI help on LSAT logic items, participants scored 13.31 of 20, against 9.71 without AI. They estimated 17.13, about four items too high. Those with more technical AI knowledge judged themselves less accurately ([Fernandes et al.](https://arxiv.org/abs/2409.16708)). Bastani's students with AI were overly optimistic about how much they had learned. In Paper Plain, one participant read only the generated answer summaries, rated understanding 5 and difficulty 1, then scored 2 of 7. Among 319 knowledge workers, confidence in generative AI went with less self-reported critical thinking ([Lee et al. CHI 2025](https://doi.org/10.1145/3706598.3713778)).

Fluent AI restatements can also implant memories. A generative chatbot asking misleading questions induced **more than three times as many false memories** as the control condition. A week later they persisted, held with more confidence than the control group's ([Chan et al. 2024, preprint](https://arxiv.org/abs/2408.04681)).

### What this means for Orchard

The harms concentrate where the AI does the reader's work or quietly drops part of the text: a lossy summary in place of the passage, an answer in place of the problem, a verdict in place of the judgment. Glosses, margin notes and unfolded paragraphs beside an intact text avoid both, and the reading studies found no comprehension cost from them.

The strongest counter-position deserves weight. An AI-reshaped textbook chapter reportedly beat a PDF on a quiz 3–5 days later (78% vs 67%, 60 students). That figure was seen only in search-engine summaries of Google's announcement, and the study covered a single chapter and has not been replicated ([Google Research](https://research.google/blog/learn-your-way-reimagining-textbooks-with-generative-ai/)). Together with Google's simplification result, it shows that transforming a text is not corrosive in itself.

Nobody has measured retention days after reading with LLM glosses or notes; every reading study above tested immediately or not at all. Orchard therefore has to decide, per reader or per text, whether the goal is understanding this page or keeping what is on it. The evidence favours help without friction for the first and help that takes effort for the second.

## Glosses raise word learning from 27% to 45%, but Orchard's form is untested

### What the meta-analyses find

Glossing is the one assist with a mature evidence base. A meta-regression of **42 studies (N = 3,802)** found that glossed reading taught **45.3% of target words against 26.6%** for unglossed reading on immediate tests, and 33.4% against 19.8% on delayed tests ([Yanagisawa et al. 2020](https://doi.org/10.1017/S0272263119000688)). **Glosses in the reader's first language beat glosses in the second** at every proficiency level, text, picture and audio glosses did not differ, and multiple-choice glosses, which make the reader choose the meaning, worked best, while in-text glosses and end glossaries worked worst.

A 2024 meta-analysis of seven earlier meta-analyses (136 primary studies) put the overall effect at g = 0.63–0.76. It found **pop-up and margin glosses medium in effect, and in-text and bottom-of-page glosses small**. Beginners and expository texts benefited most ([Mahdi et al. 2024](https://doi.org/10.1016/j.actpsy.2024.104341)).

For comprehension rather than vocabulary, computer-delivered first-language glosses outperformed paper ones (g = 1.09 vs 0.39) in Taylor's meta-analysis ([CALICO 2006](https://journal.equinoxpub.com/Calico/article/view/17377)). Evidence on adding a second mode conflicts. A 2021 meta-analysis found that adding a picture to a text gloss helped (g = 0.46 on immediate tests) ([Ramezanali et al.](https://doi.org/10.1002/tesq.579)), while Mahdi et al. found single-mode glosses more effective. A critical review warns that designs vary and reporting is unclear, so the large pooled effects are not precise ([Boers 2021](https://doi.org/10.1017/S0261444821000252)). All of these are vocabulary outcomes for language learners, not comprehension outcomes for fluent readers.

### Orchard's above-the-word gloss

Orchard's planned gloss is a small line set above the word, like the ruby annotations used over Japanese text. None of the meta-analyses codes this placement separately. It sits inside the line of reading like an in-text gloss, but it does not break the sentence the way a parenthetical does. So neither the "small" in-text result nor the "medium" pop-up result is a verdict on it. Kindle's Word Wise ships exactly this form: short definitions above difficult words, with a five-level density slider ([third-party review](https://blog.the-ebook-reader.com/2014/11/16/kindle-word-wise-review-and-free-ebook-samples/)). No peer-reviewed evaluation of it exists.

The tested constraints come from interface studies instead. ScholarPhi marked terms with a subtle dotted underline and opened each definition on click, directly beneath the word. It showed the definition closest before that occurrence, capped tooltips at four lines and half the page width, and linked back to where the term was defined. Readers opened symbol tooltips a median of 10 times and largely ignored the up-front glossary ([Head et al. 2021](https://ar5iv.labs.arxiv.org/html/2009.14237)).

Density is the recurring failure. Qlarify's pre-marked words drove most of its use, yet readers complained of endless underlines and of never feeling finished ([Fok et al. 2024](https://arxiv.org/html/2310.07581v2)). Scim's authors note that "too few highlights will present the guise of an inept tool, and too many will slow a reader down" ([Fok et al. 2023](https://ar5iv.labs.arxiv.org/html/2205.04561)).

### Always visible or on tap

No study compares the same gloss shown always against shown on tap, and the nearest evidence pulls two ways. For flow, an eye-tracking study of 48 Chinese students reading a graded reader found that **a glossed word plus its gloss took less time than an unglossed word**. The same always-present first-language glosses changed what repeated encounters did. Readers recalled the word's meaning better, but repetition did less to help them recognise the word's form ([Gui et al. 2025](https://doi.org/10.1177/13621688251367859)).

For learning, effort is what counts. Time spent on a new word predicts learning beyond the number of encounters ([Mohamed 2018](https://doi.org/10.1017/S0272263117000092)). Multiple-choice glosses top the rankings. Making glosses more salient drew more fixations without improving recognition ([Révész et al. 2023](https://doi.org/10.64152/10125/73537)). Always-visible glosses serve understanding the page. A tap, or a choose-the-meaning step, serves keeping the word. Louder glosses serve neither.

### How good LLM definitions are

LLM definitions are now about as good as dictionary definitions. Blind raters judged ChatGPT's definitions comparable to COBUILD's, though its example sentences were weaker ([Lew 2023](https://doi.org/10.1057/s41599-023-02119-6)). Accuracy held on low-frequency words ([Pham et al.](https://arxiv.org/abs/2311.06362)).

Learner outcomes tracked the model. GPT-3 definitions gave 43 advanced learners no significant gain over no definitions ([Rees & Lew 2024](https://www.ebsco.com/articles/history/2a0ffb08-9489-5afd-a387-2907ce60bd5a/the-effectiveness-of-openai-gpt-generated-definitions-versus-definitions-from-an-english-learners-dictionary-in-a-lexically-orientated-reading-task)). ChatGPT beat a monolingual learner's dictionary for 223 students ([Ptasznik et al. 2024](https://doi.org/10.1093/ijl/ecae011)), and for 166 students reading uncommon phrasal verbs it beat the monolingual dictionary for understanding, but **not the bilingual one** ([Lew et al. 2024](https://doi.org/10.1057/s41599-024-03775-y)).

The known failure is a definition built from words harder than the word it explains. That failure has driven work on simple and cross-lingual definitions ([Gluck et al. 2025](https://arxiv.org/abs/2501.03191); [Zhang et al. 2023](https://arxiv.org/abs/2306.06058)). Generating a definition for a word in its sentence now reaches state-of-the-art results ([Periti et al. 2024](https://aclanthology.org/2024.emnlp-main.776)). But no study tests LLM glosses written for one sentence and placed in running text against human glosses.

### Choosing which words to gloss

Choosing which words to gloss is largely solved in English and open in Arabic. The best English word-difficulty systems correlate about **0.79 with crowd ratings, against 0.53 for word frequency alone** ([SemEval-2021](https://aclanthology.org/2021.semeval-1.1)). The best multilingual system in 2024 reached 0.62 across ten languages, none of them Arabic ([MLSP 2024](https://aclanthology.org/2024.bea-1.51)). GPT-4o and Llama 3 "cannot or barely outperform" much smaller fine-tuned models ([Smădu et al. 2024](https://aclanthology.org/2024.emnlp-main.933)).

Difficulty also depends on the reader. Models built for one person beat models built on group averages ([Gooding & Tragut 2022](https://arxiv.org/abs/2205.02564)), and a reader's first language shifts which words feel hard ([Nohejl et al. 2024](https://arxiv.org/abs/2410.18567)). For Orchard this argues for three layers rather than an LLM choosing alone: word frequency as a starting point, a model that scores each word in its context, and per-reader adjustment learned from what the reader taps and dismisses.

### Glossing between English and Arabic

Orchard's bilingual design has indirect but consistent support. First-language glosses beat second-language glosses for vocabulary, and a bilingual dictionary held its own against ChatGPT for reading. Small Saudi studies of students learning English point the same way: Arabic glosses on English text produced higher scores than English glosses, and learners preferred combined Arabic and English glosses ([Alharbi 2018](https://ccsenet.org/journal/index.php/elt/article/view/73744)).

Arabic text has no word-difficulty benchmark. The nearest resource is the SAMER lexicon, which grades 26,000 base words (lemmas) on five levels for native readers rather than learners ([Al Khalil et al. 2020](https://aclanthology.org/2020.lrec-1.373)). A Google Docs add-on built on it marks hard Arabic words in place ([Hazim et al. 2022](https://arxiv.org/abs/2210.10672)), and BAREC, a separate corpus, grades the readability of sentences on 19 levels ([2025](https://arxiv.org/abs/2502.13520)).

Because pronouns, prepositions and conjunctions attach to Arabic words, each word must be reduced to its dictionary form before lookup. No study was found on LLM glosses in Arabic, on LLM-written Arabic glosses for English words, on heritage speakers of Arabic, or on side-by-side Arabic–English text.

## Unfolded plain language helps, but nobody sees what it drops

### Gains, and what produced them

After glosses, the unfold-in-place assist has the best recent evidence, with one caveat about where the gains came from. Paper Plain offered plain-language section summaries from a flag beside each section, placed "as close to the original text as possible without overlapping." It also offered term definitions and an index of key questions ([August et al.](https://ar5iv.labs.arxiv.org/html/2203.00130)). **The summaries and definitions alone did not significantly reduce felt difficulty** (−0.498, p = .48). The question index alone did (−1.639, p = .0003), and 18 of the 20 readers who had it named it the most helpful feature.

Qlarify is the closest analogue to Orchard's design ([Fok et al. 2024](https://arxiv.org/html/2310.07581v2)). A reader brushes a phrase and chooses Define, Expand or Why. The answer, up to three sentences, appears indented beneath the source sentence, behind a vertical rule and a question tag. It is set in blue that fades to grey, with a quote button that opens the supporting paragraph. Readers asked more questions with Qlarify than with a free-text chatbot (15.0 vs 9.6), though no difference between the two survived correction for multiple comparisons. They reported more motivation to explore than when reading the paper without help. In a field deployment with 275 users, they opened the source evidence for only **14.8%** of expansions.

Google's study gives the size of the effect for a careful rewrite: 3.9 points of comprehension on average, and 14.6 on biomedical text.

### Errors readers do not see

The errors are real, and readers do not see them. Of 120 sampled Qlarify expansions, **105 (87.5%) were fully accurate, seven had wrong details and eight left content out. No interview participant noticed an error.** Paper Plain's prototype hallucinated, calling peptides a surgery. The summaries in its study were regenerated up to five times and the best picked by hand, so live output would be worse than what participants saw.

Even the best supervised simplifier left **at least 14% of comprehension questions unanswerable** from its output ([Agrawal & Carpuat 2024](https://doi.org/10.1162/tacl_a_00653)). Models "struggle to reliably detect information loss" in simplification ([Trienes et al. 2024](https://aclanthology.org/2024.acl-long.234)). Google's claim-mapping check is the working answer. Its "minimally lossy" rewriting aims to neither drop information as a summary does nor add it as an explanation does. Plain-language rules are not met by default either: ChatGPT adaptations for readers with cognitive disabilities often broke Easy-to-Read rules ([LREC-COLING 2024](https://aclanthology.org/2024.lrec-main.126.pdf)).

For Orchard, every unfolded passage should pass a claim-by-claim comparison with its source, and the original should stay one tap away. The reader is the last line of defence against a bad rewrite, and the evidence says that line does not hold.

### Explaining a hard spot beats rewriting the passage

The evidence favours explaining a hard spot over rewriting the whole passage. Human judges preferred an explanation of a difficult concept to a simplified rewording of it, and a plain dictionary definition was competitive with LLMs on some measures ([Asthana et al. 2024](https://aclanthology.org/2024.emnlp-main.357)). Readers with dyslexia rated **synonyms shown on demand** easier to understand than both the original and automatic substitution, and easier to read than the original; readers without dyslexia found automatic substitution harder to understand than the original; and measured comprehension did not change in any condition ([Rello et al. 2013](https://changedyslexia.org/publications/pdfs/2013-W4A-Text%20Simplification%20Dyslexia.pdf)). For second-language readers, elaborated texts, which add explanation rather than cut words, improved comprehension and incidental vocabulary learning for 143 Chinese university students of English ([Huang & Supasiraprapa](https://so11.tci-thaijo.org/index.php/PASAA/article/view/2305)), matching older studies from the University of Hawaiʻi ([Ross et al. 1991](https://scholarspace.manoa.hawaii.edu/items/7dd82e2b-2131-46e7-bd36-a3558dd1eccd/full)).

Expanding text in place has a long history under Ted Nelson's name for it, "stretchtext" ([Wikipedia](https://en.wikipedia.org/wiki/StretchText)). No controlled study of it with comprehension outcomes has appeared since 2022. TreeReader, which shows summaries first and the full text on demand, was tested with five people ([2025](https://arxiv.org/pdf/2507.18945)).

Every study in this section used scientific, medical, textbook or news text. None tests unfolding an essay's argument, a literary passage or a religious text, and none tests Arabic.

### Older reading aids

The older assistive-reading tools set a sober baseline for any accessibility claim Orchard makes. Text-to-speech helps students with reading disabilities (g = 0.35 across 22 studies; [Wood et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5494021)), but reading while listening helps only when the audio sets the pace (g = 0.41), not when the reader does (g = 0.06) ([Clinton-Lisell 2023](https://files.eric.ed.gov/fulltext/EJ1403866.pdf)). Bionic Reading did not change reading times ([Snell 2024](https://doi.org/10.1016/j.actpsy.2024.104304)), and dyslexia fonts showed no effect across 15 studies (g = −0.04; [Azzarello et al. 2026](https://doi.org/10.1007/s11881-026-00389-8)). The fastest font differs by reader: a person's best font was about 35% faster than their worst, and which font they preferred did not predict which was fastest ([Wallace et al. 2022](https://jeffhuang.com/papers/Readability_TOCHI22.pdf)). None of these was tested on Arabic script.

## Margin notes need anchors more than badges

### Evidence for margin notes

Margin notes on names and references have the thinnest direct evidence. CiteRead placed sentences from later papers in the margin beside the passages they discuss, and the project overview reports only that it "helped readers better understand a research paper and its follow-on work" ([Lo et al. 2023](https://arxiv.org/html/2303.14334v2)). CiteSee left **88.6% of citations unmarked**; in a six-person field deployment, the 8.2% it highlighted, references the reader kept meeting, drew 37% of all card opens ([Chang et al. 2023](https://ar5iv.labs.arxiv.org/html/2302.07302)). The one LLM margin-note trial ran with 46 junior researchers over two weeks ([Fang et al. 2025, preprint](https://arxiv.org/html/2510.15234v1)). Comments from AI agents in a side pane improved scores on a critical-reading rubric from before to after (d = 1.18 with one agent, 1.28 with several), while the group without agents barely changed. With several agents, though, some readers found the feedback formulaic nitpicking that undermined their confidence (4 of 15, against none with one agent), and some comments drifted beyond the paper.

Commercial readers ship this assist without evaluations. Kindle's Ask This Book answers questions about a highlighted passage. It drew an Authors Guild objection that authors and publishers could not opt in or out ([BGR](https://www.bgr.com/2192985/kindle-cool-new-feature-story-so-far-june/)). Readwise's Ghostreader answers questions across a reader's library "with citations that link to the source" ([Readwise](https://docs.readwise.io/reader/docs/faqs/ghostreader)).

No study tests factual notes on people, places and allusions in essays or literature, or measures how often such notes are wrong.

### What notes do to trust

The evidence does establish how notes shift trust. In a preregistered experiment with 308 people, **LLM explanations increased reliance on both correct and incorrect answers, while sources reduced reliance on incorrect ones** ([Kim et al. CHI 2025](https://arxiv.org/abs/2502.08554)). A fluent note on a name or allusion therefore does not check itself, and a visible link to the passage or reference it rests on is the tested counterweight. First-person uncertainty ("I'm not sure, but…") lowered agreement with wrong answers and raised accuracy among 404 participants, while impersonal hedging ("It's not clear, but…") had weaker effects that were not significant ([Kim et al. FAccT 2024](https://arxiv.org/abs/2405.00623)). Danry et al.'s result adds that a note which asks the reader something sharpens judgment more than one that tells.

### Marking what the AI added

Marking AI text apart is where Orchard's principle and the evidence meet, with a twist. A generic "AI-generated" label made **4,976 people believe true and human-written headlines less**. The effect was about a third the size of a "False" label, and it arose because readers assumed no human had been involved ([Altay & Gilardi 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11443540)). A badge on every gloss would therefore discount accurate glosses along with wrong ones, without helping readers tell them apart.

The better-supported marking works by form and anchor. Qlarify separated generated text with indentation, a rule, a tag and colour, and linked it to its source. Paper Plain named the dictionary each definition came from.

The stronger reason to mark is memory, not trust. Chan et al.'s false-memory result implies a risk: a reader who cannot tell, a week later, whether a claim came from the author or the assistant can carry the assistant's error as the author's. A consistent visual form for everything the AI adds is the obvious defence against that confusion. That defence is an inference; no study has tested visual marking of AI additions inside a reading interface, for trust or for memory.

Saying what the AI did ("gloss for this sentence", "summary of pages 4–9") should also blunt the assumption Altay and Gilardi identified, that no human was involved. That too is untested.

## No study tests a recap; the last-read marker is the one tested cue

### What interruptions damage

A returning reader has two separate problems, finding the place and recovering the argument. Only the first has a tested fix. In an eye-tracking study, **highlighting the last word read before an interruption cut rereading on return from 5.90 to 3.71 seconds**, and cut fixations from 28.7 to 17.8. Comprehension did not change and was near ceiling. The authors conclude that spatial memory for text is "very weak and short-lived" ([Cane et al. 2012](https://doi.org/10.1080/17470218.2012.656666)).

Recovering the argument is a real problem too. Interruptions between paragraphs of SAT passages lowered scores on questions that required connecting ideas across the passage (d = 2.37) without hurting recognition of facts, and a 15-second pause before each interruption removed the deficit ([Foroughi et al. 2015](https://www.interruptions.net/literature/Foroughi-JExpPsycholGen15.pdf)), although a rejoinder disputes how much comprehension was really lost ([Delaney & Ericsson 2016](https://doi.org/10.1037/xge0000181)). Cues available before an interruption speed the return to the task ([Altmann & Trafton 2004](https://escholarship.org/uc/item/18b4r661)). In a 2024 study, readers' memory for where things are on the page and their prior knowledge predicted how quickly they resumed only in combination, not on their own ([Zermiani et al. 2024](https://doi.org/10.3389/fcogn.2024.1434642)).

An argument recap targets exactly the damage interruptions do. But every interruption in these studies lasted 15 to 60 seconds, and Orchard's readers leave for hours or days.

### Recaps in products and studies

No study tests a recap, a "previously on" summary or an LLM running summary as an aid for resuming a text. The products have moved anyway. Kindle Recaps (April 2025) summarises earlier books in a series. It is made with generative AI and human moderators, and it drew reader complaints about accuracy ([TechCrunch](https://techcrunch.com/2025/04/03/amazon-kindles-new-feature-uses-ai-to-generate-recaps-for-books-in-a-series/)). Kindle's Story So Far (September 2025) summarises a book only up to the reader's current page, and opens only when the reader asks ([BGR](https://www.bgr.com/2192985/kindle-cool-new-feature-story-so-far-june/)). Neither has a published evaluation.

The closest study is a CHI 2025 late-breaking paper with 44 mobile readers ([Srivastava et al. 2025](https://research.adobe.com/publication/priming-at-scale-an-evaluation-of-using-ai-to-generate-primes-for-mobile-readers)). Short AI-generated previews ("primes") **sped reading 7% with no reported comprehension loss**. Visual primes helped non-native English readers recover after an interruption, and readers preferred text primes.

On how to generate a recap, a comparison of methods for summarising books found a trade-off. Updating a single running summary as the book goes was less coherent than merging summaries of each section, though it kept more detail ([Chang et al. 2024](https://arxiv.org/abs/2310.00785)).

### What follows for Orchard's recap

Four findings shape the recap even without direct tests. A recap read in place of rereading would repeat the harm in Etkin's study, so it should send the reader back into the text, ideally with each line anchored to the passage it summarises. A wrong recap is worse than none, because confident AI restatements persist in memory (Chan et al.). Recall beats rereading: people remember what they produce better than what they read (d = 0.40 across 86 studies; [Bertsch et al. 2007](https://pubmed.ncbi.nlm.nih.gov/17645161/)), and practice testing ranks among the most useful study techniques ([Dunlosky et al. 2013](https://doi.org/10.1177/1529100612453266)). That supports an optional "where were you?" prompt before the recap appears, with Buçinca's finding as the caution that readers dislike that kind of friction. Finally, writing the recap when the reader leaves, rather than generating it cold on return, mirrors the cue before the interruption that helped in the lab. That approach, the two-line length and multi-day breaks all remain untested.

## Mark only the Arabic words whose reading depends on context

### Skilled native readers

For vowel marks, eye tracking gives a precise rule for skilled native readers. Hermena and colleagues used sentences containing a verb whose unvowelled spelling can be read as active or passive ([Hermena et al. 2015](https://eprints.whiterose.ac.uk/99470/)). Readers default to the active reading, so without marks they went down the wrong path and had to recover. When only that verb carried diacritics, readers used them and avoided the wrong path. When the whole sentence was diacritized, they paid a small cost from the crowded marks, and **the one disambiguating mark gave no benefit, lost among the superfluous ones**.

A follow-up with 44 and 36 native readers marked only the target word, always with its less common reading ([Hermena et al. 2021](https://doi.org/10.1371/journal.pone.0259987)). Readers looked at marked words longer and skipped them about 10% less often, and they reread less at the end of the sentence. **How common a word was made no difference to the effect of marking it; the statistics favoured no difference.** That is evidence against marking a word only because it is rare.

Readers also take in a word's diacritics before looking at it directly. Inaccurate marks seen that way lengthened fixations ([Hermena et al. 2016](https://eprints.soton.ac.uk/402096)), so a wrong mark has a cost of its own.

### Learners and children

Learners need more marks. English-speaking learners of Arabic taught from vowelled textbooks did better than those taught without vowels: beginners and intermediates read faster, and the comprehension advantage held at all three levels (54 learners; [Al Midhwah & Alhawary 2020](https://doi.org/10.1111/modl.12642)). In older work, vowels raised reading accuracy for both poor and skilled native readers ([Abu-Rabia 1998](https://www.doi.org/10.1023/A:1007906222227)). They are central to word reading for children with dyslexia ([Schiff & Saiegh-Haddad 2017](https://link.springer.com/10.1007/s11145-016-9713-1)).

The evidence on children conflicts. One study found that children from grade 3 up read unvowelled word lists more accurately and fluently, and concluded that the marks add visual density ([Asadi 2017](https://informahealthcare.com/doi/full/10.1080/17586801.2017.1400493)). Another found that eighth graders understood vowelled Modern Standard Arabic best ([Abu-Liel et al. 2021](https://link.springer.com/10.1007/s11145-021-10143-8)).

A fuller vowel mode for learners and heritage readers is justified. Two questions are untested: whether partial marking would serve them as well, and whether marks build dependence or teach the words.

### Partial marking

Partial marking has two working algorithms and thin evidence from readers. The first runs a diacritizer on each word twice, with and without its sentence, and keeps a mark only where the two disagree ([ElNokrashy & AlKhamissi 2024, preprint](https://arxiv.org/html/2401.08919v3)). At its densest setting it marks about a quarter of the text, close to the **19–26% that native writers mark when they mark deliberately**, while published books mark 1.2–9.5%. Its reader test had 15 native speakers rate their own comprehension under a time limit, without measuring reading time: partial marking "sometimes" beat no marks, and full marking dropped sharply. The second keeps marks where a model that sees the whole sentence disagrees with one that has read only up to the word, and reports better readability and translation quality ([Esmail et al. 2022](https://aclanthology.org/2022.cl-4.20/)). A six-reader eye-tracking pilot found reading took longest with full marks, then partial, then none ([Baazeem et al. 2025](https://doi.org/10.3390/computation13050108)).

### How accurate automatic diacritization is

The machine side sets the error budget. The table uses two measures. DER is the share of characters given the wrong mark. WER is the share of words with at least one wrong mark. Case endings are the final vowels that carry grammatical case and mood.

Specialised models report 1–2% DER on the Tashkeela test set, which is mostly Classical Arabic. But 34.6% of that test set appears word for word in another common training set ([Aldallal et al. 2025](https://arxiv.org/html/2504.21635v2)). Modern Standard Arabic prose is harder. Figures below are from the Sadeed paper's Tables 7 and 8 ([Aldallal et al. 2025, preprint](https://arxiv.org/html/2504.21635v2)).

| System | Test text | DER with case endings | WER with case endings | WER without case endings |
|---|---|---|---|---|
| FRRNN | WikiNews (Modern Standard Arabic news) | 3.7 | 6.0 | 2.9 |
| Sadeed (1.5B, fine-tuned) | WikiNews | 5.2 | 14.6 | 8.4 |
| CATT | WikiNews | 6.0 | 20.1 | 11.3 |
| 2SDiac | WikiNews | 11.6 | 33.2 | 22.7 |
| Claude 3.7 Sonnet | SadeedDiac-25 (Classical and Modern Standard) | 1.4 | 4.7 | 2.3 |
| Gemini Flash 2.0 | SadeedDiac-25 | 3.2 | 8.0 | 5.5 |
| Sadeed | SadeedDiac-25 | 7.3 | 13.7 | 9.9 |
| Open 7–13B chat models | SadeedDiac-25 | 25.6–78.9 | 47.5–99.8 | 40.2–99.6 |

With case endings, the best WikiNews system gets about one word in 17 wrong; the others get between one in 7 and one in 3 wrong. Dropping case endings removes a third to a half of word errors. Claude 3.7 Sonnet's result is the best in the table, but it comes from one benchmark built by the maker of a competing model and has not been replicated independently. Another paper measured GPT-4 at 20% DER and 30% WER on Tashkeela ([Skiredj et al. 2024](https://arxiv.org/pdf/2401.04848)). LLMs also drop, insert or change words, so the Sadeed authors had to align model output to the source before scoring it.

Two design consequences follow. First, Orchard should strip the marks from any model output, compare the bare letters to the source, and reject any word that changed. Second, it should mark stem vowels by default and leave case endings unmarked unless the model is confident: case endings account for a large share of word errors and matter least for identifying the word.

The less visible problem is that partial marking selects exactly the ambiguous words where diacritizers are weakest. Overall error rates therefore understate the error rate on the marks Orchard would show. No paper reports accuracy on just those words, and Hermena's work shows that a wrong mark costs more than a missing one.

Register matters too. Classical Arabic drew more fixations and more revisits than Modern Standard Arabic ([Al-Khalifa 2025](https://doi.org/10.3390/jemr18040030)). Both the word-difficulty resources and the cleanest benchmarks lean toward one register or the other, so a reader that moves between them needs evaluation on its own texts.

### Typography for marks and glosses

No peer-reviewed study covers line spacing for diacritized Arabic on screens, collisions between marks on neighbouring lines, or glosses set above or below Arabic lines. The W3C's Arabic layout note is the main authority ([W3C alreq](https://www.w3.org/TR/alreq/)). When several diacritics belong to one letter, all must attach to that letter. Neutral characters such as spaces and punctuation between Arabic and Latin text take the paragraph's direction. A line of mixed Arabic and Latin must break so that the reader never reads bottom to top. Arabic letters rise and fall much further than Latin ones, so mixed lines need careful alignment, though the note gives no number for line spacing.

On-screen eye tracking found that short vowels add processing cost even as they add clarity ([Chahine 2012](https://www.universiteitleiden.nl/en/research/research-output/humanities/reading-arabic-legibility-studies-for-the-arabic-script)). The practical inferences are to reserve vertical room so that showing marks or glosses never reflows the paragraph, and to isolate Latin glosses inside Arabic lines so punctuation and numbers stay in place.

## Conclusion

The best-supported thing about Orchard is its architecture rather than any single assist: the author's text stays primary, and the AI's additions can be told apart from it. Every reading harm in this literature comes from collapsing that separation. A lossy summary takes the passage's place, a verdict takes the place of the reader's judgment, or a fluent restatement takes the place of the reader's memory. The separation is also the only guard against what a rewrite drops, which no reader can see.

That changes what the marking is for. It is less a disclosure than a safeguard for memory and for how much the reader leans on the help. The evidence says it works through form and an anchor to the source, not through the word "AI". It also gives Orchard a measure of success. Taps, satisfaction and "felt helpful" are the very signals that go with inflated confidence. The test of an assist is whether readers still understand, and still remember, when the help is folded away.

Orchard also sits in the literature's blind spot: bilingual reading, Arabic, essays and literature, and reading spread over days. The evidence it most needs will have to come from Orchard itself. Four studies are cheap to run inside the app: show glosses always for some passages and on tap for others, with a short check a few days later; learn each reader's word difficulty from what they tap and dismiss; score the Arabic words the diacritizer marks against a human reading before trusting the marks; and ask returning readers to recall the argument before showing the recap, then compare the results. Each would answer a question the field has left open. Together they would make the app the study the literature lacks.
