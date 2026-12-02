# EchoLens NSCT Prep: Analysis of Algorithms (Full Course Pack)

**Course code:** AOA
**Contents:** full revision notes + question bank of 80 questions (B-AOA-021 to B-AOA-100)
**Combined with the free tier:** the 20 free practice questions (S-AOA-01 to S-AOA-20) plus this bank give **100 questions** for this course.
**Level mix:** Analyze 18, Apply 31, Evaluate 13, Understand 18
**Answer key spread:** A 20, B 20, C 20, D 20

## Seeding notes (for Claude Code)

- Same question format as the free tier file. Question headings match `^#### B-[A-Z]+-[0-9]+$`.
- `B-` means paid **question bank**: store with `set_type = 'bank'`, locked to Single Course (AOA), Complete Pack and Pro plans.
- Everything between `### Full Notes` and `### Question Bank` is the paid notes for this course. Split it into topics at each `###` heading (the numbered sections, then the revision checklist and common traps) and store each as a locked topic (`is_free = false`). The free sample topic stays as it is.
- Each question's `Topic` field is a finer label than the notes sections; store it for topic filters.
- Fail loudly if the count of B- questions is not 80.

---

## Course: Analysis of Algorithms

### Full Notes


### 1. Why Analyse Algorithms

**Analogy: two routes to Islamabad.** One route is shorter but has many traffic signals; the other is longer but is a motorway. Which is faster depends on traffic, which is the "input". Algorithm analysis predicts how running time grows as the input grows, without needing a stopwatch.

- We count **basic steps** (comparisons, assignments) as a function of the input size **n**.
- **Best case:** the friendliest input (insertion sort on sorted data: O(n)).
- **Worst case:** the hardest input (insertion sort on reverse sorted data: O(n²)). This is what we usually quote, because it is a guarantee.
- **Average case:** the expected cost over typical inputs.
- **Input characteristics matter:** nearly sorted data, small value ranges and many duplicates can make a different algorithm the best choice.

### 2. Asymptotic Notation

| Notation | Meaning | Everyday reading |
|---|---|---|
| O(g) | Grows **no faster** than g (upper bound) | "at most" |
| Ω(g) | Grows **no slower** than g (lower bound) | "at least" |
| Θ(g) | Both O and Ω (tight bound) | "exactly this order" |
| o(g) | Grows **strictly slower** than g | "much less than" |
| ω(g) | Grows **strictly faster** than g | "much more than" |

**Rules of thumb**
- Drop constants and lower order terms: 3n² + 5n + 20 = Θ(n²).
- A **sequence** of steps: add the costs, and the biggest term wins.
- **Nested** loops: multiply the costs.

**Growth order (slowest to fastest):**
1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n!

**Small inputs:** 100n is slower than n² when n < 100. Asymptotics describe large inputs; constants matter for small ones.

#### Loop patterns to recognise

| Code pattern | Cost |
|---|---|
| `for i in range(n)` | O(n) |
| Two nested loops over n | O(n²) |
| `i = i * 2` until n | O(log n) |
| Outer loop n, inner loop doubling | O(n log n) |
| Inner loop runs i times, with i halving (n + n/2 + ...) | O(n), because the total is under 2n |
| `for j in range(i)` inside `for i in range(n)` | n(n − 1) ÷ 2 = O(n²) |

**Hidden costs:** `list.index()`, `x in list` and string concatenation inside a loop each cost O(n), so the loop becomes O(n²).

### 3. Recurrences and the Master Theorem

A recursive algorithm's cost is a **recurrence**.

| Recurrence | Example | Solution |
|---|---|---|
| T(n) = T(n − 1) + 1 | Sum a list recursively | Θ(n) |
| T(n) = T(n − 1) + n | Selection sort | Θ(n²) |
| T(n) = 2T(n − 1) + 1 | Towers of Hanoi | Θ(2ⁿ) (2ⁿ − 1 moves) |
| T(n) = T(n/2) + 1 | Binary search | Θ(log n) |
| T(n) = T(n/2) + n | Halving with a linear scan | Θ(n) |
| T(n) = 2T(n/2) + n | Merge sort | Θ(n log n) |
| T(n) = 3T(n/3) + n | Three way split | Θ(n log n) |

#### Master theorem for T(n) = aT(n/b) + f(n)

Compute **n^(log_b a)** and compare it with f(n):

1. f(n) is **smaller**: the recursion dominates, so T = Θ(n^(log_b a)).
   Example: 8T(n/2) + n² gives n³ > n², so **Θ(n³)**. And 4T(n/2) + n gives **Θ(n²)**.
2. f(n) is **equal**: multiply by log n, so T = Θ(f(n) log n).
   Example: 2T(n/2) + n gives **Θ(n log n)**.
3. f(n) is **larger**: the combine work dominates, so T = Θ(f(n)).
   Example: 2T(n/2) + n² gives **Θ(n²)**.

**Strassen:** 7T(n/2) + n² = Θ(n^2.81), slightly better than the normal Θ(n³).

### 4. Brute Force

Try every possibility. It is simple and always correct, but often too slow.

| Problem | Brute force count |
|---|---|
| Subsets of n items | 2ⁿ (20 items: about 1 million) |
| Orderings of n items | n! (60 stops: about 10⁸¹) |
| Pairs among n items | n(n − 1) ÷ 2 (1,000 points: 499,500) |
| Naive string matching | about (n − m + 1) × m |

Use brute force for tiny inputs, or as a correctness check for faster code.

### 5. Divide and Conquer

**Analogy: grading 1,000 exam copies with a team.** Split the pile, let each helper grade part of it, then combine the results.

Three steps: **divide** into subproblems, **conquer** them recursively, **combine** the answers.

#### Merge sort
- Split in half, sort each half, then **merge** in linear time.
- Merging two sorted lists of sizes m and n takes at most m + n − 1 comparisons.
- **Θ(n log n) in every case**, stable, but needs **O(n) extra memory**.

#### Quicksort
- Pick a **pivot**, partition into smaller and larger items, then recurse.
- **Lomuto partition** (pivot = last element): the pivot ends at index = number of smaller items.
- Average **O(n log n)**; worst **O(n²)** when splits are lopsided (for example, sorted input with a first or last element pivot).
- Recursion depth: log n at best, n at worst.
- Fixes: a random pivot or a median of three pivot.
- In place and usually the fastest in practice, but **not stable**.

#### Other divide and conquer ideas
- **Binary search:** T(n/2) + 1, so O(log n). About 20 comparisons for 1 million items.
- **Fast exponentiation:** a⁶⁴ needs only 6 squarings. O(log n).
- **Counting inversions:** a merge sort variant, O(n log n).
- **Maximum subarray:** divide and conquer gives O(n log n); **Kadane's algorithm** gives O(n).
- **Closest pair of points:** O(n log n), instead of n² for brute force.

### 6. Greedy Algorithms

Make the best looking choice **now** and never undo it.

It works only when the problem has:
1. **The greedy choice property:** a locally best choice can be part of a global optimum.
2. **Optimal substructure.**

| Problem | Greedy rule | Optimal? |
|---|---|---|
| Activity selection | Earliest finishing time first | Yes |
| Fractional knapsack | Highest value per kg first | Yes |
| 0 and 1 knapsack | Highest value per kg first | **No**, so use DP |
| Coin change, standard currency {1, 5, 10, 25} | Largest coin first | Yes |
| Coin change {1, 3, 4} | Largest coin first | **No** (6 = 3 + 3) |
| Huffman coding | Merge the two least frequent symbols | Yes |
| Dijkstra, Prim, Kruskal | Cheapest next step | Yes |

**Fractional knapsack example:** capacity 50 kg; A (60, 10 kg), B (100, 20 kg), C (120, 30 kg). Value per kg is 6, 5 and 4. Take A and B, then 20 kg of C: **240**. If items cannot be split, the best is B + C = **220**.

**Huffman example:** frequent symbols get short codes. Frequencies a5 b9 c12 d13 e16 f45 give 224 bits, against 300 with fixed 3 bit codes.

### 7. Dynamic Programming

**Analogy: writing answers on the board.** If the same sub question comes up again, read the answer off the board instead of solving it again.

DP needs:
1. **Optimal substructure.**
2. **Overlapping subproblems.** This is what separates DP from divide and conquer, whose subproblems never repeat.

| Style | How | Name |
|---|---|---|
| Top down | Recursion plus a cache | **Memoisation** |
| Bottom up | Fill a table in order | **Tabulation** |

#### Classic DP problems

