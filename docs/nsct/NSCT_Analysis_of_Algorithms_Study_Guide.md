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

A stopwatch answer like "my program took 2 seconds" is not very useful. Run the same code on a faster laptop and it takes 1 second. Write it in Python instead of C++ and it takes 20 seconds. What stays the same everywhere is the **shape of the growth**: when n doubles, does the time double, go up four times, or barely move? Asymptotic analysis describes exactly that shape.

### Real-life analogy: two routes to Islamabad
One route is shorter with many traffic signals; the other is longer but a motorway. For a short trip either is fine. For a very long trip, the one that *grows* slowly wins. Asymptotic analysis is about very long trips (large n).

### Why does it work like this?
Every program pays two kinds of cost:
1. **Fixed costs** that depend on the machine: how fast the CPU is, how good the compiler is, how many machine instructions one line of code becomes. These change the time by a **constant factor** (2 times faster, 10 times slower).
2. **Growth** that depends on the algorithm: how many times the loops run as n increases.

For small n, constant factors can decide the winner. For large n, growth always wins, because no constant factor can keep up with a faster-growing function forever. So we throw away the machine-dependent constants on purpose and keep only the growth. That is what makes the answer the same on every computer.

> **How to study this chapter:** for every loop or function, first count the steps for a small n by hand (a table helps), then spot the pattern, then write the Big O. The NSCT tests both the counting and the pattern.

## 1.2 Counting Steps
- Count **basic operations** (comparisons, assignments, additions) as a function **T(n)**.
- **Best case:** the friendliest input (insertion sort on already sorted data: Θ(n)).
- **Worst case:** the hardest input (insertion sort on reverse sorted data: Θ(n²)). Usually quoted, because it is a **guarantee**.
- **Average case:** expected time over all inputs (needs a probability assumption).
- **Amortised:** average cost per operation over a **sequence** of operations (dynamic array append is O(1) amortised, even though one resize is O(n)).

### Worked example: the three cases of linear search
```cpp
int find(int a[], int n, int x) {
    for (int i = 0; i < n; i++)
        if (a[i] == x) return i;   // one comparison per pass
    return -1;
}
```
Take n = 5 and count the comparisons `a[i] == x`:

| Where is x? | Comparisons | Which case? |
|---|---|---|
| a[0] | 1 | best case |
| a[2] | 3 | |
| a[4] | 5 | |
| not in the array | 5 | worst case |

- **Best case:** 1 comparison, a constant, so Θ(1).
- **Worst case:** n comparisons, so Θ(n).
- **Average case** (x is present and equally likely to be in each of the 5 places): (1 + 2 + 3 + 4 + 5) / 5 = 15 / 5 = **3**. In general (1 + 2 + … + n) / n = **(n + 1) / 2**, which is still Θ(n). The average needed an assumption ("equally likely"); change the assumption and the average changes.

### Why is the worst case usually quoted?
The worst case is a promise that holds for **every** input of size n. A bank cannot say "the fraud check usually finishes in time"; it needs to know it *always* finishes. The best case promises almost nothing (any algorithm is fast on a lucky input), and the average case depends on a guess about what inputs look like.

### Worked example: amortised cost of a doubling array
A dynamic array (like C++ `vector`) starts with capacity 1 and doubles when it is full. Copying old elements into the new space is the expensive part. Trace 8 appends:

| Append no. | Was it full? | Copies this time | Capacity after | Total copies so far |
|---|---|---|---|---|
| 1 | no | 0 | 1 | 0 |
| 2 | yes (size 1) | 1 | 2 | 1 |
| 3 | yes (size 2) | 2 | 4 | 3 |
| 4 | no | 0 | 4 | 3 |
| 5 | yes (size 4) | 4 | 8 | 7 |
| 6 | no | 0 | 8 | 7 |
| 7 | no | 0 | 8 | 7 |
| 8 | no | 0 | 8 | 7 |

One append (no. 5) cost 4 copies, which is O(n) for that single call. But over 8 appends the total is only 7 copies, fewer than one per append. The copies form 1 + 2 + 4 + … which is always less than 2n, so the **amortised** cost per append is O(1).

*Analogy:* a monthly bus pass. One day you pay a big amount, then you ride free for weeks. Spread over the month, each ride is cheap.

**Amortised is not average case.** Average case averages over *possible inputs* and needs probabilities. Amortised averages over a *sequence of operations* on the worst input, with no probability at all, so it is still a guarantee.

## 1.3 Asymptotic Notation

| Notation | Meaning | Analogy | Formal |
|---|---|---|---|
| **O (Big O)** | **Upper bound** (at most) | "≤" | f(n) ≤ c·g(n) for all n ≥ n₀ |
| **Ω (Big Omega)** | **Lower bound** (at least) | "≥" | f(n) ≥ c·g(n) for all n ≥ n₀ |
| **Θ (Big Theta)** | **Tight bound** (exactly, up to constants) | "=" | both O and Ω |
| **o (little o)** | Strictly smaller | "<" | f/g → 0 |
| **ω (little omega)** | Strictly larger | ">" | f/g → ∞ |

In every formal definition, **c** is a positive constant and **n₀** is a starting point. Both may be chosen by you, but once chosen they must not depend on n.

### Why the "c" and the "n₀"?
- **c** is there so constant factors do not matter. 5n² and n² are both O(n²) because you can pick c = 5.
- **n₀** is there so small inputs do not matter. We only care what happens "eventually", for all large n.

*Analogy:* Big O is a **ceiling**: f may touch it or stay below it, but never goes above it once n is large. Ω is a **floor**. Θ means f is trapped between a floor and a ceiling of the same shape.

### Rules of thumb
- Drop constants: 5n² → O(n²).
- Drop lower order terms: n² + 100n + 7 → O(n²).
- Logs of any base differ by a constant: log₂ n and log₁₀ n are both Θ(log n).
- If f(n) = Θ(g(n)), then f is both O(g) and Ω(g).

Why can you drop lower order terms? At n = 1,000, n² = 1,000,000 while 100n = 100,000 and 7 is nothing. As n grows, the n² part takes a larger and larger share of the total, so the smaller terms stop mattering.

Why are all log bases the same? log₂ n = log₁₀ n / log₁₀ 2 ≈ 3.32 · log₁₀ n. Changing the base only multiplies by a constant, and constants are dropped. (This is NOT true for exponentials: 2ⁿ and 3ⁿ are different classes, because 3ⁿ / 2ⁿ = 1.5ⁿ is not a constant.)

### More useful properties
| Property | Statement | Example |
|---|---|---|
| Sum rule | f + g = Θ(max(f, g)) | sort (n log n) then scan (n) → Θ(n log n) |
| Product rule | O(f) · O(g) = O(f·g) | n passes, each O(log n) → O(n log n) |
| Transitivity | f = O(g) and g = O(h) → f = O(h) | n = O(n log n), n log n = O(n²) → n = O(n²) |
| Flip rule | f = O(g) exactly when g = Ω(f) | n = O(n²) ⇔ n² = Ω(n) |
| Little to big | f = o(g) → f = O(g) (but not Ω(g)) | n = o(n²) |

### Worked example: proving a bound
Show 3n² + 5n = O(n²). For n ≥ 1: 3n² + 5n ≤ 3n² + 5n² = 8n². So c = 8, n₀ = 1 works.

**The trick:** replace each smaller term by the biggest term (for n ≥ 1, n ≤ n²), then add up the constants.

### Worked example: proving a lower bound
Show 3n² + 5n = Ω(n²). For n ≥ 1, 5n is positive, so 3n² + 5n ≥ 3n². So c = 3, n₀ = 1 works. Together with the previous example, 3n² + 5n = **Θ(n²)**.

### Worked example: a bound that needs a bigger n₀
Show 2n + 10 = O(n) with c = 3. We need 2n + 10 ≤ 3n, which means 10 ≤ n. So **n₀ = 10**.

| n | 2n + 10 | 3n | Holds? |
|---|---|---|---|
| 5 | 20 | 15 | no |
| 9 | 28 | 27 | no |
| 10 | 30 | 30 | yes |
| 20 | 50 | 60 | yes |

The bound fails for small n but holds from n = 10 onwards, which is all Big O asks.

### Worked example: showing something is NOT Big O
Is n² = O(n)? Suppose it were: n² ≤ c·n for all n ≥ n₀. Divide by n: n ≤ c. But n keeps growing and c is fixed, so this fails as soon as n > c. No constant works, so **n² is not O(n)**.

### Using limits
If lim (f/g) as n → ∞ is:
- **0** → f = o(g) (so also O(g)),
- a **constant > 0** → f = Θ(g),
- **∞** → f = ω(g) (so also Ω(g)).

Examples traced step by step:

| f(n) | g(n) | f/g simplified | Limit | Result |
|---|---|---|---|---|
| 7n² + n | n² | 7 + 1/n | 7 | f = Θ(g) |
| n log n | n² | (log n)/n | 0 | f = o(g) |
| 2ⁿ | n¹⁰ | 2ⁿ/n¹⁰ | ∞ | f = ω(g) |
| 2ⁿ | 3ⁿ | (2/3)ⁿ | 0 | f = o(g) |

A useful fact you can quote: **any power of log n grows slower than any power of n**, for example (log n)¹⁰ = o(n^0.1). It may not look like it for small n, but the limit is 0.

## 1.4 Growth Order (memorise)
**1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ**

| n | log₂ n | n log₂ n | n² | 2ⁿ |
|---|---|---|---|---|
| 10 | 3.3 | 33 | 100 | 1,024 |
| 1,000 | 10 | 10,000 | 1,000,000 | ≈ 10³⁰¹ |
| 1,000,000 | 20 | 2 × 10⁷ | 10¹² | astronomically large |

Polynomial (n^k) is considered **efficient**; exponential (2ⁿ) is **intractable** for large n.

### Why is log n so small?
log₂ n answers "how many times can I halve n before I reach 1?". Halving is very fast: 1,000,000 → 500,000 → … → 1 takes only about 20 steps, because 2²⁰ ≈ 1,000,000. That is why binary search on a million items needs only about 20 comparisons.

### Worked example: what the table means in seconds
Assume a computer doing 10⁹ simple steps per second and n = 100,000:

| Algorithm | Steps | Time |
|---|---|---|
| Θ(log n) | about 17 | far below a microsecond |
| Θ(n) | 10⁵ | 0.1 millisecond |
| Θ(n log n) | about 1.7 × 10⁶ | about 1.7 milliseconds |
| Θ(n²) | 10¹⁰ | 10 seconds |
| Θ(2ⁿ) | 2¹⁰⁰⁰⁰⁰ | longer than the age of the universe |

### Why faster hardware does not rescue a bad algorithm
Buy a computer 1,000 times faster. In the same time:
- a Θ(n) algorithm handles **1,000 times** larger inputs;
- a Θ(n²) algorithm handles about √1000 ≈ **32 times** larger inputs;
- a Θ(2ⁿ) algorithm handles only about **10 more** items, because 2¹⁰ ≈ 1,000.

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

**The two golden rules:** loops one after another **add** their costs; loops one inside another **multiply** them (when the inner loop does not depend on the outer one). When the inner loop depends on the outer variable, add up the inner counts pass by pass.

### Trace: the triangle loop
`for i = 1..n; for j = 1..i` with n = 5:

| i | inner passes | running total |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 3 | 6 |
| 4 | 4 | 10 |
| 5 | 5 | 15 |

15 = 5 × 6 / 2. In general n(n+1)/2 = n²/2 + n/2, so drop the ½ and the lower term: Θ(n²). Doing "half the work" of a square loop is still quadratic.

### Trace: the doubling loop
`i = 1; while i < n: i = i * 2` with n = 20: i takes the values 1, 2, 4, 8, 16, then 32 stops it. That is 5 passes, and log₂ 20 ≈ 4.3, so the count is about log₂ n. Each pass **doubles** the progress, which is why the count is logarithmic.

### Trace: the harmonic loop
`for i = 1..n; for j = 1..n step i` with n = 6: the inner loop runs 6, 3, 2, 2, 2, 1 times (j = 1, 1+i, 1+2i, … while j ≤ 6), total 16. The counts are about n/1 + n/2 + n/3 + … + n/n = n(1 + ½ + … + 1/n), and the bracket (the harmonic series) grows like ln n. So Θ(n log n).

### Worked example
```
for (i = n; i > 0; i = i / 2)
    for (j = 0; j < i; j++)
        count++;
```
Work = n + n/2 + n/4 + … ≈ 2n → **Θ(n)**, not n log n. (A favourite trap.)

Trace with n = 16:

| i | inner passes (j = 0 .. i−1) | running total |
|---|---|---|
| 16 | 16 | 16 |
| 8 | 8 | 24 |
| 4 | 4 | 28 |
| 2 | 2 | 30 |
| 1 | 1 | 31 |

Total 31 = 2·16 − 1. The outer loop does run log n times, but the inner work **shrinks** each time, so you must add the actual inner counts instead of multiplying "log n times n".

*Analogy:* eating half of a cake, then half of what is left, then half again. However long you keep going, you never eat more than one whole cake.

**Compare:** if the inner loop were `for (j = 0; j < n; j++)` (always n, not i), the work would be n added log n times, which really is Θ(n log n). Always check what the inner bound depends on.

### Other patterns worth knowing
| Code pattern | Count | Time |
|---|---|---|
| `for (i = 1; i * i <= n; i++)` | about √n (n = 30: i = 1..5, so 5) | Θ(√n) |
| `while (n > 0) n /= 10;` | number of digits of n | Θ(log n) |
| `for (i = 1; i <= n; i += 3)` | about n/3 | Θ(n) |
| three nested loops with i < j < k | n(n−1)(n−2)/6 | Θ(n³) |

## 1.6 The Role of Algorithms in Computing

An **algorithm** is a finite sequence of well defined steps that takes an **input** and produces an **output** for every valid instance of a problem.

**Properties:** input, output, **definiteness** (each step is unambiguous), **finiteness** (stops after a finite number of steps), **effectiveness** (each step is basic enough to be carried out), and **correctness**.

| Property | Broken by… |
|---|---|
| Definiteness | "add a suitable amount", "pick a good pivot" with no rule for what good means |
| Finiteness | `x = 7; while (x != 0) x = x - 2;` (x goes 7, 5, 3, 1, −1, … and never hits 0) |
| Effectiveness | "write down the exact value of π" (not something a step can finish) |
| Correctness | a sort that forgets the last element |

**Why algorithms matter more than hardware:** sorting 10 million numbers with insertion sort (≈ 2n² steps) on a computer doing 10¹⁰ steps per second takes about **5.5 hours**; merge sort (≈ 50 n log₂ n steps) on a computer **1,000 times slower** takes about **20 minutes**. A better algorithm beats faster hardware as n grows.

Check the arithmetic yourself:
1. Insertion sort: 2 × (10⁷)² = 2 × 10¹⁴ steps. 2 × 10¹⁴ / 10¹⁰ = 20,000 seconds ≈ 5.6 hours.
2. Merge sort: log₂ 10⁷ ≈ 23.3, so 50 × 10⁷ × 23.3 ≈ 1.16 × 10¹⁰ steps. The slow computer does 10⁷ steps per second, so 1.16 × 10¹⁰ / 10⁷ ≈ 1,160 seconds ≈ 19.4 minutes.

**Where algorithms run your day:** Google Maps (shortest paths), WhatsApp end to end encryption (number theory), Daraz search and recommendations (hashing, sorting, ranking), Netflix and YouTube streaming (compression), NADRA fingerprint matching (string and pattern matching), bank fraud checks (graph and learning algorithms).

**Correctness:** proved using **loop invariants** (true before the loop, kept by each iteration, gives the answer at termination) or induction for recursion.

### Worked example: a loop invariant for finding the maximum
```cpp
int best = a[0];
for (int i = 1; i < n; i++)
    if (a[i] > best) best = a[i];
```
**Invariant:** at the start of each pass, `best` is the largest value in `a[0..i-1]`.
1. **Initialisation (true before the loop):** i = 1, and `best = a[0]` is the largest of `a[0..0]`.
2. **Maintenance (each pass keeps it):** the pass compares `a[i]` with `best` and keeps the larger, so after it `best` is the largest of `a[0..i]`; then i goes up by 1 and the statement is true again.
3. **Termination (gives the answer):** the loop stops at i = n, so `best` is the largest of `a[0..n-1]`, the whole array.

*Analogy:* climbing stairs. You can stand on the first step (initialisation); from any step you can reach the next (maintenance); so when you reach the top you know you got there (termination).

## 1.7 Exam Tips
- O is an upper bound, Ω a lower bound, Θ both.
- Worst case of linear search: O(n); best case: Ω(1).
- Halving or doubling in a loop → **log n**.
- Watch for geometric series: n + n/2 + n/4 + … = **2n**.
- Bounds (O, Ω, Θ) and cases (best, worst, average) are **different ideas**. You can give an O, an Ω and a Θ for the worst case alone.
- When asked "how many times does it print", count exactly with a small table; when asked "what is the complexity", find the pattern.

## 1.8 Common Mistakes to Avoid
1. **Thinking O means worst case and Ω means best case.** O and Ω are bounds on a function; best, worst and average are which inputs you look at. "The worst case of linear search is Ω(n)" is a perfectly good sentence.
2. **Saying "O(n²) means it takes n² steps".** O is only a ceiling. An O(n²) algorithm may well be Θ(n) too.
3. **Multiplying when the inner loop shrinks.** `for (i = n; i > 0; i /= 2) for (j = 0; j < i; j++)` is Θ(n), not Θ(n log n).
4. **Adding when loops are nested, or multiplying when they are separate.** Separate loops add (n + n = Θ(n)); nested loops multiply.
5. **Treating exponential bases like log bases.** log₂ n = Θ(log₁₀ n), but 3ⁿ is not O(2ⁿ).
6. **Judging growth from small n.** (log n)³ is bigger than √n at n = 1,000, yet (log n)³ = o(√n). Asymptotics is about n → ∞.
7. **Choosing c or n₀ that depend on n.** "Take c = n" is not allowed; c must be a fixed number.
8. **Calling an amortised O(1) operation "always O(1)".** One `push_back` can cost O(n); only the average over a sequence is O(1).
9. **Believing a better Big O always wins.** 1000n is slower than 2n² until n passes 500. Big O describes large n only.

## 1.9 Check Yourself (answers below)
1. Give the simplest Θ for T(n) = 4n³ + 2n² log n + 50.
2. For 2n + 10 = O(n), what is the smallest whole-number n₀ that works with c = 3?
3. What is lim (n log n) / n² as n → ∞, and what does it tell you?
4. How many times does `count++` run in `for (i = 1; i < 64; i = i * 2) count++;`?
5. A loop runs n times and each pass calls a function costing Θ(log n). What is the total, and which rule did you use?
6. Linear search over n items: give the best case, the worst case, and the average number of comparisons when the target is present and equally likely to be anywhere.

**Answers:**

1. Θ(n³). The n³ term dominates; drop the constant 4 and the smaller terms.
2. n₀ = 10, because 2n + 10 ≤ 3n means n ≥ 10.
3. The limit is 0 (it simplifies to (log n)/n), so n log n = o(n²), and therefore also O(n²).
4. 6 times: i = 1, 2, 4, 8, 16, 32; then i = 64 fails the test.
5. Θ(n log n), using the product rule (n passes times log n each).
6. Best Θ(1) (one comparison), worst Θ(n) (n comparisons), average (n + 1)/2 comparisons, which is Θ(n).

## 1.10 Quick Revision Box
- Asymptotic analysis: how cost **grows** with n, ignoring machine-dependent constants.
- O = upper bound (≤), Ω = lower bound (≥), Θ = both (=), o = strictly less (<), ω = strictly more (>).
- f = O(g): there exist fixed c > 0 and n₀ with f(n) ≤ c·g(n) for all n ≥ n₀.
- Limit test: f/g → 0 means o, → positive constant means Θ, → ∞ means ω.
- Drop constants and lower-order terms; all log bases are the same class; exponential bases are not.
- Growth: 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ.
- Loops: separate add, nested multiply; halving or doubling gives log n; n + n/2 + n/4 + … = 2n.
- Best, worst, average and amortised are about **which inputs or sequences**; O, Ω, Θ are about **bounds**.
- Worst case is quoted because it is a guarantee; amortised is a guarantee over a sequence; average case needs a probability model.
- An algorithm needs input, output, definiteness, finiteness, effectiveness and correctness; correctness is shown with loop invariants (initialisation, maintenance, termination).
- A better algorithm beats faster hardware as n grows.

---

# 2. Recurrence Relations and the Master Theorem

## 2.1 The Big Idea
Recursive algorithms are described by **recurrences**: the time for size n in terms of the time for smaller sizes.

A loop can be counted directly ("this runs n times"). A recursive function cannot, because part of its cost is *another call of itself*. So we write the cost as an equation that refers to itself, and then **solve** that equation to get a plain Big O / Theta answer.

Every recurrence has three parts:

| Part | What it means | Example in T(n) = 2T(n/2) + n |
|---|---|---|
| **Recursive terms** | How many calls, and on what size | 2T(n/2): two calls, each on half the input |
| **Extra work f(n)** | Work one call does itself (split, loop, merge) | + n: merging two halves |
| **Base case** | Cost when the input is tiny, so the recursion stops | T(1) = 1 (often left out because it only changes constants) |

> **How to study this chapter:** for each recurrence, first work out T(n) for a few small n by hand (T(1), T(2), T(4), ...). Then solve it with a method. If the method's answer and your small values disagree, you made a mistake somewhere. Checking small values is the fastest way to catch errors.

### Real-life analogy: Russian nesting dolls
Opening one doll (constant work) reveals a smaller doll you must also open. Total work depends on how many dolls and how much work each one takes.

- One smaller doll inside each doll, one size smaller each time: T(n) = T(n − 1) + 1. Total = number of dolls = n.
- Two dolls inside each doll, each half the size: T(n) = 2T(n/2) + 1. The number of dolls doubles at each layer, and the total is about 2n.

### Why does it work like this?
Recursion splits a problem into smaller copies of the same problem. The total time is therefore "time of the small copies" + "time to split and combine". A recurrence is just that sentence written as an equation. Solving it means adding up the work over **all** the calls, which is what the methods in 2.3 do in different ways.

### Worked example: from code to recurrence
```cpp
// C++
int sumArray(int a[], int n) {        // sum of a[0..n-1]
    if (n == 0) return 0;              // base case: constant
    return a[n - 1] + sumArray(a, n - 1);   // one call on n - 1, plus constant work
}
```
One call on size n − 1, plus a constant amount of work: **T(n) = T(n − 1) + c**, T(0) = c.

```cpp
// C++
int maxOf(int a[], int lo, int hi) {   // maximum of a[lo..hi]
    if (lo == hi) return a[lo];        // base case: one element
    int mid = (lo + hi) / 2;
    int L = maxOf(a, lo, mid);         // call on the left half
    int R = maxOf(a, mid + 1, hi);     // call on the right half
    return L > R ? L : R;              // one comparison
}
```
Two calls on halves, plus one comparison: **T(n) = 2T(n/2) + 1**. For n = 64 it makes exactly 63 comparisons (n − 1), because every comparison knocks one element out of the running.

**Rule for reading code:**
1. Count the recursive calls that actually run (a call written three times runs three times, even with the same argument).
2. Write the size each call gets (n − 1, n/2, n/3 ...).
3. Count the work outside the calls (a loop over n items is + n; a fixed number of steps is + 1).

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

### Why each answer makes sense (one line each)
- **T(n/2) + 1:** halving reaches 1 after about log₂ n steps, each costing 1.
- **T(n − 1) + 1:** n steps of cost 1.
- **T(n − 1) + n:** n + (n − 1) + ... + 1 = n(n + 1)/2.
- **2T(n/2) + 1:** a full binary tree with n leaves has 2n − 1 nodes, each costing 1.
- **2T(n/2) + n:** log₂ n levels, each level costs n in total.
- **2T(n − 1) + 1:** the number of calls doubles at every level, n levels deep: 2ⁿ − 1.
- **T(n − 1) + T(n − 2) + 1:** the call count grows like the Fibonacci numbers themselves (ratio φ ≈ 1.618).
- **7T(n/2) + n² and 3T(n/2) + n:** the leaves dominate, so the answer is n^(log₂ a): log₂ 7 ≈ 2.81, log₂ 3 ≈ 1.585.

### Small values to check your work
Values of T(n) for n = 1, 2, 4, 8, 16, 32 with T(1) = 1:

| Recurrence | T(1) | T(2) | T(4) | T(8) | T(16) | T(32) | Pattern |
|---|---|---|---|---|---|---|---|
| T(n/2) + 1 | 1 | 2 | 3 | 4 | 5 | 6 | log₂ n + 1 |
| 2T(n/2) + 1 | 1 | 3 | 7 | 15 | 31 | 63 | 2n − 1 |
| 2T(n/2) + n | 1 | 4 | 12 | 32 | 80 | 192 | n log₂ n + n |
| 3T(n/2) + n | 1 | 5 | 19 | 65 | 211 | 665 | 3·n^(log₂ 3) − 2n |

Values for subtract-and-conquer recurrences with T(0) = 0:

| Recurrence | T(1) | T(2) | T(3) | T(4) | T(5) | T(6) | Pattern |
|---|---|---|---|---|---|---|---|
| T(n − 1) + 1 | 1 | 2 | 3 | 4 | 5 | 6 | n |
| T(n − 1) + n | 1 | 3 | 6 | 10 | 15 | 21 | n(n + 1)/2 |
| 2T(n − 1) + 1 | 1 | 3 | 7 | 15 | 31 | 63 | 2ⁿ − 1 |

Calls made by naive Fibonacci, C(n) = C(n − 1) + C(n − 2) + 1 with C(0) = C(1) = 1:

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| calls | 1 | 1 | 3 | 5 | 9 | 15 | 25 | 41 | 67 | 109 | 177 |

With a memo table, fib(10) makes only 19 calls (each of fib(10) ... fib(2) makes two calls, plus the first call), so the recurrence becomes T(n) = T(n − 1) + c = Θ(n).

## 2.3 Methods to Solve Recurrences

### (a) Substitution (guess and prove by induction)
Guess T(n) = O(n log n) for T(n) = 2T(n/2) + n, then prove T(n) ≤ c·n log n by induction.

**The proof, step by step (log base 2):**
1. **Hypothesis:** assume the bound holds for the smaller input: T(n/2) ≤ c(n/2) log(n/2).
2. **Substitute** into the recurrence: T(n) ≤ 2 · c(n/2) log(n/2) + n = cn (log n − 1) + n = cn log n − cn + n.
3. **Finish:** cn log n − cn + n ≤ cn log n whenever c ≥ 1. The bound has the **same form with the same c**, so the step works.
4. **Base case:** check a small n (for example n = 2) with a large enough c.

**Trap (a famous wrong proof):** "Assume T(n/2) ≤ c(n/2). Then T(n) ≤ cn + n = O(n)." This is wrong. The step must prove T(n) ≤ **cn**, with the same c, and cn + n is bigger than cn. Writing "= O(n)" secretly increases the constant at every level, and over log n levels that adds up to n log n, the true answer.

### (b) Recursion tree
Draw the tree; add the cost per level; multiply by the number of levels.
- For T(n) = 2T(n/2) + n: each level costs n; there are log₂ n levels → **n log n**.

**Worked example: T(n) = 2T(n/2) + n with n = 16, T(1) = 1**

| Level | Nodes | Size of each | Cost of each | Level total |
|---|---|---|---|---|
| 0 | 1 | 16 | 16 | 16 |
| 1 | 2 | 8 | 8 | 16 |
| 2 | 4 | 4 | 4 | 16 |
| 3 | 8 | 2 | 2 | 16 |
| 4 (leaves) | 16 | 1 | 1 | 16 |
| **Total** | | | | **80** = 16 × 5 |

Every level costs the same, so the total is (cost of one level) × (number of levels) = n (log₂ n + 1) = Θ(n log n).

**The tree has only three possible shapes.** Compare these two recurrences on n = 16 with T(1) = 1:

| Level | 4T(n/2) + n: level total | 2T(n/2) + n²: level total |
|---|---|---|
| 0 | 16 | 256 |
| 1 | 32 | 128 |
| 2 | 64 | 64 |
| 3 | 128 | 32 |
| 4 (leaves) | 256 | 16 |
| **Total** | **496** | **496** |

- In 4T(n/2) + n the level totals **double** going down: the **leaves dominate**. Total ≈ the leaf level = n^(log₂ 4) = n².
- In 2T(n/2) + n² the level totals **halve** going down: the **root dominates**. Total ≈ the root = n².
- In 2T(n/2) + n the level totals are **equal**: total = (one level) × (log n levels).

Both totals happen to be exactly 496 (both equal 2n² − n), and both are Θ(n²), but for opposite reasons. This "growing, shrinking or equal" picture is exactly what the Master Theorem below measures.

**Unequal splits.** For T(n) = T(n/3) + T(2n/3) + n, every full level still costs n (n/3 + 2n/3 = n). The longest path keeps the 2n/3 part and has about log base 3/2 of n levels, so T(n) = Θ(n log n). If the pieces add up to **less** than n, the level costs shrink geometrically and the root wins:
- T(n) = T(n/2) + T(n/4) + n: level costs n, (3/4)n, (9/16)n, ... sum to 4n → **Θ(n)**.
- T(n) = T(n/5) + T(7n/10) + n (median of medians selection): 1/5 + 7/10 = 9/10, sum ≤ 10n → **Θ(n)**.

### (c) Iteration / back substitution
T(n) = T(n − 1) + n = T(n − 2) + (n − 1) + n = … = 1 + 2 + … + n = **n(n+1)/2 = Θ(n²)**.

**Worked example: Towers of Hanoi, T(n) = 2T(n − 1) + 1, T(0) = 0**

T(n) = 2T(n − 1) + 1
= 2[2T(n − 2) + 1] + 1 = 4T(n − 2) + 2 + 1
= 8T(n − 3) + 4 + 2 + 1
= ... = 2ⁿ T(0) + (2ⁿ⁻¹ + ... + 2 + 1) = **2ⁿ − 1**.

So 6 disks need 63 moves and 30 disks need 1,073,741,823 moves. At one move per microsecond, 30 disks take about 18 minutes; 40 disks take about 12.7 days.

**Worked example: T(n) = T(n/2) + n, T(1) = 1**

T(n) = n + n/2 + n/4 + ... + 2 + 1 = 2n − 1 = **Θ(n)**. A halving sum is less than twice its first term, so one call on half the input plus linear work is only linear.

**Worked example: T(n) = T(n/2) + log₂ n.** Let k = log₂ n. The terms are k, k − 1, ..., 1, so T(n) ≈ k(k + 1)/2 = **Θ((log n)²)**. For n = 1024: 10 + 9 + ... + 1 = 55.

**Worked example: geometric sums.** T(n) = T(n − 1) + 2ⁿ unrolls to 2ⁿ + 2ⁿ⁻¹ + ... + 2 + 1 = 2ⁿ⁺¹ − 1 = **Θ(2ⁿ)**. A geometric sum is about the size of its biggest term, so it does not gain an extra factor of n.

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

### Why does it work like this?
The tree has a^k nodes at level k, each of size n/b^k, so level k costs a^k · f(n/b^k). With f(n) = n^d that is n^d · (a/b^d)^k.
- If **a/b^d < 1**, the level costs shrink: the root's n^d dominates (case 3).
- If **a/b^d = 1**, every level costs n^d, and there are log_b n levels: n^d log n (case 2).
- If **a/b^d > 1**, the level costs grow: the leaves dominate. There are a^(log_b n) = n^(log_b a) leaves (case 1).

