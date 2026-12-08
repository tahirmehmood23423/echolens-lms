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

### Analogy: Hostel room numbers

Instead of checking every room for a student, you use a rule (roll number → room number) and walk straight to the right door.

## 1.2 Key Terms

| Term | Meaning |
| --- | --- |
| **Hash function** `h(key)` | Maps a key to an integer; index = `h(key) % m` |
| **Table size** `m` | Number of slots (buckets); a **prime** size spreads keys better |
| **Collision** | Two different keys map to the **same index** (unavoidable by the pigeonhole principle) |
| **Load factor** α | `n / m` (items ÷ slots); keep it **below \~0.7** |
| **Rehashing** | When α gets too high, create a **bigger table** and **re-insert** all keys |

**A good hash function** is **fast**, **deterministic** (same key → same hash), and **spreads keys uniformly**. Simple examples: **division method** `key % m`; for strings, a polynomial sum like `h = (h * 31 + c) % m`.

## 1.3 Collision Handling

| Method | Idea | Notes |
| --- | --- | --- |
| **Separate chaining** | Each slot holds a **linked list** of all keys that hash there | Never "full"; α can exceed 1 |
| **Linear probing** | If slot taken, try `i+1, i+2, ...` (wrap around) | Simple, cache friendly, suffers **primary clustering** |
| **Quadratic probing** | Try `i+1², i+2², ...` | Reduces primary clustering |
| **Double hashing** | Step size from a **second hash**: `i + k·h₂(key)` | Best spread among open addressing |

**Open addressing** (all probing types) stores everything **inside the array**, needs **α < 1**, and uses **tombstones** ("deleted" markers) when removing, otherwise searches would stop too early.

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

## 1.5 Complexity

| Operation | Average | Worst case |
| --- | :-: | :-: |
| Insert / search / delete | **O(1)** | **O(n)** (all keys collide) |
| Space | O(n) | O(n) |

Resizing costs O(n) occasionally, but the **amortised** cost per insert is still O(1).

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

## 1.7 Quick Revision Box

- Hash table = array + hash function; index = `h(key) % m`.
- Collisions: **chaining** (lists) or **open addressing** (linear, quadratic, double hashing).
- Load factor α = n/m; rehash when it grows too large.
- Average O(1), worst O(n). Open addressing deletes need **tombstones**.
- `unordered_map` = hash (unordered); `map` = tree (ordered).

---

# 2. Complexity and Big O

## 2.1 The Big Idea

**Complexity analysis** measures **how the cost of an algorithm grows as the input size n grows**, independent of the computer. **Big O** describes the **upper bound** (worst-case growth rate).

### Analogy: Finding a name

In a phone book of n names, checking one by one takes up to **n** steps (linear). Opening to the middle and halving takes about **log n** steps. At a million names that is **1,000,000** vs about **20** steps.

## 2.2 Time and Space

- **Time complexity:** number of **basic operations** as a function of n.
- **Space complexity:** **extra memory** used (not counting the input), including the **recursion stack**.

## 2.3 Asymptotic Notations

| Notation | Meaning | Sense |
| --- | --- | --- |
| **O(f(n))** (Big-O) | Grows **no faster** than f | **Upper bound** (worst case) |
| **Ω(f(n))** (Omega) | Grows **at least as fast** as f | **Lower bound** (best case) |
| **Θ(f(n))** (Theta) | **Both** O and Ω | **Tight** bound |

## 2.4 Rules for Simplifying

1. **Drop constants:** 5n → **O(n)**
2. **Keep only the dominant term:** n² + 100n + 7 → **O(n²)**
3. **Sequential** steps **add**: O(n) + O(n²) = **O(n²)**
4. **Nested** loops **multiply**: n × n = **O(n²)**
5. Different inputs use different variables: loops over `a` then over `b` → **O(a + b)**; nested → **O(a·b)**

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

## 2.7 Best, Average and Worst Case

| Algorithm | Best | Average | Worst |
| --- | :-: | :-: | :-: |
| Linear search | O(1) | O(n) | O(n) |
| Binary search | O(1) | O(log n) | O(log n) |
| Insertion sort | **O(n)** (already sorted) | O(n²) | O(n²) |
| Quick sort | O(n log n) | O(n log n) | **O(n²)** |

**Amortised analysis:** the **average cost per operation over a sequence**. Example: `vector::push_back` is O(1) amortised, because the occasional O(n) resize (doubling) is spread across many cheap pushes.

## 2.8 Recurrences (Recursive Algorithms)

