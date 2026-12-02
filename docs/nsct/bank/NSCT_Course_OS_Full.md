# EchoLens NSCT Prep: Operating Systems (Full Course Pack)

**Course code:** OS
**Contents:** full revision notes + question bank of 80 questions (B-OS-021 to B-OS-100)
**Combined with the free tier:** the 20 free practice questions (S-OS-01 to S-OS-20) plus this bank give **100 questions** for this course.
**Level mix:** Analyze 23, Apply 22, Evaluate 13, Understand 22
**Answer key spread:** A 20, B 20, C 20, D 20

## Seeding notes (for Claude Code)

- Same question format as the free tier file. Question headings match `^#### B-[A-Z]+-[0-9]+$`.
- `B-` means paid **question bank**: store with `set_type = 'bank'`, locked to Single Course (OS), Complete Pack and Pro plans.
- Everything between `### Full Notes` and `### Question Bank` is the paid notes for this course. Split it into topics at each `###` heading (sections 1 to 11, then the revision checklist and common traps) and store each as a locked topic (`is_free = false`). The free sample topic stays as it is.
- Each question's `Topic` field is a finer label than the notes sections; store it for topic filters.
- Fail loudly if the count of B- questions is not 80.

---

## Course: Operating Systems

### Full Notes


**Course weight:** 10% of Section I (Computing Core)
**What NSCT asks:** reading a situation, calculating by hand (waiting time, page faults, addresses), spotting race conditions and deadlocks in code, and choosing the right technique for a real system.

---

### 1. What an Operating System Does

**Analogy: the building manager.** Think of a computer as a busy plaza. Shops (programs) want electricity, space and lifts. If every shop grabbed these on its own, there would be chaos. The building manager (the OS) decides who gets what, when, and makes sure no shop breaks into another shop.

The OS has four main jobs:

| Job | What it manages | Plaza analogy |
|---|---|---|
| Process management | Which program runs on the CPU | Who uses the lift next |
| Memory management | Which program gets which RAM | Which shop gets which floor space |
| File management | How data is stored on disk | The record room |
| Protection | Programs cannot harm each other | Security guards and keys |

#### Kernel mode and user mode

The CPU runs in two modes:

- **User mode:** normal programs run here with limited power. They cannot touch hardware directly.
- **Kernel mode:** the OS runs here with full power.

#### System calls

**Analogy: the waiter.** At a restaurant you do not walk into the kitchen. You tell the waiter, and the waiter brings the food. A program does not read the disk itself. It makes a **system call** (like `open()`, `read()`, `fork()`), the CPU switches to kernel mode, the OS does the work, and control returns to the program.

> **Exam trap:** "The program reads the disk directly" is always wrong for a normal program.

---

### 2. Processes

**Analogy: recipe versus cooking.** A **program** is a recipe written in a book (a file on disk). A **process** is the actual cooking happening in the kitchen right now, with ingredients on the table and a step you are currently on.

The OS keeps a record for each process called the **Process Control Block (PCB)**. It stores the process ID, state, program counter, CPU registers, memory information and open files. It is like a patient file at a hospital.

#### Process states

```
 New --> Ready --> Running --> Terminated
           ^          |
           |          v
           +------ Waiting
```

| State | Meaning | Real life |
|---|---|---|
| New | Being created | Patient registering |
| Ready | Waiting for the CPU only | Patient sitting in the waiting area |
| Running | Using the CPU now | Patient with the doctor |
| Waiting (Blocked) | Waiting for something else, like disk, network or user input | Patient sent for a lab test |
| Terminated | Finished | Patient discharged |

> **Exam trap:** A process waiting for a network reply or a file read is **Waiting**, not Ready. Ready means "only the CPU is missing".

#### Context switch

When the OS takes the CPU from one process and gives it to another, it saves the old process's PCB and loads the new one. This is a **context switch**. It is pure overhead: during a switch, no useful work happens.

---

### 3. Threads

**Analogy: workers in one kitchen.** A process is a kitchen. Threads are cooks inside that same kitchen. They share the fridge, the shelves and the stove (memory, global data, open files), but each cook has their own hands and their own current step (stack, registers, program counter).

| Shared by threads of one process | Private to each thread |
|---|---|
| Code, global data, heap | Stack |
| Open files | Registers |
| | Program counter |

**Threads versus processes:**

- Threads are cheaper to create and switch, and share data easily.
- Processes are isolated: if one crashes, the others survive. If one thread crashes, the whole process usually dies.

This is why modern browsers often put each tab in a separate **process**: one bad tab cannot kill the rest.

---

### 4. CPU Scheduling

**Analogy: the bank counter.** One cashier (CPU), many customers (processes). The scheduling algorithm decides who goes next.

#### Key measurements

- **Turnaround time** = finish time minus arrival time
- **Waiting time** = turnaround time minus burst time (time spent sitting in the ready queue)
- **Response time** = time from arrival until the process first gets the CPU

#### The main algorithms

| Algorithm | Rule | Strength | Weakness |
|---|---|---|---|
| FCFS | First come, first served | Simple, fair in order | **Convoy effect**: short jobs stuck behind one long job |
| SJF | Shortest burst goes first | Lowest average waiting time | Long jobs may **starve**; burst length must be guessed |
| SRTF | Preemptive SJF: a shorter new job interrupts | Even better average | Same starvation risk |
| Priority | Highest priority first | Important work first | Low priority jobs starve. Fix: **aging** (raise priority as a job waits) |
| Round Robin | Each job gets a fixed time slice (quantum), then goes to the back | Good response time for interactive users | Quantum too small means too many context switches |
| Multilevel feedback queue | Several queues; jobs move between them based on behaviour | Balances short and long jobs | More complex to tune |

#### Worked example: FCFS versus SJF

Three processes arrive at time 0: P1 = 24 ms, P2 = 3 ms, P3 = 3 ms.

**FCFS (order P1, P2, P3):**
- P1 waits 0, P2 waits 24, P3 waits 27
- Average waiting = (0 + 24 + 27) ÷ 3 = **17 ms**

**SJF (order P2, P3, P1):**
- P2 waits 0, P3 waits 3, P1 waits 6
- Average waiting = (0 + 3 + 6) ÷ 3 = **3 ms**

Same jobs, very different result. This gap is the convoy effect.

#### Worked example: Round Robin

Quantum = 4 ms. P1 = 10, P2 = 4, P3 = 6, all arrive at 0.

```
| P1 | P2 | P3 | P1 | P3 | P1 |
0    4    8    12   16   18   20
```

- P2 finishes at 8, P3 at 18, P1 at 20.

**Tip:** draw the timeline (Gantt chart) every time. It takes 30 seconds and prevents mistakes.

#### Context switch overhead

If the quantum is q and each switch costs s, the share of CPU time lost is **s ÷ (q + s)**.
Example: q = 1 ms, s = 0.5 ms gives 0.5 ÷ 1.5 = about **33% wasted**.

---

### 5. Synchronisation

#### Race condition

**Analogy: the joint bank account.** Ali and Sara share an account with Rs 1,000. At the same moment, both ATMs check "is balance at least 800?" Both see yes. Both withdraw. The bank has paid Rs 1,600 from Rs 1,000.

When the result depends on the timing of threads, it is a **race condition**. The code that touches shared data is the **critical section**.

```java
if (balance >= amount) {          // both threads pass this check
    balance = balance - amount;   // then both subtract
}
```

#### What a correct solution needs

1. **Mutual exclusion:** only one thread inside the critical section at a time.
2. **Progress:** if nobody is inside, someone who wants to enter must be allowed in.
3. **Bounded waiting:** no thread waits forever.

#### Tools

- **Mutex (lock):** a single key to one washroom. Take the key, use it, return the key. In Java, `synchronized` does this; in C++, `std::mutex`.
- **Counting semaphore:** a parking plaza counter. It starts at the number of spaces. Each car entering does `wait()` (counter minus one; if zero, wait). Each car leaving does `signal()` (counter plus one).
- **Binary semaphore:** a counter that is only 0 or 1, which works like a mutex.

**Rule of thumb:** the starting value of a semaphore = the number of identical resources available. Three printers means start at 3.

#### Classic problem: producer and consumer

A bakery (producer) puts bread on a shelf with limited space; customers (consumers) take bread. You need:
- a semaphore counting **empty slots** (starts at shelf size),
- a semaphore counting **full slots** (starts at 0),
- a mutex so only one person touches the shelf at a time.

---

### 6. Deadlock

**Analogy: the narrow bridge.** Two cars meet in the middle of a one-lane bridge. Each holds half the bridge and waits for the other to reverse. Neither moves. Forever.

#### The four conditions (all four must hold)

| Condition | Meaning | Bridge |
|---|---|---|
| Mutual exclusion | A resource can be used by one at a time | One lane only |
| Hold and wait | Holding one resource while waiting for another | Each car holds its half |
| No preemption | Resources cannot be forcibly taken away | Nobody can lift a car off |
| Circular wait | A waits for B, B waits for A | Each waits for the other |

**Break any one condition and deadlock cannot happen.**

#### Code example

```cpp
std::mutex a, b;
void t1() { a.lock(); b.lock(); /* work */ b.unlock(); a.unlock(); }
void t2() { b.lock(); a.lock(); /* work */ a.unlock(); b.unlock(); }
```

If t1 takes `a` and t2 takes `b` at the same time, each waits forever for the other. **Fix:** make every thread lock in the same global order (always `a` before `b`). This breaks circular wait.

#### Four ways to handle deadlock

