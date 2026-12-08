# NSCT Theory of Automata & Formal Languages: Complete Preparation Guide (BS CS Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Computer Science). It follows the HEC NSCT 2027 course outline for Theory of Automata & Formal Languages.

## Course Map

| # | Topic |
|---|-------|
| 1 | Language definitions and preliminaries |
| 2 | Regular expressions and regular languages |
| 3 | Finite automata: DFA, NFA, conversions and minimisation |
| 4 | Pumping lemma and non-regular languages |
| 5 | Context-free grammars, derivations, trees and ambiguity |
| 6 | Simplifying CFGs and normal forms (CNF, GNF), CYK parsing |
| 7 | Pushdown automata |
| 8 | Context-sensitive languages and the Chomsky hierarchy |
| 9 | Turing machines, variations and the Post machine |
| 10 | TM encoding, the universal Turing machine and decidability |
| 11 | Master formula and fact sheet |

---

# 1. Language Definitions and Preliminaries

## 1.1 The Big Idea
Automata theory asks: **what can a machine compute, and with how much memory?** We model problems as **languages** (sets of strings) and machines as **recognisers** that accept or reject strings.

## 1.2 Basic Definitions
- **Alphabet Σ:** a finite set of symbols, e.g. Σ = {a, b} or {0, 1}.
- **String (word):** a finite sequence of symbols. **Length** |w|. **Empty string** ε (or Λ), |ε| = 0.
- **Σ*** (Kleene star): all strings over Σ including ε. **Σ⁺** = Σ* − {ε}.
- **Language:** any subset of Σ*. Can be finite or infinite. ∅ (no strings) ≠ {ε} (one string, the empty one).
- **Concatenation** xy; **reverse** wᴿ; **palindrome** w = wᴿ.
- **Prefix / suffix / substring**: for "abc", prefixes are ε, a, ab, abc.

## 1.3 Operations on Languages
- Union L₁ ∪ L₂, intersection, complement, **concatenation** L₁L₂ = {xy | x ∈ L₁, y ∈ L₂}.
- **Kleene star** L* = {ε} ∪ L ∪ LL ∪ LLL …
- Example: L = {a, bb} → L² = {aa, abb, bba, bbbb}.

## 1.4 Counting Facts
- Number of strings of length n over Σ with |Σ| = k is **kⁿ**. Over {0,1}, length 3 → 8 strings.
- Number of strings of length ≤ n: (kⁿ⁺¹ − 1)/(k − 1).

## 1.5 Proof Techniques
- **Induction** (on string length), **contradiction** (used in pumping lemma proofs), **construction** (build an automaton), **pigeonhole principle** (a DFA with n states reading n symbols repeats a state).

## 1.6 Exam Tips
- ∅ has 0 strings; {ε} has 1 string.
- Σ* is infinite (countable) for any non-empty Σ.

---

# 2. Regular Expressions and Regular Languages

## 2.1 Regular Expressions (RE)
Built from: ∅, ε, single symbols a, and operations **union (+ or |)**, **concatenation**, **Kleene star (*)**. Precedence: star > concatenation > union.

| RE | Language |
|---|---|
| a* | ε, a, aa, aaa, … |
| (a + b)* | All strings over {a, b} |
| a(a + b)* | Strings starting with a |
| (a + b)*abb | Strings ending in abb |
| (a + b)*aa(a + b)* | Strings containing aa |
| ((a + b)(a + b))* | Strings of even length |
| b*(ab*ab*)* | Strings with an even number of a's |
| (0 + 1)*1(0 + 1)(0 + 1) | Third symbol from the end is 1 |

## 2.2 Useful Identities
- ε* = ε; ∅* = ε; (R*)* = R*; R + R = R; Rε = R; R∅ = ∅; (R + S)* = (R*S*)*.