| Recurrence | Solution | Example |
| --- | :-: | --- |
| T(n) = T(n−1) + O(1) | **O(n)** | Factorial, linear recursion |
| T(n) = T(n−1) + O(n) | **O(n²)** | Recursive selection sort |
| T(n) = T(n/2) + O(1) | **O(log n)** | Binary search |
| T(n) = 2T(n/2) + O(n) | **O(n log n)** | Merge sort |
| T(n) = 2T(n−1) + O(1) | **O(2ⁿ)** | Naive Fibonacci, Tower of Hanoi |

## 2.9 Quick Revision Box

- Big-O = **upper bound**, Ω = lower bound, Θ = tight bound.
- Drop constants and lower-order terms; sequential **adds**, nested **multiplies**.
- Order: **1 < log n < n < n log n < n² < n³ < 2ⁿ < n!**
- Doubling/halving loop (`i *= 2`, `i /= 2`) → **log n**.
- `push_back` is **amortised O(1)**; quick sort worst case is **O(n²)**.
- Space complexity includes the **recursion stack**.

---

# 3. Arrays and Linked Lists

## 3.1 The Big Idea

Both store a **sequence** of items, but in opposite ways: an **array** keeps items in **one contiguous block**; a **linked list** keeps items in **separate nodes joined by pointers**.

### Analogy: Cinema row vs treasure hunt

In a cinema row, seat 17 is easy to reach (**index**) but adding a seat in the middle means shifting everybody. In a treasure hunt, each clue tells you where the **next** clue is. To reach clue 17 you must follow 16 clues, but inserting a new clue just changes one note.

## 3.2 Arrays

- **Contiguous** memory; **address = base + i × size**, so **random access is O(1)**.
- **Fixed size** (static array). A **dynamic array** (`vector`) **doubles** its capacity when full.
- **Insert/delete in the middle:** shift elements → **O(n)**.
- **Cache friendly** (neighbouring memory), minimal memory overhead.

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

**Trace of `reverse` on 1 → 2 → 3:**

| Step | head | prev | List built so far |
| :-: | :-: | :-: | --- |
| start | 1 | null | – |
| 1 | 2 | 1 | 1 → null |
| 2 | 3 | 2 | 2 → 1 → null |
| 3 | null | 3 | 3 → 2 → 1 → null |

Return `prev` = **3 → 2 → 1**.

## 3.4 Types of Linked Lists

| Type | Feature |
| --- | --- |
| **Singly** | One `next` pointer; move forward only |
| **Doubly** | `next` **and** `prev`; move both ways; delete a known node in O(1); extra memory |
| **Circular** | Last node points back to the first; no `nullptr` end |
| **Sentinel (dummy) node** | An extra head node that removes special cases for empty lists |

**Inserting after node `p`:** `n->next = p->next; p->next = n;` (**order matters**, otherwise the rest of the list is lost). **Deleting the node after `p`:** `Node* d = p->next; p->next = d->next; delete d;`

## 3.5 Useful Two-Pointer Tricks

- **Middle node:** move `slow` by 1 and `fast` by 2; when `fast` reaches the end, `slow` is at the **middle**.
- **Cycle detection (Floyd):** if `fast` ever meets `slow`, the list **has a cycle**; if `fast` reaches `nullptr`, it does not.
- **k-th from the end:** advance one pointer k steps, then move both together.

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

## 3.7 Sorted Linked Lists

A **sorted linked list** keeps its nodes in ascending (or descending) order at all times.

