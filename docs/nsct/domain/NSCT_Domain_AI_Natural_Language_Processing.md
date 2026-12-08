# NSCT Natural Language Processing: Complete Preparation Guide (BS AI Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Artificial Intelligence). It follows the HEC NSCT 2027 course outline for Natural Language Processing.

## Course Map

| # | Topic |
|---|-------|
| 1 | Introduction and history of NLP |
| 2 | Basic text processing and minimum edit distance |
| 3 | Language modelling: n-grams, smoothing and backoff |
| 4 | Spelling correction |
| 5 | POS tagging, morphology and HMMs |
| 6 | Grammars and parsing: CFGs, stochastic grammars, dependency and constituency |
| 7 | Semantics: meaning representation, semantic roles and vector models |
| 8 | Text classification, bag of words and sentiment analysis |
| 9 | Information retrieval: vector space model, precision and recall |
| 10 | Information and relation extraction, temporal representations |
| 11 | Machine translation, question answering and summarisation |
| 12 | Corpora and corpus-based methods |
| 13 | Master formula and fact sheet |

---

# 1. Introduction and History of NLP

## 1.1 The Big Idea
**Natural Language Processing (NLP)** lets computers analyse, understand and generate human language. Language is hard because it is **ambiguous** at every level:
- **Lexical:** "bank" (river or money), Urdu "sona" (gold or to sleep).
- **Syntactic:** "I saw the man with the telescope" (who has the telescope?).
- **Semantic / pragmatic:** "Can you pass the salt?" is a request, not a question about ability.
- Plus idioms, sarcasm, code-mixing (Roman Urdu + English), new slang.

## 1.2 Levels of Analysis
Phonology → **Morphology** (word structure) → **Syntax** (sentence structure) → **Semantics** (meaning) → **Pragmatics** (meaning in context) → **Discourse** (across sentences).

## 1.3 History
| Period | Approach | Examples |
|---|---|---|
| 1950s | Early machine translation; Turing test (1950); Georgetown–IBM experiment (1954) | Rule-based Russian→English |
| 1957 | Chomsky's generative grammar | Formal grammars |
| 1966 | **ALPAC report** criticises MT → funding cut | |
| 1960s–70s | Symbolic, rule-based systems | ELIZA, SHRDLU |
| 1980s–90s | **Statistical NLP**: corpora + probability | HMM taggers, IBM translation models, n-grams |
| 2000s | Machine learning (SVM, CRF), large annotated corpora | Penn Treebank |
| 2013 | **Word embeddings** | word2vec, GloVe |
| 2014–16 | Neural seq2seq + attention | Neural MT |
| 2017 onward | **Transformers**, pretrained language models | BERT, GPT, LLMs |

## 1.4 Exam Tips
- Know the levels of analysis in order.
- Rule-based → statistical → neural → pretrained Transformers.

---

# 2. Basic Text Processing and Minimum Edit Distance

## 2.1 Text Processing Pipeline
- **Tokenisation:** split into words/sub-words. Tricky cases: "can't", "U.S.A.", URLs, Urdu script without spaces between some words. Modern models use **sub-word** tokenisers (BPE, WordPiece).
- **Normalisation:** lowercasing, removing punctuation, expanding contractions.
- **Sentence segmentation:** "." can end a sentence or be part of "Dr.".
- **Stop-word removal:** drop "the", "is", "of" (for IR/classification, not for translation).
- **Stemming:** crude rule-based suffix stripping. **Porter stemmer**: "connections" → "connect", "studies" → "studi".
- **Lemmatisation:** dictionary form using morphology: "studies" → "study", "better" → "good".
- **Regular expressions** for pattern matching: `\b[0-9]{4}-[0-9]{7}\b` matches a phone number like 0300-1234567.

## 2.2 Minimum Edit Distance (Levenshtein)
The fewest **insertions, deletions and substitutions** to turn string X into string Y. Solved with **dynamic programming**:
- D[i][0] = i, D[0][j] = j
- D[i][j] = min( D[i−1][j] + 1 (delete), D[i][j−1] + 1 (insert), D[i−1][j−1] + (0 if X[i] = Y[j] else 1) (substitute) )
- Time and space **O(m·n)**. Backtrace gives the **alignment**. (Some textbooks count a substitution as 2.)