| Problem | Recurrence idea | Cost |
|---|---|---|
| Fibonacci or staircase (1 or 2 steps) | f(n) = f(n − 1) + f(n − 2) | O(n) instead of O(2ⁿ) |
| Coin change, number of ways | Ways using each coin type in turn | O(amount × coins) |
| Coin change, fewest coins | min over coins of 1 + best(amount − coin) | O(amount × coins) |
| 0 and 1 knapsack | best(i, w) = max(skip item i, take item i) | O(n × W) |
| Longest common subsequence | Match: 1 + diagonal; else the max of left and up | O(mn) |
| Edit distance | min(insert, delete, substitute) + 1 | O(mn) |
| Longest increasing subsequence | For each i: 1 + the best earlier smaller item | O(n²), or O(n log n) |
| Matrix chain multiplication | Try every split point | O(n³) |

**Worked examples**
- LCS("AGGTAB", "GXTXAYB") = 4 ("GTAB").
- Edit distance("kitten", "sitting") = 3.
- Matrices 10×30, 30×5, 5×60: (AB)C = 4,500 multiplications, while A(BC) = 27,000.
- Grid paths with plain recursion are exponential; with memoisation they are O(rows × columns).

**Plain recursive fib call count:** calls(n) = calls(n − 1) + calls(n − 2) + 1, so fib(5) makes 15 calls.

### 8. Search Trees, Heaps and Hashing (Analysis View)

| Structure | Search | Insert | Notes |
|---|---|---|---|
| Balanced BST | O(log n) | O(log n) | Keeps order; supports range queries |
| Heap | O(n) for any item; O(1) for the min or max | O(log n) | Building one bottom up takes **O(n)** |
| Hash table | O(1) average, O(n) worst | O(1) average | Load factor α = n ÷ buckets |

- **Heap sort:** O(n log n) in every case, in place, not stable.
- **Top k from a stream:** a min heap of size k gives O(n log k).
- **Minimum tree height:** a binary tree with n nodes has height at least ⌊log₂ n⌋ (9 for 1,000 nodes).
- **Amortised analysis:** a doubling dynamic array copies under 2n items in total, so append is O(1) amortised.

### 9. Graph Algorithms

| Algorithm | Solves | Works with negative edges? | Cost |
|---|---|---|---|
| BFS | Fewest edges (unweighted) | Not applicable | O(V + E) |
| DFS | Reachability, cycles, topological order | Not applicable | O(V + E) |
| Dijkstra | Single source shortest paths | **No** | O((V + E) log V) with a heap |
| Bellman Ford | Single source shortest paths | **Yes**; also detects negative cycles | O(VE) |
| Floyd Warshall | **All pairs** shortest paths | Yes (no negative cycles) | O(V³) |

- **Bellman Ford** relaxes every edge **V − 1** times. If a V-th round still improves a distance, there is a **negative cycle**.
- **Dijkstra** finalises the closest vertex each time. A negative edge breaks that assumption.
- **DFS cycle detection (directed):** an edge back to a vertex on the current path means a cycle.
- **Complete graph:** n(n − 1) ÷ 2 edges.

**Dijkstra worked example:** edges A–B 2, A–C 5, B–C 1, B–D 4, C–D 1. From A: B = 2, C = 3 (via B), D = 4 (via C).

### 10. Minimum Spanning Trees

**Analogy: laying fibre to connect every town** with the least total cable, and with no loops.

| Algorithm | Idea | Best for |
|---|---|---|
| Kruskal | Sort the edges; add the cheapest edge that does not form a cycle (checked with **union find**) | Sparse graphs, O(E log E) |
| Prim | Grow one tree; always add the cheapest edge leaving it | Dense graphs, O(V²) with a matrix |

- With **all edge weights different**, the MST is unique.
- An MST connects V vertices with exactly V − 1 edges.

### 11. String Matching

| Algorithm | Idea | Worst case |
|---|---|---|
| Naive | Try every position | O(nm), for example "AAA...AB" with pattern "AAAB" |
| KMP | A prefix table avoids re-reading text | O(n + m) |
| Rabin Karp | A rolling hash compares windows quickly; confirm hits character by character | O(n + m) average; good for many patterns of the same length |

**KMP prefix table:** for each position, the length of the longest proper prefix that is also a suffix. "ABABC" gives [0, 0, 1, 2, 0].

### 12. Complexity Classes

| Class | Meaning | Example |
|---|---|---|
| P | Solvable in polynomial time | Sorting, shortest paths |
| NP | A given solution can be **checked** in polynomial time | Sudoku, travelling salesman (decision version) |
| NP complete | In NP, and every NP problem reduces to it | SAT, 3 colouring |
| NP hard | At least as hard as NP complete (may not be in NP) | Optimisation version of TSP |

- To show X is NP hard, **reduce a known NP complete problem to X**.
- If any NP complete problem were solved in polynomial time, then P = NP.
- **In practice:** use approximation algorithms or heuristics for large NP hard instances.

**Sorting lower bound:** there are n! orderings and each comparison has two outcomes, so at least log₂(n!) ≈ n log n comparisons are needed. Non comparison sorts (counting and radix) beat this only for limited key ranges.

| Special sort | Cost | Use when |
|---|---|---|
| Counting sort | O(n + k) | Small value range k |
| Radix sort | O(d(n + k)) | Fixed length keys (6 digits means 6 passes) |

### Quick Revision Checklist

- [ ] I can rank growth rates and simplify expressions to Θ.
- [ ] I can solve common recurrences and apply the master theorem.
- [ ] I can trace merge, partition, binary search and Kadane's algorithm.
- [ ] I know when greedy works and when DP is needed.
- [ ] I can fill small DP tables: LCS, edit distance, knapsack, coin change.
- [ ] I can choose between BFS, Dijkstra, Bellman Ford and Floyd Warshall.
- [ ] I can run Kruskal and Prim by hand.
- [ ] I can build a KMP table and explain Rabin Karp's verification step.
- [ ] I can explain P, NP and NP complete, and what to do about NP hard problems.

### Common Traps

1. Counting the visible loops but missing hidden O(n) calls inside them.
2. Using greedy for 0 and 1 knapsack or unusual coin systems.
3. Using Dijkstra with negative edges.
4. Thinking quicksort is always O(n log n).
5. Forgetting the −1 in 2ⁿ − 1 (Hanoi) and the +1 in V − 1 rounds.
6. Judging algorithms by one small benchmark.

---

### Question Bank

#### B-AOA-021
- **Course:** Analysis of Algorithms
- **Topic:** Big O notation
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Which statement is true?

**A.** n log n = O(n)
**B.** n² = O(n)
**C.** 2ⁿ = O(n³)
**D.** 5n + 3 = O(n)

**Answer:** D

**Explanation:** Big O gives an upper bound for large n, ignoring constants. 5n + 3 ≤ 6n for all n ≥ 3, so it is O(n).

**Why the other options are wrong:**
- **A.** n log n grows faster than n.
- **B.** n² grows faster than any constant times n.
- **C.** Exponential growth beats every polynomial.

---
#### B-AOA-022
- **Course:** Analysis of Algorithms
- **Topic:** Asymptotic notation
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** "Any comparison based sort needs Ω(n log n) comparisons in the worst case." What does Ω express here?

**A.** An upper bound on the work
**B.** The memory the sort needs
**C.** The exact average case
**D.** A lower bound on the work

**Answer:** D

**Explanation:** Ω gives a lower bound: no comparison sort can do better than about n log n comparisons in the worst case.

**Why the other options are wrong:**
- **A.** Upper bounds are written with O.
- **B.** The statement is about comparisons, not memory.
- **C.** Ω says nothing exact about the average case.

---
#### B-AOA-023
- **Course:** Analysis of Algorithms
- **Topic:** Asymptotic notation
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Which of these is true? (Little o means "grows strictly slower than".)

**A.** 2n = o(n)
**B.** n² = o(n²)
**C.** n² = o(n)
**D.** n = o(n²)

**Answer:** D

**Explanation:** n ÷ n² = 1 ÷ n, which goes to 0 as n grows, so n grows strictly slower than n².

**Why the other options are wrong:**
- **A.** 2n and n differ only by a constant factor.
- **B.** A function never grows strictly slower than itself.
- **C.** n² grows faster than n.

---
#### B-AOA-024
- **Course:** Analysis of Algorithms
- **Topic:** Growth rates
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Which list is in increasing order of growth?

**A.** n², n log n, √n, log n, 2ⁿ
**B.** √n, log n, n², n log n, 2ⁿ
**C.** log n, n log n, √n, 2ⁿ, n²
**D.** log n, √n, n log n, n², 2ⁿ

**Answer:** D

**Explanation:** Logarithms grow slowest, then roots, then n log n, then polynomials such as n², then exponentials.