**Insert in order** (O(n)): walk until the next node's value is larger, then link the new node in.
```cpp
void insertSorted(Node*& head, int x) {
    Node* n = new Node{x, nullptr};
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

## 3.8 Memory Management and Garbage Collection

Every data structure lives in memory, and memory must be **allocated** and later **freed**.

### Where data lives
| Region | Holds | Managed by | Lifetime |
|---|---|---|---|
| **Stack** | Local variables, function call frames | Automatic (push/pop on call/return) | Until the function returns |
| **Heap (free store)** | Nodes created with `new` / `malloc` (linked lists, trees) | Programmer (C/C++) or garbage collector (Java, Python, C#) | Until freed or collected |
| Static / global | Globals, `static` variables | Compiler | Whole program |

### Manual memory management (C/C++)
- `new` / `delete`, `new[]` / `delete[]`, `malloc` / `free`.
- **Memory leak:** heap memory that is no longer reachable but never freed (e.g. deleting a linked list by setting `head = nullptr` without deleting nodes).
- **Dangling pointer:** a pointer still used after its memory was freed.
- **Double free:** freeing the same block twice.
- **Fragmentation:** free memory split into small gaps so a large request fails even though total free space is enough.
- Allocation strategies for free blocks: **first fit**, **best fit**, **worst fit**; free blocks are often kept in a **free list** (a linked list of available blocks).
- Modern C++: **RAII** and smart pointers (`unique_ptr`, `shared_ptr`) free memory automatically when the owner goes out of scope.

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

**Exam tips**
- Reference counting fails on **cyclic** structures (e.g. a doubly linked list or a graph with cycles).
- Mark and sweep is essentially a **graph traversal** from the roots.
- `delete` on a pointer to an array allocated with `new[]` must be `delete[]`.

## 3.9 Quick Revision Box

- Array: contiguous, **O(1) access**, O(n) insert/delete in the middle.
- Linked list: nodes + pointers, **O(1) insert at head**, O(n) access.
- Reverse a list with three pointers (`prev`, `head`, `nxt`).
- **Slow/fast pointers** find the middle and detect cycles.
- Arrays win on speed of access and cache use; lists win on flexible insertion.
- Always **free** (`delete`) removed nodes to avoid leaks.

---

# 4. Stacks

## 4.1 The Big Idea

A **stack** is a collection where you can only add and remove at **one end (the top)**. It follows **LIFO: Last In, First Out**.

### Analogy: Pile of plates

You put a plate on top, and you take a plate from the top. The plate you placed last is the first one you remove.

## 4.2 Operations (all **O(1)**)

| Operation | Meaning |
| --- | --- |
| `push(x)` | Add x on top |
| `pop()` | Remove the top element |
| `top()` / `peek()` | Look at the top without removing |
| `isEmpty()` | Is the stack empty? |

- **Overflow:** push onto a **full** (array-based) stack. **Underflow:** pop/peek on an **empty** stack.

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

## 4.4 Applications

- **Function call stack** (each call = a frame; recursion).
- **Undo/redo**, browser **back** button.
- **Balanced brackets**, syntax checking in compilers.
- **Expression evaluation** and **infix → postfix** conversion.
- **Depth-First Search (DFS)** and **backtracking** (mazes, puzzles).
- **Reversing** a string or list.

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

**Infix → postfix with a stack (idea):** operands go straight to the output; an operator pops operators of **higher or equal precedence** from the stack first, then is pushed; `(` is pushed, `)` pops until `(`.

## 4.7 Quick Revision Box

- Stack = **LIFO**; push, pop, top, isEmpty are all **O(1)**.
- Underflow = pop when empty; overflow = push when full.
- Uses: call stack, undo, bracket matching, postfix evaluation, DFS.
- Postfix: operand → push; operator → pop two, apply, push result.
- Balanced brackets: push openers, pop and match on closers; stack must end **empty**.

---

# 5. Queues and Deques

## 5.1 The Big Idea

A **queue** adds items at the **rear** and removes them from the **front**. It follows **FIFO: First In, First Out**. A **deque** (double-ended queue, pronounced "deck") allows insertion and removal at **both ends**.

### Analogy: Ticket counter

The person who joined the line first is served first. New people join at the back.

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

## 5.3 Circular Queue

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

## 5.4 Deque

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

## 5.5 Applications

| Structure | Uses |
| --- | --- |
| **Queue** | **BFS**, CPU/job scheduling (round robin), printer queues, buffering (keyboard, streaming), call centres |
| **Deque** | **Sliding window maximum**, palindrome checking, undo with limited history, work-stealing schedulers |
| **Priority queue** | Dijkstra, event simulation (see *Heaps and Priority Queues*) |

## 5.6 Stack ↔ Queue Conversions

- **Queue using two stacks:** push into stack `in`; for dequeue, if stack `out` is empty move **all** of `in` into `out` (reversing the order), then pop from `out`. **Amortised O(1)** per operation.
- **Stack using two queues:** make push costly (or pop costly) by moving elements between the queues so the newest element sits at the front.

## 5.7 Quick Revision Box

- Queue = **FIFO** (enqueue at rear, dequeue at front); stack = LIFO.
- Circular queue: `rear = (rear + 1) % N`, `front = (front + 1) % N`, avoids wasted space.
- Deque: O(1) insert/remove at **both** ends; STL `deque`.
- BFS uses a **queue**; DFS uses a **stack**.
- A queue can be built from two stacks (amortised O(1)).

---

# 6. Recursion

## 6.1 The Big Idea

**Recursion** is when a **function calls itself** to solve a **smaller version of the same problem**, until it reaches a case simple enough to answer directly.

### Analogy: Russian nesting dolls

To count the dolls, open one, and ask the same question about the smaller doll inside. Stop at the **last doll** (it has nothing inside).

## 6.2 Two Essential Parts

| Part | Meaning |
| --- | --- |
| **Base case** | The simplest input, **answered directly**, no further calls. Without it: **infinite recursion → stack overflow**. |
| **Recursive case** | Reduces the problem to a **smaller** one and calls itself; must **move toward the base case**. |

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

## 6.5 Fibonacci: Why Naive Recursion Is Slow

```cpp
int fib(int n) { return n <= 1 ? n : fib(n - 1) + fib(n - 2); }     // O(2^n)
```

It recomputes the same values again and again. Number of calls: `fib(2)`=3, `fib(3)`=5, `fib(4)`=9, **`fib(5)` = 15** calls.

**Memoization** (top-down dynamic programming) stores results already computed:

```cpp
long long memo[100];                         // initialised to -1
long long fib(int n) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];
    return memo[n] = fib(n - 1) + fib(n - 2);   // O(n) time
}
```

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

## 6.7 Types of Recursion

| Type | Meaning | Example |
| --- | --- | --- |
| **Direct** | Function calls itself | `fact` |
| **Indirect (mutual)** | A calls B, B calls A | `isEven` / `isOdd` |
| **Linear** | One recursive call per invocation | `fact`, `sumDigits` |
| **Tree** | Two or more calls per invocation | `fib`, `hanoi`, merge sort |
| **Tail** | The recursive call is the **last action** (nothing left to do after it) | `gcd`; compilers may turn it into a loop |

## 6.8 Recursion vs Iteration

|  | Recursion | Iteration |
| --- | --- | --- |
| Code | Short, natural for trees/divide-and-conquer | Longer for such problems |
| Memory | **O(depth) stack space**; risk of stack overflow | O(1) extra space |
| Speed | Function-call overhead | Usually faster |
| Best for | Trees, graphs, backtracking, divide and conquer | Simple counting loops |

Any recursion can be converted to iteration with an **explicit stack**.

## 6.9 Quick Revision Box

- Always write the **base case first**; every call must get **closer** to it.
- Each call uses a **stack frame**; too deep → **stack overflow**.
- `fact`: O(n); naive `fib`: **O(2ⁿ)**, with memoization **O(n)**; fast `power`: **O(log n)**; Hanoi: **2ⁿ − 1** moves.
- Tail recursion can be optimised into a loop.
- Recursion = **LIFO** behaviour = the call stack.

---

# 7. Sorting Algorithms

## 7.1 The Big Idea

**Sorting** arranges data in **order** (ascending or descending). It makes searching faster (binary search) and many other algorithms simpler.

### Analogy: Sorting playing cards

You can **repeatedly swap neighbours** (bubble), **pick the smallest and place it first** (selection), **insert each new card into its place in your hand** (insertion), or **split the pile, sort each half and merge** (merge sort).

## 7.2 Properties of Sorting Algorithms

| Property | Meaning |
| --- | --- |
| **Stable** | Equal elements **keep their original relative order** |
| **In-place** | Uses **O(1)** extra memory (sorts inside the array) |
| **Adaptive** | Runs faster when the input is **already nearly sorted** |
| **Comparison-based** | Decides by comparing elements; **cannot beat Ω(n log n)** in the worst case |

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

### Selection sort (find the minimum of the unsorted part, put it in front)

`5 1 4 2 8` → min = 1, swap with index 0 → `1 5 4 2 8` → min of rest = 2, swap with index 1 → `1 2 4 5 8` → the rest is already in place.

### Insertion sort (grow a sorted prefix)

`5 | 1 4 2 8` → insert 1: `1 5 | 4 2 8` → insert 4: `1 4 5 | 2 8` → insert 2: `1 2 4 5 | 8` → insert 8: `1 2 4 5 8`.

```cpp
for (int i = 1; i < n; i++) {
    int key = a[i], j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }   // shift larger elements right
    a[j + 1] = key;
}
```

### Merge sort (divide, sort halves, merge)

`[38, 27, 43, 3]` → split `[38, 27]` and `[43, 3]` → sort each: `[27, 38]`, `[3, 43]` → **merge**: compare fronts 27 vs 3 → 3; 27 vs 43 → 27; 38 vs 43 → 38; then 43 → **`[3, 27, 38, 43]`**. Recurrence **T(n) = 2T(n/2) + O(n)** = **O(n log n)** in all cases; depth **log n**, each level costs **n**.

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

## 7.5 Choosing an Algorithm

- **Small or nearly sorted data:** insertion sort.
- **Guaranteed O(n log n) and stability:** merge sort (needs extra O(n) memory).
- **General-purpose, in-memory, fastest on average:** quick sort.
- **Minimum writes/swaps:** selection sort.
- **Integers in a small range:** counting sort.
- C++ `sort()` = **introsort** (quick + heap + insertion), **O(n log n)**; `stable_sort()` = stable (merge-based).

## 7.6 Shell, Radix and Bucket Sort

### Shell sort (diminishing increment sort)
Insertion sort is fast on nearly sorted data but slow when items are far from home, because they move one step at a time. **Shell sort** first insertion sorts elements that are a **gap** apart, then shrinks the gap until it is 1.
- Common gap sequence: n/2, n/4, …, 1 (Shell's original). Better sequences (Knuth: 1, 4, 13, 40, …) give about **O(n^1.5)** or better.
- In place (O(1) extra), **not stable**. Worst case with n/2 gaps: O(n²).

**Trace** on `{9, 8, 3, 7, 5, 6, 4, 1}` (n = 8):
- gap 4: compare pairs (9,5), (8,6), (3,4), (7,1) → `{5, 6, 3, 1, 9, 8, 4, 7}`
- gap 2: insertion sort positions 0,2,4,6 and 1,3,5,7 → `{3, 1, 4, 6, 5, 7, 9, 8}`
- gap 1: ordinary insertion sort on nearly sorted data → `{1, 3, 4, 5, 6, 7, 8, 9}`

### Radix sort (non comparison)
Sort integers **digit by digit**, from the **least significant digit (LSD)** to the most, using a **stable** sort (usually counting sort) for each digit.
- Time **O(d · (n + k))**: d digits, base k (10 for decimal). Space O(n + k). **Stable.**
- Beats O(n log n) when d is small (e.g. sorting 1 million 6 digit roll numbers).

**Trace** on `{170, 45, 75, 90, 802, 24, 2, 66}`:
- by units: 170, 90, 802, 2, 24, 45, 75, 66
- by tens: 802, 2, 24, 45, 66, 170, 75, 90
- by hundreds: 2, 24, 45, 66, 75, 90, 170, 802 ✓

### Bucket sort
Spread n values into **k buckets** by range, sort each bucket (insertion sort), then join the buckets in order.
- Best for values **uniformly distributed** over a known range, e.g. real numbers in [0, 1).
- Average **O(n + k)**; worst **O(n²)** when everything lands in one bucket.

**Example:** `{0.42, 0.32, 0.23, 0.52, 0.25, 0.47}` with 5 buckets of width 0.2 → [0.0–0.2): –, [0.2–0.4): 0.23, 0.25, 0.32, [0.4–0.6): 0.42, 0.47, 0.52 → joined: 0.23, 0.25, 0.32, 0.42, 0.47, 0.52.

| Sort | Time | Space | Stable | Needs |
|---|---|---|---|---|
| Shell | ~O(n^1.5) (gap dependent), worst O(n²) | O(1) | No | Comparisons only |
| Radix | O(d(n + k)) | O(n + k) | Yes | Integer / fixed length keys |
| Bucket | O(n + k) avg, O(n²) worst | O(n + k) | Yes (if bucket sort is stable) | Uniform distribution |

## 7.7 Quick Revision Box

- **O(n²):** bubble, selection, insertion. **O(n log n):** merge, quick (average), heap.
- **Stable:** bubble, insertion, merge, counting. **Not stable:** selection, quick, heap.
- Insertion sort best case **O(n)**; quick sort worst case **O(n²)**; merge sort needs **O(n)** extra space.
- Comparison-based sorting can **never beat Ω(n log n)**; counting sort does by not comparing.
- Selection sort does at most **n − 1 swaps**.

---

# 8. Searching

## 8.1 The Big Idea

**Searching** finds whether an item exists in a collection and, usually, **where**. The method depends on whether the data is **sorted** or not.

### Analogy: Dictionary vs a shuffled pile of papers

In a shuffled pile you must check every paper (**linear**). In a dictionary you open the middle, see whether your word comes before or after, and **throw away half** each time (**binary**).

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

**Trace:** array `{2, 5, 8, 12, 16, 23, 38, 56, 72, 91}` (indices 0–9), key = **23**

| Step | low | high | mid | a\[mid\] | Decision |
| :-: | :-: | :-: | :-: | :-: | --- |
| 1 | 0 | 9 | 4 | 16 | 16 < 23 → low = 5 |
| 2 | 5 | 9 | 7 | 56 | 56 > 23 → high = 6 |
| 3 | 5 | 6 | 5 | 23 | **Found at index 5** |

**Searching for 7** in the same array: mid = 4 (16 > 7) → high = 3; mid = 1 (5 < 7) → low = 2; mid = 2 (8 > 7) → high = 1; now low > high → **not found (−1)**.

**Recursive version:** `if (low > high) return -1; ... return binarySearch(a, mid + 1, high, key);`

## 8.4 Complexity

| Algorithm | Best | Average | Worst | Needs sorted data? | Space |
| --- | :-: | :-: | :-: | :-: | :-: |
| **Linear** | O(1) | O(n) | O(n) | No | O(1) |
| **Binary** (iterative) | O(1) | O(log n) | O(log n) | **Yes** | O(1) |
| **Binary** (recursive) | O(1) | O(log n) | O(log n) | Yes | O(log n) stack |

**Maximum comparisons for binary search = ⌊log₂ n⌋ + 1.** For n = 1000 → **10** steps; for n = 1,000,000 → about **20** steps; for 1 billion → about **30**.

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

## 8.6 Which Search to Use?

- **Unsorted, searched once:** linear search.
- **Sorted array, searched many times:** binary search (or sort once, then binary search many times).
- **Frequent exact lookups:** hash table.
- **Frequent lookups plus ordered operations (range, min/max, successor):** balanced BST.
- **Linked list:** binary search is **not useful** (no O(1) access to the middle).

## 8.7 Quick Revision Box

- **Linear:** O(n), no sorting needed. **Binary:** O(log n), **array must be sorted**.
- `mid = low + (high - low) / 2`; loop while `low <= high`.
- Binary search needs at most **⌊log₂ n⌋ + 1** comparisons.
- Binary search needs **random access**, so it suits arrays, not linked lists.
- Hash lookup is O(1) average; interpolation search is O(log log n) on uniform data.

---

# 9. Trees and BSTs

## 9.1 The Big Idea

A **tree** is a **hierarchical** structure of **nodes** connected by **edges**, with **one root** and **no cycles**. Each node has **one parent** (except the root) and **zero or more children**. A **Binary Search Tree (BST)** is a binary tree arranged so that **searching is fast**.

### Analogy: Family tree / folder structure

The root folder contains sub-folders, which contain more sub-folders. Every folder has exactly one parent folder.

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

### Deletion (three cases)

| Case | Action |
| --- | --- |
| **Leaf** | Simply remove it |
| **One child** | Replace the node with its child |
| **Two children** | Replace its key with the **inorder successor** (smallest in the right subtree) or **inorder predecessor** (largest in the left subtree), then delete that node |

**Example:** delete **30** (two children) from the tree above. Its inorder successor is **40**. Copy 40 into 30's place and remove the old 40 leaf. Result: root 50, left child **40** (with left child 20), right subtree unchanged. Inorder: `20 40 50 60 70 80`.

## 9.6 Complexity

| Operation | Balanced BST | Worst case (skewed) |
| --- | :-: | :-: |
| Search, insert, delete | **O(log n)** | **O(n)** |
| Min / max | O(log n) | O(n) |
| Inorder traversal | O(n) | O(n) |

All costs are **O(h)** where h is the tree's **height**. Inserting **already sorted** keys (1, 2, 3, 4, 5) creates a right-skewed tree = a linked list with **O(n)** height. This is why **balanced trees** exist (*Balanced Trees*).

**Counting shapes:** the number of different BSTs with n keys is the **Catalan number** Cₙ = (2n)! / ((n+1)! n!). For n = 3 it is **5**.

## 9.7 Quick Revision Box

- Tree: one root, n nodes → **n − 1 edges**, no cycles. Leaf = no children.
- Height of a single node = 0; empty tree = −1. Max nodes of height h = 2ʰ⁺¹ − 1.
- Inorder (L, Root, R) of a BST = **sorted**. Preorder starts with the root; postorder ends with the root.
- BST operations are **O(h)**: O(log n) balanced, **O(n)** skewed.
- Delete with two children → use the **inorder successor**.
- Level-order traversal uses a **queue**; DFS-style traversals use recursion/**stack**.

---

# 10. Heaps and Priority Queues

## 10.1 The Big Idea

A **heap** is a **complete binary tree** that satisfies the **heap property**, stored compactly in an **array**. It gives instant access to the **minimum or maximum** element. A **priority queue** is an abstract data type that always serves the **highest-priority** item first, and a heap is its standard implementation.

### Analogy: Hospital emergency room

Patients are not served in arrival order (FIFO), but by **urgency**. The most critical patient is always at the front.

## 10.2 Heap Property

| Type | Rule | Root holds |
| --- | --- | --- |
| **Max-heap** | Every parent ≥ its children | **Largest** element |
| **Min-heap** | Every parent ≤ its children | **Smallest** element |

A heap is **not fully sorted** (siblings have no order); only parent-child relations matter.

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

## 10.4 Operations

| Operation | Method | Time |
| --- | --- | :-: |
| **Peek** (max/min) | Return `a[0]` | **O(1)** |
| **Insert** | Add at the **end**, **sift up** while larger than the parent | **O(log n)** |
| **Extract max/min** | Swap root with the **last** element, remove last, **sift down** the new root | **O(log n)** |
| **Build heap** (from an unordered array) | **Sift down** every internal node from index `n/2 − 1` down to 0 | **O(n)** |
| **Search** for an arbitrary value | Scan the array | O(n) |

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

## 10.5 Heap Sort

1. **Build a max-heap** from the array (O(n)).
2. Repeat: **swap the root with the last element of the heap**, shrink the heap by one, **sift down** the root.

The largest items settle at the end, giving **ascending** order. Time **O(n log n)** in **all** cases, **O(1)** extra space (in-place), **not stable**.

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

## 10.7 Heap vs BST

|  | Heap | BST (balanced) |
| --- | --- | --- |
| Find min/max | **O(1)** | O(log n) |
| Insert | O(log n) | O(log n) |
| Search arbitrary key | O(n) | **O(log n)** |
| Sorted traversal | No | **Yes (inorder)** |
| Storage | Array, compact | Pointers |
| Shape | Always **complete** | Any shape |

## 10.8 Quick Revision Box

- Heap = **complete binary tree** + heap property (max-heap: parent ≥ children). Stored in an **array**.
- 0-based: parent `(i-1)/2`, children `2i+1`, `2i+2`.
- Peek O(1); insert and extract O(log n); **build-heap O(n)**; heap sort O(n log n).
- Insert = add at end + **sift up**; extract = swap with last + **sift down**.
- C++ `priority_queue` is a **max-heap** by default; use `greater<int>` for a min-heap.
- A heap is **not** sorted and does **not** support fast search.

---

# 11. Balanced Trees

## 11.1 The Big Idea

A plain BST can become **skewed** (height n), turning O(log n) operations into O(n). A **balanced tree** **automatically restructures itself** (by **rotations**) to keep its height **O(log n)**, guaranteeing fast operations in the **worst case**.

### Analogy: Keeping a shelf balanced

If all the books pile on one end, the shelf tips. A balanced tree shifts books to the middle after every addition.

## 11.2 AVL Trees

An **AVL tree** is a BST where, for **every node**, the **heights of the left and right subtrees differ by at most 1**.

**Balance factor (BF) = height(left) − height(right)** and must be **−1, 0 or +1**. If it becomes **±2** after an insert or delete, rotate.

| Imbalance case | Cause | Fix |
| --- | --- | --- |
| **LL** (left–left) | Insert into the **left** subtree of the **left** child | **Single right rotation** |
| **RR** (right–right) | Insert into the **right** subtree of the **right** child | **Single left rotation** |
| **LR** (left–right) | Insert into the **right** subtree of the **left** child | **Left rotation on the child, then right rotation** on the node |
| **RL** (right–left) | Insert into the **left** subtree of the **right** child | **Right rotation on the child, then left rotation** on the node |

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

**Facts:**

- Height ≤ about **1.44 log₂(n + 2)**. Search, insert, delete: **O(log n) worst case**.
- An **insertion** needs **at most one** rotation (single or double). A **deletion** may need up to **O(log n)** rotations.
- Every node stores its **height** (or balance factor).

## 11.3 Red-Black Trees

A BST in which every node is **red or black**, and:

1. The **root is black**.
2. All **NIL (null) leaves are black**.
3. A **red node cannot have a red child** (no two reds in a row).
4. Every path from a node to its descendant NIL leaves has the **same number of black nodes** (the **black height**).

**Consequences:** the longest path is at most **twice** the shortest, so **height ≤ 2 log₂(n + 1)**. Operations are **O(log n)** worst case.

- Fixes use **recolouring** and **rotations**: insertion needs **≤ 2** rotations, deletion **≤ 3**.
- Used in **C++ `std::map` / `std::set`**, Java `TreeMap`, and the Linux kernel scheduler.

## 11.4 AVL vs Red-Black

|  | AVL | Red-Black |
| --- | --- | --- |
| Balance | **Strict** (difference ≤ 1) | **Looser** (longest ≤ 2 × shortest) |
| Height | \~1.44 log n | \~2 log n |
| Lookups | **Faster** | Slightly slower |
| Insert/delete | More rotations | **Fewer** rotations (faster updates) |
| Best for | **Read-heavy** workloads | **Write-heavy** / general library use |

## 11.5 B-Trees and B+ Trees (Disk-Based)

A **B-tree** is a **multi-way** (many children per node) balanced search tree designed for **disks and databases**, where reading one block is expensive.

- Each node holds **many keys** (sized to a disk block), so the tree is **very short and wide**.
- For **order m**: a node has **at most m children** and **m − 1 keys**; every non-root node has **at least ⌈m/2⌉ children**.
- **All leaves are at the same level**; nodes **split** when full and **merge** when too empty.
- **B+ tree:** data only in the **leaves**, which are **linked** in order, ideal for **range queries**. Used for **database indexes** and file systems.

## 11.6 Other Balanced Structures (Awareness)

- **2–3 tree / 2–3–4 tree:** B-trees of small order (red-black trees are equivalent to 2–3–4 trees).
- **Splay tree:** moves recently accessed nodes to the root; amortised O(log n).
- **Treap:** BST + heap priorities with random values. **Skip list:** layered linked lists with probabilistic O(log n).

## 11.7 Quick Revision Box

- Balanced trees keep height **O(log n)** ⇒ worst-case O(log n) search/insert/delete.
- **AVL:** |BF| ≤ 1; rotations **LL → right, RR → left, LR → left+right, RL → right+left**.
- **Red-black:** root black, no red–red, equal black height; height ≤ 2 log(n+1); used in `map`/`set`.
- AVL is stricter (faster lookups); red-black does fewer rotations (faster updates).
- **B-tree / B+ tree:** multi-way, all leaves at one level, built for disks and **database indexes**.

---

# 12. Graphs and Traversals

## 12.1 The Big Idea

A **graph** G = (V, E) is a set of **vertices (nodes)** and **edges** connecting pairs of vertices. It models **networks**: roads, social friendships, the web, dependencies.

### Analogy: A map of cities and roads

Cities are vertices; roads are edges. Some roads are one-way (directed) and some have distances (weights).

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

## 12.3 Representations

|  | Adjacency matrix | Adjacency list |
| --- | --- | --- |
| Structure | V × V table (`m[i][j] = 1` if edge) | For each vertex, a list of its neighbours |
| **Space** | **O(V²)** | **O(V + E)** |
| Is edge (u, v) present? | **O(1)** | O(degree) |
| List all neighbours | O(V) | **O(degree)** |
| Best for | **Dense** graphs, quick edge checks | **Sparse** graphs (most real graphs) |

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

BFS finds the **shortest path in an unweighted graph**.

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

|  | BFS | DFS |
| --- | --- | --- |
| Data structure | **Queue** | **Stack** / recursion |
| Explores | Closest vertices first | One path as deep as possible |
| Time | **O(V + E)** (list) | **O(V + E)** (list) |
| Space | O(V) (queue can hold a whole level) | O(V) (stack depth) |
| Typical use | **Shortest path** (unweighted), levels, nearest neighbour | **Cycle detection**, topological sort, connected components, maze solving |

With an **adjacency matrix**, both take **O(V²)**. For a disconnected graph, **start a traversal from every unvisited vertex** to cover all components.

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

**Kahn's topological sort:** repeatedly remove a vertex with **in-degree 0** and reduce its neighbours' in-degrees. If some vertices are never removed, the graph has a **cycle**.

## 12.6 Quick Revision Box

- Graph = vertices + edges; directed/undirected, weighted/unweighted; tree = connected + acyclic (n − 1 edges).
- Sum of degrees = **2E**. Complete undirected graph has **n(n−1)/2** edges.
- **Adjacency list:** O(V + E) space (sparse); **matrix:** O(V²) space, O(1) edge check (dense).
- **BFS = queue**, shortest path in unweighted graphs; **DFS = stack/recursion**, cycles/topological sort. Both **O(V + E)**.
- **Dijkstra** (no negative edges), **Bellman-Ford** (negatives), **Prim/Kruskal** (MST), **topological sort** (DAG only).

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
