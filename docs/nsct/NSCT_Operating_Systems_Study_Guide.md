# NSCT Operating Systems: Complete Preparation Guide

A simple-language study guide for the HEC NSCT test. Every topic has: **big idea → key concepts → real-life analogy → worked examples → exam tips**. A master formula and fact sheet is at the end.

## Course Map

| # | Topic |
|---|-------|
| 1 | Deadlocks |
| 2 | OS basics and system calls |
| 3 | Processes and states |
| 4 | Threads |
| 5 | CPU scheduling |
| 6 | Synchronisation and semaphores |
| 7 | Memory management and paging |
| 8 | Virtual memory and page replacement |
| 9 | File systems |
| 10 | Disk scheduling |
| 11 | Protection and virtual machines |

> **Study tip:** Topics 3, 4, 5, 6 and 1 are one story: *processes and threads compete for the CPU (5), must cooperate safely (6), and can get stuck forever (1).* Topics 7 and 8 are another story: *how memory is shared.* Topics 9 and 10 cover storage. Topic 11 covers safety.

---

# 1. Deadlocks

## 1.1 The Big Idea
A **deadlock** is a situation where a group of processes are all **waiting for each other**, and so **none of them can ever proceed**.

The key word is *each other*. Every process in the group is blocked, and the only thing that could wake it up (a resource being released, a message arriving) has to come from **another blocked process in the same group**. Since nobody in the group can run, that event never happens. The processes do not crash and do not use the CPU. They simply wait, forever.

> **How to study this chapter:** the NSCT asks two kinds of deadlock questions. (1) Concept questions: name the condition, pick the strategy, tell deadlock from starvation. (2) Calculation questions: Need matrix, Available vector, safe sequence, resource request, detection. For every table in this chapter, cover the answer and work it out on paper first.

### Real-life analogy: The narrow bridge
Two cars meet in the middle of a one-lane bridge, facing each other. Car A needs Car B to reverse. Car B needs Car A to reverse. Neither will move. Both wait forever. That's a deadlock.

### Another analogy: Four-way traffic gridlock
Four cars enter a crossroads from four sides. Each blocks the next car's path. Nobody can move.

### In OS terms
- Process P1 holds **Printer** and wants **Scanner**.
- Process P2 holds **Scanner** and wants **Printer**.
- Both wait forever.

```
P1: lock(printer);  lock(scanner);   // waits for scanner
P2: lock(scanner);  lock(printer);   // waits for printer
```

### Worked example: how the timing creates the deadlock
The code above does not deadlock every time. It deadlocks only when the steps interleave in a bad order. Trace one bad interleaving:

| Step | P1 does | P2 does | Printer held by | Scanner held by |
|------|---------|---------|-----------------|-----------------|
| 1 | lock(printer) succeeds | | P1 | free |
| 2 | | lock(scanner) succeeds | P1 | P2 |
| 3 | lock(scanner): blocks | | P1 | P2 |
| 4 | | lock(printer): blocks | P1 | P2 |

After step 4 both are blocked, and each holds exactly what the other needs. If instead P1 had run both of its locks before P2 started, P1 would finish, release both, and P2 would then run normally. This is why deadlock bugs are hard to find in testing: the program may work a thousand times and then hang once.

The same bug in real C code with POSIX threads (C, labelled because the chapter's other code is pseudocode):

```c
pthread_mutex_t printer, scanner;

void *job1(void *arg) {
    pthread_mutex_lock(&printer);
    pthread_mutex_lock(&scanner);   /* may wait here forever */
    /* print and scan */
    pthread_mutex_unlock(&scanner);
    pthread_mutex_unlock(&printer);
    return NULL;
}

void *job2(void *arg) {
    pthread_mutex_lock(&scanner);
    pthread_mutex_lock(&printer);   /* may wait here forever */
    /* scan and print */
    pthread_mutex_unlock(&printer);
    pthread_mutex_unlock(&scanner);
    return NULL;
}
```
The fix is to make `job2` lock `printer` first and `scanner` second, the same order as `job1`. Section 1.5 explains why this works.

## 1.2 Resource Usage Cycle
A process uses a resource in 3 steps: **Request → Use → Release**. Deadlock happens when a process requests and never gets it because someone else holds it forever.

Resources can be:
- **Reusable** (printer, memory, files, CPU): used and then released.
- **Consumable** (messages, signals, interrupts): created and destroyed.

### Why does the difference matter?
A reusable resource comes back after use, so the question is always "who holds it now and will they release it?". A consumable resource is created by one process and destroyed when another receives it. Deadlock with consumable resources looks like this: P1 waits to receive a message from P2 before it sends one, and P2 waits to receive a message from P1 before it sends one. Nobody holds anything, yet both wait forever. Most exam questions use reusable resources.

### Analogy: library book vs. letter
A library book (reusable) is borrowed, read and returned for the next reader. A letter (consumable) is written once, read once, and is then used up. You cannot "return" a letter to the pool.

## 1.3 The Four Necessary Conditions (Coffman Conditions)
A deadlock can happen **only if ALL FOUR hold at the same time**. (Remember: **M.H.N.C.**, "My Home Needs Cleaning".)

| Condition | Meaning | Analogy |
|-----------|---------|---------|
| **M**utual Exclusion | A resource can be used by only one process at a time | Only one person can use a toilet cubicle at a time |
| **H**old and Wait | A process holds one resource while waiting for another | You hold your plate and wait for the spoon |
| **N**o Preemption | A resource can't be forcibly taken away; the holder must release it | You can't snatch food off someone's plate |
| **C**ircular Wait | P1 waits for P2, P2 waits for P3, ... Pn waits for P1 | Four friends, each waiting for the next to pass the salt |

> **Exam tip:** If a question asks "which condition is NOT necessary for deadlock?", watch for options like "starvation" or "preemption" (preemption is *absence* of no-preemption).

### Why must all four hold?
Think of the four conditions as four links in a chain. Remove any one link and the chain breaks:
- If a resource is sharable (no mutual exclusion), nobody ever waits for it.
- If no process holds something while waiting (no hold and wait), a waiting process blocks nobody else.
- If the OS can take a resource back (preemption), it can break any wait by taking the resource from one process and giving it to another.
- If there is no circle of waits, the waiting chain must end at some process that is *not* waiting. That process finishes, releases its resources, and the chain unwinds.

This "remove one link" idea is exactly what **deadlock prevention** (Section 1.5, Strategy A) does.

### Worked example: spotting the conditions in a scenario
Scenario: two students in a lab share one stapler and one hole punch. Student X picks up the stapler and waits for the hole punch. Student Y picks up the hole punch and waits for the stapler. Neither will put down what they have, and the lab assistant never takes things from students.

| Condition | Present? | Evidence in the scenario |
|-----------|----------|--------------------------|
| Mutual exclusion | Yes | Only one student can use the stapler at a time |
| Hold and wait | Yes | Each holds one tool while waiting for the other |
| No preemption | Yes | The assistant never takes a tool away |
| Circular wait | Yes | X waits for Y, Y waits for X |

All four hold, so the two students are deadlocked. If the assistant were allowed to take the stapler from Y (preemption), the deadlock could be broken.

## 1.4 Resource Allocation Graph (RAG)
A picture of who holds and who wants what.

- **Circles** = processes (P1, P2...)
- **Rectangles** = resource types (dots inside = instances)
- **Request edge:** P → R (process wants resource)
- **Assignment edge:** R → P (resource given to process)

Rules:
- **No cycle → No deadlock.**
- **Cycle with one instance per resource → Deadlock.**
- **Cycle with multiple instances → Possible deadlock (not certain).**

### Memory trick for edge direction
Read an arrow as "is waiting for" or "belongs to". **P → R**: the process *is waiting for* the resource. **R → P**: the resource *belongs to* the process. The arrow always points from the one who is "needy" to the one who "has it": a process needs a resource, and an assigned resource "points at" its owner.

### Why is a cycle enough with single instances, but not with several?
With one instance per resource, every resource in the cycle is held by the process before it and wanted by the process after it. There is no spare copy anywhere, so nobody in the loop can ever get what it wants.

With several instances, a process *outside* the cycle may hold one of the instances. If that outside process is not waiting for anything, it finishes, releases its instance, and a process inside the cycle can continue. The loop breaks by itself.

### Worked example 1: single instances (deadlock)
Each resource has one instance.
- P1 holds R1 and requests R2.
- P2 holds R2 and requests R3.
- P3 holds R3 and requests R1.

Follow the arrows: P1 → R2 → P2 → R3 → P3 → R1 → P1. We are back at P1, so there is a cycle. All resources have one instance, so **P1, P2 and P3 are deadlocked**.

If a fourth process P4 holds nothing and requests R2, it is also stuck (R2 will never be released), but it is **not part of the cycle**, because no arrow leads back to P4.

### Worked example 2: multiple instances (cycle, but no deadlock)
R1 has 2 instances and R2 has 2 instances.
- P1 holds one R1 and requests R2.
- P2 holds one R2 and requests R1.
- P3 holds the other R1 and requests nothing.
- P4 holds the other R2 and requests nothing.

There is a cycle P1 → R2 → P2 → R1 → P1. But P3 and P4 are not waiting:
1. P3 finishes and releases its R1. P2 takes it and can run.
2. P4 finishes and releases its R2. P1 takes it and can run.
3. P1 and P2 finish.

**No deadlock**, even though the graph has a cycle.

## 1.5 Handling Deadlocks: Four Strategies

| Strategy | Idea in one line | When it acts |
|----------|------------------|--------------|
| Prevention | Design the rules so one Coffman condition can never hold | Before anything runs |
| Avoidance | Check each request and grant it only if the system stays safe | At every request |
| Detection and recovery | Let deadlocks happen, find them, then fix them | After the deadlock forms |
| Ignore (ostrich) | Do nothing and let users restart things | Never |

**Analogy: traffic.** Prevention is building one-way streets so cars can never meet head-on. Avoidance is a traffic officer who lets a car into the junction only if it is sure the car can get out. Detection is a traffic camera that spots a jam and sends a tow truck. Ignoring is hoping jams are rare enough not to matter.

### Strategy A: Deadlock Prevention (break one of the 4 conditions)
| Break this | How | Downside |
|------------|-----|----------|
| Mutual exclusion | Make resources sharable (e.g., read-only files) | Not possible for printers etc. |
| Hold and wait | Request **all** resources at once before starting, or release everything before asking again | Low utilisation, starvation |
| No preemption | If a process can't get a resource, it releases what it holds; or OS takes resources away | Hard for printers; fine for CPU/memory |
| Circular wait | Give each resource a number; processes must request in **increasing order** | Programmers must follow strict order |

**Analogy for resource ordering:** In a library, rule: "Always take the book first, then the laptop." Nobody can ever hold the laptop while waiting for a book, so no circle forms.

#### Why does increasing order make a circle impossible?
Suppose there were a circle P1 → P2 → ... → Pn → P1, where each Pi holds a resource and waits for one held by the next process. Under the ordering rule, each process only waits for a resource with a **higher number** than anything it holds. So going round the circle the numbers keep going up: r1 < r2 < ... < rn < r1. A number cannot be smaller than itself, so the circle cannot exist.

#### Worked example: following the ordering rule
Resources are numbered tape = 1, disk = 5, printer = 12. A process holds the **disk** and now needs the **tape** and the **printer**.
- Asking for the printer (12) now is allowed, since 12 > 5.
- Asking for the tape (1) now is **not** allowed, since 1 < 5.
- So the process must release the disk, then request tape (1), disk (5) and printer (12) in that order.

The same rule fixes the C code in Section 1.1: give `printer` the lower number, and make both jobs lock `printer` before `scanner`.

#### Why does preemption suit the CPU and memory but not a printer?
Taking a resource away only works if its state can be saved and restored later. CPU registers and memory pages can be saved and given back (this happens at every context switch and page-out). A printer's "state" is the paper already printed; taking it away halfway would mix two jobs' pages.

#### Worked example: the cost of "request everything at the start"
A job runs for 2 hours and uses the printer only in its last minute. Under the hold-and-wait rule it must grab the printer at the start, so the printer sits **reserved but idle for about 2 hours**. Deadlock is prevented, but utilisation is poor, and a job that needs many popular resources may wait a very long time to get them all at once (starvation).

### Strategy B: Deadlock Avoidance (be careful before granting)
The OS knows the **maximum** each process may need and only grants a request if the system stays in a **safe state**.

- **Safe state:** there exists an order (a *safe sequence*) in which all processes can finish.
- **Unsafe state:** no such order is guaranteed. It *may* lead to deadlock (not always).
- **Deadlock state** ⊂ **Unsafe state**. Safe → never deadlock.

```
+------------------------------------------+
|  All states                              |
|   +-----------+   +--------------------+ |
|   |   Safe    |   |  Unsafe            | |
|   |           |   |    +------------+  | |
|   |           |   |    |  Deadlock  |  | |
|   +-----------+   |    +------------+  | |
|                   +--------------------+ |
+------------------------------------------+
```

**Analogy: The careful banker.** A banker only gives a loan if, after giving it, he can still satisfy everyone's maximum requirement in *some* order. That's why it's called **Banker's Algorithm**.

#### Why can an unsafe state still end well?
Banker's assumes the **worst case**: every process may ask for its full Max before releasing anything. Real processes often finish or release resources early. So an unsafe state is a warning that deadlock *could* happen, not a promise that it will.

#### Banker's Algorithm: Data structures
For *n* processes and *m* resource types:
- **Available[m]:** free instances now.
- **Max[n][m]:** maximum demand of each process.
- **Allocation[n][m]:** currently held.
- **Need[n][m] = Max − Allocation.**

Two formulas you will use in almost every question:
- **Need = Max − Allocation** (row by row, type by type).
- **Available = Total − (sum of each column of Allocation).**

#### Safety algorithm (steps)
1. Work = Available; Finish[i] = false for all.
2. Find a process i with Finish[i] = false and **Need[i] ≤ Work**.
3. If found: Work = Work + Allocation[i]; Finish[i] = true; repeat step 2.
4. If all Finish = true → **safe**. Otherwise **unsafe**.

**Why add Allocation, not Need?** When a process finishes, it gives back **everything it holds**. At that moment it holds its full Max (Allocation + Need), but Need was only borrowed from Work a moment ago, so the net gain to Work is exactly its old Allocation.

**Cost:** each pass checks up to n processes with m comparisons each (m × n), and up to n passes may be needed, so the safety algorithm is **O(m × n²)**.

#### Worked Example (very common in exams)
Total resources: A=10, B=5, C=7.

| Process | Allocation (A B C) | Max (A B C) | Need = Max − Alloc |
|---------|-----------|-----|------|
| P0 | 0 1 0 | 7 5 3 | 7 4 3 |
| P1 | 2 0 0 | 3 2 2 | 1 2 2 |
| P2 | 3 0 2 | 9 0 2 | 6 0 0 |
| P3 | 2 1 1 | 2 2 2 | 0 1 1 |
| P4 | 0 0 2 | 4 3 3 | 4 3 1 |

Available = Total − sum of Allocation = (10,5,7) − (7,2,5) = **(3, 3, 2)**.

Find a safe sequence:
1. Work = (3,3,2). P1 need (1,2,2) ≤ work ✔ → Work = (3,3,2)+(2,0,0) = **(5,3,2)**
2. P3 need (0,1,1) ≤ (5,3,2) ✔ → Work = (5,3,2)+(2,1,1) = **(7,4,3)**
3. P4 need (4,3,1) ≤ (7,4,3) ✔ → Work = (7,4,3)+(0,0,2) = **(7,4,5)**
4. P0 need (7,4,3) ≤ (7,4,5) ✔ → Work = (7,4,5)+(0,1,0) = **(7,5,5)**
5. P2 need (6,0,0) ≤ (7,5,5) ✔ → Work = (7,5,5)+(3,0,2) = **(10,5,7)**

**Safe sequence: <P1, P3, P4, P0, P2>** ✔ The system is safe.

Notes on this example:
- At the start, P0 (7,4,3), P2 (6,0,0) and P4 (4,3,1) do not fit (3,3,2); only P1 and P3 do. In an exam, first check which processes can go first. That alone often eliminates two or three options.
- A state can have **more than one** safe sequence. <P3, P1, P4, P0, P2> also works here. An MCQ asks "which of these is a safe sequence", so check each option step by step instead of hunting for "the" answer.
- At the end Work must equal the Total (10,5,7). If it does not, you made an arithmetic slip.

#### Worked example: one resource type
A system has **9** instances of one resource.

| Process | Allocation | Max | Need |
|---------|-----------|-----|------|
| P0 | 3 | 6 | 3 |
| P1 | 2 | 4 | 2 |
| P2 | 2 | 7 | 5 |

Available = 9 − (3 + 2 + 2) = **2**.

| Step | Process chosen | Need ≤ Work? | Work after it finishes |
|------|---------------|--------------|------------------------|
| 1 | P1 | 2 ≤ 2 ✔ | 2 + 2 = 4 |
| 2 | P0 | 3 ≤ 4 ✔ | 4 + 3 = 7 |
| 3 | P2 | 5 ≤ 7 ✔ | 7 + 2 = 9 |

Safe sequence **<P1, P0, P2>** (here it is the only one).

#### Resource-Request Algorithm
When Pi requests Request[i]:
1. If Request > Need → error (asked more than declared).
2. If Request > Available → wait.
3. Pretend to allocate: Available −= Request; Allocation += Request; Need −= Request.
4. Run the safety algorithm. Safe → grant. Unsafe → roll back and make the process wait.

**Why the order of the checks matters:** step 1 catches a process that broke its promise (its declared Max). Step 2 is the ordinary "not enough free right now". Step 4 is the clever part: even if the resources are free, giving them away could leave the system unable to finish everyone.

#### Worked example: a request that is granted
Use the big table above (Available = (3,3,2)). **P1 requests (1, 0, 2).**
1. Request (1,0,2) ≤ Need (1,2,2) ✔
2. Request (1,0,2) ≤ Available (3,3,2) ✔
3. Pretend: Available = (3,3,2) − (1,0,2) = **(2,3,0)**; P1 Allocation = (3,0,2); P1 Need = (0,2,0).
4. Safety check with Work = (2,3,0):
   - P1 (0,2,0) ✔ → Work = (2,3,0) + (3,0,2) = (5,3,2)
   - P3 (0,1,1) ✔ → (7,4,3)
   - P4 (4,3,1) ✔ → (7,4,5)
   - P0 (7,4,3) ✔ → (7,5,5)
   - P2 (6,0,0) ✔ → (10,5,7)

Safe, so the request is **granted**.

#### Worked example: a request that must wait although resources are free
Again from the original table (Available = (3,3,2)). **P4 requests (3, 3, 0).**
1. Request (3,3,0) ≤ Need (4,3,1) ✔
2. Request (3,3,0) ≤ Available (3,3,2) ✔
3. Pretend: Available = **(0,0,2)**; P4 Need = (1,0,1).
4. Safety check with Work = (0,0,2): P0 needs (7,4,3), P1 (1,2,2), P2 (6,0,0), P3 (0,1,1), P4 (1,0,1). Every one of them needs at least one A or one B, and Work has none. Nobody can finish.

Unsafe, so the OS rolls back and **P4 waits**, even though the resources were free.

#### Worked example: a request that is an error
In the single-resource table, P1 has Need = 2. If P1 asks for **3**, step 1 fails (3 > 2). The OS reports an error: P1 has asked for more than it declared. Neither Available nor safety is even checked.

#### Worked example: the minimum number of resources for no deadlock
Three processes share one resource type, and each may need up to **4** instances. How many instances guarantee no deadlock?

Think of the worst case: every process holds one less than it needs, 4 − 1 = 3 each. That uses 3 × 3 = 9 instances, and all three wait. Add **one more** instance and some process can reach 4, finish, and release everything.

**Minimum = n(k − 1) + 1 = 3 × 3 + 1 = 10.**

A related rule: if every process needs at least 1 instance and the **sum of all maximum needs is less than (total instances + number of processes)**, the system is deadlock-free. Example: 6 instances and 3 processes with maximums 2, 3 and 3. Sum = 8 < 6 + 3 = 9, so it is safe. In the worst case they hold 1 + 2 + 2 = 5, leaving 1 free for someone to finish. With maximums 3, 3 and 3 (sum 9) they could hold 2 + 2 + 2 = 6 and all wait.

#### The safety algorithm in code (Python, for practice)
```python
avail = [3, 3, 2]
alloc = [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]]
maxm  = [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]]
need  = [[m - a for m, a in zip(mr, ar)] for mr, ar in zip(maxm, alloc)]

work, finish, order = avail[:], [False] * 5, []
progress = True
while progress:
    progress = False
    for i in range(5):
        if not finish[i] and all(n <= w for n, w in zip(need[i], work)):
            work = [w + a for w, a in zip(work, alloc[i])]   # P_i returns what it holds
            finish[i] = True
            order.append(f"P{i}")
            progress = True
print(order, "safe" if all(finish) else "unsafe")
```
This version scans P0 to P4 in each pass, so it prints `['P1', 'P3', 'P4', 'P0', 'P2'] safe`, the same sequence as the hand trace. A version that restarts the scan from P0 after every finished process could print a different (also valid) safe sequence. That is another reason MCQs say "which of these is *a* safe sequence".

### Strategy C: Deadlock Detection and Recovery
Let deadlocks happen, then find and fix them.

**Detection:** Use a **wait-for graph** (RAG with resources removed) for single-instance resources. A cycle means deadlock. For multiple instances, use a detection algorithm similar to Banker's (using current Requests instead of Need).

#### Building a wait-for graph
Every pair "Pi → R" (Pi requests R) and "R → Pj" (R is held by Pj) collapses into one edge **Pi → Pj**: Pi waits for Pj.

Worked example: the wait-for graph has edges P1 → P2, P2 → P4, P4 → P3, P3 → P2, P5 → P1.
- Start at P2: P2 → P4 → P3 → P2. Back at P2, so **P2, P3, P4 form a cycle** and are deadlocked.
- P5 → P1 → P2 leads *into* the cycle, but nothing leads back to P1 or P5. They are stuck waiting, but they are not part of the cycle.

#### Worked example: the detection algorithm (multiple instances)
Same steps as the safety algorithm, with two changes: use **Request** (what each process is asking for right now) instead of Need, and a process holding nothing starts as finished. Processes left unfinished at the end are **deadlocked**.

Available = (0, 0, 0).

| Process | Allocation (A B C) | Request (A B C) |
|---------|--------------------|-----------------|
| P0 | 0 1 0 | 0 0 0 |
| P1 | 2 0 0 | 2 0 2 |
| P2 | 3 0 3 | 0 0 0 |
| P3 | 2 1 1 | 1 0 0 |
| P4 | 0 0 2 | 0 0 2 |

| Step | Process | Request ≤ Work? | Work after |
|------|---------|-----------------|------------|
| 1 | P0 | (0,0,0) ≤ (0,0,0) ✔ | (0,1,0) |
| 2 | P2 | (0,0,0) ✔ | (3,1,3) |
| 3 | P3 | (1,0,0) ✔ | (5,2,4) |
| 4 | P4 | (0,0,2) ✔ | (5,2,6) |
| 5 | P1 | (2,0,2) ✔ | (7,2,6) |

All finish: **no deadlock**.

Now suppose P2 asks for one more C, so P2's Request becomes (0,0,1). Work = (0,0,0): P0 finishes, Work = (0,1,0). Now P1 needs (2,0,2), P2 needs (0,0,1), P3 needs (1,0,0), P4 needs (0,0,2), and Work has no A and no C. Nobody else can finish, so **P1, P2, P3 and P4 are deadlocked**. One extra request turned a healthy state into a deadlock.

#### How often should detection run?
- **After every request that cannot be granted at once:** finds a deadlock the moment it forms (and the request that caused it), but adds CPU cost to many requests.
- **Periodically (say once an hour) or when CPU use drops:** cheaper, but deadlocked processes sit idle, holding resources, until the next check.

**Recovery:**
- **Process termination:** kill all deadlocked processes, or kill one at a time until the cycle breaks (choose by priority, progress made, resources held).
- **Resource preemption:** take a resource from a victim process, roll it back, and give the resource to another. Danger: **starvation** if the same victim is picked always.

#### Worked example: choosing a victim
Detection finds P2, P5 and P7 deadlocked, and aborting any one of them breaks the cycle.

| Process | Time run so far | Resources held |
|---------|-----------------|----------------|
| P2 | 2 hours | 6 |
| P5 | 3 minutes | 1 |
| P7 | 40 minutes | 2 |

Abort **P5**: it loses only 3 minutes of work. Aborting P2 would throw away 2 hours for no extra benefit. When killing one at a time, the OS must **rerun detection after each abort** to see whether the deadlock is gone.

To stop the same process being chosen again and again (starvation), add **the number of times it has already been rolled back** to its victim cost.

### Strategy D: Ignore It (the Ostrich Algorithm)
Pretend deadlocks never happen. Used by **UNIX and Windows** because deadlocks are rare and prevention is costly. Like an ostrich putting its head in the sand.

**Why is this reasonable?** Prevention restricts how every program requests resources, and avoidance needs every process to declare its maximum needs and adds a check to every request. On a general-purpose OS, where programs start and stop at any time with unknown needs, that cost is paid all day long to avoid an event that is rare. Users simply restart the hung program. Banker's suits systems with a **fixed set of tasks whose maximum needs are known**, such as some embedded controllers.

### Classic example: the dining philosophers
Five philosophers sit around a table with one fork between each pair (5 forks). To eat, a philosopher needs both the left and the right fork. If every philosopher picks up the **left fork first**, all five can hold one fork and wait for the right one: all four Coffman conditions hold, and they deadlock.

Two standard fixes:
- **One philosopher picks up the right fork first.** The waits can no longer join into a full circle. This breaks **circular wait** (it is resource ordering in disguise).
- **Allow at most 4 philosophers at the table.** With 5 forks and 4 diners, even if each diner holds one fork, one fork is still free, and it lies next to someone who already holds the other. That diner eats and releases two forks.

## 1.6 Deadlock vs Starvation
| Deadlock | Starvation |
|----------|------------|
| Processes wait for each other forever | One process waits for a very long time because others keep getting priority |
| Nobody progresses | Others progress |
| Circular dependency | Unfair scheduling |

### A third case: livelock
In a **livelock** the processes are *not* blocked. They keep reacting to each other, but no useful work gets done. Example: two threads each hold one lock, try the other lock, fail, release their own lock, wait the same fixed time and try again, in step, forever.

| | Deadlock | Livelock | Starvation |
|-|----------|----------|------------|
| Are the processes running? | No, blocked | Yes, busy | The victim waits; others run |
| Does anyone make progress? | No one in the group | No one in the group | Everyone except the victim |
| Usual fix | Prevention, avoidance, detection | Random back-off before retrying | Aging (raise priority over time) |

**Analogy:** two people meet in a corridor. Deadlock: both stand still, each waiting for the other to step aside. Livelock: both step left, then both step right, then both step left again, never getting past. Starvation: one person keeps letting everyone else go first and never gets through.

## 1.7 Common Mistakes to Avoid
1. **Calling every cycle a deadlock.** A cycle proves deadlock only when every resource in it has **one** instance. With several instances, check whether a process outside the cycle can finish.
2. **Adding Need instead of Allocation.** When a process finishes, Work grows by its **Allocation** (what it gives back), not by its Need or its Max.
3. **Subtracting the wrong way.** Need = Max − Allocation, not Allocation − Max. A negative Need means you swapped them.
4. **Forgetting to compute Available.** Many questions give Total, not Available. Available = Total − column sums of Allocation.
5. **Granting a request just because it fits Available.** Banker's must also run the safety check on the pretend state.
6. **Mixing up "wait" and "error".** Request > Need is an **error**. Request > Available is a **wait**. Unsafe after pretending is also a **wait**.
7. **Thinking unsafe means deadlocked.** Unsafe only means deadlock is *possible*. Deadlocked states are a subset of unsafe states.
8. **Confusing deadlock with starvation.** If other processes are making progress, it is starvation, not deadlock.
9. **Matching the wrong condition to a prevention rule.** "Request everything at the start" breaks hold and wait. "Number the resources" breaks circular wait. "Take resources away" breaks no preemption. "Make it sharable" breaks mutual exclusion.
10. **Expecting one unique safe sequence.** Several orders can be safe. Check each option step by step.
11. **Thinking unlock order matters.** The order in which locks are **taken** decides deadlock; the order in which they are released does not.

## 1.8 Check Yourself (answers below)
1. Numbering every resource and making processes request them in increasing order breaks which Coffman condition?
2. A process has Max = (6, 4, 2) and Allocation = (2, 4, 1). What is its Need?
3. Three processes share one resource type, and each may need up to 3 instances. What is the smallest number of instances that guarantees no deadlock?
4. One resource type has 8 instances. P0 holds 3 (Max 7), P1 holds 1 (Max 3), P2 holds 2 (Max 4). Is the state safe? Give a safe sequence if there is one.
5. A resource-allocation graph has a cycle and every resource in it has exactly one instance. What can you conclude?
6. A wait-for graph has edges P1 → P3, P3 → P2, P2 → P1 and P4 → P2. Which processes are in the cycle?

**Answers:**

1. Circular wait. Each process only waits for higher-numbered resources, so a circle of waits cannot close.
2. (4, 0, 1). Need = Max − Allocation = (6−2, 4−4, 2−1).
3. 7. Worst case each holds 3 − 1 = 2, so 3 × 2 = 6 are held; one more lets someone finish. 3 × 2 + 1 = 7.
4. Yes, it is safe. Available = 8 − 6 = 2; Needs are P0 = 4, P1 = 2, P2 = 2. One safe sequence is <P1, P2, P0>: P1 (2 ≤ 2) → Work 3; P2 (2 ≤ 3) → Work 5; P0 (4 ≤ 5) → Work 8. (Other orders, such as <P2, P0, P1>, are safe too.)
5. The processes in the cycle are deadlocked.
6. P1, P2 and P3 (P1 → P3 → P2 → P1). P4 waits for P2 but is not in the cycle.

## 1.9 Quick Revision Box
- 4 conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait. All four must hold for deadlock.
- Prevention = break a condition. Avoidance = Banker's (safe state). Detection = graph/algorithm. Ignorance = Ostrich.
- Prevention map: sharable → mutual exclusion; all-at-once → hold and wait; take back → no preemption; numbered order → circular wait.
- RAG: P → R is a request, R → P is an assignment. No cycle → no deadlock. Cycle + single instances → deadlock. Cycle + multiple instances → maybe.
- Safe state ⇒ no deadlock. Unsafe ⇏ deadlock always. Deadlock ⊂ Unsafe.
- Need = Max − Allocation. Available = Total − sum of Allocation. On finishing, Work += Allocation.
- Resource request: Request > Need → error; Request > Available → wait; pretend, then unsafe → wait, safe → grant.
- Safety algorithm cost: O(m × n²).
- Minimum instances for no deadlock (n processes, max k each): n(k − 1) + 1.
- Detection: wait-for graph cycle (single instances) or the Banker-like algorithm with Request (multiple instances). Unfinished = deadlocked.
- Recovery: abort all, abort one at a time (rerun detection after each), or preempt and roll back (count rollbacks to avoid starvation).
- UNIX and Windows mostly ignore deadlock (ostrich): rare event, costly cure.
- Deadlock: nobody progresses. Starvation: others progress. Livelock: busy but no progress.

---

# 2. OS Basics and System Calls

## 2.1 What is an Operating System?
An **Operating System (OS)** is software that sits between **hardware** and **users/applications**. It manages resources and makes the computer easy and safe to use.

### The Big Idea
Many programs want the same few things at the same time: the CPU, memory, the disk, the network. If every program grabbed the hardware directly, they would overwrite each other's data and one bad program could freeze the whole machine. So we put one trusted program, the OS, in charge. Applications **ask**; the OS **decides and does**.

Almost every question in this chapter comes back to two ideas:
1. **The OS is in control** (it manages and protects resources).
2. **Programs reach the hardware only through the OS** (by making system calls).

```
   +-----------------------------------------+
   |  Users                                  |
   +-----------------------------------------+
   |  Applications (browser, games, cp, ls)  |   user mode
   +--------------------+--------------------+
   |  System call interface (the "doorway")  |
   +-----------------------------------------+
   |  Kernel: CPU, memory, files, devices    |   kernel mode
   +-----------------------------------------+
   |  Hardware: CPU, RAM, disk, NIC, keyboard|
   +-----------------------------------------+
```

### Analogy: The government of a country
- Citizens = applications.
- Land, money, roads = hardware (CPU, memory, disk).
- The government = OS. It allocates resources, makes rules, and keeps everyone from fighting.

### Another analogy: A restaurant manager
Customers (apps) order food. The manager (OS) decides which table (memory) they get, which chef (CPU) cooks first, and prevents customers from walking into the kitchen (protection).

## 2.2 Two Roles of an OS
1. **Resource manager / allocator:** CPU time, memory, files, I/O devices.
2. **Extended machine / abstraction:** hides ugly hardware details. You say "save file", not "move disk head to cylinder 40".

### Why does it work like this?
Hardware is both **scarce** (one CPU, many programs) and **complicated** (every disk model has its own commands). The first problem needs a referee: that is the resource-manager role. The second needs a translator: that is the extended-machine role. One OS does both jobs.

### Worked example: which role is it?
| What happens | Role | Reason |
|--------------|------|--------|
| Two programs both want the CPU; the OS gives each a turn | Resource manager | Sharing a scarce resource |
| A program calls `fopen("marks.txt")` and never sees sectors | Extended machine | Hardware details are hidden |
| The OS refuses to give a program more memory than its limit | Resource manager | Allocation and limits |
| A USB stick and a hard disk both appear as "folders" | Extended machine | Same simple view of different hardware |

**Quick test:** if the question is about *who gets how much*, it is the resource manager. If it is about *hiding how hardware works*, it is the extended machine.

## 2.3 Main Functions of an OS
| Function | What it does |
|----------|--------------|
| Process management | Create, schedule, terminate processes |
| Memory management | Allocate/free memory, virtual memory |
| File management | Create, read, write, organise files |
| Device (I/O) management | Drivers, buffering, spooling |
| Security and protection | Users, permissions, isolation |
| User interface | GUI or command line (shell) |
| Networking | Communication between machines |

### Scenario walk-through: one click, many functions
You double-click a photo to open it in an image viewer.
1. **User interface:** the GUI notices the double-click.
2. **Process management:** a new process is created for the viewer.
3. **Memory management:** the viewer's code and the photo get space in RAM.
4. **File management:** the OS finds the photo file on disk by its name.
5. **Device management:** the disk driver reads the blocks; the display driver shows the picture.
6. **Security and protection:** the OS checks you are allowed to read that file.

One everyday action uses almost every function in the table.

## 2.4 Types of Operating Systems
| Type | Idea | Example |
|------|------|---------|
| **Batch** | Jobs collected and run in groups, no interaction | Old payroll processing |
| **Multiprogramming** | Several jobs in memory; CPU switches when one waits for I/O → better CPU use | Early mainframes |
| **Time-sharing (multitasking)** | CPU switched so fast that each user feels they have their own computer | Linux, Windows |
| **Multiprocessor / parallel** | Many CPUs share work | Servers |
| **Distributed** | Many computers act as one system | Google cluster |
| **Real-time (RTOS)** | Must respond within a strict deadline. *Hard RT:* missing deadline = disaster (airbag). *Soft RT:* occasional miss is OK (video streaming) | Aircraft control, pacemakers |
| **Embedded** | Tiny OS inside devices | Washing machine, smart TV |
| **Mobile** | Optimised for touch and battery | Android, iOS |

### Why multiprogramming helps: a worked calculation
Suppose a job computes for **2 ms**, then waits **8 ms** for the disk, again and again.

- **One job in memory:** in every 10 ms the CPU works 2 ms and sits idle 8 ms.
  CPU utilisation = 2 / (2 + 8) = **20%**.
- **Several jobs** (ideal case: their I/O waits overlap perfectly and switching is free): each job adds 20%.

| Jobs in memory | CPU busy | CPU idle |
|----------------|----------|----------|
| 1 | 20% | 80% |
| 2 | 40% | 60% |
| 3 | 60% | 40% |
| 4 | 80% | 20% |
| 5 | 100% | 0% |

So 100% / 20% = **5 jobs** keep the CPU fully busy in this ideal model. Real systems lose a little to switching, but the idea is the same: **while one job waits, another one computes**.

### Multiprogramming vs time-sharing
Multiprogramming switches **only when a job waits for I/O**. A long job that never does I/O could keep the CPU for minutes. Time-sharing adds a **timer**: the CPU is also taken away when a short time slice ends, so every user gets a quick response.

### Hard or soft real-time? A decision table
| System | Deadline missed once | Type |
|--------|---------------------|------|
| Airbag controller | Airbag opens too late, driver hurt | Hard RT |
| Pacemaker | Heartbeat signal late, patient at risk | Hard RT |
| Video call | One frozen frame | Soft RT |
| Music streaming | Short glitch | Soft RT |
| Payroll batch | Finishes an hour late | Not real-time |

**Key point:** real-time does not mean "fast". It means **predictable**: the worst-case response must be within the deadline, every time.

## 2.5 Computer System Basics
- **Bootstrap/BIOS/UEFI:** first program that runs; loads the OS kernel from disk (booting).
- **Kernel:** the core of the OS that is always in memory and has full hardware control.
- **Interrupt:** a signal that says "stop what you're doing, something needs attention" (keyboard press, disk finished). *Analogy:* a phone ringing while you study. You note your place, answer, then return.
- **Trap / exception:** a software-generated interrupt (division by zero, system call, page fault).
- **Interrupt Service Routine (ISR):** the code that handles the interrupt.
- **DMA (Direct Memory Access):** lets devices move data to memory without the CPU copying each byte. *Analogy:* a courier delivers parcels straight into the warehouse so the manager (CPU) doesn't carry them.

### Booting step by step
1. Power on. RAM is empty; there is no OS in memory yet.
2. The CPU starts running the **bootstrap program** stored in firmware (BIOS/UEFI).
3. The bootstrap program finds the **kernel** on disk and loads it into memory.
4. It jumps to the kernel. The kernel sets up memory, devices and the first processes.
5. Later, the OS starts the login screen or the shell.

### What happens when an interrupt arrives
| Step | What happens | Phone analogy |
|------|--------------|---------------|
| 1 | Device raises an interrupt | Phone rings |
| 2 | CPU finishes the current instruction | You finish the sentence you are reading |
| 3 | State of the running program (program counter, registers) is **saved** | You put a bookmark in the page |
| 4 | CPU switches to kernel mode and runs the **ISR** | You answer the call |
| 5 | Saved state is **restored**; the program continues | You go back to the bookmark |

The program never knows it was interrupted, because its state was saved and restored exactly.

### Interrupt or trap? The one-question test
Ask: **"Did the running instruction cause it?"**
- **Yes** → trap/exception. Examples: division by zero, page fault, a system call instruction.
- **No, a device outside the CPU caused it** → hardware interrupt. Examples: key press, disk read finished, network packet arrived, timer expired.

A page fault is a nice exam trap: the fault itself is a **trap** (caused by the memory access), but when the disk later finishes loading the page, *that* signal is a **hardware interrupt**.

### Worked example: why DMA matters
A disk sends an 8 MB file (8 × 1,048,576 = 8,388,608 bytes) to memory.

| Method | CPU interrupted once per | Number of interrupts |
|--------|--------------------------|----------------------|
| Without DMA | 4-byte word | 8,388,608 / 4 = **2,097,152** |
| With DMA | 4,096-byte block | 8,388,608 / 4,096 = **2,048** |

DMA cuts the interrupts by a factor of 1,024. The CPU only sets up each transfer (memory address, byte count, direction) and gets one interrupt when a block is done.

### Worked example: when interrupts eat the CPU
A network card raises 100,000 interrupts per second, and each costs 5 µs to handle.
- Time per second = 100,000 × 5 µs = 500,000 µs = 0.5 s.
- Share of CPU = 0.5 s / 1 s = **50%**.

Half the CPU is gone just on interrupts. This is why fast devices use DMA and group many packets into one interrupt.

### Polling vs interrupts
**Polling** means the CPU keeps asking the device "anything new?". **Interrupts** mean the device tells the CPU when something happens.

A sensor gives about 10 readings per second.
- Polling 1,000 times per second at 5 µs each: 1,000 × 5 = 5,000 µs = 5 ms per second = **0.5%** of the CPU, and 990 of those checks find nothing.
- One interrupt per reading at 10 µs each: 10 × 10 = 100 µs per second = **0.01%**.

For rare events interrupts win, even though one interrupt costs more than one poll.

## 2.6 Dual-Mode Operation (User Mode vs Kernel Mode)
To protect the system, the CPU has (at least) two modes controlled by a **mode bit**:

| | User mode | Kernel (supervisor) mode |
|--|-----------|---------------------------|
| Mode bit | 1 | 0 |
| Who runs | Applications | OS kernel |
| Power | Limited; can't touch hardware directly | Full access, privileged instructions |

**Privileged instructions** (e.g., I/O, halting CPU, changing mode bit, setting timer) can run only in kernel mode. If a user program tries, the hardware raises a trap.

**Analogy:** In a bank, customers (user mode) stay in the lobby; only staff (kernel mode) can enter the vault. To get cash, customers must make a *request* at the counter. That request is a **system call**.

**Timer:** prevents a program from hogging the CPU. The OS sets a timer; when it expires, control returns to the OS.

### Why does it work like this?
Software checks alone cannot protect the system, because a buggy or evil program would simply skip them. The check has to be in the **hardware**: before running each privileged instruction, the CPU looks at the mode bit. In user mode it refuses and traps to the OS. Since only kernel code can change the mode bit, a user program has no way to give itself power.

### How the mode bit changes
| Event | Mode bit becomes | Who does it |
|-------|------------------|-------------|
| System call (trap instruction) | 0 (kernel) | Hardware, automatically |
| Hardware interrupt (timer, disk, keyboard) | 0 (kernel) | Hardware, automatically |
| Exception (divide by zero, page fault) | 0 (kernel) | Hardware, automatically |
| OS returns to the application | 1 (user) | Kernel, with a privileged "return" instruction |

So there are exactly three ways **into** the kernel: system call, interrupt, exception. A plain library function such as `strlen()` uses none of them and stays in user mode.

### Which instructions must be privileged?
Ask: "If any program could run this, could it take over the machine?"

| Instruction | Privileged? | Why |
|-------------|-------------|-----|
| Set the timer | Yes | A program could set a huge value and never give the CPU back |
| Turn off interrupts | Yes | The OS could never get control back |
| Direct I/O to a device | Yes | A program could read or wipe anyone's data |
| Change the mode bit to kernel | Yes | It would hand out full power |
| Halt the CPU | Yes | One program could stop the whole machine |
| Read the clock | No | Reading the time harms nobody |
| Trap (system call) instruction | No | It only enters the kernel at an OS-chosen point; it is *how* programs ask for help |

### Worked example: counting mode switches
A program makes exactly 3 system calls: `open()`, `read()`, `close()`. Ignore interrupts.
- Each call: user → kernel (1 switch), then kernel → user (1 switch) = 2 switches.
- Total = 3 × 2 = **6 mode switches**.

### Worked example: the timer at work
The timer interrupts every 10 ms. A CPU-bound program runs for 2.5 s and makes no system calls.
- 2.5 s = 2,500 ms. Timer interrupts = 2,500 / 10 = **250**.

Even a program that never asks the OS for anything loses the CPU 250 times. That is exactly the protection the timer gives.

## 2.7 System Calls
A **system call** is the **doorway** through which a user program asks the OS kernel to do something privileged.

### How it works
1. Program calls a library function (e.g., `printf()`, `fopen()`).
2. Library puts the syscall number and parameters in registers/stack.
3. A **trap instruction** switches CPU to kernel mode.
4. Kernel looks up the syscall in the **system call table**, runs it.
5. Result is returned; CPU switches back to user mode.

**Analogy:** Ordering at a restaurant. You (program) tell the waiter (API/library); the waiter passes the order to the kitchen (kernel); food comes back.

### Trace: what happens when a C program calls `write(1, "hi", 2)` on Linux x86-64
| Step | Mode | What happens |
|------|------|--------------|
| 1 | User | The C library's `write()` puts the number 1 (write's number on x86-64) in a register, and 1, the address of "hi", and 2 in other registers |
| 2 | User → Kernel | The `syscall` (trap) instruction runs; mode bit becomes 0 |
| 3 | Kernel | The kernel uses number 1 as an index into the system call table and finds the write handler |
| 4 | Kernel | The handler checks the arguments (is descriptor 1 open? is the address valid?) and sends 2 bytes to standard output |
| 5 | Kernel → User | The return value (2, the bytes written) goes in a register; mode bit becomes 1 |
| 6 | User | `write()` returns 2 to the program |