**Why the other options are wrong:**
- **A.** The first four are in decreasing order.
- **B.** log n grows more slowly than √n, and n log n more slowly than n².
- **C.** √n grows more slowly than n log n, and n² more slowly than 2ⁿ.

---
#### B-AOA-025
- **Course:** Analysis of Algorithms
- **Topic:** Comparing algorithms
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Algorithm A takes 100n steps and algorithm B takes n² steps. For which input sizes is B faster?

**A.** When n is greater than 100
**B.** For every input size
**C.** When n is less than 100
**D.** For no input size

**Answer:** C

**Explanation:** B is faster when n² < 100n, which means n < 100. For larger inputs, A's linear growth wins. Asymptotic analysis describes large inputs; constants matter for small ones.

**Why the other options are wrong:**
- **A.** For large n, n² grows past 100n.
- **B.** For n above 100, B is slower.
- **D.** For small n, B is faster.

---
#### B-AOA-026
- **Course:** Analysis of Algorithms
- **Topic:** Loop analysis
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** What is the time complexity of this code?

```python
for i in range(n):
    j = 1
    while j < n:
        j *= 2
```

**A.** O(n)
**B.** O(log n)
**C.** O(n² log n)
**D.** O(n log n)

**Answer:** D

**Explanation:** The outer loop runs n times. The inner loop doubles j, so it runs about log₂ n times. Total: n × log n.

**Why the other options are wrong:**
- **A.** The inner loop is not constant time.
- **B.** The outer loop adds a factor of n.
- **C.** The inner loop is logarithmic, so there is no n² factor.

---
#### B-AOA-027
- **Course:** Analysis of Algorithms
- **Topic:** Loop analysis
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** What is the time complexity of this code?

```python
i = n
while i > 0:
    for j in range(i):
        pass
    i //= 2
```

**A.** O(n²)
**B.** O(log n)
**C.** O(n log n)
**D.** O(n)

**Answer:** D

**Explanation:** The inner loop runs n, then n/2, then n/4 and so on. That sum is under 2n, so the total is O(n).

**Why the other options are wrong:**
- **A.** Halving i keeps the total linear.
- **B.** Each pass does i steps, not 1.
- **C.** The passes shrink, so they do not each cost n.

---
#### B-AOA-028
- **Course:** Analysis of Algorithms
- **Topic:** Best, worst and average case
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** What is the best case running time of insertion sort, and when does it happen?

**A.** O(n), when the input is already sorted
**B.** O(n log n), when the input is random
**C.** O(1), when the list has one million items
**D.** O(n²), when the input is already sorted

**Answer:** A

**Explanation:** On sorted input, each new item is compared once and stays in place, so insertion sort does about n comparisons.

**Why the other options are wrong:**
- **B.** Insertion sort on random input is O(n²).
- **C.** Every item must be looked at at least once.
- **D.** O(n²) is the worst case, for reverse sorted input.

---
#### B-AOA-029
- **Course:** Analysis of Algorithms
- **Topic:** Recurrences
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Solve the recurrence T(n) = T(n − 1) + n, with T(1) = 1.

**A.** Θ(n)
**B.** Θ(n log n)
**C.** Θ(n²)
**D.** Θ(2ⁿ)

**Answer:** C

**Explanation:** Unrolling gives n + (n − 1) + ... + 1 = n(n + 1) ÷ 2, which is Θ(n²). Selection sort follows this pattern.

**Why the other options are wrong:**
- **A.** Each level adds n work, not 1.
- **B.** The problem shrinks by 1 each time, not by half.
- **D.** There is only one recursive call per level.

---
#### B-AOA-030
- **Course:** Analysis of Algorithms
- **Topic:** Recurrences
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Solve the recurrence T(n) = T(n − 1) + 1, with T(1) = 1.

**A.** Θ(1)
**B.** Θ(log n)
**C.** Θ(n)
**D.** Θ(n²)

**Answer:** C

**Explanation:** Each step adds 1, and there are n steps, so T(n) = n. Linear recursion, such as summing a list, follows this pattern.

**Why the other options are wrong:**
- **A.** The work grows with n.
- **B.** The problem shrinks by 1, not by half.
- **D.** Each level adds only 1 unit of work.

---
#### B-AOA-031
- **Course:** Analysis of Algorithms
- **Topic:** Recurrences
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** The Towers of Hanoi solution follows T(n) = 2T(n − 1) + 1. What is its growth?

**A.** Θ(n)
**B.** Θ(n²)
**C.** Θ(2ⁿ)
**D.** Θ(n log n)

**Answer:** C

**Explanation:** Two calls on n − 1 double the work at each level, so T(n) = 2ⁿ − 1.

**Why the other options are wrong:**
- **A.** Two recursive calls make it far more than linear.
- **B.** Doubling at every level is exponential.
- **D.** The problem shrinks by 1, not by half.

---
#### B-AOA-032
- **Course:** Analysis of Algorithms
- **Topic:** Master theorem
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Solve T(n) = 8T(n/2) + n² using the master theorem.

**A.** Θ(n²)
**B.** Θ(n² log n)
**C.** Θ(n³)
**D.** Θ(n log n)

**Answer:** C

**Explanation:** a = 8 and b = 2, so n^(log₂8) = n³. The extra work, n², is smaller, so the recursion dominates: Θ(n³).

**Why the other options are wrong:**
- **A.** The 8 subproblems add more than n² work.
- **B.** The log factor appears only when f(n) equals n³.
- **D.** This is far too small for 8 subproblems.

---
#### B-AOA-033
- **Course:** Analysis of Algorithms
- **Topic:** Master theorem
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Solve T(n) = 2T(n/2) + n² using the master theorem.

**A.** Θ(n log n)
**B.** Θ(n² log n)
**C.** Θ(n²)
**D.** Θ(n³)

**Answer:** C

**Explanation:** n^(log₂2) = n. The combine cost n² is larger, so it dominates the total: Θ(n²).

**Why the other options are wrong:**
- **A.** That would be the answer if the combine cost were n.
- **B.** The log factor needs f(n) to equal n.
- **D.** There is no source of n³ work.

---
#### B-AOA-034
- **Course:** Analysis of Algorithms
- **Topic:** Master theorem
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Solve T(n) = T(n/2) + n.

**A.** Θ(log n)
**B.** Θ(n log n)
**C.** Θ(n²)
**D.** Θ(n)

**Answer:** D

**Explanation:** The work is n + n/2 + n/4 + ..., which is under 2n. So T(n) = Θ(n).

**Why the other options are wrong:**
- **A.** Each level does linear work, not constant work.
- **B.** The levels shrink, so they do not each cost n.
- **C.** Nothing here grows quadratically.

---
#### B-AOA-035
- **Course:** Analysis of Algorithms
- **Topic:** Divide and conquer
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** Normal divide and conquer matrix multiplication uses 8 half size products: T(n) = 8T(n/2) + n². Strassen's method uses 7: T(n) = 7T(n/2) + n². Why is Strassen faster?

**A.** It runs in Θ(n^2.81) instead of Θ(n³)
**B.** It runs in Θ(n²) instead of Θ(n³)
**C.** It skips the additions entirely
**D.** It only works for matrices of size 2 by 2

**Answer:** A

**Explanation:** With a = 7, the cost is n^(log₂7) ≈ n^2.81, slightly below n³. Saving one multiplication per level adds up over the levels.

**Why the other options are wrong:**
- **B.** The time does not drop all the way to n².
- **C.** Strassen actually uses more additions.
- **D.** It works for any size, after padding.

---
#### B-AOA-036
- **Course:** Analysis of Algorithms
- **Topic:** Brute force
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A brute force solution checks every subset of 20 items. About how many subsets is that?

**A.** 400
**B.** 20 factorial orderings
**C.** About one million
**D.** About 20,000

**Answer:** C

**Explanation:** Each item is either in or out, so there are 2²⁰ = 1,048,576 subsets, about a million. At 40 items, it becomes about 10¹².

**Why the other options are wrong:**
- **A.** 400 is 20², not 2²⁰.
- **B.** 20 factorial counts orderings, not subsets.
- **D.** This is far too small.

---
#### B-AOA-037
- **Course:** Analysis of Algorithms
- **Topic:** Brute force string matching
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Naive string matching searches a 1,000 character text for a 10 character pattern. About how many character comparisons happen in the worst case?

**A.** About 1,000
**B.** About 1,010
**C.** About 100,000
**D.** About 10,000

**Answer:** D

**Explanation:** There are about 1,000 − 10 + 1 = 991 starting positions, each comparing up to 10 characters. 991 × 10 ≈ 10,000.

**Why the other options are wrong:**
- **A.** That would be true only if each position needed one comparison.
- **B.** This adds the lengths instead of multiplying them.
- **C.** This is ten times too many.

