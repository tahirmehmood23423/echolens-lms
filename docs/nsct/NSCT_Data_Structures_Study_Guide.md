# NSCT Data Structures: Complete Preparation Guide

A simple-language companion to the NSCT Programming Fundamentals, OOP and Database guides. Every topic has: **big idea → real-life analogy → key concepts → worked examples with traces/output → quick revision box**.

> **Language note:** All code is **C++** (with STL equivalents mentioned). The *ideas* are the same in any language.

## Course Map

| # | Topic |
| --- | --- |
| 1 | Hash tables |
| 2 | Complexity and Big O |
| 3 | Arrays and linked lists |
| 4 | Stacks |
| 5 | Queues and deques |
| 6 | Recursion |
| 7 | Sorting algorithms |
| 8 | Searching |
| 9 | Trees and BSTs |
| 10 | Heaps and priority queues |
| 11 | Balanced trees |
| 12 | Graphs and traversals |

> **Study tip:** The easiest learning order is **2 → 3 → 4 → 5 → 6 → 8 → 7 → 1 → 9 → 10 → 11 → 12**: measure cost first, then linear structures, then algorithms, then hashing, trees and graphs. For every algorithm, **trace it by hand** on a small input.

---

# 1. Hash Tables

## 1.1 The Big Idea

A **hash table** stores **key → value** pairs and finds a key in **O(1) average time** by **computing where it lives** instead of searching for it. A **hash function** turns a key into an **array index**.

Compare the three ways to find a roll number among n students:

| Method | How it finds the key | Time |
| --- | --- | :-: |
| Unsorted array | Check every item one by one | O(n) |
| Sorted array + binary search | Halve the search range each step | O(log n) |
| Hash table | Compute the index, jump straight there | O(1) average |

The hash table wins because it does not compare the key with other keys to find its place. It does a small calculation, and the answer of that calculation *is* the place.

### Analogy: Hostel room numbers

Instead of checking every room for a student, you use a rule (roll number → room number) and walk straight to the right door.

If the rule is "room = last two digits of the roll number", then roll number 2345 goes to room 45. The warden never walks the corridor; the rule tells them the door. Trouble starts only when two students share the same last two digits (2345 and 1145). That is a **collision**, and most of this chapter is about handling it.

> **How to study this chapter:** for every table below, cover the answer column and fill the table yourself on paper. NSCT questions on hashing are almost always "insert these keys, where does key X end up?" or "how many probes?".

## 1.2 Key Terms

| Term | Meaning |
| --- | --- |
| **Hash function** `h(key)` | Maps a key to an integer; index = `h(key) % m` |
| **Table size** `m` | Number of slots (buckets); a **prime** size spreads keys better |
| **Collision** | Two different keys map to the **same index** (unavoidable by the pigeonhole principle) |
| **Load factor** α | `n / m` (items ÷ slots); keep it **below \~0.7** |
| **Rehashing** | When α gets too high, create a **bigger table** and **re-insert** all keys |

**A good hash function** is **fast**, **deterministic** (same key → same hash), and **spreads keys uniformly**. Simple examples: **division method** `key % m`; for strings, a polynomial sum like `h = (h * 31 + c) % m`.

### Why are collisions unavoidable?
The set of possible keys (every name, every phone number) is far larger than the number of slots. If you put more pigeons than holes, at least two pigeons share a hole. This is the **pigeonhole principle**. Even with fewer keys than slots, two keys can still land together by chance. So a hash table must always have a plan for collisions.

### Why does a prime table size help?
Keys in real data often share a pattern, for example all multiples of 10. With `m = 10`, every such key gives `key % 10 = 0`, so they all collide in slot 0. With a prime `m = 11`, the same keys spread out:

| key | key % 10 | key % 11 |
| :-: | :-: | :-: |
| 10 | 0 | 10 |
| 20 | 0 | 9 |
| 30 | 0 | 8 |
| 40 | 0 | 7 |
| 50 | 0 | 6 |

A prime has no common factor with the step between keys, so the remainders do not repeat early.

### Why "deterministic" matters
If `h("Ali")` gave 3 today and 5 tomorrow, you would store Ali in slot 3 and later look in slot 5 and not find him. The same key must **always** give the same index. (Different keys giving the same index is allowed; that is just a collision.)

### Worked example: a string hash, step by step
Table size `m = 11`, rule `h = (h * 31 + c) % m`, start with `h = 0`. ASCII codes: `'c'` = 99, `'a'` = 97, `'t'` = 116.

| Character | c | h * 31 + c | h after % 11 |
| :-: | :-: | :-: | :-: |
| start | | | 0 |
| `c` | 99 | 0 * 31 + 99 = 99 | 0 |
| `a` | 97 | 0 * 31 + 97 = 97 | 9 |
| `t` | 116 | 9 * 31 + 116 = 395 | 10 |

So `"cat"` goes to slot **10**. The same rule puts `"act"` in slot **9**. A lazy hash that simply adds the codes (99 + 97 + 116 = 312, and 312 % 11 = 4) would put `"cat"`, `"act"` and `"tac"` all in slot 4, because addition ignores order. Multiplying by 31 at each step makes the **position** of each character count.

### Worked example: load factor
A table has `m = 16` slots and holds `n = 12` keys. α = 12 / 16 = **0.75**. That is above 0.7, so a typical table would now grow (rehash). With chaining, α is also the **average chain length**: 12 keys over 16 lists is 0.75 keys per list on average.

## 1.3 Collision Handling

| Method | Idea | Notes |
| --- | --- | --- |
| **Separate chaining** | Each slot holds a **linked list** of all keys that hash there | Never "full"; α can exceed 1 |
| **Linear probing** | If slot taken, try `i+1, i+2, ...` (wrap around) | Simple, cache friendly, suffers **primary clustering** |
| **Quadratic probing** | Try `i+1², i+2², ...` | Reduces primary clustering |
| **Double hashing** | Step size from a **second hash**: `i + k·h₂(key)` | Best spread among open addressing |

**Open addressing** (all probing types) stores everything **inside the array**, needs **α < 1**, and uses **tombstones** ("deleted" markers) when removing, otherwise searches would stop too early.

All probe positions are taken `% m`, so the search wraps from the last slot back to slot 0.

### Analogy: parking a car
- **Chaining** is a multi-storey car park on each spot: if spot 3 is taken, you stack your car on top of it. Spot 3 can hold any number of cars.
- **Linear probing** is a street: if spot 3 is taken, try 4, then 5, then 6. Cars bunch up into long rows (clusters).
- **Quadratic probing** jumps further each time: 3+1, 3+4, 3+9. You leave the crowded row faster.
- **Double hashing** gives each driver their **own** jump size, so two drivers who start at the same spot do not follow the same path.

### Why does linear probing make clusters?
Once a run of full slots forms, **any** key whose home is anywhere inside that run ends up at the end of the run and makes it one longer. Big runs grow faster than small ones. This snowball effect is **primary clustering**.

Quadratic probing breaks this, because two keys with different home slots follow different jump patterns. But two keys with the **same** home slot still follow the **same** sequence (h+1, h+4, h+9, ...). That milder problem is called **secondary clustering**. Double hashing removes it too, because the jump size depends on the key itself.

### Worked example: quadratic vs linear on the same keys
`m = 7`, `h(key) = key % 7`. Insert 10, 31, 17 (all have home slot 3).

| Key | Home | Linear probing path | Quadratic probing path (3 + i²) |
| :-: | :-: | --- | --- |
| 10 | 3 | 3 free | 3 free |
| 31 | 3 | 3 taken → 4 | 3 taken → 3+1 = 4 |
| 17 | 3 | 3, 4 taken → 5 | 3, 4 taken → 3+4 = 7 % 7 = **0** |

With quadratic probing, 17 jumps out of the crowded area to slot 0.

**A warning about quadratic probing:** it does not always visit every slot. For `m = 7` and home slot 3, the offsets i² % 7 are 0, 1, 4, 2, 2, 4, 1, ... so it only ever tries slots 3, 4, 0 and 5. If those four are full, the insert fails even though slots 1, 2 or 6 may be empty. This is why quadratic probing is used with a **prime m** and **α ≤ 0.5**, which guarantees an empty slot is found.

### Worked example: double hashing
`m = 7`, `h₁(key) = key % 7`, `h₂(key) = 5 − (key % 5)`. Probe `i`-th position = `(h₁ + i·h₂) % 7`. The step `h₂` is never 0, which is important: a step of 0 would test the same slot forever.

Insert 10, 22, 31, 4, 15, 28, 17:

| Key | h₁ | h₂ (step) | Slots tried | Final |
| :-: | :-: | :-: | --- | :-: |
| 10 | 3 | 5 | 3 | 3 |
| 22 | 1 | 3 | 1 | 1 |
| 31 | 3 | 4 | 3 taken → 0 | 0 |
| 4 | 4 | 1 | 4 | 4 |
| 15 | 1 | 5 | 1 taken → 6 | 6 |
| 28 | 0 | 2 | 0 taken → 2 | 2 |
| 17 | 3 | 3 | 3, 6, 2 taken → 5 | 5 |

Final table: `[31, 22, 28, 10, 4, 17, 15]`. Compare 31 and 17: same home slot 3, but different steps (4 and 3), so they walk different paths.

### Worked example: why deletion needs a tombstone
Take the linear probing table built in 1.4 below: `[28, 22, 15, 10, 31, 4, 17]` (slots 0 to 6). Now delete 31 from slot 4.

**Wrong way (just empty the slot):** search for 17. Home slot 3 holds 10, not 17. Slot 4 is now **empty**, and in open addressing an empty slot means "the key was never inserted past here", so the search stops and says *not found*. But 17 is sitting in slot 6!

**Right way (tombstone):** mark slot 4 as `DELETED`. The search for 17 sees 3 (10), 4 (DELETED, keep going), 5 (4), 6 (17, found). A later **insert** may reuse a tombstone slot.

Chaining has no such problem: deleting just removes a node from a linked list.

## 1.4 Worked Example

Table size **m = 7**, `h(key) = key % 7`. Insert in order: **10, 22, 31, 4, 15, 28, 17**

Hash values: 10→3, 22→1, 31→3, 4→4, 15→1, 28→0, 17→3.

**Separate chaining:**

```
0: 28
1: 22 → 15
2: (empty)
3: 10 → 31 → 17
4: 4
5: (empty)
6: (empty)
```

(Here new keys are added at the end of the list. Many real implementations add at the **front**, which is O(1) without a tail pointer. The keys in each list are the same either way; only their order changes.)

**Linear probing:**

| Insert | Home slot | Probes | Final slot |
| :-: | :-: | --- | :-: |
| 10 | 3 | free | 3 |
| 22 | 1 | free | 1 |
| 31 | 3 | 3 taken → 4 free | 4 |
| 4 | 4 | 4 taken → 5 free | 5 |
| 15 | 1 | 1 taken → 2 free | 2 |
| 28 | 0 | free | 0 |
| 17 | 3 | 3, 4, 5 taken → 6 free | 6 |

Final table: `[28, 22, 15, 10, 31, 4, 17]`. Notice how **31, 4 and 17 got pushed away from their home slots**: this is **primary clustering**.

Note that 4 was pushed away even though **no other key had home slot 4**. Slot 4 was stolen by 31, whose home was 3. That is clustering at work: one collision causes the next.

### Counting probes (comparisons)
NSCT often asks "how many slots are examined?". Count every slot you look at, including the one where you finally succeed.

| Search in the linear probing table | Slots examined | Count |
| --- | --- | :-: |
| 10 (home 3) | 3 ✔ | 1 |
| 17 (home 3) | 3, 4, 5, 6 ✔ | 4 |
| 24 (home 3, not present) | 3, 4, 5, 6, 0, 1, 2 (table is full, wrapped all the way) | 7 |
| 17 in the **chaining** table | list at 3: 10, 31, 17 ✔ | 3 |

Total probes to insert all seven keys with linear probing = 1 + 1 + 2 + 2 + 2 + 1 + 4 = **13**. Average = 13 / 7 ≈ 1.86. The table is now full (α = 7/7 = 1), so no more keys can be inserted without rehashing. With chaining, more keys could still be added.

## 1.5 Complexity

| Operation | Average | Worst case |
| --- | :-: | :-: |
| Insert / search / delete | **O(1)** | **O(n)** (all keys collide) |
| Space | O(n) | O(n) |

Resizing costs O(n) occasionally, but the **amortised** cost per insert is still O(1).

### Why is the average O(1) and the worst O(n)?
With a good hash function and α kept below a constant (say 0.7), each list or probe run has only a few keys **on average**, no matter how big n is. The work does not grow with n, so it is O(1).

But if every key lands in the same slot (a bad hash function, or keys chosen by an attacker), the table becomes one long list of n keys, and a search walks all of it: O(n).

### Why is resizing still O(1) per insert "amortised"?
Suppose the table **doubles** when it is full. Re-inserting n keys costs n steps, but that happens only after n cheap inserts. Spread the big cost over those n inserts, and each pays about 2 to 3 steps on average. Like a monthly bus pass: one big payment, but cheap per ride.

### Worked example: rehashing
Chaining table with `m = 5`, `h = key % 5`, rehash when α > 0.7.

| Step | Action | n | α = n/5 |
| --- | --- | :-: | :-: |
| Insert 3 | slot 3 | 1 | 0.2 |
| Insert 8 | slot 3 (chain 3 → 8) | 2 | 0.4 |
| Insert 13 | slot 3 (chain 3 → 8 → 13) | 3 | 0.6 |
| Insert 4 | slot 4 | 4 | 0.8 > 0.7 → rehash |

Grow to the next prime after doubling, `m = 11`, and **re-insert every key with the new formula** `key % 11`: 3 → 3, 8 → 8, 13 → 2, 4 → 4. The long chain of three has disappeared. You cannot just copy the old array, because the index depends on m: 13 was in slot 3 and now belongs in slot 2.

## 1.6 In C++ (STL)

```cpp
#include <unordered_map>
unordered_map<string, int> age;
age["Ali"] = 20;                 // insert / update
cout << age["Ali"];              // 20
if (age.count("Sara")) { }       // membership test
age.erase("Ali");                // delete
```

- `unordered_map` / `unordered_set` = **hash tables** (O(1) average, **no order**).
- `map` / `set` = **balanced trees** (O(log n), **sorted order**).
- **Uses:** dictionaries, caches, counting frequencies, detecting duplicates, symbol tables, "two-sum" problems.
- **Limitations:** no ordering, no fast range queries or min/max, worst case O(n).

### A trap: `operator[]` inserts missing keys
```cpp
unordered_map<string, int> age;
cout << age["Bilal"];        // prints 0 and INSERTS "Bilal" with value 0
cout << age.size();          // 1
cout << age.count("Zara");   // 0, and inserts nothing
```
Reading with `[]` creates the key if it is missing (with a default value: 0 for numbers, "" for strings). Use `count` or `find` when you only want to check.

### Worked example: counting frequencies
```cpp
string s = "banana";
unordered_map<char, int> freq;
for (char c : s) freq[c]++;      // missing key starts at 0, then ++
cout << freq['a'] << freq['n'] << freq['b'];   // 321
```
| c | freq after this step |
| :-: | --- |
| b | b:1 |
| a | b:1, a:1 |
| n | b:1, a:1, n:1 |
| a | b:1, a:2, n:1 |
| n | b:1, a:2, n:2 |
| a | b:1, a:3, n:2 |

Here the "insert missing key as 0" behaviour of `[]` is exactly what we want. One pass, O(1) average per character, so O(n) overall.

### Worked example: two-sum in O(n)
Find two numbers in `{2, 7, 11, 15}` that add up to 9.
```cpp
vector<int> a = {2, 7, 11, 15};
int target = 9;
unordered_set<int> seen;
for (int x : a) {
    if (seen.count(target - x)) { cout << target - x << " " << x; break; }
    seen.insert(x);
}
// prints: 2 7
```
| x | target − x | in seen? | seen after |
| :-: | :-: | :-: | --- |
| 2 | 7 | no | {2} |
| 7 | 2 | **yes** → print "2 7" | |

The nested-loop version checks every pair, O(n²). The hash set replaces the inner loop with an O(1) average lookup.

### Order of iteration
```cpp
set<int> s = {30, 10, 20};             // tree: prints 10 20 30
unordered_set<int> u = {30, 10, 20};   // hash: order depends on the library
```
Never write code that depends on the order of an `unordered_` container. If you need sorted output, use `map`/`set` or sort the keys afterwards.

### Other languages (labelled)
- **Python:** `dict` and `set` are hash tables. Keys must be **hashable**: `int`, `str`, `tuple` are fine; a `list` cannot be a key (it can change, so its hash could change and the entry would be lost).
- **Java:** `HashMap` and `HashSet` are hash tables; `TreeMap` and `TreeSet` are sorted trees. Java's `HashMap` grows when α passes **0.75** by default.

## 1.7 Common Mistakes to Avoid
1. **Forgetting to wrap around:** in a table of size 7, the slot after 6 is 0, not 7.
2. **Counting probes wrongly:** the first slot you check counts as probe 1, and the slot where you succeed also counts.
3. **Thinking α can exceed 1 in open addressing:** it cannot; every key needs its own slot. Only chaining allows α > 1.
4. **Deleting by emptying a slot in open addressing:** this breaks later searches. Use a tombstone.
5. **Copying the array when resizing:** every key must be **re-hashed** with the new m.
6. **Mixing up "equal hash" and "equal key":** equal keys always have equal hashes, but equal hashes do **not** mean equal keys. Always compare the keys themselves.
7. **Using `[]` just to check membership in C++:** it inserts the key. Use `count` or `find`.
8. **Expecting sorted output from `unordered_map`:** it has no order. Use `map` for sorted keys.
9. **Picking m = 10 or 100 with keys that share a pattern:** use a prime m.
10. **Saying the worst case is O(1):** average is O(1); worst case is O(n).

## 1.8 Check Yourself (answers below)
1. `m = 11`, `h(key) = key % 11`, linear probing. Insert 22, 33, 44 in that order. In which slot is 44?
2. A chaining table has 20 buckets and 50 keys. What is α, and what is the average chain length?
3. `m = 7`, quadratic probing, home slot 2. Slots 2 and 3 are full. Which slot is tried next?
4. Why can a search in an open addressing table stop early after a deletion without tombstones?
5. You need to print all keys in sorted order very often. Should you choose `unordered_map` or `map` in C++?
6. What does this print? `unordered_map<int,int> m; m[5]; cout << m.size();`

**Answers:**

1. Slot 2. All three have home slot 0 (22, 33, 44 are multiples of 11). 22 → 0, 33 → 1, 44 → 0 and 1 are taken → 2.
2. α = 50 / 20 = 2.5, so the average chain holds 2.5 keys. (Chaining allows α > 1.)
3. Slot 6. The quadratic sequence is 2 + 0 = 2, 2 + 1 = 3, then 2 + 4 = 6.
4. An empty slot tells the search "no key was ever placed past here", so it stops, even though keys that collided earlier may sit further along the probe path.
5. `map`. It keeps keys sorted (a balanced tree, O(log n)); `unordered_map` has no order.
6. `1`. Reading `m[5]` inserts key 5 with value 0.

## 1.9 Quick Revision Box

- Hash table = array + hash function; index = `h(key) % m`.
- A good hash function is fast, deterministic and spreads keys evenly; use a **prime m**.
- Collisions: **chaining** (lists) or **open addressing** (linear, quadratic, double hashing).
- Linear probing → **primary clustering**; quadratic → only **secondary clustering**; double hashing → best spread (step h₂ must never be 0).
- Quadratic probing may miss free slots; keep m prime and α ≤ 0.5.
- Load factor α = n/m; rehash when it grows too large (often > 0.7 or 0.75). Rehash = new array + **re-insert every key**.
- Chaining: α can exceed 1. Open addressing: α < 1 always.
- Average O(1), worst O(n). Open addressing deletes need **tombstones**.
- Count probes from 1, including the successful slot; wrap from m − 1 back to 0.
- `unordered_map` = hash (unordered); `map` = tree (ordered). `[]` inserts missing keys; `count` does not.
- Equal keys → equal hashes; equal hashes → keys may still differ.

---

# 2. Complexity and Big O

## 2.1 The Big Idea

**Complexity analysis** measures **how the cost of an algorithm grows as the input size n grows**, independent of the computer. **Big O** describes the **upper bound** (worst-case growth rate).

We do not ask "how many seconds does it take?", because that depends on the CPU, the compiler and what else the machine is doing. We ask a better question: **"if the input gets 10 times bigger, how much more work is there?"** The answer to that question is the same on a phone and on a supercomputer.

Almost every NSCT question on this topic is one of four kinds:
1. **Count the steps** of a loop or a recursive function for a small n (a trace).
2. **Name the Big O** of a piece of code (loops, nested loops, halving, recursion).
3. **Simplify or compare** growth rates (drop constants, keep the biggest term, order the classes).
4. **Estimate** time for a bigger input, or pick the algorithm that will finish in time.

This chapter shows each skill step by step.

> **How to study this chapter:** for every code box, cover the comment, count the steps for a small n on paper, then check. Counting by hand is the fastest way to stop guessing.

### Analogy: Finding a name

In a phone book of n names, checking one by one takes up to **n** steps (linear). Opening to the middle and halving takes about **log n** steps. At a million names that is **1,000,000** vs about **20** steps.

Why only 20? Each look throws away half of the names that are left: 1,000,000 → 500,000 → 250,000 → ... After 20 halvings only about 1 name is left, because 2²⁰ = 1,048,576 is just over a million.

### Why does Big O ignore the computer?

Suppose algorithm A does **n²** steps and runs on a computer that is **100 times faster** than the one running algorithm B, which does **n** steps.

| n | A: n² steps on a fast machine (÷100) | B: n steps |
| --: | --: | --: |
| 10 | 1 | 10 |
| 100 | 100 | 100 |
| 1,000 | 10,000 | 1,000 |
| 1,000,000 | 10,000,000,000 | 1,000,000 |

A faster machine only gives a **constant factor** (here 100). Once n passes 100, the growth rate wins and B is faster for ever after. That is why Big O keeps the **shape of the growth** and throws away constant factors.

## 2.2 Time and Space

- **Time complexity:** number of **basic operations** as a function of n.
- **Space complexity:** **extra memory** used (not counting the input), including the **recursion stack**.

A **basic operation** is anything that takes a fixed amount of time no matter how big n is: one comparison, one addition, one assignment, reading `a[i]`. We count how many times the most frequent basic operation runs.

### Why does the recursion stack count as space?

Every call that has not finished yet keeps a **stack frame** (its parameters, local variables and return address) in memory. If a function calls itself n levels deep, n frames are alive at the same moment, so it uses **O(n) space** even if it never creates an array.

```cpp
int sumTo(int n) {              // time O(n), space O(n): n frames are alive at the deepest point
    if (n == 0) return 0;
    return n + sumTo(n - 1);
}

int sumToLoop(int n) {          // time O(n), space O(1): only s and i, whatever n is
    int s = 0;
    for (int i = 1; i <= n; i++) s += i;
    return s;
}
```

Both functions do the same amount of **work**, but the recursive one needs memory that grows with n.

### Analogy: Plates in a sink

Each unfinished call is a dirty plate put on a pile. You cannot wash the bottom plate until every plate above it is washed. The height of the pile at its tallest is the stack space.

## 2.3 Asymptotic Notations

| Notation | Meaning | Sense |
| --- | --- | --- |
| **O(f(n))** (Big-O) | Grows **no faster** than f | **Upper bound** (worst case) |
| **Ω(f(n))** (Omega) | Grows **at least as fast** as f | **Lower bound** (best case) |
| **Θ(f(n))** (Theta) | **Both** O and Ω | **Tight** bound |

### Why does it work like this?

"Asymptotic" means **for large n**. The formal idea is: f(n) = O(g(n)) if, after some point n₀, f(n) is never more than **c · g(n)** for some fixed constant c. The constant c is what lets us throw away 5n's "5", and the point n₀ is what lets us ignore small inputs.

Worked check: is 3n + 10 = O(n)? Pick c = 4. We need 3n + 10 ≤ 4n, which is true when n ≥ 10. So yes, with c = 4 and n₀ = 10.

Important consequences:
- Big O is only a **ceiling**. 7n is O(n), but it is also O(n²) and O(n³) (true, just not useful). It is **not** Θ(n²), because n² is not a lower bound for 7n.
- Θ is the most precise statement: 7n is **Θ(n)**.
- In everyday speech people say "O" when they mean "Θ". In an exam, read the question carefully: "which is **true**?" and "which is the **tight** bound?" can have different answers.

### Notation vs case: two different ideas

The notation (O, Ω, Θ) says **what kind of bound** you are giving. The case (best, average, worst) says **which inputs** you are talking about. You can mix them: "the worst case of linear search is Θ(n)" and "the best case of linear search is Θ(1)" are both exact statements. The table above links O with the worst case and Ω with the best case because that is how they are most often used.

### Analogy: A taxi fare

"The fare is **at most** 2,000 rupees" is an upper bound (O). "The fare is **at least** 500 rupees" is a lower bound (Ω). "The fare is **about** 1,200 rupees whatever the traffic" is a tight bound (Θ).

## 2.4 Rules for Simplifying

1. **Drop constants:** 5n → **O(n)**
2. **Keep only the dominant term:** n² + 100n + 7 → **O(n²)**
3. **Sequential** steps **add**: O(n) + O(n²) = **O(n²)**
4. **Nested** loops **multiply**: n × n = **O(n²)**
5. Different inputs use different variables: loops over `a` then over `b` → **O(a + b)**; nested → **O(a·b)**

### Why can we drop the smaller terms?

Look at how much of n² + 100n + 7 comes from the n² part:

| n | n² | 100n | 7 | Share of n² |
| --: | --: | --: | --: | --: |
| 10 | 100 | 1,000 | 7 | 9% |
| 100 | 10,000 | 10,000 | 7 | 50% |
| 1,000 | 1,000,000 | 100,000 | 7 | 91% |
| 100,000 | 10,000,000,000 | 10,000,000 | 7 | 99.9% |

For small n the 100n term looks important, but as n grows the n² term takes over completely. Big O is about large n, so only n² is kept.

### Worked example: applying all five rules

```cpp
void report(vector<int>& a, vector<int>& b) {   // size of a = A, size of b = B
    for (int x : a) cout << x;                   // A steps
    for (int x : a)                              // A times ...
        for (int y : a) cout << x + y;           // ... A steps  → A²
    for (int y : b) cout << y;                   // B steps
    cout << a[0] + b[0];                         // 1 step
}
```
1. Add the blocks (they run one after another): A + A² + B + 1.
2. Drop the constant 1 and the smaller A term (A² dominates A): **O(A² + B)**.
3. You **cannot** drop B, because A and B are independent. If b is huge and a is tiny, B is the big term.

### More base rules you will need
- **log bases do not matter:** log₂ n and log₁₀ n differ only by a constant factor (log₂ n ≈ 3.32 × log₁₀ n), so both are just **O(log n)**.
- **Exponent bases do matter:** 4ⁿ = 2ⁿ × 2ⁿ, which is not a constant times 2ⁿ, so **O(4ⁿ) is bigger than O(2ⁿ)**. But 2ⁿ⁺¹ = 2 × 2ⁿ, so 2ⁿ⁺¹ is still **O(2ⁿ)**.
- **A fixed number of steps is O(1)** even if that number is large, for example a loop that always runs 1,000 times.

## 2.5 Common Growth Rates (slowest growth → fastest)

| Big O | Name | Example | n = 1000 → steps |
| --- | --- | --- | --: |
| **O(1)** | Constant | Array index, hash lookup | 1 |
| **O(log n)** | Logarithmic | Binary search, BST (balanced) | \~10 |
| **O(n)** | Linear | Linear search, one loop | 1,000 |
| **O(n log n)** | Linearithmic | Merge sort, heap sort | \~10,000 |
| **O(n²)** | Quadratic | Bubble/insertion sort, nested loops | 1,000,000 |
| **O(n³)** | Cubic | Naive matrix multiplication | 10⁹ |
| **O(2ⁿ)** | Exponential | Naive Fibonacci, subsets | astronomical |
| **O(n!)** | Factorial | All permutations | astronomical |

Two more classes appear in exam questions:
- **O(√n)**: a loop like `for (i = 1; i * i <= n; i++)`, for example trial division to test for a prime. It sits between log n and n.
- **O(log log n)**: a loop where the variable is **squared** each time (`i = i * i`). It grows even more slowly than log n.

So the full order is: **1 < log log n < log n < √n < n < n log n < n² < n³ < 2ⁿ < n!**

### Worked example: what happens when n doubles?

This is the quickest way to estimate running time. Start from the old time and multiply by the "doubling factor".

| Big O | n → 2n multiplies the time by | Example: 1 s at n = 1,000 → time at n = 2,000 |
| --- | --- | --- |
| O(1) | 1 | 1 s |
| O(log n) | a tiny bit more than 1 | about 1.1 s |
| O(n) | 2 | 2 s |
| O(n log n) | a little more than 2 | about 2.2 s |
| O(n²) | 4 | 4 s |
| O(n³) | 8 | 8 s |
| O(2ⁿ) | 2ⁿ (it squares the time) | hopeless |

For other scale factors use the same idea: if n is multiplied by k, an O(n²) algorithm takes k² times as long and an O(n³) algorithm takes k³ times as long. Example: an O(n³) program takes 2 s for n = 100. For n = 300, k = 3, so the time is 2 × 3³ = **54 s**.

### Worked example: will it finish in time?

A common rule of thumb: a simple C++ loop does roughly **10⁸ basic steps per second**. Put n into each formula:

| n | O(n log n) | O(n²) | O(2ⁿ) |
| --: | --: | --: | --: |
| 20 | 86 | 400 | 1,048,576 (fine) |
| 1,000 | about 10,000 | 1,000,000 (fine) | astronomical |
| 100,000 | about 1.7 million (fine) | 10¹⁰ (about 100 s: too slow) | astronomical |

So for n = 100,000 you need O(n log n) or better, while for n = 20 even O(2ⁿ) is fine (but O(n!) is not: 20! ≈ 2.4 × 10¹⁸).

## 2.6 Counting Loop Steps

```cpp
for (int i = 0; i < n; i++)              // n times        → O(n)
    sum++;

for (int i = 1; i < n; i *= 2)           // log₂ n times   → O(log n)
    sum++;

for (int i = 0; i < n; i++)              // n × n times    → O(n²)
    for (int j = 0; j < n; j++) sum++;

for (int i = 0; i < n; i++)              // 0+1+...+(n-1) = n(n-1)/2 → O(n²)
    for (int j = 0; j < i; j++) sum++;

for (int i = 0; i < n; i++)              // n × log n      → O(n log n)
    for (int j = 1; j < n; j *= 2) sum++;
```

**Check:** for n = 8, the loop `i = 1, 2, 4` runs **3 = log₂ 8** times. For n = 5 the triangular loop runs 0+1+2+3+4 = **10** times.

### Why does a doubling loop take log n steps?

After k passes, i = 2ᵏ. The loop stops when 2ᵏ reaches n, that is when k = log₂ n. **log₂ n is just "how many times can I double 1 before I reach n"** (or, the same thing, "how many times can I halve n before I reach 1").

| Pass | i at the start of the pass (n = 32, `i *= 2`, `i < n`) |
| --: | --: |
| 1 | 1 |
| 2 | 2 |
| 3 | 4 |
| 4 | 8 |
| 5 | 16 |
| stop | 32 is not < 32 |

5 passes = log₂ 32. The step size does not change the class: `i *= 3` gives log₃ n passes, which is still **O(log n)**. But `i += 2` gives n/2 passes, which is **O(n)**: adding moves at a steady speed, multiplying speeds up.

### Worked example: a halving loop with `>`

```cpp
int c = 0;
for (int i = 64; i > 0; i /= 2) c++;
cout << c;          // 7
```
| Pass | i | c after the pass |
| --: | --: | --: |
| 1 | 64 | 1 |
| 2 | 32 | 2 |
| 3 | 16 | 3 |
| 4 | 8 | 4 |
| 5 | 4 | 5 |
| 6 | 2 | 6 |
| 7 | 1 | 7 |
| stop | 1 / 2 = 0, and 0 > 0 is false | |

log₂ 64 = 6, but the loop runs **7** times because it also runs for i = 1. The exact count is log₂ n + 1; the Big O is still O(log n). Exam questions that ask "what does it print?" test this off-by-one.

### Worked example: the triangular loop

```cpp
int c = 0;
for (int i = 0; i < 6; i++)
    for (int j = i + 1; j < 6; j++) c++;   // every pair (i, j) with i < j
cout << c;          // 15
```
| i | j runs over | inner passes |
| --: | --- | --: |
| 0 | 1..5 | 5 |
| 1 | 2..5 | 4 |
| 2 | 3..5 | 3 |
| 3 | 4..5 | 2 |
| 4 | 5 | 1 |
| 5 | (none) | 0 |
| | **total** | **15** |

5 + 4 + 3 + 2 + 1 = 15 = 6 × 5 / 2. The general formula n(n−1)/2 = 0.5n² − 0.5n, which is **O(n²)**. Half of a square is still quadratic.

### Worked example: a loop whose inner part shrinks fast

```cpp
int c = 0;
for (int i = n; i > 0; i /= 2)
    for (int j = 0; j < i; j++) c++;
```
For n = 16 the inner loop runs 16 + 8 + 4 + 2 + 1 = **31** times. This is a halving series, and it never adds up to more than **2n**. So the total is **O(n)**, not O(n log n). The outer loop runs log n times, but the passes are not all the same size, so you cannot just multiply.

### Worked example: two loops that look nested but are not

```cpp
int j = 0;
for (int i = 0; i < n; i++)
    while (j < n && a[j] < a[i]) j++;   // j never goes back to 0
```
j only ever moves forward, and it can move forward at most n times **in total** across the whole program. So the inner `while` does at most n steps altogether, and the code is **O(n)**, not O(n²). This is the "two pointers" pattern. Rule: count how many times the innermost statement can run **in total**, not "outer × worst inner".

### Worked example: a hidden loop inside a function call

```c
/* C */
for (int i = 0; i < strlen(s); i++)   /* strlen walks the whole string: O(n) */
    if (s[i] == ' ') count++;
```
The condition `i < strlen(s)` runs before every pass, and `strlen` counts characters one by one each time. That is n passes × n characters = **O(n²)**. Fix: compute `int len = strlen(s);` once before the loop, which makes it O(n). Always ask what a library call costs.

### Analogy: Counting stairs

A loop with `i++` climbs stairs one at a time: n stairs, n steps. A loop with `i *= 2` takes a lift that doubles its floor each ride: very few rides to reach the top.

## 2.7 Best, Average and Worst Case

| Algorithm | Best | Average | Worst |
| --- | :-: | :-: | :-: |
| Linear search | O(1) | O(n) | O(n) |
| Binary search | O(1) | O(log n) | O(log n) |
| Insertion sort | **O(n)** (already sorted) | O(n²) | O(n²) |
| Quick sort | O(n log n) | O(n log n) | **O(n²)** |

**Amortised analysis:** the **average cost per operation over a sequence**. Example: `vector::push_back` is O(1) amortised, because the occasional O(n) resize (doubling) is spread across many cheap pushes.

### Why does each case happen?
- **Linear search:** best when the target is the first element (1 comparison), worst when it is last or missing (n comparisons).
- **Binary search:** best when the target is exactly at the first middle; worst when the range has to shrink all the way to one element, about log₂ n halvings.
- **Insertion sort:** on sorted input each new element is compared once with its left neighbour and stays put, so n − 1 comparisons in total, **O(n)**. On reverse-sorted input every element moves all the way left: 1 + 2 + ... + (n−1) = n(n−1)/2 moves, **O(n²)**.
- **Quick sort:** if the pivot always splits the array roughly in half, there are about log n levels of O(n) work, **O(n log n)**. If the pivot is always the smallest or largest element (for example, the first element of an already sorted array), each level only removes one element, giving n + (n−1) + ... + 1 = **O(n²)**.
- **Merge sort** always splits exactly in half, so its best, average and worst cases are all **Θ(n log n)**.