### Why a trap and not a normal function call?
A normal call keeps the CPU in user mode, so the kernel code could not do privileged work. And if programs could jump to *any* kernel address with full power, they could skip the safety checks. The trap solves both problems: it switches to kernel mode **and** always enters at an entry point chosen by the OS.

### API vs System Call
- **API** (like `printf`, Win32, POSIX): the friendly function you call.
- **System call** (like `write`): the actual kernel entry. `printf()` eventually calls `write()`.

**Why use the API instead of raw system calls?** Portability. System call numbers are not portable: on Linux, `write` is number 1 on x86-64 but number 64 on ARM64. A program that calls `syscall(1, ...)` directly works on one and breaks on the other. The library's `write()` always uses the right number.

### Worked example: buffering saves system calls
Each system call has a fixed cost (the trap, the checks, the return). Libraries like `printf` collect output in a **buffer** and call `write()` once per buffer.

A program writes a 10,000-byte report one byte at a time:
| Version | write() calls |
|---------|---------------|
| Calls write() for every byte | 10,000 |
| Uses a 4,096-byte buffer | 4,096 + 4,096 + 1,808 bytes = **3** calls |

If each call costs 0.5 µs, then reading a 2,000,000-byte file one byte per `read()` costs 2,000,000 × 0.5 µs = **1 second** of pure overhead. With 4,096-byte reads it needs only 489 calls, about 0.24 ms.

**Careful:** buffered data that is still in the buffer has *not* reached the kernel yet. If the program calls `fork()` or `exec()` before the buffer is flushed, strange things happen (see the code traces below). Line-buffered output (a terminal) is flushed at each `\n`; fully buffered output (a file or pipe) is flushed only when the buffer fills or the program exits. `fflush(stdout)` flushes it by hand.

### Parameter passing methods
1. Registers (fast, limited).
2. A block/table in memory with its address in a register (Linux).
3. Stack (push/pop).

**Worked example:** a call needs 8 parameters but only 6 registers are free. The parameters are placed in a block in memory and the **block's address** goes in one register. One system call, any number of parameters.

### Categories of System Calls
| Category | Examples (UNIX / Windows) |
|----------|---------------------------|
| **Process control** | `fork()`, `exec()`, `exit()`, `wait()` / `CreateProcess()`, `ExitProcess()` |
| **File management** | `open()`, `read()`, `write()`, `close()` / `CreateFile()`, `ReadFile()` |
| **Device management** | `ioctl()`, `read()`, `write()` / `SetConsoleMode()` |
| **Information maintenance** | `getpid()`, `alarm()`, `sleep()` / `GetCurrentProcessId()` |
| **Communication** | `pipe()`, `shmget()`, `mmap()`, `socket()` |
| **Protection** | `chmod()`, `umask()`, `chown()` |

### Scenario walk-through: which calls does a command make?
**`cp src dst` (copy a file):**
1. `open(src)` for reading; `open(dst)` for writing (create it if needed).
2. Loop: `read(src)` a block, `write(dst)` that block, until `read()` returns 0 (end of file).
3. `close(src)`, `close(dst)`, then `exit()`.

**Typing `ls` in a shell:**
1. The shell calls `fork()` to make a child (a copy of the shell).
2. The child calls `exec()` to replace itself with the `ls` program.
3. The parent shell calls `wait()` until `ls` finishes, then prints the prompt again.

If the shell called `exec()` itself, the shell would be replaced by `ls` and disappear.

### The process-control calls you must be able to trace (C, Linux)
`fork()` makes a copy of the calling process. It returns **three kinds of value**:

| Where | fork() returns |
|-------|----------------|
| In the child | 0 |
| In the parent | The child's PID (a positive number) |
| If it failed | -1 (and no child exists) |

`exec()` replaces the program in the current process. It **does not return** on success; it returns **-1** only on failure. `wait()` makes the parent pause until a child ends.

**Trace 1: separate memory after fork**
```c
int x = 5;
if (fork() == 0) {          // child gets 0
    x = x + 10;             // child's own copy becomes 15
    printf("child %d\n", x);
    return 0;
}
wait(NULL);                 // parent waits for the child
printf("parent %d\n", x);   // parent's copy is still 5
```
Output:
```
child 15
parent 5
```
| Process | x before | x after | Prints |
|---------|----------|---------|--------|
| Child | 5 | 15 | child 15 |
| Parent | 5 | 5 | parent 5 (after wait) |

**Trace 2: counting processes**
```c
fork();
fork();
fork();
write(1, "x", 1);
```
| After | Processes |
|-------|-----------|
| Start | 1 |
| 1st fork | 2 |
| 2nd fork | 4 |
| 3rd fork | 8 |

8 processes each write one x, so 8 x's. Rule: **n forks in a row give 2^n processes**. A `break` in the child, or `&&`/`||` short-circuiting, changes the count, so always trace who runs which fork.

**Trace 3: exec replaces the program**
```c
write(1, "A\n", 2);
execl("/bin/echo", "echo", "B", (char *)NULL);
write(1, "C\n", 2);        // never runs if execl succeeds
```
Output: `A` then `B`. C never appears, because after a successful exec this code no longer exists.

**Trace 4: the buffer trap**
```c
printf("start\n");
fork();
printf("end\n");
```
- On a terminal: `start` is flushed at the newline before `fork()`, so the output is start, end, end.
- Redirected to a file (`./a.out > out.txt`): `start\n` is still in the buffer at `fork()`, the child gets a copy, and the file gets start, end, start, end.

The fix is `fflush(stdout);` before `fork()` or `exec()`.

**Trace 5: return value of write()**
```c
int n = write(1, "hello", 3);
printf(" %d\n", n);
```
Output: `hel 3`. write() sends exactly the number of bytes you ask for (3), ignores any `'\0'`, and returns how many it wrote. A return value smaller than asked (a **short write**) means "only that many were written; call again for the rest". Errors are shown by **-1**.

## 2.8 OS Structures (Design)
| Structure | Idea | Pros / Cons | Example |
|-----------|------|-------------|---------|
| **Monolithic** | Whole OS is one big program in kernel mode | Fast, but a bug anywhere can crash everything | Traditional UNIX, Linux |
| **Layered** | OS divided into layers; each uses only the layer below | Easy to debug; slower due to layer crossing | THE OS |
| **Microkernel** | Only minimal stuff (IPC, basic scheduling, memory) in kernel; others (drivers, file system) in user space | Stable and secure; slower due to message passing | Minix, QNX, Mach |
| **Modular** | Kernel with loadable modules | Flexible and efficient | Modern Linux, Solaris |
| **Hybrid** | Mix of monolithic and microkernel | Balanced | Windows NT, macOS |

**Analogy:** *Monolithic* = one big shop where everything is done by one team. *Microkernel* = a small head office with separate specialised departments that send letters to each other.

### Why is a microkernel slower? Count the crossings
Each crossing between user mode and kernel mode costs time (say 1 µs).

| Design | Path of one file read | Crossings | Cost |
|--------|----------------------|-----------|------|
| Monolithic | app → kernel → app | 2 | 2 µs |
| Microkernel | app → kernel → file server → kernel → app | 4 | 4 µs |

The file server is a user-space process, so the request and the reply each pass through the kernel. Twice the crossings means more overhead, but a crashing file server or driver no longer takes the kernel down with it.

### Why is a layered OS slower? A worked calculation
A request makes 5 layer crossings in total, each adding 2 µs. Extra time per request = 5 × 2 = 10 µs. For 10,000 requests: 10,000 × 10 µs = 100,000 µs = **100 ms**.

### Choosing a structure: scenario table
| Need | Best fit | Reason |
|------|----------|--------|
| Medical device; small kernel that can be checked; driver crash must not stop it | Microkernel | Small trusted core, isolated drivers |
| Maximum speed for a general desktop or server | Monolithic (with modules) | No message passing between parts |
| Add a driver for a new USB device without rebooting | Modular | Load the module into the running kernel |
| Balance of speed and structure in a commercial OS | Hybrid | Windows NT, macOS (XNU = Mach + BSD in kernel space) |
| Teaching, easy step-by-step debugging | Layered | Test layer 0, then layer 1, and so on |

## 2.9 Mechanism vs Policy
- **Mechanism:** *how* to do something (the timer is the mechanism for CPU protection).
- **Policy:** *what* to do (how long each process gets).
Good OS design separates the two for flexibility.

### Worked example
A lab server gives staff processes 40 ms slices and student processes 20 ms slices, using the hardware timer.
- The **timer** is the mechanism (how the OS takes the CPU back).
- The **40 ms / 20 ms rule** is the policy (what each group gets).

Next term the admin changes students to 30 ms. Only the policy changes; the timer code is untouched. That is the benefit of separating them.

**Analogy:** a traffic light is the mechanism; how long it stays green on each road is the policy.

## 2.10 Shell and Utility
- **Shell:** the command interpreter (bash, cmd, PowerShell). It reads your commands and calls system calls.
- **GUI:** graphical interface (Windows Explorer, GNOME).

### Why is the shell not part of the kernel?
The shell needs no special power; it only asks the kernel to run programs (fork, exec, wait) and open files. Keeping it in user mode means a bug in the shell cannot crash the system, and users can swap bash for zsh or PowerShell without changing the OS.

## 2.11 Common Mistakes to Avoid
1. **Swapping the mode bit values:** kernel mode is **0**, user mode is **1**.
2. **Calling printf a system call:** `printf()` is a library (API) function; the system call behind it is `write()`.
3. **Calling a page fault or divide-by-zero an interrupt from a device:** they are **traps** caused by the running instruction.
4. **Thinking the trap instruction is privileged:** it must be allowed in user mode, because it is how programs ask the OS for help.
5. **Thinking fork() returns 1 in the child:** it returns **0** in the child and the child's PID in the parent; `if (pid)` means "parent".
6. **Thinking exec() creates a new process:** it **replaces** the current program; it returns only on failure (-1).
7. **Assuming the child shares the parent's variables:** after `fork()` each has its own copy of memory (open files, however, share one file offset).
8. **Forgetting the stdio buffer:** unflushed `printf` text is copied by `fork()` and lost by `exec()`.
9. **Thinking real-time means fast:** it means a guaranteed worst-case deadline.
10. **Mixing up multiprogramming and time-sharing:** multiprogramming switches on I/O waits; time-sharing also switches when the timer ends a slice.
11. **Counting only one direction of mode switches:** every system call is 2 switches (in and out).
12. **Thinking a microkernel is faster:** it is more stable and secure, but message passing makes it slower.

## 2.12 Check Yourself (answers below)
1. A program divides by zero. Is this a hardware interrupt or a trap? Why?
2. Why must "set the timer" be a privileged instruction, while the trap instruction is not?
3. How many x's does this C code print: `fork(); fork(); write(1, "x", 1);`
4. A program reads a 1,000,000-byte file one byte per `read()`. Each system call costs 0.5 µs. How much overhead is that?
5. On a microkernel, a file read goes app → kernel → file server → kernel → app. How many user/kernel crossings is that, compared with a monolithic kernel?
6. In "the timer interrupts every 10 ms; interactive jobs get 2 slices in a row", which part is the mechanism and which is the policy?

**Answers:**

1. A trap (exception). It is caused by the running instruction itself, not by a device outside the CPU.
2. With the timer, a program could set a huge value and never give the CPU back. The trap instruction is safe because it only enters the kernel at an entry point the OS chose, and it is how programs make system calls.
3. 4 x's. Two forks give 2 x 2 = 4 processes, and each writes one x.
4. 1,000,000 x 0.5 µs = 500,000 µs = 0.5 seconds.
5. 4 crossings on the microkernel, compared with 2 on a monolithic kernel (in and out of one system call).
6. The timer interrupting every 10 ms is the mechanism; giving interactive jobs 2 slices in a row is the policy.

## 2.13 Quick Revision Box
- OS = resource manager + extended machine.
- Kernel mode (bit 0) vs user mode (bit 1).
- System call = controlled gate into the kernel using a **trap**.
- Interrupt = hardware event; Trap = software-generated event.
- Microkernel = small kernel, more user-space services.
- Three ways into kernel mode: system call, interrupt, exception. Every system call = 2 mode switches.
- Privileged: timer, interrupts off, direct I/O, mode change, halt. Not privileged: trap instruction, reading the clock.
- `printf()` (API) → `write()` (system call). Buffering cuts the number of system calls.
- `fork()`: 0 in child, child's PID in parent, -1 on failure. n forks in a row → 2^n processes.
- `exec()` replaces the program and never returns on success. `wait()` makes the parent wait for a child.
- DMA: one interrupt per block, not per byte or word.
- Multiprogramming switches on I/O waits; time-sharing also switches on a timer.
- Hard RT: a missed deadline is a failure. Soft RT: an occasional miss is tolerated.
- Mechanism = how; policy = what.

---

# 3. Processes and States

## 3.1 The Big Idea
Your computer seems to run a browser, a music player, an editor and a download all at the same time. Usually it has only a few CPU cores, so how does that work?

The answer is the **process**. The OS wraps every running program in a process, keeps a record about it, and switches the CPU between processes so quickly that they all appear to run at once. To do this well the OS must always know three things about each process:
1. **What it is** (its code, its memory, its open files): kept in its memory layout and its **PCB**.
2. **What it is doing right now** (running, waiting for the CPU, waiting for a disk): its **state**.
3. **How to pause it and resume it later** without it noticing: the **context switch**.

On top of that, processes are born (`fork()`), change into other programs (`exec()`), die (`exit()`), are collected by their parents (`wait()`), and talk to each other (**IPC**).

> **How to study this chapter:** NSCT questions here are mostly "which state comes next?", "which scheduler does this?", "how many processes after these fork() calls?" and "which IPC fits?". For each worked example, cover the answer, work it out on paper, then check.

## 3.2 Program vs Process
- **Program:** a *passive* file on disk (like a recipe in a cookbook).
- **Process:** a program **in execution** (like the actual cooking happening in a kitchen, with ingredients, a stove, and a timer running).

One program can create many processes (open Chrome twice → 2 processes of the same program).

### Why does the difference matter?
A program file has no "current line", no variables with values, and no open files. A process has all of these. Two processes of the same program share the same instructions but each has its **own** data, stack, heap, program counter and PID. That is why typing in one editor window does not change the text in another window of the same editor.

### Worked example: counting programs and processes
| Situation | Programs | Processes |
|-----------|----------|-----------|
| Open the same editor 3 times | 1 | 3 |
| Open Chrome twice and VS Code once | 2 | 3 |
| A program that calls `fork()` once | 1 | 2 (parent and child) |
| A program installed but not opened | 1 | 0 |

## 3.3 Process in Memory (Layout)
```
High address
+------------------+
|      Stack       |  function calls, local variables, return addresses (grows down)
|        ↓         |
|                  |
|        ↑         |
|      Heap        |  dynamic memory (malloc/new) (grows up)
+------------------+
|   Data section   |  global and static variables
+------------------+
|   Text (code)    |  the program instructions
+------------------+
Low address
```

### Why are the stack and heap at opposite ends?
Neither the stack nor the heap has a fixed size: the stack grows with every function call, and the heap grows with every `malloc`. Putting them at opposite ends with free space between them lets each grow toward the other, so the free space is shared and used fully.

### Worked example: where does each variable live?
```c
int g = 10;                     /* global              -> data section */
static int hits = 0;            /* static              -> data section */

int square(int x) {             /* the instructions    -> text section */
    int r = x * x;              /* local variable      -> stack        */
    return r;
}

int main(void) {
    int local = 5;              /* local variable      -> stack        */
    int *p = malloc(sizeof(int)); /* p itself on stack; the block -> heap */
    *p = square(local);
    free(p);
    return 0;
}
```
Note the trap: `p` is a local variable, so **`p` is on the stack**, but the block it **points to** is on the heap.

### Worked example: why infinite recursion crashes
Every call pushes a **stack frame** (parameters, locals, return address). A frame is popped only when its call returns. With no base case no call ever returns, so frames pile up until the stack (often about 8 MB on Linux) is full: a **stack overflow**. The function's code is stored once in the text section, however many calls are active.

## 3.4 Process Control Block (PCB)
The OS keeps a "file" about every process, called the **PCB** (or Task Control Block).

Contains:
- Process ID (PID)
- Process state
- Program Counter (next instruction)
- CPU registers
- CPU scheduling info (priority, queue pointers)
- Memory management info (page tables, limits)
- Accounting info (CPU time used)
- I/O status (open files, devices)

**Analogy:** A hospital patient file. When doctors switch between patients they read the file to remember where they left off.

### Why does each field exist?
| PCB field | Without it, the OS could not... |
|-----------|--------------------------------|
| PID | tell processes apart, or let a parent wait for a specific child |
| State | know whether the process may be given the CPU |
| Program counter + registers | resume the process exactly where it stopped |
| Scheduling info | decide who runs next (priority) and link the PCB into queues |
| Memory-management info | translate the process's addresses and protect other processes |
| Accounting info | enforce CPU time limits or bill for usage |
| I/O status | know which files and devices the process holds |

The PCB does **not** hold the program's source code. The queues of the OS (ready queue, device queues) are really **linked lists of PCBs**, joined through the queue pointers in each PCB.

## 3.5 Process States and the State Diagram
| State | Meaning | Analogy (bank queue) |
|-------|---------|----------------------|
| **New** | Being created | Entering the bank, taking a token |
| **Ready** | In memory, waiting for CPU | Sitting in the waiting area with a token |
| **Running** | Instructions being executed by CPU | At the counter being served |
| **Waiting / Blocked** | Waiting for an event (I/O, signal) | Sent to fill a form; will come back when done |
| **Terminated** | Finished | Leaves the bank |

```
           admitted           scheduler dispatch
  New ────────────► Ready ───────────────────► Running ───► Terminated
                     ▲  ▲  ◄─────────────────── │   │         (exit)
                     │  │   interrupt / time-out │   │
                     │  └────────────────────────┘   │ I/O or event wait
                     │                               ▼
                     └───────────────────────── Waiting
                         I/O or event completion
```

**Transitions to memorise:**
- New → Ready: **admitted** by long-term scheduler.
- Ready → Running: **dispatched** by short-term scheduler.
- Running → Ready: **timer interrupt / preemption**.
- Running → Waiting: process requests **I/O or waits for event**.
- Waiting → Ready: **I/O completed**. (NOT Waiting → Running directly!)
- Running → Terminated: **exit**.

**Important:** On a single CPU, only **one** process can be in Running state at a time.

### Why does it work like this?
- **Why Waiting → Ready and not Waiting → Running?** When the disk finishes, some other process is probably using the CPU. The OS will not throw that process off just because an I/O completed; the woken process goes to the ready queue and waits its turn like everyone else.
- **Why can't Ready → Waiting happen?** Only a process that is executing can ask for I/O. A Ready process is not executing any instructions, so it cannot block itself.
- **Why is a used-up time slice Running → Ready and not Running → Waiting?** The process still could run; it is not waiting for any event. It just lost its turn.

### Worked example: tracing one process through its states
Process P runs, reads a file, gets the CPU again, is preempted, gets the CPU again and finishes.

| Event | Transition | P's new state |
|-------|------------|---------------|
| P is dispatched | Ready → Running | Running |
| P calls `read()` on the disk | Running → Waiting | Waiting |
| Disk interrupt: data ready | Waiting → Ready | Ready |
| Scheduler picks P | Ready → Running | Running |
| Timer interrupt (slice over) | Running → Ready | Ready |
| Scheduler picks P | Ready → Running | Running |
| P calls `exit()` | Running → Terminated | Terminated |

### Worked example: two processes on one CPU
P is Running and calls `read()` on a slow disk; Q is Ready.
1. P blocks: **Running → Waiting**.
2. The CPU is free, so the dispatcher gives it to Q: **Ready → Running**.

At no moment are both Running, because there is one CPU.

### Worked example: counting states on a multicore machine
A 4-core machine has 20 processes in memory (none being created or terminated); 6 wait for disk I/O.
- Processes that are not waiting: 20 − 6 = **14**. Each of these is Running or Ready.
- At most **4** can be Running (one per core).
- So at least 14 − 4 = **10** are Ready.

## 3.6 Context Switch
Switching the CPU from one process to another:
1. Save the state (registers, PC) of the old process in its PCB.
2. Load the saved state of the new process from its PCB.

- It is **pure overhead**: no useful work happens during the switch.
- Time depends on hardware support and number of registers.
- **Analogy:** Putting a bookmark in one book and opening another. Time spent bookmarking is wasted time.

### Why must the save come first?
The CPU registers still hold the old process's values. If the OS loaded the new process first, it would overwrite the old values before saving them, and the old process could never resume correctly. Each process's state goes into **its own** PCB. Memory is not copied during a context switch; only registers and the PC are saved and loaded.

### Worked example: how much CPU is lost to switching?
Useful share = slice / (slice + switch). Overhead share = switch / (slice + switch).

| Time slice | Switch cost | Cycle length | Useful | Overhead |
|------------|-------------|--------------|--------|----------|
| 10 ms | 1 ms | 11 ms | 10/11 ≈ 90.9% | 1/11 ≈ 9.1% |
| 20 ms | 0.5 ms | 20.5 ms | ≈ 97.6% | 0.5/20.5 ≈ 2.4% |
| 2 ms | 0.5 ms | 2.5 ms | 80% | 0.5/2.5 = 20% |

Lesson: a shorter time slice makes the system feel more responsive but multiplies the overhead. The slice must stay much larger than the switch cost. A common mistake is to divide by the slice alone (0.5/2 = 25%); the cycle really includes the switch time.

## 3.7 Schedulers (Queues)
| Scheduler | Also called | Job | Frequency |
|-----------|-------------|-----|-----------|
| **Long-term** | Job scheduler | Decides which jobs from disk enter memory; controls **degree of multiprogramming** | Rare (seconds/minutes) |
| **Short-term** | CPU scheduler | Picks a ready process to run next | Very frequent (milliseconds) |
| **Medium-term** | Swapper | Swaps processes out of / into memory to reduce load | Sometimes |

**Dispatcher:** the module that actually gives CPU control to the chosen process (context switch, switch to user mode, jump to the right location). **Dispatch latency** = time it takes.

- **I/O-bound process:** spends more time doing I/O than computation (many short CPU bursts), e.g., a text editor.
- **CPU-bound process:** spends more time computing (few long CPU bursts), e.g., video rendering.
A good mix keeps both CPU and devices busy.

**Queues:** Job queue (all processes), Ready queue (ready in memory), Device queues (waiting for specific devices).

### Analogy: a restaurant
- **Long-term scheduler** = the host at the door deciding how many groups to seat in the restaurant (degree of multiprogramming).
- **Short-term scheduler** = the waiter deciding which seated table to serve next.
- **Dispatcher** = actually walking to that table and starting to serve.
- **Medium-term scheduler** = asking a slow table to wait outside for a while when the restaurant is too crowded, and bringing them back later.

### Scheduler versus dispatcher
The **short-term scheduler decides** which ready process runs next. The **dispatcher carries out** the decision. "Choosing the next process" is **not** a dispatcher job.

### Why must the short-term scheduler be fast?
It runs every few milliseconds. If it takes 5 ms to decide and each process then runs 45 ms, one cycle is 50 ms and 5/50 = **10%** of the CPU is spent just deciding. (Dividing 5 by 45 gives 11.1%, which wrongly leaves the 5 ms out of the cycle.)

### Worked example: classifying processes by their bursts
| Process | CPU burst | I/O wait | CPU share | Type |
|---------|-----------|----------|-----------|------|
| X | 2 ms | 40 ms | 2/42 ≈ 4.8% | I/O-bound |
| Y | 300 ms | short | high | CPU-bound |

Running X and Y together is good: while Y computes, X keeps the disk busy.

### Worked example: a bad job mix
A long-term scheduler admitted only CPU-bound jobs. The CPU shows 100% and the disks are idle. The fix is to **admit a mix** of I/O-bound and CPU-bound jobs. Admitting only I/O-bound jobs would simply flip the problem (busy disks, idle CPU). The short-term scheduler cannot fix this, because it only orders the jobs already admitted.

### Worked example: memory is overcommitted
The system spends most of its time moving pages in and out. The **medium-term scheduler** swaps some whole processes out to disk, which lowers the degree of multiprogramming at once and frees memory for the rest. The long-term scheduler can only stop admitting new jobs; it does not remove jobs already in memory.

## 3.8 Process Creation and Termination
- A **parent** creates **children** → forms a **process tree**.
- In UNIX:
  - `fork()` creates a child (copy of parent). Returns **0 to child**, child's PID to parent, −1 on error.
  - `exec()` replaces the process's memory with a new program.
  - `wait()` parent waits for child to finish.
  - `exit()` terminates a process.

```c
pid_t pid = fork();
if (pid == 0) {
    // child code
    execlp("/bin/ls", "ls", NULL);
} else {
    wait(NULL);      // parent waits
    printf("Child done\n");
}
```

**Quick trick:** with `n` consecutive `fork()` calls (no conditions), total processes = **2ⁿ** (so child processes = 2ⁿ − 1).

- **Zombie process:** has finished, but parent has not yet called `wait()`; its PCB entry stays. *Analogy:* an employee who has resigned but whose paperwork hasn't been signed off.
- **Orphan process:** parent terminated first; the child is adopted by `init` (PID 1).

### Why does fork() return two different values?
After `fork()` there are two nearly identical processes running the same code from the same line. The return value is the only way each can tell who it is:

| Return value | Meaning | What the code usually does |
|--------------|---------|----------------------------|
| `0` | "I am the child" | do the child's work, or `exec()` a new program |
| positive number | "I am the parent; this is my child's PID" | remember the PID, later `wait()` for it |
| `-1` | "fork failed; no child exists" | report the error (check `errno`) |

### What does the child get?
- A **copy** of the parent's memory (text, data, heap, stack). Changes in one process are **not** seen by the other.
- Copies of the parent's open file descriptors (so the child prints to the same terminal).
- Its own new PID; `getppid()` in the child gives the parent's PID.

Modern kernels make this copy cheap with **copy-on-write**: parent and child share the same physical pages until one of them writes to a page, and only then is that page copied. A `fork()` followed at once by `exec()` therefore copies almost nothing, even for a huge parent.

### Worked example: the child changes its copy
```c
int x = 5;
pid_t pid = fork();
if (pid == 0) {
    x = x + 10;
    printf("child %d\n", x);   /* child 15 */
    exit(0);
}
wait(NULL);
printf("parent %d\n", x);      /* parent 5 */
```
Output, always in this order: `child 15` then `parent 5`. The parent's `x` never changed, and `wait(NULL)` makes the parent print last.

### exec(): same process, new program
`exec()` does **not** create a process. It throws away the current text, data, heap and stack and loads a new program into the **same** process, so the **PID stays the same**.
```c
printf("start\n");
fflush(stdout);
execlp("echo", "echo", "hello", NULL);
printf("end\n");             /* runs ONLY if exec fails */
```
Output: `start` then `hello`. The line `end` is never printed, because after a successful exec the old code no longer exists. `exec()` returns (with −1) **only when it fails**, for example when the program is not found; then the old code continues.

### wait() and exit status
- `wait()` blocks until a child ends and returns that child's PID.
- If the caller has **no children at all**, `wait()` returns **−1 at once** (it does not block).
- The child's `exit(code)` value reaches the parent through the status word. Use `WEXITSTATUS(status)` to read it; the raw word for `exit(3)` is 3 × 256 = 768 on Linux.
- Only the **low 8 bits** of the exit code survive: `exit(258)` gives 258 mod 256 = **2**. Keep exit codes in 0..255.

```c
pid_t pid = fork();
if (pid == 0)
    exit(3);
int status;
waitpid(pid, &status, 0);
printf("%d\n", WEXITSTATUS(status));   /* 3 */
```

### Zombies and orphans, worked out
- A parent forks 5 children; all exit at once; the parent has called `wait()` twice. Zombies left: 5 − 2 = **3**.
- A server that forks a child per client but never calls `wait()` fills the process table with zombies (state `Z` in `ps`). `kill -9` does nothing to a zombie, because it is already dead. The fix is for the **parent** to reap children, for example with `waitpid(-1, &s, WNOHANG)` in a loop inside a `SIGCHLD` handler.
- If the parent dies first, the running child is an **orphan**; `init` (PID 1) adopts it and reaps it when it finishes, so orphans do not stay zombies.

## 3.9 Tracing fork() Step by Step
The safest method: draw a tree, or keep a table of which processes exist after each line. **Every existing process runs the next line.**

### Worked example: three forks in a row
```c
fork();
fork();
fork();
```
| After line | Processes |
|------------|-----------|
| start | 1 |
| 1st fork | 2 |
| 2nd fork | 4 |
| 3rd fork | 8 |

Total 2³ = **8**; children = 8 − 1 = **7**. A loop `for (i = 0; i < 4; i++) fork();` works the same way: 2⁴ = 16 processes, **15** new ones.

### Worked example: fork inside a condition
```c
if (fork() == 0)
    fork();
```
- Parent P: `fork()` returned the child's PID, the condition is false, P stops.
- Child C: `fork()` returned 0, the condition is true, C forks grandchild G.
- Total: P, C, G = **3**.

### Worked example: short-circuit &&
```c
if (fork() && fork())
    fork();
```
`&&` stops at the first 0 (false).

| Process | 1st fork returned | 2nd fork? | Runs body? |
|---------|-------------------|-----------|------------|
| P (original) | child PID (true) | yes, makes C2; returns PID (true) | yes, makes C3 |
| C1 | 0 (false) | no (short-circuit) | no |
| C2 | (made by 2nd fork) gets 0 | – | no |
| C3 | (made in body) | – | – |

Total: P, C1, C2, C3 = **4**.

### Worked example: counting printed lines
```c
for (int i = 0; i < 3; i++) {
    fork();
    printf("*\n");
    fflush(stdout);
}
```
| Pass | Processes alive at the printf | Lines printed |
|------|-------------------------------|---------------|
| i = 0 | 2 | 2 |
| i = 1 | 4 | 4 |
| i = 2 | 8 | 8 |

