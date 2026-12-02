# EchoLens NSCT Prep: Data Structures (Full Course Pack)

**Course code:** DS
**Contents:** full revision notes + question bank of 80 questions (B-DS-021 to B-DS-100)
**Combined with the free tier:** the 20 free practice questions (S-DS-01 to S-DS-20) plus this bank give **100 questions** for this course.
**Level mix:** Analyze 16, Apply 35, Evaluate 10, Understand 19
**Answer key spread:** A 20, B 20, C 20, D 20

## Seeding notes (for Claude Code)

- Same question format as the free tier file. Question headings match `^#### B-[A-Z]+-[0-9]+$`.
- `B-` means paid **question bank**: store with `set_type = 'bank'`, locked to Single Course (DS), Complete Pack and Pro plans.
- Everything between `### Full Notes` and `### Question Bank` is the paid notes for this course. Split it into topics at each `###` heading (the numbered sections, then the revision checklist and common traps) and store each as a locked topic (`is_free = false`). The free sample topic stays as it is.
- Each question's `Topic` field is a finer label than the notes sections; store it for topic filters.
- Fail loudly if the count of B- questions is not 80.

---

## Course: Data Structures

### Full Notes


### 1. Abstract Data Types and Complexity

**Analogy: the menu and the kitchen.** A menu (the ADT) lists what you can order: push, pop, peek. The kitchen (the data structure) decides how to make it, using an array or a linked list. Customers only need the menu.

- **ADT:** what operations do (Stack, Queue, List, Map, Priority Queue).
- **Data structure:** how they are implemented (array, linked list, tree, hash table, heap).
- **Big O** describes how cost grows with n. Common orders: O(1) < O(log n) < O(n) < O(n log n) < O(n²).

### 2. Arrays and Linked Lists

#### Arrays
- Items sit next to each other in memory. **Address = base + index × size** (A[25] of 4 byte ints from 2000 is at 2100).
- Access by index: **O(1)**. Insert or delete at the front or in the middle: **O(n)**, because items shift.
- **Dynamic arrays** (Python list, Java ArrayList, C++ vector) double their capacity when full, so appending is **amortised O(1)**.

#### Linked lists

**Analogy: a treasure hunt.** Each clue (node) tells you where the next one is. To reach clue 50, you must follow 49 clues.

| Type | Each node has | Extras |
|---|---|---|
| Singly linked | data, next | Insert at the head in O(1) |
| Doubly linked | data, prev, next | Delete a given node in O(1); walk backwards; costs an extra pointer |
| Circular | The last node points to the first | Useful for round robin tasks |

| Operation | Array | Linked list |
|---|---|---|
| Access the i-th item | O(1) | O(n) |
| Insert or delete at the front | O(n) | O(1) |
| Insert after a known node | O(n) | O(1) |
| Search | O(n), or O(log n) if sorted | O(n), even if sorted |

**Common linked list bugs**
- `while (p->next != nullptr)` skips the last node and crashes on an empty list. Use `while (p != nullptr)`.
- Unlinking a node without `delete` leaks memory in C++.

**Classic techniques**
- **Reverse in place:** use three pointers (prev, curr, next). O(n) time, O(1) extra space.
- **Cycle detection (Floyd):** a slow pointer moves 1 step and a fast pointer moves 2. If they meet, there is a cycle.

### 3. Stacks

**Analogy: a pile of plates.** Last In, First Out (LIFO).

- Operations: push, pop and peek, all O(1).
- **Array version:** `top` starts at −1. A push does `top++`; a pop does `top--`. Overflow happens when top = capacity − 1.
- **Uses:** undo, browser Back, function calls (the call stack), bracket matching, expression conversion and evaluation, DFS.

#### Expressions

| Form | Example |
|---|---|
| Infix | (A + B) * C − D |
| Postfix | A B + C * D − |
| Prefix | − * + A B C D |

- **Converting infix to postfix:** operands go straight to the output; operators wait on a stack, ordered by precedence; brackets group.
  A + B * C becomes **A B C * +**.
- **Evaluating postfix:** push numbers; on an operator, pop two values, apply it, and push the result.
  5 3 + 2 * 4 − gives 8 × 2 − 4 = **12**.
- **Bracket matching:** push opening brackets; each closing bracket must match the top. "([)]" fails.

### 4. Queues and Deques

**Analogy: the bank queue.** First In, First Out (FIFO).

- Operations: enqueue at the rear and dequeue at the front, both O(1).
- **Circular queue:** next index = (i + 1) mod size, which reuses freed front slots. With front = 3, rear = 1 and size 5, the items are at 3, 4, 0 and 1, so there are 4.
- **Deque:** insert and delete at both ends.
- **Queue from two stacks:** amortised O(1) per operation.
- **Two stacks for browser history:** one for Back, one for Forward.
- **Priority queue:** removes the highest priority item first, usually using a heap.

### 5. Recursion

- A recursive function needs a **base case** and progress towards it.
- Each call adds a **stack frame**. Very deep recursion (1 million calls) overflows the stack, so use a loop.
- **Order matters:** printing **after** the recursive call prints in reverse order of the calls (`show(3)` prints 1 2 3).
- Halving recursion gives log n depth: f(16) → 4 halvings.

### 6. Sorting

| Algorithm | Best | Average | Worst | Extra space | Stable? | Notes |
|---|---|---|---|---|---|---|
| Bubble | O(n) with early exit | O(n²) | O(n²) | O(1) | Yes | One pass moves the largest item to the end |
| Selection | O(n²) | O(n²) | O(n²) | O(1) | No | Always n(n − 1) ÷ 2 comparisons (45 for 10 items) |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Yes | Excellent on nearly sorted data |
| Shell | about n^1.3 | about n^1.3 | O(n²) | O(1) | No | Insertion sort on gapped items |
| Merge | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes | Merging takes O(m + n) |
| Quick | O(n log n) | O(n log n) | O(n²) | O(log n) stack | No | Use a median of three or random pivot |
| Heap | O(n log n) | O(n log n) | O(n log n) | O(1) | No | Guaranteed time, in place |
| Counting | O(n + k) | O(n + k) | O(n + k) | O(k) | Yes | Small value range |
| Radix (LSD) | O(d(n + k)) | O(d(n + k)) | O(d(n + k)) | O(n + k) | Yes | One stable pass per digit |
| Bucket | O(n) | O(n) | O(n²) | O(n) | Yes | Values spread evenly |

**Tracing tips**
- **Selection:** pass 1 swaps the minimum into position 0.
- **Insertion:** each step inserts the next item into the sorted left part.
- **Bubble:** pass 1 bubbles the maximum to the end.
- **Radix:** sort by the ones digit first, keeping ties in their original order.

### 7. Searching

- **Linear search:** O(n), works on anything.
- **Binary search:** O(log n), needs **sorted data with random access** (arrays, not linked lists).
  - Use `while low <= high`. Using `<` misses the last remaining element.
  - mid = (low + high) // 2. Then low = mid + 1 or high = mid − 1.
- **Search many times?** Sort once (n log n), then binary search each time. That beats repeated linear scans.

### 8. Hashing

(The free lesson covers the basics: hash functions, collisions, chaining and linear probing.)

- **Quadratic probing:** try h, h + 1, h + 4, h + 9 and so on, mod the table size. This reduces clustering.
- **Load factor** α = n ÷ buckets. A higher α means more collisions. When α gets high, **rehash** into a bigger table.
- **Bad hash functions** (for example, the first letter of a name) cluster keys and push lookups towards O(n).
- **Use a hash set** for "is x present?" checks. In Python, `x in list` is O(n) but `x in set` is O(1) on average.
- **No order:** for sorted output or range queries, use a balanced BST.

### 9. Trees and Binary Search Trees

**Terms:** root, parent, child, leaf, height (edges on the longest root to leaf path), depth.

