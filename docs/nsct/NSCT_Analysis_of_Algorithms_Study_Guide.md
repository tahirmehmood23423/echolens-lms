# NSCT Analysis of Algorithms: Complete Preparation Guide

A simple-language study guide for the HEC NSCT test. Every topic has: **big idea → key concepts → real-life analogy → worked examples → exam tips**. A master formula and fact sheet is at the end.

## Course Map

| # | Topic |
|---|-------|
| 1 | Why analyse algorithms, and asymptotic notation |
| 2 | Recurrence relations and the Master Theorem |
| 3 | Brute force |
| 4 | Divide and conquer |
| 5 | Sorting analysis |
| 6 | Greedy algorithms |
| 7 | Dynamic programming |
| 8 | Greedy versus dynamic programming |
| 9 | Search trees and heaps (analysis view) |
| 10 | Hashing (analysis view) |
| 11 | Graph algorithms and shortest paths |
| 12 | Minimum spanning trees |
| 13 | String matching |
| 14 | Complexity classes: P, NP, NP complete |
| 15 | Master formula and fact sheet |

> **Study tip:** Topics 1 and 2 are your *measuring tools*. Topics 3, 4, 6 and 7 are the four big *design strategies* (try everything, split in half, take the best now, remember sub answers). Topics 5 and 9 to 13 apply those strategies to classic problems. Topic 14 asks which problems have *no* known fast solution.

---

# 1. Why Analyse Algorithms, and Asymptotic Notation

## 1.1 The Big Idea
We want to predict how an algorithm's **running time** (or memory) **grows** as the input size **n** grows, without depending on a particular computer or language.

### Real-life analogy: two routes to Islamabad
One route is shorter with many traffic signals; the other is longer but a motorway. For a short trip either is fine. For a very long trip, the one that *grows* slowly wins. Asymptotic analysis is about very long trips (large n).

## 1.2 Counting Steps
- Count **basic operations** (comparisons, assignments, additions) as a function **T(n)**.
- **Best case:** the friendliest input (insertion sort on already sorted data: Θ(n)).
- **Worst case:** the hardest input (insertion sort on reverse sorted data: Θ(n²)). Usually quoted, because it is a **guarantee**.
- **Average case:** expected time over all inputs (needs a probability assumption).
- **Amortised:** average cost per operation over a **sequence** of operations (dynamic array append is O(1) amortised, even though one resize is O(n)).

## 1.3 Asymptotic Notation

| Notation | Meaning | Analogy | Formal |
|---|---|---|---|
| **O (Big O)** | **Upper bound** (at most) | "≤" | f(n) ≤ c·g(n) for all n ≥ n₀ |
| **Ω (Big Omega)** | **Lower bound** (at least) | "≥" | f(n) ≥ c·g(n) for all n ≥ n₀ |
| **Θ (Big Theta)** | **Tight bound** (exactly, up to constants) | "=" | both O and Ω |
| **o (little o)** | Strictly smaller | "<" | f/g → 0 |
| **ω (little omega)** | Strictly larger | ">" | f/g → ∞ |

### Rules of thumb
- Drop constants: 5n² → O(n²).
- Drop lower order terms: n² + 100n + 7 → O(n²).
- Logs of any base differ by a constant: log₂ n and log₁₀ n are both Θ(log n).
- If f(n) = Θ(g(n)), then f is both O(g) and Ω(g).

### Worked example: proving a bound
Show 3n² + 5n = O(n²). For n ≥ 1: 3n² + 5n ≤ 3n² + 5n² = 8n². So c = 8, n₀ = 1 works.

### Using limits
If lim (f/g) as n → ∞ is:
- **0** → f = o(g) (so also O(g)),
- a **constant > 0** → f = Θ(g),
- **∞** → f = ω(g) (so also Ω(g)).

## 1.4 Growth Order (memorise)
**1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ**

| n | log₂ n | n log₂ n | n² | 2ⁿ |
|---|---|---|---|---|
| 10 | 3.3 | 33 | 100 | 1,024 |
| 1,000 | 10 | 10,000 | 1,000,000 | ≈ 10³⁰¹ |
| 1,000,000 | 20 | 2 × 10⁷ | 10¹² | astronomically large |

Polynomial (n^k) is considered **efficient**; exponential (2ⁿ) is **intractable** for large n.

## 1.5 Analysing Loops

| Code pattern | Time |
|---|---|
| `for i = 1..n` (constant work inside) | Θ(n) |
| Two nested loops 1..n | Θ(n²) |
| `for i = 1..n; for j = 1..i` | n(n+1)/2 = Θ(n²) |
| `i = 1; while i < n: i = i * 2` | Θ(log n) |
| `for i = 1..n; j = 1; while j < n: j *= 2` | Θ(n log n) |
| `for i = 1..n; for j = 1..n step i` (harmonic) | n(1 + ½ + ⅓ + …) = Θ(n log n) |
| Two separate (not nested) loops of n | Θ(n) |

### Worked example
```
for (i = n; i > 0; i = i / 2)
    for (j = 0; j < i; j++)
        count++;
```
Work = n + n/2 + n/4 + … ≈ 2n → **Θ(n)**, not n log n. (A favourite trap.)

## 1.6 The Role of Algorithms in Computing

An **algorithm** is a finite sequence of well defined steps that takes an **input** and produces an **output** for every valid instance of a problem.

**Properties:** input, output, **definiteness** (each step is unambiguous), **finiteness** (stops after a finite number of steps), **effectiveness** (each step is basic enough to be carried out), and **correctness**.

**Why algorithms matter more than hardware:** sorting 10 million numbers with insertion sort (≈ 2n² steps) on a computer doing 10¹⁰ steps per second takes about **5.5 hours**; merge sort (≈ 50 n log₂ n steps) on a computer **1,000 times slower** takes about **20 minutes**. A better algorithm beats faster hardware as n grows.