### Worked example: "intention" → "execution"
Distance = **5** with substitution cost 1 (8 with substitution cost 2).
Smaller: "cat" → "cut" = 1 (substitute a→u); "sunday" → "saturday" = 3 (insert a, insert t, substitute n→r).

## 2.3 Exam Tips
- Stemming may produce non-words; lemmatisation gives dictionary words.
- Edit distance is DP, O(mn).

---

# 3. Language Modelling: N-grams, Smoothing and Backoff

## 3.1 The Big Idea
A **language model (LM)** assigns probabilities to word sequences: P(w₁ … wₙ). Used for speech recognition, spelling correction, MT, autocomplete.

**Chain rule:** P(w₁…wₙ) = Π P(wᵢ | w₁…wᵢ₋₁). **Markov assumption:** only the last n−1 words matter.
- **Bigram:** P(wᵢ | wᵢ₋₁) = C(wᵢ₋₁ wᵢ) / C(wᵢ₋₁) (maximum likelihood estimate).
- **Trigram:** P(wᵢ | wᵢ₋₂ wᵢ₋₁).

### Worked example
Corpus: `<s> I am Sam </s>`, `<s> Sam I am </s>`, `<s> I do not like green eggs </s>`.
- P(I | <s>) = 2/3. P(am | I) = 2/3. P(Sam | am) = 1/2. P(</s> | Sam) = 1/2.
- P(<s> I am Sam </s>) = 2/3 × 2/3 × 1/2 × 1/2 ≈ **0.111**.

## 3.2 Evaluating LMs: Perplexity
**PP(W) = P(w₁…w_N)^(−1/N)**. Lower perplexity = better model. Equivalent to the weighted average branching factor.

## 3.3 Smoothing (unseen n-grams get probability > 0)
- **Laplace (add-one):** P = (C(wᵢ₋₁wᵢ) + 1) / (C(wᵢ₋₁) + V). Simple, but moves too much probability to unseen events.
- **Add-k:** add k < 1 instead.
- **Good–Turing:** re-estimate counts using the number of n-grams seen once, twice …; P(unseen) = N₁/N.
- **Kneser–Ney:** absolute discounting + a **continuation** probability (how many different contexts a word follows). Best classic method.

## 3.4 Backoff and Interpolation
- **Backoff (Katz):** use the trigram if it was seen; otherwise back off to the bigram, then unigram (with discounting so probabilities still sum to 1). **Stupid backoff** for web-scale data.
- **Interpolation:** always mix: P = λ₁P(trigram) + λ₂P(bigram) + λ₃P(unigram), Σλ = 1, λs tuned on held-out data.

## 3.5 Neural Language Models
Feed-forward and RNN LMs, then Transformer LMs (GPT) predict the next token from a dense representation of context and generalise to unseen sequences.

## 3.6 Exam Tips
- Bigram MLE = C(w₋₁ w)/C(w₋₁).
- Lower perplexity is better.
- Laplace denominator adds **V** (vocabulary size).

---

# 4. Spelling Correction

## 4.1 Types of Errors
- **Non-word errors:** "graffe" (not in the dictionary). Detect with a dictionary.
- **Real-word errors:** "I ate a peace of cake" (peace is a word). Need context (language model).

## 4.2 The Noisy Channel Model
We observe a misspelled word x and want the intended word w:
**ŵ = argmax_w P(x | w) · P(w)**
- **P(w):** language model (how common/likely the word is in context).
- **P(x | w):** **channel (error) model**, estimated from confusion matrices of insertions, deletions, substitutions, transpositions.
- Candidates are usually words within **edit distance 1 or 2** (Damerau–Levenshtein adds transposition).

### Worked example
Typo "acress". Candidates: actress, cress, caress, access, across, acres.
If P(across)·P(acress|across) and P(actress)·P(acress|actress) are the two largest, context ("versatile ___ whose") picks **actress** via a bigram LM.

## 4.3 Exam Tips
- Noisy channel = **error model × language model**.
- Real-word errors need **context**.