- A tree with n nodes has **n − 1 edges**.
- A binary tree of height h has at most **2^(h+1) − 1** nodes (15 for h = 3).
- **Full tree:** every node has 0 or 2 children. **Complete tree:** every level is filled except possibly the last, which fills from the left. Complete trees can be stored in arrays.
- **Array indexes (0 based):** children are at 2i + 1 and 2i + 2; the parent is at (i − 1) // 2.

#### Traversals

| Traversal | Order | Use |
|---|---|---|
| Preorder | Root, left, right | Copying a tree; prefix expressions |
| Inorder | Left, root, right | **Sorted output from a BST** |
| Postorder | Left, right, root | Deleting a tree; postfix expressions |
| Level order | Level by level (a queue) | BFS, printing by level |

**Rebuilding a tree:** preorder gives the root; inorder splits the left and right subtrees.

#### BST operations
- **Search, insert, delete:** O(h). That is O(log n) when balanced and **O(n) when the tree becomes a chain**, for example from sorted inserts.
- **Minimum:** the leftmost node. **Maximum:** the rightmost node.
- **Deleting a node with:**
  - no children: remove it;
  - one child: link the child up;
  - **two children:** replace its key with the **inorder successor** (smallest in the right subtree) or predecessor, then delete that node.

**Expression trees:** postorder gives postfix. (3 + 4) × 5 gives 3 4 + 5 ×, with value 35.

### 10. Balanced Trees

#### AVL trees
- Every node's **balance factor** (left height − right height) must be −1, 0 or +1.
- Rotations restore balance after inserts and deletes:

| Case | Shape | Fix |
|---|---|---|
| Left left | Inserted into the left child's left subtree | Single right rotation |
| Right right | 10, 20, 30 | Single left rotation (20 becomes the root) |
| Left right | 30, 10, 20 | Left rotation, then right rotation |
| Right left | Mirror of left right | Right rotation, then left rotation |

- Height stays **O(log n)**. AVL trees are excellent for read heavy workloads.

#### M-way trees and B-trees
- **Order m:** up to m children and m − 1 keys per node.
- **B-tree:** stays balanced, and its wide nodes match **disk blocks**. A full node **splits**, pushing the middle key up.
- **Height** is about log base (keys per node) of n. With 100 keys per node, 1 million keys need about 3 levels, so about 3 disk reads. This is why databases index with B-trees and B+ trees.

### 11. Heaps and Priority Queues

- **Min heap:** each parent ≤ its children (max heap: parent ≥ children). It is stored as a complete tree in an array.
- **Insert:** add at the end, then **sift up**. O(log n).
- **Remove min:** move the last item to the root, then **sift down** towards the smaller child. O(log n).
- **Build heap bottom up (heapify):** **O(n)**.
- **Find the maximum in a min heap:** O(n), by scanning the leaves.
- **Uses:** priority queues (hospital triage), heap sort, top k problems, Dijkstra.

**Worked example:** remove the minimum from [1, 3, 2, 7, 4, 5]. Move 5 to the root, then swap it with 2 to get [2, 3, 5, 7, 4].

### 12. Graphs

**Terms:** vertex, edge, directed or undirected, weighted, degree. In an undirected graph, the **sum of degrees = 2E**.

| Representation | Space | Best for |
|---|---|---|
| Adjacency matrix | V² | Dense graphs; O(1) edge checks |
| Adjacency list | V + E | **Sparse graphs** (road networks, social networks) |

#### Traversals
- **BFS** (a queue): visits level by level. It gives the shortest paths **in number of edges**, not in distance.
- **DFS** (a stack or recursion): goes deep first. Used for cycle detection, topological sort and connected components.
- **Undirected cycle check:** reaching a visited vertex that is not your parent means a cycle.
- **Connected components:** run BFS or DFS from each unvisited vertex. Isolated vertices each count as one component.
- **Bipartite check:** two colouring with BFS. Any odd cycle (such as a triangle) makes it impossible.

#### Topological sort
- Valid only for **DAGs** (directed graphs with no cycles).
- **Kahn's algorithm:** repeatedly take a vertex with **in degree 0**. If some vertices never reach 0, there is a cycle.
- **Shortest weighted paths:** use Dijkstra, not BFS.

### 13. Memory Management and Garbage Collection

- **Manual (C and C++):** every `new` needs a matching `delete`.
  - **Memory leak:** memory that is never freed.
  - **Dangling pointer:** using memory after `delete`. Set the pointer to nullptr after deleting.
- **Reference counting:** an object is freed when its count reaches 0. It **cannot free cycles** (A ↔ B).
- **Mark and sweep:** mark everything reachable from the roots, then sweep away everything unmarked. This frees cycles too.

### Quick Revision Checklist

- [ ] I can compare arrays and linked lists for each operation.
- [ ] I can trace stack, queue and circular queue operations.
- [ ] I can convert infix to postfix and evaluate postfix.
- [ ] I can trace one pass of bubble, selection, insertion and radix sort.
- [ ] I know which sorts are stable, in place and worst case O(n log n).
- [ ] I can trace binary search and spot off by one bugs.
- [ ] I can do all four tree traversals and rebuild a tree from preorder and inorder.
- [ ] I can insert into and delete from a BST, and do AVL rotations.
- [ ] I can insert into and delete from a heap, and run heapify.
- [ ] I can run BFS and DFS and topological sort, and count components.

### Common Traps

1. Thinking BST operations are always O(log n). Sorted inserts make a chain.
2. Using binary search on a linked list.
3. Thinking heaps are sorted arrays.
4. Using BFS for weighted shortest paths.
5. Using `x in list` for millions of lookups instead of a set.
6. Forgetting to free memory, or using it after freeing it.

---

### Question Bank

#### B-DS-021
- **Course:** Data Structures
- **Topic:** Abstract data types
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** A Stack is described only by its operations: push, pop and peek. It can be built with an array or with a linked list. What is the Stack in this description?

**A.** An abstract data type
**B.** A sorting algorithm
**C.** A CPU hardware register
**D.** A database table

**Answer:** A

**Explanation:** An ADT defines what operations do, not how they are built. Arrays and linked lists are two ways to implement it.

**Why the other options are wrong:**
- **B.** A stack is not a sorting method.
- **C.** It is a software concept.
- **D.** Tables are a database idea.

---
#### B-DS-022
- **Course:** Data Structures
- **Topic:** Arrays
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** An int array A starts at address 2000, and each int is 4 bytes. What is the address of A[25]?

**A.** 2025
**B.** 2096
**C.** 2100
**D.** 2104

**Answer:** C

**Explanation:** Address = base + index × size = 2000 + 25 × 4 = 2100.

**Why the other options are wrong:**
- **A.** This forgets the element size.
- **B.** This uses index 24.
- **D.** This uses index 26.

---
#### B-DS-023
- **Course:** Data Structures
- **Topic:** Arrays and linked lists
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A new item must be inserted at the front of a collection of n items. What does it cost in an array, and in a singly linked list?

**A.** Array O(1), linked list O(n)
**B.** Both O(n)
**C.** Both O(1)
**D.** Array O(n), linked list O(1)

**Answer:** D

**Explanation:** An array must shift every item right by one place. A linked list just points the new node at the old head.

**Why the other options are wrong:**
- **A.** This swaps the two.
- **B.** The linked list needs no shifting.
- **C.** The array must shift items.

---
#### B-DS-024
- **Course:** Data Structures
- **Topic:** Linked list traversal
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** The list holds 3 → 8 → 1 → 6. What is total after this code runs?

```cpp
int total = 0;
Node* p = head;
while (p != nullptr) {
    if (p->data % 2 == 1) total += p->data;
    p = p->next;
}
```

**A.** 18
**B.** 14
**C.** 6
**D.** 4

**Answer:** D

**Explanation:** Only odd values are added: 3 + 1 = 4.

**Why the other options are wrong:**
- **A.** This adds every value.
- **B.** This adds only the even values.
- **C.** This is not a sum of the odd values.

---
#### B-DS-025
- **Course:** Data Structures
- **Topic:** Linked list bugs
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** This function should count the nodes in a list. What does it return for a list of 5 nodes, and what else is wrong?

