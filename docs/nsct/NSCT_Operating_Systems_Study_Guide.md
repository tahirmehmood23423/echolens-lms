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

## 1.2 Resource Usage Cycle
A process uses a resource in 3 steps: **Request → Use → Release**. Deadlock happens when a process requests and never gets it because someone else holds it forever.

Resources can be:
- **Reusable** (printer, memory, files, CPU): used and then released.
- **Consumable** (messages, signals, interrupts): created and destroyed.

## 1.3 The Four Necessary Conditions (Coffman Conditions)
A deadlock can happen **only if ALL FOUR hold at the same time**. (Remember: **M.H.N.C.**, "My Home Needs Cleaning".)

| Condition | Meaning | Analogy |
|-----------|---------|---------|
| **M**utual Exclusion | A resource can be used by only one process at a time | Only one person can use a toilet cubicle at a time |
| **H**old and Wait | A process holds one resource while waiting for another | You hold your plate and wait for the spoon |
| **N**o Preemption | A resource can't be forcibly taken away; the holder must release it | You can't snatch food off someone's plate |
| **C**ircular Wait | P1 waits for P2, P2 waits for P3, ... Pn waits for P1 | Four friends, each waiting for the next to pass the salt |

> **Exam tip:** If a question asks "which condition is NOT necessary for deadlock?", watch for options like "starvation" or "preemption" (preemption is *absence* of no-preemption).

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

## 1.5 Handling Deadlocks: Four Strategies

### Strategy A: Deadlock Prevention (break one of the 4 conditions)
| Break this | How | Downside |
|------------|-----|----------|
| Mutual exclusion | Make resources sharable (e.g., read-only files) | Not possible for printers etc. |
| Hold and wait | Request **all** resources at once before starting, or release everything before asking again | Low utilisation, starvation |
| No preemption | If a process can't get a resource, it releases what it holds; or OS takes resources away | Hard for printers; fine for CPU/memory |
| Circular wait | Give each resource a number; processes must request in **increasing order** | Programmers must follow strict order |

**Analogy for resource ordering:** In a library, rule: "Always take the book first, then the laptop." Nobody can ever hold the laptop while waiting for a book, so no circle forms.

### Strategy B: Deadlock Avoidance (be careful before granting)
The OS knows the **maximum** each process may need and only grants a request if the system stays in a **safe state**.

- **Safe state:** there exists an order (a *safe sequence*) in which all processes can finish.
- **Unsafe state:** no such order is guaranteed. It *may* lead to deadlock (not always).
- **Deadlock state** ⊂ **Unsafe state**. Safe → never deadlock.

**Analogy: The careful banker.** A banker only gives a loan if, after giving it, he can still satisfy everyone's maximum requirement in *some* order. That's why it's called **Banker's Algorithm**.

#### Banker's Algorithm: Data structures
For *n* processes and *m* resource types:
- **Available[m]:** free instances now.
- **Max[n][m]:** maximum demand of each process.
- **Allocation[n][m]:** currently held.
- **Need[n][m] = Max − Allocation.**

#### Safety algorithm (steps)
1. Work = Available; Finish[i] = false for all.
2. Find a process i with Finish[i] = false and **Need[i] ≤ Work**.
3. If found: Work = Work + Allocation[i]; Finish[i] = true; repeat step 2.
4. If all Finish = true → **safe**. Otherwise **unsafe**.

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

#### Resource-Request Algorithm
When Pi requests Request[i]:
1. If Request > Need → error (asked more than declared).
2. If Request > Available → wait.
3. Pretend to allocate: Available −= Request; Allocation += Request; Need −= Request.
4. Run the safety algorithm. Safe → grant. Unsafe → roll back and make the process wait.

### Strategy C: Deadlock Detection and Recovery
Let deadlocks happen, then find and fix them.

**Detection:** Use a **wait-for graph** (RAG with resources removed) for single-instance resources. A cycle means deadlock. For multiple instances, use a detection algorithm similar to Banker's (using current Requests instead of Need).

**Recovery:**
- **Process termination:** kill all deadlocked processes, or kill one at a time until the cycle breaks (choose by priority, progress made, resources held).
- **Resource preemption:** take a resource from a victim process, roll it back, and give the resource to another. Danger: **starvation** if the same victim is picked always.

### Strategy D: Ignore It (the Ostrich Algorithm)
Pretend deadlocks never happen. Used by **UNIX and Windows** because deadlocks are rare and prevention is costly. Like an ostrich putting its head in the sand.

## 1.6 Deadlock vs Starvation
| Deadlock | Starvation |
|----------|------------|
| Processes wait for each other forever | One process waits for a very long time because others keep getting priority |
| Nobody progresses | Others progress |
| Circular dependency | Unfair scheduling |

## 1.7 Quick Revision Box
- 4 conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.
- Prevention = break a condition. Avoidance = Banker's (safe state). Detection = graph/algorithm. Ignorance = Ostrich.
- Safe state ⇒ no deadlock. Unsafe ⇏ deadlock always.
- Need = Max − Allocation.

---

# 2. OS Basics and System Calls

## 2.1 What is an Operating System?
An **Operating System (OS)** is software that sits between **hardware** and **users/applications**. It manages resources and makes the computer easy and safe to use.

### Analogy: The government of a country
- Citizens = applications.
- Land, money, roads = hardware (CPU, memory, disk).
- The government = OS. It allocates resources, makes rules, and keeps everyone from fighting.

### Another analogy: A restaurant manager
Customers (apps) order food. The manager (OS) decides which table (memory) they get, which chef (CPU) cooks first, and prevents customers from walking into the kitchen (protection).

## 2.2 Two Roles of an OS
1. **Resource manager / allocator:** CPU time, memory, files, I/O devices.
2. **Extended machine / abstraction:** hides ugly hardware details. You say "save file", not "move disk head to cylinder 40".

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

