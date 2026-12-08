# NSCT Artificial Intelligence: Complete Preparation Guide

A simple-language study guide for the HEC NSCT test. Every topic has: **big idea → key concepts → real-life analogy → worked examples → exam tips**. A master formula and fact sheet is at the end.

## Course Map

| # | Topic |
|---|-------|
| 1 | Intelligent agents |
| 2 | Uninformed search |
| 3 | Informed search, heuristics and A* |
| 4 | Local search |
| 5 | Game playing: minimax and alpha beta pruning |
| 6 | Knowledge representation, logic and reasoning |
| 7 | Learning from examples |
| 8 | Neural networks basics |
| 9 | Evaluating models |
| 10 | Natural language processing basics |
| 11 | Recent trends, early AI and the limits of AI tools |
| 12 | Python for AI |
| 13 | Master formula and fact sheet |

> **Study tip:** Topics 1 to 5 are one story: *an agent searches for a good sequence of actions* (alone in 2, 3 and 4; against an opponent in 5). Topic 6 is about *what the agent knows*. Topics 7 to 10 are the machine learning story: *learn from data (7, 8), then measure how good you are (9), then apply it to language (10)*. Topic 11 ties it to today's tools.

---

# 1. Intelligent Agents

## 1.1 The Big Idea
An **agent** is anything that **perceives** its environment through **sensors** and **acts** on it through **actuators**. AI is the study of building agents that act **rationally**: they choose the action expected to give the best outcome, given what they know.

### Real-life analogy: A rickshaw driver
- **Sensors:** eyes, ears, mirrors.
- **Actuators:** steering, brake, horn.
- **Goal / performance measure:** reach the passenger's destination quickly, safely and cheaply.
- A rational driver does not need to be perfect. They do the best they can with what they can see.

## 1.2 The Agent Function
- **Percept:** what the agent senses at one moment.
- **Percept sequence:** everything it has ever sensed.
- **Agent function:** maps a percept sequence to an action (the maths idea).
- **Agent program:** the actual code running on the machine (the implementation).

**Rational** ≠ **omniscient**. A rational agent maximises *expected* performance with the information it has. An omniscient agent knows the actual outcome, which is impossible in practice.

## 1.3 PEAS: Describing a Task
Exam questions love PEAS: **P**erformance measure, **E**nvironment, **A**ctuators, **S**ensors.

| Agent | Performance | Environment | Actuators | Sensors |
|---|---|---|---|---|
| Self driving car | Safe, fast, legal, comfortable | Roads, traffic, pedestrians | Steering, accelerator, brake, horn | Cameras, LIDAR, GPS, speedometer |
| Medical diagnosis system | Healthy patient, low cost | Patient, hospital | Show tests, diagnoses, treatments | Symptoms, test results entered |
| Spam filter | Spam caught, real mail kept | Mail server | Move to spam / inbox | Email text, sender, headers |
| Chess program | Win | Board, opponent | Make moves | Board state |

## 1.4 Environment Types

| Property | One side | Other side | Example |
|---|---|---|---|
| Observable | **Fully**: sensors see the full state | **Partially**: some state hidden | Chess (fully), Poker (partially) |
| Agents | **Single** agent | **Multi** agent | Crossword (single), Chess (multi) |
| Deterministic | Next state fully decided by current state + action | **Stochastic**: randomness | Chess (deterministic), Ludo dice (stochastic) |
| Episodic | Each decision independent | **Sequential**: decisions affect the future | Image classification (episodic), Driving (sequential) |
| Static | World waits while agent thinks | **Dynamic**: world changes | Crossword (static), Driving (dynamic) |
| Discrete | Finite distinct states / actions | **Continuous** | Chess (discrete), Driving (continuous) |
| Known | Rules of the world known | **Unknown** | |

> **Exam tip:** The hardest environment is *partially observable, multi agent, stochastic, sequential, dynamic, continuous*, which is exactly what taxi driving is.

## 1.5 Five Agent Types (simplest to smartest)

| Type | How it decides | Weakness |
|---|---|---|
| **Simple reflex** | `if condition then action` on the *current* percept only | Fails if the world is partially observable |
| **Model based reflex** | Keeps an internal **state** (model of how the world works) | Still has no goals |
| **Goal based** | Picks actions that reach a **goal** (uses search / planning) | All goal states treated as equally good |
| **Utility based** | Maximises a **utility** function (how *happy* a state makes it) | Utility must be designed |
| **Learning agent** | Has a **learning element**, **critic**, **performance element**, **problem generator** | Needs experience / data |

### Analogy ladder
- Simple reflex: automatic door (person detected → open).
- Model based: thermostat that remembers it was just switched on.
- Goal based: Google Maps finding *a* route.
- Utility based: Google Maps finding the *fastest, cheapest, toll free* route.
- Learning: a recommendation system that gets better as you watch more videos.

### Learning agent parts
- **Performance element:** chooses actions.
- **Critic:** tells how well the agent is doing against a fixed standard.
- **Learning element:** improves the performance element using the critic's feedback.
- **Problem generator:** suggests new, exploratory actions.

## 1.6 Exam Tips
- A vacuum cleaner that sucks if the square is dirty, else moves: **simple reflex**.
- If a question mentions "internal state" or "keeps track of the part of the world it can't see now": **model based**.
- "Degrees of happiness", "trade-offs", "best among goals": **utility based**.
- "Critic" or "improves with experience": **learning agent**.

---

# 2. Uninformed Search

## 2.1 The Big Idea
Many AI problems are "find a sequence of actions from a start state to a goal state". **Uninformed (blind) search** uses only the problem definition, with no idea of how close a state is to the goal.

### A search problem has five parts
1. **Initial state** (e.g. in Lahore).
2. **Actions** available in each state (roads you can take).
3. **Transition model** (taking road R from city A leads to city B).
4. **Goal test** (am I in Islamabad?).
5. **Path cost** (sum of step costs, e.g. kilometres).

Key terms:
- **Frontier (open list):** nodes generated but not yet expanded.
- **Explored set (closed list):** nodes already expanded (used in graph search to avoid repeats).
- **b:** branching factor (max children per node).
- **d:** depth of the shallowest goal.
- **m:** maximum depth of the search tree.

## 2.2 Four Ways to Judge a Search Algorithm
- **Complete:** always finds a solution if one exists?
- **Optimal:** finds the lowest cost solution?
- **Time complexity:** how many nodes are generated?
- **Space complexity:** how many nodes are kept in memory?

## 2.3 The Algorithms

### Breadth First Search (BFS)
- Expands the **shallowest** node first. Frontier is a **FIFO queue**.
- Analogy: ripples in a pond spreading out.
- Complete: yes (if b is finite). Optimal: yes **if all step costs are equal**.
- Time and space: **O(b^d)**. Memory is the real problem.