## 2.3 Regular Languages
A language is **regular** if some RE describes it, equivalently if some **finite automaton** accepts it (**Kleene's theorem**).
- Closed under **union, intersection, complement, concatenation, star, reverse, difference, homomorphism**.
- Every **finite** language is regular.

## 2.4 Exam Tips
- Read REs carefully: (a + b)*a(a + b)* = "contains at least one a".
- Regular languages are closed under complement and intersection; CFLs are not.

---

# 3. Finite Automata: DFA, NFA, Conversions and Minimisation

## 3.1 DFA
A **Deterministic Finite Automaton** M = (Q, Σ, δ, q₀, F): states, alphabet, transition function δ: Q × Σ → Q, start state, accepting states. Exactly **one** move per state per symbol. Accepts if the run ends in F.

### Worked example: binary strings with an even number of 1s
States q₀ (even, accepting), q₁ (odd). δ(q₀,0)=q₀, δ(q₀,1)=q₁, δ(q₁,0)=q₁, δ(q₁,1)=q₀.
"1011" → q₀ →1 q₁ →0 q₁ →1 q₀ →1 q₁ → **reject** (three 1s).

### Worked example: binary numbers divisible by 3
States = remainder 0, 1, 2. Reading bit b from remainder r gives (2r + b) mod 3. Start and accept at 0.
"110" (6): 0 →1→ 1 →1→ 0 →0→ 0 → **accept**.

## 3.2 NFA and ε-NFA
- **NFA:** δ: Q × Σ → set of states (0, 1 or many moves). Accepts if **any** path ends in F.
- **ε-NFA:** also allows moves on ε (no input). **ε-closure(q)** = all states reachable by ε-moves.
- NFAs, ε-NFAs and DFAs accept **exactly the same** class of languages (regular).

## 3.3 Conversions
- **RE → ε-NFA:** **Thompson's construction** (small NFAs for each operator, glued with ε-moves).
- **NFA → DFA:** **subset construction**: each DFA state is a set of NFA states; a DFA can need up to **2ⁿ** states for an n-state NFA.
- **DFA → RE:** state elimination or Arden's theorem (R = Q + RP → R = QP*).

### Worked example: subset construction
NFA for strings ending in "01": states A (start), B, C (accept); A –0→ {A, B}, A –1→ {A}, B –1→ {C}.
- {A} –0→ {A,B}, {A} –1→ {A}
- {A,B} –0→ {A,B}, {A,B} –1→ {A,C}
- {A,C} –0→ {A,B}, {A,C} –1→ {A}
DFA states {A}, {A,B}, {A,C}; accepting = {A,C}. Three states.

## 3.4 Minimisation
- Remove unreachable states, then merge **equivalent** (indistinguishable) states with the **table-filling (Myhill–Nerode)** method or partition refinement: start with {F, Q − F}, split groups whose members go to different groups on some symbol.
- The minimal DFA is **unique** (up to renaming).
- **Myhill–Nerode theorem:** L is regular iff it has finitely many equivalence classes; the number of classes = number of states in the minimal DFA.

## 3.5 Moore and Mealy Machines (transducers)
- **Moore:** output depends on the **state**. **Mealy:** output depends on **state and input**. They are equivalent in power (a Moore machine may need more states).

## 3.6 Exam Tips
- DFA: one move per symbol; NFA: any number. Same power.
- NFA → DFA worst case 2ⁿ states.
- Minimal DFA is unique.

---

# 4. Pumping Lemma and Non-Regular Languages

## 4.1 Pumping Lemma for Regular Languages
If L is regular, there is a constant **p** (pumping length) such that every w ∈ L with |w| ≥ p can be split **w = xyz** with:
1. **|xy| ≤ p**
2. **|y| ≥ 1**
3. **xyⁱz ∈ L for all i ≥ 0**

It is used to prove a language is **not** regular (by contradiction). It cannot prove a language **is** regular.

## 4.2 Classic Proof: L = {aⁿbⁿ | n ≥ 0} is not regular
1. Assume L is regular with pumping length p.
2. Choose w = aᵖbᵖ ∈ L, |w| ≥ p.
3. Since |xy| ≤ p, y consists only of a's: y = aᵏ, k ≥ 1.
4. Pump i = 2: xy²z = aᵖ⁺ᵏbᵖ ∉ L (more a's than b's). Contradiction → **not regular**.

Intuition: a DFA has finite memory and cannot count an unbounded number of a's.

## 4.3 Other Non-Regular Languages
- {ww | w ∈ {a,b}*}, palindromes {w | w = wᴿ}, {aⁿ² }, {aᵖ | p prime}, balanced parentheses, {aⁿbᵐ | n < m}.
- Regular look-alikes: {aⁿbᵐ | n, m ≥ 0} = a*b* (regular); {aⁿbⁿ | n ≤ 100} (finite → regular).

## 4.4 Exam Tips
- Steps: assume regular → pick w → consider every split → pump → contradiction.
- Any finite language is regular.

---

# 5. Context-Free Grammars, Derivations, Trees and Ambiguity

## 5.1 CFG Definition
G = (V, T, P, S): variables, terminals, productions A → α (one variable on the left), start symbol S.

### Examples
- {aⁿbⁿ | n ≥ 0}: S → aSb | ε
- Palindromes over {a, b}: S → aSa | bSb | a | b | ε
- Balanced parentheses: S → (S) | SS | ε
- Arithmetic: E → E + T | T; T → T * F | F; F → (E) | id

## 5.2 Derivations and Derivation Trees
- **Leftmost derivation:** always replace the leftmost variable. **Rightmost:** the rightmost.
- A **derivation (parse) tree** shows the structure; its leaves read left to right give the string (**yield**).

### Worked example
Grammar E → E + E | E * E | id. String id + id * id.
- Leftmost derivation 1: E ⇒ E + E ⇒ id + E ⇒ id + E * E ⇒ id + id * E ⇒ id + id * id
- Leftmost derivation 2: E ⇒ E * E ⇒ E + E * E ⇒ id + E * E ⇒ …
Two different trees → the grammar is **ambiguous**.

## 5.3 Ambiguity
- A grammar is **ambiguous** if some string has two or more parse trees (equivalently two leftmost derivations).
- Remove ambiguity by encoding precedence and associativity (the E/T/F grammar above).
- Some CFLs are **inherently ambiguous**: every grammar for them is ambiguous, e.g. {aⁱbʲcᵏ | i = j or j = k}.
- Deciding whether a CFG is ambiguous is **undecidable**.

## 5.4 Exam Tips
- Ambiguity is a property of the **grammar** (except inherently ambiguous languages).
- Leftmost and rightmost derivations of the same tree are different sequences but one tree.

---

# 6. Simplifying CFGs, Normal Forms and Parsing

## 6.1 Simplification (in this order)
1. Remove **ε-productions** (except S → ε if needed): find nullable variables, add versions of rules with them omitted.
2. Remove **unit productions** A → B.
3. Remove **useless symbols**: non-generating (derive no terminal string), then unreachable.

## 6.2 Chomsky Normal Form (CNF)
Every rule is **A → BC** or **A → a** (plus S → ε if ε ∈ L).
- A derivation of a string of length n takes exactly **2n − 1** steps; parse trees are binary.
- Needed by the **CYK** algorithm.

### Worked example
S → aSb | ab becomes: A → a, B → b, S → AX | AB, X → SB.

## 6.3 Greibach Normal Form (GNF)
Every rule is **A → aα** (a terminal followed by variables). Each step consumes one input symbol; useful for building PDAs. Requires removing left recursion.

## 6.4 Parsing and Membership
- **CYK algorithm:** dynamic programming over substrings, **O(n³·|G|)**, grammar in CNF. Decides membership for any CFL.
- Practical compilers use restricted grammars: **LL(k)** (top-down, predictive) and **LR(k)/LALR** (bottom-up).
- Left recursion (A → Aα) breaks top-down parsers; rewrite as A → βA′, A′ → αA′ | ε.

## 6.5 Pumping Lemma for CFLs
If L is context-free, long strings can be split w = uvxyz with |vxy| ≤ p, |vy| ≥ 1 and uvⁱxyⁱz ∈ L for all i ≥ 0.
- Proves {aⁿbⁿcⁿ}, {ww}, {aⁿ²} are **not** context-free.

## 6.6 Closure Properties of CFLs
- Closed under **union, concatenation, star, reverse, homomorphism**, and **intersection with a regular language**.
- **Not** closed under **intersection** or **complement**. Example: {aⁿbⁿcᵐ} ∩ {aᵐbⁿcⁿ} = {aⁿbⁿcⁿ} (not CF).

## 6.7 Exam Tips
- CNF: A → BC | a. GNF: A → aα.
- CYK = O(n³).
- CFLs are not closed under intersection or complement.

---

# 7. Pushdown Automata

## 7.1 The Big Idea
A **PDA** is a finite automaton plus a **stack** (unbounded LIFO memory). The stack lets it count and match, so it recognises exactly the **context-free languages**.

### Analogy: a plate stack at a wedding buffet
Each "a" adds a plate; each "b" removes one. If the stack is empty exactly at the end, the a's and b's matched.

## 7.2 Definition and Moves
PDA = (Q, Σ, Γ, δ, q₀, Z₀, F). A move reads an input symbol (or ε), pops the stack top, pushes a string, and changes state: δ(q, a, X) ∋ (p, γ).
- **Acceptance by final state** or **by empty stack**; both are equivalent for NPDAs.
- Instantaneous description (ID): (state, remaining input, stack).

### Worked example: {aⁿbⁿ | n ≥ 1}
- In q₀, on a: push A. On the first b with A on top: pop, go to q₁. In q₁, on b with A: pop.
- In q₁, input finished and stack shows Z₀: accept.
- "aabb": push A, push A, pop, pop → empty → accept. "aab": one A left → reject.

## 7.3 Deterministic vs Non-deterministic PDA
- **NPDAs are more powerful than DPDAs.** {wwᴿ} (even palindromes) needs non-determinism to guess the middle; {wcwᴿ} (marked middle) is deterministic.
- **DCFLs** (accepted by DPDAs) have unambiguous grammars and are what LR parsers handle; DCFLs are closed under complement.

## 7.4 CFG ↔ PDA
Every CFG has an equivalent PDA (simulate leftmost derivations on the stack), and every PDA has an equivalent CFG.

## 7.5 Exam Tips
- Finite automaton + stack = PDA = CFLs.
- NPDA ≠ DPDA in power (unlike NFA = DFA).
- Two stacks = Turing machine power.

---

# 8. Context-Sensitive Languages and the Chomsky Hierarchy

## 8.1 Context-Sensitive Grammars (CSG)
Rules αAβ → αγβ with γ ≠ ε (equivalently **non-contracting**: |left| ≤ |right|). The context around A decides whether it can be rewritten.
- Example: {aⁿbⁿcⁿ | n ≥ 1} is context-sensitive (not context-free).
- Recognised by **linear bounded automata (LBA)**: a non-deterministic TM that may use only the tape cells holding the input.
- CSLs are **decidable** (membership is decidable), closed under union, intersection, complement.

## 8.2 The Chomsky Hierarchy
| Type | Grammar | Rule form | Machine | Example language |
|---|---|---|---|---|
| **3** | Regular | A → aB or A → a | Finite automaton | a*b* |
| **2** | Context-free | A → γ | Pushdown automaton | aⁿbⁿ |
| **1** | Context-sensitive | αAβ → αγβ, non-contracting | Linear bounded automaton | aⁿbⁿcⁿ |
| **0** | Unrestricted (phrase structure) | α → β | Turing machine | Halting language (recursively enumerable) |

Each class strictly contains the one below: Regular ⊂ CFL ⊂ CSL ⊂ Recursive ⊂ RE.

## 8.3 Exam Tips
- aⁿbⁿ → Type 2; aⁿbⁿcⁿ → Type 1.
- LBA = TM restricted to the input length.

---

# 9. Turing Machines, Variations and the Post Machine

## 9.1 Turing Machine (TM)
M = (Q, Σ, Γ, δ, q₀, B, F): an infinite tape, a read/write head that moves **L** or **R**, finite control. δ(q, X) = (p, Y, D): in state q reading X, write Y, move D, go to p.
- Halts and accepts in an accept state; may also reject or **loop forever**.
- **Church–Turing thesis:** anything computable by an algorithm can be computed by a TM.

### Worked example: TM for {aⁿbⁿ | n ≥ 1}
Repeat: mark the leftmost a as X, move right to the first b, mark it Y, move back left to the next a. When no a's remain, check that only Y's remain → accept. Time O(n²).

## 9.2 Language Classes
- **Recursively enumerable (RE / Turing-recognisable):** some TM accepts every string in L (may loop on strings not in L).
- **Recursive (decidable):** some TM halts on **every** input with yes/no.
- Recursive ⊂ RE. L is recursive iff both L and its complement are RE.

## 9.3 Variations on the TM (all equal in power to the basic TM)
- **Multi-tape TM** (k tapes): at most a **quadratic** slowdown to simulate on one tape.
- **Non-deterministic TM:** same languages (simulation can be exponentially slower).
- **Two-way infinite tape**, **multi-track**, **stay-option** (head may stay), **multi-dimensional tape**.
- **Two-stack PDA** and **counter machines with 2 counters** are also Turing-complete.
- **Enumerators** print the strings of an RE language.

## 9.4 Post Machine
Emil Post's model: a **queue** (FIFO store) instead of a tape, with READ (from the front) and ADD (to the back) instructions plus ACCEPT/REJECT states. A Post machine is **equivalent in power to a TM**: a queue can simulate a tape by rotating its contents.
- A PDA uses a stack (LIFO) → CFLs; a Post machine uses a queue (FIFO) → all RE languages.

## 9.5 Defining Computers by TMs
- A TM can compute **functions**, not just accept languages: input on the tape, output left on the tape when it halts (e.g. unary addition 111+11 → 11111).
- A function is **Turing-computable** if some TM computes it. Modern computers are equivalent to TMs (given unlimited memory); a language/system that can simulate any TM is **Turing-complete**.

## 9.6 Exam Tips
- Multi-tape and non-deterministic TMs recognise the **same** languages as a basic TM.
- Post machine = queue; PDA = stack.
- Recursive = always halts; RE = halts on yes-instances.

---

# 10. TM Encoding, the Universal Turing Machine and Decidability

## 10.1 Encoding a TM
Any TM can be written as a **binary string ⟨M⟩**, e.g. encode states, symbols and moves in unary separated by 0s: δ(qᵢ, Xⱼ) = (qₖ, Xₗ, Dₘ) → 0ⁱ1 0ʲ1 0ᵏ1 0ˡ1 0ᵐ, transitions separated by 11.
- So TMs are **countable**, but languages over Σ are **uncountable** → some languages are not RE (diagonalisation).

## 10.2 Universal Turing Machine (UTM)
A UTM U takes ⟨M, w⟩ and **simulates M on w**. It is the theoretical model of a **stored-program computer** (program = data on the tape). Turing, 1936.

## 10.3 Decidability
| Problem | Status |
|---|---|
| DFA acceptance (does D accept w?) | Decidable |
| DFA emptiness, equivalence of two DFAs | Decidable |
| CFG membership (CYK), CFG emptiness | Decidable |
| CFG ambiguity, CFG equivalence, "does a CFG generate Σ*?" | **Undecidable** |
| **Halting problem** HALT = {⟨M, w⟩ : M halts on w} | **Undecidable** (but RE) |
| A_TM = {⟨M, w⟩ : M accepts w} | Undecidable, RE |
| Complement of A_TM | Not even RE |
| **Post Correspondence Problem (PCP)** | Undecidable |
| Rice's theorem: any non-trivial property of the language of a TM | Undecidable |

### Proof sketch: the halting problem is undecidable
Suppose H(⟨M, w⟩) always halts and answers whether M halts on w. Build D(⟨M⟩): run H(⟨M, ⟨M⟩⟩); if H says "halts", loop forever; otherwise halt. Now run D on ⟨D⟩: D halts ⇔ D does not halt. Contradiction, so H cannot exist.

### Reductions
To show problem B is undecidable, reduce a known undecidable problem A to B (A ≤ B): if B were decidable, A would be too.

## 10.4 Exam Tips
- UTM = stored-program computer.
- Halting problem: undecidable but recognisable (RE).
- Rice: any non-trivial semantic property of programs is undecidable.

---

# 11. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|---|---|
| Strings | kⁿ strings of length n over k symbols; ∅ ≠ {ε} |
| RE | Precedence * > concatenation > +; Kleene: RE = FA |
| DFA vs NFA | Same power; subset construction up to 2ⁿ states |
| Minimisation | Unique minimal DFA; Myhill–Nerode |
| Pumping (regular) | |xy| ≤ p, |y| ≥ 1, xyⁱz ∈ L |
| Pumping (CFL) | |vxy| ≤ p, |vy| ≥ 1, uvⁱxyⁱz ∈ L |
| Closure | Regular: all boolean ops. CFL: not ∩, not complement |
| CNF / GNF | A → BC | a; A → aα; CNF derivation 2n − 1 steps |
| CYK | O(n³) membership for CNF grammars |
| PDA | FA + stack = CFL; NPDA > DPDA |
| Hierarchy | Type 3 FA ⊂ Type 2 PDA ⊂ Type 1 LBA ⊂ Type 0 TM |
| TM | Multi-tape, NTM, 2-stack PDA, Post machine (queue) all equivalent |
| Classes | Recursive ⊂ RE; L recursive iff L and L̄ are RE |
| Undecidable | Halting, A_TM, PCP, CFG ambiguity/equivalence, Rice's theorem |