### Worked example: amortised push_back, counted

Start with capacity 1 and double the capacity when the vector is full. A resize copies every element already stored.

| Push number | Size before | Capacity before | Resize? | Elements copied |
| --: | --: | --: | --- | --: |
| 1 | 0 | 1 | no | 0 |
| 2 | 1 | 1 | yes, to 2 | 1 |
| 3 | 2 | 2 | yes, to 4 | 2 |
| 4 | 3 | 4 | no | 0 |
| 5 | 4 | 4 | yes, to 8 | 4 |
| 6, 7, 8 | 5, 6, 7 | 8 | no | 0 |
| | | | **total copies** | **7** |

8 pushes cost 8 writes plus 7 copies = 15 units, less than 2 per push. In general the copies are 1 + 2 + 4 + ... < n, so n pushes cost less than 3n units: **O(1) amortised per push**. One single push can still cost O(n) (the one that triggers a resize); amortised means the **average over the whole sequence**, guaranteed, not a lucky average.

If the vector instead grew by a **fixed amount** (say +10 slots each time), the copies would be 10 + 20 + 30 + ... which adds up to about n²/20, so n pushes would cost **O(n²)** and each push O(n) amortised. Doubling is what makes push_back cheap.

### Analogy: A monthly bus pass

Most days the trip is free; once a month you pay a bigger amount for the pass. Spread over the month, the cost per trip is small and fixed. That is amortised cost.

## 2.8 Recurrences (Recursive Algorithms)

| Recurrence | Solution | Example |
| --- | :-: | --- |
| T(n) = T(n−1) + O(1) | **O(n)** | Factorial, linear recursion |
| T(n) = T(n−1) + O(n) | **O(n²)** | Recursive selection sort |
| T(n) = T(n/2) + O(1) | **O(log n)** | Binary search |
| T(n) = 2T(n/2) + O(n) | **O(n log n)** | Merge sort |
| T(n) = 2T(n−1) + O(1) | **O(2ⁿ)** | Naive Fibonacci, Tower of Hanoi |

### How to write the recurrence from code

1. Count the **recursive calls** each call makes and the **size** each one gets: that gives the T(...) part.
2. Count the **work done outside** the recursive calls (loops, comparisons): that gives the + part.

```cpp
int f(int n) {                  // one call on n/2, plus O(1) work
    if (n <= 1) return 0;
    return 1 + f(n / 2);        // T(n) = T(n/2) + O(1)  → O(log n)
}
```

### Why do these solutions come out like this? (unrolling)

- **T(n) = T(n−1) + 1:** each level does 1 unit and there are n levels → n → **O(n)**.
- **T(n) = T(n−1) + n:** n + (n−1) + ... + 1 = n(n+1)/2 → **O(n²)**.
- **T(n) = T(n/2) + 1:** halving n reaches 1 after log₂ n levels → **O(log n)**.
- **T(n) = 2T(n/2) + n:** the recursion tree has log₂ n levels. Level 0 does n work; level 1 has 2 calls of n/2 = n; level 2 has 4 calls of n/4 = n. Every level does n work → n × log n → **O(n log n)**.
- **T(n) = 2T(n−1) + 1:** each level doubles the number of calls: 1 + 2 + 4 + ... + 2ⁿ⁻¹ = 2ⁿ − 1 → **O(2ⁿ)**.

Two look-alikes that are **not** in the table but appear in harder questions:
- **T(n) = 2T(n/2) + O(1)** (for example, finding the maximum by splitting the array in half): 1 + 2 + 4 + ... + n ≈ 2n calls → **O(n)**.
- **T(n) = T(n/2) + O(n)**: n + n/2 + n/4 + ... ≈ 2n → **O(n)**.

### Worked example: counting the calls of a doubly recursive function

```cpp
int calls = 0;
void g(int n) {
    calls++;
    if (n <= 0) return;
    g(n - 1);
    g(n - 1);
}
// g(3) → calls = 15
```
| Depth | n at this depth | calls at this depth |
| --: | --: | --: |
| 0 | 3 | 1 |
| 1 | 2 | 2 |
| 2 | 1 | 4 |
| 3 | 0 | 8 |
| | **total** | **15 = 2⁴ − 1** |

The time is **O(2ⁿ)**, but the **space is only O(n)**: the calls run one branch at a time, so at most n + 1 frames (one per depth) are on the stack at once. The same is true of naive Fibonacci: time O(2ⁿ), stack space O(n).

### Fixing exponential recursion: memoisation

Naive Fibonacci recomputes the same values again and again (fib(3) is computed twice inside fib(5), fib(2) three times). If you store each answer the first time (memoisation) or fill a table from the bottom up, each fib(k) is computed once, so the time drops from **O(2ⁿ)** to **O(n)**.

### Analogy: Chain messages

If each person forwards a message to **one** friend, after n rounds n people have it (linear). If each person forwards it to **two** friends, after n rounds 2ⁿ people have it (exponential). The number of recursive calls per call decides which one you get.

## 2.9 Language Notes (when the language changes the answer)

The Big O of an algorithm does not depend on the language, but the cost of **one library operation** does. These come up often:

| Language | Operation | Cost | Why |
| --- | --- | --- | --- |
| C++ | `v.push_back(x)` | O(1) amortised | doubling capacity |
| C++ | `v.insert(v.begin(), x)` | O(n) | every element shifts right |
| C | `strlen(s)` | O(n) | walks to the `'\0'` |
| Java | `s = s + "x"` in a loop | O(n) per step, O(n²) total | `String` is immutable, so each `+` builds a new copy; use `StringBuilder` (O(1) amortised append) |
| Python | `x in my_list` | O(n) | scans the list |
| Python | `x in my_set`, `x in my_dict` | O(1) average | hashing |
| Python | `lst.pop(0)` | O(n) | shifts every element left; `collections.deque.popleft()` is O(1) |
| Python | `a[1:]` (slice) | O(k) for k copied items | a slice is a new list |

## 2.10 Common Mistakes to Avoid

1. **Counting the loop variable's last value as a pass.** `for (i = 64; i > 0; i /= 2)` runs 7 times, not 6. Trace the first and last passes.
2. **Calling every nested loop O(n²).** Check how the inner loop moves: a doubling inner loop gives n log n, a constant inner loop gives n, and an inner pointer that never resets gives n in total.
3. **Calling `i += 2` logarithmic.** Adding a constant gives n/2 passes: O(n). Only multiplying or dividing gives log n.
4. **Multiplying when the inner work shrinks.** n + n/2 + n/4 + ... is O(n), not O(n log n).
5. **Dropping a term that belongs to a different input.** O(a + b) cannot be simplified to O(a).
6. **Saying "O(n) is always faster than O(n²)".** Big O is about large n. With constants such as 50 n log n against n², the quadratic one can be faster for small n.
7. **Forgetting the recursion stack.** A recursive function with no arrays can still use O(n) or O(log n) space.
8. **Confusing time and space of exponential recursion.** Naive Fibonacci is O(2ⁿ) time but only O(n) stack space.
9. **Thinking amortised O(1) means every single operation is O(1).** One `push_back` can cost O(n); the average over the sequence is O(1).
10. **Treating 4ⁿ as O(2ⁿ) or n! as O(2ⁿ).** Changing the base of an exponent, or moving to a factorial, changes the class. Changing the base of a logarithm does not.
11. **Ignoring the cost of library calls.** `strlen` in a loop condition, `insert` at the front of a vector, `pop(0)` on a Python list and `String +` in Java are all hidden O(n) steps.

## 2.11 Check Yourself (answers below)

1. How many times does this run for n = 100: `for (int i = 1; i <= n; i *= 3) c++;`?
2. What is the Big O of `for (i = 0; i < n; i++) for (j = 0; j < 10; j++) c++;`?
3. Simplify O(4n log n + 3n + 1000).
4. An O(n²) program takes 3 s for n = 5,000. Estimate the time for n = 20,000.
5. What is the time and the space complexity of naive recursive Fibonacci?
6. Solve T(n) = 2T(n/2) + O(1).

**Answers:**

1. 5 times: i = 1, 3, 9, 27, 81; the next value 243 is more than 100.
2. O(n): the inner loop always runs 10 times, a constant, so 10n → O(n).
3. O(n log n): the n log n term dominates both 3n and 1000.
4. About 48 s: n is multiplied by 4, so the time is multiplied by 4² = 16, and 3 × 16 = 48.
5. Time O(2ⁿ); space O(n), because only one chain of calls (at most n deep) is on the stack at a time.
6. O(n): the calls are 1 + 2 + 4 + ... + n, about 2n in total, each doing O(1) work.

## 2.12 Quick Revision Box

- Big-O = **upper bound**, Ω = lower bound, Θ = tight bound.
- Drop constants and lower-order terms; sequential **adds**, nested **multiplies**.
- Order: **1 < log n < n < n log n < n² < n³ < 2ⁿ < n!** (with log log n before log n, and √n between log n and n).
- Doubling/halving loop (`i *= 2`, `i /= 2`) → **log n**; squaring loop (`i = i * i`) → **log log n**; `i * i <= n` → **√n**; `i += 2` → still **n**.
- A shrinking series n + n/2 + n/4 + ... is **O(n)**; a two-pointer inner loop that never resets is **O(n)** in total.
- Different inputs keep different variables: **O(a + b)** or **O(a·b)**.
- log bases do not matter; exponent bases do (4ⁿ is bigger than 2ⁿ).
- n → 2n: O(n) ×2, O(n²) ×4, O(n³) ×8. n → kn: O(n²) ×k².
- `push_back` is **amortised O(1)** (doubling); quick sort worst case is **O(n²)**; merge sort is Θ(n log n) in every case; insertion sort best case is O(n).
- Recurrences: T(n−1)+1 → n; T(n−1)+n → n²; T(n/2)+1 → log n; 2T(n/2)+n → n log n; 2T(n−1)+1 → 2ⁿ; 2T(n/2)+1 → n.
- Space complexity includes the **recursion stack**.

---

# 3. Arrays and Linked Lists

## 3.1 The Big Idea

Both store a **sequence** of items, but in opposite ways: an **array** keeps items in **one contiguous block**; a **linked list** keeps items in **separate nodes joined by pointers**.

That one difference decides almost everything else:
- Because an array's items sit side by side, the computer can **calculate** where item `i` is. So reaching any item is instant, but making room in the middle means **moving** items.
- Because a list's items are scattered, the computer must **follow pointers** to find item `i`. So reaching an item is slow, but adding or removing one only means **changing a pointer or two**.

If you can say which of these two costs a question is really about, you can answer most NSCT questions on this topic quickly.

### Analogy: Cinema row vs treasure hunt

In a cinema row, seat 17 is easy to reach (**index**) but adding a seat in the middle means shifting everybody. In a treasure hunt, each clue tells you where the **next** clue is. To reach clue 17 you must follow 16 clues, but inserting a new clue just changes one note.

> **How to study this chapter:** for every code box, draw the boxes and arrows on paper and move the pointers yourself before reading the trace. Pointer tracing is the skill the test measures.

## 3.2 Arrays

- **Contiguous** memory; **address = base + i × size**, so **random access is O(1)**.
- **Fixed size** (static array). A **dynamic array** (`vector`) **doubles** its capacity when full.
- **Insert/delete in the middle:** shift elements → **O(n)**.
- **Cache friendly** (neighbouring memory), minimal memory overhead.

### Why is access O(1)?
The address formula is one multiplication and one addition, whatever `i` is. Reaching `A[0]` and reaching `A[999999]` cost the same.

**Worked example: address of an element.** An `int` array `A` starts at address 1000 and each `int` is 4 bytes.

| Element | Elements before it | Address |
|---|---|---|
| `A[0]` | 0 | 1000 + 0 × 4 = 1000 |
| `A[1]` | 1 | 1000 + 1 × 4 = 1004 |
| `A[6]` | 6 | 1000 + 6 × 4 = **1024** |

Notice that `A[6]` is the 7th element but only **6** elements come before it. That is why indexes start at 0: the index is "how many elements to skip".

### 2D arrays: row-major order
C and C++ store a 2D array **row by row** (row-major). For `int M[R][C]`, element `M[i][j]` has `i × C + j` elements before it:

**address = base + (i × C + j) × size**

**Worked example:** `int M[4][5]` at base 2000, 4-byte ints, find `M[2][3]`.
1. Full rows before row 2: 2 rows × 5 = 10 elements.
2. Elements before column 3 in row 2: 3.
3. Total skipped: 13 elements → 2000 + 13 × 4 = **2052**.

(Fortran and MATLAB use **column-major** order instead: `(j × R + i) × size`. For C/C++ questions, always use row-major.)

**Why this matters for speed:** a loop with `j` (the column) on the inside walks memory in order and uses the cache well. Swapping the loops so that `i` is on the inside jumps a whole row between reads and runs several times slower, even though both are O(n²).

### Inserting in the middle: count the shifts
An array holds 10 elements at indexes 0 to 9. To insert at index 3, every element from index 3 to 9 moves one place right: that is 9 − 3 + 1 = **7** shifts. In general, inserting at index `i` among `n` elements moves `n − i` elements; at index 0 all `n` move. Deleting works the same way, shifting left.

### Dynamic arrays (vector): why doubling?
A `vector` has a **size** (elements in use) and a **capacity** (slots allocated). When size reaches capacity and another element arrives, it allocates a block twice as big, copies everything across, and frees the old block.

**Trace:** capacity starts at 1; append 9 elements.

| Append # | Full before it? | New capacity | Elements copied |
|---|---|---|---|
| 1 | no | 1 | 0 |
| 2 | yes | 2 | 1 |
| 3 | yes | 4 | 2 |
| 4 | no | 4 | 0 |
| 5 | yes | 8 | 4 |
| 6–8 | no | 8 | 0 |
| 9 | yes | 16 | 8 |

Total copies: 1 + 2 + 4 + 8 = 15, fewer than 2 × 9. In general doubling copies fewer than 2n elements over n appends, so each append is **amortised O(1)**. If the array instead grew by a fixed amount (say +10 slots), the copies would add up to O(n²).

**Trap:** growing moves the data to a new address, so any pointer or reference you kept into the old block becomes **dangling**:
```cpp
vector<int> v = {1, 2, 3};
int* p = &v[0];
v.push_back(4);      // may reallocate
// *p is now undefined behaviour if a reallocation happened
```

### Language note
A Python `list` and a Java `ArrayList` are **dynamic arrays**, not linked lists. So `a.pop(0)` or `a.insert(0, x)` on a Python list is O(n). For fast removal at the front, Python offers `collections.deque`.

## 3.3 Singly Linked List

Each **node** stores **data + pointer to the next node**. A **head** pointer marks the start; the last node's `next` is `nullptr`.

```cpp
struct Node {
    int data;
    Node* next;
    Node(int d) : data(d), next(nullptr) {}
};

Node* pushFront(Node* head, int x) {        // O(1)
    Node* n = new Node(x);
    n->next = head;
    return n;                               // new head
}

void print(Node* head) {                    // O(n)
    for (Node* p = head; p != nullptr; p = p->next) cout << p->data << " ";
}

Node* reverse(Node* head) {                 // O(n), O(1) extra space
    Node* prev = nullptr;
    while (head) {
        Node* nxt = head->next;             // save
        head->next = prev;                  // flip
        prev = head;                        // advance
        head = nxt;
    }
    return prev;
}
```

### Why is pushFront O(1)?
It creates one node and sets two pointers. It never looks at the rest of the list, so a list of 3 nodes and a list of 3 million nodes cost the same.

**Trace: pushing 1, 2, 3, 4 to the front of an empty list.**

| Call | List after the call |
|---|---|
| `pushFront(head, 1)` | 1 |
| `pushFront(head, 2)` | 2 → 1 |
| `pushFront(head, 3)` | 3 → 2 → 1 |
| `pushFront(head, 4)` | 4 → 3 → 2 → 1 |

Inserting at the front **reverses the arrival order**: the last value added is printed first. (This is exactly how a stack behaves, see Chapter 4.)

**Trace of `reverse` on 1 → 2 → 3:**

| Step | head | prev | List built so far |
| :-: | :-: | :-: | --- |
| start | 1 | null | – |
| 1 | 2 | 1 | 1 → null |
| 2 | 3 | 2 | 2 → 1 → null |
| 3 | null | 3 | 3 → 2 → 1 → null |

Return `prev` = **3 → 2 → 1**.

### Why must reverse save `nxt` first?
`head->next = prev` overwrites the **only** pointer to the rest of the list. If you have not saved it, the rest is lost. Watch what happens without the save on 1 → 2 → 3 → 4:
```cpp
Node* prev = nullptr;
Node* cur = head;
while (cur) {
    cur->next = prev;     // 1->next becomes nullptr
    prev = cur;
    cur = cur->next;      // reads the link we just destroyed: nullptr
}
```
After one pass `cur` is `nullptr`, the loop stops, and `prev` is just node 1. Nodes 2, 3 and 4 are lost (and leaked).

### Reversing by recursion (and its hidden cost)
```cpp
void show(Node* p) {          // prints the list backwards
    if (!p) return;
    show(p->next);
    cout << p->data << " ";
}
```
On 1 → 2 → 3, the calls go down to `nullptr` first and print on the way back: **3 2 1**. Every pending call keeps a stack frame, so this uses **O(n) extra space**, unlike the three-pointer `reverse`, which uses O(1).

## 3.4 Types of Linked Lists

| Type | Feature |
| --- | --- |
| **Singly** | One `next` pointer; move forward only |
| **Doubly** | `next` **and** `prev`; move both ways; delete a known node in O(1); extra memory |
| **Circular** | Last node points back to the first; no `nullptr` end |
| **Sentinel (dummy) node** | An extra head node that removes special cases for empty lists |

**Inserting after node `p`:** `n->next = p->next; p->next = n;` (**order matters**, otherwise the rest of the list is lost). **Deleting the node after `p`:** `Node* d = p->next; p->next = d->next; delete d;`

### Why does the order matter when inserting?
Think of `p->next` as the only rope holding the rest of the list. Tie the new node to that rope **first** (`n->next = p->next`), and only then move the rope to the new node (`p->next = n`).

**The wrong order, traced.** List 1 → 2, `p` is node 1, `n` is node 9:

| Line | Effect |
|---|---|
| `p->next = n;` | 1 → 9; the address of node 2 is now forgotten |
| `n->next = p->next;` | `p->next` is 9, so 9 → 9 (points to itself) |

Node 2 is lost and any walk from the head loops forever on node 9.

**Delete-after, traced.** List 1 → 2 → 3 → 4, `p` is node 2:
1. `d = p->next` → `d` is node 3.
2. `p->next = d->next` → 2 now links straight to 4.
3. `delete d` → node 3's memory is freed.

Result: **1 → 2 → 4**. In a singly linked list you always delete **from the predecessor**, because the predecessor's `next` is what must change.

### Doubly linked lists
```cpp
struct DNode {
    int data;
    DNode* prev;
    DNode* next;
};
```
**Delete a known middle node `x` in O(1)** (both neighbours must forget `x`):
```cpp
x->prev->next = x->next;
x->next->prev = x->prev;
delete x;
```
**Insert `n` after `a`** needs **four** links:
```cpp
n->next = a->next;
n->prev = a;
a->next->prev = n;   // easy to forget!
a->next = n;
```
If you forget `a->next->prev = n`, the forward walk includes `n` but the backward walk skips it. Always check a doubly linked list change in **both** directions.

**Memory cost:** on a typical 64-bit system a `DNode` with one `int` takes 4 (data) + 4 (padding) + 8 + 8 = **24 bytes**, six times the 4 bytes the same `int` needs in an array.

### Circular lists: how to stop
A circular list has no `nullptr`, so `while (p)` never ends. Stop when you come back to the node where you started:
```cpp
Node* p = start;
do {
    cout << p->data << " ";
    p = p->next;
} while (p != start);
```
A `do-while` is used so that the start node is printed before the first test.

**Worked example: every second person leaves (Josephus).** Circle 1 2 3 4 5, `p` on 1. Each round: delete `p->next`, then move `p` on one node.

| Round | p before | Deleted | p after | Circle left |
|---|---|---|---|---|
| 1 | 1 | 2 | 3 | 1 3 4 5 |
| 2 | 3 | 4 | 5 | 1 3 5 |
| 3 | 5 | 1 | 3 | 3 5 |
| 4 | 3 | 5 | 3 | 3 |

Node 3 points to itself, so it is the last one left.

### Sentinel nodes: why they help
Without a sentinel, inserting at the front changes `head` itself, and deleting the first node is a special case. With a dummy node that never moves, "insert at the front" is just "insert after `dummy`":
```cpp
n->next = dummy->next;   // nullptr if the list was empty: still fine
dummy->next = n;
```
The same two lines work for an empty list and a full one.

### Analogy: train carriages
A singly linked list is a train where each carriage has a coupling only at its back: you can walk forward, never back. A doubly linked list has couplings at both ends. A circular list is a toy train on a closed track. A sentinel is an empty engine that is always at the front, so you never have to treat "the first carriage" specially.

## 3.5 Useful Two-Pointer Tricks

- **Middle node:** move `slow` by 1 and `fast` by 2; when `fast` reaches the end, `slow` is at the **middle**.
- **Cycle detection (Floyd):** if `fast` ever meets `slow`, the list **has a cycle**; if `fast` reaches `nullptr`, it does not.
- **k-th from the end:** advance one pointer k steps, then move both together.

### Why does slow/fast find the middle?
`fast` covers twice the distance of `slow`. When `fast` has gone the whole length, `slow` has gone half of it.

```cpp
Node* slow = head;
Node* fast = head;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
}
```

| List | Passes | slow ends on |
|---|---|---|
| 1 2 3 4 5 | (2,3), (3,5), then stop | **3** |
| 10 20 30 40 50 60 | (20,30), (30,50), (40,nullptr) | **40** (the second middle) |

With the test `while (fast->next && fast->next->next)` the loop stops one pass earlier on an even count and gives the **first** middle (30).

### Why does Floyd's algorithm work?
Once both pointers are inside a cycle, `fast` gains one node on `slow` every step, so the gap shrinks by one each time and must reach zero: they meet. Without a cycle, `fast` simply runs off the end.

**Trace:** 1 → 2 → 3 → 4 → 5 → back to 3.

| Step | slow | fast |
|---|---|---|
| start | 1 | 1 |
| 1 | 2 | 3 |
| 2 | 3 | 5 |
| 3 | 4 | 5 → 3 → **4** |

They meet on node 4: inside the cycle, but not necessarily at its first node. To measure the **cycle length**, stay on the meeting node and walk once round the loop, counting nodes.

### Why does k-th from the end work?
Put `lead` k nodes ahead of `trail`, then move both one step at a time. The gap stays exactly k, so when `lead` falls off the end (`nullptr`), `trail` is k nodes from the end.

**Trace:** list 10 20 30 40 50, k = 2. After the head start, `lead` is on 30.

| Move | lead | trail |
|---|---|---|
| 1 | 40 | 20 |
| 2 | 50 | 30 |
| 3 | nullptr | **40** |

## 3.6 Array vs Linked List

| Operation | Array | Linked list |
| --- | :-: | :-: |
| Access by index | **O(1)** | O(n) |
| Search (unsorted) | O(n) | O(n) |
| Insert/delete at **front** | O(n) | **O(1)** |
| Insert/delete at **end** | O(1) amortised (vector) | O(n), or **O(1) with a tail pointer** |
| Insert/delete in the **middle** (position known) | O(n) (shifting) | **O(1)** (after reaching the node, which costs O(n)) |
| Memory | Compact | Extra pointer per node |
| Cache locality | Excellent | Poor |
| Size | Fixed / resize needed | Grows freely |

**Careful with the tail pointer:** in a **singly** linked list a tail pointer makes *inserting* at the end O(1), but *deleting* the last node is still O(n), because the node before the tail must become the new tail and only a walk from the head can find it. That is why a stack built on a singly linked list pushes and pops at the **head**.

**Bug to recognise:** an `append` that links `tail->next = n` but forgets `tail = n` keeps re-linking the same old tail, so each new node replaces the previous one.

### Big O is not the whole story
Scanning 10 million `int`s is O(n) in both structures, but the array is usually many times faster: its values sit together, so each cache line the CPU loads holds many of them, while list nodes are scattered and each one cost its own `new`. Prefer a `vector` unless you really need cheap insertion in the middle or stable node addresses.

**Worked example: choosing a structure**

| Need | Best fit | Reason |
|---|---|---|
| Read the item at position i, often | array / vector | O(1) index access |
| Remove the current song and move on | doubly linked list | O(1) unlink of a known node |
| Move forward and back with wrap-around | circular doubly linked list | prev + next, and the ends join |
| LRU cache: find, move to front, evict, all O(1) | hash map + doubly linked list | map finds the node; prev/next relink it |
| Queue with removal at the front | linked list or deque | no shifting |

## 3.7 Sorted Linked Lists

A **sorted linked list** keeps its nodes in ascending (or descending) order at all times.

**Insert in order** (O(n)): walk until the next node's value is larger, then link the new node in.
```cpp
void insertSorted(Node*& head, int x) {
    Node* n = new Node(x);        // with the Node constructor from 3.3 (a constructor-less struct would use new Node{x, nullptr})
    if (!head || x < head->data) { n->next = head; head = n; return; }   // new smallest
    Node* cur = head;
    while (cur->next && cur->next->data < x) cur = cur->next;
    n->next = cur->next;
    cur->next = n;
}
```
- **Search** can stop early once values exceed the key, but it is still **O(n)**: **binary search does not work** on a linked list (no O(1) access to the middle).
- **Merge two sorted lists** in O(n + m): repeatedly take the smaller head (this is the merge step of merge sort on lists).
- Removing duplicates is easy: equal values are adjacent.
- Uses: priority queue with cheap removal of the minimum (O(1)) but O(n) insert; maintaining a small ordered list such as a top 10 leaderboard.

| Operation | Unsorted list | Sorted list | Sorted array |
|---|---|---|---|
| Insert | O(1) at head | O(n) | O(n) (shift) |
| Search | O(n) | O(n) (early exit) | **O(log n)** |
| Find min | O(n) | **O(1)** | O(1) |

### Why does insertSorted need the head check?
The walk only ever inserts **after** `cur`, and `cur` starts on the head. So a value smaller than the head could never be placed in front of it. Trace it on 5 → 7 → 9:

| Insert | Path of cur | Result |
|---|---|---|
| 8 | 5 → 7 (stops, since 9 < 8 is false) | 5 7 8 9 |
| 3 (with the head check) | none: 3 < 5, becomes the head | 3 5 7 8 9 |
| 3 (if the head check were missing) | stays on 5 (7 < 3 is false) | 5 3 7 8 9 — broken order |

### Worked example: merging
Merge 1 → 4 → 7 with 2 → 3 → 9 → 10:

| Compare | Take | Merged so far |
|---|---|---|
| 1 vs 2 | 1 | 1 |
| 4 vs 2 | 2 | 1 2 |
| 4 vs 3 | 3 | 1 2 3 |
| 4 vs 9 | 4 | 1 2 3 4 |
| 7 vs 9 | 7 | 1 2 3 4 7 |
| first list empty | link 9 → 10 | 1 2 3 4 7 9 10 |

5 comparisons. At most n + m − 1 are ever needed, which is why merging is O(n + m).

### Worked example: removing duplicates
```cpp
Node* p = head;                         // list 1 1 2 3 3 3 4
while (p && p->next) {
    if (p->data == p->next->data) {     // duplicate next door
        Node* d = p->next;
        p->next = d->next;
        delete d;                       // stay on p: the new next may be equal too
    } else {
        p = p->next;
    }
}                                       // result: 1 2 3 4
```
The key detail is that `p` **does not move** after a deletion. If it did, the third 3 would never be compared with the first and one duplicate would survive. The same mistake appears in "remove every node equal to x" loops.

## 3.8 Memory Management and Garbage Collection

Every data structure lives in memory, and memory must be **allocated** and later **freed**.