## 2.5 Computer System Basics
- **Bootstrap/BIOS/UEFI:** first program that runs; loads the OS kernel from disk (booting).
- **Kernel:** the core of the OS that is always in memory and has full hardware control.
- **Interrupt:** a signal that says "stop what you're doing, something needs attention" (keyboard press, disk finished). *Analogy:* a phone ringing while you study. You note your place, answer, then return.
- **Trap / exception:** a software-generated interrupt (division by zero, system call, page fault).
- **Interrupt Service Routine (ISR):** the code that handles the interrupt.
- **DMA (Direct Memory Access):** lets devices move data to memory without the CPU copying each byte. *Analogy:* a courier delivers parcels straight into the warehouse so the manager (CPU) doesn't carry them.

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

## 2.7 System Calls
A **system call** is the **doorway** through which a user program asks the OS kernel to do something privileged.

### How it works
1. Program calls a library function (e.g., `printf()`, `fopen()`).
2. Library puts the syscall number and parameters in registers/stack.
3. A **trap instruction** switches CPU to kernel mode.
4. Kernel looks up the syscall in the **system call table**, runs it.
5. Result is returned; CPU switches back to user mode.

**Analogy:** Ordering at a restaurant. You (program) tell the waiter (API/library); the waiter passes the order to the kitchen (kernel); food comes back.

### API vs System Call
- **API** (like `printf`, Win32, POSIX): the friendly function you call.
- **System call** (like `write`): the actual kernel entry. `printf()` eventually calls `write()`.

### Parameter passing methods
1. Registers (fast, limited).
2. A block/table in memory with its address in a register (Linux).
3. Stack (push/pop).

### Categories of System Calls
| Category | Examples (UNIX / Windows) |
|----------|---------------------------|
| **Process control** | `fork()`, `exec()`, `exit()`, `wait()` / `CreateProcess()`, `ExitProcess()` |
| **File management** | `open()`, `read()`, `write()`, `close()` / `CreateFile()`, `ReadFile()` |
| **Device management** | `ioctl()`, `read()`, `write()` / `SetConsoleMode()` |
| **Information maintenance** | `getpid()`, `alarm()`, `sleep()` / `GetCurrentProcessId()` |
| **Communication** | `pipe()`, `shmget()`, `mmap()`, `socket()` |
| **Protection** | `chmod()`, `umask()`, `chown()` |

## 2.8 OS Structures (Design)
| Structure | Idea | Pros / Cons | Example |
|-----------|------|-------------|---------|
| **Monolithic** | Whole OS is one big program in kernel mode | Fast, but a bug anywhere can crash everything | Traditional UNIX, Linux |
| **Layered** | OS divided into layers; each uses only the layer below | Easy to debug; slower due to layer crossing | THE OS |
| **Microkernel** | Only minimal stuff (IPC, basic scheduling, memory) in kernel; others (drivers, file system) in user space | Stable and secure; slower due to message passing | Minix, QNX, Mach |
| **Modular** | Kernel with loadable modules | Flexible and efficient | Modern Linux, Solaris |
| **Hybrid** | Mix of monolithic and microkernel | Balanced | Windows NT, macOS |

**Analogy:** *Monolithic* = one big shop where everything is done by one team. *Microkernel* = a small head office with separate specialised departments that send letters to each other.

## 2.9 Mechanism vs Policy
- **Mechanism:** *how* to do something (the timer is the mechanism for CPU protection).
- **Policy:** *what* to do (how long each process gets).
Good OS design separates the two for flexibility.

## 2.10 Shell and Utility
- **Shell:** the command interpreter (bash, cmd, PowerShell). It reads your commands and calls system calls.
- **GUI:** graphical interface (Windows Explorer, GNOME).

## 2.11 Quick Revision Box
- OS = resource manager + extended machine.
- Kernel mode (bit 0) vs user mode (bit 1).
- System call = controlled gate into the kernel using a **trap**.
- Interrupt = hardware event; Trap = software-generated event.
- Microkernel = small kernel, more user-space services.

---

# 3. Processes and States

## 3.1 Program vs Process
- **Program:** a *passive* file on disk (like a recipe in a cookbook).
- **Process:** a program **in execution** (like the actual cooking happening in a kitchen, with ingredients, a stove, and a timer running).

One program can create many processes (open Chrome twice → 2 processes of the same program).

## 3.2 Process in Memory (Layout)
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

## 3.3 Process Control Block (PCB)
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

## 3.4 Process States and the State Diagram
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

## 3.5 Context Switch
Switching the CPU from one process to another:
1. Save the state (registers, PC) of the old process in its PCB.
2. Load the saved state of the new process from its PCB.

- It is **pure overhead**: no useful work happens during the switch.
- Time depends on hardware support and number of registers.
- **Analogy:** Putting a bookmark in one book and opening another. Time spent bookmarking is wasted time.

## 3.6 Schedulers (Queues)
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

## 3.7 Process Creation and Termination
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

## 3.8 Inter-Process Communication (IPC)
Processes are isolated, so they need a way to talk.

| Method | How | Analogy |
|--------|-----|---------|
| **Shared memory** | Processes share a region of memory; fast, but needs synchronisation | A shared whiteboard in a room |
| **Message passing** | `send()` / `receive()` via the kernel; easier, slower | Sending letters / WhatsApp messages |

Other forms: **pipes** (one-way channel, `ls | grep txt`), **named pipes (FIFO)**, **sockets** (across network), **signals**.

Message passing can be **direct/indirect (mailboxes)**, **synchronous (blocking)/asynchronous (non-blocking)**, with buffer capacity zero, bounded, or unbounded.

## 3.9 Quick Revision Box
- Process = program in execution. PCB stores process info.
- 5 states: New, Ready, Running, Waiting, Terminated.
- Waiting → **Ready** (never directly to Running).
- Long-term controls multiprogramming; short-term picks CPU; medium-term swaps.
- Context switch = overhead. Fork returns 0 in child.

---

# 4. Threads

## 4.1 What is a Thread?
A **thread** is the smallest unit of CPU execution, a **lightweight process**. A process can contain many threads that share the same code, data, and open files, but each thread has its **own stack, registers, and program counter**.

### Analogy: A restaurant kitchen
- The **process** is the whole kitchen (shared equipment, ingredients, fridge).
- **Threads** are the individual chefs working in the same kitchen. They share ingredients (memory) but each is doing their own dish (own execution path, own notepad/stack).

### Real examples
- A **web browser**: one thread draws the page, another downloads images, another handles your typing.
- A **word processor**: one thread takes input, one spell-checks, one auto-saves.
- A **web server**: one thread per client request.