Total 2 + 4 + 8 = **14** lines.

### Fan versus chain
```c
/* FAN: children leave the loop */
for (int i = 0; i < 3; i++) {
    if (fork() == 0)
        break;
}
```
Only the original keeps looping, so it creates **3 direct children**; total **4** processes.

```c
/* CHAIN: parents leave the loop */
int i;
for (i = 0; i < 3; i++) {
    if (fork() != 0)
        break;
}
wait(NULL);
printf("%d\n", i);
```
Each parent breaks after one fork and its child continues, so we get a chain P → C1 → C2 → C3, also **4** processes, but each has only one child. Each process prints only after its own child has finished, so the output is always `3`, `2`, `1`, `0` (deepest child first).

### Output order: when is it fixed?
- Without `wait()`, parent and child are independent, and the scheduler may run either first. Code where the parent prints `P` and the child prints `C` can show them in **either order**.
- With `wait()` (or `while (wait(NULL) > 0);` for many children), the parent's later output is **always after** the children have finished. The children's lines among themselves can still come in any order.

### A buffering trap
```c
printf("A");      /* no newline: A stays in the stdio buffer */
fork();           /* the buffer, holding A, is copied too    */
printf("B\n");
wait(NULL);
```
Output: two lines of `AB`. The `A` had not been written yet when `fork()` copied the memory, so both processes hold it. Call `fflush(stdout)` before `fork()` to avoid duplicated output.

## 3.10 Inter-Process Communication (IPC)
Processes are isolated, so they need a way to talk.

| Method | How | Analogy |
|--------|-----|---------|
| **Shared memory** | Processes share a region of memory; fast, but needs synchronisation | A shared whiteboard in a room |
| **Message passing** | `send()` / `receive()` via the kernel; easier, slower | Sending letters / WhatsApp messages |

Other forms: **pipes** (one-way channel, `ls | grep txt`), **named pipes (FIFO)**, **sockets** (across network), **signals**.

Message passing can be **direct/indirect (mailboxes)**, **synchronous (blocking)/asynchronous (non-blocking)**, with buffer capacity zero, bounded, or unbounded.

### Why are processes isolated?
Each process has its own address space. The same address number in two processes refers to two different places in memory, and the OS stops a process from touching another's memory. This protects processes from each other's bugs and attacks, and it is exactly why IPC is needed.

### Why is shared memory fast but risky?
The kernel only sets up the shared region; after that, reads and writes are ordinary memory accesses with no kernel copying. But nothing stops one process from reading a record while the other is halfway through writing it, so the programmer must add synchronisation (semaphores, mutexes; see the synchronisation chapter). Message passing is slower because every message is copied through the kernel, but each message arrives whole.

### Choosing an IPC method
| Need | Best fit |
|------|----------|
| Large data, many times a second, same machine | Shared memory |
| Parent and child, one-way stream of bytes | Ordinary pipe (`pipe()`) |
| Unrelated processes on one machine, pipe-like, found by name | Named pipe (FIFO, `mkfifo`) |
| Processes on different machines | Socket |
| Just notify a process of an event (e.g. Ctrl+C sends SIGINT) | Signal |
| Simple structured messages without shared variables | Message passing |

### Worked example: a pipe between parent and child
```c
int fd[2];
pipe(fd);                       /* fd[0] = read end, fd[1] = write end */
if (fork() == 0) {
    close(fd[1]);
    char buf[20];
    int n = read(fd[0], buf, sizeof buf - 1);   /* blocks until data */
    buf[n] = '\0';
    printf("child got %s (%d bytes)\n", buf, n);
    exit(0);
}
close(fd[0]);
write(fd[1], "ping", 4);
close(fd[1]);
wait(NULL);
printf("parent done\n");
```
Output: `child got ping (4 bytes)` then `parent done`. Only 4 bytes travel; the string's `'\0'` is not written. The child's `read()` blocks until data arrives.

### Message-passing options explained
| Option | Meaning | Example |
|--------|---------|---------|
| Direct | Processes name each other: `send(P, msg)` | One fixed sender, one fixed receiver |
| Indirect | Processes name a **mailbox** (port), which many may share | Several loggers send to one mailbox |
| Blocking send | Sender waits until the message is received (or buffered) | – |
| Non-blocking send | Sender continues at once | Producer keeps working |
| Zero capacity | No buffer: a blocking send waits until the receiver takes the message (**rendezvous**) | – |
| Bounded capacity | Up to n messages; sender blocks only when the buffer is full | – |
| Unbounded capacity | Sender never blocks | – |

## 3.11 Common Mistakes to Avoid
1. Saying Waiting → Running after I/O. It is always **Waiting → Ready**.
2. Thinking a Ready process can go to Waiting. Only a **Running** process can block.
3. Calling a used-up time slice Running → Waiting. It is preemption: **Running → Ready**.
4. Mixing up the schedulers: long-term = **admits** (degree of multiprogramming), short-term = **picks the next process**, medium-term = **swaps**.
5. Saying the dispatcher chooses the next process. It only **carries out** the choice.
6. Forgetting that the parent gets the **child's PID** and the child gets **0** from `fork()`. −1 means no child was created.
7. Counting `fork()` calls instead of processes. Three unconditional forks give **8** processes, not 3.
8. Answering "total processes" when the question asks for "new processes" (subtract the original).
9. Ignoring short-circuit `&&` and `||` in fork conditions.
10. Expecting code after a successful `exec()` to run. It runs only if exec **fails**.
11. Believing parent and child share variables after `fork()`. Each has its own copy.
12. Assuming a fixed output order without `wait()`.
13. Thinking `kill -9` removes a zombie. Only the parent's `wait()` does.
14. Putting `p` from `int *p = malloc(...)` on the heap. The **block** is on the heap; `p` itself is on the stack.
15. Dividing by the time slice alone when computing overhead. Divide by **slice + switch**.

## 3.12 Check Yourself
1. A process waiting for a network packet receives it. Which state does it move to?
2. A 2-core machine has 9 processes in memory (none new or terminated), 3 of them waiting for I/O. What is the smallest possible number of Ready processes?
3. Time slice 8 ms, context switch 2 ms. What percentage of CPU time is overhead?
4. How many processes in total does `fork(); if (fork() == 0) fork();` create, including the original?
5. A parent has 4 children that have all exited, and it has called `wait()` once. How many zombies does it have?
6. Two unrelated programs on the same machine need a pipe they can both open by a file name. What should they use?

**Answers**
1. Ready. Waiting always goes to Ready; the dispatcher later moves it to Running.
2. 9 − 3 = 6 runnable; at most 2 running; so at least 6 − 2 = 4 Ready.
3. 2 / (8 + 2) = 0.2, so 20%.
4. After the first fork there are 2 processes. Each runs `if (fork() == 0) fork();`, which turns 1 process into 3 (see 3.9). So 2 × 3 = 6 processes.
5. 4 − 1 = 3 zombies.
6. A named pipe (FIFO), created with mkfifo.

## 3.13 Quick Revision Box
- Process = program in execution. PCB stores process info.
- 5 states: New, Ready, Running, Waiting, Terminated.
- Waiting → **Ready** (never directly to Running). Ready → Waiting is impossible.
- Timer interrupt: Running → Ready. I/O request: Running → Waiting.
- Long-term controls multiprogramming; short-term picks CPU; medium-term swaps.
- Dispatcher = context switch + user mode + jump; its delay is dispatch latency.
- Context switch = overhead. Overhead share = switch / (slice + switch).
- Fork returns 0 in child, child's PID in parent, −1 on error. n forks → 2ⁿ processes.
- exec keeps the PID but replaces the program; code after exec runs only if exec fails.
- wait() with no children returns −1; WEXITSTATUS keeps only 8 bits of the exit code.
- Zombie = dead but not reaped; orphan = parent died, adopted by init (PID 1).
- Shared memory = fast, needs synchronisation; message passing = easier, slower; sockets cross machines; FIFOs have names.

---

# 4. Threads

## 4.1 What is a Thread?

### The Big Idea
A **thread** is the smallest unit of CPU execution, a **lightweight process**. A process can contain many threads that share the same code, data, and open files, but each thread has its **own stack, registers, and program counter**.

Think of it this way. A **process** is a *container*: it owns memory, open files and other resources. A **thread** is a *worker* inside that container: it is the thing the CPU actually runs. Every process has at least one thread (the "main thread"). A multithreaded process simply has more than one worker using the same container.

> **How to study this chapter:** for every table, ask "why is this so?" For every calculation, cover the answer and work it out on paper first. NSCT questions on threads are mostly short scenarios: "what happens if...", "which model fits...", "how much faster...".

### Analogy: A restaurant kitchen
- The **process** is the whole kitchen (shared equipment, ingredients, fridge).
- **Threads** are the individual chefs working in the same kitchen. They share ingredients (memory) but each is doing their own dish (own execution path, own notepad/stack).

Push the analogy further:
- If one chef starts a fire, the **whole kitchen** is evacuated. (One crashing thread brings down the whole process.)
- Two chefs grabbing the same bowl at once can spoil a dish. (Shared data needs care: a *race condition*.)
- Hiring a new chef for the same kitchen is cheaper than building a new kitchen. (Creating a thread is cheaper than creating a process.)

### Real examples
- A **web browser**: one thread draws the page, another downloads images, another handles your typing.
- A **word processor**: one thread takes input, one spell-checks, one auto-saves.
- A **web server**: one thread per client request.

### Why does a thread need its own stack, registers and program counter?
Each thread is at a **different point** in the code, doing different work.
- The **program counter (PC)** says which instruction this thread runs next. Two threads at different places need two PCs.
- The **registers** hold the values the thread is calculating right now.
- The **stack** holds the thread's function calls: local variables, parameters and return addresses. If two threads shared one stack, their function calls would overwrite each other.

Everything else (code, globals, heap, files) can be shared, because sharing it does not stop each thread from running its own path.

## 4.2 What is Shared and What is Private?

| Shared by all threads of a process | Private to each thread |
|------------------------------------|-------------------------|
| Code (text) section | Thread ID |
| Data section (global variables) | Program counter |
| Heap | Register set |
| Open files, signals | **Stack** |

### Where does each kind of C variable live?
This decides whether two threads see the same value.

| Kind of variable | Lives in | Shared between threads? |
|------------------|----------|-------------------------|
| Global variable (`int total;` outside functions) | Data section | **Yes**, one copy |
| `static` local variable inside a function | Data section | **Yes**, one copy (a common trap) |
| Ordinary local variable (`int x;` inside a function) | That thread's stack | **No**, one copy per thread |
| Memory from `malloc` / `new` | Heap | **Yes**, any thread holding the pointer can use it |
| `_Thread_local` / `__thread` variable (C), `threading.local()` (Python) | Thread-local storage | **No**, one copy per thread |

### Worked example 1: a global changed by a thread (C, Pthreads)
```c
#include <pthread.h>
#include <stdio.h>
int total = 0;                     // global: data section, shared

void *worker(void *arg) {
    total = 7;                     // changes the ONE shared copy
    return NULL;
}

int main(void) {
    pthread_t t;
    pthread_create(&t, NULL, worker, NULL);
    pthread_join(t, NULL);         // wait until worker has finished
    printf("%d\n", total);         // prints 7
    return 0;
}
```
Trace:

| Step | Who runs | What happens | total |
|------|----------|--------------|-------|
| 1 | main | `total` starts at 0 | 0 |
| 2 | main | `pthread_create` starts the worker | 0 |
| 3 | main | `pthread_join` makes main wait | 0 |
| 4 | worker | `total = 7` writes the shared global | 7 |
| 5 | worker | returns, so the join finishes | 7 |
| 6 | main | prints `total` | **7** |

Main sees 7 because there is only **one** `total`, in the shared data section.

### Worked example 2: the same idea with `fork()` (two processes, not two threads)
```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
int total = 0;

int main(void) {
    pid_t pid = fork();            // child gets a COPY of the whole address space
    if (pid == 0) {                // child
        total = 7;                 // changes the child's copy only
        return 0;
    }
    wait(NULL);                    // parent waits for the child
    printf("%d\n", total);         // prints 0
    return 0;
}
```
The child process has its **own address space**, so its `total` is a separate copy. The parent still sees 0. This one pair of programs is the clearest picture of "threads share memory, processes do not".

### Worked example 3: a `static` local versus an ordinary local
```c
void *work(void *arg) {
    static int s = 0;   // data section: ONE copy for all threads
    int a = 0;          // stack: a NEW copy for every call, in every thread
    s++; a++;
    printf("s=%d a=%d; ", s, a);
    return NULL;
}
// main creates a thread, joins it, and repeats this 3 times
```

| Thread run | s before | s after | a after | Printed |
|-----------|----------|---------|---------|---------|
| 1st | 0 | 1 | 1 | `s=1 a=1;` |
| 2nd | 1 | 2 | 1 | `s=2 a=1;` |
| 3rd | 2 | 3 | 1 | `s=3 a=1;` |

`s` keeps growing because it is shared and lives for the whole program. `a` is always 1 because every call gets a fresh stack variable.

## 4.3 Benefits of Multithreading
1. **Responsiveness:** UI stays active even if one part is busy.
2. **Resource sharing:** threads share memory by default (no IPC needed).
3. **Economy:** creating a thread and context-switching between threads is **cheaper** than for processes.
4. **Scalability:** can run in parallel on multi-core CPUs.

### Matching a scenario to the benefit
| Scenario | Benefit |
|----------|---------|
| A banking app keeps scrolling smoothly while a background thread downloads the statement | Responsiveness |
| A spell-check thread reads the same document buffer the typing thread writes, with no pipe or copy | Resource sharing |
| A server starts a thread in microseconds where starting a process would copy page tables and take much longer | Economy |
| A video encoder runs 8 threads on an 8-core CPU and finishes much sooner | Scalability |

### Why is a thread cheaper?
A new process needs a new address space: new page tables, a copy (or copy-on-write setup) of memory, new file tables. A new thread only needs a **stack** and a small **thread control block** (ID, saved registers, state). It moves into the address space that already exists.

For the same reason, a **context switch between two threads of the same process** is cheaper: the OS saves and restores the registers, program counter and stack pointer, but it does **not** switch page tables, so the memory mapping (and much of the cache and TLB contents) stays valid.

## 4.4 Process vs Thread

| Process | Thread |
|---------|--------|
| Heavy-weight | Light-weight |
| Own address space | Shares address space with other threads |
| Context switch is slow | Context switch is fast |
| Communication via IPC | Communication through shared memory |
| One crashing process doesn't affect others | One crashing thread can bring down the whole process |

### Why does one bad thread crash the whole process?
A crash such as a segmentation fault is handled for the **process**: the default action for `SIGSEGV` is to terminate the process. All threads live in that process, so they all end. The same is true for a stack overflow from deep recursion in one thread.

### Choosing between threads and processes
| You need... | Choose | Why |
|-------------|--------|-----|
| Fast sharing of a large data structure | Threads | They already share the heap; no copying |
| Isolation, so a crash in one part cannot kill the others (e.g. browser tabs) | Processes | Each has its own address space |
| Many cheap workers for many small requests | Threads (usually from a pool) | Cheap to create and switch |
| Running a different program | A process (`fork` + `exec`) | A thread can only run code of the same program |

## 4.5 Concurrency vs Parallelism
- **Concurrency:** many tasks *make progress* by taking turns (even on a single core). *One chef juggling several dishes.*
- **Parallelism:** many tasks run *at the same instant* (needs multiple cores). *Several chefs cooking at once.*

### Worked example: 3 threads, 1 core versus 3 cores
Each block is 1 ms. A, B, C are threads.

| Time (ms) | 0 | 1 | 2 | 3 | 4 | 5 |
|-----------|---|---|---|---|---|---|
| 1 core | A | B | C | A | B | C |

On one core, only **one** thread runs at any instant, but all three make progress over time: **concurrency without parallelism**.

| Time (ms) | 0 | 1 |
|-----------|---|---|
| Core 1 | A | A |
| Core 2 | B | B |
| Core 3 | C | C |

On three cores, all three run at the same instant: **parallelism** (and also concurrency).

**Rule:** at any instant, the number of threads actually running is at most the number of cores (and, as 4.8 shows, at most the number of kernel threads the model gives the process). With 4 runnable threads on 2 cores, 2 run in parallel and all 4 progress concurrently.

## 4.6 Types of Parallelism
- **Data parallelism:** same operation on different pieces of data (e.g., 4 threads each summing a quarter of an array).
- **Task parallelism:** different operations on the same or different data.

| Scenario | Type |
|----------|------|
| 4 threads apply the same blur filter, each to a quarter of an image | Data |
| A media player: one thread decodes video, one decodes audio, one draws subtitles | Task |
| 8 threads each check a different block of student records for the same rule | Data |
| One thread compresses a file while another uploads the previous file | Task |

### Worked example: data parallelism on an array (C, Pthreads)
`a[i] = i + 1` for i = 0..99, so the array holds 1..100. Four threads each sum 25 elements into their own slot `part[id]`.

```c
void *sum(void *arg) {
    long id = (long)arg;
    for (int i = id * 25; i < (id + 1) * 25; i++)
        part[id] += a[i];
    return NULL;
}
```

| Thread id | Indices | Values | part[id] |
|-----------|---------|--------|----------|
| 0 | 0..24 | 1..25 | 325 |
| 1 | 25..49 | 26..50 | 950 |
| 2 | 50..74 | 51..75 | 1575 |
| 3 | 75..99 | 76..100 | 2200 |
| | | **Total** | **5050** |

Each thread writes only its **own** slot, so there is no race. Main must call `pthread_join` on all four before adding the slots.

### Amdahl's Law
**Amdahl's Law:** speed-up ≤ 1 / (S + (1 − S)/N), where S = serial fraction, N = number of cores.
Example: 25% serial, 4 cores → 1 / (0.25 + 0.75/4) = 1 / 0.4375 ≈ **2.29×** (not 4×).

#### Why does it work like this?
Split the original run time (call it 1) into two parts:
- The **serial part S** must run on one core, whatever N is. It still takes S.
- The **parallel part (1 − S)** is shared by N cores, so it takes (1 − S)/N.

New time = S + (1 − S)/N. Speed-up = old time ÷ new time = 1 / (S + (1 − S)/N).

As N grows very large, (1 − S)/N goes to 0, so the speed-up can **never** exceed **1/S**. With 25% serial, the limit is 1/0.25 = 4×, even with a million cores.

*Analogy:* a wedding buffet. Ten servers can fill plates faster, but every guest still walks through one single door. The door is the serial part: more servers cannot make the door wider.

#### Worked example A: speed-up table for S = 20%
| Cores N | (1 − S)/N | S + (1 − S)/N | Speed-up |
|---------|-----------|---------------|----------|
| 1 | 0.80 | 1.00 | 1.00× |
| 2 | 0.40 | 0.60 | 1.67× |
| 4 | 0.20 | 0.40 | 2.50× |
| 8 | 0.10 | 0.30 | 3.33× |
| 16 | 0.05 | 0.25 | 4.00× |
| ∞ | 0 | 0.20 | 5.00× (the limit 1/S) |

Doubling cores from 8 to 16 only moves 3.33× to 4×: **diminishing returns**.

#### Worked example B: using seconds instead of fractions
A job takes 100 s on one core; 40 s of it is serial. On 4 cores:
1. Serial part: still 40 s.
2. Parallel part: 60 s ÷ 4 = 15 s.
3. New time: 40 + 15 = 55 s.
4. Speed-up: 100 ÷ 55 ≈ 1.82×.

#### Worked example C: working backwards
On 4 cores a program measures a 2.5× speed-up. What is S, and what is the best possible speed-up?
1. 1 / (S + (1 − S)/4) = 2.5, so S + (1 − S)/4 = 0.4.
2. Multiply by 4: 4S + 1 − S = 1.6, so 3S = 0.6 and S = 0.2.
3. Limit = 1/S = 1/0.2 = **5×**.

#### Efficiency
**Efficiency = speed-up ÷ N.** It says how well the cores are used. 25% serial on 8 cores: speed-up = 1/(0.25 + 0.75/8) = 1/0.34375 ≈ 2.91×, efficiency ≈ 2.91/8 ≈ 36%.

## 4.7 User-Level vs Kernel-Level Threads

| | User-level threads (ULT) | Kernel-level threads (KLT) |
|--|---------------------------|----------------------------|
| Managed by | Thread library in user space | OS kernel |
| Kernel aware? | No (sees one process) | Yes |
| Creation/switch | Very fast | Slower |
| Blocking system call | **Blocks the entire process** | Only that thread blocks |
| Multi-core use | Cannot use multiple cores | Can |
| Examples | Green threads, old Java | Windows, Linux threads |

### Why does this table look like this?
Everything follows from one fact: **with pure user-level threads, the kernel sees only one schedulable thing, the process.**
- **Fast switch:** switching ULTs is just a library call that saves one set of registers and loads another. No trap into kernel mode is needed.
- **Blocking call blocks everything:** when one ULT calls a blocking `read()`, the kernel blocks the *only* thing it knows about, the process. The library never gets the CPU back to run the other ULTs.
- **No multi-core use:** the kernel gives the process one kernel thread, which runs on one core at a time. A CPU-bound job split into 4 ULTs on a 4-core machine takes about as long as with 1 thread.

Kernel-level threads are each known to the scheduler, so a blocked one does not stop the others, and several can run on different cores at once. The price is a system call (mode switch) for creating and switching them.

## 4.8 Multithreading Models

| Model | Mapping | Pros / Cons |
|-------|---------|-------------|
| **Many-to-One** | Many user threads → 1 kernel thread | Efficient, but one blocking call blocks all; no parallelism |
| **One-to-One** | Each user thread → 1 kernel thread | True concurrency; creating many threads is costly (Linux, Windows) |
| **Many-to-Many** | M user threads → N kernel threads (N ≤ M) | Flexible, but complex |
| **Two-level** | Many-to-many + allows binding a user thread to a kernel thread | Hybrid |

### Worked example: how many threads can run at the same instant?
The answer is the **smaller** of (kernel threads available to the process) and (cores).

| Model | User threads | Kernel threads | Cores | Max running at once |
|-------|--------------|----------------|-------|---------------------|
| Many-to-One | 8 | 1 | 4 | 1 |
| One-to-One | 6 | 6 | 4 | 4 |
| Many-to-Many | 10 | 4 | 8 | 4 |

### Analogy: taxis (kernel threads) and passengers (user threads)
- Many-to-one: one taxi for all passengers. If it gets stuck in traffic (a blocking call), nobody moves.
- One-to-one: every passenger gets a taxi. Nobody waits for another, but the city fills with taxis (kernel resources).
- Many-to-many: a fleet of N taxis shared by M passengers. A stuck taxi does not stop the rest.
- Two-level: as many-to-many, but a VIP passenger (say a real-time audio thread) can book a taxi of their own.

## 4.9 Thread Libraries
- **Pthreads** (POSIX): `pthread_create()`, `pthread_join()`.
- **Windows threads**.
- **Java threads** (`Thread` class, `Runnable`).

```c
pthread_t tid;
pthread_create(&tid, NULL, worker, NULL);  // start thread
pthread_join(tid, NULL);                   // wait for it
```

### Worked example: getting a result back with `pthread_join` (C)
```c
#include <pthread.h>
#include <stdio.h>
void *square(void *arg) {
    long n = (long)arg;
    return (void *)(n * n);         // result travels back as a void*
}
int main(void) {
    pthread_t t;
    void *res;
    pthread_create(&t, NULL, square, (void *)7L);
    pthread_join(t, &res);          // waits, then stores the return value in res
    printf("%ld\n", (long)res);     // 49
    return 0;
}
```
The four arguments of `pthread_create` are: where to store the thread ID, attributes (`NULL` = defaults), the function to run, and one `void *` argument for it.

### Same idea in Java and Python
**Java:** `start()` creates a new thread that calls `run()`. Calling `run()` yourself just runs the code in the *current* thread, like any method call. `join()` waits for the thread to finish. A thread object can be started only once (a second `start()` throws `IllegalThreadStateException`). A class that already extends another class should **implement `Runnable`**, because Java allows only one superclass.

**Python (`threading`):** `t.start()` starts the thread, `t.join()` waits. `join()` always returns `None`; the target's return value is thrown away, so store results in a shared list or object. Starting the same `Thread` twice raises `RuntimeError`. In the standard CPython build, the **Global Interpreter Lock (GIL)** lets only one thread run Python bytecode at a time, so CPU-bound pure-Python threads give little or no speed-up (I/O-bound threads still help).

### The golden rule for reading thread code
**A value written by a thread is only safe to read after `join` has returned.** Before that, the thread may not have run yet. Every "what does this print" question in this topic that has a single answer will have a `join` before the print.

## 4.10 Threading Issues
- **fork() and exec()** semantics in multithreaded programs: does `fork` duplicate all threads or only the calling one?
- **Thread cancellation:** *asynchronous* (terminate immediately) vs *deferred* (target thread checks periodically; safer).
- **Signal handling:** which thread receives a signal?
- **Thread-local storage (TLS):** data private to each thread.
- **Thread pools:** create a fixed number of threads in advance and reuse them. *Analogy:* a taxi stand with ready drivers instead of hiring a new driver for each passenger.

### fork() and exec() in more detail
- If the child calls `exec()` straight after `fork()`, copying all the threads is wasted work, because `exec()` replaces the whole program anyway. Duplicating **only the calling thread** is enough.
- If the child does **not** call `exec()` and needs to keep working like the parent, duplicating all threads may be wanted.
- POSIX `fork()` copies only the calling thread into the child.

### Cancellation in more detail
- **Asynchronous** cancellation stops the target at once. If it was holding a lock or halfway through writing a file, the lock is never released and the file may be left half-written.
- **Deferred** cancellation only sets a flag. The target stops when it reaches a **cancellation point** (for example a blocking call, or `pthread_testcancel()`). Trap: a pure computation loop with no cancellation point **never stops** under deferred cancellation.

### Signal handling in more detail
- A **synchronous** signal, such as `SIGSEGV` from a bad pointer or `SIGFPE` from dividing by zero, is delivered to **the thread that caused it**.
- An **asynchronous** signal sent to the process, such as `SIGINT` from Ctrl+C, is delivered to **one** thread that has not blocked it (threads choose what to block with `pthread_sigmask`).

### Thread-local storage in more detail
TLS gives each thread its own copy of a variable that still looks "global" inside the thread. Uses:
- `errno` in POSIX: each thread reads the error code of *its own* last failed call.
- A web server storing the current request ID so every log line from that thread can print it, without passing the ID through every function.

### Thread pools: worked capacity examples
- **Throughput:** a pool of 16 threads, each request holds a thread for 40 ms. One thread finishes 1000/40 = 25 requests per second, so 16 threads finish 16 × 25 = **400 requests/s**.
- **Finishing time:** 4 threads, 22 tasks of 3 s each, all queued at time 0. The tasks run in rounds of 4: 22/4 = 5.5, so 6 rounds are needed (round up). Time = 6 × 3 = **18 s**.
- **Why not one thread per request?** If creating a thread costs 0.5 ms and the task itself takes 2 ms, then 0.5/(0.5 + 2) = **20%** of the time is wasted on creation. Under heavy load, thousands of threads also use up memory (each needs a stack: 500 threads × 2 MB = 1000 MB) and the CPU spends its time switching between them.
- **Sizing rule of thumb** (from Java Concurrency in Practice): threads ≈ cores × (1 + wait time / compute time). For 8 cores and tasks that wait 75% of the time: 8 × (1 + 0.75/0.25) = 8 × 4 = 32 threads. For CPU-bound tasks (no waiting), threads ≈ cores.

## 4.11 Common Mistakes to Avoid
1. **Thinking each thread has its own globals.** Globals and `static` locals have one shared copy. Only ordinary locals (stack) and TLS variables are per thread.
2. **Reading a result before `join`.** Without `join`, main may print the old value.
3. **Passing `&i` from a loop to `pthread_create`.** Every thread gets the address of the *same* `i`, which main keeps changing. Pass the value (`(void *)(long)i`) or a separate array slot per thread.
4. **Calling `run()` instead of `start()` in Java.** No new thread is created.
5. **Expecting N cores to give N× speed-up.** Amdahl's law: the serial part limits it to at most 1/S.
6. **Thinking user-level threads use many cores.** With many-to-one, only one runs at a time, and one blocking call stops them all.
7. **Thinking a crash stays inside one thread.** A segfault or stack overflow ends the whole process.
8. **Mixing up concurrency and parallelism.** One core can be concurrent; only multiple cores can be parallel.
9. **Assuming deferred cancellation is instant.** It waits for a cancellation point.
10. **Rounding down when tasks run in rounds.** 22 tasks on 4 threads need 6 rounds, not 5.

## 4.12 Check Yourself (answers below)
1. A process has 6 user-level threads under a pure many-to-one library on an 8-core CPU. How many can run at the same instant?
2. In C, a thread function has `static int n = 0; n++;`. Three threads run it one after another (each joined before the next starts). What is `n` at the end?
3. A program is 10% serial. What is its speed-up on 8 cores, and what is the most it can ever reach?
4. A job takes 200 s on one core and 50 s of it is serial. How long does it take on 5 cores?
5. Which cancellation type should be used for a thread that holds a lock while updating a shared file, and why?
6. A pool has 10 threads and each request takes 25 ms. What is the maximum throughput?

**Answers:**

1. One. All user threads share one kernel thread, so only one runs at a time.
2. 3. A `static` local lives in the shared data section, so all three runs add to the same `n`.
3. 1 / (0.1 + 0.9/8) = 1 / 0.2125 ≈ 4.71×. The limit is 1/0.1 = 10×.
4. 50 + 150/5 = 50 + 30 = 80 s (speed-up 2.5×).
5. Deferred cancellation, because the thread stops only at a safe cancellation point, after it has finished the write and released the lock.
6. Each thread does 1000/25 = 40 requests per second, so 10 × 40 = 400 requests per second.

