# Arabic reading support: diacritics, automatic diacritization, bilingual aids, screen typography (for Orchard)

Compiled 20 December 2026. Evidence labels used throughout: **[full text]** = the paper's own text was read; **[abstract]** = the publisher or repository abstract was read; **[snippet]** = known only from search-result text, not opened, so wording and attribution should be checked before quoting; **[not fetched]** = the source exists but nothing beyond its title was read. Numbers are given exactly as reported.

## 1. Diacritics and human reading: full, partial and none, for skilled native readers, children and L2 learners; is partial diacritization supported, and which words?

### Takeaway
For skilled native readers, diacritics slow the marked word itself (longer gaze, less skipping) but pay off when the word is a homograph whose intended reading is the less common one: readers avoid the garden path and re-read less at the end of the sentence. Full diacritization gives skilled readers little: they barely process the extra marks, so the disambiguating mark gets lost among them, and they pay a small crowding cost. Beginners, poor readers and L2 learners gain accuracy from vowels, and L2 learners also gain comprehension. Partial marking is supported when the marked words are the ones whose reading depends on context. Marking a word only because it is rare is not supported for skilled readers. The child data conflict: Asadi (2017) found unvowelized word lists were read more accurately and fluently from grade 3 up, with equal accuracy in grades 1–2, while a 2022 Frontiers source states that vowels raise beginners' accuracy but add processing time.

### Cited Findings