**Where algorithms run your day:** Google Maps (shortest paths), WhatsApp end to end encryption (number theory), Daraz search and recommendations (hashing, sorting, ranking), Netflix and YouTube streaming (compression), NADRA fingerprint matching (string and pattern matching), bank fraud checks (graph and learning algorithms).

**Correctness:** proved using **loop invariants** (true before the loop, kept by each iteration, gives the answer at termination) or induction for recursion.

## 1.7 Exam Tips
- O is an upper bound, Ω a lower bound, Θ both.
- Worst case of linear search: O(n); best case: Ω(1).
- Halving or doubling in a loop → **log n**.
- Watch for geometric series: n + n/2 + n/4 + … = **2n**.

---

# 2. Recurrence Relations and the Master Theorem

## 2.1 The Big Idea
Recursive algorithms are described by **recurrences**: the time for size n in terms of the time for smaller sizes.

### Real-life analogy: Russian nesting dolls
Opening one doll (constant work) reveals a smaller doll you must also open. Total work depends on how many dolls and how much work each one takes.

## 2.2 Common Recurrences (memorise)

| Recurrence | Algorithm | Solution |
|---|---|---|
| T(n) = T(n/2) + 1 | Binary search | **Θ(log n)** |
| T(n) = T(n − 1) + 1 | Linear recursion (factorial) | **Θ(n)** |
| T(n) = T(n − 1) + n | Selection sort, naive recursion | **Θ(n²)** |
| T(n) = 2T(n/2) + 1 | Tree traversal, max of array (split) | **Θ(n)** |
| T(n) = 2T(n/2) + n | **Merge sort**, best case quick sort | **Θ(n log n)** |
| T(n) = T(n − 1) + T(0) + n | Worst case quick sort | **Θ(n²)** |
| T(n) = 2T(n − 1) + 1 | Towers of Hanoi | **Θ(2ⁿ)** |
| T(n) = T(n − 1) + T(n − 2) + 1 | Naive Fibonacci | **Θ(φⁿ) ≈ Θ(1.618ⁿ)** |
| T(n) = 7T(n/2) + n² | Strassen's matrix multiply | **Θ(n^2.81)** |
| T(n) = 3T(n/2) + n | Karatsuba multiplication | **Θ(n^1.585)** |

## 2.3 Methods to Solve Recurrences

### (a) Substitution (guess and prove by induction)
Guess T(n) = O(n log n) for T(n) = 2T(n/2) + n, then prove T(n) ≤ c·n log n by induction.

### (b) Recursion tree
Draw the tree; add the cost per level; multiply by the number of levels.
- For T(n) = 2T(n/2) + n: each level costs n; there are log₂ n levels → **n log n**.

### (c) Iteration / back substitution
T(n) = T(n − 1) + n = T(n − 2) + (n − 1) + n = … = 1 + 2 + … + n = **n(n+1)/2 = Θ(n²)**.

### (d) The Master Theorem
For **T(n) = a·T(n/b) + f(n)**, with a ≥ 1, b > 1. Compute **n^(log_b a)** (the "leaf work") and compare with f(n):

| Case | Condition | Result |
|---|---|---|
| **1** | f(n) = O(n^(log_b a − ε)) (f smaller) | **T(n) = Θ(n^(log_b a))** |
| **2** | f(n) = Θ(n^(log_b a)) (equal) | **T(n) = Θ(n^(log_b a) · log n)** |
| **3** | f(n) = Ω(n^(log_b a + ε)) (f bigger) and regularity a·f(n/b) ≤ c·f(n) | **T(n) = Θ(f(n))** |

Simplified form for f(n) = Θ(n^d): compare **a** with **b^d**:
- a < b^d → Θ(n^d)
- a = b^d → Θ(n^d log n)
- a > b^d → Θ(n^(log_b a))

### Worked examples
1. **T(n) = 2T(n/2) + n**: a = 2, b = 2, d = 1. b^d = 2 = a → **Θ(n log n)** (case 2).
2. **T(n) = 4T(n/2) + n**: a = 4, b^d = 2 → a > b^d → Θ(n^(log₂ 4)) = **Θ(n²)** (case 1).
3. **T(n) = 2T(n/2) + n²**: a = 2, b^d = 4 → a < b^d → **Θ(n²)** (case 3).
4. **T(n) = T(n/2) + 1**: a = 1, b^d = 2⁰ = 1 → equal → **Θ(log n)** (case 2).
5. **T(n) = 9T(n/3) + n**: n^(log₃ 9) = n² ; f = n is smaller → **Θ(n²)**.
6. **T(n) = 8T(n/2) + n²**: n^(log₂ 8) = n³ ; f smaller → **Θ(n³)**.

### When the Master Theorem does NOT apply
- Subtract and conquer: T(n) = T(n − 1) + n (not n/b).
- a is not a constant (T(n) = n·T(n/2) + …).
- f(n) falls in a gap, e.g. T(n) = 2T(n/2) + n/log n.
- Unequal splits: T(n) = T(n/3) + T(2n/3) + n (use a recursion tree → Θ(n log n)).

## 2.4 Exam Tips
- Merge sort recurrence 2T(n/2) + n → **n log n**.
- Binary search T(n/2) + 1 → **log n**.
- Always compute **n^(log_b a)** first, then compare.

---

# 3. Brute Force

## 3.1 The Big Idea
**Brute force** tries **every possibility** directly from the problem definition. Simple, always correct, often slow. A useful baseline to compare clever algorithms against.

### Real-life analogy: finding the right key
You have a big bunch of keys and one lock. Try each key one by one. Guaranteed to work, slow if there are many keys.

## 3.2 Classic Brute Force Algorithms

| Problem | Brute force method | Time |
|---|---|---|
| Linear search | Check every element | O(n) |
| Selection sort | Repeatedly find the minimum of the rest | Θ(n²) |
| Bubble sort | Swap adjacent out of order pairs | O(n²) |
| Naive string matching | Try every shift of the pattern | O((n − m + 1)·m) |
| Closest pair of points | Check all pairs | Θ(n²) |
| Convex hull | Check all pairs as possible edges | O(n³) |
| Travelling Salesperson (TSP) | Try every tour | O(n!) |
| 0/1 Knapsack | Try every subset | O(2ⁿ) |
| Assignment problem | Try every permutation | O(n!) |