### Uniform Cost Search (UCS)
- Expands the node with the **lowest path cost g(n)**. Frontier is a **priority queue**.
- Same idea as Dijkstra's algorithm.
- Complete and optimal if every step cost ≥ some small ε > 0.
- When all costs are equal, UCS behaves like BFS.

### Depth First Search (DFS)
- Expands the **deepest** node first. Frontier is a **LIFO stack**.
- Analogy: walking a maze, always taking the first unexplored corridor, backing up only at dead ends.
- Complete: **no** in infinite or looping spaces (tree search). Optimal: **no**.
- Time: **O(b^m)**. Space: **O(b·m)** (only the current path plus siblings). Its big advantage is memory.

### Depth Limited Search (DLS)
- DFS with a cut off depth **l**. Avoids infinite paths.
- Incomplete if l < d.

### Iterative Deepening DFS (IDDFS)
- Runs DLS with limit 0, 1, 2, ... until the goal is found.
- Gets the **best of both**: completeness and optimality of BFS (for equal costs), memory of DFS **O(b·d)**.
- Time is still **O(b^d)**. Repeating shallow levels is cheap because most nodes are at the bottom level.
- **Preferred uninformed method when the search space is large and the depth is unknown.**

### Bidirectional Search
- Search forward from start **and** backward from goal; stop when they meet.
- Time and space **O(b^(d/2))**, much smaller than O(b^d).
- Needs actions that can be reversed and an explicit goal state.

## 2.4 Summary Table

| Algorithm | Frontier | Complete | Optimal | Time | Space |
|---|---|---|---|---|---|
| BFS | Queue | Yes | Yes (equal costs) | O(b^d) | O(b^d) |
| UCS | Priority queue on g | Yes | Yes | O(b^(1+C*/ε)) | same |
| DFS | Stack | No | No | O(b^m) | O(bm) |
| DLS | Stack | No (if l < d) | No | O(b^l) | O(bl) |
| IDDFS | Stack, repeated | Yes | Yes (equal costs) | O(b^d) | O(bd) |
| Bidirectional | Two queues | Yes | Yes (equal costs, BFS both ways) | O(b^(d/2)) | O(b^(d/2)) |

## 2.5 Worked Example
Tree: A has children B, C. B has children D, E. C has children F, G. Goal = F.
- **BFS order:** A, B, C, D, E, F → found at the 6th expansion.
- **DFS order (left first):** A, B, D, E, C, F.
- **IDDFS:** limit 0: A. limit 1: A, B, C. limit 2: A, B, D, E, C, F.

### Counting nodes
With b = 10, d = 5, BFS can generate up to 10 + 100 + 1,000 + 10,000 + 100,000 = **111,110** nodes. This is why memory runs out.

## 2.6 Exam Tips
- "Queue" → BFS. "Stack" → DFS. "Priority queue on path cost" → UCS.
- If a question asks for the **least memory**, the answer is DFS (or IDDFS if it must also be complete).
- BFS finds the path with the **fewest edges**, not necessarily the cheapest when costs differ.

---

# 3. Informed Search, Heuristics and A*

## 3.1 The Big Idea
**Informed (heuristic) search** uses extra knowledge: a **heuristic h(n)** that *estimates* the cost from node n to the goal.

### Real-life analogy: driving from Gujranwala to Islamabad
- **g(n):** kilometres already driven.
- **h(n):** straight line distance still to go (from a map).
- **A\*** looks at both: *how far have I come + how far do I still seem to be*.

## 3.2 Greedy Best First Search
- Expands the node with the smallest **h(n)**.
- Fast, often good, but **not optimal** and **not complete** in tree search (can loop).
- Analogy: always taking the road that points most directly at Islamabad, even if it leads to a closed bridge.

## 3.3 A* Search
- Expands the node with the smallest **f(n) = g(n) + h(n)**.
- **Optimal** if h is **admissible** (tree search) or **consistent** (graph search).
- **Complete** with finite branching and positive step costs.
- Main drawback: **memory**, because it keeps all generated nodes.

### Admissible heuristic
**Never overestimates** the true cost to the goal: h(n) ≤ h*(n) for all n.
- Straight line distance (roads cannot be shorter).
- In the 8 puzzle: **h1 = number of misplaced tiles**, **h2 = sum of Manhattan distances**. Both are admissible.