| Strategy | Idea | When it fits |
|---|---|---|
| Prevention | Design so one condition can never hold (e.g. fixed lock order) | Simple systems with known locks |
| Avoidance | Check every request and grant only if the system stays safe (**Banker's algorithm**) | Maximum needs are known in advance; costly at scale |
| Detection and recovery | Let it happen, detect cycles, then roll back or kill one victim | Databases, where rollback is cheap |
| Ignore it | Assume it is rare; restart if it happens | General purpose OSes for some resources |

#### Banker's algorithm in one example

12 drives in total. Available = 3.

| Process | Max need | Holding | Still needs |
|---|---|---|---|
| P0 | 10 | 5 | 5 |
| P1 | 4 | 2 | 2 |
| P2 | 9 | 2 | 7 |

- Available 3: only P1 (needs 2) can finish. It releases 2 more, so available = 5.
- Available 5: P0 (needs 5) can finish, so available = 10.
- Available 10: P2 (needs 7) can finish.
- **Safe sequence: P1, P0, P2.**

---

### 7. Memory Management

**Analogy: the hostel.** RAM is a hostel with identical rooms (frames). A student's luggage (a process) is split into identical boxes (pages). Boxes can go into any free rooms, not necessarily next to each other. A register book (the **page table**) records which box is in which room.

#### Paging terms

- **Page:** a fixed size block of a process's logical memory.
- **Frame:** a block of physical RAM of the same size.
- **Page table:** maps page numbers to frame numbers.

#### Address translation (the most common calculation)

Logical address = page number + offset.

- Page number = address ÷ page size (whole number part)
- Offset = address mod page size
- Physical address = frame number × page size + offset

**Example:** page size 1 KB (1024 bytes), logical address 2500, page 2 is in frame 5.
- Page = 2500 ÷ 1024 = 2, offset = 2500 minus 2048 = 452
- Physical = 5 × 1024 + 452 = 5120 + 452 = **5572**

#### Fragmentation

- **Internal fragmentation:** wasted space **inside** a block. A process needing 9 KB with 4 KB pages gets 3 pages (12 KB), wasting 3 KB in the last page. Paging causes this.
- **External fragmentation:** enough free memory exists in total, but it is scattered in small gaps. Variable size allocation (segmentation, contiguous allocation) causes this.

#### TLB (Translation Lookaside Buffer)

Looking up the page table in RAM costs an extra memory access. The TLB is a small, fast cache of recent translations, like keeping the most used phone numbers on speed dial.

**Effective access time** (when TLB lookup time is negligible):
EAT = hit ratio × (1 memory access) + miss ratio × (2 memory accesses)

Example: memory access 100 ns, hit ratio 80%:
EAT = 0.8 × 100 + 0.2 × 200 = 80 + 40 = **120 ns**

---

### 8. Virtual Memory

**Analogy: the study table and the bookshelf.** Your table (RAM) is small; the shelf (disk) is large. You keep only the books you are using on the table. When you need a book that is on the shelf, you get up and fetch it. That trip is slow. It is called a **page fault**.

- **Demand paging:** load a page only when it is first needed.
- **Page fault:** the page is not in RAM, so the OS loads it from disk. Very slow compared to RAM.

#### Page replacement algorithms

When RAM is full and a new page is needed, which page leaves?

| Algorithm | Removes | Note |
|---|---|---|
| FIFO | The page that arrived earliest | Simple; can suffer **Belady's anomaly** (more frames giving more faults) |
| LRU | The page not used for the longest time | Good in practice; needs tracking of use times |
| Optimal (OPT) | The page that will not be used for the longest time in the future | Best possible, but **impossible to implement** because the future is unknown; used only as a benchmark |

#### Worked example: FIFO with 3 frames

Reference string: 1 2 3 4 1 2 5 1 2 3 4 5

| Ref | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Fault? | F | F | F | F | F | F | F | | | F | F | |

**9 page faults.** With 4 frames, the same string gives 10 faults under FIFO. That is Belady's anomaly.

#### Thrashing

If too many processes run and each has too few frames, they keep stealing pages from each other. The system spends almost all its time on page faults and disk activity, and **CPU use drops sharply**.

**Signature in an exam question:** CPU utilisation falls, disk activity is near 100%, after more processes were added. **Fix:** reduce the number of processes, or give each enough frames (working set model).

---

### 9. File Systems and Disk Scheduling

#### File allocation methods

| Method | How | Good | Bad |
|---|---|---|---|
| Contiguous | File in one continuous block | Fast sequential and direct access | External fragmentation; hard to grow |
| Linked | Each block points to the next | No external fragmentation | Slow direct access; a broken pointer loses the rest |
| Indexed | One index block lists all data blocks | Fast direct access | Extra space for the index |

#### Disk scheduling

The disk head moves like a lift serving floors.

| Algorithm | Rule |
|---|---|
| FCFS | Serve requests in arrival order |
| SSTF | Serve the closest request next (may starve far requests) |
| SCAN (elevator) | Move in one direction to the end, then reverse |
| C-SCAN | Move in one direction, jump back to the start, repeat (more uniform waiting) |

**SSTF example:** head at 50, requests 82, 170, 43, 140, 24, 16, 190.
Order: 43, 24, 16, 82, 140, 170, 190.
Movement: 7 + 19 + 8 + 66 + 58 + 30 + 20 = **208 cylinders**.

---

### 10. Protection, Security and Virtual Machines

- **Protection:** controlling which process can access which resource (access control lists, permissions like read, write, execute).
- **Principle of least privilege:** give every program only the access it needs, like giving a cleaner a key to the corridor but not the cash room.
- **Virtual machine:** software that makes one physical computer act as several separate computers, each with its own OS. A **hypervisor** manages them. Useful for running isolated servers on one machine.

---

### 11. Extra Topics for the Full Bank

#### Interrupts and timers

- A **hardware interrupt** is a device tapping the CPU on the shoulder: the CPU pauses, runs the matching handler in kernel mode, then resumes. This is far cheaper than **polling** (checking a device again and again).
- A **timer interrupt** fires regularly. It hands control back to the kernel even if a program is stuck in an infinite loop. This is what makes **preemptive multitasking** possible.

#### OS structures

| Structure | Idea | Strength | Weakness |
|---|---|---|---|
| Monolithic | All services inside one big kernel | Fast calls | One buggy driver can crash everything |
| Microkernel | Only basics in the kernel; drivers and file systems run as user services | Faults are isolated; more reliable | Message passing makes calls slower |

**Kinds of OS:** batch (jobs run later in groups), time sharing (desktop, fast on average), **hard real time** (deadlines guaranteed, for medical or car systems), distributed (many machines).

#### Creating processes with fork()

- `fork()` makes a copy of the calling process. It returns **0 in the child** and the **child's PID in the parent**.
- Every fork **doubles** the number of processes running past it: n forks in a row give **2ⁿ processes**.
- **Zombie:** a child that has finished, but whose parent has not called `wait()` yet.
- **Orphan:** a child whose parent has died; the system adopts it.
- **Copy on write:** after fork, parent and child share pages until one of them writes; only then is that page copied. This makes fork fast.

#### Interprocess communication (IPC)

| Method | Note |
|---|---|
| Pipe | Simple one way byte stream; data is copied through the kernel |
| Message queue | Structured messages; also copied |
| Shared memory | Fastest after setup, since there is no copying; needs synchronisation |
| Socket | Works across machines; most overhead |

#### Threading models and multicore

- **Many to one:** many user threads on one kernel thread. If one blocks, **all** block.
- **One to one:** each user thread has its own kernel thread. True parallelism (used by Linux and Windows).
- **Thread pool:** a fixed set of worker threads takes jobs from a queue. This avoids the cost of creating threads and the risk of running out of memory.
- **Amdahl's law:** speedup = 1 ÷ (S + P ÷ N), where S is the serial share, P is the parallel share and N is the number of cores.
  - Example: P = 0.8, N = 4 gives 1 ÷ (0.2 + 0.2) = **2.5**.
  - The ceiling with unlimited cores is **1 ÷ S**. With S = 0.1, no number of cores gives more than **10×**.

#### More scheduling

- **Preemptive** algorithms (Round Robin, SRTF, preemptive priority) can take the CPU away from a job. **Non preemptive** ones (FCFS, SJF, non preemptive priority) cannot.
- A **very large Round Robin time slice** turns RR into FCFS.
- **Multilevel feedback queue (MLFQ):** a job that uses its whole time slice moves **down** (it looks CPU heavy). Jobs that give up the CPU early stay high. Aging can move starved jobs back up.
- **CPU bound versus disk bound jobs:** running short, disk waiting jobs first keeps both the CPU and the disk busy.
- **Rate monotonic (real time):** a shorter period means a higher priority.
- **CPU utilisation** of one process = compute time ÷ (compute time + waiting time).

#### More synchronisation

- **Atomic instructions** (test and set, compare and swap) check and set a lock in one indivisible step. Locks are built on them.
- **Spinlock:** loops while waiting. Good only for **very short** waits on **multicore** CPUs.
- **Semaphore values:** each `wait()` subtracts 1. In implementations that allow negative values, −k means k threads are waiting.
- **Producer and consumer rule:** wait on `empty` or `full` **before** taking `mutex`. The opposite order can deadlock.
- **Readers and writers:** many readers may read together; a writer needs exclusive access. A **reader writer lock** suits data that is read often and written rarely.
- **Dining philosophers:** if everyone takes the left fork first, a circular wait forms. Fix it by letting one philosopher take the right fork first, or by letting at most 4 sit at once.
- **Livelock:** threads keep reacting to each other (back off, retry, collide) but never progress. Random back off fixes it.
- **Global locks** are correct but slow. Lock only the shared data that needs protecting.

#### More deadlock

- **Resource allocation graph:** with **single instance** resources, a cycle means a deadlock **definitely** exists. With **multiple instances**, a cycle means a deadlock is only **possible**: check whether some process can still finish.
- **Requesting everything at the start** breaks **hold and wait**.
- **Banker's request check:** pretend to grant the request, then look for a safe sequence. If none exists, the process must wait, even if enough drives are available right now.

#### More memory management

- **Address split:** offset bits = log₂(page size); the remaining bits form the page number. 32 bit addresses with 4 KB pages give a 20 bit page number and a 12 bit offset.
- **Page table size** = number of pages × entry size. With 2²⁰ pages × 4 bytes = **4 MB** per process, which is why **multi level page tables** exist: tables for unused regions are never created.
- **Hex trick:** with 4 KB pages, the last 3 hex digits are the offset. Swap the page number for the frame number: page 3 → frame 7 turns 0x3A7F into **0x7A7F**.
- **EAT with TLB lookup time t:** hit = t + m, miss = t + 2m.
- **Hole selection:** first fit (the first hole big enough), best fit (the smallest hole big enough), worst fit (the largest hole).
- **Segmentation:** variable sized segments (code, stack, heap) with a **base** and a **limit**. An offset at or beyond the limit causes a **trap**. Variable sizes cause **external** fragmentation.
- **Swapping:** moving a whole process out to disk and back.
- **Huge pages:** fewer TLB misses for large data, but more internal fragmentation.

#### More virtual memory

- **Dirty bit:** a changed page must be written back before it is replaced; a clean page can just be dropped.
- **Clock (second chance):** if a page's reference bit is 1, clear it and move on; if it is 0, replace that page. It is a practical approximation of LRU.
- **Working set:** the distinct pages used in the last Δ references. If the total working sets exceed RAM, the system thrashes.
- **Page fault cost:** EAT = (1 − p) × memory time + p × fault time. With a 10 ms fault, even p = 0.001 makes memory about 100 times slower. To stay within 10%, faults must be about 1 in a million.
- **Memory mapped files:** a file is mapped into memory, so it can be read and written like an array.

#### More file systems and storage

- **Inode sizes:** pointers per block = block size ÷ pointer size. Maximum file = (direct + indirect pointers) × block size.
- **Free space bitmap:** one bit per block. Size = number of blocks ÷ 8 bytes.
- **SCAN path rule:** if the head goes to the end before reversing, total = (distance to the end) + (the end to the farthest request on the other side).
- **C-SCAN** gives more uniform waiting than SCAN.
- **SSDs** have no moving head, so seek based scheduling gives little benefit.
- **Journaling:** changes are logged before they are applied, so crash recovery replays only a few recent entries.

#### Protection and virtualisation

- **Unix permissions:** three groups of rwx, for the owner, the group and others. `rwxr-x---` means the group can read and execute; others have no access.
- **Virtual machines** each run a full OS on a hypervisor: strong isolation, more overhead.
- **Containers** share the host kernel: light and fast, but with weaker isolation than VMs.

### Quick Revision Checklist

- [ ] I can name the process state for any situation (especially Ready versus Waiting).
- [ ] I can draw a Gantt chart for FCFS, SJF and Round Robin and compute average waiting time.
- [ ] I can spot a race condition in 10 lines of code and fix it with a lock.
- [ ] I know the four deadlock conditions and which one lock ordering breaks.
- [ ] I can run the Banker's safety check on a small table.
- [ ] I can translate a logical address to a physical one.
- [ ] I can count page faults for FIFO and LRU.
- [ ] I can recognise thrashing from symptoms.
- [ ] I can compute effective access time with a TLB.

### Common Traps in NSCT Style Questions

1. **Ready versus Waiting:** waiting for input or output is never Ready.
2. **Optimal replacement** is a benchmark, not a real choice for a production system.
3. **Unlock order** does not cause deadlock; **lock order** does.
4. **Threads share the heap, not the stack.**
5. In address translation, do not forget to **add the offset**.
6. A very small Round Robin quantum is not "always better": overhead grows.

---

### Question Bank

#### B-OS-021
- **Course:** Operating Systems
- **Topic:** Interrupts
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A student presses a key while the CPU is busy running a compiler. How does the OS find out about the key press without constantly checking the keyboard?

**A.** The keyboard raises an interrupt for the CPU
**B.** The compiler checks the keyboard after every instruction
**C.** The keyboard makes a system call into the kernel
**D.** The OS switches to a special keyboard process every second

**Answer:** A

**Explanation:** Devices signal the CPU with a hardware interrupt. The CPU pauses the current work, runs the interrupt handler in kernel mode, then resumes. No time is wasted on constant checking.

**Why the other options are wrong:**
- **B.** Constant checking (polling) by the program would waste CPU time, and programs do not do this.
- **C.** Devices raise interrupts; system calls come from programs.
- **D.** Timed switching would delay key presses and waste CPU time.

---
#### B-OS-022
- **Course:** Operating Systems
- **Topic:** Dual mode operation
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** Why can instructions such as "disable interrupts" or "write directly to a disk controller" run only in kernel mode?

**A.** To stop user programs from harming the system or other programs
**B.** Because user mode runs at a slower clock speed than kernel mode
**C.** Because compilers cannot generate these instructions at all
**D.** To make the instructions use less memory when they execute

**Answer:** A

**Explanation:** Privileged instructions could crash the machine or let one program take over the hardware. Allowing them only in kernel mode means every program must go through the OS.

**Why the other options are wrong:**
- **B.** Both modes run at the same clock speed.
- **C.** Compilers can generate them; the CPU refuses to run them in user mode.
- **D.** Memory use is not the reason.

---
#### B-OS-023
- **Course:** Operating Systems
- **Topic:** System calls
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which of these operations needs a system call?

**A.** Adding two integers stored in variables
**B.** Calling a function defined in the same program
**C.** Reading one element of an array in memory
**D.** Creating a new process with fork()

**Answer:** D

**Explanation:** Creating a process needs the OS to set up memory, a PCB and scheduling, so it goes through a system call. The other operations run entirely in user mode.

**Why the other options are wrong:**
- **A.** Arithmetic runs directly on the CPU.
- **B.** Calling a function inside the program is a normal jump.
- **C.** Reading the program's own memory needs no OS help.

---
#### B-OS-024
- **Course:** Operating Systems
- **Topic:** OS structure
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** In a microkernel design, device drivers and file systems run as separate user space services. What is the main advantage?

**A.** A crashing driver does not bring down the whole kernel
**B.** System calls become faster than in a monolithic kernel
**C.** The kernel no longer needs to schedule any processes
**D.** Programs no longer need system calls to use files

**Answer:** A

**Explanation:** Keeping services outside the kernel isolates their faults, so a buggy driver can be restarted. The cost is extra message passing, which usually makes calls slower.

**Why the other options are wrong:**
- **B.** Message passing usually makes microkernels slower, not faster.
- **C.** Scheduling stays in the microkernel.
- **D.** Programs still ask the OS for file access.

---
#### B-OS-025
- **Course:** Operating Systems
- **Topic:** Timer and preemption
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A student's program gets stuck in an infinite loop, but the music player and browser on the same single core laptop keep working. Which mechanism makes this possible?

**A.** The compiler inserts pauses into every loop
**B.** The music player has its own private CPU
**C.** The infinite loop eventually triggers a page fault
**D.** A timer interrupt returns control to the scheduler

**Answer:** D

**Explanation:** The OS sets a hardware timer. When it fires, control returns to the kernel, and the scheduler can switch to other processes. This is preemptive multitasking.

**Why the other options are wrong:**
- **A.** Compilers do not add pauses to loops.
- **B.** The laptop has a single core shared by all programs.
- **C.** A tight loop does not cause page faults.

---
#### B-OS-026
- **Course:** Operating Systems
- **Topic:** Types of operating systems
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A hospital's heart monitor must respond to an abnormal rhythm within 5 ms every time, without exception. Which kind of OS fits?

**A.** A batch processing OS
**B.** A general desktop time sharing OS
**C.** A hard real time OS
**D.** A distributed cloud OS

**Answer:** C

**Explanation:** A hard real time OS guarantees that tasks meet their deadlines. A desktop OS is fast on average but gives no guarantee.

**Why the other options are wrong:**
- **A.** Batch systems run jobs later, in groups.
- **B.** Desktop systems can occasionally delay tasks.
- **D.** Network delays make deadlines harder, not guaranteed.

---
#### B-OS-027
- **Course:** Operating Systems
- **Topic:** Process control block
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** What does the OS store in a process's PCB so the process can resume correctly after a context switch?

**A.** The program counter and saved register values
**B.** A full copy of the program's source code
**C.** The complete contents of the hard disk
**D.** The compiler settings used to build the program

**Answer:** A

**Explanation:** The PCB holds the process state, program counter, registers, memory information and open files. These are exactly what is needed to restart the process where it stopped.

**Why the other options are wrong:**
- **B.** Source code is not needed to run a process.
- **C.** Disk contents live on the disk, not in the PCB.
- **D.** Compiler settings play no part at run time.

---
#### B-OS-028
- **Course:** Operating Systems
- **Topic:** Process creation
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** How many times is "Hi" printed when this program runs? Assume every fork() succeeds.

```cpp
#include <cstdio>
#include <unistd.h>

int main() {
    fork();
    fork();
    printf("Hi\n");
    return 0;
}
```

**A.** 2
**B.** 3
**C.** 4
**D.** 8

**Answer:** C

**Explanation:** The first fork makes 2 processes. Each of them runs the second fork, making 4 processes. Every process prints once, so "Hi" appears 4 times.

**Why the other options are wrong:**
- **A.** This counts only the first fork.
- **B.** Each fork doubles the number of processes; it does not add one.
- **D.** There are only two forks, so 2 × 2 = 4.

---
#### B-OS-029
- **Course:** Operating Systems
- **Topic:** Process creation
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** How many processes exist in total, including the original, after this loop finishes in every process?

```cpp
for (int i = 0; i < 3; i++) {
    fork();
}
```

**A.** 3
**B.** 6
**C.** 7
**D.** 8

**Answer:** D

**Explanation:** Each pass of the loop doubles the number of processes: 2, 4, 8. That is 8 processes in total, 7 of which are children.

**Why the other options are wrong:**
- **A.** This counts the loop passes, not the processes.
- **B.** The count doubles each time; it does not grow by 2.
- **C.** 7 is the number of children, without the original process.

---
#### B-OS-030
- **Course:** Operating Systems
- **Topic:** Process creation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this program print?

```cpp
pid_t pid = fork();
if (pid == 0) {
    cout << "child ";
} else {
    cout << "parent ";
}
```

**A.** Only "parent"
**B.** Only "child"
**C.** Both, in an order that may vary
**D.** Nothing, since fork() returns twice

**Answer:** C

**Explanation:** fork() returns 0 in the child and the child's PID in the parent. Both processes run the if statement, so both words print. The scheduler decides which one goes first.

**Why the other options are wrong:**
- **A.** The child also runs and prints.
- **B.** The parent also runs and prints.
- **D.** Returning in both processes is exactly what makes both branches run.

---
#### B-OS-031
- **Course:** Operating Systems
- **Topic:** Process termination
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A child process has finished, but its parent has not yet called wait() to collect its exit status. What is the child called?

**A.** An orphan process
**B.** A kernel thread
**C.** A daemon process
**D.** A zombie process

**Answer:** D

**Explanation:** A zombie has finished running, but its PCB entry stays until the parent reads its exit status. Many zombies can fill up the process table.

**Why the other options are wrong:**
- **A.** An orphan is a child whose parent has died.
- **B.** Kernel threads are internal workers of the OS.
- **C.** A daemon is a background service process.

---
#### B-OS-032
- **Course:** Operating Systems
- **Topic:** Process states
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which event moves a process from the Running state to the Ready state?

**A.** Its time slice ends and it is preempted
**B.** The process asks to read a file from disk
**C.** A disk read it was waiting for completes
**D.** The process finishes its last instruction

**Answer:** A

**Explanation:** When the timer interrupt ends its time slice, the process still has work to do and is ready to run, so it goes back to the ready queue.

**Why the other options are wrong:**
- **B.** Waiting for the disk moves it from Running to Waiting.
- **C.** A completed disk read moves a process from Waiting to Ready.
- **D.** Finishing moves it to Terminated.

---
#### B-OS-033
- **Course:** Operating Systems
- **Topic:** Interprocess communication
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Two processes on the same machine must exchange large video frames as fast as possible. Which IPC method is usually fastest once it is set up?

**A.** A pipe
**B.** A message queue
**C.** Shared memory
**D.** A network socket

**Answer:** C

**Explanation:** With shared memory, both processes read and write the same memory region directly, so no data is copied through the kernel. Pipes, queues and sockets copy data for every message.

**Why the other options are wrong:**
- **A.** Pipes copy data through the kernel.
- **B.** Message queues also copy each message.
- **D.** Sockets add protocol overhead even on the same machine.

---
#### B-OS-034
- **Course:** Operating Systems
- **Topic:** Threads and context switches
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Why is switching between two threads of the same process usually cheaper than switching between two separate processes?

**A.** Threads never need their registers to be saved
**B.** Threads of one process can never be preempted
**C.** Threads run only in kernel mode, which is faster
**D.** The memory address space does not need to change

**Answer:** D

**Explanation:** Threads share the same address space, so the OS does not switch page tables, and much of the cached address translation stays useful. Registers and stacks still have to be switched.

**Why the other options are wrong:**
- **A.** Each thread's registers must still be saved.
- **B.** Threads can be preempted like processes.
- **C.** Threads normally run in user mode.

---
#### B-OS-035
- **Course:** Operating Systems
- **Topic:** Threading models
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** In a many to one threading model, all user threads map to one kernel thread. One thread makes a blocking disk read. What happens?

**A.** The whole process blocks until the read completes
**B.** Only that thread waits; the others keep running
**C.** The OS creates a new kernel thread automatically
**D.** The disk read is changed into a non blocking call

**Answer:** A

**Explanation:** The kernel sees just one thread. When it blocks, the entire process blocks. This is the main weakness of many to one, and one to one models fix it.

**Why the other options are wrong:**
- **B.** That describes one to one or many to many models.
- **C.** Many to one never creates extra kernel threads.
- **D.** The OS does not silently change the type of call.

---
#### B-OS-036
- **Course:** Operating Systems
- **Topic:** Multicore performance
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** 80% of an image processing job can run in parallel and 20% must run serially. Using Amdahl's law, what is the speedup on 4 cores?

**A.** 4.0
**B.** 3.2
**C.** 2.5
**D.** 1.8

**Answer:** C

**Explanation:** Speedup = 1 ÷ (serial + parallel ÷ cores) = 1 ÷ (0.2 + 0.8 ÷ 4) = 1 ÷ 0.4 = 2.5.

**Why the other options are wrong:**
- **A.** 4 would need the whole job to be parallel.
- **B.** This multiplies 4 by 0.8, ignoring the serial part.
- **D.** This does not follow from the formula.

---
#### B-OS-037
- **Course:** Operating Systems
- **Topic:** Multicore performance
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** 90% of a job can run in parallel. According to Amdahl's law, what is the maximum speedup possible, even with unlimited cores?

**A.** 10
**B.** 9
**C.** 90
**D.** No limit

**Answer:** A

**Explanation:** With unlimited cores the parallel part takes almost no time, leaving only the 10% serial part. The maximum speedup is 1 ÷ 0.1 = 10.

**Why the other options are wrong:**
- **B.** The limit is 1 ÷ 0.1, not 0.9 × 10.
- **C.** The 10% serial part limits everything.
- **D.** The serial part always sets a ceiling.

---
#### B-OS-038
- **Course:** Operating Systems
- **Topic:** Thread pools
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** An exam result website receives up to 10,000 requests per second on result day. Creating a new thread for every request is causing high memory use and crashes. Which design is best?

**A.** Create two threads for every request
**B.** Create a new process for every request
**C.** Handle all requests in one single thread
**D.** Use a fixed size pool of worker threads

**Answer:** D

**Explanation:** A thread pool reuses a limited number of threads and queues extra requests. This avoids the cost of creating threads and stops memory from running out.

**Why the other options are wrong:**
- **A.** Even more threads make the problem worse.
- **B.** Processes are even heavier than threads.
- **C.** One thread cannot keep up with 10,000 requests per second.

---
#### B-OS-039
- **Course:** Operating Systems
- **Topic:** Race conditions
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** Two threads each run count++ one million times on a shared int, with no lock. The final value is often less than 2,000,000. Why?

```cpp
int count = 0;
void work() {
    for (int i = 0; i < 1000000; i++) {
        count++;
    }
}
```

**A.** count++ is not atomic, so updates get lost
**B.** An int cannot store numbers above one million
**C.** The second thread starts only after the first ends
**D.** The compiler removes half of the loop iterations

**Answer:** A

**Explanation:** count++ is three steps: load, add, store. If both threads load the same value before either stores, one increment is lost. Use std::atomic<int> or a mutex.

**Why the other options are wrong:**
- **B.** An int can hold over 2 billion.
- **C.** If the threads ran one after the other, the result would be exactly 2,000,000.
- **D.** The compiler does not drop iterations; the lost updates come from the race.

---
#### B-OS-040
- **Course:** Operating Systems
- **Topic:** Synchronisation design
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** concurrency and synchronisation
- **Difficulty:** hard

**Question:** An AI assistant suggests fixing occasional race conditions in a busy payment service by wrapping every function in one global lock. What is the best response?

**A.** Accept it, since one global lock is always the safest choice
**B.** Add a sleep before each function so threads take turns
**C.** Remove all locks and rely on fast hardware instead
**D.** Lock only the shared data that needs it, not every function

**Answer:** D

**Explanation:** A global lock fixes the race but makes the service run one request at a time, which destroys throughput. Locking only the critical sections keeps it both correct and fast.

**Why the other options are wrong:**
- **A.** It is safe but turns a busy service into a single queue.
- **B.** Sleeps do not guarantee mutual exclusion and waste time.
- **C.** Fast hardware does not prevent races.

---
#### B-OS-041
- **Course:** Operating Systems
- **Topic:** CPU scheduling: SJF
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** Using non preemptive SJF, what is the average waiting time for these jobs: P1 (arrives 0, burst 7), P2 (arrives 2, burst 4), P3 (arrives 4, burst 1), P4 (arrives 5, burst 4)? Ties go to the earlier arrival.

**A.** 3
**B.** 5
**C.** 4
**D.** 6

**Answer:** C

**Explanation:** P1 runs 0 to 7. At 7, the shortest is P3 (7 to 8), then P2 (8 to 12), then P4 (12 to 16). The waits are 0, 6, 3 and 7, totalling 16. 16 ÷ 4 = 4.

**Why the other options are wrong:**
- **A.** 3 is the answer for preemptive SRTF.
- **B.** Recheck the waits: 0, 6, 3 and 7.
- **D.** This looks like FCFS order after P1.

---
#### B-OS-042
- **Course:** Operating Systems
- **Topic:** CPU scheduling: SRTF
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** The same jobs are run with preemptive SRTF: P1 (arrives 0, burst 7), P2 (arrives 2, burst 4), P3 (arrives 4, burst 1), P4 (arrives 5, burst 4). What is the average waiting time?

**A.** 3
**B.** 4
**C.** 2
**D.** 6

**Answer:** A

**Explanation:** The timeline is P1 0 to 2, P2 2 to 4, P3 4 to 5, P2 5 to 7, P4 7 to 11, P1 11 to 16. The waits are P1 9, P2 1, P3 0 and P4 2, totalling 12. 12 ÷ 4 = 3.

**Why the other options are wrong:**
- **B.** 4 is the non preemptive SJF result.
- **C.** Recheck P1, which waits 9 ms in total.
- **D.** This does not match the timeline.

---
#### B-OS-043
- **Course:** Operating Systems
- **Topic:** CPU scheduling: priority
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** All jobs arrive at time 0. Non preemptive priority scheduling is used, and a lower number means higher priority. Jobs (burst, priority): P1 (10, 3), P2 (1, 1), P3 (2, 4), P4 (1, 5), P5 (5, 2). What is the average waiting time?

**A.** 7.6
**B.** 9.6
**C.** 8.2
**D.** 12.0

**Answer:** C

**Explanation:** The order is P2 (0 to 1), P5 (1 to 6), P1 (6 to 16), P3 (16 to 18), P4 (18 to 19). The waits are 0, 1, 6, 16 and 18, totalling 41. 41 ÷ 5 = 8.2.

**Why the other options are wrong:**
- **A.** Recheck the sum of the waits: 41, not 38.
- **B.** This is not the sum of waits divided by 5.
- **D.** This looks like the order was reversed.

---
#### B-OS-044
- **Course:** Operating Systems
- **Topic:** Starvation and aging
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** On a busy server using priority scheduling, a low priority backup job has not run for two days. What is the standard fix?

**A.** Aging, raising priority as jobs wait
**B.** Lower the backup job's priority even further
**C.** Switch the whole system to non preemptive mode
**D.** Kill the backup job and run it again later

**Answer:** A

**Explanation:** Aging increases a job's priority the longer it waits, so it eventually runs. This prevents starvation.

**Why the other options are wrong:**
- **B.** That makes the starvation worse.
- **C.** Non preemptive priority scheduling can still starve jobs.
- **D.** The restarted job would starve again.

---
#### B-OS-045
- **Course:** Operating Systems
- **Topic:** Round Robin response time
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Five jobs arrive together. Round Robin uses a 10 ms time slice, and switching cost is ignored. Each job needs more than 10 ms. What is the longest time any job waits before it first gets the CPU?

**A.** 10 ms
**B.** 20 ms
**C.** 40 ms
**D.** 50 ms

**Answer:** C

**Explanation:** The fifth job waits for the first four slices: 4 × 10 = 40 ms.

**Why the other options are wrong:**
- **A.** That is the wait for the second job.
- **B.** That is the wait for the third job.
- **D.** At 50 ms, the first job's second turn begins.

---
#### B-OS-046
- **Course:** Operating Systems
- **Topic:** Round Robin quantum
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** What does Round Robin scheduling behave like when its time slice is longer than every job's burst?

**A.** Shortest Job First
**B.** Shortest Remaining Time
**C.** Priority scheduling
**D.** First Come First Served

**Answer:** D

**Explanation:** Every job finishes within its first turn, so jobs simply run in arrival order. That is FCFS.

**Why the other options are wrong:**
- **A.** RR does not choose jobs by length.
- **B.** RR does not compare remaining times.
- **C.** RR ignores priorities.

---
#### B-OS-047
- **Course:** Operating Systems
- **Topic:** CPU bound and IO bound jobs
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A server runs one long video encoding job that needs the CPU constantly, and many short database queries that mostly wait for the disk. Which scheduling approach keeps both the CPU and the disk busy and the queries responsive?

**A.** Run the video job first, then all the queries
**B.** Use strict FCFS so that nobody jumps the queue
**C.** Favour short disk waiting jobs, as MLFQ does
**D.** Give the video job the highest fixed priority

**Answer:** C

**Explanation:** Short jobs that mostly wait for the disk use the CPU briefly and then go back to the disk. Running them quickly keeps the disk busy while the long job fills the CPU gaps. MLFQ does this automatically.

**Why the other options are wrong:**
- **A.** The queries would wait for the whole encode.
- **B.** FCFS creates a convoy behind the long job.
- **D.** The queries would starve.

---
#### B-OS-048
- **Course:** Operating Systems
- **Topic:** CPU utilisation
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A single process repeatedly computes for 20 ms, then waits 80 ms for the disk. If it is the only process running, what is the CPU utilisation?

**A.** 80%
**B.** 25%
**C.** 100%
**D.** 20%

**Answer:** D

**Explanation:** In every 100 ms cycle the CPU is busy for 20 ms: 20 ÷ 100 = 20%. Running more processes would fill the idle time.

**Why the other options are wrong:**
- **A.** 80% is the idle share, not the busy share.
- **B.** This divides 20 by 80 instead of by the full 100 ms cycle.
- **C.** The CPU sits idle while the disk works.

---
#### B-OS-049
- **Course:** Operating Systems
- **Topic:** CPU scheduling: FCFS
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Using FCFS: P1 (arrives 0, burst 5), P2 (arrives 1, burst 3), P3 (arrives 2, burst 1). What is the average turnaround time?

**A.** 6.33
**B.** 5.67
**C.** 7.33
**D.** 4.33

**Answer:** A

**Explanation:** The jobs finish at 5, 8 and 9. Turnaround = finish − arrival = 5, 7 and 7, totalling 19. 19 ÷ 3 = 6.33.

**Why the other options are wrong:**
- **B.** This undercounts: the turnaround times are 5, 7 and 7.
- **C.** This forgets to subtract the arrival times of P2 and P3.
- **D.** This is too low; the average waiting time is 3.33 and turnaround adds the bursts.

---
#### B-OS-050
- **Course:** Operating Systems
- **Topic:** Preemptive scheduling
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which of these scheduling algorithms is preemptive?

**A.** Round Robin
**B.** First Come First Served
**C.** Non preemptive SJF
**D.** Non preemptive priority

**Answer:** A

**Explanation:** Round Robin takes the CPU away when a job's time slice ends. That is preemption.

**Why the other options are wrong:**
- **B.** FCFS lets a job run until it finishes or blocks.
- **C.** The name says it never preempts.
- **D.** The name says it never preempts.

---
#### B-OS-051
- **Course:** Operating Systems
- **Topic:** Multilevel feedback queue
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** In a multilevel feedback queue, a process keeps using its entire time slice every time it runs. What happens to it?

**A.** It moves to a higher priority queue
**B.** Its time slice gets shorter each time
**C.** It is terminated by the scheduler
**D.** It moves to a lower priority queue

**Answer:** D

**Explanation:** MLFQ treats jobs that use their full slice as CPU heavy and moves them down. Short, interactive jobs stay at the top, so the system stays responsive.

**Why the other options are wrong:**
- **A.** Promotion is for jobs that give up the CPU early, or by aging.
- **B.** Lower queues usually get longer time slices, not shorter ones.
- **C.** Scheduling does not kill processes.

---
#### B-OS-052
- **Course:** Operating Systems
- **Topic:** Real time scheduling
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A car's control unit runs two periodic tasks: brake monitoring every 10 ms and radio display updates every 100 ms. Under rate monotonic scheduling, which task gets higher priority?

**A.** The radio task, because it runs less often
**B.** Both get equal priority
**C.** The brake task, as its period is shorter
**D.** Whichever task arrived first

**Answer:** C

**Explanation:** Rate monotonic scheduling gives higher priority to tasks with shorter periods. Here that also matches safety.

**Why the other options are wrong:**
- **A.** A longer period means lower priority under rate monotonic.
- **B.** Priorities are fixed by period.
- **D.** Arrival order is not used.

---
#### B-OS-053
- **Course:** Operating Systems
- **Topic:** Critical section
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** easy

**Question:** A bug lets two threads update the same bank balance inside the critical section at the same time. Which requirement is violated?

**A.** Progress
**B.** Bounded waiting
**C.** Mutual exclusion
**D.** Aging of priorities

**Answer:** C

**Explanation:** Mutual exclusion means at most one thread may be inside the critical section at a time.

**Why the other options are wrong:**
- **A.** Progress is about not blocking entry when the section is free.
- **B.** Bounded waiting is about no thread waiting forever.
- **D.** Aging is a scheduling technique, not a critical section rule.

---
#### B-OS-054
- **Course:** Operating Systems
- **Topic:** Semaphores
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** A semaphore S starts at 1. Its implementation lets the value go negative to count waiting threads. Threads T1, T2 and T3 each call wait(S) once, in that order, and nobody calls signal. What is S now?

**A.** 0
**B.** 1
**C.** −3
**D.** −2

**Answer:** D

**Explanation:** Each wait subtracts 1: 1, 0, −1, −2. A value of −2 means two threads are blocked (T2 and T3), and T1 is inside.

**Why the other options are wrong:**
- **A.** That would be the value after only T1's wait.
- **B.** This ignores every wait.
- **C.** There are only three waits starting from 1.

---
#### B-OS-055
- **Course:** Operating Systems
- **Topic:** Producer and consumer
- **Level:** Apply
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** A bounded buffer holds 10 items and is empty at the start. The solution uses semaphores empty, full and mutex. What should their initial values be?

**A.** empty = 0, full = 10, mutex = 1
**B.** empty = 1, full = 1, mutex = 10
**C.** empty = 10, full = 10, mutex = 0
**D.** empty = 10, full = 0, mutex = 1

**Answer:** D

**Explanation:** All 10 slots start empty, so empty = 10. No items exist, so full = 0. The mutex starts unlocked, so mutex = 1.

**Why the other options are wrong:**
- **A.** This describes a full buffer.
- **B.** This mixes up the roles of the semaphores.
- **C.** A mutex starting at 0 would block everyone.

---
#### B-OS-056
- **Course:** Operating Systems
- **Topic:** Producer and consumer
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** hard

**Question:** A consumer is written like this. What can go wrong when the buffer is empty?

```text
consumer():
    wait(mutex)
    wait(full)
    remove an item
    signal(mutex)
    signal(empty)
```

**A.** Two consumers can remove the same item at once
**B.** The buffer can hold more items than its size allows
**C.** Holding mutex while waiting blocks producers
**D.** Nothing, since the order of the two waits does not matter

**Answer:** C

**Explanation:** The consumer takes mutex, then sleeps on full. The producer needs mutex to add an item, so neither can continue: deadlock. Always wait on full before taking mutex.

**Why the other options are wrong:**
- **A.** Mutex still prevents two consumers being inside at once.
- **B.** The producer's empty semaphore still limits the size.
- **D.** The order matters a great deal here.

---
#### B-OS-057
- **Course:** Operating Systems
- **Topic:** Spinlocks
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** A spinlock wastes CPU time by looping while it waits. When is it still the better choice over a sleeping lock?

**A.** When locks are held very briefly on a multicore CPU
**B.** When the lock is held for several seconds
**C.** On a single core CPU with many threads waiting
**D.** When threads hold the lock while waiting for the disk

**Answer:** A

**Explanation:** If the wait is shorter than the cost of putting a thread to sleep and waking it, spinning wins. This only makes sense with multiple cores, where the holder is running on another core.

**Why the other options are wrong:**
- **B.** Spinning for seconds wastes a whole core.
- **C.** On one core, the holder cannot run while another thread spins.
- **D.** Disk waits are long, so threads should sleep.

---
#### B-OS-058
- **Course:** Operating Systems
- **Topic:** Hardware support for synchronisation
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** Why do locks rely on atomic instructions such as test and set or compare and swap?

**A.** They run faster than ordinary instructions
**B.** They let user programs disable interrupts
**C.** Lock check and set happen as one step
**D.** They make locking unnecessary on multicore CPUs

**Answer:** C

**Explanation:** Without an atomic check and set, two threads could both see the lock as free and both take it. Atomic instructions make the read and the write indivisible.

**Why the other options are wrong:**
- **A.** Speed is not the point; indivisibility is.
- **B.** They do not give user programs privileged powers.
- **D.** They are the building blocks of locks.

---
#### B-OS-059
- **Course:** Operating Systems
- **Topic:** Classic synchronisation problems
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** In the dining philosophers problem, each of 5 philosophers picks up the left fork, then the right fork. Sometimes everyone freezes. Which fix prevents this deadlock?

**A.** One philosopher takes the right fork first
**B.** Make every philosopher eat faster
**C.** Add a sixth philosopher to the table
**D.** Make philosophers hold both forks for longer

**Answer:** A

**Explanation:** If everyone takes the left fork first, a cycle can form. If one philosopher takes the right fork first, the circular wait is broken.

**Why the other options are wrong:**
- **B.** Speed does not remove the waiting cycle.
- **C.** More philosophers with the same number of forks makes it worse.
- **D.** Holding forks longer increases waiting.

---
#### B-OS-060
- **Course:** Operating Systems
- **Topic:** Readers and writers
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** A news website's article cache is read thousands of times per second and updated by editors a few times per hour. Which lock suits it best?

**A.** A mutex that allows only one reader at a time
**B.** A spinlock held while the editor types
**C.** No lock at all, since reads cannot cause problems
**D.** A reader writer lock allowing parallel reads

**Answer:** D

**Explanation:** Readers do not change data, so many can read together. Writers get exclusive access while updating. This matches heavy reading with rare writing.

**Why the other options are wrong:**
- **A.** Serialising thousands of reads wastes capacity.
- **B.** Holding a spinlock for minutes wastes CPU and blocks everyone.
- **C.** Readers could see half updated articles while an editor writes.

---
#### B-OS-061
- **Course:** Operating Systems
- **Topic:** Resource allocation graphs
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** In a resource allocation graph where every resource has exactly one instance, the graph contains a cycle. What does this mean?

**A.** A deadlock may or may not exist
**B.** A deadlock definitely exists
**C.** The system is in a safe state
**D.** One process is starving

**Answer:** B

**Explanation:** With single instance resources, a cycle means every process in it holds what the next one needs, so none can proceed. With multiple instances, a cycle only means a deadlock is possible.

**Why the other options are wrong:**
- **A.** That is true only when resources have several instances.
- **C.** A safe state has no such cycle.
- **D.** Starvation is not shown by a cycle.

---
#### B-OS-062
- **Course:** Operating Systems
- **Topic:** Resource allocation graphs
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** hard

**Question:** R1 has 2 instances. P1 holds R2 and requests R1. P2 holds one instance of R1 and requests R2. P3 holds the other instance of R1 and needs nothing else. The graph has a cycle through P1 and P2. Is there a deadlock?

**A.** Yes, because every cycle is a deadlock
**B.** No, since P3 finishes and frees R1
**C.** Yes, because R2 has only one instance
**D.** No, because P2 can take R2 away from P1 by force

**Answer:** B

**Explanation:** P3 can finish and release its instance of R1. P1 then gets R1, finishes, and releases R2 for P2. Everyone completes, so there is no deadlock despite the cycle.

**Why the other options are wrong:**
- **A.** With multiple instances, a cycle is not enough.
- **C.** R2 is released once P1 finishes.
- **D.** Resources cannot be taken by force; no preemption is assumed.

---
#### B-OS-063
- **Course:** Operating Systems
- **Topic:** Banker's algorithm
- **Level:** Apply
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** hard

**Question:** There are 10 drives in total. P0 holds 3 (max 7), P1 holds 2 (max 4), P2 holds 2 (max 9), so 3 are available. P2 now requests 1 more drive. Should the Banker's algorithm grant it?

**A.** Yes, because the state stays safe with sequence P1, P0, P2
**B.** No, because the state becomes unsafe
**C.** No, because P2 would exceed its maximum
**D.** Yes, because any request below the available count is granted

**Answer:** A

**Explanation:** After the grant, 2 are available and P2 needs 6 more. P1 needs 2, so it finishes (available 4). P0 needs 4, so it finishes (available 7). P2 needs 6, so it finishes. The state is safe, so the request is granted.

**Why the other options are wrong:**
- **B.** A safe sequence still exists.
- **C.** P2 would hold 3 of its maximum of 9.
- **D.** Banker's always checks safety, not just availability.

---
#### B-OS-064
- **Course:** Operating Systems
- **Topic:** Banker's algorithm
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** hard

**Question:** In the same system (10 drives; P0 holds 3 of max 7, P1 holds 2 of max 4, P2 holds 2 of max 9; 3 available), P0 instead requests 2 more drives. What should happen?

**A.** Grant it, because 2 drives are available
**B.** Deny it, because the state would become unsafe
**C.** Grant it, because P0 stays under its maximum
**D.** Deny it, because P0 already holds the most drives

**Answer:** B

**Explanation:** After the grant, 1 drive is available. P1 needs 2, P0 needs 2 and P2 needs 7, so nobody can finish. The state is unsafe, so P0 must wait.

**Why the other options are wrong:**
- **A.** Availability alone is not enough; safety must be checked.
- **C.** Staying under the maximum is required but not enough.
- **D.** Holding the most is not the rule; safety is.

---
#### B-OS-065
- **Course:** Operating Systems
- **Topic:** Deadlock prevention
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** easy

**Question:** A system requires every process to request all the resources it will ever need before it starts running. Which deadlock condition does this remove?

**A.** Mutual exclusion
**B.** Hold and wait
**C.** No preemption
**D.** Circular wait

**Answer:** B

**Explanation:** A process never holds some resources while waiting for others, because it gets everything at once or nothing. The cost is poor resource use.

**Why the other options are wrong:**
- **A.** Resources can still be used by only one process at a time.
- **C.** Resources still cannot be taken away by force.
- **D.** This rule targets holding while waiting, not the order of requests.

---
#### B-OS-066
- **Course:** Operating Systems
- **Topic:** Livelock
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** Two threads each hold one lock and need the other. Both detect the conflict, release their lock, wait exactly 10 ms, and try again, colliding every time. The program never makes progress, though both threads stay active. What is this called?

**A.** Deadlock
**B.** Starvation
**C.** Race condition
**D.** Livelock

**Answer:** D

**Explanation:** In livelock, threads keep changing state in response to each other but never make progress. Random back off times usually fix it.

**Why the other options are wrong:**
- **A.** In a deadlock, threads are blocked and not acting.
- **B.** Starvation affects one thread while others progress.
- **C.** A race condition gives wrong results, not endless retrying.

---
#### B-OS-067
- **Course:** Operating Systems
- **Topic:** Deadlock handling strategy
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** For which system would simply ignoring deadlocks and restarting when one happens be least acceptable?

**A.** A student's personal laptop
**B.** A hospital's insulin pump controller
**C.** A photo editing app on a desktop computer
**D.** A home media player

**Answer:** B

**Explanation:** A frozen insulin pump could harm a patient, so it needs prevention or avoidance. For desktops and media players, rare restarts are acceptable.

**Why the other options are wrong:**
- **A.** An occasional restart is an inconvenience, not a danger.
- **C.** Losing a few edits is not life threatening.
- **D.** A restart costs a few seconds.

---
#### B-OS-068
- **Course:** Operating Systems
- **Topic:** Starvation and deadlock
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** easy

**Question:** Which statement best describes starvation?

**A.** A group of processes wait forever in a cycle
**B.** One process waits forever while others progress
**C.** Two threads update shared data at the same time
**D.** The CPU sits idle because every process is waiting

**Answer:** B

**Explanation:** In starvation, one process keeps being passed over while the system as a whole keeps working. In deadlock, the processes in the cycle all stop.

**Why the other options are wrong:**
- **A.** That describes deadlock.
- **C.** That describes a race condition.
- **D.** That describes low utilisation, not starvation.

---
#### B-OS-069
- **Course:** Operating Systems
- **Topic:** Paging
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A system uses 32 bit logical addresses and 4 KB pages. How many bits are used for the page number and for the offset?

**A.** 20 bit page number, 12 bit offset
**B.** 12 bit page number, 20 bit offset
**C.** 22 bit page number, 10 bit offset
**D.** 16 bit page number, 16 bit offset

**Answer:** A

**Explanation:** 4 KB = 2¹² bytes, so the offset needs 12 bits. The remaining 32 − 12 = 20 bits form the page number.

**Why the other options are wrong:**
- **B.** This swaps the two parts.
- **C.** A 10 bit offset fits only 1 KB pages.
- **D.** A 16 bit offset fits 64 KB pages.

---
#### B-OS-070
- **Course:** Operating Systems
- **Topic:** Page table size
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** With 32 bit logical addresses, 4 KB pages and 4 byte page table entries, how large is a single level page table for one process?

**A.** 1 MB
**B.** 4 MB
**C.** 4 KB
**D.** 16 MB

**Answer:** B

**Explanation:** There are 2³² ÷ 2¹² = 2²⁰ pages, and 2²⁰ entries × 4 bytes = 4 MB per process. This large size is why multi level page tables exist.

**Why the other options are wrong:**
- **A.** This forgets the 4 bytes per entry.
- **C.** That is the size of one page, not the table.
- **D.** This uses 16 byte entries.

---
#### B-OS-071
- **Course:** Operating Systems
- **Topic:** Address translation
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Pages are 4 KB (0x1000 bytes). Page 3 is in frame 7. What is the physical address for the logical address 0x3A7F?

**A.** 0x3A7F
**B.** 0x7000
**C.** 0xA7F7
**D.** 0x7A7F

**Answer:** D

**Explanation:** With 4 KB pages, the last 3 hex digits are the offset (0xA7F) and the rest is the page number (3). Replace page 3 with frame 7 to get 0x7A7F.

**Why the other options are wrong:**
- **A.** The page number was not translated.
- **B.** The offset was dropped.
- **C.** The digits are rearranged incorrectly.

---
#### B-OS-072
- **Course:** Operating Systems
- **Topic:** TLB
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A TLB lookup takes 20 ns and a memory access takes 100 ns. The TLB hit ratio is 90%. On a miss, one extra memory access reads the page table. What is the effective access time?

**A.** 120 ns
**B.** 110 ns
**C.** 130 ns
**D.** 220 ns

**Answer:** C

**Explanation:** Hit: 20 + 100 = 120 ns. Miss: 20 + 100 + 100 = 220 ns. EAT = 0.9 × 120 + 0.1 × 220 = 108 + 22 = 130 ns.

**Why the other options are wrong:**
- **A.** That is the hit time only.
- **B.** This ignores the TLB lookup time.
- **D.** That is the miss time only.

---
#### B-OS-073
- **Course:** Operating Systems
- **Topic:** TLB
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** A memory access takes 100 ns and TLB lookup time is negligible. A miss needs one extra memory access. What minimum TLB hit ratio keeps the effective access time at 110 ns or less?

**A.** 80%
**B.** 95%
**C.** 90%
**D.** 99%

**Answer:** C

**Explanation:** EAT = 100h + 200(1 − h) = 200 − 100h. Setting 200 − 100h ≤ 110 gives h ≥ 0.9, which is 90%.

**Why the other options are wrong:**
- **A.** At 80%, EAT is 120 ns.
- **B.** 95% works, but it is not the minimum.
- **D.** 99% works, but it is not the minimum.

---
#### B-OS-074
- **Course:** Operating Systems
- **Topic:** Contiguous allocation
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Free memory holes, in order, are 100 KB, 500 KB, 200 KB, 300 KB and 600 KB. A process needs 212 KB. Which hole does best fit choose?

**A.** 500 KB
**B.** 600 KB
**C.** 200 KB
**D.** 300 KB

**Answer:** D

**Explanation:** Best fit picks the smallest hole that is big enough. 200 KB is too small, so the smallest hole that fits is 300 KB.

**Why the other options are wrong:**
- **A.** 500 KB is the first fit choice.
- **B.** 600 KB is the worst fit choice.
- **C.** 200 KB is smaller than 212 KB.

---
#### B-OS-075
- **Course:** Operating Systems
- **Topic:** External fragmentation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A system has 800 KB free in total, split into four separate holes of 200 KB each. A 300 KB request fails. What is the cause, and what is one fix?

**A.** Internal fragmentation, fixed by using much smaller pages
**B.** External fragmentation, fixed by compaction or paging
**C.** Thrashing, fixed by adding more processes
**D.** A memory leak, fixed by restarting the program

**Answer:** B

**Explanation:** Enough memory is free, but it is not in one piece. Compaction moves processes to join the holes, and paging avoids the need for contiguous memory altogether.

**Why the other options are wrong:**
- **A.** Internal fragmentation is waste inside allocated blocks.
- **C.** Thrashing is about paging activity, not holes.
- **D.** The free memory exists; it is only scattered.

---
#### B-OS-076
- **Course:** Operating Systems
- **Topic:** Segmentation
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Which statement about segmentation is correct?

**A.** Segments are fixed size blocks, just like pages
**B.** Segments follow logical units and fragment externally
**C.** Segmentation completely removes the need for a memory table
**D.** Segmentation causes only internal fragmentation

**Answer:** B

**Explanation:** Segments follow the program's structure (code, stack, heap) and have variable sizes. Variable sized pieces leave scattered gaps, which is external fragmentation.

**Why the other options are wrong:**
- **A.** Segments vary in size.
- **C.** A segment table holds each segment's base and limit.
- **D.** Variable sizes mainly cause external fragmentation.

---
#### B-OS-077
- **Course:** Operating Systems
- **Topic:** Segmentation
- **Level:** Apply
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** Segment 2 has base 4300 and limit 400. A program accesses logical address (segment 2, offset 450). What happens?

**A.** It accesses physical address 4750
**B.** It accesses physical address 4350
**C.** The hardware raises a trap
**D.** It accesses physical address 450

**Answer:** C

**Explanation:** The offset 450 is not below the limit of 400, so the access is outside the segment. The hardware raises a trap to the OS, which protects other memory.

**Why the other options are wrong:**
- **A.** This adds the offset without checking the limit.
- **B.** This uses the wrong offset.
- **D.** This ignores the base address.

---
#### B-OS-078
- **Course:** Operating Systems
- **Topic:** Multi level page tables
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Why do modern systems use multi level page tables instead of one large single level table?

**A.** They make every memory access faster
**B.** Unused regions need no tables
**C.** They remove the need for a TLB
**D.** They allow pages of any size

**Answer:** B

**Explanation:** Most of a process's address space is unused. With multiple levels, inner tables are created only for regions in use, saving a lot of memory.

**Why the other options are wrong:**
- **A.** Each extra level adds lookups on a TLB miss.
- **C.** The TLB becomes even more important.
- **D.** Page sizes remain fixed per level.

---
#### B-OS-079
- **Course:** Operating Systems
- **Topic:** Page size trade offs
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** A database server with a huge memory cache switches from 4 KB pages to 2 MB "huge pages". What are the main benefit and the main cost?

**A.** Faster disks, but slower CPUs
**B.** Fewer TLB misses, but more internal fragmentation
**C.** More security, but no virtual memory support at all
**D.** Smaller programs, but more page faults

**Answer:** B

**Explanation:** Each TLB entry now covers 2 MB, so far fewer misses occur for large data. Partly used huge pages waste more memory.

**Why the other options are wrong:**
- **A.** Page size does not change disk or CPU speed.
- **C.** Virtual memory and protection still work.
- **D.** Program size does not change, and large pages usually mean fewer faults.

---
#### B-OS-080
- **Course:** Operating Systems
- **Topic:** Swapping
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** When memory is very full, the OS temporarily moves an entire idle process from RAM to disk and brings it back later. What is this called?

**A.** Swapping
**B.** Caching
**C.** Spooling
**D.** Paging in

**Answer:** A

**Explanation:** Swapping moves whole processes between RAM and a swap area on disk to free memory for others.

**Why the other options are wrong:**
- **B.** Caching keeps frequently used data in faster storage.
- **C.** Spooling queues output, for example print jobs.
- **D.** Paging in loads individual pages, not whole processes.

---
#### B-OS-081
- **Course:** Operating Systems
- **Topic:** Page replacement: Optimal
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** With 3 frames, empty at the start, how many page faults does the Optimal (OPT) algorithm cause for the reference string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3?

**A.** 5
**B.** 6
**C.** 7
**D.** 8

**Answer:** B

**Explanation:** Faults on 7, 0 and 1. On 2, replace 7 (never used again). 0 is a hit. On 3, replace 1 (never used again). 0 is a hit. On 4, replace 0 (not used again). 2 and 3 are hits. Total: 6.

**Why the other options are wrong:**
- **A.** The first three references must fault because the frames start empty.
- **C.** OPT makes the best choice each time; recheck the replacement on 3.
- **D.** 8 is the LRU result for this string.

---
#### B-OS-082
- **Course:** Operating Systems
- **Topic:** Page replacement: LRU
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** With 3 frames, empty at the start, how many page faults does LRU cause for the reference string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3?

**A.** 6
**B.** 7
**C.** 9
**D.** 8

**Answer:** D

**Explanation:** Faults on 7, 0, 1 and 2 (replacing 7). 0 hits. 3 faults (replacing 1). 0 hits. 4 faults (replacing 2). 2 faults (replacing 3). 3 faults (replacing 0). Total: 8.

**Why the other options are wrong:**
- **A.** 6 is the OPT result.
- **B.** The last two references, 2 and 3, both fault.
- **C.** Two references to 0 are hits.

---
#### B-OS-083
- **Course:** Operating Systems
- **Topic:** Belady's anomaly
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** What is Belady's anomaly?

**A.** Adding frames can increase page faults under FIFO
**B.** LRU always causes more faults than FIFO does
**C.** Optimal replacement cannot be implemented in practice
**D.** Bigger pages always cause more internal fragmentation

**Answer:** A

**Explanation:** With FIFO, some reference strings cause more faults when more frames are added. LRU and OPT never show this.

**Why the other options are wrong:**
- **B.** LRU usually causes fewer faults than FIFO.
- **C.** This is true but is not Belady's anomaly.
- **D.** This is a page size trade off, not the anomaly.

---
#### B-OS-084
- **Course:** Operating Systems
- **Topic:** Page fault cost
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** A memory access takes 100 ns and handling a page fault takes 10 ms. If 1 in every 1,000 accesses causes a page fault, roughly what is the effective access time?

**A.** About 100 ns
**B.** About 200 ns
**C.** About 10 microseconds
**D.** About 10 milliseconds

**Answer:** C

**Explanation:** EAT ≈ 0.999 × 100 + 0.001 × 10,000,000 ns = 99.9 + 10,000 ≈ 10,100 ns, which is about 10 µs. That is 100 times slower than memory.

**Why the other options are wrong:**
- **A.** This ignores the huge cost of each fault.
- **B.** The fault cost dominates far more than this.
- **D.** Only 1 in 1,000 accesses pays the full 10 ms.

---
#### B-OS-085
- **Course:** Operating Systems
- **Topic:** Page fault cost
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** With 100 ns memory and a 10 ms page fault cost, about how rare must page faults be to keep the effective access time below 110 ns, a 10% slowdown?

**A.** 1 in 100 accesses
**B.** 1 in 10,000 accesses
**C.** 1 in a billion accesses
**D.** 1 in a million accesses

**Answer:** D

**Explanation:** The extra cost allowed is 10 ns, and each fault adds about 10⁷ ns. So p × 10⁷ ≤ 10, giving p ≤ 10⁻⁶, which is 1 in a million.

**Why the other options are wrong:**
- **A.** That would make memory about 1,000 times slower.
- **B.** That would make memory about 10 times slower.
- **C.** That is far rarer than needed.

---
#### B-OS-086
- **Course:** Operating Systems
- **Topic:** Dirty bit
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** What is the dirty bit in a page table entry used for?

**A.** Marking changed pages that must be saved to disk
**B.** Marking pages that contain malware or corrupted data
**C.** Marking pages that are shared between several processes
**D.** Marking pages that were never loaded into memory

**Answer:** A

**Explanation:** When a page is replaced, only modified (dirty) pages need writing back. Clean pages can simply be discarded, which saves disk writes.

**Why the other options are wrong:**
- **B.** The bit has nothing to do with security.
- **C.** Sharing is tracked differently.
- **D.** The valid bit marks whether a page is in memory.

---
#### B-OS-087
- **Course:** Operating Systems
- **Topic:** Working set
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A process's latest 10 page references are 1, 2, 1, 3, 2, 4, 4, 4, 4, 1. Using a working set window of the last 5 references, what is the working set?

**A.** {1, 2, 3, 4}
**B.** {4}
**C.** {2, 4, 1}
**D.** {1, 4}

**Answer:** D

**Explanation:** The last 5 references are 4, 4, 4, 4, 1. The distinct pages among them are 1 and 4.

**Why the other options are wrong:**
- **A.** This uses all 10 references.
- **B.** Page 1 is also in the window.
- **C.** Page 2 falls outside the last 5 references.

---
#### B-OS-088
- **Course:** Operating Systems
- **Topic:** Thrashing
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** On result day, a university server is thrashing. There is no time to buy more RAM. What is the fastest effective fix?

**A.** Start more worker processes to share the load
**B.** Reduce the number of processes running at once
**C.** Increase the Round Robin time slice for every job
**D.** Defragment the hard disk

**Answer:** B

**Explanation:** Thrashing happens when processes together need more frames than exist. Running fewer at once gives each enough frames to hold its working set.

**Why the other options are wrong:**
- **A.** More processes make thrashing worse.
- **C.** The time slice does not change memory pressure.
- **D.** Defragmenting does not reduce paging demand.

---
#### B-OS-089
- **Course:** Operating Systems
- **Topic:** Clock algorithm
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** The clock (second chance) algorithm has four frames in clock order: A (ref bit 1), B (ref bit 0), C (ref bit 1), D (ref bit 0). The hand points at A. Which page is replaced?

**A.** A
**B.** C
**C.** B
**D.** D

**Answer:** C

**Explanation:** A has bit 1, so its bit is cleared and the hand moves on. B has bit 0, so B is replaced.

**Why the other options are wrong:**
- **A.** A gets a second chance because its bit is 1.
- **B.** The hand reaches B before C.
- **D.** The hand stops at B before reaching D.

---
#### B-OS-090
- **Course:** Operating Systems
- **Topic:** Copy on write
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** After fork(), the parent and child share the same physical pages until one of them writes to a page. Only then is that page copied. What is the main benefit?

**A.** The child can never change any memory
**B.** fork() is fast and memory is saved
**C.** Both processes always see each other's changes
**D.** Page faults can no longer happen at all

**Answer:** B

**Explanation:** Copy on write avoids copying the whole address space at fork time. Many children call exec() right away and never need copies.

**Why the other options are wrong:**
- **A.** The child can write; it just gets its own copy.
- **C.** After a write, each process has a private copy.
- **D.** Writes to shared pages cause page faults that trigger the copy.

---
#### B-OS-091
- **Course:** Operating Systems
- **Topic:** Memory mapped files
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** What does memory mapping a file allow a program to do?

**A.** Use the file like an array in memory
**B.** Store the file permanently in the CPU's registers
**C.** Run the file even though it is not a program
**D.** Avoid using any disk space for the file

**Answer:** A

**Explanation:** The OS maps file blocks into the address space, so ordinary memory reads and writes access the file. Pages load on demand.

**Why the other options are wrong:**
- **B.** Registers are tiny and temporary.
- **C.** Mapping does not make data executable.
- **D.** The file still lives on disk.

---
#### B-OS-092
- **Course:** Operating Systems
- **Topic:** File system structure
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** An inode has 12 direct block pointers and 1 single indirect pointer. Blocks are 4 KB and each pointer is 4 bytes. What is the largest file it can describe?

**A.** 48 KB
**B.** 1,036 KB
**C.** 4,144 KB
**D.** 4,096 KB

**Answer:** C

**Explanation:** An indirect block holds 4,096 ÷ 4 = 1,024 pointers. Total blocks = 12 + 1,024 = 1,036, and 1,036 × 4 KB = 4,144 KB.

**Why the other options are wrong:**
- **A.** This counts only the direct pointers.
- **B.** This counts blocks, not kilobytes.
- **D.** This forgets the 12 direct blocks.

---
#### B-OS-093
- **Course:** Operating Systems
- **Topic:** Free space management
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A 64 GB disk (2³⁶ bytes) uses 4 KB blocks (2¹² bytes). How large is a free space bitmap with one bit per block?

**A.** 512 KB
**B.** 2 MB
**C.** 16 MB
**D.** 64 MB

**Answer:** B

**Explanation:** Blocks = 2³⁶ ÷ 2¹² = 2²⁴. That needs 2²⁴ bits = 2²¹ bytes = 2 MB.

**Why the other options are wrong:**
- **A.** Recheck the block count: 2²⁴ blocks.
- **C.** This uses bytes instead of bits.
- **D.** This does not follow from the block count.

---
#### B-OS-094
- **Course:** Operating Systems
- **Topic:** Disk scheduling: SCAN
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** The disk head is at cylinder 53, moving toward 0. The requests are 98, 183, 37, 122, 14, 124, 65 and 67. Using SCAN (the head goes all the way to cylinder 0 before reversing), what is the total head movement?

**A.** 208 cylinders
**B.** 640 cylinders
**C.** 299 cylinders
**D.** 236 cylinders

**Answer:** D

**Explanation:** The head moves from 53 down to 0 (53 cylinders), serving 37 and 14, then reverses up to 183 (183 cylinders), serving the rest. 53 + 183 = 236.

**Why the other options are wrong:**
- **A.** This does not match the SCAN path.
- **B.** 640 is the FCFS total.
- **C.** This does not match the SCAN path.

---
#### B-OS-095
- **Course:** Operating Systems
- **Topic:** Disk scheduling: C-SCAN
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Why might a system choose C-SCAN instead of SCAN?

**A.** C-SCAN always moves the head the shortest total distance
**B.** C-SCAN gives more uniform waiting times across cylinders
**C.** C-SCAN serves requests in arrival order
**D.** C-SCAN never needs to move the head back

**Answer:** B

**Explanation:** SCAN serves the middle cylinders twice per sweep but the edges only once. C-SCAN serves in one direction and jumps back, so every cylinder waits about equally.

**Why the other options are wrong:**
- **A.** It does not minimise total movement.
- **C.** That is FCFS.
- **D.** It does jump back to the start.

---
#### B-OS-096
- **Course:** Operating Systems
- **Topic:** Disk scheduling on SSDs
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A team moves its server from hard disks to SSDs and asks whether it still needs an elevator style (SCAN) disk scheduler. What is the best answer?

**A.** Yes, SCAN is even more important on SSDs
**B.** Little benefit, as SSDs have no moving head
**C.** Yes, because SSDs have heads that move faster than disks
**D.** No scheduling at all is possible on SSDs

**Answer:** B

**Explanation:** SCAN and SSTF reduce mechanical head movement. SSDs have no head, so seek order barely matters, and a simple queue (often called noop or none) works well. The limitation of the old technique is that it assumes a mechanical disk.

**Why the other options are wrong:**
- **A.** SSDs have no seek cost for SCAN to reduce.
- **C.** SSDs have no heads.
- **D.** Requests are still queued and scheduled, just simply.

---
#### B-OS-097
- **Course:** Operating Systems
- **Topic:** Journaling
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A power cut hits a server while files are being updated. On restart, a journaling file system recovers in seconds, while an older system needs a long full disk check. Why?

**A.** Journaling stores two complete copies of every file
**B.** Only recent logged changes need replaying
**C.** Journaling prevents power cuts from affecting the disk
**D.** Journaling compresses files so checks run faster

**Answer:** B

**Explanation:** Metadata changes are written to a log (the journal) before being applied. After a crash, the system replays or discards the few unfinished entries instead of scanning the whole disk.

**Why the other options are wrong:**
- **A.** Journaling logs changes; it does not keep full copies.
- **C.** It cannot prevent power failures.
- **D.** Compression is unrelated.

---
#### B-OS-098
- **Course:** Operating Systems
- **Topic:** File allocation
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A database file needs fast access to any block in any order, and it keeps growing. Which file allocation method suits it best?

**A.** Contiguous allocation
**B.** Linked allocation
**C.** Indexed allocation
**D.** One block per file

**Answer:** C

**Explanation:** Indexed allocation keeps a table of block addresses, so any block can be reached directly, and new blocks can be added anywhere.

**Why the other options are wrong:**
- **A.** Contiguous allocation makes growing hard and fragments memory.
- **B.** Linked allocation must follow pointers to reach a block.
- **D.** One block cannot hold a growing database.

---
#### B-OS-099
- **Course:** Operating Systems
- **Topic:** Protection
- **Level:** Apply
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** A file has the Unix permissions rwxr-x---. What can members of the file's group do?

**A.** Read, write and run it
**B.** Read and run it
**C.** Only read it
**D.** Nothing at all

**Answer:** B

**Explanation:** The three groups of three letters are owner (rwx), group (r-x) and others (---). The group can read and execute, but not write.

**Why the other options are wrong:**
- **A.** That is the owner's permission set.
- **C.** The group also has execute (x).
- **D.** That is the permission set for others.

---
#### B-OS-100
- **Course:** Operating Systems
- **Topic:** Virtual machines and containers
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A startup wants to run 30 small isolated services on one server with as little overhead as possible. Each service runs on Linux. What should it use, and what is the trade off?

**A.** 30 full virtual machines, for zero overhead
**B.** Containers on one kernel, with weaker isolation
**C.** One process for all services, for the strongest isolation
**D.** 30 physical servers, as virtualisation is unsafe

**Answer:** B

**Explanation:** Containers share the host kernel, so they start fast and use little memory. Because they share a kernel, isolation is weaker than with full VMs, which each run their own OS.

**Why the other options are wrong:**
- **A.** Each VM runs a full OS, which is the opposite of zero overhead.
- **C.** One process gives no isolation between services.
- **D.** That is very costly and unnecessary.

---

# END OF FILE