```cpp
int count = 0;
Node* p = head;
while (p->next != nullptr) {
    count++;
    p = p->next;
}
return count;
```

**A.** 5, and nothing else is wrong
**B.** 6, and it loops forever on a long list
**C.** 4, and it crashes on an empty list
**D.** 0, because the loop never runs at all

**Answer:** C

**Explanation:** The loop stops when it reaches the last node without counting it, so it returns 4. If head is nullptr, p->next crashes. Use while (p != nullptr).

**Why the other options are wrong:**
- **A.** The last node is never counted.
- **B.** The loop does stop at the last node.
- **D.** The loop runs for the first 4 nodes.

---
#### B-DS-026
- **Course:** Data Structures
- **Topic:** Doubly linked lists
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** What is the main advantage of a doubly linked list over a singly linked list?

**A.** It uses less memory per node
**B.** It keeps the items sorted automatically
**C.** It allows binary search in O(log n) time
**D.** Quick deletes and backward traversal

**Answer:** D

**Explanation:** Each node knows its previous node, so unlinking it is direct and backward traversal is possible. The cost is an extra pointer per node.

**Why the other options are wrong:**
- **A.** It uses more memory, for the extra pointer.
- **B.** Order is not maintained automatically.
- **C.** There is still no random access.

---
#### B-DS-027
- **Course:** Data Structures
- **Topic:** Linked list algorithms
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** What is the best possible time and extra space for reversing a singly linked list in place?

**A.** O(n) time, O(1) extra space
**B.** O(n log n) time, O(n) extra space
**C.** O(1) time, O(1) extra space
**D.** O(n²) time, O(1) extra space

**Answer:** A

**Explanation:** Walk the list once, flipping each next pointer using three pointer variables (prev, curr, next). No extra list is needed.

**Why the other options are wrong:**
- **B.** No sorting or extra copy is needed.
- **C.** Every node must be visited.
- **D.** One pass is enough.

---
#### B-DS-028
- **Course:** Data Structures
- **Topic:** Linked list algorithms
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A slow pointer moves 1 step at a time and a fast pointer moves 2 steps through a linked list. If they ever meet, what does that show?

**A.** The list is sorted
**B.** The list is empty
**C.** The list has an even length
**D.** The list contains a cycle

**Answer:** D

**Explanation:** This is Floyd's cycle detection. In a list without a cycle, the fast pointer reaches the end. In a cycle, it eventually laps the slow one.

**Why the other options are wrong:**
- **A.** Sorting is unrelated.
- **B.** An empty list has nothing to meet in.
- **C.** Length parity is unrelated.

---
#### B-DS-029
- **Course:** Data Structures
- **Topic:** Choosing a list
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A stock ticker app constantly reads the price at position i and appends new prices at the end. It rarely inserts in the middle. Which structure fits best?

**A.** A singly linked list
**B.** A circular linked list
**C.** A dynamic array
**D.** A stack

**Answer:** C

**Explanation:** A dynamic array gives O(1) access by index and amortised O(1) appends at the end.

**Why the other options are wrong:**
- **A.** Reaching position i costs O(n).
- **B.** This also lacks index access.
- **D.** A stack gives access only to the top.

---
#### B-DS-030
- **Course:** Data Structures
- **Topic:** Expression conversion
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** What is the postfix form of (A + B) * C − D?

**A.** A B + C D − *
**B.** A B C + * D −
**C.** A B + C * D −
**D.** + A B * C − D

**Answer:** C

**Explanation:** The brackets make A + B happen first (A B +), then multiply by C (A B + C *), then subtract D: A B + C * D −.

**Why the other options are wrong:**
- **A.** This subtracts before multiplying.
- **B.** This adds B and C first.
- **D.** This is a mixed prefix form.

---
#### B-DS-031
- **Course:** Data Structures
- **Topic:** Postfix evaluation
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Using a stack, evaluate the postfix expression 5 3 + 2 * 4 −.

**A.** 12
**B.** 4
**C.** 8
**D.** 16

**Answer:** A

**Explanation:** 5 + 3 = 8. Then 8 × 2 = 16. Then 16 − 4 = 12.

**Why the other options are wrong:**
- **B.** This applies the operators in the wrong order.
- **C.** This stops after the first operator.
- **D.** This forgets the final subtraction.

---
#### B-DS-032
- **Course:** Data Structures
- **Topic:** Expression conversion
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** What is the postfix form of A + B * C?

**A.** A B + C *
**B.** + A * B C
**C.** A B C + *
**D.** A B C * +

**Answer:** D

**Explanation:** Multiplication binds tighter, so B * C becomes B C *, and A is added after: A B C * +.

**Why the other options are wrong:**
- **A.** This adds before multiplying.
- **B.** This is prefix form.
- **C.** This adds B and C.

---
#### B-DS-033
- **Course:** Data Structures
- **Topic:** Stack applications
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** A browser's Back button always returns to the most recently visited page. Which structure fits?

**A.** Queue
**B.** Hash table
**C.** Stack
**D.** Heap

**Answer:** C

**Explanation:** The most recent page is the first to come back: Last In, First Out.

**Why the other options are wrong:**
- **A.** A queue would return the oldest page.
- **B.** A hash table has no order.
- **D.** A heap orders items by priority.

---
#### B-DS-034
- **Course:** Data Structures
- **Topic:** Array stack
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** An array based stack starts with top = −1. Three items are pushed, then one is popped. What is the value of top?

**A.** 0
**B.** 2
**C.** 3
**D.** 1

**Answer:** D

**Explanation:** Each push increases top: 0, 1, 2. One pop decreases it to 1.

**Why the other options are wrong:**
- **A.** That would be after a single push.
- **B.** That is before the pop.
- **C.** top is an index, starting from −1.

---
#### B-DS-035
- **Course:** Data Structures
- **Topic:** Queue using stacks
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** A queue is built from two stacks: push onto the "in" stack, and pop from the "out" stack, refilling "out" from "in" only when it is empty. What is the cost of a dequeue?

**A.** Always O(1)
**B.** Always O(n)
**C.** O(1) amortised, sometimes O(n)
**D.** O(log n) for every single dequeue

**Answer:** C

**Explanation:** A refill moves many items at once, but each item is moved at most once, so the average per operation is O(1).

**Why the other options are wrong:**
- **A.** A refill can move n items at once.
- **B.** Most dequeues are a simple pop.
- **D.** There is no log factor.

---
#### B-DS-036
- **Course:** Data Structures
- **Topic:** Circular queues
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A circular queue uses an array of size 5. front = 3 and rear = 1, both pointing at filled slots. How many items are in the queue?

**A.** 2
**B.** 3
**C.** 5
**D.** 4

**Answer:** D

**Explanation:** The filled slots are 3, 4, 0 and 1, wrapping around the end. That is 4 items.

**Why the other options are wrong:**
- **A.** This ignores the wrap around.
- **B.** This misses one slot.
- **C.** Slot 2 is empty.

---
#### B-DS-037
- **Course:** Data Structures
- **Topic:** Circular queues
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** In a circular queue of size 5, rear is at index 4. Where does the next item go if slot 0 is free?

**A.** Index 5
**B.** Index 1
**C.** Index 4
**D.** Index 0

**Answer:** D

**Explanation:** The next index is (4 + 1) mod 5 = 0. Wrapping around reuses slots freed at the front.

**Why the other options are wrong:**
- **A.** Index 5 does not exist in a size 5 array.
- **B.** The formula gives 0, not 1.
- **C.** Index 4 is already filled.

---
#### B-DS-038
- **Course:** Data Structures
- **Topic:** Deques
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Which structure allows insertion and deletion at both the front and the back in O(1)?

**A.** Stack
**B.** Queue
**C.** Binary search tree
**D.** Deque

**Answer:** D

**Explanation:** A deque (double ended queue) supports both ends. It is used, for example, in sliding window maximum problems.

**Why the other options are wrong:**
- **A.** A stack uses one end only.
- **B.** A queue adds at the back and removes from the front.
- **C.** A BST orders items by key.