---

# 5. POS Tagging, Morphology and HMMs

## 5.1 Morphology
- **Morpheme:** smallest unit of meaning. "unhappiness" = un + happy + ness.
- **Inflectional** morphology changes grammatical form (walk → walked); **derivational** creates new words (happy → happiness).
- Urdu is morphologically rich (gender and number agreement: "larka acha hai / larki achi hai").
- Tools: **finite-state transducers (FSTs)** for morphological analysis.

## 5.2 Part-of-Speech (POS) Tagging
Assign a tag to each word: noun (NN), verb (VB), adjective (JJ), determiner (DT) …, often with the **Penn Treebank** tagset (45 tags).
- Ambiguity: "book" in "book a flight" (verb) vs "read a book" (noun).
- Baseline: most frequent tag for each word ≈ 90% accuracy; good taggers ≈ 97%.

## 5.3 HMM Tagger
- Hidden states = tags; observations = words.
- **Transition probabilities** P(tᵢ | tᵢ₋₁) and **emission probabilities** P(wᵢ | tᵢ), estimated from a tagged corpus.
- Best tag sequence: **t̂ = argmax Π P(wᵢ | tᵢ) P(tᵢ | tᵢ₋₁)**, found with the **Viterbi** algorithm in O(N·T²) (N words, T tags).

### Worked example
"race" after "to": compare P(VB | TO)·P(race | VB) with P(NN | TO)·P(race | NN). Because P(VB | TO) is much larger, "to race" → **VB**.

## 5.4 Other Taggers
- **Maximum Entropy (MEMM)** and **Conditional Random Fields (CRF)**: discriminative, use rich features (suffixes, capitalisation).
- **BiLSTM-CRF** and Transformer taggers today.

## 5.5 Exam Tips
- HMM tagging uses transition × emission probabilities; decode with **Viterbi**.
- Penn Treebank tagset; ~97% state of the art.

---

# 6. Grammars and Parsing

## 6.1 Context-Free Grammars (CFG)
A CFG has non-terminals (S, NP, VP), terminals (words), rules (S → NP VP) and a start symbol.
```
S  → NP VP          NP → Det N | NP PP | Pronoun
VP → V NP | VP PP   PP → P NP
```
- A **parse tree** shows how a sentence is derived. **Constituency** = phrase-structure tree.
- **Structural ambiguity:** "I shot an elephant in my pajamas" has two trees (PP attaches to VP or NP).
- **Chomsky Normal Form (CNF):** every rule is A → B C or A → word. Needed by CKY.

## 6.2 Parsing Algorithms
| Algorithm | Strategy | Complexity | Notes |
|---|---|---|---|
| Top-down (recursive descent) | Expand from S down to words | Exponential worst case | Loops on left recursion |
| Bottom-up (shift–reduce) | Combine words up to S | | Used in LR parsers |
| **CKY (CYK)** | Bottom-up **dynamic programming** on a triangular table | **O(n³·|G|)** | Grammar must be in CNF |
| **Earley** | Top-down DP with a chart | O(n³), O(n²) for unambiguous | Any CFG |

## 6.3 Deterministic vs Stochastic Grammars
- A **deterministic (plain) CFG** says only whether a sentence is grammatical and lists all parses; it cannot rank ambiguous parses.
- A **Probabilistic CFG (PCFG)** attaches a probability to each rule (probabilities for the same left side sum to 1). P(tree) = product of its rule probabilities. Choose the most probable tree with **probabilistic CKY**.
- PCFG weaknesses: independence assumptions, poor lexical sensitivity → **lexicalised PCFGs** add head words.

### Worked example
Rules: VP → V NP (0.6), VP → VP PP (0.4), NP → NP PP (0.3), NP → Det N (0.7). For "saw the man with the telescope", compare the product of probabilities for the VP-attachment tree vs the NP-attachment tree and pick the larger.

## 6.4 Dependency Grammar
- Shows **head → dependent** relations between words (nsubj, dobj, amod) instead of phrases.
- "Ali reads books": reads → Ali (nsubj), reads → books (dobj).
- Good for free word-order languages (Urdu). **Transition-based** (arc-standard) and **graph-based** parsers. Universal Dependencies treebanks.