---
#### B-AOA-038
- **Course:** Analysis of Algorithms
- **Topic:** Brute force
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A brute force closest pair method compares every pair of 1,000 GPS points. How many pairs does it check?

**A.** 1,000
**B.** 1,000,000
**C.** 499,500
**D.** 999

**Answer:** C

**Explanation:** The number of pairs is n(n − 1) ÷ 2 = 1,000 × 999 ÷ 2 = 499,500. Divide and conquer reduces this to O(n log n).

**Why the other options are wrong:**
- **A.** Every point is compared with many others.
- **B.** This counts each pair twice and includes self pairs.
- **D.** That is the number of comparisons for just one point.

---
#### B-AOA-039
- **Course:** Analysis of Algorithms
- **Topic:** Input sensitive choice
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A list of 50,000 roll numbers is already sorted. Each day, a few new roll numbers are added at the end, and the list must be sorted again. Which algorithm is the best fit?

**A.** Insertion sort
**B.** Selection sort
**C.** Heap sort
**D.** Quicksort with first element pivot

**Answer:** A

**Explanation:** Insertion sort runs in near linear time on nearly sorted data, because each item moves only a little.

**Why the other options are wrong:**
- **B.** Selection sort is always O(n²).
- **C.** Heap sort does not take advantage of existing order.
- **D.** Nearly sorted input is quicksort's worst case with this pivot rule.

---
#### B-AOA-040
- **Course:** Analysis of Algorithms
- **Topic:** Analysing AI generated code
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** An AI assistant says this function is O(n) "because it has only one loop". What is the correct judgement?

```python
def positions(items):
    result = []
    for x in items:
        result.append(items.index(x))
    return result
```

**A.** Correct, since a single loop is always O(n)
**B.** Correct, since Python lists are hash tables
**C.** Wrong, since append() makes it O(n³)
**D.** Wrong: index() scans, so it is O(n²)

**Answer:** D

**Explanation:** items.index(x) searches the list from the start, which costs up to n steps. Calling it n times gives O(n²). Count the cost of the calls inside the loop, not just the loops you can see.

**Why the other options are wrong:**
- **A.** Hidden costs inside the loop matter.
- **B.** Python lists are dynamic arrays, not hash tables.
- **C.** append() runs in O(1) on average.

---
#### B-AOA-041
- **Course:** Analysis of Algorithms
- **Topic:** Merge sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** The merge step of merge sort combines [1, 4, 7] and [2, 3, 9]. How many comparisons does it make?

**A.** 3
**B.** 6
**C.** 5
**D.** 9

**Answer:** C

**Explanation:** The comparisons are 1 vs 2, 4 vs 2, 4 vs 3, 4 vs 9 and 7 vs 9. That is 5 comparisons. Once the first list is empty, 9 is copied without comparing.

**Why the other options are wrong:**
- **A.** Every output item except the last needs a comparison here.
- **B.** The last item is copied without a comparison.
- **D.** Merging is linear; it does not compare every pair.

---
#### B-AOA-042
- **Course:** Analysis of Algorithms
- **Topic:** Quicksort partition
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** Lomuto partition uses the last element as the pivot. Applied to [7, 2, 9, 4, 5], at which index (counting from 0) does the pivot 5 end up?

**A.** 1
**B.** 4
**C.** 3
**D.** 2

**Answer:** D

**Explanation:** Two values, 2 and 4, are smaller than 5. They move to the front, and the pivot goes right after them, at index 2. The result is [2, 4, 5, 7, 9].

**Why the other options are wrong:**
- **A.** Two items are smaller than the pivot, so it lands after both.
- **B.** The pivot moves from the end into its sorted position.
- **C.** Only two items are smaller, not three.

---
#### B-AOA-043
- **Course:** Analysis of Algorithms
- **Topic:** Quicksort
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** What is quicksort's recursion depth in the best case and in the worst case?

**A.** Best O(1), worst O(log n)
**B.** Best O(n), worst O(n²)
**C.** Best O(log n), worst O(n)
**D.** Best O(log n), worst O(log n)

**Answer:** C

**Explanation:** Balanced splits halve the problem, giving depth log n. Always splitting off one item gives depth n, which can also overflow the stack.

**Why the other options are wrong:**
- **A.** Even the best case needs log n levels.
- **B.** These are time costs, not depths.
- **D.** Bad pivots make the depth linear.

---
#### B-AOA-044
- **Course:** Analysis of Algorithms
- **Topic:** Merge sort
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A low memory device must sort a large array, and every byte of RAM counts. What is merge sort's main drawback compared with heap sort?

**A.** Merge sort is O(n²) in the worst case
**B.** Merge sort is not a comparison sort
**C.** Merge sort cannot sort integers
**D.** Merge sort needs O(n) extra memory

**Answer:** D

**Explanation:** Standard merge sort needs a temporary array as large as the input. Heap sort sorts in place with O(1) extra memory.

**Why the other options are wrong:**
- **A.** Merge sort is O(n log n) in every case.
- **B.** Merge sort is a comparison sort.
- **C.** Merge sort sorts any comparable items.

---
#### B-AOA-045
- **Course:** Analysis of Algorithms
- **Topic:** Binary search
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Binary search looks for 31 in [3, 8, 12, 17, 25, 31, 40] and compares with the middle element each time. How many comparisons are made?

**A.** 1
**B.** 3
**C.** 4
**D.** 2

**Answer:** D

**Explanation:** The middle is index 3 (17). 31 is bigger, so search indexes 4 to 6. Their middle is index 5, which is 31: found after 2 comparisons.

**Why the other options are wrong:**
- **A.** The first middle element is 17, not 31.
- **B.** The second comparison already finds it.
- **C.** Binary search never needs this many on 7 items.

---
#### B-AOA-046
- **Course:** Analysis of Algorithms
- **Topic:** Maximum subarray
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Using Kadane's algorithm, what is the largest sum of a contiguous part of [−2, 1, −3, 4, −1, 2, 1, −5, 4]?

**A.** 4
**B.** 5
**C.** 6
**D.** 7

**Answer:** C

**Explanation:** The best run is [4, −1, 2, 1], which sums to 6. Kadane's algorithm keeps a running best ending at each position, in O(n) time.

**Why the other options are wrong:**
- **A.** 4 is a single element; extending the run does better.
- **B.** This misses the final 1 in the run.
- **D.** No contiguous run adds up to 7.

---
#### B-AOA-047
- **Course:** Analysis of Algorithms
- **Topic:** Fractional knapsack
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A truck holds 50 kg. Items (value, weight): A (60, 10), B (100, 20), C (120, 30). Items can be split. Using greedy by value per kg, what is the maximum value?

**A.** 240
**B.** 220
**C.** 180
**D.** 160

**Answer:** A

**Explanation:** The value per kg is A 6, B 5, C 4. Take all of A and B (30 kg, value 160), then 20 of C's 30 kg, worth 80. Total 240.

**Why the other options are wrong:**
- **B.** 220 is the best if items cannot be split.
- **C.** This does not use the full capacity well.
- **D.** This stops after A and B, wasting 20 kg.

---
#### B-AOA-048
- **Course:** Analysis of Algorithms
- **Topic:** 0 and 1 knapsack
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Same truck (50 kg) and items: A (60, 10), B (100, 20), C (120, 30). This time items cannot be split. What is the maximum value?

**A.** 240
**B.** 280
**C.** 220
**D.** 180

**Answer:** C

**Explanation:** The best choice is B + C (50 kg, value 220). Greedy by value per kg picks A + B (160) and then cannot fit C, which shows why 0 and 1 knapsack needs dynamic programming.

**Why the other options are wrong:**
- **A.** 240 needs a fraction of C.
- **B.** All three together weigh 60 kg, which does not fit.
- **D.** A + C is only 180.

---
#### B-AOA-049
- **Course:** Analysis of Algorithms
- **Topic:** Huffman coding
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** A file has 100 characters with frequencies a 5, b 9, c 12, d 13, e 16, f 45. Huffman coding gives code lengths f 1, c 3, d 3, e 3, a 4, b 4. How many bits does the encoded file use?

**A.** 300
**B.** 256
**C.** 200
**D.** 224

**Answer:** D

**Explanation:** 45×1 + 12×3 + 13×3 + 16×3 + 5×4 + 9×4 = 45 + 36 + 39 + 48 + 20 + 36 = 224 bits. A fixed 3 bit code would need 300.

**Why the other options are wrong:**
- **A.** 300 is the fixed length cost.
- **B.** This does not match the frequencies.
- **C.** Recheck the sum; it is 224.

---
#### B-AOA-050
- **Course:** Analysis of Algorithms
- **Topic:** Greedy algorithms
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** What is the greedy choice property?

