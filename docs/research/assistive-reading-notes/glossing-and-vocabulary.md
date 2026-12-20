# Glossing and in-context word support during reading: evidence base and recent LLM work (for Orchard)

Notes compiled 20 December 2026. How each item was checked:
- **[abstract]**: the publisher's or indexer's abstract was retrieved directly (Crossref, Semantic Scholar or arXiv API).
- **[full text]**: the paper body was read.
- **[snippet]**: the figure comes from a search-engine summary of the page, not from the page itself. Treat these as unverified until checked against the original.

## 1. What meta-analyses find about glosses, comprehension and vocabulary retention, and which gloss forms work best

### Takeaway
Glossed reading beats unglossed reading for incidental vocabulary learning: 45.3% vs 26.6% of target words learned on immediate tests (Yanagisawa et al. 2020, 42 studies). L1 glosses beat L2 glosses; multiple-choice and pop-up or margin glosses do best, and in-text glosses do worst. Evidence on adding a second mode, such as a picture, is mixed. Computer-delivered L1 glosses beat paper glosses for comprehension (Taylor); this comparison has not been made for vocabulary.

### Cited Findings

**Classic meta-analyses (2002–2014)**
- **Abraham (2008)** [metadata; numbers secondhand]. Abraham, L. B., "Computer-mediated glosses in second language reading comprehension and vocabulary learning: A meta-analysis," *Computer Assisted Language Learning* 21(3), 199–226, 2008. Covers 11 studies up to 2007. A later paper reports its vocabulary effects as large: d = 1.40 immediate and d = 1.25 delayed, against controls without digital glosses [snippet, secondhand]. A web-search summary describes the comprehension effect as "medium" without giving a figure. — [DOI 10.1080/09588220802090246](https://doi.org/10.1080/09588220802090246); secondhand figures via [Zhu, Zhang & Irwin 2023](https://link.springer.com/article/10.1007/s10639-023-11969-1)
- **Yun (2011)** [metadata; numbers from the dissertation listing and secondary citations]. Yun, J., "The effects of hypertext glosses on L2 vocabulary acquisition: a meta-analysis," *Computer Assisted Language Learning* 24(1), 39–58, 2011.
  - Compares text + visual ("multiple") glosses with text-only glosses: standardized mean difference 0.46 (medium), from 35 weighted effect sizes.
  - Later reviews describe it as 10 studies, n = 1,560, d = 0.46 [snippet].
  - A CEEOL record reports +0.83 favouring multiple glosses. It is unclear whether this is the same analysis, so it is unresolved.
  - Sources: [DOI 10.1080/09588221.2010.523285](https://doi.org/10.1080/09588221.2010.523285); [Yun dissertation, KU ScholarWorks](https://kuscholarworks.ku.edu/entities/publication/0beca886-e164-4bfe-a3e1-e3b439d00bd2); conflicting figure at [CEEOL](https://www.ceeol.com/search/article-detail?id=408446)
- **Taylor's meta-analyses on L1 glosses and reading comprehension** [snippet, from the abstracts as shown in search results]:
  - Purdue dissertation, 2002: 13 studies, overall g = .49. — [Purdue](https://docs.lib.purdue.edu/dissertations/AAI3099215)
  - Taylor, *CALICO Journal* 23(2), 2006: computer-assisted L1 glosses g = 1.09 vs paper glosses g = .39, p < .001. — [CALICO](https://journal.equinoxpub.com/Calico/article/view/17377)
  - Taylor, "CALL versus Paper: In Which Context Are L1 Glosses More Effective?", *CALICO Journal* 30(1), 2013: CALL L1 glosses g = 1.44 vs paper g = .50, p < .001. — [CALICO](https://journal.equinoxpub.com/Calico/article/view/7938)
  - Taylor, "Glossing Frequency and L2 Reading Comprehension," *CALICO Journal* 31(3), 2014: the share of the text glossed was a significant moderator (p = .04), and five of the six largest effects were CALL studies. — [CALICO](https://journal.equinoxpub.com/Calico/article/view/16993)

**Meta-analyses and reviews from 2020 to 2026**
- **Yanagisawa, Webb & Uchihara (2020)** [abstract]. "How do different forms of glossing contribute to L2 vocabulary learning from reading?," *Studies in Second Language Acquisition*, 2020.
  - Scope: 359 effect sizes from 42 studies, N = 3,802.
  - Learning rates: glossed reading produced "45.3% and 33.4% on immediate and delayed posttests" against "26.6% and 19.8%" for unglossed reading.
  - "Multiple-choice glosses were the most effective, and in-text glosses and glossaries were the least effective gloss types."
  - "L1 glosses yielded greater learning than L2 glosses."
  - There was no interaction between gloss language and proficiency (beginner, intermediate, advanced), and no significant difference between textual, pictorial and auditory glosses.
  - Gains were moderated by test format, comprehension of the text and proficiency.
  - The abstract gives no pooled g. The full text was blocked (Cloudflare challenge on CORE; the Cambridge page timed out).
  - Source: [DOI 10.1017/S0272263119000688](https://doi.org/10.1017/S0272263119000688); [Cambridge](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/how-do-different-forms-of-glossing-contribute-to-l2-vocabulary-learning-from-reading/38124150D59DF3039EE1FF5AE88FE922)
- **Ramezanali, Uchihara & Faez (2021)** [abstract]. "Efficacy of Multimodal Glossing on Second Language Vocabulary Learning: A Meta-analysis," *TESOL Quarterly* 55(1), 105–133 (online April 2020).
  - Scope: 22 studies, 26 effect sizes, 11 moderators.
  - Adding a gloss mode: g = 0.46 on immediate posttests and g = 0.28 on delayed.
  - "adding an additional mode to single textual gloss enhances vocabulary learning, whereas adding a mode to dual glossing does not result in significantly better vocabulary learning."
  - The effect was moderated by proficiency, gloss language, text type (narrative vs expository) and test format.
  - Source: [DOI 10.1002/tesq.579](https://doi.org/10.1002/tesq.579)
- **Conflict on modality:** adding a second gloss mode helps (Ramezanali et al. 2021, g = 0.46 immediate; Yun 2011, 0.46 for text + visual over text-only) — [DOI 10.1002/tesq.579](https://doi.org/10.1002/tesq.579); contradicted by Mahdi et al. (2024): "single-mode glosses were reported to be more effective than multi-mode glosses" — [DOI 10.1016/j.actpsy.2024.104341](https://doi.org/10.1016/j.actpsy.2024.104341). Yanagisawa et al. (2020) found no significant difference between textual, pictorial and auditory modes — [DOI 10.1017/S0272263119000688](https://doi.org/10.1017/S0272263119000688). The modality evidence is mixed.
- **Zhu, Zhang & Irwin (2023)** [abstract]. "Second and Foreign Language Vocabulary Learning through Digital Reading: A Meta-Analysis," *Education and Information Technologies* 29(4), 4531–4563.
  - Scope: 21 studies, 77 effect sizes.
  - Between-subject designs: "d immediate = 1.45, p < .01; d deleayed [sic] = 2.98, p < .01". Caution: the delayed effect is double the immediate one, which is unusual (delayed effects normally shrink). The report writer should treat it carefully.
  - Within-subject designs: d = 1.39 immediate and d = .86 delayed.
  - Moderators: L2 proficiency, test format and type of digital resource.
  - The authors recommend "adaptive learning algorithms and personalized lexical glosses."
  - Source: [DOI 10.1007/s10639-023-11969-1](https://doi.org/10.1007/s10639-023-11969-1)
- **Mahdi, Mohsen & Almanea (2024)** [abstract]. "Multimedia glosses and second language vocabulary learning: A second-round meta-analysis," *Acta Psychologica* 248, 104341.
  - Synthesizes 7 meta-analyses (2008–2023) covering 136 primary studies.
  - Overall effect: g = 0.63 (fixed-effect model) and 0.76 (random-effects model).
  - Beginners benefited most (large effect). Recognition tests gave larger effects than other test types.
  - Glossing helped more with expository than with narrative texts, and "single-mode glosses were reported to be more effective than multi-mode glosses."
  - "in-text glosses, out-text glosses, and bottom glosses exhibited a small effect size, whereas pop-up and margin glosses demonstrated a medium effect size."
  - The authors are at Saudi and Arab Open University institutions.
  - Source: [DOI 10.1016/j.actpsy.2024.104341](https://doi.org/10.1016/j.actpsy.2024.104341); [PubMed 38870686](https://pubmed.ncbi.nlm.nih.gov/38870686/)
- **Boers (2021, online)** [abstract]. "Glossing and vocabulary learning," *Language Teaching*. A critical review concluding that "many questions remain to which only tentative and provisional answers are currently available." Reasons given: diverse designs, opaque reporting, the difficulty of estimating effects against unglossed reading, and doubts about ecological validity. — [DOI 10.1017/S0261444821000252](https://doi.org/10.1017/S0261444821000252)

**Primary studies on gloss mode**
- **Warren, Boers, Grimshaw & Siyanova-Chanturia (2018)** [snippet]. "The Effect of Gloss Type on Learners' Intake of New Words During Reading: Evidence from Eye-Tracking," *SSLA*. Compared a text definition, text plus picture, and picture alone.
  - The picture-only gloss drew the least visual attention yet gave the best retention of meaning.
  - Cumulative fixation counts and time on the pseudowords predicted form recall and meaning recognition.
  - Source: [Cambridge](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/effect-of-gloss-type-on-learners-intake-of-new-words-during-reading/FB3EAFAA13CD409AEE4244399C1AB885)

### Inferences
- The two most robust design levers are gloss language and delivery:
  - **Language:** an L1 (Arabic) gloss for an Arabic-speaking reader of English should teach more words than an English-only gloss (Yanagisawa et al. 2020).
  - **Delivery:** digital pop-up and margin glosses outperform in-text and bottom-of-page glosses (Mahdi et al. 2024).
- Orchard's planned "small gloss above the word" is an interlinear or ruby-style placement. None of the meta-analyses codes that placement separately. It is closest to "in-text" (smallest effects) in being inside the line of reading, but it does not interrupt the sentence the way a parenthetical in-text gloss does. Its likely effect is unknown, not established.
- The two sets of effect sizes measure different things:
  - "Glossing vs no glossing": Yanagisawa's percentages; Abraham's d = 1.40; Zhu's d = 1.45.
  - "Adding a mode": Ramezanali's g = 0.46; Yun's 0.46.
  - Large digital-reading effects (d > 1) come from small, heterogeneous studies; Boers (2022) warns against reading them as precise.
- Because the modality evidence is mixed (Ramezanali/Yun vs Mahdi), text-only glosses are a defensible default. Pictures may help concrete nouns (Warren et al. 2018). A third mode is not worth building (Ramezanali et al. 2021).
- Digital vs paper has been compared only for comprehension (Taylor). Abraham's d = 1.40 compares digital glosses with no glosses, not with paper.

### Gaps
- Exact pooled g values and the placement moderator table in Yanagisawa et al. (2020) were not retrieved; the full text was blocked.
- Abraham (2008): the comprehension effect size was not retrieved.
- Yanguas (2009, *Language Learning & Technology*), named in the brief, was not retrieved. It is a primary study of multimedia glosses, not a meta-analysis.
- The figures attributed to Abraham (2008), Yun (2011) and Taylor come from secondary or snippet sources and should be checked against the PDFs.
- No meta-analysis found that compares glosses with full-text translation or with an AI chat assistant as reading aids.

## 2. How a system should decide which words to gloss: complex word identification (CWI), lexical complexity prediction (LCP), reader-adaptive models and LLM accuracy

### Takeaway
On shared tasks, the best English LCP systems reach a Pearson correlation of about 0.79 with crowd ratings, against 0.53 for a word-frequency baseline (SemEval-2021). Multilingual LCP is harder: the best was 0.62 in the 2024 MLSP shared task, which covers 10 languages but not Arabic. One systematic test of LLMs (Smădu et al. 2024: GPT-4o, Llama 3 and others) found they "cannot or barely outperform" smaller fine-tuned models. Word difficulty depends on the individual reader and their first language, so personal models beat group models in one study. Frequency, word length and context remain the core signals.

### Cited Findings
- **SemEval-2021 Task 1: Lexical Complexity Prediction** (Shardlow, Evans, Paetzold & Zampieri, SemEval 2021) [abstract + full text via ar5iv].
  - Data: the CompLex 2.0 corpus, 10,800 instances (about 5,617 unique words) drawn from Europarl, the Bible and biomedical text.
  - Annotation: 5-point Likert scale mapped to 0–1; about 7 annotators per instance, then 10 more requested on Mechanical Turk.
  - Participation: 198 teams registered; 54 submitted runs to Sub-task 1 and 37 to Sub-task 2.
  - Best single-word system: JUST BLUE (a BERT + RoBERTa ensemble), Pearson 0.7886, Spearman 0.7369, MAE 0.0609.
  - Best multi-word-expression system: DeepBlueAI, Pearson 0.8612.
  - Frequency baseline (log Web1T frequency with linear regression): Pearson 0.5287 for single words and 0.6571 for multi-word expressions.
  - A purely feature-based system (length, frequency, WordNet and readability features with gradient boosting) ranked third at 0.7790.
  - Systems without context generally ranked lower.
  - Sources: [ACL 2021.semeval-1.1](https://aclanthology.org/2021.semeval-1.1); [ar5iv 2106.00473](https://ar5iv.labs.arxiv.org/html/2106.00473)
- **CWI Shared Task 2018 at BEA** (Yimam et al.) [abstract]. Tracks for English, German, Spanish and a multilingual track with a French test set; binary and probabilistic tasks; 12 teams. No Arabic. — [ACL W18-0507](https://aclanthology.org/W18-0507)
- **BEA 2024 Shared Task on the Multilingual Lexical Simplification Pipeline (MLSP)** (Shardlow et al., BEA 2024, pp. 571–589) [abstract page + dataset README].
  - Data: 5,927 instances (300 trial, 5,627 test) in 10 languages: Catalan, English, Filipino, French, German, Italian, Japanese, Brazilian Portuguese, Sinhala and Spanish. **Arabic is not included.**
  - Participation: 10 teams, 233 runs.
  - Best on the combined multilingual data: Pearson 0.6241 (LCP) and ACC@1@Top1 0.3772 (simplification).
  - Teams used LLMs for simplification and feature-based models for LCP.
  - Annotators were mostly native speakers. The French and Japanese LCP subsets used only non-native annotators (10 each).
  - Sources: [ACL 2024.bea-1.51](https://aclanthology.org/2024.bea-1.51); [MLSP_Data on GitHub](https://github.com/MLSP2024/MLSP_Data)
- **Smădu et al. (2024)** [abstract]. "Investigating Large Language Models for Complex Word Identification in Multilingual and Multidomain Setups," EMNLP 2024.
  - Tested Llama 2, Llama 3, Vicuna v1.5, ChatGPT-3.5-turbo and GPT-4o on CWI, LCP and multi-word expressions, zero-shot, few-shot and fine-tuned.
  - Conclusion: "the current state of LLMs cannot or barely outperform existing methods, which are usually much smaller."
  - Source: [ACL 2024.emnlp-main.933](https://aclanthology.org/2024.emnlp-main.933); [arXiv 2411.01706](https://arxiv.org/abs/2411.01706)
- **Kelious, Constant & Coeur (2024)** [abstract]. "Complex Word Identification: A Comparative Study between ChatGPT and a Dedicated Model for This Task," LREC-COLING 2024. A fine-tuned pre-trained model plus frequency features reached R² = 0.65, above the best SemEval-2021 systems. They compared ChatGPT prompting with it; ChatGPT's numbers are not in the abstract. — [ACL 2024.lrec-main.323](https://aclanthology.org/2024.lrec-main.323)
- **Gooding & Tragut (2022)** [abstract]. "One Size Does Not Fit All: The Case for Personalised Word Complexity Models," NAACL 2022.
  - Word difficulty "depends on a reader's first language, proficiency and reading experience."
  - "personal models are best when predicting word complexity for individual readers."
  - Uses an active-learning framework to tailor models to individuals.
  - Source: [arXiv 2205.02564](https://arxiv.org/abs/2205.02564)
- **Nohejl et al. (2024)** [abstract]. "Difficult for Whom? A Study of Japanese Lexical Complexity" (arXiv).
  - Native Chinese speakers perceive Japanese word complexity differently because of shared Sino-Japanese vocabulary.
  - A model trained on group means performs similarly to an individual model on binary CWI, but good per-person LCP is "difficult."
  - Adapting a fine-tuned BERT gave only marginal gains.
  - Source: [arXiv 2410.18567](https://arxiv.org/abs/2410.18567)
- **Nohejl et al. (2024)** [abstract]. "Beyond Film Subtitles: Is YouTube the Best Approximation of Spoken Vocabulary?" A simple linear regression on new YouTube-subtitle frequencies "achieves a new high score on a lexical complexity prediction" task. — [arXiv 2410.03240](https://arxiv.org/abs/2410.03240)
- **North, Ranasinghe, Shardlow & Zampieri (2023)** [abstract]. "Deep Learning Approaches to Lexical Simplification: A Survey" covers work from 2017 to 2023, including LLM and prompt-learning approaches. — [arXiv 2305.12000](https://arxiv.org/abs/2305.12000)
- **Qiang et al. (2025)** [abstract]. LLMs can simplify a sentence in one prompt, bypassing the CWI → substitute generation → ranking pipeline; a multi-LLM approach "significantly" outperformed baselines on their new all-in-one dataset. — [arXiv 2501.15268](https://arxiv.org/abs/2501.15268)

### Inferences
- A practical selector for Orchard:
  - **Frequency and length prior:** cheap, about Pearson 0.53 on its own.
  - **Context-aware scoring:** a small fine-tuned model or an LLM, to reach about 0.8 on English.
  - **Per-reader adjustment:** learn from what the reader taps or dismisses.
  
  The literature supports this layering more than LLM-only selection.
- All benchmark labels are means of crowd ratings, mostly from native speakers. An Arabic-speaking reader of English, or an English-speaking reader of Arabic, will find different words hard; Nohejl et al. show L1 shifts perception. Off-the-shelf LCP models are therefore a starting prior, not ground truth for Orchard's readers.
- Because "which words are hard" is reader-specific, a fixed always-on threshold (Word Wise style) will over-gloss for some readers and under-gloss for others. Adaptive thresholds are the evidence-aligned choice.

### Gaps
- No LCP or CWI shared task or benchmark for Arabic was found, either for Arabic words read by L1 speakers or by learners. MLSP 2024 and CWI 2018 both exclude Arabic. (The SAMER lexicon is the nearest resource; see section 5.)
- No published LLM-vs-model LCP numbers specifically for L2 readers of English with Arabic L1.
- The per-language MLSP tables and the exact ChatGPT figures in Kelious et al. were not retrieved; the PDFs were not machine-readable here.

## 3. LLM-generated in-context definitions or glosses (2022–2026): quality, errors, learner outcomes, comparison with dictionaries

### Takeaway
LLM definitions rate about as accurate as dictionary definitions. Learner outcomes improved with model generation: GPT-3 gave no significant gain (Rees & Lew 2024). ChatGPT (version 3.5 per a secondary source) beat a monolingual learner's dictionary but not a bilingual one for comprehension (Ptasznik et al. 2024; Lew et al. 2024). No peer-reviewed study tests LLM-written, sentence-specific glosses in running text against human glosses.

### Cited Findings
- **Lew (2023)** [abstract]. "ChatGPT as a COBUILD lexicographer," *Humanities and Social Sciences Communications*.
  - ChatGPT Plus wrote COBUILD-style entries for 15 verbs of communication, rated blind alongside COBUILD entries on 5-point scales.
  - "AI-generated definitions are comparable to those created by human lexicographers, while AI-generated examples and overall entries receive lower ratings."
  - Source: [DOI 10.1057/s41599-023-02119-6](https://doi.org/10.1057/s41599-023-02119-6)
- **Rees & Lew (2024)** [abstract via EBSCO record; DOI not verified]. "The effectiveness of OpenAI GPT-generated definitions versus definitions from an English learners' dictionary in a lexically orientated reading task," *International Journal of Lexicography* 37(1).
  - 43 advanced L2 English university students in Spain did a multiple-choice reading task with GPT-3 definitions, Macmillan English Dictionary definitions, or no definitions.
  - The dictionary group scored significantly above the no-definition group.
  - There was no significant difference between GPT-3 and no definitions, nor between GPT-3 and the dictionary.
  - A secondary source says groups with definitions took longer, with no difference in time between the AI and dictionary groups [snippet].
  - Source: [EBSCO record](https://www.ebsco.com/articles/history/2a0ffb08-9489-5afd-a387-2907ce60bd5a/the-effectiveness-of-openai-gpt-generated-definitions-versus-definitions-from-an-english-learners-dictionary-in-a-lexically-orientated-reading-task)
- **Ptasznik, Wolfer & Lew (2024)** [abstract]. "A Learners' Dictionary Versus ChatGPT in Receptive and Productive Lexical Tasks," *International Journal of Lexicography* 37(3), 322–336.
  - n = 223 university students at B2–C1, comparing ChatGPT with LDOCE.
  - "The results reveal ChatGPT's superior performance in both task types."
  - On consultation speed, ChatGPT was faster "only in the production task."
  - Source: [DOI 10.1093/ijl/ecae011](https://doi.org/10.1093/ijl/ecae011)
- **Lew, Ptasznik & Wolfer (2024)** [abstract]. "The effectiveness of ChatGPT as a lexical tool for English, compared with a bilingual dictionary and a monolingual learner's dictionary," *Humanities and Social Sciences Communications* 11, 1324.
  - n = 166 students at B2–C1, tested on 40 uncommon phrasal verbs.
  - Compared ChatGPT, LDOCE (monolingual) and Diki.pl (bilingual Polish–English).
  - "ChatGPT [is] more effective than either dictionary in production, and better than the monolingual dictionary, but not the bilingual dictionary, in reception."
  - Source: [DOI 10.1057/s41599-024-03775-y](https://doi.org/10.1057/s41599-024-03775-y)
- **Pham, Wong, Kim, Yin & Skiena** [abstract]. "Word Definitions from Large Language Models" (arXiv 2023; ICSC 2025). Compared three published dictionaries with ChatGPT variants and found:
  - Dictionaries resemble each other more on the surface than model definitions do.
  - "ChatGPT definitions are highly accurate, comparable to traditional dictionaries."
  - Accuracy holds on low-frequency words.
  - Source: [arXiv 2311.06362](https://arxiv.org/abs/2311.06362); [DOI 10.1109/ICSC64641.2025.00028](https://doi.org/10.1109/ICSC64641.2025.00028)
- **Periti, Alfter & Tahmasebi (2024)** [snippet/abstract page]. "Automatically Generated Definitions and their utility for Modeling Word Meaning," EMNLP 2024, pp. 14008–14026.
  - Two Llama chat models, instruction-tuned on lexicographic resources, generate definitions **for words in context**.
  - They report state-of-the-art definition generation on English benchmarks.
  - A 2025 EMNLP follow-up extends the work to multilingual and cross-lingual settings.
  - Sources: [ACL 2024.emnlp-main.776](https://aclanthology.org/2024.emnlp-main.776); [ACL 2025.emnlp-main.1321](https://aclanthology.org/2025.emnlp-main.1321)
- **Kong et al. (2022)** [abstract]. "Multitasking Framework for Unsupervised Simple Definition Generation" (SimpDefiner; arXiv, March 2022). Generates *simple* definitions for learners and low-literacy readers without a learner's dictionary; +1.77 SARI over the baseline on English. — [arXiv 2203.12926](https://arxiv.org/abs/2203.12926)
- **Zhang et al. (2023)** [abstract]. "Assisting Language Learners: Automated Trans-Lingual Definition Generation via Contrastive Prompt Learning." Generates definitions in the learner's **native language** (trans-lingual definition generation), because L2 definitions can themselves contain unfamiliar words. — [arXiv 2306.06058](https://arxiv.org/abs/2306.06058)
- **Kong et al. (2022)** [abstract]. "LitMind Dictionary." An open-source generative dictionary that takes a word **plus its context** and generates a definition (Chinese, English, Chinese–English). — [arXiv 2204.11087](https://arxiv.org/abs/2204.11087)
- **Gluck, von der Wense & Pacheco (2025)** [abstract]. "CLIX: Cross-Lingual Explanations of Idiomatic Expressions." Learners "often struggle to understand definitions due to the presence of potentially unfamiliar words and grammar"; LLMs "show promise," but an error analysis shows challenges to address "before we can reliably incorporate these systems into educational tools." — [arXiv 2501.03191](https://arxiv.org/abs/2501.03191)
- **Ide et al. (2026)** [abstract]. "Towards Automated Lexicography: Generating and Evaluating Definitions for Learner's Dictionaries."
  - Japanese data, built with a professional lexicographer.
  - An LLM-as-judge evaluation "agrees with human annotators at a level comparable to inter-annotator agreement."
  - Iterative LLM simplification yields definitions with "high lexical simplicity."
  - The definitions are *non-contextual* (headword only).
  - Source: [arXiv 2601.01842](https://arxiv.org/abs/2601.01842)
- **Long & Hu (preprint)** [snippet only; not verified]. "Effects of assisted tools and learning conditions on L2 vocabulary learning: A study based on large language model." Reportedly ChatGPT glosses (via prompt engineering) aided collocation retention, while a dictionary did better for derivations and synonym discrimination. Design, n and statistics were not retrieved; the page returned only its title. — [Research Square rs-4598778](https://www.researchsquare.com/article/rs-4598778/v1)

### Inferences
- For Orchard's "explained as used in this sentence" gloss, the closest evidence is:
  - context-conditioned definition generation (Periti et al. 2024; LitMind);
  - LLM-vs-dictionary lookup studies (Ptasznik et al.; Lew et al. 2024).

  Neither tests a pre-generated gloss placed above the word during reading. Orchard would be testing something new.
- The bilingual-dictionary result (Lew et al. 2024) and the L1-gloss advantage (Yanagisawa et al. 2020) point the same way. For comprehension, a short gloss in the reader's other language is at least as good as an L2 explanation, so Orchard's bilingual design fits the evidence.
- Accuracy is good on average, but there is a failure mode: definitions written with words harder than the target (CLIX; Kong et al.; Ide et al.). Constraining gloss vocabulary to the reader's level is an established design requirement.
- The GPT-3 null result (Rees & Lew) against later ChatGPT gains suggests quality varies by model. It argues for checking gloss accuracy on Orchard's actual texts, not assuming it.

### Gaps
- **No error-rate figures** (share of wrong or hallucinated sense choices) were found for LLM in-context glosses on literary or religious text, nor for Arabic.
- No randomized study was found of LLM-generated in-text glosses against human-written glosses measuring incidental vocabulary learning and comprehension. Long & Hu may be close, but it is unverified.
- Exact statistics for Rees & Lew 2024 and Ptasznik et al. 2024 (means, effect sizes) were not retrieved.

## 4. Always-visible hints (Kindle Word Wise style) vs tap-to-reveal; eye-tracking on gloss placement and reading flow

### Takeaway
No peer-reviewed evaluation of Kindle Word Wise was found. The closest meta-analytic evidence favours pop-up and margin glosses (medium effects) over in-text and bottom glosses (small effects). Multiple-choice glosses, which force a decision, top Yanagisawa et al. (2020).

Eye-tracking shows that glosses shorten processing of the target word, and that making glosses more salient raises fixations but not recognition. No study compares always-visible with on-demand glosses directly.

### Cited Findings
- **Kindle Word Wise (product, not research)** [snippet; non-peer-reviewed sources].
  - It shows short definitions or synonyms above harder words in English-language books.
  - Hint density is adjustable: fewer hints means only the hardest words.
  - An optional "multiple-choice hints" mode exists, which one reviewer found confusing.
  - Sources: [Amazon press release, Nov 2014](https://press.aboutamazon.com/uk/2014/11/new-features-for-kindle-e-readers-now-available); [The eBook Reader review](https://blog.the-ebook-reader.com/2014/11/16/kindle-word-wise-review-and-free-ebook-samples/)
- **Mahdi et al. (2024)** [abstract]: "in-text glosses, out-text glosses, and bottom glosses exhibited a small effect size, whereas pop-up and margin glosses demonstrated a medium effect size." — [DOI 10.1016/j.actpsy.2024.104341](https://doi.org/10.1016/j.actpsy.2024.104341)
- **Yanagisawa et al. (2020)** [abstract]: "Multiple-choice glosses were the most effective, and in-text glosses and glossaries were the least effective gloss types." — [DOI 10.1017/S0272263119000688](https://doi.org/10.1017/S0272263119000688)
- **Taylor (2006, 2013)** [snippet]: computer L1 glosses g = 1.09 and 1.44 vs paper g = .39 and .50 for comprehension. Interactive or digital delivery adds substantially. — [CALICO 2006](https://journal.equinoxpub.com/Calico/article/view/17377); [CALICO 2013](https://journal.equinoxpub.com/Calico/article/view/7938)
- **Gui, Wang, Zhao & Plakans (2025)** [abstract]. *Language Teaching Research*, eye-tracking.
  - Design: 48 Chinese college students read a 4,693-word graded reader; 12 target words had L1 in-text glosses and 12 had none, with each word occurring 1–7 times.
  - Target words were processed faster with glosses, and "combined processing times of target words plus glosses were shorter than the times of non-glossed target words."
  - L1 glossing "augmented the effect of occurrence frequency in meaning recall but undermined its effect in form recognition." This is an interaction with repetition, not a main effect of glossing on form learning, and every gloss in the study was always present (no on-demand condition).
  - Source: [DOI 10.1177/13621688251367859](https://doi.org/10.1177/13621688251367859)
- **Révész, Stainer, Jung, Lee & Michel (2023)** [abstract]. *Language Learning & Technology* 27(1), 1–22.
  - Gaze-contingent "interactive glosses" became salient when the eye fixated the target word.
  - They "led to more and longer fixations at target words and glosses but did not lead to superior performance in recognition scores."
  - More gloss fixations went with better form recognition in the interactive condition but worse in the non-interactive one, which the authors attribute to different motives for viewing.
  - Source: [DOI 10.64152/10125/73537](https://doi.org/10.64152/10125/73537)
- **Kang, Kweon & Choi (2022)** [abstract]. "Using eye-tracking to examine the role of first and second language glosses," *Language Teaching Research* 26(6), 1252–1273 (online 2020).
  - 81 Korean university students.
  - L1 and L2 glosses "failed to significantly enhance the acquisition of visual word forms," but both "were significantly effective in consolidating form–meaning associations."
  - Reading behaviour and learning related differently by gloss language.
  - Source: [DOI 10.1177/1362168820928567](https://doi.org/10.1177/1362168820928567)
- **Kim, Choi & Kweon (2023)** [abstract]. *PLoS ONE* 18, e0280552. 65 Korean undergraduates read a story with 16 bottom-margin glosses, comparing an announced vocabulary test with no announcement; the announcement changed how target words and glosses were processed. — [DOI 10.1371/journal.pone.0280552](https://doi.org/10.1371/journal.pone.0280552)
- **Warren et al. (2018)** [snippet]: picture glosses drew the least attention but gave the best meaning retention, so fixation time does not fully index learning. — [Cambridge](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/effect-of-gloss-type-on-learners-intake-of-new-words-during-reading/FB3EAFAA13CD409AEE4244399C1AB885)
- **Mohamed (2018)** [abstract]. "Exposure frequency in L2 reading," *SSLA* 40(2), 269–293.
  - 42 advanced learners read a graded reader with 20 pseudowords repeated 1–30 times.
  - "total reading times on each pseudo word, positively predicted learning outcomes above and beyond the number of encounters."
  - Source: [DOI 10.1017/S0272263117000092](https://doi.org/10.1017/S0272263117000092)
- **Lee & Choi (2024)** [abstract]. *Computer Assisted Language Learning*. Video keyword captions with L1 or L2 glosses, n = 101; "keyword captions with L1 and L2 glosses resulted in distinct atten[tion patterns]" (abstract truncated in retrieval). — [DOI 10.1080/09588221.2024.2412103](https://doi.org/10.1080/09588221.2024.2412103)

### Inferences
- The evidence trades two goals against each other:
  - **Comprehension and reading flow** favour glosses that are present and cheap to read; Gui et al. find gloss plus word is faster than an unglossed word.
  - **Retention** favours effortful engagement: multiple-choice glosses top the rankings, and attention time predicts learning (Mohamed 2018). Gui et al. found L1 glosses weakened the benefit that repeated encounters give to form recognition. That is suggestive, but it is not a test of always-visible vs on-demand.

  An always-visible gloss optimises the first goal; tap-to-reveal or a retrieval prompt optimises the second. A reasonable Orchard design: always-visible for words the reader needs only to understand, and an optional "test yourself" or tap mode for words the reader wants to keep.
- Salience alone does not produce learning (Révész et al. 2023). Making glosses louder (colour, animation) is not supported.
- Mahdi et al.'s "pop-up" category merges click-to-open and hover glosses. It is not a direct test of always-visible above-word hints against tap-to-reveal.

### Gaps
- **No peer-reviewed study of Kindle Word Wise** or any interlinear, above-the-word hint system was found.
- No head-to-head randomized comparison of always-visible vs on-demand digital glosses was retrieved. Older work on learner look-up behaviour and optional vs obligatory glosses was not retrieved within budget.
- No eye-tracking study of glosses in Arabic script or right-to-left reading was found.

## 5. English–Arabic specifics: bilingual glosses, Arabic learners of English, English learners of Arabic, Arabic word-difficulty resources

### Takeaway
The Arabic-specific gloss evidence is thin: small Saudi EFL studies, mostly without effect sizes. Their direction matches the general literature: glossed beats unglossed, learners prefer combined Arabic + English glosses, and multimedia glosses help technical vocabulary.

On the NLP side, there is no Arabic LCP shared task. The usable word-difficulty resource is the SAMER leveled lexicon (five levels, 26,000+ lemmas, later extended), with a sentence-level companion corpus, BAREC (19 levels). No study of LLM-generated glosses for Arabic or for Arabic-speaking readers was found.

### Cited Findings
- **Alharbi (2018)** [snippet]. "The Impact of Glossed Texts on Reading Comprehension among Tertiary Saudi Students," *English Language Teaching* 11(3), 153.
  - 72 Qassim University students in Arabic-gloss, English-gloss, combined and no-gloss conditions.
  - Glossed groups differed significantly from the control on comprehension.
  - Learners preferred combined L1 + L2 glosses, and "93.03%" preferred reading glossed texts.
  - Source: [CCSE](https://ccsenet.org/journal/index.php/elt/article/view/73744); [RePEc](https://ideas.repec.org/a/ibn/eltjnl/v11y2018i3p153.html)
- **Other Arabic-L1 gloss studies** [snippet; citation details not verified]:
  - Aljabri (2009): an Arabic text + picture gloss group outperformed the other three groups.
  - A ProQuest dissertation on 222 male Arabic-speaking petroleum-engineering students: audio + text + picture glosses beat text-only on comprehension.
  - Source: [Alkhudiry thesis, University of Reading](https://centaur.reading.ac.uk/77710/1/20801345_Alkhudiry_thesis.pdf); [ProQuest abstract](https://www.proquest.com/docview/874962667/abstract/9FD236B660646CAPQ/1)
- **Mahdi, Mohsen & Almanea (2024)**: the second-order gloss meta-analysis comes from Saudi-based authors; its abstract does not break results down by learner L1. — [DOI 10.1016/j.actpsy.2024.104341](https://doi.org/10.1016/j.actpsy.2024.104341)
- **SAMER readability lexicon** (Al Khalil, Habash & Jiang, "A Large-Scale Leveled Readability Lexicon for Standard Arabic," LREC 2020) [snippet + download page].
  - A lemma-based Modern Standard Arabic lexicon on a five-level scale, first released with 26,000 lemmas. The levels target **native** Arabic readers, not L2 learners.
  - Later described as extended to "over 40,000 lemmas" [snippet].
  - Downloadable under licence.
  - Sources: [ACL 2020.lrec-1.373](https://aclanthology.org/2020.lrec-1.373); [CAMeL Lab download](https://camel.abudhabi.nyu.edu/samer-readability-lexicon/)
- **Hazim, Saddiki, Alhafni, Al Khalil & Habash (2022)** [abstract]. "Arabic Word-level Readability Visualization for Assisted Text Simplification," EMNLP 2022 demo. A Google Docs add-on that lemmatizes text, maps words to SAMER's five-level lexicon and suggests Arabic WordNet substitutes. This is the closest existing analogue to marking hard Arabic words in place. — [arXiv 2210.10672](https://arxiv.org/abs/2210.10672)
- **BAREC** (Balanced Arabic Readability Evaluation Corpus; "A Large and Balanced Corpus for Fine-grained Arabic Readability Assessment," Findings of ACL 2025 / arXiv 2502.13520) [snippet; author list not retrieved].
  - 69,441 sentences (1M+ words) labelled at 19 levels, kindergarten to postgraduate, collapsible to 7, 5 or 3.
  - Annotation is at sentence level, not word level.
  - An ArabicNLP 2025 shared task used it.
  - Sources: [arXiv 2502.13520](https://arxiv.org/abs/2502.13520); [ACL 2025.arabicnlp-sharedtasks.43](https://aclanthology.org/2025.arabicnlp-sharedtasks.43.pdf)
- **Arabic lexical simplification** [abstract]:
  - Al-Thanyyan & Azmi (2023), *Journal of King Saud University – CIS*: a hybrid neural MT plus Arabic-BERT lexical model; Arabic EW-SEW (82,585 sentence pairs) and WikiLarge (249) datasets. — [DOI 10.1016/j.jksuci.2023.101662](https://doi.org/10.1016/j.jksuci.2023.101662)
  - SalahEldin & Sabty (2023), ArabicNLP: binary and multi-level complex-word identification with FastText and AraBERT, in a lexical simplification pipeline. — [ACL 2023.arabicnlp-1.35](https://aclanthology.org/2023.arabicnlp-1.35)
  - Khallaf, Sharoff & Soliman (2022), WANLP: Arabic sentence simplification from the novel *Saaq al-Bambuu*; mT5 BERTScore F1 0.70. — [arXiv 2204.09292](https://arxiv.org/abs/2204.09292)
- **Arabic definition and dictionary tasks** [snippet]:
  - The KSAA-RD shared task (ArabicNLP 2023) covered Arabic and cross-lingual reverse dictionaries. One participant reported that definition-modeling scores were "unsatisfactory."
  - KSAA-CAD (2024) covered reverse dictionary and word sense disambiguation using the Contemporary Arabic Language Dictionary and Mu'jam Arriyadh.
  - Sources: [ACL 2023.arabicnlp-1.39](https://aclanthology.org/2023.arabicnlp-1.39); [ACL 2024.arabicnlp-1.74](https://aclanthology.org/2024.arabicnlp-1.74)
- **MLSP 2024 and CWI 2018 include no Arabic** (see section 2). — [MLSP_Data](https://github.com/MLSP2024/MLSP_Data); [ACL W18-0507](https://aclanthology.org/W18-0507)

### Inferences
- **English text, Arabic-speaking reader:** the general literature (L1 > L2 glosses; bilingual dictionary ≥ ChatGPT for reception) and the Saudi preference data (combined Arabic + English) both support showing an Arabic gloss, with the English sense available.
- **Arabic text, English-speaking or heritage reader:** SAMER levels give a first-pass difficulty prior. But SAMER was built for native readers, so its levels may not match what an L2 learner finds hard (compare Nohejl et al. on L1 effects). Arabic needs lemmatization before lookup because of clitics and morphology, as the SAMER add-on does. Sentence-level BAREC labels could set how dense the glosses on a passage should be.
- For classical or Quranic register, Modern Standard Arabic resources (SAMER, the KSAA dictionaries) may mislabel difficulty. A 2025 workshop paper addresses bridging Classical Arabic and Modern Standard Arabic for simplification (Altammami, COLING 2025 workshops; title only, not retrieved).

### Gaps
- **No study of English-speaking learners of Arabic reading with glosses** was found in this pass.
- No eye-tracking or interface study of glosses in Arabic script (right-to-left, vowel marks, glosses above or below Arabic lines) was found.
- No evaluation of LLM-generated contextual glosses or definitions in Arabic, or of Arabic-language glosses for English words, was found. The KSAA definition-modeling results suggest pre-LLM systems were weak.
- Arabic-L1 gloss studies (Alharbi 2018 and others) were seen only through snippets; effect sizes and designs are unverified. Al-Seghayer (2001, *LL&T*) was not retrieved.