## 3.3 Exhaustive Search
Generate all candidates (subsets: 2ⁿ, permutations: n!) and keep the best. Only feasible for very small n.

### Worked example: knapsack by brute force
Capacity 5. Items (weight, value): A (2, 3), B (3, 4), C (4, 5).
Subsets that fit: {}, {A}=3, {B}=4, {C}=5, {A, B} weight 5 value **7**. {A, C}, {B, C}, {A, B, C} are too heavy. Best = **{A, B}, value 7**. 2³ = 8 subsets checked.

## 3.4 Improving on Brute Force
- **Backtracking:** build a solution step by step and **abandon** a partial solution as soon as it cannot lead to a valid one (N queens, Sudoku, subset sum).
- **Branch and bound:** like backtracking for optimisation; abandon a branch if its **bound** cannot beat the best solution found so far.

## 3.5 Exam Tips
- TSP brute force → **n!** (or (n − 1)!/2 distinct tours for symmetric TSP).
- Subsets → **2ⁿ**; permutations → **n!**.
- Backtracking prunes **infeasible** partial solutions; branch and bound prunes **non optimal** ones.

---

# 4. Divide and Conquer

## 4.1 The Big Idea
1. **Divide** the problem into smaller sub problems of the same type.
2. **Conquer** them recursively (solve directly if small enough).
3. **Combine** the sub solutions.

### Real-life analogy: counting votes in Pakistan
Each polling station counts its own votes, constituencies add up their stations, provinces add up constituencies. Splitting the work makes a huge count manageable.

## 4.2 Classic Examples

### Binary search
- Compare with the middle; discard half. T(n) = T(n/2) + 1 → **Θ(log n)**. Requires a **sorted** array.

#### Worked example
Search 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91] (indices 0 to 9).
- mid = 4 (16) → 23 > 16 → search 5..9.
- mid = 7 (56) → 23 < 56 → search 5..6.
- mid = 5 (23) → **found** in 3 comparisons.
Max comparisons for n = 1,000: ⌈log₂ 1001⌉ ≈ **10**.

### Merge sort
- Split in half, sort each half, **merge** in linear time.
- T(n) = 2T(n/2) + n → **Θ(n log n)** in all cases. **Stable**. Extra space **O(n)**.

### Quick sort
- Pick a **pivot**, **partition** so smaller items go left and larger go right, recurse on both sides. No combine step needed.
- Best / average: **Θ(n log n)**. **Worst: Θ(n²)** when the pivot is always the smallest or largest (e.g. sorted input with first element pivot).
- In place (O(log n) stack on average). **Not stable**.
- Randomised pivot or median of three makes the worst case very unlikely.