## 4.13 Quick Revision Box
- Thread = lightweight process; shares code/data/heap/files, own stack + registers + PC.
- Globals and `static` locals are shared; ordinary locals are per thread; TLS gives each thread its own copy.
- Threads share memory (a thread's write is seen by the others); `fork()` gives a separate copy.
- One crashing thread ends the whole process; separate processes give isolation.
- Concurrency = taking turns (1 core is enough); parallelism = same instant (needs cores).
- ULT: fast but one block = all block. KLT: true parallelism, slower.
- Models: Many-to-One, One-to-One, Many-to-Many (plus Two-level, which allows binding). Linux and Windows use One-to-One.
- Running at once ≤ min(kernel threads, cores).
- Amdahl's law limits speed-up by the serial portion: 1/(S + (1 − S)/N), never more than 1/S. Efficiency = speed-up/N.
- Read a thread's result only after `join`. Java: `start()` not `run()`. Python: `join()` returns `None`; the GIL blocks CPU parallelism.
- Deferred cancellation waits for a cancellation point; synchronous signals go to the thread that caused them.
- Thread pools reuse threads: throughput = threads × (1000 / ms per request).

---

# 5. CPU Scheduling

## 5.1 The Big Idea
When several processes are in the **ready queue**, the OS must choose **which one gets the CPU next**. The rule it uses is the **scheduling algorithm**.

A single CPU core can run only one process at a time. Everything else that is ready has to wait. The scheduler cannot make the total work smaller, but it can change **who waits and for how long**. A good choice makes users feel the system is fast; a bad one makes short jobs sit behind long ones.

Almost every NSCT question on this topic is one of three kinds:
1. **Draw the Gantt chart** for an algorithm and compute waiting, turnaround or response time.
2. **Pick the right algorithm** for a situation (interactive users, batch jobs, real-time deadlines).
3. **Name the problem and its fix** (convoy effect, starvation, aging, too small a quantum).

If you can draw a Gantt chart quickly and use three formulas, you can answer most of them.

### Analogy: A single doctor and many patients
The doctor (CPU) can see only one patient at a time. Who goes first? The one who came first? The one with the shortest problem? The most critical? Each rule is a different algorithm.

> **How to study this chapter:** for every worked example, cover the answer, draw the Gantt chart yourself on paper, then check. Drawing charts by hand is exactly the skill the test measures.

## 5.2 CPU-I/O Burst Cycle
A process alternates between **CPU burst** (computing) and **I/O burst** (waiting for I/O). Scheduling matters most at the CPU bursts.

```
CPU burst -> I/O burst -> CPU burst -> I/O burst -> ... -> CPU burst -> exit
```

- An **I/O-bound** process (text editor, web browser) has **many short CPU bursts** and spends most of its time waiting for keys, disk or network.
- A **CPU-bound** process (video encoder, simulation) has **a few long CPU bursts**.

### Why does it matter?
When a process starts an I/O burst it leaves the CPU free. A good scheduler hands the CPU to someone else at once, so the CPU and the I/O devices both stay busy. Most real bursts are short, so a scheduler that lets short bursts through quickly keeps devices busy and users happy.

## 5.3 Preemptive vs Non-Preemptive
- **Non-preemptive:** once the CPU is given, the process keeps it until it finishes or blocks. *A speaker who won't stop until finished.*
- **Preemptive:** the OS can take the CPU away (timer, higher priority arrival). *A moderator who cuts you off when time is up.*

Scheduling decisions occur when a process: (1) switches Running → Waiting, (2) Running → Ready, (3) Waiting → Ready, (4) terminates. Cases 1 and 4 are non-preemptive; 2 and 3 can be preemptive.

### Why are cases 1 and 4 "forced"?
In cases 1 and 4 the running process gives up the CPU by itself (it blocks or ends). The CPU is now empty, so **every** scheduler, even a non-preemptive one, must pick someone. In cases 2 and 3 the running process could keep going; only a **preemptive** scheduler takes the CPU away.

| Event | Example | Non-preemptive scheduler | Preemptive scheduler |
|-------|---------|--------------------------|----------------------|
| Running → Waiting | process calls `read()` on a disk | must choose a new process | must choose a new process |
| Running → Ready | timer interrupt | lets the runner continue | may switch |
| Waiting → Ready | disk I/O finishes | lets the runner continue | may switch (if the woken process is better) |
| Terminates | `exit()` | must choose a new process | must choose a new process |

**The dispatcher** is the part of the OS that actually gives the CPU to the chosen process (switch context, switch to user mode, jump to the right place). The time it takes is the **dispatch latency**, the cost of one context switch. This cost is why switching too often is bad.

## 5.4 Important Terms
| Term | Meaning |
|------|---------|
| **Arrival Time (AT)** | When the process enters the ready queue |
| **Burst Time (BT)** | CPU time needed |
| **Completion Time (CT)** | When the process finishes |
| **Turnaround Time (TAT)** | CT − AT (total time in system) |
| **Waiting Time (WT)** | TAT − BT (time spent waiting in ready queue) |
| **Response Time (RT)** | First time on CPU − AT |

### Why the formulas look like this
Picture the life of one process on a time line:

```
 arrives        first runs                         completes
   AT ------------- (first CPU) ------------------- CT
   |<-- response -->|
   |<------------------ turnaround ---------------->|
         turnaround = time running (BT) + time waiting (WT)
```

So `TAT = CT − AT` (whole stay), and since the stay is made of running plus waiting, `WT = TAT − BT`. Response time stops at the **first** run, which is why it matters for interactive users: it is how long you wait before anything happens.

### Worked example: one process, three numbers
P arrives at t = 1, first runs at t = 4, needs 5 ms of CPU in total, and completes at t = 13.
1. TAT = CT − AT = 13 − 1 = **12 ms**
2. WT = TAT − BT = 12 − 5 = **7 ms**
3. RT = first CPU − AT = 4 − 1 = **3 ms**

Note that WT (7) is bigger than RT (3): after its first run, P was preempted and waited again.

## 5.5 Scheduling Criteria
Maximise: **CPU utilisation, throughput** (jobs/unit time).
Minimise: **turnaround time, waiting time, response time**.

| Criterion | Who cares most | Example |
|-----------|----------------|---------|
| CPU utilisation | whoever pays for the machine | keep the CPU 90%+ busy |
| Throughput | batch systems | 4 jobs finish in 20 ms → 0.2 jobs per ms |
| Turnaround time | batch users | how long until my compile is done |
| Waiting time | everyone | time stuck in the ready queue |
| Response time | interactive users | how fast the editor reacts to a key |

The goals conflict. For example, Round Robin gives excellent response time but often a worse average waiting time than SJF. Every algorithm is a trade-off.

## 5.6 Scheduling Algorithms

### How to draw a Gantt chart (use this for every algorithm)
1. Write the process table (AT, BT, and priority if given).
2. Start at t = 0. Look at **who has arrived** by now.
3. Apply the algorithm's rule to pick one. If nobody has arrived, the CPU is **idle** until the next arrival.
4. Run it until it **finishes**, or (preemptive only) until the next **decision point**: a new arrival, or the quantum running out.
5. Repeat until all processes finish. Then read CT for each process and use the formulas.

**Tie-breaking:** if two processes are equal under the rule, most books pick the one that **arrived first** (and then the lower process number). Exam questions should state the rule; if they do, follow it exactly.

### (a) FCFS: First-Come, First-Served
- Non-preemptive. Queue like a ticket line.
- **Problem:** *Convoy effect*: a long process holds up many short ones (a truck blocking small cars on a one-lane road).

**Example:** P1 (BT 24), P2 (3), P3 (3), all arrive at 0, order P1, P2, P3.
```
| P1                       | P2 | P3 |
0                          24   27   30
```
WT: P1=0, P2=24, P3=27 → **Average = 17 ms**.
If the order were P2, P3, P1 → WT = 0, 3, 6 → average = **3 ms**. (Order matters hugely.)

#### Why does the convoy effect hurt so much?
In the first order, two processes each wait 24 ms or more just to do 3 ms of work. The long job's waiting time is 0 either way, so putting it first makes two jobs wait a lot and saves nobody anything. It also hurts devices: while I/O-bound jobs sit behind a CPU-bound job, their disks are idle.

#### Worked example: FCFS with arrival times and an idle gap
| Process | AT | BT |
|---------|----|----|
| P1 | 0 | 3 |
| P2 | 1 | 5 |
| P3 | 3 | 2 |
| P4 | 11 | 4 |

```
| P1 | P2      | P3 | idle | P4      |
0    3         8    10     11        15
```
Trace: P1 runs 0-3. P2 (arrived at 1) runs 3-8. P3 (arrived at 3) runs 8-10. Nobody is ready at 10, so the CPU is idle until P4 arrives at 11.

| Process | CT | TAT = CT − AT | WT = TAT − BT |
|---------|----|---------------|---------------|
| P1 | 3 | 3 | 0 |
| P2 | 8 | 7 | 2 |
| P3 | 10 | 7 | 5 |
| P4 | 15 | 4 | 0 |

Average WT = 7 / 4 = **1.75 ms**, average TAT = 21 / 4 = **5.25 ms**. CPU utilisation = 14 busy ms out of 15 = **93.3%** (the 1 ms gap is idle).

### (b) SJF: Shortest Job First
- Picks the process with the smallest next CPU burst.
- **Provably gives the minimum average waiting time.**
- Problem: you can't truly know the next burst (it is *predicted* using exponential averaging: τₙ₊₁ = α·tₙ + (1 − α)·τₙ). Long jobs may **starve**.
- *Analogy:* Express checkout lane at a supermarket.

On the example above (all arrive at 0): order P2, P3, P1 → average WT = **3 ms**.

#### Why is SJF optimal? (the swap argument)
Take two jobs next to each other, a long one L and a short one S.
- If L goes first, S waits L extra time.
- If S goes first, L waits only S extra time.

Since S < L, putting S first lowers the total wait by L − S, and no other job is affected. Keep swapping until no long job is ahead of a short one: that is SJF order, and the total (and average) waiting time can go no lower.

#### Predicting the next burst: exponential averaging
τₙ₊₁ = α·tₙ + (1 − α)·τₙ, where tₙ is the burst that just happened and τₙ was the old prediction.
- α = 0: τₙ₊₁ = τₙ. The prediction never changes; history is ignored.
- α = 1: τₙ₊₁ = tₙ. Only the last burst counts.
- α = 0.5 (common): recent and past history count equally.

**Worked example:** α = 0.5, first guess τ₀ = 10 ms, actual bursts 6 ms then 4 ms.

| Step | Actual burst tₙ | Calculation | New prediction |
|------|-----------------|-------------|----------------|
| 1 | 6 | 0.5 × 6 + 0.5 × 10 | τ₁ = 8 |
| 2 | 4 | 0.5 × 4 + 0.5 × 8 | τ₂ = 6 |

The prediction moves towards the real bursts but does not jump straight to them. SJF compares the **new predictions**, not the last bursts.

#### Worked example: non-preemptive SJF with arrival times
| Process | AT | BT |
|---------|----|----|
| P1 | 0 | 6 |
| P2 | 2 | 2 |
| P3 | 3 | 5 |
| P4 | 4 | 1 |

```
| P1           | P4 | P2   | P3        |
0              6    7      9           14
```
Trace: at t = 0 only P1 is there, so it runs 0-6 and cannot be interrupted. At t = 6 the ready jobs are P2 (2), P3 (5), P4 (1): P4 is shortest. Then P2, then P3.

WT: P1 = 0, P2 = 9 − 2 − 2 = 5, P3 = 14 − 3 − 5 = 6, P4 = 7 − 4 − 1 = 2. **Average = 13 / 4 = 3.25 ms.**

### (c) SRTF: Shortest Remaining Time First (preemptive SJF)
If a new process arrives with a burst shorter than the **remaining** time of the running one, it preempts.

**Example:**
| Process | AT | BT |
|---------|----|----|
| P1 | 0 | 8 |
| P2 | 1 | 4 |
| P3 | 2 | 9 |
| P4 | 3 | 5 |

Gantt chart:
```
| P1 | P2      | P4        | P1             | P3              |
0    1         5           10               17                26
```
- t=1: P2 (4) < P1 remaining (7) → preempt.
- t=5: ready = P1(7), P3(9), P4(5) → P4 runs.
- t=10: P1(7) next, then P3.

WT = TAT − BT:
- P1: CT 17 → TAT 17 → WT 9
- P2: CT 5 → TAT 4 → WT 0
- P3: CT 26 → TAT 24 → WT 15
- P4: CT 10 → TAT 7 → WT 2
**Average WT = (9+0+15+2)/4 = 6.5 ms.**

#### Worked example: SRTF on the same table as the SJF example
Same four processes: P1 (0, 6), P2 (2, 2), P3 (3, 5), P4 (4, 1). Keep a "remaining time" column and update it at every arrival.

| Time | Event | Remaining (P1, P2, P3, P4) | Runs next |
|------|-------|----------------------------|-----------|
| 0 | P1 arrives | 6, -, -, - | P1 |
| 2 | P2 arrives (2 < P1's 4) | 4, 2, -, - | P2 (preempts) |
| 3 | P3 arrives (5 > P2's 1) | 4, 1, 5, - | P2 continues |
| 4 | P2 done; P4 arrives | 4, 0, 5, 1 | P4 |
| 5 | P4 done | 4, 0, 5, 0 | P1 |
| 9 | P1 done | 0, 0, 5, 0 | P3 |

```
| P1   | P2   | P4 | P1        | P3        |
0      2      4    5           9           14
```
WT: P1 = 9 − 0 − 6 = 3, P2 = 0, P3 = 14 − 3 − 5 = 6, P4 = 0. **Average = 9 / 4 = 2.25 ms**, lower than the 3.25 ms of non-preemptive SJF on the same jobs. Being allowed to preempt lets the short jobs P2 and P4 jump in.

**Count carefully:** this chart has 1 preemption (P1 at t = 2) but 4 context switches. P4 starting at t = 4 is not a preemption, because P2 had just finished.

### (d) Priority Scheduling
- Each process has a priority (smaller number = higher priority in most books, but *read the question*).
- Can be preemptive or non-preemptive.
- **Problem: starvation** of low-priority processes.
- **Solution: aging** → gradually increase the priority of waiting processes. *Analogy:* a patient who has waited for hours gets moved up the queue.

SJF is really a special case of priority scheduling: the "priority" is the predicted burst length.

#### Worked example: preemptive priority
Smaller number = higher priority.

| Process | AT | BT | Priority |
|---------|----|----|----------|
| P1 | 0 | 5 | 3 |
| P2 | 2 | 2 | 1 |
| P3 | 3 | 4 | 2 |

```
| P1   | P2   | P3        | P1     |
0      2      4           8        11
```
Trace: P1 runs alone from 0. At t = 2, P2 (priority 1) beats P1 (3) and preempts it. At t = 3, P3 (priority 2) arrives but P2 (1) is still higher, so P2 continues to 4. Then P3 (2) beats P1 (3) and runs 4-8. P1 finishes 8-11.

| Process | CT | TAT | WT | RT |
|---------|----|-----|----|----|
| P1 | 11 | 11 | 6 | 0 |
| P2 | 4 | 2 | 0 | 0 |
| P3 | 8 | 5 | 1 | 1 |

Average WT = 7 / 3 ≈ **2.33 ms**; average RT = 1 / 3 ≈ **0.33 ms**. Under non-preemptive priority (P1 0-5, P2 5-7, P3 7-11) the average WT happens to be the same here, but the average response time rises to 7 / 3 ≈ 2.33 ms because the important jobs must wait for P1.

### (e) Round Robin (RR)
- Designed for **time-sharing**. Each process gets a fixed **time quantum (q)**; if not done, goes to the back of the queue.
- Preemptive. Fair; good response time.
- **Large q → behaves like FCFS. Very small q → too many context switches** (overhead).
- Rule of thumb: ~80% of CPU bursts should be shorter than q.
- *Analogy:* Kids taking turns on a swing, each for 2 minutes.

**Example:** P1 (24), P2 (3), P3 (3), q = 4.
```
| P1 | P2 | P3 | P1 | P1 | P1 | P1 | P1 |
0    4    7    10   14   18   22   26   30
```
WT: P1 = 30 − 24 = 6, P2 = 7 − 3 = 4 (finished at 7, burst 3), P3 = 10 − 3 = 7 → **Average = 5.67 ms**.

Compare response times on this example: RR gives first runs at 0, 4, 7 (average 11 / 3 ≈ 3.67 ms) while FCFS gives 0, 24, 27 (average 17 ms). That is why RR is used for interactive systems.

#### Why does the quantum size matter?
- If q is **bigger than every burst**, nobody is ever cut off, so processes run to completion in queue order: that is FCFS.
- If q is **tiny**, each slice of useful work pays for a context switch. With quantum q and switch cost s, when every quantum is used fully the useful share of CPU time is **q / (q + s)**. Example: q = 4 ms, s = 1 ms → 4 / 5 = **80%** useful, 20% overhead. With q = 1 ms and s = 0.5 ms, only 1 / 1.5 ≈ 67% is useful.
- With n processes in the queue, each one waits at most (n − 1) × q before its next turn. This bound is what gives RR its good response time.

**Worked example: picking q by the 80% rule.** Measured bursts (ms): 2, 3, 3, 4, 5, 5, 6, 7, 12, 20. With q = 7 only 7 bursts are shorter (70%). With q = 8, the 7 ms burst counts too: 8 of 10 = 80%. So q = 8 ms meets the rule.

#### The queue-order convention (read the question!)
When a process's quantum ends at the **same instant** a new process arrives, books differ on who goes into the queue first. The common convention (and the one used in most exam keys) is: **the newly arrived process joins the queue before the preempted one**. A process that arrived earlier is always ahead of both.

**Worked example:** P1 (0, 4), P2 (1, 3), P3 (2, 2), q = 2.

Newcomer first (P3 arrives at t = 2, the moment P1 is preempted, so P3 goes ahead of P1):
```
| P1   | P2   | P3   | P1   | P2 |
0      2      4      6      8    9
```
Preempted first (P1 goes back ahead of P3):
```
| P1   | P2   | P1   | P3   | P2 |
0      2      4      6      8    9
```
P1 finishes at 8 in the first chart but at 6 in the second, and P3 at 6 versus 8. (Here the average WT, 11 / 3 ≈ 3.67 ms, happens to be the same, but in other examples it is not.) Always check which rule the question states.

#### Worked example: RR with a context-switch cost
P1 (6), P2 (3), P3 (2), all at 0, q = 2, and each switch to a **different** process costs 1 ms.
```
| P1 |cs| P2 |cs| P3 |cs| P1 |cs| P2 |cs| P1 |
0    2  3    5  6    8  9   11 12   13 14   16
```
11 ms of real work + 5 switches = finish at **16 ms** instead of 11 ms.

### (f) Multilevel Queue Scheduling
Ready queue split into separate queues (e.g., foreground/interactive with RR, background/batch with FCFS). A process **permanently** belongs to one queue. Scheduling **between** queues is by fixed priority or time slice.

With **fixed priority** between queues, a lower queue runs only when every higher queue is empty, so a busy foreground can **starve** the background. With a **time slice** between queues (for example 80% foreground, 20% background), every queue is guaranteed some CPU.

*Analogy:* separate counters at a bank for VIP customers and regular customers. You stay at the counter you were sent to.

### (g) Multilevel Feedback Queue (MLFQ)
Like multilevel queue, but processes **can move between queues**. Uses too much CPU → moved down; waits too long → moved up (aging). Most flexible and complex; basis of real OS schedulers.

**Typical setup:** Q0 (RR, q = 8 ms), Q1 (RR, q = 16 ms), Q2 (FCFS). New jobs enter Q0. A job that uses its **full** quantum drops one level. A job that **blocks for I/O** before its quantum ends stays where it is.

**Worked example:** a job with a 40 ms burst runs alone.

| Queue | CPU time given | Burst left after |
|-------|----------------|------------------|
| Q0 (q = 8) | 8 ms | 32 ms → drops to Q1 |
| Q1 (q = 16) | 16 ms | 16 ms → drops to Q2 |
| Q2 (FCFS) | 16 ms | 0, finishes |

#### Why MLFQ works
An editor that runs 1 ms bursts never uses a full 8 ms quantum, so it stays in Q0 and gets fast response. A long simulation uses every quantum and sinks to Q2, where it runs when the interactive jobs are idle. The scheduler learns which jobs are short **from their behaviour**, so it approximates SJF without knowing burst lengths in advance.

### (h) Extra for exams: HRRN (Highest Response Ratio Next)
Non-preemptive. At each decision, compute for every waiting process:

**Response ratio = (waiting time so far + burst) / burst**

and run the one with the **highest** ratio. Short jobs start with a high ratio (like SJF), but a long job's ratio grows as it waits, so it cannot starve. HRRN is SJF with built-in aging.

**Worked example:** P1 (0, 4), P2 (1, 6), P3 (2, 3), P4 (3, 2).
- P1 runs 0-4.
- t = 4: P2 (3 + 6) / 6 = 1.50; P3 (2 + 3) / 3 = 1.67; P4 (1 + 2) / 2 = 1.50 → **P3** runs 4-7. (SJF would have picked P4.)
- t = 7: P2 (6 + 6) / 6 = 2.00; P4 (4 + 2) / 2 = 3.00 → **P4** runs 7-9, then P2 9-15.

```
| P1     | P3    | P4  | P2         |
0        4       7     9            15
```

## 5.7 Comparison Table
| Algorithm | Preemptive? | Starvation? | Notes |
|-----------|-------------|-------------|-------|
| FCFS | No | No | Convoy effect, simple |
| SJF | No | Yes | Optimal avg WT |
| SRTF | Yes | Yes | Optimal avg WT among preemptive |
| Priority | Both | Yes (fix: aging) | |
| RR | Yes | No | Good response time |
| MLQ | Depends | Possible | Fixed queues |
| MLFQ | Yes | Controlled | Adaptive |
| HRRN | No | No | SJF with built-in aging |

### Worked example: same jobs, three algorithms
P1 (6), P2 (2), P3 (4), P4 (3), all at t = 0 in that order.

| Algorithm | Order / chart | Waits (P1..P4) | Avg WT |
|-----------|---------------|----------------|--------|
| FCFS | P1 0-6, P2 6-8, P3 8-12, P4 12-15 | 0, 6, 8, 12 | 6.50 |
| SJF | P2 0-2, P4 2-5, P3 5-9, P1 9-15 | 9, 0, 5, 2 | 4.00 |
| RR, q = 2 | P1, P2, P3, P4, P1, P3, P4, P1 (ends 15) | 9, 2, 8, 10 | 7.25 |

SJF wins on waiting time. RR has the best response time (first runs at 0, 2, 4, 6, average 3 ms) but here its average waiting time is even worse than FCFS. "Best" depends on which criterion you are asked about.

## 5.8 Other Topics
- **Multiprocessor scheduling:** asymmetric (one master CPU) vs symmetric (SMP, each CPU self-schedules). **Processor affinity** keeps a process on the same CPU (to reuse cache). **Load balancing** (push/pull migration) spreads work.
- **Real-time scheduling:** **Rate Monotonic** (static priority; shorter period → higher priority) and **Earliest Deadline First (EDF)** (dynamic priority).

### More on multiprocessors
- **Soft affinity:** the OS tries to keep a process on the same CPU but may move it. **Hard affinity:** the process may run only on the CPUs it names (Linux `sched_setaffinity`).
- **Push migration:** a periodic task checks each CPU's load and pushes work off overloaded CPUs. **Pull migration:** an idle CPU pulls a waiting task from a busy one.
- Load balancing and affinity pull in opposite directions: a moved process loses its warm cache.
- *Analogy:* checkout counters at a supermarket. Affinity is staying with the cashier who already scanned half your items; load balancing is a new cashier calling "next customer here!".

### More on real-time scheduling
Each periodic task has a CPU time **C** per period **T** (deadline = end of the period). Its **utilisation** is C / T, and the total is U = Σ C / T.

- **Rate Monotonic (RM):** static priorities, shorter period = higher priority. RM is **guaranteed** to meet all deadlines if U ≤ n(2^(1/n) − 1): about **0.828 for 2 tasks**, 0.780 for 3 tasks, approaching ln 2 ≈ 0.693 for many tasks. Above the bound RM *might* still work, but there is no guarantee.
- **EDF:** at every moment run the task whose deadline is nearest. On one CPU, EDF meets all deadlines whenever **U ≤ 1**.

**Worked example (bound test):** T1 (C = 20, T = 50), T2 (C = 35, T = 100). U = 0.40 + 0.35 = 0.75 ≤ 0.828, so RM is guaranteed.

**Worked example (RM fails, EDF works):** T1 (C = 2, T = 5), T2 (C = 4, T = 7). U = 0.4 + 0.571 ≈ 0.97, above 0.828 but below 1.

| Time | 0-2 | 2-5 | 5-7 | at t = 7 |
|------|-----|-----|-----|----------|
| RM runs | T1 | T2 | T1 (new period) | T2 has done 3 of 4 ms → **missed deadline** |

EDF, with U ≤ 1, meets every deadline for this set (checked over the full 35 ms hyperperiod).

## 5.9 Quick Formulas
- TAT = CT − AT
- WT = TAT − BT
- RT = First CPU − AT
- CPU utilisation = (busy time / total time) × 100
- Throughput = processes completed / time taken
- RR useful CPU share (every quantum used fully) = q / (q + s), where s = context-switch time
- Exponential average: τₙ₊₁ = α·tₙ + (1 − α)·τₙ
- HRRN ratio = (waiting + burst) / burst
- RM bound: U ≤ n(2^(1/n) − 1); EDF: U ≤ 1

**Check yourself with this rule:** for every process, WT also equals the sum of the gaps in the Gantt chart between its arrival and its completion when it was not running. If your two ways of computing WT disagree, you have made a mistake.

## 5.10 Thread Scheduling

On systems that support threads, the OS schedules **kernel level threads**, not processes. User level threads are mapped onto kernel threads by the thread library.

- **Contention scope:**
  - **Process Contention Scope (PCS):** the thread library schedules user threads onto available LWPs/kernel threads **within one process** (many to one and many to many models). Priorities are set by the programmer.
  - **System Contention Scope (SCS):** the kernel decides which kernel thread runs on a CPU, competing with **all threads in the system**. One to one systems (Windows, Linux) use **only SCS**.
- **Pthreads** lets you request a scope: `pthread_attr_setscope(&attr, PTHREAD_SCOPE_SYSTEM)` or `PTHREAD_SCOPE_PROCESS` (Linux and macOS allow only SYSTEM).
- **Lightweight process (LWP):** a virtual processor between user threads and kernel threads in the many to many model.
- **Linux** schedules threads and processes the same way ("tasks") with the Completely Fair Scheduler (CFS), which gives each task CPU time in proportion to its weight using a red black tree ordered by virtual run time.
- **Multicore issues:** processor affinity, load balancing, and **memory stall** (a core waits for memory; **hardware multithreading / hyper threading** lets a core switch to another thread during the stall).

**Exam tip:** "competition among threads of the same process" → **PCS**; "competition among all threads in the system" → **SCS**.

### What actually happens on Linux (C, glibc)
```c
pthread_attr_t attr;
pthread_attr_init(&attr);
int r = pthread_attr_setscope(&attr, PTHREAD_SCOPE_PROCESS);
/* On Linux r == ENOTSUP: only PTHREAD_SCOPE_SYSTEM is supported. */
```

### How CFS picks the next task
- Each task has a **virtual runtime (vruntime)**: the CPU time it has used, scaled by its weight. A high-priority (low nice value, heavy weight) task's vruntime grows **more slowly**.
- CFS always runs the task with the **smallest vruntime**, the leftmost node of the red-black tree (found in O(1) via a cached pointer; insert and remove are O(log n)).
- Example: vruntimes A = 120, B = 95, C = 140 → CFS runs **B**, whatever the weights are. Weights decide how fast each vruntime grows afterwards.

### Memory stall in numbers
A core that waits about 100 ns for main memory could have executed hundreds of instructions. With two hardware threads, when thread 1 stalls the core switches to thread 2 in a few cycles. The OS sees each hardware thread as a separate **logical CPU**, so a 4-core chip with 2 threads per core appears as 8 CPUs.

## 5.11 Common Mistakes to Avoid
1. **Forgetting to subtract arrival time:** WT = CT − BT is only right when AT = 0. Always use WT = (CT − AT) − BT.
2. **Using the start time as the waiting time in preemptive algorithms:** a preempted process waits again later. Use TAT − BT, or add up all its gaps.
3. **Letting SJF preempt:** plain SJF is non-preemptive. Only SRTF interrupts a running process.
4. **Comparing a newcomer with the runner's full burst in SRTF:** compare with the runner's **remaining** time.
5. **Running a process before it arrives:** at every decision, only processes with AT ≤ current time are candidates. If none, the CPU is idle.
6. **Mixing up the priority direction:** "smaller number = higher priority" is common but not universal. Read the question.
7. **Ignoring the RR queue convention:** when an arrival and a quantum expiry happen at the same moment, follow the rule the question gives (usually newcomer first).
8. **Counting context switches as preemptions:** a switch after a process finishes is not a preemption.
9. **Thinking starvation happens in RR or FCFS:** both serve everyone in turn. Starvation belongs to SJF, SRTF and priority (fixed by aging).
10. **Thinking a huge quantum is "safe":** RR with a very large q is just FCFS, with the convoy effect.
11. **Treating the RM bound as a failure test:** above n(2^(1/n) − 1), RM is *not guaranteed*, which is not the same as "fails".
12. **Integer division in code:** `sum / 4` with an `int` sum loses the .5 of 6.5 ms. Use `sum / 4.0`.

## 5.12 Check Yourself (answers below)
1. A process arrives at t = 1, has a burst of 4 ms and completes at t = 12. What are its TAT and WT?
2. P1 (8), P2 (4), P3 (2) all arrive at t = 0 in that order. What is the average WT under FCFS and under SJF?
3. P1 (7), P2 (2), P3 (4) all arrive at t = 0 in that order. Using RR with q = 3, draw the Gantt chart and find the average WT.
4. With α = 0.5, the old prediction is 8 ms and the burst that just ended was 12 ms. What is the new prediction?
5. Two threads of the same process compete for the LWPs that the thread library manages. Is this PCS or SCS?
6. Three periodic tasks have total utilisation 0.76. Is Rate Monotonic guaranteed to meet all deadlines?

**Answers:**

1. TAT = 12 − 1 = 11 ms; WT = 11 − 4 = 7 ms.
2. FCFS: waits 0, 8, 12, average 20 / 3 ≈ 6.67 ms. SJF: order P3, P2, P1 with waits 0, 2, 6, average 8 / 3 ≈ 2.67 ms.
3. P1 0-3, P2 3-5, P3 5-8, P1 8-11, P3 11-12, P1 12-13. CT: P1 13, P2 5, P3 12. WT: 13 − 7 = 6, 5 − 2 = 3, 12 − 4 = 8. Average = 17 / 3 ≈ 5.67 ms.
4. 0.5 × 12 + 0.5 × 8 = 10 ms.
5. PCS (process contention scope): competition among threads of the same process.
6. Yes. The bound for 3 tasks is 3(2^(1/3) − 1) ≈ 0.780, and 0.76 ≤ 0.780.

## 5.13 Quick Revision Box
- SJF/SRTF = minimum average waiting time.
- RR = fair, depends on quantum.
- Priority → starvation → fix by aging.
- FCFS → convoy effect.
- TAT = CT − AT; WT = TAT − BT; RT = first CPU − AT. Always subtract the arrival time.
- Non-preemptive schedulers decide only when a process blocks or ends; preemptive ones also on timer and arrivals.
- SRTF compares a newcomer with the **remaining** time of the runner.
- RR: huge q → FCFS; tiny q → switch overhead; useful share = q / (q + s); aim for ~80% of bursts shorter than q.
- RR ties: follow the stated convention (usually a newcomer joins before the preempted process).
- Exponential averaging: α = 0 keeps the old guess, α = 1 copies the last burst.
- MLQ = fixed queues (background can starve); MLFQ = jobs move (full quantum → down, waiting long → up).
- HRRN: ratio = (wait + burst) / burst; SJF with built-in aging.
- RM: shorter period = higher priority, guaranteed if U ≤ n(2^(1/n) − 1) (0.828 for 2 tasks). EDF: works if U ≤ 1.
- Affinity keeps cache warm; push/pull migration balances load. Memory stall → hardware multithreading.
- PCS = threads of one process; SCS = all threads in the system (Linux and Windows use only SCS). CFS runs the smallest vruntime.

---

# 6. Synchronisation and Semaphores

## 6.1 The Big Idea
Modern programs run many threads or processes at once. When they only use their **own** data, nothing can go wrong. Trouble starts when two of them touch the **same shared data** and at least one of them **changes** it.

The CPU can switch from one thread to another **between any two machine instructions**. A line that looks like one step in C, such as `count++`, is really three steps (load, add, store). If a switch lands in the middle, one thread's work can be overwritten by the other.

**Synchronisation** means adding rules so that, whatever order the CPU picks, the answer is always correct. The tools in this chapter (Peterson's algorithm, atomic instructions, mutex locks, semaphores and monitors) are all different ways to build those rules.

> **How to study this chapter:** for every trace table, cover the right-hand columns and fill them in yourself. NSCT questions on this topic are mostly "trace the semaphore value", "list the possible outputs" and "spot the bug".

## 6.2 The Problem: Race Condition
When multiple processes/threads access **shared data** at the same time and the final result **depends on the order** of execution, we have a **race condition**.

### Classic example: Shared bank account
Balance = 1000. Thread A deposits 100, Thread B withdraws 100.
Both do: `read balance → modify → write balance`.
```
A: reads 1000
B: reads 1000
A: writes 1100
B: writes 900     ← final = 900, but should be 1000!
```
The deposit was **lost**.

### Analogy: Two people editing the same Google Sheet cell offline
Both change it, both save, one change overwrites the other.

### Why does it happen?
Each thread copies the shared value into its **own register**, changes the copy, and writes the copy back. If both threads copy **before** either writes, each copy is based on the old value. The last writer wins and the other update vanishes. This is called a **lost update**.

### Worked example: every possible ending of the bank account
Try all orders of the six steps (A: read, add 100, write; B: read, subtract 100, write):

| Order (simplified) | Final balance | Correct? |
|------|------|------|
| A finishes completely, then B | 1000 | Yes |
| B finishes completely, then A | 1000 | Yes |
| Both read 1000, A writes last | 1100 | No, withdrawal lost |
| Both read 1000, B writes last | 900 | No, deposit lost |

So the possible results are **900, 1000 and 1100**. Only 1000 is right. A program with a race condition is not "always wrong"; it is wrong **only sometimes**, which is why these bugs are so hard to find in testing.

### Worked example: `count++` in two threads
`count = 0`. Each of two threads runs `count++` once. In machine steps:
```
load  r, count      // r = count
add   r, 1          // r = r + 1
store count, r      // count = r
```
| Step | Thread 1 (r1) | Thread 2 (r2) | count |
|------|------|------|------|
| T1 load | 0 | - | 0 |
| T2 load | 0 | 0 | 0 |
| T1 add, store | 1 | 0 | 1 |
| T2 add, store | 1 | 1 | **1** |

The result is 1, not 2. With two threads the possible results are **{1, 2}**; with three threads each doing one `count++`, they are **{1, 2, 3}**.

## 6.3 Critical Section Problem
**Critical section (CS):** the part of code that accesses shared resources.

```
do {
    [ Entry section ]      ← ask permission
        CRITICAL SECTION
    [ Exit section ]       ← release
        remainder section
} while (true);
```

### Three requirements for any solution
1. **Mutual Exclusion:** only one process in CS at a time.
2. **Progress:** if no one is in CS, only those wanting to enter decide who goes next, and the decision can't be postponed forever.
3. **Bounded Waiting:** a limit on how many times others can enter before a waiting process gets its turn (no starvation).

**Analogy:** A single-person restroom with a key. (Mutual exclusion: one person at a time. Progress: if it's free, someone who wants it can take it. Bounded waiting: you won't wait forever while others cut in.)

### Why three rules and not one?
Mutual exclusion alone is easy: never let anyone in! That is "safe" but useless. **Progress** stops that cheat: a free critical section must not stay empty when someone wants it. **Bounded waiting** stops a third failure: a process that keeps losing the race to others forever (starvation).

### Worked example: strict alternation breaks progress
Shared `int turn = 0;`
```c
// Process 0                     // Process 1
while (turn != 0) ;              while (turn != 1) ;
   // CRITICAL SECTION              // CRITICAL SECTION
turn = 1;                        turn = 0;
```
- Mutual exclusion: **holds**. `turn` is either 0 or 1, so only one process can pass its loop.
- Progress: **fails**. Suppose P0 leaves the CS (turn = 1) and wants to enter again, but P1 is busy in its remainder section and does not want the CS. P0 must wait for P1, a process that is not even interested. The CS is free, yet nobody can use it.

## 6.4 Software Solution: Peterson's Algorithm (2 processes)
Shared: `boolean flag[2]; int turn;`
```c
// Process i  (j = other process)
flag[i] = true;       // I want to enter
turn = j;             // but you go first if you also want
while (flag[j] && turn == j);   // wait
   // CRITICAL SECTION
flag[i] = false;      // I'm done
```
Satisfies all three requirements. *Analogy: two polite people at a door, each saying "after you".*

### Why does it work?
- `flag` says **who wants** to enter.
- `turn` breaks a tie: whoever writes `turn` **last** has given way, so the **other** one goes first.
- A process waits only when the other one wants in **and** it is the other's turn. If the other does not want in (`flag[j] == false`), it enters at once, so progress holds.
- After P(i) leaves it sets `flag[i] = false`; if it tries again it sets `turn = j`, so a waiting P(j) gets in next. Nobody waits for more than one turn: bounded waiting holds.

### Worked example: both want to enter at the same time
| Step | flag[0] | flag[1] | turn | Note |
|------|------|------|------|------|
| P0: flag[0] = true | T | F | ? | |
| P1: flag[1] = true | T | T | ? | |
| P0: turn = 1 | T | T | 1 | P0 gives way |
| P1: turn = 0 | T | T | 0 | P1 gives way last |
| P0 checks: flag[1] && turn == 1? | | | 0 | false, **P0 enters** |
| P1 checks: flag[0] && turn == 0? | | | 0 | true, P1 waits |

The process that wrote `turn` **first** enters, because the later write cancelled it.

### What breaks if you change a line?
| Change | Result (checked by trying every order) |
|------|------|
| `turn = i;` instead of `turn = j;` | Mutual exclusion **fails**: both can be in the CS |
| Remove `turn`, wait only `while (flag[j]);` | Mutual exclusion holds, but **deadlock**: both set their flag and wait forever |
| Check `flag[j]` **before** setting `flag[i]` | Mutual exclusion **fails**: both see the other's flag as false |

> **Exam note:** on modern multi-core CPUs, the hardware and compiler may reorder memory writes, so plain Peterson's code can fail unless memory barriers are added. That is why real systems use hardware atomic instructions instead.

## 6.5 Hardware Support
- **Disable interrupts:** works on a single CPU only, risky.
- **Atomic instructions:** `TestAndSet()` and `Swap()` (execute as one uninterruptible step).
```c
boolean TestAndSet(boolean *lock) {
    boolean old = *lock;
    *lock = true;
    return old;
}
// Entry: while (TestAndSet(&lock));   // spin
// Exit : lock = false;
```
- Uses **busy waiting** (spinlock): wastes CPU while waiting, but good for very short waits and multi-core.

### Why disabling interrupts is not enough
On one CPU, a thread can only lose the CPU through an interrupt (for example the timer). Turning interrupts off means nobody can switch it out. On a **multi-core** machine the other cores keep running and can still touch the shared data, so it does not give mutual exclusion. It is also dangerous: a user program that never turns interrupts back on freezes the system.

### Worked example: tracing TestAndSet
`lock = false`. Three calls happen one after another:

| Call | Old value returned | lock after | Meaning |
|------|------|------|------|
| T1: TestAndSet(&lock) | false | true | T1 sees "was free", leaves the loop, enters CS |
| T2: TestAndSet(&lock) | true | true | T2 sees "was taken", keeps spinning |
| T1 exit: lock = false | - | false | lock released |
| T2: TestAndSet(&lock) | false | true | T2 now enters |

The trick: reading the old value **and** setting `true` happen as **one** step, so two threads can never both get `false`.

**Limitation:** this simple spinlock gives mutual exclusion and progress, but **not bounded waiting**. A thread can be unlucky and lose the race every time the lock is released.

## 6.6 Mutex Locks
A **mutex** (mutual exclusion lock) has two operations: `acquire()` and `release()`.
*Analogy: the key to a toilet.* Only the one who took the lock can release it.

### Spin or sleep? A quick calculation
When the lock is busy, a thread can **spin** (keep checking) or **block** (sleep and be woken later). Blocking costs two context switches (sleep, then wake).

Example: the lock holder on another core will release it in about **1 µs**. A context switch costs **3 µs**.
- Spin: waste about 1 µs.
- Block: 2 × 3 = 6 µs.

Spinning is cheaper here. If the lock were held for 2 ms (for example during disk I/O), blocking would win easily. Rule of thumb: **spin only when the expected wait is shorter than two context switches, and only on a multi-core machine.** On a single CPU, spinning is pointless: the holder cannot run while you spin, so you burn your whole time slice.

## 6.7 Semaphores
A **semaphore** is an **integer variable** accessed only through two atomic operations:

```
wait(S)   // also P(), down()          signal(S)  // also V(), up()
{                                       {
   while (S <= 0) ;  // busy wait           S++;
   S--;                                 }
}
```
- `wait(S)`: decrement; if S would go below 0, the process blocks.
- `signal(S)`: increment; wake up one waiting process.

(P and V come from the Dutch words used by Dijkstra, who invented semaphores.)

### Types
| Type | Value range | Use |
|------|-------------|-----|
| **Binary semaphore** | 0 or 1 | Works like a mutex lock |
| **Counting semaphore** | 0 to N | Controls access to N identical resources |

### Analogies
- **Binary:** a single-key toilet.
- **Counting:** a parking lot with 50 slots. The semaphore starts at 50. Each car entering does `wait` (−1); each car leaving does `signal` (+1). If the count is 0, new cars wait at the gate.

### Blocking implementation (no busy waiting)
Each semaphore has a **waiting queue**. `wait` → if value < 0, add process to queue and **block**; `signal` → if value ≤ 0, remove a process from queue and **wake** it.
(In this version, a negative value = number of processes waiting.)

```c
wait(S):   S.value--;                   signal(S): S.value++;
           if (S.value < 0) {                      if (S.value <= 0) {
               add me to S.queue;                      remove P from S.queue;
               block();                                wakeup(P);
           }                                       }
```

### Why is the value meaningful?
- Value **> 0**: that many more processes can pass `wait` without blocking (free resources).
- Value **= 0**: no free resources, nobody waiting.
- Value **< 0** (blocking version): |value| processes are asleep in the queue.

### Worked example: tracing a counting semaphore (blocking version)
`S = 2`. Operations in this order:

| Operation | S after | Queue | What happened |
|------|------|------|------|
| P1: wait(S) | 1 | - | P1 passes |
| P2: wait(S) | 0 | - | P2 passes |
| P3: wait(S) | −1 | P3 | P3 blocks |
| P1: signal(S) | 0 | - | S ≤ 0, so P3 is woken and passes |
| P4: wait(S) | −1 | P4 | P4 blocks |

Final: S = −1, one process (P4) waiting.

**Shortcut:** in the blocking version every `wait` subtracts 1 and every `signal` adds 1, so
`final value = initial − (number of waits) + (number of signals)`.
Example: S = 5, then 9 waits and 6 signals → 5 − 9 + 6 = **2**.

### Worked example: the parking lot
50 slots, S = 50. 47 cars enter → S = 3. Five more cars arrive: three get in (S = 0), two must wait (S = −2). Two cars leave: each `signal` wakes one waiting car (S = −1, then 0). Final: S = 0, 50 cars inside, nobody waiting.

### Using semaphores
- **Mutual exclusion:** `mutex = 1`; `wait(mutex); CS; signal(mutex);`
- **Ordering (S2 must run after S1):** `sync = 0`; P1: `S1; signal(sync);` P2: `wait(sync); S2;`

**Why start `sync` at 0?** A value of 0 means "the event has not happened yet". If P2 arrives first, `wait(sync)` blocks it. When P1 finishes S1 and signals, the value is remembered, so P2 passes even if P1 signalled long before P2 arrived. Starting at 1 would let P2 go before S1, which defeats the purpose.

### Worked example: forcing a pattern
`S = 1, T = 0`. Each thread loops twice.
```
Thread A:  wait(S); print "A"; signal(T);
Thread B:  wait(T); print "B"; signal(S);
```
| Step | S | T | Output |
|------|------|------|------|
| start | 1 | 0 | |
| A: wait(S), print, signal(T) | 0 | 1 | A |
| B: wait(T), print, signal(S) | 1 | 0 | AB |
| A again | 0 | 1 | ABA |
| B again | 1 | 0 | ABAB |

B can never go first (T starts at 0), and A can never print twice in a row (it needs S back from B). The only output is **ABAB**. If S started at 2, A could print twice first, so **AABB** would also be possible.

### Dangers
- **Deadlock:** two processes waiting for semaphores held by each other. (e.g., P0: `wait(S); wait(Q);` P1: `wait(Q); wait(S);`)
- **Starvation:** LIFO waiting queue could starve some process.
- **Priority inversion:** a high-priority process waits for a lock held by a low-priority one, which is preempted by a medium-priority process. Solution: **priority inheritance**.
- Wrong order (`signal` before `wait`) breaks mutual exclusion.

### Worked example: the S and Q deadlock
S = Q = 1.

| Step | S | Q | State |
|------|------|------|------|
| P0: wait(S) | 0 | 1 | P0 holds S |
| P1: wait(Q) | 0 | 0 | P1 holds Q |
| P0: wait(Q) | 0 | 0 | P0 blocks (needs Q) |
| P1: wait(S) | 0 | 0 | P1 blocks (needs S) → **deadlock** |

Fix: make every process take the semaphores in the **same order** (both `wait(S); wait(Q);`). Then a circular wait cannot form.

### Worked example: priority inversion, with and without inheritance
L (low) locks a mutex at t = 0 and needs it for 3 ms. H (high) arrives at t = 1 and needs the same mutex. M (medium) arrives at t = 2 and needs 4 ms of CPU, no lock.

| | Without inheritance | With priority inheritance |
|------|------|------|
| t = 1 | H blocks on the lock; L runs | H blocks; L now runs **at H's priority** |
| t = 2 | M preempts L, runs to t = 6 | M cannot preempt L |
| L releases lock | t = 7 | t = 3 |
| H gets the lock | **t = 7** | **t = 3** |

Without inheritance, a medium task that has nothing to do with the lock delays the high-priority task. This really happened on NASA's Mars Pathfinder in 1997, and priority inheritance fixed it.

### Worked example: getting the calls in the wrong order
- `signal(mutex); CS; wait(mutex);` → each `signal` **raises** the value, so many processes can be in the CS together. Mutual exclusion is broken.
- `wait(mutex); CS; wait(mutex);` → the second `wait` blocks the process itself forever, and no one else can ever enter. Deadlock.

## 6.8 Classic Synchronisation Problems

### (a) Bounded Buffer (Producer-Consumer)
*Analogy: a bakery shelf with limited space. The baker (producer) puts bread; customers (consumers) take it.*
- Shelf full → baker waits. Shelf empty → customer waits. Only one person touches the shelf at a time.

Semaphores: `mutex = 1` (access), `empty = N` (empty slots), `full = 0` (filled slots)
```
Producer:                    Consumer:
 wait(empty);                 wait(full);
 wait(mutex);                 wait(mutex);
   add item                     remove item
 signal(mutex);               signal(mutex);
 signal(full);                signal(empty);
```

### Why each semaphore is there
- `empty` counts free slots: a producer must get a free slot before adding.
- `full` counts items: a consumer must get an item before removing.
- `mutex` stops two threads from changing the buffer's index variables at the same time.
- At every quiet moment, **empty + full = N**.

### Worked example: buffer values
N = 5. The producer has added 7 items and the consumer has removed 4 (all finished).
- full = 0 + 7 − 4 = **3** (items in the buffer)
- empty = 5 − 7 + 4 = **2** (free slots)
- mutex = **1** (nobody inside)
- Check: 3 + 2 = 5 = N.

### Order matters
- Swapping the two **waits** (taking `mutex` before `empty` or `full`) can deadlock: a consumer holding `mutex` while waiting for `full` stops the producer from ever adding an item.
- Swapping the two **signals** is harmless: releasing `mutex` and `full` in either order only changes who wakes first.
- Removing `mutex` with **two producers** lets both write into the same slot: one item is lost while `full` still counts it.

### (b) Readers-Writers Problem
Many readers may read at once; a writer needs exclusive access.
*Analogy: a library notice board. Many people can read it together, but when someone is rewriting it, nobody else should read or write.*
- **First readers-writers:** readers get priority → writers may starve.
- **Second:** writers get priority → readers may starve.
Uses `rw_mutex = 1`, `mutex = 1`, and `read_count`.

```
Writer:                      Reader:
 wait(rw_mutex);              wait(mutex);
   write                        read_count++;
 signal(rw_mutex);              if (read_count == 1) wait(rw_mutex);  // first reader locks out writers
                              signal(mutex);
                                read
                              wait(mutex);
                                read_count--;
                                if (read_count == 0) signal(rw_mutex); // last reader lets writers in
                              signal(mutex);
```
- `mutex` protects only `read_count` (which is itself shared data).
- `rw_mutex` is held by "the readers as a group" or by one writer.

### Worked example: readers-writers trace (blocking semaphores)
| Event | read_count | rw_mutex | Who waits |
|------|------|------|------|
| R1 enters (first reader) | 1 | 0 | - |
| R2, R3 enter | 3 | 0 | - |
| W arrives | 3 | −1 | W |
| R1 leaves | 2 | −1 | W |
| R2, R3 leave (R3 is last) | 0 | 0 | W woken, now writing |

If new readers keep arriving before the count reaches 0, W waits forever. That is the **writer starvation** of the first readers-writers problem.

### (c) Dining Philosophers
5 philosophers sit around a table with 5 chopsticks (one between each pair). To eat, a philosopher needs **both** adjacent chopsticks.
- If everyone picks up the left chopstick first → **deadlock** (circular wait).
- Fixes: allow at most 4 to sit, pick both chopsticks only if both are available (inside a critical section), or asymmetric rule (odd philosophers pick left first, even pick right first).

### Why "at most 4" works
4 philosophers share 5 chopsticks. Even if each of the 4 holds one chopstick, one chopstick is still free, and it lies next to some seated philosopher, who can pick it up, eat, and release both. (Pigeonhole principle.) In general, with N philosophers, allow at most **N − 1** to sit.

### Why the asymmetric rule works
A deadlock needs a full circle where everyone holds the left and waits for the right. If some philosophers reach right first, the circle cannot close.

## 6.9 Monitors
A **monitor** is a high-level construct (a class/module) where **only one process can be active inside at a time** automatically. It has **condition variables** with `wait()` and `signal()`.
*Analogy: a room with a single door and a lock. The language/runtime handles locking for you.* Java's `synchronized` keyword is a monitor.

### Condition variable vs semaphore
| | Semaphore `signal` | Condition variable `signal` |
|------|------|------|
| Nobody waiting | Value goes up; the signal is **remembered** | Nothing happens; the signal is **lost** |
| Has a value? | Yes, an integer | No, only a queue |
| Who handles the lock? | You | The monitor (automatically) |

So with a condition variable, a thread must check its condition (inside a loop) **before** calling `wait()`; it cannot rely on an old signal.

### Java note
In Java, every object has one built-in lock. Two `synchronized` instance methods on the **same object** can never run at the same time in two threads. A `static synchronized` method locks the **class** object instead, so it can run at the same time as an instance `synchronized` method.

## 6.10 Common Mistakes to Avoid
1. **Thinking `count++` is one step.** It is load, add, store; a switch can come between them.
2. **Starting a mutex semaphore at 0.** The first `wait` then blocks forever. A mutex starts at 1; an ordering semaphore starts at 0.
3. **Mixing up P and V.** P = wait = down = decrement. V = signal = up = increment.
4. **Taking `mutex` before `empty`/`full` in producer-consumer.** This can deadlock; the counting `wait` must come first.
5. **Forgetting that a semaphore signal is remembered** but a condition variable signal is not.
6. **Believing disabling interrupts works on multi-core.** It only works on one CPU.
7. **Saying a TestAndSet spinlock gives bounded waiting.** It gives mutual exclusion and progress only.
8. **Locking resources in different orders** in different threads. Always use one global order.
9. **Assuming a race always gives the wrong answer.** It gives a wrong answer only for some orders, so list all orders.
10. **Thinking a mutex and a binary semaphore are identical.** Only the owner may release a mutex; any process may signal a semaphore.

## 6.11 Check Yourself (answers below)
1. Two threads each run `x = x + 1` once on `x = 5`, with no lock. What final values are possible?
2. A counting semaphore starts at 4 (blocking version). Six `wait` and one `signal` operations are performed. What is its value, and how many processes are waiting?
3. In Peterson's algorithm, both processes set their flags, then P1 writes `turn` first and P0 writes `turn` second. Who enters the critical section?
4. A buffer has N = 8 slots. After all operations finish, `full = 5`. What are `empty` and `mutex`?
5. Which CS requirement does strict alternation (only a `turn` variable) break?
6. Why does a TestAndSet spinlock waste CPU on a single-core machine?

**Answers:**

1. 6 or 7 (7 if one finishes before the other reads; 6 if both read 5 first).
2. 4 − 6 + 1 = −1. One process is waiting.
3. P1. P0 wrote `turn = 1` last, so P0 gives way and P1's loop condition (`turn == 0`) is false.
4. empty = 8 − 5 = 3, mutex = 1.
5. Progress (a process can be kept out of a free CS by one that does not want to enter).
6. The lock holder cannot run while the spinner holds the only CPU, so the spinner burns its whole time slice for nothing.

## 6.12 Quick Revision Box
- Race condition → need synchronisation. A race gives a wrong answer only for some orders (lost update).
- `count++` = load, add, store. Two threads, one increment each → {1, 2}.
- CS requirements: Mutual Exclusion, Progress, Bounded Waiting.
- Peterson: `flag[i] = true; turn = j; while (flag[j] && turn == j);` The one who wrote `turn` first enters.
- TestAndSet: atomic "read old, set true". Spinlock = busy waiting; good only for short waits on multi-core; no bounded waiting.
- Disabling interrupts works only on a single CPU.
- Semaphore: `wait` (P, down, decrement) / `signal` (V, up, increment).
- Blocking version: negative value = number waiting; final = initial − waits + signals.
- Binary = mutex; Counting = N resources. Mutex starts at 1, ordering semaphore at 0.
- Producer-consumer: `mutex = 1, empty = N, full = 0`; counting wait before `wait(mutex)`; empty + full = N.
- Readers-writers: first variant starves writers; second starves readers.
- Dining philosophers: all left first → deadlock; fixes: at most N − 1 seated, both-or-none, asymmetric order.
- Priority inversion → priority inheritance.
- Classic problems: Producer-Consumer, Readers-Writers, Dining Philosophers.
- Monitor: one process inside at a time; condition variable signal is lost if nobody waits. Java `synchronized` is a monitor.

---

# 7. Memory Management and Paging

## 7.1 Why Manage Memory?
Memory (RAM) is limited and shared by many processes. The OS must: **allocate, protect, track and reuse** it.

### The Big Idea
Every program believes it owns a clean block of memory that starts at address 0. In reality, many programs share one RAM chip at the same time. The OS and a piece of hardware (the MMU) keep up this illusion. They **translate** every address the program uses into a real RAM address, and they **stop** a program from touching memory that is not its own.

Almost every NSCT question on this topic is one of four things:
1. **Translate** an address (logical to physical).
2. **Place** a process in memory (first fit, best fit, worst fit) and spot the waste (fragmentation).
3. **Size** something (bits in an address, entries in a page table, size of a table).
4. **Time** something (effective memory access time with a TLB).

If you can do these four by hand, quickly, you can answer most questions in this chapter.

### Analogy: Hotel rooms
RAM = hotel; processes = guests; OS = reception, which assigns rooms, ensures guests don't enter other rooms, and tracks free rooms.

### Why does it work like this?
If programs used real RAM addresses directly, two problems appear at once. First, a program could only run if its exact addresses were free, so two programs written for address 1000 could never run together. Second, a buggy or hostile program could read or overwrite any other program, or the OS itself. Translation solves the first problem (each program gets its own view) and the protection checks solve the second.

## 7.2 Basic Concepts
- **Logical (virtual) address:** generated by the CPU; what the program sees.
- **Physical address:** the real location in RAM.
- **MMU (Memory Management Unit):** hardware that converts logical → physical.
- **Base and limit registers:** simple protection. Process can access addresses from `base` to `base + limit`. Out-of-range → trap.
- **Relocation register:** value added to every logical address to produce the physical address.

**Address binding** can happen at: compile time (absolute code), load time (relocatable), or **execution time** (needs MMU; used by modern OS).

**Dynamic loading:** load a routine only when called. **Dynamic linking:** link libraries (DLLs) at run time. **Swapping:** temporarily move a process out to disk (backing store) and bring it back.

### The base and limit check, exactly
The limit is the **size** of the region, so the legal addresses are:

`base <= address < base + limit`

The last legal address is `base + limit - 1`. The address `base + limit` itself is **one past the end** and causes a trap.

**Worked example: which address traps?**
Base = 3000, limit = 1200.

| Address | Check `>= 3000`? | Check `< 4200`? | Result |
|---------|------------------|-----------------|--------|
| 2999 | No | Yes | Trap |
| 3000 | Yes | Yes | Legal (first byte) |
| 4199 | Yes | Yes | Legal (last byte) |
| 4200 | Yes | No | Trap (one past the end) |

Both checks are done in hardware on **every** memory access, so they cost no extra time. Only the OS, in kernel mode, may load the base and limit registers. If a user program could load them, it could set base = 0 and a huge limit and read everything.

### Worked example: relocation register
Relocation register = 14000. The program generates logical address 346.
- The MMU adds: 14000 + 346 = **14346**.
- The program never sees 14346. It thinks it is using address 346.
- If the OS later moves the process to 52000, it only changes the register. Logical 346 now becomes 52346, and the program still works.

### Why execution-time binding wins
| Binding time | Physical address fixed when? | Can the process move while running? |
|--------------|------------------------------|-------------------------------------|
| Compile time (absolute code) | When compiled | No, it must always load at the same place |
| Load time (relocatable code) | When loaded | No, addresses are fixed once loading ends |
| **Execution time** | On every access, by the MMU | **Yes** (needed for swapping and compaction) |

### Analogy: a building with flat numbers
A visitor is told "go to flat 46". The guard at the gate (the MMU) knows the building starts at floor 140, so flat 46 is really room 14046. If the family moves to a new building, only the guard's note changes; the visitor's instructions stay the same.

## 7.3 Contiguous Memory Allocation
Each process gets **one continuous block** of memory.

### Fixed vs Variable partitions
- **Fixed (static) partitions:** memory divided into fixed-size slots. Causes **internal fragmentation**.
- **Variable (dynamic) partitions:** sizes match the process. Causes **external fragmentation**.

### Placement strategies (choosing a hole)
| Strategy | Rule | Note |
|----------|------|------|
| **First Fit** | First hole big enough | Fast, good |
| **Best Fit** | Smallest hole that fits | Leaves tiny useless holes; slower |
| **Worst Fit** | Largest hole | Usually performs worst |

### Worked example: tracing all three strategies
Free holes, in memory order: **200, 350, 120, 520, 180 KB**. Requests arrive in order: **150, 330, 170 KB**. After each placement, the hole shrinks by the request size.

**First fit** (scan from the start, take the first hole that is big enough):

| Request | Hole chosen | Holes afterwards |
|---------|-------------|------------------|
| 150 | 200 (first that fits) | 50, 350, 120, 520, 180 |
| 330 | 350 | 50, 20, 120, 520, 180 |
| 170 | 520 (50, 20, 120 are too small) | 50, 20, 120, 350, 180 |

**Best fit** (take the smallest hole that is big enough):

| Request | Holes that fit | Hole chosen | Holes afterwards |
|---------|----------------|-------------|------------------|
| 150 | 200, 350, 520, 180 | 180 | 200, 350, 120, 520, 30 |
| 330 | 350, 520 | 350 | 200, 20, 120, 520, 30 |
| 170 | 200, 520 | 200 | 30, 20, 120, 520, 30 |

**Worst fit** (take the largest hole):

| Request | Hole chosen | Holes afterwards |
|---------|-------------|------------------|
| 150 | 520 | 200, 350, 120, 370, 180 |
| 330 | 370 | 200, 350, 120, 40, 180 |
| 170 | 350 | 200, 180, 120, 40, 180 |

What to notice:
- Best fit kept the big **520 KB** hole untouched, so a large later request still fits. But it left three tiny holes (30, 20, 30) that are almost useless.
- Worst fit broke up the big hole first. A 400 KB request now fails, because the largest hole is only 200 KB.
- In exams, a request sequence is often chosen so that one strategy **fails** a request and another does not. Always trace hole by hole; never guess.

### Fragmentation
| Internal | External |
|----------|----------|
| Wasted space **inside** an allocated block | Wasted free space **between** blocks (total free is enough but not contiguous) |
| Fixed partitions, paging (last page) | Variable partitions, segmentation |

*Analogy:* Internal = you rent a 3-bedroom flat for 2 people. External = a parking lot with many small gaps between cars; a bus can't park even though total free space is enough.

Fixes: **Compaction** (shuffle blocks together, costly), or **non-contiguous allocation (paging, segmentation)**.

**50-percent rule:** with first fit, for every N blocks allocated, about 0.5N blocks are lost to fragmentation.

### Worked example: counting internal fragmentation
Fixed partitions of 64, 128 and 256 KB. Processes of 50, 120 and 200 KB, each put in the smallest partition that fits.

| Process | Partition | Waste inside |
|---------|-----------|--------------|
| 50 KB | 64 KB | 14 KB |
| 120 KB | 128 KB | 8 KB |
| 200 KB | 256 KB | 56 KB |
| **Total** | | **78 KB** |

### Worked example: the 50-percent rule as a fraction
If 1000 blocks are allocated, about 0.5 x 1000 = 500 more blocks are lost to fragmentation. Total = 1500 blocks, of which 500 are lost, so about **one-third of memory** may be unusable. Read the question carefully: "0.5N blocks lost" and "one-third of memory unusable" describe the same rule.

### Why does compaction need run-time binding?
Compaction slides processes together so that the small holes merge into one big hole. Moving a process changes its physical addresses. This only works if the process uses logical addresses that the MMU translates at run time; the OS then just updates the base (relocation) register. Compaction is costly because it copies large amounts of memory, which is why paging is the usual fix.

## 7.4 Paging (Non-Contiguous Allocation)
**Idea:** Divide logical memory into fixed-size **pages** and physical memory into same-size **frames**. Any page can go into any free frame. No external fragmentation.

### Analogy: A book and loose slots
A book's chapters (pages) can be stored on any free shelves (frames) around the library, as long as you keep an **index** (page table) saying which chapter is on which shelf.

### Address translation
A logical address is split into:
```
| Page number (p) | Page offset (d) |
```
- Page number → index in the **page table** → gives frame number (f).
- Physical address = (f × page size) + d.

**Page size is a power of 2** (e.g., 4 KB = 2¹²), making the split easy: low bits = offset, high bits = page number.

If logical address space = 2^m and page size = 2^n → page number has (m − n) bits, offset has n bits.

### Why does it work like this?
The offset says "how far into the page". A byte that is 904 bytes into page 4 is also 904 bytes into whatever frame holds page 4, because pages and frames are the same size. So translation only replaces the **page number** with the **frame number**; the offset is copied unchanged. Because the page size is a power of 2, "divide by the page size" is just "take the high bits" and "remainder" is just "take the low bits". No real division happens in hardware.

### Worked example 1
Page size = 4 KB (4096). Logical address = 20000.
- Page number = 20000 / 4096 = **4** (4 × 4096 = 16384)
- Offset = 20000 − 16384 = **3616**.
If page 4 is stored in frame 9: physical = 9 × 4096 + 3616 = **40480**.

### Worked example 2
Logical address space = 32 bits, page size = 4 KB, so offset = 12 bits, page number = 20 bits → number of page table entries = 2²⁰ ≈ 1 million. If each entry is 4 bytes → page table = **4 MB per process**.

### Worked example 3: splitting in binary and hex
16-bit logical addresses, page size 1 KB = 2^10, so offset = 10 bits and page number = 16 − 10 = 6 bits. Logical address = **0x5A3C**.

| Step | Value |
|------|-------|
| 0x5A3C in binary | 0101 1010 0011 1100 |
| High 6 bits (page) | 010110 = **22** |
| Low 10 bits (offset) | 10 0011 1100 = 0x23C = **572** |
| Check | 22 × 1024 + 572 = 23100 = 0x5A3C ✔ |

If page 22 is in frame 0x0B (11): put the frame bits in place of the page bits: 001011 10 0011 1100 = **0x2E3C** = 11 × 1024 + 572 = **11836**.

**Shortcut for 4 KB pages:** the offset is 12 bits = exactly the last **3 hex digits**. So 0x3A7F2 splits into page 0x3A and offset 0x7F2 at a glance. This shortcut only works when the offset width is a multiple of 4 bits; for 1 KB pages (10 bits) go through binary as above.

### Worked example 4: going backwards (physical to logical)
Page size 2 KB. Page 2 of a process is in frame 9. Physical address 18932 belongs to this process.
1. Frame = 18932 / 2048 = 9 (9 × 2048 = 18432), offset = 18932 − 18432 = 500.
2. Frame 9 holds page 2, so logical = 2 × 2048 + 500 = **4596**.

### Worked example 5: how many bits, and how many frames?
128 pages of 2 KB each, physical memory of 64 frames.
- Offset = log2(2048) = 11 bits (same in both addresses).
- Logical address = 7 bits (2^7 = 128 pages) + 11 = **18 bits**.
- Physical address = 6 bits (2^6 = 64 frames) + 11 = **17 bits**.

And from the other side: 4 GB of RAM with 4 KB frames has 2^32 / 2^12 = 2^20 frames, so a page-table entry needs **20 bits** for the frame number. RAM size decides the frame-number width; page size decides the offset width.

### Internal fragmentation in paging
Only the **last page** of a process may be partly empty. Average waste ≈ half a page per process.
Smaller pages → less internal fragmentation but larger page tables. (Optimal page size ≈ √(2·s·e), where s = average process size, e = entry size.)

**Worked example:** a process of 10,300 bytes with 2 KB pages needs 10,300 / 2048 = 5.03 → **6 pages** (12,288 bytes). Waste = 12,288 − 10,300 = **1988 bytes**, all in the last page.

**Worked example (optimal size):** s = 256 KB = 2^18 bytes, e = 8 = 2^3 bytes. √(2 × 2^18 × 2^3) = √(2^22) = 2^11 = **2 KB**. Tip: with powers of 2, add the exponents, then halve.

### Page table entry (PTE) contents
Frame number, **valid/invalid bit**, **protection bits** (read/write/execute), **dirty bit** (modified?), **reference bit** (used recently?).

| Bit | Set when | Used for |
|-----|----------|----------|
| Valid/invalid | The OS marks pages that belong to the process | Access to an invalid page → trap |
| Protection (R/W/X) | The OS sets allowed access | Writing a read-only page → trap |
| Dirty | Hardware, on any **write** | Dirty page must be written to disk before its frame is reused |
| Reference | Hardware, on any **access** | Choosing which page to replace (Chapter 8) |

*Analogy:* the dirty bit is a "this copy has been edited" sticker on a borrowed book. A clean copy can be returned as is; an edited one must be saved first.

## 7.5 Speeding Up: TLB (Translation Lookaside Buffer)
Problem: With the page table in memory, every access takes **2 memory accesses** (one for page table, one for data).
Solution: **TLB** is a small, super-fast hardware cache holding recent page→frame mappings.

- **TLB hit:** mapping found → fast.
- **TLB miss:** consult the page table, then add to the TLB.

**Effective Memory Access Time (EMAT):**
EMAT = h × (t_TLB + t_mem) + (1 − h) × (t_TLB + 2·t_mem)

**Example:** TLB = 20 ns, memory = 100 ns, hit ratio h = 80%
EMAT = 0.8 × (20 + 100) + 0.2 × (20 + 200) = 96 + 44 = **140 ns**.
*(If the TLB lookup time is ignored: 0.8 × 100 + 0.2 × 200 = 120 ns. Always follow what the question says.)*

*Analogy: keeping your most-used phone numbers in your "favourites" (TLB) rather than searching the whole contact list (page table) each time.*

### Why does a tiny TLB work so well?
Programs show **locality**: they use the same few pages again and again (a loop, an array, the stack). A TLB of only 64 to 1024 entries therefore catches most translations, and hit ratios of 98% or more are normal.

### How to build the EMAT formula yourself
Do not memorise it; count the steps.

| Case | What happens | Time |
|------|--------------|------|
| Hit (probability h) | TLB lookup, then read data | t_TLB + t_mem |
| Miss (probability 1 − h) | TLB lookup, read page-table entry, read data | t_TLB + 2·t_mem |
| Miss with a k-level table | TLB lookup, k table reads, read data | t_TLB + (k + 1)·t_mem |

### Worked example: two-level page table
TLB = 20 ns, memory = 100 ns, h = 98%, two-level table.
- Hit = 20 + 100 = 120 ns.
- Miss = 20 + 3 × 100 = 320 ns (two table levels + data).
- EMAT = 0.98 × 120 + 0.02 × 320 = 117.6 + 6.4 = **124 ns**.

### Worked example: what hit ratio do we need?
TLB = 20 ns, memory = 100 ns, one-level table. Target EMAT ≤ 125 ns.
- EMAT = h(120) + (1 − h)(220) = 220 − 100h.
- 220 − 100h ≤ 125 → 100h ≥ 95 → **h ≥ 95%**.

### Worked example: no TLB at all
Memory = 100 ns. Every reference needs the page-table entry and then the data: 2 × 100 = **200 ns**. Paging without a TLB doubles every memory access. That is why every real CPU has a TLB.

### TLB and context switches
A plain TLB entry says only "page p → frame f". Page 5 of process A and page 5 of process B are different pages in different frames. So on a context switch the OS must **flush** the TLB, unless each entry carries an **address-space identifier (ASID)** naming its process.

## 7.6 Page Table Structures (for large address spaces)
1. **Hierarchical (multi-level) paging:** page the page table itself. A 2-level table splits the page number into outer and inner parts. *Like a book's index: chapter list → section list.* Saves memory because unused parts need no tables.
2. **Hashed page tables:** page number hashed to find the entry (used for large address spaces).
3. **Inverted page table:** **one entry per physical frame** (not per page) containing (process id, page number). Saves memory, but search is slow (use hash + TLB).

### Worked example: designing a two-level split
32-bit addresses, 4 KB pages, 4-byte entries, and each inner table must fit in one page.
1. Offset = log2(4096) = **12 bits**.
2. One page holds 4096 / 4 = 1024 = 2^10 entries, so the inner index = **10 bits**.
3. Outer index = 32 − 12 − 10 = **10 bits**.

```
| outer (10) | inner (10) | offset (12) |
```

**Why it saves memory:** a process that uses only two separate 4 MB regions needs the outer table (4 KB) plus two inner tables (4 KB each) = **12 KB**, instead of the full 4 MB flat table. Inner tables for unused regions are simply never created.

### Worked example: why 64-bit systems need several levels
48-bit virtual addresses, 4 KB pages, 8-byte entries.
- A flat table would need 2^(48−12) = 2^36 entries × 8 bytes = 2^39 bytes = **512 GB** per process. Impossible.
- One page holds 4096 / 8 = 512 = 2^9 entries, so each level resolves 9 bits.
- Levels = 36 / 9 = **4 levels** (the x86-64 design). The price: a TLB miss now costs 4 table reads.

### Worked example: inverted page table size
1 GB RAM, 4 KB frames, 8-byte entries. Frames = 2^30 / 2^12 = 2^18 = 262,144. Table = 2^18 × 8 = **2 MB** for the whole system, however many processes run. Its size follows RAM, not the address space.

| Structure | Size grows with | Lookup |
|-----------|-----------------|--------|
| Single-level | Address-space size, per process | One direct index (fast) |
| Multi-level | Parts of the address space in use | One read per level |
| Hashed | Pages in use | Hash, then follow a chain |
| Inverted | Physical RAM, one table for all | Search for (pid, page); needs hash + TLB |

## 7.7 Shared Pages
Read-only code (like a text editor's code or `libc`) can be shared by many processes via the same frames. Each process keeps its own private data pages. *Analogy: one textbook in the library used by many students, each with their own notebooks.*

### Why only read-only code?
Shared code must be **reentrant**: it never changes itself while running. If one process could write to a shared page, every other process would see the change. Data and stack pages differ for each user, so they stay private.

### Worked example: memory saved by sharing
30 users run the same editor: 160 KB of code and 40 KB of private data each.
- Without sharing: 30 × (160 + 40) = **6000 KB**.
- With shared code: 160 + 30 × 40 = **1360 KB**.

## 7.8 Segmentation
Memory is divided according to the **logical structure** of the program: code, data, stack, heap, functions. Each **segment has variable length**.

Logical address = **<segment number, offset>**. A **segment table** stores **base** and **limit** for each segment. If offset ≥ limit → trap.

| Paging | Segmentation |
|--------|--------------|
| Fixed-size pages | Variable-size segments |
| Invisible to programmer | Visible to programmer |
| Internal fragmentation | External fragmentation |
| Physical view | Logical view |

**Segmentation with paging** (e.g., Intel x86 early designs): segments are further divided into pages to get benefits of both.

### Worked example: translating segment addresses
Segment table:

| Segment | Base | Limit |
|---------|------|-------|
| 0 | 2000 | 600 |
| 1 | 5100 | 300 |
| 2 | 8000 | 1000 |

| Logical address | Check offset < limit | Physical address |
|-----------------|----------------------|------------------|
| <0, 450> | 450 < 600 ✔ | 2000 + 450 = **2450** |
| <1, 299> | 299 < 300 ✔ | 5100 + 299 = **5399** |
| <1, 300> | 300 < 300 ✘ | **Trap** |
| <2, 999> | 999 < 1000 ✔ | 8000 + 999 = **8999** |

Always check the offset against **its own** segment's limit. Offset 300 is fine in segment 0 or 2 but traps in segment 1.

### Why does segmentation cause external fragmentation?
Segments have different sizes, so placing them is the same problem as variable partitions: the holes left between segments may be too small for the next segment. Paging each segment (segmentation with paging) removes this.

## 7.9 Common Mistakes to Avoid
1. **Treating 1 KB as 1000 bytes.** In address questions 1 KB = 1024 bytes and 4 KB = 4096 bytes.
2. **Adding the frame number instead of the frame's start address.** Physical = frame × page size + offset, not frame + offset.
3. **Using the page number in the physical address.** The page number is replaced by the frame number; only the offset is copied.
4. **Off-by-one on limits.** Legal offsets are 0 to limit − 1; an offset equal to the limit traps.
5. **Mixing up the strategies.** First fit = first big enough, best fit = smallest big enough, worst fit = largest. Shrink the chosen hole before the next request.
6. **Saying paging has no fragmentation.** Paging removes external fragmentation only; the last page still wastes space.
7. **Forgetting the TLB time or the levels in EMAT.** Count the steps: one table read per level on a miss, plus the data access, plus the TLB lookup unless the question says to ignore it.
8. **Swapping the bit widths.** The page size gives the offset bits; the number of pages gives the page-number bits; the number of frames gives the frame-number bits.
9. **Forgetting to multiply by the entry size.** Page-table size = number of entries × bytes per entry.
10. **Thinking an inverted table is per process.** There is one inverted table for the whole system, with one entry per frame.

## 7.10 Check Yourself (answers below)
1. Base = 5000, limit = 800. Is address 5800 legal?
2. Page size 4 KB, logical address 12500, and page 3 is in frame 6. Find the physical address.
3. Holes 300, 120, 450 KB (in order). Which hole does each strategy choose for a 110 KB request: first fit, best fit, worst fit?
4. 30-bit logical addresses, 1 KB pages, 4-byte entries. How large is a single-level page table?
5. TLB = 10 ns, memory = 100 ns, hit ratio 90%, one-level table. Find the EMAT.
6. Segment 2 has base 7000 and limit 250. What is <2, 249>, and what is <2, 250>?

**Answers:**

1. No. The legal range is 5000 to 5799 (5000 + 800 − 1), so 5800 traps.
2. Page = 12500 / 4096 = 3, offset = 12500 − 12288 = 212. Physical = 6 × 4096 + 212 = 24576 + 212 = 24788.
3. First fit: 300 KB (the first that fits). Best fit: 120 KB (the smallest that fits). Worst fit: 450 KB (the largest).
4. Offset = 10 bits, page number = 20 bits, so 2^20 entries × 4 bytes = 4 MB.
5. 0.9 × (10 + 100) + 0.1 × (10 + 200) = 99 + 21 = 120 ns.
6. <2, 249> maps to 7000 + 249 = 7249. <2, 250> traps, because 250 is not less than the limit 250.

## 7.11 Quick Revision Box
- Logical vs physical address; MMU does the mapping.
- Base/limit: legal if base ≤ address < base + limit; loading them is privileged. Relocation: physical = relocation + logical.
- Binding at compile, load or **execution** time; only execution-time binding lets a process move (swapping, compaction).
- Contiguous: First/Best/Worst fit; internal & external fragmentation; compaction. 50-percent rule: 0.5N blocks lost, about one-third of memory.
- Paging: pages ↔ frames, page table, no external fragmentation.
- Address = (page number, offset); physical = frame × size + offset.
- Offset bits = log2(page size); page bits = address bits − offset bits; table size = entries × entry size.
- Waste ≈ half a page per process; optimal page size ≈ √(2·s·e).
- PTE: frame, valid, protection, dirty (written), reference (used).
- TLB reduces the cost of translation. EMAT formula; a miss costs one read per table level plus the data.
- Flush the TLB on a context switch unless entries carry ASIDs.
- Multi-level, hashed, inverted page tables. Inverted = one entry per frame, system-wide.
- Shared pages: read-only (reentrant) code shared; data and stack private.
- Segmentation: <segment, offset>, base and limit, trap if offset ≥ limit; variable size, external fragmentation.

---

# 8. Virtual Memory and Page Replacement

## 8.1 The Big Idea
**Virtual memory** lets a program run even if it is **bigger than physical RAM**, by keeping only the **needed parts** in memory and the rest on disk.

In Chapter 7 a process was split into fixed-size **pages**, and physical memory into **frames** of the same size. Virtual memory adds one more idea: **a page does not have to be in a frame at all**. It can wait on disk until the moment it is used. So the OS only has to answer three questions, and this whole chapter is about them:
1. **When** is a page brought in? (Demand paging, Section 8.2.)
2. **Which** page is thrown out when memory is full? (Page replacement, Section 8.4.)
3. **How many** frames does each process get, and what happens when there are too few? (Frame allocation and thrashing, Sections 8.5 and 8.6.)

> **How to study this chapter:** NSCT questions here are mostly calculations: count page faults, find the victim page, work out an effective access time. For every worked example, cover the answer, work it out on paper, then check. Speed comes from practice, not from memorising answers.

### Analogy: Your study desk and bookshelf
Your desk (RAM) is small. You keep only the books you're using right now on the desk; the rest stay on the shelf (disk). When you need a different book you swap it in. You can "work with" a huge library even with a small desk.

### Benefits
- Programs can be larger than RAM.
- More processes fit in memory → higher CPU utilisation.
- Less I/O to load/swap whole programs.
- Easy sharing of pages/libraries.

### Why does it work like this?
Each process sees a large, private **virtual (logical) address space**. The page table translates each virtual page to a frame. Virtual memory simply allows some entries to say "not in RAM, look on disk". The program never notices: it uses ordinary addresses, and the hardware plus the OS fetch missing pages behind its back. The price is time: a missing page costs a disk read, which is thousands of times slower than RAM. That is why the rest of the chapter is about keeping missing-page events rare.

## 8.2 Demand Paging
Pages are loaded **only when needed** (lazy loading). (Like a *lazy swapper*, or "pager".)

Each page-table entry has a **valid/invalid bit**: valid = page is in memory; invalid = not in memory (or illegal address).

| Bit | Meaning | What happens on access |
|-----|---------|------------------------|
| valid (1) | Page is in a frame | Normal access, no OS involvement |
| invalid (0), legal address | Page is on disk | **Page fault**: OS loads it |
| invalid (0), illegal address | Not part of the process | OS **terminates** the process |

### Page Fault: Step by Step
When a process touches a page that is **not in memory**:
1. CPU traps to the OS (page-fault exception).
2. OS checks if the access is legal (if illegal → terminate process).
3. OS finds a **free frame** (or picks a victim if none).
4. OS schedules a disk read to bring the page into that frame.
5. Page table is updated (valid bit = 1, frame number set).
6. The **instruction is restarted**.

*Pure demand paging:* start a process with **no pages** in memory; every first access faults.

### Why is the instruction restarted?
The faulting instruction never finished; it stopped half-way because its operand was missing. Once the page is in memory, the CPU simply runs the **same** instruction again, and this time it succeeds. Skipping it would lose its work.

### Worked example: counting faults under pure demand paging
A process has more frames than it needs (nothing is ever evicted). Its references are: 3, 3, 5, 3, 8, 5, 5, 8, 3, 9.

| Ref | 3 | 3 | 5 | 3 | 8 | 5 | 5 | 8 | 3 | 9 |
|-----|---|---|---|---|---|---|---|---|---|---|
| Fault? | F | hit | F | hit | F | hit | hit | hit | hit | F |

Only the **first touch** of each page faults: pages 3, 5, 8 and 9, so **4 faults** out of 10 references. With enough frames, faults = number of **distinct** pages. These first-touch faults are called **compulsory (cold-start) faults**; no algorithm can avoid them.

### Effective Access Time with page faults
EAT = (1 − p) × t_mem + p × t_page-fault
where p = page-fault rate (0 ≤ p ≤ 1).

**Example:** memory access = 200 ns, page-fault service time = 8 ms = 8,000,000 ns.
EAT = (1 − p)·200 + p·8,000,000 = 200 + 7,999,800·p.
If p = 1/1000 → EAT ≈ 200 + 8000 = **8200 ns** (slowdown by 41×!). To keep slowdown under 10% (EAT ≤ 220), p must be < 0.0000025 (≈ 1 fault in 400,000 accesses).
**Lesson:** page faults must be very rare.

### Why does the formula look like this?
It is a weighted average. A fraction (1 − p) of accesses hit memory and cost t_mem. A fraction p fault and cost t_fault. Because t_fault is in **milliseconds** and t_mem in **nanoseconds**, the second term dominates even when p is tiny. **Always convert both times to the same unit first:** 1 ms = 1,000,000 ns.

### Worked example 1: computing EAT
t_mem = 150 ns, t_fault = 6 ms, p = 0.0002.
1. Convert: 6 ms = 6,000,000 ns.
2. Hit part: (1 − 0.0002) × 150 = 0.9998 × 150 = 149.97 ns.
3. Fault part: 0.0002 × 6,000,000 = 1,200 ns.
4. EAT = 149.97 + 1,200 ≈ **1,350 ns**, about 9 times slower than RAM.

### Worked example 2: how rare must faults be?
Same machine. We want EAT ≤ 165 ns (at most 10% slower than 150 ns).
1. EAT = 150 + p × (6,000,000 − 150) = 150 + 5,999,850p.
2. Need 5,999,850p ≤ 15, so p ≤ 15 / 5,999,850 ≈ 0.0000025.
3. That is about **1 fault in 400,000 accesses**.

### Worked example 3: when dirty pages cost more
If the victim is dirty, the fault also needs a disk write. Say a fault takes 8 ms with a clean victim and 20 ms with a dirty one, and 50% of victims are dirty. Average fault time = 0.5 × 8 + 0.5 × 20 = **14 ms**. Use 14,000,000 ns as t_fault in the formula.

## 8.3 Copy-on-Write (COW)
After `fork()`, parent and child **share the same pages** (read-only). Only when one **writes** to a page does the OS make a private copy. Saves time and memory.
*Analogy: two people share a printed document; only when one wants to scribble on it do they photocopy it.*

### Why does it work like this?
Most children call `exec()` almost at once, which throws away the whole address space and loads a new program. Copying every page at `fork()` would be wasted work. With COW, the pages are marked read-only in both page tables. A write causes a protection trap; the OS copies just that one page, gives the writer the copy with write permission, and restarts the instruction.

### Worked example: how many pages are copied?
A process of 300 pages calls `fork()`. The child writes to 5 different pages, then calls `exec()`. The parent writes to 2 other pages.
- Pages copied = 5 (child's writes) + 2 (parent's writes) = **7**, not 300.
- After `exec()`, the child no longer uses the shared pages at all.

## 8.4 Page Replacement
When there's **no free frame**, the OS must pick a **victim page** to evict.

**Procedure:**
1. Find the page on disk.
2. Find a free frame. If none: choose victim using an algorithm. If the victim is **dirty** (modified), write it to disk first (the **dirty/modify bit** avoids writing clean pages).
3. Read the needed page into the frame; update tables.
4. Restart the instruction.

Goal: **minimise the number of page faults**. Evaluated on a **reference string** (sequence of page numbers accessed).

### How to trace any algorithm (method for the exam)
1. Write the reference string in a row.
2. Keep a list of what is in memory. For FIFO keep it in **load order**; for LRU keep it in **last-use order**.
3. For each reference: if the page is in memory, mark **hit** (and for LRU move it to the "most recent" end). Otherwise mark **F**, and if memory is full, remove the victim.
4. Count the F marks. The first n distinct pages always fault (cold start), so start your count there.

### (a) FIFO: First-In, First-Out
Replace the page that has been in memory the longest. Simple, but may evict a heavily used page.
*Analogy: first student in the classroom is first asked to leave, even if they are the most important.*

**Key point:** a **hit does not change the FIFO order**. A page loaded first is evicted first, even if it was used one step ago.

### (b) Optimal (OPT / MIN)
Replace the page that **will not be used for the longest time in the future**. Gives the **minimum page faults** but is **impossible to implement** (needs future knowledge). Used as a benchmark.

**How to find the OPT victim:** for each page in memory, look **forward** in the string and find its next use. The page whose next use is farthest away (or that is never used again) is the victim.

### (c) LRU: Least Recently Used
Replace the page **not used for the longest time in the past**. Based on the idea that the recent past predicts the near future. Good performance. Needs hardware support (counters or a stack).
*Analogy: clearing the oldest unused apps from your phone's recent list.*

**How to find the LRU victim:** look **backward** from the current position. The page whose last use is farthest back is the victim. LRU is "OPT looking in a mirror".

### Worked Example (very common)
Reference string: **7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1**, with **3 frames**.

| Algorithm | Page Faults |
|-----------|-------------|
| **FIFO** | **15** |
| **LRU** | **12** |
| **Optimal** | **9** |

(Order is always OPT ≤ LRU ≤ FIFO for this example. OPT is the best.)

**FIFO trace (partial):** 7→[7] F, 0→[7,0] F, 1→[7,0,1] F, 2→ evict 7 → [2,0,1] F, 0 hit, 3→ evict 0 → [2,3,1] F, 0→ evict 1 → [2,3,0] F, 4→ evict 2 → [4,3,0] F, ... continuing gives 15 faults.

**Hit ratio** = hits / total references; **Fault rate** = faults / total references.
For FIFO above: faults 15/20 = 75%.

### Full FIFO trace (memory listed oldest first)

| Step | Ref | In memory after | Fault? | Evicted |
|---|---|---|---|---|
| 1 | 7 | 7 | F | - |
| 2 | 0 | 7, 0 | F | - |
| 3 | 1 | 7, 0, 1 | F | - |
| 4 | 2 | 0, 1, 2 | F | 7 |
| 5 | 0 | 0, 1, 2 | hit | - |
| 6 | 3 | 1, 2, 3 | F | 0 |
| 7 | 0 | 2, 3, 0 | F | 1 |
| 8 | 4 | 3, 0, 4 | F | 2 |
| 9 | 2 | 0, 4, 2 | F | 3 |
| 10 | 3 | 4, 2, 3 | F | 0 |
| 11 | 0 | 2, 3, 0 | F | 4 |
| 12 | 3 | 2, 3, 0 | hit | - |
| 13 | 2 | 2, 3, 0 | hit | - |
| 14 | 1 | 3, 0, 1 | F | 2 |
| 15 | 2 | 0, 1, 2 | F | 3 |
| 16 | 0 | 0, 1, 2 | hit | - |
| 17 | 1 | 0, 1, 2 | hit | - |
| 18 | 7 | 1, 2, 7 | F | 0 |
| 19 | 0 | 2, 7, 0 | F | 1 |
| 20 | 1 | 7, 0, 1 | F | 2 |

5 hits, so **15 faults**. Look at step 6: FIFO evicts page 0 just after it was used at step 5, and page 0 faults again at step 7. That is FIFO's weakness.

### Full LRU trace (memory listed least recent first)

| Step | Ref | In memory after | Fault? | Evicted |
|---|---|---|---|---|
| 1 | 7 | 7 | F | - |
| 2 | 0 | 7, 0 | F | - |
| 3 | 1 | 7, 0, 1 | F | - |
| 4 | 2 | 0, 1, 2 | F | 7 |
| 5 | 0 | 1, 2, 0 | hit | - |
| 6 | 3 | 2, 0, 3 | F | 1 |
| 7 | 0 | 2, 3, 0 | hit | - |
| 8 | 4 | 3, 0, 4 | F | 2 |
| 9 | 2 | 0, 4, 2 | F | 3 |
| 10 | 3 | 4, 2, 3 | F | 0 |
| 11 | 0 | 2, 3, 0 | F | 4 |
| 12 | 3 | 2, 0, 3 | hit | - |
| 13 | 2 | 0, 3, 2 | hit | - |
| 14 | 1 | 3, 2, 1 | F | 0 |
| 15 | 2 | 3, 1, 2 | hit | - |
| 16 | 0 | 1, 2, 0 | F | 3 |
| 17 | 1 | 2, 0, 1 | hit | - |
| 18 | 7 | 0, 1, 7 | F | 2 |
| 19 | 0 | 1, 7, 0 | hit | - |
| 20 | 1 | 7, 0, 1 | hit | - |

8 hits, so **12 faults**. Step 5 is the difference from FIFO: the hit on 0 moves it to the "most recent" end, so at step 6 the victim is 1, not 0.

### Full OPT trace

| Step | Ref | In memory after | Fault? | Evicted | Why this victim |
|---|---|---|---|---|---|
| 1-3 | 7, 0, 1 | 7, 0, 1 | F F F | - | cold start |
| 4 | 2 | 2, 0, 1 | F | 7 | next uses: 0 at step 5, 1 at step 14, 7 at step 18 |
| 5 | 0 | 2, 0, 1 | hit | - | |
| 6 | 3 | 2, 0, 3 | F | 1 | next uses: 0 at 7, 2 at 9, 1 at 14 |
| 7 | 0 | 2, 0, 3 | hit | - | |
| 8 | 4 | 2, 4, 3 | F | 0 | next uses: 2 at 9, 3 at 10, 0 at 11 |
| 9-10 | 2, 3 | 2, 4, 3 | hit hit | - | |
| 11 | 0 | 2, 0, 3 | F | 4 | 4 is never used again |
| 12-13 | 3, 2 | 2, 0, 3 | hit hit | - | |
| 14 | 1 | 2, 0, 1 | F | 3 | 3 is never used again |
| 15-17 | 2, 0, 1 | 2, 0, 1 | hits | - | |
| 18 | 7 | 7, 0, 1 | F | 2 | 2 is never used again |
| 19-20 | 0, 1 | 7, 0, 1 | hit hit | - | |

Faults at steps 1, 2, 3, 4, 6, 8, 11, 14, 18: **9 faults**. No algorithm can do better on this string with 3 frames.

### Worked example: same moment, three different victims
Frames hold 6, 1, 2 (loaded in that order) after the string 6, 1, 6, 2. The next references are 3, 6, 1, 5, 2. When 3 arrives:
- **FIFO** evicts **6** (loaded first; the hit on 6 does not count).
- **LRU** evicts **1** (last used at step 2, the oldest last use).
- **OPT** evicts **2** (next used 4 steps later, the farthest).

Learn this pattern: FIFO = load time, LRU = last use (past), OPT = next use (future).

### LRU is usually good, not always better
On the string 2, 4, 6, 2, 8, 4, 2, 6, 8, 4 with 3 frames, FIFO gives **6** faults but LRU gives **8** (OPT gives 5). The only guarantee is **OPT ≤ every other algorithm**. The order "OPT ≤ LRU ≤ FIFO" holds for the textbook string above, not for every string.

### Worked example (Python): counting FIFO and LRU faults
This short program (Python) checks your hand traces. The only difference between the two policies is what a hit does.

```python
def count_faults(refs, n, policy):
    mem, faults = [], 0          # mem[0] is the next victim
    for p in refs:
        if p in mem:
            if policy == "LRU":  # a hit makes p the most recently used
                mem.remove(p)
                mem.append(p)
            continue             # FIFO: a hit changes nothing
        faults += 1
        if len(mem) == n:
            mem.pop(0)           # evict the oldest (FIFO) / least recent (LRU)
        mem.append(p)
    return faults

refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]
print("FIFO:", count_faults(refs, 3, "FIFO"))
print("LRU :", count_faults(refs, 3, "LRU"))
```
Output:
```
FIFO: 15
LRU : 12
```

### Belady's Anomaly
For FIFO, **adding more frames can increase** page faults!
Reference string **1 2 3 4 1 2 5 1 2 3 4 5**:
- 3 frames → **9** faults
- 4 frames → **10** faults
LRU and OPT are **stack algorithms** and never show Belady's anomaly.

### Belady trace, side by side (FIFO, memory oldest first)

| Ref | 3 frames | F? | 4 frames | F? |
|-----|----------|----|----------|----|
| 1 | 1 | F | 1 | F |
| 2 | 1, 2 | F | 1, 2 | F |
| 3 | 1, 2, 3 | F | 1, 2, 3 | F |
| 4 | 2, 3, 4 | F | 1, 2, 3, 4 | F |
| 1 | 3, 4, 1 | F | 1, 2, 3, 4 | hit |
| 2 | 4, 1, 2 | F | 1, 2, 3, 4 | hit |
| 5 | 1, 2, 5 | F | 2, 3, 4, 5 | F |
| 1 | 1, 2, 5 | hit | 3, 4, 5, 1 | F |
| 2 | 1, 2, 5 | hit | 4, 5, 1, 2 | F |
| 3 | 2, 5, 3 | F | 5, 1, 2, 3 | F |
| 4 | 5, 3, 4 | F | 1, 2, 3, 4 | F |
| 5 | 5, 3, 4 | hit | 2, 3, 4, 5 | F |
| **Total** | | **9** | | **10** |

### Why can LRU and OPT never show it?
They have the **stack (inclusion) property**: the set of pages kept with n frames is always a **subset** of the set kept with n + 1 frames. So every hit with n frames is also a hit with n + 1 frames, and faults can only fall or stay the same. FIFO does not have this property: in the table above, after the 5 arrives, the 3-frame memory holds {1, 2, 5} but the 4-frame memory holds {2, 3, 4, 5}, which does **not** contain 1. On the same string LRU gives 10 faults with 3 frames and 8 with 4.

Belady's anomaly is not limited to this one string. For example, FIFO on 4, 3, 2, 1, 4, 2, 3, 5, 4, 3, 6, 2, 5 also gives 9 faults with 3 frames and 10 with 4.

### (d) LRU Approximations
True LRU is expensive, so OS uses approximations:
- **Reference bit:** set to 1 when a page is used; periodically cleared.
- **Additional-reference-bits:** keep a history byte per page.
- **Second-Chance / Clock algorithm:** FIFO circular queue; if reference bit = 1, clear it and give the page a second chance (move on); if 0, replace it. *Like a clock hand sweeping around.*
- **Enhanced second chance:** uses (reference, modify) pairs; prefer (0,0) pages.

### Why is true LRU expensive?
Exact LRU must record the time of **every** memory access (a counter copied into the page-table entry) or move a page to the top of a stack on every access. Memory is accessed hundreds of millions of times per second, so this needs special hardware that most machines do not have. A single reference bit, set by the hardware for free, is cheap; Clock uses it to get "roughly LRU".

### Worked example: Clock with 3 frames
Rules used here (state them in your answer, because books differ): a page that is loaded gets bit 1; a hit sets the bit to 1; after filling a frame the hand moves one place on.
String: **1, 2, 3, 4, 2, 1, 2**.

| Ref | Frames (bit) after | Hand points to | Result |
|-----|--------------------|----------------|--------|
| 1 | 1(1), -, - | frame 2 | F |
| 2 | 1(1), 2(1), - | frame 3 | F |
| 3 | 1(1), 2(1), 3(1) | frame 1 | F |
| 4 | 4(1), 2(0), 3(0) | frame 2 | F: hand clears 1, 2, 3, comes round, replaces 1 |
| 2 | 4(1), 2(1), 3(0) | frame 2 | hit: 2's bit set to 1 |
| 1 | 4(1), 2(0), 1(1) | frame 1 | F: hand clears 2 (second chance), replaces 3 |
| 2 | 4(1), 2(1), 1(1) | frame 1 | hit |

Clock: **5 faults**. Plain FIFO on the same string evicts 2 when 1 arrives and then faults on the last 2: **6 faults**. The second chance saved page 2. Note: if every bit is 1, Clock clears them all and behaves exactly like FIFO.

### Enhanced second chance: the four classes
Order of preference, best victim first:

| Class (ref, modify) | Meaning | Choice |
|---------------------|---------|--------|
| (0, 0) | not recently used, clean | best victim |
| (0, 1) | not recently used, dirty | second choice (needs a write) |
| (1, 0) | recently used, clean | third choice (likely used again) |
| (1, 1) | recently used, dirty | worst victim |

Recent use matters more than dirtiness: a recently used page will probably be needed again soon, which costs a whole fault, while a dirty page only costs one extra write.

### (e) Counting-Based
- **LFU** (Least Frequently Used), **MFU** (Most Frequently Used). Rarely used.

LFU evicts the page with the smallest use count. MFU evicts the page with the largest count, on the idea that a page with a small count was just brought in and is about to be used. Example: counts A 4, B 2, C 1, D 2 → LFU evicts **C**, MFU evicts **A**. Both are rare because an old page that was used heavily long ago keeps a high count and is never evicted by LFU.

## 8.5 Frame Allocation
- **Equal allocation:** same frames per process.
- **Proportional allocation:** more frames to larger processes: aᵢ = (sᵢ / S) × m.
- **Priority allocation.**
- **Global replacement:** victim chosen from *any* process (better throughput; one process can steal from another).
- **Local replacement:** victim chosen only from the process's own frames (more predictable).

### Worked example: equal vs proportional
Two processes of 20 pages and 80 pages share m = 50 frames.
- **Equal:** 50 / 2 = **25 and 25**. The small process gets 5 frames it cannot use (it has only 20 pages), while the big one is short.
- **Proportional:** S = 20 + 80 = 100.
  - a₁ = (20 / 100) × 50 = **10**
  - a₂ = (80 / 100) × 50 = **40**
  - Check: 10 + 40 = 50. ✔

### Why choose local or global?
Global replacement lets busy processes grab idle frames, so total throughput is higher. But a process's fault rate then depends on what **other** processes do, and one badly behaved process can push the others into thrashing. Local replacement isolates processes: each one's performance depends only on its own pages.

## 8.6 Thrashing
**Thrashing** = a process (or the whole system) spends **more time paging than executing**.
CPU utilisation drops → OS thinks "load is low" → admits more processes → even fewer frames each → **more** page faults → utilisation drops further (vicious cycle).

*Analogy: a student with a tiny desk constantly fetching books from the shelf and never actually reading.*

### How to recognise it
| Symptom | Normal heavy load | Thrashing |
|---------|-------------------|-----------|
| CPU utilisation | high | **low** |
| Paging disk | moderate | **almost 100% busy** |
| Page-fault rate | low | **very high** |
| Adding a process | more work done | **less** work done |

### Cause
Total memory needed by the **active pages (locality)** of all processes exceeds physical memory.

### Solutions
- **Working-Set Model:** the working set WS(t, Δ) = set of pages referenced in the most recent Δ references. The OS gives each process enough frames for its working set; if total demand > available frames, suspend a process.
- **Page-Fault Frequency (PFF):** set upper and lower fault-rate limits. Too high → give more frames; too low → take frames away.
- Reduce degree of multiprogramming; use local replacement.

**Locality of reference:** programs tend to use a small group of pages together for a time (loops, functions). Demand paging works *because* of locality.

### Worked example: working sets
String at times 1 to 12: **1, 2, 1, 3, 2, 4, 5, 4, 5, 4, 6, 6**, window Δ = 4.
- WS(6, 4) = pages at times 3-6 = 1, 3, 2, 4 → **{1, 2, 3, 4}**, size 4.
- WS(12, 4) = pages at times 9-12 = 5, 4, 6, 6 → **{4, 5, 6}**, size 3.

Repeated pages count once, so the working-set size is the number of **distinct** pages in the window. If Δ is too small, the window misses part of the locality; if Δ is too large, it covers several localities and over-estimates.

### Worked example: should the OS suspend a process?
Demand D = sum of all working-set sizes. Three processes have working sets of 35, 50 and 40 frames, and m = 110 frames are free.
- D = 35 + 50 + 40 = 125 > 110 → **thrashing is coming**. Suspend one process (for example the 40-frame one); then D = 85 ≤ 110 and the other two run smoothly.
- If D had been ≤ m, the OS could even admit another process.

### PFF in one line
Fault rate above the upper limit → give the process more frames (and if none are free, suspend some process). Fault rate below the lower limit → take frames away and give them to others.

## 8.7 Other Concepts
- **Page size trade-off:** small pages → less internal fragmentation, larger page tables, more faults/IO; large pages → opposite.
- **Prepaging:** bring pages in before needed.
- **TLB reach** = (number of TLB entries) × (page size).
- **Memory-mapped files:** map a file into the address space.

### Worked example: TLB reach
A TLB with 128 entries and 4 KB pages: reach = 128 × 4 KB = **512 KB**. With 2 MB "huge pages": 128 × 2 MB = **256 MB**. Bigger pages make the same TLB cover far more memory, which is why databases and virtual machines often use huge pages.

### Worked example: loop order and page faults (C)
Each row of `int a[256][256]` (256 ints × 4 bytes = 1 KB) fits in one 1 KB page, and the program has far fewer than 256 frames.
```c
/* Version A: row by row (i outer) */
for (int i = 0; i < 256; i++)
    for (int j = 0; j < 256; j++)
        a[i][j] = 0;      /* 256 faults: one per row */

/* Version B: column by column (j outer) */
for (int j = 0; j < 256; j++)
    for (int i = 0; i < 256; i++)
        a[i][j] = 0;      /* 256 x 256 = 65,536 faults */
```
Version A finishes each page before moving on. Version B touches a different page on every write and comes back to each page only after visiting all 256, by which time it has been evicted. Same result, very different speed: locality is in the programmer's hands too.

### Prepaging and memory-mapped files
- **Prepaging** pays off when the pages brought in early really are used, for example a file read from start to end. If they are not used, the I/O was wasted.
- **Memory-mapped files** let a program read and write a file as if it were an array in memory. The pages of the file are loaded by demand paging, and changes are written back to the file.

## 8.8 Common Mistakes to Avoid
1. **Forgetting to convert units in EAT.** 8 ms is 8,000,000 ns, not 8,000. Convert before you multiply.
2. **Dropping the (1 − p) × t_mem term.** EAT = hit part + fault part. With small p the hit part is about t_mem; it is not zero.
3. **Letting a hit change FIFO's order.** In FIFO, a hit does nothing. Only LRU moves a page on a hit.
4. **Looking the wrong way.** LRU looks back at the past (last use); OPT looks forward at the future (next use). FIFO looks only at load time.
5. **Thinking LRU always beats FIFO.** Only OPT is guaranteed best. On some strings FIFO beats LRU.
6. **Thinking more frames always help.** FIFO can show Belady's anomaly. LRU and OPT (stack algorithms) cannot.
7. **Forgetting cold-start faults.** The first touch of each page always faults; count those first.
8. **Treating invalid as always illegal.** Invalid + legal address = page fault (load the page). Invalid + illegal address = terminate.
9. **Fighting thrashing by adding processes.** Low CPU use from thrashing means you need **fewer** processes, not more.
10. **Clearing the bit and replacing the page in Clock.** A bit of 1 means "clear it and move on"; only a page with bit 0 is replaced.
11. **Counting repeats in a working set.** WS is a **set**: each page counts once.
12. **Saying COW copies everything at fork().** It copies only the pages that are written, one at a time.

## 8.9 Check Yourself
1. Memory access is 100 ns, a fault costs 4 ms and p = 0.0005. What is the EAT?
2. With 3 frames and FIFO, how many faults does 1, 2, 3, 4, 1, 2 give? How many with LRU?
3. Frames hold A, B, C, loaded at times 1, 2, 3 and last used at times 9, 4, 7. The next references are C, A, B. Which page does FIFO, LRU and OPT evict for a new page D?
4. Why can OPT never show Belady's anomaly?
5. Clock: frames in order hold X (bit 0), Y (bit 1), Z (bit 1), and the hand points at Y. A fault occurs. Which page is replaced?
6. A machine shows 10% CPU use and a paging disk 98% busy. Name the problem and one fix.

**Answers**
1. 4 ms = 4,000,000 ns. EAT = 0.9995 × 100 + 0.0005 × 4,000,000 = 99.95 + 2,000 ≈ 2,100 ns.
2. FIFO: 1, 2, 3 F; 4 F (evict 1); 1 F (evict 2); 2 F (evict 3) = 6 faults. LRU gives the same 6 here, because every reference after the first three is to the page that was used longest ago.
3. FIFO evicts A (loaded first). LRU evicts B (oldest last use, time 4). OPT evicts B (its next use is the farthest of the three: C, then A, then B).
4. OPT is a stack algorithm: with n + 1 frames it always keeps every page it would keep with n frames, so an extra frame can only turn faults into hits.
5. The hand clears Y's bit and moves on, clears Z's bit and moves on, then reaches X with bit 0 and replaces X.
6. Thrashing. Fix: suspend some processes (lower the degree of multiprogramming), or use the working-set model or PFF to give each process enough frames.

## 8.10 Quick Revision Box
- Virtual memory = illusion of big memory using disk.
- Page fault steps; EAT = (1−p)·t_mem + p·t_fault.
- FIFO (Belady's anomaly), OPT (best, impossible), LRU (good, costly), Clock (approximation).
- Thrashing = too much paging; fix with working set / PFF.
- Copy-on-write shares pages until written.
- Convert ms to ns before using the EAT formula (1 ms = 1,000,000 ns).
- Victim rules: FIFO = loaded first; LRU = last used longest ago; OPT = next used farthest away.
- A hit changes nothing in FIFO; it moves the page to "most recent" in LRU and sets the bit in Clock.
- Textbook string 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 with 3 frames: FIFO 15, LRU 12, OPT 9.
- Belady string 1 2 3 4 1 2 5 1 2 3 4 5 under FIFO: 3 frames → 9 faults, 4 frames → 10.
- Stack algorithms (LRU, OPT): pages with n frames ⊆ pages with n + 1 frames, so no Belady's anomaly.
- Enhanced second chance order: (0,0) → (0,1) → (1,0) → (1,1).
- Proportional allocation aᵢ = (sᵢ / S) × m; TLB reach = entries × page size.
- Working set = distinct pages in the last Δ references; if ΣWSS > frames, suspend a process.

---

# 9. File Systems

## 9.1 The Big Idea
The **file system** is how the OS organises, stores, names, finds, and protects data on **secondary storage** (disk, SSD).

A disk on its own knows nothing about files. It is just a long row of numbered **blocks** (for example 4 KB each). The file system is the set of rules and tables that turns "block 81,236" into "page 3 of `/home/ali/report.docx`". It answers five questions:

| Question | Part of the file system that answers it | Section |
|---|---|---|
| What is a file and what do we know about it? | File attributes, inode / FCB | 9.2 |
| How do programs read it? | Access methods | 9.3 |
| How do we find it by name? | Directories, paths, links, mounting | 9.4, 9.5 |
| Who may use it? | Permissions, ACLs | 9.6 |
| Where are its bytes on disk, and which blocks are free? | Allocation and free-space methods | 9.8, 9.9 |

### Analogy: A library
- **File** = a book. **Directory** = a shelf/section. **File system** = the librarian's complete catalogue and arrangement system.
- The **catalogue card** for a book (author, shelf number, date added) is like the **inode / FCB**: information *about* the book, kept separately from the book itself.
- The **library card rules** (who may borrow, who may only read in the hall) are like **permissions**.

> **How to study this chapter:** NSCT questions here are mostly small calculations (inode sizes, bitmap sizes, block addresses, octal permissions) and short scenarios ("a file is deleted, what happens to its link?"). For every worked example, cover the answer, do the working on paper, then check.

## 9.2 File Concept
A **file** is a named collection of related information stored on secondary storage.

### File attributes (metadata)
Name, identifier, type, location, size, protection (permissions), time/date (created, modified, accessed), owner.

The **identifier** is a number the file system uses internally (in UNIX, the inode number). People use the **name**; the OS uses the identifier. That is why a file can be renamed without its data moving at all.

### File operations
Create, open, read, write, seek (reposition), delete, truncate, close.
The OS keeps an **open-file table** (system-wide and per-process) with a file pointer, open count, and disk location.

| Operation | What it really does |
|---|---|
| Create | Find space, add a directory entry, make an FCB/inode |
| Open | Search the directory **once**, copy the FCB into the open-file table, return a handle |
| Read / Write | Use the handle; transfer data at the **file pointer**, then move the pointer forward |
| Seek | Move the file pointer to a new position (no data is transferred) |
| Truncate | Erase the contents (size becomes 0) but **keep** the file and its attributes |
| Delete | Remove the directory entry; free the inode and blocks when nothing else refers to them |
| Close | Remove the process's entry; lower the open count |

### Why does the OS need `open()`?
Finding a file by name means reading directory blocks from disk, which is slow. If every `read()` searched the directories again, a program reading a file in 1,000 pieces would do 1,000 searches. Instead, `open()` searches once and caches the result. Later calls use the small number it returned (a file descriptor in UNIX, a handle in Windows).

### Worked example: two processes, one file
P1 and P2 both open `log.txt`. Then P1 reads 100 bytes.

| Table | Entry | Value after P1's read |
|---|---|---|
| P1's per-process table | file pointer | 100 |
| P2's per-process table | file pointer | 0 (P1's read does not move it) |
| System-wide table | open count for `log.txt` | 2 |
| System-wide table | disk location, size, FCB copy | shared by both |

The **file pointer is per process**; the **open count and disk location are shared**. When both processes close the file, the open count reaches 0 and the system-wide entry is removed.

### File types and extensions
`.exe`, `.txt`, `.jpg`, `.c`... A file may be **text, binary, or executable**.
In Windows the extension tells the OS which program opens the file. In UNIX the extension is only a hint for people; the OS checks the file's contents (and its execute permission) instead.

### File structure
Stream of bytes (UNIX), records, or complex structures.
UNIX treats every file as a plain sequence of bytes and leaves the meaning to the program. This keeps the OS simple: it never needs to know what a "record" of a spreadsheet looks like.

## 9.3 File Access Methods
| Method | How | Analogy |
|--------|-----|---------|
| **Sequential** | Read in order, one record after another | Watching a cassette tape / video from start |
| **Direct (random)** | Jump to any block directly (`read n`) | Jumping to any song on a CD or Spotify |
| **Indexed** | An index maps keys to positions, then use direct access | Book index |

### How to choose
- You will process **everything in order** (a nightly log report, a compiler reading source) → **sequential**.
- You know the **position** (record number) → **direct**.
- You know a **key** (roll number, CNIC, name) but not the position → **indexed**: look the key up in the index to get the position, then use direct access.

### Worked example: direct access with fixed-size records
A file stores 200-byte records numbered from 0. Where does record 30 start?

offset = record number × record size = 30 × 200 = **6,000 bytes**

The OS seeks to byte 6,000 and reads 200 bytes. Records 0 to 29 (30 records) come before it, which is why we multiply by 30 and not 31.

### Worked example: watching the file pointer (Python)
This Python code shows sequential reads and a direct jump with `seek`.
```python
with open("data.txt", "w") as f:
    f.write("ABCDEFGHIJ")
with open("data.txt") as f:
    print(f.read(2))   # AB  (pointer 0 -> 2)
    print(f.read(2))   # CD  (sequential: continues from 2 -> 4)
    f.seek(7)          # direct: jump to absolute offset 7
    print(f.read(2))   # HI  (pointer 7 -> 9)
    print(f.tell())    # 9
```
| Step | Pointer before | Action | Data | Pointer after |
|---|---|---|---|---|
| 1 | 0 | read(2) | AB | 2 |
| 2 | 2 | read(2) | CD | 4 |
| 3 | 4 | seek(7) | (none) | 7 |
| 4 | 7 | read(2) | HI | 9 |

`seek(7)` counts from the **start** of the file, not from the current position. Every read moves the pointer forward by the number of bytes read.

## 9.4 Directory Structure
A directory is a table of file entries (name → file info).

| Structure | Description | Problem |
|-----------|-------------|---------|
| **Single-level** | All files in one directory | Naming conflicts, no grouping |
| **Two-level** | One directory per user | No sharing, no subdirs |
| **Tree-structured** | Directories inside directories; has root; absolute and relative paths | Standard in modern OS |
| **Acyclic-graph** | Allows sharing (links) without cycles | Need to manage links, deletion |
| **General graph** | Allows cycles | Needs garbage collection |

### Why does each structure exist?
Each row fixes the problem of the row above it:
1. **Single-level:** two users cannot both have `notes.txt`. Fix: give each user a directory.
2. **Two-level:** no folders inside folders, no sharing. Fix: allow subdirectories (a tree).
3. **Tree:** a file has exactly one path, so two users cannot share one copy. Fix: allow links (acyclic graph).
4. **Acyclic graph:** links need care when deleting (is anyone else still using this file?). Link counts solve this.
5. **General graph:** if links may form a loop, a directory can point back to its own ancestor. Deleting it from its parent may leave a loop that nobody can reach but whose link counts never reach 0. Only **garbage collection** (mark everything reachable from the root, free the rest) can clean it up. Programs that walk the tree can also loop forever.

That is why UNIX does **not** let ordinary users make hard links to directories: it keeps the structure acyclic.

- **Absolute path:** from root (`/home/ali/notes.txt`, `C:\Users\Ali\notes.txt`).
- **Relative path:** from the current directory (`../notes.txt`).
- **Hard link:** another directory entry pointing to the **same file (inode)**. File deleted only when link count becomes 0.
- **Soft (symbolic) link:** a small file containing the **path** to the target (like a Windows shortcut). It breaks if the target is deleted.

### Worked example: resolving relative paths
Current directory: `/home/ali/projects`.

| Relative path | Steps | Result |
|---|---|---|
| `notes.txt` | stay in `/home/ali/projects` | `/home/ali/projects/notes.txt` |
| `../notes.txt` | `..` = parent → `/home/ali` | `/home/ali/notes.txt` |
| `../../sara/a.c` | up to `/home/ali`, up to `/home`, into `sara` | `/home/sara/a.c` |
| `./src/main.c` | `.` = this directory, then `src` | `/home/ali/projects/src/main.c` |

### Worked example: tracing a hard-link count
```
echo hello > a.txt      # new inode, link count 1
ln a.txt b.txt          # second name, same inode  -> count 2
ln a.txt c.txt          # third name               -> count 3
rm a.txt                # one name removed         -> count 2
cat c.txt               # prints hello: data still there
```
`rm` really means "remove this **name**". The inode and its blocks are freed only when the count reaches 0 (and no process still has the file open).

### Worked example: hard link vs soft link after deleting the target
| Action | Hard link `h` to `t.txt` | Soft link `s` to `t.txt` |
|---|---|---|
| What it stores | the inode number of `t.txt` | the path string `"t.txt"` |
| `rm t.txt` | `h` still opens the data (count went 2 → 1) | `s` still exists but is **dangling**: the path leads nowhere |
| Can cross to another file system? | **No** (inode numbers are local to one file system) | **Yes** (a path can lead anywhere in the tree) |
| Can point to a directory? | Not allowed for users (could create cycles) | Yes |

### Analogy: phone contacts
A hard link is saving the **same phone number** under two names, "Ammi" and "Mother". Delete one contact and the other still rings. A soft link is a contact that says "see Ammi's entry". Delete "Ammi" and that note points nowhere.

## 9.5 File-System Mounting
Attaching a file system to the directory tree at a **mount point** (e.g., plugging a USB drive and it appears as `/media/usb` or `E:`).

### Why mount at all?
Each disk, partition or USB stick has its **own** file system with its own root and its own inode numbers. Mounting stitches them into **one** tree, so programs can use ordinary paths without caring which device holds a file. Nothing is copied: a path under `/media/usb` simply leads into the USB drive's file system. Unmounting detaches it again (and makes sure buffered writes reach the drive first, which is why you should "eject" before pulling a USB stick out).

If the mount point directory already had files in it, they are **hidden** (not deleted) while something is mounted on top, and reappear after unmounting.

## 9.6 File Sharing and Protection
### UNIX permissions
Three classes: **owner (u), group (g), others (o)**; three rights: **read (r=4), write (w=2), execute (x=1)**.
`rwxr-xr--` = 754: owner can read/write/execute, group can read/execute, others can read only.
`chmod 755 file` sets permissions. Other methods: ACLs (access control lists), passwords.

### Why 4, 2 and 1?
Each right is one bit: r is the 4s bit, w the 2s bit, x the 1s bit. Three bits make one octal digit (0 to 7), so each class fits in exactly one digit and every combination has a unique sum.

### Worked example: string to octal and back
`rw-r-----`: split into `rw-` | `r--` | `---` → (4+2) | 4 | 0 → **640**.

`chmod 751`: 7 = 4+2+1 = `rwx`, 5 = 4+1 = `r-x`, 1 = `--x` → **`rwxr-x--x`**.

| Octal | String | Typical use |
|---|---|---|
| 644 | `rw-r--r--` | Ordinary document: everyone may read, only the owner writes |
| 600 | `rw-------` | Private file (for example an SSH key) |
| 700 | `rwx------` | Private script or directory |
| 750 | `rwxr-x---` | Team script: owner edits, group runs, others nothing |
| 755 | `rwxr-xr-x` | Program or public directory |
| 777 | `rwxrwxrwx` | Anyone may change it (almost always a mistake) |

### How the OS picks which digit applies
The OS checks the classes **in order** and uses only the **first** that matches:
1. Are you the owner? → use the owner digit.
2. Otherwise, are you in the file's group? → use the group digit.
3. Otherwise → use the others digit.

Example: `report.txt` is 640, owner `ali`, group `staff`. `sara` is in `staff` → group digit 4 → read only. `omar` is not in `staff` → others digit 0 → no access at all.

For directories the same bits mean slightly different things: r = list the names, w = create or delete entries, x = enter the directory and reach files inside it.

**ACLs** go further than three classes: they list named users and groups with their own rights (for example "sara: read, write; hina: read"). Windows NTFS uses ACLs.

## 9.7 File-System Implementation

### Layers (top to bottom)
Application programs → Logical file system → File-organisation module → Basic file system → I/O control (device drivers) → Devices.

| Layer | Job |
|---|---|
| Logical file system | Names and directories, FCBs/inodes, protection checks |
| File-organisation module | Maps a file's logical block numbers to physical blocks; manages free space |
| Basic file system | Issues generic "read/write physical block n" commands; manages buffers and caches |
| I/O control | Device drivers and interrupt handlers that talk to the hardware |

**Why layers?** Each layer only talks to the one below it. A new disk type needs only a new driver; a new file system can reuse the lower layers.

### On-disk structures
- **Boot control block:** info to boot an OS from the volume.
- **Volume control block (superblock):** number of blocks, block size, free-block count, etc.
- **Directory structure:** file names and pointers.
- **File Control Block (FCB) / inode (in UNIX):** per-file metadata (permissions, size, dates, pointers to data blocks).

In UNIX the **name is not in the inode**. The directory entry is just (name, inode number). This split is what makes hard links possible.

### In-memory structures
Mount table, open-file tables, directory cache, buffers.

### Worked example: how many disk reads to open a file?
Open `/home/ali/a.txt` and read its first data block. Assume the root inode is in memory, each directory fits in one block, and nothing else is cached.

| Read | What is read | Why |
|---|---|---|
| 1 | root directory block | find the entry `home` → its inode number |
| 2 | `home`'s inode | find where `home`'s directory block is |
| 3 | `home`'s directory block | find `ali` |
| 4 | `ali`'s inode | find `ali`'s directory block |
| 5 | `ali`'s directory block | find `a.txt` |
| 6 | `a.txt`'s inode | file opened: FCB now in the open-file table |
| 7 | first data block of `a.txt` | the actual data |

Six reads just to open the file. This is exactly why the OS keeps a **directory cache** and the **open-file table** in memory.

## 9.8 Allocation Methods (how file blocks are placed on disk)

### (a) Contiguous Allocation
Each file occupies a **set of consecutive blocks**. Directory stores start block and length.
- ✔ Fast, supports sequential and direct access easily.
- ✘ External fragmentation; hard for files to grow; need to know file size in advance.
- *Analogy: reserving seats A1–A5 together for a family at the cinema.*

**Address rule:** logical block *n* is at physical block **start + n** (counting *n* from 0).

#### Worked example: finding a block
A file starts at block 19 with length 6, so it occupies blocks 19, 20, 21, 22, 23, 24.

| Logical block | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Physical block | 19 | 20 | 21 | 22 | 23 | 24 |

Logical block 4 → 19 + 4 = **23**. Block 25 (start + length) is the first block **after** the file.

#### Worked example: why growth is painful
A file uses blocks 100–149 and another file starts at 150. To add 10 blocks, the file needs a run of 60 free blocks, say 300–359. The OS must **copy all 50 existing blocks** to 300–349, write the 10 new ones at 350–359, and free 100–149. Growth costs a full copy.

#### Why external fragmentation happens
After many files are created and deleted, free space is broken into holes between files. A new 8-block file may not fit even though there are, say, three free holes of 5 blocks each (15 blocks free in total). Fixing it needs **compaction** (moving files together), which is slow.

### (b) Linked Allocation
Each block holds a **pointer to the next block**. Directory stores first (and last) block.
- ✔ No external fragmentation; files can grow easily.
- ✘ No efficient direct access (must follow chain); pointers take space; if a pointer is lost/damaged the rest of the file is lost.
- *Analogy: a treasure hunt where each clue tells you where the next clue is.*
- **FAT (File Allocation Table):** a variation where the linked-list pointers are kept in a **table at the start of the disk**. Faster direct access (follow the table, cached in memory).

#### Worked example: cost of direct access
To read the 10th block of a file (directory entry in memory, nothing cached):
- **Linked:** block 10's address is stored only in block 9, whose address is in block 8, and so on. Read blocks 1–9 to follow the chain, then block 10: **10 reads**.
- **Contiguous:** address = start + 9, computed in memory: **1 read**.

#### Worked example: pointer overhead
512-byte blocks with a 4-byte pointer leave 508 bytes of data per block. A 2,040-byte file needs ⌈2040 / 508⌉ = **5** blocks (4 × 508 = 2,032 is 8 bytes short). Without pointers, ⌈2040 / 512⌉ = 4 blocks would do.

#### Worked example: a damaged pointer
A 10-block file; the pointer stored in block 3 is corrupted. Blocks 1–3 are still reachable, but blocks 4–10 (**7 blocks**) are lost.

#### Worked example: following a FAT chain
The directory says the file starts at block 4. FAT entries: FAT[2] = 10, FAT[4] = 7, FAT[7] = 2, FAT[10] = EOF.

| Step | Current block | FAT[current] | Meaning |
|---|---|---|---|
| 1 | 4 | 7 | next block is 7 |
| 2 | 7 | 2 | next block is 2 |
| 3 | 2 | 10 | next block is 10 |
| 4 | 10 | EOF | 10 is the last block |

File order: **4 → 7 → 2 → 10**. Note the order is set by the chain, not by block number, and the EOF block still holds data.

**Why FAT is faster than plain linked:** the whole chain is in one table that can be cached in RAM, so finding block *n* means following *n* entries in memory instead of reading *n* data blocks from disk.

**FAT size:** one entry per cluster. Example: a 2 GB volume with 4 KB clusters has 2³¹ / 2¹² = 2¹⁹ = 524,288 clusters; with 4-byte entries the FAT is 524,288 × 4 = **2 MB**.

### (c) Indexed Allocation
Each file has an **index block** holding pointers to all its data blocks.
- ✔ Supports direct access, no external fragmentation.
- ✘ Index block overhead (wasted for tiny files); big files need multiple index blocks (linked, multilevel, or combined).
- *Analogy: a book's table of contents listing exactly which page each chapter starts on.*

**Pointers per index block = block size / pointer size.** 4 KB / 4 B = 1024; 2 KB / 4 B = 512; 1 KB / 4 B = 256; 4 KB / 8 B = 512.

**Overhead example:** if 100,000 one-block files each need their own index block, they use 200,000 blocks: half the space is index blocks. The UNIX inode solves this by keeping the first pointers inside the inode itself.

### UNIX inode (combined scheme)
An inode has e.g. **12 direct pointers**, 1 **single indirect**, 1 **double indirect**, 1 **triple indirect**.
**Calculation:** block size = 4 KB, pointer = 4 bytes → one index block holds 4096/4 = **1024 pointers**.
- Direct: 12 × 4 KB = **48 KB**
- Single indirect: 1024 × 4 KB = **4 MB**
- Double indirect: 1024² × 4 KB = **4 GB**
- Triple indirect: 1024³ × 4 KB = **4 TB**
Small files are accessed quickly with direct pointers; huge files are possible via indirect ones.

#### The formula
Let B = block size, P = pointers per block = B / pointer size, D = number of direct pointers.

max file size = D·B + P·B + P²·B + P³·B

Reads to reach one data block (inode in memory): direct = 1, single = 2, double = 3, triple = 4.

#### Worked example: 2 KB blocks
B = 2 KB, pointer = 4 bytes → P = 2048 / 4 = 512, D = 12.

| Part | Calculation | Size |
|---|---|---|
| Direct | 12 × 2 KB | 24 KB |
| Single indirect | 512 × 2 KB | 1,024 KB = 1 MB |
| Double indirect | 512² × 2 KB | 512 MB |
| Triple indirect | 512³ × 2 KB | 256 GB |

Total ≈ 256.5 GB, almost all of it from the triple-indirect part.

#### Worked example: which pointer holds a given byte?
Chapter inode (4 KB blocks, 12 direct, 1024 pointers per block). Logical block = byte offset / 4096 (integer part).

| Logical blocks | Reached through |
|---|---|
| 0 – 11 | direct pointers |
| 12 – 1,035 | single indirect (1,024 blocks) |
| 1,036 – 1,049,611 | double indirect (1,024² blocks) |
| beyond that | triple indirect |

- Byte 100,000 → block 100,000 / 4096 = 24 → single indirect, entry 24 − 12 = 12.
- Byte 3,000,000 → block 732 → single indirect, entry 720.
- Byte 49,000 → block 11 → still **direct**. Careful: 48 KB = 12 × 4096 = 49,152 bytes, not 48,000.

#### Worked example: how many index blocks does a 10 MB file need?
10 MB / 4 KB = 2,560 blocks. Direct covers 12 (left: 2,548). Single indirect: 1 index block covers 1,024 (left: 1,524). Double indirect: 1 top block + ⌈1,524 / 1,024⌉ = 2 second-level blocks. Total index blocks = 1 + 1 + 2 = **4**.

#### Why this design is clever
Most files are small. With direct pointers they need no extra index reads at all. Only the rare huge file pays for extra levels, and even then each extra level multiplies the reach by P (1,024×). If pointers grow from 4 to 8 bytes, P halves, so the single region halves (4 MB → 2 MB) and the double region drops to a quarter (4 GB → 1 GB).

### Comparing the three methods
| Feature | Contiguous | Linked / FAT | Indexed / inode |
|---|---|---|---|
| Directory stores | start, length | first (and last) block | inode / index block |
| Sequential access | Excellent | Good | Good |
| Direct access | 1 step (start + n) | Slow (follow chain; FAT faster) | 1 lookup in index |
| External fragmentation | Yes | No | No |
| File growth | Hard | Easy | Easy |
| Space overhead | None | A pointer per block (or the FAT) | Index blocks |
| Best for | Read-only media, known sizes | Sequential files, simple devices | General-purpose, random access |

### Internal fragmentation (all methods)
Files get whole blocks, so the last block is usually partly empty. A 5,000-byte file in 4 KB blocks needs 2 blocks (8,192 bytes), wasting 8,192 − 5,000 = **3,192 bytes**. Bigger blocks mean faster transfers but more waste per file.

## 9.9 Free-Space Management
| Method | Description |
|--------|-------------|
| **Bit vector (bitmap)** | One bit per block (1 = free, 0 = allocated, or vice versa). Easy to find contiguous space; bitmap takes memory |
| **Linked list** | Free blocks linked together. No waste, but slow to traverse |
| **Grouping** | First free block stores addresses of n free blocks |
| **Counting** | Store (first free block, count of consecutive free blocks) |

Bitmap size = disk size / block size (bits). Example: 1 TB disk, 4 KB blocks → 2²⁸ blocks → 2²⁸ bits = 32 MB.

### Worked example: bitmap size, step by step
128 GB disk, 4 KB blocks:
1. Blocks = 128 GB / 4 KB = 2³⁷ / 2¹² = 2²⁵ blocks.
2. Bits = 2²⁵ (one per block).
3. Bytes = 2²⁵ / 8 = 2²² bytes = **4 MB**.

The most common slip is forgetting step 3 (dividing by 8), which gives an answer 8 times too big.

### Worked example: finding free space in a bitmap
Blocks 0–9, bitmap `0001100111`, 1 = free. A file needs 3 consecutive blocks.

| Block | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Bit | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 1 | 1 | 1 |

Run 3–4 has only 2 free blocks; run 7–9 has 3. First fit picks **block 7**. Always check which value means "free" in the question.

### Worked example: counting
Free blocks: 2, 3, 4, 5, 8, 9, 10, 17. Runs: 2–5 (4 blocks), 8–10 (3 blocks), 17 (1 block).
Counting list: **(2, 4), (8, 3), (17, 1)**: each pair is (first block, how many).
On a freshly formatted disk with one huge free run, counting needs a single pair, while the bitmap still needs one bit for every block.

### Why grouping beats a plain free list
In a plain free list each free block names only the **next** free block, so finding 100 free blocks takes 100 disk reads. With grouping, one block lists *n* free addresses at once (the last of them points to the next group), so one read gives many addresses.

### Analogy
- Bitmap = a seating chart with a tick for every empty seat.
- Linked list = each empty seat has a note saying where the next empty seat is.
- Grouping = one note lists ten empty seats, and the tenth seat has the next list.
- Counting = "seats 12 to 40 are empty".

## 9.10 Efficiency, Performance, Recovery
- **Caching / buffer cache / page cache:** keep recently used blocks in memory.
- **Read-ahead:** prefetch next blocks for sequential access.
- **Consistency checking:** `fsck` (UNIX), `chkdsk` (Windows) repairs inconsistencies after a crash.
- **Journaling (log-structured) file systems:** changes are first written to a **log (journal)**, then applied. After a crash, replay the log. Used by NTFS, ext3/ext4. *Analogy: writing a note "I'm about to move the furniture" before doing it, so if interrupted you know what to finish.*
- **Backup and restore:** full, incremental.

### Why do crashes cause inconsistency?
Even a simple "append one block to a file" changes several places: the free-space bitmap (block now used), the inode (new pointer, new size) and the data block itself. A crash between these writes can leave, for example, a block marked used that no file points to (leaked), or a pointer to a block still marked free (the same block may later be given to two files). `fsck` must scan the **whole** disk to find such problems, which can take hours.

### Worked example: journal recovery
After a crash the journal holds:

| Transaction | Log records | Commit record? | Action at recovery |
|---|---|---|---|
| T1 | bitmap, inode, data | Yes | **Replay**: write its changes to their final places |
| T2 | bitmap, inode | No | **Discard**: as if it never started |

Only a transaction whose **commit record** is in the journal is replayed. This makes every update all-or-nothing. The order is essential: the log record must be written **before** the real change (write-ahead logging). If the change went first and the crash came before the log record, recovery would not know about the half-finished change.

### Read-ahead: when does it help?
A video player reading a file from start to end will almost certainly want the next blocks, so prefetching them pays off. A database doing random lookups rarely wants the next block on disk, so read-ahead mostly wastes disk time and cache space.

### Worked example: restoring from backups
Full backup on Sunday, incremental Monday to Thursday, crash on Friday.
- An **incremental** backup holds changes since the previous backup of any kind → restore Sunday's full, then Monday, Tuesday, Wednesday and Thursday **in order**.
- (For comparison, a **differential** backup holds all changes since the last full backup → restore Sunday's full plus only the latest differential.)

## 9.11 Popular File Systems
| File system | Used by |
|-------------|---------|
| FAT32 / exFAT | USB sticks, memory cards (FAT32 max file 4 GB) |
| NTFS | Windows (journaling, permissions, compression, encryption) |
| ext4 | Linux |
| APFS / HFS+ | macOS |

**Why FAT32 stops at 4 GB per file:** it records a file's size in a 32-bit field, and 2³² bytes = 4 GB. So copying a 6 GB video to a FAT32 stick fails with "file too large" even when plenty of space is free. Reformatting as exFAT (or NTFS) fixes it.

**Why FAT volumes are limited:** largest volume = number of clusters × cluster size. A FAT with 16-bit entries can address 2¹⁶ clusters; with 32 KB clusters that is 2¹⁶ × 32 KB = 2 GB.

## 9.12 Common Mistakes to Avoid
1. **Forgetting to divide by 8 for a bitmap:** one bit per block, so bits ÷ 8 = bytes.
2. **Using the wrong pointers-per-block:** it is block size ÷ pointer size. 1024 is right only for 4 KB blocks with 4-byte pointers.
3. **Treating 48 KB as 48,000 bytes:** in these calculations 1 KB = 1024 bytes, so 48 KB = 49,152 bytes.
4. **Forgetting the direct part** (or the single part) when adding up an inode's maximum file size.
5. **Counting the inode as a disk read** when the question says it is already in memory.
6. **Off-by-one in contiguous addresses:** logical block n is at start + n when n counts from 0; start + length is the block after the file.
7. **Thinking `rm` always frees the data:** it removes one name; the data goes only when the link count is 0.
8. **Mixing up hard and soft links:** hard = same inode, cannot cross file systems, survives deleting the other name; soft = stores a path, can cross file systems, breaks when the target is deleted.
9. **Reading octal permissions in the wrong order:** the digits are owner, group, others, left to right.
10. **Thinking FAT is a different idea from linked allocation:** FAT is linked allocation with the pointers moved into one table.
11. **Restoring only the last incremental backup:** incrementals must all be applied in order after the full backup.
12. **Replaying uncommitted journal transactions:** only transactions with a commit record are replayed.

## 9.13 Check Yourself (answers below)
1. What is the octal mode of `rwxr-x---`?
2. Blocks are 2 KB, pointers are 4 bytes, and an inode has 12 direct pointers and 1 single-indirect pointer only. What is the maximum file size?
3. A 512 GB disk uses 4 KB blocks. How big is its free-space bitmap?
4. You create `a.txt`, run `ln a.txt b.txt`, `ln a.txt c.txt`, then `rm a.txt`. What is the link count of `b.txt`, and can you still read the data?
5. Under linked allocation (directory entry in memory, nothing cached), how many disk reads does it take to read the 6th block of a file?
6. After a crash, a journal holds a transaction with no commit record. What does recovery do with it?

**Answers:**

1. 750 (rwx = 7, r-x = 5, --- = 0).
2. 12 × 2 KB + 512 × 2 KB = 24 KB + 1,024 KB = 1,048 KB.
3. 512 GB / 4 KB = 2²⁷ blocks = 2²⁷ bits; 2²⁷ / 8 = 2²⁴ bytes = 16 MB.
4. Link count 2; yes, the data is still readable through `b.txt` or `c.txt`.
5. 6 reads (follow blocks 1 to 5, then read block 6).
6. It discards it; only committed transactions are replayed.

## 9.14 Quick Revision Box
- File = named collection; attributes = metadata; inode/FCB holds metadata.
- Access: sequential, direct, indexed.
- Directories: single, two-level, tree, acyclic graph, general graph.
- Allocation: contiguous (fast, fragmentation), linked (no direct access), indexed (index block).
- Free space: bitmap, linked list, grouping, counting.
- Journaling protects against crashes.
- `open()` searches the directory once and caches the FCB in the open-file table; file pointers are per process, the open count is shared.
- In UNIX the name lives in the directory entry, not in the inode. Hard link = same inode (count ≥ 1 keeps the data); soft link = stored path (dangles if the target is deleted; can cross file systems).
- Permissions: owner, group, others; r = 4, w = 2, x = 1 (754 = `rwxr-xr--`). The first matching class is used.
- Contiguous address = start + n. Linked: reaching block n needs n reads; FAT keeps the chain in one cached table.
- Pointers per index block = block size / pointer size. Inode max = D·B + P·B + P²·B + P³·B (4 KB, 4 B: 48 KB + 4 MB + 4 GB + 4 TB). Reads per block: direct 1, single 2, double 3, triple 4.
- Bitmap bytes = (disk size / block size) / 8. FAT size = clusters × entry size.
- Journal: write the log first; replay committed transactions only. Incremental restore = full + every incremental in order.
- FAT32: max file 4 GB (32-bit size field).

---

# 10. Disk Scheduling

## 10.1 Disk Structure Basics

### The Big Idea
A hard disk is a **mechanical** device. Before it can read even one byte, a metal arm has to move to the right place and the platter has to spin the right spot under it. Both take milliseconds, which is millions of CPU cycles. Many processes send disk requests at the same time, so a queue of requests builds up. **Disk scheduling** is the OS deciding **which request in the queue to serve next**, so that the arm wastes as little movement as possible.

Everything in this chapter answers one of three questions:

| Question | Where |
|---|---|
| What is inside a disk, and where does the time go? | 10.1, 10.2 |
| In what order should waiting requests be served? | 10.3, 10.4 |
| How is a disk prepared, repaired and combined with other disks? | 10.5, 10.6 |

A hard disk has **platters** with surfaces divided into **tracks** (circles), each track divided into **sectors**. The same track on all platters forms a **cylinder**. A **read/write head** on an **arm** moves across the platter.

### Analogy: A vinyl record player
Arm = tonearm; tracks = grooves; the record spinning = platter rotation.

### Why do we talk about cylinders, not tracks?
All the heads sit on one arm assembly and move **together**. When the arm is at position 37, every head is over track 37 of its own surface. So moving the arm once gives access to a whole **cylinder** (track 37 on every surface) without any further seeking. That is why disk scheduling counts movement in **cylinders**: the number of cylinders equals the number of tracks on one surface, not the total number of tracks.

### Worked example: counting cylinders and capacity
A disk has 4 platters, both surfaces used, 10,000 tracks per surface, 500 sectors per track, 512 bytes per sector.

| Step | Working | Result |
|---|---|---|
| Surfaces | 4 platters x 2 surfaces | 8 |
| Cylinders | = tracks per surface | 10,000 |
| Total tracks | 8 x 10,000 | 80,000 |
| Bytes per track | 500 x 512 | 256,000 |
| Capacity | 80,000 x 256,000 | 20,480,000,000 bytes = 20.48 GB |

Notice that adding a surface adds capacity but does **not** add cylinders.

## 10.2 Disk Access Time
**Access time = Seek time + Rotational latency + Transfer time**
- **Seek time:** time to move the head to the correct track/cylinder (the **biggest** part).
- **Rotational latency:** time for the correct sector to rotate under the head. Average = half a rotation. For 7200 RPM: one rotation = 60/7200 = 8.33 ms → average ≈ **4.17 ms**.
- **Transfer time:** time to actually read/write data = data size / transfer rate.

**Goal of disk scheduling: minimise seek time** (total head movement), improve throughput.
Disk bandwidth = total bytes transferred / total time.

*(SSDs have no moving parts, so these algorithms matter mainly for hard disks.)*

### Why is the average latency HALF a rotation?
When the head arrives on a track, the wanted sector might be just arriving (wait 0) or might have just passed (wait almost one full turn). Every position is equally likely, so on average you wait **half** a turn.

### Why is seek time the part we attack?
The OS cannot change the spin speed or the transfer rate; those are fixed by the hardware. But the OS **can** choose the order of requests, and the order decides how far the arm travels. So scheduling targets seek time.

### Worked example: access time step by step
A disk has average seek 5 ms, spins at 10,000 RPM, and transfers at 100 MB/s. Read one 4 KB block (take 1 MB = 1,000 KB).

| Part | Working | Time |
|---|---|---|
| Seek | given | 5 ms |
| One rotation | 60,000 ms / 10,000 | 6 ms |
| Rotational latency | half of 6 ms | 3 ms |
| Transfer | 4 KB / 100,000 KB/s | 0.04 ms |
| **Access time** | 5 + 3 + 0.04 | **8.04 ms** |

The transfer is tiny. Almost all the time is mechanical waiting.

### Worked example: rotation times worth remembering

| RPM | One rotation (60,000 / RPM) | Average latency |
|---|---|---|
| 5,400 | 11.11 ms | 5.56 ms |
| 6,000 | 10 ms | 5 ms |
| 7,200 | 8.33 ms | 4.17 ms |
| 10,000 | 6 ms | 3 ms |
| 15,000 | 4 ms | 2 ms |

### Worked example: random vs sequential reads
Same disk as above. Read 100 blocks of 4 KB.
- **Scattered randomly:** every block pays seek + latency + transfer = 8.04 ms, so 100 x 8.04 = **804 ms**.
- **Consecutive on one cylinder:** one seek and one latency, then 100 transfers: 5 + 3 + 100 x 0.04 = **12 ms**.

Sequential is about 804 / 12 = **67 times** faster. This is why file systems try to keep a file's blocks together.

### Worked example: disk bandwidth
A batch of requests moves 3 MB in total, and the time from the first request to the end of the last transfer is 0.05 s. Bandwidth = 3 MB / 0.05 s = **60 MB/s**. A better schedule shortens the total time, so it raises bandwidth.

## 10.3 Disk Scheduling Algorithms
Example used for all: **request queue (cylinders): 98, 183, 37, 122, 14, 124, 65, 67**; head starts at **53**; disk has cylinders **0–199**.

**How to compute head movement (do this every time):**
1. Write the order in which the requests are served, starting with the head position.
2. Under each pair of neighbours, write the distance |next - current|.
3. Add the distances. If the algorithm visits a disk end (0 or 199) or jumps, include that point in the list and follow the stated rule about counting the jump.

### (a) FCFS: First-Come, First-Served
Serve in arrival order. Fair, but lots of wild head movement.
53 → 98 → 183 → 37 → 122 → 14 → 124 → 65 → 67
Movement: 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = **640 cylinders**.

| From | To | Distance | Running total |
|---|---|---|---|
| 53 | 98 | 45 | 45 |
| 98 | 183 | 85 | 130 |
| 183 | 37 | 146 | 276 |
| 37 | 122 | 85 | 361 |
| 122 | 14 | 108 | 469 |
| 14 | 124 | 110 | 579 |
| 124 | 65 | 59 | 638 |
| 65 | 67 | 2 | 640 |

*Why it is slow:* the arm zig-zags across the disk (183 → 37 → 122 → 14) because the order of arrival has nothing to do with position. *Why it is still used:* it is fair and every request is served in bounded time, so there is no starvation.

### (b) SSTF: Shortest Seek Time First
Pick the request **closest** to the current head position. Like SJF; can cause **starvation** of far requests.
53 → 65 → 67 → 37 → 14 → 98 → 122 → 124 → 183
Movement: 12 + 2 + 30 + 23 + 84 + 24 + 2 + 59 = **236 cylinders**.

How each choice is made (distance from the head's **current** position):

| Head at | Pending requests and distances | Pick |
|---|---|---|
| 53 | 37 (16), 65 (12), 67 (14), 98 (45) ... | 65 |
| 65 | 67 (2), 37 (28), 98 (33) ... | 67 |
| 67 | 37 (30), 98 (31) ... | 37 |
| 37 | 14 (23), 98 (61) ... | 14 |
| 14 | 98 (84), 122, 124, 183 | 98 |
| 98 | 122 (24) | 122 |
| 122 | 124 (2) | 124 |
| 124 | 183 (59) | 183 |

Note the close call at 67: 37 is 30 away and 98 is 31 away, so 37 wins by one cylinder.

**Ties:** if two requests are the same distance away, the textbook must give a rule (for example "pick the lower cylinder"). Example: head 50, queue 40, 60, 75, 20. With ties to the lower cylinder: 40, 20, 60, 75 = 10 + 20 + 40 + 15 = **85**. With ties to the higher cylinder: 60, 75, 40, 20 = 10 + 15 + 35 + 20 = **80**. Always check which rule the question states.

**Why can SSTF starve a request?** It is greedy: it only looks at the nearest request. If new requests keep arriving near the head, a request far away is never the nearest. Example: head at 100, queue 10, 105, 95, ties to the lower cylinder, and a new request arrives after each service (102, 97, 108, 93). SSTF serves 95, 102, 105, 108, 97, 93 and only then 10: six requests jump ahead of it. Under FCFS, 10 would have gone first.

### (c) SCAN (Elevator Algorithm)
Head moves in **one direction to the end of the disk**, serving requests on the way, then reverses. Like an elevator going all the way up then all the way down.
Suppose head is moving **toward 0** first:
53 → 37 → 14 → **0** → 65 → 67 → 98 → 122 → 124 → 183
Movement: 16 + 23 + 14 + 65 + 2 + 31 + 24 + 2 + 59 = **236 cylinders**.
(If it moved *toward 199* first: 53→…→183→199 then back to 37, 14: 146 + 185 = **331** cylinders.)

**Shortcut for SCAN:** total = (distance from head to the end) + (distance from that end to the farthest request on the other side). Toward 0: 53 + 183 = 236. Toward 199: (199 - 53) + (199 - 14) = 146 + 185 = 331.

**The direction matters a lot.** A question must say which way the head is moving. Sometimes it tells you indirectly: "the head is at 143 and the previous request was at 125" means the head is moving **up** (from 125 to 143).

**SCAN trap:** SCAN keeps going to the end even when nothing is waiting there. Head at 120 moving up, requests 30, 80, 100 only (cylinders 0 to 199): SCAN goes 120 → 199 (79 wasted cylinders) → 30 (169) = **248**, while LOOK goes straight down: **90**.

### (d) C-SCAN (Circular SCAN)
Moves in **one direction only**; on reaching the end, **jumps back to the start** (without serving on the return) and continues. Gives **more uniform waiting time**.
Head moving toward 199: 53 → 65 → 67 → 98 → 122 → 124 → 183 → **199** → (jump to **0**) → 14 → 37
Movement (counting the return jump): 146 + 199 + 37 = **382 cylinders**. (Some books exclude the return jump; follow your textbook's convention.)

Without the jump the same trip is 146 + 37 = **183** cylinders. The difference is exactly 199, the width of the jump. If two answers to a C-SCAN question differ by the disk width, the only difference is this convention.

**Why is C-SCAN's waiting time more uniform than SCAN's?** After SCAN reverses at an end, the cylinders it just passed are served again soon, but a new request at the end it just left must wait for the arm to cross the whole disk and come back (nearly two sweeps). Middle cylinders are passed twice per round trip. C-SCAN treats the cylinders like a circle: it always sweeps the same way, so every cylinder gets one visit per cycle at about the same interval.

### (e) LOOK
Like SCAN, but the head goes **only as far as the last request** in that direction, then reverses (doesn't go to the disk end).
Toward 0 first: 53 → 37 → 14 → 65 → 67 → 98 → 122 → 124 → 183
Movement: 16 + 23 + 51 + 2 + 31 + 24 + 2 + 59 = **208 cylinders**.

**Shortcut for LOOK:** (head to the last request in the first direction) + (that request to the farthest request on the other side). Toward 0: (53 - 14) + (183 - 14) = 39 + 169 = 208. The saving over SCAN is the trip from 14 to 0 and back (2 x 14 = 28): 236 - 28 = 208.

### (f) C-LOOK
Like C-SCAN but goes only to the last request, then jumps to the **first request at the other end**.
Toward higher: 53 → 65 → 67 → 98 → 122 → 124 → 183 → (jump to 14) → 37
Movement: 130 + 169 + 23 = **322 cylinders** (counting the jump).

Without the jump: 130 + 23 = 153 cylinders.

**C-LOOK moving DOWN** works as a mirror image: serve downward to the lowest request, jump to the **highest** request, and continue **downward**. Example: cylinders 0 to 199, head 100 moving down, queue 55, 58, 39, 18, 90, 160, 150, 38, 184. Down to 18 = 82, jump to 184 = 166, down to 150 = 34; total **282** with the jump counted.

### Summary Table for the Example
| Algorithm | Total head movement | Note |
|-----------|---------------------|------|
| FCFS | 640 | Fair, inefficient |
| SSTF | 236 | Good, starvation possible |
| SCAN (toward 0 first) | 236 | No starvation |
| LOOK (toward 0 first) | 208 | Better than SCAN |
| C-SCAN (counting jump) | 382 | Uniform wait |
| C-LOOK (counting jump) | 322 | Efficient and uniform |

### Analogy: serving customers on a long street
A delivery rider has parcels for houses along one long street.
- **FCFS:** deliver in the order the orders came in, riding up and down the street many times.
- **SSTF:** always go to the nearest house next. Quick, but a house at the far end may wait all day if new orders keep coming in nearby.
- **SCAN:** ride to one end of the street, then turn round and ride to the other end, delivering on the way.
- **LOOK:** the same, but turn round at the last house that has a parcel instead of riding to the very end.
- **C-SCAN / C-LOOK:** only deliver while riding north; at the top, ride back south without stopping and start again. Everyone waits about the same time.

### Worked example: a second queue, all algorithms
Cylinders 0 to 199, head at 100 moving toward higher cylinders, queue 55, 58, 39, 18, 90, 160, 150, 38, 184 (9 requests).

| Algorithm | Service order | Total |
|---|---|---|
| FCFS | 55, 58, 39, 18, 90, 160, 150, 38, 184 | 498 |
| SSTF | 90, 58, 55, 39, 38, 18, 150, 160, 184 | 248 |
| SCAN (up, to 199) | 150, 160, 184, (199), 90, 58, 55, 39, 38, 18 | 99 + 181 = 280 |
| LOOK (up) | 150, 160, 184, 90, 58, 55, 39, 38, 18 | 84 + 166 = 250 |
| C-SCAN (up, jump counted) | 150, 160, 184, (199), (0), 18, 38, 39, 55, 58, 90 | 99 + 199 + 90 = 388 |
| C-LOOK (up, jump counted) | 150, 160, 184, 18, 38, 39, 55, 58, 90 | 84 + 166 + 72 = 322 |

Average seek length = total / number of requests. For SSTF: 248 / 9 = **27.6** cylinders (divide by 9 requests, not 10 positions).

If the same head were moving **down**, LOOK would serve 90, 58, 55, 39, 38, 18, then 150, 160, 184: total 248, exactly the same as SSTF. LOOK and SSTF often agree when the requests near the head all lie on one side.

### Worked example: which algorithm wins depends on the queue
Cylinders 0 to 199, head at 75 moving up, queue 30, 140, 10, 110, 190, 60.

| Algorithm | Total |
|---|---|
| SSTF | 245 |
| LOOK (up) | 295 |
| SCAN (up, to 199) | 313 |
| C-LOOK (jump counted) | 345 |

Here SSTF wins because three requests (60, 30, 10) are close below the head and cheap to clear first, while LOOK is forced to go up first and then make a long trip back. **LOOK is not always the best**; you must compute.

## 10.4 Choosing an Algorithm
- Heavy load → SCAN / C-SCAN (no starvation; good performance).
- SSTF is common as a default and easy to justify.
- Real systems also consider file allocation method (contiguous files → little head movement), rotational delays, and the OS may leave the scheduling to disk controller (e.g., NCQ).

### Why does load matter?
Scheduling means choosing among **waiting** requests. If the queue almost never holds more than one request, there is nothing to choose: every algorithm serves that one request, so they all behave like FCFS. The differences only show when many requests are waiting, which is why the advice above is about heavy load.

### What NCQ changes
With **Native Command Queuing (NCQ)** the OS hands several commands to the drive at once. The drive knows exactly where its head is and where each sector is in its rotation, so it can reorder the commands itself and cut both seek time and rotational delay. The OS scheduler still exists but has less to gain from fine ordering.

### Quick decision guide

| Situation | Good choice | Reason |
|---|---|---|
| Light load, one request at a time | Any (FCFS is fine) | Nothing to reorder |
| Moderate load, starvation not a worry | SSTF | Low total movement, simple |
| Heavy load, fairness needed | SCAN / C-SCAN (or LOOK / C-LOOK) | Bounded waiting, good throughput |
| Need the most even waiting time | C-SCAN / C-LOOK | One-way sweeps |
| SSD | Simple FIFO-like ordering | No arm, no seek to save |

## 10.5 Disk Management
- **Low-level (physical) formatting:** divide the disk into sectors with headers/ECC.
- **Partitioning:** split disk into one or more partitions.
- **Logical formatting:** create a file system.
- **Boot block / MBR:** holds the bootstrap loader.
- **Bad blocks:** handled by sector sparing or slipping.
- **Swap-space management:** space on disk used as virtual memory.

### Why this order?
Partitions are described in sectors, so sectors must exist first (low-level formatting). A file system lives inside a partition, so partitioning comes before logical formatting. Order: **low-level formatting → partitioning → logical formatting**.

### Worked example: sparing vs slipping
Logical block 17 goes bad. The first spare sector comes right after sector 202.

| Method | What the controller does | Where logical block 17 ends up |
|---|---|---|
| Sector sparing (forwarding) | Remaps block 17 to a spare sector | The spare sector after 202 |
| Sector slipping | Shifts every sector from 17 to 202 down one place: 202 into the spare, 201 into 202, ..., 18 into 19 | Physical sector 18 |

Sparing is quick but can put block 17 far away from blocks 16 and 18, which spoils the scheduling for sequential reads. Slipping costs more copying but keeps neighbouring blocks next to each other.

## 10.6 RAID (Redundant Array of Independent Disks)
Combine multiple disks for **speed and/or reliability**.
| Level | Idea | Pros / Cons |
|-------|------|-------------|
| **RAID 0** | Striping (data spread across disks) | Fast; **no redundancy** (one failure loses all) |
| **RAID 1** | Mirroring (exact copy) | Reliable; 50% capacity |
| **RAID 5** | Striping + distributed parity | Survives 1 disk failure; good balance |
| **RAID 6** | Double parity | Survives 2 failures |
| **RAID 10 (1+0)** | Mirror + stripe | Fast and reliable; costly |

*Analogy: RAID 1 = photocopying your notes and keeping a copy at a friend's house. RAID 0 = splitting your notes over two bags to carry faster, but losing one bag loses everything.*

### Worked example: usable capacity
N equal disks of size S:

| Level | Usable space | Six 4 TB disks |
|---|---|---|
| RAID 0 | N x S | 24 TB |
| RAID 1 / RAID 10 | N x S / 2 | 12 TB |
| RAID 5 | (N - 1) x S | 20 TB |
| RAID 6 | (N - 2) x S | 16 TB |

### Why does parity let you rebuild a disk?
Parity is the **XOR** of the data blocks in a stripe. XOR has a useful property: XOR-ing all the surviving blocks gives back the missing one.

| Block | Bits |
|---|---|
| d0 | 1011 |
| d1 | 0110 |
| d2 | 1100 |
| parity = d0 XOR d1 XOR d2 | 0001 |
| rebuild d1 = d0 XOR d2 XOR parity | 0110 |

Small check in Python (to try yourself):
```python
d0, d1, d2 = 0b1011, 0b0110, 0b1100
p = d0 ^ d1 ^ d2
print(format(p, "04b"), format(d0 ^ d2 ^ p, "04b"))   # 0001 0110
```

### Why RAID 5 instead of RAID 4?
RAID 4 keeps all parity on one dedicated disk. Every write anywhere must update that one disk, so it becomes a bottleneck. RAID 5 rotates the parity across all disks so the work is shared.

### The RAID 5 small-write penalty
To update one data block, the controller computes new parity = old parity XOR old data XOR new data. That needs **4 I/Os**: read old data, read old parity, write new data, write new parity.

### RAID 1 reads and writes
Either copy can serve a read, so two reads can run in parallel. Every write must go to both copies, so writes are no faster than a single disk.

## 10.7 Common Mistakes to Avoid
1. **Forgetting the first move:** head movement starts from the head's starting position, not from the first request.
2. **Measuring SSTF from the start position:** each choice is measured from where the head is now.
3. **Ignoring the stated direction:** SCAN, LOOK, C-SCAN and C-LOOK all depend on it. "Previous request at 125, head at 143" means moving up.
4. **Mixing SCAN and LOOK:** SCAN runs to the disk end (0 or the last cylinder); LOOK turns round at the last request.
5. **Mixing C-SCAN and C-LOOK jump targets:** C-SCAN jumps to the disk start (cylinder 0 when moving up); C-LOOK jumps to the lowest pending request.
6. **Not following the jump convention:** say clearly whether the C-SCAN/C-LOOK return jump is counted. Answers that differ by exactly the disk width differ only in this.
7. **Using a full rotation as the latency:** the average rotational latency is half a rotation.
8. **Unit slips in transfer time:** convert MB/s to KB/s (or bytes) first, and then seconds to milliseconds.
9. **Counting cylinders as total tracks:** cylinders = tracks per surface.
10. **Dividing the average seek by the wrong count:** divide by the number of requests, not by the number of positions in the path.
11. **Thinking RAID 0 is safe because there are several disks:** striping has no redundancy; one failure loses the array.
12. **Thinking RAID 10 survives any two failures:** it fails if both disks of one mirrored pair die. RAID 6 survives any two.

## 10.8 Check Yourself (answers below)
1. A disk spins at 12,000 RPM. What is its average rotational latency?
2. Cylinders 0 to 199, head at 80 moving toward higher cylinders, queue 20, 110, 60, 150, 5. Find the total head movement under SCAN and under LOOK.
3. Same queue and head. Under C-LOOK (moving up), after serving 150, where does the head go next? What is the total if the jump is counted?
4. Four 3 TB disks form RAID 5. What is the usable capacity, and how many failures can it survive?
5. A disk has average seek 6 ms, spins at 7,200 RPM, and needs 0.1 ms to transfer a block. What is the average access time?
6. Why can SSTF starve a request, and why can SCAN not?

**Answers:**

1. One rotation = 60,000 / 12,000 = 5 ms; average latency = 2.5 ms.
2. SCAN: 80 up to 199 = 119, then down to 5 = 194; total 313. LOOK: 80 up to 150 = 70, then down to 5 = 145; total 215.
3. It jumps to 5 (the lowest pending request), then serves 20 and 60. Total = 70 + 145 + 55 = 270.
4. (4 - 1) x 3 TB = 9 TB; it survives one disk failure.
5. Latency = 8.33 / 2 = 4.17 ms; access time = 6 + 4.17 + 0.1 = 10.27 ms.
6. SSTF always picks the nearest request, so a far request can be passed over forever while new requests arrive near the head. SCAN sweeps the whole disk in both directions, so every cylinder is reached within one round trip.

## 10.9 Quick Revision Box
- Access time = seek + rotational latency + transfer.
- FCFS (fair, slow), SSTF (greedy, starvation), SCAN (elevator), C-SCAN (circular), LOOK/C-LOOK (don't go to the end unnecessarily).
- Goal: minimise seek time.
- Cylinders = tracks per surface. Capacity = surfaces x tracks x sectors x bytes per sector.
- Rotation time = 60,000 / RPM ms; average latency = half of it (7200 RPM: 8.33 ms, 4.17 ms).
- Transfer time = size / rate. Bandwidth = total bytes / total time.
- Head movement: list the path from the start head, add |differences|. SCAN shortcut = head to end + end to farthest request. LOOK shortcut = head to last request + that to farthest other request.
- C-SCAN jumps to the disk start; C-LOOK jumps to the farthest request on the other side. State whether the jump is counted (the gap is the jump length).
- Example (head 53, 0–199): FCFS 640, SSTF 236, SCAN down 236 (up 331), LOOK down 208, C-SCAN up 382, C-LOOK up 322.
- Heavy load: SCAN / C-SCAN. Light load: algorithm hardly matters. NCQ lets the drive reorder.
- Formatting order: low-level → partition → logical. Bad blocks: sparing (to a spare) or slipping (shift by one).
- RAID usable: 0 = N, 1/10 = N/2, 5 = N - 1, 6 = N - 2 disks. Parity = XOR; RAID 5 small write = 4 I/Os.

---

# 11. Protection and Virtual Machines

## 11.1 The Big Idea
A computer is shared. Many users, many processes and many programs all want the same files, printers, memory and CPU. Two questions follow:

1. **Inside the system:** who may use which resource, and in what way? This is **protection**.
2. **Against the outside world:** how do we stop attackers, malware and impostors? This is **security**.

The OS answers the first question with **domains**, the **access matrix**, **ACLs**, **capabilities** and UNIX **permission bits**. It answers the second with **authentication**, **cryptography**, **firewalls** and good habits such as patching.

The last part of the chapter is about **virtual machines**: a way to split one physical computer into many separate "computers". VMs are, at heart, a very strong protection tool: each guest is walled off from the others.

> **How to study this chapter:** most NSCT questions here are scenarios. For each one, ask "which rule decides this?" (which class of permission bits, which cell of the matrix, which factor type, which hypervisor type). Then apply that one rule step by step.

## 11.2 Protection vs Security
| Protection | Security |
|------------|----------|
| **Internal** control: which *processes/users* can access which *resources* | **External** defence: authenticating users and defending against attackers and malware |
| Mechanism enforced by the OS | Includes authentication, encryption, firewalls |

*Analogy: Protection = room keys inside a hotel (guests can only open their own rooms). Security = the hotel front-door guard checking who enters the building.*

### Why do we need both?
Protection assumes it knows **who** is asking. If an attacker logs in with a stolen password, protection will happily give the attacker everything the real user owns. So security (checking identity, defending the doors) must come first, and protection then limits what each identified user can do. A strong front-door guard with no room keys lets any guest wander into any room; perfect room keys with no front-door guard let anyone walk in and pretend to be a guest.

### Worked example: classify the control
| Event | Protection or security? | Why |
|-------|------------------------|-----|
| The OS refuses to let student A's process open student B's marks file | Protection | Internal rule about a resource |
| A firewall drops password-guessing traffic from the internet | Security | Defence against an outside attacker |
| A user must type a password and a phone code to log in | Security | Authentication of identity |
| A page table marks a page read-only, so a process cannot write it | Protection | OS/hardware controls access to memory |

## 11.3 Goals and Principles of Protection
- **Principle of Least Privilege:** programs, users, and systems should get **only the minimum privileges** needed. *Example: a janitor gets keys to the rooms to be cleaned, not the bank vault.*
- **Separation of mechanism and policy.**
- **Need-to-know principle.**

### Why least privilege?
Every right you give is a right an attacker gets if the program is hijacked. If a backup program only has *read* on the files and *write* on the tape, a bug in it cannot delete anything. Least privilege does not stop bugs; it **limits the damage** a bug can do.

### Mechanism vs policy, in plain words
- **Mechanism = HOW** rules are enforced: ACL checks, permission bits, traps, protection rings.
- **Policy = WHAT** the rules are: "only lab assistants may print in colour", "students can read but not edit the timetable".

Keeping them separate means the admin can change the policy (who may print) without rewriting the kernel (how printing rights are checked).

### Need-to-know
At any moment a process should be able to reach **only the objects it needs for its current task**. A compiler compiling one program needs that program's source and output files, not all 2,000 files its user owns. Need-to-know is least privilege applied moment by moment.

### Worked example: which design follows least privilege?
A web server must bind port 80 (only root may do this) and then serve files for days.

| Design | Verdict |
|--------|---------|
| Run as root all the time | Bad: a bug gives an attacker root for days |
| Start as root, bind port 80, then **permanently drop** to an unprivileged user | **Best**: root is held for one step only |
| Run as a normal user with write access to all served files | Bad: serving needs read, not write |

## 11.4 Domain of Protection
A **domain** = a set of **access rights** (object + operations allowed). A process runs in a protection domain.
- A domain can be a **user**, a **process**, or a **procedure**.
- **UNIX:** domain = user ID; **setuid** bit lets a program run with the owner's rights temporarily (e.g., `passwd` command can change the password file).
- **Rings of protection (MULTICS, x86):** ring 0 = kernel (most privileged) → outer rings = less privileged.

### Analogy: staff ID cards
Your ID card is your domain: it opens the doors listed on it. A process "running in domain D2" is like someone wearing the D2 card. Switching domain is like being handed a different card for a while (setuid does this for one program).

### Why does setuid exist?
`/etc/shadow` (the password file) must be writable only by root, yet every user must be able to change their own password. The `passwd` program is owned by root and has the setuid bit, so while it runs, the process takes root's **effective user ID**. The program itself is careful to change only the caller's own entry. When it exits, the user is back in their normal domain.

The danger: a setuid-root program with a bug (for example a buffer overflow) hands an attacker root. That is why setuid-root programs are kept few and small.

### Rings in practice
| Ring | Who runs there | Can run privileged instructions? |
|------|----------------|---------------------------------|
| 0 | Kernel | Yes |
| 1, 2 | Rarely used on modern x86 (some drivers in old designs) | Limited |
| 3 | Ordinary applications, even ones started by root | No: they trap to the kernel |

Remember: **root is a user ID (a software domain); ring 0 is a CPU privilege level.** Root's programs still run in ring 3.

### UNIX permission bits (the everyday domain check)
Every file has three classes, **owner**, **group**, **others**, each with **r = 4, w = 2, x = 1**. The digits add up: `rwx` = 7, `rw-` = 6, `r-x` = 5, `r--` = 4.

| Octal | String | Typical use |
|-------|--------|-------------|
| 755 | `rwxr-xr-x` | Programs, public directories |
| 644 | `rw-r--r--` | Ordinary files |
| 640 | `rw-r-----` | Files shared only with the group |
| 600 | `rw-------` | Private files (SSH keys) |
| 711 | `rwx--x--x` | Directory others may pass through but not list |

#### Rule 1: only ONE class is used
The kernel checks in order: **owner? → group? → others?** It uses the **first** class that matches and **never combines** classes.

Worked example: `exam.pdf` is mode 474 (`r--rwxr--`), owner ali, group staff, and ali is in staff. Can ali write?
1. Is ali the owner? Yes → use owner bits `r--`.
2. Owner bits have no `w` → **refused**.
3. The group bits `rwx` are never looked at, even though ali is in the group.

Worked example: `plan.txt` is mode 604 (`rw----r--`), owner ali, group staff.

| User | Class used | Bits | Can read? |
|------|-----------|------|-----------|
| ali (owner) | owner | `rw-` | Yes |
| sara (in staff) | group | `---` | **No**, even though others have r |
| kamran (neither) | others | `r--` | Yes |

#### Rule 2: r and x mean different things on a directory
- **r** on a directory = you may **list** the names in it.
- **x** on a directory = you may **pass through** it to reach a name you already know.
- **w** on a directory = you may create, delete and rename entries (with x as well).

Worked example: `/home/zara/share` is 711, `report.txt` inside is 644. Another user can **read report.txt by its full path** (x on the directory, r on the file) but **cannot list** the directory (no r).

#### Rule 3: chmod in symbolic form adds or removes single bits
Start with 640 and run `chmod g+w,o+r`:

| Class | Before | Change | After |
|-------|--------|--------|-------|
| owner | 6 (`rw-`) | none | 6 |
| group | 4 (`r--`) | +w (2) | 6 |
| others | 0 (`---`) | +r (4) | 4 |

Result: **664** (`rw-rw-r--`).

The same in Python (it prints `0o664` on Linux):
```python
import os, stat
open("notes.txt", "w").close()
os.chmod("notes.txt", 0o640)
m = os.stat("notes.txt").st_mode
os.chmod("notes.txt", m | stat.S_IWGRP | stat.S_IROTH)   # g+w, o+r
print(oct(os.stat("notes.txt").st_mode & 0o777))       # 0o664
```

#### Rule 4: the umask switches bits OFF
New files are requested as 666 and new directories as 777; the **umask** lists bits to clear: **final = requested AND NOT umask**.

Worked example, umask 027:
| | Requested | Clear 027 (group w, others rwx) | Final |
|--|-----------|------|-------|
| File | 666 `rw-rw-rw-` | remove `----w-rwx` | **640** `rw-r-----` |
| Directory | 777 `rwxrwxrwx` | remove `----w-rwx` | **750** `rwxr-x---` |

Do **not** subtract: 666 − 027 gives 637, which even adds x bits. (Subtraction happens to give the right answer for 777, which is why the mistake survives.)

#### Rule 5: the special bits
| Bit | Octal | Shown as | Meaning |
|-----|-------|----------|---------|
| setuid | 4000 | `s` in owner x slot (`S` if owner has no x) | Run with the **file owner's** user ID |
| setgid | 2000 | `s` in group x slot (`S` if group has no x) | Run with the file's group; on directories, new files inherit the group |
| sticky | 1000 | `t` in others x slot (`T` if others have no x) | On a directory: only the file's owner, the directory's owner or root may delete or rename entries |

```python
import stat
print(stat.filemode(0o104755))   # -rwsr-xr-x   (setuid + 755)
print(stat.filemode(0o104644))   # -rwSr--r--   (setuid but owner has no x)
print(stat.filemode(0o041777))   # drwxrwxrwt   (/tmp: sticky + 777)
```

Why the sticky bit? `/tmp` must be writable by everyone, and normally write permission on a directory lets you delete **any** entry in it. The sticky bit adds: you may delete or rename only **your own** entries. Note it does not hide or lock the files' contents; a 666 file in /tmp can still be read and written by others.

## 11.5 Access Matrix
A table: **rows = domains (subjects)**, **columns = objects**, **entries = access rights**.

| | File1 | File2 | Printer |
|--|-------|-------|---------|
| Domain D1 | read | – | print |
| Domain D2 | – | read, write | – |
| Domain D3 | read, execute | read | – |

Implementations:
- **Access Control List (ACL):** store **by column**, for each object, a list of (domain, rights). *Like a guest list at the door of each event.* Easy to revoke, easy per-object control.
- **Capability list:** store **by row**, for each domain, a list of objects and rights it holds. *Like a bunch of keys held by a person.* Fast checks; harder to revoke.
- **Lock-key mechanism:** objects have locks, domains have keys.

**Revocation:** immediate/delayed, selective/general, partial/total, temporary/permanent.

**Role-Based Access Control (RBAC):** rights assigned to **roles** (e.g., "teacher", "student", "admin") and users are given roles.

### Why not just store the whole matrix?
Most cells are empty. A university server may have 10,000 users and 10 million files: 10^11 cells, almost all blank. So systems store only the non-empty cells, either grouped by object (ACL) or by domain (capability list).

### Worked example: reading the matrix
Using the table above:
1. Can a process in D3 execute File1? Look at cell (D3, File1): `read, execute` → **yes**.
2. Can a process in D1 write File2? Cell (D1, File2) is empty → **no**.
3. Can D2 print? Cell (D2, Printer) is empty → **no**. It does not matter that D1 can print: rights belong to the domain that holds them.

### Worked example: turning the matrix into ACLs and capability lists
Read **down** a column for an ACL, **across** a row for a capability list. Empty cells are left out.

| Structure | Result |
|-----------|--------|
| ACL of File1 | (D1: read), (D3: read, execute) |
| ACL of File2 | (D2: read, write), (D3: read) |
| ACL of Printer | (D1: print) |
| Capability list of D1 | (File1: read), (Printer: print) |
| Capability list of D2 | (File2: read, write) |
| Capability list of D3 | (File1: read, execute), (File2: read) |

### ACL vs capability list: when each one wins
| Question | ACL (by column) | Capability list (by row) |
|----------|----------------|--------------------------|
| "Who can use this file?" | Easy: read the file's list | Hard: search every domain |
| "What can this user reach?" | Hard: search every file | Easy: read the user's list |
| Revoke one user's right on one file | Easy: edit one list | Hard: copies of the capability may be spread around |
| Speed of each access check | Must search the list | Fast: the process shows the capability |

Real systems mix them. UNIX checks the permission bits (an ACL-like structure) **once at `open()`**, then stores the granted access in the open-file table entry, which works like a capability. Consequence: if the owner runs `chmod 600` after another user has opened the file, that user's existing descriptor **keeps working** until it is closed. This is a delayed revocation.

### Revocation choices, one by one
| Choice | Meaning |
|--------|---------|
| Immediate vs delayed | Takes effect now, or later (for example at the next open) |
| Selective vs general | Affects chosen users only, or everyone with the right |
| Partial vs total | Removes some rights (write), or all rights on the object |
| Temporary vs permanent | The right can come back, or is gone for good |

Worked example: the admin removes only Ali's **write** (read stays) on `report.docx` for one week. One user → **selective**; one right of several → **partial**; comes back after a week → **temporary**.

### Copy and switch rights (an extended matrix)
Some textbooks extend the matrix:
- **Copy (`read*`)**: the asterisk means the domain may copy that right into another domain's cell in the same column. In the usual "limited copy" rule the copy is written **without** the asterisk, so it cannot be copied again.
  - D1 has `read*` on F. D1 copies read to D2 → D2 has `read`. D2 tries to copy to D3 → **fails** (no asterisk).
- **Switch**: domains are also columns. A process may move from Di to Dj only if cell (Di, Dj) contains `switch`.
  - (D1, D2) = switch, (D2, D3) = switch, (D3, F) = write. A process in D1 can write F by switching D1 → D2 → D3, then writing from D3.

When a question uses these rights, it will define them; read the definition in the stem and apply it literally.

### Analogy for RBAC: school uniforms
Instead of writing a list of rights for each of 3,000 students, the school defines a "student" uniform (role) with 12 rights and hands every student the uniform.

Worked example: entries stored.
- Without roles: 3,000 × 12 = **36,000** entries.
- With RBAC: 12 role entries + 3,000 user-role assignments = **3,012** entries.
A new student costs one assignment instead of 12 entries, and changing a student right means editing one role entry instead of 3,000.

## 11.6 Security Threats (Overview)
| Threat | Description |
|--------|-------------|
| **Virus** | Malicious code attached to a program; spreads when the host is run |
| **Worm** | Self-replicating program that spreads over networks by itself |
| **Trojan horse** | Looks useful but secretly harmful (like the Greek wooden horse) |
| **Ransomware** | Encrypts your files and demands payment |
| **Spyware / keylogger** | Secretly records activity |
| **Logic bomb** | Triggers when a condition is met |
| **Trap door / backdoor** | Hidden secret entry point |
| **Buffer overflow** | Writing beyond a buffer to overwrite memory (return address) and run attacker code |
| **Phishing** | Fake emails/websites to steal passwords |
| **Denial of Service (DoS/DDoS)** | Flooding a service so legitimate users can't use it |
| **Man-in-the-middle** | Attacker secretly intercepts communication |
| **Sniffing / spoofing** | Capturing traffic / pretending to be someone else |

### How to tell them apart quickly
Ask three questions in order:
1. **Does it copy itself?** Needs a host program → **virus**. Spreads by itself over the network → **worm**. Does not copy itself → go on.
2. **How does it get in?** Pretends to be useful → **Trojan horse**. Fake email or site asking for a password → **phishing**. Hidden entry left by a developer → **backdoor**.
3. **What does it do?** Waits for a condition → **logic bomb**. Encrypts files for money → **ransomware**. Floods a service → **DoS/DDoS**. Reads traffic passively → **sniffing**. Pretends to be someone → **spoofing**. Sits between two parties and relays or alters → **man-in-the-middle**.

### Worked example: classify the scenario
| Scenario | Threat |
|----------|--------|
| A USB file infects other .exe files when the infected program runs | Virus |
| A program spreads across the campus network through a service flaw, no user action | Worm |
| A free PDF converter really converts, but also sends your contacts to an advertiser | Trojan horse |
| Code deletes salary records once its author's ID leaves the staff table | Logic bomb |
| Thousands of infected PCs flood the results portal on result day | DDoS |
| On open Wi-Fi, an attacker captures plain-HTTP passwords and changes nothing | Sniffing |

### Worked example: why a buffer overflow is dangerous (C)
```c
void greet(const char *name) {
    char buf[8];
    strcpy(buf, name);          /* copies until name ends: no size check */
    printf("Hello %s\n", buf);
}
```
Trace with `name` = 20 characters:
1. `buf` has room for 8 bytes (7 characters + the null).
2. `strcpy` copies all 20 characters + null = 21 bytes.
3. The extra 13 bytes land on whatever sits after `buf` on the stack, possibly the saved **return address**.
4. When `greet` returns, the CPU jumps to the overwritten address, which an attacker can choose.

The fix is to tell the copy how big the buffer is:
```c
snprintf(buf, sizeof buf, "%s", name);   /* writes at most 7 chars + '\0' */
```
Making `buf` bigger only moves the limit, and adding `buf[7] = '\0'` after `strcpy` is too late: the damage is already done. Extra defences in the OS: the **NX bit** (stack memory cannot be executed) and **ASLR** (addresses are randomised, so the attacker cannot guess where to jump).

## 11.7 Defences
- **Authentication:** something you **know** (password), **have** (token, phone), or **are** (fingerprint). **Multi-factor authentication** combines them.
- **Password safety:** long, unique; **salt** + **hash** stored (never plain text).
- **Cryptography:**
  - *Symmetric* (same key for encrypt/decrypt; AES; fast).
  - *Asymmetric* (public/private key pair; RSA; used for key exchange and digital signatures).
  - *Hash functions* (SHA-256) for integrity.
  - *Digital signatures* and *certificates*; TLS/HTTPS secures web traffic.
- **Firewalls:** filter network traffic.
- **Antivirus / IDS / IPS:** detect and prevent attacks.
- **Patching and updates.**
- **Principle of least privilege, auditing and logging.**

### Multi-factor: count TYPES, not steps
| Login steps | Factor types | MFA? |
|-------------|--------------|------|
| Password + security question | know + know | No (1 type) |
| Fingerprint + face scan | are + are | No (1 type) |
| Password + code from phone app | know + have | Yes (2 types) |
| ATM card + PIN | have + know | Yes (2 types) |
| Password + fingerprint + first-school question | know + are + know | Yes (2 types, not 3) |

### Why salt AND hash?
- **Hash** (one-way): the system stores hash(password). At login it hashes what you type and compares. Nobody, not even the admin, can turn the hash back into the password.
- **Salt** (random, per user, stored in plain sight): the system stores hash(salt + password). Two users with the same password now get different hashes, and an attacker's **precomputed table** (rainbow table) of hashes is useless, because it would need one table per salt.

```python
import hashlib
def h(pw, salt):
    return hashlib.sha256((salt + pw).encode()).hexdigest()
print(h("pak123", "x9") == h("pak123", "q4"))   # False: different salts
print(h("pak123", "x9") == h("pak123", "x9"))   # True: hashing is deterministic
```

### Worked example: how long does brute force take?
A 6-digit PIN has 10^6 = 1,000,000 possibilities. At 50 guesses per second with no lockout:
1. 1,000,000 / 50 = 20,000 seconds.
2. 20,000 / 3,600 ≈ **5.6 hours** in the worst case.
Each extra digit multiplies the time by 10. A lockout after a few wrong tries is what really protects short PINs.

### Symmetric vs asymmetric, with the keys traced
| Goal | Key used to lock | Key used to unlock |
|------|------------------|--------------------|
| Secret message to Bilal | Bilal's **public** key | Bilal's **private** key |
| Signature by Ayesha | Ayesha's **private** key | Anyone checks with Ayesha's **public** key |
| Both secret and signed | Sign with Ayesha's private key, then encrypt with Bilal's public key | Bilal decrypts with Bilal's private key, then verifies with Ayesha's public key |

Memory trick: **encrypt with the receiver's public key; sign with the sender's private key.** Private keys never leave their owner.

Worked example: how many keys for 10 people who all want private pairwise talks?
- Symmetric: one shared key per pair = n(n − 1)/2 = 10 × 9 / 2 = **45** keys.
- Asymmetric: one key pair per person = 10 pairs = **20** keys.
With 100 people: 4,950 shared keys versus 200 keys. This is why public-key methods are used to set up keys.

### Why TLS uses both
Public-key operations are slow. HTTPS uses them only at the start, to check the server's certificate and agree a fresh **session key**. All page data is then encrypted with fast symmetric **AES**. This mix is called **hybrid encryption**.

### Hash alone is not enough to prove who published a file
If an attacker controls a download mirror and replaces both the ISO and the hash on the same page, your computed hash will match the fake one. A **digital signature** (the hash signed with the publisher's private key, checked with the publisher's public key from a trusted source) is what reveals the fake.

### Firewall vs IDS vs IPS
| Tool | Where | What it does |
|------|-------|--------------|
| Packet-filter firewall | At the network edge | Allows or blocks by address, port, protocol |
| IDS (intrusion detection) | Watches a copy of traffic or a host | **Detects and alerts**, does not block |
| IPS (intrusion prevention) | **Inline** in the traffic path | **Detects and blocks** (for example drops a request with an SQL-injection pattern) |

## 11.8 Virtual Machines (VMs)
A **virtual machine** is a **software-emulated computer** that runs its own OS as if it were on real hardware. Many VMs can share one physical machine.

### Analogy: A big building divided into independent flats
One building (physical hardware) is divided into many flats (VMs). Each flat has its own door, kitchen and furniture (own OS and apps). Residents can't see into each other's flats, and one flat's fire doesn't (normally) burn the others.

### Key terms
- **Host:** the physical machine and its OS.
- **Guest:** the OS running inside a VM.
- **Hypervisor / Virtual Machine Monitor (VMM):** the software that creates and manages VMs and gives each a virtual CPU, memory, disk, network.

Worked example: Ubuntu runs inside VirtualBox on a Windows 11 laptop. **Host OS** = Windows 11, **guest OS** = Ubuntu, **hypervisor** = VirtualBox.

### Types of hypervisors
| Type | Runs on | Examples | Use |
|------|---------|----------|-----|
| **Type 1 (bare-metal)** | Directly on hardware | VMware ESXi, Microsoft Hyper-V, Xen, KVM | Data centres and servers (fast, efficient) |
| **Type 2 (hosted)** | On top of a host OS (as an application) | VirtualBox, VMware Workstation | Desktop use, learning, testing |

Why is Type 1 faster? A Type 2 hypervisor is an ordinary application, so every hardware request from a guest goes through the hypervisor **and** the host OS. A Type 1 hypervisor talks to the hardware directly, with one layer fewer.

### Virtualization techniques
- **Full virtualization:** guest OS is unmodified; hypervisor fully emulates hardware (uses hardware support like Intel VT-x, AMD-V).
- **Paravirtualization:** guest OS is modified to *know* it is virtual and cooperates with the hypervisor (faster).
- **Hardware-assisted virtualization:** CPU features make virtualization efficient.
- **Emulation:** running software for a *different* CPU architecture (slow), e.g., an Android emulator on a PC.
- **Trap-and-emulate:** privileged guest instructions cause a trap to the hypervisor, which emulates them.
- Guests run in user mode, so the VMM uses a **virtual user mode / virtual kernel mode**.

### Worked example: trap-and-emulate, step by step
The guest kernel wants to disable interrupts.
1. The guest kernel believes it is in kernel mode, but the real CPU runs it in **user mode** (this is "virtual kernel mode").
2. It executes the privileged "disable interrupts" instruction.
3. Privileged instruction in user mode → the CPU **traps** to the hypervisor.
4. The hypervisor marks interrupts as off **in that guest's virtual CPU state only**. Other guests and the real CPU are not affected.
5. The hypervisor returns control to the guest at the next instruction. The guest never notices.

Paravirtualization skips steps 2 and 3: the modified guest calls the hypervisor directly (a **hypercall**), which saves the cost of the trap. That is why it is faster, but it needs a guest kernel that can be modified (for example open-source Linux). A closed-source guest that cannot be changed needs **full virtualization**, made efficient by VT-x or AMD-V.

### Which technique fits?
| Situation | Technique |
|-----------|-----------|
| Unmodified Windows guest on x86 with VT-x | Hardware-assisted full virtualization |
| Modified open-source guest that makes hypercalls | Paravirtualization |
| ARM Android app on an x86 PC | Emulation (slow: every ARM instruction is translated in software) |

### Benefits
- **Isolation/protection:** a crash or virus in one VM doesn't affect others (strong isolation).
- **Better hardware utilisation / server consolidation** (many servers on one machine, saving cost and power).
- **Snapshots and cloning:** save a VM state and restore it; easy backup.
- **Live migration:** move a running VM between physical hosts with little downtime.
- **Testing and development:** try different OSs safely.
- **Cloud computing foundation:** AWS EC2, Azure, Google Cloud rent VMs.

### Worked example: server consolidation
24 old servers each use, on average, 15% of the CPU of one new host. Each new host must stay at or below 70%.
1. Total load = 24 × 15% = 360% of one host.
2. Hosts needed = 360 / 70 = 5.14.
3. Round **up**: 5 hosts give only 5 × 70% = 350%, so **6 hosts** are needed.
Going from 24 machines to 6 saves power, space and cooling.

### Snapshot or live migration?
| Need | Feature |
|------|---------|
| Try a risky patch and roll back within minutes if it fails | **Snapshot** before patching, revert if needed |
| Upgrade a host's memory while its VMs must keep running | **Live migration** of the VMs to another host first |
| Make ten identical test machines | **Cloning** |

### Drawbacks
- Some performance overhead.
- A hypervisor bug or compromise can affect all VMs.
- Needs more resources (each VM has its own OS).

The second drawback matters most for exams: a crash, ransomware or deleted files inside **one** guest stay in that guest, but a bug that lets an attacker break out of a guest into the hypervisor (**VM escape**) can reach **every** VM on the host.

### VMs vs Containers
| Virtual machine | Container (Docker) |
|-----------------|--------------------|
| Virtualises **hardware**; each has a full guest OS | Virtualises the **OS**; containers share the host kernel |
| Heavy (GBs), minutes to start | Light (MBs), seconds to start |
| Stronger isolation | Lighter isolation |
*Analogy:* VM = separate flats each with its own kitchen and plumbing. Container = rooms in a shared flat with a common kitchen (kernel), each with its own bed and wardrobe.

Why does sharing the kernel matter? Because a container **cannot** have a different kernel from its host. A Linux host on kernel 5.15 runs every container on kernel 5.15, whatever the container image says. If an app needs a newer kernel feature, or a different OS kernel altogether (Windows on a Linux host), you need a VM.

### Java Virtual Machine (JVM)
A different kind of VM: it runs **bytecode** on any platform ("write once, run anywhere"). It is a process-level VM, not a full-OS VM.

| | System VM (VirtualBox, ESXi) | Process VM (JVM) |
|--|-----------------------------|------------------|
| What runs inside | A whole guest OS | One program's bytecode |
| Lifetime | Until the guest is shut down | Until that program exits |
| Purpose | Isolation, consolidation | Portability of programs |

## 11.9 Common Mistakes to Avoid
1. **Calling a firewall "protection".** Firewalls defend against outside attackers: that is security.
2. **Combining permission classes.** UNIX uses only the first matching class (owner, then group, then others). An owner with `r--` cannot write even if the group bits are `rwx`.
3. **Reading octal digits backwards.** The first digit is always the owner's: 640 = owner rw-, group r--, others ---.
4. **Subtracting the umask.** Final mode = requested AND NOT umask. 666 with umask 027 is 640, not 637.
5. **Thinking x on a directory lets you list it.** Listing needs r; x only lets you pass through to a known name.
6. **Thinking setuid adds execute.** `-rwSr--r--` (capital S) means setuid is set but the owner has no x.
7. **Mixing up ACL and capability list.** ACL = column (per object, kept with the object). Capability = row (per domain, held by the subject).
8. **Assuming chmod cuts off processes that already opened the file.** Permissions are checked at open(); existing descriptors keep working.
9. **Counting steps instead of factor types in MFA.** Password + security question is still one factor type.
10. **Signing with a public key or encrypting with your own private key for secrecy.** Sign with the sender's private key; encrypt with the receiver's public key.
11. **Thinking a hash proves who published a file.** Only a signature (or a hash from a trusted separate source) does.
12. **Believing a bigger buffer fixes an overflow.** Only a size-checked copy does.
13. **Saying containers boot their own kernel.** They share the host kernel; VMs have their own.
14. **Confusing root with ring 0.** Root is a user ID; root's programs still run in ring 3.
15. **Rounding down when counting hosts.** 5.14 hosts means 6 hosts.

## 11.10 Check Yourself (answers below)
1. What is the octal mode of `-rwsr-x---`?
2. With umask 022, what modes do a new file (requested 666) and a new directory (requested 777) get?
3. A file is mode 640, owner ali, group staff. sara is in staff. Can sara read it? Can sara write it?
4. Using the matrix in 11.5, what is the ACL of File2 and the capability list of D1?
5. How many keys do 6 people need for private pairwise talks with symmetric keys, and with key pairs?
6. Ten servers each use 30% of a new host's CPU. With a limit of 80% per host, how many hosts are needed?

**Answers:**

1. 4750: setuid (4), owner rwx = 7, group r-x = 5, others --- = 0.
2. File 644 (`rw-r--r--`), directory 755 (`rwxr-xr-x`).
3. sara falls into the group class, whose bits are r-- (4), so sara can read but not write.
4. ACL of File2: (D2: read, write), (D3: read). Capability list of D1: (File1: read), (Printer: print).
5. Symmetric: 6 × 5 / 2 = 15 keys. Asymmetric: 6 key pairs = 12 keys.
6. 10 × 30% = 300%; 300 / 80 = 3.75, rounded up to 4 hosts.

## 11.11 Quick Revision Box
- Protection = internal access control; Security = defence against outside threats.
- Least privilege principle; domains; access matrix → ACL (by column) / capability list (by row).
- Threats: virus, worm, Trojan, ransomware, buffer overflow, DoS, phishing.
- VM = software computer; hypervisor Type 1 (bare-metal) / Type 2 (hosted); benefits: isolation, consolidation, snapshots.
- Container shares the host kernel; VM has its own OS.
- Mechanism = how rules are enforced; policy = what the rules are. Need-to-know = only what the current task needs.
- UNIX domain = user ID; setuid runs a program with its owner's rights (passwd). Ring 0 = kernel; root still runs in ring 3.
- Permission bits r = 4, w = 2, x = 1; one class only (owner → group → others). Directory r = list, x = pass through.
- umask: final = requested AND NOT umask (666/027 → 640, 777/027 → 750). setuid `s`/`S`, sticky `t` (/tmp = 1777).
- Permissions are checked at open(); revocation types: immediate/delayed, selective/general, partial/total, temporary/permanent.
- RBAC: rights → roles → users (3,000 × 12 = 36,000 entries vs 12 + 3,000 = 3,012).
- MFA = different factor TYPES (know, have, are). Store salt + hash. Symmetric keys n(n − 1)/2; asymmetric 2n keys.
- Encrypt with the receiver's public key; sign with the sender's private key. TLS = public key to agree a session key, then AES.
- IDS alerts; IPS blocks inline. Trap-and-emulate: guest kernel runs in user mode, privileged instruction traps to the VMM.
- Full virtualization = unmodified guest (VT-x); paravirtualization = modified guest, hypercalls; emulation = different CPU, slow.
- VM escape through a hypervisor bug threatens every VM; live migration for host maintenance, snapshots for rollback.

---

# 12. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|-------|----------------|
| Deadlock | Need = Max − Allocation; Work = Work + Allocation[i] after process finishes |
| Deadlock | 4 conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait |
| Process | n forks → 2ⁿ processes total |
| Scheduling | TAT = CT − AT; WT = TAT − BT; RT = first run − AT |
| Amdahl | Speedup = 1 / (S + (1−S)/N) |
| Paging | Physical = frame × page size + offset |
| Paging | Page number bits = address bits − offset bits |
| Paging | Page table size = number of pages × PTE size |
| TLB | EMAT = h(t_tlb + t_m) + (1−h)(t_tlb + 2t_m) |
| Virtual memory | EAT = (1−p)·t_m + p·t_fault |
| Replacement | OPT ≤ LRU ≤ FIFO (typical); Belady's anomaly only in FIFO |
| Disk | Access time = seek + rotational latency + transfer |
| Disk | Avg rotational latency = ½ × (60 / RPM) |
| Inode | Pointers per block = block size / pointer size |
| Bitmap | Bits needed = disk size / block size |