---
#### B-DS-039
- **Course:** Data Structures
- **Topic:** Choosing a structure
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A browser needs both Back and Forward buttons. Which design fits best?

**A.** One queue of all visited pages
**B.** A single sorted array of URLs
**C.** A hash table keyed by page title
**D.** Two stacks: Back and Forward

**Answer:** D

**Explanation:** Going Back pops from the back stack and pushes onto the forward stack, and Forward does the reverse. Visiting a new page clears the forward stack.

**Why the other options are wrong:**
- **A.** A queue returns the oldest page.
- **B.** Sorting URLs destroys the history order.
- **C.** A hash table loses the visit order.

---
#### B-DS-040
- **Course:** Data Structures
- **Topic:** Recursion limits
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** An AI assistant wrote a recursive function to count the nodes of a linked list. It crashes on a list of 1 million nodes. What is the best fix?

```python
def length(node):
    if node is None:
        return 0
    return 1 + length(node.next)
```

**A.** Raise the recursion limit to 10 million
**B.** Run it on a faster computer
**C.** Rewrite it as a loop with a counter
**D.** Split the list into two and call it twice

**Answer:** C

**Explanation:** Each node adds a stack frame, so 1 million frames overflow the call stack. A loop counts with O(1) stack space.

**Why the other options are wrong:**
- **A.** A huge limit can crash the interpreter itself.
- **B.** Speed does not change stack depth.
- **D.** Each half still recurses deeply.

---
#### B-DS-041
- **Course:** Data Structures
- **Topic:** Recursion
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this code print?

```python
def show(n):
    if n == 0:
        return
    show(n - 1)
    print(n, end=" ")

show(3)
```

**A.** 3 2 1
**B.** 3 2 1 0
**C.** 0 1 2 3
**D.** 1 2 3

**Answer:** D

**Explanation:** The recursive call comes before the print, so the deepest call (n = 1) prints first as the calls return: 1 2 3.

**Why the other options are wrong:**
- **A.** That would need the print before the recursive call.
- **B.** The order is reversed, and 0 is never printed.
- **C.** n = 0 returns without printing.

---
#### B-DS-042
- **Course:** Data Structures
- **Topic:** Recursion
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does f(16) return?

```python
def f(n):
    if n <= 1:
        return 0
    return f(n // 2) + 1
```

**A.** 16
**B.** 8
**C.** 5
**D.** 4

**Answer:** D

**Explanation:** 16 → 8 → 4 → 2 → 1 takes 4 halvings, so it returns 4, which is log₂ 16.

**Why the other options are wrong:**
- **A.** This is the input, not the count.
- **B.** This is the first halving result.
- **C.** This counts one step too many.

---
#### B-DS-043
- **Course:** Data Structures
- **Topic:** Selection sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** What does [29, 10, 14, 37, 13] look like after the first pass of selection sort (ascending)?

**A.** [10, 29, 14, 37, 13]
**B.** [10, 14, 29, 37, 13]
**C.** [29, 10, 14, 13, 37]
**D.** [10, 13, 14, 29, 37]

**Answer:** A

**Explanation:** The first pass finds the smallest value, 10, and swaps it with the first element, 29.

**Why the other options are wrong:**
- **B.** This looks like insertion sort.
- **C.** This looks like one pass of bubble sort.
- **D.** This is the fully sorted result.

---
#### B-DS-044
- **Course:** Data Structures
- **Topic:** Insertion sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Insertion sort runs on [5, 2, 4, 6, 1, 3]. What does the array look like after the first two insertions (placing the 2nd and 3rd elements)?

**A.** [2, 4, 5, 6, 1, 3]
**B.** [2, 5, 4, 6, 1, 3]
**C.** [1, 2, 4, 5, 6, 3]
**D.** [2, 4, 5, 1, 3, 6]

**Answer:** A

**Explanation:** Inserting 2 gives [2, 5, 4, ...]. Inserting 4 between 2 and 5 gives [2, 4, 5, 6, 1, 3].

**Why the other options are wrong:**
- **B.** That is after only one insertion.
- **C.** That is after four insertions.
- **D.** This moves items as bubble sort would.

---
#### B-DS-045
- **Course:** Data Structures
- **Topic:** Bubble sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** What is [5, 1, 4, 2, 8] after one full pass of bubble sort (ascending)?

**A.** [1, 2, 4, 5, 8]
**B.** [1, 5, 4, 2, 8]
**C.** [1, 4, 2, 5, 8]
**D.** [5, 4, 2, 1, 8]

**Answer:** C

**Explanation:** Swap 5 and 1, then 5 and 4, then 5 and 2. 5 and 8 stay. The result is [1, 4, 2, 5, 8], with the largest item at the end.

**Why the other options are wrong:**
- **A.** Full sorting needs more passes.
- **B.** That is after just one swap.
- **D.** This is not what bubbling does.

---
#### B-DS-046
- **Course:** Data Structures
- **Topic:** Bubble sort
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Bubble sort stops early if a pass makes no swaps. What is its running time on an already sorted list?

**A.** O(1)
**B.** O(n²)
**C.** O(n log n)
**D.** O(n)

**Answer:** D

**Explanation:** One pass of n − 1 comparisons finds no swaps, and the algorithm stops.

**Why the other options are wrong:**
- **A.** It must still check every neighbouring pair once.
- **B.** The early exit avoids the extra passes.
- **C.** One linear pass is enough.

---
#### B-DS-047
- **Course:** Data Structures
- **Topic:** Counting sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Counting sort processes [4, 1, 3, 4, 2, 1], whose values range from 1 to 4. What is the count array for the values 1, 2, 3 and 4?

**A.** [1, 1, 1, 1]
**B.** [2, 2, 1, 1]
**C.** [2, 1, 1, 2]
**D.** [1, 2, 3, 4]

**Answer:** C

**Explanation:** 1 appears twice, 2 once, 3 once and 4 twice.

**Why the other options are wrong:**
- **A.** Some values repeat.
- **B.** 2 appears only once and 4 twice.
- **D.** These are the values, not their counts.

---
#### B-DS-048
- **Course:** Data Structures
- **Topic:** Radix sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** LSD radix sort's first stable pass sorts [170, 45, 75, 90, 802, 24, 2, 66] by the ones digit. What is the result?

**A.** [2, 24, 45, 66, 75, 90, 170, 802]
**B.** [90, 170, 2, 802, 24, 75, 45, 66]
**C.** [802, 2, 24, 45, 66, 170, 75, 90]
**D.** [170, 90, 802, 2, 24, 45, 75, 66]

**Answer:** D

**Explanation:** Ones digits: 170 and 90 end in 0, 802 and 2 in 2, 24 in 4, 45 and 75 in 5, 66 in 6. Ties keep their original order (stable).

**Why the other options are wrong:**
- **A.** That is the final result after all passes.
- **B.** The ties are not in their original order.
- **C.** This is not grouped by the ones digit.

---
#### B-DS-049
- **Course:** Data Structures
- **Topic:** Sorting properties
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Which sort is both in place (O(1) extra memory) and O(n log n) in the worst case?

**A.** Merge sort
**B.** Quicksort
**C.** Insertion sort
**D.** Heap sort

**Answer:** D

**Explanation:** Heap sort builds a heap inside the array and needs no extra array, with an O(n log n) guarantee.

**Why the other options are wrong:**
- **A.** Merge sort needs O(n) extra memory.
- **B.** Quicksort has an O(n²) worst case.
- **C.** Insertion sort is O(n²).

---
#### B-DS-050
- **Course:** Data Structures
- **Topic:** Shell sort
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** How does Shell sort improve on insertion sort?

**A.** It moves far apart items first
**B.** It uses a heap to pick the smallest item
**C.** It splits the list into two and merges them
**D.** It counts how often each value appears

**Answer:** A

**Explanation:** Shell sort runs insertion sort on items a gap apart, shrinking the gap. Items jump long distances early, so the final pass has little left to do.