## 4.2 What is Shared and What is Private?
| Shared by all threads of a process | Private to each thread |
|------------------------------------|-------------------------|
| Code (text) section | Thread ID |
| Data section (global variables) | Program counter |
| Heap | Register set |
| Open files, signals | **Stack** |

## 4.3 Benefits of Multithreading
1. **Responsiveness:** UI stays active even if one part is busy.
2. **Resource sharing:** threads share memory by default (no IPC needed).
3. **Economy:** creating a thread and context-switching between threads is **cheaper** than for processes.
4. **Scalability:** can run in parallel on multi-core CPUs.

## 4.4 Process vs Thread
| Process | Thread |
|---------|--------|
| Heavy-weight | Light-weight |
| Own address space | Shares address space with other threads |
| Context switch is slow | Context switch is fast |
| Communication via IPC | Communication through shared memory |
| One crashing process doesn't affect others | One crashing thread can bring down the whole process |

## 4.5 Concurrency vs Parallelism
- **Concurrency:** many tasks *make progress* by taking turns (even on a single core). *One chef juggling several dishes.*
- **Parallelism:** many tasks run *at the same instant* (needs multiple cores). *Several chefs cooking at once.*

## 4.6 Types of Parallelism
- **Data parallelism:** same operation on different pieces of data (e.g., 4 threads each summing a quarter of an array).
- **Task parallelism:** different operations on the same or different data.

**Amdahl's Law:** speed-up ≤ 1 / (S + (1 − S)/N), where S = serial fraction, N = number of cores.
Example: 25% serial, 4 cores → 1 / (0.25 + 0.75/4) = 1 / 0.4375 ≈ **2.29×** (not 4×).

## 4.7 User-Level vs Kernel-Level Threads
| | User-level threads (ULT) | Kernel-level threads (KLT) |
|--|---------------------------|----------------------------|
| Managed by | Thread library in user space | OS kernel |
| Kernel aware? | No (sees one process) | Yes |
| Creation/switch | Very fast | Slower |
| Blocking system call | **Blocks the entire process** | Only that thread blocks |
| Multi-core use | Cannot use multiple cores | Can |
| Examples | Green threads, old Java | Windows, Linux threads |

## 4.8 Multithreading Models
| Model | Mapping | Pros / Cons |
|-------|---------|-------------|
| **Many-to-One** | Many user threads → 1 kernel thread | Efficient, but one blocking call blocks all; no parallelism |
| **One-to-One** | Each user thread → 1 kernel thread | True concurrency; creating many threads is costly (Linux, Windows) |
| **Many-to-Many** | M user threads → N kernel threads (N ≤ M) | Flexible, but complex |
| **Two-level** | Many-to-many + allows binding a user thread to a kernel thread | Hybrid |

## 4.9 Thread Libraries
- **Pthreads** (POSIX): `pthread_create()`, `pthread_join()`.
- **Windows threads**.
- **Java threads** (`Thread` class, `Runnable`).

```c
pthread_t tid;
pthread_create(&tid, NULL, worker, NULL);  // start thread
pthread_join(tid, NULL);                   // wait for it
```

## 4.10 Threading Issues
- **fork() and exec()** semantics in multithreaded programs: does `fork` duplicate all threads or only the calling one?
- **Thread cancellation:** *asynchronous* (terminate immediately) vs *deferred* (target thread checks periodically; safer).
- **Signal handling:** which thread receives a signal?
- **Thread-local storage (TLS):** data private to each thread.
- **Thread pools:** create a fixed number of threads in advance and reuse them. *Analogy:* a taxi stand with ready drivers instead of hiring a new driver for each passenger.

## 4.11 Quick Revision Box
- Thread = lightweight process; shares code/data/heap/files, own stack + registers + PC.
- ULT: fast but one block = all block. KLT: true parallelism, slower.
- Models: Many-to-One, One-to-One, Many-to-Many.
- Amdahl's law limits speed-up by the serial portion.

---

# 5. CPU Scheduling

## 5.1 The Big Idea
When several processes are in the **ready queue**, the OS must choose **which one gets the CPU next**. The rule it uses is the **scheduling algorithm**.

### Analogy: A single doctor and many patients
The doctor (CPU) can see only one patient at a time. Who goes first? The one who came first? The one with the shortest problem? The most critical? Each rule is a different algorithm.

## 5.2 CPU-I/O Burst Cycle
A process alternates between **CPU burst** (computing) and **I/O burst** (waiting for I/O). Scheduling matters most at the CPU bursts.

## 5.3 Preemptive vs Non-Preemptive
- **Non-preemptive:** once the CPU is given, the process keeps it until it finishes or blocks. *A speaker who won't stop until finished.*
- **Preemptive:** the OS can take the CPU away (timer, higher priority arrival). *A moderator who cuts you off when time is up.*

Scheduling decisions occur when a process: (1) switches Running → Waiting, (2) Running → Ready, (3) Waiting → Ready, (4) terminates. Cases 1 and 4 are non-preemptive; 2 and 3 can be preemptive.

## 5.4 Important Terms
| Term | Meaning |
|------|---------|
| **Arrival Time (AT)** | When the process enters the ready queue |
| **Burst Time (BT)** | CPU time needed |
| **Completion Time (CT)** | When the process finishes |
| **Turnaround Time (TAT)** | CT − AT (total time in system) |
| **Waiting Time (WT)** | TAT − BT (time spent waiting in ready queue) |
| **Response Time (RT)** | First time on CPU − AT |

## 5.5 Scheduling Criteria
Maximise: **CPU utilisation, throughput** (jobs/unit time).
Minimise: **turnaround time, waiting time, response time**.

## 5.6 Scheduling Algorithms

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

### (b) SJF: Shortest Job First
- Picks the process with the smallest next CPU burst.
- **Provably gives the minimum average waiting time.**
- Problem: you can't truly know the next burst (it is *predicted* using exponential averaging: τₙ₊₁ = α·tₙ + (1 − α)·τₙ). Long jobs may **starve**.
- *Analogy:* Express checkout lane at a supermarket.

On the example above (all arrive at 0): order P2, P3, P1 → average WT = **3 ms**.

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