**A.** A locally best choice can lead to an optimum
**B.** Every subproblem must be solved more than once
**C.** The input must already be sorted
**D.** Only exponential time algorithms are allowed

**Answer:** A

**Explanation:** A greedy algorithm is correct only if making the best looking choice now never rules out an optimal overall solution.

**Why the other options are wrong:**
- **B.** That describes overlapping subproblems in DP.
- **C.** Many greedy algorithms sort first, but sorted input is not the property itself.
- **D.** Greedy algorithms are usually fast.

---
#### B-AOA-051
- **Course:** Analysis of Algorithms
- **Topic:** Greedy algorithms
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** For which coin system does "always take the largest coin that fits" give the fewest coins for every amount?

**A.** {1, 3, 4}
**B.** {1, 7, 10}
**C.** {1, 5, 10, 25}
**D.** {1, 6, 9, 20, 50}

**Answer:** C

**Explanation:** Standard currency systems like {1, 5, 10, 25} are designed so greedy works. The others fail: 6 with {1, 3, 4}, 14 with {1, 7, 10}, and 12 with {1, 6, 9}.

**Why the other options are wrong:**
- **A.** For 6, greedy gives 4 + 1 + 1 instead of 3 + 3.
- **B.** For 14, greedy gives 10 + 1 + 1 + 1 + 1 instead of 7 + 7.
- **D.** For 12, greedy gives 9 + 1 + 1 + 1 instead of 6 + 6.

---
#### B-AOA-052
- **Course:** Analysis of Algorithms
- **Topic:** Heaps
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** What is the time complexity of building a heap from n unordered items using the bottom up heapify method?

**A.** O(n)
**B.** O(n log n)
**C.** O(log n)
**D.** O(n²)

**Answer:** A

**Explanation:** Most nodes are near the bottom and sink only a little. Adding up the actual work gives O(n), even though a single sift down can take log n.

**Why the other options are wrong:**
- **B.** That is the cost of inserting the items one at a time.
- **C.** Every item must be touched at least once.
- **D.** Heap building is never quadratic.

---
#### B-AOA-053
- **Course:** Analysis of Algorithms
- **Topic:** Heap sort
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Which statement about heap sort is correct?

**A.** O(n log n) worst case and sorts in place
**B.** O(n) worst case and needs O(n) extra space
**C.** O(n²) worst case like quicksort
**D.** Stable and O(n) for sorted input

**Answer:** A

**Explanation:** Heap sort builds a heap, then removes the maximum n times at log n each. It uses no extra array.

**Why the other options are wrong:**
- **B.** No comparison sort is O(n) in the worst case.
- **C.** Heap sort has no quadratic worst case.
- **D.** Heap sort is not stable, and it does not speed up on sorted input.

---
#### B-AOA-054
- **Course:** Analysis of Algorithms
- **Topic:** Heaps
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A live system receives 1 million exam scores one at a time and must report the top 10 at any moment. Which approach is best?

**A.** Sort all scores again after every arrival
**B.** Store all scores in an unsorted list and scan for the maximum
**C.** Keep a min heap of size 10, replacing its root when needed
**D.** Keep a max heap of all 1 million scores

**Answer:** C

**Explanation:** The size 10 min heap holds the current top 10, with the smallest of them at the root. Each new score costs O(log 10), so the total is O(n log k).

**Why the other options are wrong:**
- **A.** Sorting a million items on every arrival is far too slow.
- **B.** Finding the top 10 needs repeated scans.
- **D.** This works, but uses much more memory and time than needed.

---
#### B-AOA-055
- **Course:** Analysis of Algorithms
- **Topic:** Hashing analysis
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A hash table uses chaining. It stores 1,000 keys in 250 buckets with a good hash function. What is the average chain length?

**A.** 1
**B.** 4
**C.** 250
**D.** 1,000

**Answer:** B

**Explanation:** The load factor is 1,000 ÷ 250 = 4, which is the average number of keys per bucket. Search cost is O(1 + load factor).

**Why the other options are wrong:**
- **A.** That would need 1,000 buckets.
- **C.** That is the number of buckets.
- **D.** That is the total number of keys.

---
#### B-AOA-056
- **Course:** Analysis of Algorithms
- **Topic:** Tree height
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** What is the minimum possible height, counted in edges, of a binary tree with 1,000 nodes?

**A.** 9
**B.** 10
**C.** 500
**D.** 999

**Answer:** A

**Explanation:** A complete tree of height h holds up to 2^(h+1) − 1 nodes. Height 8 holds 511, which is too few. Height 9 holds 1,023, which is enough. So the minimum is 9.

**Why the other options are wrong:**
- **B.** Height 9 already fits 1,023 nodes.
- **C.** Far fewer levels are needed for 1,000 nodes.
- **D.** That is the maximum height, for a chain.

---
#### B-AOA-057
- **Course:** Analysis of Algorithms
- **Topic:** Divide and conquer
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** An inversion is a pair (i, j) with i < j but a[i] > a[j]. How many inversions are in [3, 1, 2]?

**A.** 0
**B.** 1
**C.** 3
**D.** 2

**Answer:** D

**Explanation:** The pairs (3, 1) and (3, 2) are out of order; (1, 2) is in order. That makes 2. A merge sort variant counts inversions in O(n log n).

**Why the other options are wrong:**
- **A.** 3 comes before smaller numbers.
- **B.** 3 is out of order with both 1 and 2.
- **C.** The pair (1, 2) is in order.

---
#### B-AOA-058
- **Course:** Analysis of Algorithms
- **Topic:** Divide and conquer
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** How many multiplications does exponentiation by repeated squaring need to compute a⁶⁴?

**A.** 63
**B.** 32
**C.** 6
**D.** 8

**Answer:** C

**Explanation:** Square repeatedly: a², a⁴, a⁸, a¹⁶, a³², a⁶⁴. That is 6 multiplications instead of 63. In general it takes O(log n).

**Why the other options are wrong:**
- **A.** 63 is the naive method.
- **B.** This halves the naive count only once.
- **D.** 64 is 2⁶, so 6 squarings are enough.

---
#### B-AOA-059
- **Course:** Analysis of Algorithms
- **Topic:** Sorting large data
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A server must sort a 10 GB log file, but has only 1 GB of RAM. Which approach fits?

**A.** Load everything and use quicksort in memory
**B.** External merge sort with sorted chunks on disk
**C.** Bubble sort, since it needs little extra memory
**D.** Binary search to place every line as it is read

**Answer:** B

**Explanation:** External merge sort sorts chunks that fit in RAM, writes them to disk, then merges the sorted chunks in a few passes. It minimises slow disk reads and writes.

**Why the other options are wrong:**
- **A.** The data does not fit in memory.
- **C.** Bubble sort is O(n²), hopeless at this size.
- **D.** Insertion into an array still shifts huge amounts of data.

---
#### B-AOA-060
- **Course:** Analysis of Algorithms
- **Topic:** Judging AI advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** An AI assistant recommends bubble sort to sort 5 million student records "because it is simple". What is the best response?

**A.** Accept it, since simple code is always best
**B.** Reject it and use an O(n log n) library sort
**C.** Accept it, but run it at night
**D.** Reject sorting and search the records unsorted

**Answer:** B

**Explanation:** Bubble sort does about n² ÷ 2 ≈ 1.25 × 10¹³ comparisons here, which takes hours. Built in library sorts are O(n log n), well tested, and just as easy to call.

**Why the other options are wrong:**
- **A.** Simplicity does not justify a quadratic algorithm at this scale.
- **C.** Running it at night does not fix the cost.
- **D.** Unsorted data makes later lookups slower.

---
#### B-AOA-061
- **Course:** Analysis of Algorithms
- **Topic:** Dynamic programming
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Merge sort and Fibonacci are both recursive. Which property makes Fibonacci a good fit for dynamic programming, but not merge sort?

**A.** Overlapping subproblems
**B.** Having a recursive structure
**C.** Use of arrays
**D.** Logarithmic depth

**Answer:** A

**Explanation:** Plain Fibonacci solves the same subproblems again and again, so storing their answers saves huge amounts of work. Merge sort's halves never repeat.

**Why the other options are wrong:**
- **B.** Both are recursive.
- **C.** Arrays are not the deciding property.
- **D.** Depth has nothing to do with whether DP helps.

---
#### B-AOA-062
- **Course:** Analysis of Algorithms
- **Topic:** Dynamic programming
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** You can climb a staircase 1 or 2 steps at a time. In how many different ways can you climb 5 steps?

**A.** 5
**B.** 10
**C.** 13
**D.** 8

**Answer:** D