**Skilled adult native readers: eye tracking (the strongest evidence)**
- Hermena, Drieghe, Hellmuth & Liversedge (2015), "Processing of Arabic Diacritical Marks: Phonological-Syntactic Disambiguation of Homographic Verbs and Visual Crowding Effects," *Journal of Experimental Psychology: Human Perception and Performance* 41(2): 494–507, DOI 10.1037/xhp0000032 (metadata confirmed via Crossref). Three conditions: no diacritics, diacritics only on the homographic verb (active/passive), full diacritics. Without diacritics, readers followed their preference for the active reading and showed garden-path effects. "Readers processed the disambiguating diacritics when present only on the homographic verb." In fully diacritized sentences, readers "incurred only a small cost, likely due to increased visual crowding"; they did not extensively process the mostly superfluous diacritics, so the disambiguating diacritic on the passive verb gave **no benefit** in the full condition. [abstract] — [White Rose eprint](https://eprints.whiterose.ac.uk/99470/); [DOI](https://doi.org/10.1037/xhp0000032)
- Hermena, Liversedge & Drieghe (2016), "Parafoveal processing of Arabic diacritical marks," *JEP: Human Perception & Performance*, 42, 2021–2038. Readers appear to take in a word's diacritics before fixating it. "Inaccurate previews of the diacritics resulted in inflated fixation durations, particularly for fixations originating at close launch sites." Readers' expectations about dominant versus subordinate pronunciations shaped both parafoveal and foveal processing. [snippet] — [Southampton eprint](https://eprints.soton.ac.uk/402096); [UCLan record](https://clok.uclan.ac.uk/22347)
- Hermena, Bouamama, Liversedge & Drieghe (2021), "Does diacritics-based lexical disambiguation modulate word frequency, length, and predictability effects? An eye-movements investigation of processing Arabic diacritics," *PLOS ONE* 16(11): e0259987. [full text] — [PLOS ONE](https://doi.org/10.1371/journal.pone.0259987)
  - Participants: Experiments 1–2 had 44 native Arabic speakers (mean age 31.0); Experiment 3 had 36 (mean age 30.8). Only those scoring above 80% on a diacritics-decoding screen were analysed.
  - Targets were all biased heterophonic homographs. Where diacritics appeared, they always gave the **subordinate** (less frequent) pronunciation, and only the target word was diacritized.
  - Exp. 1 (high vs. low frequency × diacritized vs. not): diacritized targets drew longer first-fixation, gaze, go-past and total times. There was **no frequency × diacritization interaction; Bayes factors favoured the null**.
  - Exp. 2 (4- vs. 6-letter words × diacritization): gaze, go-past and total times were longer with diacritics. There was no length × diacritization interaction, again with Bayes factors favouring the null.
  - Exp. 3 (predictability): diacritization cut skipping by about 10% and raised gaze duration and total time. It did not reduce the cost of low predictability.
  - Sentence-final go-past times (undiacritized vs. diacritized target): Exp. 1, 3708 vs. 3668 ms; Exp. 2, 3298 vs. 3188 ms; Exp. 3, 3708 vs. 3438 ms. That is consistently less re-reading at sentence end, which the authors attribute to fewer disruptions from committing to the dominant reading.
  - The paper does not compare full with partial diacritization. It notes that Arabic print uses diacritics locally, on words that context leaves ambiguous.
- Baazeem, Al-Khalifa & Al-Salman (2025), "AraEyebility: Eye-Tracking Data for Arabic Text Readability," *Computation* 13(5): 108. The corpus is eye-movement data from 15 native speakers (ages 20–45) reading 587 paragraphs, 57,617 words. A diacritics pilot had **6** native readers read nine texts. Reading duration and fixations were highest with full diacritics, then partial, then none. [snippet; n = 6 pilot] — [DOI](https://doi.org/10.3390/computation13050108)
- Al-Khalifa (2025; sole author as listed in Crossref), "Eye Movement Patterns as Indicators of Text Complexity in Arabic: A Comparative Analysis of Classical and Modern Standard Arabic," *Journal of Eye Movement Research* 18(4): 30. One snippet gave 23 readers, while the AraEyebility corpus has 15; the sample was not verified. Classical Arabic drew higher fixation counts, longer fixation durations and more revisits than MSA. A summary also claims that rare roots and diacritics lengthen gaze, but this was not verified in the full text. [snippet] — [DOI](https://doi.org/10.3390/jemr18040030)
- Maroun (2018), PhD thesis, University of Essex. Six experiments on proficient readers and heterophonic homographs found that diacritics improved reading comprehension "by facilitating access to the semantic representations of heterophonic homographs." One experiment diacritized only the homographs, to test whether selective marking is the most economical approach. [snippet] — [Essex repository](https://repository.essex.ac.uk/22078/)
- Maroun & Hanley (2017), *Reading and Writing*: diacritics improve comprehension by resolving heterophonic homographs. The study tested whether diacritics help comprehension of all words or only of homographs. [snippet; volume/DOI not verified] — [Essex repository](https://repository.essex.ac.uk/17453/)
- Chahine (2012), *Reading Arabic: legibility studies for the Arabic script*, PhD dissertation, Leiden University. On-screen eye tracking with 72 subjects found that short vowels add a cost to word processing, though they add clarity (see also section 4). [snippet] — [Leiden record](https://www.universiteitleiden.nl/en/research/research-output/humanities/reading-arabic-legibility-studies-for-the-arabic-script)

**Foundational studies (Abu-Rabia and others; native readers and children)**
- Abu-Rabia (1998), "Reading Arabic texts: Effects of text type, reader type and vowelization," *Reading and Writing* 10(2): 105–119 (metadata via Crossref). 64 native Arabic speakers. "Vowels had a significant effect on reading accuracy of poor and skilled readers in reading each of the four kinds of texts." [snippet] — [DOI](https://www.doi.org/10.1023/A:1007906222227)
- Abu-Rabia (1997), "Reading in Arabic Orthography: The Effect of Vowels and Context on Reading Accuracy of Poor and Skilled Native Arabic Readers in Reading Paragraphs, Sentences, and Isolated Words," *Journal of Psycholinguistic Research* 26(4): 465–482 (metadata via Crossref): "vowels and contexts were important variables to facilitate word recognition in poor and normal/skilled readers." The snippet gives 77 readers, "34 poor, 44 normal/skilled"; those subgroups sum to 78, so treat the counts as unverified. The same source says skilled readers "usually read them without vowels, but poor and beginning readers learn and read Arabic with vowels." [snippet] — [Springer](https://link.springer.com/article/10.1023/A:1025034220924)
- Abu-Rabia (1999), second- and sixth-grade children: vowels improved reading comprehension in both age groups. [snippet] — [Haifa record](https://cris.haifa.ac.il/en/publications/the-effect-of-arabic-vowels-on-the-reading-comprehension-of-secon/)
- Abu-Liel, Ibrahim & Eviatar (2021), "Reading in multiple Arabics: effects of diglossia and orthography," *Reading and Writing* 34(9): 2291–2316 (metadata via Crossref). 77 eighth-grade skilled readers: comprehension was highest for vowelled MSA. [snippet] — [Springer](https://link.springer.com/10.1007/s11145-021-10143-8)
- Abu Rabia & Hijjazi (2020), "The Role of Vowelization in Reading Comprehension of Different Arabic Genres," *Journal of Psycholinguistic Research* 49(6): 935–954 (metadata via Crossref): larger comprehension gains from vowels for younger readers. [snippet] — [Springer](https://link.springer.com/10.1007/s10936-020-09696-6)
- Asadi (2017), "Reading Arabic with the diacritics for short vowels: vowelised but not necessarily easy to read," *Writing Systems Research* 9(2): 137–147, DOI 10.1080/17586801.2017.1400493. Children read word lists with and without short-vowel marks. "Reading accuracy and fluency were higher on the unvowelised orthography in all the grades, except for the first and second grades which had similar accuracies." The author concludes that the marks add density and complexity to Arabic orthography. [snippet] One search summary called the participants "Hebrew-speaking children". That is very likely a summarizer error, since this line of work tests Arabic-speaking children; unverified. — [Taylor & Francis](https://informahealthcare.com/doi/full/10.1080/17586801.2017.1400493)
- Schiff & Saiegh-Haddad (2018), *Frontiers in Psychology*, "Development and Relationships Between Phonological Awareness, Morphological Awareness and Word Reading in Spoken and Standard Arabic." It reports that newer work suggests vowelization may help accuracy mainly in early grades and in children with reading disabilities. [snippet; authors and title confirmed via Crossref, vol. 9] — [Frontiers](https://www.frontiersin.org/articles/10.3389/fpsyg.2018.00356/full); [PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5900036/)
- Schiff & Saiegh-Haddad (2016 online; vol. 30, 2017), "When diglossia meets dyslexia: The effect of diglossia on voweled and unvoweled word reading among native Arabic-speaking dyslexic children," *Reading and Writing* 30(5): 1089–1113 (metadata via Crossref). Sixth graders with dyslexia: vowelization plays a central role in their word-reading accuracy and fluency in both spoken and standard Arabic. [snippet] — [Springer](https://link.springer.com/10.1007/s11145-016-9713-1)
- *Frontiers in Psychology* (2022): visual attention span predicted Arabic text comprehension better than phonological awareness. The same source states that adding short vowels "enhances reading accuracy in beginning readers but further increases processing time," and that unvowelized text is typically read faster but depends more on context. [snippet] — [PMC9723150](https://pmc.ncbi.nlm.nih.gov/articles/PMC9723150)
- Leeds thesis (year not confirmed): 115 fourth-graders in three Saudi schools; decoding, word reading and sentence comprehension in vowelized vs. unvowelized conditions, plus phonological awareness, working memory and socioeconomic factors. Results were not visible in the snippet. — [White Rose eTheses](https://etheses.whiterose.ac.uk/id/eprint/38975/)

**Second-language (L2) learners**
- Al Midhwah & Alhawary (2020), "Arabic Diacritics and Their Role in Facilitating Reading Speed, Accuracy, and Comprehension by English L2 Learners of Arabic," *The Modern Language Journal* 104(2): 418–438, DOI 10.1111/modl.12642. 54 English-speaking learners at beginner, intermediate and advanced levels. One group learned from vowelized textbooks (VT), the other from unvowelized ones (UVT). Each did word-list reading, text reading and target-word comprehension under vowelized and unvowelized conditions. "Participants in all VT groups did consistently better than their UVT counterparts." Beginner and intermediate VT groups read texts significantly faster. VT groups kept a target-word comprehension advantage at all three levels. The authors argue diacritics matter beyond disambiguation. [snippet; the speed-by-level detail comes from the 2018 Michigan dissertation] — [DOI](https://doi.org/10.1111/modl.12642); [dissertation](https://deepblue.lib.umich.edu/handle/2027.42/143923)
- A 2021 study of adult English-speaking learners: second-year learners were more accurate reading vocalized text, and short vowels and context both had positive effects. [snippet; source attribution uncertain, possibly ERIC EJ1309394] — [ERIC PDF](https://files.eric.ed.gov/fulltext/EJ1309394.pdf)

**Partial (selective) diacritization: computational and behavioural**
- Esmail, Bar & Dershowitz (2022), "How Much Does Lookahead Matter for Disambiguation? Partial Arabic Diacritization Case Study," *Computational Linguistics* 48(4): 1103–1123, DOI 10.1162/coli_a_00456. Two networks predict diacritics, one from the whole sentence and one from only the text read so far. Vowels are kept where the two disagree, favouring the whole-sentence reading. The authors built a new dataset of Arabic texts with both full and partial vowelization. Partial diacritization "facilitates readability" (no figures or method given in the abstract) and improves translation quality over no diacritics or randomly chosen diacritics. [abstract] — [ACL Anthology](https://aclanthology.org/2022.cl-4.20/)
- ElNokrashy & AlKhamissi (2024), "A Context-Contrastive Inference Approach To Partial Diacritization," arXiv:2401.08919 v3 (revised 9 Aug 2024; no peer-reviewed venue named on the page). [full text] — [arXiv](https://arxiv.org/html/2401.08919v3)
  - Method (CCPD): run the same diacritizer on each word twice, once in sentence context and once in isolation. Keep a diacritic only where the two predictions disagree (hard mode), or where the contextual logit exceeds the isolated one by a margin θ (soft mode).
  - Marking density: their TD2 model marks 24.6% of the text and D2 marks 6.5%. Published professional books show about 1.2%–9.5% partial diacritization; deliberate partial marking by native speakers is about 19%–26%.
  - Partial Diacritic Error Rate (P-DER): 5.5% for TD2 vs. 11.2% for D2. Other indicators: Selection Rate, B-DER, RE-DER (reader DER) and Signal Utilization.
  - Behavioural test: **15** native speakers (dialects Gulf 4, Maghrebi 4, Egyptian 2, Levantine 2, Sudanese 2, one unreported) read 30 WikiNews sentences, rotated across Zero, Partial and Full conditions. Each sentence was shown for ¼ × (word count) seconds, then rated for comprehension from 1 to 5. **Reading time was not measured; only self-rated comprehension.** Partial "sometimes" scored above Zero, and Full produced a large drop under the time limit. No exact numbers are given. The abstract says partially marked text "is often easier to read than fully marked text, and sometimes easier than plain text."
- Alqahtani et al. (2019), "Homograph Disambiguation through Selective Diacritic Restoration," *Proceedings of the Fourth Arabic Natural Language Processing Workshop (WANLP)*, pp. 49–59 (title and pages from the ACL Anthology BibTeX; co-authors after Alqahtani not read): omitting diacritics increases homographs, and selective strategies gave "more balanced and consistent performance in downstream applications." [snippet] — [ACL Anthology](https://aclanthology.org/W19-4606/)
- Hamad bin Khalifa University pilot (2016), Qatar Foundation Annual Research Conference: compares a full scheme with a minimal one that keeps only the diacritics separating otherwise identical-looking words. Results not retrieved. [snippet] — [DOI](https://doi.org/10.5339/qfarc.2016.ICTPP2921)

### Inferences
- **Which words to mark.** The best-supported rule is: mark a word when its reading depends on context, meaning it is a homograph and the intended reading is not the default. The evidence:
  - CCPD (context vs. isolation disagreement) and Esmail et al. (whole sentence vs. text so far) both implement this rule.
  - Hermena 2015 and 2021 show the benefit is largest for the subordinate reading of biased homographs and for active/passive verb homographs.
  - The cost is a local slowdown on the marked word (longer gaze, about 10% less skipping), offset by less sentence-final re-reading.
- **Rare words.** For skilled native readers, Hermena et al. 2021 found no frequency × diacritization interaction, with Bayes factors favouring the null. That is evidence *against* marking rare words just because they are rare. For L2 and heritage readers, rarity may still matter: Al Midhwah & Alhawary show broad benefits of vowels for learners. No study tests rare-word-only marking for learners, so this is a hypothesis.
- **Density.** Keep it low. Hermena 2015 suggests full diacritization hides the one mark that matters among superfluous ones. Native writers' own partial marking runs about 19–26%, and published books about 1.2–9.5% (CCPD paper). A density in or below that band is the empirically grounded default for native readers.
- **Learners.** A full-vowel mode, or a denser partial mode, is justified for beginners, children, poor readers and L2 learners: Abu-Rabia, Al Midhwah & Alhawary, and the early-grade findings.
- **Strength of the partial-diacritization evidence.** The reading-behaviour evidence specifically for *partial* diacritization is thin: a 15-person self-rating study and a 6-person eye-tracking pilot. The Hermena studies test single-word marking, which is a form of partial marking, and are the strongest support.

### Gaps
- No study by Taha on diacritics was found in this pass.
- Saiegh-Haddad's diacritics work appears here only through the 2018 Frontiers paper and the dyslexia study, both snippet-level.
- No 2022–2026 eye-tracking study with a properly powered sample was found comparing full, partial and no diacritics in connected MSA text. The only 2025 work is the n = 6 AraEyebility pilot.
- No study tests marking rare words, as opposed to homographs, for L2 or heritage readers.
- No study measures long-term effects of partial marking: whether readers become dependent on marks or learn the words.

## 2. The state of automatic Arabic diacritization (2023–2026): best DER and WER, LLM reliability, news and essay text

### Takeaway
On the Classical-heavy Tashkeela (Fadel) test set, specialized models report DER of about 1–2% and WER of about 3–5%. That test set is contaminated: 34.6% of its samples appear verbatim in the Abbad training set. News and MSA text (WikiNews) is harder: WER with case endings runs from 6.0 (FRRNN) through 14.64 (Sadeed) and 20.06 (CATT) to 33.2 (2SDiac) among the systems in Sadeed's Table 7. LLMs vary enormously. Claude 3.7 Sonnet reached DER 1.39 / WER 4.67 on SadeedDiac-25 with case endings. One 2024 paper reports GPT-4 at 20% DER / 30% WER on Fadel. Open 7–13B models mostly fail. LLMs also add, drop or alter words, so their output needs alignment back to the source.

### Cited Findings

**Metric definitions and comparability**
- DER is "the percentage of unicode characters with which we predicted the wrong diacritic". WER is the share of words with at least one wrong diacritic, with whitespace taken as the word boundary. [snippet of the paper text] — [Fine-Tashkeel, arXiv 2303.14588](https://arxiv.org/pdf/2303.14588)
- Papers report under different settings: with or without case endings (the final-letter diacritic, carrying grammatical case and mood), including or excluding letters that carry no diacritic, and with or without numbers and punctuation. Scores across papers are therefore not directly comparable. — [Sadeed tables](https://arxiv.org/html/2504.21635v2); [Fine-Tashkeel](https://arxiv.org/pdf/2303.14588)

**Sadeed (2025): the most complete recent comparison, including LLMs** [full text]
- Aldallal, Chrouf, Hennara, Hamed, Hreden & AlModhayan (Misraj AI), "Sadeed: Advancing Arabic Diacritization Through Small Language Model," arXiv:2504.21635 v2 (revised 21 Aug 2025; no peer-reviewed venue named). Sadeed is a fine-tuned decoder-only model built on Kuwain 1.5B. — [arXiv](https://arxiv.org/html/2504.21635v2); [code](https://github.com/misraj-ai/Sadeed)
- New benchmark, SadeedDiac-25: 1,200 paragraphs of 40–50 words each, balanced between Classical Arabic and MSA, with expert-reviewed diacritization across domains (sports, politics, religion, culinary arts, etc.). — [arXiv abstract](https://arxiv.org/abs/2504.21635)
- **Table 8, SadeedDiac-25** (DER / WER; "Hallucinations" has no unit defined in the paper):

  | Model | With case endings | Without case endings | Hallucinations |
  |---|---|---|---|
  | Claude-3-7-Sonnet-Latest | 1.3941 / 4.6718 | 0.7693 / 2.3098 | 0.821 |
  | GPT-4 | 3.8645 / 5.2719 | 3.8645 / 10.9274 | 1.0242 |
  | gemini-flash-2.0 | 3.1926 / 7.9942 | 2.3783 / 5.5044 | 1.1713 |
  | Sadeed | 7.2915 / 13.7425 | 5.2625 / 9.9245 | 7.1946 |
  | aya-23-8B | 25.6274 / 47.4908 | 19.7584 / 40.2478 | 5.7793 |
  | ALLaM-7B-Instruct | 50.3586 / 70.3369 | 39.4100 / 67.0920 | 36.5092 |
  | Yehia-7B | 50.8801 / 70.2323 | 39.7677 / 67.1520 | 43.1113 |
  | jais-13B | 78.6820 / 99.7541 | 60.7271 / 99.5702 | 61.0803 |
  | gemma-2-9b | 78.8560 / 99.7928 | 60.9188 / 99.5895 | 86.8771 |
  | SILMA-9B-Instruct-v1.0 | 78.6567 / 99.7367 | 60.7106 / 99.5586 | 93.6515 |

  - **Anomaly in the GPT-4 row:** DER is identical with and without case endings (3.8645), and WER roughly *doubles* when case endings are excluded (5.2719 → 10.9274). Every other row drops. Reported as given; cause not stated.
  - The paper says Sadeed achieves "competitive results compared to proprietary large language models." On the authors' own new benchmark, Sadeed (7.29 / 13.74 with case endings) is far behind Claude 3.7 Sonnet (1.39 / 4.67), GPT-4 and Gemini Flash 2.0.
  - The authors report that raw LLM output often has missing, altered or inserted words, and they used Needleman-Wunsch alignment to score it. Hallucination accounts for about 7.19 of Sadeed's 9.92 WER points, which the authors call a major limitation.
  - The GitHub README's "2.4% WER / 1.2% DER" does not match any row in the paper's tables. Use only table values.
- **Table 6, Fadel Tashkeela benchmark** (DER / WER, with case endings, including letters with no diacritic). D3 1.83 / 5.34; SUKOUN 1.16 / 3.34; PTCAD 1.1 / 4.19; Fadel 1.78 / 5.38; Sadeed on the original Fadel test set 1.6814 / 4.4914; Sadeed on the corrected Fadel test set 1.2386 / 2.9375. Without case endings: SUKOUN 0.96 / 1.96; Sadeed (corrected) 0.7632 / 1.7376.
  - **Contamination caveat for every Fadel number:** per Table 4, 34.6% of Fadel test samples appear identically in the Abbad training set; per Table 5, 1.25% of Fadel training samples match the Abbad test set.
  - Fadel also handles *iltiqāʾ as-sākinayn* (the junction of two vowelless consonants) inconsistently; the authors released a corrected test set.
- **Table 7, WikiNews (MSA news)** (DER / WER, including letters with no diacritic):
  - With case endings: 2SDiac 11.6 / 33.2; CATT 5.963 / 20.060; FRRNN 3.7 / 6.0; Sadeed 5.2464 / 14.6352.
  - Without case endings: 2SDiac 9.9 / 22.7; CATT 3.631 / 11.310; FRRNN 0.9 / 2.9; Sadeed 3.1107 / 8.4400.
- Benchmark problems found by the Sadeed authors:
  - CATT test set: punctuation removed entirely. An expert review of 30% of it found ambiguous, partial, erroneous and misplaced diacritization.
  - WikiNews: news-only, with named entities inconsistently diacritized (often defaulting to *sukūn* on final letters).
  - Abbad Tashkeela: sentence truncation breaks context.

**Other 2023–2026 systems and LLM evaluations**
- Skiredj et al. (2024), PTCAD, arXiv:2401.04848. A token-classification approach that "achieves a 20% reduction in WER compared to the state-of-the-art methods." On the Fadel benchmark, "GPT-4 exhibited lower performance levels, with a DER of 20% and a WER of 30%." [snippet quoting the paper; the GPT-4 prompt setup was not checked] — [arXiv](https://arxiv.org/pdf/2401.04848)
- Alasmary et al. (2024), "CATT: Character-based Arabic Tashkeel Transformer," *Proceedings of the Second Arabic Natural Language Processing Conference (ArabicNLP 2024)*, pp. 250–257 (arXiv:2407.03236). Encoder-only and encoder-decoder transformers initialized from a character-based BERT, evaluated against 11 commercial and open-source models on WikiNews and the authors' CATT set. The best model cuts DER relative to the other systems by 30.83% (WikiNews) and 35.21% (CATT), and "outperforms GPT-4-turbo on CATT dataset by a relative DER of 9.36%." Absolute figures were not retrieved from the paper; Sadeed's Table 7 gives CATT on WikiNews as above. [snippet] — [ACL Anthology](https://aclanthology.org/2024.arabicnlp-1.21); [arXiv](https://arxiv.org/abs/2407.03236v3)
- Al-Rfooh, Abandah & Al-Rfou (2023), "Fine-Tashkeel: Finetuning Byte-Level Models for Accurate Arabic Text Diacritization," arXiv:2303.14588. Fine-tunes ByT5 and reports WER reduced "by 40%" over prior work. The Hugging Face model card lists DER 0.95 and WER 2.49 (not confirmed against the paper's own table). Trained on Tashkeela, which is mostly Classical Arabic; the model card says it targets Classical Arabic. [snippet + model card] — [arXiv](https://arxiv.org/abs/2303.14588v1); [model card](https://huggingface.co/basharalrfooh/Fine-Tashkeel)
- ElNokrashy & AlKhamissi (2024), CCPD, full diacritization on the Tashkeela test set (DER / WER %): TD2 (MV, hard) 2.44 / 7.68; D2 (SP, hard) 2.00 / 6.42; AlKhamissi et al. 2020 D2 1.85 / 5.53; Fadel et al. 2019 "big" (extra training data) 1.60 / 5.08; Barqawi 2017 3.58 / 11.19. [full text] — [arXiv](https://arxiv.org/html/2401.08919v3)
- Taqyim (2023), "Evaluating Arabic NLP Tasks Using ChatGPT Models," arXiv:2306.16322. Reports ChatGPT DER and WER on WikiNews, with and without case endings and unmarked characters, against a prior state-of-the-art system. Numbers not retrieved. [snippet] — [arXiv](https://arxiv.org/pdf/2306.16322)
- "Take the Hint: Improving Arabic Diacritization with Partially-Diacritized Text" (2SDiac), arXiv:2306.03557 (2023). A model that accepts partial diacritics as hints; its WikiNews scores are in Sadeed's Table 7 above. [not fetched] — [arXiv](https://arxiv.org/pdf/2306.03557)
- Toyin et al. (2026), "Are LLMs Good Text Diacritizers? An Arabic and Yoruba Case Study," *Proceedings of the Fifteenth Language Resources and Evaluation Conference (LREC 2026)*, pp. 580–589; introduces the MultiDiac dataset of samples with a range of diacritic ambiguities. [not fetched; no numbers] — [ACL Anthology](https://aclanthology.org/2026.lrec-1.40/)
- Mohamed et al. (2025), "Advancing Arabic Diacritization: Improved Datasets, Benchmarking, and State-of-the-Art Models," *Proceedings of EMNLP 2025*, pp. 16707–16719. Introduces WikiNews-2024, a recent benchmark reviewed by expert linguists, plus a multi-reference version of the 2014 WikiNews set. [not fetched; no numbers] — [ACL Anthology PDF](https://aclanthology.org/anthology-files/pdf/emnlp/2025.emnlp-main.846.pdf)
- "Improving Arabic Diacritization by Learning to Diacritize and Translate," arXiv:2109.14150 (2021): joint diacritization and translation training. [not fetched] — [arXiv](https://arxiv.org/pdf/2109.14150)

### Inferences
- **Expected error rates for Orchard.** On contemporary MSA prose (news, essays), even the best specialized systems get roughly 1 word in 7 to 1 word in 17 wrong when case endings are included: WER 6.0–14.6 among the stronger WikiNews systems, with FRRNN an outlier at 6.0. Dropping case endings cuts WER by roughly a third to a half.
- **Case endings.** Since case endings account for about half of word errors (WER with vs. without case endings: CATT 20.06 → 11.31, FRRNN 6.0 → 2.9, Sadeed 14.64 → 8.44, 2SDiac 33.2 → 22.7) and contribute least to word identity, Orchard can default to marking stem (lexical) vowels and leave final case vowels unmarked unless the model is confident.
- **LLMs are usable only with guards.**
  - Frontier models can be strong: on SadeedDiac-25, Claude 3.7 Sonnet beat the only specialized system tested (Sadeed) and had the lowest DER and WER of every model in that table. But results swing from 1.39 to 20% DER across models and papers, and small open models fail outright.
  - LLM output must be validated. Strip the marks, compare the base letters to the source, and reject or realign any changed word, since LLMs alter words.
  - An agreement check (two models, or a context vs. isolation run as in CCPD) gives both a confidence signal and the CCPD partial-marking criterion at once.
- **Errors fall on the words Orchard marks.** Partial marking concentrates the system on homographs, exactly where diacritizers are least reliable. Aggregate WER therefore understates the error rate on the marked words. This was not measured anywhere found.

### Gaps
- No independent 2025–2026 evaluation of current frontier models (later Claude, GPT and Gemini versions) on WikiNews-2024 or SadeedDiac-25 was retrieved. The Claude 3.7 result comes from one benchmark built by a vendor of a competing model.
- No error rates specific to essay or opinion prose were found; WikiNews (news) is the closest proxy.
- No paper found reports DER/WER restricted to homographs or to the words a partial diacritizer selects; the CCPD P-DER is the closest.
- CATT's absolute DER/WER on its own benchmark, the numbers in Taqyim, MultiDiac (LREC 2026) and WikiNews-2024 (EMNLP 2025) were not retrieved.

## 3. Aids for bilingual readers moving between Arabic and English (glosses, side-by-side text, code-switching)

### Takeaway
General L2 research favours glosses in the reader's first language for learning vocabulary while reading. A meta-regression of 42 studies found L1 glosses beat L2 glosses and multiple-choice glosses worked best. Arabic-specific evidence is limited to small Saudi EFL studies, in which Arabic (L1) glosses on English text produced higher scores than English glosses. No study was found on glosses, side-by-side text or bilingual explanations for heritage speakers of Arabic.

### Cited Findings
- Yanagisawa, Webb & Uchihara (2020), "How do different forms of glossing contribute to L2 vocabulary learning from reading? A meta-regression analysis," *Studies in Second Language Acquisition* (online 14 Jan 2020). [abstract via snippets; a direct fetch timed out; volume and issue not verified] — [Cambridge](https://cambridge.org/core/journals/studies-in-second-language-acquisition/article/how-do-different-forms-of-glossing-contribute-to-l2-vocabulary-learning-from-reading/38124150D59DF3039EE1FF5AE88FE922)
  - Pooled 359 effect sizes from 42 studies (N = 3802).
  - "L1 glosses yielded greater learning than L2 glosses."
  - Multiple-choice glosses were the most effective; in-text glosses and glossaries the least.
  - No interaction between gloss language and proficiency, and no significant difference among modes (textual, pictorial, auditory).
  - Gains were moderated by test format, text comprehension and proficiency.
  - Note: one search summary read "no interaction" as "no language effect". The abstract's main effect favours L1; only the interaction with proficiency was null.
- Michigan State University dissertation: the comparative effects of L1 and L2 glosses "were primarily moderated by gloss reading time and target word frequency." [snippet; author and year not confirmed] — [MSU](https://d.lib.msu.edu/etd/51254/FULL_TEXT/view)
- Saudi EFL study (2018), *English Language Teaching* 11(3): 153. 124 university students randomly split into an L1 (Arabic) gloss group and an L2 (English) gloss group; "the group with L1 glosses has produced relatively higher marks than the one with L2 glosses." [snippet] — [IDEAS/RePEc](https://ideas.repec.org/a/ibn/eltjnl/v11y2018i3p153.html)
- Esmail, Bar & Dershowitz (2022): partial diacritization of Arabic improves machine-translation quality over no diacritics or random diacritics. This is relevant if Orchard generates English glosses by translation. [abstract] — [ACL Anthology](https://aclanthology.org/2022.cl-4.20/)
- Heritage learners: the work found concerns translanguaging, not reading aids. [snippet; findings not retrieved]
  - A University of Arizona study of heritage and non-heritage students' perceptions of translanguaging in an Arabic literature course. — [Arizona](https://journals.librarypublishing.arizona.edu/cms/article/6474/galley/6016/view)
  - An MSU dissertation on translanguaging practices and the social identity of heritage learners in an Arabic classroom. — [MSU](https://d.lib.msu.edu/etd/51602/OBJ/download)
- Al Midhwah & Alhawary (2020): English-L1 learners of Arabic gain speed, accuracy and comprehension from vowels (section 1). Diacritics are themselves a reading aid for this group. — [DOI](https://doi.org/10.1111/modl.12642)

### Inferences
- **Gloss language.** Gloss in the reader's stronger language: English glosses on Arabic text for heritage and L2 readers whose stronger reading language is English, Arabic glosses on English text for Arabic-dominant readers. This follows the L1 > L2 gloss result, extrapolated to heritage speakers, which no study tests.
- **Gloss form.** Glosses shown on demand at the word fit the meta-analysis better than a glossary or a block of in-text explanation, both of which ranked lowest. If Orchard wants learning rather than only comprehension, a light retrieval step (choose the meaning) is the strongest form found.
- **Gloss mode.** Mode (text vs. picture vs. audio) did not matter in the meta-analysis. An audio pronunciation button is therefore optional for vocabulary learning, though it may matter for heritage speakers whose oral Arabic outstrips their reading. That is an inference, not tested.

### Gaps
- No study was found on glosses, diacritics or translation aids for **heritage speakers of Arabic** specifically.
- No study was found on **side-by-side (parallel) Arabic–English text**, or on **code-switched explanations** (an AI or teacher explaining Arabic text in mixed Arabic and English), for reading comprehension.
- Search results also mentioned other studies whose sources could not be pinned to a specific URL, so they are left out:
  - Kim, Lee & Lee (2020), "The Relative Effects of L1 and L2 Glosses on L2 Learning: A Meta-Analysis"; venue and findings not verified.
  - A four-group study (L1 Arabic, L2 English, combined, no gloss) in which 93.03% preferred glossed texts and learners preferred combined glosses.
  - A 2021 translanguaging study giving Arabic glosses for key terms.
  - A study of English–Arabic dual-language learners.
- No evidence was found on Arabic speakers reading English with Arabic diacritized glosses.

## 4. Arabic typography for screens with added marks or notes (right-to-left, mixed Latin and Arabic lines, line spacing with diacritics, fonts)

### Takeaway
No peer-reviewed study was found on line height or leading for diacritized Arabic on screens, on Noto Naskh specifically, or on mark collisions. The W3C Arabic & Persian Layout Requirements note is the main authoritative source. It covers how stacked marks attach and how mixed-script lines break and align, but gives no numeric leading. The small empirical base (Chahine 2012; Abubaker & Lu 2012) shows that short vowels add processing cost on screen, that complex letterforms hurt legibility, and that larger sizes help young readers.

### Cited Findings
- W3C, *Arabic & Persian Layout Requirements* (editor Richard Ishida), Group Draft Note, version of 2 October 2025. [full text, first 100k characters] — [W3C alreq](https://www.w3.org/TR/alreq/)
  - §4.2.7: when several diacritics follow one base character, "All of them should be visually attached to the same character." Fonts often define special shapes or positions for combinations.
  - §4.2.8: some fonts set short-vowel diacritics at a uniform height, others vary the height with the base letter. With shadda plus kasra, the kasra either stays below the letter or sits above it, under the shadda.
  - §3.2.1: neutral characters between Arabic and Latin text take their direction from the paragraph's base direction (Unicode Bidirectional Algorithm).
  - §7.1: when a line breaks inside mixed Arabic–Latin content, the first line is filled with the left-to-right words from the start of the phrase, in spoken order, because "it is never correct to read lines from bottom to top."
  - §7.4 ("Baselines, line height, etc."): "Arabic ascenders and descenders extend much further than those of the Latin script," so mixed-script text needs careful alignment. No numeric leading is given.
  - §4.1 flags "the size issue" in mixed texts, and notes that small screens may call for larger loop and teeth height and small descenders.
- W3C *Arabic Script Gap Analysis* (2025): tracks whether HTML, CSS, browsers and e-readers support the needed features. [snippet] — [W3C](https://www.w3.org/TR/2025/DNOTE-alreq-gap-20250402)
- Chahine (2012), Leiden PhD. On-screen eye tracking with 72 subjects found that greater complexity in word formation hurts the legibility of Arabic typefaces, and that short vowels add a cost to word processing while adding clarity. The study used dynamic Naskh, rarely seen in everyday text, and did not analyse fixation positions. [snippet] — [Leiden record](https://www.universiteitleiden.nl/en/research/research-output/humanities/reading-arabic-legibility-studies-for-the-arabic-script)
- Hermena et al. (2015): fully diacritized sentences carried a small cost "likely due to increased visual crowding." [abstract] — [White Rose](https://eprints.whiterose.ac.uk/99470/)
- Abubaker & Lu (2012), on-screen Arabic reading by children aged 9–12: font size affected speed and accuracy, 12-point was read faster than 10-point, and Verdana 14 was rated most readable, ahead of Arial. [snippet] — [Huddersfield eprint](https://eprints.hud.ac.uk/id/eprint/16427/1/The_Optimum_Font_Size_and_Type_for_Students.pdf)
- Almuhajri (Concordia, 2013): three experiments on six Arabic fonts on PDAs; methods for testing Latin fonts were hard to apply to Arabic. [snippet; URL mapping uncertain] — [CORE](https://core.ac.uk/download/211517182.pdf)
- Readex Pro (Google Material Design blog, 9 Mar 2023): a variable Naskh-influenced font with a spacing axis, presented as a legibility-oriented design case, not a study. — [Material blog](https://material.io/blog/readex-pro-legibility-arabic-type-design)

### Inferences
- **Reserve vertical space for marks.** Toggling diacritics on hard words should not reflow the paragraph. Reserving room for above- and below-base marks in the line box avoids layout shift and mark collisions between lines. This is a design inference: alreq §7.4 says Arabic needs more vertical extent than Latin but gives no number.
- **English glosses inside Arabic lines.** Isolate the Latin runs (bidi isolation with direction set per run) so punctuation and numbers do not jump (§3.2.1). Expect Latin x-height to need upsizing relative to Arabic (§4.1 "size issue").
- **Keep marks sparse.** Crowding (Hermena 2015) and the processing cost of short vowels (Chahine 2012) both argue for marking few words, which fits the section-1 conclusion.

### Gaps
- No peer-reviewed study was found on line spacing for diacritized Arabic on screens, on Noto Naskh Arabic or other specific screen fonts with marks, on collisions between marks on adjacent lines, or on interlinear or ruby-style gloss layout for Arabic.
- The remaining 38k characters of alreq (later sections) were not read; they may hold more on line height.