### (d) Priority Scheduling
- Each process has a priority (smaller number = higher priority in most books, but *read the question*).
- Can be preemptive or non-preemptive.
- **Problem: starvation** of low-priority processes.
- **Solution: aging** → gradually increase the priority of waiting processes. *Analogy:* a patient who has waited for hours gets moved up the queue.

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

### (f) Multilevel Queue Scheduling
Ready queue split into separate queues (e.g., foreground/interactive with RR, background/batch with FCFS). A process **permanently** belongs to one queue. Scheduling **between** queues is by fixed priority or time slice.

### (g) Multilevel Feedback Queue (MLFQ)
Like multilevel queue, but processes **can move between queues**. Uses too much CPU → moved down; waits too long → moved up (aging). Most flexible and complex; basis of real OS schedulers.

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

## 5.8 Other Topics
- **Multiprocessor scheduling:** asymmetric (one master CPU) vs symmetric (SMP, each CPU self-schedules). **Processor affinity** keeps a process on the same CPU (to reuse cache). **Load balancing** (push/pull migration) spreads work.
- **Real-time scheduling:** **Rate Monotonic** (static priority; shorter period → higher priority) and **Earliest Deadline First (EDF)** (dynamic priority).

## 5.9 Quick Formulas
- TAT = CT − AT
- WT = TAT − BT
- RT = First CPU − AT
- CPU utilisation = (busy time / total time) × 100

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

## 5.11 Quick Revision Box
- SJF/SRTF = minimum average waiting time.
- RR = fair, depends on quantum.
- Priority → starvation → fix by aging.
- FCFS → convoy effect.

---

# 6. Synchronisation and Semaphores

## 6.1 The Problem: Race Condition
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

## 6.2 Critical Section Problem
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

## 6.3 Software Solution: Peterson's Algorithm (2 processes)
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

## 6.4 Hardware Support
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

## 6.5 Mutex Locks
A **mutex** (mutual exclusion lock) has two operations: `acquire()` and `release()`.
*Analogy: the key to a toilet.* Only the one who took the lock can release it.

## 6.6 Semaphores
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

### Using semaphores
- **Mutual exclusion:** `mutex = 1`; `wait(mutex); CS; signal(mutex);`
- **Ordering (S2 must run after S1):** `sync = 0`; P1: `S1; signal(sync);` P2: `wait(sync); S2;`

### Dangers
- **Deadlock:** two processes waiting for semaphores held by each other. (e.g., P0: `wait(S); wait(Q);` P1: `wait(Q); wait(S);`)
- **Starvation:** LIFO waiting queue could starve some process.
- **Priority inversion:** a high-priority process waits for a lock held by a low-priority one, which is preempted by a medium-priority process. Solution: **priority inheritance**.
- Wrong order (`signal` before `wait`) breaks mutual exclusion.

## 6.7 Classic Synchronisation Problems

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

### (b) Readers-Writers Problem
Many readers may read at once; a writer needs exclusive access.
*Analogy: a library notice board. Many people can read it together, but when someone is rewriting it, nobody else should read or write.*
- **First readers-writers:** readers get priority → writers may starve.
- **Second:** writers get priority → readers may starve.
Uses `rw_mutex = 1`, `mutex = 1`, and `read_count`.

### (c) Dining Philosophers
5 philosophers sit around a table with 5 chopsticks (one between each pair). To eat, a philosopher needs **both** adjacent chopsticks.
- If everyone picks up the left chopstick first → **deadlock** (circular wait).
- Fixes: allow at most 4 to sit, pick both chopsticks only if both are available (inside a critical section), or asymmetric rule (odd philosophers pick left first, even pick right first).

## 6.8 Monitors
A **monitor** is a high-level construct (a class/module) where **only one process can be active inside at a time** automatically. It has **condition variables** with `wait()` and `signal()`.
*Analogy: a room with a single door and a lock. The language/runtime handles locking for you.* Java's `synchronized` keyword is a monitor.

## 6.9 Quick Revision Box
- Race condition → need synchronisation.
- CS requirements: Mutual Exclusion, Progress, Bounded Waiting.
- Semaphore: `wait` (P, down, decrement) / `signal` (V, up, increment).
- Binary = mutex; Counting = N resources.
- Classic problems: Producer-Consumer, Readers-Writers, Dining Philosophers.

---

# 7. Memory Management and Paging

## 7.1 Why Manage Memory?
Memory (RAM) is limited and shared by many processes. The OS must: **allocate, protect, track and reuse** it.

### Analogy: Hotel rooms
RAM = hotel; processes = guests; OS = reception, which assigns rooms, ensures guests don't enter other rooms, and tracks free rooms.

## 7.2 Basic Concepts
- **Logical (virtual) address:** generated by the CPU; what the program sees.
- **Physical address:** the real location in RAM.
- **MMU (Memory Management Unit):** hardware that converts logical → physical.
- **Base and limit registers:** simple protection. Process can access addresses from `base` to `base + limit`. Out-of-range → trap.
- **Relocation register:** value added to every logical address to produce the physical address.

**Address binding** can happen at: compile time (absolute code), load time (relocatable), or **execution time** (needs MMU; used by modern OS).

**Dynamic loading:** load a routine only when called. **Dynamic linking:** link libraries (DLLs) at run time. **Swapping:** temporarily move a process out to disk (backing store) and bring it back.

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

### Fragmentation
| Internal | External |
|----------|----------|
| Wasted space **inside** an allocated block | Wasted free space **between** blocks (total free is enough but not contiguous) |
| Fixed partitions, paging (last page) | Variable partitions, segmentation |

*Analogy:* Internal = you rent a 3-bedroom flat for 2 people. External = a parking lot with many small gaps between cars; a bus can't park even though total free space is enough.

Fixes: **Compaction** (shuffle blocks together, costly), or **non-contiguous allocation (paging, segmentation)**.

**50-percent rule:** with first fit, for every N blocks allocated, about 0.5N blocks are lost to fragmentation.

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

### Worked example 1
Page size = 4 KB (4096). Logical address = 20000.
- Page number = 20000 / 4096 = **4** (4 × 4096 = 16384)
- Offset = 20000 − 16384 = **3616**.
If page 4 is stored in frame 9: physical = 9 × 4096 + 3616 = **40480**.