**Explanation:** ways(n) = ways(n − 1) + ways(n − 2), with ways(1) = 1 and ways(2) = 2. That gives 1, 2, 3, 5, 8, so 5 steps can be climbed in 8 ways.

**Why the other options are wrong:**
- **A.** 5 is the number of ways for 4 steps.
- **B.** This does not follow the recurrence.
- **C.** 13 is the number of ways for 6 steps.

---
#### B-AOA-063
- **Course:** Analysis of Algorithms
- **Topic:** Dynamic programming
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Using unlimited coins of 1, 2 and 5, in how many different ways can you make 5? Order does not matter.

**A.** 3
**B.** 4
**C.** 5
**D.** 6

**Answer:** B

**Explanation:** The ways are 5; 2 + 2 + 1; 2 + 1 + 1 + 1; and 1 + 1 + 1 + 1 + 1. That is 4 ways.

**Why the other options are wrong:**
- **A.** This misses one of the combinations.
- **C.** This counts some combination twice.
- **D.** This counts different orders as different ways.

---
#### B-AOA-064
- **Course:** Analysis of Algorithms
- **Topic:** Longest common subsequence
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** What is the length of the longest common subsequence of "AGGTAB" and "GXTXAYB"?

**A.** 3
**B.** 5
**C.** 4
**D.** 6

**Answer:** C

**Explanation:** "GTAB" appears in order in both strings, and no common subsequence of length 5 exists. So the length is 4.

**Why the other options are wrong:**
- **A.** A longer common subsequence exists.
- **B.** Only 4 characters can be matched in order.
- **D.** That is the whole first string, which does not appear in the second.

---
#### B-AOA-065
- **Course:** Analysis of Algorithms
- **Topic:** Edit distance
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** What is the edit distance (insertions, deletions and substitutions) from "kitten" to "sitting"?

**A.** 2
**B.** 4
**C.** 3
**D.** 5

**Answer:** C

**Explanation:** Substitute k with s, substitute e with i, and insert g at the end. That is 3 edits, and no shorter sequence exists.

**Why the other options are wrong:**
- **A.** Two changes cannot handle both substitutions and the extra letter.
- **B.** One edit too many; three are enough.
- **D.** This counts more edits than needed.

---
#### B-AOA-066
- **Course:** Analysis of Algorithms
- **Topic:** 0 and 1 knapsack
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A bag holds 7 kg. Items (weight, value): (1, 1), (3, 4), (4, 5), (5, 7). Each item can be taken at most once. What is the maximum value?

**A.** 8
**B.** 10
**C.** 12
**D.** 9

**Answer:** D

**Explanation:** The best pair is 3 kg + 4 kg = 7 kg, with value 4 + 5 = 9. Alternatives such as 5 + 1 (value 8) are lower.

**Why the other options are wrong:**
- **A.** 5 kg + 1 kg gives only 8.
- **B.** No combination within 7 kg reaches 10.
- **C.** Reaching 12 would need more than 7 kg.

---
#### B-AOA-067
- **Course:** Analysis of Algorithms
- **Topic:** Matrix chain multiplication
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** A is 10 × 30, B is 30 × 5 and C is 5 × 60. What is the minimum number of scalar multiplications to compute A × B × C?

**A.** 4,500
**B.** 27,000
**C.** 9,000
**D.** 6,000

**Answer:** A

**Explanation:** (AB)C costs 10×30×5 + 10×5×60 = 1,500 + 3,000 = 4,500. A(BC) costs 30×5×60 + 10×30×60 = 9,000 + 18,000 = 27,000. The order matters a lot.

**Why the other options are wrong:**
- **B.** That is the cost of A(BC).
- **C.** That is only the cost of computing BC.
- **D.** This does not match either order.

---
#### B-AOA-068
- **Course:** Analysis of Algorithms
- **Topic:** Dynamic programming
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A recursive function stores each result in a dictionary the first time it is computed, and reuses it on later calls. What is this technique called?

**A.** Tabulation
**B.** Backtracking
**C.** Memoisation
**D.** Branch and bound

**Answer:** C

**Explanation:** Memoisation is top down DP: recurse normally, but cache the answers. Tabulation is bottom up: fill a table in order.

**Why the other options are wrong:**
- **A.** Tabulation fills a table without recursion.
- **B.** Backtracking explores choices and undoes them.
- **D.** Branch and bound prunes a search using bounds.

---
#### B-AOA-069
- **Course:** Analysis of Algorithms
- **Topic:** Dynamic programming cost
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** An LCS DP compares two DNA strings of lengths 1,000 and 2,000. About how many table cells does it fill?

**A.** 3,000
**B.** 2,000,000
**C.** 1,000,000
**D.** 2²⁰⁰⁰

**Answer:** B

**Explanation:** The table is (m + 1) × (n + 1), which is about 1,000 × 2,000 = 2 million cells. The time is O(mn).

**Why the other options are wrong:**
- **A.** This adds the lengths instead of multiplying them.
- **C.** This uses 1,000 for both strings.
- **D.** That is the brute force count of subsequences.

---
#### B-AOA-070
- **Course:** Analysis of Algorithms
- **Topic:** Longest increasing subsequence
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** What is the length of the longest strictly increasing subsequence of [10, 9, 2, 5, 3, 7, 101, 18]?

**A.** 3
**B.** 5
**C.** 6
**D.** 4

**Answer:** D

**Explanation:** One longest choice is 2, 3, 7, 18 (or 2, 5, 7, 101). Both have length 4, and none longer exists.

**Why the other options are wrong:**
- **A.** Longer increasing runs exist.
- **B.** No five numbers are in increasing order.
- **C.** Most of the list is not increasing.

---
#### B-AOA-071
- **Course:** Analysis of Algorithms
- **Topic:** Applying DP
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A spell checker must suggest the dictionary words closest to a mistyped word such as "recieve". Which technique measures how close two words are?

**A.** Edit distance using dynamic programming
**B.** Binary search on word length
**C.** Counting how many letters the words share
**D.** Sorting the letters of each word

**Answer:** A

**Explanation:** Edit distance counts the fewest insertions, deletions and substitutions needed. It captures typing mistakes, and DP computes it in O(mn).

**Why the other options are wrong:**
- **B.** Length alone does not say how similar the words are.
- **C.** Shared letters ignore order.
- **D.** Sorting letters finds anagrams, not typos.

---
#### B-AOA-072
- **Course:** Analysis of Algorithms
- **Topic:** Improving AI generated code
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** An AI assistant wrote this to count paths in a grid, moving only right or down. It takes forever on a 30 × 30 grid. What is the best fix?

```python
def paths(r, c):
    if r == 0 or c == 0:
        return 1
    return paths(r - 1, c) + paths(r, c - 1)
```

**A.** Buy a faster server to run it on
**B.** Cache results so each (r, c) is solved once
**C.** Convert the code to C++ without other changes
**D.** Add a print statement to monitor progress

**Answer:** B

**Explanation:** The plain recursion recomputes the same cells exponentially many times. With memoisation or a table, each cell is computed once, so the time is O(rows × columns).

**Why the other options are wrong:**
- **A.** Exponential growth beats any hardware upgrade.
- **C.** A faster language does not change exponential time.
- **D.** Printing does not speed anything up.

---
#### B-AOA-073
- **Course:** Analysis of Algorithms
- **Topic:** Bellman Ford
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** How many rounds of relaxing every edge does Bellman Ford need on a graph with 6 vertices to find all shortest paths, assuming no negative cycles?

**A.** 6
**B.** 15
**C.** 5
**D.** 36

**Answer:** C

**Explanation:** A shortest path uses at most V − 1 edges, so V − 1 = 5 rounds are enough.

**Why the other options are wrong:**
- **A.** A sixth round is only used to detect negative cycles.
- **B.** This is the number of pairs, not rounds.
- **D.** This is V².

---
#### B-AOA-074
- **Course:** Analysis of Algorithms
- **Topic:** All pairs shortest paths
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Floyd Warshall finds shortest paths between all pairs of 100 cities. About how many basic steps does it take?

**A.** 10,000
**B.** 1,000,000
**C.** 100
**D.** 2 to the power 100

**Answer:** B

**Explanation:** Floyd Warshall has three nested loops over the vertices, so it takes V³ = 100³ = 10⁶ steps.

**Why the other options are wrong:**
- **A.** That is V², the size of the distance table.
- **C.** That is just V.
- **D.** It is polynomial, not exponential.

---
#### B-AOA-075
- **Course:** Analysis of Algorithms
- **Topic:** Dijkstra's algorithm
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** What is the time complexity of Dijkstra's algorithm using a binary heap priority queue?

**A.** O(V²E)
**B.** O((V + E) log V)
**C.** O(V + E), like BFS
**D.** O(E²)

**Answer:** B