### Consistent (monotone) heuristic
For every node n and successor n' reached with step cost c: **h(n) ≤ c(n, n') + h(n')** (triangle inequality).
- Every consistent heuristic is admissible. Not every admissible one is consistent.
- With consistency, f values never decrease along a path.

### Dominance
If h2(n) ≥ h1(n) for all n and both are admissible, **h2 dominates h1**. A* with h2 expands **fewer or equal** nodes. Manhattan distance dominates misplaced tiles.

### Special cases
- **h = 0:** A* becomes **Uniform Cost Search**.
- **g = 0 (ignore g):** becomes **Greedy best first**.
- **h = exact true cost:** A* goes straight to the goal, expanding only nodes on the optimal path.
- **Overestimating h:** A* may return a **non optimal** path.

## 3.4 Worked Example: picking the next node

| Node | g | h | f = g + h |
|---|---|---|---|
| X | 2 | 9 | 11 |
| Y | 8 | 1 | 9 |
| Z | 4 | 3 | 7 |

- **A\*** expands **Z** (smallest f = 7).
- **Greedy** expands **Y** (smallest h = 1).
- **UCS** expands **X** (smallest g = 2).

## 3.5 Worked Example: 8 puzzle heuristics
Current:
```
7 2 4
5 _ 6
8 3 1
```
Goal:
```
_ 1 2
3 4 5
6 7 8
```
- **h1 (misplaced tiles):** all 8 tiles are out of place → h1 = 8.
- **h2 (Manhattan):** add each tile's row distance + column distance from its goal square: 7→3, 2→1, 4→2, 5→2, 6→3, 8→2, 3→2, 1→3. Total = **18**.
- h2 ≥ h1, as expected (Manhattan dominates).

## 3.6 Memory Bounded Variants
- **IDA\*:** iterative deepening on f instead of depth. Low memory.
- **RBFS, SMA\*:** keep memory bounded by forgetting the worst nodes.

## 3.7 Exam Tips
- "Never overestimates" = **admissible**. Memorise it word for word.
- If a heuristic doubles the straight line distance, it is **not admissible**.
- A question giving a frontier table: compute f for A*, h for greedy, g for UCS.

---

# 4. Local Search

## 4.1 The Big Idea
Sometimes we do not need a *path*, only a **good final state** (timetables, 8 queens, chip layout). **Local search** keeps just **one current state** (or a few) and moves to neighbours that look better.

- Uses **very little memory**.
- Works in huge or continuous spaces.
- Not systematic, so it can miss the best answer.

### Real-life analogy: climbing Margalla Hills in thick fog
You can only feel the ground around your feet. You keep stepping uphill. When every direction goes down, you stop. But you might be on a small hill, not the highest peak.

## 4.2 State Space Landscape
- **Global maximum:** the best state overall.
- **Local maximum:** better than all neighbours, but not the best overall.
- **Plateau:** flat area, all neighbours equal.
- **Shoulder:** a plateau that later goes up.
- **Ridge:** a series of local maxima that is hard to climb with single steps.

## 4.3 Algorithms

### Hill climbing (steepest ascent)
- Move to the **best neighbour**. Stop when no neighbour is better.
- Gets stuck at **local maxima, plateaus and ridges**.
- Fixes:
  - **Sideways moves** (allow a limited number of equal moves on a plateau).
  - **Stochastic hill climbing** (pick randomly among uphill moves).
  - **First choice hill climbing** (take the first better neighbour found).
  - **Random restart hill climbing** (restart from random states many times; complete with probability approaching 1).

### Simulated annealing
- Pick a **random** neighbour. If better, move. If worse, move anyway with probability **e^(ΔE / T)**, where ΔE < 0 is how much worse and T is the "temperature".
- T starts high (many bad moves accepted, lots of exploration) and slowly falls (fewer bad moves).
- Analogy: heating and slowly cooling metal so the atoms settle into a strong structure.
- If T falls slowly enough, it finds the global optimum with probability close to 1.

### Local beam search
- Keep **k** states. Generate all their successors. Keep the **best k**.
- Different from k random restarts, because the k searches share information.

### Genetic algorithms (GA)
- A **population** of states (strings / chromosomes).
- **Fitness function** scores each one.
- **Selection:** fitter individuals are more likely to be parents.
- **Crossover:** combine parts of two parents.
- **Mutation:** randomly change a small part to keep diversity.
- Repeat for many generations.

## 4.4 Worked Example: simulated annealing probability
Current value = 50, neighbour value = 46 (worse by 4), T = 10.
- ΔE = 46 − 50 = −4.
- P(accept) = e^(−4/10) = e^(−0.4) ≈ **0.67**.
- At T = 1: e^(−4) ≈ **0.018**. Low temperature means bad moves are almost never accepted.

## 4.5 Worked Example: 8 queens fitness
A common fitness is the **number of non attacking pairs**. Max = C(8,2) = **28** (a solution).

## 4.6 Exam Tips
- "Only keeps the current state", "memory O(1)": **hill climbing**.
- "Accepts worse moves with a probability that decreases over time": **simulated annealing**.
- "Population, crossover, mutation, fitness": **genetic algorithm**.
- Hill climbing is **neither complete nor optimal**.

---

# 5. Game Playing: Minimax and Alpha Beta Pruning

## 5.1 The Big Idea
In **adversarial search** two agents compete. In a **zero sum** game one player's gain is the other's loss (chess, tic tac toe, checkers).

- **MAX** tries to maximise the score.
- **MIN** tries to minimise it.
- Both are assumed to play **optimally**.

### Real-life analogy: a cricket captain setting a field
You choose the field that is best *assuming the batter plays their best shot against it*, not hoping they make a mistake.

## 5.2 Minimax
1. Generate the game tree down to terminal states (or a depth limit).
2. Apply the **utility** (or evaluation function) at the leaves.
3. Back up values: **MAX nodes take the maximum** of children, **MIN nodes take the minimum**.
4. At the root, MAX chooses the move with the highest backed up value.

Properties: complete (finite tree), optimal (against an optimal opponent), time **O(b^m)**, space **O(bm)** (depth first).

### Worked example
```
              MAX
        /      |      \
      MIN     MIN     MIN
     / | \   / | \   / | \
    3 12  8 2  4  6 14  5  2
```
- MIN 1 = min(3, 12, 8) = **3**
- MIN 2 = min(2, 4, 6) = **2**
- MIN 3 = min(14, 5, 2) = **2**
- MAX = max(3, 2, 2) = **3** → choose the left move.

## 5.3 Alpha Beta Pruning
Same answer as minimax, but skips branches that **cannot affect the final decision**.
- **α (alpha):** best value found so far for **MAX** along the path (starts at −∞).
- **β (beta):** best value found so far for **MIN** along the path (starts at +∞).
- **Prune when α ≥ β.**

### Same tree with alpha beta
- MIN 1: sees 3, 12, 8 → value 3. Root α = 3.
- MIN 2: first child is 2. Now MIN 2 ≤ 2, but MAX already has 3. Since 2 ≤ α = 3, **prune** the remaining children 4 and 6.
- MIN 3: sees 14 (β = 14), then 5 (β = 5), then 2 (β = 2). No pruning possible earlier because 14 and 5 were both > 3.
- Result: same answer, **3**, with 2 leaves skipped.

### Efficiency
- **Perfect move ordering:** time **O(b^(m/2))**. This means alpha beta can search **twice as deep** as minimax in the same time.
- Random ordering: about O(b^(3m/4)).
- Worst ordering: no pruning at all, O(b^m).
- Alpha beta **never changes** the minimax result.

## 5.4 Practical Game Programs
- **Depth limit + evaluation function:** estimate how good a non terminal position is (e.g. chess: material count, Queen = 9, Rook = 5, Bishop/Knight = 3, Pawn = 1).
- **Quiescence search:** keep searching "noisy" positions (captures in progress) beyond the cut off.
- **Horizon effect:** a bad event pushed just beyond the search depth looks avoided.
- **Expectiminimax:** adds **chance nodes** (dice) that take the weighted average of children. Used in backgammon, Ludo.
- **Monte Carlo Tree Search (MCTS):** plays many random games (playouts) from a position and uses win rates. Used with deep learning in AlphaGo.

### Expectiminimax example
Chance node with outcomes 4 (p = 0.5), 10 (p = 0.3), 0 (p = 0.2): value = 2 + 3 + 0 = **5**.

## 5.5 Exam Tips
- Alpha beta **does not** change the answer; it only saves time.
- Pruning condition: **α ≥ β**.
- Best case alpha beta: **O(b^(d/2))**, effective branching factor **√b**.
- Dice games → **expectiminimax**.

---

# 6. Knowledge Representation, Logic and Reasoning

## 6.1 The Big Idea
A **knowledge based agent** stores facts in a **knowledge base (KB)** written in a formal language, and uses **inference** to derive new facts.
- **TELL:** add a sentence to the KB.
- **ASK:** query whether something follows from the KB.

### Real-life analogy: a detective's notebook
Facts written down ("the gardener was in Murree on Tuesday") + rules ("a person cannot be in two places at once") → new conclusions ("the gardener was not in Lahore on Tuesday").

## 6.2 Propositional Logic
Symbols (P, Q, R) stand for true / false facts.

| Connective | Symbol | Meaning | False only when |
|---|---|---|---|
| NOT | ¬P | opposite | P is true |
| AND | P ∧ Q | both | either is false |
| OR | P ∨ Q | at least one | both false |
| IMPLIES | P → Q | if P then Q | P true and Q false |
| IFF | P ↔ Q | same value | values differ |

### Key equivalences
- P → Q ≡ ¬P ∨ Q
- **Contrapositive:** P → Q ≡ ¬Q → ¬P
- **De Morgan:** ¬(P ∧ Q) ≡ ¬P ∨ ¬Q, ¬(P ∨ Q) ≡ ¬P ∧ ¬Q
- P ↔ Q ≡ (P → Q) ∧ (Q → P)

### Important terms
- **Valid (tautology):** true in all models (P ∨ ¬P).
- **Satisfiable:** true in at least one model.
- **Unsatisfiable (contradiction):** true in no model (P ∧ ¬P).
- **Entailment KB ⊨ α:** α is true in every model where KB is true.
- **Sound** inference: derives only entailed sentences. **Complete** inference: derives all entailed sentences.

## 6.3 Inference Rules
- **Modus Ponens:** from P → Q and P, infer Q.
- **Modus Tollens:** from P → Q and ¬Q, infer ¬P.
- **And elimination:** from P ∧ Q, infer P.
- **Resolution:** from (A ∨ B) and (¬B ∨ C), infer (A ∨ C). Resolution is **complete** for propositional logic when used with refutation.

### Proof by resolution (refutation)
To prove α: add **¬α** to the KB, convert everything to **CNF** (AND of ORs), resolve until you get the **empty clause** (a contradiction). Then KB ⊨ α.

### Horn clauses
A clause with **at most one positive literal** (e.g. ¬P ∨ ¬Q ∨ R, which is P ∧ Q → R).
- **Forward chaining:** start from known facts, fire rules whose premises are satisfied, until the goal appears. **Data driven.**
- **Backward chaining:** start from the goal, look for rules that conclude it, try to prove their premises. **Goal driven** (used in Prolog).
- Both run in **linear time** in the size of a Horn KB.

### Worked example: forward chaining
Rules: A ∧ B → C, C → D, D ∧ E → F. Facts: A, B, E.
1. A, B known → **C**.
2. C → **D**.
3. D, E → **F**. Goal F reached.

## 6.4 First Order Logic (FOL)
Propositional logic cannot say "all students" without listing each one. FOL adds:
- **Objects / constants:** Ali, Lahore.
- **Predicates:** Student(x), Lives(x, y).
- **Functions:** FatherOf(x).
- **Quantifiers:** ∀ (for all), ∃ (there exists).

### Translating English
- "All students study": **∀x Student(x) → Studies(x)**. (Use **→ with ∀**.)
- "Some student studies AI": **∃x Student(x) ∧ Studies(x, AI)**. (Use **∧ with ∃**.)
- Common mistake: ∀x Student(x) ∧ Studies(x) means *everyone* is a student who studies.
- ¬∀x P(x) ≡ ∃x ¬P(x); ¬∃x P(x) ≡ ∀x ¬P(x).

### Unification
Finding a substitution that makes two expressions identical. Knows(Ali, x) and Knows(y, Sara) unify with {y/Ali, x/Sara}.

## 6.5 Other Representations
- **Semantic networks:** nodes (concepts) and labelled links (is-a, has-part). "Sparrow is-a Bird, Bird has Wings."
- **Frames:** objects with **slots** and default values (like a class with attributes).
- **Ontologies:** formal vocabulary of concepts and relations for a domain.
- **Production rules / expert systems:** IF-THEN rules + inference engine (e.g. MYCIN).
- **Bayesian networks:** directed acyclic graph of variables with conditional probability tables, for reasoning under uncertainty.

## 6.6 Reasoning Under Uncertainty
- **Bayes' rule:** P(A | B) = P(B | A) · P(A) / P(B).

### Worked example: a disease test
- 1% of people have a disease: P(D) = 0.01.
- Test detects it 90% of the time: P(+ | D) = 0.9.
- False positive rate 5%: P(+ | ¬D) = 0.05.
- P(+) = 0.9 × 0.01 + 0.05 × 0.99 = 0.009 + 0.0495 = 0.0585.
- P(D | +) = 0.009 / 0.0585 ≈ **0.154** (only about 15%).
- Lesson: when a condition is rare, most positives are false positives.

## 6.7 Exam Tips
- ∀ goes with →, ∃ goes with ∧.
- Prolog uses **backward chaining**.
- Resolution proves by **contradiction** (add ¬goal, derive empty clause).
- A Horn clause has **at most one positive** literal.

---

# 7. Learning From Examples

## 7.1 The Big Idea
**Machine learning (ML)**: instead of writing rules by hand, give the computer **examples** and let it find the pattern.

### Real-life analogy: learning to spot ripe mangoes
Nobody gives you a formula. You see many mangoes, someone says "ripe" or "not ripe", and you learn the pattern (colour, smell, softness).

## 7.2 Types of Learning

| Type | Data | Goal | Example |
|---|---|---|---|
| **Supervised** | Inputs **with labels** | Predict the label | Spam / not spam, house price |
| **Unsupervised** | Inputs **without labels** | Find structure | Customer segments (clustering) |
| **Reinforcement** | Rewards / penalties from actions | Learn a policy | Game playing, robot walking |
| **Semi supervised** | Few labels, many unlabelled | Use both | Photo tagging |
| **Self supervised** | Labels made from the data itself | Pre training | Predict the next word (LLMs) |

### Supervised: two problem types
- **Classification:** output is a **category** (spam / not spam, digit 0 to 9).
- **Regression:** output is a **number** (price, temperature).

## 7.3 Key Algorithms

### Linear regression
- Fits a line **ŷ = w·x + b** that minimises **Mean Squared Error**.
- Example: house price = 50,000 × (marla) + 200,000.

### Logistic regression
- Despite the name, a **classification** method.
- Uses the **sigmoid** σ(z) = 1 / (1 + e^(−z)) to give a probability between 0 and 1.

### k Nearest Neighbours (kNN)
- To classify a new point, find the **k closest** training points (usually Euclidean distance) and take a **majority vote**.
- **Lazy learner:** no training, all work happens at prediction time.
- Small k → sensitive to noise (overfitting). Large k → too smooth (underfitting).
- Use odd k for two classes to avoid ties. Scale features first, or a large range feature dominates.

#### Worked example (k = 3)
New point P = (3, 3). Training points:

| Point | Coordinates | Class | Distance to P |
|---|---|---|---|
| A | (1, 1) | Red | √8 ≈ 2.83 |
| B | (2, 3) | Blue | 1 |
| C | (4, 4) | Blue | √2 ≈ 1.41 |
| D | (5, 1) | Red | √8 ≈ 2.83 |
| E | (3, 5) | Red | 2 |

Nearest 3: B (Blue), C (Blue), E (Red) → **Blue** wins 2 to 1.

### Decision trees
- Split data on the attribute that gives the most **information gain** (largest drop in **entropy**).
- **Entropy:** H = −Σ p·log₂(p). A 50/50 split has entropy 1; a pure node has entropy 0.
- Easy to interpret; prone to overfitting if grown too deep (fix with **pruning**, max depth).
- **Random forest:** many trees on random samples and random features, then vote. Reduces overfitting.

#### Worked example: entropy
A node with 8 Yes and 8 No: H = −(0.5 log₂ 0.5 + 0.5 log₂ 0.5) = **1**.
A node with 12 Yes and 4 No: p = 0.75, 0.25. H = −(0.75 × −0.415 + 0.25 × −2) = 0.311 + 0.5 = **0.811**.

### Naive Bayes
- Uses Bayes' rule, **assuming features are independent** given the class (the "naive" part).
- Fast, works well for **text classification** (spam filtering).

### Support Vector Machine (SVM)
- Finds the boundary (hyperplane) with the **largest margin** between classes.
- **Support vectors** are the points closest to the boundary.
- **Kernel trick** handles non linear data by mapping to higher dimensions.

### k Means clustering (unsupervised)
1. Choose k centroids randomly.
2. Assign each point to the nearest centroid.
3. Move each centroid to the mean of its points.
4. Repeat until assignments stop changing.
- You must choose k (elbow method helps). Sensitive to the initial centroids.

## 7.4 Overfitting and Underfitting

| | Training error | Test error | Cause | Fix |
|---|---|---|---|---|
| **Underfitting** (high bias) | High | High | Model too simple | More features, more complex model |
| **Good fit** | Low | Low | | |
| **Overfitting** (high variance) | Very low | High | Model memorises noise | More data, regularisation, pruning, dropout, early stopping, simpler model |

### Analogy
- Underfitting: a student who learnt only chapter titles.
- Overfitting: a student who memorised past paper answers word for word, then fails when the question is reworded.

## 7.5 Data Splits
- **Training set:** fit the model.
- **Validation set:** tune hyper parameters (k in kNN, tree depth).
- **Test set:** final, unbiased score. **Never** tune on it.
- **k fold cross validation:** split data into k parts; train on k−1, test on 1; repeat k times; average.
- **Data leakage:** test information sneaking into training (e.g. normalising using the whole dataset). Gives falsely high scores.

## 7.6 Exam Tips
- "Predict a number" → regression. "Predict a category" → classification.
- "No labels" → unsupervised (clustering).
- kNN is **lazy**: training is instant, prediction is slow.
- High training accuracy + low test accuracy = **overfitting**.

---

# 8. Neural Networks Basics

## 8.1 The Big Idea
An **artificial neural network** is made of simple units (**neurons**) connected in **layers**. Each connection has a **weight**. The network learns by adjusting the weights.

### Real-life analogy: a panel of judges
Each judge (neuron) looks at some evidence, weighs it, and gives a score. Later judges combine earlier scores. Over many competitions, the panel learns whose opinion to trust more (weights).

## 8.2 One Artificial Neuron (Perceptron)
1. Multiply each input by its weight.
2. Add them up and add a **bias**: z = w₁x₁ + w₂x₂ + ... + b.
3. Apply an **activation function**: output = f(z).

### Worked example
Inputs x = (1, 0, 1), weights w = (0.5, −0.6, 0.4), bias b = −0.2, step activation (output 1 if z ≥ 0).
- z = 0.5 − 0 + 0.4 − 0.2 = **0.7** → output **1**.

### Perceptron limits
- A single perceptron can learn **linearly separable** functions: AND, OR, NOT.
- It **cannot learn XOR** (not linearly separable). You need a **hidden layer** (a multi layer perceptron).

### Perceptron for AND
w₁ = 1, w₂ = 1, b = −1.5, step activation. Only (1, 1) gives z = 0.5 ≥ 0 → 1.

## 8.3 Activation Functions

| Function | Formula | Range | Notes |
|---|---|---|---|
| Step | 1 if z ≥ 0 else 0 | {0, 1} | Original perceptron; not differentiable |
| Sigmoid | 1 / (1 + e^(−z)) | (0, 1) | Probabilities; vanishing gradients |
| Tanh | (e^z − e^(−z)) / (e^z + e^(−z)) | (−1, 1) | Zero centred |
| **ReLU** | max(0, z) | [0, ∞) | Default for hidden layers; fast |
| Softmax | e^(zᵢ) / Σ e^(zⱼ) | (0, 1), sums to 1 | Output layer for multi class |

Without non linear activations, a deep network collapses into a single linear function.

## 8.4 Training: Forward Pass and Backpropagation
1. **Forward pass:** compute the output.
2. **Loss:** measure the error (MSE for regression, **cross entropy** for classification).
3. **Backpropagation:** use the chain rule to compute the gradient of the loss with respect to every weight.
4. **Gradient descent:** w ← w − η · (∂Loss/∂w), where η is the **learning rate**.
5. Repeat for many **epochs** (one epoch = one pass through all training data).

### Learning rate
- Too high: overshoots, loss jumps around or diverges.
- Too low: very slow training.

### Variants
- **Batch** gradient descent: whole dataset per update.
- **Stochastic (SGD):** one example per update.
- **Mini batch:** a small group (e.g. 32). Most common.
- **Adam:** adaptive learning rates, popular default optimiser.

## 8.5 Deep Learning Architectures

| Architecture | Best for | Key idea |
|---|---|---|
| **MLP / feed forward** | Tabular data | Fully connected layers |
| **CNN** (convolutional) | Images | Filters slide over the image to detect edges, shapes; pooling shrinks size |
| **RNN / LSTM / GRU** | Sequences (text, speech, time series) | Hidden state carries memory; LSTM gates fix vanishing gradients |
| **Transformer** | Language, now also vision | **Self attention**: every token looks at every other token; processes in parallel |
| **Autoencoder** | Compression, denoising | Encoder → small code → decoder |
| **GAN** | Generating images | Generator vs discriminator compete |

## 8.6 Common Problems
- **Vanishing gradients:** gradients shrink through many sigmoid layers. Fix: ReLU, LSTM, residual connections, batch normalisation.
- **Overfitting:** fix with **dropout** (randomly turn off neurons during training), more data, data augmentation, early stopping, L2 regularisation.

## 8.7 Exam Tips
- XOR needs a **hidden layer**.
- ReLU = max(0, z). Softmax outputs sum to 1.
- Backpropagation = **chain rule** to get gradients. Gradient descent = **uses** them to update weights.
- Images → CNN. Sequences → RNN / LSTM / Transformer.

---

# 9. Evaluating Models

## 9.1 The Big Idea
A model is only useful if we can measure how good it is **on data it has not seen**. Accuracy alone can lie.

### Real-life analogy: a security guard at a mall
If 99% of visitors are harmless, a guard who lets everyone in is "99% accurate" but useless. We must ask: of the actual threats, how many did the guard catch?

## 9.2 The Confusion Matrix (binary)

| | Predicted Positive | Predicted Negative |
|---|---|---|
| **Actual Positive** | TP (true positive) | FN (false negative) |
| **Actual Negative** | FP (false positive) | TN (true negative) |

## 9.3 Metrics

| Metric | Formula | Question it answers |
|---|---|---|
| **Accuracy** | (TP + TN) / total | How often is it right overall? |
| **Precision** | TP / (TP + FP) | Of those predicted positive, how many really are? |
| **Recall (sensitivity, TPR)** | TP / (TP + FN) | Of the real positives, how many did we catch? |
| **Specificity (TNR)** | TN / (TN + FP) | Of the real negatives, how many did we correctly reject? |
| **F1 score** | 2 · P · R / (P + R) | Balance of precision and recall (harmonic mean) |
| **False positive rate** | FP / (FP + TN) | = 1 − specificity |

### Worked example
A cancer screening model on 1,000 patients: TP = 40, FN = 10, FP = 60, TN = 890.
- Accuracy = (40 + 890) / 1000 = **93%**.
- Precision = 40 / (40 + 60) = **40%**.
- Recall = 40 / (40 + 10) = **80%**.
- F1 = 2 × 0.4 × 0.8 / 1.2 = **0.533**.
- Specificity = 890 / 950 ≈ **93.7%**.

### When to favour which
- **Recall** matters most when missing a positive is costly: cancer screening, fraud, terrorist detection.
- **Precision** matters most when a false alarm is costly: spam filter (do not lose real email), recommending someone for arrest.
- **Accuracy** is misleading on **imbalanced** data.

## 9.4 Threshold, ROC and AUC
- A classifier outputs a score; a **threshold** turns it into yes / no.
- Raising the threshold → **higher precision, lower recall**. Lowering it → the reverse.
- **ROC curve:** TPR (y) against FPR (x) at all thresholds.
- **AUC:** area under the ROC. 1.0 = perfect, **0.5 = random guessing**.

## 9.5 Regression Metrics
- **MAE:** mean of |actual − predicted|.
- **MSE:** mean of (actual − predicted)²; punishes big errors more.
- **RMSE:** √MSE, in the same units as the target.
- **R²:** fraction of variance explained (1 = perfect, 0 = no better than predicting the mean).

### Worked example
Actual: 3, 5, 8. Predicted: 2, 5, 10.
- Errors: 1, 0, −2. MAE = (1 + 0 + 2)/3 = **1**. MSE = (1 + 0 + 4)/3 = **1.67**. RMSE ≈ **1.29**.

## 9.6 Choosing a Model
- Compare on a **validation set** or with **cross validation**, never on the test set.
- Prefer the **simplest** model that performs well (Occam's razor).
- Consider **interpretability** (decision trees, linear models), **speed**, **data size**, and **fairness**.
- **Baseline:** always compare with a trivial model (e.g. always predict the majority class).

## 9.7 Exam Tips
- Precision has **FP** in the denominator; recall has **FN**.
- F1 is the **harmonic** mean, not the arithmetic mean.
- Imbalanced data → do not trust accuracy; use precision, recall, F1, AUC.
- AUC = 0.5 means random.

---

# 10. Natural Language Processing Basics

## 10.1 The Big Idea
**NLP** lets computers read, understand and generate human language: translation, chatbots, sentiment analysis, search, speech assistants.

### Real-life analogy: a new Urdu reader
First they learn letters and words (tokens), then word meanings (embeddings), then grammar (syntax), then the meaning of whole paragraphs (semantics), then what the writer *intends* (pragmatics).

## 10.2 The Classic Pipeline
1. **Tokenisation:** split text into words or sub words. "I can't" → ["I", "ca", "n't"].
2. **Lowercasing, removing punctuation.**
3. **Stop word removal:** drop very common words (the, is, a).
4. **Stemming:** chop endings by rule. studies → studi, running → run.
5. **Lemmatisation:** reduce to the dictionary form using vocabulary and grammar. studies → study, better → good.
6. **Part of speech (POS) tagging:** noun, verb, adjective.
7. **Named Entity Recognition (NER):** find people, places, organisations, dates. "Imran visited Karachi on Monday" → Imran = PERSON, Karachi = LOCATION, Monday = DATE.
8. **Parsing:** sentence structure (syntax tree / dependency tree).

## 10.3 Representing Text as Numbers

### Bag of Words (BoW)
- Count each word in a document. Ignores word order.
- "the cat sat" and "sat the cat" look identical.

### TF-IDF
- **TF (term frequency):** how often the word appears in this document.
- **IDF (inverse document frequency):** log(N / number of documents containing the word).
- TF-IDF = TF × IDF. Words common in **one** document but **rare overall** get high scores; words like "the" get scores near zero.

#### Worked example
100 documents. "algorithm" appears in 10 of them, and 5 times in document D out of 100 words.
- TF = 5/100 = 0.05. IDF = log₁₀(100/10) = 1. TF-IDF = **0.05**.

### N grams
- Sequences of n words. Bigrams of "I love Lahore": "I love", "love Lahore".
- An **n gram language model** predicts the next word from the previous n−1 words.

### Word embeddings
- Each word becomes a dense vector (e.g. 300 numbers). Similar words have nearby vectors.
- **Word2Vec, GloVe.** Famous property: king − man + woman ≈ queen.
- Static embeddings give "bank" one vector, whether river bank or money bank.
- **Contextual embeddings** (BERT, GPT) give a different vector depending on the sentence.

## 10.4 Modern NLP: Transformers and LLMs
- **Transformer** (2017, "Attention Is All You Need"): uses **self attention** instead of recurrence. Trains in parallel, handles long context.
- **BERT:** encoder only, reads both directions, good for understanding (classification, NER, QA).
- **GPT:** decoder only, predicts the **next token**, good for generation.
- **Large Language Models (LLMs):** pre trained on huge text (self supervised), then **fine tuned** and aligned (e.g. instruction tuning, RLHF).
- **Tokens:** LLMs see sub word tokens, not characters. That is why they can struggle to count letters.

## 10.5 Common NLP Tasks

| Task | Input → Output | Example |
|---|---|---|
| Sentiment analysis | text → positive / negative / neutral | Product reviews |
| Machine translation | text in one language → another | Urdu ↔ English |
| Text summarisation | long text → short text | News digests |
| Question answering | question + text → answer | Search, chatbots |
| Speech recognition | audio → text | Voice assistants |
| Text classification | text → category | Spam, topic labelling |

## 10.6 Evaluation in NLP
- **BLEU:** compares machine translation with reference translations (n gram overlap).
- **ROUGE:** overlap for summarisation (recall oriented).
- **Perplexity:** how surprised a language model is by real text; **lower is better**.

## 10.7 Exam Tips
- Stemming is **rule based chopping** (may not give a real word); lemmatisation gives the **dictionary word**.
- TF-IDF gives **low** weight to words appearing in almost every document.
- BERT = encoder, understanding. GPT = decoder, generation.
- Bag of words **ignores word order**.

---

# 11. Recent Trends, Early AI and the Limits of AI Tools

## 11.1 A Short History (Early AI Case Studies)

| Year | Milestone | Why it matters |
|---|---|---|
| 1950 | **Turing Test** (Alan Turing, "Computing Machinery and Intelligence") | Can a machine's conversation be told apart from a human's? |
| 1956 | **Dartmouth workshop** (McCarthy, Minsky, Shannon, Rochester) | The term "Artificial Intelligence" is coined |
| 1958 | **Perceptron** (Rosenblatt) | First trainable neural model |
| 1966 | **ELIZA** (Weizenbaum) | Early chatbot using pattern matching; people over trusted it |
| 1969 | Minsky and Papert, *Perceptrons* | Showed perceptron cannot learn XOR; funding fell |
| 1970s, late 1980s | **AI winters** | Hype exceeded results; funding cut |
| 1970s | **MYCIN** | Rule based expert system for blood infections |
| 1980s | Expert systems boom (XCON / R1) | Business use of rule based AI |
| 1986 | Backpropagation popularised (Rumelhart, Hinton, Williams) | Multi layer networks become trainable |
| 1997 | **Deep Blue** beats Kasparov at chess | Brute force search + evaluation function |
| 2011 | **IBM Watson** wins Jeopardy! | Question answering at scale |
| 2012 | **AlexNet** wins ImageNet | Start of the deep learning boom (CNN + GPUs) |
| 2016 | **AlphaGo** beats Lee Sedol at Go | Deep learning + MCTS + reinforcement learning |
| 2017 | **Transformer** architecture | Basis of modern LLMs |
| 2022 onward | **ChatGPT** and other LLM assistants | Generative AI goes mainstream |

### Lessons from early AI
- **ELIZA effect:** people assign understanding to systems that only match patterns.
- **Expert systems** were brittle: they failed outside their narrow rules and were hard to maintain (knowledge acquisition bottleneck).
- **Hype cycles** caused AI winters. Promises should match evidence.

## 11.2 Narrow vs General AI
- **Narrow (weak) AI:** good at one task (chess, face recognition). All current systems.
- **General (strong) AI / AGI:** human level ability across many tasks. Not yet achieved.
- **Symbolic AI:** logic, rules, search (topics 2 to 6). **Connectionist / statistical AI:** learning from data (topics 7 to 10).

## 11.3 Recent Trends
- **Generative AI:** creates text, images, audio, code (LLMs, diffusion models).
- **Foundation models:** one large pre trained model adapted to many tasks.
- **Prompt engineering:** designing inputs to get better outputs (clear task, context, examples, format, constraints).
  - **Zero shot:** no examples. **Few shot:** a few examples in the prompt. **Chain of thought:** ask for step by step reasoning.
- **Retrieval Augmented Generation (RAG):** fetch relevant documents first, then let the model answer using them. Reduces hallucination and adds up to date knowledge.
- **AI agents and tool use:** models that call tools (search, code, APIs) to complete multi step tasks.
- **Multimodal models:** handle text + images + audio together.
- **Fine tuning, transfer learning:** adapt a pre trained model with a smaller dataset.
- **Edge AI:** run models on phones and devices.
- **Explainable AI (XAI):** methods to show why a model decided something.

## 11.4 Limits of AI Tools
- **Hallucination:** the model produces fluent but **false** information (fake citations, wrong facts) with confidence.
- **Knowledge cut off:** a model does not know events after its training data, unless given tools or documents.
- **Bias:** models learn biases present in training data (e.g. a hiring model favouring one gender).
- **Lack of true understanding / reasoning errors:** can fail simple arithmetic, counting or logic puzzles.
- **Sensitivity to prompts:** small wording changes can change the answer.
- **Privacy and security:** prompts may leak confidential data; **prompt injection** can make a tool follow hidden instructions.
- **Copyright and plagiarism** concerns in generated content.
- **Over reliance / automation bias:** people trust the output without checking.

### Responsible use checklist
- **Verify** facts and code from AI tools with trusted sources and tests.
- **Do not paste** confidential or personal data into public tools.
- **Disclose** AI use where required (university or employer policy).
- Keep a **human in the loop** for high stakes decisions (medical, legal, hiring).

## 11.5 Ethics and Society
- **Fairness, accountability, transparency** (often grouped as FAT or FATE with Ethics).
- **Privacy:** data protection laws (GDPR in Europe; Pakistan's draft Personal Data Protection Bill).
- **Deepfakes and misinformation.**
- **Job displacement and reskilling.**
- **Autonomous weapons** and safety.

## 11.6 Early AI Case Studies: GPS, ELIZA, STUDENT and MACSYMA

The HEC outline names four classic programs. Know **what each did, how, and what it taught us**.

| Program | Year, author | What it did | Technique | Lesson |
|---|---|---|---|---|
| **General Problem Solver (GPS)** | 1957 to 1959, Newell, Shaw and Simon | Aimed to solve *any* formalised problem (logic proofs, Towers of Hanoi, puzzles) | **Means ends analysis**: compare the current state with the goal, find the **difference**, apply an operator that reduces it, set up sub goals if the operator cannot yet be applied | General methods are weak: real problems need **domain knowledge**; search blows up combinatorially |
| **ELIZA** | 1964 to 1966, Joseph Weizenbaum (MIT) | Chatbot; most famous script **DOCTOR** imitated a Rogerian psychotherapist | **Keyword spotting, pattern matching and substitution** templates ("I am X" → "How long have you been X?"); no understanding | **ELIZA effect**: people attribute understanding to fluent text; ancestor of chatbots |
| **STUDENT** | 1964, Daniel Bobrow (MIT, PhD thesis) | Solved **high school algebra word problems** written in English | Pattern based NLP translated sentences into **simultaneous linear equations**, then solved them | Early natural language understanding in a **narrow domain** works; open English is much harder |
| **MACSYMA** | 1968 onward, MIT (Joel Moses and others) | **Symbolic mathematics**: integration, differentiation, simplification, equation solving | Knowledge based / expert system rules for algebra and calculus | One of the first **knowledge based systems**; ancestor of Maxima, Mathematica, Maple |

**Means ends analysis example (GPS style):** Goal: be in Islamabad; current: in Lahore. Difference: distance ~380 km. Operator: take a bus (precondition: have a ticket). Sub goal: get a ticket (precondition: be at the terminal). Sub goal: go to the terminal… Solving sub goals backwards and forwards reduces the difference step by step.

**Exam tips**
- "Means ends analysis" → **GPS**.
- "Pattern matching therapist" → **ELIZA**.
- "Algebra word problems in English" → **STUDENT**.
- "Symbolic integration" → **MACSYMA**.

## 11.7 Exam Tips
- Term "AI" coined at **Dartmouth, 1956** by **John McCarthy**.
- ELIZA used **pattern matching**, not understanding.
- Deep Blue used **search**; AlphaGo used **deep learning + MCTS + reinforcement learning**.
- A confident but false answer = **hallucination**. Fix with **RAG**, source checking, human review.

---

# 12. Python for AI

The HEC course uses **Python** to implement AI techniques (CLO-1). NSCT questions may show short Python code, sometimes generated by an AI tool, and ask what it does or where the bug is.

## 12.1 Core Syntax
```python
# variables are dynamically typed
n = 10            # int
pi = 3.14         # float
name = "Ayesha"   # str
ok = True         # bool

# indentation (not braces) defines blocks
if n % 2 == 0:
    print("even")
elif n < 0:
    print("negative")
else:
    print("odd")

for i in range(3):        # 0, 1, 2
    print(i)

while n > 0:
    n //= 2               # // is integer (floor) division, / is true division

def square(x: int) -> int:
    return x * x
```
- `7 / 2` → `3.5`; `7 // 2` → `3`; `-7 // 2` → `-4` (floors); `7 % 3` → `1`; `2 ** 10` → `1024`.
- `and`, `or`, `not` are the logical operators; `==` compares values, `is` compares identity.

## 12.2 Built-in Data Structures
| Type | Example | Mutable | Notes |
|---|---|---|---|
| `list` | `[3, 1, 2]` | Yes | Ordered; `append`, `pop`, slicing `a[1:3]` |
| `tuple` | `(3, 4)` | **No** | Fixed records, dictionary keys |
| `dict` | `{"Ali": 82}` | Yes | Hash table: O(1) average lookup |
| `set` | `{1, 2, 3}` | Yes | Unique items, fast membership `x in s` |
| `str` | `"AI"` | **No** | Immutable |

- **List comprehension:** `squares = [x*x for x in range(5) if x % 2 == 0]` → `[0, 4, 16]`.
- **Slicing:** `a[::-1]` reverses; `a[-1]` is the last item.
- **Mutable default argument trap:** `def f(a=[])` shares one list across calls; use `a=None`.

## 12.3 Search in Python (the AI course classic)
```python
from collections import deque
import heapq

def bfs(graph, start, goal):
    frontier, visited = deque([[start]]), {start}
    while frontier:
        path = frontier.popleft()          # FIFO queue → BFS
        if path[-1] == goal:
            return path
        for nxt in graph[path[-1]]:
            if nxt not in visited:
                visited.add(nxt)
                frontier.append(path + [nxt])

def a_star(graph, h, start, goal):         # graph[u] = [(v, cost), ...]
    frontier = [(h[start], 0, start, [start])]
    best_g = {start: 0}
    while frontier:
        f, g, node, path = heapq.heappop(frontier)   # smallest f = g + h
        if node == goal:
            return path, g
        for nxt, cost in graph[node]:
            g2 = g + cost
            if g2 < best_g.get(nxt, float("inf")):
                best_g[nxt] = g2
                heapq.heappush(frontier, (g2 + h[nxt], g2, nxt, path + [nxt]))
```
- Changing `popleft()` to `pop()` turns BFS into **DFS** (stack).
- `heapq` is a **min heap**; pushing `(f, …)` tuples makes A* pop the smallest f.

## 12.4 Libraries You Should Recognise
| Library | Used for |
|---|---|
| **NumPy** | Fast arrays and linear algebra (`np.array`, `dot`, broadcasting) |
| **pandas** | Tabular data (`DataFrame`, `read_csv`, `groupby`) |
| **Matplotlib / Seaborn** | Plots |
| **scikit-learn** | Classic ML: `train_test_split`, `KNeighborsClassifier`, `DecisionTreeClassifier`, `fit`, `predict`, `accuracy_score` |
| **TensorFlow / Keras, PyTorch** | Neural networks and deep learning |
| **NLTK, spaCy, Hugging Face Transformers** | NLP |

```python
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
model = KNeighborsClassifier(n_neighbors=3).fit(X_train, y_train)
print(accuracy_score(y_test, model.predict(X_test)))
```
**Common bug to spot:** fitting a scaler or the model on the **whole** dataset before splitting causes **data leakage**; fit on the training set only.

## 12.5 Exam Tips
- Python blocks are defined by **indentation**.
- `//` floors; `/` always returns a float.
- `deque.popleft()` → BFS; `list.pop()` → DFS; `heapq` → UCS / A*.
- Tuples and strings are **immutable**; lists, dicts and sets are mutable.

---

# 13. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|-------|----------------|
| Agents | PEAS = Performance, Environment, Actuators, Sensors |
| Agents | Simple reflex → Model based → Goal based → Utility based → Learning |
| Search | BFS = queue, DFS = stack, UCS = priority queue on g(n) |
| Search | BFS time/space O(b^d); DFS space O(bm); IDDFS space O(bd) |
| Search | Bidirectional O(b^(d/2)) |
| A* | f(n) = g(n) + h(n); optimal if h admissible (tree) / consistent (graph) |
| A* | Admissible: h(n) ≤ true cost; Consistent: h(n) ≤ c(n,n') + h(n') |
| A* | h = 0 → UCS; ignore g → Greedy best first |
| Local search | Simulated annealing accept prob = e^(ΔE/T) |
| Local search | 8 queens max non attacking pairs = 28 |
| Games | MAX takes max, MIN takes min; prune when α ≥ β |
| Games | Alpha beta best case O(b^(d/2)) |
| Games | Expectiminimax chance node = Σ p · value |
| Logic | P → Q ≡ ¬P ∨ Q ≡ ¬Q → ¬P |
| Logic | ∀ with →, ∃ with ∧ |
| Logic | Horn clause: at most one positive literal |
| Bayes | P(A|B) = P(B|A)·P(A) / P(B) |
| Entropy | H = −Σ p log₂ p; 50/50 → 1; pure → 0 |
| kNN | Lazy learner; odd k; scale features |
| Neuron | output = f(Σ wᵢxᵢ + b) |
| Activations | ReLU = max(0,z); Sigmoid = 1/(1+e^(−z)); Softmax sums to 1 |
| Training | w ← w − η · ∂L/∂w |
| Metrics | Accuracy = (TP+TN)/N; Precision = TP/(TP+FP); Recall = TP/(TP+FN) |
| Metrics | F1 = 2PR/(P+R); Specificity = TN/(TN+FP); AUC 0.5 = random |
| Regression | MAE, MSE, RMSE = √MSE, R² |
| NLP | TF-IDF = TF × log(N/df) |
| NLP | Stemming chops; lemmatisation gives dictionary word |
| History | Turing Test 1950; Dartmouth 1956; Deep Blue 1997; AlexNet 2012; AlphaGo 2016; Transformer 2017 |