**Why the other options are wrong:**
- **B.** That is heap sort.
- **C.** That is merge sort.
- **D.** That is counting sort.

---
#### B-DS-051
- **Course:** Data Structures
- **Topic:** Quicksort pivots
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Why do many quicksort versions choose the median of the first, middle and last elements as the pivot?

**A.** It guarantees perfectly balanced splits every time
**B.** It makes quicksort a stable sort
**C.** It avoids bad splits on sorted input
**D.** It removes the need for recursion entirely

**Answer:** C

**Explanation:** On sorted input, the first or last element is the minimum or maximum, which gives the worst split. A median of three picks a middle value instead.

**Why the other options are wrong:**
- **A.** It improves typical splits but guarantees nothing.
- **B.** Quicksort stays unstable.
- **D.** Recursion is still used.

---
#### B-DS-052
- **Course:** Data Structures
- **Topic:** Binary search
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Binary search looks for 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], using mid = (low + high) // 2. How many elements are compared before 23 is found, including the match?

**A.** 2
**B.** 4
**C.** 3
**D.** 5

**Answer:** C

**Explanation:** mid = 4 (16): too small, so low = 5. mid = 7 (56): too big, so high = 6. mid = 5 (23): found. That is 3 comparisons.

**Why the other options are wrong:**
- **A.** The second probe hits 56, not 23.
- **B.** The third probe finds it.
- **D.** Binary search needs at most 4 probes for 10 items.

---
#### B-DS-053
- **Course:** Data Structures
- **Topic:** Binary search bugs
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** find([4], 4) returns −1 even though 4 is in the list. What is the bug?

```python
def find(a, x):
    low, high = 0, len(a) - 1
    while low < high:
        mid = (low + high) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            low = mid + 1
        else:
            high = mid - 1
    return -1
```

**A.** mid should be computed as low + high
**B.** The list must be reversed first
**C.** high should start at len(a)
**D.** The condition should be low <= high

**Answer:** D

**Explanation:** With one element, low = high = 0, so low < high is false and the loop never runs. Using <= checks the last remaining element.

**Why the other options are wrong:**
- **A.** Without halving, mid could be out of range.
- **B.** The list is already sorted.
- **C.** That causes index errors with this update rule.

---
#### B-DS-054
- **Course:** Data Structures
- **Topic:** Searching
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Why is binary search a poor fit for a sorted singly linked list?

**A.** Linked lists cannot hold sorted data
**B.** Binary search works only on numbers
**C.** Reaching the middle node takes O(n) steps
**D.** Linked lists use far too much memory for it

**Answer:** C

**Explanation:** Binary search needs to jump to the middle in O(1). In a linked list you must walk node by node, which removes the advantage.

**Why the other options are wrong:**
- **A.** Linked lists can be sorted.
- **B.** Binary search works on any comparable keys.
- **D.** Memory is not the issue; access is.

---
#### B-DS-055
- **Course:** Data Structures
- **Topic:** Choosing a sort
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** An embedded device has very little spare memory and must guarantee its worst case sorting time. Which algorithm should it use?

**A.** Merge sort
**B.** Quicksort
**C.** Heap sort
**D.** Bubble sort

**Answer:** C

**Explanation:** Heap sort is O(n log n) in the worst case and in place. It meets both constraints.

**Why the other options are wrong:**
- **A.** Merge sort needs O(n) extra memory.
- **B.** Quicksort can degrade to O(n²).
- **D.** Bubble sort is O(n²).

---
#### B-DS-056
- **Course:** Data Structures
- **Topic:** Selection sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** How many comparisons does selection sort make on 10 items, whatever their order?

**A.** 10
**B.** 45
**C.** 100
**D.** 90

**Answer:** B

**Explanation:** The passes compare 9 + 8 + ... + 1 = n(n − 1) ÷ 2 = 45 times, even on sorted input.

**Why the other options are wrong:**
- **A.** This is only one comparison per item.
- **C.** This is n².
- **D.** This counts each pair twice.

---
#### B-DS-057
- **Course:** Data Structures
- **Topic:** Stable sorting
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Which pair of sorting algorithms are both stable?

**A.** Insertion sort and merge sort
**B.** Heap sort and selection sort
**C.** Quicksort and binary heap sort
**D.** Selection sort and quicksort

**Answer:** A

**Explanation:** Insertion and merge sort keep equal items in their original order. Heap sort, selection sort and standard quicksort do not.

**Why the other options are wrong:**
- **B.** Neither is stable.
- **C.** Neither is stable.
- **D.** Neither is stable.

---
#### B-DS-058
- **Course:** Data Structures
- **Topic:** Merging
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** What does it cost to merge two sorted lists of sizes m and n into one sorted list?

**A.** O(m × n)
**B.** O(log(m + n))
**C.** O(m + n)
**D.** O((m + n)²)

**Answer:** C

**Explanation:** One pass with two pointers takes the smaller front item each time, so every item is handled once.

**Why the other options are wrong:**
- **A.** No pair by pair comparison is needed.
- **B.** Every item must be output.
- **D.** A single pass is enough.

---
#### B-DS-059
- **Course:** Data Structures
- **Topic:** Bucket sort
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** When does bucket sort run in O(n) on average?

**A.** When values are spread evenly over a range
**B.** When all the values are exactly equal
**C.** When the data is in reverse sorted order
**D.** When it is given only a few very large numbers

**Answer:** A

**Explanation:** With values spread evenly, each bucket holds a few items that sort quickly. Clustered data puts most items in one bucket.

**Why the other options are wrong:**
- **B.** All equal values land in a single bucket.
- **C.** Order does not help bucket sort.
- **D.** Size alone does not decide it.

---
#### B-DS-060
- **Course:** Data Structures
- **Topic:** Judging AI generated code
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** An AI assistant keeps a live leaderboard of 100,000 scores by appending each new score and then sorting the whole list again. Scores arrive every second. What is the best review comment?

**A.** Fine, since sorting is fast on modern computers
**B.** Use a heap or balanced BST: O(log n) per insert
**C.** Sort only once a day at midnight instead
**D.** Store the scores as strings to sort faster

**Answer:** B

**Explanation:** Re-sorting costs O(n log n) per arrival. A balanced BST (or a heap for the top scores only) updates in O(log n).

**Why the other options are wrong:**
- **A.** Repeated full sorts waste huge amounts of work.
- **C.** The leaderboard must be live.
- **D.** String sorting is slower and orders numbers wrongly.

---
#### B-DS-061
- **Course:** Data Structures
- **Topic:** Binary trees
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** What is the maximum number of nodes in a binary tree of height 3, counting height in edges?

**A.** 8
**B.** 7
**C.** 16
**D.** 15

**Answer:** D

**Explanation:** A full binary tree of height h has 2^(h+1) − 1 nodes: 2⁴ − 1 = 15.

**Why the other options are wrong:**
- **A.** 8 is the number of nodes on the last level only.
- **B.** That is the maximum for height 2.
- **C.** This forgets the minus 1.

---
#### B-DS-062
- **Course:** Data Structures
- **Topic:** Tree traversals
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A tree has root A. A's children are B (left) and C (right). B's children are D and E. C has a left child F. What is the postorder traversal?

**A.** D E B F C A
**B.** A B D E C F
**C.** D B E A F C
**D.** F C E D B A

**Answer:** A

**Explanation:** Postorder visits left, right, then root: D, E, B, then F, C, and A last.

**Why the other options are wrong:**
- **B.** That is preorder.
- **C.** That is inorder.
- **D.** That is reverse preorder.

---
#### B-DS-063
- **Course:** Data Structures
- **Topic:** Tree reconstruction
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** A binary tree has preorder A B D E C and inorder D B E A C. What is its postorder?

**A.** D B E C A
**B.** D E B C A
**C.** E D B C A
**D.** A C E D B

**Answer:** B

**Explanation:** Preorder starts with the root, A. In the inorder, D B E is to the left of A and C is to the right. Doing the same for the left part gives root B with children D and E. So postorder is D E B C A.