### Worked example 2
Logical address space = 32 bits, page size = 4 KB, so offset = 12 bits, page number = 20 bits → number of page table entries = 2²⁰ ≈ 1 million. If each entry is 4 bytes → page table = **4 MB per process**.

### Internal fragmentation in paging
Only the **last page** of a process may be partly empty. Average waste ≈ half a page per process.
Smaller pages → less internal fragmentation but larger page tables. (Optimal page size ≈ √(2·s·e), where s = average process size, e = entry size.)

### Page table entry (PTE) contents
Frame number, **valid/invalid bit**, **protection bits** (read/write/execute), **dirty bit** (modified?), **reference bit** (used recently?).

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

## 7.6 Page Table Structures (for large address spaces)
1. **Hierarchical (multi-level) paging:** page the page table itself. A 2-level table splits the page number into outer and inner parts. *Like a book's index: chapter list → section list.* Saves memory because unused parts need no tables.
2. **Hashed page tables:** page number hashed to find the entry (used for large address spaces).
3. **Inverted page table:** **one entry per physical frame** (not per page) containing (process id, page number). Saves memory, but search is slow (use hash + TLB).

## 7.7 Shared Pages
Read-only code (like a text editor's code or `libc`) can be shared by many processes via the same frames. Each process keeps its own private data pages. *Analogy: one textbook in the library used by many students, each with their own notebooks.*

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

## 7.9 Quick Revision Box
- Logical vs physical address; MMU does the mapping.
- Contiguous: First/Best/Worst fit; internal & external fragmentation; compaction.
- Paging: pages ↔ frames, page table, no external fragmentation.
- Address = (page number, offset); physical = frame × size + offset.
- TLB reduces the cost of translation. EMAT formula.
- Multi-level, hashed, inverted page tables.

---

# 8. Virtual Memory and Page Replacement

## 8.1 The Big Idea
**Virtual memory** lets a program run even if it is **bigger than physical RAM**, by keeping only the **needed parts** in memory and the rest on disk.

### Analogy: Your study desk and bookshelf
Your desk (RAM) is small. You keep only the books you're using right now on the desk; the rest stay on the shelf (disk). When you need a different book you swap it in. You can "work with" a huge library even with a small desk.

### Benefits
- Programs can be larger than RAM.
- More processes fit in memory → higher CPU utilisation.
- Less I/O to load/swap whole programs.
- Easy sharing of pages/libraries.

## 8.2 Demand Paging
Pages are loaded **only when needed** (lazy loading). (Like a *lazy swapper*, or "pager".)

Each page-table entry has a **valid/invalid bit**: valid = page is in memory; invalid = not in memory (or illegal address).

### Page Fault: Step by Step
When a process touches a page that is **not in memory**:
1. CPU traps to the OS (page-fault exception).
2. OS checks if the access is legal (if illegal → terminate process).
3. OS finds a **free frame** (or picks a victim if none).
4. OS schedules a disk read to bring the page into that frame.
5. Page table is updated (valid bit = 1, frame number set).
6. The **instruction is restarted**.

*Pure demand paging:* start a process with **no pages** in memory; every first access faults.

### Effective Access Time with page faults
EAT = (1 − p) × t_mem + p × t_page-fault
where p = page-fault rate (0 ≤ p ≤ 1).

**Example:** memory access = 200 ns, page-fault service time = 8 ms = 8,000,000 ns.
EAT = (1 − p)·200 + p·8,000,000 = 200 + 7,999,800·p.
If p = 1/1000 → EAT ≈ 200 + 8000 = **8200 ns** (slowdown by 41×!). To keep slowdown under 10% (EAT ≤ 220), p must be < 0.0000025 (≈ 1 fault in 400,000 accesses).
**Lesson:** page faults must be very rare.

## 8.3 Copy-on-Write (COW)
After `fork()`, parent and child **share the same pages** (read-only). Only when one **writes** to a page does the OS make a private copy. Saves time and memory.
*Analogy: two people share a printed document; only when one wants to scribble on it do they photocopy it.*

## 8.4 Page Replacement
When there's **no free frame**, the OS must pick a **victim page** to evict.

**Procedure:**
1. Find the page on disk.
2. Find a free frame. If none: choose victim using an algorithm. If the victim is **dirty** (modified), write it to disk first (the **dirty/modify bit** avoids writing clean pages).
3. Read the needed page into the frame; update tables.
4. Restart the instruction.

Goal: **minimise the number of page faults**. Evaluated on a **reference string** (sequence of page numbers accessed).

### (a) FIFO: First-In, First-Out
Replace the page that has been in memory the longest. Simple, but may evict a heavily used page.
*Analogy: first student in the classroom is first asked to leave, even if he's the most important.*

### (b) Optimal (OPT / MIN)
Replace the page that **will not be used for the longest time in the future**. Gives the **minimum page faults** but is **impossible to implement** (needs future knowledge). Used as a benchmark.

### (c) LRU: Least Recently Used
Replace the page **not used for the longest time in the past**. Based on the idea that the recent past predicts the near future. Good performance. Needs hardware support (counters or a stack).
*Analogy: clearing the oldest unused apps from your phone's recent list.*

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

### Belady's Anomaly
For FIFO, **adding more frames can increase** page faults!
Reference string **1 2 3 4 1 2 5 1 2 3 4 5**:
- 3 frames → **9** faults
- 4 frames → **10** faults
LRU and OPT are **stack algorithms** and never show Belady's anomaly.

### (d) LRU Approximations
True LRU is expensive, so OS uses approximations:
- **Reference bit:** set to 1 when a page is used; periodically cleared.
- **Additional-reference-bits:** keep a history byte per page.
- **Second-Chance / Clock algorithm:** FIFO circular queue; if reference bit = 1, clear it and give the page a second chance (move on); if 0, replace it. *Like a clock hand sweeping around.*
- **Enhanced second chance:** uses (reference, modify) pairs; prefer (0,0) pages.

### (e) Counting-Based
- **LFU** (Least Frequently Used), **MFU** (Most Frequently Used). Rarely used.

## 8.5 Frame Allocation
- **Equal allocation:** same frames per process.
- **Proportional allocation:** more frames to larger processes: aᵢ = (sᵢ / S) × m.
- **Priority allocation.**
- **Global replacement:** victim chosen from *any* process (better throughput; one process can steal from another).
- **Local replacement:** victim chosen only from the process's own frames (more predictable).

## 8.6 Thrashing
**Thrashing** = a process (or the whole system) spends **more time paging than executing**.
CPU utilisation drops → OS thinks "load is low" → admits more processes → even fewer frames each → **more** page faults → utilisation drops further (vicious cycle).

*Analogy: a student with a tiny desk constantly fetching books from the shelf and never actually reading.*

### Cause
Total memory needed by the **active pages (locality)** of all processes exceeds physical memory.

### Solutions
- **Working-Set Model:** the working set WS(t, Δ) = set of pages referenced in the most recent Δ references. The OS gives each process enough frames for its working set; if total demand > available frames, suspend a process.
- **Page-Fault Frequency (PFF):** set upper and lower fault-rate limits. Too high → give more frames; too low → take frames away.
- Reduce degree of multiprogramming; use local replacement.

**Locality of reference:** programs tend to use a small group of pages together for a time (loops, functions). Demand paging works *because* of locality.

## 8.7 Other Concepts
- **Page size trade-off:** small pages → less internal fragmentation, larger page tables, more faults/IO; large pages → opposite.
- **Prepaging:** bring pages in before needed.
- **TLB reach** = (number of TLB entries) × (page size).
- **Memory-mapped files:** map a file into the address space.

## 8.8 Quick Revision Box
- Virtual memory = illusion of big memory using disk.
- Page fault steps; EAT = (1−p)·t_mem + p·t_fault.
- FIFO (Belady's anomaly), OPT (best, impossible), LRU (good, costly), Clock (approximation).
- Thrashing = too much paging; fix with working set / PFF.
- Copy-on-write shares pages until written.

---

# 9. File Systems

## 9.1 The Big Idea
The **file system** is how the OS organises, stores, names, finds, and protects data on **secondary storage** (disk, SSD).

### Analogy: A library
- **File** = a book. **Directory** = a shelf/section. **File system** = the librarian's complete catalogue and arrangement system.

## 9.2 File Concept
A **file** is a named collection of related information stored on secondary storage.

### File attributes (metadata)
Name, identifier, type, location, size, protection (permissions), time/date (created, modified, accessed), owner.

### File operations
Create, open, read, write, seek (reposition), delete, truncate, close.
The OS keeps an **open-file table** (system-wide and per-process) with a file pointer, open count, and disk location.

### File types and extensions
`.exe`, `.txt`, `.jpg`, `.c`... A file may be **text, binary, or executable**.

### File structure
Stream of bytes (UNIX), records, or complex structures.

## 9.3 File Access Methods
| Method | How | Analogy |
|--------|-----|---------|
| **Sequential** | Read in order, one record after another | Watching a cassette tape / video from start |
| **Direct (random)** | Jump to any block directly (`read n`) | Jumping to any song on a CD or Spotify |
| **Indexed** | An index maps keys to positions, then use direct access | Book index |

## 9.4 Directory Structure
A directory is a table of file entries (name → file info).

| Structure | Description | Problem |
|-----------|-------------|---------|
| **Single-level** | All files in one directory | Naming conflicts, no grouping |
| **Two-level** | One directory per user | No sharing, no subdirs |
| **Tree-structured** | Directories inside directories; has root; absolute and relative paths | Standard in modern OS |
| **Acyclic-graph** | Allows sharing (links) without cycles | Need to manage links, deletion |
| **General graph** | Allows cycles | Needs garbage collection |

- **Absolute path:** from root (`/home/ali/notes.txt`, `C:\Users\Ali\notes.txt`).
- **Relative path:** from the current directory (`../notes.txt`).
- **Hard link:** another directory entry pointing to the **same file (inode)**. File deleted only when link count becomes 0.
- **Soft (symbolic) link:** a small file containing the **path** to the target (like a Windows shortcut). It breaks if the target is deleted.

## 9.5 File-System Mounting
Attaching a file system to the directory tree at a **mount point** (e.g., plugging a USB drive and it appears as `/media/usb` or `E:`).

## 9.6 File Sharing and Protection
### UNIX permissions
Three classes: **owner (u), group (g), others (o)**; three rights: **read (r=4), write (w=2), execute (x=1)**.
`rwxr-xr--` = 754: owner can read/write/execute, group can read/execute, others can read only.
`chmod 755 file` sets permissions. Other methods: ACLs (access control lists), passwords.

## 9.7 File-System Implementation

### Layers (top to bottom)
Application programs → Logical file system → File-organisation module → Basic file system → I/O control (device drivers) → Devices.

### On-disk structures
- **Boot control block:** info to boot an OS from the volume.
- **Volume control block (superblock):** number of blocks, block size, free-block count, etc.
- **Directory structure:** file names and pointers.
- **File Control Block (FCB) / inode (in UNIX):** per-file metadata (permissions, size, dates, pointers to data blocks).

### In-memory structures
Mount table, open-file tables, directory cache, buffers.

## 9.8 Allocation Methods (how file blocks are placed on disk)

### (a) Contiguous Allocation
Each file occupies a **set of consecutive blocks**. Directory stores start block and length.
- ✔ Fast, supports sequential and direct access easily.
- ✘ External fragmentation; hard for files to grow; need to know file size in advance.
- *Analogy: reserving seats A1–A5 together for a family at the cinema.*

### (b) Linked Allocation
Each block holds a **pointer to the next block**. Directory stores first (and last) block.
- ✔ No external fragmentation; files can grow easily.
- ✘ No efficient direct access (must follow chain); pointers take space; if a pointer is lost/damaged the rest of the file is lost.
- *Analogy: a treasure hunt where each clue tells you where the next clue is.*
- **FAT (File Allocation Table):** a variation where the linked-list pointers are kept in a **table at the start of the disk**. Faster direct access (follow the table, cached in memory).

### (c) Indexed Allocation
Each file has an **index block** holding pointers to all its data blocks.
- ✔ Supports direct access, no external fragmentation.
- ✘ Index block overhead (wasted for tiny files); big files need multiple index blocks (linked, multilevel, or combined).
- *Analogy: a book's table of contents listing exactly which page each chapter starts on.*

### UNIX inode (combined scheme)
An inode has e.g. **12 direct pointers**, 1 **single indirect**, 1 **double indirect**, 1 **triple indirect**.
**Calculation:** block size = 4 KB, pointer = 4 bytes → one index block holds 4096/4 = **1024 pointers**.
- Direct: 12 × 4 KB = **48 KB**
- Single indirect: 1024 × 4 KB = **4 MB**
- Double indirect: 1024² × 4 KB = **4 GB**
- Triple indirect: 1024³ × 4 KB = **4 TB**
Small files are accessed quickly with direct pointers; huge files are possible via indirect ones.

## 9.9 Free-Space Management
| Method | Description |
|--------|-------------|
| **Bit vector (bitmap)** | One bit per block (1 = free, 0 = allocated, or vice versa). Easy to find contiguous space; bitmap takes memory |
| **Linked list** | Free blocks linked together. No waste, but slow to traverse |
| **Grouping** | First free block stores addresses of n free blocks |
| **Counting** | Store (first free block, count of consecutive free blocks) |

Bitmap size = disk size / block size (bits). Example: 1 TB disk, 4 KB blocks → 2²⁸ blocks → 2²⁸ bits = 32 MB.

## 9.10 Efficiency, Performance, Recovery
- **Caching / buffer cache / page cache:** keep recently used blocks in memory.
- **Read-ahead:** prefetch next blocks for sequential access.
- **Consistency checking:** `fsck` (UNIX), `chkdsk` (Windows) repairs inconsistencies after a crash.
- **Journaling (log-structured) file systems:** changes are first written to a **log (journal)**, then applied. After a crash, replay the log. Used by NTFS, ext3/ext4. *Analogy: writing a note "I'm about to move the furniture" before doing it, so if interrupted you know what to finish.*
- **Backup and restore:** full, incremental.

## 9.11 Popular File Systems
| File system | Used by |
|-------------|---------|
| FAT32 / exFAT | USB sticks, memory cards (FAT32 max file 4 GB) |
| NTFS | Windows (journaling, permissions, compression, encryption) |
| ext4 | Linux |
| APFS / HFS+ | macOS |

## 9.12 Quick Revision Box
- File = named collection; attributes = metadata; inode/FCB holds metadata.
- Access: sequential, direct, indexed.
- Directories: single, two-level, tree, acyclic graph, general graph.
- Allocation: contiguous (fast, fragmentation), linked (no direct access), indexed (index block).
- Free space: bitmap, linked list, grouping, counting.
- Journaling protects against crashes.

---

# 10. Disk Scheduling

## 10.1 Disk Structure Basics
A hard disk has **platters** with surfaces divided into **tracks** (circles), each track divided into **sectors**. The same track on all platters forms a **cylinder**. A **read/write head** on an **arm** moves across the platter.

### Analogy: A vinyl record player
Arm = tonearm; tracks = grooves; the record spinning = platter rotation.

## 10.2 Disk Access Time
**Access time = Seek time + Rotational latency + Transfer time**
- **Seek time:** time to move the head to the correct track/cylinder (the **biggest** part).
- **Rotational latency:** time for the correct sector to rotate under the head. Average = half a rotation. For 7200 RPM: one rotation = 60/7200 = 8.33 ms → average ≈ **4.17 ms**.
- **Transfer time:** time to actually read/write data = data size / transfer rate.

**Goal of disk scheduling: minimise seek time** (total head movement), improve throughput.
Disk bandwidth = total bytes transferred / total time.

*(SSDs have no moving parts, so these algorithms matter mainly for hard disks.)*

## 10.3 Disk Scheduling Algorithms
Example used for all: **request queue (cylinders): 98, 183, 37, 122, 14, 124, 65, 67**; head starts at **53**; disk has cylinders **0–199**.

### (a) FCFS: First-Come, First-Served
Serve in arrival order. Fair, but lots of wild head movement.
53 → 98 → 183 → 37 → 122 → 14 → 124 → 65 → 67
Movement: 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = **640 cylinders**.

### (b) SSTF: Shortest Seek Time First
Pick the request **closest** to the current head position. Like SJF; can cause **starvation** of far requests.
53 → 65 → 67 → 37 → 14 → 98 → 122 → 124 → 183
Movement: 12 + 2 + 30 + 23 + 84 + 24 + 2 + 59 = **236 cylinders**.

### (c) SCAN (Elevator Algorithm)
Head moves in **one direction to the end of the disk**, serving requests on the way, then reverses. Like an elevator going all the way up then all the way down.
Suppose head is moving **toward 0** first:
53 → 37 → 14 → **0** → 65 → 67 → 98 → 122 → 124 → 183
Movement: 16 + 23 + 14 + 65 + 2 + 31 + 24 + 2 + 59 = **236 cylinders**.
(If it moved *toward 199* first: 53→…→183→199 then back to 37, 14: 146 + 185 = **331** cylinders.)

### (d) C-SCAN (Circular SCAN)
Moves in **one direction only**; on reaching the end, **jumps back to the start** (without serving on the return) and continues. Gives **more uniform waiting time**.
Head moving toward 199: 53 → 65 → 67 → 98 → 122 → 124 → 183 → **199** → (jump to **0**) → 14 → 37
Movement (counting the return jump): 146 + 199 + 37 = **382 cylinders**. (Some books exclude the return jump; follow your textbook's convention.)

### (e) LOOK
Like SCAN, but the head goes **only as far as the last request** in that direction, then reverses (doesn't go to the disk end).
Toward 0 first: 53 → 37 → 14 → 65 → 67 → 98 → 122 → 124 → 183
Movement: 16 + 23 + 51 + 2 + 31 + 24 + 2 + 59 = **208 cylinders**.

### (f) C-LOOK
Like C-SCAN but goes only to the last request, then jumps to the **first request at the other end**.
Toward higher: 53 → 65 → 67 → 98 → 122 → 124 → 183 → (jump to 14) → 37
Movement: 130 + 169 + 23 = **322 cylinders** (counting the jump).

### Summary Table for the Example
| Algorithm | Total head movement | Note |
|-----------|---------------------|------|
| FCFS | 640 | Fair, inefficient |
| SSTF | 236 | Good, starvation possible |
| SCAN (toward 0 first) | 236 | No starvation |
| LOOK (toward 0 first) | 208 | Better than SCAN |
| C-SCAN (counting jump) | 382 | Uniform wait |
| C-LOOK (counting jump) | 322 | Efficient and uniform |

## 10.4 Choosing an Algorithm
- Heavy load → SCAN / C-SCAN (no starvation; good performance).
- SSTF is common as a default and easy to justify.
- Real systems also consider file allocation method (contiguous files → little head movement), rotational delays, and the OS may leave the scheduling to disk controller (e.g., NCQ).

## 10.5 Disk Management
- **Low-level (physical) formatting:** divide the disk into sectors with headers/ECC.
- **Partitioning:** split disk into one or more partitions.
- **Logical formatting:** create a file system.
- **Boot block / MBR:** holds the bootstrap loader.
- **Bad blocks:** handled by sector sparing or slipping.
- **Swap-space management:** space on disk used as virtual memory.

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

## 10.7 Quick Revision Box
- Access time = seek + rotational latency + transfer.
- FCFS (fair, slow), SSTF (greedy, starvation), SCAN (elevator), C-SCAN (circular), LOOK/C-LOOK (don't go to the end unnecessarily).
- Goal: minimise seek time.

---

# 11. Protection and Virtual Machines

## 11.1 Protection vs Security
| Protection | Security |
|------------|----------|
| **Internal** control: which *processes/users* can access which *resources* | **External** defence: authenticating users and defending against attackers and malware |
| Mechanism enforced by the OS | Includes authentication, encryption, firewalls |

*Analogy: Protection = room keys inside a hotel (guests can only open their own rooms). Security = the hotel front-door guard checking who enters the building.*

## 11.2 Goals and Principles of Protection
- **Principle of Least Privilege:** programs, users, and systems should get **only the minimum privileges** needed. *Example: a janitor gets keys to the rooms to be cleaned, not the bank vault.*
- **Separation of mechanism and policy.**
- **Need-to-know principle.**

## 11.3 Domain of Protection
A **domain** = a set of **access rights** (object + operations allowed). A process runs in a protection domain.
- A domain can be a **user**, a **process**, or a **procedure**.
- **UNIX:** domain = user ID; **setuid** bit lets a program run with the owner's rights temporarily (e.g., `passwd` command can change the password file).
- **Rings of protection (MULTICS, x86):** ring 0 = kernel (most privileged) → outer rings = less privileged.

## 11.4 Access Matrix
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

## 11.5 Security Threats (Overview)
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

## 11.6 Defences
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

## 11.7 Virtual Machines (VMs)
A **virtual machine** is a **software-emulated computer** that runs its own OS as if it were on real hardware. Many VMs can share one physical machine.

### Analogy: A big building divided into independent flats
One building (physical hardware) is divided into many flats (VMs). Each flat has its own door, kitchen and furniture (own OS and apps). Residents can't see into each other's flats, and one flat's fire doesn't (normally) burn the others.

### Key terms
- **Host:** the physical machine and its OS.
- **Guest:** the OS running inside a VM.
- **Hypervisor / Virtual Machine Monitor (VMM):** the software that creates and manages VMs and gives each a virtual CPU, memory, disk, network.

### Types of hypervisors
| Type | Runs on | Examples | Use |
|------|---------|----------|-----|
| **Type 1 (bare-metal)** | Directly on hardware | VMware ESXi, Microsoft Hyper-V, Xen, KVM | Data centres and servers (fast, efficient) |
| **Type 2 (hosted)** | On top of a host OS (as an application) | VirtualBox, VMware Workstation | Desktop use, learning, testing |

### Virtualization techniques
- **Full virtualization:** guest OS is unmodified; hypervisor fully emulates hardware (uses hardware support like Intel VT-x, AMD-V).
- **Paravirtualization:** guest OS is modified to *know* it is virtual and cooperates with the hypervisor (faster).
- **Hardware-assisted virtualization:** CPU features make virtualization efficient.
- **Emulation:** running software for a *different* CPU architecture (slow), e.g., an Android emulator on a PC.
- **Trap-and-emulate:** privileged guest instructions cause a trap to the hypervisor, which emulates them.
- Guests run in user mode, so the VMM uses a **virtual user mode / virtual kernel mode**.

### Benefits
- **Isolation/protection:** a crash or virus in one VM doesn't affect others (strong isolation).
- **Better hardware utilisation / server consolidation** (many servers on one machine, saving cost and power).
- **Snapshots and cloning:** save a VM state and restore it; easy backup.
- **Live migration:** move a running VM between physical hosts with little downtime.
- **Testing and development:** try different OSs safely.
- **Cloud computing foundation:** AWS EC2, Azure, Google Cloud rent VMs.

### Drawbacks
- Some performance overhead.
- A hypervisor bug or compromise can affect all VMs.
- Needs more resources (each VM has its own OS).

### VMs vs Containers
| Virtual machine | Container (Docker) |
|-----------------|--------------------|
| Virtualises **hardware**; each has a full guest OS | Virtualises the **OS**; containers share the host kernel |
| Heavy (GBs), minutes to start | Light (MBs), seconds to start |
| Stronger isolation | Lighter isolation |
*Analogy:* VM = separate flats each with its own kitchen and plumbing. Container = rooms in a shared flat with a common kitchen (kernel), each with its own bed and wardrobe.

### Java Virtual Machine (JVM)
A different kind of VM: it runs **bytecode** on any platform ("write once, run anywhere"). It is a process-level VM, not a full-OS VM.

## 11.8 Quick Revision Box
- Protection = internal access control; Security = defence against outside threats.
- Least privilege principle; domains; access matrix → ACL (by column) / capability list (by row).
- Threats: virus, worm, Trojan, ransomware, buffer overflow, DoS, phishing.
- VM = software computer; hypervisor Type 1 (bare-metal) / Type 2 (hosted); benefits: isolation, consolidation, snapshots.
- Container shares the host kernel; VM has its own OS.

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