**Explanation:** Each vertex is removed from the heap once and each edge may update the heap once, and every heap operation costs O(log V).

**Why the other options are wrong:**
- **A.** This is far worse than the real cost.
- **C.** Linear time is possible only for unweighted graphs, using BFS.
- **D.** This does not match the algorithm.

---
#### B-AOA-076
- **Course:** Analysis of Algorithms
- **Topic:** Depth first search
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** How does DFS detect a cycle in a directed graph?

**A.** It meets an edge back to the current path
**B.** It visits the same vertex in two separate searches
**C.** It finds a vertex with no outgoing edges
**D.** It finishes in fewer steps than the edge count

**Answer:** A

**Explanation:** An edge back to a vertex that is still on the current recursion path (a back edge) closes a cycle.

**Why the other options are wrong:**
- **B.** Reaching a vertex from two separate searches is not a cycle.
- **C.** A vertex with no outgoing edges is a sink.
- **D.** Step counts do not show cycles.

---
#### B-AOA-077
- **Course:** Analysis of Algorithms
- **Topic:** Graph basics
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Ten offices must each have a direct link to every other office. How many links are needed?

**A.** 45
**B.** 90
**C.** 100
**D.** 10

**Answer:** A

**Explanation:** A complete graph on n vertices has n(n − 1) ÷ 2 edges: 10 × 9 ÷ 2 = 45.

**Why the other options are wrong:**
- **B.** This counts each link twice.
- **C.** This counts n², including self links.
- **D.** That is just the number of offices.

---
#### B-AOA-078
- **Course:** Analysis of Algorithms
- **Topic:** Bellman Ford
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** After V − 1 rounds, Bellman Ford runs one more round, and some distance still decreases. What does this mean?

**A.** The algorithm needs more memory
**B.** The graph has a negative cost cycle
**C.** The graph is not connected
**D.** An edge weight is exactly zero somewhere

**Answer:** B

**Explanation:** Without negative cycles, distances stop changing after V − 1 rounds. Any further improvement means some cycle keeps lowering the cost forever.

**Why the other options are wrong:**
- **A.** Memory has nothing to do with it.
- **C.** Unreachable vertices simply stay at infinity.
- **D.** Zero weights do not cause endless improvement.

---
#### B-AOA-079
- **Course:** Analysis of Algorithms
- **Topic:** Dijkstra's algorithm
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** An undirected road graph has edges A–B 2, A–C 5, B–C 1, B–D 4 and C–D 1. Using Dijkstra from A, what is the shortest distance to D?

**A.** 6
**B.** 5
**C.** 3
**D.** 4

**Answer:** D

**Explanation:** Shortest paths: B = 2, C = 3 (via B), D = 4 (A → B → C → D = 2 + 1 + 1).

**Why the other options are wrong:**
- **A.** A → B → D gives 6, which is not shortest.
- **B.** This does not match any shortest path.
- **C.** 3 is the distance to C.

---
#### B-AOA-080
- **Course:** Analysis of Algorithms
- **Topic:** Choosing a shortest path algorithm
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A company with 50 offices wants the shortest network latency between every pair of offices. Latencies are positive and the graph is dense. What is the simplest suitable choice?

**A.** BFS from every office
**B.** Floyd Warshall on all pairs
**C.** Kruskal's spanning tree algorithm
**D.** Binary search on latencies

**Answer:** B

**Explanation:** Floyd Warshall directly computes all pairs shortest paths in V³ = 125,000 steps here, with very simple code.

**Why the other options are wrong:**
- **A.** BFS ignores the different latencies.
- **C.** Kruskal builds a minimum spanning tree, not shortest paths.
- **D.** Binary search does not find paths.

---
#### B-AOA-081
- **Course:** Analysis of Algorithms
- **Topic:** Minimum spanning trees
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Cable costs between sites are A–C 1, B–C 2, D–E 3, A–B 4, B–D 5, C–D 8 and C–E 9. What is the total cost of the minimum spanning tree?

**A.** 11
**B.** 12
**C.** 14
**D.** 10

**Answer:** A

**Explanation:** Kruskal picks A–C (1), B–C (2) and D–E (3), skips A–B (it would form a cycle), then takes B–D (5). Total 11.

**Why the other options are wrong:**
- **B.** This swaps in a more expensive edge.
- **C.** This includes C–D instead of B–D.
- **D.** No four edges joining all five sites cost only 10.

---
#### B-AOA-082
- **Course:** Analysis of Algorithms
- **Topic:** Prim's algorithm
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Using the same graph (A–C 1, B–C 2, D–E 3, A–B 4, B–D 5, C–D 8, C–E 9), Prim's algorithm starts at A. Which edge does it add third?

**A.** D–E
**B.** B–D
**C.** A–B
**D.** C–D

**Answer:** B

**Explanation:** Prim grows one tree. It adds A–C (1), then B–C (2). The cheapest edge leaving {A, B, C} is B–D (5). D–E comes fourth.

**Why the other options are wrong:**
- **A.** D–E is not connected to the tree yet.
- **C.** A–B joins two vertices already in the tree.
- **D.** C–D costs more than B–D.

---
#### B-AOA-083
- **Course:** Analysis of Algorithms
- **Topic:** Minimum spanning trees
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** When is the minimum spanning tree of a connected graph guaranteed to be unique?

**A.** When the graph has an even number of vertices
**B.** When all edge weights are different
**C.** When the graph contains no cycles at all
**D.** When Prim's is used instead of Kruskal's

**Answer:** B

**Explanation:** With all edge weights different, there is never a tie to break, so only one MST exists. With equal weights, several MSTs can have the same total.

**Why the other options are wrong:**
- **A.** The vertex count does not matter.
- **C.** A graph with no cycles is already its own tree; that is a special case, not the general rule.
- **D.** Both algorithms find a minimum tree; ties can lead them to different ones.

---
#### B-AOA-084
- **Course:** Analysis of Algorithms
- **Topic:** Kruskal's algorithm
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Why does Kruskal's algorithm use a union find (disjoint set) structure?

**A.** To sort the edges by weight
**B.** To spot cycle forming edges quickly
**C.** To store the shortest path distances
**D.** To find the vertex with the most edges

**Answer:** B

**Explanation:** Union find tells whether two endpoints are already in the same component. If they are, the edge would form a cycle and is skipped.

**Why the other options are wrong:**
- **A.** Sorting is done separately.
- **C.** Kruskal does not compute path distances.
- **D.** Vertex degree is not used.

---
#### B-AOA-085
- **Course:** Analysis of Algorithms
- **Topic:** Choosing an MST algorithm
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** A graph has 2,000 vertices and nearly every pair of vertices is connected. Which MST approach suits it best?

**A.** Kruskal's, sorting about 2 million edges
**B.** Prim's with an adjacency matrix, O(V²)
**C.** Bellman Ford from every vertex
**D.** Trying every possible spanning tree

**Answer:** B

**Explanation:** In a dense graph E ≈ V², so Prim's simple O(V²) version avoids sorting millions of edges.

**Why the other options are wrong:**
- **A.** Kruskal works but must sort about 2 million edges first.
- **C.** Bellman Ford finds shortest paths, not MSTs.
- **D.** The number of spanning trees is astronomically large.

---
#### B-AOA-086
- **Course:** Analysis of Algorithms
- **Topic:** KMP string matching
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** What is the KMP prefix function (failure table) for the pattern "ABABC"?

**A.** [0, 0, 1, 2, 0]
**B.** [0, 1, 2, 3, 0]
**C.** [0, 0, 1, 1, 0]
**D.** [1, 2, 3, 4, 5]

**Answer:** A

**Explanation:** Each entry is the length of the longest proper prefix that is also a suffix. A: 0. AB: 0. ABA: 1 (A). ABAB: 2 (AB). ABABC: 0.

**Why the other options are wrong:**
- **B.** "AB" has no prefix that is also a suffix, so position 2 is 0.
- **C.** For ABAB, the match "AB" has length 2.
- **D.** These are just positions.

---
#### B-AOA-087
- **Course:** Analysis of Algorithms
- **Topic:** Rabin Karp
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** In Rabin Karp string matching, why must the characters still be compared when a window's hash equals the pattern's hash?

**A.** Different strings can share a hash
**B.** Hash values are always computed incorrectly
**C.** Hashes cannot be calculated for text
**D.** The comparison updates the rolling hash

**Answer:** A

**Explanation:** Hash collisions (spurious hits) are possible, so a match must be confirmed character by character.

**Why the other options are wrong:**
- **B.** Hashes are computed correctly; collisions are the issue.
- **C.** Any text can be hashed.
- **D.** The rolling hash is updated separately.