## 6.5 Exam Tips
- CKY needs CNF and is O(n³).
- PCFG ranks parses; plain CFG cannot.
- Dependency = head–dependent arcs; constituency = phrase tree.

---

# 7. Semantics: Meaning Representation, Semantic Roles and Vector Models

## 7.1 Representing Meaning
- **First-order logic:** "Every student owns a laptop" → ∀x Student(x) → ∃y Laptop(y) ∧ Owns(x, y).
- **Lexical semantics:** word senses, synonyms, antonyms, **hypernyms** (fruit is a hypernym of mango). **WordNet** organises words into synsets.
- **Word sense disambiguation (WSD):** choose the right sense from context (Lesk algorithm: overlap of dictionary definitions).

## 7.2 Semantic Roles
**Semantic role labelling (SRL)** finds "who did what to whom, when, where":
- "Ayesha sent the parcel to Karachi yesterday": **Agent** = Ayesha, **Theme** = the parcel, **Goal/Destination** = Karachi, **Time** = yesterday.
- Resources: **PropBank** (Arg0, Arg1 …), **FrameNet** (frames such as Commerce_buy with roles Buyer, Seller, Goods).

## 7.3 Vector Semantics
**Distributional hypothesis:** "You shall know a word by the company it keeps" (Firth).
- **Term–document** and **word–context** co-occurrence matrices; weight with **TF-IDF** or **PPMI** (positive pointwise mutual information: PMI = log₂ P(w, c)/(P(w)P(c))).
- **Cosine similarity:** cos(a, b) = a·b / (‖a‖‖b‖) (1 = same direction, 0 = unrelated).
- **Dense embeddings:** word2vec (skip-gram, CBOW), GloVe, fastText (sub-word, handles rare words). Analogy: king − man + woman ≈ queen.
- **Contextual embeddings:** ELMo, BERT give different vectors for "bank" in different sentences.

### Worked example: cosine
a = (1, 2, 0), b = (2, 1, 1). a·b = 4; ‖a‖ = √5 ≈ 2.236; ‖b‖ = √6 ≈ 2.449. cos ≈ 4 / 5.477 ≈ **0.73**.

## 7.4 Exam Tips
- Distributional hypothesis → vector semantics.
- SRL roles: Agent, Theme, Goal…
- Cosine similarity ignores vector length.

---

# 8. Text Classification, Bag of Words and Sentiment Analysis

## 8.1 Text Classification and Categorisation
Assign a document to one or more categories: spam detection, topic labelling (sports/politics), language identification, author attribution.

## 8.2 Bag-of-Words (BoW) Model
- Represent a document by word **counts** (or presence), ignoring order.
- Vocabulary of size V → sparse vectors of length V. Add **bigrams** to capture some order ("not good").
- Weight with **TF-IDF**: tf × log(N/df).

## 8.3 Classifiers
- **Multinomial Naive Bayes:** P(c | d) ∝ P(c) Π P(w | c), with Laplace smoothing. Strong baseline for text.
- **Logistic regression / SVM** on BoW or TF-IDF features.
- **Neural:** CNN/LSTM over embeddings, fine-tuned **BERT**.

### Worked example (Naive Bayes)
Training: positive docs contain "great" 3 times out of 10 words; negative docs 1 time out of 10 words; V = 6; priors equal.
P(great | +) = (3 + 1)/(10 + 6) = 0.25; P(great | −) = (1 + 1)/(10 + 6) = 0.125 → a review with "great" leans **positive**.

## 8.4 Sentiment Analysis
- Polarity (positive/negative/neutral), intensity, or **aspect-based** ("battery is great but camera is poor").
- **Lexicon-based:** sum scores from sentiment dictionaries (VADER, SentiWordNet); handle negation ("not good") and intensifiers ("very").
- **Machine learning:** classifiers trained on labelled reviews.
- Hard cases: sarcasm, domain shift ("unpredictable" is good for a movie, bad for a car), Roman Urdu.

## 8.5 Evaluation
Precision, recall, F1; **macro-average** (average per class) vs **micro-average** (pool all decisions).