**Why the other options are wrong:**
- **A.** This is not left, right, root.
- **C.** D is the left child, so it comes before E.
- **D.** This is not a postorder.

---
#### B-DS-064
- **Course:** Data Structures
- **Topic:** BST search
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** The keys 50, 30, 70, 20, 40, 60, 80 and 45 are inserted into an empty BST in that order. How many nodes are visited when searching for 45, including 45 itself?

**A.** 2
**B.** 3
**C.** 5
**D.** 4

**Answer:** D

**Explanation:** The search path is 50 → 30 (go left) → 40 (go right) → 45. That is 4 nodes.

**Why the other options are wrong:**
- **A.** The search must go deeper than 30.
- **B.** 45 is below 40.
- **C.** The path stops at 45.

---
#### B-DS-065
- **Course:** Data Structures
- **Topic:** BST deletion
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A BST was built from 50, 30, 70, 20, 40, 60, 80. The root, 50, is deleted using the inorder successor rule. What is the new root?

**A.** 40
**B.** 70
**C.** 60
**D.** 30

**Answer:** C

**Explanation:** The inorder successor is the smallest key in the right subtree, which is 60. It replaces 50.

**Why the other options are wrong:**
- **A.** 40 is the inorder predecessor, used by the other rule.
- **B.** 70 is the right child, not the successor.
- **D.** 30 is in the left subtree.

---
#### B-DS-066
- **Course:** Data Structures
- **Topic:** BST operations
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Where is the smallest key in a BST, and what does finding it cost?

**A.** At the root, in O(1)
**B.** At the leftmost node, in O(h)
**C.** At the rightmost node, in O(h)
**D.** At any leaf, in O(n)

**Answer:** B

**Explanation:** Keep following left children until there are none. That walks the height h, which is O(log n) if the tree is balanced.

**Why the other options are wrong:**
- **A.** The root is not necessarily the smallest.
- **C.** The rightmost node holds the largest key.
- **D.** The location is known: the leftmost node.

---
#### B-DS-067
- **Course:** Data Structures
- **Topic:** Tree shapes
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** What is a complete binary tree?

**A.** Every node has either zero or exactly two children
**B.** Levels full except the last, filled from left
**C.** Every leaf is at a different depth
**D.** All keys follow BST order

**Answer:** B

**Explanation:** This shape lets heaps be stored in an array with no gaps.

**Why the other options are wrong:**
- **A.** That defines a full binary tree.
- **C.** That is not a standard definition.
- **D.** That is the BST property, not a shape.

---
#### B-DS-068
- **Course:** Data Structures
- **Topic:** Array based trees
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A complete binary tree is stored in an array starting at index 0. What are the indexes of the children of the node at index 4?

**A.** 8 and 9
**B.** 10 and 11
**C.** 9 and 10
**D.** 2 and 3

**Answer:** C

**Explanation:** The children are at 2i + 1 and 2i + 2: 9 and 10. The parent is at (i − 1) ÷ 2, rounded down.

**Why the other options are wrong:**
- **A.** Those formulas are for 1 based indexing.
- **B.** These are one place too far along.
- **D.** Those indexes are above it in the tree.

---
#### B-DS-069
- **Course:** Data Structures
- **Topic:** AVL rotations
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** The keys 10, 20 and 30 are inserted, in that order, into an empty AVL tree. What is the root after rebalancing?

**A.** 10
**B.** 30
**C.** 20
**D.** 15

**Answer:** C

**Explanation:** The tree leans right: 10 → 20 → 30. A single left rotation at 10 makes 20 the root, with children 10 and 30.

**Why the other options are wrong:**
- **A.** 10 is the unbalanced node that rotates down.
- **B.** 30 becomes the right child.
- **D.** 15 was never inserted.

---
#### B-DS-070
- **Course:** Data Structures
- **Topic:** AVL rotations
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** The keys 30, 10 and 20 are inserted, in that order, into an empty AVL tree. Which rebalancing is needed?

**A.** A single right rotation
**B.** A single left rotation
**C.** No rotation is needed at all here
**D.** A double (left right) rotation

**Answer:** D

**Explanation:** 20 sits in the right subtree of 30's left child, which is the left right case. Rotate left at 10, then right at 30, so 20 becomes the root.

**Why the other options are wrong:**
- **A.** A single right rotation leaves the tree unbalanced in this zig zag case.
- **B.** The imbalance is on the left side.
- **C.** The balance factor at 30 is 2.

---
#### B-DS-071
- **Course:** Data Structures
- **Topic:** Balanced trees
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Why use an AVL tree instead of a plain BST for user ID lookups, when IDs often arrive in increasing order?

**A.** AVL trees need much less memory than plain BSTs
**B.** AVL keeps height O(log n) for sorted input
**C.** AVL trees do not need comparisons
**D.** AVL trees store items in hash buckets

**Answer:** B

**Explanation:** Rotations keep the tree balanced. A plain BST fed sorted IDs becomes a chain with O(n) lookups.

**Why the other options are wrong:**
- **A.** AVL stores extra balance information.
- **C.** Comparisons still drive the search.
- **D.** AVL trees are not hash tables.

---
#### B-DS-072
- **Course:** Data Structures
- **Topic:** Balanced trees
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A dictionary app does millions of lookups per day but adds new words only rarely. Which tree fits best?

**A.** An AVL tree, for faster lookups
**B.** A plain BST with no balancing
**C.** A linked list sorted alphabetically
**D.** A stack of words

**Answer:** A

**Explanation:** AVL trees are more tightly balanced than red black trees, so lookups are slightly faster. Their extra rebalancing cost matters little when inserts are rare.

**Why the other options are wrong:**
- **B.** A plain BST may degrade to O(n).
- **C.** Searching a list is O(n).
- **D.** A stack gives access only to the top.

---
#### B-DS-073
- **Course:** Data Structures
- **Topic:** B-trees
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Why do databases and file systems use B-trees instead of binary search trees for indexes?

**A.** B-trees never need to split or merge any nodes
**B.** Wide nodes match disk blocks, cutting reads
**C.** B-trees store keys in random order
**D.** B-trees work only in RAM

**Answer:** B

**Explanation:** Each B-tree node holds many keys and fits a disk block. The tree is short, so a lookup touches only a few blocks.

**Why the other options are wrong:**
- **A.** Nodes split when they overflow.
- **C.** Keys are kept sorted.
- **D.** B-trees are designed for disk.

---
#### B-DS-074
- **Course:** Data Structures
- **Topic:** B-trees
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** In a B-tree where each node holds at most 3 keys, a 4th key is inserted into a full leaf. What happens?

**A.** The key is rejected
**B.** The leaf splits and the middle key moves up
**C.** The tree is rebuilt from scratch
**D.** The new key is placed in a linked overflow list

**Answer:** B

**Explanation:** Splitting keeps every node within its limit. Pushing the middle key up may split parents too, which is how the tree grows taller.

**Why the other options are wrong:**
- **A.** Insertion always succeeds.
- **C.** Only a local split is needed.
- **D.** B-trees do not use overflow chains.

---
#### B-DS-075
- **Course:** Data Structures
- **Topic:** M-way trees
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** In an M-way search tree of order 5, what is the maximum number of keys and children per node?

**A.** 5 keys, 5 children
**B.** 4 keys, 5 children
**C.** 5 keys, 6 children
**D.** 4 keys, 4 children

**Answer:** B

**Explanation:** Order m allows up to m children and m − 1 keys separating them.

**Why the other options are wrong:**
- **A.** The number of keys is one less than the number of children.
- **C.** That would be order 6.
- **D.** 4 keys need 5 children.

---
#### B-DS-076
- **Course:** Data Structures
- **Topic:** B-tree height
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A B-tree index stores 1 million keys, with about 100 keys per node. About how many levels does it have?

**A.** About 3
**B.** About 7
**C.** About 20
**D.** About 100

**Answer:** A

**Explanation:** Each level multiplies capacity by about 100: 100³ = 10⁶. So about 3 levels, meaning around 3 disk reads per lookup.