### Others
- **Maximum subarray** (divide and conquer): Θ(n log n). (Kadane's algorithm does it in Θ(n).)
- **Closest pair of points:** Θ(n log n).
- **Karatsuba integer multiplication:** 3 multiplications of half size → Θ(n^1.585).
- **Strassen matrix multiplication:** 7 instead of 8 sub multiplications → Θ(n^2.81).
- **Fast exponentiation:** xⁿ = (x^(n/2))² → Θ(log n) multiplications.
- **Quick select** (k-th smallest): average Θ(n).

## 4.3 Exam Tips
- Binary search needs **sorted** data.
- Merge sort: always n log n, stable, needs O(n) extra space.
- Quick sort worst case n² on already sorted input with a bad pivot.
- Strassen: 7 multiplications; Karatsuba: 3.

---

# 5. Sorting Analysis

## 5.1 The Big Idea
Sorting is the most studied problem in algorithms. Know each algorithm's **best, average, worst** time, **space**, **stability** and **in place** property.

### Key properties
- **Stable:** equal keys keep their original relative order (important when sorting by multiple fields).
- **In place:** uses only O(1) (or O(log n)) extra memory.
- **Comparison sort:** decides order only by comparing elements.

## 5.2 Master Table

| Algorithm | Best | Average | Worst | Extra space | Stable | Notes |
|---|---|---|---|---|---|---|
| Bubble | Θ(n)* | Θ(n²) | Θ(n²) | O(1) | Yes | *with early exit flag |
| Selection | Θ(n²) | Θ(n²) | Θ(n²) | O(1) | No | Fewest swaps: at most n − 1 |
| Insertion | **Θ(n)** | Θ(n²) | Θ(n²) | O(1) | Yes | Great for small or nearly sorted data |
| Merge | Θ(n log n) | Θ(n log n) | Θ(n log n) | O(n) | Yes | Good for linked lists, external sorting |
| Quick | Θ(n log n) | Θ(n log n) | **Θ(n²)** | O(log n) | No | Fastest in practice usually |
| Heap | Θ(n log n) | Θ(n log n) | Θ(n log n) | O(1) | No | Guaranteed n log n in place |
| Counting | Θ(n + k) | Θ(n + k) | Θ(n + k) | O(n + k) | Yes | Integer keys in range 0..k |
| Radix | Θ(d(n + k)) | Θ(d(n + k)) | Θ(d(n + k)) | O(n + k) | Yes | d digits, base k |
| Bucket | Θ(n + k) | Θ(n) | Θ(n²) | O(n) | Yes | Uniformly distributed input |

## 5.3 The Comparison Sort Lower Bound
Any comparison based sort needs **Ω(n log n)** comparisons in the worst case.
- Reason: a **decision tree** with n! leaves (one per ordering) has height at least log₂(n!) = Θ(n log n).
- Counting, radix and bucket sort beat it because they **do not compare**; they use the key values directly.

## 5.4 Worked Examples

### Insertion sort passes on [5, 2, 4, 6, 1, 3]
- [2, 5, 4, 6, 1, 3]
- [2, 4, 5, 6, 1, 3]
- [2, 4, 5, 6, 1, 3]
- [1, 2, 4, 5, 6, 3]
- [1, 2, 3, 4, 5, 6]

### Quick sort partition (Lomuto, last element pivot) on [7, 2, 1, 6, 8, 5, 3, 4]
Pivot 4. Elements ≤ 4 move left: [2, 1, 3, **4**, 8, 5, 7, 6]. Pivot ends at index 3.

### Selection sort comparisons
Always n(n − 1)/2. For n = 10: **45** comparisons.

### Counting inversions
An **inversion** is a pair i < j with A[i] > A[j]. Insertion sort does exactly one shift per inversion. [3, 1, 2] has 2 inversions: (3,1), (3,2). Max inversions = n(n − 1)/2 (reverse sorted).

## 5.5 Exam Tips
- Nearly sorted → **insertion sort**.
- Guaranteed n log n, O(1) space → **heap sort**.
- Guaranteed n log n, stable → **merge sort**.
- Minimum swaps → **selection sort**.
- Lower bound for comparison sorting → **Ω(n log n)**.
- Sorting 1 million exam marks in range 0 to 100 → **counting sort** Θ(n + k).

---

# 6. Greedy Algorithms

## 6.1 The Big Idea
A **greedy** algorithm makes the **locally best choice** at each step and **never reconsiders** it. Fast and simple, but only correct when the problem has:
1. **Greedy choice property:** a globally optimal solution can be built by locally optimal choices.
2. **Optimal substructure:** an optimal solution contains optimal solutions to sub problems.

### Real-life analogy: giving change in rupees
To give Rs 70 with notes 50, 20, 10: take the biggest note that fits (50), then 20. Two notes, optimal. But with coins {1, 3, 4} and amount 6, greedy picks 4 + 1 + 1 = 3 coins, while 3 + 3 = 2 coins is better. Greedy works for some coin systems, not all.

## 6.2 Classic Greedy Algorithms

### Activity selection (interval scheduling)
Choose the maximum number of non overlapping activities.
**Greedy rule:** sort by **finish time**; repeatedly pick the activity that finishes earliest and does not clash.

#### Worked example
Activities (start, finish): A(1,4), B(3,5), C(0,6), D(5,7), E(3,9), F(5,9), G(6,10), H(8,11), I(8,12), J(2,14), K(12,16).
- Pick A (finishes 4). Next compatible earliest finish: D (5,7). Then H (8,11). Then K (12,16).
- **Answer: A, D, H, K → 4 activities.**
- Picking by earliest start or shortest duration can fail.

### Fractional knapsack
Items can be split. **Greedy rule:** sort by **value / weight** ratio; take as much as possible of the best ratio first. **Optimal.** Time O(n log n).

#### Worked example
Capacity 50. Items: (w 10, v 60, ratio 6), (w 20, v 100, ratio 5), (w 30, v 120, ratio 4).
- Take item 1 fully (10, value 60), item 2 fully (20, value 100), then 20/30 of item 3 (value 80).
- **Total = 240.**

### Huffman coding
Build an optimal **prefix code** for data compression.
1. Put all characters in a min priority queue by frequency.
2. Repeatedly remove the two smallest, merge them into a node whose frequency is the sum, insert back.
3. Left edge = 0, right edge = 1.

#### Worked example
Frequencies: a 5, b 9, c 12, d 13, e 16, f 45.
- Merge 5 + 9 = 14; 12 + 13 = 25; 14 + 16 = 30; 25 + 30 = 55; 45 + 55 = 100.
- Code lengths: f = 1 bit; c, d, e = 3 bits; a, b = 4 bits.
- Total bits = 45×1 + 12×3 + 13×3 + 16×3 + 5×4 + 9×4 = 45 + 36 + 39 + 48 + 20 + 36 = **224** (vs 300 with fixed 3 bit codes).
- Time: **O(n log n)**.

### Job sequencing with deadlines
Sort by profit (descending); place each job in the latest free slot before its deadline.

### Others (later topics)
- **Dijkstra** (shortest paths), **Prim** and **Kruskal** (MST) are greedy.

## 6.3 Exam Tips
- Activity selection: sort by **finish time**.
- Fractional knapsack: greedy by **value/weight** is optimal. **0/1 knapsack: greedy fails.**
- Huffman: repeatedly merge the **two smallest** frequencies.
- Greedy needs **greedy choice property + optimal substructure**.

---

# 7. Dynamic Programming

## 7.1 The Big Idea
**Dynamic programming (DP)** solves problems with **overlapping sub problems** and **optimal substructure** by solving each sub problem **once** and **storing** the answer.

### Real-life analogy: a notebook of past answers
If someone asks you "what is 37 × 43?" ten times, you work it out once, write it down, and read it from your notebook the other nine times.

### Two styles
- **Top down (memoisation):** write the recursion, cache results in a table.
- **Bottom up (tabulation):** fill a table from the smallest sub problems upwards.

### Naive Fibonacci vs DP
- Naive recursion recomputes F(n−2) many times → **Θ(φⁿ)** (exponential).
- DP: **Θ(n)** time, and Θ(1) space if you keep only the last two values.

## 7.2 The DP Recipe
1. Define the **sub problem** (what does `dp[i]` or `dp[i][j]` mean?).
2. Write the **recurrence** (how does it depend on smaller sub problems?).
3. Set **base cases**.
4. Decide the **fill order**.
5. Read off the answer; optionally **trace back** to recover the solution.

Time ≈ (number of sub problems) × (work per sub problem).

## 7.3 Classic DP Problems

### 0/1 Knapsack
dp[i][w] = best value using the first i items with capacity w.
- dp[i][w] = dp[i−1][w] if wᵢ > w
- else max(dp[i−1][w], vᵢ + dp[i−1][w − wᵢ])
- Time **O(nW)** (pseudo polynomial: polynomial in the *value* of W, not its number of bits).

#### Worked example
Capacity 5; items (w, v): 1 (2, 3), 2 (3, 4), 3 (4, 5).

| i \ w | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | 0 | 0 | 3 | 3 | 3 | 3 |
| 2 | 0 | 0 | 3 | 4 | 4 | 7 |
| 3 | 0 | 0 | 3 | 4 | 5 | 7 |

Answer = **7** (items 1 and 2).

### Longest Common Subsequence (LCS)
- If X[i] = Y[j]: dp[i][j] = dp[i−1][j−1] + 1
- Else: dp[i][j] = max(dp[i−1][j], dp[i][j−1])
- Time **O(mn)**.

#### Worked example
X = "ABCBDAB", Y = "BDCABA" → LCS length **4** (e.g. "BCBA").
Small one: X = "ACD", Y = "ABCD" → LCS = "ACD", length **3**.

### Edit distance (Levenshtein)
Minimum insertions, deletions and substitutions to turn one string into another. O(mn).
- "kitten" → "sitting" = **3** (k→s, e→i, insert g).

### Matrix chain multiplication
Find the parenthesisation that minimises scalar multiplications.
- m[i][j] = min over k of m[i][k] + m[k+1][j] + p(i−1)·p(k)·p(j). Time **O(n³)**.

#### Worked example
A (10×30), B (30×5), C (5×60).
- (AB)C = 10·30·5 + 10·5·60 = 1,500 + 3,000 = **4,500**.
- A(BC) = 30·5·60 + 10·30·60 = 9,000 + 18,000 = 27,000.
- Best: **(AB)C**.

### Coin change (minimum coins)
dp[x] = 1 + min over coins c ≤ x of dp[x − c]. Coins {1, 3, 4}, amount 6 → dp[6] = **2** (3 + 3), where greedy gives 3.

### Longest Increasing Subsequence (LIS)
O(n²) DP, or O(n log n) with binary search. [10, 9, 2, 5, 3, 7, 101, 18] → length **4** (2, 3, 7, 18).

### Shortest paths with DP
- **Bellman Ford** (relax all edges V − 1 times): O(VE).
- **Floyd Warshall** (all pairs): d[i][j] = min(d[i][j], d[i][k] + d[k][j]) for each k. **O(V³)**.

### Rod cutting, optimal BST, subset sum, longest palindromic subsequence, TSP (Held Karp O(n²·2ⁿ))

## 7.4 Exam Tips
- DP needs **overlapping sub problems + optimal substructure**. Divide and conquer has **non overlapping** sub problems.
- 0/1 knapsack O(nW) is **pseudo polynomial**.
- LCS and edit distance: **O(mn)** tables.
- Matrix chain: **O(n³)**.
- Floyd Warshall: **O(V³)**.

---

# 8. Greedy Versus Dynamic Programming

## 8.1 The Big Idea
Both need **optimal substructure**. The difference is how they choose:
- **Greedy:** commits to **one** choice now, never looks back. One sub problem remains.
- **DP:** tries **all** choices, using stored sub answers, then picks the best.

### Real-life analogy: choosing a route through Lahore traffic
- Greedy: at every junction, take the road that looks clearest right now.
- DP: you have yesterday's travel times for every segment saved, so you combine them to pick the truly fastest route.

## 8.2 Side by Side

| | Greedy | Dynamic programming |
|---|---|---|
| Choice | Local best, irrevocable | Considers all, picks best |
| Sub problems | One after each choice | Many, overlapping |
| Correctness | Only with greedy choice property (must be proved) | Always optimal if recurrence is right |
| Speed | Usually faster (often O(n log n)) | Usually slower (table size) |
| Memory | Small | Table of sub answers |

## 8.3 Same Problem, Different Answer

| Problem | Greedy | DP |
|---|---|---|
| **Fractional** knapsack | **Optimal** (by ratio) | Not needed |
| **0/1** knapsack | **Can fail** | **Optimal**, O(nW) |
| Coin change, coins {1, 5, 10, 25} | Optimal | Optimal |
| Coin change, coins {1, 3, 4}, amount 6 | 4+1+1 = 3 coins (**wrong**) | 3+3 = **2 coins** |
| Activity selection | **Optimal** (earliest finish) | Works but overkill |
| Weighted interval scheduling | Fails | **Optimal** |
| Shortest path, non negative weights | **Dijkstra** optimal | Bellman Ford also works |
| Shortest path, negative edges | Dijkstra **can fail** | **Bellman Ford** optimal |

### Worked example: 0/1 knapsack where greedy fails
Capacity 50. Items: (10 kg, Rs 60), (20 kg, Rs 100), (30 kg, Rs 120).
- Greedy by ratio: take 10 kg (60) and 20 kg (100) → 30 kg used, the 30 kg item does not fit → **Rs 160**.
- DP: 20 kg + 30 kg = 50 kg → **Rs 220** (optimal).

## 8.4 Exam Tips
- If the question says "items cannot be split" → **DP**.
- If a greedy algorithm's choice can be shown wrong by a small counter example → use **DP**.
- Both need optimal substructure; only greedy needs the **greedy choice property**; only DP exploits **overlapping sub problems**.

---

# 9. Search Trees and Heaps (Analysis View)

## 9.1 Binary Search Trees (BST)
Left subtree < node < right subtree.
- Search, insert, delete: **O(h)** where h is the height.
- Balanced: h = Θ(log n). **Skewed** (insert sorted keys): h = n → O(n).
- **In order traversal** gives sorted order.

### Balanced BSTs
| Tree | Guarantee | Notes |
|---|---|---|
| **AVL** | Height ≤ 1.44 log₂ n | Balance factor ∈ {−1, 0, 1}; rotations (LL, RR, LR, RL); stricter, faster lookups |
| **Red black** | Height ≤ 2 log₂(n + 1) | Fewer rotations on insert/delete; used in Java TreeMap, C++ map |
| **B tree / B+ tree** | Height O(log_m n) | Many keys per node; used in databases and file systems to reduce disk reads |
| Splay tree | Amortised O(log n) | Recently accessed nodes move to the root |

### Worked example
Minimum height of a binary tree with n = 1,000 nodes: ⌈log₂(1001)⌉ − 1 = **9** (10 levels).
Maximum nodes in a tree of height h: **2^(h+1) − 1**.

## 9.2 Heaps
A **binary heap** is a complete binary tree stored in an array where each parent ≤ children (**min heap**) or ≥ (max heap).
- For index i (0 based): left = 2i + 1, right = 2i + 2, parent = ⌊(i − 1)/2⌋.
- (1 based: left = 2i, right = 2i + 1, parent = ⌊i/2⌋.)

| Operation | Time |
|---|---|
| Find min / max | O(1) |
| Insert (sift up) | O(log n) |
| Extract min / max (sift down) | O(log n) |
| Build heap from n items (bottom up heapify) | **O(n)** (not n log n) |
| Heap sort | O(n log n) |
| Search for an arbitrary key | O(n) |

Used for **priority queues**, Dijkstra, Prim, Huffman, heap sort, top k problems.

### Worked example
Is [90, 15, 10, 7, 12, 2] a max heap? Children of 15 (index 1) are 7 and 12 ≤ 15 ✓; children of 10 (index 2) are 2 ✓ → **yes**.

## 9.3 Exam Tips
- BST worst case O(n) when keys are inserted in **sorted** order.
- Balanced trees (AVL, red black) guarantee **O(log n)**.
- Build heap is **O(n)**; insert and extract are **O(log n)**.
- Searching a heap for an arbitrary key is **O(n)**.

---

# 10. Hashing (Analysis View)

## 10.1 The Big Idea
Map a key to an array index with a **hash function** h(k). Ideal: O(1) average for search, insert, delete.
- **Load factor α = n / m** (keys / table size).
- **Collisions** are unavoidable (pigeonhole principle).

## 10.2 Collision Resolution
| Method | Idea | Expected search |
|---|---|---|
| **Separate chaining** | Each slot holds a linked list | Θ(1 + α) |
| **Linear probing** | Try h(k), h(k)+1, h(k)+2, … | Suffers **primary clustering** |
| **Quadratic probing** | Try h(k) + 1², + 2², + 3², … | **Secondary clustering** |
| **Double hashing** | Step size = second hash h₂(k) | Best open addressing spread |

- Open addressing requires α < 1; performance degrades sharply as α → 1. **Rehash** (resize, typically double) when α passes a threshold (e.g. 0.75).
- **Worst case** of hashing: **O(n)** (all keys collide).
- Hash tables do **not** keep keys in order; for range queries use a balanced BST.

## 10.3 Worked Example: Linear Probing
Table size 10, h(k) = k mod 10. Insert 23, 43, 13, 27.
- 23 → slot 3. 43 → 3 taken → slot 4. 13 → 3, 4 taken → slot 5. 27 → slot 7.

## 10.4 Comparison of Dictionary Structures

| Structure | Search | Insert | Delete | Ordered? |
|---|---|---|---|---|
| Unsorted array | O(n) | O(1) | O(n) | No |
| Sorted array | O(log n) | O(n) | O(n) | Yes |
| Balanced BST | O(log n) | O(log n) | O(log n) | Yes |
| Hash table (avg) | O(1) | O(1) | O(1) | No |
| Binary heap | O(n) | O(log n) | O(log n) (min/max) | Partial |

## 10.5 Exam Tips
- Linear probing → primary clustering.
- Hashing average O(1), worst O(n).

---

# 11. Graph Algorithms and Shortest Paths

## 11.1 Representation

| | Adjacency matrix | Adjacency list |
|---|---|---|
| Space | **Θ(V²)** | **Θ(V + E)** |
| Check edge (u, v) | O(1) | O(degree) |
| List neighbours | O(V) | O(degree) |
| Best for | **Dense** graphs | **Sparse** graphs |

Handshake lemma: Σ degrees = **2E** (undirected). Max edges: V(V − 1)/2 (undirected simple), V(V − 1) (directed).

## 11.2 Traversals

### BFS (queue)
- Visits by **levels**. Finds **shortest paths in unweighted** graphs (fewest edges).
- Time **O(V + E)** with adjacency lists.

### DFS (stack / recursion)
- Goes deep first. Time **O(V + E)**.
- Uses: **cycle detection**, **topological sort**, **connected components**, **strongly connected components** (Kosaraju / Tarjan), articulation points, bridges.
- Edge types in a directed DFS: tree, **back** (means a cycle), forward, cross.

### Topological sort
A linear ordering of a **DAG** (directed acyclic graph) such that for every edge u → v, u comes before v.
- Methods: DFS (order by decreasing finish time) or **Kahn's algorithm** (repeatedly remove a node with in degree 0). O(V + E).
- Exists **only if** the graph has no directed cycle.
- Example: course prerequisites (PF → OOP → DS → AOA).

## 11.3 Shortest Paths

| Algorithm | Problem | Negative edges? | Time |
|---|---|---|---|
| **BFS** | Single source, unweighted | n/a | O(V + E) |
| **Dijkstra** (greedy) | Single source, weighted | **No** | O((V + E) log V) with a binary heap; O(V²) with an array |
| **Bellman Ford** (DP) | Single source | **Yes**; detects negative cycles | **O(VE)** |
| **DAG shortest path** | Single source on a DAG | Yes | O(V + E) (relax in topological order) |
| **Floyd Warshall** (DP) | All pairs | Yes (no negative cycles) | **O(V³)** |
| Johnson's | All pairs, sparse | Yes | O(VE log V) |

### Relaxation
If d[u] + w(u, v) < d[v], set d[v] = d[u] + w(u, v) and parent[v] = u.

### Dijkstra worked example
Edges: S→A 4, S→B 1, B→A 2, A→C 1, B→C 5.
1. d: S 0, A ∞, B ∞, C ∞. Take S. Relax: A = 4, B = 1.
2. Take B (1). Relax: A = min(4, 1+2) = **3**, C = 1 + 5 = 6.
3. Take A (3). Relax: C = min(6, 3 + 1) = **4**.
4. Take C (4).
Final: **S 0, B 1, A 3, C 4**. Path to C: S → B → A → C.

### Why Dijkstra fails with negative edges
Once a node is finalised, Dijkstra assumes no shorter path can appear later. A negative edge discovered afterwards can break that.

### Bellman Ford
Relax **every edge V − 1 times**. If any edge can still be relaxed on the V-th pass → **negative cycle** exists.

## 11.4 Other Graph Problems
- **Maximum flow:** Ford Fulkerson / Edmonds Karp (O(VE²)); **max flow = min cut**.
- **Bipartite check:** 2-colour with BFS; a graph is bipartite iff it has **no odd cycle**.
- **Euler path/circuit:** uses every **edge** once; circuit exists iff all vertices have even degree (connected graph). Easy (polynomial).
- **Hamiltonian path/circuit:** visits every **vertex** once. **NP complete**.

## 11.5 Exam Tips
- Unweighted shortest path → **BFS**.
- Negative weights → **Bellman Ford**; negative cycle detection on the V-th pass.
- All pairs → **Floyd Warshall O(V³)**.
- Topological sort only for **DAGs**.
- Sparse graph → adjacency **list**.

---

# 12. Minimum Spanning Trees

## 12.1 The Big Idea
A **spanning tree** of a connected undirected graph connects all V vertices with exactly **V − 1** edges and no cycles. A **minimum spanning tree (MST)** has the smallest total edge weight.

### Real-life analogy: laying fibre cable between cities
Connect every city in Punjab with fibre using the least total cable. You do not need a direct link between every pair, just a connected network with no wasteful loops.

## 12.2 Key Properties
- **Cut property:** the lightest edge crossing any cut belongs to some MST.
- **Cycle property:** the heaviest edge in any cycle is not in any MST (if unique).
- If all edge weights are **distinct**, the MST is **unique**.

## 12.3 Kruskal's Algorithm (greedy, edge based)
1. Sort all edges by weight.
2. Take the next lightest edge if it **does not form a cycle** (checked with **union find / disjoint set**).
3. Stop after V − 1 edges.
- Time **O(E log E)** = O(E log V). Best for **sparse** graphs.

## 12.4 Prim's Algorithm (greedy, vertex based)
1. Start from any vertex.
2. Repeatedly add the **cheapest edge** connecting the tree to a vertex **not yet in the tree**.
- Time **O(E log V)** with a binary heap; **O(V²)** with an adjacency matrix (good for **dense** graphs).

## 12.5 Worked Example
Vertices A, B, C, D, E. Edges: A-B 1, B-C 4, A-C 3, C-D 2, B-D 5, D-E 7, C-E 6.

**Kruskal:** sorted: A-B 1, C-D 2, A-C 3, B-C 4, B-D 5, C-E 6, D-E 7.
- A-B 1 ✓, C-D 2 ✓, A-C 3 ✓, B-C 4 ✗ (cycle A-B-C), B-D 5 ✗ (cycle), C-E 6 ✓ → 4 edges = V − 1, stop.
- **MST weight = 1 + 2 + 3 + 6 = 12.**

**Prim from A:** A-B 1 → A-C 3 → C-D 2 → C-E 6. Same total, **12**.

## 12.6 Exam Tips
- MST has exactly **V − 1 edges**.
- Kruskal uses **union find**; Prim uses a **priority queue**.
- Both are **greedy** and both are optimal.
- MST ≠ shortest path tree. The MST minimises **total** weight, not the distance from one source.

---

# 13. String Matching

## 13.1 The Big Idea
Find all occurrences of a **pattern P** (length m) in a **text T** (length n).

### Real-life analogy: Ctrl+F in a long PDF
You want every place the word "deadlock" appears in a 500 page book, as fast as possible.

## 13.2 Algorithms

| Algorithm | Preprocessing | Matching | Key idea |
|---|---|---|---|
| **Naive** | none | **O((n − m + 1)·m)** worst | Try every shift |
| **Rabin Karp** | O(m) | Average **O(n + m)**, worst O(nm) | Compare **rolling hashes**; verify on hash match (spurious hits) |
| **KMP** (Knuth Morris Pratt) | O(m) (prefix / failure function) | **O(n)** | Never move backwards in the text; reuse matched prefix |
| **Boyer Moore** | O(m + alphabet) | Often **sub linear** in practice | Compare right to left; bad character and good suffix rules |
| Finite automaton | O(m·|Σ|) | O(n) | Build a DFA for the pattern |
| Suffix tree / array | O(n) / O(n log n) | O(m) per query | Index the text for many queries |

## 13.3 Worked Example: Naive
T = "AABAACAADAABAABA", P = "AABA". Matches at shifts **0, 9, 12**.
Worst case: T = "AAAA…A" (n), P = "AAA…AB" (m) → about (n − m + 1)·m comparisons.

## 13.4 Worked Example: KMP prefix function (π / LPS array)
π[i] = length of the longest proper prefix of P[0..i] that is also a suffix.

P = "ABABCABAB"

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| P[i] | A | B | A | B | C | A | B | A | B |
| π[i] | 0 | 0 | 1 | 2 | 0 | 1 | 2 | 3 | 4 |

Another: P = "AAAA" → π = [0, 1, 2, 3].

## 13.5 Rabin Karp Hash
Treat the string as a number in base d, modulo a prime q.
- Rolling update: h(next) = (d·(h − T[s]·d^(m−1)) + T[s + m]) mod q, in O(1).
- A hash match may be **spurious**, so characters are compared to confirm.

## 13.6 Exam Tips
- KMP worst case **O(n + m)**; naive **O(nm)**.
- Rabin Karp uses **hashing**; spurious hits make the worst case O(nm).
- Boyer Moore scans the pattern **right to left**.
- LPS / failure function is the heart of KMP.

---

# 14. Complexity Classes: P, NP, NP Complete

## 14.1 The Big Idea
Some problems have fast (polynomial) algorithms. For others, nobody knows one. Complexity theory classifies problems by how hard they are.

### Real-life analogy: a Sudoku
**Checking** a filled Sudoku is quick: look at each row, column and box. **Solving** a big one from scratch may take very long. NP problems are those whose solutions are quick to **check**.

## 14.2 Decision Problems
Complexity classes are defined for **yes / no** questions. "Is there a tour of length ≤ k?" instead of "find the shortest tour".

## 14.3 The Classes

| Class | Meaning | Examples |
|---|---|---|
| **P** | Solvable in **polynomial time** by a deterministic algorithm | Sorting, shortest path, MST, 2-SAT, matching, primality (AKS) |
| **NP** | A proposed solution (certificate) can be **verified** in polynomial time (equivalently, solvable in polynomial time by a non deterministic machine) | Everything in P, SAT, Hamiltonian cycle, subset sum |
| **NP hard** | At least as hard as every NP problem (every NP problem reduces to it); may not be in NP itself | Optimisation TSP, Halting problem |
| **NP complete (NPC)** | In NP **and** NP hard | SAT, 3-SAT, Vertex cover, Clique, Independent set, Hamiltonian cycle, decision TSP, Subset sum, 0/1 Knapsack (decision), Graph colouring (k ≥ 3), Partition |
| **Undecidable** | No algorithm at all | **Halting problem** |

- **P ⊆ NP**. Whether **P = NP** is the biggest open question in computer science (a Clay Millennium Prize problem).
- If **any one** NP complete problem is solved in polynomial time, then **P = NP**.

## 14.4 Reductions
A **polynomial time reduction** A ≤ₚ B transforms any instance of A into an instance of B so that the answers match.
- Meaning: **B is at least as hard as A**.
- To prove a new problem X is NP complete:
  1. Show X ∈ NP (a certificate can be checked in polynomial time).
  2. Reduce a **known NP complete** problem **to X** (known ≤ₚ X).
- Common trap: the direction. Reduce **from** the known hard problem **to** the new one.

### Cook Levin theorem
**SAT** was the first problem proved NP complete (1971).

### Classic reduction chain
SAT → 3-SAT → Clique / Independent set / Vertex cover; 3-SAT → Hamiltonian cycle → TSP; 3-SAT → Subset sum → Knapsack.

## 14.5 Easy vs Hard Look alikes

| Easy (P) | Hard (NP complete) |
|---|---|
| Shortest path | Longest simple path |
| Euler circuit (each edge once) | Hamiltonian circuit (each vertex once) |
| 2-SAT | 3-SAT |
| 2-colouring (bipartite check) | 3-colouring |
| Minimum spanning tree | TSP / Steiner tree |
| Fractional knapsack | 0/1 knapsack |
| Max matching | 3D matching |

## 14.6 Coping With Hard Problems
- **Approximation algorithms:** guaranteed close to optimal (vertex cover 2 approximation; metric TSP 2 approximation via MST, 1.5 with Christofides).
- **Heuristics / meta heuristics:** greedy, local search, simulated annealing, genetic algorithms.
- **Exact but exponential:** backtracking, branch and bound, DP over subsets (Held Karp).
- **Pseudo polynomial** algorithms (knapsack O(nW)).
- **Special cases** that are easy (trees, bipartite graphs).

## 14.7 Exam Tips
- NP = **verifiable** in polynomial time (not "non polynomial").
- NP complete = in NP **and** NP hard.
- To show X is NP hard: reduce a **known NPC problem to X**.
- Halting problem is **undecidable** (and NP hard, but not in NP).
- First NPC problem: **SAT** (Cook Levin).

---

# 15. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|-------|----------------|
| Growth | 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! |
| Notation | O upper, Ω lower, Θ tight |
| Loops | Halving/doubling → log n; n + n/2 + n/4 + … = 2n; Σi = n(n+1)/2 |
| Master | T(n) = aT(n/b) + n^d: a < b^d → n^d; a = b^d → n^d log n; a > b^d → n^(log_b a) |
| Recurrences | Binary search log n; Merge sort n log n; Hanoi 2ⁿ; T(n−1)+n → n² |
| D&C | Strassen 7 mults n^2.81; Karatsuba 3 mults n^1.585 |
| Sorting | Comparison lower bound Ω(n log n) |
| Sorting | Quick worst n²; Merge stable O(n) space; Heap in place n log n; Insertion best n |
| Sorting | Counting Θ(n + k); Radix Θ(d(n + k)) |
| Greedy | Activity selection: earliest finish; Fractional knapsack: value/weight; Huffman: merge two smallest |
| DP | 0/1 knapsack O(nW); LCS O(mn); Matrix chain O(n³); Floyd Warshall O(V³) |
| Greedy vs DP | Both: optimal substructure; Greedy: greedy choice; DP: overlapping sub problems |
| Trees | Balanced BST O(log n); skewed O(n); AVL balance ∈ {−1, 0, 1} |
| Heaps | Build O(n); insert/extract O(log n); children 2i+1, 2i+2 |
| Hashing | α = n/m; chaining Θ(1 + α); worst O(n) |
| Graphs | Matrix Θ(V²); list Θ(V + E); BFS/DFS O(V + E); Σdeg = 2E |
| Shortest paths | Dijkstra O((V+E) log V), no negative edges; Bellman Ford O(VE); DAG O(V + E) |
| MST | V − 1 edges; Kruskal O(E log E) + union find; Prim O(E log V) heap / O(V²) |
| Strings | Naive O(nm); KMP O(n + m); Rabin Karp avg O(n + m) |
| Complexity | P ⊆ NP; NPC = NP ∩ NP hard; first NPC = SAT; reduce known NPC → new problem |