*Analogy: a tug of war between the boss (the root's own work f(n)) and the crowd (the many leaves, n^(log_b a) of them). Whoever is polynomially stronger decides the answer; if they are equal, every level pulls the same and you multiply by the number of levels.*

### The recipe (use it every time)
1. Read off a, b and f(n). Check a is a constant ≥ 1, b > 1 and the subproblems are equal.
2. Compute the leaf work n^(log_b a).
3. Compare f(n) with it: smaller, equal or bigger (by a polynomial factor n^ε).
4. For case 3, check regularity: a·f(n/b) ≤ c·f(n) for some c < 1.

### Worked examples
1. **T(n) = 2T(n/2) + n**: a = 2, b = 2, d = 1. b^d = 2 = a → **Θ(n log n)** (case 2).
2. **T(n) = 4T(n/2) + n**: a = 4, b^d = 2 → a > b^d → Θ(n^(log₂ 4)) = **Θ(n²)** (case 1).
3. **T(n) = 2T(n/2) + n²**: a = 2, b^d = 4 → a < b^d → **Θ(n²)** (case 3).
4. **T(n) = T(n/2) + 1**: a = 1, b^d = 2⁰ = 1 → equal → **Θ(log n)** (case 2).
5. **T(n) = 9T(n/3) + n**: n^(log₃ 9) = n² ; f = n is smaller → **Θ(n²)**.
6. **T(n) = 8T(n/2) + n²**: n^(log₂ 8) = n³ ; f smaller → **Θ(n³)**.

More worked examples, laid out with the recipe:

| Recurrence | a, b, d | b^d | Compare | Case | Answer |
|---|---|---|---|---|---|
| 3T(n/2) + n | 3, 2, 1 | 2 | a > b^d | 1 | Θ(n^(log₂ 3)) ≈ Θ(n^1.585) |
| 7T(n/2) + n² | 7, 2, 2 | 4 | a > b^d | 1 | Θ(n^(log₂ 7)) ≈ Θ(n^2.81) |
| 3T(n/2) + n² | 3, 2, 2 | 4 | a < b^d | 3 | Θ(n²) |
| 16T(n/4) + n² | 16, 4, 2 | 16 | a = b^d | 2 | Θ(n² log n) |
| 2T(n/4) + √n | 2, 4, 1/2 | 2 | a = b^d | 2 | Θ(√n log n) |
| 3T(n/3) + 1 | 3, 3, 0 | 1 | a > b^d | 1 | Θ(n) |
| T(2n/3) + 1 | 1, 3/2, 0 | 1 | a = b^d | 2 | Θ(log n) |
| 7T(n/3) + n² | 7, 3, 2 | 9 | a < b^d | 3 | Θ(n²) |

**Regularity check, worked:** for 2T(n/2) + n², a·f(n/b) = 2(n/2)² = n²/2 = (1/2)·f(n). So c = 1/2 < 1 and case 3 is safe. For every polynomial f(n) = n^d in case 3 this check passes automatically, because a/b^d < 1.

### When the Master Theorem does NOT apply
- Subtract and conquer: T(n) = T(n − 1) + n (not n/b).
- a is not a constant (T(n) = n·T(n/2) + …).
- f(n) falls in a gap, e.g. T(n) = 2T(n/2) + n/log n.
- Unequal splits: T(n) = T(n/3) + T(2n/3) + n (use a recursion tree → Θ(n log n)).

**What to do instead:**

| Situation | Method | Example |
|---|---|---|
| Size drops by a constant (n − 1, n − 2) | Back substitution | T(n − 1) + n² → sum of squares ≈ n³/3 → Θ(n³) |
| Two or more calls on n − 1 | Count calls per level | 3T(n − 1) + 1 → Θ(3ⁿ) |
| Several terms like T(n − 1) + 2T(n − 2) | Characteristic equation | r² = r + 2 → roots 2, −1 → Θ(2ⁿ) |
| f(n) in a gap | Recursion tree / sum | 2T(n/2) + n/log n → Θ(n log log n) |
| Unequal splits | Recursion tree | T(n/10) + T(9n/10) + n → Θ(n log n) |
| Strange argument like T(√n) | Change of variable m = log n | 2T(√n) + log n → S(m) = 2S(m/2) + m → Θ(log n · log log n) |

**Why is n/log n a gap?** The leaf work of 2T(n/2) is n. Case 1 needs f smaller than n by a factor n^ε for some ε > 0. But n ÷ (n/log n) = log n, and log n grows slower than any n^ε. So f is "a bit smaller, but not polynomially smaller", and neither case 1 nor case 2 fits.

**Characteristic equation, worked:** for T(n) = T(n − 1) + 2T(n − 2), try T(n) = rⁿ. Dividing by rⁿ⁻² gives r² = r + 2, so (r − 2)(r + 1) = 0. The largest root is 2, so T(n) = Θ(2ⁿ). (With T(0) = 0, T(1) = 1 the exact answer is (2ⁿ − (−1)ⁿ)/3: 0, 1, 1, 3, 5, 11, 21, ...) For plain Fibonacci, r² = r + 1 gives r = φ ≈ 1.618.

## 2.4 Estimating Running Time from a Recurrence
Once you know the Theta class, you can predict how the time changes when n grows.

| Recurrence | Class | Double n: time is multiplied by |
|---|---|---|
| T(n/2) + 1 | log n | barely changes (adds one step) |
| 2T(n/2) + 1 | n | 2 |
| 2T(n/2) + n | n log n | a little more than 2 |
| 8T(n/2) + n² | n³ | 8 |
| T(n − 1) + 1 | n | 2 |
| 2T(n − 1) + 1 (n → n + 1) | 2ⁿ | 2 for **each** extra element |

**Worked example:** merge sort takes 1 second for n = 2²⁰. For n = 2²¹ the time is about (2²¹ × 21) / (2²⁰ × 20) = 2 × 21/20 = **2.1 seconds**.

**Worked example:** an algorithm with 8T(n/2) + n² takes 2 seconds for n = 1000. Its class is n³ (a = 8 > b^d = 4), so for n = 2000 it takes about 2 × 2³ = **16 seconds**.

## 2.5 Exam Tips
- Merge sort recurrence 2T(n/2) + n → **n log n**.
- Binary search T(n/2) + 1 → **log n**.
- Always compute **n^(log_b a)** first, then compare.
- If the size goes down by **subtraction**, do not use the Master Theorem; unroll it.
- Count calls in code carefully: `f(n/2) + f(n/2) + f(n/2)` is **three** calls, not one.
- When asked for an exact count, check the base case: does the call with n = 1 do the loop, or return first?

## 2.6 Common Mistakes to Avoid
1. **Dividing a by b for the exponent:** for 27T(n/3) the exponent is log₃ 27 = 3, not 27/3 = 9.
2. **Forgetting the log factor in case 2:** 16T(n/4) + n² is Θ(n² log n), not Θ(n²).
3. **Adding a log factor when a ≠ b^d:** 3T(n/2) + n² is Θ(n²) (case 3), with no log.
4. **Using the Master Theorem on T(n − 1):** T(n − 1) + n is Θ(n²) by summing, not Θ(n log n).
5. **Thinking a cheaper combine step always helps:** 4T(n/2) + 1 is still Θ(n²) because the leaves dominate. Only reducing a (the number of calls) helps, as in Karatsuba's 3T(n/2) + n.
6. **Thinking any unbalanced split is quadratic:** a fixed ratio like 1 : 9 is still Θ(n log n). Only splits like (n − 1, 0) give Θ(n²).
7. **Off by one in exact counts:** T(n) = 2T(n/2) + n with T(1) = 0 has log₂ n working levels, not log₂ n + 1.
8. **A base case that misses some inputs:** `if (n == 1) return 0; return f(n / 2) + 1;` never stops for n = 0, because 0 / 2 is 0. Use `if (n <= 1)`.
9. **"Proving" too small a bound with substitution:** cn + n is not ≤ cn; the constant must stay the same.

## 2.7 Check Yourself (answers below)
1. Solve T(n) = 4T(n/2) + n² with the Master Theorem.
2. What is T(5) if T(0) = 0 and T(n) = 2T(n − 1) + 1?
3. A function loops over n items and then calls itself once on n/2. Give its recurrence and its Theta class.
4. Why can the basic Master Theorem not solve T(n) = T(n − 1) + 1?
5. Solve T(n) = T(n/2) + T(n/4) + n.
6. A program following T(n) = 2T(n/2) + 1 takes 3 ms for n = 10,000. About how long for n = 40,000?

**Answers:**

1. a = 4, b = 2, d = 2, b^d = 4 = a, so case 2: Θ(n² log n).
2. 31 (values 0, 1, 3, 7, 15, 31; T(n) = 2ⁿ − 1).
3. T(n) = T(n/2) + n, which is n + n/2 + n/4 + ... < 2n, so Θ(n).
4. The size goes down by subtracting 1, not by dividing by a constant b > 1. Unroll it instead: Θ(n).
5. Θ(n): the level costs are n, (3/4)n, (9/16)n, ..., which sum to at most 4n.
6. About 12 ms: 2T(n/2) + 1 is Θ(n), so 4 times the input takes about 4 times as long.

## 2.8 Quick Revision Box
- A recurrence = recursive terms (how many calls, what size) + extra work f(n) + base case.
- Subtract-and-conquer: unroll. T(n − 1) + 1 → n; T(n − 1) + n → n²; 2T(n − 1) + 1 → 2ⁿ; k calls on n − 1 → kⁿ.
- Divide-and-conquer a·T(n/b) + n^d: compare a with b^d. Smaller → n^d; equal → n^d log n; bigger → n^(log_b a).
- Leaf work n^(log_b a): log₂ 3 ≈ 1.585, log₂ 7 ≈ 2.81, log₃ 9 = 2, log₄ 2 = 1/2.
- Recursion tree: level costs growing → leaves win; shrinking → root wins; equal → multiply by the number of levels.
- Unequal splits: pieces sum to n → n log n; pieces sum to less than n → n.
- Master Theorem does not apply to T(n − 1), non-constant a, gap functions like n/log n, or unequal splits.
- Naive Fibonacci makes C(n) = C(n − 1) + C(n − 2) + 1 calls (177 for n = 10); memoisation makes it linear.
- Change of variable: T(√n) problems become ordinary recurrences with m = log n.

---

# 3. Brute Force

## 3.1 The Big Idea
**Brute force** tries **every possibility** directly from the problem definition. Simple, always correct, often slow. A useful baseline to compare clever algorithms against.

In plain words: you do not look for a shortcut. You list every candidate answer the problem allows, check each one, and keep the one that works (or the best one). Nothing clever is needed, so brute force is usually the **first** algorithm you can write for a new problem.

Two questions decide everything about a brute-force algorithm:
1. **How many candidates are there?** (n elements, n² pairs, 2ⁿ subsets, n! orders, ...)
2. **How much work is it to check one candidate?** (one comparison, adding n numbers, ...)

**Total time = (number of candidates) × (cost of checking one candidate).** If you can count these two things, you can answer almost every NSCT question on this topic.

### Real-life analogy: finding the right key
You have a big bunch of keys and one lock. Try each key one by one. Guaranteed to work, slow if there are many keys.

### Why is brute force always correct?
Because it looks at **every** candidate, the right answer cannot be missed. A clever algorithm skips candidates, so it needs a proof that it never skips the best one. Brute force needs no such proof: if the answer exists, it is somewhere in the list, and the list is checked completely.

### Why is it often slow?
The number of candidates can grow very fast. Ten items have 2¹⁰ = 1,024 subsets but 10! = 3,628,800 orderings. Add a few more items and the count explodes (see the table in 3.3).

> **How to study this chapter:** for every worked example, count the candidates yourself before reading the answer. Counting is the skill the test measures.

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

### Why does each row cost that much?
| Problem | Candidates | Cost per candidate | Total |
|---|---|---|---|
| Linear search | n positions | 1 comparison | n |
| Selection sort | pass i scans the n − 1 − i items after position i | 1 comparison each | (n − 1) + (n − 2) + … + 1 = n(n − 1)/2 |
| Naive string matching | n − m + 1 shifts | up to m character comparisons | (n − m + 1)·m |
| Closest pair | n(n − 1)/2 pairs | 1 distance | Θ(n²) |
| Convex hull | n(n − 1)/2 possible edges | test the other n − 2 points | about n³/2, so O(n³) |
| 0/1 Knapsack | 2ⁿ subsets | add up weights and values (up to n items) | O(n·2ⁿ), written O(2ⁿ) for short |
| TSP | (n − 1)! tours from a fixed start | add up n distances | O(n·n!), written O(n!) |

### Worked example: selection sort, pass by pass
Sort `29 10 14 37 13` (n = 5). Each pass finds the smallest item in the unsorted part and swaps it to the front of that part.

| Pass | Unsorted part scanned | Minimum | Array after the swap | Comparisons |
|---|---|---|---|---|
| 1 | 29 10 14 37 13 | 10 | 10 29 14 37 13 | 4 |
| 2 | 29 14 37 13 | 13 | 10 13 14 37 29 | 3 |
| 3 | 14 37 29 | 14 (already in place) | 10 13 14 37 29 | 2 |
| 4 | 37 29 | 29 | 10 13 14 29 37 | 1 |

Total comparisons = 4 + 3 + 2 + 1 = **10** = 5 × 4 / 2. Selection sort does **the same number of comparisons for every input**, even an already sorted one, because it never stops a scan early. It does **at most n − 1 swaps** (one per pass), which is why it is used when writing to memory is expensive.

```cpp
void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int mn = i;                         // index of smallest seen so far
        for (int j = i + 1; j < n; j++)     // scan the unsorted part
            if (a[j] < a[mn]) mn = j;
        swap(a[i], a[mn]);                  // one swap per pass
    }
}
```

### Bubble sort in one line
Bubble sort compares neighbours and swaps them if they are out of order. After pass 1 the largest item has "bubbled" to the end. Without an early exit it always does n(n − 1)/2 comparisons. With a `swapped` flag it stops after the first pass that makes no swap, so an already sorted array costs only n − 1 comparisons (best case O(n)).

One pass on `5 1 4 2 8`: (5,1) swap → `1 5 4 2 8`; (5,4) swap → `1 4 5 2 8`; (5,2) swap → `1 4 2 5 8`; (5,8) no swap. Result after pass 1: **`1 4 2 5 8`**.

### Worked example: naive string matching, counting comparisons
Text `AAAAAB` (n = 6), pattern `AAB` (m = 3). There are n − m + 1 = **4 shifts** (0, 1, 2, 3).

| Shift | Text window | Comparisons made | Result |
|---|---|---|---|
| 0 | AAA | A=A, A=A, A≠B → 3 | no match |
| 1 | AAA | 3 | no match |
| 2 | AAA | 3 | no match |
| 3 | AAB | A=A, A=A, B=B → 3 | **match at shift 3** |

Total = **12** comparisons, which is the worst case (n − m + 1)·m = 4 × 3. Texts full of repeated letters, with a pattern that differs only at its **last** character, hit this worst case. In the best case the very first character of every shift mismatches (text `ABCDEFGH`, pattern `XYZ`): one comparison per shift, so only 6.

```cpp
int naiveMatch(const string& t, const string& p) {
    int n = t.size(), m = p.size();
    for (int s = 0; s <= n - m; s++) {      // every shift, including the last one
        int j = 0;
        while (j < m && t[s + j] == p[j]) j++;
        if (j == m) return s;               // first match found
    }
    return -1;
}
```
Note `s <= n - m`, not `s < n - m`: the last shift (here 3) must be tried, or a match at the very end of the text is missed.

### Worked example: closest pair, counting pairs
For 8 points, every point is compared with every later point: 7 + 6 + 5 + 4 + 3 + 2 + 1 = **28** pairs = 8 × 7 / 2. The inner loop must start at `j = i + 1`. If it starts at `j = 0`, each point is also compared with **itself**, the distance 0 is found, and the "closest pair" answer becomes 0.

## 3.3 Exhaustive Search
Generate all candidates (subsets: 2ⁿ, permutations: n!) and keep the best. Only feasible for very small n.

### Why 2ⁿ subsets and n! permutations?
- **Subsets:** for each item you make one yes/no choice (take it or leave it). n independent yes/no choices give 2 × 2 × … × 2 = **2ⁿ** subsets, including the empty set and the full set.
- **Permutations (orders):** n choices for the first place, n − 1 for the second, and so on, giving n × (n − 1) × … × 1 = **n!**.
- **Pairs:** n(n − 1)/2. **Triples:** n(n − 1)(n − 2)/6.

*Analogy:* subsets are like packing a bag (each item is either in or out); permutations are like planning a route (the order of stops matters).

### How fast the counts grow
| n | n² | 2ⁿ | n! |
|---|---|---|---|
| 5 | 25 | 32 | 120 |
| 10 | 100 | 1,024 | 3,628,800 |
| 15 | 225 | 32,768 | about 1.3 × 10¹² |
| 20 | 400 | 1,048,576 | about 2.4 × 10¹⁸ |

A computer doing about 10⁹ simple steps per second handles 2²⁰ in a millisecond, but 20! would take about 77 years. That is why exhaustive search is "only feasible for very small n".

**Scaling rule of thumb:** for a 2ⁿ algorithm, **each extra item doubles the time**, so 10 more items means 2¹⁰ ≈ 1,000 times longer. For an n! algorithm, going from n to n + 1 multiplies the time by n + 1.

### Worked example: knapsack by brute force
Capacity 5. Items (weight, value): A (2, 3), B (3, 4), C (4, 5).
Subsets that fit: {}, {A}=3, {B}=4, {C}=5, {A, B} weight 5 value **7**. {A, C}, {B, C}, {A, B, C} are too heavy. Best = **{A, B}, value 7**. 2³ = 8 subsets checked.

A neat way to list every subset in C++ is a **bitmask**: the numbers 0 to 2ⁿ − 1 written in binary, where bit i = 1 means "item i is taken".
```cpp
int w[] = {2, 3, 4}, v[] = {3, 4, 5};
int n = 3, cap = 5, best = 0;
for (int mask = 0; mask < (1 << n); mask++) {   // 0 .. 7: all 8 subsets
    int tw = 0, tv = 0;
    for (int i = 0; i < n; i++)
        if (mask & (1 << i)) { tw += w[i]; tv += v[i]; }
    if (tw <= cap) best = max(best, tv);
}
cout << best;   // 7
```
The loop bound must be `mask < (1 << n)`. Writing `mask < (1 << n) - 1` silently skips the last mask, which is the **full set**.

### Worked example: TSP by brute force
Four cities A, B, C, D with distances AB = 10, AC = 15, AD = 20, BC = 35, BD = 25, CD = 30. Fix A as the start. There are (4 − 1)! = 6 orders of B, C, D:

| Tour | Length |
|---|---|
| A-B-C-D-A | 10 + 35 + 30 + 20 = 95 |
| A-B-D-C-A | 10 + 25 + 30 + 15 = **80** |
| A-C-B-D-A | 15 + 35 + 25 + 20 = 95 |
| A-C-D-B-A | 80 (reverse of A-B-D-C-A) |
| A-D-B-C-A | 95 (reverse of A-C-B-D-A) |
| A-D-C-B-A | 95 (reverse of A-B-C-D-A) |

Optimal tour length = **80**. Each tour appears twice (once in each direction), so for **symmetric** distances only (n − 1)!/2 = 3 tours are really different. For 5 cities that is 4!/2 = 12 distinct tours.

### Worked example: assignment problem
Three workers, three jobs, cost table:

| | J1 | J2 | J3 |
|---|---|---|---|
| W1 | 9 | 2 | 7 |
| W2 | 6 | 4 | 3 |
| W3 | 5 | 8 | 1 |

Brute force tries all 3! = 6 ways to give each worker a different job. The cheapest is W1→J2, W2→J1, W3→J3 = 2 + 6 + 1 = **9**. A "greedy" shortcut (each worker in turn takes their cheapest free job: W1→J2, W2→J3, W3→J1) gives 2 + 3 + 5 = 10, which is **not** optimal. This is exactly why brute force is a useful baseline: it tells you the true best answer, so you can see when a faster method is wrong.

## 3.4 Improving on Brute Force
- **Backtracking:** build a solution step by step and **abandon** a partial solution as soon as it cannot lead to a valid one (N queens, Sudoku, subset sum).
- **Branch and bound:** like backtracking for optimisation; abandon a branch if its **bound** cannot beat the best solution found so far.

### Why does pruning help?
Brute force builds every **complete** candidate before checking it. Backtracking checks **partial** candidates. If the first two choices already break a rule, every candidate that starts with those two choices is skipped in one step. One early "no" can remove thousands of candidates.

*Analogy:* solving a maze. Brute force walks every complete path to the end. Backtracking turns back the moment it meets a dead end.

### Worked example: 4-queens by backtracking
Place one queen per row (rows 1 to 4) so that no two share a column or a diagonal.
1. Row 1, column 1. Row 2: columns 1 and 2 are attacked, so try column 3.
2. Row 3: every column is attacked. **Backtrack**: move the row 2 queen to column 4.
3. Row 3, column 2. Row 4: every column is attacked. Backtrack again; nothing else works with row 1 at column 1.
4. Row 1, column 2 → row 2, column 4 → row 3, column 1 → row 4, column 3. **Solution found: (2, 4, 1, 3).**

Brute force with one queen per row would test 4⁴ = 256 complete placements; backtracking abandons most of them after only one or two rows. The 4-queens puzzle has exactly **2** solutions: (2, 4, 1, 3) and its mirror (3, 1, 4, 2).

### Worked example: subset sum by backtracking
Items {3, 5, 6, 7} (sorted), target 15. Try "include" before "exclude", and prune when the running sum would go over 15.
- Include 3 (sum 3), include 5 (sum 8), include 6 (sum 14). Adding 7 gives 21 > 15: prune. Sum 14 ≠ 15 with no items left: back up.
- Exclude 6, include 7: sum 3 + 5 + 7 = **15. Solution {3, 5, 7}.**

### Worked example: branch and bound for 0/1 knapsack
Capacity 10. Items sorted by value/weight: 1 (w 4, v 40), 2 (w 7, v 42), 3 (w 5, v 25), 4 (w 3, v 12). The **bound** of a node is an optimistic estimate: the value so far plus the items still allowed, filling any leftover space with a **fraction** of the next item.

| Node | Value, weight | Bound | What happens |
|---|---|---|---|
| Root | 0, 0 | 40 + 42 × 6/7 = 76 | expand |
| Take 1 | 40, 4 | 76 | expand |
| Take 1, take 2 | weight 11 > 10 | — | infeasible, drop |
| Take 1, skip 2 | 40, 4 | 40 + 25 + 12 × 1/3 = 69 | expand |
| Take 1, skip 2, take 3 | 65, 9 | 65 + 12 × 1/3 = 69 | item 4 does not fit → best so far = **65** |
| Take 1, skip 2, skip 3 | 40, 4 | 40 + 12 = 52 | 52 < 65: **prune** |
| Skip 1 | 0, 0 | 42 + 25 × 3/5 = 57 | 57 < 65: **prune** |

Answer: items 1 and 3, value **65**. The two pruned branches were never explored, because even their optimistic bound could not beat 65.

### Brute force as a testing tool
Even when brute force is too slow for real inputs, it is valuable as a **test oracle**: run the clever algorithm and the brute-force one on thousands of small random inputs and compare their answers. Any difference reveals a bug in the clever one.

## 3.5 Exam Tips
- TSP brute force → **n!** (or (n − 1)!/2 distinct tours for symmetric TSP).
- Subsets → **2ⁿ**; permutations → **n!**.
- Backtracking prunes **infeasible** partial solutions; branch and bound prunes **non optimal** ones.
- Naive string matching tries **n − m + 1** shifts, not n.
- Closest pair checks **n(n − 1)/2** pairs; convex hull tests each of those pairs against the other n − 2 points.
- To estimate running time: count candidates × cost per candidate, then divide by about 10⁹ steps per second.

## 3.6 Common Mistakes to Avoid
1. **Counting n shifts in string matching:** there are n − m + 1 shifts; a pattern cannot start in the last m − 1 positions.
2. **Forgetting the empty set:** n items have 2ⁿ subsets, not 2ⁿ − 1.
3. **Confusing subsets with permutations:** choosing which items (knapsack, subset sum) is 2ⁿ; choosing an order (TSP, assignment, scheduling) is n!.
4. **Counting each pair twice:** n points have n(n − 1)/2 pairs, not n².
5. **Assuming selection sort is faster on sorted input:** its comparison count n(n − 1)/2 never changes; only bubble sort with an early-exit flag speeds up.
6. **Off-by-one loop bounds:** `mask < (1 << n) - 1` misses the full set; `j = 0` in closest pair compares a point with itself; `s < n - m` misses the last shift.
7. **Mixing up the two pruning rules:** backtracking drops partial solutions that break a rule; branch and bound drops partial solutions whose bound cannot beat the best so far.
8. **Thinking "always correct" means "always usable":** 20! steps would take decades.

## 3.7 Check Yourself (answers below)
1. How many shifts does naive string matching try for a text of length 12 and a pattern of length 4?
2. How many subsets does a set of 6 items have, and how many of them contain exactly 2 items?
3. How many distinct tours does brute-force symmetric TSP check for 6 cities?
4. Selection sort runs on an already sorted array of 7 numbers. How many comparisons does it make?
5. In branch and bound for a maximisation problem, the best value so far is 50 and a node's bound is 47. What happens to that node?
6. A 2ⁿ brute force takes 2 seconds for n = 25. About how long for n = 27?

**Answers:**

1. 12 − 4 + 1 = 9 shifts.
2. 2⁶ = 64 subsets; 6 × 5 / 2 = 15 of them have exactly 2 items.
3. (6 − 1)!/2 = 120/2 = 60.
4. 6 + 5 + 4 + 3 + 2 + 1 = 21 (the same as for any input order).
5. It is pruned: even its optimistic bound 47 cannot beat 50.
6. Two more items double the time twice: 2 × 4 = 8 seconds.

## 3.8 Quick Revision Box
- Brute force = try every candidate. Always correct, often slow, the baseline for clever methods.
- Time = number of candidates × cost to check one.
- Counts: positions n, pairs n(n − 1)/2, subsets 2ⁿ, permutations n!, string shifts n − m + 1.
- Linear search O(n); selection sort Θ(n²) with at most n − 1 swaps; bubble sort O(n²), best O(n) with a flag.
- Naive matching O((n − m + 1)·m); closest pair Θ(n²); convex hull O(n³).
- TSP O(n!): (n − 1)! tours from a fixed start, (n − 1)!/2 if distances are symmetric. Knapsack O(2ⁿ). Assignment O(n!).
- 2ⁿ: each extra item doubles the time. n!: going to n + 1 multiplies by n + 1.
- Backtracking prunes infeasible partial solutions; branch and bound prunes branches whose bound cannot beat the best so far.

---

# 4. Divide and Conquer

## 4.1 The Big Idea
1. **Divide** the problem into smaller sub problems of the same type.
2. **Conquer** them recursively (solve directly if small enough).
3. **Combine** the sub solutions.

The small case where you stop dividing and just answer is called the **base case** (for example, an array of one element is already sorted).

### Real-life analogy: counting votes in Pakistan
Each polling station counts its own votes, constituencies add up their stations, provinces add up constituencies. Splitting the work makes a huge count manageable.

### Why does it work like this?
Two things make divide and conquer fast:
- **Shrinking is fast.** If every step cuts the problem in half, a problem of size n reaches size 1 after only about log₂ n levels. For n = 1,000,000 that is only about 20 levels.
- **The pieces are independent.** The left half does not need the right half's answer until the combine step. So each piece can be solved on its own (even on a different CPU core).

The total cost is "work done on every level" × "number of levels". If each level does n work and there are log₂ n levels, the total is n log n. That one picture explains merge sort, quick sort's good case, closest pair and more.

### The shape of the running time
Almost every divide and conquer algorithm has a running time of the form

`T(n) = a · T(n / b) + f(n)`

| Symbol | Meaning | Merge sort | Binary search |
|--------|---------|-----------|---------------|
| a | how many sub problems you solve | 2 | 1 |
| n / b | size of each sub problem | n / 2 | n / 2 |
| f(n) | cost to divide + combine | n (the merge) | 1 (one comparison) |

Reading these three numbers off the code is the main exam skill. Section 4.3 shows how to turn them into a Big-O answer.

## 4.2 Classic Examples

### Binary search
- Compare with the middle; discard half. T(n) = T(n/2) + 1 → **Θ(log n)**. Requires a **sorted** array.

#### Worked example
Search 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91] (indices 0 to 9).
- mid = 4 (16) → 23 > 16 → search 5..9.
- mid = 7 (56) → 23 < 56 → search 5..6.
- mid = 5 (23) → **found** in 3 comparisons.
Max comparisons for n = 1,000: ⌈log₂ 1001⌉ ≈ **10**.

#### The code (C++)
```cpp
int binarySearch(const vector<int>& a, int key) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {                 // <= : a range of one element is still searched
        int mid = lo + (hi - lo) / 2;  // safe form of (lo + hi) / 2
        if (a[mid] == key) return mid;
        if (a[mid] < key) lo = mid + 1;   // key is in the right half
        else hi = mid - 1;                // key is in the left half
    }
    return -1;                         // not found
}
```

#### Worked example: a search that fails
Search 40 in the same array.

| Step | lo | hi | mid | a[mid] | Decision |
|------|----|----|-----|--------|----------|
| 1 | 0 | 9 | 4 | 16 | 40 > 16 → lo = 5 |
| 2 | 5 | 9 | 7 | 56 | 40 < 56 → hi = 6 |
| 3 | 5 | 6 | 5 | 23 | 40 > 23 → lo = 6 |
| 4 | 6 | 6 | 6 | 38 | 40 > 38 → lo = 7 |
| 5 | 7 | 6 | – | – | lo > hi → stop, return -1 |

4 comparisons, then the loop ends because the range is empty. An unsuccessful search usually costs the most.

#### How many comparisons at most?
Each comparison halves the range, so the worst case is **⌊log₂ n⌋ + 1** comparisons (the same number as ⌈log₂(n + 1)⌉).

| n | 10 | 100 | 1,000 | 1,024 | 1,000,000 | 1,000,000,000 |
|---|----|-----|-------|-------|-----------|---------------|
| Max comparisons | 4 | 7 | 10 | 11 | 20 | 30 |

Doubling n adds only **one** comparison. That is what Θ(log n) means in practice.

#### Why `lo + (hi - lo) / 2`?
In C, C++ and Java, `lo + hi` can be bigger than the largest `int` (about 2.1 billion) when the array is huge, and it overflows to a negative number. `lo + (hi - lo) / 2` gives the same middle without ever adding two big numbers. (Python integers never overflow, so `(lo + hi) // 2` is safe there.)

#### Analogy: guessing a number
"I am thinking of a number from 1 to 100." If you always guess the middle and I say "higher" or "lower", you never need more than 7 guesses. Guessing 1, 2, 3, ... (linear search) could take 100.

### Merge sort
- Split in half, sort each half, **merge** in linear time.
- T(n) = 2T(n/2) + n → **Θ(n log n)** in all cases. **Stable**. Extra space **O(n)**.

#### The code (C++)
```cpp
void merge(vector<int>& a, int lo, int mid, int hi) {
    vector<int> tmp;                       // the O(n) extra space
    int i = lo, j = mid + 1;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp.push_back(a[i++]);   // <= keeps it stable
        else              tmp.push_back(a[j++]);
    }
    while (i <= mid) tmp.push_back(a[i++]);   // copy what is left
    while (j <= hi)  tmp.push_back(a[j++]);
    for (int k = 0; k < (int)tmp.size(); k++) a[lo + k] = tmp[k];
}
void mergeSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;                  // base case: 0 or 1 element
    int mid = lo + (hi - lo) / 2;          // divide: just find the middle
    mergeSort(a, lo, mid);                 // conquer left
    mergeSort(a, mid + 1, hi);             // conquer right
    merge(a, lo, mid, hi);                 // combine: the real work
}
```

#### Worked example: one merge, step by step
Merge L = [1, 4, 7, 10] and R = [2, 3, 8, 9].

| Compare | Smaller goes out | Output so far |
|---------|------------------|---------------|
| 1 vs 2 | 1 | 1 |
| 4 vs 2 | 2 | 1 2 |
| 4 vs 3 | 3 | 1 2 3 |
| 4 vs 8 | 4 | 1 2 3 4 |
| 7 vs 8 | 7 | 1 2 3 4 7 |
| 10 vs 8 | 8 | 1 2 3 4 7 8 |
| 10 vs 9 | 9 | 1 2 3 4 7 8 9 |
| R is empty | copy 10 | 1 2 3 4 7 8 9 10 |

7 comparisons. Merging lists of sizes m and n needs **at most m + n − 1** comparisons (every comparison sends one item out, and the last item needs no comparison) and **at least min(m, n)** (when one list runs out early, e.g. [1, 2, 3] with [4, 5, 6, 7] needs only 3).

#### Worked example: the whole sort
Sort [38, 27, 43, 3, 9, 82, 10, 15].

| Level | Lists after merging | Comparisons |
|-------|--------------------|-------------|
| Split to singles | [38] [27] [43] [3] [9] [82] [10] [15] | 0 |
| Merge pairs | [27 38] [3 43] [9 82] [10 15] | 1 + 1 + 1 + 1 = 4 |
| Merge fours | [3 27 38 43] [9 10 15 82] | 3 + 3 = 6 |
| Final merge | [3 9 10 15 27 38 43 82] | 7 |

Total = 17 comparisons. There are log₂ 8 = 3 merge levels and each level handles all 8 items, so the work is about 8 × 3. The split costs nothing because it only computes a middle index.

#### Why is it always n log n?
Merge sort never looks at the values when it splits; it always cuts exactly in half. So sorted, reversed and random inputs all get the same log₂ n levels with n work per level. That is why the best, average and worst cases are all Θ(n log n). The price is the temporary array: O(n) extra memory.

#### Why is it stable?
On a tie, `a[i] <= a[j]` takes the item from the **left** half first, and the left half holds the items that came first in the input. If you write `<` instead, equal items from the right jump ahead and the sort is no longer stable.

#### Analogy: two sorted piles of exam papers
Two teachers each hand you a pile sorted by roll number. You look at the top paper of each pile, take the smaller one, and repeat. You never need to look deeper than the two top papers.

### Quick sort
- Pick a **pivot**, **partition** so smaller items go left and larger go right, recurse on both sides. No combine step needed.
- Best / average: **Θ(n log n)**. **Worst: Θ(n²)** when the pivot is always the smallest or largest (e.g. sorted input with first element pivot).
- In place (O(log n) stack on average). **Not stable**.
- Randomised pivot or median of three makes the worst case very unlikely.

#### The code (C++, Lomuto partition, last element as pivot)
```cpp
int partition(vector<int>& a, int lo, int hi) {
    int pivot = a[hi];
    int i = lo - 1;                    // end of the "<= pivot" zone
    for (int j = lo; j < hi; j++) {
        if (a[j] <= pivot) { i++; swap(a[i], a[j]); }
    }
    swap(a[i + 1], a[hi]);             // pivot goes to its final place
    return i + 1;
}
void quickSort(vector<int>& a, int lo, int hi) {
    if (lo < hi) {
        int p = partition(a, lo, hi);  // divide: the real work
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);       // no combine step
    }
}
```

#### Worked example: one partition
Partition [7, 2, 9, 4, 1, 5] with pivot 5 (the last element).

| j | a[j] | a[j] <= 5? | i after | Array after |
|---|------|-----------|---------|-------------|
| start | – | – | -1 | 7 2 9 4 1 5 |
| 0 | 7 | no | -1 | 7 2 9 4 1 5 |
| 1 | 2 | yes, swap a[0], a[1] | 0 | 2 7 9 4 1 5 |
| 2 | 9 | no | 0 | 2 7 9 4 1 5 |
| 3 | 4 | yes, swap a[1], a[3] | 1 | 2 4 9 7 1 5 |
| 4 | 1 | yes, swap a[2], a[4] | 2 | 2 4 1 7 9 5 |
| end | – | swap a[3], a[5] | – | 2 4 1 **5** 9 7 |

The pivot 5 is now at index 3, which is **its final sorted position**: everything to its left is smaller and everything to its right is bigger. Partition used 5 comparisons (n − 1). The two sides [2, 4, 1] and [9, 7] are sorted next, and nothing needs to be combined afterwards.

#### Why is the worst case n²?
If the pivot is always the largest (or smallest) item, one side gets n − 1 items and the other side gets 0. The recursion then goes n levels deep instead of log n, and the comparisons add up to (n − 1) + (n − 2) + ... + 1 = n(n − 1)/2. For a sorted array of 8 items with the last element as pivot that is 7 + 6 + ... + 1 = **28** comparisons, against 13 for the shuffled array [4, 7, 1, 8, 3, 6, 2, 5]. An array where **all values are equal** is also a worst case for this Lomuto version, because every item is `<= pivot`.

#### Why is it not stable?
The long-distance swaps move items past equal items. For example, in [2a, 2b, 1] with pivot 1 (Lomuto), no item is <= 1, so the final swap exchanges a[0] and a[2]: the result is [1, 2b, 2a], and 2a now comes after 2b.

#### Analogy: sorting students by height around one student
Pick one student (the pivot). Everyone shorter stands on the left, everyone taller on the right. The pivot is now in the right spot for good. Repeat inside each group. If you always pick the tallest student, one group is empty every time and you make almost no progress per round.

### Merge sort vs quick sort at a glance
| | Merge sort | Quick sort |
|---|-----------|-----------|
| Where is the work? | Combine (merge) | Divide (partition) |
| Divide step | Trivial: find the middle | Hard: partition around the pivot |
| Combine step | Linear merge | Nothing |
| Best / average / worst | n log n / n log n / n log n | n log n / n log n / n² |
| Extra space | O(n) array | O(log n) stack on average |
| Stable? | Yes | No |
| Good for | Linked lists, external sorting, when stability matters | Arrays in memory, fast in practice |