## 8.6 Exam Tips
- BoW ignores word order.
- Negation handling matters in sentiment.
- Macro-F1 treats rare classes equally.

---

# 9. Information Retrieval: Vector Space Model, Precision and Recall

## 9.1 The Big Idea
**Information retrieval (IR)** finds documents relevant to a query from a large collection (search engines, library catalogues).

## 9.2 Indexing
- **Inverted index:** for each term, the list (**postings**) of documents containing it, often with positions.
- Boolean retrieval: intersect postings for AND, union for OR.

## 9.3 Vector Space Model
- Documents and queries are **TF-IDF vectors**; rank by **cosine similarity**.
- **TF:** often 1 + log(tf). **IDF:** log(N / df). Rare terms get higher weight.

### Worked example
N = 1,000,000 documents; "nsct" appears in 1,000 → IDF = log₁₀(1000) = **3**; "the" appears in all → IDF = log₁₀(1) = **0**.

- **BM25:** a probabilistic ranking function with term-frequency saturation and length normalisation; standard in search engines.
- **Relevance feedback (Rocchio):** move the query vector towards relevant documents and away from non-relevant ones.

## 9.4 Evaluation
- **Precision** = relevant retrieved / retrieved. **Recall** = relevant retrieved / all relevant.
- **F-measure**, **Precision@k**, **Mean Average Precision (MAP)**, **NDCG** for graded relevance.

### Worked example
A query has 20 relevant documents. The system returns 10 documents, 6 of them relevant. Precision = 6/10 = **0.6**; Recall = 6/20 = **0.3**.

## 9.5 Exam Tips
- IDF of a word in every document = 0.
- Inverted index maps term → documents.
- Precision vs recall trade-off as more results are returned.

---

# 10. Information and Relation Extraction, Temporal Representations

## 10.1 Information Extraction (IE)
Turn unstructured text into structured data.
- **Named Entity Recognition (NER):** PERSON, ORGANISATION, LOCATION, DATE, MONEY. Usually **BIO tagging**: B-PER, I-PER, O. "Imran Khan visited Lahore" → Imran/B-PER Khan/I-PER visited/O Lahore/B-LOC.
- Models: CRF, BiLSTM-CRF, fine-tuned BERT.

## 10.2 Relation Extraction
Find relations between entities: (HEC, located_in, Islamabad), (Ali, works_for, Arbisoft).
- **Pattern-based:** hand-written lexico-syntactic patterns (Hearst patterns: "X such as Y" → Y is-a X).
- **Supervised:** classify entity pairs using features from **dependency paths** and **constituency** trees (the shortest dependency path between two entities is a strong feature).
- **Bootstrapping / semi-supervised:** start with seed pairs, learn patterns, find new pairs.
- **Distant supervision:** use a knowledge base (Wikidata) to label sentences automatically (noisy).