**Why the other options are wrong:**
- **B.** This is far too many.
- **C.** About 20 is the height of a balanced binary tree.
- **D.** This confuses keys per node with levels.

---
#### B-DS-077
- **Course:** Data Structures
- **Topic:** Expression trees
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** An expression tree represents (3 + 4) × 5. What do its postorder traversal and its value give?

**A.** 3 4 + 5 ×, value 35
**B.** × + 3 4 5, value 35
**C.** 3 + 4 × 5, value 23
**D.** 3 4 5 × +, value 23

**Answer:** A

**Explanation:** Postorder of the tree gives postfix: 3 4 + 5 ×. The value is 7 × 5 = 35.

**Why the other options are wrong:**
- **B.** That is preorder (prefix).
- **C.** That is inorder without the brackets.
- **D.** That is a different tree, 3 + (4 × 5).

---
#### B-DS-078
- **Course:** Data Structures
- **Topic:** Tree properties
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A tree has 50 nodes. How many edges does it have?

**A.** 50
**B.** 49
**C.** 51
**D.** 100

**Answer:** B

**Explanation:** Every node except the root has exactly one edge to its parent, so there are n − 1 edges.

**Why the other options are wrong:**
- **A.** The root has no parent edge.
- **C.** Adding an edge would form a cycle.
- **D.** That counts every edge twice.

---
#### B-DS-079
- **Course:** Data Structures
- **Topic:** Choosing a structure
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A contact app must show, in alphabetical order, all names that start with "Mu" as the user types. Which structure suits it better?

**A.** A hash table of names
**B.** A balanced BST
**C.** An unsorted array of names
**D.** A queue of names

**Answer:** B

**Explanation:** A sorted structure finds the first name starting with "Mu" in O(log n), then walks forward in order. A hash table has no order to walk.

**Why the other options are wrong:**
- **A.** Hash tables cannot do prefix or range scans efficiently.
- **C.** Every keystroke would need a full scan.
- **D.** A queue supports no searching.

---
#### B-DS-080
- **Course:** Data Structures
- **Topic:** Reviewing AI generated code
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** code reading and debugging
- **Difficulty:** hard

**Question:** An AI assistant wrote this BST delete function. Tests show that whole groups of records vanish after some deletes. What is the bug?

```python
def delete(node, key):
    if node is None:
        return None
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    else:
        if node.left is None:
            return node.right
        return node.left
    return node
```

**A.** The comparisons should use == instead of <
**B.** Two child nodes lose their right subtree
**C.** Deleting a leaf node causes a crash
**D.** The function never returns a value

**Answer:** B

**Explanation:** When both children exist, the code returns the left child and drops the whole right subtree. It should replace the node's key with its inorder successor, then delete the successor.

**Why the other options are wrong:**
- **A.** The < and > comparisons are correct for navigating the tree.
- **C.** A leaf returns None safely.
- **D.** It returns a node on every path.

---
#### B-DS-081
- **Course:** Data Structures
- **Topic:** Heaps
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A min heap is stored as [1, 3, 2, 7, 4, 5]. After removing the minimum, what is the array?

**A.** [2, 3, 5, 7, 4]
**B.** [3, 2, 5, 7, 4]
**C.** [2, 3, 4, 5, 7]
**D.** [5, 3, 2, 7, 4]

**Answer:** A

**Explanation:** Move the last item, 5, to the root, giving [5, 3, 2, 7, 4]. Sift it down: its smaller child is 2, so swap. Result: [2, 3, 5, 7, 4].

**Why the other options are wrong:**
- **B.** The root must be the smaller child, 2.
- **C.** A heap is not fully sorted.
- **D.** This forgets to sift down.

---
#### B-DS-082
- **Course:** Data Structures
- **Topic:** Heapify
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** [4, 10, 3, 5, 1] is turned into a min heap using bottom up heapify. What is the result?

**A.** [1, 3, 4, 5, 10]
**B.** [1, 4, 3, 5, 10]
**C.** [1, 10, 3, 5, 4]
**D.** [3, 4, 1, 5, 10]

**Answer:** B

**Explanation:** At index 1, 10 swaps with its smaller child 1: [4, 1, 3, 5, 10]. At index 0, 4 swaps with 1: [1, 4, 3, 5, 10]. Now 4 is smaller than its children 5 and 10, so it stops.

**Why the other options are wrong:**
- **A.** Heapify does not fully sort.
- **C.** 10 must sink below its children.
- **D.** The root must be the minimum.

---
#### B-DS-083
- **Course:** Data Structures
- **Topic:** Heap property
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Which array is a valid max heap?

**A.** [9, 7, 8, 3, 5, 6]
**B.** [9, 8, 7, 9, 1, 2]
**C.** [5, 9, 8, 3, 2, 1]
**D.** [9, 3, 8, 7, 2, 1]

**Answer:** A

**Explanation:** Each parent is at least as large as its children: 9 ≥ 7 and 8; 7 ≥ 3 and 5; 8 ≥ 6.

**Why the other options are wrong:**
- **B.** The 9 at index 3 is larger than its parent 8.
- **C.** The root 5 is smaller than its child 9.
- **D.** 3 is smaller than its child 7.

---
#### B-DS-084
- **Course:** Data Structures
- **Topic:** Heaps
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** How long does it take to find the largest value in a min heap of n items?

**A.** O(1)
**B.** O(log n)
**C.** O(n)
**D.** O(n log n)

**Answer:** C

**Explanation:** A min heap orders only parents above children. The maximum is one of the leaves, about n ÷ 2 of them, so they must be scanned.

**Why the other options are wrong:**
- **A.** Only the minimum is at a known place.
- **B.** No path leads directly to the maximum.
- **D.** A single scan is enough.

---
#### B-DS-085
- **Course:** Data Structures
- **Topic:** Graph basics
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** An undirected graph has 7 edges. What is the sum of the degrees of all its vertices?

**A.** 7
**B.** 14
**C.** 21
**D.** 49

**Answer:** B

**Explanation:** Each edge adds 1 to the degree of both its endpoints, so the sum of degrees is 2E = 14.

**Why the other options are wrong:**
- **A.** Each edge counts twice.
- **C.** The factor is 2, not 3.
- **D.** This squares the edge count.

---
#### B-DS-086
- **Course:** Data Structures
- **Topic:** Depth first search
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A directed graph has edges A→B, A→C, B→D, B→E, C→F and E→F. Visiting neighbours in alphabetical order, what is the DFS order from A?

**A.** A B C D E F
**B.** A B D E F C
**C.** A C F B E D
**D.** A B D F E C

**Answer:** B

**Explanation:** A → B → D (dead end) → back to B → E → F → back to A → C (F already visited). The order is A B D E F C.

**Why the other options are wrong:**
- **A.** This is the BFS order.
- **C.** This picks neighbours in reverse alphabetical order.
- **D.** F is reached through E, after E.

---
#### B-DS-087
- **Course:** Data Structures
- **Topic:** Cycle detection
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** During DFS on an undirected graph, how is a cycle detected?

**A.** Seeing a visited vertex that is not the parent
**B.** By reaching a vertex with degree 1
**C.** By the DFS finishing in under n steps
**D.** By finding two different vertices with the same label

**Answer:** A

**Explanation:** Coming back to the parent is just the edge you arrived on. Reaching any other visited vertex means another path exists, which forms a cycle.

**Why the other options are wrong:**
- **B.** Degree 1 vertices are leaves.
- **C.** Step counts do not show cycles.
- **D.** Labels are irrelevant.

---
#### B-DS-088
- **Course:** Data Structures
- **Topic:** Connected components
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A graph has vertices 1 to 7 and edges 1–2, 2–3 and 4–5. How many connected components does it have?

**A.** 2
**B.** 3
**C.** 4
**D.** 5

**Answer:** C

**Explanation:** The components are {1, 2, 3}, {4, 5}, {6} and {7}. Isolated vertices count as components.

**Why the other options are wrong:**
- **A.** Vertices 6 and 7 are separate components.
- **B.** Both 6 and 7 count, not just one of them.
- **D.** 1, 2 and 3 form a single component.