---
#### B-AOA-088
- **Course:** Analysis of Algorithms
- **Topic:** String matching
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Which input makes naive string matching do the most work?

**A.** Text "AAAA...AB" with pattern "AAAB"
**B.** Text and pattern with all different letters
**C.** A pattern that appears at the very start of the text
**D.** A pattern longer than the text

**Answer:** A

**Explanation:** At almost every position the first characters match before failing at the end, so nearly m comparisons happen at every position: O(nm).

**Why the other options are wrong:**
- **B.** Mismatches happen at the first character, so each check is quick.
- **C.** The match is found immediately.
- **D.** No comparisons are needed at all.

---
#### B-AOA-089
- **Course:** Analysis of Algorithms
- **Topic:** String matching
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A chat app must check each message for any of 1,000 banned words, all exactly 6 letters long. Which approach is most efficient?

**A.** Run naive search once for every word
**B.** Rabin Karp with a set of word hashes
**C.** Sort each message alphabetically first
**D.** Binary search inside each message

**Answer:** B

**Explanation:** Slide one 6 letter rolling hash over the message and look each hash up in a set of banned word hashes. One pass checks all 1,000 words, and hits are then confirmed.

**Why the other options are wrong:**
- **A.** 1,000 separate passes over each message is wasteful.
- **C.** Sorting destroys the word order.
- **D.** Messages are not sorted, so binary search does not apply.

---
#### B-AOA-090
- **Course:** Analysis of Algorithms
- **Topic:** Complexity classes
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Which problems belong to the class P?

**A.** Problems that can be solved in polynomial time
**B.** Problems that have no solution at all
**C.** Problems that only parallel computers can solve
**D.** Problems that need exponential time

**Answer:** A

**Explanation:** P contains decision problems solvable in polynomial time, for example sorting or shortest paths with non negative weights.

**Why the other options are wrong:**
- **B.** Those are undecidable problems.
- **C.** P is defined for ordinary computers.
- **D.** Those are outside P.

---
#### B-AOA-091
- **Course:** Analysis of Algorithms
- **Topic:** Complexity classes
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A completed Sudoku grid can be checked for correctness very quickly, even though solving one may be hard. Which class does this "quick to check" property describe?

**A.** P
**B.** NP
**C.** Undecidable
**D.** Constant time

**Answer:** B

**Explanation:** NP problems are those whose proposed solutions can be verified in polynomial time. Generalised Sudoku is NP complete.

**Why the other options are wrong:**
- **A.** P requires solving quickly, not just checking.
- **C.** Sudoku can definitely be solved.
- **D.** Checking grows with grid size.

---
#### B-AOA-092
- **Course:** Analysis of Algorithms
- **Topic:** NP completeness
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** To prove that a new problem X is NP hard, which reduction is needed?

**A.** Reduce X to a known problem in P
**B.** Reduce a known NP complete problem to X
**C.** Reduce X to sorting in O(n log n)
**D.** Show that X has an exponential brute force solution

**Answer:** B

**Explanation:** If a known hard problem Y can be turned into X in polynomial time, then solving X efficiently would also solve Y. So X is at least as hard as Y.

**Why the other options are wrong:**
- **A.** That would show X is easy.
- **C.** That would also show X is easy.
- **D.** Many easy problems also have slow brute force solutions.

---
#### B-AOA-093
- **Course:** Analysis of Algorithms
- **Topic:** Approximation algorithms
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A planning problem is NP hard, and the logistics team needs a usable answer by tonight for 5,000 locations. What is the most sensible approach?

**A.** Wait for an exact algorithm to finish
**B.** Use an approximation or heuristic
**C.** Choose locations at random and stop
**D.** Decide the problem cannot be solved

**Answer:** B

**Explanation:** For NP hard problems at scale, approximation algorithms with known guarantees, or good heuristics, give near optimal answers quickly.

**Why the other options are wrong:**
- **A.** Exact methods can take impossibly long.
- **C.** Random choices give no quality at all.
- **D.** A good enough solution is often very valuable.

---
#### B-AOA-094
- **Course:** Analysis of Algorithms
- **Topic:** Recursion
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** How many moves does the optimal Towers of Hanoi solution need for 5 disks?

**A.** 25
**B.** 32
**C.** 63
**D.** 31

**Answer:** D

**Explanation:** Moves = 2ⁿ − 1 = 2⁵ − 1 = 31.

**Why the other options are wrong:**
- **A.** This uses n² instead of 2ⁿ − 1.
- **B.** 32 forgets the minus 1.
- **C.** 63 is the answer for 6 disks.

---
#### B-AOA-095
- **Course:** Analysis of Algorithms
- **Topic:** Recursion cost
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Plain recursive fib(n) calls fib(n − 1) and fib(n − 2), with fib(0) and fib(1) as base cases. How many total calls does fib(5) make, counting the first call?

**A.** 5
**B.** 8
**C.** 25
**D.** 15

**Answer:** D

**Explanation:** calls(n) = calls(n − 1) + calls(n − 2) + 1, with calls(0) = calls(1) = 1. This gives 3, 5, 9 and then 15 for fib(5).

**Why the other options are wrong:**
- **A.** Each call makes two more, so there are many more than n calls.
- **B.** 8 is a Fibonacci number, not the call count.
- **C.** This is too many.

---
#### B-AOA-096
- **Course:** Analysis of Algorithms
- **Topic:** Choosing an approach
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** An audit tool must find two payments in a list of 1 million that add up to exactly Rs 50,000. Which approach is best?

**A.** Check every pair of payments
**B.** One pass with a hash set of needed amounts
**C.** Sort by date and compare neighbours
**D.** Repeated binary search on the unsorted list

**Answer:** B

**Explanation:** For each amount x, check whether 50,000 − x has been seen, then add x to the set. That is one pass, O(n) on average.

**Why the other options are wrong:**
- **A.** About 5 × 10¹¹ pairs is far too many.
- **C.** The date is unrelated to the sums.
- **D.** Binary search needs sorted data.

---
#### B-AOA-097
- **Course:** Analysis of Algorithms
- **Topic:** Amortised analysis
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** A dynamic array starts with capacity 1 and doubles whenever it is full. While appending 16 items, how many element copies happen in total during resizes?

**A.** 15
**B.** 16
**C.** 32
**D.** 120

**Answer:** A

**Explanation:** Resizes copy 1 + 2 + 4 + 8 = 15 items, which is less than n. So each append costs O(1) on average (amortised).

**Why the other options are wrong:**
- **B.** This counts one more copy than happens.
- **C.** This doubles the real count.
- **D.** 120 would be the cost of growing by one each time.

---
#### B-AOA-098
- **Course:** Analysis of Algorithms
- **Topic:** Radix sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** How many passes does LSD radix sort (base 10) make to sort 1 million six digit numbers?

**A.** 1 million
**B.** 10
**C.** 6
**D.** 20

**Answer:** C

**Explanation:** It makes one stable pass per digit, so 6 passes, each O(n + 10). The total is linear in n.

**Why the other options are wrong:**
- **A.** Passes depend on the number of digits, not the count of items.
- **B.** 10 is the base, not the number of digits.
- **D.** There are only six digits.

---
#### B-AOA-099
- **Course:** Analysis of Algorithms
- **Topic:** Sorting lower bound
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** Why can no comparison based sort beat Ω(n log n) in the worst case?

**A.** Comparisons must tell apart n! orderings
**B.** Computers can only compare two numbers at a time
**C.** Memory access always takes log n time
**D.** All sorting needs recursion of depth n

**Answer:** A

**Explanation:** Each comparison has two outcomes, so k comparisons can tell apart at most 2ᵏ orderings. Telling apart all n! orderings needs at least log₂(n!) ≈ n log n comparisons.

**Why the other options are wrong:**
- **B.** The bound comes from information, not hardware.
- **C.** Memory access is usually treated as constant time.
- **D.** Many sorts are not recursive.

---
#### B-AOA-100
- **Course:** Analysis of Algorithms
- **Topic:** Judging AI claims
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** An AI tool claims algorithm X is "better" than algorithm Y because X took 2 seconds and Y took 3 seconds on a test with 100 items. Production data has 10 million items. What is the best response?

**A.** Accept it, since X was faster on the test
**B.** Compare growth and test at larger sizes
**C.** Reject both and write a new algorithm
**D.** Run the 100 item test again to confirm

**Answer:** B

**Explanation:** Small tests are dominated by constants. An O(n²) method can win at 100 items and lose badly at 10 million. Check the asymptotic complexity and benchmark at realistic sizes.

**Why the other options are wrong:**
- **A.** One small test cannot predict behaviour at scale.
- **C.** There is no evidence that either one is unsuitable.
- **D.** Repeating the small test does not show how they scale.

---

# END OF FILE