### Where data lives
| Region | Holds | Managed by | Lifetime |
|---|---|---|---|
| **Stack** | Local variables, function call frames | Automatic (push/pop on call/return) | Until the function returns |
| **Heap (free store)** | Nodes created with `new` / `malloc` (linked lists, trees) | Programmer (C/C++) or garbage collector (Java, Python, C#) | Until freed or collected |
| Static / global | Globals, `static` variables | Compiler | Whole program |

**Worked example:** inside a function, `Node* n = new Node(5);` creates two things. The pointer `n` is a local, so it is on the **stack** and vanishes at return. The `Node` is on the **heap** and stays until `delete`. That is why a function can safely return `n`, but must never return the address of a local object:
```cpp
Node* bad() {
    Node local(5);
    return &local;      // dangling: local dies when bad() returns
}
```

### Manual memory management (C/C++)
- `new` / `delete`, `new[]` / `delete[]`, `malloc` / `free`.
- **Memory leak:** heap memory that is no longer reachable but never freed (e.g. deleting a linked list by setting `head = nullptr` without deleting nodes).
- **Dangling pointer:** a pointer still used after its memory was freed.
- **Double free:** freeing the same block twice.
- **Fragmentation:** free memory split into small gaps so a large request fails even though total free space is enough.
- Allocation strategies for free blocks: **first fit**, **best fit**, **worst fit**; free blocks are often kept in a **free list** (a linked list of available blocks).
- Modern C++: **RAII** and smart pointers (`unique_ptr`, `shared_ptr`) free memory automatically when the owner goes out of scope.

**Freeing a whole list correctly:** save the next address **before** freeing the current node.
```cpp
while (head) {
    Node* t = head->next;   // save first
    delete head;            // (free(head) in C)
    head = t;
}
```
The tempting `for (Node* p = head; p; p = p->next) delete p;` reads `p->next` from a node that was just freed: use after free.

**Dangling pointer, traced:**
```cpp
Node* p = new Node(7);
Node* q = p;        // two pointers, one node
delete p;           // node freed
cout << q->data;    // undefined behaviour: q dangles
```

### Worked example: first, best and worst fit
Free blocks in address order: 100, 500, 200, 300, 600 KB. A request for 212 KB:

| Strategy | Rule | Block chosen | Leftover |
|---|---|---|---|
| First fit | first block big enough | 500 | 288 |
| Best fit | smallest block big enough | 300 | 88 |
| Worst fit | largest block | 600 | 388 |

Now run first fit on the requests 212, 417, 112, 426 KB in order:

| Request | Free blocks before | Chosen | Free blocks after |
|---|---|---|---|
| 212 | 100, 500, 200, 300, 600 | 500 | 100, 288, 200, 300, 600 |
| 417 | 100, 288, 200, 300, 600 | 600 | 100, 288, 200, 300, 183 |
| 112 | 100, 288, 200, 300, 183 | 288 | 100, 176, 200, 300, 183 |
| 426 | 100, 176, 200, 300, 183 | none | must wait |

959 KB is free in total, but no single block holds 426 KB: that is **external fragmentation**. Best fit would place all four (212 → 300, 417 → 500, 112 → 200, 426 → 600).

### RAII in one example
```cpp
struct T { ~T() { cout << "freed "; } };
{
    unique_ptr<T> a = make_unique<T>();
    cout << "in ";
}                   // a goes out of scope here: the T is deleted
cout << "out";      // prints: in freed out
```
**Analogy:** a hotel key card that checks you out automatically when you walk out of the building. You cannot forget to check out.

But `shared_ptr` counts references, so two objects that hold `shared_ptr`s to **each other** keep each other's count at 1 and are never freed. Make one of the links a `weak_ptr` to break the cycle.

### Garbage collection (automatic)
The runtime finds objects that are **unreachable** from the program's **roots** (stack variables, globals, registers) and reclaims them.

| Technique | How | Strength | Weakness |
|---|---|---|---|
| **Reference counting** | Each object counts references to it; freed when count hits 0 | Immediate, simple | **Cannot free cycles** (A → B → A); count updates cost time |
| **Mark and sweep** | Mark everything reachable from roots (graph traversal: DFS/BFS), then sweep away unmarked objects | Handles cycles | Pauses the program; leaves fragmentation |
| **Mark and compact** | Mark, then slide live objects together | No fragmentation | Must update pointers |
| **Copying (semi space)** | Copy live objects to a fresh half of the heap | Fast allocation, no fragmentation | Uses half the memory |
| **Generational** | Most objects die young: collect the young generation often, the old one rarely | Fast in practice (Java, .NET, Python's cycle collector) | More complex |

**Example:** in Java, after `head = null;` every node of the linked list becomes unreachable, and the garbage collector frees them. In C++ the same line **leaks** every node.

### Worked example: what does mark and sweep free?
Roots → A. References: A → B, B → C, D → E, E → D.

| Phase | Work | Result |
|---|---|---|
| Mark | traverse from the roots: A, then B, then C | A, B, C marked |
| Sweep | free every unmarked object | **D and E freed** |

D and E point to each other, so reference counting would keep both (each count is 1). Mark and sweep frees them because no root reaches them. **Reachability, not counts, is what a tracing collector checks.**

**Analogy:** reference counting is like keeping a library book as long as somebody's name is on the borrowing card, even if those somebodies are two books listed on each other's cards. Mark and sweep is like a librarian who starts from the members actually in the building and keeps only the books they can trace a path to.

**Exam tips**
- Reference counting fails on **cyclic** structures (e.g. a doubly linked list or a graph with cycles).
- Mark and sweep is essentially a **graph traversal** from the roots.
- `delete` on a pointer to an array allocated with `new[]` must be `delete[]`.
- CPython uses reference counting **plus** a cycle collector, which is what frees a doubly linked list whose prev/next links keep every count above zero.

## 3.9 Common Mistakes to Avoid
1. **Wrong order when inserting:** `p->next = n; n->next = p->next;` makes `n` point to itself and loses the rest of the list. Save first: `n->next = p->next; p->next = n;`.
2. **Reversing without saving next:** flipping `cur->next` before saving it cuts the list after the first node.
3. **Forgetting the head case** in sorted insert, delete or "remove all x": a new smallest value or a matching first node needs special handling (or a sentinel).
4. **Moving the pointer after a deletion** in duplicate-removal loops: one of two adjacent matches survives.
5. **Forgetting `tail = n`** in an append with a tail pointer.
6. **Forgetting the back link** in a doubly linked list (`a->next->prev = n`); always check both directions.
7. **`while (p)` on a circular list:** it never ends; stop when you return to the start node.
8. **Using a node after `delete`/`free`**, including `p = p->next` after `delete p`.
9. **`head = nullptr` to "delete" a list in C++:** every node leaks. (In Java/Python it is fine.)
10. **Thinking a tail pointer makes deleting the last node O(1)** in a singly linked list. It does not.
11. **Thinking Big O tells the whole story:** a vector scan beats a list scan by a wide margin thanks to the cache.
12. **Keeping a pointer into a vector across `push_back`:** a reallocation leaves it dangling.
13. **`delete` instead of `delete[]`** for memory from `new[]`.

## 3.10 Check Yourself (answers below)
1. An `int` array starts at 4000 with 4-byte ints. What is the address of `A[9]`?
2. What does this print? `head` starts as `nullptr`, then `pushFront` is called with 5, then 6, then 7, then `print(head)`.
3. A singly linked list is 1 → 2 → 3 → 4 → 5 → 6. Using `while (fast && fast->next)`, which node is `slow` on at the end?
4. A dynamic array starts with capacity 1 and doubles when full. What is its capacity after 17 appends?
5. Why can reference counting not free a doubly linked list whose head pointer was dropped?
6. Free blocks are 100, 500, 200, 300, 600 KB. Which block does worst fit choose for a 150 KB request?

**Answers:**

1. 4000 + 9 × 4 = 4036.
2. 7 6 5 (front insertion reverses the arrival order).
3. Node 4 (passes: (2,3), (3,5), (4,nullptr); the second of the two middles).
4. 32 (1, 2, 4, 8, 16 are full after 16 appends; the 17th forces 32).
5. Each node is referred to by its neighbours' prev and next pointers, so no count ever reaches 0, even though the program can no longer reach the list.
6. 600 KB, the largest free block.

## 3.11 Quick Revision Box

- Array: contiguous, **O(1) access** (base + i × size), O(n) insert/delete in the middle.
- Row-major (C/C++): `M[i][j]` is at base + (i × C + j) × size.
- Vector doubles when full: amortised O(1) append; growth invalidates pointers into it.
- Linked list: nodes + pointers, **O(1) insert at head**, O(n) access.
- Insert after p: `n->next = p->next; p->next = n;`. Delete after p: save, relink, delete.
- Reverse a list with three pointers (`prev`, `head`, `nxt`); recursion uses O(n) stack.
- Doubly linked: O(1) delete of a known node; update **both** neighbours; more memory.
- Circular: stop when you get back to the start. Sentinel: no empty-list special case.
- **Slow/fast pointers** find the middle and detect cycles; a k-step head start finds k-th from the end.
- Sorted list: O(n) insert, O(1) min, no binary search; merge in O(n + m).
- Arrays win on speed of access and cache use; lists win on flexible insertion.
- Always **free** (`delete`) removed nodes to avoid leaks; save next before freeing.
- Reference counting misses cycles; mark and sweep traces from the roots; generational collects the young often.

---

# 4. Stacks

## 4.1 The Big Idea

A **stack** is a collection where you can only add and remove at **one end (the top)**. It follows **LIFO: Last In, First Out**.

That one rule is the whole idea. You never reach into the middle and you never touch the bottom. The item you added most recently is always the next one you get back.

### Analogy: Pile of plates

You put a plate on top, and you take a plate from the top. The plate you placed last is the first one you remove.

### Why is such a limited structure useful?
Many problems have a "most recent thing first" shape:
- The bracket you opened **last** must be closed **first**.
- The edit you made **last** is the one **Undo** should reverse.
- The function called **last** must **return first** before its caller can continue.

Whenever a problem says "go back to the most recent one", think **stack**. Because a stack only ever works at the top, every operation is quick, and the code that uses it is short and hard to get wrong.

> **How to study this chapter:** for each trace table, cover the right-hand column, work out the stack yourself on paper, then check. Tracing a stack by hand is exactly what NSCT questions test.

## 4.2 Operations (all **O(1)**)

| Operation | Meaning |
| --- | --- |
| `push(x)` | Add x on top |
| `pop()` | Remove the top element |
| `top()` / `peek()` | Look at the top without removing |
| `isEmpty()` | Is the stack empty? |

- **Overflow:** push onto a **full** (array-based) stack. **Underflow:** pop/peek on an **empty** stack.

### Why are they all O(1)?
Each operation touches **only the top**. A push writes one slot and moves the top marker up by one; a pop moves it down by one. Nothing is shifted and nothing is searched, so the work does not depend on how many items are stored.

What a stack is **not** good at: finding a value or reading the middle item. To do that you must pop items one by one, so it costs **O(n)**. A stack holding n items uses **O(n)** space.

### Worked example: a sequence of operations
Start with an empty stack. Do: push 5, push 8, pop, push 2, push 9, pop, peek.

| Step | Operation | Stack (bottom → top) | Returned |
| :-: | --- | --- | :-: |
| 1 | push 5 | 5 | |
| 2 | push 8 | 5, 8 | |
| 3 | pop | 5 | 8 |
| 4 | push 2 | 5, 2 | |
| 5 | push 9 | 5, 2, 9 | |
| 6 | pop | 5, 2 | 9 |
| 7 | peek | 5, 2 | 2 |

Notice that peek returns 2 but does **not** change the stack.

### Worked example: overflow is about items, not pushes
An array stack has room for **3** items. Do: push A, push B, pop, push C, push D, push E.

| Step | Stack | Comment |
| --- | --- | --- |
| push A | A | |
| push B | A, B | |
| pop | A | frees a slot |
| push C | A, C | |
| push D | A, C, D | now full |
| push E | **overflow** | no free slot |

Counting pushes (five) would wrongly suggest D overflows. Always count the **items currently stored**.

## 4.3 Implementation

```cpp
// Array-based stack
class Stack {
    int a[100];
    int topIdx = -1;
public:
    void push(int x) { if (topIdx < 99) a[++topIdx] = x; }       // else overflow
    int  pop()       { return a[topIdx--]; }                      // check empty first
    int  top() const { return a[topIdx]; }
    bool empty() const { return topIdx == -1; }
};

// STL
#include <stack>
stack<int> s;
s.push(10); s.push(20); s.push(30);
cout << s.top();        // 30
s.pop();
cout << s.top();        // 20
```

A stack can also be built on a **linked list** (push/pop at the head, no size limit).

### Why `topIdx` starts at -1, and why `++` and `--` sit where they do
`topIdx` is the **index of the top item**. An empty stack has no top item, so it uses -1.
- `a[++topIdx] = x` moves the index up **first**, then writes: the first push writes `a[0]`.
- `a[topIdx--]` reads the top **first**, then moves the index down.

Swap them and you get a bug. `a[--topIdx]` moves down **before** reading, so it skips the real top:

```cpp
int a[10], topIdx = -1;
a[++topIdx] = 10;  a[++topIdx] = 20;  a[++topIdx] = 30;   // topIdx = 2
cout << a[--topIdx];    // prints 20, not 30 (BUG: should be a[topIdx--])
```

| After | topIdx | a[0] | a[1] | a[2] |
| --- | :-: | :-: | :-: | :-: |
| push 10 | 0 | 10 | | |
| push 20 | 1 | 10 | 20 | |
| push 30 | 2 | 10 | 20 | 30 |
| `a[--topIdx]` | 1 → reads a[1] = **20** | | | |

### Important facts about the STL `std::stack`
- `s.pop()` returns **void**. `int x = s.pop();` is a **compilation error**. Read first, then remove:
  ```cpp
  int x = s.top();
  s.pop();
  ```
- `top()` and `pop()` on an **empty** `std::stack` are **undefined behaviour**. Nothing checks for you, so test `s.empty()` first.
- `s.size()` gives the number of items.

### Array stack vs linked-list stack
| | Array-based | Linked-list (at the head) |
| --- | --- | --- |
| push / pop / top | O(1) | O(1) |
| Capacity | fixed (can overflow), unless it grows | grows until memory runs out |
| Extra memory | unused slots | one pointer per node |
| Cache friendliness | good (items side by side) | weaker (nodes scattered) |

Why push and pop at the **head** of a singly linked list? The head is reachable in one step. The tail of a singly linked list is easy to add to if you keep a tail pointer, but removing from it needs the node before it, which means walking the whole list: O(n).

### Growing array stack (like `vector`): why push is still O(1) amortised
If the array doubles when full, starting at capacity 1, then pushing 1,000 items resizes at sizes 1, 2, 4, ..., 512: **10 resizes**, ending with capacity 1024. Each resize copies items, but the total copying is less than 2n, so on average each push costs O(1). This is called **amortised O(1)**.

### The same idea in other languages
| Language | Stack type | push | pop (and returns?) | peek |
| --- | --- | --- | --- | --- |
| C++ | `std::stack<int>` | `push(x)` | `pop()` returns **void** | `top()` |
| Java | `ArrayDeque<Integer>` (recommended) | `push(x)` | `pop()` returns the item | `peek()` |
| Java | `Stack<Integer>` (older) | `push(x)` | `pop()` returns the item | `peek()` |
| Python | `list` | `append(x)` | `pop()` returns the item | `s[-1]` |

Traps that change answers:
- Java `Stack` prints **bottom to top**: after pushing 1, 2, 3, `System.out.println(s)` shows `[1, 2, 3]`. Java `ArrayDeque` prints **top to bottom**: `[3, 2, 1]`.
- Java `Stack` extends `Vector`, so it also has `get(0)` (the bottom item). That breaks the pure LIFO idea.
- Java `Stack.search(x)` counts from the **top starting at 1**, and gives -1 if x is missing.
- Python `s.pop(0)` removes from the **front**, which turns the list into a queue and costs O(n). Use `s.pop()`.
- Python `[].pop()` raises `IndexError` (underflow).

## 4.4 Applications

- **Function call stack** (each call = a frame; recursion).
- **Undo/redo**, browser **back** button.
- **Balanced brackets**, syntax checking in compilers.
- **Expression evaluation** and **infix → postfix** conversion.
- **Depth-First Search (DFS)** and **backtracking** (mazes, puzzles).
- **Reversing** a string or list.

### The call stack, step by step
When `main()` calls `load()`, and `load()` calls `parse()`, each call **pushes a frame** (its local variables, arguments and return address). A frame is **popped** only when its function returns.

| Moment | Call stack (bottom → top) |
| --- | --- |
| program starts | main |
| main calls load | main, load |
| load calls parse | main, load, **parse** |
| parse returns | main, load |
| load returns | main |

Two results follow from this:
1. **Recursion depth is limited.** Each nested call adds a frame. If a thread has an 8 MiB stack and each frame uses 64 bytes, the deepest recursion is about 8 × 1024 × 1024 / 64 = **131,072** calls. Going deeper causes a **stack overflow**. Python stops earlier on purpose: its default limit is 1000 frames, after which it raises `RecursionError`.
2. **Never return the address of a local variable.** The local lives in the frame, and the frame is popped when the function returns, so the pointer **dangles**.

Worked example: how many frames does `f(4)` need?
```cpp
int f(int n) { return (n == 0) ? 1 : n * f(n - 1); }
```
`f(4)` calls `f(3)`, `f(2)`, `f(1)`, `f(0)`. None returns until `f(0)` reaches the base case, so **5 frames** are on the stack at the deepest point. The answer is 4 × 3 × 2 × 1 × 1 = 24.

### Undo and redo with two stacks
Undo pops from the **undo** stack and pushes onto the **redo** stack; redo does the reverse. Type A, B, C, then Undo, Undo, Redo:

| Action | Undo stack | Redo stack | Text |
| --- | --- | --- | --- |
| type A, B, C | A, B, C | | ABC |
| Undo | A, B | C | AB |
| Undo | A | C, B | A |
| Redo | A, B | C | **AB** |

Redo brings back **B**, the most recently undone action. A new edit usually **clears** the redo stack.

### Browser Back and Forward
The same pattern: Back pushes the current page onto Forward and pops Back. Visiting a new page pushes the current page onto Back and **clears Forward**. Visit A, B, C, press Back twice, visit D: Back = [A], Forward = [ ] (D wiped it), current page D.

### Reversing with a stack
Push items, then pop them all: they come out in reverse. If each item is a **word**, the word order reverses but each word keeps its spelling:
```cpp
// push "stacks", "are", "fun"  →  pops print: fun are stacks
```

### DFS with an explicit stack
Replace recursion by a loop and a stack: pop a node, visit it, push its neighbours. Because the **last neighbour pushed comes out first**, neighbours pushed in the order B, C are explored C first.

Graph: A → B, C; B → D; C → E.

| Pop | Visit | Push | Stack after (bottom → top) |
| --- | --- | --- | --- |
| A | A | B, C | B, C |
| C | C | E | B, E |
| E | E | | B |
| B | B | D | D |
| D | D | | (empty) |

Order: **A C E B D**. (A queue instead of a stack would give breadth-first order A B C D E.) An explicit stack lives on the heap, so it also avoids the call-stack overflow that deep recursion can cause.

### Two classic stack tricks
**Min-stack:** keep a second stack of minimums. Push x onto it when x ≤ its top; when you pop a value equal to its top, pop it too. Then `getMin()` is the top of the second stack, in O(1). Use **≤**, not <, or duplicates of the minimum break it.

**Next greater element (monotonic stack):** scan left to right; the stack holds indexes still **waiting** for a bigger value. When a bigger value arrives, pop and answer them.

For a = {4, 5, 2, 25}:

| i | a[i] | Pops (answered) | Stack of indexes after |
| :-: | :-: | --- | --- |
| 0 | 4 | | 0 |
| 1 | 5 | index 0 gets 5 | 1 |
| 2 | 2 | | 1, 2 |
| 3 | 25 | index 2 gets 25, index 1 gets 25 | 3 |

Result: **5 25 25 -1**. There is a loop inside a loop, but each index is pushed once and popped at most once, so the total time is **O(n)** (amortised). The **stock span** problem uses the same idea.

### A queue from two stacks
Enqueue pushes onto IN. Dequeue pops from OUT; only when OUT is empty, move everything from IN to OUT (this reverses the order into FIFO). Each item moves at most once, so each operation is O(1) amortised.

## 4.5 Balanced Brackets

```cpp
bool balanced(string s) {                   // assumes s contains only ( ) { } [ ]
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') st.push(c);
        else {
            if (st.empty()) return false;
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == '}' && t != '{') || (c == ']' && t != '['))
                return false;
        }
    }
    return st.empty();
}
```

**Trace for `({[]})`:** push `(`, push `{`, push `[` → see `]` matches `[` → see `}` matches `{` → see `)` matches `(` → stack empty → **true**. **Trace for `([)]`:** push `(`, push `[` → see `)` but top is `[` → **false**.

### Why a stack and not just counters?
The bracket opened **last** must close **first**. That is LIFO. Counting is not enough:
- `)(` has one of each, but the first `)` has nothing to close. (A counter that only checks the final total says "balanced"; the stack version sees an empty stack at once.)
- `([)]` has matching counts for each type, but the pairs **cross** instead of nesting.

### The three ways to fail
| Input | Where it fails | Why |
| --- | --- | --- |
| `{(})` | 3rd character `}` | top is `(`, wrong type |
| `)(` | 1st character `)` | stack is empty: nothing to close |
| `{[()()]` | end of string | `{` is still on the stack |

### Cost
Time **O(n)**: each character is pushed and popped at most once. Worst-case space **O(n)**: a string of only openers, like `((((`, pushes everything and pops nothing. A string of only closers fails at the first character and uses O(1).

The same method checks nested HTML or XML tags: push each opening tag name, and on a closing tag pop and compare names.

## 4.6 Postfix (Reverse Polish) Expressions

| Infix | Postfix | Prefix |
| --- | --- | --- |
| A + B | A B + | + A B |
| A + B \* C | A B C \* + | + A \* B C |
| (A + B) \* C | A B + C \* | \* + A B C |

**Precedence:** `^` (highest, right-associative) > `*` `/` > `+` `-`. **Postfix needs no brackets** and is evaluated with a stack.

**Evaluating postfix:** read left to right; a **number is pushed**; an **operator pops two operands** (the **first popped is the right operand**), computes and pushes the result.

**Trace of `5 6 2 + * 12 4 / -`:**

| Token | Stack (bottom → top) |
| :-: | --- |
| 5 | 5 |
| 6 | 5, 6 |
| 2 | 5, 6, 2 |
| + | 5, **8** |
| \* | **40** |
| 12 | 40, 12 |
| 4 | 40, 12, 4 |
| / | 40, **3** |
| − | **37** |

**Answer: 37**, which equals the infix `5 * (6 + 2) - 12 / 4`.

### Why does postfix need no brackets?
In postfix every operator comes **right after** its two operands are ready. The position of the operator already says which values it uses, so there is nothing for brackets to decide. A computer can evaluate it in one left-to-right pass with one stack.

### Why is the first popped value the right operand?
The left operand was pushed **earlier**, so it sits **underneath**. For `9 3 /`: 9 is pushed, then 3; the first pop gives 3 (right), the second gives 9 (left), and the answer is 9 / 3 = 3. Getting this backwards gives 3 / 9, which is 0 in integer division. In code:
```cpp
int b = st.top(); st.pop();   // right operand
int a = st.top(); st.pop();   // left operand
st.push(a - b);               // a - b, NOT b - a
```

### Worked example: `8 2 3 * -`
| Token | Stack |
| :-: | --- |
| 8 | 8 |
| 2 | 8, 2 |
| 3 | 8, 2, 3 |
| \* | 8, **6** |
| − | **2** |

Answer **2** (infix `8 - 2 * 3`). The largest the stack ever got was 3 values.

### Worked example with right-associative `^`: `2 3 2 ^ ^`
Push 2, 3, 2. The first `^` gives 3² = 9 (stack 2, 9). The second `^` pops 9 (right) and 2 (left): 2⁹ = **512**. This is 2 ^ (3 ^ 2), not (2 ^ 3) ^ 2 = 64.

### How to spot an invalid postfix string
A valid string never pops from an empty stack and ends with **exactly one** value.

| String | Result |
| --- | --- |
| `3 4 + 5 *` | valid: 35 |
| `3 + 4 5 *` | `+` finds only one value (underflow) |
| `3 4 5 +` | ends with two values (3 and 9) |
| `3 4 + *` | `*` finds only one value |

### Language note
The same evaluator gives different answers in different languages when `/` appears. For `7 2 / 3 *`: C++ with `int` gives 7 / 2 = 3, then **9**; Python 3's `/` gives 3.5, then **10.5** (use `//` in Python for integer division).

### Prefix expressions
Prefix puts the operator **before** its operands. Evaluate it by scanning **right to left** with a stack; now the **first** value popped is the **left** operand. For `- * 3 4 5`: push 5, 4, 3; `*` gives 3 × 4 = 12; `-` gives 12 − 5 = **7**.

**Infix → postfix with a stack (idea):** operands go straight to the output; an operator pops operators of **higher or equal precedence** from the stack first, then is pushed; `(` is pushed, `)` pops until `(`.

(Exception: because `^` is right-associative, an incoming `^` does **not** pop another `^`. So `A ^ B ^ C` becomes `A B C ^ ^`.)

### Worked example: converting `A + B * C - D`
| Token | Action | Output | Operator stack |
| :-: | --- | --- | --- |
| A | to output | A | |
| + | push | A | + |
| B | to output | A B | + |
| \* | higher than +, push | A B | + \* |
| C | to output | A B C | + \* |
| − | pop \* (higher), pop + (equal), push − | A B C \* + | − |
| D | to output | A B C \* + D | − |
| end | pop everything | A B C \* + D − | |

Result: **A B C \* + D −**. Popping operators of **equal** precedence is what keeps `+` and `−` working left to right.

### Worked example: converting `A * (B + C) / D`
| Token | Output | Operator stack |
| :-: | --- | --- |
| A | A | |
| \* | A | \* |
| ( | A | \* ( |
| B | A B | \* ( |
| + | A B | \* ( + |
| C | A B C | \* ( + |
| ) | A B C + | \* |
| / | A B C + \* | / |
| D | A B C + \* D | / |
| end | A B C + \* D / | |

### Converting back: postfix → infix
Use a stack of **expressions**. For `A B C - * D +`: push A, B, C; `-` makes (B − C); `*` makes A * (B − C); push D; `+` makes **A * (B − C) + D**.

### Which pop orders can a stack produce?
Push 1, 2, 3 in order, popping whenever you like. Five orders are possible: 1 2 3, 1 3 2, 2 1 3, 2 3 1, 3 2 1. The order **3 1 2** is impossible: after 3 is popped, 2 is above 1, so 1 cannot come next. (The count 5 is the Catalan number C₃.)

## 4.7 Common Mistakes to Avoid
1. **Popping in the wrong operand order:** in postfix the first value popped is the **right** operand. `10 4 -` is 6, not −6.
2. **Storing the result of `pop()` in C++:** `std::stack::pop()` returns `void`. Use `top()` then `pop()`.
3. **Calling `top()` or `pop()` on an empty stack:** undefined behaviour in C++, `IndexError` in Python, `EmptyStackException` from Java `Stack`. Check `empty()` first.
4. **Mixing up pre- and post-decrement in an array stack:** pop is `a[topIdx--]`, not `a[--topIdx]`.
5. **Counting pushes instead of items** when deciding if an array stack is full.
6. **Checking brackets with counters only:** they accept `)(` and crossed pairs like `([)]`.
7. **Forgetting the final empty check:** `((` never fails during the scan; it fails only because the stack is not empty at the end.
8. **Treating `^` as left-associative:** `A ^ B ^ C` is `A B C ^ ^`, and `2 ^ 3 ^ 2` is 512.
9. **Using `pop(0)` on a Python list:** that removes the oldest item (queue behaviour) and costs O(n).
10. **Expecting Java `Stack` to print top first:** it prints bottom to top; `ArrayDeque` prints top first.
11. **Assuming recursion can go as deep as you like:** every call uses a frame; very deep recursion overflows the call stack.

## 4.8 Check Yourself (answers below)
1. Start empty: push 3, push 6, pop, push 1, push 4, pop. What is on top, and how many items remain?
2. Evaluate the postfix expression `6 3 - 2 4 * +`.
3. Convert the infix `(A - B) * C + D` to postfix.
4. Why does `int x = s.pop();` fail to compile for a C++ `std::stack<int> s`?
5. Is `[{()}]()` balanced? Is `[(])` balanced? Give the reason for the second.
6. A recursive function uses 128 bytes per call, and the stack is 1 MiB (1,048,576 bytes). About how deep can it go?

**Answers:**

1. Top is **1**, and **2** items remain (stack 3, 1).
2. **11**: 6 − 3 = 3, then 2 × 4 = 8, then 3 + 8 = 11.
3. **A B - C * D +**.
4. Because `pop()` returns `void`; read the value with `top()` first, then call `pop()`.
5. `[{()}]()` is **balanced**. `[(])` is **not**: when `]` arrives, the top of the stack is `(`.
6. About **8,192** calls (1,048,576 / 128).

## 4.9 Quick Revision Box

- Stack = **LIFO**; push, pop, top, isEmpty are all **O(1)**.
- Underflow = pop when empty; overflow = push when full.
- Uses: call stack, undo, bracket matching, postfix evaluation, DFS.
- Postfix: operand → push; operator → pop two, apply, push result.
- Balanced brackets: push openers, pop and match on closers; stack must end **empty**.
- First value popped = **right** operand (postfix). Prefix: scan right to left.
- Infix → postfix: pop operators of higher or equal precedence before pushing; `^` is right-associative and does not pop another `^`.
- Array stack: `topIdx = -1` when empty; push `a[++topIdx] = x`; pop `a[topIdx--]`.
- C++ `std::stack::pop()` returns void; `top()` on an empty stack is undefined behaviour.
- Linked-list stack: push and pop at the **head**; no fixed size, one pointer per node.
- Doubling array: push is O(1) **amortised**.
- Monotonic stack (next greater, stock span): O(n) because each item is pushed and popped at most once.
- Searching a stack or reading its middle is O(n); a stack of n items needs O(n) space.

---

# 5. Queues and Deques

## 5.1 The Big Idea

A **queue** adds items at the **rear** and removes them from the **front**. It follows **FIFO: First In, First Out**. A **deque** (double-ended queue, pronounced "deck") allows insertion and removal at **both ends**.

Put simply:
- A queue is **fair**: whoever waited longest goes next.
- A stack is the opposite: the newest item goes next (LIFO).
- A deque can act like either one, because you choose which end to use.

If you can trace a queue by hand (write the items in a row, front on the left), you can answer most NSCT questions on this topic. The rest of the chapter shows how, with worked examples.

### Analogy: Ticket counter

The person who joined the line first is served first. New people join at the back.

*Deque analogy:* a train with doors at both ends. Passengers can get on or off at the front or at the back, but never in the middle.

### Why does a queue work like this?
Many real tasks must be handled **in the order they arrived**: print jobs, keyboard key presses, network packets, customers. If newer work could jump ahead, older work could wait forever ("starvation"). A queue makes the waiting order the serving order, so nothing is skipped.

## 5.2 Queue Operations (all **O(1)**)

| Operation | Meaning |
| --- | --- |
| `enqueue(x)` / `push(x)` | Add at the **rear** |
| `dequeue()` / `pop()` | Remove from the **front** |
| `front()` | Look at the first element |
| `back()` | Look at the last element |
| `isEmpty()` | Is the queue empty? |

```cpp
#include <queue>
queue<int> q;
q.push(10); q.push(20); q.push(30);
cout << q.front();     // 10
q.pop();               // removes 10
cout << q.front();     // 20
```

### Two words you must know
- **Overflow:** enqueue into a queue that is already full (fixed-size array).
- **Underflow:** dequeue (or front) on an empty queue. Always check `empty()` first.

### Worked example: trace a std::queue
```cpp
queue<int> q;
q.push(5); q.push(8); q.push(2);
q.pop();
q.push(7);
cout << q.front() << " " << q.back() << " " << q.size();   // 8 7 3
```
| Step | Queue (front ... rear) | front | back | size |
| --- | --- | :-: | :-: | :-: |
| push 5, 8, 2 | 5 8 2 | 5 | 2 | 3 |
| pop | 8 2 | 8 | 2 | 2 |
| push 7 | 8 2 7 | 8 | 7 | 3 |

### Watch out: C++ `pop()` returns nothing
In the STL, `pop()` has return type `void`. It removes the front item but does **not** give it back.
```cpp
int x = q.pop();          // compile error: pop() returns void
int x = q.front(); q.pop();   // correct: read first, then remove
```

## 5.3 Building a Queue: Why Not a Plain Array?

There are three common ways to store a queue. Compare their costs:

| Implementation | enqueue | dequeue | Problem |
| --- | :-: | :-: | --- |
| Array, dequeue at index 0 by shifting the rest left | O(1) | **O(n)** | every dequeue moves all remaining items |
| Simple array, `front++` and `rear++`, no wrap | O(1) | O(1) | dequeued front slots are **wasted**; queue reports "full" too early |
| **Circular array** (`% N`) | O(1) | O(1) | fixed capacity |
| Linked list with **head and tail** pointers | O(1) | O(1) | one memory allocation per node |

### Worked example: the "false full" simple queue
Size 5, `rear++` on enqueue, `front++` on dequeue, full when `rear == 4`.

| Step | Slots 0 1 2 3 4 | front | rear | items |
| --- | --- | :-: | :-: | :-: |
| enqueue 5 items | A B C D E | 0 | 4 | 5 |
| dequeue 3 | – – – D E | 3 | 4 | 2 |
| enqueue F | **refused: rear == 4** | 3 | 4 | 2 |

Three slots are free, but the queue says it is full. The circular queue in 5.4 fixes this by letting `rear` wrap back to index 0.

### Linked list queue: which end is which?
With a singly linked list, keep **head = front** and **tail = rear**:
- Enqueue at the tail: `tail->next = node; tail = node;` is O(1).
- Dequeue at the head: `head = head->next;` is O(1).
- The other way round would be slow: removing the **tail** needs the node *before* it, and a singly linked list can only find that by walking from the head, O(n).
- Without a tail pointer, enqueue must walk the whole list to find the end, O(n).

## 5.4 Circular Queue

In a simple array queue, dequeued slots at the front are **wasted** (the rear hits the end even though space exists). A **circular queue** **wraps around** using the **modulo** operator.

```cpp
class CQueue {
    int a[5];
    int front = 0, rear = -1, cnt = 0;
public:
    bool enqueue(int x) {
        if (cnt == 5) return false;          // full
        rear = (rear + 1) % 5;               // wrap around
        a[rear] = x; cnt++;
        return true;
    }
    bool dequeue(int& x) {
        if (cnt == 0) return false;          // empty
        x = a[front];
        front = (front + 1) % 5;             // wrap around
        cnt--;
        return true;
    }
};
```

**Trace (capacity 5):**

| Operation | Array index 0 1 2 3 4 | front | rear | count |
| --- | --- | :-: | :-: | :-: |
| enqueue 10, 20, 30, 40 | 10 20 30 40 – | 0 | 3 | 4 |
| dequeue × 2 (removes 10, 20) | – – 30 40 – | 2 | 3 | 2 |
| enqueue 50 | – – 30 40 50 | 2 | 4 | 3 |
| enqueue 60 (**wraps to index 0**) | 60 – 30 40 50 | 2 | 0 | 4 |
| enqueue 70 | 60 70 30 40 50 | 2 | 1 | **5 (full)** |

Queue order from front: **30, 40, 50, 60, 70**.

**Full/empty detection:** with a **count variable** (as above) full is `cnt == N`. Without a counter, full is `(rear + 1) % N == front` and **one slot is left unused** so that full and empty can be told apart.

### Why does `% N` work?
`x % N` is always between 0 and N − 1. So `(rear + 1) % N` counts 0, 1, 2, ..., N − 1 and then goes back to 0, like the hours on a clock face: one hour after 12 is 1, not 13.

*Analogy: a round table with 5 numbered seats. When you reach seat 4, the next seat is seat 0 again.*

### Useful index formulas (array size N, first item at `front`, `cnt` items)
| What you want | Formula | Example: N = 6, front = 4, cnt = 4 |
| --- | --- | --- |
| Index of the i-th item (i = 0, 1, ...) | `(front + i) % N` | items at 4, 5, 0, 1 |
| Index of the last item | `(front + cnt - 1) % N` | (4 + 3) % 6 = 1 |
| Next free slot (where enqueue writes) | `(front + cnt) % N` | (4 + 4) % 6 = 2 |
| Step back one (circular deque push_front) | `(front - 1 + N) % N` | (4 − 1 + 6) % 6 = 3 |

Printing a circular queue in queue order:
```cpp
int a[6] = {7, 8, 0, 0, 5, 6};
int front = 4, cnt = 4, N = 6;
for (int i = 0; i < cnt; i++)
    cout << a[(front + i) % N] << " ";    // 5 6 7 8  (not array order!)
```

### Why leave one slot empty when there is no counter?
Suppose N = 5 with `front` = first item and `rear` = next free slot. Empty means `front == rear`. If we allowed all 5 slots to fill, `rear` would come all the way round to `front` again, and **full would look exactly like empty**. So we stop one step earlier: the queue holds at most **N − 1** items.

### Worked example: circular queue with no counter (N = 5)
Rules: `front` = first item, `rear` = next free slot, empty `front == rear`, full `(rear + 1) % 5 == front`. Start with `front = rear = 0`.

| Step | Slots 0 1 2 3 4 | front | rear | Note |
| --- | --- | :-: | :-: | --- |
| enqueue a, b, c, d | a b c d – | 0 | 4 | (4 + 1) % 5 = 0 = front, so full |
| enqueue e | refused | 0 | 4 | only N − 1 = 4 items fit |
| dequeue × 2 | – – c d – | 2 | 4 | removes a, b |
| enqueue f | – – c d f | 2 | 0 | rear wraps |
| enqueue g | g – c d f | 2 | 1 | (1 + 1) % 5 = 2 = front, full again |

Queue order from front: **c, d, f, g**. Slot 1 is the one kept empty on purpose.

### Trap: negative `%` in C and C++
In C and C++, the result of `%` takes the sign of the **left** operand, so `(0 - 1) % 8` is **−1**, an invalid index. Always add N first: `(front - 1 + N) % N` gives 7. (Python's `%` follows the divisor's sign, so `(0 - 1) % 8` is already 7 in Python.)

### Trick: powers of two
When N is a power of two, `x % N` equals `x & (N - 1)`. For N = 8: `(i + 1) & 7`. Many ring buffers use this because `&` is cheaper than `%`.

### Growing a full circular queue
When you copy a full circular queue into a bigger array, copy in **queue order**, not array order: `b[i] = a[(front + i) % N]`, then set `front = 0` and `rear = N - 1`. A straight copy of `a[0..N-1]` would put the wrapped (newer) items before the older ones.

## 5.5 Deque

Insert and remove at **both** ends in **O(1)**.

```cpp
#include <deque>
deque<int> d;
d.push_back(2);  d.push_back(3);      // [2, 3]
d.push_front(1);                      // [1, 2, 3]
d.pop_back();                         // [1, 2]
d.pop_front();                        // [2]
cout << d.front() << d.back();        // 22
```

- `deque` also supports **random access** `d[i]` in O(1) (unlike `list`).
- A deque works as **both a stack and a queue**.
- **Variants:** *input-restricted* (insert at one end only) and *output-restricted* (remove from one end only).

### Which STL container should I pick?
| Container | push_front | push_back | `c[i]` |
| --- | :-: | :-: | :-: |
| `vector` | not provided (insert at begin is O(n)) | O(1) amortised | O(1) |
| `list` | O(1) | O(1) | not provided |
| `deque` | O(1) | O(1) | O(1) |
| `queue` (adapter) | – | push = rear | no indexing |

### Worked example: deque trace
```cpp
deque<int> d;
d.push_front(4);   // [4]
d.push_back(6);    // [4, 6]
d.push_front(9);   // [9, 4, 6]
d.pop_back();      // [9, 4]
for (int x : d) cout << x << " ";   // 9 4
```

### Restricted deques: which orders are possible?
**Input-restricted** (insert at the rear only, delete at both ends). Insert 1, 2, 3, 4 first; the deque is `1 2 3 4`. Each deletion must take whatever is at an end **right now**.
- `4, 1, 3, 2` is possible: rear, front, rear, last one.
- `2, 1, 3, 4` is **impossible**: at the start the ends are 1 and 4, so 2 cannot come out first.

**Output-restricted** (insert at both ends, delete at the front only). Insert 1, 2, 3, 4 in order, each at either end, then delete everything from the front. Values put at the front pile up **in reverse** before 1; values put at the back follow 1 **in order**.
- `4, 2, 1, 3`: 2 front, 3 back, 4 front. Possible.
- `2, 4, 1, 3`: **impossible**, because 4 was inserted after 2, so at the front it would sit *before* 2.

## 5.6 Applications

| Structure | Uses |
| --- | --- |
| **Queue** | **BFS**, CPU/job scheduling (round robin), printer queues, buffering (keyboard, streaming), call centres |
| **Deque** | **Sliding window maximum**, palindrome checking, undo with limited history, work-stealing schedulers |
| **Priority queue** | Dijkstra, event simulation (see *Heaps and Priority Queues*) |

### Worked example 1: BFS visits level by level
Graph edges A-B, A-C, B-D, C-E; neighbours taken alphabetically; start at A.

| Step | Visit | Enqueue | Queue after |
| --- | :-: | --- | --- |
| 1 | A | B, C | B C |
| 2 | B | D | C D |
| 3 | C | E | D E |
| 4 | D | – | E |
| 5 | E | – | (empty) |

Order: **A B C D E**. Everything 1 edge away is visited before anything 2 edges away. That is why BFS finds the **fewest edges** (or fewest moves, as on a grid or a chessboard) when every step costs the same. DFS with a stack would give A B D C E.

How big does the BFS queue get? For a perfect binary tree with n nodes, the queue peaks when it holds the whole last level: **(n + 1) / 2** nodes (512 for n = 1023).

### Worked example 2: round-robin scheduling
Quantum 2, ready queue FIFO, P1 (burst 5), P2 (burst 3), P3 (burst 1), all arrive at time 0. A process that still needs time goes to the **back** of the queue.

| Time | Runs | Left after | Queue after |
| --- | :-: | --- | --- |
| 0–2 | P1 | P1: 3 | P2 P3 P1 |
| 2–4 | P2 | P2: 1 | P3 P1 P2 |
| 4–5 | P3 | done at 5 | P1 P2 |
| 5–7 | P1 | P1: 1 | P2 P1 |
| 7–8 | P2 | done at 8 | P1 |
| 8–9 | P1 | done at 9 | – |

Waiting time (when all arrive at 0) = completion − burst: P1 9 − 5 = 4, P2 8 − 3 = 5, P3 5 − 1 = 4. Average = 13 / 3 ≈ 4.33.

### Worked example 3: sizing a buffer
A server's queue starts empty. For 5 seconds, 120 requests arrive per second and 80 per second are served. The backlog grows by 120 − 80 = 40 per second, so the queue needs 40 × 5 = **200** slots. The queue only holds the *difference* between arrivals and service.

### Worked example 4: sliding window maximum with a deque
Find the maximum of every window of size k = 3 in `[4, 2, 12, 3, 8, 1, 5]` in O(n).
```cpp
deque<int> dq;                                   // holds INDEXES, values decreasing
for (int i = 0; i < n; i++) {
    if (!dq.empty() && dq.front() <= i - k) dq.pop_front();   // left the window
    while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back(); // can never win now
    dq.push_back(i);
    if (i >= k - 1) cout << a[dq.front()] << " ";             // 12 12 12 8 8
}
```
| i | a[i] | Deque values (front ... back) | Output |
| :-: | :-: | --- | :-: |
| 0 | 4 | 4 | – |
| 1 | 2 | 4 2 | – |
| 2 | 12 | 12 (pops 2 and 4) | 12 |
| 3 | 3 | 12 3 | 12 |
| 4 | 8 | 12 8 (pops 3) | 12 |
| 5 | 1 | 8 1 (12's index 2 left the window) | 8 |
| 6 | 5 | 8 5 (pops 1) | 8 |

**Why it works:** a smaller value to the left of a bigger one can never be a window maximum again, so it is thrown away. Each index is pushed once and popped at most once, so the whole loop is O(n).

### Worked example 5: palindrome check with a deque
```cpp
string w = "abcda";
deque<char> d(w.begin(), w.end());
bool ok = true;
while (d.size() > 1) {
    if (d.front() != d.back()) { ok = false; break; }
    d.pop_front(); d.pop_back();
}
cout << ok;          // 0: a/a match, then b/d differ
```

### Worked example 6: queue tricks
- **Rotate:** `q.push(q.front()); q.pop();` moves the front to the back. Doing this in a loop makes a queue behave like people in a **circle** (Josephus problem: 1..5, remove every 2nd person gives 2, 4, 1, 5 and survivor 3).
- **Reverse:** pour the queue into a stack and back; the order flips.

## 5.7 Stack ↔ Queue Conversions

- **Queue using two stacks:** push into stack `in`; for dequeue, if stack `out` is empty move **all** of `in` into `out` (reversing the order), then pop from `out`. **Amortised O(1)** per operation.
- **Stack using two queues:** make push costly (or pop costly) by moving elements between the queues so the newest element sits at the front.

### Worked example: queue from two stacks
| Operation | in (bottom → top) | out (bottom → top) | Returns |
| --- | --- | --- | :-: |
| enqueue 1, 2, 3 | 1 2 3 | – | |
| dequeue (out empty, move all) | – | 3 2 1 → pop 1 | 1 |
| enqueue 4 | 4 | 3 2 | |
| dequeue (out not empty, no move) | 4 | 3 | 2 |
| dequeue | 4 | – | 3 |
| dequeue (out empty, move 4) | – | – | 4 |

Order returned: 1 2 3 4, which is FIFO.

**Why amortised O(1)?** Follow one item: it is pushed onto `in` once, moved to `out` once, popped once. That is a fixed amount of work per item, so n operations cost O(n) in total. One unlucky dequeue can still move n items, so its **worst case is O(n)**.

**Classic bug:** moving `in` into `out` on *every* dequeue, even when `out` still has items. Then newer items land on top of older ones and come out first, breaking FIFO.

### Worked example: stack from two queues (push costly)
```cpp
queue<int> q1, q2;
for (int x = 1; x <= 3; x++) {
    q2.push(x);                                            // new item alone
    while (!q1.empty()) { q2.push(q1.front()); q1.pop(); } // old items behind it
    swap(q1, q2);
}
// q1 from front: 3 2 1, so q1.front() is always the stack top
```
With the **pop-costly** version, each pop moves all but the last item to the other queue. After n pushes, popping everything moves (n − 1) + (n − 2) + ... + 0 = n(n − 1)/2 items (6 moves for n = 4).

## 5.8 Queues in Other Languages

| Task | C++ | Java | Python 3 |
| --- | --- | --- | --- |
| Make a queue | `queue<int> q;` | `Queue<Integer> q = new ArrayDeque<>();` | `q = deque()` (from `collections`) |
| Enqueue | `q.push(x)` | `q.offer(x)` / `q.add(x)` | `q.append(x)` |
| Dequeue | `q.front(); q.pop();` (pop returns void) | `q.poll()` (null if empty) / `q.remove()` (throws) | `q.popleft()` |
| Peek front | `q.front()` | `q.peek()` | `q[0]` |
| Deque front ops | `push_front`, `pop_front` | `offerFirst`, `pollFirst`, `push` (adds at front) | `appendleft`, `popleft` |

Points that change answers:
- Java `ArrayDeque.push()` adds at the **front** (stack style) while `offer()` adds at the **back**.
- Python `list.pop()` removes the **last** item (stack behaviour); `list.pop(0)` is O(n). Use `collections.deque` for queues.
- Python `d.extendleft([4, 5])` adds items one by one at the left, so they end up **reversed**: `[5, 4, ...]`.
- Python `deque(maxlen=3)` drops the **oldest** item from the other end when a new one is appended to a full deque.
- Python `d.rotate(-2)` moves the first two items to the end; `rotate(2)` moves the last two to the front.

## 5.9 Common Mistakes to Avoid
1. **Mixing up the ends:** enqueue is at the **rear**, dequeue at the **front**. `back()` is the newest item, `front()` the oldest.
2. **Expecting C++ `pop()` to return the item:** it returns `void`; call `front()` first.
3. **Forgetting to wrap one of the indexes:** both `front` and `rear` need `% N`, or one of them runs off the end of the array.
4. **Negative modulo in C/C++:** `(front - 1) % N` can be −1; write `(front - 1 + N) % N`.
5. **Thinking an N-slot circular queue without a counter holds N items:** it holds N − 1.
6. **Using a plain array or `vector::erase(begin())` as a queue:** each dequeue shifts everything, so n dequeues cost O(n²).
7. **Dequeuing at the tail of a singly linked list:** that needs the previous node, an O(n) walk.
8. **Two-stack queue: moving items when `out` is not empty:** breaks FIFO order.
9. **Confusing worst case with amortised cost:** one dequeue of the two-stack queue can be O(n), but the amortised cost is O(1).
10. **Using DFS to find the fewest moves:** with equal step costs, BFS (a queue) is the one that finds shortest paths.

## 5.10 Check Yourself (answers below)
1. Push 3, 6, 9 into a `std::queue`, pop once, push 12. What are `front()`, `back()` and `size()`?
2. A circular queue (with a count) has N = 7, front = 5 and holds 4 items. Which indexes hold the items, and where does the next enqueue go?
3. A circular queue with an array of 10 slots and no counter. How many items can it hold at most, and why?
4. Why is the two-stack queue amortised O(1) even though one dequeue can move n items?
5. Which structure would you use to drop the oldest item and also undo the newest item, and why?
6. In C++, what is `(0 - 1) % 6`? What should you write instead to step back one slot in a circular array of size 6?

**Answers:**

1. Front 6, back 12, size 3 (the queue is 6 9 12).
2. Indexes 5, 6, 0, 1 (each (5 + i) % 7); the next enqueue goes to (5 + 4) % 7 = 2.
3. 9 items: one slot stays empty so that full ((rear + 1) % N == front) looks different from empty (front == rear).
4. Each item is moved from in to out at most once in its whole life, so n operations do O(n) work in total.
5. A deque: the oldest item leaves from one end and the newest from the other, and a deque removes from both ends in O(1).
6. −1 (the sign follows the left operand). Write (0 − 1 + 6) % 6, which gives 5.

## 5.11 Quick Revision Box

- Queue = **FIFO** (enqueue at rear, dequeue at front); stack = LIFO.
- Circular queue: `rear = (rear + 1) % N`, `front = (front + 1) % N`, avoids wasted space.
- Full/empty: with a count, full is `cnt == N`; without one, full is `(rear + 1) % N == front` and one slot stays unused (N − 1 items).
- i-th item of a circular queue: `a[(front + i) % N]`; step back with `(i - 1 + N) % N` in C/C++.
- Deque: O(1) insert/remove at **both** ends; STL `deque` (also O(1) `d[i]`).
- Input-restricted deque: insert at one end only; output-restricted: delete at one end only.
- BFS uses a **queue**; DFS uses a **stack**. BFS gives fewest edges when every step costs the same.
- A queue can be built from two stacks (amortised O(1); one dequeue can be O(n)).
- C++ `pop()` returns void; Java `poll()` returns null on empty; Python uses `collections.deque` with `popleft()`.

---

# 6. Recursion

## 6.1 The Big Idea

**Recursion** is when a **function calls itself** to solve a **smaller version of the same problem**, until it reaches a case simple enough to answer directly.

Think of it as a promise: "If I can solve the problem for a slightly smaller input, I can use that answer to solve it for my input." You keep handing a smaller problem to another copy of the same function. When the problem becomes tiny, someone answers it straight away, and the answers are passed back up the chain.

### Analogy: Russian nesting dolls

To count the dolls, open one, and ask the same question about the smaller doll inside. Stop at the **last doll** (it has nothing inside).

The count is worked out on the way back: the last doll says "1", the doll around it says "1 + 1 = 2", and so on until the outer doll says the total.

### Analogy: the queue at the counter

You join a long queue and want to know your position. You ask the person in front: "What is your position?" They ask the person in front of them, and so on. The person at the front knows the answer at once: "1". Each person then adds 1 to the answer they hear and passes it back. Nobody needs to see the whole queue; each person does one small step.

> **How to study this chapter:** for every code box, cover the output, trace the calls on paper (write each call on its own line, indented one step deeper), then check. Tracing calls by hand is exactly what NSCT questions on recursion test.

## 6.2 Two Essential Parts

| Part | Meaning |
| --- | --- |
| **Base case** | The simplest input, **answered directly**, no further calls. Without it: **infinite recursion → stack overflow**. |
| **Recursive case** | Reduces the problem to a **smaller** one and calls itself; must **move toward the base case**. |

### Why does it work like this?
Every call has to stop somewhere. The base case is the floor that stops the fall. The recursive case is the staircase that leads down to that floor. If the staircase does not lead down (for example, the call passes the same value again), or if it can step past the floor (for example, n jumps from 1 to -1), the calls never stop. Each unfinished call keeps a stack frame, so the stack fills up and the program crashes with a **stack overflow**.

### A recipe for writing any recursive function
Ask yourself three questions:
1. **What is the smallest input, and what is its answer?** That is the base case.
2. **How do I make the input smaller?** (n - 1, n / 10, n / 2, the rest of the string, one half of the array...)
3. **If I already had the answer for the smaller input, how would I build my answer from it?** That is the recursive case.

### Worked example: sum of 1 to n
```cpp
int sumTo(int n) {
    if (n == 0) return 0;          // 1. smallest input: the sum of nothing is 0
    return n + sumTo(n - 1);       // 2. make it smaller (n - 1)  3. add n to that answer
}
```
Trace of `sumTo(3)`:
```
sumTo(3) = 3 + sumTo(2)
           sumTo(2) = 2 + sumTo(1)
                      sumTo(1) = 1 + sumTo(0)
                                 sumTo(0) = 0      <- base case
                      sumTo(1) = 1 + 0 = 1
           sumTo(2) = 2 + 1 = 3
sumTo(3) = 3 + 3 = 6
```

### Two broken versions (spot the bug)
```cpp
int bad1(int n) { return n + bad1(n - 1); }            // no base case at all
int bad2(int n) { if (n == 0) return 0; return 1 + bad2(n); }   // base case never reached: n never changes
```
Both run until the stack overflows. `bad2` *has* a base case, but the recursive call does not move toward it.

## 6.3 Factorial and the Call Stack

```cpp
int fact(int n) {
    if (n <= 1) return 1;          // base case
    return n * fact(n - 1);        // recursive case
}
```

**Trace of `fact(4)`** (calls go down, answers come back up):

```
fact(4) = 4 * fact(3)
          fact(3) = 3 * fact(2)
                    fact(2) = 2 * fact(1)
                              fact(1) = 1        <- base case
                    fact(2) = 2 * 1 = 2
          fact(3) = 3 * 2 = 6
fact(4) = 4 * 6 = 24
```

Each call gets its own **stack frame** (parameters, locals, return address). Depth n means **O(n) stack space**.

### Why does each call keep its own n?
When `fact(4)` calls `fact(3)`, it is not finished: it still has to multiply by 4. So the computer must remember "I am fact with n = 4, and I must continue at the multiplication". That memory is the **stack frame**. The new call `fact(3)` gets a brand new frame with its own n = 3. The function's code exists only once; only the data is created per call.

### Watching the stack grow and shrink
| Step | What happens | Stack (top on the right) |
|------|--------------|--------------------------|
| 1 | main calls fact(4) | main, fact(4) |
| 2 | fact(4) calls fact(3) | main, fact(4), fact(3) |
| 3 | fact(3) calls fact(2) | main, fact(4), fact(3), fact(2) |
| 4 | fact(2) calls fact(1) | main, fact(4), fact(3), fact(2), fact(1) |
| 5 | fact(1) returns 1 (base case) | main, fact(4), fact(3), fact(2) |
| 6 | fact(2) returns 2 × 1 = 2 | main, fact(4), fact(3) |
| 7 | fact(3) returns 3 × 2 = 6 | main, fact(4) |
| 8 | fact(4) returns 4 × 6 = 24 | main |

The **last call made is the first to finish**. That is LIFO (last in, first out), the same rule as a stack data structure.

### Analogy: a pile of plates
Each new call puts a plate on top of the pile. You can only remove the top plate. So the most recent call must finish before the one below it can continue.

### Worked example: the base case that is too narrow
```cpp
int fact2(int n) {
    if (n == 1) return 1;          // only catches exactly 1
    return n * fact2(n - 1);
}
```
`fact2(0)` calls `fact2(-1)`, `fact2(-2)`, ... and n moves *away* from 1. It never stops, so the stack overflows. The chapter's version uses `n <= 1`, which also catches 0 (and 0! = 1).

### Worked example: when the answer is too big
With a 32-bit `int`, `12! = 479,001,600` fits, but `13! = 6,227,020,800` is larger than `INT_MAX = 2,147,483,647`. Signed overflow is undefined behaviour in C++, so `fact(13)` gives a wrong number. This is a problem with the **size of the result**, not with recursion. Use `long long` (fine up to 20!).

## 6.4 Classic Examples

```cpp
int sumDigits(int n)  { return n == 0 ? 0 : n % 10 + sumDigits(n / 10); }   // 1234 -> 10
int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }                // gcd(48,18) = 6
int power(int x, int n) {                   // fast exponentiation, O(log n)
    if (n == 0) return 1;
    int half = power(x, n / 2);
    return (n % 2 == 0) ? half * half : half * half * x;
}
```

- **`gcd(48, 18)`** → `gcd(18, 12)` → `gcd(12, 6)` → `gcd(6, 0)` = **6**.
- **`power(2, 10)`** = (2⁵)² = 32² = **1024**, using only about 4 calls instead of 10.

### Worked example: tracing sumDigits(1234)
`n % 10` takes the last digit; `n / 10` removes it.

| Call | n % 10 | next call | value returned |
|------|--------|-----------|----------------|
| sumDigits(1234) | 4 | sumDigits(123) | 4 + 6 = 10 |
| sumDigits(123) | 3 | sumDigits(12) | 3 + 3 = 6 |
| sumDigits(12) | 2 | sumDigits(1) | 2 + 1 = 3 |
| sumDigits(1) | 1 | sumDigits(0) | 1 + 0 = 1 |
| sumDigits(0) | (base case) | none | 0 |

Read the last column **from the bottom up**: that is the order the answers are built. Notice there are **5 calls** for a 4-digit number: one per digit plus the base-case call with 0.

### Worked example: gcd step by step (Euclid's rule)
| Call | a % b | next call |
|------|-------|-----------|
| gcd(48, 18) | 48 % 18 = 12 | gcd(18, 12) |
| gcd(18, 12) | 18 % 12 = 6 | gcd(12, 6) |
| gcd(12, 6) | 12 % 6 = 0 | gcd(6, 0) |
| gcd(6, 0) | b is 0: return a | answer **6** |

**Why does it work?** Any number that divides both a and b also divides a % b (the remainder is a minus some multiple of b). So gcd(a, b) = gcd(b, a % b), and the numbers shrink quickly.

If the first number is smaller, the first call just swaps them: `gcd(12, 30)` → 12 % 30 = 12 → `gcd(30, 12)` → `gcd(12, 6)` → `gcd(6, 0)` = 6.

### Worked example: power(2, 10) step by step
| Call | n / 2 | half | n even? | returns |
|------|-------|------|---------|---------|
| power(2, 10) | 5 | 32 | yes | 32 × 32 = 1024 |
| power(2, 5) | 2 | 4 | no | 4 × 4 × 2 = 32 |
| power(2, 2) | 1 | 2 | yes | 2 × 2 = 4 |
| power(2, 1) | 0 | 1 | no | 1 × 1 × 2 = 2 |
| power(2, 0) | (base case) | | | 1 |

That is 4 halvings (5 calls counting the base case), instead of 10 multiplications. For n = 1,000,000 the chain is only about 21 calls deep, because n halves each time: about log₂(n) + 1 calls.

**Why store `half` in a variable?** If you write `power(x, n/2) * power(x, n/2)`, each call makes **two** calls on n/2. The calls double at every level and the total becomes O(n) instead of O(log n). Storing the result and using it twice keeps one call per level.

**Watch out for negative n:** in C++ `-1 / 2` is 0 (truncation toward zero), so `power(2, -1)` calls `power(2, 0)`, then takes the odd branch (`-1 % 2` is -1) and returns 2, a wrong answer. Handle n < 0 separately.

## 6.5 Fibonacci: Why Naive Recursion Is Slow

```cpp
int fib(int n) { return n <= 1 ? n : fib(n - 1) + fib(n - 2); }     // O(2^n)
```

It recomputes the same values again and again. Number of calls: `fib(2)`=3, `fib(3)`=5, `fib(4)`=9, **`fib(5)` = 15** calls.

### The call tree of fib(4)
```
                 fib(4)
               /        \
          fib(3)          fib(2)
         /     \          /    \
     fib(2)   fib(1)  fib(1)  fib(0)
     /    \
 fib(1)  fib(0)
```
Count the boxes: 9 calls. `fib(2)` is computed **twice**, `fib(1)` three times. For bigger n the repeats explode: the number of calls grows roughly like 1.6ⁿ, which is why the chapter writes O(2ⁿ) as the upper bound. The number of calls follows calls(n) = calls(n − 1) + calls(n − 2) + 1, giving 3, 5, 9, 15, 25, ...

The **depth** of this tree is only n (the leftmost path fib(n), fib(n − 1), ..., fib(1)). So naive fib is slow because of the *number* of calls, not because of the depth.

**Memoization** (top-down dynamic programming) stores results already computed:

```cpp
long long memo[100];                         // initialised to -1
long long fib(int n) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];
    return memo[n] = fib(n - 1) + fib(n - 2);   // O(n) time
}
```

### Why does memoization make it O(n)?
Each value fib(k) is now computed **once**. The first time, the answer is stored in `memo[k]`; every later request is answered by a table look-up. Going down the left side, fib(n) calls fib(n − 1), ..., fib(1): n calls. Each fib(k) for k ≥ 2 also makes its second call fib(k − 2), which is answered at once: n − 1 more calls. Total **2n − 1** calls, for example 19 calls for fib(10) instead of 177.

Memory: the table is O(n), and the stack is still up to n frames deep, so the extra space is O(n).

### Analogy: writing answers on the board
A teacher who is asked "what is 7 × 8?" twenty times can work it out twenty times, or write "56" on the board once and point to it. Memoization is the board.

### The two halves of memoization
1. **Check** the table before working (`if (memo[n] != -1) return memo[n];`).
2. **Store** the answer after working (`memo[n] = ...`).

Forget the second half and the table stays full of -1, so the code is exactly as slow as the naive version.

The same idea without recursion is **bottom-up** dynamic programming: fill fib[0], fib[1], fib[2], ... in a loop. It does the same O(n) work with no stack frames.

## 6.6 Tower of Hanoi

Move **n disks** from peg A to peg C using peg B, moving **one disk at a time** and **never placing a larger disk on a smaller one**.

```cpp
void hanoi(int n, char from, char to, char via) {
    if (n == 0) return;
    hanoi(n - 1, from, via, to);                       // move n-1 out of the way
    cout << "Move disk " << n << ": " << from << " -> " << to << "\n";
    hanoi(n - 1, via, to, from);                       // put them on top
}
```

**Output of `hanoi(2, 'A', 'C', 'B')`:**

```
Move disk 1: A -> B
Move disk 2: A -> C
Move disk 1: B -> C
```

Minimum moves = **2ⁿ − 1** (n = 3 → **7**, n = 10 → 1023). Time **O(2ⁿ)**.

### Why does the strategy work?
The biggest disk can only move when all the others are off it and the target peg is empty. So the solution *must* be: move the n − 1 smaller disks to the helper peg, move the biggest disk, then move the n − 1 disks back on top of it. Moving n − 1 disks is the same problem, only smaller: recursion.

### Why 2ⁿ − 1 moves?
Moves(n) = Moves(n − 1) + 1 + Moves(n − 1) = 2 × Moves(n − 1) + 1, with Moves(0) = 0.

| n | 2 × Moves(n − 1) + 1 | Moves(n) | 2ⁿ − 1 |
|---|----------------------|----------|--------|
| 1 | 2 × 0 + 1 | 1 | 1 |
| 2 | 2 × 1 + 1 | 3 | 3 |
| 3 | 2 × 3 + 1 | 7 | 7 |
| 4 | 2 × 7 + 1 | 15 | 15 |
| 8 | 2 × 127 + 1 | 255 | 255 |

At one move per second, 8 disks take 255 s (4 min 15 s); 64 disks would take far longer than the age of the universe.

### Worked example: hanoi(3, 'A', 'C', 'B')
```
Move disk 1: A -> C      \
Move disk 2: A -> B       |  hanoi(2, A, B, C): clear the top two disks onto B
Move disk 1: C -> B      /
Move disk 3: A -> C         the middle step: biggest disk to the target
Move disk 1: B -> A      \
Move disk 2: B -> C       |  hanoi(2, B, C, A): bring the two disks onto C
Move disk 1: A -> C      /
```
Useful facts you can check on this output:
- The biggest disk moves exactly once, in the middle (move number 2ⁿ⁻¹).
- Disk 1 moves 2ⁿ⁻¹ times, every other move (here 4 of the 7 moves).
- For an odd n the first move goes to the target peg (A → C); for an even n it goes to the helper peg (A → B).
- Counting the calls with n == 0 too, hanoi is called 2ⁿ⁺¹ − 1 times (15 calls for n = 3).

## 6.7 Types of Recursion

| Type | Meaning | Example |
| --- | --- | --- |
| **Direct** | Function calls itself | `fact` |
| **Indirect (mutual)** | A calls B, B calls A | `isEven` / `isOdd` |
| **Linear** | One recursive call per invocation | `fact`, `sumDigits` |
| **Tree** | Two or more calls per invocation | `fib`, `hanoi`, merge sort |
| **Tail** | The recursive call is the **last action** (nothing left to do after it) | `gcd`; compilers may turn it into a loop |

### Example: indirect recursion
```cpp
bool isOdd(int n);                                      // declare first, so isEven can call it
bool isEven(int n) { return n == 0 ? true  : isOdd(n - 1); }
bool isOdd(int n)  { return n == 0 ? false : isEven(n - 1); }
// isEven(3) -> isOdd(2) -> isEven(1) -> isOdd(0) -> false
```
Each function hands a smaller problem to the other. In C++ one of them must be declared before the other is defined.

### How to spot a tail call
Ask: "After the recursive call returns, is there **anything** left to do?"
| Return statement | Left to do afterwards | Tail call? |
|------------------|-----------------------|------------|
| `return gcd(b, a % b);` | nothing | yes |
| `return n * fact(n - 1);` | multiply by n | no |
| `return 1 + len(s + 1);` | add 1 | no |
| `return fib(n - 1) + fib(n - 2);` | second call, then add | no |

### Making factorial tail recursive with an accumulator
```cpp
int factT(int n, int acc) {          // acc carries the product so far
    if (n <= 1) return acc;
    return factT(n - 1, acc * n);    // nothing left to do afterwards: a tail call
}
// factT(5, 1): acc = 1 -> 5 -> 20 -> 60 -> 120, returns 120
```
The starting value of acc must be **1** (the identity for multiplication). `factT(5, 0)` returns 0, because 0 times anything is 0.

Tail-call removal is an **optimisation the compiler may do** (g++ usually does at -O2). The C++ standard does not require it, and Java and Python never do it. So never rely on it for very deep recursion.

## 6.8 Recursion vs Iteration

|  | Recursion | Iteration |
| --- | --- | --- |
| Code | Short, natural for trees/divide-and-conquer | Longer for such problems |
| Memory | **O(depth) stack space**; risk of stack overflow | O(1) extra space |
| Speed | Function-call overhead | Usually faster |
| Best for | Trees, graphs, backtracking, divide and conquer | Simple counting loops |

Any recursion can be converted to iteration with an **explicit stack**.

### Why is recursion slower even with the same big-O?
Each call has a fixed cost: copy the arguments, save the return address, build a frame, and later remove it. A loop just jumps back to its first line. Both may be O(n); the loop simply has a smaller constant.

### Worked example: replacing recursion with your own stack
The recursive function
```cpp
void f(int n) { if (n == 0) return; cout << n; f(n - 1); f(n - 1); }
```
does the same as this loop with an explicit stack:
```cpp
stack<int> st;
st.push(3);
while (!st.empty()) {
    int n = st.top(); st.pop();
    if (n == 0) continue;     // the base case
    cout << n;
    st.push(n - 1);           // the two "recursive calls"
    st.push(n - 1);
}
// prints 3211211
```
The stack lives on the heap, which is much larger than the call stack, so this version does not crash for deep inputs.

### Depth: the number that decides stack overflow
| Function | How n shrinks | Depth for n = 1,000,000 |
|----------|---------------|-------------------------|
| `fact`, `sumTo`, `sumArr(a, n - 1)` | n − 1 | about 1,000,000 (likely overflow) |
| `power`, binary search | n / 2 | about 21 |
| divide-and-conquer sum of two halves | n / 2 (two calls) | about 21, even though the total calls are about 2n |

Depth counts only the calls waiting **at the same time**, not all the calls ever made.

## 6.9 Reading Recursive Code: Where Is the Print?

The position of the print decides the order of the output.

```cpp
void down(int n) { if (n == 0) return; cout << n << " "; down(n - 1); }   // down(3): 3 2 1
void up(int n)   { if (n == 0) return; up(n - 1); cout << n << " "; }     // up(3):   1 2 3
```
- **Print before the call:** values appear on the way **down**, in call order.
- **Print after the call:** values appear on the way **back up**, in reverse call order.

Trace of `up(3)`:
| Event | Output so far |
|-------|---------------|
| up(3) calls up(2), up(2) calls up(1), up(1) calls up(0) | (nothing yet) |
| up(0) returns at the base case | (nothing) |
| up(1) resumes and prints 1 | 1 |
| up(2) resumes and prints 2 | 1 2 |
| up(3) resumes and prints 3 | 1 2 3 |

The same idea prints a linked list backwards: call on `p->next` first, print `p->val` afterwards.

### Recurrences you should recognise
| Recurrence | Pattern | Time |
|-----------|---------|------|
| T(n) = T(n − 1) + O(1) | one call on n − 1 (fact, sumArr) | O(n) |
| T(n) = T(n − 1) + O(n) | one call on n − 1, linear work each time | O(n²) |
| T(n) = T(n/2) + O(1) | one call on half (binary search, power) | O(log n) |
| T(n) = T(n/2) + O(n) | linear work, then one call on half | O(n), since n + n/2 + n/4 + ... < 2n |
| T(n) = 2T(n/2) + O(1) | two calls on halves, constant work | O(n) |
| T(n) = 2T(n/2) + O(n) | two halves plus linear merging (merge sort) | O(n log n) |
| T(n) = 2T(n − 1) + O(1) | two calls on n − 1 (hanoi) | O(2ⁿ) |

## 6.10 How Other Languages Differ

| Language | Too-deep recursion | Tail-call removal | Big numbers |
|----------|--------------------|-------------------|-------------|
| C / C++ | crash (stack overflow, undefined behaviour) | allowed, not guaranteed | `int` overflows at 13! |
| Java | throws `StackOverflowError`, which can be caught | never | `long` overflows at 21! |
| Python | raises `RecursionError` after about 1000 levels (default limit) | never | `int` never overflows |

**Python slicing trap:** `return a[0] + total(a[1:])` looks O(n), but every `a[1:]` copies the rest of the list. The copies add up to n(n − 1)/2 items, so it is **O(n²)**. Pass an index instead of slicing.

## 6.11 Common Mistakes to Avoid
1. **No base case**, or a base case that the input can **jump over** (`n == 1` when n can be 0, `n == 0` when n goes down by 2 from an odd number).
2. **A recursive call that does not shrink the input**, such as `f(n)` inside `f`.
3. **Thinking the print order follows the call order** when the print comes after the call; it is reversed.
4. **Forgetting the base-case call when counting calls:** sumDigits on a 4-digit number makes 5 calls, not 4.
5. **Calling the same subproblem twice** (`power(x, n/2) * power(x, n/2)`), which turns O(log n) into O(n).
6. **Memo that checks but never stores**, so it stays exponential.
7. **Wrong accumulator start:** a product accumulator must start at 1, a sum accumulator at 0.
8. **Confusing depth with total calls:** naive fib(n) makes thousands of calls but is only n deep.
9. **Assuming the compiler will remove tail calls.** C++ may, Java and Python never do.
10. **Ignoring the size of the answer:** a correct recursive fact still overflows a 32-bit int at 13!.

## 6.12 Check Yourself (answers below)
1. What does `f(4)` return for `int f(int n) { return n <= 0 ? 0 : 2 + f(n - 1); }`?
2. How many moves does the Tower of Hanoi need for 6 disks?
3. Write the chain of calls made by `gcd(84, 36)` and the answer.
4. Which of these is a tail call: `return n * fact(n - 1);` or `return factT(n - 1, acc * n);`?
5. Why is the naive `fib(40)` slow, and what one change makes it O(n)?
6. How many calls are in the chain for the chapter's `power(x, 64)`, counting `power(x, 0)`?

**Answers:**

1. `8` (four calls each add 2; f(0) adds 0).
2. `63` (2⁶ − 1).
3. `gcd(84, 36)` → `gcd(36, 12)` → `gcd(12, 0)` = 12.
4. `return factT(n - 1, acc * n);` (nothing is left to do after it; the other still multiplies by n).
5. It recomputes the same fib(k) values over and over (exponential calls). Store each result in a memo table the first time and look it up afterwards.
6. `8` (n = 64, 32, 16, 8, 4, 2, 1, 0).

## 6.13 Quick Revision Box

- Always write the **base case first**; every call must get **closer** to it.
- Each call uses a **stack frame**; too deep → **stack overflow**.
- `fact`: O(n); naive `fib`: **O(2ⁿ)**, with memoization **O(n)**; fast `power`: **O(log n)**; Hanoi: **2ⁿ − 1** moves.
- Tail recursion can be optimised into a loop.
- Recursion = **LIFO** behaviour = the call stack.
- Print before the call → call order; print after the call → reverse order.
- Depth = calls waiting at the same time (n for `n − 1`, about log₂ n for `n / 2`); total calls can be far more.
- Memoized fib makes 2n − 1 calls; naive fib(5) makes 15.
- Store `half` once in `power`; calling twice makes it O(n).
- Python stops at about 1000 levels with `RecursionError`; Java throws `StackOverflowError`; neither removes tail calls.

---

# 7. Sorting Algorithms

## 7.1 The Big Idea

**Sorting** arranges data in **order** (ascending or descending). It makes searching faster (binary search) and many other algorithms simpler.

Every sorting algorithm answers the same question in a different way: *"How do I move each item to the place where it belongs, doing as little work as possible?"* The work is counted in two kinds of steps:
1. **Comparisons**: "is a[j] bigger than a[j + 1]?"
2. **Moves**: swaps, shifts or copies of elements.

NSCT questions on this topic almost always ask you to **trace** an algorithm by hand (what does the array look like after one pass?), **count** its steps (how many swaps, passes or comparisons?), or **choose** the right algorithm for a situation. This chapter trains all three.

> **How to study this chapter:** for each trace, cover the answer, run the algorithm on paper with the array written out, then check. Write the array again after every pass; most mistakes come from doing two steps in your head at once.

### Analogy: Sorting playing cards

You can **repeatedly swap neighbours** (bubble), **pick the smallest and place it first** (selection), **insert each new card into its place in your hand** (insertion), or **split the pile, sort each half and merge** (merge sort).

Two more ideas from the card table:
- **Quick sort** is like picking one card (say a 7) and making two piles: "smaller than 7" and "bigger than 7". The 7 is now in its final place between the piles, and you sort each pile the same way.
- **Counting sort** is like having one box per card value (A, 2, 3, ... K). You drop each card into its box and then empty the boxes in order. You never compare two cards with each other.

## 7.2 Properties of Sorting Algorithms

| Property | Meaning |
| --- | --- |
| **Stable** | Equal elements **keep their original relative order** |
| **In-place** | Uses **O(1)** extra memory (sorts inside the array) |
| **Adaptive** | Runs faster when the input is **already nearly sorted** |
| **Comparison-based** | Decides by comparing elements; **cannot beat Ω(n log n)** in the worst case |

### Why does stability matter?
Stability only matters when the items carry **more than just the key**. Suppose the records (Ali, B), (Sara, A), (Omar, B), (Hina, A) are sorted by grade:

| Sort used | Result |
| --- | --- |
| Stable | Sara A, Hina A, Ali B, Omar B (Sara still before Hina, Ali still before Omar) |
| Unstable (one possible result) | Hina A, Sara A, Omar B, Ali B |

**Sorting by two keys** uses this. To order employees by department, and by salary inside each department: sort by **salary first**, then **stable** sort by **department**. The last sort decides the main order; stability keeps the salary order inside each department.

### Why is selection sort not stable?
Selection sort swaps over long distances. Records 4(a), 4(b), 1(c), where the letters only mark the original order:
1. Pass 1: the minimum is 1(c); swap it with index 0 → **1(c), 4(b), 4(a)**. 4(a) has jumped over 4(b).
2. Pass 2: the minimum of 4(b), 4(a) is 4(b) (using `<`), already in place.

The two 4s finish reversed. Bubble and insertion sort only move an element past a **strictly larger** neighbour, so equal elements never pass each other: they are stable.

### Why can't comparison sorts beat n log n?
Think of a comparison sort as a game of "yes/no" questions. n distinct items can be arranged in **n!** orders, and the algorithm must tell them all apart. Each comparison has two answers, so h comparisons can tell apart at most **2^h** orders. We need 2^h ≥ n!, so h ≥ log₂(n!), which is about **n log₂ n**.

Example: n = 4 gives 4! = 24 orders. 2⁴ = 16 is too few, 2⁵ = 32 is enough, so **any** comparison sort needs at least **5 comparisons** in the worst case for 4 items.

Counting, radix and bucket sort escape this limit because they **do not compare** items; they use the value itself as an index.

## 7.3 Summary Table

| Algorithm | Best | Average | Worst | Extra space | Stable | Note |
| --- | :-: | :-: | :-: | :-: | :-: | --- |
| **Bubble** | **O(n)**\* | O(n²) | O(n²) | O(1) | Yes | \*with early-exit flag |
| **Selection** | O(n²) | O(n²) | O(n²) | O(1) | **No** | Only **n − 1 swaps** |
| **Insertion** | **O(n)** | O(n²) | O(n²) | O(1) | Yes | Great for small/nearly sorted data |
| **Merge** | O(n log n) | O(n log n) | O(n log n) | **O(n)** | Yes | Divide and conquer |
| **Quick** | O(n log n) | O(n log n) | **O(n²)** | O(log n) stack | **No** | Fastest in practice |
| **Heap** | O(n log n) | O(n log n) | O(n log n) | O(1) | **No** | See *Heaps and Priority Queues* |
| **Counting** | O(n + k) | O(n + k) | O(n + k) | O(k) | Yes | **Non-comparison**; k = value range |

### Useful exact counts (n elements)
| Count | Value | Example, n = 5 |
| --- | --- | --- |
| Comparisons of plain bubble sort (no early exit) | n(n − 1)/2 | 10 |
| Comparisons of selection sort (always) | n(n − 1)/2 | 10 |
| Swaps of selection sort | at most n − 1 | at most 4 |
| Comparisons of insertion sort on sorted input | n − 1 | 4 |
| Shifts of insertion sort on reverse-sorted input | n(n − 1)/2 | 10 |
| Merge steps in merge sort | n − 1 | 4 |
| Levels of merge sort | ⌈log₂ n⌉ | 3 |

### The inversion rule (a fast way to count swaps)
An **inversion** is a pair of positions i < j with a[i] > a[j] (two items in the wrong order).
- Every adjacent swap in bubble sort fixes **exactly one** inversion.
- Every shift in insertion sort fixes **exactly one** inversion.

So **bubble sort swaps = insertion sort shifts = number of inversions**.

Worked example on `{5, 1, 4, 2, 8}`: inversions are (5,1), (5,4), (5,2), (4,2) = **4**. Bubble sort makes 4 swaps and insertion sort makes 4 shifts. A sorted array has 0 inversions; a reverse-sorted one has the maximum, n(n − 1)/2.

## 7.4 Traces on `{5, 1, 4, 2, 8}`

### Bubble sort (swap adjacent out-of-order pairs; largest "bubbles" to the end)

| Pass | Steps | Array after the pass |
| :-: | --- | --- |
| 1 | (5,1) swap, (5,4) swap, (5,2) swap, (5,8) ok | `1 4 2 5 8` |
| 2 | (1,4) ok, (4,2) swap, (4,5) ok | `1 2 4 5 8` |
| 3 | no swaps → **stop early** | `1 2 4 5 8` |

```cpp
for (int i = 0; i < n - 1; i++) {
    bool swapped = false;
    for (int j = 0; j < n - 1 - i; j++)
        if (a[j] > a[j + 1]) { swap(a[j], a[j + 1]); swapped = true; }
    if (!swapped) break;
}
```

**Why does it work?** In each pass the largest unsorted value wins every comparison, so it is carried all the way to the end, like a bubble rising. After pass i, the last i positions are final. That is why the inner loop stops at `n - 1 - i`.

**Count the work in the trace above:** pass 1 makes 4 comparisons, pass 2 makes 3, pass 3 makes 2, so 9 comparisons and 4 swaps (the 4 inversions). Pass 3 is needed even though the array was already sorted after pass 2: the algorithm only **knows** it is sorted after a pass with no swaps.

**Rabbits and turtles.** A large value near the front (a "rabbit") reaches the end in one pass. A small value near the end (a "turtle") moves left only **one place per pass**:
- `{5, 1, 2, 3, 4}`: pass 1 carries 5 to the end, pass 2 has no swaps → **2 passes**.
- `{2, 3, 4, 5, 1}`: 1 moves one step per pass: `2 3 4 1 5`, `2 3 1 4 5`, `2 1 3 4 5`, `1 2 3 4 5` → **4 passes**.

**Common bug:** declaring `bool swapped = false;` once **outside** the outer loop. The array still gets sorted, but after the first swap the flag stays true forever and the early exit never happens again.

### Selection sort (find the minimum of the unsorted part, put it in front)

`5 1 4 2 8` → min = 1, swap with index 0 → `1 5 4 2 8` → min of rest = 2, swap with index 1 → `1 2 4 5 8` → the rest is already in place.

| Pass i | Unsorted part | Minimum (index) | Swap? | Array after |
| :-: | --- | :-: | :-: | --- |
| 0 | 5 1 4 2 8 | 1 (1) | yes | `1 5 4 2 8` |
| 1 | 5 4 2 8 | 2 (3) | yes | `1 2 4 5 8` |
| 2 | 4 5 8 | 4 (2) | no (already there) | `1 2 4 5 8` |
| 3 | 5 8 | 5 (3) | no | `1 2 4 5 8` |

```cpp
for (int i = 0; i < n - 1; i++) {
    int m = i;                                   // index of the minimum so far
    for (int j = i + 1; j < n; j++)
        if (a[j] < a[m]) m = j;
    if (m != i) swap(a[i], a[m]);                // at most one swap per pass
}
```

**Why is it always O(n²)?** To be sure it has the minimum, it must look at **every** remaining element, even on sorted input. The comparisons are always (n − 1) + (n − 2) + ... + 1 = n(n − 1)/2. Its strength is the **swap count**: at most one swap per pass, so at most n − 1 swaps. That makes it the choice when writes are very expensive.

### Insertion sort (grow a sorted prefix)

`5 | 1 4 2 8` → insert 1: `1 5 | 4 2 8` → insert 4: `1 4 5 | 2 8` → insert 2: `1 2 4 5 | 8` → insert 8: `1 2 4 5 8`.

```cpp
for (int i = 1; i < n; i++) {
    int key = a[i], j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }   // shift larger elements right
    a[j + 1] = key;
}
```

**Trace with counts:**

| i | key | Comparisons made | Shifts | Array after |
| :-: | :-: | --- | :-: | --- |
| 1 | 1 | 5 > 1 (shift), then j = −1 stops | 1 | `1 5 4 2 8` |
| 2 | 4 | 5 > 4 (shift), 1 > 4? no | 1 | `1 4 5 2 8` |
| 3 | 2 | 5 > 2 (shift), 4 > 2 (shift), 1 > 2? no | 2 | `1 2 4 5 8` |
| 4 | 8 | 5 > 8? no | 0 | `1 2 4 5 8` |

Total: 7 comparisons, 4 shifts (the 4 inversions again).

**Why is it fast on nearly sorted data?** Each key stops as soon as it meets a smaller element. On sorted input every key needs **one** comparison and **zero** shifts, so the total is n − 1 comparisons: O(n). On reverse-sorted input every key travels to the front: 1 + 2 + ... + (n − 1) = n(n − 1)/2 shifts.

*Analogy: picking up cards one at a time and sliding each into the right place in your hand. If the cards come almost in order, each slide is tiny.*

**Two classic bugs:**
- `while (j > 0 && ...)` instead of `j >= 0`: the key is never compared with `a[0]`, so the first element never moves. On `{5, 2, 4, 1}` the output is `5 1 2 4`.
- `a[j] >= key` instead of `a[j] > key`: it still sorts, but a key now jumps over its equals, so the sort is **no longer stable** (and it does extra shifts).

### Merge sort (divide, sort halves, merge)

`[38, 27, 43, 3]` → split `[38, 27]` and `[43, 3]` → sort each: `[27, 38]`, `[3, 43]` → **merge**: compare fronts 27 vs 3 → 3; 27 vs 43 → 27; 38 vs 43 → 38; then 43 → **`[3, 27, 38, 43]`**. Recurrence **T(n) = 2T(n/2) + O(n)** = **O(n log n)** in all cases; depth **log n**, each level costs **n**.

**Full trace on `{5, 1, 4, 2, 8}`** (split at n / 2):

```
            [5 1 4 2 8]
          /             \
       [5 1]          [4 2 8]
       /   \          /     \
     [5]   [1]      [4]    [2 8]
                           /   \
                         [2]   [8]
merge [5]+[1]       -> [1 5]        1 comparison
merge [2]+[8]       -> [2 8]        1 comparison
merge [4]+[2 8]     -> [2 4 8]      2 comparisons
merge [1 5]+[2 4 8] -> [1 2 4 5 8]  4 comparisons
```
4 merges in total (n − 1) and 8 comparisons.

**How many comparisons does one merge take?** Merging halves of sizes m and r stops as soon as one half is empty; the leftovers are copied without comparing.
- Best case: min(m, r) comparisons, e.g. `[1, 2, 3]` with `[4, 5, 6]` → 3.
- Worst case: m + r − 1 comparisons, when the values interleave, e.g. `[1, 3, 5]` with `[2, 4, 6]` → 5.

So merge sort on sorted input still takes O(n log n) time, but fewer comparisons: for 8 sorted values, 4 + 4 + 4 = 12 comparisons, against 17 for interleaved values.

**Why the O(n) extra space?** The merge writes into a temporary array; it cannot merge two halves in place cheaply. For a **linked list**, merging just relinks nodes, so merge sort is the natural choice there (it only needs to walk forward, never jump to position i).

### Quick sort (partition around a pivot)

Lomuto partition, pivot = last element. Array `[10, 80, 30, 90, 40, 50, 70]`, pivot = **70**. Elements ≤ pivot are moved to the left:

| j | a\[j\] | Action | Array |
| :-: | :-: | --- | --- |
| 0 | 10 | ≤ 70, swap into place | 10 80 30 90 40 50 70 |
| 1 | 80 | > 70, skip | 10 80 30 90 40 50 70 |
| 2 | 30 | ≤ 70, swap with 80 | 10 30 80 90 40 50 70 |
| 3 | 90 | > 70, skip | 10 30 80 90 40 50 70 |
| 4 | 40 | ≤ 70, swap with 80 | 10 30 40 90 80 50 70 |
| 5 | 50 | ≤ 70, swap with 90 | 10 30 40 50 80 90 70 |
| end |  | put pivot after the last small element | **10 30 40 50 70 90 80** |

Pivot **70 is now in its final position (index 4)**. Recursively sort the left part `[10 30 40 50]` and the right part `[90 80]`.

- Good pivot (median) → balanced halves → **O(n log n)**. Bad pivot every time (already sorted input with first/last pivot) → **O(n²)**. Fix: **random** or **median-of-three** pivot.

The Lomuto partition in C++:
```cpp
int partition(int a[], int lo, int hi) {
    int pivot = a[hi], i = lo - 1;          // i = end of the "small" region
    for (int j = lo; j < hi; j++)
        if (a[j] <= pivot) { i++; swap(a[i], a[j]); }
    swap(a[i + 1], a[hi]);                  // pivot goes right after the small region
    return i + 1;                           // its final index
}
void quickSort(int a[], int lo, int hi) {
    if (lo < hi) {
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }
}
```

**Shortcut:** the pivot's final index = lo + (number of other elements ≤ pivot). In the table above, 10, 30, 40, 50 are ≤ 70, so the pivot lands at index 4.

**Worked example: why sorted input is the worst case.** Sort `{1, 2, 3, 4, 5}` with the last element as pivot. The pivot is always the largest value, so each partition puts everything on the left and nothing on the right:

| Call on | Pivot | Comparisons | Left part | Right part |
| --- | :-: | :-: | --- | --- |
| 1 2 3 4 5 | 5 | 4 | 1 2 3 4 | (empty) |
| 1 2 3 4 | 4 | 3 | 1 2 3 | (empty) |
| 1 2 3 | 3 | 2 | 1 2 | (empty) |
| 1 2 | 2 | 1 | 1 | (empty) |

Total 4 + 3 + 2 + 1 = 10 = n(n − 1)/2, and the recursion is n levels deep. An array of **all equal values** behaves the same way with Lomuto, because every value is ≤ the pivot.

**Median-of-three:** look at the first, middle and last elements and use their median as the pivot. For `{8, 3, 5, 9, 1, 7, 2}` the candidates are 8, 9 (index 3) and 2, so the pivot is 8. On sorted input this picks the true middle and avoids the O(n²) case.

**Stack depth fix:** recurse into the **smaller** part and handle the larger part with a loop. The smaller part is at most half the size, so the stack never goes deeper than about log₂ n.

**Why quick sort is fast in practice:** it works in place, scans memory in order (good cache use) and has a very short inner loop. Merge sort copies every element to a buffer at every level. Same O(n log n), smaller constant for quick sort.

## 7.5 Choosing an Algorithm

- **Small or nearly sorted data:** insertion sort.
- **Guaranteed O(n log n) and stability:** merge sort (needs extra O(n) memory).
- **General-purpose, in-memory, fastest on average:** quick sort.
- **Minimum writes/swaps:** selection sort.
- **Integers in a small range:** counting sort.
- C++ `sort()` = **introsort** (quick + heap + insertion), **O(n log n)**; `stable_sort()` = stable (merge-based).

More situations you may meet:

| Situation | Best fit | Why |
| --- | --- | --- |
| Items arrive one at a time; keep the list sorted | Insertion sort | It is "online": insert each new item into the sorted prefix |
| Sort a singly linked list | Merge sort | Needs only forward walking; merges by relinking |
| Stable + guaranteed O(n log n), memory available | Merge sort | Quick and heap sort are unstable |
| Guaranteed O(n log n) with O(1) extra memory | Heap sort | Merge needs O(n); quick can be O(n²) |
| Millions of fixed-length integer keys (roll numbers) | Radix sort | d passes of O(n + k) |
| Real numbers spread evenly in [0, 1) | Bucket sort | Average O(n + k) |
| Values in a huge range (0 to 10⁹), few items | A comparison sort | Counting sort would need 10⁹ counters |

**Worked example: estimating time.** Insertion sort takes 2 s on 10,000 random numbers. On 40,000 numbers (4 times as many) an O(n²) sort does 4² = 16 times the work: about **32 s**. Merge sort taking 1 s on 2²⁰ items takes about 2 × 21/20 = **2.1 s** on 2²¹ items, because n doubles and log₂ n goes from 20 to 21.

**Worked example: why pivots matter.** At 10⁸ steps per second, quick sort on n = 10⁶ items with good pivots needs about n log₂ n = 2 × 10⁷ steps = **0.2 s**. With the worst pivot every time it needs n² = 10¹² steps = 10⁴ s, about **2.8 hours**.

## 7.6 Shell, Radix and Bucket Sort

### Shell sort (diminishing increment sort)
Insertion sort is fast on nearly sorted data but slow when items are far from home, because they move one step at a time. **Shell sort** first insertion sorts elements that are a **gap** apart, then shrinks the gap until it is 1.
- Common gap sequence: n/2, n/4, …, 1 (Shell's original). Better sequences (Knuth: 1, 4, 13, 40, …) give about **O(n^1.5)** or better.
- In place (O(1) extra), **not stable**. Worst case with n/2 gaps: O(n²).

**Trace** on `{9, 8, 3, 7, 5, 6, 4, 1}` (n = 8):
- gap 4: compare pairs (9,5), (8,6), (3,4), (7,1) → `{5, 6, 3, 1, 9, 8, 4, 7}`
- gap 2: insertion sort positions 0,2,4,6 and 1,3,5,7 → `{3, 1, 4, 6, 5, 7, 9, 8}`
- gap 1: ordinary insertion sort on nearly sorted data → `{1, 3, 4, 5, 6, 7, 8, 9}`

How the gap-2 step works in detail: the even positions hold 5, 3, 9, 4, which sort to 3, 4, 5, 9; the odd positions hold 6, 1, 8, 7, which sort to 1, 6, 7, 8. Writing them back alternately gives 3 1 4 6 5 7 9 8. Elements in different chains (for example index 0 and index 1) are **never** compared in this pass.

```cpp
for (int gap = n / 2; gap >= 1; gap /= 2)
    for (int i = gap; i < n; i++) {            // insertion sort with step = gap
        int t = a[i], j = i;
        while (j >= gap && a[j - gap] > t) { a[j] = a[j - gap]; j -= gap; }
        a[j] = t;
    }
```

**Why must the last gap be 1?** A gap-g pass only orders items g apart. The gap-1 pass is plain insertion sort, which guarantees a sorted result; the earlier passes make it fast by bringing far items close to home.

*Analogy: tidying a long bookshelf. First you swap books that are far apart and clearly in the wrong half; then you fix small local mistakes.*

### Radix sort (non comparison)
Sort integers **digit by digit**, from the **least significant digit (LSD)** to the most, using a **stable** sort (usually counting sort) for each digit.
- Time **O(d · (n + k))**: d digits, base k (10 for decimal). Space O(n + k). **Stable.**
- Beats O(n log n) when d is small (e.g. sorting 1 million 6 digit roll numbers).

**Trace** on `{170, 45, 75, 90, 802, 24, 2, 66}`:
- by units: 170, 90, 802, 2, 24, 45, 75, 66
- by tens: 802, 2, 24, 45, 66, 170, 75, 90
- by hundreds: 2, 24, 45, 66, 75, 90, 170, 802 ✓

**Why must each digit sort be stable?** Look at 170 and 75 in the tens pass: their tens digits are 7 and 7, a tie. The tie is broken by the units pass that came before (170 ends in 0, 75 ends in 5), and only a **stable** tens pass keeps 170 before 75. An unstable digit sort would throw away the work of the earlier passes.

**Worked example: counting the cost.**
- 1,000,000 six-digit roll numbers, base 10: d = 6 passes × (10⁶ + 10) ≈ **6 million** steps, against n log₂ n ≈ 10⁶ × 20 = **20 million** comparisons.
- 100,000 unsigned 32-bit keys, base 256 (one byte per pass): d = 4 passes × (100,000 + 256) ≈ **400,000** steps.

### Bucket sort
Spread n values into **k buckets** by range, sort each bucket (insertion sort), then join the buckets in order.
- Best for values **uniformly distributed** over a known range, e.g. real numbers in [0, 1).
- Average **O(n + k)**; worst **O(n²)** when everything lands in one bucket.

**Example:** `{0.42, 0.32, 0.23, 0.52, 0.25, 0.47}` with 5 buckets of width 0.2 → [0.0–0.2): –, [0.2–0.4): 0.23, 0.25, 0.32, [0.4–0.6): 0.42, 0.47, 0.52 → joined: 0.23, 0.25, 0.32, 0.42, 0.47, 0.52.

With 10 buckets the bucket of x is `floor(10 * x)`: 0.26 goes to bucket 2, 0.39 to bucket 3, 0.12 to bucket 1.

| Sort | Time | Space | Stable | Needs |
|---|---|---|---|---|
| Shell | ~O(n^1.5) (gap dependent), worst O(n²) | O(1) | No | Comparisons only |
| Radix | O(d(n + k)) | O(n + k) | Yes | Integer / fixed length keys |
| Bucket | O(n + k) avg, O(n²) worst | O(n + k) | Yes (if bucket sort is stable) | Uniform distribution |

## 7.7 Counting Sort Step by Step

Counting sort is listed in the summary table; here is how it actually works. Values lie in the range 0 to k.
1. **Count** how often each value appears.
2. **Cumulate**: turn the counts into running totals. Now `count[v]` = how many values are ≤ v, so the last copy of v belongs at index `count[v] − 1`.
3. **Place**: walk the input **from right to left**; put each value v at index `count[v] − 1`, then decrease `count[v]`.

**Trace** on `{2, 5, 3, 0, 2, 3, 0, 3}`, k = 5:

| Value v | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | :-: | :-: | :-: | :-: | :-: | :-: |
| count | 2 | 0 | 2 | 3 | 0 | 1 |
| cumulative | 2 | 2 | 4 | 7 | 7 | 8 |

Placing from the right: the last 3 goes to index 6, the last 0 to index 1, the next 3 to index 5, the last 2 to index 3, the first 0 to index 0, the first 3 to index 4, 5 to index 7, the first 2 to index 2. Output: **0 0 2 2 3 3 3 5**.

```cpp
int count[6] = {0}, out[8];
for (int x : a) count[x]++;                          // 1. count
for (int v = 1; v <= 5; v++) count[v] += count[v - 1];   // 2. cumulate
for (int i = 7; i >= 0; i--) out[--count[a[i]]] = a[i];  // 3. place, right to left
```

**Why right to left?** The slots for a value are handed out from the back. Walking from the right, the last copy of a value takes the last slot, so equal values keep their input order: the sort is **stable**. (That is what makes it usable inside radix sort.)

**When not to use it:** the count array has k + 1 slots. Sorting 1,000 numbers in the range 0 to 10⁹ would need a billion counters. Use it only when k is small compared with n (exam scores 0 to 100, ages 0 to 120).

## 7.8 How Other Languages Differ (library sorts)

NSCT questions may show C, Java or Python. The algorithms are the same, but the library calls have traps:

| Language | Call | What to remember |
| --- | --- | --- |
| C++ | `sort(v.begin(), v.end())` | Introsort, O(n log n), **not stable** |
| C++ | `stable_sort(...)` | Merge-based, stable |
| C | `qsort(a, n, sizeof(int), cmp)` | `cmp` returns negative if x goes first; `return x - y` gives ascending, `y - x` descending |
| Java | `Arrays.sort(a, from, to)` | Sorts indexes from to **to − 1** (end is exclusive) |
| Python | `a.sort()` | Sorts **in place** and returns `None` |
| Python | `sorted(a, key=len)` | Returns a new list; **stable**, so ties keep input order |

Example (Python): `a = [3, 1, 2]; b = a.sort(); print(b, a)` prints `None [1, 2, 3]`. Python's sort is Timsort, a hybrid of merge sort and insertion sort.

## 7.9 Common Mistakes to Avoid

1. **Thinking one pass sorts everything.** One bubble pass only places the largest value; one partition only places the pivot.
2. **Forgetting the confirming pass.** Early-exit bubble sort needs one pass with **no swaps** before it stops, even if the array became sorted in the previous pass.
3. **Mixing up selection and insertion traces.** Selection **swaps** the minimum into place; insertion **shifts** larger elements right to make room.
4. **Counting comparisons instead of swaps (or the reverse).** Plain bubble sort on 5 items always makes 10 comparisons, but the swaps equal the inversions.
5. **Calling selection sort fast on sorted input.** It always makes n(n − 1)/2 comparisons; only its swap count is small.
6. **Forgetting the final pivot swap** in a Lomuto trace, or thinking the two sides come out sorted.
7. **Assuming "first or last pivot" is safe.** On sorted input both give O(n²); use random or median-of-three.
8. **Doing the two-key sort in the wrong order.** Sort by the minor key first, then stable sort by the major key.
9. **Starting radix sort at the wrong end.** LSD radix sort begins with the **units** digit and needs a stable sort per digit.
10. **Using counting sort on a huge value range.** Its cost is O(n + k); a big k makes it slow and memory-hungry.
11. **Python:** `b = a.sort()` stores `None` in b. **Java:** the end index of `Arrays.sort(a, from, to)` is excluded.

## 7.10 Check Yourself (answers below)

1. Early-exit bubble sort runs on `{4, 1, 3, 2}`. How many passes and how many swaps?
2. Insertion sort runs on `{9, 5, 7, 1}`. What is the array after the key at index 2 has been inserted?
3. Lomuto partition (last element as pivot) runs on `{3, 8, 1, 6, 4}`. What is the array afterwards, and where is the pivot?
4. You must sort 5 million ages, each between 0 and 120. Which algorithm, and what is its time?
5. How many comparisons does merging `[2, 5]` with `[3, 4]` take?
6. Why is selection sort not stable? Give a three-record example.

**Answers:**

1. 3 passes and 4 swaps. Pass 1: `1 3 2 4` (3 swaps); pass 2: `1 2 3 4` (1 swap); pass 3: no swaps, stop. The 4 swaps match the 4 inversions (4,1), (4,3), (4,2), (3,2).
2. `5 7 9 1`. Inserting 5 gives `5 9 7 1`; inserting 7 shifts 9 right and stops at 5.
3. `3 1 4 6 8`, pivot 4 at index 2. 3 and 1 are ≤ 4, so two values end up to its left.
4. Counting sort, O(n + k) with k = 121: about 5 million steps, much less than n log₂ n (about 110 million).
5. 3 comparisons: 2 vs 3 → 2; 5 vs 3 → 3; 5 vs 4 → 4; then 5 is copied without a comparison.
6. Its long-distance swap can jump an element over an equal one. 4(a), 4(b), 1(c): pass 1 swaps 1(c) with 4(a), giving 1(c), 4(b), 4(a), and the 4s stay reversed.

## 7.11 Quick Revision Box

- **O(n²):** bubble, selection, insertion. **O(n log n):** merge, quick (average), heap.
- **Stable:** bubble, insertion, merge, counting. **Not stable:** selection, quick, heap.
- Insertion sort best case **O(n)**; quick sort worst case **O(n²)**; merge sort needs **O(n)** extra space.
- Comparison-based sorting can **never beat Ω(n log n)**; counting sort does by not comparing.
- Selection sort does at most **n − 1 swaps**.
- Bubble swaps = insertion shifts = **number of inversions**; reverse-sorted input has n(n − 1)/2.
- Early-exit bubble sort stops only after a pass with **no swaps**; large values move fast, small values at the end move one step per pass.
- Merge sort: n − 1 merges, ⌈log₂ n⌉ levels; one merge of sizes m and r takes min(m, r) to m + r − 1 comparisons.
- Lomuto: pivot's final index = number of other elements ≤ pivot; sorted or all-equal input gives O(n²). Fix with random or median-of-three pivots; recurse on the smaller side to keep the stack O(log n).
- Shell sort ends with gap 1 (plain insertion sort); not stable.
- Radix: LSD first, stable digit sort, O(d(n + k)). Counting: count, cumulate, place right to left, O(n + k) time and O(k) count array. Bucket: O(n²) if everything lands in one bucket.
- Library traps: C++ `sort` is not stable (`stable_sort` is); Python `a.sort()` returns `None`; Java `Arrays.sort(a, from, to)` excludes `to`.

---

# 8. Searching

## 8.1 The Big Idea

**Searching** finds whether an item exists in a collection and, usually, **where**. The method depends on whether the data is **sorted** or not.

There are only two basic ways to search:
1. **Look at every item** until you find the one you want. This always works, but it is slow for big collections.
2. **Use some order or structure** in the data to skip most of the items. This is fast, but only works when the data has that order (sorted array) or structure (hash table, search tree).

NSCT questions on searching ask you to: trace binary search by hand (low, high, mid at each step), count comparisons, spot bugs in search code (wrong loop condition, wrong update of low or high), and pick the right search for a situation. This chapter shows each of these step by step.

### Analogy: Dictionary vs a shuffled pile of papers

In a shuffled pile you must check every paper (**linear**). In a dictionary you open the middle, see whether your word comes before or after, and **throw away half** each time (**binary**).

> **How to study this chapter:** for every trace table, cover the table, work out low, high and mid on paper, then check. Tracing by hand is exactly what the test measures.

## 8.2 Linear Search

Check elements **one by one** from the start.

```cpp
int linearSearch(int a[], int n, int key) {
    for (int i = 0; i < n; i++)
        if (a[i] == key) return i;
    return -1;                       // not found
}
```

- Works on **unsorted** data and on any structure (arrays, linked lists).
- **Best O(1)** (first element), **average/worst O(n)**.

### Why does it work like this?
Linear search knows nothing about where the key might be, so it cannot skip anything. Each comparison only answers "is it this one?", and a "no" tells you nothing about the other elements. That is why, in the worst case, it must look at all n of them.

-1 is returned for "not found" because -1 can never be a real array index.

### Worked example: tracing linear search
Array `{15, 8, 23, 4, 42}` (n = 5), key = **4**:

| i | a[i] | a[i] == 4? | Comparisons so far |
| :-: | :-: | :-: | :-: |
| 0 | 15 | no | 1 |
| 1 | 8 | no | 2 |
| 2 | 23 | no | 3 |
| 3 | 4 | **yes → return 3** | 4 |

Now key = **10** (not in the array): all 5 elements are checked, the loop ends and the function returns **-1** after **5** comparisons. An absent key is always the worst case for linear search: **n comparisons**.

### Counting comparisons
- Key at index i → **i + 1** comparisons.
- Key absent → **n** comparisons.
- Key present and equally likely to be anywhere → on average **(n + 1) / 2** comparisons, which is still O(n).
- If the array has duplicates, linear search returns the **first** match, because it stops as soon as it finds one.

### Small improvement: early exit on sorted data
If the array is sorted, linear search can stop as soon as `a[i] > key`, because every later element is even bigger. This helps for absent keys, but the worst case is still O(n).

## 8.3 Binary Search

**Requires a SORTED array.** Compare the key with the **middle**; discard the half that cannot contain it; repeat.

```cpp
int binarySearch(int a[], int n, int key) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;       // avoids overflow of (low + high)
        if (a[mid] == key)      return mid;
        else if (a[mid] < key)  low = mid + 1;   // search the right half
        else                    high = mid - 1;  // search the left half
    }
    return -1;
}
```

### Why does it work like this?
Because the array is sorted, one comparison with the middle tells you about **half** the array at once:
- If `a[mid] < key`, then every element at or before `mid` is also smaller than the key (they are all ≤ a[mid]). None of them can be the key, so the search moves to `mid + 1 ... high`.
- If `a[mid] > key`, every element at or after `mid` is too big, so the search moves to `low ... mid - 1`.

`low` and `high` always mark the part of the array that **might** still hold the key. Each step makes that part about half as long. When `low > high`, the part is empty, so the key is not there.

Three details matter and are tested often:
1. **`low <= high`, not `low < high`.** When `low == high` there is still one element left to check. With `<` that last element is never looked at.
2. **`mid + 1` and `mid - 1`, not `mid`.** `a[mid]` has already been checked, so it must be left out. If you write `low = mid` or `high = mid`, the range can stop shrinking and the loop runs forever.
3. **`low + (high - low) / 2`.** It gives the same value as `(low + high) / 2`, but `low + high` can be bigger than the largest `int` when the array is huge.

**Trace:** array `{2, 5, 8, 12, 16, 23, 38, 56, 72, 91}` (indices 0–9), key = **23**

| Step | low | high | mid | a\[mid\] | Decision |
| :-: | :-: | :-: | :-: | :-: | --- |
| 1 | 0 | 9 | 4 | 16 | 16 < 23 → low = 5 |
| 2 | 5 | 9 | 7 | 56 | 56 > 23 → high = 6 |
| 3 | 5 | 6 | 5 | 23 | **Found at index 5** |

**Searching for 7** in the same array: mid = 4 (16 > 7) → high = 3; mid = 1 (5 < 7) → low = 2; mid = 2 (8 > 7) → high = 1; now low > high → **not found (−1)**.

### Worked example: key 72 in the same array
| Step | low | high | mid | a[mid] | Decision |
| :-: | :-: | :-: | :-: | :-: | --- |
| 1 | 0 | 9 | 4 | 16 | 16 < 72 → low = 5 |
| 2 | 5 | 9 | 7 | 56 | 56 < 72 → low = 8 |
| 3 | 8 | 9 | 8 | 72 | **Found at index 8** |

Notice how mid is worked out: (0 + 9) / 2 = 4 (integer division drops the .5), then 5 + (9 − 5) / 2 = 7, then 8 + (9 − 8) / 2 = 8.

### Where the search stops when the key is missing
When binary search fails, **low ends at the place where the key would be inserted** to keep the array sorted. In the search for 7 above, the loop ends with low = 2 and high = 1. Index 2 holds 8, the first element bigger than 7, so 7 belongs at index 2. Many library functions return this **insertion point** instead of plain −1.

### Duplicates
With duplicates, the standard version returns **whichever** matching index it reaches first, which is not always the first or last copy. For `{5, 5, 5, 5, 5, 5, 5}` and key 5 it returns index 3 (the first middle). To find the **first occurrence**, save `mid` as the answer and keep searching **left** (`high = mid - 1`). For the **last occurrence**, save it and keep searching **right** (`low = mid + 1`).

```cpp
// first occurrence of key, or -1
int ans = -1, low = 0, high = n - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (a[mid] == key)     { ans = mid; high = mid - 1; }  // remember it, look further left
    else if (a[mid] < key) low = mid + 1;
    else                   high = mid - 1;
}
```

**Recursive version:** `if (low > high) return -1; ... return binarySearch(a, mid + 1, high, key);`

Written out in full:
```cpp
int binarySearch(int a[], int low, int high, int key) {
    if (low > high) return -1;                    // base case: empty range
    int mid = low + (high - low) / 2;
    if (a[mid] == key) return mid;
    if (a[mid] < key)  return binarySearch(a, mid + 1, high, key);
    return binarySearch(a, low, mid - 1, key);
}
```
Each call handles half the range of the call before it, so there are at most about log₂ n calls waiting on the stack. That is where the O(log n) space of the recursive version comes from.

### Analogy: guess the number
"I am thinking of a number from 1 to 100." The smart way is to guess 50, then 25 or 75, and so on. Each "higher" or "lower" answer cuts the possible numbers in half, so you never need more than 7 guesses. Binary search is this game played on an array.

## 8.4 Complexity

| Algorithm | Best | Average | Worst | Needs sorted data? | Space |
| --- | :-: | :-: | :-: | :-: | :-: |
| **Linear** | O(1) | O(n) | O(n) | No | O(1) |
| **Binary** (iterative) | O(1) | O(log n) | O(log n) | **Yes** | O(1) |
| **Binary** (recursive) | O(1) | O(log n) | O(log n) | Yes | O(log n) stack |

**Maximum comparisons for binary search = ⌊log₂ n⌋ + 1.** For n = 1000 → **10** steps; for n = 1,000,000 → about **20** steps; for 1 billion → about **30**.

### Why log₂ n?
Each step halves the range. Starting with 1000 elements, the range sizes go: 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1. That is **10** sizes, and the search makes one comparison with a middle element at each size. So the question "how many comparisons?" is really "how many times can I halve n before reaching 1?", which is about log₂ n, plus 1 for the last single element.

### Worked example: using the formula
| n | ⌊log₂ n⌋ | Max comparisons |
| :-: | :-: | :-: |
| 1 | 0 | 1 |
| 7 | 2 | 3 |
| 8 | 3 | 4 |
| 100 | 6 (2⁶ = 64 ≤ 100 < 128) | 7 |
| 1000 | 9 (512 ≤ 1000 < 1024) | 10 |

Quick method: find the largest power of 2 that is ≤ n. Its exponent plus 1 is the answer. The count goes up by one only when n reaches the next power of 2. So **doubling n adds just one comparison**, while for linear search doubling n doubles the work.

### Worked example: how big is the difference?
For n = 1,000,000 in the worst case, linear search makes 1,000,000 comparisons and binary search makes 20. If each comparison takes 1 microsecond, that is 1 second against 20 microseconds.

## 8.5 Other Searching Techniques

| Technique | Idea | Time |
| --- | --- | --- |
| **Sentinel linear search** | Put the key at the end to skip the bounds check | O(n) |
| **Jump search** | Jump ahead by √n in a sorted array, then linear search the block | O(√n) |
| **Interpolation search** | Guess the position from the key's value (works on **uniformly distributed** sorted data) | O(log log n) average, O(n) worst |
| **Exponential search** | Double the index (1, 2, 4, ...) to find a range, then binary search | O(log n) |
| **Hash table lookup** | Compute the index from the key | **O(1)** average |
| **BST lookup** | Go left or right at each node | O(log n) balanced, O(n) worst |

**C++ STL:** `binary_search(v.begin(), v.end(), x)` (true/false), `lower_bound` (first element ≥ x), `upper_bound` (first element > x). All need **sorted** input and take **O(log n)**.

### Sentinel linear search: why it helps
The normal loop does **two** tests per element: `i < n` and `a[i] == key`. If you first copy the key into one extra slot at the end, the loop is sure to stop there, so the `i < n` test can be dropped:
```cpp
a[n] = key;                 // sentinel (the array needs one spare slot)
int i = 0;
while (a[i] != key) i++;
return (i < n) ? i : -1;    // stopped at the sentinel → not really found
```
It is still O(n); it only saves one test per step. The final check is needed because stopping at index n means "found only the sentinel".

### Jump search: worked example
Sorted array of 16 values `{1, 3, 5, ..., 31}` (a[i] = 2i + 1), key = **21**, step = √16 = 4.
1. Check the end of each block: a[3] = 7, a[7] = 15, a[11] = 23. Since 23 > 21, the key must be in the block a[8..11].
2. Linear search that block: a[8] = 17, a[9] = 19, a[10] = 21 → **found at index 10**.

At most about √n jumps plus √n steps inside a block, so about 2√n comparisons in the worst case. Jump search is useful when jumping backwards is expensive, because it only moves back once.

### Interpolation search: worked example
Instead of the middle, it guesses where the key **should** be, the way you open a phone book near the back for a name starting with W:

`pos = low + (key − a[low]) × (high − low) / (a[high] − a[low])`

Array `{5, 10, 15, 20, 25, 30, 35, 40, 45, 50}`, key = **35**: pos = 0 + (35 − 5) × 9 / (50 − 5) = 270 / 45 = **6**, and a[6] = 35. Found in **one probe**, where binary search would need more. On badly spread data (for example one huge value at the end) the guesses are poor and it can slow down to O(n). Code must also guard against dividing by zero when a[low] == a[high].

### Exponential search: worked example
Array where a[i] = 3i, key = **39** (at index 13). Check a[1] = 3, a[2] = 6, a[4] = 12, a[8] = 24, a[16] = 48. Since 48 > 39, the key is between indices 8 and 16, and an ordinary binary search finishes inside that range. It takes O(log i) steps, where i is the key's position, so it suits very large or **unbounded** sorted lists where n is not known.

### Library functions: worked example
`vector<int> v = {1, 3, 3, 3, 7, 9};`

| Call | Result (as an index) | Why |
| --- | :-: | --- |
| `lower_bound(v.begin(), v.end(), 3) - v.begin()` | 1 | first element ≥ 3 |
| `upper_bound(v.begin(), v.end(), 3) - v.begin()` | 4 | first element > 3 |
| `upper_bound(...3) - lower_bound(...3)` | 3 | number of 3s |
| `lower_bound(v.begin(), v.end(), 5) - v.begin()` | 4 | 5 would be inserted before 7 |
| `binary_search(v.begin(), v.end(), 5)` | false (prints 0) | 5 is not there |

The same ideas in other languages (labelled so you do not mix them up):
- **Python:** `bisect.bisect_left(v, 3)` → 1 and `bisect.bisect_right(v, 3)` → 4 (same as lower/upper bound). `x in some_list` is a **linear** search, O(n). `some_list.index(x)` is also linear and **raises ValueError** if x is missing (it does not return −1).
- **Java:** `Arrays.binarySearch(arr, key)` returns the index if found; if not found it returns **−(insertion point) − 1**. For `{10, 20, 30, 40}` and key 35 the insertion point is 3, so it returns −4.

## 8.6 Which Search to Use?

- **Unsorted, searched once:** linear search.
- **Sorted array, searched many times:** binary search (or sort once, then binary search many times).
- **Frequent exact lookups:** hash table.
- **Frequent lookups plus ordered operations (range, min/max, successor):** balanced BST.
- **Linked list:** binary search is **not useful** (no O(1) access to the middle).

### Why not always sort and binary search?
Sorting costs about n log₂ n comparisons. For n = 1,000,000 that is about 20,000,000. If you only search 5 times, linear search costs at most 5 × 1,000,000 = 5,000,000, which is less. Sorting pays off only when the number of searches is large (roughly more than log₂ n searches).

### Worked example: choosing
| Situation | Best choice | Reason |
| --- | --- | --- |
| 50 names in a random order, looked up once | Linear search | Sorting costs more than one scan |
| Read-only sorted list of 10 million prices, many lookups | Binary search | O(log n), no extra memory |
| Login system: "does this username exist?" thousands of times a second, with sign-ups | Hash table | O(1) average lookup and insert |
| Marks database: inserts plus "all students with marks 60 to 70" | Balanced BST | O(log n) inserts and ordered range queries |
| Sorted singly linked list | Linear search | Reaching the middle already takes O(n) |

## 8.7 Common Mistakes to Avoid
1. **Binary search on unsorted data.** It does not crash; it just gives wrong answers. The same goes for data sorted in **descending** order with the ascending code.
2. **`while (low < high)`** with `high = n - 1`: the last remaining element is never checked, so a one-element array can never find its key.
3. **`low = mid` or `high = mid`** in the `<=` version: the range stops shrinking and the loop can run forever.
4. **`high = n` instead of `n - 1`:** the code can read `a[n]`, one past the end of the array.
5. **Thinking the standard version finds the first duplicate.** It returns whichever copy it hits; use the first-occurrence variant.
6. **Counting comparisons wrongly.** The maximum is ⌊log₂ n⌋ + 1, not log₂ n rounded; for n = 100 it is 7.
7. **Using binary search on a linked list.** Getting to the middle node is O(n), so nothing is saved.
8. **Using unsigned indices** (`size_t high = n - 1`): when `mid` is 0, `mid - 1` wraps around to a huge number instead of −1.
9. **Expecting −1 from every library.** Python's `index()` raises an error and Java's `Arrays.binarySearch` returns a negative insertion code.

## 8.8 Check Yourself (answers below)
1. How many comparisons does linear search make to find the key at index 6 of an array?
2. Trace binary search on `{4, 9, 13, 20, 26, 31, 40}` for key 31. List the mid indices.
3. What is the maximum number of comparisons for binary search on 500 sorted elements?
4. A binary search for 50 in `{10, 20, 30, 40}` fails. What value does low have when the loop ends, and what does it mean?
5. Which search would you use for a sorted stream of numbers whose length is not known?
6. What is the block size for jump search on 2,500 sorted elements?

**Answers:**

1. 7 (indices 0 to 6).
2. mid = 3 (20 < 31, low = 4), then mid = 5 (31): found at index 5. Mid indices: 3, 5.
3. 9 (2⁸ = 256 ≤ 500 < 512, so ⌊log₂ 500⌋ = 8, plus 1).
4. low = 4. It is the insertion point: 50 would go at the end, index 4.
5. Exponential search (double the index to find a range, then binary search).
6. √2500 = 50.

## 8.9 Quick Revision Box

- **Linear:** O(n), no sorting needed. **Binary:** O(log n), **array must be sorted**.
- `mid = low + (high - low) / 2`; loop while `low <= high`.
- Binary search needs at most **⌊log₂ n⌋ + 1** comparisons.
- Binary search needs **random access**, so it suits arrays, not linked lists.
- Hash lookup is O(1) average; interpolation search is O(log log n) on uniform data.
- Update with `mid + 1` / `mid - 1`; using `mid` can loop forever.
- A failed binary search leaves **low = insertion point**; Python `bisect`, C++ `lower_bound` and Java `Arrays.binarySearch` all build on this.
- Duplicates: standard binary search returns any copy; first/last-occurrence variants keep searching left/right.
- Jump search O(√n) with step √n; exponential search O(log n), good when n is unknown.
- Sort first only if you will search many times (sorting costs about n log n).

---

# 9. Trees and BSTs

## 9.1 The Big Idea

A **tree** is a **hierarchical** structure of **nodes** connected by **edges**, with **one root** and **no cycles**. Each node has **one parent** (except the root) and **zero or more children**. A **Binary Search Tree (BST)** is a binary tree arranged so that **searching is fast**.

Arrays and linked lists are *linear*: every item has one item before it and one after it. A tree *branches*. That branching is the whole point: if every step of a search can throw away half of what is left, a million keys need only about 20 steps instead of a million.

### Analogy: Family tree / folder structure

The root folder contains sub-folders, which contain more sub-folders. Every folder has exactly one parent folder.

A second picture that helps with BSTs is a **"higher or lower" guessing game**. You guess 50. "Lower." You guess 25. "Higher." Every answer cuts the remaining range in two. A BST stores the keys so that the tree itself plays this game for you: at each node you go left for "lower" and right for "higher".

> **How to study this chapter:** draw every tree on paper. For each traversal or deletion, trace it yourself before reading the answer. NSCT questions on trees are almost always "build this tree, then do one thing to it".

## 9.2 Terminology

| Term | Meaning |
| --- | --- |
| **Root** | Top node (no parent) |
| **Leaf** | Node with **no children** |
| **Internal node** | Node with at least one child |
| **Siblings** | Nodes with the same parent |
| **Depth** of a node | Number of **edges from the root** (root = 0) |
| **Height** of a node | Edges on the **longest path down to a leaf** (leaf = 0) |
| **Height of the tree** | Height of the root (an empty tree is −1) |
| **Level** | Depth + 1 (root is level 1) in many books |
| **Degree** | Number of children of a node |
| **Subtree** | A node together with all its descendants |

A tree with **n nodes** has **n − 1 edges**.

### Why does a tree with n nodes have n − 1 edges?
Every node except the root has **exactly one edge going up** to its parent. The root has none. So there is one edge for each of the other n − 1 nodes. This is true for every tree, binary or not, whatever its shape. (A tree with 15 edges has 16 nodes.)

### Depth looks down from the top, height looks up from the bottom
- **Depth** is measured *from the root down to the node*: "how far am I from the top?"
- **Height** is measured *from the node down to its deepest leaf*: "how far is the bottom from me?"

Two conventions trip students up. This chapter counts **edges** (a single node has height 0, an empty tree −1). Some books count **nodes** (a single node has height 1). Likewise, some books number **levels** from 0 (level = depth) and others from 1 (level = depth + 1). Always check which one a question uses. When a question says "root at level 1", a node at depth 3 is on level 4.

### Worked example: reading the terms off a tree
```
            R
          /   \
         S     T
       / | \    \
      U  V  W    X
            |
            Y
```
| Question | Answer | Reason |
| --- | --- | --- |
| Leaves | U, V, X, Y (4) | no children; X is a leaf even though it is not on the deepest row |
| Internal nodes | R, S, T, W (4) | at least one child; the root counts |
| Siblings of V | U and W | same parent S |
| Degree of S | 3 | three children (this is a general tree, not binary) |
| Depth of Y | 3 | edges R-S-W-Y |
| Height of S | 2 | longest path down: S-W-Y |
| Height of the tree | 3 | height of the root R |
| Edges | 8 | 9 nodes − 1 |

## 9.3 Binary Trees

Every node has **at most 2 children** (left and right).

| Type | Meaning |
| --- | --- |
| **Full (strict)** | Every node has **0 or 2** children |
| **Complete** | All levels full except possibly the last, which is **filled from the left** (heaps) |
| **Perfect** | All internal nodes have 2 children and **all leaves are at the same level** |
| **Degenerate (skewed)** | Every node has one child: behaves like a **linked list** |

**Formulas** (root at height 0):

- Max nodes at **level i** (root = level 0) = **2ⁱ**.
- Max nodes in a tree of **height h** = **2ʰ⁺¹ − 1** (h = 2 → 7 nodes).
- Minimum possible height with **n nodes** = **⌊log₂ n⌋**.
- **Leaves = (nodes with 2 children) + 1.**

Note that these formulas number levels **from 0**. If a question numbers the root as level 1, use 2ⁱ⁻¹ for level i, and a tree with L levels holds at most 2ᴸ − 1 nodes.

### Why do these formulas work?
- **2ⁱ nodes on level i:** each node can have two children, so every level can hold at most twice as many nodes as the one above: 1, 2, 4, 8, ...
- **2ʰ⁺¹ − 1 nodes in height h:** add up the levels: 1 + 2 + 4 + ... + 2ʰ = 2ʰ⁺¹ − 1. (Check: 1 + 2 + 4 = 7 = 2³ − 1.)
- **Minimum height ⌊log₂ n⌋:** a tree of height h − 1 holds at most 2ʰ − 1 nodes, so if n ≥ 2ʰ you are forced down to height h. For n = 100: height 5 holds at most 63 nodes, height 6 holds up to 127, so the minimum height is 6 = ⌊log₂ 100⌋.
- **Maximum height n − 1:** a degenerate chain of n nodes has n − 1 edges. For n = 100 the height can be anything from 6 to 99.
- **Leaves = two-child nodes + 1:** start with a single node (1 leaf, 0 two-child nodes). Giving a leaf one child does not change the leaf count. Giving a node a second child adds one leaf *and* one two-child node. So the difference "leaves − two-child nodes" stays 1 forever.

### Worked example: classifying a tree
```
        10
       /  \
      5    15
     / \
    2   7
```
- **Full?** 10 and 5 have two children; 2, 7 and 15 have none. Every node has 0 or 2, so **yes**.
- **Complete?** Levels 0 and 1 are full; the last level (2, 7) is filled from the left. **Yes**.
- **Perfect?** Leaves 2 and 7 are at depth 2 but 15 is at depth 1. **No**.

Useful extra facts that follow from the formulas:
- A **full** tree with n nodes has **(n + 1) / 2 leaves** (L = I + 1 and L + I = n). For n = 21: 11 leaves, 10 internal nodes.
- A **complete** tree with n nodes has **⌈n / 2⌉ leaves**. For n = 20: levels 0 to 3 hold 15 nodes, the last level holds 5 leaves, their 3 parents leave 5 more childless nodes on level 3, so 5 + 5 = 10.
- A **complete** tree of height h has between **2ʰ** and **2ʰ⁺¹ − 1** nodes (height 4: 16 to 31).
- A **perfect** tree of height h has **2ʰ leaves** and **2ʰ − 1 internal nodes** (height 3: 8 leaves, 7 internal, 15 in all).

## 9.4 Tree Traversals

Example tree:

```
          50
        /    \
      30      70
     /  \    /  \
    20  40  60  80
```

| Traversal | Order | Result | Uses |
| --- | --- | --- | --- |
| **Inorder** | Left, **Root**, Right | **20 30 40 50 60 70 80** | **Sorted output of a BST** |
| **Preorder** | **Root**, Left, Right | 50 30 20 40 70 60 80 | Copy a tree, prefix expressions |
| **Postorder** | Left, Right, **Root** | 20 40 30 60 80 70 50 | Delete a tree, postfix expressions |
| **Level order** | Level by level (uses a **queue**) | 50 30 70 20 40 60 80 | BFS, shortest depth |

- A tree is **uniquely** rebuilt from **inorder + preorder** or **inorder + postorder**. Preorder + postorder alone is **not** enough in general.
- Preorder's **first** element and postorder's **last** element are always the **root**.

### Memory trick
The name says **where the Root goes**: **Pre** = root **before** the subtrees, **In** = root **in between**, **Post** = root **after**. Left always comes before Right.

### Why the uses make sense
- **Preorder copies a tree:** you must create a parent before you can attach its children, and preorder meets every parent first.
- **Postorder deletes a tree:** you must not free a parent while you still need its pointers to reach the children, and postorder frees the children first.
- **Inorder sorts a BST:** everything left of a node is smaller and everything right is larger, so "left, me, right" prints in increasing order. (Visiting **Right, Root, Left** prints a BST from largest to smallest.)
- **Level order uses a queue:** nodes must come out in the order they were discovered (first in, first out). The three depth-first traversals use recursion, which is a hidden **stack**.

### Worked example: tracing inorder step by step
Use the example tree. "Go left" means call inorder on the left child.

| Step | At node | Action | Printed so far |
| --- | --- | --- | --- |
| 1 | 50 | go left to 30 | |
| 2 | 30 | go left to 20 | |
| 3 | 20 | no left child; print 20; no right child | 20 |
| 4 | 30 | back from left; print 30; go right to 40 | 20 30 |
| 5 | 40 | print 40 | 20 30 40 |
| 6 | 50 | back from left; print 50; go right to 70 | 20 30 40 50 |
| 7 | 70 | go left: print 60; print 70; go right: print 80 | 20 30 40 50 60 70 80 |

### Worked example: level order with a queue
```
          8
        /   \
       3     12
      /     /  \
     1     10   14
      \
       2
```
| Dequeue | Enqueue its children | Queue after (front first) | Output |
| --- | --- | --- | --- |
| (start) | | 8 | |
| 8 | 3, 12 | 3, 12 | 8 |
| 3 | 1 | 12, 1 | 8 3 |
| 12 | 10, 14 | 1, 10, 14 | 8 3 12 |
| 1 | 2 | 10, 14, 2 | 8 3 12 1 |
| 10, 14, 2 | (none) | empty | 8 3 12 1 10 14 2 |

Notice that 12 is printed before 1 even though 1 was reached "through" 3: a queue finishes a whole level first.

### Worked example: an expression tree
```
          -
        /   \
       *     d
      / \
     +   c
    / \
   a   b
```
- Preorder: `- * + a b c d` (prefix form)
- Inorder: `a + b * c - d` (infix, but the brackets of (a + b) * c - d are lost)
- Postorder: `a b + c * d -` (postfix form, ready for a stack calculator)

### Worked example: rebuilding a tree from preorder + inorder
Preorder: `P Q S T R U` Inorder: `S Q T P U R`

1. The first preorder key, **P**, is the root.
2. In the inorder, everything before P (`S Q T`) is the left subtree and everything after (`U R`) is the right subtree.
3. Left part: its preorder is `Q S T`, so **Q** is its root; inorder `S Q T` puts S on the left of Q and T on the right.
4. Right part: its preorder is `R U`, so **R** is its root; inorder `U R` puts U on the **left** of R.

```
        P
       / \
      Q   R
     / \  /
    S  T U
```
Postorder of the rebuilt tree: `S T Q U R P`.

With inorder + postorder, do the same but take the root from the **end** of the postorder.

### Why preorder + postorder is not enough
Take preorder `A B` and postorder `B A`. A is the root and B is its only child, but B could be the **left** or the **right** child; both trees give the same two traversals. Inorder is the traversal that separates left from right, so you need it (unless every node has 0 or 2 children).

**Special case: a BST.** Its inorder is just the keys in sorted order, so a **BST is fixed by its preorder (or postorder) alone**. Example: preorder `30 20 10 25 40 35 50` → root 30, smaller keys `20 10 25` on the left (root 20), larger keys `40 35 50` on the right (root 40) → postorder `10 25 20 35 50 40 30`.

## 9.5 Binary Search Tree (BST)

**BST property:** for every node, **all keys in the left subtree are smaller** and **all keys in the right subtree are larger** (no duplicates in the basic form). The tree above is a BST, and its **inorder traversal is sorted**.

```cpp
struct TNode {
    int key;
    TNode *left, *right;
    TNode(int k) : key(k), left(nullptr), right(nullptr) {}
};

TNode* insert(TNode* r, int k) {
    if (!r) return new TNode(k);
    if (k < r->key)      r->left  = insert(r->left, k);
    else if (k > r->key) r->right = insert(r->right, k);
    return r;
}
bool search(TNode* r, int k) {
    if (!r) return false;
    if (k == r->key) return true;
    return (k < r->key) ? search(r->left, k) : search(r->right, k);
}
void inorder(TNode* r) {
    if (!r) return;
    inorder(r->left); cout << r->key << " "; inorder(r->right);
}
```

Inserting **50, 30, 70, 20, 40, 60, 80** in this order builds exactly the tree above.

**Finding min / max:** keep going **left** for the minimum, **right** for the maximum.

### The rule is about whole subtrees, not just children
This is the most common trap. Look at:
```
        40
       /  \
     20    60
       \   /
       45 50
```
Each node is larger than its left child and smaller than its right child, yet this is **not** a BST: 45 is in the **left subtree of 40** but 45 > 40. A search for 45 would go right at 40 and never find it. A correct checker passes an allowed range (low, high) down the tree, or simply checks that the inorder sequence is strictly increasing (a binary tree is a BST exactly when its inorder is strictly increasing).

### Why does insert work this way?
A new key goes **exactly where a search for it would fail**. The search walks down, choosing left or right at each node, until it falls off the tree at an empty link; that empty link is where the new node is attached. So a new key always becomes a **leaf**, and the existing nodes never move.

### Worked example: building a BST step by step
Insert **15, 9, 22, 4, 12, 18, 30, 11**.

| Insert | Path taken | Placed as |
| --- | --- | --- |
| 15 | (empty tree) | root |
| 9 | 9 < 15 | left child of 15 |
| 22 | 22 > 15 | right child of 15 |
| 4 | 4 < 15, 4 < 9 | left child of 9 |
| 12 | 12 < 15, 12 > 9 | right child of 9 |
| 18 | 18 > 15, 18 < 22 | left child of 22 |
| 30 | 30 > 15, 30 > 22 | right child of 22 |
| 11 | 11 < 15, 11 > 9, 11 < 12 | left child of 12 |

```
            15
          /    \
         9      22
        / \    /  \
       4   12 18   30
           /
          11
```
**Search for 17:** compare with 15 (go right), 22 (go left), 18 (go left), empty link → not found after 3 comparisons. A search only ever walks **one path**.

### Insertion order decides the shape
The same keys in a different order can give a very different tree. The shape stays the same as long as the first key is the same and **every key is inserted after its parent**. For example, 40, 20, 60, 10, 30, 50, 70 and 40, 60, 20, 70, 50, 30, 10 build the same perfect tree. Of the 6 orders of 1, 2, 3, only the 2 that start with 2 (2 1 3 and 2 3 1) give a balanced tree.

### Inorder successor and predecessor
The **inorder successor** of a node is the next key in sorted order.
- If the node has a **right subtree**: the successor is the **leftmost node of that right subtree**.
- If it has **no right subtree**: walk up until you come from a **left** child; that ancestor is the successor.

Example: insert 50, 20, 70, 10, 30, 25, 28, 60. Node 28 has no right child. 28 is the right child of 25, and 25 is the left child of 30, so the successor of 28 is **30**. (Check: sorted order 10 20 25 28 **30** 50 60 70.)

The **predecessor** is the mirror image: the rightmost node of the left subtree, or the first ancestor reached from a right child.

### Deletion (three cases)

| Case | Action |
| --- | --- |
| **Leaf** | Simply remove it |
| **One child** | Replace the node with its child |
| **Two children** | Replace its key with the **inorder successor** (smallest in the right subtree) or **inorder predecessor** (largest in the left subtree), then delete that node |

**Example:** delete **30** (two children) from the tree above. Its inorder successor is **40**. Copy 40 into 30's place and remove the old 40 leaf. Result: root 50, left child **40** (with left child 20), right subtree unchanged. Inorder: `20 40 50 60 70 80`.

### Why does the two-children case use the successor?
The successor is the smallest key that is still larger than everything on the left, so it can sit in the deleted node's place without breaking the BST rule. And the successor is easy to remove: being the **leftmost** node of the right subtree, it has **no left child**, so removing it is always case 1 or case 2. (The predecessor works the same way from the other side.)

### Worked example: when the successor has a child
Insert 25, 10, 40, 5, 15, 30, 50, 35, then delete the root 25.
```
Before:            After:
       25                 30
      /  \               /  \
    10    40           10    40
   / \   /  \         / \   /  \
  5  15 30  50       5  15 35  50
          \
          35
```
1. Successor of 25 = leftmost of the right subtree: 40 → 30 (30 has no left child).
2. Copy 30 into the root.
3. Remove the old 30. It has one child (35), so 35 takes its place as 40's left child.

Level order after: `30 10 40 5 15 35 50`. A common mistake is to forget 35 and lose it.

**Quick check after any deletion:** the inorder of the result must be the remaining keys in sorted order. If your answer's inorder is not sorted, you made a mistake.

## 9.6 Complexity

| Operation | Balanced BST | Worst case (skewed) |
| --- | :-: | :-: |
| Search, insert, delete | **O(log n)** | **O(n)** |
| Min / max | O(log n) | O(n) |
| Inorder traversal | O(n) | O(n) |

All costs are **O(h)** where h is the tree's **height**. Inserting **already sorted** keys (1, 2, 3, 4, 5) creates a right-skewed tree = a linked list with **O(n)** height. This is why **balanced trees** exist (*Balanced Trees*).

**Counting shapes:** the number of different BSTs with n keys is the **Catalan number** Cₙ = (2n)! / ((n+1)! n!). For n = 3 it is **5**.

### Why is everything O(h)?
Search, insert, delete, min and max each walk **one path from the root downward**, doing a constant amount of work per node. The longest path has h edges, so the cost is O(h). Everything else follows from how big h is:
- Balanced: h ≈ log₂ n. For 1,000,000 keys, log₂ is about 20, so a search needs about 20 comparisons.
- Skewed: h = n − 1. Inserting 1, 2, ..., 100 in order costs 0 + 1 + ... + 99 = **4,950** comparisons in total (O(n²) for the whole build), compared with about n log₂ n ≈ 664 for a balanced tree. Descending input (50, 40, 30, 20, 10) builds a **left**-leaning chain of height 4.

### Worked example: average search cost
In a perfect BST with 7 keys, a key at depth d needs d + 1 comparisons:

| Depth | Keys | Comparisons each | Total |
| --- | --- | --- | --- |
| 0 | 1 | 1 | 1 |
| 1 | 2 | 2 | 4 |
| 2 | 4 | 3 | 12 |
| | **7** | | **17** |

Average successful search = 17 / 7 ≈ **2.43** comparisons; the worst case is 3.

### Space: the hidden stack
A recursive traversal uses one stack frame per level, so its extra space is **O(h)**: O(log n) when balanced, but **O(n)** for a skewed tree. A program that inserts 100,000 sorted keys and then calls a recursive inorder can go 100,000 calls deep and overflow the call stack, even though the time is still O(n).

### Range queries
To print all keys between lo and hi, skip any subtree that lies entirely outside the range. The walk costs O(h) to reach the edges of the range plus O(k) for the k keys printed: **O(log n + k)** in a balanced tree.

### Worked example: counting BST shapes for n = 4
Pick each key as the root; the smaller keys form the left subtree and the larger keys the right:

| Root | Left keys | Right keys | Shapes |
| --- | --- | --- | --- |
| 1 | none (C₀ = 1) | 2, 3, 4 (C₃ = 5) | 5 |
| 2 | 1 (C₁ = 1) | 3, 4 (C₂ = 2) | 2 |
| 3 | 1, 2 (C₂ = 2) | 4 (C₁ = 1) | 2 |
| 4 | 1, 2, 3 (C₃ = 5) | none (C₀ = 1) | 5 |
| | | | **14** |

The formula agrees: C₄ = 8! / (5! × 4!) = 14. That is far fewer than the 4! = 24 insertion orders, because many orders build the same tree.

## 9.7 More Code You Should Be Able to Read

All of these follow the same pattern: handle the empty tree, then combine the answers from the left and right subtrees.

```cpp
// Height in edges: empty tree = -1, leaf = 0
int height(TNode* r) {
    if (!r) return -1;
    return 1 + max(height(r->left), height(r->right));
}
// Number of leaves
int leaves(TNode* r) {
    if (!r) return 0;
    if (!r->left && !r->right) return 1;
    return leaves(r->left) + leaves(r->right);
}
// Mirror image: after this, inorder prints a BST in DESCENDING order
void mirror(TNode* r) {
    if (!r) return;
    swap(r->left, r->right);
    mirror(r->left); mirror(r->right);
}
```

Returning **0** instead of −1 for the empty tree makes `height` count **nodes** instead of edges, which is the other convention.

**Iterative preorder with a stack:** push the root; then repeatedly pop a node, print it, push its **right** child and then its **left** child. Because the left child is pushed last, it is popped first, giving Root, Left, Right. Replace the stack with a queue (and push left before right) and you get level order.

**Lowest common ancestor (LCA) in a BST:** start at the root. If both keys are smaller, go left; if both are larger, go right; otherwise you are at the LCA. In the tree from inserting 20, 8, 30, 4, 13, 25, 40, 10, 16, 22, the LCA of 10 and 16 is 13 (both go left at 20, right at 8, then split at 13).

**Duplicates:** the chapter's insert ignores a key that is already there. If a version sends equal keys to the right (`if (k < r->key) ... else ...`), duplicates are stored and inorder prints them side by side, still in non-decreasing order.

**Language note (Java):** if a Java BST stores keys as `Integer` objects, compare them with `.equals()` or `compareTo()`, not `==`. `==` compares object references, and it only happens to work for small values (−128 to 127) that Java caches.

## 9.8 Common Mistakes to Avoid
1. **Counting nodes instead of edges for height or depth.** A chain of 5 nodes has height 4 in this chapter's convention.
2. **Mixing up level conventions.** Root at level 0 → 2ⁱ nodes on level i; root at level 1 → 2ⁱ⁻¹. Read the question.
3. **Checking the BST rule only against the parent.** Every key in the left subtree must be smaller than the node, not just the left child.
4. **Thinking postorder is preorder reversed.** Reversed preorder is Right, Left, Root, not Left, Right, Root.
5. **Calling the root a leaf or a non-internal node.** A root with children is an internal node; a leaf on a higher level is still a leaf.
6. **Losing the successor's child during deletion.** The successor has no left child but may have a right child, which moves up into its place.
7. **Using the successor when the question says predecessor** (or the other way round). Successor = leftmost of the right subtree; predecessor = rightmost of the left subtree.
8. **Assuming a BST balances itself.** A plain BST never rebalances; sorted input gives O(n) height.
9. **Confusing full, complete and perfect.** A full tree may have leaves on different levels; a complete tree may have a node with only a left child.
10. **Forgetting the stack cost of recursion.** Recursive traversal of a skewed tree needs O(n) stack space.

## 9.9 Check Yourself (answers below)
1. A binary tree has 12 nodes with two children. How many leaves does it have?
2. Insert 42, 17, 63, 8, 29, 50, 71, 25 into an empty BST. What is the postorder traversal?
3. In the tree from question 2, delete 17 using the inorder successor. What is the preorder traversal afterwards?
4. A binary tree has inorder D B E A C and preorder A B D E C. What is its postorder?
5. A complete binary tree has 12 nodes. What is its height, and how many leaves does it have?
6. How many structurally different BSTs can hold 5 distinct keys?

**Answers:**

1. 13 (leaves = two-child nodes + 1).
2. `8 25 29 17 50 71 63 42`. The tree: 42 → 17 (8, 29 with left child 25) and 63 (50, 71).
3. `42 25 8 29 63 50 71`. The successor of 17 is 25 (leftmost in 29's subtree); 25 is a leaf, so it is simply removed after its key is copied up.
4. `D E B C A`. A is the root; D B E is the left subtree (root B, children D and E); C is the right child.
5. Height 3 (levels 0 to 2 hold 7 nodes, the other 5 are on level 3), and ⌈12 / 2⌉ = 6 leaves.
6. 42 (the Catalan number C₅ = 10! / (6! × 5!)).

## 9.10 Quick Revision Box

- Tree: one root, n nodes → **n − 1 edges**, no cycles. Leaf = no children.
- Height of a single node = 0; empty tree = −1. Max nodes of height h = 2ʰ⁺¹ − 1.
- Inorder (L, Root, R) of a BST = **sorted**. Preorder starts with the root; postorder ends with the root.
- BST operations are **O(h)**: O(log n) balanced, **O(n)** skewed.
- Delete with two children → use the **inorder successor**.
- Level-order traversal uses a **queue**; DFS-style traversals use recursion/**stack**.
- Leaves = (two-child nodes) + 1. Full tree: (n + 1)/2 leaves. Complete tree: ⌈n/2⌉ leaves.
- Height with n nodes: at least ⌊log₂ n⌋, at most n − 1.
- The BST rule holds for **whole subtrees**; a tree is a BST exactly when its inorder is strictly increasing.
- Rebuild a tree from inorder + preorder (or + postorder). A BST is fixed by its preorder alone.
- Successor = leftmost of the right subtree; it never has a left child.
- Number of BST shapes with n keys = Catalan Cₙ: 1, 1, 2, 5, 14, 42.
- Recursive traversal uses O(h) stack space; range query costs O(log n + k) when balanced.

---

# 10. Heaps and Priority Queues

## 10.1 The Big Idea

A **heap** is a **complete binary tree** that satisfies the **heap property**, stored compactly in an **array**. It gives instant access to the **minimum or maximum** element. A **priority queue** is an abstract data type that always serves the **highest-priority** item first, and a heap is its standard implementation.

Keep the two words apart:
- **Priority queue** = *what* you want: "always give me the most important item next". It is an idea (an ADT) with operations like insert, peek and remove-top.
- **Heap** = *how* you build it: a tree with a simple ordering rule, packed into an array.

A heap is a clever middle point. A fully sorted array gives the top item in O(1) but inserting costs O(n), because everything has to shift. An unsorted array inserts in O(1) but finding the top costs O(n). A heap does **both** insert and remove-top in **O(log n)**, and peeking at the top in **O(1)**.

### Analogy: Hospital emergency room

Patients are not served in arrival order (FIFO), but by **urgency**. The most critical patient is always at the front.

### Analogy: A company org chart

In a max-heap every manager is "more important" (larger) than the people directly below them. The CEO (the root) is the most important person in the company. But two people at the same level are not ranked against each other, and someone in one department may be more important than someone higher up in a *different* department. That is exactly why a heap is **not sorted**.

> **How to study this chapter:** every operation is a short walk along **one path** of the tree, either up (sift-up) or down (sift-down). For each worked example, draw the tree, cover the answer, and do the swaps yourself. NSCT questions on heaps are almost always "what does the array look like after ...".

## 10.2 Heap Property

| Type | Rule | Root holds |
| --- | --- | --- |
| **Max-heap** | Every parent ≥ its children | **Largest** element |
| **Min-heap** | Every parent ≤ its children | **Smallest** element |

A heap is **not fully sorted** (siblings have no order); only parent-child relations matter.

### Why does the root hold the maximum?
Follow any value upward through its parents. In a max-heap each step goes to a value that is **at least as big**. Every path ends at the root, so the root is at least as big as everything. Nothing else is promised: the rule says nothing about left versus right, or about nodes in different branches.

### Two facts that follow from the rule
- **The second-largest value of a max-heap is a child of the root** (index 1 or 2). Only the root can be bigger than it, so it cannot have any other ancestor.
- **The smallest value of a max-heap is a leaf.** Any internal node has a child that is smaller or equal, so the minimum must be at the bottom. (For a min-heap, swap the words: the maximum is a leaf.)

### Equal values are fine
The rule uses ≥ (or ≤), so duplicates are allowed. `[5, 5, 5, 5]` is a valid max-heap **and** a valid min-heap. `[1, 1, 2, 3, 1]` is a valid min-heap.

### Worked example: is it a heap?
Check every child against its parent. Is `[50, 30, 40, 10, 20, 35]` a max-heap?

| Child (index: value) | Parent index `(i-1)/2` | Parent value | Parent ≥ child? |
| --- | :-: | :-: | :-: |
| 1: 30 | 0 | 50 | yes |
| 2: 40 | 0 | 50 | yes |
| 3: 10 | 1 | 30 | yes |
| 4: 20 | 1 | 30 | yes |
| 5: 35 | 2 | 40 | yes |

Every row passes, so it is a max-heap. Change the last value to 45 and row 5 fails (45 > 40).

## 10.3 Array Representation (0-based index i)

| Relative | Index |
| --- | --- |
| **Parent** | `(i - 1) / 2` |
| **Left child** | `2i + 1` |
| **Right child** | `2i + 2` |

(For 1-based indexing: parent `i/2`, children `2i` and `2i+1`.) The array `[40, 30, 15, 10, 20]` is the max-heap:

```
        40
       /  \
     30    15
    /  \
  10    20
```

In a heap of n nodes, the **leaves** occupy indices `⌊n/2⌋ ... n−1`.

### Why do these formulas work?
A heap is **complete**: every level is full except possibly the last, which fills from the **left**. So if we number the nodes level by level, left to right, there are **no gaps**. Level 0 has index 0, level 1 has indexes 1-2, level 2 has 3-6, level 3 has 7-14. Each node's two children are the next two numbers in the following level, which works out to `2i + 1` and `2i + 2`. Going back up just reverses that: `(i - 1) / 2` with integer division.

No pointers are stored at all. That makes a heap compact and cache-friendly.

*Analogy: seats in a cinema numbered row by row. Because no seat is ever skipped, you can work out who sits "below" seat i with simple arithmetic.*

### Worked example: moving around the array
Heap `[60, 45, 50, 20, 30, 40, 10]`:

| Question | Working | Answer |
| --- | --- | --- |
| Parent of index 5 (value 40) | (5 - 1) / 2 = 2 | value 50 |
| Children of index 1 (value 45) | 2·1 + 1 = 3, 2·1 + 2 = 4 | 20 and 30 |
| Grandparent of index 13 | (13 - 1)/2 = 6, then (6 - 1)/2 = 2 | index 2 |
| Level of index 20 (root = level 0) | ⌊log₂(20 + 1)⌋ = 4 (level 4 holds 15-30) | level 4 |
| Leaves when n = 10 | ⌊10/2⌋ = 5 up to 9 | indexes 5-9 |

Watch the grandparent row: apply the formula **one step at a time**. `(13 - 1) / 4 = 3` is wrong.

### Size and height
- Height of a heap with n nodes = ⌊log₂ n⌋. This is why the operations below are O(log n).
- A heap of height h has **at least 2^h** nodes (levels 0 to h-1 full, plus one node) and **at most 2^(h+1) − 1** nodes (all full). Height 4: from 16 to 31 nodes.
- Internal nodes = ⌊n/2⌋; leaves = n − ⌊n/2⌋ (about half the nodes are leaves).

## 10.4 Operations

| Operation | Method | Time |
| --- | --- | :-: |
| **Peek** (max/min) | Return `a[0]` | **O(1)** |
| **Insert** | Add at the **end**, **sift up** while larger than the parent | **O(log n)** |
| **Extract max/min** | Swap root with the **last** element, remove last, **sift down** the new root | **O(log n)** |
| **Build heap** (from an unordered array) | **Sift down** every internal node from index `n/2 − 1` down to 0 | **O(n)** |
| **Search** for an arbitrary value | Scan the array | O(n) |

### Why "add at the end" and "swap with the last"?
Both tricks keep the tree **complete**. The only slot that can be added without leaving a gap is the next one at the end of the array; the only slot that can be removed without leaving a gap is the last one. After that, at most **one path** is out of order, and a sift fixes that one path. A path has at most ⌊log₂ n⌋ edges, so each sift makes at most that many swaps.

### Worked example: max-heap inserts 10, 20, 15, 30, 40

| Insert | Array after placing at the end | Sift-up action | Array after |
| :-: | --- | --- | --- |
| 10 | `[10]` | – | `[10]` |
| 20 | `[10, 20]` | 20 > parent 10 → swap | `[20, 10]` |
| 15 | `[20, 10, 15]` | 15 < parent 20 → stop | `[20, 10, 15]` |
| 30 | `[20, 10, 15, 30]` | swap with 10, then with 20 | `[30, 20, 15, 10]` |
| 40 | `[30, 20, 15, 10, 40]` | swap with 20, then with 30 | **`[40, 30, 15, 10, 20]`** |

**Extract max:** return **40**. Swap root with last: `[20, 30, 15, 10 | 40]`, remove 40. Sift down 20: larger child is 30 → swap → `[30, 20, 15, 10]`; 20's only child is 10 (smaller) → stop. Result: **`[30, 20, 15, 10]`**.

### Build-heap example (max-heap from `[4, 10, 3, 5, 1]`)

Start at index `n/2 − 1 = 1`: node 10 (children 5, 1) is fine. Index 0: node 4, larger child is 10 → swap → `[10, 4, 3, 5, 1]`; node 4 now at index 1 has children 5 and 1 → swap with 5 → **`[10, 5, 3, 4, 1]`**.

### Sift-up and sift-down in C++
```cpp
// 0-based max-heap stored in a[0..n-1]
void siftUp(int a[], int i) {
    while (i > 0 && a[i] > a[(i - 1) / 2]) {   // bigger than parent?
        swap(a[i], a[(i - 1) / 2]);
        i = (i - 1) / 2;                       // move up one level
    }
}

void siftDown(int a[], int i, int n) {
    while (2 * i + 1 < n) {                    // while i has a left child
        int c = 2 * i + 1;                     // left child
        if (c + 1 < n && a[c + 1] > a[c]) c++; // pick the LARGER child
        if (a[i] >= a[c]) break;               // already in order
        swap(a[i], a[c]);
        i = c;                                 // move down one level
    }
}
```
Two details decide most bug-spotting questions:
1. Sift-down must compare with the **larger** child (max-heap) or **smaller** child (min-heap). Comparing with the left child only can leave a bigger right child above its new parent: `siftDown` on `[1, 4, 9]` with left-only logic gives `[4, 1, 9]`, which is not a heap; the correct answer is `[9, 4, 1]`.
2. The parent of `i` is `(i - 1) / 2` for 0-based arrays. Using `i / 2` is right only for 1-based arrays; with 0-based indexes it sends every **even** index to the wrong node.

### Worked example: min-heap inserts 8, 3, 6, 1

| Insert | Placed at index | Sift-up | Array after |
| :-: | :-: | --- | --- |
| 8 | 0 | – | `[8]` |
| 3 | 1 | 3 < parent 8 → swap | `[3, 8]` |
| 6 | 2 | 6 > parent 3 → stop | `[3, 8, 6]` |
| 1 | 3 | parent index 1 (8) → swap; parent index 0 (3) → swap | `[1, 3, 6, 8]` |

### Worked example: extract-min from `[3, 8, 5, 12, 9, 7]`
| Step | Action | Array |
| :-: | --- | --- |
| 1 | Remove root 3; move last element 7 to the root | `[7, 8, 5, 12, 9]` |
| 2 | Children of 7 are 8 and 5; **smaller** is 5; 5 < 7 → swap | `[5, 8, 7, 12, 9]` |
| 3 | 7 is at index 2; its children would be 5 and 6, which do not exist → stop | `[5, 8, 7, 12, 9]` |

A common wrong answer swaps 7 with the left child 8, giving `[8, 7, 5, ...]`, where 8 sits above the smaller 5.

### Worked example: a bigger build-heap (max-heap from `[12, 7, 15, 3, 10, 20]`)
n = 6, so start at index 6/2 − 1 = 2.

| Index sifted | Node and children | Action | Array after |
| :-: | --- | --- | --- |
| 2 | 15; child 20 | 20 > 15 → swap | `[12, 7, 20, 3, 10, 15]` |
| 1 | 7; children 3, 10 | 10 > 7 → swap | `[12, 10, 20, 3, 7, 15]` |
| 0 | 12; children 10, 20 | 20 > 12 → swap | `[20, 10, 12, 3, 7, 15]` |
| (cont.) | 12 now at index 2; child 15 | 15 > 12 → swap | **`[20, 10, 15, 3, 7, 12]`** |

### Why is build-heap O(n) and not O(n log n)?
It calls sift-down about n/2 times, and one sift-down can cost log n, so O(n log n) looks right, but it over-counts. A sift-down costs at most the **height** of its node, and most nodes are low:

| Nodes | Height | Work each |
| --- | :-: | :-: |
| about n/2 (leaves) | 0 | none (not even visited) |
| about n/4 | 1 | ≤ 1 swap |
| about n/8 | 2 | ≤ 2 swaps |
| 1 (root) | log n | ≤ log n swaps |

The sum n/4·1 + n/8·2 + n/16·3 + ... stays below n. For n = 15 the heights add up to 4·1 + 2·2 + 1·3 = 11 < 15. **Repeated insertion** is different: most nodes are deep and may climb far, so building by n inserts costs O(n log n) in the worst case (for example, ascending values into a max-heap).

### Two more operations used by graph algorithms
- **Decrease-key (min-heap):** lower a value, then **sift up** (a smaller value can only clash with its parent). Example: in `[2, 6, 3, 8, 7, 5]` change index 4 from 7 to 1: swap with 6, then with 2 → `[1, 2, 3, 8, 6, 5]`. Dijkstra and Prim rely on this.
- **Delete at index i:** move the last element into slot i, shrink, then sift **up or down**, whichever is needed. Example: delete index 1 from the max-heap `[50, 40, 45, 10, 35, 20, 30]`: 30 replaces 40 → `[50, 30, 45, 10, 35, 20]`; 30 is below its larger child 35 → swap → `[50, 35, 45, 10, 30, 20]`.

## 10.5 Heap Sort

1. **Build a max-heap** from the array (O(n)).
2. Repeat: **swap the root with the last element of the heap**, shrink the heap by one, **sift down** the root.

The largest items settle at the end, giving **ascending** order. Time **O(n log n)** in **all** cases, **O(1)** extra space (in-place), **not stable**.

### Why a max-heap for ascending order?
Each pass takes the current largest value and parks it at the **end** of the heap area. The end of the array therefore fills from the right with the largest, then the second largest, and so on, which is ascending order. A min-heap would put the smallest values at the end and give descending order.

### Worked example: heap sort `[4, 10, 3, 5, 1]`
Build-heap (from 10.4) gives `[10, 5, 3, 4, 1]`. The slash `/` separates the heap (left) from the sorted part (right).

| Pass | Swap root with last | Sift down | Array after |
| :-: | --- | --- | --- |
| 1 | `[1, 5, 3, 4 / 10]` | 1 ↔ 5, then 1 ↔ 4 | `[5, 4, 3, 1 / 10]` |
| 2 | `[1, 4, 3 / 5, 10]` | 1 ↔ 4 | `[4, 1, 3 / 5, 10]` |
| 3 | `[3, 1 / 4, 5, 10]` | 3 > 1, stop | `[3, 1 / 4, 5, 10]` |
| 4 | `[1 / 3, 4, 5, 10]` | heap of size 1 | **`[1, 3, 4, 5, 10]`** |

### Why is heap sort not stable?
The long-distance swap of the root with the last element can jump an item past another item with an **equal key**, so equal items can end up in a different order from the input.

### Heap sort among the other O(n log n) sorts
| Sort | Worst case | Extra space | Stable |
| --- | :-: | :-: | :-: |
| **Heap sort** | O(n log n) | **O(1)** | No |
| Merge sort | O(n log n) | O(n) | Yes |
| Quick sort | O(n²) | O(log n) stack | No |

Heap sort is the choice when you need a **guaranteed** O(n log n) **and** almost no extra memory.

## 10.6 Priority Queue in C++

```cpp
#include <queue>
priority_queue<int> maxPQ;                                  // MAX-heap by default
maxPQ.push(10); maxPQ.push(40); maxPQ.push(20);
cout << maxPQ.top();                                        // 40
maxPQ.pop();                                                // removes 40

priority_queue<int, vector<int>, greater<int>> minPQ;       // MIN-heap
minPQ.push(10); minPQ.push(40); minPQ.push(20);
cout << minPQ.top();                                        // 10
```

**Applications:** Dijkstra's shortest path, Prim's MST, **top-k** elements, merging k sorted lists, CPU scheduling, event simulation, Huffman coding, **running median** (one max-heap + one min-heap).

### Things that trip students up
- `top()` only **reads**; `pop()` only **removes** and returns nothing (`void`). To take the top out you call both.
- There is no way to search or iterate a `priority_queue` in order; it only shows the top.
- **Custom comparators are "backwards".** The comparator says which element goes **lower**. The default `less<int>` (`a < b`) gives a **max**-heap. So this gives a **min**-heap:

```cpp
struct Cmp {
    bool operator()(int a, int b) { return a > b; }   // acts like greater<int>
};
priority_queue<int, vector<int>, Cmp> pq;
pq.push(4); pq.push(1); pq.push(3);
while (!pq.empty()) { cout << pq.top() << " "; pq.pop(); }   // 1 3 4
```

- **Pairs compare by `.first`, then `.second`.** Dijkstra stores (distance, vertex):

```cpp
typedef pair<int, int> P;
priority_queue<P, vector<P>, greater<P>> pq;    // smallest distance first
pq.push({3, 2}); pq.push({1, 5}); pq.push({3, 1}); pq.push({2, 7});
// pops (1,5), (2,7), (3,1), (3,2): the tie on 3 is broken by the second value
```

### Heap functions in `<algorithm>`
These work directly on a `vector` and are what `priority_queue` uses inside.
```cpp
vector<int> v = {4, 8, 1, 6};
make_heap(v.begin(), v.end());    // v becomes a max-heap: [8, 6, 1, 4]
pop_heap(v.begin(), v.end());     // moves 8 to the BACK and re-heaps the rest: [6, 4, 1, 8]
v.pop_back();                     // now actually remove it
v.push_back(7);
push_heap(v.begin(), v.end());    // sift the new last element up
```
`pop_heap` does **not** shrink the vector; the old maximum is still there at `v.back()`.

### Worked example: top-k with a min-heap of size k
Find the 3 largest values of the stream 5, 1, 9, 3, 7, 6.
```cpp
priority_queue<int, vector<int>, greater<int>> pq;   // MIN-heap
for (int x : {5, 1, 9, 3, 7, 6}) {
    pq.push(x);
    if (pq.size() > 3) pq.pop();     // throw away the smallest
}
cout << pq.top();                    // 6 = the 3rd largest
```
| x | Heap after push | Size > 3? | Heap after |
| :-: | --- | :-: | --- |
| 5 | {5} | no | {5} |
| 1 | {1, 5} | no | {1, 5} |
| 9 | {1, 5, 9} | no | {1, 5, 9} |
| 3 | {1, 3, 5, 9} | yes, pop 1 | {3, 5, 9} |
| 7 | {3, 5, 7, 9} | yes, pop 3 | {5, 7, 9} |
| 6 | {5, 6, 7, 9} | yes, pop 5 | {6, 7, 9} |

Why a **min**-heap for the **largest** values? The top must be the weakest member of the current "top 3" club, so a new value only needs to beat that one. Time O(n log k), memory O(k): ideal for millions of readings and little memory.

### Worked example: running median
Lower half in a **max**-heap, upper half in a **min**-heap, sizes equal or differing by one. After 5, 15, 1, 3: lower half {1, 3} (top 3), upper half {5, 15} (top 5). Median = (3 + 5) / 2 = 4. Each new value costs O(log n).

### Other languages (labelled; read if a question uses them)
| Language | Default heap | Max-heap trick |
| --- | --- | --- |
| C++ `priority_queue` | **Max**-heap | default; `greater<int>` gives a min-heap |
| Java `PriorityQueue` | **Min**-heap | `new PriorityQueue<>(Collections.reverseOrder())` |
| Python `heapq` | **Min**-heap (on a plain list) | push `-x`, and negate again when popping |

Python example (Python 3):
```python
import heapq
h = [9, 4, 7, 1, 3]
heapq.heapify(h)          # O(n), in place: h is now [1, 3, 7, 4, 9]
heapq.heappush(h, 2)
smallest = heapq.heappop(h)    # 1
```
Python also has `heappushpop(h, x)` (push first, then pop: returns x at once if x is smaller than the minimum) and `heapreplace(h, x)` (pop first, then push: always returns the old minimum).

## 10.7 Heap vs BST

|  | Heap | BST (balanced) |
| --- | --- | --- |
| Find min/max | **O(1)** | O(log n) |
| Insert | O(log n) | O(log n) |
| Search arbitrary key | O(n) | **O(log n)** |
| Sorted traversal | No | **Yes (inorder)** |
| Storage | Array, compact | Pointers |
| Shape | Always **complete** | Any shape |

### How to choose
- Need only "give me the smallest (or largest) next", over and over? **Heap.** Schedulers, Dijkstra, Huffman, top-k, merging k sorted lists (O(N log k) for N elements in k lists).
- Need to look up any key, delete a given key, or list everything in order? **Balanced BST.**
- In a heap, finding the minimum of a **max**-heap means checking every leaf: about n/2 values (for 1023 nodes, 512 leaves and 511 comparisons).

## 10.8 Common Mistakes to Avoid
1. **Thinking a heap is sorted.** `[1, 3, 7, 4, 9]` is a min-heap but not sorted. Only parent-child order is guaranteed.
2. **Mixing 0-based and 1-based formulas.** 0-based: parent `(i-1)/2`, children `2i+1`, `2i+2`. 1-based: parent `i/2`, children `2i`, `2i+1`.
3. **Swapping with the wrong child in sift-down.** Max-heap: the **larger** child. Min-heap: the **smaller** child. Not "always the left one".
4. **Forgetting to keep sifting.** A value can move several levels; keep going until the parent (sift-up) or both children (sift-down) are in order.
5. **Removing the root by shifting the array left.** `erase(begin())` costs O(n) and wrecks every parent-child pair (`[10, 5, 9, 1, 2, 8]` becomes `[5, 9, 1, 2, 8]`, where 9 is below 5). Swap with the last element instead.
6. **Confusing the two build costs.** Bottom-up build-heap is **O(n)**; n separate inserts are **O(n log n)** in the worst case.
7. **Starting build-heap at the wrong end.** Start at `n/2 − 1` and go **down to 0**. Leaves need no work, and subtrees must be heaps before their parent is sifted.
8. **Wrong default in a language.** C++ `priority_queue` is a max-heap; Java `PriorityQueue` and Python `heapq` are min-heaps.
9. **Reading a C++ comparator the wrong way round.** `a > b` gives a **min**-heap.
10. **Expecting `pop()` to return the value** in C++. It returns `void`; read `top()` first.

## 10.9 Check Yourself (answers below)
1. In a 0-based heap, what are the parent and children indexes of index 9?
2. Insert 5, 12, 8, 20 in that order into an empty max-heap. What is the array? Then extract the max once. What is the array now?
3. Run bottom-up build-heap to make a **min**-heap from `[7, 3, 9, 1, 5]`.
4. A max-heap holds 31 elements. A 32nd value larger than all of them is inserted. How many swaps does sift-up make?
5. You need the 10 largest values from 10 million readings with very little memory. Which heap, of what size, and what is the time?
6. Which is faster in a binary heap: finding the maximum of a max-heap, or checking whether the value 42 is present? Give both costs.

**Answers:**

1. Parent (9 − 1)/2 = 4; children 2·9 + 1 = 19 and 2·9 + 2 = 20.
2. Each new value is larger than everything before it, so it climbs: `[5]`, `[12, 5]`, `[12, 5, 8]`, `[20, 12, 8, 5]`. Extract-max: move 5 to the root: `[5, 12, 8]`; larger child 12 → swap → `[12, 5, 8]`.
3. Start at index 1 (3; children 1 and 5): swap with 1 → `[7, 1, 9, 3, 5]`. Index 0 (7; children 1 and 9): swap with 1 → `[1, 7, 9, 3, 5]`; 7 at index 1 has children 3 and 5: swap with 3 → `[1, 3, 9, 7, 5]`.
4. 5 swaps. 31 elements fill levels 0-4, so the new node starts on level 5 and climbs 5 levels to the root.
5. A **min**-heap of size 10: replace the top whenever a bigger reading arrives. Time O(n log k) with k = 10; memory O(k).
6. Finding the maximum is O(1) (read `a[0]`). Searching for 42 is O(n), because the heap gives no left/right ordering to guide the search.

## 10.10 Quick Revision Box

- Heap = **complete binary tree** + heap property (max-heap: parent ≥ children). Stored in an **array**.
- 0-based: parent `(i-1)/2`, children `2i+1`, `2i+2`. 1-based: parent `i/2`, children `2i`, `2i+1`. Leaves: `⌊n/2⌋ ... n−1`.
- Peek O(1); insert and extract O(log n); **build-heap O(n)**; heap sort O(n log n).
- Insert = add at end + **sift up**; extract = swap with last + **sift down** (swap with the larger child in a max-heap, the smaller in a min-heap).
- Build-heap: sift down from `n/2 − 1` down to 0. n separate inserts cost O(n log n).
- Heap sort: max-heap → ascending; O(n log n) always, O(1) space, **not stable**.
- C++ `priority_queue` is a **max-heap** by default; use `greater<int>` for a min-heap. Java `PriorityQueue` and Python `heapq` are min-heaps.
- A heap is **not** sorted and does **not** support fast search (O(n)). Second largest of a max-heap: index 1 or 2. Minimum of a max-heap: a leaf.
- Uses: Dijkstra, Prim, Huffman, top-k (min-heap of size k), merge k lists (O(N log k)), scheduling, running median (max-heap + min-heap).

---

# 11. Balanced Trees

## 11.1 The Big Idea

A plain BST can become **skewed** (height n), turning O(log n) operations into O(n). A **balanced tree** **automatically restructures itself** (by **rotations**) to keep its height **O(log n)**, guaranteeing fast operations in the **worst case**.

Think about what "skewed" really means. Insert 1, 2, 3, ..., 8 into a plain BST. Every new key is bigger than everything already there, so it always goes to the right of the last node. The "tree" is really a linked list:

```
1
 \
  2
   \
    3      ... and so on down to 8   (height 7)
```

A search for 8 now visits all 8 nodes. With a million sorted keys a search could take a million steps. A balanced tree holding the same 8 keys has height 3, and with a million keys only about 20 to 28 levels.

> **Height convention used in this chapter:** a single node has height **0** and an empty tree has height **-1**. Some books start at 1 instead; the balance factor (a difference of two heights) is the same either way.

### Analogy: Keeping a shelf balanced

If all the books pile on one end, the shelf tips. A balanced tree shifts books to the middle after every addition.

### Why does it work like this?

Every BST operation (search, insert, delete) walks one path from the root down. So its cost is the **height** of the tree, not the number of keys. Keep the height near log₂ n and every operation is fast. The trick is to do this **cheaply**: a balanced tree repairs itself with a few local pointer changes (rotations or recolouring) near the place that changed, never by rebuilding the whole tree.

| Keys n | Skewed BST height (worst) | Perfectly balanced height ≈ log₂ n |
| --- | --- | --- |
| 8 | 7 | 3 |
| 1,000 | 999 | about 10 |
| 1,000,000 | 999,999 | about 20 |

## 11.2 AVL Trees

An **AVL tree** is a BST where, for **every node**, the **heights of the left and right subtrees differ by at most 1**.

**Balance factor (BF) = height(left) − height(right)** and must be **−1, 0 or +1**. If it becomes **±2** after an insert or delete, rotate.

| Imbalance case | Cause | Fix |
| --- | --- | --- |
| **LL** (left–left) | Insert into the **left** subtree of the **left** child | **Single right rotation** |
| **RR** (right–right) | Insert into the **right** subtree of the **right** child | **Single left rotation** |
| **LR** (left–right) | Insert into the **right** subtree of the **left** child | **Left rotation on the child, then right rotation** on the node |
| **RL** (right–left) | Insert into the **left** subtree of the **right** child | **Right rotation on the child, then left rotation** on the node |

### Working out balance factors (worked example)

Compute heights **bottom-up**, then BF = left height − right height.

```
        40
       /  \
     20    60
    /
  10
    \
     15
```

| Node | Height of left | Height of right | BF | OK? |
| --- | --- | --- | --- | --- |
| 15 | -1 | -1 | 0 | yes |
| 10 | -1 (empty) | 0 (15) | -1 | yes |
| 60 | -1 | -1 | 0 | yes |
| 20 | 1 (10) | -1 (empty) | +2 | **no** |
| 40 | 2 (20) | 0 (60) | +2 | **no** |

Two nodes are out of balance. The repair is always done at the **lowest** unbalanced node (here 20), because fixing it usually fixes the ancestors too.

### How do I name the case?

Stand at the unbalanced node and follow the path **towards the new key** for two steps:

- left, then left → **LL**; right, then right → **RR** (a straight line: one rotation);
- left, then right → **LR**; right, then left → **RL** (a zig-zag: two rotations).

A quick test with balance factors: node BF **+2** and left child BF **+1** → LL; left child BF **-1** → LR. Node BF **-2** and right child BF **-1** → RR; right child BF **+1** → RL.

### What a rotation actually does

A right rotation at y lifts y's left child x. x's old right subtree (call it T2) moves across to become y's new left subtree.

```
        y                    x
       / \                  / \
      x   T3      →       T1   y
     / \                      / \
   T1   T2                  T2   T3
```

Why is this allowed? In the BST, every key in T2 is bigger than x and smaller than y, both before and after. So the **inorder order is unchanged**: T1, x, T2, y, T3. A rotation changes the shape, never the sorted order. It touches only 3 pointers, so it costs O(1).

```cpp
// C++: the two single rotations. h(n) returns -1 for nullptr.
Node* rotateRight(Node* y) {
    Node* x = y->left;
    y->left = x->right;     // T2 moves across first
    x->right = y;
    y->h = 1 + max(h(y->left), h(y->right));   // y is now lower: update it FIRST
    x->h = 1 + max(h(x->left), h(x->right));
    return x;               // x is the new root of this subtree
}
Node* rotateLeft(Node* x) {
    Node* y = x->right;
    x->right = y->left;     // save the middle subtree before overwriting y->left
    y->left = x;
    x->h = 1 + max(h(x->left), h(x->right));
    y->h = 1 + max(h(y->left), h(y->right));
    return y;
}
```

### RR example: insert 10, 20, 30

```
10  (BF = -2)          20
  \                   /  \
   20         →      10    30
     \
      30
```

A **left rotation** at 10 makes 20 the root.

### LR example: insert 30, 10, 20

```
    30 (BF = +2)          30                 20
   /                     /                  /  \
  10          →        20        →        10    30
    \                  /
     20              10
```

Step 1: **left-rotate 10** (turns it into an LL case). Step 2: **right-rotate 30**.

### Analogy: straightening a bent pipe

An LL or RR imbalance is a straight pipe sagging to one side: lift the middle and it hangs evenly (one rotation). An LR or RL imbalance is a pipe with a kink: first straighten the kink (rotate the child), then lift the middle (rotate the node).

### Worked example: a longer insertion trace

Insert **50, 20, 60, 10, 30, 25** into an empty AVL tree.

| Insert | Tree after the BST insert | Unbalanced? | Fix | Tree after the fix |
| --- | --- | --- | --- | --- |
| 50 | 50 | no | - | 50 |
| 20 | 50 (20, -) | no | - | same |
| 60 | 50 (20, 60) | no | - | same |
| 10 | 50 (20 (10, -), 60) | no (BF(50) = +1) | - | same |
| 30 | 50 (20 (10, 30), 60) | no | - | same |
| 25 | 50 (20 (10, 30 (25, -)), 60) | BF(50) = +2, BF(20) = -1 | **LR**: left-rotate 20, right-rotate 50 | 30 (20 (10, 25), 50 (-, 60)) |

Final preorder: **30 20 10 25 50 60**. Notice that the middle key of the zig-zag (30) is the one that rises to the top.

### Worked example: sorted input into an AVL tree

Insert **1 to 10** in increasing order. Every imbalance is RR, so every fix is one left rotation.

| Insert | Rotation |
| --- | --- |
| 3 | left at 1 |
| 5 | left at 3 |
| 6 | left at 2 |
| 7 | left at 5 |
| 9 | left at 7 |
| 10 | left at 6 |

Six rotations in total; keys 2, 4 and 8 cause none. The final root is **4** and the height is only 3, while a plain BST would have height 9.

### Worked example: the lowest unbalanced node

Insert **40, 30, 50, 20, 10**. After 10 is added under 20, both 30 and 40 have BF +2. The fix is at the **lowest** one, 30 (LL, right rotation). 20 rises with children 10 and 30, the left side of 40 is back to height 1, and **40 stays the root**.

### Deletion

Delete as in a plain BST (a node with two children takes its inorder successor), then walk up and rebalance.

- New case: after a deletion, the taller child may have **BF 0**. Then a **single** rotation is enough. Example: delete 40 from 30 (20 (10, 25), 40). BF(30) = +2 and BF(20) = 0, so one right rotation at 30 gives 20 (10, 30 (25, -)).
- If the child's BF points the "wrong" way (for example node +2, left child -1), use the double rotation, exactly as for insertion.

**Facts:**

- Height ≤ about **1.44 log₂(n + 2)**. Search, insert, delete: **O(log n) worst case**.
- An **insertion** needs **at most one** rotation (single or double). A **deletion** may need up to **O(log n)** rotations.
- Every node stores its **height** (or balance factor).

### Why only one rotation for an insertion, but many for a deletion?

Before an insertion the unbalanced node's subtree had height h. The insert made it h + 1, and the rotation brings it back to **h**. Ancestors see the same height as before, so nothing above needs fixing. After a deletion the subtree was already one shorter, and the rotation can make it shorter still, so the problem can travel up: the parent may need a rotation, then the grandparent, and so on up to the root (O(log n) rotations).

### Where does 1.44 log₂ n come from?

The thinnest possible AVL tree of height h has a root, one thinnest subtree of height h-1 and one of height h-2:

**N(h) = N(h−1) + N(h−2) + 1**, with N(0) = 1 and N(1) = 2.

| Height h | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fewest nodes N(h) | 1 | 2 | 4 | 7 | 12 | 20 | 33 |
| Most nodes (perfect tree) | 1 | 3 | 7 | 15 | 31 | 63 | 127 |

These numbers grow like Fibonacci numbers (about 1.618 times each step), and solving for h gives h ≈ 1.44 log₂ n. Use the table both ways: an AVL tree of height 4 has **at least 12** nodes, and an AVL tree with **20 nodes** has height **at most 5** (height 6 would need 33).

## 11.3 Red-Black Trees

A BST in which every node is **red or black**, and:

1. The **root is black**.
2. All **NIL (null) leaves are black**.
3. A **red node cannot have a red child** (no two reds in a row).
4. Every path from a node to its descendant NIL leaves has the **same number of black nodes** (the **black height**).

**Consequences:** the longest path is at most **twice** the shortest, so **height ≤ 2 log₂(n + 1)**. Operations are **O(log n)** worst case.

- Fixes use **recolouring** and **rotations**: insertion needs **≤ 2** rotations, deletion **≤ 3**.
- Used in **C++ `std::map` / `std::set`**, Java `TreeMap`, and the Linux kernel scheduler.

### Why is the longest path at most twice the shortest?

Suppose every path has 3 black nodes (rule 4). The shortest possible path is all black: **B B B** (3 nodes). Reds cannot sit next to each other (rule 3), so the longest possible path alternates: **B R B R B R** (6 nodes). 6 = 2 × 3. That factor of 2 is where the bound 2 log₂(n + 1) comes from. Example: a red-black tree with 15 keys has height at most 2 × log₂ 16 = **8**.

### Why is a new node always red?

A red node adds **no** black node to any path, so rule 4 cannot break. Only rule 3 can break, and only if the parent is red. That is one local problem that can be fixed nearby. A new black node would add a black to some paths only, breaking rule 4 across the whole tree.

### Insertion fix-up (the three situations)

New node X is red. Let P be its parent, G its grandparent, U its uncle (G's other child).

| Situation | What to do | Rotations |
| --- | --- | --- |
| P is black | Nothing. | 0 |
| P red, **U red** | Recolour: P and U black, G red; then repeat the check at G. If G is the root, colour it black. | 0 |
| P red, **U black**, straight line (left-left or right-right) | One rotation at G, then swap the colours of P and G. | 1 |
| P red, **U black**, zig-zag (left-right or right-left) | Rotate at P to straighten, then rotate at G and recolour. | 2 |

### Worked example: insert 10, 20, 30, then 15

| Step | What happens | Tree (B = black, R = red) |
| --- | --- | --- |
| Insert 10 | First node: it becomes the root, coloured black. | 10B |
| Insert 20 | Red, parent 10 is black: nothing to fix. | 10B (-, 20R) |
| Insert 30 | Red under red 20; uncle is a black NIL; straight right-right line. Left-rotate at 10, swap colours. | 20B (10R, 30R) |
| Insert 15 | Red under red 10; uncle 30 is **red**. Recolour 10 and 30 black and 20 red; 20 is the root, so it goes back to black. No rotation. | 20B (10B (-, 15R), 30B) |

### Checking a tree against the rules

```
          20 (black)
         /         \
    10 (red)      30 (red)
        \
        15 (red)
```

- Root black? Yes.
- Black counts: every path to a NIL meets only one black real node (20). Equal, so rule 4 holds.
- Red with red child? **Yes: 10 and 15.** The tree breaks rule 3.

### Analogy: traffic lights on a road

Think of black nodes as checkpoints that every route must pass the same number of times, and red nodes as optional rest stops that can never come two in a row. Every route then has a similar length: the longest can at most double up with rest stops.

## 11.4 AVL vs Red-Black

|  | AVL | Red-Black |
| --- | --- | --- |
| Balance | **Strict** (difference ≤ 1) | **Looser** (longest ≤ 2 × shortest) |
| Height | \~1.44 log n | \~2 log n |
| Lookups | **Faster** | Slightly slower |
| Insert/delete | More rotations | **Fewer** rotations (faster updates) |
| Best for | **Read-heavy** workloads | **Write-heavy** / general library use |

### Worked example: worst-case heights for one million keys

log₂(1,000,000) ≈ 19.93.

| Structure | Formula | Worst-case height |
| --- | --- | --- |
| Plain BST | n − 1 | 999,999 |
| AVL tree | 1.44 log₂(n + 2) | about 28 |
| Red-black tree | 2 log₂(n + 1) | about 39 to 40 |
| Perfect tree (best case) | log₂ n | about 19 to 20 |

### Choosing: a quick guide

| Situation | Good choice | Why |
| --- | --- | --- |
| Loaded once, then millions of lookups (dictionary, spell-checker) | AVL tree | shortest paths, fastest lookups |
| Constant inserts and deletes, must stay ordered (timers, schedulers, `std::map`) | Red-black tree | few rotations per update |
| Only exact-match lookups, order never needed | Hash table (not a tree) | O(1) average beats O(log n) |
| Data on disk, range queries | B+ tree (section 11.5) | few disk reads, linked leaves |

## 11.5 B-Trees and B+ Trees (Disk-Based)

A **B-tree** is a **multi-way** (many children per node) balanced search tree designed for **disks and databases**, where reading one block is expensive.

- Each node holds **many keys** (sized to a disk block), so the tree is **very short and wide**.
- For **order m**: a node has **at most m children** and **m − 1 keys**; every non-root node has **at least ⌈m/2⌉ children**.
- **All leaves are at the same level**; nodes **split** when full and **merge** when too empty.
- **B+ tree:** data only in the **leaves**, which are **linked** in order, ideal for **range queries**. Used for **database indexes** and file systems.

### Why wide nodes?

Reading one disk block takes about as long as millions of in-memory comparisons. A binary tree with a million keys has about 20 levels, so 20 disk reads per search. A B-tree node that fills one block can hold hundreds of keys, so the same million keys fit in **3 levels**. And if the root is kept in memory, a search costs only **2 disk reads**.

### Order m in numbers

| Order m | Max children | Max keys (m − 1) | Min children, non-root (⌈m/2⌉) | Min keys, non-root |
| --- | --- | --- | --- | --- |
| 3 (a 2-3 tree) | 3 | 2 | 2 | 1 |
| 4 (a 2-3-4 tree) | 4 | 3 | 2 | 1 |
| 5 | 5 | 4 | 3 | 2 |
| 101 | 101 | 100 | 51 | 50 |

The root is the exception: it may have as few as 1 key (2 children), or be a single leaf.

### Worked example: building a B-tree of order 3

Rule: at most 2 keys per node. When a node gets a third key it **splits**: the middle key moves up to the parent, the other two become separate nodes. Insert 1 to 7:

| Insert | What happens | Tree (one bracket per node, root first) |
| --- | --- | --- |
| 1, 2 | fit in one node | [1 2] |
| 3 | [1 2 3] overflows: 2 moves up to a new root | [2] / [1] [3] |
| 4 | joins [3] | [2] / [1] [3 4] |
| 5 | [3 4 5] overflows: 4 moves up | [2 4] / [1] [3] [5] |
| 6 | joins [5] | [2 4] / [1] [3] [5 6] |
| 7 | [5 6 7] overflows: 6 moves up, making [2 4 6] overflow: 4 moves up to a new root | [4] / [2] [6] / [1] [3] [5] [7] |

The tree grows **at the top** (a new root), which is why all leaves always stay on the same level.

### Worked example: how many keys fit?

For order 5 with exactly 3 levels:

- **Most keys:** every node full. 1 + 5 + 25 = 31 nodes × 4 keys = **124** (in general m^levels − 1).
- **Fewest keys:** root with 1 key and 2 children; every other node at the minimum of 3 children and 2 keys. Level 2: 2 nodes × 2 = 4 keys. Level 3: 6 leaves × 2 = 12 keys. Total 1 + 4 + 12 = **17**.

For order 101 and one million keys, the best case needs the smallest L with 101^L − 1 ≥ 1,000,000: L = 2 gives 10,200 (too few) and L = 3 gives 1,030,300, so **3 levels**.

### B-tree vs B+ tree

| | B-tree | B+ tree |
| --- | --- | --- |
| Where records live | in any node | **only in leaves** |
| Internal nodes hold | keys + records | keys only (so more keys per block, higher fan-out, fewer levels) |
| Leaves linked? | no | **yes, in key order** |
| Range query (e.g. all orders in January) | must move up and down the tree | search once for the start, then walk the leaf chain |

### Analogy: a library catalogue

The B+ tree's internal nodes are like the signs at the end of each shelf ("A to C", "D to F"): small, so many fit on one board. The books (records) are all on the shelves (leaves), and the shelves stand in alphabetical order, so you can walk along them for a range.

## 11.6 Other Balanced Structures (Awareness)

- **2–3 tree / 2–3–4 tree:** B-trees of small order (red-black trees are equivalent to 2–3–4 trees).
- **Splay tree:** moves recently accessed nodes to the root; amortised O(log n).
- **Treap:** BST + heap priorities with random values. **Skip list:** layered linked lists with probabilistic O(log n).

### A little more on each

- **Red-black = 2-3-4:** a black node with its red children forms one 2-3-4 node. Black alone = 2-node (1 key); black + one red child = 3-node (2 keys); black + two red children = 4-node (3 keys).
- **Splay tree:** every access, **searches included**, rotates the node to the root. One operation can cost O(n) on a chain-like tree, but any sequence of m operations costs O(m log n): that is what **amortised** O(log n) means. It is not a worst-case guarantee for each single operation.
- **Treap worked example:** keys 10, 20, 30, 40 with priorities 40, 90, 70, 20 (max-heap). The highest priority (20) is the root; 10 goes left; of 30 and 40, 30 has the higher priority, so 30 is the root's right child and 40 hangs below it.
- **Skip list:** each key is promoted to the next layer with probability 1/2, so expected search time is O(log n), but with very bad luck it can be O(n).

## 11.7 Common Mistakes to Avoid

1. **Fixing the wrong node.** Always rotate at the **lowest** unbalanced node on the path, not automatically at the root.
2. **Getting the sign of BF backwards.** BF = left − right. A left-heavy node is **+**, a right-heavy node is **−**.
3. **Mixing up the rotation direction.** LL is fixed by a **right** rotation and RR by a **left** rotation: you rotate **away** from the heavy side.
4. **Doing a single rotation for a zig-zag.** LR and RL need two rotations; a single one just moves the kink to the other side.
5. **Rotating the wrong node first in a double rotation.** The first rotation is on the **child**, the second on the **unbalanced node**.
6. **Updating heights in the wrong order** in code. After a rotation update the node that moved **down** first, then the new subtree root.
7. **Losing the middle subtree** in code. Move T2 (`y->left = x->right` in a right rotation) **before** you overwrite the pointer it came from.
8. **Checking only the root** in an "is this AVL?" function. Every node must satisfy |BF| ≤ 1.
9. **Inserting a new red-black node as black.** New nodes are red; the root is then recoloured black if needed.
10. **Rotating when the red-black uncle is red.** A red uncle means **recolour only**.
11. **Confusing order with keys in a B-tree.** Order m = max **children**; max keys = m − 1.
12. **Thinking a B-tree splits "globally".** Splits happen one full node at a time and push the middle key up; the tree grows only at the root.
13. **Saying splay trees guarantee O(log n) per operation.** Their bound is amortised.

## 11.8 Check Yourself

1. Insert 30, 40, 35 into an empty AVL tree. Name the case, the rotations, and the final root.
2. A single node has height 0. What is the fewest nodes an AVL tree of height 3 can have?
3. Insert 10, 20, 30 into an empty red-black tree. Give the colour of every node.
4. Red-black tree: a new red node's parent is red and its uncle is red. Do you rotate?
5. In a B-tree of order 7, what are the maximum keys per node and the minimum children of a non-root node?
6. Why does an AVL insertion never need more than one single or double rotation?

**Answers**

1. RL case at 30 (35 is in the left subtree of the right child 40). Right-rotate 40, then left-rotate 30. Root 35, with children 30 and 40.
2. 7. Use N(h) = N(h−1) + N(h−2) + 1: N(2) = 4, N(3) = 4 + 2 + 1 = 7.
3. 20 is the black root; 10 and 30 are red (a left rotation at 10 plus a colour swap).
4. No. A red uncle means recolour: parent and uncle become black, grandparent becomes red, and the check moves up to the grandparent.
5. At most 6 keys (m − 1); at least ⌈7/2⌉ = 4 children.
6. The rotation puts the subtree back to the height it had before the insert, so no ancestor's balance factor changes.

## 11.9 Quick Revision Box

- Balanced trees keep height **O(log n)** ⇒ worst-case O(log n) search/insert/delete.
- **AVL:** |BF| ≤ 1; rotations **LL → right, RR → left, LR → left+right, RL → right+left**.
- BF = height(left) − height(right); fix at the **lowest** unbalanced node; a rotation keeps inorder order.
- AVL insert: at most **one** single or double rotation; AVL delete: up to **O(log n)** rotations. Height ≤ about 1.44 log₂(n + 2); fewest nodes N(h) = N(h−1) + N(h−2) + 1 (1, 2, 4, 7, 12, 20, 33).
- **Red-black:** root black, no red–red, equal black height; height ≤ 2 log(n+1); used in `map`/`set`.
- New red-black node is **red**; red uncle → recolour; black uncle → 1 or 2 rotations. Insert ≤ 2 rotations, delete ≤ 3.
- AVL is stricter (faster lookups); red-black does fewer rotations (faster updates).
- **B-tree / B+ tree:** multi-way, all leaves at one level, built for disks and **database indexes**.
- Order m: ≤ m children, ≤ m − 1 keys, non-root ≥ ⌈m/2⌉ children; splits push the middle key up and the tree grows at the root.
- B+ tree: records only in linked leaves → best for **range queries**; key-only internal nodes → higher fan-out.
- Splay: accessed node to root, **amortised** O(log n). Treap: BST on keys + heap on random priorities. Skip list: **expected** O(log n).

---

# 12. Graphs and Traversals

## 12.1 The Big Idea

A **graph** G = (V, E) is a set of **vertices (nodes)** and **edges** connecting pairs of vertices. It models **networks**: roads, social friendships, the web, dependencies.

Lists, stacks and trees all have a fixed shape. A graph has **no fixed shape**: any vertex may be joined to any other. That freedom is why graphs can model almost any "who is connected to whom" problem, and also why we need careful rules (visited marks, queues, stacks) to walk through them without going round in circles.

| Real problem | Vertices | Edges |
| --- | --- | --- |
| Google Maps route | Junctions | Roads (weighted by distance or time) |
| Facebook friends | People | Friendships (undirected) |
| Twitter / Instagram follows | Accounts | "Follows" (directed) |
| Course prerequisites | Courses | "Must be taken before" (directed, no cycles) |
| Computer network | Routers | Cables (weighted by delay) |

### Analogy: A map of cities and roads

Cities are vertices; roads are edges. Some roads are one-way (directed) and some have distances (weights).

> **How to study this chapter:** draw every graph on paper. For each traversal, keep a small table of the queue (or stack) and the visited set, and fill it in step by step. NSCT questions on this topic are almost always "trace this" or "which algorithm fits".

## 12.2 Terminology

| Term | Meaning |
| --- | --- |
| **Undirected / Directed (digraph)** | Edges have no direction / have a direction (A → B) |
| **Weighted** | Each edge carries a cost/distance |
| **Degree** | Number of edges at a vertex. In digraphs: **in-degree** and **out-degree** |
| **Path / Cycle** | A sequence of vertices joined by edges / a path that **returns to its start** |
| **Connected** | Every vertex is reachable from every other (undirected). **Strongly connected** for digraphs |
| **DAG** | **Directed Acyclic Graph** (no directed cycles) |
| **Tree** | A **connected, acyclic** undirected graph (n vertices, **n − 1** edges) |
| **Complete graph** | Every pair is joined: **n(n − 1) / 2** edges (undirected) |
| **Sparse / Dense** | Few edges (E ≈ V) / many edges (E ≈ V²) |

**Handshaking lemma:** the sum of all degrees = **2 × |E|** (undirected).

### Why does the handshaking lemma work?
Every edge has **two ends**. When you add up all the degrees, each edge is counted once at each end, so it is counted exactly twice. That is also why the degree sum is **always even**: a list of degrees with an odd sum (for example 3, 3, 3) cannot belong to any graph.

In a **directed** graph each edge has one tail and one head, so:
- sum of all **out-degrees** = |E|
- sum of all **in-degrees** = |E|

### Worked example: counting edges from degrees
An undirected graph has degrees 3, 2, 2, 2, 1.

| Step | Working |
| --- | --- |
| Add the degrees | 3 + 2 + 2 + 2 + 1 = 10 |
| Each edge counted twice | \|E\| = 10 / 2 = **5** |

### Worked example: in-degree and out-degree
Directed edges: A → B, A → C, B → C, C → A, D → C.

| Vertex | In-degree (arrows in) | Out-degree (arrows out) |
| --- | --- | --- |
| A | 1 (C → A) | 2 |
| B | 1 | 1 |
| C | **3** (A, B, D) | **1** (C → A) |
| D | 0 | 1 |
| **Total** | **5** = \|E\| | **5** = \|E\| |

### Why does a tree have exactly n − 1 edges?
Start with n separate vertices: n pieces. Each new edge that does not make a cycle joins two pieces into one, so the count of pieces drops by 1. To get from n pieces down to 1 connected piece you need exactly **n − 1** edges. One more edge would join two vertices that are already connected, which makes a cycle.

The same idea gives two useful facts:
- A **forest** (acyclic graph) with V vertices and k components has **V − k** edges.
- A connected graph with exactly V − 1 edges **is** a tree.

### Analogy: strongly connected
A city whose one-way streets still let you drive from any junction to any other and back is **strongly connected**. If one district has streets that only lead out, you can leave it but never return, so the city is not strongly connected.

## 12.3 Representations

|  | Adjacency matrix | Adjacency list |
| --- | --- | --- |
| Structure | V × V table (`m[i][j] = 1` if edge) | For each vertex, a list of its neighbours |
| **Space** | **O(V²)** | **O(V + E)** |
| Is edge (u, v) present? | **O(1)** | O(degree) |
| List all neighbours | O(V) | **O(degree)** |
| Best for | **Dense** graphs, quick edge checks | **Sparse** graphs (most real graphs) |

### Worked example: one graph, two representations
Undirected edges 0–1, 0–2, 1–2, 2–3.

Adjacency matrix (4 × 4 = 16 cells):

| | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| **0** | 0 | 1 | 1 | 0 |
| **1** | 1 | 0 | 1 | 0 |
| **2** | 1 | 1 | 0 | 1 |
| **3** | 0 | 0 | 1 | 0 |

Adjacency list:
```
0: 1, 2
1: 0, 2
2: 0, 1, 3
3: 2
```

Things to notice:
1. The matrix of an **undirected** graph is **symmetric**: m[i][j] = m[j][i], because each edge is stored both ways.
2. The lists hold **2 × E = 8** entries, because each undirected edge appears in two lists.
3. Row i of the matrix = the edges **leaving** i. In a directed graph, column j = the edges **entering** j, so the column sum is the in-degree.

Building an adjacency list in C++:
```cpp
int V = 4;
vector<vector<int>> g(V);
auto addEdge = [&](int u, int v) {
    g[u].push_back(v);
    g[v].push_back(u);      // leave this line out for a directed graph
};
addEdge(0, 1); addEdge(0, 2); addEdge(1, 2); addEdge(2, 3);
cout << g[2].size();        // 3  (neighbours 0, 1, 3)
```

### Why the choice matters: a memory calculation
A road map of 100,000 junctions, each with about 3 roads (E ≈ 150,000):

| Representation | Size | Memory (1 byte per matrix cell, 4 bytes per list entry) |
| --- | --- | --- |
| Matrix | 100,000 × 100,000 = 10¹⁰ cells | about **10 GB** |
| List | V + 2E = 100,000 + 300,000 entries | about **1.6 MB** |

The matrix wastes space storing billions of zeros. For sparse graphs, use lists. For a small, dense graph (50 airports with flights between almost every pair), a 2,500-cell matrix is tiny and gives O(1) edge checks.

**Weighted matrix tip:** store the weight in `m[i][j]`. If 0 can be a real weight, mark "no edge" with a special value such as `INF` (a very large number), never with 0.

## 12.4 Traversals: BFS and DFS

Sample undirected graph, adjacency list:

```
A: B, C
B: A, D
C: A, D, E
D: B, C, F
E: C
F: D
```

### Breadth-First Search (BFS): level by level, uses a **queue**

```cpp
vector<int> bfs(const vector<vector<int>>& g, int s) {
    vector<int> dist(g.size(), -1);
    queue<int> q;
    dist[s] = 0; q.push(s);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : g[u])
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
    }
    return dist;                    // dist[v] = fewest edges from s
}
```

**BFS from A:** visit **A B C D E F**. Distances: A = 0, B = 1, C = 1, D = 2, E = 2, F = 3. **Queue trace:** \[A\] → visit A, add B, C → visit B, add D → visit C, add E (D already added) → visit D, add F → visit E → visit F.

The same trace as a table (the queue is shown before each step):

| Step | Queue (front on the left) | Take out | Newly added (dist) |
| --- | --- | --- | --- |
| 1 | [A] | A | B (1), C (1) |
| 2 | [B, C] | B | D (2) |
| 3 | [C, D] | C | E (2); D is already marked |
| 4 | [D, E] | D | F (3) |
| 5 | [E, F] | E | nothing new |
| 6 | [F] | F | nothing new |

BFS finds the **shortest path in an unweighted graph**.

### Why does BFS give the shortest path?
The queue is first-in, first-out. All vertices at distance 1 go in before any vertex at distance 2, all of distance 2 before distance 3, and so on. So the **first time** BFS reaches a vertex, it has used the fewest possible edges. If you also store `parent[v] = u` when v is first found, following the parents back from any vertex gives a shortest path.

**Important:** "shortest" here means **fewest edges**. With road A–B = 10 km, A–C = 2 km and C–B = 3 km, BFS picks the one-edge road A–B (10 km), although A–C–B is only 5 km. For weights, use Dijkstra (12.5).

### Analogy: ripples in a pond
Drop a stone at the start vertex. The ripple reaches all vertices one edge away, then all two edges away, and so on. BFS is that ripple.

### Depth-First Search (DFS): go deep, then backtrack; uses **recursion / a stack**

```cpp
void dfs(const vector<vector<int>>& g, int u, vector<bool>& vis) {
    vis[u] = true;
    cout << u << " ";
    for (int v : g[u])
        if (!vis[v]) dfs(g, v, vis);
}
```

**DFS from A** (neighbours in the listed order): A → B → D → C → E, then back up to D → F. **Order: A B D C E F.**

Trace with the call stack (the innermost call on the right):

| Step | Call stack | Action |
| --- | --- | --- |
| 1 | A | print A, first unvisited neighbour B |
| 2 | A, B | print B, A is visited, go to D |
| 3 | A, B, D | print D, B is visited, go to C |
| 4 | A, B, D, C | print C, A and D visited, go to E |
| 5 | A, B, D, C, E | print E, no unvisited neighbour: return |
| 6 | A, B, D, C | C has nothing left: return |
| 7 | A, B, D | next neighbour of D is F |
| 8 | A, B, D, F | print F, return; everything is visited |

### Analogy: exploring a maze
Keep your hand on one wall and walk until you hit a dead end, then walk back to the last junction with an untried path. That is DFS. The recursion stack remembers the junctions for you.

### Worked example: DFS with an explicit stack gives a different order
You can replace recursion with a `stack`. But if you push the neighbours in list order, the **last** one pushed comes out **first**, so the order changes:

```cpp
stack<int> st; st.push(s);
while (!st.empty()) {
    int u = st.top(); st.pop();
    if (vis[u]) continue;         // a vertex can be on the stack twice
    vis[u] = true;
    cout << u << " ";
    for (int v : g[u]) if (!vis[v]) st.push(v);
}
```

On the sample graph from A:

| Stack before pop (top on the right) | Pop | Print | Push |
| --- | --- | --- | --- |
| [A] | A | A | B, C |
| [B, C] | C | C | D, E |
| [B, D, E] | E | E | nothing |
| [B, D] | D | D | B, F |
| [B, B, F] | F | F | nothing |
| [B, B] | B | B | nothing |
| [B] | B | already visited, skip | |

Order: **A C E D F B**. This is still a correct depth-first search, but not the same order as the recursive version (A B D C E F). To get the recursive order, push the neighbours in **reverse**.

|  | BFS | DFS |
| --- | --- | --- |
| Data structure | **Queue** | **Stack** / recursion |
| Explores | Closest vertices first | One path as deep as possible |
| Time | **O(V + E)** (list) | **O(V + E)** (list) |
| Space | O(V) (queue can hold a whole level) | O(V) (stack depth) |
| Typical use | **Shortest path** (unweighted), levels, nearest neighbour | **Cycle detection**, topological sort, connected components, maze solving |

With an **adjacency matrix**, both take **O(V²)**. For a disconnected graph, **start a traversal from every unvisited vertex** to cover all components.

### Why O(V + E)?
Each vertex is marked once and taken out of the queue or stack once: O(V). For each vertex we read its whole neighbour list once, and all the lists together hold E entries (2E for undirected): O(E). With a matrix, reading the neighbours of one vertex means scanning a whole row of V cells, so V vertices × V cells = **O(V²)**.

Example: V = 10,000 and E = 20,000 (undirected). Lists: about 2E = 40,000 neighbour checks. Matrix: 10,000 × 10,000 = 100,000,000 checks.

### Worked example: counting connected components
```cpp
int components = 0;
for (int s = 0; s < V; s++)
    if (!vis[s]) { dfs(g, s, vis); components++; }   // each new start = new component
```
For 7 vertices with edges 0–1, 1–2, 3–4: starts happen at 0, 3, 5 and 6, so there are **4** components ({0,1,2}, {3,4}, {5}, {6}). An isolated vertex is a component of its own.

### Mark when you push, not when you pop
In BFS, mark a vertex **as soon as you add it** to the queue. If you only mark it when you take it out, the same vertex can be added several times by different neighbours (wasted work), and in the worst case the queue grows much larger than V.

## 12.5 Important Graph Algorithms (Awareness)

| Problem | Algorithm | Time |
| --- | --- | --- |
| **Topological ordering** of a DAG | Kahn's (in-degrees + queue) or DFS finish order | O(V + E) |
| **Single-source shortest path**, non-negative weights | **Dijkstra** (min-heap) | O((V + E) log V) |
| Shortest path with **negative** edges | **Bellman-Ford** | O(V·E) |
| **All-pairs** shortest paths | **Floyd-Warshall** | O(V³) |
| **Minimum spanning tree** | **Prim** (heap) or **Kruskal** (sort edges + union-find) | O(E log V) |
| **Cycle detection** | DFS (back edge) / union-find | O(V + E) |

**Dijkstra example:** edges A–B = 4, A–C = 1, C–B = 2, B–D = 1, C–D = 5. From A: C = 1; B = min(4, 1 + 2) = **3**; D = min(3 + 1, 1 + 5) = **4**. Shortest distances: **A 0, C 1, B 3, D 4**.

### Dijkstra traced step by step
Dijkstra always settles (finalises) the unsettled vertex with the **smallest** current distance, then **relaxes** its edges: if `dist[u] + w < dist[v]`, set `dist[v] = dist[u] + w`.

| Settle | dist A | dist B | dist C | dist D | What changed |
| --- | --- | --- | --- | --- | --- |
| start | 0 | ∞ | ∞ | ∞ | |
| A (0) | **0** | 4 | 1 | ∞ | B via A = 4, C via A = 1 |
| C (1) | 0 | 3 | **1** | 6 | B: 1 + 2 = 3 < 4; D: 1 + 5 = 6 |
| B (3) | 0 | **3** | 1 | 4 | D: 3 + 1 = 4 < 6 |
| D (4) | 0 | 3 | 1 | **4** | done |

### Why must Dijkstra's weights be non-negative?
Once a vertex is settled, Dijkstra never changes it. That is safe only if no later path can be cheaper, which is true when every edge adds a cost of 0 or more. With a negative edge it breaks:

Directed edges A → B = 2, A → C = 3, C → B = −2. Dijkstra settles B at 2 (it is smaller than C's 3). Later it settles C and finds A → C → B = 3 − 2 = **1**, but B is already final, so the answer 2 is wrong. Bellman-Ford handles this case.

### Bellman-Ford and Floyd-Warshall in one paragraph each
- **Bellman-Ford** relaxes **every** edge, V − 1 times. A shortest path without a cycle has at most V − 1 edges, and round k fixes all paths of k edges. If a V-th round still changes something, there is a **negative cycle**.
- **Floyd-Warshall** keeps a V × V table `d` and, for each k, tries every pair (i, j) through k: `d[i][j] = min(d[i][j], d[i][k] + d[k][j])`. Three nested loops, k on the **outside**, give O(V³). It works with negative edges (no negative cycles) and suits small or dense graphs when you need all pairs.

**Kahn's topological sort:** repeatedly remove a vertex with **in-degree 0** and reduce its neighbours' in-degrees. If some vertices are never removed, the graph has a **cycle**.

### Worked example: Kahn's algorithm
Directed edges A → C, B → C, B → D, C → E, D → E.

| Step | Queue | Remove | In-degrees after (C, D, E) |
| --- | --- | --- | --- |
| start | [A, B] | | C 2, D 1, E 2 |
| 1 | [A, B] | A | C 1, D 1, E 2 |
| 2 | [B] | B | C **0** (add), D **0** (add), E 2 |
| 3 | [C, D] | C | E 1 |
| 4 | [D] | D | E **0** (add) |
| 5 | [E] | E | done |

Order: **A B C D E**. Every edge points from left to right. If the edges had a cycle such as B → C → B, neither B nor C would ever reach in-degree 0, so fewer than V vertices would come out: that is how Kahn's algorithm detects a cycle.

### The DFS way: reverse finish order
Run DFS and add each vertex to a list **when it finishes** (after all its neighbours are done). Reverse the list. For edges 0 → 1, 0 → 2, 1 → 3, 2 → 3, 3 → 4: finish order is 4, 3, 1, 2, 0, so the topological order is **0 2 1 3 4**. Forgetting the final reverse gives an order where every edge points backwards.

### Minimum spanning tree: Kruskal and Prim
Same graph as the Dijkstra example (A–B 4, A–C 1, C–B 2, B–D 1, C–D 5).

**Kruskal** (sort edges, keep each one that joins two different groups):

| Edge (weight) | Groups before | Keep? |
| --- | --- | --- |
| A–C (1) | {A} {B} {C} {D} | yes |
| B–D (1) | {A,C} {B} {D} | yes |
| C–B (2) | {A,C} {B,D} | yes, joins the two groups |
| A–B (4) | {A,B,C,D} | no, A and B already connected (cycle) |
| C–D (5) | {A,B,C,D} | no (cycle) |

MST = A–C, B–D, C–B, total **4**, with V − 1 = 3 edges.

**Prim** from A (grow one tree, always take the cheapest edge leaving it): A–C (1) → C–B (2) → B–D (1). Same tree, total 4.

**MST is not the same as shortest paths.** Square A–B 1, B–C 1, C–D 1, D–A 2: the MST is A–B, B–C, C–D (total 3), but the shortest route from A to D is the direct edge (2), which the MST does not contain. The MST minimises the **total of the tree**, not each path.

### Cycle detection
- **Undirected (DFS):** while at u, if you meet an already visited neighbour that is **not u's parent**, there is a cycle.
- **Directed (DFS with three colours):** white = not started, grey = on the current recursion stack, black = finished. An edge to a **grey** vertex is a back edge, which means a cycle.
- **Undirected (union-find):** for each edge (u, v), if u and v already have the same root, the edge closes a cycle; otherwise union them. Kruskal uses exactly this test.

### Bonus: bipartite check with BFS
Colour the start vertex red and give every newly found neighbour the opposite colour. If an edge ever joins two vertices of the **same** colour, the graph is not bipartite. A graph is bipartite exactly when it has **no odd-length cycle** (a 5-cycle fails; a 6-cycle, any tree and any grid pass).

## 12.6 Common Mistakes to Avoid
1. **Forgetting to halve the degree sum:** degrees add up to 2E in an undirected graph, so E = sum / 2.
2. **Using BFS on a weighted graph:** BFS minimises the number of edges, not the total weight. Use Dijkstra (non-negative weights) or Bellman-Ford (negative weights).
3. **Marking visited too late:** in BFS, mark when you push. In DFS, mark **before** looping over neighbours; marking after the loop makes two neighbours call each other forever (stack overflow).
4. **Forgetting to mark the start vertex:** the start then gets added again by one of its neighbours and is visited twice.
5. **Expecting an explicit-stack DFS to match recursive DFS:** pushing neighbours in list order reverses them. Push in reverse to match.
6. **Starting only one traversal on a disconnected graph:** loop over all vertices and start a new traversal from each unvisited one.
7. **Running Dijkstra with a negative edge:** a settled vertex may later become cheaper, and Dijkstra never goes back.
8. **Forgetting to reverse the DFS finish order** for a topological sort.
9. **Treating directed edges as two-way:** in a digraph, reaching v from u does not mean you can get back.
10. **Confusing MST with shortest paths:** an MST connects everything cheaply overall; it does not give the shortest route between two given vertices.
11. **Choosing a matrix for a big sparse graph:** V² cells explodes quickly (100,000 vertices → about 10 GB at 1 byte per cell).

## 12.7 Check Yourself (answers below)
1. An undirected graph has degrees 1, 2, 2, 3, 3, 3. How many edges does it have?
2. Using the sample graph in 12.4, write the BFS order starting from **D**, and the distance of each vertex from D.
3. A graph has 10,000 vertices and 15,000 edges. Which representation should you use, and why?
4. Undirected weighted edges: S–A 4, S–B 1, B–A 2, A–T 1, B–T 6. What is the shortest distance from S to T?
5. Directed edges A → B, B → C, C → A. What does Kahn's algorithm output, and what does that tell you?
6. How many edges does a tree with 15 vertices have? How many edges does an acyclic graph with 15 vertices and 4 components have?

**Answers:**

1. Degree sum = 1 + 2 + 2 + 3 + 3 + 3 = 14, so E = 14 / 2 = **7**.
2. D's list is B, C, F, so BFS gives **D B C F A E**. Distances: B 1, C 1, F 1, A 2 (through B), E 2 (through C).
3. **Adjacency list.** The graph is sparse (E is about V, far from V² = 100,000,000), so lists need about V + 2E = 40,000 entries instead of 100 million matrix cells.
4. Dijkstra: B = 1, A = min(4, 1 + 2) = 3, T = min(3 + 1, 1 + 6) = **4**, by the route S–B–A–T.
5. It outputs **nothing**: every vertex has in-degree 1, so the queue starts empty. Fewer than V vertices were output, so the graph has a **cycle** and no topological order exists.
6. A tree with 15 vertices has **14** edges. A forest with 15 vertices and 4 trees has 15 − 4 = **11** edges.

## 12.8 Quick Revision Box

- Graph = vertices + edges; directed/undirected, weighted/unweighted; tree = connected + acyclic (n − 1 edges).
- Sum of degrees = **2E**. Complete undirected graph has **n(n−1)/2** edges.
- Digraph: sum of in-degrees = sum of out-degrees = E. A forest with k components has V − k edges.
- **Adjacency list:** O(V + E) space (sparse); **matrix:** O(V²) space, O(1) edge check (dense). Undirected matrix is symmetric; lists hold 2E entries.
- **BFS = queue**, shortest path in unweighted graphs; **DFS = stack/recursion**, cycles/topological sort. Both **O(V + E)** with lists, **O(V²)** with a matrix.
- Mark visited when you push (BFS) / before exploring (DFS); start from every unvisited vertex to cover all components.
- **Dijkstra** (no negative edges), **Bellman-Ford** (negatives, V − 1 rounds, extra round finds negative cycles), **Floyd-Warshall** (all pairs, O(V³)), **Prim/Kruskal** (MST), **topological sort** (DAG only).
- Kahn: remove in-degree-0 vertices; if some never come out, there is a cycle. DFS topo sort = reverse finish order.
- Bipartite ⇔ no odd cycle (check with BFS 2-colouring).

---

# 13. Sample MCQs (20)

**Q1.** The **average** time to search for a key in a well-designed hash table is:

A) O(n)  B) O(log n)  C) **O(1)**  D) O(n log n)

**Answer: C.** The worst case is O(n) when all keys collide.

**Q2.** The Big-O of `5n² + 3n + 7` is:

A) O(n)  B) **O(n²)**  C) O(5n²)  D) O(n³)

**Answer: B.** Drop constants and lower-order terms.

**Q3.** What is the time complexity of `for (int i = 1; i < n; i *= 2)`?

A) O(n)  B) O(n²)  C) **O(log n)**  D) O(1)

**Answer: C.** `i` doubles each time, so the loop runs about log₂ n times.

**Q4.** Inserting a new node at the **head** of a singly linked list takes:

A) O(n)  B) **O(1)**  C) O(log n)  D) O(n²)

**Answer: B.** Only two pointer changes are needed.

**Q5.** Push 1, 2, 3 onto a stack, then pop once. What is returned?

A) 1  B) 2  C) **3**  D) Stack is empty

**Answer: C.** A stack is LIFO.

**Q6.** The value of the postfix expression `2 3 4 * +` is:

A) 20  B) **14**  C) 24  D) 9

**Answer: B.** 3 × 4 = 12, then 2 + 12 = 14.

**Q7.** In a circular queue of size N, the next position of `rear` is:

A) `rear + 1`  B) `rear - 1`  C) **`(rear + 1) % N`**  D) `rear % N + 1`

**Answer: C.** The modulo wraps the index back to 0.

**Q8.** A recursive function **without a base case** will cause:

A) A compile error  B) Output 0  C) **Stack overflow (infinite recursion)**  D) A memory leak only

**Answer: C.** Each call adds a stack frame until memory runs out.

**Q9.** What is the minimum number of moves for the Tower of Hanoi with **4 disks**?

A) 8  B) 12  C) **15**  D) 16

**Answer: C.** 2⁴ − 1 = 15.

**Q10.** Which sort has average time O(n log n) but worst case **O(n²)**?

A) Merge sort  B) Heap sort  C) **Quick sort**  D) Counting sort

**Answer: C.** Poor pivot choices cause unbalanced partitions.

**Q11.** Which of these sorting algorithms is **stable**?

A) Selection sort  B) Quick sort  C) Heap sort  D) **Merge sort**

**Answer: D.** Equal elements keep their original order.

**Q12.** The maximum number of comparisons in a binary search of **1000** sorted elements is about:

A) 5  B) **10**  C) 100  D) 1000

**Answer: B.** ⌊log₂ 1000⌋ + 1 = 9 + 1 = 10.

**Q13.** The **inorder** traversal of a binary search tree gives:

A) Reverse order  B) Level order  C) **Ascending sorted order**  D) Random order

**Answer: C.** Left, root, right visits keys in increasing order.

**Q14.** What is the maximum number of nodes in a binary tree of height 3 (a single root has height 0)?

A) 7  B) **15**  C) 8  D) 16

**Answer: B.** 2ʰ⁺¹ − 1 = 2⁴ − 1 = 15.

**Q15.** In a 0-based array-stored heap, the **left child** of the node at index `i` is at:

A) `i + 1`  B) **`2i + 1`**  C) `2i + 2`  D) `i / 2`

**Answer: B.** The right child is `2i + 2` and the parent is `(i - 1) / 2`.

**Q16.** The time to **build a heap** from n unordered elements (bottom-up) is:

A) O(n log n)  B) O(log n)  C) **O(n)**  D) O(n²)

**Answer: C.** Most nodes are near the bottom and need little sifting.

**Q17.** Inserting 10, 20, 30 (in this order) into an empty **AVL tree** requires which rotation?

A) Right rotation  B) **Left rotation**  C) Left-right rotation  D) None

**Answer: B.** An RR imbalance at 10 is fixed by a single left rotation; 20 becomes the root.

**Q18.** Which statement is a **red-black tree** property?

A) Every node is red  B) **A red node cannot have a red child**  C) Leaves can be any colour  D) The root is red

**Answer: B.** The root is black and all paths have the same number of black nodes.

**Q19.** Which traversal finds the **shortest path (fewest edges)** in an unweighted graph?

A) DFS  B) Inorder  C) **BFS**  D) Postorder

**Answer: C.** BFS uses a queue and explores vertices level by level.

**Q20.** How many edges does a **complete undirected graph** with 5 vertices have?

A) 5  B) 20  C) 25  D) **10**

**Answer: D.** n(n − 1) / 2 = 5 × 4 / 2 = 10.

---

# 14. Master Fact Sheet

## 14.1 Topic Summary

| Topic | Key Facts |
| --- | --- |
| Hash tables | Index = `h(key) % m`; chaining or open addressing (linear, quadratic, double hashing); load factor α = n/m; average O(1), worst O(n); `unordered_map` (hash) vs `map` (tree). |
| Complexity & Big O | O = upper, Ω = lower, Θ = tight. Drop constants; sequential adds, nested multiplies; halving/doubling → log n. 1 < log n < n < n log n < n² < 2ⁿ < n!. |
| Arrays & linked lists | Array: O(1) access, O(n) middle insert. List: O(1) head insert, O(n) access. Reverse with prev/head/next. Slow/fast pointers for middle and cycles. |
| Stacks | LIFO; push, pop, top O(1). Brackets, postfix evaluation, DFS, call stack. |
| Queues & deques | FIFO; circular queue uses `% N`. Deque = both ends O(1). BFS, scheduling, sliding window. |
| Recursion | Base case + recursive case; each call = stack frame. Naive fib O(2ⁿ) → memoised O(n). Hanoi 2ⁿ − 1 moves. |
| Sorting | O(n²): bubble, selection, insertion. O(n log n): merge, quick (avg), heap. Stable: bubble, insertion, merge, counting. Comparison lower bound Ω(n log n). |
| Searching | Linear O(n); binary O(log n) on sorted arrays; `mid = low + (high - low)/2`; max ⌊log₂ n⌋ + 1 comparisons. |
| Trees & BSTs | n nodes → n − 1 edges. Inorder of BST = sorted. Delete with two children uses the inorder successor. O(h): O(log n) balanced, O(n) skewed. |
| Heaps & priority queues | Complete tree in an array; parent `(i-1)/2`, children `2i+1`, `2i+2`. Insert/extract O(log n), build O(n), heap sort O(n log n). |
| Balanced trees | AVL: |
| Graphs & traversals | Adjacency list O(V+E) vs matrix O(V²). BFS = queue, DFS = stack, both O(V+E). Dijkstra, Bellman-Ford, Prim/Kruskal, topological sort. |

## 14.2 Complexity Cheat Sheet

| Structure | Access | Search | Insert | Delete |
| --- | :-: | :-: | :-: | :-: |
| Array | O(1) | O(n) | O(n) | O(n) |
| Dynamic array (end) | O(1) | O(n) | O(1) amortised | O(1) at end |
| Singly linked list | O(n) | O(n) | O(1) at head | O(1) at head / O(n) by value |
| Stack / Queue | – | O(n) | O(1) | O(1) |
| Hash table | – | O(1) avg (O(n) worst) | O(1) avg | O(1) avg |
| BST (balanced) | – | O(log n) | O(log n) | O(log n) |
| BST (skewed) | – | O(n) | O(n) | O(n) |
| AVL / Red-black | – | O(log n) | O(log n) | O(log n) |
| Binary heap | peek O(1) | O(n) | O(log n) | O(log n) (extract root) |

## 14.3 Sorting Cheat Sheet

| Algorithm | Best | Average | Worst | Space | Stable |
| --- | :-: | :-: | :-: | :-: | :-: |
| Bubble | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | No |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) | No |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | No |
| Counting | O(n + k) | O(n + k) | O(n + k) | O(k) | Yes |

## 14.4 Which Structure Should I Use?

| Need | Choose |
| --- | --- |
| Fast lookup by key | **Hash table** |
| Sorted order, range queries, floor/ceiling | **Balanced BST** (`map`/`set`) |
| Always the smallest/largest next | **Heap / priority queue** |
| Last-in first-out (undo, brackets, DFS) | **Stack** |
| First-in first-out (scheduling, BFS) | **Queue** |
| Add/remove at both ends | **Deque** |
| Fast random access by index | **Array / vector** |
| Frequent insert/delete at known positions | **Linked list** |
| Network, route or dependency relationships | **Graph** |