---
#### B-DS-089
- **Course:** Data Structures
- **Topic:** Bipartite graphs
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Students must be split into two teams so that no two rivals are on the same team. BFS two colouring of the rivalry graph finds a triangle, where three students are all rivals of each other. What does this mean?

**A.** The split is possible with two teams
**B.** No valid split into two teams exists
**C.** The graph has no edges
**D.** The graph is a tree

**Answer:** B

**Explanation:** A graph can be split this way (bipartite) only if it has no odd length cycle. A triangle is a cycle of length 3, so two colours cannot work.

**Why the other options are wrong:**
- **A.** An odd cycle rules out two colours.
- **C.** The triangle has three edges.
- **D.** Trees have no cycles at all.

---
#### B-DS-090
- **Course:** Data Structures
- **Topic:** Topological sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Kahn's algorithm for topological sorting starts with which vertices?

**A.** Those with the highest out degree
**B.** Those with in degree 0
**C.** Those that appear last in the input
**D.** Those that are leaves of a BFS tree

**Answer:** B

**Explanation:** Vertices with no prerequisites (in degree 0) can come first. As they are removed, other vertices' in degrees drop to 0 in turn.

**Why the other options are wrong:**
- **A.** Out degree does not decide the order.
- **C.** Input order is irrelevant.
- **D.** BFS trees are not used.

---
#### B-DS-091
- **Course:** Data Structures
- **Topic:** Topological sort
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A course planner's topological sort fails: some courses never reach in degree 0. What does this show?

**A.** The prerequisite graph has a cycle
**B.** The graph has too many vertices
**C.** The courses are listed alphabetically
**D.** Some course has no prerequisites

**Answer:** A

**Explanation:** If course X needs Y and Y needs X, neither can go first. A topological order exists only for graphs without cycles (DAGs).

**Why the other options are wrong:**
- **B.** Size does not block sorting.
- **C.** Names do not matter.
- **D.** Courses with no prerequisites are where the sort starts.

---
#### B-DS-092
- **Course:** Data Structures
- **Topic:** Shortest paths
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A delivery app uses BFS on a road map where roads have very different lengths. It returns routes with few roads, but not the shortest distance. Why?

**A.** BFS minimises edges, not total length
**B.** BFS works only on trees
**C.** BFS cannot handle more than 100 roads
**D.** BFS always explores roads in random order

**Answer:** A

**Explanation:** BFS treats every edge as one step. For weighted roads, use Dijkstra's algorithm.

**Why the other options are wrong:**
- **B.** BFS works on any graph.
- **C.** There is no such limit.
- **D.** BFS explores level by level.

---
#### B-DS-093
- **Course:** Data Structures
- **Topic:** Garbage collection
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Object A references B, and B references A. No other code references either of them. Why does pure reference counting fail to free them?

**A.** Each still has a count of 1 from the other
**B.** Reference counting never frees any memory
**C.** Reference cycles are freed twice by mistake
**D.** Their counts become negative

**Answer:** A

**Explanation:** The cycle keeps both counts above zero even though nothing can reach them. Tracing collectors, such as mark and sweep, handle cycles.

**Why the other options are wrong:**
- **B.** It frees objects whose count drops to zero.
- **C.** Nothing is freed here at all.
- **D.** Counts never go below zero.

---
#### B-DS-094
- **Course:** Data Structures
- **Topic:** Garbage collection
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** The program's root references A. A references B, B references C, D references E, and E references D. Which objects does a mark and sweep collector free?

**A.** None
**B.** A, B and C
**C.** D and E
**D.** All five objects

**Answer:** C

**Explanation:** Marking starts from the roots: A, B and C are reachable and stay. D and E reference each other, but cannot be reached, so they are swept.

**Why the other options are wrong:**
- **A.** D and E are unreachable garbage.
- **B.** These are reachable from the root.
- **D.** A, B and C are still in use.

---
#### B-DS-095
- **Course:** Data Structures
- **Topic:** Dangling pointers
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What is wrong with this code?

```cpp
int* p = new int(5);
delete p;
cout << *p;
```

**A.** Nothing; it prints 5
**B.** p is used after its memory is freed
**C.** delete should come after the print, so it leaks
**D.** new int(5) creates an array of 5 ints

**Answer:** B

**Explanation:** After delete, p still holds the old address, but the memory is no longer valid. Reading it is undefined behaviour. Set p to nullptr after deleting.

**Why the other options are wrong:**
- **A.** It may print 5 by luck, but it is still a bug.
- **C.** The real issue is the use after free.
- **D.** new int(5) creates one int with the value 5.

---
#### B-DS-096
- **Course:** Data Structures
- **Topic:** Hashing
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A table of size 7 uses h(k) = k mod 7 with quadratic probing (h + i²). The keys 10, 17 and 24 are inserted in that order. Where does 24 go?

**A.** Index 3
**B.** Index 4
**C.** Index 5
**D.** Index 0

**Answer:** D

**Explanation:** 10 goes to 3. 17 hits 3, then tries 3 + 1 = 4. 24 hits 3, then 4 (taken), then 3 + 4 = 7 mod 7 = 0.

**Why the other options are wrong:**
- **A.** 3 holds 10.
- **B.** 4 holds 17.
- **C.** Quadratic probing jumps by 1, 4, 9 and so on, so it skips 5.

---
#### B-DS-097
- **Course:** Data Structures
- **Topic:** Hashing
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A hash table stores student names using only the first letter of each name as the hash, with 26 buckets. Lookups have become very slow. Why?

**A.** The keys cluster into a few buckets
**B.** The table has too many buckets
**C.** The names are too short to hash
**D.** Hash tables cannot store string keys at all

**Answer:** A

**Explanation:** Many names start with the same letters (M, A and S, for example), so a few buckets get long chains and search drifts towards O(n). Use a hash over the whole string.

**Why the other options are wrong:**
- **B.** 26 buckets is too few, not too many.
- **C.** The length of a name is fine.
- **D.** Strings hash well with a good function.

---
#### B-DS-098
- **Course:** Data Structures
- **Topic:** Hashing
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A table using open addressing becomes slow as it fills up. Which action restores fast operations?

**A.** Rehash all keys into a larger table
**B.** Delete half of the stored keys at random
**C.** Sort the table in place
**D.** Switch the keys to floating point

**Answer:** A

**Explanation:** Rehashing into a bigger table lowers the load factor, so probe sequences become short again.

**Why the other options are wrong:**
- **B.** Deleting real data is not acceptable.
- **C.** Sorting breaks hash positions.
- **D.** The key type is not the problem.

---
#### B-DS-099
- **Course:** Data Structures
- **Topic:** Choosing a structure
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** A payment system must check whether a CNIC is on a blocked list of 10 million entries, thousands of times per second. Order does not matter. Which structure fits best?

**A.** A sorted linked list
**B.** A hash set
**C.** An unsorted array
**D.** A stack

**Answer:** B

**Explanation:** A hash set answers "is this item present?" in O(1) on average, which is exactly what is needed.

**Why the other options are wrong:**
- **A.** A sorted linked list still needs an O(n) walk.
- **C.** Each check would be a full scan.
- **D.** A stack only gives access to its top.

---
#### B-DS-100
- **Course:** Data Structures
- **Topic:** Judging AI generated code
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** An AI assistant wrote: blocked = [list of 1,000,000 IDs], then uses "if user_id in blocked" for 10,000 requests per second. The server is overloaded. What is the best fix?

**A.** Add more CPU cores to the server
**B.** Convert blocked to a set
**C.** Sort the list again before every check
**D.** Check only the first 1,000 IDs

**Answer:** B

**Explanation:** x in list scans up to n items each time. A set uses hashing, so each check is O(1) on average.

**Why the other options are wrong:**
- **A.** Hardware cannot fix an O(n) check at this rate.
- **C.** Sorting each time is even slower.
- **D.** Skipping most of the list misses blocked users.

---

# END OF FILE