### Others
- **Maximum subarray** (divide and conquer): Θ(n log n). (Kadane's algorithm does it in Θ(n).)
- **Closest pair of points:** Θ(n log n).
- **Karatsuba integer multiplication:** 3 multiplications of half size → Θ(n^1.585).
- **Strassen matrix multiplication:** 7 instead of 8 sub multiplications → Θ(n^2.81).
- **Fast exponentiation:** xⁿ = (x^(n/2))² → Θ(log n) multiplications.
- **Quick select** (k-th smallest): average Θ(n).

#### Maximum subarray: the three places the answer can be
Split the array at the middle. The best subarray is either (1) fully in the left half, (2) fully in the right half, or (3) **crossing** the middle. Cases 1 and 2 are recursive calls. Case 3 is found in linear time: walk left from the middle keeping the best sum, walk right from middle + 1 keeping the best sum, and add the two.

Worked example: [2, −1, 3, −4, 5, −2], middle after index 2.
- Left half [2, −1, 3]: best = 4 (the whole half).
- Right half [−4, 5, −2]: best = 5 (just [5]).
- Crossing: walking left from index 2 the sums are 3, 2, 4 → best 4. Walking right from index 3 the sums are −4, 1, −1 → best 1. Crossing best = 4 + 1 = 5.
- Answer = max(4, 5, 5) = **5**.

Recurrence: T(n) = 2T(n/2) + n → Θ(n log n). Kadane's algorithm keeps a running sum and resets it when it goes negative, so it needs only one pass: Θ(n).

#### Closest pair of points
Sort the points by x, split them with a vertical line, and find the closest pair on each side (distance d = the smaller of the two answers). A closer pair can only cross the line if both points are within d of it, so only a **strip of width 2d** needs checking. Sorted by y, each point in the strip needs to be compared with only a constant number of following points (at most 7 in the usual textbook proof). The combine step is therefore linear: T(n) = 2T(n/2) + n → Θ(n log n), against Θ(n²) for checking every pair.

#### Karatsuba: worked example
To multiply two n-digit numbers, split each into a high half and a low half: x = a·10^m + b and y = c·10^m + d. The schoolbook way needs four half-size products (ac, ad, bc, bd). Karatsuba gets the middle term from one product:

`ad + bc = (a + b)(c + d) − ac − bd`

Example: 12 × 34 with a = 1, b = 2, c = 3, d = 4.
- z2 = a·c = 1 × 3 = 3
- z0 = b·d = 2 × 4 = 8
- (a + b)(c + d) = 3 × 7 = 21, so z1 = 21 − 3 − 8 = 10
- Result = 3 × 100 + 10 × 10 + 8 = **408** (check: 12 × 34 = 408).

Bigger example: 1234 × 5678 with a = 12, b = 34, c = 56, d = 78: z2 = 672, z0 = 2652, (46)(134) = 6164, z1 = 6164 − 672 − 2652 = 2840. Result = 672 × 10⁴ + 2840 × 10² + 2652 = **7,006,652**.

Recurrence: T(n) = 3T(n/2) + n → Θ(n^(log₂ 3)) = Θ(n^1.585). The additions and subtractions are cheap (linear); saving one multiplication on every level is what matters.

#### Strassen: why one saved multiplication matters
Split each n × n matrix into four (n/2) × (n/2) blocks. The normal block method needs 8 block products; Strassen needs **7** (paid for with 18 block additions/subtractions instead of 4). Saving one product per level adds up:

| n (a power of 2) | Normal scalar multiplications (8^k = n³) | Strassen, recursing down to 1 × 1 (7^k) |
|------------------|------------------------------------------|----------------------------------------|
| 2 | 8 | 7 |
| 4 | 64 | 49 |
| 8 | 512 | 343 |
| 16 | 4,096 | 2,401 |

Recurrence: T(n) = 7T(n/2) + n² → Θ(n^(log₂ 7)) = Θ(n^2.81). Karatsuba and Strassen use the same trick: **one fewer recursive call per level lowers the exponent.**

| n digits (power of 2) | Schoolbook digit products (n²) | Karatsuba single-digit products (3^k) |
|-----------------------|--------------------------------|---------------------------------------|
| 2 | 4 | 3 |
| 8 | 64 | 27 |
| 1,024 | 1,048,576 | 59,049 |

#### Fast exponentiation: worked example
```cpp
long long power(long long x, int n) {
    if (n == 0) return 1;
    long long half = power(x, n / 2);   // ONE recursive call
    if (n % 2 == 0) return half * half;
    return half * half * x;             // odd n needs one extra x
}
```
power(2, 13) calls power(2, 6) → power(2, 3) → power(2, 1) → power(2, 0). That is 5 calls instead of 13 multiplications in a loop. On the way back: 2⁰ = 1, 2¹ = 1·1·2 = 2, 2³ = 2·2·2 = 8, 2⁶ = 8·8 = 64, 2¹³ = 64·64·2 = 8192.

T(n) = T(n/2) + 1 → Θ(log n). A classic bug is writing `power(x, n/2) * power(x, n/2)`: that makes **two** recursive calls, T(n) = 2T(n/2) + 1, which is Θ(n). Store the half in a variable and use it twice.

#### Quick select
To find the k-th smallest item, partition as in quick sort, then recurse into **only the side that contains position k**. Example: the 3rd smallest of [7, 2, 9, 4, 1, 5]. Partitioning around 5 gives [2, 4, 1, 5, 9, 7] with 5 at index 3. We want index 2 (0-based), which is on the left, so we continue only in [2, 4, 1] and never touch [9, 7]. The answer is 4.

With good pivots the work is n + n/2 + n/4 + ... ≈ 2n, so T(n) = T(n/2) + n → average Θ(n). With bad pivots it can still be Θ(n²). (The median of medians pivot rule makes the worst case linear.)

## 4.3 Reading a Divide and Conquer Recurrence
For T(n) = a·T(n/b) + f(n), compare f(n) with n^(log_b a) (the work done at the bottom level, by the leaves):
- If f(n) is smaller, the leaves win: T(n) = Θ(n^(log_b a)).
- If they are equal, every level costs the same: T(n) = Θ(n^(log_b a) · log n).
- If f(n) is bigger (and regular), the top level wins: T(n) = Θ(f(n)).

| Algorithm | Recurrence | n^(log_b a) | Result |
|-----------|-----------|-------------|--------|
| Binary search | T(n/2) + 1 | n⁰ = 1 | Θ(log n) |
| Max of an array by halves | 2T(n/2) + 1 | n | Θ(n) |
| Merge sort, max subarray, closest pair | 2T(n/2) + n | n | Θ(n log n) |
| Quick select (good pivots) | T(n/2) + n | 1 | Θ(n) |
| Karatsuba | 3T(n/2) + n | n^1.585 | Θ(n^1.585) |
| Block matrix multiply | 8T(n/2) + n² | n³ | Θ(n³) |
| Strassen | 7T(n/2) + n² | n^2.81 | Θ(n^2.81) |
| Quick sort worst case | T(n − 1) + n | (not this form) | Θ(n²) |

Note the quick sort worst case does not fit the a·T(n/b) form at all: the problem shrinks by 1, not by a factor, so you add n + (n − 1) + ... + 1.

### Worked example: finding max and min together
Splitting into halves down to pairs uses 1 comparison per pair and 2 comparisons to combine two answers (max with max, min with min). For n = 8: 4 pairs × 1 + 2 combines × 2 + 1 combine × 2 = 10 comparisons. In general (n a power of 2) it is 3n/2 − 2, so n = 16 needs 22, better than the 2(n − 1) = 30 of the simple loop.

## 4.4 Choosing the Right Algorithm
| Situation | Best choice | Reason |
|-----------|-------------|--------|
| Find a value many times in sorted data | Binary search | Θ(log n) per search |
| Sort records and keep equal keys in input order | Merge sort | Stable |
| Sort a linked list | Merge sort | Needs no random access; merging relinks nodes |
| Sort data too big for RAM | Merge sort (external) | Merges sorted runs read from disk in order |
| Fast in-memory array sort, little extra memory | Quick sort with random or median-of-three pivot | In place, small constants |
| Need a guaranteed worst case | Merge sort (or heap sort) | Quick sort can hit n² |
| k-th smallest, or the median | Quick select | Average Θ(n), no full sort |
| Multiply very large integers | Karatsuba | n^1.585 instead of n² |

## 4.5 Common Mistakes to Avoid
1. **Binary search on unsorted data:** it returns wrong answers without any error.
2. **`while (lo < hi)` with `hi = mid - 1`:** the last remaining element is never checked. Use `lo <= hi`.
3. **`lo = mid` instead of `lo = mid + 1`:** when lo and hi are next to each other, mid stays equal to lo and the loop never ends.
4. **`(lo + hi) / 2` on huge arrays in C, C++ or Java:** it can overflow; use `lo + (hi - lo) / 2`.
5. **Thinking merge sort is faster on sorted input:** it still does all log n levels. (It may make fewer comparisons, but the order is still Θ(n log n).)
6. **Using `<` in the merge:** it breaks stability.
7. **Saying quick sort's worst case is n log n:** it is n², for example a sorted array with the first or last element as pivot, or an array of equal values with Lomuto.
8. **Calling the same sub problem twice:** `power(x, n/2) * power(x, n/2)` turns Θ(log n) into Θ(n).
9. **Mixing up the counts:** Karatsuba uses **3** half-size multiplications, Strassen uses **7** block multiplications.
10. **Forgetting the crossing case** in maximum subarray: the best subarray may span both halves.

## 4.6 Exam Tips
- Binary search needs **sorted** data.
- Merge sort: always n log n, stable, needs O(n) extra space.
- Quick sort worst case n² on already sorted input with a bad pivot.
- Strassen: 7 multiplications; Karatsuba: 3.
- Read a, b and f(n) from the code, then compare f(n) with n^(log_b a).
- Merge sort does its work in **combine**; quick sort does its work in **divide**.

## 4.7 Check Yourself (answers below)
1. In [3, 9, 14, 20, 27, 31, 40, 48, 55, 62, 70, 81, 95] (indices 0 to 12), how many comparisons does the binary search above make to find 62?
2. How many comparisons does merging [2, 6, 9] and [1, 5, 8, 12] take?
3. What array results from one Lomuto partition (last element as pivot) of [10, 80, 30, 90, 40, 50, 70], and where does the pivot land?
4. A divide and conquer algorithm makes 4 calls on halves and does linear extra work. What is its running time?
5. How many single-digit multiplications does Karatsuba need for two 8-digit numbers if it recurses all the way down to single digits?
6. Why does `power(x, n/2) * power(x, n/2)` take Θ(n) time?

**Answers:**

1. 2 comparisons: mid = 6 (40), 62 > 40 so lo = 7; mid = 9 (62), found.
2. 6 comparisons: 2v1, 2v5, 6v5, 6v8, 9v8, 9v12, then 12 is copied.
3. [10, 30, 40, 50, 70, 90, 80]; the pivot 70 ends at index 4.
4. T(n) = 4T(n/2) + n. n^(log₂ 4) = n² is bigger than n, so Θ(n²). Splitting alone does not make an algorithm fast.
5. 3³ = 27 (8 → 4 → 2 → 1 digit is 3 levels), against 64 for the schoolbook method.
6. It makes two recursive calls on n/2, so T(n) = 2T(n/2) + 1 = Θ(n). Saving the half in a variable gives T(n) = T(n/2) + 1 = Θ(log n).

## 4.8 Quick Revision Box
- Divide, conquer (recursively, with a base case), combine. Running time: T(n) = a·T(n/b) + f(n).
- Binary search: sorted data, T(n/2) + 1 = Θ(log n), at most ⌊log₂ n⌋ + 1 comparisons; use `lo <= hi` and `lo + (hi - lo) / 2`.
- Merge sort: 2T(n/2) + n = Θ(n log n) always; stable (`<=` in merge); O(n) extra space; merging m and n items takes at most m + n − 1 comparisons.
- Quick sort: work is in partition; Θ(n log n) average, Θ(n²) worst (sorted input with end pivot, all-equal with Lomuto); in place, O(log n) stack on average; not stable; random or median-of-three pivot.
- Maximum subarray: left, right or crossing; Θ(n log n) (Kadane Θ(n)). Closest pair: strip of width 2d; Θ(n log n).
- Karatsuba: 3 half-size products, Θ(n^1.585). Strassen: 7 block products, Θ(n^2.81).
- Fast exponentiation: one recursive call on n/2, Θ(log n). Quick select: one side only, average Θ(n).

---

# 5. Sorting Analysis

## 5.1 The Big Idea
Sorting is the most studied problem in algorithms. Know each algorithm's **best, average, worst** time, **space**, **stability** and **in place** property.

Almost every NSCT sorting question is one of three kinds:
1. **Read the table:** "Which sort is stable and Θ(n log n) in the worst case?"
2. **Trace by hand:** "What does the array look like after pass 2?" or "How many swaps?"
3. **Choose for a situation:** "Nearly sorted data, very little memory: which sort?"

If you know *why* each row of the master table looks the way it does, you do not need to memorise it: you can rebuild it in the exam.

### Key properties
- **Stable:** equal keys keep their original relative order (important when sorting by multiple fields).
- **In place:** uses only O(1) (or O(log n)) extra memory.
- **Comparison sort:** decides order only by comparing elements.

### Analogy: a teacher sorting exam papers
- **Stable:** the papers are already in roll-number order. The teacher now sorts them by marks. A stable method keeps two students with 72 marks in roll-number order; an unstable one may swap them.
- **In place:** the teacher sorts the pile on one desk. A method that needs a second desk as big as the first (merge sort) is not in place.
- **Comparison sort:** the teacher can only hold two papers side by side and ask "which is higher?". A counting sort is like having 101 trays labelled 0 to 100 and dropping each paper into the tray of its mark: no paper is ever compared with another.

### Why does it matter which sort you pick?
For n = 1,000,000 items, an n² sort does about 10^12 steps and an n log n sort about 2 × 10^7. At 10^8 steps per second that is **about 3 hours** against **0.2 seconds**. The table below is the menu; Section 5.8 shows how to order from it.

| n | n² | n log₂ n |
|---|----|----------|
| 10 | 100 | 33 |
| 1,000 | 1,000,000 | 9,966 |
| 1,000,000 | 10^12 | about 2 × 10^7 |

> **How to study this chapter:** for each trace, cover the right-hand side of the table and work out the next line yourself. Counting swaps, shifts and comparisons by hand is the skill the test measures.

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

### Why does each row look like this? (one line each)
| Algorithm | The reason behind its row |
|---|---|
| Bubble | Swaps neighbours only, so equal keys never jump past each other (stable). With a flag, one clean pass on sorted data proves it is sorted (Θ(n)). |
| Selection | Must scan the whole unsorted part to be sure of the minimum, on any input (always n(n − 1)/2 comparisons). One swap per pass at most. The long-distance swap breaks stability. |
| Insertion | Work = number of inversions + n. Sorted input has 0 inversions (Θ(n)); reverse input has the most (Θ(n²)). Shifts neighbours only (stable). |
| Merge | Always splits exactly in half, so always log₂ n levels of Θ(n) merging. The merge needs a buffer of n items. Taking from the left half on ties keeps it stable. |
| Quick | Good pivots split in half (n log n); a bad pivot every time peels off one item (n²). Recursion stack is O(log n) on average. Partition swaps over long distances (unstable). |
| Heap | A heap has height ⌊log₂ n⌋ whatever the data, so each of the n removals costs O(log n). Works inside the array. Long swaps root ↔ end break stability. |
| Counting | One pass to count, one over the k counts, one to place: n + k. Never compares keys. |
| Radix | d passes of counting sort, each n + k. The per-digit sort must be stable. |
| Bucket | Uniform data gives about one item per bucket (Θ(n)); if everything lands in one bucket, the bucket's insertion sort costs Θ(n²). |

## 5.3 The Simple Sorts: Bubble, Selection, Insertion

### Bubble sort (with early exit)
```cpp
void bubbleSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++)     // the last i items are already in place
            if (a[j] > a[j + 1]) { swap(a[j], a[j + 1]); swapped = true; }
        if (!swapped) break;                     // a clean pass: the array is sorted
    }
}
```

#### Worked example: [5, 1, 4, 2, 8]
| Pass | Comparisons | Swaps in this pass | Array after the pass |
|------|-------------|--------------------|----------------------|
| 1 | 4 | 3 (5/1, 5/4, 5/2) | [1, 4, 2, 5, 8] |
| 2 | 3 | 1 (4/2) | [1, 2, 4, 5, 8] |
| 3 | 2 | 0 → flag stays false, stop | [1, 2, 4, 5, 8] |

Total: 9 comparisons and 4 swaps. The array has exactly 4 inversions, (5,1), (5,4), (5,2), (4,2), and **each adjacent swap removes exactly one inversion**. So bubble sort always makes as many swaps as there are inversions.

#### Why is pass 3 needed?
The flag can only prove "sorted" after a pass that swapped nothing. Pass 2 did swap, so the algorithm cannot yet know that it finished the job.

### Selection sort
```cpp
void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int m = i;                                // index of the smallest so far
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[m]) m = j;
        if (m != i) swap(a[i], a[m]);             // at most one swap per pass
    }
}
```

#### Worked example: [38, 27, 43, 3, 9]
| Pass | Minimum of the unsorted part | Array after the pass | Swaps so far |
|------|------------------------------|----------------------|--------------|
| 1 | 3 | [3, 27, 43, 38, 9] | 1 |
| 2 | 9 | [3, 9, 43, 38, 27] | 2 |
| 3 | 27 | [3, 9, 27, 38, 43] | 3 |
| 4 | 38 (already in place) | [3, 9, 27, 38, 43] | 3 |

Comparisons: 4 + 3 + 2 + 1 = 10 = n(n − 1)/2, **whatever the input**. Notice pass 1: 38 jumped from index 0 to index 3, over 27 and 43. Jumps like that are what make selection sort unstable.

#### Why is selection sort Θ(n²) even on sorted input?
To be sure that a[i] is the smallest remaining value, it must look at every remaining value. Being sorted does not let it skip that check.

#### Analogy: picking the shortest student each time
To line up a class by height you call the shortest student to the front, then the shortest of the rest, and so on. Even if the class is already lined up correctly, you still have to look at everyone each time to be sure.

### Insertion sort
```cpp
void insertionSort(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {   // strict > keeps equal keys in order (stable)
            a[j + 1] = a[j];             // shift a larger item one place right
            j--;
        }
        a[j + 1] = key;
    }
}
```
The trace of the guide's example [5, 2, 4, 6, 1, 3] is in Section 5.7.

#### Why is it so good on nearly sorted data?
The inner loop stops at the first item that is not larger than the key. On sorted input that happens immediately: one comparison per key, n − 1 in total, Θ(n). In general **shifts = inversions**, so insertion sort's cost is Θ(n + I), where I is the number of inversions. "Nearly sorted" means I is small.

#### Analogy: sorting playing cards in your hand
You pick up one card at a time and slide it left until it sits next to a smaller card. If the cards came almost in order, each card slides only a little.

### Comparing the three on the same input
| Measure | Bubble (flag) | Selection | Insertion |
|---|---|---|---|
| Comparisons on sorted input | n − 1 | n(n − 1)/2 | n − 1 |
| Comparisons on reverse input | n(n − 1)/2 | n(n − 1)/2 | n(n − 1)/2 |
| Swaps or shifts | one per inversion | at most n − 1 | one per inversion |
| Stable | Yes | No | Yes |

For [5, 4, 3, 2, 1]: bubble makes 10 swaps, selection only 2 (5 ↔ 1, then 4 ↔ 2). That is why selection sort is chosen when **writes are expensive** (for example flash memory).

## 5.4 The n log n Sorts: Merge, Quick, Heap

### Merge sort in one paragraph
Split in half, sort each half recursively, merge. T(n) = 2T(n/2) + Θ(n) = Θ(n log n) on every input. Merging lists of sizes m and n needs at least min(m, n) and at most m + n − 1 comparisons.

#### Worked example: merging [2, 5, 8] and [3, 4, 9]
| Compare | Take | Output so far |
|---|---|---|
| 2 vs 3 | 2 | 2 |
| 5 vs 3 | 3 | 2 3 |
| 5 vs 4 | 4 | 2 3 4 |
| 5 vs 9 | 5 | 2 3 4 5 |
| 8 vs 9 | 8 | 2 3 4 5 8 |
| left half empty | copy 9 | 2 3 4 5 8 9 |

5 comparisons (= 3 + 3 − 1, the most possible here). On a tie the merge takes from the **left** half (`<=`), which keeps it stable.

### Quick sort in one paragraph
Pick a pivot, partition so smaller items go left and larger go right, then sort both sides. Balanced splits: T(n) = 2T(n/2) + Θ(n) = Θ(n log n). Worst splits (pivot always the smallest or largest): T(n) = T(n − 1) + Θ(n) = Θ(n²). This happens on sorted input with a first- or last-element pivot. A **random** pivot or **median-of-three** makes it very unlikely. Many equal keys need **3-way partitioning** (<, =, >).

There are two classic partition schemes:
- **Lomuto** (last element as pivot): the pivot ends exactly in its final place (see Section 5.7).
- **Hoare** (first element as pivot, two pointers moving inward): fewer swaps, but the pivot is *not* guaranteed to end in its final place; it only returns a split point.

### Heap sort
Heap sort has two phases: **build a max-heap** in the array, then **repeatedly swap the root (the maximum) to the end** and sift the new root down inside the shrinking heap.

```cpp
void siftDown(int a[], int n, int i) {
    while (true) {
        int big = i, l = 2 * i + 1, r = 2 * i + 2;   // children of i (0-based)
        if (l < n && a[l] > a[big]) big = l;
        if (r < n && a[r] > a[big]) big = r;
        if (big == i) return;                        // both children are smaller
        swap(a[i], a[big]);
        i = big;
    }
}
void heapSort(int a[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, n, i);   // build: last parent up to the root
    for (int end = n - 1; end > 0; end--) {
        swap(a[0], a[end]);         // the maximum goes to its final place
        siftDown(a, end, 0);        // repair the heap of size end
    }
}
```

#### Worked example: heap sort on [3, 9, 2, 1, 4, 5]
Build phase (start at n / 2 − 1 = 2, the last parent):

| Step | What happens | Array |
|------|--------------|-------|
| sift index 2 | 2 < child 5 → swap | [3, 9, 5, 1, 4, 2] |
| sift index 1 | 9 is bigger than 1 and 4 → no change | [3, 9, 5, 1, 4, 2] |
| sift index 0 | 3 < 9 → swap; then 3 < 4 → swap | [9, 4, 5, 1, 3, 2] |

Removal phase (the part after `|` is already final):

| Removal | Array after swap + sift-down |
|---------|------------------------------|
| 1 | [5, 4, 2, 1, 3 \| 9] |
| 2 | [4, 3, 2, 1 \| 5, 9] |
| 3 | [3, 1, 2 \| 4, 5, 9] |
| 4 | [2, 1 \| 3, 4, 5, 9] |
| 5 | [1 \| 2, 3, 4, 5, 9] |

#### Why is build-heap only O(n)?
Half of the items are leaves and never move. A quarter can sink at most 1 level, an eighth at most 2, and so on. For 15 items: 4 × 1 + 2 × 2 + 1 × 3 = 11 swaps at most, fewer than n. The sum stays below n for every size.

#### Why is heap sort not stable?
The swap of the root with the last item moves a value across the whole array. Two equal keys can easily pass each other on the way.

#### Analogy: a sports knockout
The heap is like a knockout table where every match winner moves up. The champion (maximum) is always at the top. Remove the champion, let the remaining players replay only along one path of the table (log n matches), and a new champion appears.

### Why is quick sort usually fastest in practice?
Its partition reads the array in order, which suits the CPU cache, and its inner loop is very short. Heap sort jumps from index i to 2i + 1, far apart in memory, so it suffers many cache misses even though its worst case is better.

## 5.5 Linear-Time Sorts: Counting, Radix, Bucket

### Counting sort
```cpp
// sorts values in 0..k; stable
void countingSort(const int a[], int out[], int n, int k) {
    vector<int> c(k + 1, 0);
    for (int i = 0; i < n; i++) c[a[i]]++;            // 1. count each value
    for (int v = 1; v <= k; v++) c[v] += c[v - 1];    // 2. running totals = end positions
    for (int i = n - 1; i >= 0; i--)                  // 3. place, going BACKWARDS
        out[--c[a[i]]] = a[i];
}
```

#### Worked example: [4, 1, 3, 4, 3] with k = 4
| Step | Array c (index 0 to 4) |
|------|------------------------|
| Counts | [0, 1, 0, 2, 2] |
| Running totals | [0, 1, 1, 3, 5] |

Placing from the back: the last 3 goes to slot 2, the last 4 to slot 4, the first 3 to slot 1, 1 to slot 0, the first 4 to slot 3. Output [1, 3, 3, 4, 4].

**Why backwards?** Each value's slots are filled from the right end of its block. Going from the last input item to the first, the item that came last gets the rightmost slot, so equal keys keep their input order (stable). A forward loop would reverse every group of equal keys.

**Negative keys:** subtract the minimum first (slot = value − min), so the count array covers min..max.

### Radix sort (LSD, least significant digit first)
Sort by the units digit, then the tens, then the hundreds, each time with a **stable** counting sort.

#### Worked example: [170, 45, 75, 90, 802, 24, 2, 66]
| Pass | Sorted by | Result |
|------|-----------|--------|
| 1 | units | [170, 90, 802, 2, 24, 45, 75, 66] |
| 2 | tens | [802, 2, 24, 45, 66, 170, 75, 90] |
| 3 | hundreds | [2, 24, 45, 66, 75, 90, 170, 802] |

Look at pass 2: 802 and 2 both have tens digit 0. They stay in the order pass 1 left them (802 first). In pass 3, 2 (hundreds 0) comes before 802 (hundreds 8). If a pass were unstable, the order built by earlier passes could be lost.

**Choosing the base:** d passes of n + k each. A bigger base means fewer passes but a bigger count array. A good rule is to pick k close to n.

### Bucket sort
Spread values from a known range over k buckets (for values in [0, 1), bucket = ⌊k·x⌋), sort each bucket (usually with insertion sort), then join the buckets in order. With uniform data each bucket holds about one item: Θ(n) on average. With bunched data most items share a bucket, and the cost rises towards Θ(n²).

### Analogy for all three
Counting sort is the post office with one pigeonhole per house number. Radix sort is the same post office with only 10 pigeonholes, used once per digit. Bucket sort is a librarian who first puts books on shelves by first letter, then tidies each shelf.

## 5.6 The Comparison Sort Lower Bound
Any comparison based sort needs **Ω(n log n)** comparisons in the worst case.
- Reason: a **decision tree** with n! leaves (one per ordering) has height at least log₂(n!) = Θ(n log n).
- Counting, radix and bucket sort beat it because they **do not compare**; they use the key values directly.

### Why does it work like this?
Every comparison has two answers (yes or no), so after h comparisons an algorithm can be in at most 2^h different situations. It must end in a different situation for every possible order of the input, and there are n! orders. So 2^h ≥ n!, which means h ≥ log₂(n!). Using log₂(n!) ≥ (n/2)·log₂(n/2) gives Ω(n log n).

### Worked example: sorting 3 items a, b, c
There are 3! = 6 orders. Two comparisons give at most 2² = 4 outcomes, too few. Three comparisons give 8 ≥ 6, so **3** is the minimum worst case. For example: compare a, b; then b, c; if needed a, c.

| n | n! | Minimum worst-case comparisons ⌈log₂ n!⌉ | n log₂ n |
|---|----|------------------------------------------|----------|
| 3 | 6 | 3 | 4.8 |
| 4 | 24 | 5 | 8.0 |
| 5 | 120 | 7 | 11.6 |
| 8 | 40,320 | 16 | 24.0 |
| 10 | 3,628,800 | 22 | 33.2 |

**Use it to test a claim.** If someone claims a comparison sort that sorts any 10 items in 20 comparisons, it is impossible: 2^20 ≈ 1 million outcomes cannot separate 3.6 million orders.

### Analogy: twenty questions
Guessing one of n! orders with yes/no questions is like the game "twenty questions". Each question at best halves the possibilities, so you need about log₂(n!) questions.

## 5.7 Worked Examples

### Insertion sort passes on [5, 2, 4, 6, 1, 3]
- [2, 5, 4, 6, 1, 3]
- [2, 4, 5, 6, 1, 3]
- [2, 4, 5, 6, 1, 3]
- [1, 2, 4, 5, 6, 3]
- [1, 2, 3, 4, 5, 6]

The same passes with the key and the work done:

| Pass | Key | Shifts | Array after the pass |
|------|-----|--------|----------------------|
| 1 | 2 | 1 (5) | [2, 5, 4, 6, 1, 3] |
| 2 | 4 | 1 (5) | [2, 4, 5, 6, 1, 3] |
| 3 | 6 | 0 | [2, 4, 5, 6, 1, 3] |
| 4 | 1 | 4 (6, 5, 4, 2) | [1, 2, 4, 5, 6, 3] |
| 5 | 3 | 3 (6, 5, 4) | [1, 2, 3, 4, 5, 6] |

Total shifts 1 + 1 + 0 + 4 + 3 = 9, which equals the number of inversions in the input.

### Quick sort partition (Lomuto, last element pivot) on [7, 2, 1, 6, 8, 5, 3, 4]
Pivot 4. Elements ≤ 4 move left: [2, 1, 3, **4**, 8, 5, 7, 6]. Pivot ends at index 3.

Step by step (i marks the end of the "≤ pivot" zone, starting at −1):

| j | a[j] | a[j] ≤ 4? | i | Array after the step |
|---|------|-----------|---|----------------------|
| 0 | 7 | no | −1 | [7, 2, 1, 6, 8, 5, 3, 4] |
| 1 | 2 | yes → swap a[0], a[1] | 0 | [2, 7, 1, 6, 8, 5, 3, 4] |
| 2 | 1 | yes → swap a[1], a[2] | 1 | [2, 1, 7, 6, 8, 5, 3, 4] |
| 3 | 6 | no | 1 | unchanged |
| 4 | 8 | no | 1 | unchanged |
| 5 | 5 | no | 1 | unchanged |
| 6 | 3 | yes → swap a[2], a[6] | 2 | [2, 1, 3, 6, 8, 5, 7, 4] |
| end | | swap pivot into a[i + 1] = a[3] | | [2, 1, 3, 4, 8, 5, 7, 6] |

7 comparisons (n − 1). The pivot 4 is now in its final sorted position.

### Selection sort comparisons
Always n(n − 1)/2. For n = 10: **45** comparisons.

Why: pass 1 compares 9 times, pass 2 8 times, down to 1: 9 + 8 + ... + 1 = 45. For n = 1,000 it is 499,500, even when the input is already sorted.

### Counting inversions
An **inversion** is a pair i < j with A[i] > A[j]. Insertion sort does exactly one shift per inversion. [3, 1, 2] has 2 inversions: (3,1), (3,2). Max inversions = n(n − 1)/2 (reverse sorted).

More facts that follow from this:
- A random order has n(n − 1)/4 inversions on average (each pair is inverted with probability 1/2). For n = 20 that is 95. This is why insertion sort's *average* case is still Θ(n²).
- Bubble sort makes exactly one swap per inversion too.
- Each inversion counted by hand: for every item, count the smaller items to its right, then add. For [4, 2, 3, 1]: 3 + 1 + 1 + 0 = 5.

## 5.8 Stability and Library Sorts in Practice

### Sorting by two keys with a stable sort
To order students by department, and by GPA (high to low) inside each department: **sort by the secondary key first, then stable-sort by the primary key.**

| Start | After sorting by GPA (high first) | After a stable sort by department |
|---|---|---|
| Ali CS 3.2 | Sara EE 3.8 | Omar CS 3.8 |
| Sara EE 3.8 | Omar CS 3.8 | Ali CS 3.2 |
| Omar CS 3.8 | Ali CS 3.2 | Sara EE 3.8 |
| Hina EE 3.2 | Hina EE 3.2 | Hina EE 3.2 |

The second sort keeps the GPA order inside each department only because it is stable.

### What the libraries give you
| Language | Call | Stable? | Notes |
|---|---|---|---|
| C++ | `std::sort` | No | Introsort: quick sort, switching to heap sort if recursion gets too deep |
| C++ | `std::stable_sort` | Yes | Merge sort based |
| Java | `Arrays.sort(int[])` | (not needed) | Dual-pivot quick sort for primitives |
| Java | `Arrays.sort(Object[])`, `Collections.sort` | Yes | Timsort |
| Python | `sorted()`, `list.sort()` | Yes | Timsort; stays stable with `reverse=True` |

Timsort finds runs that are already in order, so on sorted input it makes only n − 1 comparisons, like insertion sort.

### Choosing a sort: a decision table
| Situation | Best choice | Why |
|---|---|---|
| Small n (about 16 or fewer) | Insertion | Tiny overhead; libraries switch to it for small pieces |
| Nearly sorted data | Insertion | Θ(n + inversions) |
| Writes are very expensive | Selection | At most n − 1 swaps |
| Guaranteed n log n, O(1) extra space | Heap | Height of the heap is fixed |
| Guaranteed n log n, stable | Merge | Equal halves every time; `<=` in the merge |
| Linked list | Merge | Merging only relinks nodes: O(log n) extra for the recursion |
| Data larger than RAM | External merge sort | Sort chunks that fit, then merge the runs |
| Fastest on average for arrays in memory | Quick (random pivot) | Cache friendly, short inner loop |
| Integer keys in a small range 0..k | Counting | Θ(n + k) |
| Fixed-length integer or string keys | Radix | Θ(d(n + k)) |
| Real numbers spread evenly over a range | Bucket | Θ(n) on average |

## 5.9 Exam Tips
- Nearly sorted → **insertion sort**.
- Guaranteed n log n, O(1) space → **heap sort**.
- Guaranteed n log n, stable → **merge sort**.
- Minimum swaps → **selection sort**.
- Lower bound for comparison sorting → **Ω(n log n)**.
- Sorting 1 million exam marks in range 0 to 100 → **counting sort** Θ(n + k).
- Swaps in bubble sort and shifts in insertion sort both equal the **number of inversions**.
- Lomuto puts the pivot in its final place; Hoare does not.
- A question about many duplicate keys in quick sort → **3-way partitioning**.

## 5.10 Common Mistakes to Avoid
1. **Thinking selection sort is fast on sorted input:** it always makes n(n − 1)/2 comparisons. Only insertion sort and bubble sort with a flag reach Θ(n).
2. **Forgetting the flag in bubble sort's best case:** without the early exit flag, bubble sort is Θ(n²) even on sorted data.
3. **Stopping bubble sort one pass early:** the flag can end the sort only after a pass with **no** swaps.
4. **Calling quick sort Θ(n log n) in the worst case:** it is Θ(n²). Heap sort and merge sort are the guaranteed n log n sorts.
5. **Calling merge sort in place:** it needs O(n) extra memory on arrays. The O(log n) stack of quick sort is allowed for "in place"; merge sort's buffer is not.
6. **Thinking build-heap is O(n log n):** it is O(n); the full heap sort is O(n log n).
7. **Placing forward in counting sort:** the placement loop must run backwards (from the last item) to stay stable.
8. **Using an unstable sort inside radix sort:** each digit pass must be stable, or the earlier passes are undone.
9. **Saying counting sort "breaks" the lower bound:** the bound is only for comparison sorts; counting sort never compares keys.
10. **Using counting sort when k is huge:** for values up to 10^9 the count array alone is enormous. Use radix sort (or a comparison sort) instead.
11. **Mixing up shifts and comparisons:** insertion sort's comparisons are about shifts + n, not just shifts.
12. **Using `>=` in insertion sort or `<` in the merge:** both make equal keys swap places and break stability.

## 5.11 Check Yourself (answers below)
1. How many inversions does [4, 2, 3, 1] have, and how many shifts does insertion sort make on it?
2. Selection sort is run on 12 items. How many comparisons does it make, and at most how many swaps?
3. What is the smallest worst-case number of comparisons any comparison sort needs for 6 items?
4. What is the array after the first pass of plain bubble sort on [4, 3, 1, 5, 2]?
5. Counting sort runs on [2, 0, 2, 1] with k = 2. What are the counts, the running totals and the output?
6. A list of 50,000 names is sorted except for a few names added at the end. Which sort should you use, and why?

**Answers:**

1. 5 inversions: (4,2), (4,3), (4,1), (2,1), (3,1). Insertion sort makes exactly 5 shifts, one per inversion.
2. 12 × 11 / 2 = 66 comparisons on any input, and at most n − 1 = 11 swaps.
3. 6! = 720 orders; 2^9 = 512 is too few and 2^10 = 1,024 is enough, so 10 comparisons.
4. [3, 1, 4, 2, 5]. Swaps: 4/3, then 4/1, then 4 < 5 (no swap), then 5/2. The largest value 5 has bubbled to the end.
5. Counts [1, 1, 2], running totals [1, 2, 4], output [0, 1, 2, 2].
6. Insertion sort. The list has very few inversions, so it runs in about Θ(n + I), close to linear, and it is stable and in place.

## 5.12 Quick Revision Box
- Properties: **stable** (equal keys keep order), **in place** (O(1) or O(log n) extra), **comparison sort** (only compares keys).
- Bubble: Θ(n²), Θ(n) best with a flag, stable; swaps = inversions.
- Selection: Θ(n²) always, n(n − 1)/2 comparisons, at most n − 1 swaps, not stable.
- Insertion: Θ(n + inversions); Θ(n) on sorted input, Θ(n²) worst; stable; best for small or nearly sorted data.
- Merge: Θ(n log n) always, O(n) extra, stable; merging m and n items takes min(m, n) to m + n − 1 comparisons.
- Quick: Θ(n log n) average, Θ(n²) worst (bad pivots), O(log n) stack, not stable; random or median-of-three pivot; 3-way partition for duplicates.
- Heap: build O(n), then n removals of O(log n): Θ(n log n) always, O(1) extra, not stable.
- Counting Θ(n + k) (place backwards for stability); radix Θ(d(n + k)) with a stable digit sort; bucket Θ(n) average on uniform data, Θ(n²) worst.
- Lower bound: any comparison sort needs ⌈log₂ n!⌉ = Ω(n log n) comparisons in the worst case (3 items: 3, 5 items: 7, 10 items: 22).
- Max inversions n(n − 1)/2; average n(n − 1)/4.

---

# 6. Greedy Algorithms

## 6.1 The Big Idea
A **greedy** algorithm makes the **locally best choice** at each step and **never reconsiders** it. Fast and simple, but only correct when the problem has:
1. **Greedy choice property:** a globally optimal solution can be built by locally optimal choices.
2. **Optimal substructure:** an optimal solution contains optimal solutions to sub problems.

In plain words: at every step the algorithm asks "what looks best **right now**?", takes it, and moves on. It never goes back to undo a choice. Because it never looks back, it is usually very fast: most greedy algorithms are just "sort the input, then make one pass", which is **O(n log n)**.

The catch is that "best right now" is not always "best overall". So for every greedy algorithm, there are two questions:
- **What is the greedy rule?** (sort by finish time? by value per kg? by profit?)
- **Is the rule proven correct for this problem?** If not, a single counterexample can break it.

> **How to study this chapter:** for each worked example, cover the answer, run the greedy rule on paper with a small table, then check. NSCT questions on greedy are almost always "run the rule on this small input" or "which rule is the correct one".

### Real-life analogy: giving change in rupees
To give Rs 70 with notes 50, 20, 10: take the biggest note that fits (50), then 20. Two notes, optimal. But with coins {1, 3, 4} and amount 6, greedy picks 4 + 1 + 1 = 3 coins, while 3 + 3 = 2 coins is better. Greedy works for some coin systems, not all.

#### Worked example: tracing greedy change
Coins {1, 3, 4}, amount 6. Rule: take the largest coin that still fits.

| Step | Amount left | Largest coin that fits | Coins so far |
|------|-------------|------------------------|--------------|
| 1 | 6 | 4 | 4 |
| 2 | 2 | 1 (3 is too big) | 4, 1 |
| 3 | 1 | 1 | 4, 1, 1 |
| 4 | 0 | stop | **3 coins** |

The better answer 3 + 3 uses only 2 coins. Greedy went wrong at step 1: taking the 4 looked best, but it left an amount (2) that can only be paid with small coins. Greedy cannot go back and swap the 4 for a 3.

With Rs notes {10, 20, 50} the same rule is safe, because each note is "big enough" compared with the smaller ones (systems like this are called **canonical**). Rs 70: 50 (20 left), 20 (0 left), 2 notes.

### Why does it work like this?
Greedy is correct only when you can **prove** that the first greedy choice is part of **some** optimal solution (greedy choice property), and that what is left after it is a smaller copy of the same problem (optimal substructure). Then the same argument repeats on the smaller problem, step after step, until nothing is left.

Two standard proof ideas:
- **Exchange argument:** take any optimal solution. If it does not contain the greedy choice, swap one of its parts for the greedy choice and show the solution is still valid and no worse. So an optimal solution with the greedy choice exists.
- **Greedy stays ahead:** show that after every step, the greedy solution is at least as good as any other solution after the same number of steps.

To show a greedy rule is **wrong**, you need only **one counterexample** (like coins {1, 3, 4} with amount 6). Passing many tests does not prove a greedy rule correct.

### Analogy: climbing in fog
A hiker in thick fog always steps in the direction that goes most steeply uphill. On a simple hill this reaches the top. On a mountain range, the hiker may end on a small peak and never see the higher one. Greedy is the hiker: each step is locally best, and whether it reaches the true top depends on the shape of the problem.

## 6.2 Classic Greedy Algorithms

### Activity selection (interval scheduling)
Choose the maximum number of non overlapping activities.
**Greedy rule:** sort by **finish time**; repeatedly pick the activity that finishes earliest and does not clash.

Here "does not clash" means the activity starts **at or after** the finish time of the last activity picked (an activity ending at 4 and one starting at 4 can both be picked).

#### Worked example
Activities (start, finish): A(1,4), B(3,5), C(0,6), D(5,7), E(3,9), F(5,9), G(6,10), H(8,11), I(8,12), J(2,14), K(12,16).
- Pick A (finishes 4). Next compatible earliest finish: D (5,7). Then H (8,11). Then K (12,16).
- **Answer: A, D, H, K → 4 activities.**
- Picking by earliest start or shortest duration can fail.

The same trace as a table (activities already in finish-time order):

| Activity | (start, finish) | Start ≥ last finish? | Picked? | Last finish |
|----------|-----------------|----------------------|---------|-------------|
| A | (1, 4) | yes (nothing picked yet) | yes | 4 |
| B | (3, 5) | 3 < 4 | no | 4 |
| C | (0, 6) | 0 < 4 | no | 4 |
| D | (5, 7) | 5 ≥ 4 | yes | 7 |
| E | (3, 9) | 3 < 7 | no | 7 |
| F | (5, 9) | 5 < 7 | no | 7 |
| G | (6, 10) | 6 < 7 | no | 7 |
| H | (8, 11) | 8 ≥ 7 | yes | 11 |
| I | (8, 12) | 8 < 11 | no | 11 |
| J | (2, 14) | 2 < 11 | no | 11 |
| K | (12, 16) | 12 ≥ 11 | yes | 16 |

#### The code (C++)
```cpp
// acts[i] = {start, finish}
int maxActivities(vector<pair<int,int>> acts) {
    sort(acts.begin(), acts.end(),
         [](auto a, auto b) { return a.second < b.second; });   // by finish
    int count = 0, lastFinish = INT_MIN;
    for (auto [s, f] : acts) {
        if (s >= lastFinish) {      // no clash with the last picked activity
            count++;
            lastFinish = f;
        }
    }
    return count;
}
```
Time: **O(n log n)** for the sort plus O(n) for the single pass. If the input is already sorted by finish time, the pass alone is **O(n)**.

#### Why does finish time work?
The activity that finishes first leaves the **most time free** for everything after it. Exchange argument: take any optimal plan and look at its first activity. Replace it with the earliest-finishing activity. That one ends no later, so it cannot clash with the rest of the plan. The plan has the same number of activities, so it is still optimal and now starts with the greedy choice.

#### Why the other rules fail (counterexamples)
| Rule | Activities | Rule picks | Best possible |
|------|-----------|------------|---------------|
| Earliest start | (0, 8), (1, 3), (4, 7) | (0, 8) only: 1 | (1, 3), (4, 7): 2 |
| Shortest duration | (1, 6), (5, 8), (7, 12) | (5, 8) only: 1 | (1, 6), (7, 12): 2 |

In the first row the long activity starts first and blocks everything. In the second row the short activity sits in the middle and clashes with both long ones.

#### Analogy: booking one seminar room
You have one room and many seminar requests. To fit the most seminars, always say yes to the one that **ends** soonest. The room becomes free again as early as possible.

### Fractional knapsack
Items can be split. **Greedy rule:** sort by **value / weight** ratio; take as much as possible of the best ratio first. **Optimal.** Time O(n log n).

#### Worked example
Capacity 50. Items: (w 10, v 60, ratio 6), (w 20, v 100, ratio 5), (w 30, v 120, ratio 4).
- Take item 1 fully (10, value 60), item 2 fully (20, value 100), then 20/30 of item 3 (value 80).
- **Total = 240.**

| Step | Item (ratio) | Capacity before | Amount taken | Value added | Total |
|------|--------------|-----------------|--------------|-------------|-------|
| 1 | item 1 (6) | 50 | 10 (all) | 60 | 60 |
| 2 | item 2 (5) | 40 | 20 (all) | 100 | 160 |
| 3 | item 3 (4) | 20 | 20 of 30 | 120 × 20/30 = 80 | **240** |

#### The code (C++)
```cpp
// items[i] = {weight, value}
double fractionalKnapsack(double cap, vector<pair<double,double>> items) {
    sort(items.begin(), items.end(), [](auto a, auto b) {
        return a.second / a.first > b.second / b.first;     // highest ratio first
    });
    double total = 0;
    for (auto [w, v] : items) {
        if (cap <= 0) break;
        double take = min(w, cap);       // the whole item, or what fits
        total += v * (take / w);
        cap -= take;
    }
    return total;
}
```

#### Why does the ratio rule work?
Every kilogram of space is worth the same, so you want each kilogram to carry the **most value**. If an optimal answer used some space for a low-ratio item while some high-ratio item was left behind, swap that space for the same weight of the high-ratio item: the value goes up (or stays the same). So the best answer fills space in ratio order. Only the **last** item taken may be split; every item before it is taken whole.

#### Same items, 0/1 version: greedy fails
If items **cannot** be split (0/1 knapsack), the ratio rule takes item 1 (10) and item 2 (20), total weight 30, value 160. Item 3 (30) no longer fits. But items 2 and 3 together weigh exactly 50 and are worth **220**. So greedy gives 160 while the optimum is 220. The 0/1 knapsack needs **dynamic programming** (Chapter 7).

#### Analogy: filling a bag with spices
A trader with a 50 kg bag can scoop any amount of saffron, pepper or salt. Saffron earns the most per kg, so fill with saffron first, then pepper, then top up with salt. Scooping is allowed, so no space is wasted.

### Huffman coding
Build an optimal **prefix code** for data compression.
1. Put all characters in a min priority queue by frequency.
2. Repeatedly remove the two smallest, merge them into a node whose frequency is the sum, insert back.
3. Left edge = 0, right edge = 1.

A **prefix code** means no codeword is the start of another codeword. That is why a Huffman-coded bit string can be decoded without any separators: as soon as the bits read so far match a codeword, that character is certain.

#### Worked example
Frequencies: a 5, b 9, c 12, d 13, e 16, f 45.
- Merge 5 + 9 = 14; 12 + 13 = 25; 14 + 16 = 30; 25 + 30 = 55; 45 + 55 = 100.
- Code lengths: f = 1 bit; c, d, e = 3 bits; a, b = 4 bits.
- Total bits = 45×1 + 12×3 + 13×3 + 16×3 + 5×4 + 9×4 = 45 + 36 + 39 + 48 + 20 + 36 = **224** (vs 300 with fixed 3 bit codes).
- Time: **O(n log n)**.

The priority queue at each step:

| Step | Queue before (smallest first) | Remove two smallest | New node |
|------|-------------------------------|---------------------|----------|
| 1 | 5, 9, 12, 13, 16, 45 | 5, 9 | 14 |
| 2 | 12, 13, 14, 16, 45 | 12, 13 | 25 |
| 3 | 14, 16, 25, 45 | 14, 16 | 30 |
| 4 | 25, 30, 45 | 25, 30 | 55 |
| 5 | 45, 55 | 45, 55 | 100 (root) |

The tree (smaller child on the left, 0 = left, 1 = right):
```
              100
            0/   \1
          f:45    55
               0/    \1
              25       30
            0/  \1   0/  \1
          c:12 d:13  14   e:16
                   0/  \1
                  a:5  b:9
```
Reading the edges from the root gives: f = 0, c = 100, d = 101, a = 1100, b = 1101, e = 111. The lengths match the list above. (Another tie-breaking or left/right choice gives different bits, but the same lengths and the same total of 224.)

**Decoding check:** the bits 1100 0 101 read as 1100 = a, 0 = f, 101 = d, so the text is "afd".

**Shortcut for the total:** the total number of bits equals the **sum of all merged nodes**: 14 + 25 + 30 + 55 + 100 = 224. Each merge adds one bit to every character below it, which is why this works.

**Average code length** = 224 / 100 = **2.24 bits per character**, against 3 bits for a fixed-length code (6 characters need ⌈log₂ 6⌉ = 3 bits).

#### The code (C++): total cost of the Huffman code
```cpp
int huffmanBits(vector<int> freq) {
    priority_queue<int, vector<int>, greater<int>> pq(freq.begin(), freq.end());
    int total = 0;
    while (pq.size() > 1) {
        int x = pq.top(); pq.pop();
        int y = pq.top(); pq.pop();
        total += x + y;          // every merge adds x + y bits
        pq.push(x + y);
    }
    return total;                // 224 for {5, 9, 12, 13, 16, 45}
}
```
n characters need n − 1 merges, and each heap operation costs O(log n), so the time is **O(n log n)**.

#### Why merge the two smallest?
The two rarest characters should sit **deepest** in the tree (longest codes), because a long code costs little when it is rarely used. Exchange argument: in any optimal tree, swapping the two rarest characters into the deepest pair of leaves can only lower or keep the total. So some optimal tree has them as siblings at the bottom, which is exactly what the first merge builds.

#### Analogy: Morse code
Morse gives the common letter E a single dot and rare letters like Q long patterns. Huffman does the same thing, but chooses the lengths **optimally** from the actual frequencies.

### Job sequencing with deadlines
Sort by profit (descending); place each job in the latest free slot before its deadline.

Each job takes **one unit of time**, earns its profit only if finished by its deadline, and only one job runs at a time. Placing a job in the **latest** free slot keeps the earlier slots open for jobs with tighter deadlines.

#### Worked example
Jobs (profit, deadline): a (100, 2), b (19, 1), c (27, 2), d (25, 1), e (15, 3). Slots are 1, 2, 3.

| Job (profit order) | Deadline | Latest free slot ≤ deadline | Slots 1, 2, 3 after |
|--------------------|----------|-----------------------------|----------------------|
| a (100) | 2 | slot 2 | –, a, – |
| c (27) | 2 | slot 2 taken, so slot 1 | c, a, – |
| d (25) | 1 | slot 1 taken: **rejected** | c, a, – |
| b (19) | 1 | slot 1 taken: **rejected** | c, a, – |
| e (15) | 3 | slot 3 | c, a, e |

Schedule: c, a, e. **Total profit = 27 + 100 + 15 = 142**, which is the best possible.

Time: sorting is O(n log n); searching backwards for a free slot is O(n) per job, so the simple version is **O(n²)** (O(n log n) with a disjoint set structure for the slots).

### Others (later topics)
- **Dijkstra** (shortest paths), **Prim** and **Kruskal** (MST) are greedy.

#### One more classic: minimising total waiting time
One machine, jobs of length 6, 2, 8 and 3. Running them **shortest first** (2, 3, 6, 8) gives waiting times 0, 2, 5, 11, total **18**. The given order (6, 2, 8, 3) gives 0, 6, 8, 16, total 30. A short job placed early makes every later job wait less, so shortest-job-first is the optimal greedy rule here.

## 6.3 Checking a Greedy Rule
| Problem | Greedy rule | Optimal? |
|---------|-------------|----------|
| Activity selection | earliest **finish** first | yes |
| Activity selection | earliest start, or shortest duration | no (counterexamples above) |
| Fractional knapsack | highest value / weight first | yes |
| 0/1 knapsack | highest value / weight first | **no** (needs DP) |
| Huffman coding | merge the **two smallest** frequencies | yes |
| Job sequencing (unit jobs) | highest profit first, latest free slot | yes |
| Minimise total waiting time | shortest job first | yes |
| Coin change, canonical coins (1, 2, 5, 10, ...) | largest coin first | yes |
| Coin change, any coins (e.g. 1, 3, 4) | largest coin first | **no** (needs DP) |
| Weighted activity selection | any simple greedy | no (needs DP) |

**Recipe for an exam question on a new greedy rule:**
1. Try 2 to 4 tiny inputs that could trick the rule (a long item first, a heavy item with a high value, a coin just below a bigger one).
2. If you find one input where the rule loses, the rule is wrong.
3. If you cannot, the rule is only correct once there is a proof (exchange argument or greedy stays ahead).

## 6.4 Exam Tips
- Activity selection: sort by **finish time**.
- Fractional knapsack: greedy by **value/weight** is optimal. **0/1 knapsack: greedy fails.**
- Huffman: repeatedly merge the **two smallest** frequencies.
- Greedy needs **greedy choice property + optimal substructure**.
- Huffman total bits = sum of all merged node values; n characters need n − 1 merges.
- Job sequencing: highest profit first, **latest** free slot on or before the deadline.

## 6.5 Common Mistakes to Avoid
1. **Sorting activities by start time or by duration:** only finish time is safe.
2. **Using `>` instead of `>=` for the clash test:** an activity that starts exactly when the last one ends does **not** clash.
3. **Sorting the knapsack by value or by weight alone:** the rule is value **per unit weight**.
4. **Using the fractional rule on a 0/1 problem:** with whole items, ratio-first can waste space (160 instead of 220 above).
5. **Splitting more than one item in fractional knapsack:** only the last item taken is split.
6. **Merging the two largest frequencies in Huffman,** or merging a new node with the next symbol in the list instead of the two smallest values in the whole queue.
7. **Counting Huffman bits with fixed-length codes:** multiply each frequency by **its own** code length.
8. **Placing a job in the earliest free slot:** it can block a later job with a tight deadline. Use the latest free slot on or before the deadline.
9. **Believing a greedy rule because it worked on a few examples:** greedy needs a proof; one counterexample is enough to reject it.

## 6.6 Check Yourself (answers below)
1. Activities (start, finish): (2, 5), (1, 3), (6, 9), (4, 7), (8, 10), (5, 6). How many does earliest-finish greedy pick, and which ones?
2. Fractional knapsack, capacity 20. Items (weight, value): (8, 40), (10, 30), (6, 36). What is the maximum value?
3. Huffman frequencies: p 1, q 2, r 3, s 4. What is the total number of bits?
4. Jobs (profit, deadline): x (50, 1), y (40, 2), z (30, 2). What total profit does greedy job sequencing earn?
5. Why does ratio-first greedy fail for the 0/1 knapsack but not for the fractional one?
6. A greedy rule gives the right answer on 50 test cases. Is it proven correct?

**Answers:**

1. In finish order: (1, 3) picked (last = 3); (2, 5) no, 2 < 3; (5, 6) yes (last = 6); (4, 7) no; (6, 9) yes (last = 9); (8, 10) no, 8 < 9. So **3 activities**: (1, 3), (5, 6), (6, 9).
2. Ratios: 6 (weight 6), 5 (weight 8), 3 (weight 10). Take 6 (value 36), then 8 (value 40), then 6 of the 10 (value 30 × 6/10 = 18). Total **94**.
3. Merge 1 + 2 = 3; 3 + 3 = 6; 4 + 6 = 10. Total = 3 + 6 + 10 = **19** bits (lengths p 3, q 3, r 2, s 1: 3 + 6 + 6 + 4 = 19).
4. x goes in slot 1, y in slot 2, z finds no free slot. Profit **90**.
5. In the fractional version the last bit of space can always be filled with part of an item, so no space is wasted. In the 0/1 version a high-ratio item can leave a gap that no whole item fits, so a lower-ratio combination can be worth more.
6. No. Tests can only show it is wrong (one counterexample). Correctness needs a proof such as an exchange argument.

## 6.7 Quick Revision Box
- Greedy: take the locally best choice, never undo it. Correct only with the **greedy choice property** and **optimal substructure**. Usually O(n log n) because of one sort.
- Prove greedy right with an **exchange argument** or **greedy stays ahead**; prove it wrong with **one counterexample**.
- Activity selection: sort by **finish time**, pick if start ≥ last finish. O(n log n). Earliest start and shortest duration fail.
- Fractional knapsack: sort by **value/weight**, take whole items, split only the last. Optimal, O(n log n). Example: 240. Same data as 0/1: greedy 160, optimum 220 (use DP).
- Huffman: min-heap, merge the **two smallest**, n − 1 merges, O(n log n). Prefix code. Total bits = Σ frequency × length = sum of merged nodes. Example: 224 bits vs 300 fixed.
- Job sequencing: highest profit first, put each job in the **latest free slot ≤ deadline**. Example: profit 142.
- Coin change: largest-first works for canonical systems (Rs 10, 20, 50) but not for {1, 3, 4} at 6 (3 coins vs 2).
- Dijkstra, Prim and Kruskal are greedy.

---

# 7. Dynamic Programming

## 7.1 The Big Idea
**Dynamic programming (DP)** solves problems with **overlapping sub problems** and **optimal substructure** by solving each sub problem **once** and **storing** the answer.

Two words to understand:
- **Overlapping sub problems:** the same smaller question comes up again and again while you solve the big one.
- **Optimal substructure:** the best answer to the big problem is built from the best answers to smaller problems.

If both are true, DP turns "solve the same thing a thousand times" into "solve it once, then look it up".

### Real-life analogy: a notebook of past answers
If someone asks you "what is 37 × 43?" ten times, you work it out once, write it down, and read it from your notebook the other nine times.

### Why does it work like this?
A plain recursive solution is often correct but slow, because its recursion tree contains the **same call many times**. The tree can have an exponential number of nodes, yet only a small number of them are **different**. DP pays for each **different** sub problem once. So the cost drops from "number of nodes in the tree" to "number of distinct sub problems × work for each one".

DP is still a careful **try every choice** method. It does not guess like greedy does. It only avoids doing the same work twice.

### Two styles
- **Top down (memoisation):** write the recursion, cache results in a table.
- **Bottom up (tabulation):** fill a table from the smallest sub problems upwards.

| | Top down (memoisation) | Bottom up (tabulation) |
|---|---|---|
| How it looks | Recursive function + cache | Loops that fill a table |
| Which sub problems are solved | Only the ones actually needed | Usually all of them |
| Risk | Deep recursion can overflow the stack | Must pick the right fill order |
| Space saving | Hard | Easy (keep only the last row or two values) |

Both give the same Big-O time for the same recurrence.

### Naive Fibonacci vs DP
- Naive recursion recomputes F(n−2) many times → **Θ(φⁿ)** (exponential).
- DP: **Θ(n)** time, and Θ(1) space if you keep only the last two values.

#### Worked example: counting the wasted calls in fib(5)
The naive function is `fib(n) = fib(n-1) + fib(n-2)`, with fib(0) = 0 and fib(1) = 1.

| Call | How many times it runs |
|---|---|
| fib(5) | 1 |
| fib(4) | 1 |
| fib(3) | 2 |
| fib(2) | 3 |
| fib(1) | 5 |
| fib(0) | 3 |
| **Total** | **15 calls** |

Only 6 of those calls are different (fib(0) to fib(5)). The other 9 are repeats. For fib(40) the naive version makes over 300 million calls; the DP version makes 41.

#### The code (C++): both DP styles
```cpp
// Top down: memoisation
long long memo[100];               // fill with -1 before the first call
long long fibMemo(int n) {
    if (n < 2) return n;           // base cases
    if (memo[n] != -1) return memo[n];   // already in the notebook
    return memo[n] = fibMemo(n - 1) + fibMemo(n - 2);
}

// Bottom up: tabulation with O(1) space
long long fibTab(int n) {
    if (n < 2) return n;
    long long prev = 0, cur = 1;   // F(0), F(1)
    for (int i = 2; i <= n; i++) {
        long long next = prev + cur;
        prev = cur;
        cur = next;
    }
    return cur;
}
```

Trace of `fibTab(6)`:

| i | prev | cur |
|---|---|---|
| start | 0 | 1 |
| 2 | 1 | 1 |
| 3 | 1 | 2 |
| 4 | 2 | 3 |
| 5 | 3 | 5 |
| 6 | 5 | 8 |

Answer: F(6) = 8.

## 7.2 The DP Recipe
1. Define the **sub problem** (what does `dp[i]` or `dp[i][j]` mean?).
2. Write the **recurrence** (how does it depend on smaller sub problems?).
3. Set **base cases**.
4. Decide the **fill order**.
5. Read off the answer; optionally **trace back** to recover the solution.

Time ≈ (number of sub problems) × (work per sub problem).

### Why does it work like this?
Step 1 is the hard part. Once you can say in one sentence what `dp[i]` means, the recurrence usually follows by asking "what was the **last** choice?". The fill order just makes sure every value you need is ready before you use it.

### Worked example: the recipe on "climbing stairs"
You climb n stairs, taking 1 or 2 steps at a time. In how many ways can you reach the top?
1. **Sub problem:** ways[i] = number of ways to reach stair i.
2. **Recurrence:** your last move was a 1-step (from i − 1) or a 2-step (from i − 2), so ways[i] = ways[i−1] + ways[i−2].
3. **Base cases:** ways[0] = 1 (stand still), ways[1] = 1.
4. **Fill order:** i = 2, 3, ..., n.
5. **Answer:** ways[n].

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| ways[i] | 1 | 1 | 2 | 3 | 5 | 8 | 13 |

Time: n sub problems × O(1) work = O(n).

### Using "sub problems × work" to get the running time

| Problem | Sub problems | Work each | Total |
|---|---|---|---|
| Fibonacci | n | O(1) | O(n) |
| 0/1 knapsack | n × W | O(1) | O(nW) |
| LCS / edit distance | m × n | O(1) | O(mn) |
| Coin change (k coins) | A | O(k) | O(Ak) |
| LIS (basic) | n | O(n) | O(n²) |
| Matrix chain | about n²/2 | O(n) | O(n³) |
| Floyd Warshall | V² per k, V values of k | O(1) | O(V³) |

## 7.3 Classic DP Problems

### 0/1 Knapsack
dp[i][w] = best value using the first i items with capacity w.
- dp[i][w] = dp[i−1][w] if wᵢ > w
- else max(dp[i−1][w], vᵢ + dp[i−1][w − wᵢ])
- Time **O(nW)** (pseudo polynomial: polynomial in the *value* of W, not its number of bits).

**Why the two choices?** For item i you either **skip** it (value stays dp[i−1][w]) or **take** it (gain vᵢ, and the rest of the bag, w − wᵢ, is filled as well as possible by the earlier items). Using row i − 1 for the "take" case is what makes each item usable **at most once**.

#### Worked example
Capacity 5; items (w, v): 1 (2, 3), 2 (3, 4), 3 (4, 5).

| i \ w | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | 0 | 0 | 3 | 3 | 3 | 3 |
| 2 | 0 | 0 | 3 | 4 | 4 | 7 |
| 3 | 0 | 0 | 3 | 4 | 5 | 7 |

Answer = **7** (items 1 and 2).

How one cell is filled, dp[2][5] (item 2 has w = 3, v = 4):
- Skip item 2: dp[1][5] = 3.
- Take item 2: 4 + dp[1][5 − 3] = 4 + dp[1][2] = 4 + 3 = 7.
- dp[2][5] = max(3, 7) = **7**.

**Tracing back** to find the items: start at dp[3][5] = 7. It equals dp[2][5] = 7, so item 3 was **not** taken. dp[2][5] = 7 differs from dp[1][5] = 3, so item 2 **was** taken; move to capacity 5 − 3 = 2. dp[1][2] = 3 differs from dp[0][2] = 0, so item 1 **was** taken. Items: {1, 2}.

**Why "pseudo polynomial"?** The input stores W in about log₂ W bits. Doubling the number of bits squares W, so O(nW) grows exponentially in the input size. It is fast when W is small (like 1,000) and hopeless when W is huge (like 2⁴⁰).

**Space trick:** one row of size W + 1 is enough if you loop w from **W down to wᵢ**. Looping upwards would let the same item be added again (that is the *unbounded* knapsack).

### Longest Common Subsequence (LCS)
- If X[i] = Y[j]: dp[i][j] = dp[i−1][j−1] + 1
- Else: dp[i][j] = max(dp[i−1][j], dp[i][j−1])
- Time **O(mn)**.

A **subsequence** keeps the order but may skip characters ("ACE" is a subsequence of "ABCDE"). A **substring** must be continuous. LCS is about subsequences.

**Why the recurrence?** If the last letters match, they can both end the common subsequence, so add 1 to the answer for the shorter strings. If they do not match, at least one of the two last letters is not used, so drop one of them and take the better result.

#### Worked example
X = "ABCBDAB", Y = "BDCABA" → LCS length **4** (e.g. "BCBA").
Small one: X = "ACD", Y = "ABCD" → LCS = "ACD", length **3**.

The full table for the small one (rows are X, columns are Y, row 0 and column 0 are the empty string):

| | "" | A | B | C | D |
|---|---|---|---|---|---|
| "" | 0 | 0 | 0 | 0 | 0 |
| A | 0 | **1** | 1 | 1 | 1 |
| C | 0 | 1 | 1 | **2** | 2 |
| D | 0 | 1 | 1 | 2 | **3** |

The bold cells are the matches (A = A, C = C, D = D); each one is the cell up-left plus 1. Tracing back through the bold cells gives "ACD".

**Space trick:** the length needs only the previous row, so two rows of size n + 1 are enough. To recover the actual string you need the full table (or parent pointers).

### Edit distance (Levenshtein)
Minimum insertions, deletions and substitutions to turn one string into another. O(mn).
- "kitten" → "sitting" = **3** (k→s, e→i, insert g).

Recurrence: d[i][0] = i, d[0][j] = j, and
d[i][j] = min(d[i−1][j] + 1 (delete), d[i][j−1] + 1 (insert), d[i−1][j−1] + (0 if the letters match, else 1)).

#### Worked example: "horse" → "ros"

| | "" | r | o | s |
|---|---|---|---|---|
| "" | 0 | 1 | 2 | 3 |
| h | 1 | 1 | 2 | 3 |
| o | 2 | 2 | 1 | 2 |
| r | 3 | 2 | 2 | 2 |
| s | 4 | 3 | 3 | 2 |
| e | 5 | 4 | 4 | **3** |

Answer = **3**: replace h → r (rorse), delete r (rose), delete e (ros).

Row 0 and column 0 are not zero: turning "hor" into the empty string costs 3 deletions. Forgetting this base case is the most common edit distance bug.

### Matrix chain multiplication
Find the parenthesisation that minimises scalar multiplications.
- m[i][j] = min over k of m[i][k] + m[k+1][j] + p(i−1)·p(k)·p(j). Time **O(n³)**.

Multiplying a (p × q) matrix by a (q × r) matrix costs **p·q·r** scalar multiplications and gives a (p × r) matrix. Matrix A_i has size p(i−1) × p(i).

#### Worked example
A (10×30), B (30×5), C (5×60).
- (AB)C = 10·30·5 + 10·5·60 = 1,500 + 3,000 = **4,500**.
- A(BC) = 30·5·60 + 10·30·60 = 9,000 + 18,000 = 27,000.
- Best: **(AB)C**.

#### Worked example: four matrices with the table
A (5×10), B (10×3), C (3×12), D (12×5), so p = [5, 10, 3, 12, 5]. Fill by chain length.

Length 2:
- m[A..B] = 5·10·3 = 150
- m[B..C] = 10·3·12 = 360
- m[C..D] = 3·12·5 = 180

Length 3:
- m[A..C] = min(A(BC): 0 + 360 + 5·10·12 = 960, (AB)C: 150 + 0 + 5·3·12 = 330) = **330**
- m[B..D] = min(B(CD): 0 + 180 + 10·3·5 = 330, (BC)D: 360 + 0 + 10·12·5 = 960) = **330**

Length 4:
- split after A: 0 + 330 + 5·10·5 = 580
- split after B: 150 + 180 + 5·3·5 = 405
- split after C: 330 + 0 + 5·12·5 = 630

Answer: **405**, with **(AB)(CD)**.

There are about n²/2 (i, j) pairs and up to n − 1 split points for each, which is where O(n³) comes from. The number of possible parenthesisations grows like the Catalan numbers (exponential), so trying them all is far worse.

### Coin change (minimum coins)
dp[x] = 1 + min over coins c ≤ x of dp[x − c]. Coins {1, 3, 4}, amount 6 → dp[6] = **2** (3 + 3), where greedy gives 3.

| x | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| dp[x] | 0 | 1 | 2 | 1 | 1 | 2 | 2 |

dp[6] = 1 + min(dp[5], dp[3], dp[2]) = 1 + min(2, 1, 2) = 2. Greedy takes 4 first and then needs 1 + 1: three coins.

Time **O(A·k)** for amount A and k coin types. If an amount cannot be made (for example 3 with coins {2, 5}), dp stays at "infinity"; always check for that before printing.

**Counting the ways** is a different DP: ways[0] = 1 and, looping coins on the **outside**, ways[x] += ways[x − c]. Looping coins outside counts combinations (order ignored); looping amounts outside counts ordered sequences.

### Longest Increasing Subsequence (LIS)
O(n²) DP, or O(n log n) with binary search. [10, 9, 2, 5, 3, 7, 101, 18] → length **4** (2, 3, 7, 18).

dp[i] = length of the longest increasing subsequence that **ends at** index i = 1 + max(dp[j]) over j < i with a[j] < a[i].

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| a[i] | 10 | 9 | 2 | 5 | 3 | 7 | 101 | 18 |
| dp[i] | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 4 |

The answer is the **maximum** of the dp row (4), not the last entry. Here both happen to be 4, but in [1, 2, 3, 0] the last entry is 1 while the LIS is 3.

### Shortest paths with DP
- **Bellman Ford** (relax all edges V − 1 times): O(VE).
- **Floyd Warshall** (all pairs): d[i][j] = min(d[i][j], d[i][k] + d[k][j]) for each k. **O(V³)**.

**Why V − 1 rounds?** A shortest path with no cycle uses at most V − 1 edges. After round r, every shortest path that uses at most r edges is correct. A V-th round that still improves something proves there is a negative cycle.

#### Worked example: Floyd Warshall on 3 vertices
Edges: 1→2 (4), 1→3 (11), 2→3 (2), 3→1 (3).

| After | d[1][3] | d[2][1] | d[3][2] |
|---|---|---|---|
| start | 11 | ∞ | ∞ |
| k = 1 | 11 | ∞ | 7 (3→1→2) |
| k = 2 | 6 (1→2→3) | ∞ | 7 |
| k = 3 | 6 | 5 (2→3→1) | 7 |

The k loop must be the **outer** loop. Each k means "paths may now pass through vertex k".

### Rod cutting, optimal BST, subset sum, longest palindromic subsequence, TSP (Held Karp O(n²·2ⁿ))

**Rod cutting worked example.** Prices for lengths 1 to 4: 1, 5, 8, 9. r[n] = max over first piece i of (price[i] + r[n − i]).
- r[1] = 1
- r[2] = max(1 + 1, 5) = 5
- r[3] = max(1 + 5, 5 + 1, 8) = 8
- r[4] = max(1 + 8, 5 + 5, 8 + 1, 9) = **10** (two pieces of length 2)

Selling the whole rod gives only 9.

- **Subset sum:** can[i][s] = can some of the first i numbers add up to s? Table of n × S, time O(nS), pseudo polynomial like knapsack.
- **Optimal BST:** like matrix chain over a range of keys, O(n³).
- **Longest palindromic subsequence:** equals the LCS of the string and its reverse, O(n²).
- **TSP (Held Karp):** dp[set of visited cities][last city], 2ⁿ·n states and O(n) work each, giving O(n²·2ⁿ). Much better than n! but still exponential.

## 7.4 Exam Tips
- DP needs **overlapping sub problems + optimal substructure**. Divide and conquer has **non overlapping** sub problems.
- 0/1 knapsack O(nW) is **pseudo polynomial**.
- LCS and edit distance: **O(mn)** tables.
- Matrix chain: **O(n³)**.
- Floyd Warshall: **O(V³)**.
- For "what is the value?" questions, draw the table. It is faster and safer than guessing.
- For running time, count the cells and multiply by the work per cell.

## 7.5 Common Mistakes to Avoid
- **Calling any recursion "DP".** Without a stored table it is plain recursion, and overlapping calls make it exponential.
- **Wrong base cases in edit distance.** Row 0 and column 0 are 0, 1, 2, 3, ... not all zeros.
- **Looping capacity upwards in a 1-D 0/1 knapsack.** That reuses the same item (unbounded knapsack). Loop w downwards.
- **Reading the last cell for LIS.** The answer is the maximum dp[i], because dp[i] is "ending at i".
- **Mixing up subsequence and substring.** LCS may skip characters; longest common substring may not.
- **Multiplying the wrong dimensions in matrix chain.** (p × q)(q × r) costs p·q·r; the shared dimension q appears once.
- **Saying 0/1 knapsack is polynomial because of O(nW).** W is a number, not the input length; the time is pseudo polynomial.
- **Putting the k loop inside in Floyd Warshall.** k must be the outer loop.
- **Trusting greedy coin change.** For coins like {1, 3, 4}, greedy is wrong; DP always finds the minimum.
- **Forgetting "impossible" amounts.** In coin change, a value that stays at infinity means "cannot be made", not a huge number of coins.

## 7.6 Check Yourself (answers below)
1. What is the LCS length of "AGGTAB" and "GXTXAYB"?
2. What is the edit distance from "sunday" to "saturday"?
3. Coins {1, 5, 6, 9}, amount 11: how many coins does greedy use, and what is the minimum?
4. Matrices 5×10, 10×3, 3×12, 12×5: what is the minimum number of scalar multiplications?
5. Knapsack capacity 7, items (w, v): (1, 1), (3, 4), (4, 5), (5, 7). What is the best value?
6. A knapsack has n = 40 items and W = 10⁹. Why is the DP a bad idea here?

**Answers:**

1. 4, for example "GTAB".
2. 3: insert "a", insert "t", and replace "n" with "r".
3. Greedy uses 3 (9 + 1 + 1); the minimum is 2 (5 + 6).
4. 405, using (AB)(CD).
5. 9, from the items (3, 4) and (4, 5), total weight 7.
6. The table has about 40 × 10⁹ = 4 × 10¹⁰ cells. O(nW) is pseudo polynomial, so a huge W makes it far too slow and too big for memory.

## 7.7 Quick Revision Box
- DP = overlapping sub problems + optimal substructure; solve each sub problem once and store it.
- Top down = recursion + memo; bottom up = fill a table in order. Same Big-O.
- Recipe: define dp, recurrence, base cases, fill order, answer (+ trace back).
- Time = number of sub problems × work per sub problem.
- Fibonacci: naive Θ(φⁿ), DP Θ(n) time and Θ(1) space.
- 0/1 knapsack: max(skip, vᵢ + dp[i−1][w − wᵢ]); O(nW), pseudo polynomial; 1-D table loops w downwards.
- LCS: match → up-left + 1, else max(up, left); O(mn). Edit distance: min of delete, insert, replace; base row/column 0, 1, 2, ...; O(mn).
- Matrix chain: (p×q)(q×r) costs pqr; O(n³).
- Coin change: dp[x] = 1 + min dp[x − c]; O(Ak); greedy can fail (coins {1, 3, 4}, amount 6).
- LIS: dp[i] ends at i, answer = max; O(n²) or O(n log n).
- Bellman Ford O(VE), V − 1 rounds; Floyd Warshall O(V³), k outermost. Held Karp TSP O(n²·2ⁿ).

---

# 8. Greedy Versus Dynamic Programming

## 8.1 The Big Idea
Both need **optimal substructure**. The difference is how they choose:
- **Greedy:** commits to **one** choice now, never looks back. One sub problem remains.
- **DP:** tries **all** choices, using stored sub answers, then picks the best.

Put very simply: greedy is **fast but brave**, DP is **careful but costly**. When greedy is right, it is the best tool, because it is simpler and quicker. When greedy is wrong, it is wrong silently: it still returns an answer, just not the best one. Most NSCT questions on this topic test one skill: **can you tell, quickly, whether a greedy rule is safe, and if not, show a small case where it fails?**

### Real-life analogy: choosing a route through Lahore traffic
- Greedy: at every junction, take the road that looks clearest right now.
- DP: you have yesterday's travel times for every segment saved, so you combine them to pick the truly fastest route.

### Why does it work like this?
Think of solving a problem as a series of decisions. After each decision, a smaller problem is left.

- **Optimal substructure** says: the best overall answer is made of best answers to the smaller problems. Without it, neither method works (Section 8.4).
- **Greedy** makes the decision that looks best now and then solves only the one smaller problem that is left. This is correct only if the problem also has the **greedy choice property**: some optimal solution starts with that locally best choice.
- **DP** does not trust any single decision. It tries every possible first decision, solves the smaller problem for each, and keeps the best. This would be very slow, except that the same smaller problems keep coming back (**overlapping subproblems**), so DP stores each answer once and reuses it.

So greedy needs **one extra guarantee** (the greedy choice property). DP needs **no guarantee about choices** but pays for it with time and memory.

## 8.2 Side by Side

| | Greedy | Dynamic programming |
|---|---|---|
| Choice | Local best, irrevocable | Considers all, picks best |
| Sub problems | One after each choice | Many, overlapping |
| Correctness | Only with greedy choice property (must be proved) | Always optimal if recurrence is right |
| Speed | Usually faster (often O(n log n)) | Usually slower (table size) |
| Memory | Small | Table of sub answers |

### Worked example: the same coin problem, solved both ways
Coins are 1, 5, 6 and 9. Pay 11 with the fewest coins.

**Greedy (largest coin that fits):**

| Step | Amount left | Coin taken | Coins so far |
|---|---|---|---|
| 1 | 11 | 9 | 1 |
| 2 | 2 | 1 | 2 |
| 3 | 1 | 1 | 3 |

Greedy uses **3 coins** (9 + 1 + 1).

**DP:** dp[x] = fewest coins for amount x, with dp[0] = 0 and dp[x] = 1 + min(dp[x − c]) over coins c ≤ x.

| x | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| dp[x] | 0 | 1 | 2 | 3 | 4 | 1 | 1 | 2 | 3 | 1 | 2 | 2 |

dp[11] = 1 + min(dp[10], dp[6], dp[5], dp[2]) = 1 + min(2, 1, 1, 2) = **2** (5 + 6 or 6 + 5).

Greedy did 3 steps of work and was wrong. DP filled 12 cells, checking up to 4 coins each, and was right. That is the whole trade-off in one example.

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

Let us trace why. The ratios are 60/10 = 6, 100/20 = 5 and 120/30 = 4, so greedy goes in that order:

| Step | Item | Fits? | Space left | Value |
|---|---|---|---|---|
| 1 | 10 kg, Rs 60 | yes | 40 | 60 |
| 2 | 20 kg, Rs 100 | yes | 20 | 160 |
| 3 | 30 kg, Rs 120 | no (needs 30) | 20 | 160 |

20 kg of space is wasted. If items could be cut (fractional knapsack), greedy would take 20/30 of the last item for 80 more and reach 240, which is optimal for the fractional version. Because items **cannot be split**, the "best ratio first" choice locks in waste.

### Why does fractional work but 0/1 fail?
In fractional knapsack, suppose an optimal answer used some kilos of a low-ratio item while best-ratio kilos were still available. Swap 1 kg of the low-ratio item for 1 kg of the best one: the weight stays the same and the value goes up (or stays the same). So filling with the best ratio first is always safe. This swap is called an **exchange argument**. In 0/1 knapsack you cannot swap 1 kg; you can only swap whole items of different sizes, so the argument breaks.

### Worked example: weighted interval scheduling with DP
Jobs sorted by finish time, (start, finish, profit): 1 (0, 3, 4), 2 (2, 5, 6), 3 (4, 7, 5), 4 (6, 9, 7).

p(j) = the last job that finishes no later than job j starts: p(1) = 0, p(2) = 0, p(3) = 1, p(4) = 2.

dp[j] = max(dp[j − 1], profit_j + dp[p(j)]), with dp[0] = 0:

| j | skip: dp[j−1] | take: profit + dp[p(j)] | dp[j] |
|---|---|---|---|
| 1 | 0 | 4 + 0 = 4 | 4 |
| 2 | 4 | 6 + 0 = 6 | 6 |
| 3 | 6 | 5 + dp[1] = 9 | 9 |
| 4 | 9 | 7 + dp[2] = 13 | 13 |

Best profit = **13** (jobs 2 and 4). Earliest-finish greedy, which ignores profit, would take jobs 1 and 3 for 4 + 5 = 9. Adding weights destroys the greedy choice property.

### Worked example: Dijkstra with a negative edge
Directed edges: A→B 4, A→C 2, B→C −3.
- Dijkstra finalises C first (distance 2, the smallest), then B (4). When it later sees B→C, C is already final, so it reports **2**.
- The true shortest path is A→B→C = 4 − 3 = **1**.

Dijkstra's greedy step assumes "a longer path can never become shorter later". A negative edge breaks exactly that assumption. Bellman-Ford keeps relaxing every edge for V − 1 rounds, so it finds 1.

## 8.4 The Three Properties, Properly

| Property | Plain meaning | Needed by |
|---|---|---|
| Optimal substructure | Best whole = built from best parts | Greedy **and** DP |
| Greedy choice property | Some optimal solution starts with the locally best choice | Greedy only |
| Overlapping subproblems | The same subproblem appears again and again | What makes DP worth it |

### Optimal substructure: the cut-and-paste test
The shortest route from Lahore to Multan through Faisalabad must use a shortest Lahore-to-Faisalabad route. If it did not, cut out that part and paste in a shorter one: the whole trip gets shorter, which is impossible. This "cut and paste" argument is how optimal substructure is proved.

**A problem without it:** the **longest simple path** in a general graph. The longest u→w path and the longest w→v path may share vertices, so gluing them does not give a simple path. The parts are not independent, so neither greedy nor a simple DP works (the problem is NP-hard).

### Overlapping subproblems: count the calls
Plain recursive Fibonacci:
```cpp
int calls = 0;
int fib(int n) {
    calls++;
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}
```
Let C(n) be the number of calls: C(0) = C(1) = 1 and C(n) = 1 + C(n−1) + C(n−2).

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 10 | 20 |
|---|---|---|---|---|---|---|---|---|---|
| calls C(n) | 1 | 1 | 3 | 5 | 9 | 15 | 25 | 177 | 21,891 |

fib(6) makes 25 calls but only 7 different values (fib(0) to fib(6)) exist. The repeats are overlapping subproblems. Merge sort is the opposite: every range (low, high) appears once, so storing answers would never help. That is the line between **DP** and plain **divide and conquer**.

### Greedy choice property: how it is proved
Two standard proof patterns:

1. **Exchange argument.** Take any optimal solution that does not agree with greedy. Swap in greedy's choice and show the result is still valid and no worse. Repeat until it is the greedy solution.
   - Activity selection: replace the first activity of any optimal plan with the earliest-finishing activity. It finishes no later, so nothing clashes, and the count is the same.
   - Shortest job first (minimise total completion time): if a long job X (length 5) runs right before a short job Y (length 2), swapping them makes Y finish 5 earlier and X finish 2 later, a net saving of 5 − 2 = 3. So any optimal order is sorted by length.
   - Huffman: the two least frequent symbols can be swapped into the two deepest leaves without raising the cost.
   - MST (Kruskal, Prim): the **cut property** says the lightest edge crossing any cut belongs to some MST.
2. **Greedy stays ahead.** Show that after every step k, greedy's partial solution is at least as good as any other solution's first k steps. For activity selection: greedy's k-th activity finishes no later than the k-th activity of any other schedule, so greedy can always fit at least as many.

> A proof is required. Testing a greedy rule on many random inputs and seeing it agree with DP proves **nothing**; one counterexample is enough to kill it.

## 8.5 Building Counterexamples
A counterexample is a **small** input where the greedy rule gives a strictly worse answer than the optimum. Recipe:

1. Find what greedy grabs first (the biggest coin, the best ratio, the shortest job...).
2. Make that grab **block** something better: leave an awkward remainder, waste space, or clash with two good options.
3. Keep numbers tiny (2 or 3 items), and check the optimum by trying every option.

### Gallery of failing greedy rules

| Problem | Greedy rule | Counterexample | Greedy | Optimal |
|---|---|---|---|---|
| Coin change {1, 5, 6, 9} | Largest coin first | Amount 11 | 9+1+1 = 3 | 5+6 = 2 |
| 0/1 knapsack | Highest value first | W = 10; (6, 10), (5, 8), (5, 8) | 10 | 16 |
| Activity selection | Shortest activity first | (1, 5), (4, 7), (6, 10) | 1 | 2 |
| Activity selection | Earliest start first | (0, 10), (1, 3), (4, 6) | 1 | 2 |
| Min-path grid [1,2,8],[6,9,9],[1,1,1] | Step to smaller neighbour | right/down moves | 21 | 10 |
| Set cover, U = {1..6} | Biggest new coverage | S1 = {1,2,3}, S2 = {4,5,6}, S3 = {1,2,4,5} | 3 sets | 2 sets |
| Weighted completion time | Shortest job first | (time, weight): A (4, 6), B (1, 1), C (2, 1) | 46 | 36 (ratio t/w) |
| Jump game [2, 3, 1, 1, 4] | Jump as far as possible | from index 0 | 3 jumps | 2 jumps |

### Worked example: building a coin counterexample
Coins 1, 5 and 11. Where does greedy first fail?

| Amount | Greedy | Coins | Optimal | Same? |
|---|---|---|---|---|
| 10 | 5+5 | 2 | 2 | yes |
| 11 | 11 | 1 | 1 | yes |
| 12 to 14 | 11 + 1s | 2 to 4 | 2 to 4 | yes |
| **15** | 11+1+1+1+1 | **5** | 5+5+5 = **3** | **no** |

The 11 "steals" the space where three 5s would fit. A DP over amounts 1 to 20 confirms 15 is the first failure.

### Special cases where greedy becomes safe
- 0/1 knapsack where **every item has the same value**: take the lightest first (it maximises the count).
- 0/1 knapsack where **every item has the same weight**: take the most valuable first.
- Careful: all items with the **same ratio** does **not** help. Capacity 6, items (4, 4), (3, 3), (3, 3): heavier-first greedy gets 4, but 3 + 3 gives 6.

## 8.6 Memoization Versus Tabulation
Both are DP. Both store each subproblem's answer once.

| | Memoization (top-down) | Tabulation (bottom-up) |
|---|---|---|
| Shape | Natural recursion + a lookup table | Loops that fill a table from base cases up |
| Order | Decided by the recursion | You must plan it so dependencies come first |
| Subproblems computed | Only those actually reached | Every cell in the table |
| Extra cost | Call stack (can be deep) | None for the stack |
| Saving memory | Hard | Easy: keep only the rows still needed |

### Worked example: memoized Fibonacci, counting calls
```cpp
int calls = 0;
long long memo[50];
bool done[50];
long long fib(int n) {
    calls++;
    if (n < 2) return n;
    if (done[n]) return memo[n];
    done[n] = true;
    return memo[n] = fib(n - 1) + fib(n - 2);
}
```
For fib(10): the first descent fib(10) → fib(9) → ... → fib(1), plus fib(0) from fib(2), makes 11 calls. Each fib(n) for n = 3..10 then makes a second call fib(n − 2) that is a memo hit or base case: 8 calls. Total **19**, against 177 without the memo.

### Worked example: top-down visits only what it needs
Min coins with coins 10 and 25 for amount 100, top-down, calling solve(x − c) only when c ≤ x. Reachable amounts are 100 − 10a − 25b:
- with an even number of 25s: 100, 90, ..., 0 (11 values)
- with an odd number of 25s: 75, 65, ..., 5 (8 values)

So top-down computes **19** subproblems; a bottom-up table fills all **101** cells (0 to 100).

### Worked example: when recursion depth bites (Python)
```python
memo = {0: 0, 1: 1}
def fib(n):
    if n not in memo:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]
fib(5000)      # RecursionError: the first call goes 5000 levels deep
```
Python's default recursion limit is about 1000. The bottom-up loop `a, b = b, a + b` repeated 5000 times has no recursion and works (fib(5000) has 1045 digits). Memoization saves repeated work, **not** stack depth.

### Filling order for tabulation
LCS: dp[i][j] uses dp[i−1][j−1], dp[i−1][j] and dp[i][j−1]. Every needed cell is above or to the left, so fill row by row with i increasing and j increasing. Going down in either index would read empty cells.

### Saving memory
For LCS of two strings of 20,000 letters each, the full table has about 20,001² ≈ 4 × 10⁸ cells, about 1.6 GB with 4-byte ints. Since each row needs only the row above, keeping **two rows** uses about 40,000 cells while doing the same 4 × 10⁸ steps.

### A classic memo bug: the wrong sentinel
If "not computed" is marked with 0, but 0 is also a real answer, those cells are recomputed every time. Example: counting ways to make 19 from steps of 4 and 6 (always 0, since 19 is odd). With 0 as the sentinel the function makes 41 calls (no memo hits); with −1 it makes 19 calls. Choose a sentinel the answer can never take (−1, or a separate `done[]` array).

### A classic tabulation bug: the wrong start value
For a **minimum**, cells must start at infinity, not 0. If dp[x] starts at 0, `dp[x] = min(dp[x], dp[x - c] + 1)` never changes anything and every answer prints 0.

### Running time of a DP
**Time = number of subproblems × work per subproblem.**

| DP | Subproblems | Work each | Time |
|---|---|---|---|
| Fibonacci | n | O(1) | O(n) |
| Min coins, k coin types, amount A | A + 1 | O(k) | O(kA) |
| 0/1 knapsack | (n + 1)(W + 1) | O(1) | O(nW) |
| LCS / edit distance | (m + 1)(n + 1) | O(1) | O(mn) |
| Matrix chain, optimal BST | about n²/2 pairs (i, j) | O(n) splits | O(n³) |

For matrix chain with n matrices the exact number of split evaluations is (n³ − n)/6; for n = 100 that is 166,650.

## 8.7 How to Decide in the Exam

1. **Is there optimal substructure?** If not (for example longest simple path), neither method applies directly.
2. **Is there an obvious greedy rule?** Try to break it with a 2 or 3 item example (Section 8.5).
3. **Found a counterexample?** Use **DP** (or another exact method).
4. **No counterexample, and you can see an exchange or stays-ahead argument?** Use **greedy**: it is simpler and faster.
5. **Is it a counting question** ("how many ways")? Greedy follows only one path, so it cannot count. Use DP. Example: ways to climb 10 stairs with steps of 1 or 2: 1, 2, 3, 5, 8, 13, 21, 34, 55, **89**.

### Scenario walk-throughs

| Scenario | Decision | Why |
|---|---|---|
| Van of 900 kg, crates go whole, each with profit | DP (0/1 knapsack) | Items cannot be split |
| Trader fills 30 kg with any fraction of each spice | Greedy by price per kg | Fractional knapsack |
| One hall, maximise number of meetings | Greedy by earliest finish | Activity selection |
| One hall, maximise total booking fees | DP (weighted intervals) | Weights break the greedy choice |
| Fewest halls for all lectures | Greedy by start time | Rooms needed = largest overlap |
| Road map with toll refunds (negative edges) | Bellman-Ford (DP) | Dijkstra can fail |
| Buy and sell shares, unlimited trades | Greedy: add every daily rise | Any trade splits into rises |
| Buy and sell shares, at most 2 trades | DP over (day, trades left, holding) | Two largest rises may not be best |
| Compress a text file | Greedy (Huffman) | Proven by exchange argument |

### Worked example: share trading, greedy then DP
Prices 3, 1, 4, 8, 2, 9 with unlimited trades: rises are +3 (1→4), +4 (4→8), +7 (2→9), so profit = **14**. Only one trade: 9 − 1 = **8**.

Prices 1, 5, 2, 8, 3, 10 with at most 2 trades: the two largest daily rises are +7 and +6 = 13. But 1→8 (+7) and 3→10 (+7) = **14**. Merging rises into one long trade beats picking separate rises, so this version needs DP.

## 8.8 Common Mistakes to Avoid
1. **Thinking DP does not need optimal substructure.** Both greedy and DP need it. Only greedy needs the greedy choice property.
2. **"Greedy worked on my tests, so it is correct."** Tests can only disprove. A greedy algorithm needs a proof.
3. **Using a counterexample that is not one.** Greedy must be **strictly worse** than the optimum on that input, not just "risky looking".
4. **Applying the fractional rule to 0/1 knapsack.** Best ratio first is optimal only when items can be split.
5. **Thinking equal ratios make 0/1 knapsack easy.** It turns into subset sum; greedy can still fail.
6. **Running Dijkstra on negative edges**, or "fixing" them by adding a constant to every edge. Adding a constant punishes paths with more edges and changes the shortest path. Use Bellman-Ford.
7. **Adding memoization to merge sort or binary search.** Their subproblems never repeat, so the memo is never used.
8. **Thinking memoization fixes deep recursion.** It removes repeated work, not stack depth.
9. **Using 0 as "not computed" when 0 is a real answer**, or starting a minimum table at 0 instead of infinity.
10. **Filling a table in the wrong order.** A cell may only read cells already filled.
11. **Forgetting the empty prefix.** LCS of lengths m and n has (m + 1)(n + 1) subproblems, not m × n.
12. **Calling a canonical coin system "always greedy".** {1, 5, 10, 25} works, but {1, 5, 6, 9}, {1, 3, 4} and {1, 10, 15} do not.

## 8.9 Exam Tips
- If the question says "items cannot be split" → **DP**.
- If a greedy algorithm's choice can be shown wrong by a small counter example → use **DP**.
- Both need optimal substructure; only greedy needs the **greedy choice property**; only DP exploits **overlapping sub problems**.
- "Prove greedy correct" → name an **exchange argument** or **greedy stays ahead**; for MSTs, the **cut property**.
- "How many ways" → DP (greedy cannot count).
- Time of a DP = subproblems × work per subproblem.
- Memoization computes only reachable states; tabulation can drop old rows to save memory.

## 8.10 Check Yourself (answers below)
1. Coins are 1, 4 and 5. How many coins does largest-first greedy use for 8, and what is the minimum?
2. Lectures 9-11, 9-10, 10-12, 11-13, 10-11 and 12-13 (a hall freed at 10 can be reused at 10). What is the minimum number of halls?
3. Weighted jobs (start, finish, profit): A (0, 2, 6), B (1, 6, 14), C (5, 8, 5). Greedy by profit per hour gets how much, and what is optimal?
4. How many distinct subproblems can a memoized LCS store for strings of length 7 and 5?
5. Houses in a row hold 6, 7, 6, 1, 3. Greedy robs the richest available house and removes its neighbours. What does it get, and what does the DP best(i) = max(best(i−1), a[i] + best(i−2)) get?
6. Why can a memoized function that uses 0 for "not computed" be as slow as plain recursion?

**Answers:**

1. Greedy: 5 + 1 + 1 + 1 = 4 coins. Minimum: 4 + 4 = 2 coins. So {1, 4, 5} is not a safe system for greedy.
2. 3 halls. From 10 to 11, the lectures 9-11, 10-12 and 10-11 all run (9-10 has just ended, 11-13 starts at 11). Greedy by start time uses exactly 3.
3. Rates: A 3, B 2.8, C 1.67. Greedy takes A, skips B (clash), takes C: 6 + 5 = 11. Optimal is B alone: 14.
4. (7 + 1) × (5 + 1) = 48, counting the empty prefixes.
5. Greedy takes 7 (removing both 6s) and then 3: total 10. DP: 6, 7, 12, 12, 15, so 15 (6 + 6 + 3).
6. If many real answers are 0, the function cannot tell "stored 0" from "not computed" and recomputes them every time. Use −1 or a separate done[] array.

## 8.11 Quick Revision Box
- Greedy: one locally best, irrevocable choice per step. DP: tries all choices, reuses stored sub-answers.
- Both need **optimal substructure** (proved by cut and paste). Greedy also needs the **greedy choice property** (proved by an **exchange argument** or **greedy stays ahead**). DP pays off when subproblems **overlap**.
- Greedy optimal: fractional knapsack (ratio), activity selection (earliest finish, or latest start), interval partitioning (by start), Huffman, MST (cut property), Dijkstra (non-negative weights), shortest job first, earliest deadline first (max lateness), unlimited share trades.
- Greedy can fail: 0/1 knapsack (DP O(nW): Rs 160 vs 220), coin systems like {1, 3, 4} (6: 3 coins vs 2) and {1, 5, 6, 9} (11: 3 vs 2), weighted intervals, negative edges, set cover, optimal BST, text justification, limited share trades.
- One small counterexample kills a greedy rule; passing tests proves nothing.
- Memoization (top-down): recursion + table, computes only reachable states, uses stack depth. Tabulation (bottom-up): planned order, fills every cell, can keep just two rows.
- Sentinels: never use a value the answer can take. Minimum tables start at infinity.
- DP time = subproblems × work each: Fibonacci O(n), knapsack O(nW) (pseudo-polynomial), LCS O(mn), matrix chain O(n³).
- Counting questions ("how many ways") always need DP.

---

# 9. Search Trees and Heaps (Analysis View)

## 9.1 The Big Idea
Search trees and heaps both store keys in a tree, but they promise different things.

- A **binary search tree (BST)** keeps the keys in **full sorted order**. Every operation walks one path from the root downwards, so its cost is the **height h** of the tree.
- A **heap** keeps only a **partial order**: each parent beats its children. That is enough to find the smallest (or largest) key at once, but not enough to find any other key quickly.

So the two questions an exam asks again and again are:
1. **How tall can the tree get?** (That decides the cost of every BST operation.)
2. **How much order does the structure keep?** (Full order costs more to build; partial order is cheaper.)

### Real-life analogy: a dictionary and a tournament
- A BST is like a **dictionary**. Words are in full alphabetical order, so you can find any word by halving the pages again and again. But only if the book is not lopsided.
- A heap is like a **knockout cricket tournament**. You know the champion at once (the root), and every winner beat the players below them. But you cannot say who is ranked 7th without more matches.

### Why does it work like this?
- In a tree, one comparison sends you down **one level**. So the number of comparisons is at most the number of levels, h + 1.
- A tree with n nodes has **at least** about log₂ n levels (each level can at most double the number of nodes) and **at most** n levels (a chain).
- So the whole game is keeping h close to log₂ n. Balanced trees (AVL, red black, B trees) do that with a little extra work on every update.

## 9.2 Binary Search Trees (BST)
Left subtree < node < right subtree.
- Search, insert, delete: **O(h)** where h is the height.
- Balanced: h = Θ(log n). **Skewed** (insert sorted keys): h = n → O(n). (Counting height in edges, a chain of n nodes has height n − 1; either way the cost is O(n).)
- **In order traversal** gives sorted order.

In this chapter, **height counts edges**: a single node has height 0, and the root is at depth 0.

### The code (C++)
```cpp
struct Node { int key; Node *left, *right; };

Node* search(Node* r, int k) {
    while (r != nullptr && r->key != k)        // one comparison per level
        r = (k < r->key) ? r->left : r->right;  // go down one level
    return r;                                   // nullptr if not found
}
```
The loop runs at most h + 1 times, because each pass moves one level down. That is the whole proof that search is O(h).

### Worked example: search cost on a small tree
Insert 8, 3, 10, 1, 6, 14, 4, 7, 13 in this order into an empty BST.

```
          8
        /   \
       3     10
      / \      \
     1   6      14
        / \    /
       4   7  13
```

| Search for | Path compared | Comparisons |
|---|---|---|
| 8 | 8 | 1 |
| 6 | 8, 3, 6 | 3 |
| 13 | 8, 10, 14, 13 | 4 |
| 5 (missing) | 8, 3, 6, 4 then fall off | 4 |

The height is 3, so no search can need more than 3 + 1 = 4 comparisons.

### Worked example: sorted input makes a chain
Insert 10, 20, 30, 40, 50 in this order.

| Insert | Compared with | Comparisons |
|---|---|---|
| 10 | (empty tree) | 0 |
| 20 | 10 | 1 |
| 30 | 10, 20 | 2 |
| 40 | 10, 20, 30 | 3 |
| 50 | 10, 20, 30, 40 | 4 |

Total = 0 + 1 + 2 + 3 + 4 = 10. In general, n sorted inserts cost 0 + 1 + ... + (n − 1) = n(n − 1)/2 = **Θ(n²)** comparisons, and the tree is a chain of height n − 1.

### Height bounds you must know
- Nodes on depth d: at most **2^d** (each level can at most double).
- Maximum nodes in a tree of height h: **2^(h+1) − 1** (1 + 2 + 4 + ... + 2^h).
- So a binary tree with n nodes has height at least **⌈log₂(n + 1)⌉ − 1**, which is the same as **⌊log₂ n⌋**.
- And at most **n − 1** (a chain).

| n | Smallest height | Largest height |
|---|---|---|
| 7 | 2 | 6 |
| 1,000 | 9 | 999 |
| 1,000,000 | 19 | 999,999 |

### Worked example
Minimum height of a binary tree with n = 1,000 nodes: ⌈log₂(1001)⌉ − 1 = **9** (10 levels).
Maximum nodes in a tree of height h: **2^(h+1) − 1**.

Check: height 8 holds at most 2⁹ − 1 = 511 nodes, too few for 1,000. Height 9 holds up to 1,023. So 9 is the smallest possible height.

### Average case: random insertion order
If the n keys arrive in random order, the BST is usually fine. The average successful search grows like **2 ln n ≈ 1.39 log₂ n** comparisons, only about 39% more than a perfect tree. The trouble is that real data is often sorted or nearly sorted, which is exactly the bad case. That is why balanced trees exist.

### Costs of whole-tree operations
| Task | Cost | Why |
|---|---|---|
| In order traversal (any shape) | Θ(n) | Each node is visited once, each edge walked down once and up once |
| Build by n inserts, plain BST | Θ(n²) worst (sorted input), Θ(n log n) average | Insert i walks a path of length up to i |
| Build by n inserts, AVL / red black | Θ(n log n) | Insert i walks about log₂ i levels, and log 1 + ... + log n = Θ(n log n) |
| Build a balanced BST from a **sorted array** | Θ(n) | Make the middle element the root and recurse on each half; each element is handled once |
| Tree sort (insert all, then in order walk) | Θ(n²) worst on a plain BST, Θ(n log n) on a balanced one | The inserts dominate |
| Walk the keys in order by calling successor n times | Θ(n) total | One call can cost O(h), but over the whole walk every edge is used at most twice |

The last row is an **amortised** argument: some calls are expensive, but the total over the whole sequence is small, so the average per call is O(1).

### Balanced BSTs
| Tree | Guarantee | Notes |
|---|---|---|
| **AVL** | Height ≤ 1.44 log₂ n | Balance factor ∈ {−1, 0, 1}; rotations (LL, RR, LR, RL); stricter, faster lookups |
| **Red black** | Height ≤ 2 log₂(n + 1) | Fewer rotations on insert/delete; used in Java TreeMap, C++ map |
| **B tree / B+ tree** | Height O(log_m n) | Many keys per node; used in databases and file systems to reduce disk reads |
| Splay tree | Amortised O(log n) | Recently accessed nodes move to the root |

### Rotations: the O(1) repair tool
A right rotation at y lifts its left child x up:

```
        y                x
       / \              / \
      x   C    ==>     A   y
     / \                  / \
    A   B                B   C
```

- Only three links change (y's parent link, x->right, y->left). So a rotation is **O(1)**, however big A, B and C are.
- The in order sequence stays A, x, B, y, C. A rotation never breaks the BST property.
- What changes is the height: A moves up one level and C moves down one level.

### AVL trees: where does 1.44 come from?
Let N(h) be the **fewest** nodes an AVL tree of height h can have. The thinnest AVL tree has a root, one subtree of height h − 1 and one of height h − 2:

N(h) = N(h − 1) + N(h − 2) + 1, with N(0) = 1, N(1) = 2.

| h | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| N(h) | 1 | 2 | 4 | 7 | 12 | 20 | 33 | 54 | 88 |

This grows like the Fibonacci numbers, about φ^h where φ ≈ 1.618. So n ≥ φ^h, which gives h ≤ log_φ n = log₂ n / log₂ φ ≈ **1.44 log₂ n**.

#### Worked example: possible heights of an AVL tree with 50 nodes
- Smallest height: ⌊log₂ 50⌋ = 5 (a binary tree of height 4 holds at most 31 nodes).
- Largest height: the biggest h with N(h) ≤ 50. N(6) = 33 ≤ 50 but N(7) = 54 > 50, so **6**.
- So the height is 5 or 6. A plain BST with 50 nodes could have height 49.

#### Rotations per update
- **Insert:** at most one single or one double rotation. The rotated subtree gets back its old height, so nothing above it changes.
- **Delete:** a rotation can make the subtree one level shorter, so the imbalance can move upwards. Deletion may need **O(log n)** rotations (still O(log n) time in total, since each is O(1)).

### Red black trees: why at most 2 log₂(n + 1)?
Rules: every node is red or black, the root is black, a red node has no red child, and every path from a node down to a NIL leaf has the same number of black nodes (its **black height**).

- A subtree whose root has black height b holds at least **2^b − 1** keys. So n ≥ 2^b − 1.
- Reds cannot be next to each other, so at least half the nodes on any root-to-leaf path are black. The longest path is at most **twice** the shortest.
- Together: h ≤ 2 log₂(n + 1).

Example: for n = 1,000 the height is at most 2 log₂ 1001 ≈ 19.9, so at most 19 edges. A perfect tree would need 9.

Updates: insertion uses **at most 2 rotations** and deletion **at most 3**. Recolouring can climb O(log n) levels in the worst case, but it is O(1) amortised.

### B trees: fewer levels means fewer disk reads
Each node holds up to m − 1 keys and has up to m children. With L levels the tree holds at most m^L − 1 keys, so the height is about log_m n.

Worked example: 1,000,000 keys, nodes with up to 200 children (199 keys).
- 2 levels hold at most 199 × (1 + 200) = 39,999 keys. Too few.
- 3 levels hold at most 199 × (1 + 200 + 40,000) = 7,999,999 keys. Enough.
- A balanced binary tree needs ⌊log₂ 1,000,000⌋ + 1 = 20 levels.

If each level is one disk read, that is 3 reads against 20. A disk read is thousands of times slower than a comparison in memory, so this is the whole point of B trees.

### Splay trees: what "amortised O(log n)" means
After every access, the node is rotated all the way to the root. One access can cost **Θ(n)** (for example after inserting keys in sorted order, the tree is a chain). But any sequence of m operations on an n-node tree costs O((m + n) log n) in total. So the **average per operation over a long sequence** is O(log n).

Analogy: a pile of files on a desk where you always put the file you just used on top. One search to the bottom of the pile is slow, but it moves that file to the top, and over a week the average search is quick.

Amortised is **not** the same as average case. Average case assumes random input. Amortised is a guarantee for **every** sequence, but only for the total, not for each single operation. So a splay tree is a poor fit when every single operation has a hard deadline.

## 9.3 Heaps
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

### Why is the heap height always ⌊log₂ n⌋?
A heap is a **complete** tree: every level is full except possibly the last, which fills from the left. So the shape depends only on n, never on the keys. A heap can never become a chain, and its height is exactly ⌊log₂ n⌋. That is why insert and extract are O(log n) in the **worst** case, with no balancing work at all.

### Worked example: insert 95 into the max heap [90, 15, 10, 7, 12, 2]
| Step | Array | What happens |
|---|---|---|
| 1 | [90, 15, 10, 7, 12, 2, **95**] | Put 95 at the end, index 6 |
| 2 | [90, 15, **95**, 7, 12, 2, 10] | Parent of 6 is ⌊5/2⌋ = 2 (10); 95 > 10, swap |
| 3 | [**95**, 15, 90, 7, 12, 2, 10] | Parent of 2 is 0 (90); 95 > 90, swap; now at the root, stop |

Two swaps. Sift up makes at most one swap per level, so at most ⌊log₂ n⌋ swaps.

### Worked example: extract max from [90, 15, 10, 7, 12, 2]
| Step | Array | What happens |
|---|---|---|
| 1 | [**2**, 15, 10, 7, 12] | Remove 90, move the last element 2 to the root |
| 2 | [15, **2**, 10, 7, 12] | Larger child of the root is 15; 2 < 15, swap |
| 3 | [15, 12, 10, 7, **2**] | Children of index 1 are 7 and 12; larger is 12; swap; index 4 is a leaf, stop |

Each level of sift down costs **2 comparisons**: one to pick the larger child, one to compare it with the item. So extract makes at most about 2 log₂ n comparisons.

### The code (C++)
```cpp
void siftDown(int a[], int i, int n) {        // max heap
    while (2 * i + 1 < n) {                   // while i has a child
        int c = 2 * i + 1;                    // left child
        if (c + 1 < n && a[c + 1] > a[c]) c++;   // pick the larger child
        if (a[i] >= a[c]) break;              // heap property holds: stop
        swap(a[i], a[c]);
        i = c;                                // move one level down
    }
}

void buildHeap(int a[], int n) {
    for (int i = n / 2 - 1; i >= 0; i--)      // last internal node down to the root
        siftDown(a, i, n);
}
```
The loop must go **from the bottom up**. Sift down at i only works if both subtrees of i are already heaps, and going from n/2 − 1 down to 0 makes sure of that.

### Why is build heap O(n) and not O(n log n)?
The easy bound is: about n/2 sift downs, each O(log n), so O(n log n). That bound is true but not tight. The key fact is that **a sift down from a node of height h costs at most h swaps**, and most nodes are low:

- About n/2 nodes are leaves (height 0): no work.
- About n/4 nodes have height 1: at most 1 swap each.
- About n/8 nodes have height 2: at most 2 swaps each, and so on.

Total ≤ n/4 · 1 + n/8 · 2 + n/16 · 3 + ... = n · Σ h / 2^(h+1) = n · (2/2) = **n**, because Σ h / 2^h = 2.

#### Worked example: a 31-element heap (height 4), worst case
| Height h | Nodes at that height | Max swaps each | Max swaps in total |
|---|---|---|---|
| 0 (leaves) | 16 | 0 | 0 |
| 1 | 8 | 1 | 8 |
| 2 | 4 | 2 | 8 |
| 3 | 2 | 3 | 6 |
| 4 (root) | 1 | 4 | 4 |
| **Total** | 31 | | **26** |

26 swaps, fewer than n = 31. For a full heap with n = 2^k − 1 nodes the worst case is exactly **n − k**.

#### Compare: building the same heap by 31 inserts
Sift up costs the node's **depth**, and most nodes are **deep**. In the worst case (keys arriving in increasing order into a max heap): 0·1 + 1·2 + 2·4 + 3·8 + 4·16 = **98** swaps. Half the nodes sit on the last level and each climbs log₂ n levels, so this method is **Θ(n log n)**.

| Method | Cost of one step | Where most nodes are | Total |
|---|---|---|---|
| Bottom up build (sift down) | height of the node | low height | Θ(n) |
| n inserts (sift up) | depth of the node | large depth | Θ(n log n) |

#### Worked example: build a max heap from [1, 2, 3, 4, 5, 6, 7]
| Step | i | Array after sift down |
|---|---|---|
| start | | [1, 2, 3, 4, 5, 6, 7] |
| 1 | 2 (value 3) | [1, 2, **7**, 4, 5, 6, **3**] |
| 2 | 1 (value 2) | [1, **5**, 7, 4, **2**, 6, 3] |
| 3 | 0 (value 1) | [**7**, 5, **1**, 4, 2, 6, 3] then [7, 5, **6**, 4, 2, **1**, 3] |

Result [7, 5, 6, 4, 2, 1, 3] with 4 swaps = 7 − 3 = n − k.

### Why can't a heap sort in O(n)?
Build heap is O(n), but taking the keys out in order still needs n extract operations of O(log n) each. If a heap could output sorted order in O(n), we would have a comparison sort in O(n), which breaks the **Ω(n log n) lower bound** for comparison sorting. The heap is cheap to build exactly because it keeps only a partial order. The same argument shows that building a BST from unsorted keys needs Ω(n log n) comparisons: an in order walk would then sort them.

Heap sort is Θ(n log n) even on input that is already sorted (or already a heap), because the n passes still sift each new root down about log₂ n levels. It is in place (O(1) extra space) but not stable.

### Why is search O(n)?
The heap property says nothing about left versus right. The key you want could be in either subtree, so you may have to look at every node. In a min heap you can skip a subtree whose root is already larger than the key, but in the worst case (a key larger than everything) you still visit all n nodes.

Similarly, the **maximum of a min heap** must be a leaf, but there are about n/2 leaves to check: O(n).

### Other heap operations
| Operation | How | Time |
|---|---|---|
| Increase a key in a max heap | Sift it **up** | O(log n) |
| Decrease a key in a max heap | Sift it **down** | O(log n) |
| Delete the item at a known index | Move the last item there, then sift up or down | O(log n) |
| Delete a given value | Find it first (O(n)), then delete | O(n) |
| Merge two heaps of sizes n and m | Join the arrays, then build heap | O(n + m) |
| k-th smallest in a min heap | Small helper heap of candidates, starting with the root | O(k log k) |

### Variants worth knowing
- **d-ary heap** (d children per node, 0 based): children of i are d·i + 1 to d·i + d, parent is ⌊(i − 1)/d⌋. Height about log_d n, so insert is O(log_d n), but extract compares d children per level: O(d log_d n).
- **Fibonacci heap** (amortised): insert O(1), find min O(1), merge O(1), decrease key **O(1)**, extract min **O(log n)**. This gives Dijkstra O(E + V log V) instead of O((V + E) log V) with a binary heap.
- A heap stored in a **growing array** that doubles when full: one push can cost O(n) when the array is copied, but the copying is O(1) amortised, so a push is O(log n) amortised.

## 9.4 Choosing the Right Structure
| Need | Best choice | Why |
|---|---|---|
| Repeated "give me the smallest" plus inserts | Binary heap | O(1) find min, O(log n) insert/extract, O(n) build, simple array |
| Search any key, plus sorted order or range queries | Balanced BST (AVL, red black) | O(log n) search, in order walk in Θ(n) |
| Mostly lookups, few updates | AVL | Stricter balance, shorter paths |
| Many inserts and deletes | Red black | Fewer rotations per update |
| Data on disk | B tree / B+ tree | Height log_m n means few disk reads |
| Both smallest and largest often | Balanced BST (or a min max heap) | A single heap answers only one end fast |
| Hard deadline on every single operation | AVL / red black, not splay | Splay is only amortised O(log n) |

## 9.5 Common Mistakes to Avoid
1. **Saying BST search is always O(log n).** It is O(h). On sorted input a plain BST is a chain and search is O(n).
2. **Mixing height conventions.** Here height counts edges (single node = 0). Some books count levels (single node = 1). Read the question.
3. **Saying build heap is O(n log n).** That is only an upper bound. The tight answer is O(n), because most nodes sift down only a few levels.
4. **Running build heap from the top down.** Sift down at the root before its subtrees are heaps does not produce a heap. Loop from n/2 − 1 down to 0.
5. **Thinking a heap is sorted.** Only the root is known. A heap with n keys can be in many different orders.
6. **Thinking heap sort is fast on sorted input.** It is Θ(n log n) on every input with distinct keys.
7. **Mixing up amortised and average.** Amortised O(log n) (splay) is a guarantee on the total of any sequence; average O(log n) (random BST) depends on random input.
8. **Thinking a rotation costs O(n).** It changes three links: O(1).
9. **Saying AVL deletion needs at most one rotation.** That is true for insertion only. Deletion can need O(log n) rotations.
10. **Using a heap to look up arbitrary keys.** That is O(n). Use a BST or a hash table.

## 9.6 Exam Tips
- BST worst case O(n) when keys are inserted in **sorted** order.
- Balanced trees (AVL, red black) guarantee **O(log n)**.
- Build heap is **O(n)**; insert and extract are **O(log n)**.
- Searching a heap for an arbitrary key is **O(n)**.
- Height bounds: perfect ⌊log₂ n⌋, AVL ≤ 1.44 log₂ n, red black ≤ 2 log₂(n + 1), chain n − 1.
- AVL fewest nodes: N(h) = N(h − 1) + N(h − 2) + 1 (1, 2, 4, 7, 12, 20, 33, 54, 88, ...).
- Build heap proof: Σ h · n/2^(h+1) ≤ n. Full heap of 2^k − 1 nodes: at most n − k swaps.
- Sorted output from any comparison structure costs Ω(n log n) in total.

## 9.7 Check Yourself (answers below)
1. What are the smallest and largest possible heights of a binary tree with 200 nodes?
2. An AVL tree has 30 nodes. What heights are possible?
3. A max heap has 63 elements. At most how many swaps can one insert make, and at most how many can bottom up build heap make in total?
4. Why does a right rotation keep the in order sequence the same?
5. A red black tree holds 255 keys. What is the largest height the 2 log₂(n + 1) bound allows?
6. Keys arrive already sorted. What is the fastest way to build a balanced BST from them, and what does it cost?

**Answers:**

1. Smallest ⌊log₂ 200⌋ = 7 (height 6 holds at most 127 nodes). Largest 199 (a chain).
2. 4 or 5. ⌊log₂ 30⌋ = 4. N(5) = 20 ≤ 30 but N(6) = 33 > 30, so at most 5.
3. One insert: the new node is at depth ⌊log₂ 64⌋ = 6, so at most 6 swaps. Build heap: 63 = 2⁶ − 1, so at most 63 − 6 = 57 swaps.
4. Before: A, x, B, y, C. After: A, x, B, y, C. B moves from x's right to y's left, but it still lies between x and y.
5. 2 log₂ 256 = 16.
6. Make the middle element the root and recurse on both halves: Θ(n), height ⌊log₂ n⌋. Inserting them one by one into an AVL tree would cost Θ(n log n), and into a plain BST Θ(n²).

## 9.8 Quick Revision Box
- BST: left < node < right; search, insert, delete O(h); in order walk gives sorted order in Θ(n).
- Height of n nodes: at least ⌊log₂ n⌋ = ⌈log₂(n + 1)⌉ − 1, at most n − 1. Height h holds at most 2^(h+1) − 1 nodes; depth d holds at most 2^d.
- Sorted inserts into a plain BST: chain, n(n − 1)/2 comparisons, Θ(n²). Random order: about 1.39 log₂ n per search on average.
- Balanced from a sorted array: middle as root, Θ(n). n successor calls: Θ(n) total (amortised O(1)).
- AVL: |balance factor| ≤ 1, h ≤ 1.44 log₂ n from N(h) = N(h − 1) + N(h − 2) + 1; insert ≤ 1 single or double rotation, delete O(log n) rotations.
- Red black: h ≤ 2 log₂(n + 1) (black height argument); insert ≤ 2 rotations, delete ≤ 3. B tree: height log_m n, few disk reads. Splay: amortised O(log n), single access Θ(n).
- Rotation: O(1), keeps in order sequence.
- Heap: complete tree in an array; 0 based children 2i + 1, 2i + 2, parent ⌊(i − 1)/2⌋; height exactly ⌊log₂ n⌋.
- Find min O(1); insert and extract O(log n) (extract ≈ 2 log₂ n comparisons); build O(n) (Σ h · n/2^(h+1) ≤ n; full heap: n − k swaps); n inserts Θ(n log n); search O(n).
- Heap sort Θ(n log n) on every input, in place, not stable. Heaps cannot sort in O(n): Ω(n log n) lower bound.
- Merge two binary heaps: O(n + m) by build heap. Fibonacci heap: decrease key O(1), extract min O(log n) amortised.

---

# 10. Hashing (Analysis View)

## 10.1 The Big Idea
Map a key to an array index with a **hash function** h(k). Ideal: O(1) average for search, insert, delete.
- **Load factor α = n / m** (keys / table size).
- **Collisions** are unavoidable (pigeonhole principle).

In plain words: instead of searching for a key, you **calculate** where it should be. If the calculation spreads keys evenly, each slot holds only a few keys, so a search looks at only a few keys, no matter how big the table is.

### Real-life analogy: the post office pigeonholes
A post office has one pigeonhole per house number ending (00 to 99). The clerk does not search through all letters; they look at the last two digits and go straight to that box. A box may hold a few letters (a collision), but never thousands, as long as the letters are spread out. The load factor is "letters per box on average".

### Why does it work like this?
- Computing h(k) takes the same time whatever n is, so jumping to the slot is O(1).
- The only extra work is dealing with the **other keys that landed in the same place**. On average that number depends on **α**, not on n.
- So the true cost is "a function of α". Keep α bounded (for example by resizing), and every operation is O(1) on average, even for a billion keys.

### Why collisions cannot be avoided
The set of possible keys (the **universe U**) is much bigger than the table. Example: 13-digit CNIC numbers are about 10^13 possible keys, but a table may have 10^6 slots. By the **pigeonhole principle**, if more than m keys are possible, at least two of them must share a slot. Worse: for **any fixed** hash function, at least |U| / m keys share one slot, so an attacker who knows h can pick keys that all collide. Section 10.7 shows how randomness fixes this.

### Worked example: computing α
| Table | n (keys) | m (slots) | α = n / m | Meaning |
|---|---|---|---|---|
| Chaining | 8 | 5 | 1.6 | average list length 1.6 |
| Open addressing | 600 | 1000 | 0.6 | 60% of slots are full |
| Open addressing | 1000 | 1000 | 1.0 | full: the next insert fails |

With chaining α can be bigger than 1 (lists just get longer). With open addressing every key needs its own slot, so α ≤ 1 always.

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

All probe positions are taken **mod m** so they wrap around to the start of the table.

### Why "1 + α" for chaining?
- The **1** is the fixed cost: compute h(k) and go to the slot. You pay it even when the table is almost empty.
- The **α** is the average list length. Under **simple uniform hashing** (each key is equally likely to go to any slot, independently), an **unsuccessful** search walks the whole list, which has α keys on average.
- A **successful** search stops when it finds the key, about halfway along, so it examines about **1 + α/2** keys.

### Worked example: chaining, step by step
m = 5, h(k) = k mod 5, new keys added at the end of the list. Insert 12, 7, 22, 5, 30, 17, 9, 40.

| Slot | List |
|---|---|
| 0 | 5 → 30 → 40 |
| 1 | (empty) |
| 2 | 12 → 7 → 22 → 17 |
| 3 | (empty) |
| 4 | 9 |

- α = 8 / 5 = **1.6**. The average list length over all 5 slots is (3 + 0 + 4 + 0 + 1) / 5 = 1.6, the same number.
- Searching each stored key once: keys compared = 1+2+3 (slot 0) + 1+2+3+4 (slot 2) + 1 (slot 4) = 17, so the average is 17 / 8 = **2.125**.
- The formula 1 + α/2 = 1.8 predicts a bit less. The real table is worse because these keys are **not** spread uniformly (slot 2 got four keys). The formulas are averages under uniform hashing, not promises for one bad key set.

### Why open addressing degrades as α → 1
With open addressing, under **uniform hashing** (each key's probe sequence is a random order of all m slots):
- **Unsuccessful search** expects about **1 / (1 − α)** probes.
- **Successful search** expects about **(1/α) · ln(1 / (1 − α))** probes.

Why 1 / (1 − α)? Each probe hits a full slot with probability about α. So you need one probe for sure, a second with probability α, a third with probability α², and so on: 1 + α + α² + … = 1 / (1 − α). It is like knocking on doors in a street where a fraction α of the houses are full and you need an empty one: when 90% are full you knock on about 10 doors.

### Linear probing is worse than uniform hashing
Knuth's formulas for **linear probing** (they include the effect of clustering):
- Unsuccessful: about **½ (1 + 1/(1 − α)²)**
- Successful: about **½ (1 + 1/(1 − α))**

### Worked example: the expected-probe table
| α | Chaining unsuccessful 1+α | Uniform hashing unsuccessful 1/(1−α) | Uniform hashing successful | Linear probing unsuccessful | Linear probing successful |
|---|---|---|---|---|---|
| 0.25 | 1.25 | 1.33 | 1.15 | 1.39 | 1.17 |
| 0.5 | 1.5 | 2 | 1.39 | 2.5 | 1.5 |
| 0.75 | 1.75 | 4 | 1.85 | 8.5 | 2.5 |
| 0.9 | 1.9 | 10 | 2.56 | 50.5 | 5.5 |
| 0.99 | 1.99 | 100 | 4.65 | 5000.5 | 50.5 |

Read it carefully:
- Chaining grows **slowly** (straight line in α).
- Open addressing explodes near α = 1, and linear probing explodes much faster (square of 1/(1 − α)).
- That is why open-addressing tables resize around α = 0.5 to 0.75.

### Why primary clustering happens
In linear probing, a run of full slots (a **cluster**) of length L "catches" every key whose home is any of its L slots **or** the empty slot just after it. So the empty slot after the cluster is filled with probability (L + 1)/m instead of 1/m. Big clusters grow faster than small ones, and neighbouring clusters merge. Rich get richer.

**Example:** m = 10, slots 2, 3, 4, 5 are full, the rest empty. A new key with a random home lands in slot 6 if its home is 2, 3, 4, 5 or 6: probability 5/10 = 0.5. Slot 8 gets it only if its home is 8: probability 0.1.

### Secondary clustering and double hashing
- **Quadratic probing** jumps away quickly, so neighbouring homes no longer share a path (no primary clustering). But two keys with the **same home** follow the **same** jump pattern: **secondary clustering**. With m prime and α ≤ 1/2, quadratic probing always finds an empty slot; when the table is fuller it can miss free slots.
- **Double hashing** uses probe i = (h₁(k) + i · h₂(k)) mod m. Two keys with the same home usually have different steps, so their paths split. There are about m² different probe sequences (one per pair h₁, h₂), against only m for linear or quadratic probing. That is why it comes closest to uniform hashing.
- h₂(k) must never be 0 and must share no factor with m, so the sequence visits every slot. Easy choices: m prime and 1 ≤ h₂(k) ≤ m − 1, or m a power of 2 and h₂(k) always odd.

### Worked example: a double-hashing probe sequence
m = 11, h₁(k) = k mod 11, h₂(k) = 1 + (k mod 10). Key 25: h₁ = 3, h₂ = 6.

| i | 3 + 6i | mod 11 |
|---|---|---|
| 0 | 3 | 3 |
| 1 | 9 | 9 |
| 2 | 15 | 4 |
| 3 | 21 | 10 |
| 4 | 27 | 5 |

### Worked example: a quadratic probe sequence
m = 11, home slot 5, probe i at (5 + i²) mod 11: 5, 6, 9, 14 mod 11 = **3**, 21 mod 11 = **10**. Forgetting the "mod 11" (writing 14) is the most common slip.

## 10.3 Worked Example: Linear Probing
Table size 10, h(k) = k mod 10. Insert 23, 43, 13, 27.
- 23 → slot 3. 43 → 3 taken → slot 4. 13 → 3, 4 taken → slot 5. 27 → slot 7.

Trace with probe counts:

| Key | Home | Slots tried | Placed | Probes |
|---|---|---|---|---|
| 23 | 3 | 3 | 3 | 1 |
| 43 | 3 | 3, 4 | 4 | 2 |
| 13 | 3 | 3, 4, 5 | 5 | 3 |
| 27 | 7 | 7 | 7 | 1 |

- A successful search for each key costs the same probes as its insert: (1 + 2 + 3 + 1) / 4 = **1.75** on average.
- An unsuccessful search for 33 (home 3) checks slots 3, 4, 5, 6 and stops at the empty slot 6: **4 probes**. Notice that 27 did not collide with anybody, yet the cluster 3-5 already makes any key with home 3 expensive.

### The code (C++)
```cpp
// Linear probing insert; -1 marks an empty slot. Returns probes used.
int insertLP(vector<int>& t, int key) {
    int m = t.size(), i = key % m, probes = 1;
    while (t[i] != -1) {          // slot taken: try the next one
        i = (i + 1) % m;          // wrap around at the end
        probes++;
    }
    t[i] = key;
    return probes;
}
```
The loop assumes at least one free slot. On a full table it would loop forever, which is one more reason to rehash before α reaches 1.

### Deleting in open addressing: tombstones
If you simply empty a slot, later searches stop there and miss keys stored further along the same path. So a deleted slot is marked **DELETED** (a tombstone): searches skip over it, inserts may reuse it. Tombstones still make searches longer, so for an **unsuccessful** search the effective load is (live keys + tombstones) / m. Example: m = 100 with 40 live keys and 35 tombstones behaves like α = 0.75 (about 4 probes), not α = 0.4 (about 1.67). A rebuild (rehash) clears them.

## 10.4 Comparison of Dictionary Structures

| Structure | Search | Insert | Delete | Ordered? |
|---|---|---|---|---|
| Unsorted array | O(n) | O(1) | O(n) | No |
| Sorted array | O(log n) | O(n) | O(n) | Yes |
| Balanced BST | O(log n) | O(log n) | O(log n) | Yes |
| Hash table (avg) | O(1) | O(1) | O(1) | No |
| Binary heap | O(n) | O(log n) | O(log n) (min/max) | Partial |

### Why a hash table cannot answer "next bigger key"
A good hash function scatters neighbouring keys (41 and 42) to unrelated slots on purpose. So questions about **order** (minimum, successor, all keys between 40 and 60) force a scan of the whole table: O(n + m). A balanced BST answers a successor query in O(log n) and a range query in O(log n + k), where k is the number of keys reported.

## 10.5 Exam Tips
- Linear probing → primary clustering.
- Hashing average O(1), worst O(n).
- Chaining: α may exceed 1; cost Θ(1 + α). Open addressing: α < 1; unsuccessful ≈ 1/(1 − α).
- Birthday bound: collisions appear after about √m keys, long before the table is full.
- Universal hashing: the O(1 + α) bound holds for **every** key set, in expectation over the random choice of h.
- Doubling a table costs O(n) once, but O(1) amortised per insert.

## 10.6 How Soon Do Collisions Appear? The Birthday Bound
With 23 people in a room, the chance that two share a birthday is already about 50.7%, even though there are 365 days. Hashing behaves the same way.

### Why
n keys form n(n − 1)/2 pairs. Under uniform hashing each pair collides with probability 1/m. So the **expected number of colliding pairs** is n(n − 1) / (2m). This reaches about 1 when n ≈ √(2m). The probability of **at least one** collision is about 1 − e^(−n(n−1)/(2m)), which equals ½ when

n ≈ √(2 m ln 2) ≈ 1.18 √m.

### Worked examples
| m (slots or hash values) | Keys for about a 50% chance of a collision |
|---|---|
| 365 | about 23 |
| 1,000,000 | about 1,177 |
| 2³² (32-bit hash) | about 77,000 |
| 2⁶⁴ (64-bit hash) | about 5.1 × 10⁹ |

**Step-by-step:** m = 10,000 slots, n = 100 keys.
1. Pairs = 100 × 99 / 2 = 4,950.
2. Expected colliding pairs = 4,950 / 10,000 = 0.495.
3. P(at least one collision) ≈ 1 − e^(−0.495) ≈ 0.39.

So with the table only 1% full, there is still about a 39% chance of a collision. **Lesson:** collision handling is not optional, even at a tiny load factor.

To double the number of keys before a likely collision you must multiply m by **4**, because the threshold grows like √m.

## 10.7 Universal Hashing: Beating the Adversary
Any fixed h has a bad input: at least |U|/m keys share one slot, and someone who knows h can send exactly those keys. Then every operation is O(n), and n inserts with duplicate checks cost 0 + 1 + … + (n − 1) = n(n − 1)/2 comparisons, which is Θ(n²).

### The fix
Pick h **at random from a family H** when the table is created, and keep it for the life of the table. H is **universal** if, for any two different keys x and y,

Pr[h(x) = h(y)] ≤ 1/m (probability over the random choice of h).

- The randomness is in the **choice of the function**, not in the keys. The same key always maps to the same slot while the table lives.
- Result: for **any** set of n keys (even one chosen by an attacker who knows H but not the chosen h), the expected number of other keys sharing x's slot is at most (n − 1)/m < α, so expected search cost is O(1 + α).

### A standard universal family (Carter and Wegman)
Choose a prime p bigger than every key. For a in {1, …, p − 1} and b in {0, …, p − 1}:

h_ab(k) = ((a·k + b) mod p) mod m.

There are p(p − 1) functions in the family. a = 0 is not allowed, because then every key maps to b mod m (all collide).

**Worked example:** p = 17, a = 3, b = 4, m = 6.

| k | 3k + 4 | mod 17 | mod 6 |
|---|---|---|---|
| 8 | 28 | 11 | 5 |
| 2 | 10 | 10 | 4 |
| 14 | 46 | 12 | 0 |

### Analogy: the exam paper set
If a teacher uses the same paper every year, students can learn the answers in advance. If the teacher picks one of many papers at random on the exam day, no preparation can target the paper. Universal hashing is the random exam paper; the attacker is the student who memorised last year's answers.

### Perfect hashing (static keys)
For a fixed set of n keys, a two-level scheme (FKS) gives **O(1) worst-case** search: hash into n buckets, then give a bucket with n_j keys its own second-level table of n_j² slots, chosen universally. With n_j² slots the expected number of collisions is C(n_j, 2)/n_j² < ½, so a collision-free function is found after a couple of tries, and the total expected space is still O(n).

## 10.8 Rehashing and Its Cost
When α passes a threshold, allocate a bigger table (usually 2m) and **re-insert every key** with the new size (the slot of each key changes because h depends on m).

### Why doubling gives O(1) amortised
One resize of a table with n keys costs Θ(n). But resizes are rare: if you double each time, the copies before reaching n keys are about n/2 + n/4 + n/8 + … < n. So n inserts cost at most about n (normal inserts) + n (copies) = O(n) in total, which is **O(1) amortised** per insert.

### Worked example: counting moves
Start with m = 8, double just before an insert that would go over capacity (α would exceed 1, chaining). Insert 33 keys.

| Insert number | Before | Action | Keys moved |
|---|---|---|---|
| 9th | 8 keys, m = 8 | grow to 16 | 8 |
| 17th | 16 keys, m = 16 | grow to 32 | 16 |
| 33rd | 32 keys, m = 32 | grow to 64 | 32 |

Total moves = 8 + 16 + 32 = **56**, final m = **64**. 56 moves for 33 keys: under 2 per key.

### Growing by a constant is a trap
If the table grows by a fixed +100 slots each time, a resize happens every 100 inserts and costs the current n. Total copies ≈ 100 + 200 + … + n ≈ n²/200 = Θ(n²), so each insert costs **Θ(n) amortised**. Any constant **factor** c > 1 (1.5, 2, 3) works; total copies are about n/(c − 1).

### Shrinking without thrashing
If you halve when α drops below ½ and double when it passes 1, a user who alternately inserts and deletes right at the boundary forces a full rebuild on every operation: Θ(n) each. The fix is a gap: double at α = 1, **halve at α = ¼**. After any resize the table is half full, so Θ(m) cheap operations must happen before the next resize.

### Avoiding the pause: incremental rehashing
A single resize of 10 million keys makes one insert very slow. Some systems keep both tables and move a few buckets on every operation until the old table is empty. The total work is the same; only the worst single operation gets cheaper.

## 10.9 Choosing a Hash Function and Table Size
- **Division method:** h(k) = k mod m. Avoid m = 2^p (it keeps only the low p bits). Example: keys 5, 10, 15, …, 50 with m = 10 use only slots 0 and 5; with prime m = 11 they use 10 different slots.
- **Multiplication method:** h(k) = ⌊m · frac(k·A)⌋ with 0 < A < 1 (Knuth suggests A ≈ 0.618034). Here m may be a power of 2. Example: k = 123, m = 100: 123 × 0.618034 = 76.018182, fractional part 0.018182, times 100 = 1.8, floor gives **slot 1**.
- **Sizing for a target:** to store 3,000 keys with α ≤ 0.6, you need m ≥ 3,000 / 0.6 = 5,000; the next prime is 5,003.
- **Sizing for a probe budget:** to keep unsuccessful searches under 3 probes (uniform hashing), 1/(1 − α) ≤ 3 gives α ≤ 2/3.

### Worked example: expected empty slots
Throw n keys into m slots uniformly. A given slot stays empty with probability (1 − 1/m)^n ≈ e^(−n/m). With n = m = 1000, about 1000/e ≈ **368 slots are empty**, even though α = 1. That is why some chains are long while others are empty.

## 10.10 Common Mistakes to Avoid
1. **Mixing up α for the two methods:** α > 1 is fine for chaining but impossible for open addressing.
2. **Using 1/(1 − α) for a successful search:** that is the unsuccessful formula. Successful searches are cheaper.
3. **Using uniform-hashing numbers for linear probing:** at α = 0.9 linear probing expects about 50 probes for a miss, not 10.
4. **Forgetting "mod m" in a probe sequence:** (5 + 3²) is slot 14 only before wrapping; in a size-11 table it is slot 3.
5. **Thinking a low load factor means no collisions:** the birthday bound says collisions start after about √m keys.
6. **Thinking universal hashing picks a new random function for each key:** it picks one function per table and keeps it.
7. **Counting a single rehash as the cost of every insert:** one resize is Θ(n), but amortised it is O(1) when the size grows by a factor.
8. **Simply emptying a slot on delete in open addressing:** later searches stop early and miss keys; use a tombstone.
9. **Saying hash tables are always O(1):** that is the average with a good hash and bounded α. The worst case is O(n).
10. **Using a hash table for range or order queries:** it scatters keys; use a balanced BST.

## 10.11 Check Yourself (answers below)
1. A chaining table has m = 40 slots and n = 100 keys. What is α, and about how many list nodes does an unsuccessful search check on average?
2. Under uniform hashing with α = 0.8, about how many probes does an unsuccessful search take? And under linear probing?
3. m = 9, h(k) = k mod 9, linear probing. Insert 18, 27, 10, 36. Where does 36 go and how many probes did it take?
4. About how many random keys give a 50% chance of a collision in a table of 1,000,000 slots?
5. Why must a in h_ab(k) = ((a·k + b) mod p) mod m never be 0?
6. A table starts at m = 4 and doubles before an insert that would make n exceed m. How many keys are moved in total while inserting 17 keys?

**Answers:**

1. α = 100 / 40 = 2.5. An unsuccessful search walks the whole list: about 2.5 nodes (total cost Θ(1 + α) = about 3.5 steps including the hash).
2. Uniform hashing: 1 / (1 − 0.8) = 5 probes. Linear probing: ½ (1 + 1/0.04) = 13 probes.
3. 18 → slot 0; 27 → 0 full → slot 1; 10 → home 1 full → slot 2; 36 → home 0, then 1, 2 full → slot 3, after 4 probes.
4. √(2 × 10⁶ × ln 2) ≈ 1,177 keys.
5. With a = 0 every key maps to b mod m, so all keys collide in one slot.
6. Resizes before the 5th (move 4), 9th (move 8) and 17th (move 16) inserts: 4 + 8 + 16 = 28 keys moved.

## 10.12 Quick Revision Box
- α = n / m. Chaining: α can exceed 1, search Θ(1 + α) (unsuccessful 1 + α, successful about 1 + α/2).
- Open addressing (uniform hashing): unsuccessful ≈ 1/(1 − α), successful ≈ (1/α) ln(1/(1 − α)). Needs α < 1.
- Linear probing: unsuccessful ≈ ½(1 + 1/(1 − α)²); primary clustering (cluster of length L grows with probability (L + 1)/m).
- Quadratic probing: secondary clustering; m prime and α ≤ ½ guarantees a free slot.
- Double hashing: step h₂(k) ≠ 0 and coprime with m; about m² probe sequences; closest to uniform.
- Average O(1), worst O(n). Fixed h can always be attacked; universal hashing gives Pr[collision] ≤ 1/m for any two keys.
- h_ab(k) = ((a·k + b) mod p) mod m, a ≠ 0, p prime > keys; family size p(p − 1).
- Birthday bound: 50% collision chance near 1.18 √m keys; expected colliding pairs n(n − 1)/(2m).
- Rehash by doubling: Θ(n) once, O(1) amortised; growing by a constant gives Θ(n) amortised. Shrink at α = ¼, not ½.
- Delete in open addressing with tombstones; they count towards the load for misses.
- No order: use a balanced BST for range, min, max, successor.

---

# 11. Graph Algorithms and Shortest Paths

## 11.1 The Big Idea
A **graph** is a set of **vertices** (places, people, tasks) joined by **edges** (roads, friendships, "must come before" rules). V is the number of vertices and E the number of edges. An edge may have a direction (u → v) and a **weight** (a length, a cost, a time).

Almost every graph question in the exam asks one of three things:
1. **How do I store the graph?** (matrix or lists)
2. **How do I visit every vertex?** (BFS or DFS)
3. **What is the cheapest route?** (BFS, Dijkstra, Bellman Ford, DAG shortest path, Floyd Warshall)

### Real-life analogy: a city map
Junctions are vertices and roads are edges. A one-way street is a directed edge. The road length is the weight. "Find me the quickest way to the hospital" is a shortest path question, and "Which areas can an ambulance reach at all?" is a traversal question.

### Why does it work like this?
All the shortest path algorithms in this chapter share one tiny operation, **relaxation**: "Is going through u a better way to reach v than the best way I know?" They differ only in **the order** in which they relax edges:
- **BFS** needs no relaxation; with equal weights, the first time you reach a vertex is the best time.
- **Dijkstra** relaxes the edges of the closest unfinished vertex first (greedy).
- **Bellman Ford** relaxes every edge again and again (V − 1 rounds) until nothing can improve (dynamic programming).
- **DAG shortest path** relaxes in topological order, so one sweep is enough.
- **Floyd Warshall** allows one more "via" vertex each round, for every pair at once.

## 11.2 Representation

| | Adjacency matrix | Adjacency list |
|---|---|---|
| Space | **Θ(V²)** | **Θ(V + E)** |
| Check edge (u, v) | O(1) | O(degree) |
| List neighbours | O(V) | O(degree) |
| Best for | **Dense** graphs | **Sparse** graphs |

Handshake lemma: Σ degrees = **2E** (undirected). Max edges: V(V − 1)/2 (undirected simple), V(V − 1) (directed).

### Why the costs are what they are
- A matrix keeps one cell for **every possible pair**, whether the edge exists or not. That is V × V cells, so Θ(V²) space, and one cell look-up answers "is there an edge?" in O(1).
- To list the neighbours of u with a matrix you must test the whole row u: V cells, even if u has only 2 neighbours.
- A list keeps only the edges that exist. Each undirected edge appears in two lists (once at each end), which is exactly why Σ degrees = 2E.

### Worked example: the same graph both ways
Undirected edges: A-B, A-C, B-D, C-D, D-E.

Adjacency matrix (1 = edge):

| | A | B | C | D | E |
|---|---|---|---|---|---|
| A | 0 | 1 | 1 | 0 | 0 |
| B | 1 | 0 | 0 | 1 | 0 |
| C | 1 | 0 | 0 | 1 | 0 |
| D | 0 | 1 | 1 | 0 | 1 |
| E | 0 | 0 | 0 | 1 | 0 |

Adjacency lists:
- A: B, C
- B: A, D
- C: A, D
- D: B, C, E
- E: D

Degrees: 2 + 2 + 2 + 3 + 1 = 10 = 2 × 5 edges. The matrix has 25 cells; the lists hold only 10 entries.

### How big does it get?
A road map with V = 100,000 junctions and E = 250,000 roads:
- Matrix: 100,000² = 10¹⁰ cells (about 10 GB even at 1 byte per cell). Impossible.
- Lists: about 100,000 + 2 × 250,000 = 600,000 entries. Easy.

Real road and social networks are **sparse** (E is close to V, far from V²), so lists are the normal choice.

### Code (C++): building adjacency lists
```cpp
int n = 5;                                   // vertices 0..4
vector<vector<int>> adj(n);
auto addEdge = [&](int u, int v) {           // undirected edge
    adj[u].push_back(v);
    adj[v].push_back(u);                     // leave this out for a directed edge
};
// For weights: vector<vector<pair<int,int>>> adj(n);  adj[u].push_back({v, w});
```

## 11.3 Traversals

### BFS (queue)
- Visits by **levels**. Finds **shortest paths in unweighted** graphs (fewest edges).
- Time **O(V + E)** with adjacency lists.

#### Why BFS gives the fewest edges
The queue is first in, first out. All vertices at distance 1 enter the queue before any vertex at distance 2, all of those before distance 3, and so on. So the first time BFS reaches a vertex, it has used the fewest possible edges.

#### Analogy: ripples in a pond
Drop a stone at the source. The ripple reaches everything 1 metre away, then 2 metres, then 3. BFS spreads out the same way, one ring (level) at a time.

#### The code (C++)
```cpp
vector<int> bfs(const vector<vector<int>>& adj, int s) {
    vector<int> dist(adj.size(), -1);        // -1 means "not reached yet"
    queue<int> q;
    dist[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u])
            if (dist[v] == -1) {             // mark when PUSHED, so no vertex enters twice
                dist[v] = dist[u] + 1;
                q.push(v);
            }
    }
    return dist;
}
```
Each vertex enters the queue once (O(V)) and each list entry is read once (O(E)), so the time is O(V + E). With a matrix, each vertex scans a whole row, so BFS becomes O(V²).

#### Worked example: BFS trace
Graph from 11.2 (A-B, A-C, B-D, C-D, D-E), start A, neighbours in alphabetical order.

| Step | Take out | New vertices found | Queue after | dist |
|---|---|---|---|---|
| 0 | | | A | A = 0 |
| 1 | A | B, C | B, C | B = 1, C = 1 |
| 2 | B | D | C, D | D = 2 |
| 3 | C | (D already found) | D | |
| 4 | D | E | E | E = 3 |
| 5 | E | | (empty) | |

Visit order: A, B, C, D, E. Shortest path to E has 3 edges (A-B-D-E).

### DFS (stack / recursion)
- Goes deep first. Time **O(V + E)**.
- Uses: **cycle detection**, **topological sort**, **connected components**, **strongly connected components** (Kosaraju / Tarjan), articulation points, bridges.
- Edge types in a directed DFS: tree, **back** (means a cycle), forward, cross.

#### Analogy: exploring a maze with a ball of string
Walk down one corridor as far as you can. At a dead end, follow the string back to the last junction with an unexplored corridor and try that. The string is the recursion stack.

#### The code (C++)
```cpp
vector<vector<int>> adj;
vector<int> disc, fin;                       // discovery and finish times, start at 0
int timer = 0;
void dfs(int u) {
    disc[u] = ++timer;                       // u is now "open" (on the stack)
    for (int v : adj[u])
        if (disc[v] == 0) dfs(v);
    fin[u] = ++timer;                        // u is now "closed"
}
```

#### Worked example: DFS with times
Same graph, start A, neighbours in alphabetical order.

| Event | Vertex | Time |
|---|---|---|
| discover | A | 1 |
| discover | B (from A) | 2 |
| discover | D (from B) | 3 |
| discover | C (from D; its neighbours A and D are already found) | 4 |
| finish | C | 5 |
| discover | E (from D) | 6 |
| finish | E | 7 |
| finish | D | 8 |
| finish | B | 9 |
| finish | A | 10 |

Visit order: A, B, D, C, E (BFS gave A, B, C, D, E). Every interval [discover, finish] is either nested inside another or completely separate, like brackets: A [1, 10] contains B [2, 9], which contains D [3, 8].

#### Reading the edge types (directed graph)
When DFS at u looks at an edge u → v:

| v is ... | Edge type | Meaning |
|---|---|---|
| not yet discovered | **tree** | DFS goes to v through this edge |
| open (on the stack, an ancestor of u) | **back** | u can reach its ancestor: **a cycle** |
| finished, and a descendant of u | **forward** | a shortcut down the tree |
| finished, not a descendant | **cross** | goes to an earlier branch |

Example: directed edges A→B, B→C, C→A. DFS from A opens A, B, C. At C, the edge C→A finds A still open, so it is a back edge, and A→B→C→A is a cycle.

### Topological sort
A linear ordering of a **DAG** (directed acyclic graph) such that for every edge u → v, u comes before v.
- Methods: DFS (order by decreasing finish time) or **Kahn's algorithm** (repeatedly remove a node with in degree 0). O(V + E).
- Exists **only if** the graph has no directed cycle.
- Example: course prerequisites (PF → OOP → DS → AOA).

#### Why it needs a DAG
If A → B → C → A, then A must come before B, B before C, and C before A. No line-up can do that, so a cycle makes topological order impossible.

#### Analogy: getting dressed
Socks before shoes, shirt before tie. Any order that respects every "before" rule is fine, so there are usually **several** valid topological orders.

#### Worked example: Kahn's algorithm
Courses: PF → OOP, PF → DS, OOP → DS, DS → AOA, Maths → AOA. Ready vertices are taken in alphabetical order.

| Step | In degrees (PF, Maths, OOP, DS, AOA) | Ready | Take |
|---|---|---|---|
| start | 0, 0, 1, 2, 2 | Maths, PF | Maths |
| 1 | AOA drops to 1 | PF | PF |
| 2 | OOP drops to 0, DS to 1 | OOP | OOP |
| 3 | DS drops to 0 | DS | DS |
| 4 | AOA drops to 0 | AOA | AOA |

Order: Maths, PF, OOP, DS, AOA. If the queue empties before every vertex is taken, the leftover vertices sit on a cycle.

#### The code (C++): Kahn's algorithm
```cpp
vector<int> kahn(const vector<vector<int>>& adj) {
    int n = adj.size();
    vector<int> indeg(n, 0), order;
    for (int u = 0; u < n; u++) for (int v : adj[u]) indeg[v]++;
    queue<int> q;
    for (int v = 0; v < n; v++) if (indeg[v] == 0) q.push(v);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return order;                 // order.size() < n means the graph has a cycle
}
```

#### The DFS method on the same graph
Run DFS (starting vertices in the order Maths, PF, OOP, DS, AOA) and write each vertex down when it **finishes**: AOA, Maths, DS, OOP, PF. Reverse it: **PF, OOP, DS, Maths, AOA**. Also valid. A vertex finishes only after everything it points to has finished, so reversing finish order puts every u before its v.

## 11.4 Shortest Paths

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

Start with d[source] = 0 and every other d = ∞. Relaxing can only **lower** a d value, and a d value is never below the true distance. Note the strict <: an equally long route does not replace the old one. The parent links let you rebuild the path backwards (target → its parent → ... → source).

```cpp
if (d[u] != INF && d[u] + w < d[v]) {        // the INF check stops overflow in C++/Java
    d[v] = d[u] + w;
    parent[v] = u;
}
```

### Dijkstra worked example
Edges: S→A 4, S→B 1, B→A 2, A→C 1, B→C 5.
1. d: S 0, A ∞, B ∞, C ∞. Take S. Relax: A = 4, B = 1.
2. Take B (1). Relax: A = min(4, 1+2) = **3**, C = 1 + 5 = 6.
3. Take A (3). Relax: C = min(6, 3 + 1) = **4**.
4. Take C (4).
Final: **S 0, B 1, A 3, C 4**. Path to C: S → B → A → C.

The same run as a table (the taken vertex is final from then on):

| Step | Take | d[S] | d[A] | d[B] | d[C] |
|---|---|---|---|---|---|
| 0 | | 0 | ∞ | ∞ | ∞ |
| 1 | S | **0** | 4 | 1 | ∞ |
| 2 | B | | 3 | **1** | 6 |
| 3 | A | | **3** | | 4 |
| 4 | C | | | | **4** |

#### Why the greedy choice is safe (when no edge is negative)
Suppose B has the smallest d among unfinished vertices. Any other route to B must leave the finished set through some unfinished vertex X with d[X] ≥ d[B], and then add more edges, which (being ≥ 0) can only add length. So no later route can beat d[B], and B can be finalised.

#### Analogy: water flowing through pipes
Pour water in at S. It reaches the nearest junction first, then the next nearest, and so on. The moment water reaches a junction, that time is the shortest travel time there.

#### The code (C++, binary heap)
```cpp
typedef pair<int,int> P;                     // (distance, vertex)
vector<int> dijkstra(const vector<vector<pair<int,int>>>& adj, int s) {
    vector<int> d(adj.size(), INT_MAX);
    priority_queue<P, vector<P>, greater<P>> pq;   // min-heap
    d[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [du, u] = pq.top(); pq.pop();
        if (du > d[u]) continue;             // stale entry: u was already improved
        for (auto [v, w] : adj[u])
            if (du + w < d[v]) {
                d[v] = du + w;
                pq.push({d[v], v});          // push again instead of "decrease key"
            }
    }
    return d;
}
```
Each successful relaxation pushes one entry (at most E pushes), and each push or pop costs O(log V), giving O((V + E) log V). The array version instead scans all V vertices to find the minimum, V times: O(V²), which is better only for dense graphs (E close to V²).

### Why Dijkstra fails with negative edges
Once a node is finalised, Dijkstra assumes no shorter path can appear later. A negative edge discovered afterwards can break that.

Example: S→A 2, S→B 3, B→A −2. Dijkstra takes S, then A (2), and A is final. Then it takes B (3); the edge B→A would give 3 − 2 = 1, but A is already finished. Dijkstra reports d[A] = 2; the true answer is 1.

### Bellman Ford
Relax **every edge V − 1 times**. If any edge can still be relaxed on the V-th pass → **negative cycle** exists.

#### Why V − 1 passes are enough
A shortest path (with no negative cycle) never repeats a vertex, so it has at most V − 1 edges. After pass 1, every shortest path that uses 1 edge is correct; after pass 2, every one with 2 edges; after pass k, every one with up to k edges. So after V − 1 passes, all are correct.

#### Worked example
Vertices S, A, B, C. Edges relaxed in this order each pass: S→A 4, S→B 5, A→C 2, B→A −3.

| After pass | d[S] | d[A] | d[B] | d[C] | What happened |
|---|---|---|---|---|---|
| start | 0 | ∞ | ∞ | ∞ | |
| 1 | 0 | 2 | 5 | 6 | A = 4, B = 5, C = 4 + 2 = 6, then A = 5 − 3 = 2 |
| 2 | 0 | 2 | 5 | 4 | C = 2 + 2 = 4 |
| 3 | 0 | 2 | 5 | 4 | no change, so we could stop early |

Now add the edge C→B −4. The loop B→A→C→B weighs −3 + 2 − 4 = −5, so every trip round it gets cheaper. After V − 1 = 3 passes, some edge on the loop can still be relaxed, and the V-th pass reports a **negative cycle**. (Only cycles reachable from the source are found this way.)

#### The code (C++)
```cpp
struct Edge { int u, v, w; };
bool bellmanFord(int n, const vector<Edge>& edges, int s, vector<int>& d) {
    d.assign(n, INT_MAX);
    d[s] = 0;
    for (int i = 1; i <= n - 1; i++)         // V - 1 passes
        for (auto e : edges)
            if (d[e.u] != INT_MAX && d[e.u] + e.w < d[e.v])
                d[e.v] = d[e.u] + e.w;
    for (auto e : edges)                     // the V-th pass: only a check
        if (d[e.u] != INT_MAX && d[e.u] + e.w < d[e.v])
            return false;                    // negative cycle reachable from s
    return true;
}
```
V − 1 passes over E edges: O(VE). Example: V = 1,000 and E = 5,000 gives about 5 million relaxations.

#### Analogy: news spreading through a village
Each day (pass) every person tells their neighbours the cheapest price they have heard. After enough days, the best price has reached everyone. If prices keep falling forever, someone is running a trick (a negative cycle).

### DAG shortest path
Process the vertices in topological order and relax each one's out-edges once. When u is processed, every edge into u has already been relaxed, so d[u] is final. Negative edges are fine, because a DAG has no cycles at all.

Worked example (vertices in topological order R, S, T, X, Y, Z; source S): edges R→S 5, R→T 3, S→T 2, S→X 6, T→X 7, T→Y 4, X→Y −1, X→Z 1, Y→Z −2.
- R: d[R] = ∞, skip.
- S: T = 2, X = 6.
- T: X = min(6, 2 + 7) = 6, Y = 2 + 4 = 6.
- X: Y = min(6, 6 − 1) = 5, Z = 6 + 1 = 7.
- Y: Z = min(7, 5 − 2) = 3.
- Final: S 0, T 2, X 6, Y 5, Z 3 (R unreachable). One sweep, O(V + E).

The same sweep with max instead of min gives the **longest** path in a DAG, used for project scheduling (the **critical path**).

### Floyd Warshall
d[i][j] starts as the edge weight (0 on the diagonal, ∞ if no edge). Then for k = 1 to V: d[i][j] = min(d[i][j], d[i][k] + d[k][j]). After round k, d[i][j] is the shortest path that may pass only through vertices 1..k.

```cpp
for (int k = 0; k < n; k++)                  // k MUST be the outer loop
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j])
                d[i][j] = d[i][k] + d[k][j];
// afterwards, d[i][i] < 0 means vertex i lies on a negative cycle
```
Three nested loops of V: O(V³). For V = 100 that is 1,000,000 updates.

#### Worked example
Edges: 1→2 4, 1→3 7, 2→3 1, 3→1 2.

| Pair | Start | After k = 1 | After k = 2 | After k = 3 |
|---|---|---|---|---|
| 1→3 | 7 | 7 | **5** (1→2→3) | 5 |
| 2→1 | ∞ | ∞ | ∞ | **3** (2→3→1) |
| 3→2 | ∞ | **6** (3→1→2) | 6 | 6 |

All other entries keep their starting values (1→2 = 4, 2→3 = 1, 3→1 = 2).

#### Analogy: adding transfer airports one at a time
First you may change planes only at airport 1, then at airports 1 or 2, then at any of 1, 2, 3. Each round, every pair of cities checks whether the newly allowed airport gives a cheaper connection.

### Johnson's algorithm (all pairs, sparse, negative edges)
Run Bellman Ford once from a new vertex joined to every vertex by 0-weight edges, giving h(v). Re-weight each edge as w'(u, v) = w(u, v) + h(u) − h(v), which is never negative. Then run Dijkstra from every vertex. Every path from s to t changes by the same amount, h(s) − h(t), so the shortest paths stay the same.

### Which one costs less? (worked estimates)
- Sparse graph, V = 10,000, E = 20,000, one source: Dijkstra with an array V² = 10⁸; with a heap (V + E) log V ≈ 30,000 × 13.3 ≈ 400,000. Heap wins.
- Dense graph, V = 5,000, E ≈ 12,500,000: array 25 million; heap about 12.5 million × 12.3 ≈ 150 million. Array wins.
- All pairs, V = 400, E = 1,600, no negative edges: Floyd Warshall 64 million; Dijkstra from every vertex ≈ 400 × 2,000 × 8.6 ≈ 7 million.

## 11.5 Other Graph Problems
- **Maximum flow:** Ford Fulkerson / Edmonds Karp (O(VE²)); **max flow = min cut**.
- **Bipartite check:** 2-colour with BFS; a graph is bipartite iff it has **no odd cycle**.
- **Euler path/circuit:** uses every **edge** once; circuit exists iff all vertices have even degree (connected graph). Easy (polynomial).
- **Hamiltonian path/circuit:** visits every **vertex** once. **NP complete**.

### Maximum flow, worked example
Pipes with capacities S→A 10, S→B 5, A→B 15, A→T 4, B→T 9. A **cut** splits the vertices into a side with S and a side with T; its capacity is the sum of the edges going from the S side to the T side.

| S side | Edges crossing | Capacity |
|---|---|---|
| {S} | S→A, S→B | 15 |
| {S, A} | S→B, A→B, A→T | 24 |
| {S, B} | S→A, B→T | 19 |
| {S, A, B} | A→T, B→T | **13** |

The smallest cut is 13, so the maximum flow is 13. Ford Fulkerson keeps finding a path with spare capacity (an **augmenting path**) and pushes as much as it can along it; Edmonds Karp picks each path with BFS (fewest edges), which gives O(VE²).

Analogy: the flow through a set of water pipes is limited by the narrowest "waist" you could cut across the system.

### Bipartite, worked example
Colour the start vertex 0 and give every neighbour the other colour (BFS). If an edge ever joins two vertices of the same colour, the graph is not bipartite. A square A-B-C-D-A colours fine (0, 1, 0, 1). A triangle cannot: A = 0, B = 1, C = 1, but B-C joins two 1s. Real use: putting exams into two time slots so that clashing exams never share a slot.

### Euler versus Hamiltonian
- Degrees 2, 4, 2, 2, 2 (connected): all even, so an **Euler circuit** exists.
- Degrees 2, 4, 3, 3, 2: exactly two odd vertices, so an **Euler path** exists from one odd vertex to the other, but no circuit.
- To make a connected graph with 6 odd vertices have an Euler circuit, add 3 edges (each new edge makes two odd vertices even).
- Hamiltonian: there is no simple degree test. A courier visiting 9 shops from a depot and returning has 9!/2 = 181,440 different tours to compare by brute force, and the number explodes as shops are added.

Analogy: a snow plough clearing every street once is an Euler problem (easy); a tourist visiting every landmark once is a Hamiltonian problem (hard).

## 11.6 Choosing the Right Algorithm

| Situation | Use | Why |
|---|---|---|
| Fewest moves in a maze, fewest flights, friends of friends | BFS | unweighted, O(V + E) |
| Every edge has the same weight c | BFS, then multiply by c | fewest edges = shortest |
| Road lengths or travel times, one start | Dijkstra | non-negative weights |
| Some negative weights, or must detect a negative cycle | Bellman Ford | handles negatives, V-th pass check |
| Task schedule, prerequisites, any weights | DAG shortest/longest path | one sweep in topological order |
| Distance table between all cities, V small (a few hundred) | Floyd Warshall | simple, O(V³) |
| All pairs, large sparse graph, negative edges | Johnson's | V Dijkstra runs after re-weighting |
| Order tasks with prerequisites | Topological sort | DAG only |
| Two groups with no edge inside a group | BFS 2-colouring | bipartite iff no odd cycle |

## 11.7 Common Mistakes to Avoid
1. **Using BFS on weighted edges:** BFS counts edges, so it picks a one-edge 10 km road over a three-edge 5 km route.
2. **Using Dijkstra with negative edges:** a finalised vertex may later get a shorter path. Use Bellman Ford (or a DAG sweep on a DAG).
3. **Marking BFS vertices visited when they are taken out, not when they are put in:** the same vertex can enter the queue several times.
4. **Fixing a Dijkstra distance the first time a vertex is reached:** it is safe to fix only when the vertex has the smallest distance in the queue.
5. **Forgetting the stale-entry check** (`if (du > d[u]) continue;`) in the heap version: old, larger entries get processed again.
6. **Adding to infinity in C++ or Java:** INT_MAX + w overflows. Check `d[u] != INF` before adding (Python's float('inf') is safe).
7. **Thinking edge order does not matter in Bellman Ford:** it does not change the final answer, but a lucky order finishes in fewer passes.
8. **Putting k in an inner loop of Floyd Warshall:** k must be the outermost loop.
9. **Running topological sort on a graph with a cycle:** no valid order exists; Kahn's algorithm outputs fewer than V vertices.
10. **Confusing the shortest-path tree with the minimum spanning tree:** Dijkstra's tree minimises each distance from the source; an MST minimises the total edge weight. They can differ.
11. **Adding a constant to every edge to "remove" negative weights:** it penalises paths with more edges and can change the shortest path. (Multiplying every weight by a positive number is safe.)
12. **Mixing up Euler and Hamiltonian:** Euler = every edge (easy); Hamiltonian = every vertex (NP complete).

## 11.8 Exam Tips
- Unweighted shortest path → **BFS**.
- Negative weights → **Bellman Ford**; negative cycle detection on the V-th pass.
- All pairs → **Floyd Warshall O(V³)**.
- Topological sort only for **DAGs**.
- Sparse graph → adjacency **list**.
- When the stem gives a tie-breaking rule or neighbour order, follow it exactly; BFS, DFS and Kahn orders depend on it.
- For a trace question, write a small table of d values after each step; it prevents most slips.
- Max flow questions: list the cuts and take the smallest; it equals the max flow.

## 11.9 Check Yourself (answers below)
1. Undirected edges A-B, A-D, B-C, D-C, C-E. Neighbours in alphabetical order. What is the BFS order from A, and how many edges are on the shortest path to E?
2. Directed edges X→Y, X→Z, Z→Y, W→Z. Kahn's algorithm takes ready vertices in alphabetical order. What order does it produce?
3. Directed edges S→A 5, S→B 2, B→A 1, A→C 3, B→C 7. Run Dijkstra from S. In what order are the vertices finalised, and what are the final distances?
4. A graph has 6 vertices. How many Bellman Ford passes are needed, and what does a change in one extra pass mean?
5. A graph with V = 5,000 is stored as an adjacency matrix with 1 byte per cell. How much memory does it need?
6. Why can Floyd Warshall handle negative edges but not negative cycles?

**Answers:**

1. A, B, D, C, E. E is 3 edges away (A-B-C-E or A-D-C-E).
2. W, X, Z, Y. Start: W and X ready. Take W (Z drops to 1), take X (Y drops to 1, Z to 0), take Z (Y drops to 0), take Y.
3. S, B, A, C. d: S 0, B 2, A 3 (through B), C 6 (A + 3 = 6, which beats B + 7 = 9).
4. 5 passes (V − 1). If a 6th pass still lowers some d, a negative cycle is reachable from the source.
5. 5,000 × 5,000 = 25,000,000 bytes, about 25 MB.
6. With a negative cycle, going round it again always makes the path shorter, so no shortest path exists. Floyd Warshall still runs, but d[i][i] becomes negative for vertices on the cycle, which is how you detect it.

## 11.10 Quick Revision Box
- Matrix: Θ(V²) space, O(1) edge check, O(V) to list neighbours; dense graphs. Lists: Θ(V + E), O(degree); sparse graphs. Σ degrees = 2E. Max edges V(V − 1)/2 undirected, V(V − 1) directed.
- BFS: queue, levels, fewest edges, O(V + E). DFS: stack/recursion, O(V + E); cycles (back edge), topological sort, components, SCCs (Kosaraju/Tarjan), articulation points, bridges.
- Topological sort: DAG only; reverse DFS finish order or Kahn (remove in-degree 0); O(V + E); usually many valid orders.
- Relax: if d[u] + w < d[v], set d[v] = d[u] + w and parent[v] = u (strict <).
- Dijkstra: greedy, no negative edges, O((V + E) log V) heap, O(V²) array.
- Bellman Ford: DP, V − 1 passes, O(VE); a change on the V-th pass means a reachable negative cycle.
- DAG shortest path: relax in topological order, negatives allowed, O(V + E); max instead of min gives the critical path.
- Floyd Warshall: all pairs, k outermost, O(V³); negative d[i][i] means a negative cycle. Johnson's: all pairs on sparse graphs, re-weight then V Dijkstras, O(VE log V).
- Max flow = min cut; Edmonds Karp O(VE²). Bipartite iff no odd cycle (BFS 2-colouring).
- Euler (every edge): all degrees even for a circuit, exactly two odd for a path; polynomial. Hamiltonian (every vertex): NP complete.

---

# 12. Minimum Spanning Trees

## 12.1 The Big Idea
A **spanning tree** of a connected undirected graph connects all V vertices with exactly **V − 1** edges and no cycles. A **minimum spanning tree (MST)** has the smallest total edge weight.

In plain words: you must keep enough edges so that every vertex can reach every other vertex, but not one edge more. Among all ways of doing that, the MST is the cheapest.

### Real-life analogy: laying fibre cable between cities
Connect every city in Punjab with fibre using the least total cable. You do not need a direct link between every pair, just a connected network with no wasteful loops.

### Why exactly V − 1 edges?
Start with V cities and no cable: there are V separate pieces. Each new cable that joins two **different** pieces turns them into one, so the number of pieces drops by 1. To get from V pieces down to 1 piece you need exactly V − 1 such cables.

A cable that joins two cities that are **already** connected does not reduce the number of pieces. It only makes a loop (a cycle), and a loop is wasted money. So a spanning tree has:
- **at least** V − 1 edges (otherwise some city is cut off), and
- **at most** V − 1 edges (otherwise there is a loop).

| Graph | V | Edges in any spanning tree | If the graph has E = 15 edges, edges left out |
|---|---|---|---|
| 5 cities | 5 | 4 | 11 |
| 9 cities | 9 | 8 | 7 |
| 12 cities | 12 | 11 | 4 |

### Two facts that follow
- **Add** any edge to a spanning tree and you create **exactly one** cycle.
- **Remove** any edge from a spanning tree and it falls into **two** pieces.

Both facts are used in almost every MST proof and in every "what happens if an edge weight changes?" question.

## 12.2 Key Properties
- **Cut property:** the lightest edge crossing any cut belongs to some MST.
- **Cycle property:** the heaviest edge in any cycle is not in any MST (if unique).
- If all edge weights are **distinct**, the MST is **unique**.

A **cut** is any way of splitting the vertices into two groups S and V − S. An edge **crosses** the cut if one end is in S and the other end is outside S.

### Why does the cut property work?
Any spanning tree must use **at least one** edge across the cut, otherwise the two groups are not connected. Suppose some tree T uses a heavier crossing edge f instead of the lightest crossing edge e. Add e to T: this makes one cycle, and that cycle must cross the cut a second time, through some edge f of T. Swap f out and keep e. The result is still a spanning tree, and it is no heavier, because e is the lightest crossing edge. So some MST contains e.

### Why does the cycle property work?
Let f be the unique heaviest edge on a cycle. If a tree used f, remove f: the tree splits into two pieces. The rest of the cycle still links those two pieces, so one of its edges crosses between them. That edge is lighter than f, so putting it in gives a lighter spanning tree. A tree that uses f can always be improved, so f is in no MST.

### Analogy: the cheapest bridge
Picture two islands (the two sides of a cut). You must build at least one bridge between them. Whatever else you build, building the **cheapest** bridge is never a mistake. And if three roads form a triangle, the **most expensive** road of the triangle is never needed, because the other two already join its ends.

### Worked example: using the cut property
Edges: A-B 1, A-C 7, B-C 5, B-D 8, C-D 2, D-E 3, A-E 6. Take S = {A, B}.

| Edge | Crosses S? | Weight |
|---|---|---|
| A-B | no (both in S) | 1 |
| A-C | yes | 7 |
| B-C | yes | **5** (lightest crossing) |
| B-D | yes | 8 |
| C-D | no | 2 |
| D-E | no | 3 |
| A-E | yes | 6 |

So B-C 5 is in the MST. (Kruskal agrees: A-B 1, C-D 2, D-E 3, B-C 5, total 11.)

### Worked example: using the cycle property
Edges X-Y 4, Y-Z 9, X-Z 6 form a triangle. The heaviest is Y-Z 9, so Y-Z is in no MST. You can cross it off without looking at the rest of the graph.

**Careful:** the cycle property talks about the heaviest edge **of a cycle**, not the heaviest edge **of the whole graph**. In A-B 2, B-C 3, A-C 4, C-D 10, the edge C-D 10 is the heaviest in the graph but it is the **only** way to reach D (a bridge). It is on no cycle, so it is in every spanning tree. The MST is A-B, B-C, C-D with weight 15.

### Why distinct weights give a unique MST, and ties may not
With all weights different, every greedy choice is forced, so only one tree can come out. With ties there may be several MSTs, all with the **same total**. Example: a square A-B 1, B-C 1, C-D 1, D-A 1. Dropping any one of the 4 edges leaves a spanning tree of weight 3, so there are **4** different MSTs.

The reverse is not true: a graph can have tied weights and still a unique MST (for example, a graph that is already a tree).

## 12.3 Kruskal's Algorithm (greedy, edge based)
1. Sort all edges by weight.
2. Take the next lightest edge if it **does not form a cycle** (checked with **union find / disjoint set**).
3. Stop after V − 1 edges.
- Time **O(E log E)** = O(E log V). Best for **sparse** graphs.

### Why is Kruskal correct?
When Kruskal accepts edge (u, v), u and v are in different pieces. Look at the cut "u's piece versus everything else". Every lighter edge was already looked at, and none of them crosses this cut (each was either accepted, joining things inside pieces, or rejected because its ends were already together). So (u, v) is the lightest edge crossing that cut, and the cut property says it is safe. This works for **any** order of tied edges.

### Why O(E log E), and why is that the same as O(E log V)?
- Sorting E edges costs O(E log E). This is the main cost.
- The union-find work is about 2E finds and V − 1 unions, each nearly O(1) (see below).
- A simple graph has E ≤ V², so log E ≤ 2 log V. Constants disappear in big-O, so O(E log E) = O(E log V).
- If the edges are **already sorted**, only the union-find part is left: O(E α(V)), nearly linear.

### Union-find (disjoint set) in one minute
Each piece of the forest is a set. Each set has one **root** (representative).
- **find(x)** follows parent links from x up to the root.
- **union(a, b)** links the root of one set under the root of the other.
- Kruskal's test: if find(u) == find(v), the edge (u, v) would close a cycle, so reject it. Otherwise accept it and call union(u, v).

Two tricks keep the trees flat:
- **Union by rank (or size):** hang the shorter tree under the taller one, so heights stay about log V.
- **Path compression:** during find, point every node on the path straight at the root.

With both, each operation costs O(α(V)), the inverse Ackermann function, which is at most 4 for any real input. Without them, unions like (0,1), (1,2), (2,3), ... can build a chain, and find on the bottom node walks V − 1 links.

### Worked example: path compression on a chain
parent = [0, 0, 1, 2, 3, 4] is the chain 5 → 4 → 3 → 2 → 1 → 0. Call find(4):

| Step | x | parent[x] before | parent[x] after |
|---|---|---|---|
| find root | 4 → 3 → 2 → 1 → 0 | | root = 0 |
| compress | 4 | 3 | 0 |
| compress | 3 | 2 | 0 |
| compress | 2 | 1 | 0 |
| stop | 1 | 0 | 0 (already the root) |

Result: [0, 0, 0, 0, 0, 4]. Vertex 5 was **not** on the path from 4, so it still points to 4.

### Kruskal in C++ (union by rank and path compression)
```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

vector<int> parent, rnk;

int find(int x) {                       // root of x's set, with path compression
    if (parent[x] != x) parent[x] = find(parent[x]);
    return parent[x];
}

bool unite(int a, int b) {              // false if a and b were already joined
    a = find(a); b = find(b);
    if (a == b) return false;
    if (rnk[a] < rnk[b]) swap(a, b);    // union by rank: short tree under tall tree
    parent[b] = a;
    if (rnk[a] == rnk[b]) rnk[a]++;
    return true;
}

int main() {
    int n = 5;                          // A=0, B=1, C=2, D=3, E=4
    vector<vector<int>> edges = {       // {weight, u, v}
        {1,0,1}, {4,1,2}, {3,0,2}, {2,2,3}, {5,1,3}, {7,3,4}, {6,2,4}};
    sort(edges.begin(), edges.end());   // lightest first
    parent.resize(n); rnk.assign(n, 0);
    for (int i = 0; i < n; i++) parent[i] = i;
    int total = 0, used = 0;
    for (auto &e : edges) {
        if (used == n - 1) break;       // a tree has V - 1 edges
        if (unite(e[1], e[2])) {
            total += e[0]; used++;
            cout << char('A' + e[1]) << "-" << char('A' + e[2]) << " " << e[0] << "\n";
        }
    }
    cout << "MST weight = " << total << "\n";
}
```
Output (the worked example of 12.5): `A-B 1`, `C-D 2`, `A-C 3`, `C-E 6`, `MST weight = 12`.

Note: the stopping test must count **accepted** edges. A loop like `for (i = 0; i < n - 1; i++)` over the sorted list only **examines** n − 1 edges; if one of them is rejected, the tree is left incomplete.

## 12.4 Prim's Algorithm (greedy, vertex based)
1. Start from any vertex.
2. Repeatedly add the **cheapest edge** connecting the tree to a vertex **not yet in the tree**.
- Time **O(E log V)** with a binary heap; **O(V²)** with an adjacency matrix (good for **dense** graphs).

### Why is Prim correct?
At every step, take the cut "vertices in the tree versus vertices outside". Prim adds the lightest edge crossing exactly this cut, so by the cut property the edge is safe. With distinct weights Prim returns the same tree whatever the start vertex; only the order of adding changes.

### The key array
For each vertex v outside the tree, **key[v] = weight of the cheapest single edge from v to any tree vertex**. After vertex u joins the tree, for each neighbour v outside:

key[v] = min(key[v], w(u, v))

### Prim versus Dijkstra: one line apart
| | Prim | Dijkstra |
|---|---|---|
| What key / dist means | cheapest single edge to the tree | total length of best path from the source |
| Update after u joins | key[v] = min(key[v], **w(u, v)**) | dist[v] = min(dist[v], **dist[u] + w(u, v)**) |
| Result | minimum spanning tree | shortest-path tree from one source |

If you write dist[u] + w by mistake, your "Prim" becomes Dijkstra and returns a shortest-path tree, which is usually heavier than the MST.

### Analogy: a growing village
Prim is like a village that grows one house at a time. Each day it connects the one new house that is cheapest to reach from **any** house already in the village. It never builds a road far away that does not touch the village.

### Prim in C++ (array version, O(V²))
```cpp
#include <iostream>
using namespace std;

int main() {
    const int n = 5, INF = 1000000;     // A=0, B=1, C=2, D=3, E=4; 0 = no edge
    int g[n][n] = {{0, 1, 3, 0, 0},
                   {1, 0, 4, 5, 0},
                   {3, 4, 0, 2, 6},
                   {0, 5, 2, 0, 7},
                   {0, 0, 6, 7, 0}};
    int key[n], from[n];
    bool inTree[n] = {false};
    for (int i = 0; i < n; i++) { key[i] = INF; from[i] = -1; }
    key[0] = 0;                         // start at A
    int total = 0;
    for (int k = 0; k < n; k++) {
        int u = -1;                     // outside vertex with the smallest key
        for (int v = 0; v < n; v++)
            if (!inTree[v] && (u == -1 || key[v] < key[u])) u = v;
        inTree[u] = true;
        total += key[u];
        if (from[u] != -1) cout << char('A' + from[u]) << "-" << char('A' + u) << " " << key[u] << "\n";
        for (int v = 0; v < n; v++)     // Prim: key = edge weight (NOT key[u] + weight)
            if (g[u][v] && !inTree[v] && g[u][v] < key[v]) { key[v] = g[u][v]; from[v] = u; }
    }
    cout << "MST weight = " << total << "\n";
}
```
Output: `A-B 1`, `A-C 3`, `C-D 2`, `C-E 6`, `MST weight = 12`. The outer loop runs V times and each pass scans V entries twice, so the time is O(V²) no matter how many edges there are.

### Why the heap version is O(E log V)
Each vertex is removed from the heap once (V removals) and each edge can cause one key decrease (up to E updates). Each heap operation costs O(log V), so the total is O((V + E) log V) = O(E log V) for a connected graph. With a Fibonacci heap it drops to O(E + V log V).

**Trap:** using a binary heap on a dense graph stored as a matrix gives O(V² log V), which is **worse** than the plain O(V²) array version.

## 12.5 Worked Example
Vertices A, B, C, D, E. Edges: A-B 1, B-C 4, A-C 3, C-D 2, B-D 5, D-E 7, C-E 6.

**Kruskal:** sorted: A-B 1, C-D 2, A-C 3, B-C 4, B-D 5, C-E 6, D-E 7.
- A-B 1 ✓, C-D 2 ✓, A-C 3 ✓, B-C 4 ✗ (cycle A-B-C), B-D 5 ✗ (cycle), C-E 6 ✓ → 4 edges = V − 1, stop.
- **MST weight = 1 + 2 + 3 + 6 = 12.**

**Prim from A:** A-B 1 → A-C 3 → C-D 2 → C-E 6. Same total, **12**.

### Kruskal traced with the union-find sets
| Edge | find of the two ends | Decision | Sets after |
|---|---|---|---|
| A-B 1 | different | accept | {A,B} {C} {D} {E} |
| C-D 2 | different | accept | {A,B} {C,D} {E} |
| A-C 3 | different | accept | {A,B,C,D} {E} |
| B-C 4 | same | reject (cycle A-B-C) | unchanged |
| B-D 5 | same | reject (cycle B-A-C-D) | unchanged |
| C-E 6 | different | accept | {A,B,C,D,E} |
| D-E 7 | | never examined (already V − 1 = 4 edges) | |

Kruskal examined 6 edges: 4 accepted and 2 rejected.

### Prim traced with the key table (start at A, ∞ = not reachable yet)
| Step | Vertex added | key[B] | key[C] | key[D] | key[E] |
|---|---|---|---|---|---|
| start | A | 1 | 3 | ∞ | ∞ |
| 1 | B (key 1) | – | min(3, 4) = 3 | 5 | ∞ |
| 2 | C (key 3) | – | – | min(5, 2) = 2 | 6 |
| 3 | D (key 2) | – | – | – | min(6, 7) = 6 |
| 4 | E (key 6) | – | – | – | – |

Total of the keys added: 1 + 3 + 2 + 6 = 12. Notice that Prim adds A-C 3 before C-D 2, even though C-D is lighter: C-D does not touch the tree until C has joined.

### Is the MST path a shortest path? Not in general
In this tree the path from B to D is B-A-C-D = 1 + 3 + 2 = 6, but the direct edge B-D is 5. The MST minimises the **total** of all its edges, not each path inside it.

## 12.6 Choosing Between Kruskal and Prim
| Situation | Better choice | Rough steps |
|---|---|---|
| Dense: V = 1,000, almost every pair joined (E ≈ 499,500), adjacency matrix | Prim, array version O(V²) | V² = 1 million vs Kruskal E log E ≈ 9.5 million |
| Sparse: V = 1,000, E = 3,000, adjacency list | Kruskal O(E log E) or heap Prim O(E log V) | about 35,000 or 30,000 vs array Prim 1 million |
| Edges already sorted | Kruskal | O(E α(V)), nearly linear |
| Graph is disconnected | Kruskal | gives a spanning forest; Prim only spans the start vertex's part |
| All edge weights equal | plain BFS or DFS | every spanning tree is an MST, O(V + E) |

**Do not** test Kruskal's cycles with a DFS over the tree for every edge: that costs O(V) per edge, O(E × V) in total. With V = 1,000 and E = 10,000 that is 10 million steps instead of about 133,000.

## 12.7 Useful Variations (often asked as applied questions)
- **Spanning forest:** a graph with c separate parts has a minimum spanning forest with **V − c** edges (12 vertices, 3 parts → 9 edges).
- **Maximum spanning tree:** run Kruskal on edges sorted **heaviest first**.
- **Changing all weights the same way:** adding a constant to every edge, or applying any increasing function to positive weights (×3, squaring), keeps the sorted order, so the MST **edges** stay the same. The total changes: adding 10 to every edge adds 10 × (V − 1).
- **A non-tree edge gets cheaper:** add it to the tree, find the cycle it forms, and drop the heaviest edge on that cycle (if the new edge is lighter than that edge).
- **A tree edge gets more expensive:** remove it, look at the cut it separates, and use the lightest edge across that cut.
- **Minimax (bottleneck) path:** the path between two vertices in an MST has the smallest possible largest edge among all paths between them.
- **Clustering:** to split points into k clusters, delete the k − 1 heaviest MST edges. The gap between the closest clusters is the lightest of the deleted edges.
- **Boruvka's algorithm:** each round, every component picks its cheapest outgoing edge; the number of components at least halves each round.
- **Reverse-delete:** go through edges heaviest first and delete each one whose removal keeps the graph connected. What is left is an MST.
- **Directed graphs:** Prim and Kruskal do not apply. The directed version (minimum arborescence) needs the Chu-Liu/Edmonds algorithm.

### Worked example: a tree edge gets more expensive
Edges: A-B 4, A-F 2, B-C 6, B-F 5, C-D 3, C-F 1, D-E 2, E-F 4, D-F 5. Kruskal (ties in listed order) accepts C-F 1, A-F 2, D-E 2, C-D 3, A-B 4: weight 12.

Now raise C-D from 3 to 9.
1. Remove C-D from the tree. It splits into {D, E} and {A, B, C, F}.
2. Edges across this cut: C-D 9, E-F 4, D-F 5. The lightest is E-F 4.
3. New tree: C-F, A-F, D-E, A-B, E-F. Weight 12 − 3 + 4 = **13**.

### Worked example: Boruvka, round by round
Edges: A-B 1, B-C 5, C-D 2, D-E 6, E-F 3, F-A 7, B-E 4, A-D 8.

| Round | Each component's cheapest outgoing edge | Components after |
|---|---|---|
| 1 | A, B pick A-B 1; C, D pick C-D 2; E, F pick E-F 3 | {A,B} {C,D} {E,F} |
| 2 | {A,B} picks B-E 4; {C,D} picks B-C 5; {E,F} picks B-E 4 | one component |

MST weight 1 + 2 + 3 + 4 + 5 = 15.

## 12.8 Exam Tips
- MST has exactly **V − 1 edges**.
- Kruskal uses **union find**; Prim uses a **priority queue**.
- Both are **greedy** and both are optimal.
- MST ≠ shortest path tree. The MST minimises **total** weight, not the distance from one source.
- When an exam lists tied weights, read the stated tie-breaking rule before tracing; the **total** never depends on it, but the edge list or vertex order can.

## 12.9 Common Mistakes to Avoid
- **Starting Prim with the globally cheapest edge.** Prim's first edge must touch the start vertex. Taking the lightest edge overall is Kruskal's first step.
- **Writing key[u] + w in Prim.** That is Dijkstra's update and gives a shortest-path tree.
- **Counting examined edges instead of accepted edges** when deciding to stop Kruskal.
- **Thinking the heaviest edge of the graph is never in an MST.** Only the heaviest edge of a **cycle** is excluded; a heavy bridge is always in.
- **Assuming the V − 1 lightest edges form the MST.** Some of them may close a cycle and be rejected. Only the two lightest edges are guaranteed (with distinct weights).
- **Using the MST for shortest routes.** Paths inside an MST can be much longer than the shortest path.
- **Forgetting that ties can give several MSTs.** Different tie-breaking can change the edges, but never the total.
- **Running Prim on a disconnected graph and expecting a forest.** Prim stops when nothing leaves its tree; Kruskal gives the forest.
- **Mixing up the costs:** Kruskal O(E log E); Prim O(E log V) with a binary heap, O(V²) with an array, O(E + V log V) with a Fibonacci heap.

## 12.10 Check Yourself (answers below)
1. A connected graph has 10 vertices and 18 edges. How many edges does its MST have, and how many edges are left out?
2. Run Kruskal on A-B 2, A-C 5, B-C 3, B-D 6, C-D 4, D-E 1. Which edges are accepted, in order, and what is the MST weight?
3. Run Prim on the same graph starting at E. In what order do the vertices join?
4. In the graph of question 2, take the cut {A} versus all other vertices. Which edge must be in the MST, and why?
5. After vertex u joins the tree, Prim updates key[v] = min(key[v], w(u, v)). What does Dijkstra write instead?
6. parent = [0, 0, 1, 2] is the chain 3 → 2 → 1 → 0. What is the parent array after find(3) with full path compression?

**Answers:**

1. 10 − 1 = 9 edges in the MST; 18 − 9 = 9 edges left out.
2. D-E 1, A-B 2, B-C 3, C-D 4; that is 4 = V − 1 edges, so Kruskal stops. Weight 1 + 2 + 3 + 4 = 10.
3. E, D (edge 1), C (D-C 4), B (C-B 3), A (B-A 2). Total 10, the same tree as Kruskal.
4. A-B 2. The edges crossing the cut are A-B 2 and A-C 5, and the lightest crossing edge is in the MST (cut property).
5. dist[v] = min(dist[v], dist[u] + w(u, v)), a path total instead of a single edge weight.
6. [0, 0, 0, 0]: vertices 3, 2 and 1 all point straight to the root 0 (1 already did).

## 12.11 Quick Revision Box
- Spanning tree: all V vertices, V − 1 edges, no cycle. MST: the spanning tree of least total weight.
- Add an edge to a tree → exactly one cycle. Remove an edge → two pieces.
- Cut property: lightest crossing edge is in some MST (in every MST if unique). Cycle property: unique heaviest edge of a cycle is in no MST.
- Distinct weights → unique MST. Ties → maybe several MSTs, all with the same total.
- Kruskal: sort edges, accept if find(u) ≠ find(v), stop at V − 1 accepted. O(E log E) = O(E log V). Sparse graphs.
- Union-find with union by rank + path compression: nearly O(1) per operation (inverse Ackermann).
- Prim: grow from a start vertex, key[v] = cheapest edge to the tree. O(E log V) heap, O(V²) array (dense graphs).
- Prim key update uses w(u, v); Dijkstra uses dist[u] + w(u, v).
- Disconnected graph: Kruskal gives a spanning forest with V − c edges; Prim spans only one part.
- Max spanning tree: Kruskal heaviest first. Same order-preserving change to all weights → same MST edges.
- MST ≠ shortest-path tree. MST paths are minimax (bottleneck) paths.
- Directed graphs need a minimum arborescence algorithm (Chu-Liu/Edmonds), not Prim or Kruskal.

---

# 13. String Matching

## 13.1 The Big Idea
Find all occurrences of a **pattern P** (length m) in a **text T** (length n).

### Real-life analogy: Ctrl+F in a long PDF
You want every place the word "deadlock" appears in a 500 page book, as fast as possible.

### The words you need
- A **shift** s is a starting position in the text (0-based). The **window** at shift s is T[s .. s + m − 1].
- A **valid shift** is a shift where the window equals P exactly. String matching means: report every valid shift.
- The legal shifts are s = 0, 1, …, **n − m**, so there are **n − m + 1** of them. (A pattern of length 3 cannot start at the last two text positions.)
- Occurrences **may overlap**: "AA" occurs **4** times in "AAAAA" (shifts 0, 1, 2, 3).

> **How to study this chapter:** for every table below, cover the answer column and work it out on paper. NSCT questions ask you to build a prefix table, count comparisons, roll a hash or compute a Boyer-Moore shift by hand.

### Why are there so many algorithms?
They all answer the same question, but they spend effort in different places:
- **Naive** spends nothing up front and pays at every shift.
- **KMP** and the **finite automaton** study the **pattern** first, so they never re-read the text.
- **Rabin-Karp** turns each window into a **number** so most windows are rejected with one comparison.
- **Boyer-Moore** studies the pattern so it can **skip** large parts of the text.
- **Suffix trees / arrays** study the **text** once, so that many different patterns can be searched quickly.

## 13.2 Algorithms

| Algorithm | Preprocessing | Matching | Key idea |
|---|---|---|---|
| **Naive** | none | **O((n − m + 1)·m)** worst | Try every shift |
| **Rabin Karp** | O(m) | Average **O(n + m)**, worst O(nm) | Compare **rolling hashes**; verify on hash match (spurious hits) |
| **KMP** (Knuth Morris Pratt) | O(m) (prefix / failure function) | **O(n)** | Never move backwards in the text; reuse matched prefix |
| **Boyer Moore** | O(m + alphabet) | Often **sub linear** in practice | Compare right to left; bad character and good suffix rules |
| Finite automaton | O(m·\|Σ\|) | O(n) | Build a DFA for the pattern |
| Suffix tree / array | O(n) / O(n log n) | O(m) per query | Index the text for many queries |

(For a suffix **array** a query is a binary search over the sorted suffixes, about O(m log n); a suffix **tree** gives O(m).)

### Which one fits? (scenario guide)
| Situation | Best fit | Why |
|---|---|---|
| One quick search, tiny inputs | Naive | No preprocessing; simple code |
| Text arrives as a stream and cannot be re-read | KMP or finite automaton | They only move forward in the text |
| Long pattern, large alphabet (English), text in memory | Boyer-Moore | Big jumps; reads only part of the text |
| Many patterns of the **same length** (plagiarism phrases) | Rabin-Karp with a set of hashes | One rolling pass checks all patterns |
| Fixed text, thousands of different queries (genome, search index) | Suffix tree / array | Build once, each query is about O(m) or O(m log n) |

## 13.3 Worked Example: Naive
T = "AABAACAADAABAABA", P = "AABA". Matches at shifts **0, 9, 12**.
Worst case: T = "AAAA…A" (n), P = "AAA…AB" (m) → about (n − m + 1)·m comparisons.

### How the naive method works
For each shift s, compare P[0], P[1], … with T[s], T[s + 1], … from left to right. Stop at the first mismatch, then move to s + 1.

```cpp
// C++: naive string matching, prints every valid shift
void naiveMatch(const string& T, const string& P) {
    int n = T.size(), m = P.size();
    for (int s = 0; s <= n - m; s++) {
        int j = 0;
        while (j < m && T[s + j] == P[j]) j++;   // compare left to right
        if (j == m) cout << s << " ";             // all m characters matched
    }
}
```

### Trace: counting comparisons for the example
Every character comparison counts, including the one that fails.

| Shift s | Window | Comparisons | Result |
|---|---|---|---|
| 0 | AABA | 4 | match |
| 1 | ABAA | 2 (A = A, B ≠ A) | |
| 2 | BAAC | 1 | |
| 3 | AACA | 3 (fails at C) | |
| 4 | ACAA | 2 | |
| 5 | CAAD | 1 | |
| 6 | AADA | 3 | |
| 7 | ADAA | 2 | |
| 8 | DAAB | 1 | |
| 9 | AABA | 4 | match |
| 10 | ABAA | 2 | |
| 11 | BAAB | 1 | |
| 12 | AABA | 4 | match |

Total = **30** comparisons over n − m + 1 = 13 shifts.

### Best case and worst case, worked out
- **Worst case:** T = "AAAAAAAA" (n = 8), P = "AAAB" (m = 4). Each of the 5 shifts matches AAA and fails on the 4th character: 5 × 4 = **20** comparisons. In general (n − m + 1)·m. With m = n/2 this is about n²/4, which is Θ(n²).
- **Best case:** the first pattern letter never appears in the text. Every shift costs 1 comparison: n − m + 1 in total. For n = 20 and m = 5 that is **16**.

### Why is the naive method slow?
After a mismatch it **forgets everything** it just learned and moves back in the text to s + 1. With T = "AAAA…" and P = "AAAB" it compares the same A's again and again. Every faster algorithm below is a way of not throwing that knowledge away.

## 13.4 Worked Example: KMP prefix function (π / LPS array)
π[i] = length of the longest proper prefix of P[0..i] that is also a suffix.

P = "ABABCABAB"

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| P[i] | A | B | A | B | C | A | B | A | B |
| π[i] | 0 | 0 | 1 | 2 | 0 | 1 | 2 | 3 | 4 |

Another: P = "AAAA" → π = [0, 1, 2, 3].

### What "proper prefix that is also a suffix" means
Take "ABAB". Its proper prefixes (shorter than the whole string) are A, AB, ABA. Its suffixes are B, AB, BAB, ABAB. The longest string on **both** lists is **AB**, so π = 2 at that position. Such a string is called a **border**.

- "ABA" is a prefix but not a suffix (the string ends in B).
- "ABAB" is the whole string, which is not a *proper* prefix. That is why **π[0] is always 0**.
- If all characters are different, e.g. P = "ABCD", then π = [0, 0, 0, 0].

### Why does KMP need this table?
Suppose KMP has matched "ABAB" and the next pattern character C fails. The last two text characters read were "AB", and "AB" is also the **start** of the pattern. So KMP can carry on as if it had already matched 2 characters: it sets **j = π[3] = 2** and compares the same text character with P[2]. It never moves back in the text.

### Analogy: re-using your place in a song
You are singing along to "la la la LA" and slip on the last note. You do not restart the whole song. You notice the last "la la" you sang is also how the song begins, so you continue from there.

### Building π step by step
Keep k = length of the current border. For each new character P[i]:
1. While k > 0 and P[i] ≠ P[k], fall back: k = π[k − 1].
2. If P[i] = P[k], extend: k = k + 1.
3. Store π[i] = k.

```cpp
// C++: prefix (failure) function, O(m)
vector<int> prefixFunction(const string& P) {
    int m = P.size();
    vector<int> pi(m, 0);
    int k = 0;
    for (int i = 1; i < m; i++) {
        while (k > 0 && P[i] != P[k]) k = pi[k - 1];  // fall back (must be while, not if)
        if (P[i] == P[k]) k++;                        // extend the border
        pi[i] = k;
    }
    return pi;
}
```

**Trace for P = "ABACABAB"**

| i | P[i] | k before | What happens | π[i] |
|---|---|---|---|---|
| 1 | B | 0 | B ≠ A | 0 |
| 2 | A | 0 | A = P[0] → k = 1 | 1 |
| 3 | C | 1 | C ≠ P[1] = B → k = π[0] = 0; C ≠ A | 0 |
| 4 | A | 0 | A = P[0] → k = 1 | 1 |
| 5 | B | 1 | B = P[1] → k = 2 | 2 |
| 6 | A | 2 | A = P[2] → k = 3 | 3 |
| 7 | B | 3 | B ≠ P[3] = C → k = π[2] = 1; B = P[1] → k = 2 | 2 |

π = 0 0 1 0 1 2 3 2. Row 7 is the one exams love: fall back **first**, then try to extend.

More tables to practise: "AABAAB" → 0 1 0 1 2 3; "AABAACAABAA" → 0 1 0 1 2 0 1 2 3 4 5; "ABCABD" → 0 0 0 1 2 0.

### KMP matching
```cpp
// C++: KMP search, prints every valid shift, O(n) after O(m) preprocessing
void kmpSearch(const string& T, const string& P) {
    vector<int> pi = prefixFunction(P);
    int n = T.size(), m = P.size(), j = 0;          // j = characters matched so far
    for (int i = 0; i < n; i++) {                   // i only moves forward
        while (j > 0 && T[i] != P[j]) j = pi[j - 1];
        if (T[i] == P[j]) j++;
        if (j == m) {                               // full match ends at i
            cout << i - m + 1 << " ";
            j = pi[m - 1];                          // keep the border: finds overlaps
        }
    }
}
```

**Trace: T = "ABABABCA", P = "ABABC" (π = 0 0 1 2 0)**

| i | T[i] | Comparisons | j after |
|---|---|---|---|
| 0 | A | A = P[0] | 1 |
| 1 | B | B = P[1] | 2 |
| 2 | A | A = P[2] | 3 |
| 3 | B | B = P[3] | 4 |
| 4 | A | A ≠ P[4] = C → j = π[3] = 2; A = P[2] | 3 |
| 5 | B | B = P[3] | 4 |
| 6 | C | C = P[4] → match at shift 6 − 4 = **2**, then j = π[4] = 0 | 0 |
| 7 | A | A = P[0] | 1 |

KMP makes **9** comparisons; the naive method makes **12** on the same strings (5 + 1 + 5 + 1). The gap grows quickly on repetitive text: for T = "AAAAAAAAAB" and P = "AAAB", naive needs 28 comparisons but KMP only 16.

### Why is KMP O(n)?
j goes up by at most 1 per text character, so it rises at most n times. Every fallback lowers j by at least 1, and j never goes below 0. So the total number of fallbacks over the **whole** scan is at most n. Matching is O(n), building π is O(m) by the same argument, and the total is **O(n + m)** with O(m) extra space.

### Overlapping matches
After a full match KMP sets j = π[m − 1], not 0. For T = "ABABAB" and P = "ABAB" (π = 0 0 1 2), after the match at shift 0 it keeps j = 2 and finds the second match at shift 2.

**Trick:** compute π of P + "#" + T, where # appears in neither string. Every position where π equals m marks the end of an occurrence. For P = "ABA", T = "ABABA": π("ABA#ABABA") = 0 0 1 0 1 2 3 2 3, and the two 3s are the two matches.

## 13.5 Rabin Karp Hash
Treat the string as a number in base d, modulo a prime q.
- Rolling update: h(next) = (d·(h − T[s]·d^(m−1)) + T[s + m]) mod q, in O(1).
- A hash match may be **spurious**, so characters are compared to confirm.

### Why hashing helps
Comparing two m-character strings costs up to m steps, but comparing two numbers costs 1 step. If each window's number can be updated in O(1), most windows are rejected with a single comparison. Only windows whose hash equals the pattern's hash are checked character by character.

### Analogy: checking parcels by weight
A courier is looking for one particular parcel. Weighing each parcel is quick; opening it is slow. Parcels of the wrong weight are skipped at once. A parcel of the right weight is opened to check, because two different parcels can weigh the same (a **spurious hit**).

### Worked example: computing a hash
Base d = 10, q = 7, digits as values. Hash of "253" = 253 mod 7 = **1** (7 × 36 = 252).
In practice use **Horner's rule** and take mod at every step so numbers stay small:
2 → (2 × 10 + 5) mod 7 = 4 → (4 × 10 + 3) mod 7 = 43 mod 7 = 1.

For letters, use their codes. With ASCII, d = 256 and q = 101: hash("hi") = (104 × 256 + 105) mod 101 = 26729 mod 101 = **65**.

### Worked example: rolling, valid match and spurious hit
T = "9182736", P = "27", d = 10, q = 11. Pattern hash = 27 mod 11 = **5**. Here m = 2, so d^(m−1) mod q = 10.

| Shift | Window | Hash (mod 11) | Equal to 5? | After checking characters |
|---|---|---|---|---|
| 0 | 91 | 3 | no | |
| 1 | 18 | 7 | no | |
| 2 | 82 | 5 | yes | 82 ≠ 27 → **spurious hit** |
| 3 | 27 | 5 | yes | **valid match** |
| 4 | 73 | 7 | no | |
| 5 | 36 | 3 | no | |

Rolling from "91" (hash 3) to "18": (10 × (3 − 9 × 10) + 8) mod 11 = (−870 + 8) mod 11 = −862 mod 11 = **7**, the same as 18 mod 11. ✔

```cpp
// C++: Rabin-Karp on digit strings
void rabinKarp(const string& T, const string& P, int d, int q) {
    int n = T.size(), m = P.size();
    int h = 1;
    for (int i = 0; i < m - 1; i++) h = (h * d) % q;      // h = d^(m-1) mod q
    int p = 0, t = 0;
    for (int i = 0; i < m; i++) {                         // O(m) preprocessing
        p = (d * p + (P[i] - '0')) % q;
        t = (d * t + (T[i] - '0')) % q;
    }
    for (int s = 0; s <= n - m; s++) {
        if (p == t && T.compare(s, m, P) == 0)            // verify on hash match
            cout << s << " ";
        if (s < n - m)                                    // roll in O(1)
            t = ((d * (t - (T[s] - '0') * h) + (T[s + m] - '0')) % q + q) % q;
    }
}
```

**Watch the `+ q`.** In C, C++ and Java, `%` keeps the sign of the left operand, so `(-48) % 11` is `-4`, not 7. Adding q and taking `% q` again gives the correct non-negative value. (Python's `%` already returns a non-negative result for positive q.)

### Running time: why average and worst differ
- Preprocessing: O(m) for the two hashes and h.
- Each of the n − m + 1 windows: O(1) to roll and compare.
- Each hash match: up to m character comparisons.
- With a good large prime q, a random window collides with probability about 1/q, so the expected number of spurious hits is about (n − m + 1)/q. Example: 10,000 windows and q = 1,000 → about 10. Expected total: **O(n + m)**.
- Worst case: every window collides (or a tiny q such as 2 is used), so all n − m + 1 windows are verified: **O((n − m + 1)·m) = O(nm)**.
- Real matches are **never missed**, whatever q is, because equal strings always have equal hashes.

### Why choose a prime q?
A prime modulus spreads the remainders evenly, so fewer different windows land on the same value. A large q also means fewer collisions, as long as d·q still fits in a machine word.

### Strength: many patterns at once
If you search for many patterns of the same length, put all their hashes in a hash set. One rolling pass over the text then checks every pattern at once.

## 13.6 Boyer-Moore
### The idea
Line the pattern up under the text but compare from the **right end** of the pattern. A mismatch near the right tells you about a text character, and that character may let you jump the pattern a long way.

### Analogy: checking a car number plate
You are looking for a plate ending in "…X7". Glance at the last character of each plate first. If it is not 7, you can move straight on without reading the rest.

### Bad-character rule
Let last(c) be the index of the **last** occurrence of character c in P (−1 if c is not in P). If P[j] mismatches text character c:

**shift = max(1, j − last(c))**

- c not in P → shift j + 1 (at the first comparison that is m, the full pattern length).
- c in P to the left of j → line that c up under the text's c.
- c only to the right of j → j − last(c) is negative, so the max(1, …) guard moves by 1.

### Worked example
T = "THIS IS A TEST TEXT", P = "TEXT" (m = 4). last(T) = 3, last(E) = 1, last(X) = 2.

| Shift | Comparison that fails | last(c) | Shift by |
|---|---|---|---|
| 0 | P[3] = T vs 'S' | −1 | 3 − (−1) = 4 |
| 4 | P[3] = T vs ' ' | −1 | 4 |
| 8 | P[3] = T vs 'E' | 1 | 3 − 1 = 2 |
| 10 | T matches, then P[2] = X vs 'S' | −1 | 2 − (−1) = 3 |
| 13 | P[3] = T vs 'E' | 1 | 2 |
| 15 | all four match → **match at shift 15** | | |

Boyer-Moore tries **6** alignments; the naive method would try all 16 shifts from 0 to 15. Another classic: for P = "EXAMPLE" in "HERE IS A SIMPLE EXAMPLE", the first comparison is E against S; S is not in the pattern, so the pattern jumps 7 places.

### Good-suffix rule
If a suffix of P has matched before the mismatch, move P so that another copy of that suffix in P (or the longest prefix of P that is a suffix of it) lines up under the matched text. Example: P = "ABCAB", the suffix "AB" matched and P[2] = C failed. The other "AB" is at P[0..1], so the good-suffix shift is 3. Full Boyer-Moore uses **the larger** of the two shifts: here max(bad character 1, good suffix 3) = 3.

### Horspool's simpler variant
Always shift by a table value for the text character under the **last** pattern position: shift(c) = m − 1 − (last index of c in P[0..m−2]), or m if c is not there. For P = "BARBER": shift(B) = 2, shift(A) = 4, shift(R) = 3, shift(E) = 1, any other letter 6. The final character is left out of the table so the shift is never 0.

### Why is it often sub-linear?
With a long pattern and a large alphabet, most text characters at the right end do not appear in the pattern (or appear far left), so the pattern jumps about m places each time. Then only about n/m text characters are read. On a bad input such as T = "AAAAAAAAAA" and P = "BAAA", the bad-character rule moves by 1 each time and makes 7 × 4 = 28 comparisons, the O(nm) worst case.

## 13.7 Finite Automaton and Suffix Structures
### String-matching automaton
State k means "the last k text characters equal the first k pattern characters". There are **m + 1** states (0 to m); state m is accepting. Each text character causes exactly one transition, so matching is O(n). The table has (m + 1)·|Σ| entries, which is why preprocessing is O(m·|Σ|). For m = 10 over 26 letters: 11 × 26 = 286 entries.

Transition table for P = "ABAB" over {A, B}:

| State | on A | on B |
|---|---|---|
| 0 | 1 | 0 |
| 1 | 1 | 2 |
| 2 | 3 | 0 |
| 3 | 1 | 4 |
| 4 (match) | 3 | 0 |

From state 4 on A the input ends in "…ABABA", whose longest suffix that is a prefix of P is "ABA", so the next state is 3. This is how the automaton finds overlapping matches.

### Suffix tree and suffix array
A suffix array lists the starting positions of all suffixes in sorted order. For "banana": a (5), ana (3), anana (1), banana (0), na (4), nana (2), so the suffix array is **5 3 1 0 4 2**. Every occurrence of a pattern is the prefix of some suffix, and those suffixes sit next to each other in sorted order, so a binary search finds them.

## 13.8 Exam Tips
- KMP worst case **O(n + m)**; naive **O(nm)**.
- Rabin Karp uses **hashing**; spurious hits make the worst case O(nm).
- Boyer Moore scans the pattern **right to left**.
- LPS / failure function is the heart of KMP.
- Number of shifts = **n − m + 1**. If m > n there are no valid shifts.
- State the conventions when you count: 0-based shifts, left-to-right comparison, every failing comparison counts.

## 13.9 Common Mistakes to Avoid
1. **Using n − m shifts:** the count is n − m + 1 (shift 0 is easy to forget).
2. **Counting the whole string as a prefix:** π uses *proper* prefixes, so π[0] = 0 always.
3. **Using `if` instead of `while` when falling back in π:** for P = "AAAAB" the buggy code gives 0 1 2 3 **2** instead of 0 1 2 3 **0**.
4. **Forgetting to extend after falling back:** in "ABACABAB" the last value is 2, not 1.
5. **Resetting j to 0 after a full match:** set j = π[m − 1] or overlapping matches are lost.
6. **Trusting a hash match:** equal hashes can come from different windows; always verify.
7. **Forgetting `+ q` in C/C++/Java:** `%` can return a negative number.
8. **Using d^m instead of d^(m−1):** the leading character of an m-character window has place value d^(m−1).
9. **Using the first occurrence in the bad-character rule:** the rule uses the **last** occurrence of c in P.
10. **Mixing up overlapping and non-overlapping counts:** Python's `"ABABA".count("ABA")` is 1, but ABA occurs twice with overlap.

## 13.10 Check Yourself (answers below)
1. How many shifts does the naive method try for n = 15 and m = 4?
2. Build π for P = "ABACABA".
3. With d = 10 and q = 11, the window "82" and the pattern "27" both hash to 5. What does Rabin-Karp do, and what is the outcome?
4. Boyer-Moore with P = "TEXT": the first comparison, P[3] = 'T', mismatches text character 'E'. What is the bad-character shift?
5. Packets arrive one byte at a time and cannot be stored. Which algorithm fits, and why?
6. Give the worst-case running times of KMP and Rabin-Karp.

**Answers:**

1. 12 (15 − 4 + 1).
2. 0 0 1 0 1 2 3.
3. It compares the two strings character by character; 82 ≠ 27, so it is a spurious hit and no match is reported.
4. last(E) = 1, so the shift is max(1, 3 − 1) = 2.
5. KMP (or the matching automaton), because it only moves forward in the text and keeps just the current state j.
6. KMP: O(n + m). Rabin-Karp: O(nm), when many windows give hash matches.

## 13.11 Quick Revision Box
- Shifts: s = 0 … n − m, so n − m + 1 of them. Overlapping matches count.
- Naive: no preprocessing, worst (n − m + 1)·m comparisons, best n − m + 1.
- KMP: π[i] = longest proper prefix of P[0..i] that is also a suffix. Fall back with j = π[j − 1]; after a match j = π[m − 1]. O(n + m) time, O(m) space; text index never moves back.
- Rabin-Karp: base-d number mod prime q; roll with h = (d(h − T[s]·d^(m−1)) + T[s+m]) mod q; verify every hash match. Average O(n + m), worst O(nm); expected spurious hits about (n − m + 1)/q.
- Boyer-Moore: right-to-left; bad character shift = max(1, j − last(c)); take the larger of bad-character and good-suffix shifts. Often sub-linear; bad-character-only worst case O(nm).
- Finite automaton: m + 1 states, (m + 1)·|Σ| table, O(n) matching.
- Many queries on a fixed text: suffix tree (O(m) per query) or suffix array (O(m log n)).

---

# 14. Complexity Classes: P, NP, NP Complete

## 14.1 The Big Idea
Some problems have fast (polynomial) algorithms. For others, nobody knows one. Complexity theory classifies problems by how hard they are.

Up to now every chapter asked "how fast is **this algorithm**?". This chapter asks a bigger question: "how fast can **any** algorithm for this **problem** ever be?". Sorting has an n log n algorithm. Shortest path has Dijkstra. But for problems like "visit every city exactly once with the cheapest tour", thousands of clever people have tried for more than fifty years and nobody has found a polynomial algorithm, and nobody has proved that none exists either.

> **How to study this chapter:** most NSCT questions here are not about code. They test four things: (1) the exact meaning of P, NP, NP hard and NP complete, (2) the **direction** of a reduction, (3) which look-alike problem is easy and which is hard, and (4) what to do when a problem is hard. Learn the definitions word for word, then practise the worked examples.

### Real-life analogy: a Sudoku
**Checking** a filled Sudoku is quick: look at each row, column and box. **Solving** a big one from scratch may take very long. NP problems are those whose solutions are quick to **check**.

### Why "polynomial" is the line between easy and hard
A polynomial running time is n, n log n, n², n³ and so on. An exponential one is 2ⁿ, n!, and so on. For small inputs both look fine. As n grows, the gap becomes enormous. The table assumes a computer doing 10⁹ steps per second.

| n | n² | n³ | 2ⁿ | Time for 2ⁿ steps |
|---|---|---|---|---|
| 10 | 100 | 1,000 | 1,024 | about 1 microsecond |
| 20 | 400 | 8,000 | 1,048,576 | about 1 millisecond |
| 30 | 900 | 27,000 | about 1.07 × 10⁹ | about 1 second |
| 50 | 2,500 | 125,000 | about 1.13 × 10¹⁵ | about 13 days |
| 100 | 10,000 | 1,000,000 | about 1.27 × 10³⁰ | about 4 × 10¹³ years |

**Why this matters:** a computer 1,000 times faster lets a 2ⁿ algorithm handle only about 10 more items (2¹⁰ ≈ 1,000). The same speed-up lets an n² algorithm handle about 31 times more items (√1000 ≈ 31.6). Faster hardware does not rescue an exponential algorithm. That is why "has a polynomial algorithm" is used as the meaning of **tractable** (practically solvable).

## 14.2 Decision Problems
Complexity classes are defined for **yes / no** questions. "Is there a tour of length ≤ k?" instead of "find the shortest tour".

### Why use yes / no questions?
- A yes / no answer is one bit, so all problems can be compared on the same footing.
- The definitions of NP (a certificate for a "yes") and of reductions ("answers match") only make sense when the answer is yes or no.
- We lose almost nothing: a decision version is **never harder** than its optimisation version, and usually it is not much easier either.

| Optimisation version | Decision version |
|---|---|
| Find the shortest TSP tour | Is there a tour of total cost ≤ k? |
| Find the largest clique | Is there a clique of size ≥ k? |
| Find the smallest vertex cover | Is there a vertex cover of size ≤ k? |
| Find the most valuable knapsack load | Is there a load of weight ≤ W and value ≥ V? |
| Find the fewest colours for a graph | Can the graph be coloured with k colours? |

### Worked example: from a decision answer to the optimum
Suppose a black box answers "Is there a tour of cost ≤ k?" in polynomial time, and all costs are whole numbers. Ten cities, each road costs at most 100, so every tour costs between 0 and 1,000.

Binary search on k:

| Call | Range of possible optimum | Ask k = | Box says | New range |
|---|---|---|---|---|
| 1 | 0 to 1000 | 500 | yes | 0 to 500 |
| 2 | 0 to 500 | 250 | no | 251 to 500 |
| 3 | 251 to 500 | 375 | yes | 251 to 375 |
| ... | ... | ... | ... | ... |

Each call halves the range of 1,001 values, so at most ⌈log₂ 1001⌉ = **10 calls** find the exact optimal cost. The number of calls grows with the number of **bits** in the costs, which is polynomial in the input size. So if the decision version is in P, the optimal **cost** can also be found in polynomial time.

**Direction to remember:** if you can solve the optimisation version, the decision version is free (find the optimum, compare it with k). So the optimisation version is **at least as hard** as the decision version.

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

### Why is P inside NP?
If you can **solve** a problem in polynomial time, you can **check** a "yes" answer in polynomial time too: just ignore the certificate and solve the problem yourself. So every P problem is also an NP problem.

### What does "N" stand for?
**N = non deterministic**, not "non". NP means "**n**on deterministic **p**olynomial time". A non deterministic machine can be imagined as one that **guesses** the right certificate and then checks it. NP does **not** mean "not polynomial". Every problem in P is in NP, so many NP problems are very easy.

### The picture to keep in your head (if P ≠ NP)
```
 +-------------------------------- NP hard ----------------+
 |                                                         |
 |   +----------- NP ----------------+                     |
 |   |                               |                     |
 |   |   +-----+        +--------+   |   Optimisation TSP  |
 |   |   |  P  |        |  NPC   |<--+-- (NP hard only)    |
 |   |   +-----+        +--------+   |   Halting problem   |
 |   |  sorting, MST    SAT, clique  |                     |
 |   +-------------------------------+                     |
 +---------------------------------------------------------+
```
- **NPC = NP ∩ NP hard**: the hardest problems that are still inside NP.
- **NP hard** problems can lie **outside** NP (optimisation problems, undecidable problems).
- If P = NP, the P and NPC boxes would merge with NP. Nobody knows which picture is true.

### What a certificate looks like
A **certificate** (also called a witness) is the evidence for a "yes" answer. The verifier must run in polynomial time in the size of the input.

| Problem (decision) | Certificate | How to verify | Verify time |
|---|---|---|---|
| SAT | A true/false value for each variable | Evaluate every clause | O(formula length) |
| Hamiltonian cycle | An order of the n vertices | Each vertex appears once; each consecutive pair (and last to first) is an edge | O(n) with an adjacency matrix |
| Vertex cover ≤ k | A set of at most k vertices | Every edge has at least one end in the set | O(n + m) |
| Clique ≥ k | A set of k vertices | Every pair of them is an edge | O(k²) |
| Subset sum | The chosen subset | Add the numbers, compare with the target | O(n) |
| Decision TSP ≤ k | A tour | Visits every city once, total cost ≤ k | O(n) |
| k-colouring | A colour for each vertex | No edge has both ends the same colour | O(n + m) |

### Worked example: a verifier in C++
This checks a proposed vertex cover. It never searches; it only checks.
```cpp
// Verifier for VERTEX COVER: is every edge touched by the chosen set?
bool verifyCover(int n, const vector<pair<int,int>>& edges,
                 const vector<int>& cover, int k) {
    if ((int)cover.size() > k) return false;          // too many vertices
    vector<bool> in(n, false);
    for (int v : cover) in[v] = true;                 // O(k)
    for (auto [u, v] : edges)                         // O(m)
        if (!in[u] && !in[v]) return false;           // edge left uncovered
    return true;
}
// square 0-1-2-3-0 plus diagonal 0-2
// verifyCover(4, e, {0, 2}, 2)  -> 1 (true)
// verifyCover(4, e, {1, 3}, 2)  -> 0 (false)
```
Trace for the cover {1, 3}:

| Edge | 1 or 3 at an end? | Result |
|---|---|---|
| 0-1 | yes (1) | covered |
| 1-2 | yes (1) | covered |
| 2-3 | yes (3) | covered |
| 3-0 | yes (3) | covered |
| 0-2 | no | **uncovered → return false** |

The total work is O(n + m). Finding a cover is the hard part (try up to C(n, k) sets); checking one is easy. That gap is exactly what NP is about.

### Worked example: checking a SAT assignment
```cpp
// literal +i means x_i, -i means NOT x_i
bool verifySAT(const vector<vector<int>>& cnf, const vector<bool>& val) {
    for (const auto& clause : cnf) {
        bool sat = false;
        for (int lit : clause) {
            bool x = val[abs(lit)];
            if ((lit > 0 && x) || (lit < 0 && !x)) { sat = true; break; }
        }
        if (!sat) return false;          // one false clause makes the formula false
    }
    return true;
}
// (x1 OR NOT x2) AND (x2 OR x3) AND (NOT x1 OR NOT x3)
```
| Assignment | Clause 1 | Clause 2 | Clause 3 | Formula |
|---|---|---|---|---|
| x1 = T, x2 = T, x3 = F | T | T | T (¬x3) | **true** |
| x1 = T, x2 = F, x3 = T | T | T | F | **false** |

Checking one assignment is linear. Trying all assignments of n variables means up to **2ⁿ** checks: 2³ = 8 here, but 2¹⁰⁰ for 100 variables.

### co-NP in one line
**co-NP** holds problems whose **"no"** answers have short checkable proofs (their complements are in NP). Example: "Is this formula **unsatisfiable**?" A satisfying assignment proves "no", but there is no known short proof of "yes". P is inside both NP and co-NP; whether NP = co-NP is also open.

## 14.4 Reductions
A **polynomial time reduction** A ≤ₚ B transforms any instance of A into an instance of B so that the answers match.
- Meaning: **B is at least as hard as A**.
- To prove a new problem X is NP complete:
  1. Show X ∈ NP (a certificate can be checked in polynomial time).
  2. Reduce a **known NP complete** problem **to X** (known ≤ₚ X).
- Common trap: the direction. Reduce **from** the known hard problem **to** the new one.

### Why does A ≤ₚ B mean "B is at least as hard"?
If A ≤ₚ B, then a fast algorithm for B gives a fast algorithm for A:

```
instance of A --(transform, polynomial)--> instance of B --(solve B)--> yes/no
```
So **B can do everything A can**. If A is known to be hard, B must be hard too (otherwise A would be easy). If B is known to be easy, A is easy too.

### Analogy: the translator
You can only read Urdu. A book in Chinese (problem A) can be translated into Urdu (problem B) quickly. Then reading Urdu is "at least as powerful" as reading Chinese: anyone who can read Urdu can now read the Chinese book. The translation goes **from the problem you want to show is easy enough, to the problem you can already handle**.

### What follows from A ≤ₚ B (memorise this table)

| You know | Then | Why |
|---|---|---|
| B ∈ P | **A ∈ P** | Transform, then use B's fast algorithm |
| B ∈ NP | **A ∈ NP** | Transform, then use B's verifier |
| A is NP hard | **B is NP hard** | Everything reduces to A, and A reduces to B |
| A is NPC and B ∈ NP | **B is NPC** | This is the standard NPC proof |
| A ∈ P | **nothing about B** | An easy problem can reduce to an easy or a hard one |
| B is NP hard | **nothing about A** | Anything in NP reduces to a hard problem, even sorting |

**Transitivity:** if A ≤ₚ B and B ≤ₚ C, then A ≤ₚ C. A polynomial of a polynomial is still a polynomial: a transform of size n² fed to a second transform of cost m³ costs (n²)³ = n⁶.

### Worked example 1: Independent set ↔ Vertex cover
In a graph with n vertices, a set S is **independent** (no edge inside S) exactly when the other vertices V − S form a **vertex cover** (every edge has an end outside S).

Why: an edge with both ends in S would break independence, and it is exactly an edge that V − S fails to cover.

So "Is there an independent set of size ≥ k?" has the same answer as "Is there a vertex cover of size ≤ n − k?". The reduction only changes the number k: O(1) work.

| Graph: path 1-2-3-4 (n = 4) | Independent set | Vertex cover (the rest) |
|---|---|---|
| | {1, 3} (size 2) | {2, 4} (size 2) |
| | {1, 4} (size 2) | {2, 3} (size 2) |

### Worked example 2: Clique ↔ Independent set (complement graph)
A **clique** is a set where every pair is joined. In the **complement graph** Ḡ, two vertices are joined exactly when they are **not** joined in G. So a clique of size k in G is an independent set of size k in Ḡ.

Size of the transform: Ḡ has n(n − 1)/2 − m edges. For n = 10 and m = 20: 45 − 20 = **25** edges. Building Ḡ takes O(n²) time: polynomial.

### Worked example 3: Hamiltonian cycle ≤ₚ TSP (decision)
Given graph G with n vertices, build a **complete** graph on the same vertices:
- weight **1** if the edge is in G,
- weight **2** if it is not.

Ask: "Is there a tour of cost **≤ n**?" A tour has exactly n edges, so cost ≤ n means every edge has weight 1, which means every edge is in G: a Hamiltonian cycle. The transform adds n(n − 1)/2 weighted edges: O(n²). This shows TSP is at least as hard as Hamiltonian cycle.

### Worked example 4: 3-SAT ≤ₚ Independent set
For a 3-CNF formula with m clauses:
1. Make one vertex for each literal in each clause: **3m vertices**.
2. Join the three vertices of each clause into a triangle: **3m edges** (you can pick at most one per clause).
3. Join every pair of **opposite** literals (x and ¬x) in different clauses (you cannot pick both).
4. Ask for an independent set of size **k = m** (one true literal from every clause).

Formula (x1 ∨ x2 ∨ ¬x3) ∧ (¬x1 ∨ x2 ∨ x3):

| Item | Count |
|---|---|
| Vertices | 3 × 2 = 6 |
| Triangle edges | 3 × 2 = 6 |
| Conflict edges | x1–¬x1 and ¬x3–x3 = 2 |
| Target k | m = 2 |

Pick x2 from clause 1 and x2 from clause 2 (they are not opposite, so no edge): an independent set of size 2, matching the assignment x2 = true.

### Worked example 5: SAT ≤ₚ 3-SAT (splitting a long clause)
A clause with k > 3 literals becomes **k − 2 clauses** of three literals, using **k − 3 new variables**:

(l1 ∨ l2 ∨ l3 ∨ l4 ∨ l5) → (l1 ∨ l2 ∨ y1) ∧ (¬y1 ∨ l3 ∨ y2) ∧ (¬y2 ∨ l4 ∨ l5)

5 literals → 3 clauses and 2 new variables. The new variables pass "I am still waiting for a true literal" along the chain. The output grows only linearly, so the reduction is polynomial.

### Cook Levin theorem
**SAT** was the first problem proved NP complete (1971).

**Why it matters:** before Cook Levin, to show a problem NP hard you would have to reduce **every** NP problem to it. After it, you only need to reduce **one** known NPC problem (such as SAT) to it, because reductions chain together.

### Classic reduction chain
SAT → 3-SAT → Clique / Independent set / Vertex cover; 3-SAT → Hamiltonian cycle → TSP; 3-SAT → Subset sum → Knapsack.

Each arrow means "the problem on the left reduces to the problem on the right", so hardness flows **along** the arrows: the right-hand problem is at least as hard.

### Worked example: is the proof the right way round?
A student wants to prove that a new problem "Exam Timetabling" (X) is NP complete.

| Student's plan | Correct? | Reason |
|---|---|---|
| Show a timetable can be checked in polynomial time; reduce 3-colouring to X | **Yes** | X ∈ NP plus known NPC ≤ₚ X |
| Reduce X to 3-colouring | No | This shows X is **no harder** than 3-colouring; X could still be easy |
| Reduce 3-colouring to X, skip the certificate check | Only NP hard | Without X ∈ NP, X might lie outside NP |
| Show X is solved by brute force in 2ⁿ time | No | An exponential algorithm proves nothing about hardness |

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

### Why are the pairs so different?
- **Euler vs Hamilton:** Euler has a simple local test (Euler's theorem): a connected graph has an Euler circuit **exactly when every vertex has even degree**. Counting degrees is O(n + m). No such local test is known for visiting every **vertex** once.
- **2-SAT vs 3-SAT:** a 2-literal clause (a ∨ b) is the same as two implications (¬a → b) and (¬b → a). Following implications in a graph solves 2-SAT in linear time. Three literals do not turn into simple implications.
- **2-colouring vs 3-colouring:** with two colours, once one vertex is coloured, every neighbour's colour is forced, so BFS settles everything. With three colours each neighbour still has two choices, and the choices multiply.
- **Fractional vs 0/1 knapsack:** you may cut items, so greedy by value/weight is optimal. Without cutting, greedy fails and choices interact.
- **Shortest vs longest path:** shortest paths have optimal substructure that Dijkstra and Bellman-Ford use. A longest **simple** path must avoid repeated vertices, which is a global condition (a Hamiltonian path is a longest path of n − 1 edges).

### Worked example: Euler circuit test
Two triangles share vertex B: A-B-C-A and B-D-E-B. Degrees: A = 2, B = 4, C = 2, D = 2, E = 2, and the graph is connected. All even, so an Euler circuit **exists** (for example A-B-D-E-B-C-A). Add one edge A–D: now A = 3 and D = 3 are odd, so **no Euler circuit** (with exactly two odd vertices there is still an Euler **path**, from A to D).

### Worked example: 2-colouring with BFS (C++)
```cpp
bool twoColour(int n, const vector<vector<int>>& adj) {
    vector<int> col(n, -1);
    for (int s = 0; s < n; s++) {
        if (col[s] != -1) continue;
        col[s] = 0; queue<int> q; q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : adj[u]) {
                if (col[v] == -1) { col[v] = 1 - col[u]; q.push(v); }
                else if (col[v] == col[u]) return false;  // same colour on both ends
            }
        }
    }
    return true;
}
// 4-cycle 0-1-2-3-0 -> 1 (bipartite); triangle 0-1-2 -> 0
```
Triangle trace: colour 0 → 0. Neighbours 1 and 2 → colour 1. Processing 1, its neighbour 2 already has colour 1, the same as 1 → **return false**. Any odd cycle fails; any graph with no odd cycle passes. O(n + m).

### Special cases that are easy
A problem being NP complete in general does **not** make every input hard:
- Longest path in a **DAG** (directed acyclic graph): O(n + m) with topological order.
- Vertex cover and independent set on **trees**: dynamic programming, O(n).
- Vertex cover on **bipartite** graphs: equals maximum matching (König's theorem), polynomial.
- "Is there a clique of size **3**?" (k fixed): check all C(n, 3) triples, O(n³), polynomial. Clique is NPC only when k is part of the input.

## 14.6 Coping With Hard Problems
- **Approximation algorithms:** guaranteed close to optimal (vertex cover 2 approximation; metric TSP 2 approximation via MST, 1.5 with Christofides).
- **Heuristics / meta heuristics:** greedy, local search, simulated annealing, genetic algorithms.
- **Exact but exponential:** backtracking, branch and bound, DP over subsets (Held Karp).
- **Pseudo polynomial** algorithms (knapsack O(nW)).
- **Special cases** that are easy (trees, bipartite graphs).

### Worked example: the 2 approximation for vertex cover
Rule: while an edge (u, v) is uncovered, put **both** u and v in the cover and delete every edge touching them.

Edges: 1-2, 2-3, 3-4, 4-5, 5-6 (a path of 6 vertices).

| Step | Pick edge | Add | Edges removed |
|---|---|---|---|
| 1 | 1-2 | 1, 2 | 1-2, 2-3 |
| 2 | 3-4 | 3, 4 | 3-4, 4-5 |
| 3 | 5-6 | 5, 6 | 5-6 |

Cover = 6 vertices. The optimum is 3: {2, 4, 5} covers 1-2 and 2-3 (by 2), 3-4 and 4-5 (by 4) and 5-6 (by 5). Check the guarantee: 6 ≤ 2 × 3.

**Why at most twice optimal:** the picked edges share no vertices (they form a matching). Any cover must contain at least one end of each picked edge, so OPT ≥ number of picked edges. The algorithm adds exactly 2 per picked edge, so its cover ≤ 2 × OPT. If it returns 14 vertices, the optimum is somewhere between **7 and 14**.

### Worked example: why knapsack O(nW) is not "polynomial"
DP for 0/1 knapsack fills a table of n × W cells. With n = 100 items and W = 1,000,000, that is 10⁸ cells: fine. But the input stores W in about **20 bits** (2²⁰ ≈ 10⁶). Add 10 more bits to W and the table becomes about 1,000 times bigger. Running time that is polynomial in the **value** of W but exponential in the **number of bits** of W is called **pseudo polynomial**. It does not contradict knapsack being NP complete.

### Worked example: brute force vs Held Karp for TSP
- Brute force tries every tour: (n − 1)!/2 different tours for a symmetric TSP. For n = 10: 9!/2 = **181,440** tours.
- Held Karp DP over subsets: O(n² · 2ⁿ). For n = 20: 400 × 1,048,576 ≈ **4.2 × 10⁸** steps, against 19!/2 ≈ 6 × 10¹⁶ tours for brute force. Still exponential, but far better.

### Choosing a strategy

| Situation | Good choice | Why |
|---|---|---|
| Must be optimal, n ≤ 20 | Held Karp / branch and bound | Exponential but feasible at this size |
| n = 10,000 cities, distances obey the triangle inequality | Christofides (1.5) or MST (2) approximation | Polynomial with a proven bound |
| Need "good enough", no guarantee required | Local search, simulated annealing, genetic algorithm | Fast in practice |
| Knapsack with small integer capacity | O(nW) DP | Pseudo polynomial is fast when W is small |
| Graph is a tree | Tree DP | Special case is in P |

**Caution:** the 2 and 1.5 guarantees for TSP need the **triangle inequality** (metric TSP). For general TSP no constant-factor approximation exists unless P = NP.

## 14.7 Exam Tips
- NP = **verifiable** in polynomial time (not "non polynomial").
- NP complete = in NP **and** NP hard.
- To show X is NP hard: reduce a **known NPC problem to X**.
- Halting problem is **undecidable** (and NP hard, but not in NP).
- First NPC problem: **SAT** (Cook Levin).

## 14.8 Common Mistakes to Avoid
1. **Reading NP as "not polynomial".** NP means non deterministic polynomial; all of P is inside NP.
2. **Reversing the reduction.** To show X is hard, reduce the known hard problem **to X**. Reducing X to SAT only shows X is in NP (no harder than SAT).
3. **Saying "NP hard problems are in NP".** NP hard problems may be outside NP (optimisation TSP, Halting).
4. **Claiming P ≠ NP is proved.** It is open. Neither P = NP nor P ≠ NP is known.
5. **Thinking "no fast algorithm known" means "proved impossible".** No super-polynomial lower bound has been proved for any NPC problem.
6. **Calling knapsack O(nW) polynomial.** It is pseudo polynomial: exponential in the number of bits of W.
7. **Mixing Euler and Hamilton.** Euler = every **edge** once (easy, even degrees). Hamilton = every **vertex** once (NPC).
8. **Forgetting that the reduction must be polynomial.** An exponential-size transform proves nothing.
9. **Assuming every input of an NPC problem is hard.** Trees, DAGs, bipartite graphs and fixed small k are often easy.
10. **Using the 2 approximation bound the wrong way.** If the algorithm gives 14, OPT is between 7 and 14, not between 14 and 28.

## 14.9 Check Yourself (answers below)
1. A problem X has a verifier that checks a certificate in O(n²) time. Which class is X certainly in? Is it certainly in P?
2. Known: 3-SAT ≤ₚ Y and Y ∈ NP. What can you conclude about Y?
3. Known: Z ≤ₚ 2-SAT. What can you conclude about Z?
4. A graph has 12 vertices and 30 edges. How many edges does its complement have? If its largest independent set has 5 vertices, what is its smallest vertex cover?
5. A connected graph has degrees 2, 3, 4, 3, 2. Does it have an Euler circuit? An Euler path?
6. The 2 approximation for vertex cover returns 18 vertices. What range must the optimum lie in?
7. Why is the Halting problem NP hard but not NP complete?

**Answers:**

1. NP (a polynomial verifier is the definition of NP). It is **not** certainly in P; that would need P = NP or a separate polynomial algorithm.
2. Y is NP complete: Y is in NP, and a known NPC problem reduces to it, so Y is NP hard.
3. Z is in P: transform Z to 2-SAT in polynomial time, then solve 2-SAT in linear time.
4. 12 × 11 / 2 − 30 = 66 − 30 = 36 edges. Smallest vertex cover = 12 − 5 = 7.
5. No Euler circuit (two vertices have odd degree 3). Yes, an Euler path, starting at one odd vertex and ending at the other.
6. Between 9 and 18 (OPT ≥ 18 / 2 = 9, and OPT ≤ 18 because the result is a valid cover).
7. Every NP problem reduces to it (so NP hard), but it is undecidable, so it has no polynomial verifier and is not in NP.

## 14.10 Quick Revision Box
- Decision problems: yes / no. Optimisation is at least as hard as decision; with integer costs, binary search over k recovers the optimum in polynomially many decision calls.
- **P**: solvable in polynomial time. **NP**: "yes" certificates verifiable in polynomial time. **P ⊆ NP**; P = NP is **open**.
- **NP hard**: every NP problem reduces to it; may be outside NP. **NPC** = NP ∩ NP hard. One NPC problem in P ⇒ P = NP.
- **A ≤ₚ B**: B at least as hard as A. B ∈ P ⇒ A ∈ P. A NP hard ⇒ B NP hard. Prove X NPC: X ∈ NP + known NPC ≤ₚ X.
- Cook Levin (1971): SAT is the first NPC problem. Chain: SAT → 3-SAT → Clique / IS / VC; 3-SAT → HC → TSP; 3-SAT → Subset sum → Knapsack.
- IS of size k ⇔ VC of size n − k. Clique in G ⇔ IS in complement (n(n − 1)/2 − m edges). HC → TSP: weights 1 / 2, bound n.
- Easy vs hard: shortest/longest path, Euler/Hamilton, 2-SAT/3-SAT, 2-/3-colouring, MST/TSP, fractional/0-1 knapsack, matching/3D matching.
- Coping: approximation (VC 2; metric TSP 2 via MST, 1.5 Christofides), heuristics, exact exponential (backtracking, branch and bound, Held Karp O(n²2ⁿ)), pseudo polynomial (knapsack O(nW)), special cases.
- Halting problem: undecidable, NP hard, not in NP.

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