## 10.3 Event and Temporal Representation
- Detect **events** and their arguments, and **temporal expressions** ("next Monday", "2 December 2026").
- **Normalisation** maps expressions to calendar values (TIMEX3 in the **TimeML** standard).
- **Temporal relations** between events: before, after, during, overlaps (based on Allen's interval algebra).
- Example: "The NSCT was held after the semester ended" → NSCT AFTER semester_end.

## 10.4 Exam Tips
- BIO tagging for NER.
- Dependency paths are key features for relation extraction.
- TimeML / TIMEX3 for time expressions.

---

# 11. Machine Translation, Question Answering and Summarisation

## 11.1 Machine Translation (Language Translation)
| Approach | Idea | Weakness |
|---|---|---|
| Rule-based | Dictionaries + transfer rules | Expensive, brittle |
| Statistical (SMT) | **Noisy channel**: ê = argmax P(f | e) P(e); IBM models learn word alignments; phrase-based SMT | Fluency, long-range reordering |
| **Neural (NMT)** | Encoder–decoder (seq2seq) with **attention**, now Transformers | Needs large parallel corpora; hallucinations |

- **Evaluation:** **BLEU** = modified n-gram precision against reference translations with a **brevity penalty**; also human judgement, chrF, COMET.
- Low-resource languages (Pashto, Sindhi) benefit from multilingual models and transfer.

## 11.2 Question Answering (QA)
- **IR-based (open-domain):** retrieve passages, then **extract** an answer span (reading comprehension, e.g. SQuAD).
- **Knowledge-based:** map the question to a query over a knowledge base (SPARQL).
- **Generative:** an LLM writes the answer; **retrieval-augmented generation (RAG)** grounds it in retrieved documents.
- Question types: factoid ("Who chairs the NSCT committee?"), list, definition, yes/no.

## 11.3 Text Summarisation
- **Extractive:** select important sentences (TextRank, position, TF-IDF scores).
- **Abstractive:** generate new sentences (seq2seq, Transformers such as BART, T5).
- Single- vs multi-document. **Evaluation: ROUGE** (recall-oriented n-gram overlap with reference summaries).

## 11.4 Exam Tips
- BLEU (precision, translation) vs ROUGE (recall, summarisation).
- Extractive copies sentences; abstractive rewrites.
- SMT noisy channel: translation model × language model.

---

# 12. Corpora and Corpus-Based Methods

## 12.1 Why Corpora?
A **corpus** is a large, structured collection of text (often annotated) used to train and **evaluate** NLP systems. Standard corpora make results **comparable and reproducible**, provide realistic frequency data, and supply gold-standard annotation.

## 12.2 Examples
| Corpus | Contents | Task |
|---|---|---|
| **Brown Corpus** | 1M words of American English, 15 genres, POS-tagged | Tagging, LM |
| **Penn Treebank** | WSJ text with POS tags and parse trees | Tagging, parsing |
| **WordNet** | Lexical database of synsets | Lexical semantics, WSD |
| **PropBank / FrameNet** | Semantic role annotations | SRL |
| **CoNLL-2003** | News with NER tags | NER |
| **SQuAD** | Questions + Wikipedia answer spans | QA |
| **Europarl, WMT** | Parallel sentences | Machine translation |
| **IMDb, SST** | Movie reviews with sentiment | Sentiment analysis |
| **Universal Dependencies** | Dependency treebanks in 100+ languages (including Urdu) | Dependency parsing |
| Common Crawl | Web text | Pretraining LLMs |

## 12.3 Corpus-Based Methods
- Count statistics: **Zipf's law** (frequency ∝ 1/rank), collocations (strong tea, not powerful tea) using PMI.
- **Annotation quality:** inter-annotator agreement measured by **Cohen's kappa**.
- Split into train/dev/test; avoid test contamination.
- Issues: bias in corpora, domain mismatch, licensing and privacy.

## 12.4 Exam Tips
- Penn Treebank → tagging/parsing; WordNet → word senses; SQuAD → QA.
- Zipf's law: a few words are very frequent, most are rare.

---

# 13. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|---|---|
| Levels | Morphology → syntax → semantics → pragmatics → discourse |
| Edit distance | D[i][j] = min(del + 1, ins + 1, sub + 0/1); O(mn) |
| Bigram | P(w|w₋₁) = C(w₋₁w)/C(w₋₁) |
| Perplexity | PP = P(W)^(−1/N); lower is better |
| Laplace | (C + 1)/(C(w₋₁) + V) |
| Backoff / interpolation | Katz backoff; λ₁P₃ + λ₂P₂ + λ₃P₁ |
| Noisy channel | ŵ = argmax P(x|w)P(w) |
| HMM tagger | argmax ΠP(w|t)P(t|t₋₁); Viterbi O(NT²) |
| Parsing | CKY needs CNF, O(n³); PCFG: P(tree) = Π rule probs |
| Semantics | Cosine = a·b/(‖a‖‖b‖); PMI = log P(w,c)/(P(w)P(c)) |
| BoW / TF-IDF | tf × log(N/df) |
| IR metrics | Precision, recall, P@k, MAP, NDCG |
| NER | BIO tags |
| MT | SMT noisy channel; NMT encoder–decoder + attention; BLEU |
| Summarisation | Extractive vs abstractive; ROUGE |
| Corpora | Brown, Penn Treebank, WordNet, SQuAD, UD; Cohen's kappa |
