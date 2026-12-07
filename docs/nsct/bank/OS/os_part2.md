# EchoLens NSCT Prep: Core Bank OS, Part 2 (Wave 1)

**Course:** Operating Systems (OS)
**Wave:** 1
**Subtopics in this part:** 1. OS structure and system calls, 2. Processes, threads, IPC
**Seeding:** every item here is a bank item: `set_type = 'bank'`, `wave = 1`. Item headings match `^#### EL-I-OS-[0-9]{2}-[0-9]{4}$`. Upsert by `item_id`.

## Self-check

- **Items in this part:** 68 (subtopic 1: 37, subtopic 2: 31), ids EL-I-OS-01-0201 to EL-I-OS-02-0268 (numbers 0201 to 0268, no gaps).
- **Em dashes:** 0. **Banned phrases:** 0. **Code blocks over 15 lines:** 0. **Long keys (key more than 15% longer than the longest distractor):** 0. **Other style warnings:** 0.
- **Running totals per subtopic and level** (existing 80 B items plus new items written up to this part; the 50 v2 items are not counted, see Part 1):

| Subtopic | U | Ap | An | E | Total | Wave 1 plan | Whole bank target |
|---|---|---|---|---|---|---|---|
| 1 | 12 of 40 | 13 of 44 | 10 of 33 | 8 of 28 | 43 | 43 | 145 |
| 2 | 12 of 40 | 13 of 44 | 10 of 33 | 8 of 28 | 43 | 43 | 145 |
| 3 | 3 of 40 | 4 of 44 | 3 of 33 | 2 of 29 | 12 | 45 | 146 |
| 4 | 2 of 40 | 1 of 44 | 4 of 33 | 3 of 29 | 10 | 44 | 146 |
| 5 | 3 of 40 | 1 of 44 | 3 of 32 | 1 of 29 | 8 | 43 | 145 |
| 6 | 2 of 40 | 4 of 44 | 5 of 32 | 1 of 29 | 12 | 44 | 145 |
| 7 | 4 of 40 | 3 of 43 | 3 of 32 | 1 of 29 | 11 | 43 | 144 |
| 8 | 1 of 40 | 4 of 43 | 1 of 32 | 3 of 29 | 9 | 43 | 144 |
| All | 39 | 43 | 39 | 27 | 148 | 348 | 1,160 |

---

## Items

#### EL-I-OS-01-0201
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Privileged instructions
- **Level:** Understand
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** A student's C program on a university lab PC contains an inline instruction that halts the CPU. The program runs in user mode. What happens when the CPU reaches that instruction?

**A.** The CPU halts, and the whole lab PC stops working
**B.** The CPU traps to the OS, which usually ends the program
**C.** The CPU quietly runs the instruction more slowly
**D.** The CPU switches to kernel mode and runs it as asked

**Answer:** B

**Explanation:** Halting the CPU is a privileged instruction. In user mode the hardware refuses to run it and raises a trap, so control passes to the OS. The OS treats this as an illegal operation and normally terminates the program.

**Why the other options are wrong:**
- **A.** The mode check exists exactly to stop a user program from halting the machine.
- **C.** The CPU does not run privileged instructions in user mode at any speed.
- **D.** Only a trap or interrupt switches the mode, and the OS then decides what to do; it does not obey the program.

---

#### EL-I-OS-01-0202
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Library calls and system calls
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A fee receipt program written in C calls printf() to show a line on the screen. Which step actually enters the kernel?

**A.** The start of printf() inside the C library
**B.** The compiler when it first reads printf()
**C.** The write() system call that printf() makes
**D.** The linker when it adds the C library

**Answer:** C

**Explanation:** printf() is an ordinary library function that runs in user mode. It formats the text into a buffer and then calls the write() system call, which is the point where the CPU switches to kernel mode.

**Why the other options are wrong:**
- **A.** The library code runs in user mode like any other function in the program.
- **B.** Compiling happens before the program runs and never enters the kernel on its behalf.
- **D.** Linking also happens before run time; it only joins compiled code together.

---

#### EL-I-OS-01-0203
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Interrupt vector table
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** When a disk controller raises an interrupt, how does the CPU know which code to run to handle it?

**A.** It searches the ready queue for the disk driver process
**B.** It asks the running program which function to call next
**C.** It looks up the handler address in the interrupt vector table
**D.** It scans the page table for the disk driver's pages

**Answer:** C

**Explanation:** Each interrupt type has a number. The CPU uses that number as an index into the interrupt vector table, which holds the address of the matching handler, and jumps there in kernel mode.

**Why the other options are wrong:**
- **A.** Interrupt handlers are kernel code, not processes waiting in the ready queue.
- **B.** The running program has no say in how interrupts are handled.
- **D.** The page table maps memory pages to frames; it does not list handlers.

---

#### EL-I-OS-01-0204
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Traps and exceptions
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A marks averaging program divides by a count that turns out to be zero. In OS terms, what kind of event is this?

**A.** A trap raised by the CPU and handled by the kernel
**B.** A hardware interrupt raised by an input device
**C.** A system call that the program asked for on purpose
**D.** A context switch started by the timer interrupt

**Answer:** A

**Explanation:** An error inside the running instruction, such as division by zero, makes the CPU raise an exception, also called a trap. Control passes to the kernel, which usually signals or ends the program.

**Why the other options are wrong:**
- **B.** Hardware interrupts come from devices such as disks or keyboards, not from the running instruction.
- **C.** A system call is a deliberate request; the division error was not requested.
- **D.** The timer is not involved; the error happens at the faulting instruction itself.

---

#### EL-I-OS-01-0205
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Policy and mechanism
- **Level:** Understand
- **GA:** GA2
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** In an OS, the hardware timer that stops a running process is a mechanism, while the rule for how long each process may run is a policy. Why do designers keep these two separate?

**A.** The rules can change without rewriting the underlying tools
**B.** It lets the kernel use much less memory than before
**C.** It allows user programs to change the timer hardware
**D.** It makes sure policies always run in user mode only

**Answer:** A

**Explanation:** Separating policy from mechanism means one mechanism, such as the timer, can support many policies. Administrators can change time slices or priorities without changing the kernel code that does the switching.

**Why the other options are wrong:**
- **B.** Memory saving is not the purpose of the separation.
- **C.** User programs still cannot program the timer; that stays privileged.
- **D.** Where the policy code runs is a separate design question.

---

#### EL-I-OS-01-0206
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Layered OS design
- **Level:** Understand
- **GA:** GA2
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A teaching kernel is built in layers, where each layer uses only the services of the layer below it. What is the main advantage of this design?

**A.** Every request becomes faster because it crosses more layers
**B.** Programs no longer need system calls to reach the hardware
**C.** Device drivers can safely run inside any layer they like
**D.** Each layer can be tested on top of already verified layers

**Answer:** D

**Explanation:** Layering lets developers verify the lowest layer first, then build and test each higher layer on top of it. A bug found while testing a layer must be in that layer. The cost is that requests pass through several layers, which can slow them down.

**Why the other options are wrong:**
- **A.** Passing through more layers usually adds overhead rather than speed.
- **B.** Programs still use system calls; layering only organises the kernel inside.
- **C.** The whole point is that each piece sits at a fixed, well defined level.

---

#### EL-I-OS-01-0207
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Multiprogramming
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A university computing centre keeps several jobs in memory at once. When one job waits for the disk, the CPU switches to another job. What is the main goal of this multiprogramming?

**A.** To keep the CPU busy while one job waits for input or output
**B.** To let a single job use several CPUs at the same moment
**C.** To give every user a private copy of the whole OS
**D.** To make each individual job finish faster on its own

**Answer:** A

**Explanation:** Without multiprogramming, the CPU sits idle whenever the only job in memory waits for a device. Keeping several jobs ready means there is usually another one to run, which raises CPU utilisation.

**Why the other options are wrong:**
- **B.** Using several CPUs for one job is parallel processing, a different idea.
- **C.** All jobs share one OS; they do not get private copies.
- **D.** Each job may even take slightly longer, because it shares the CPU; overall throughput is what improves.

---

#### EL-I-OS-01-0208
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Direct memory access
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A video editor reads a large 4,000 byte block from disk. The system has a DMA controller. What does the DMA controller do in this transfer?

**A.** It makes the CPU copy each byte itself, but at a faster rate
**B.** It copies the block into memory and interrupts the CPU once at the end
**C.** It lets the user program talk to the disk without the OS at all
**D.** It replaces interrupts with the CPU checking the disk constantly

**Answer:** B

**Explanation:** With DMA, the CPU sets up the transfer and then does other work. The DMA controller moves the whole block between the device and memory, and raises one interrupt when the transfer is complete.

**Why the other options are wrong:**
- **A.** Copying byte by byte through the CPU is programmed input and output, which DMA avoids.
- **C.** The OS still starts and controls the transfer; user programs do not get direct device access.
- **D.** Constant checking is polling, the opposite of what DMA is for.

---

#### EL-I-OS-01-0209
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Soft real time systems
- **Level:** Understand
- **GA:** GA2
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A video calling app on a mobile phone should show frames on time, but an occasional late frame is acceptable and causes no harm. What kind of system is this?

**A.** A soft real time system
**B.** A hard real time system
**C.** A batch processing system
**D.** A distributed batch system

**Answer:** A

**Explanation:** In a soft real time system, missing a deadline lowers quality but is tolerated. A hard real time system treats any missed deadline as a failure, as in a pacemaker or a car's brakes.

**Why the other options are wrong:**
- **B.** Hard real time systems cannot tolerate missed deadlines at all.
- **C.** Batch systems run jobs later in groups and have no frame deadlines.
- **D.** Running on several machines does not describe the timing requirement.

---

#### EL-I-OS-01-0210
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Identifying system calls
- **Level:** Apply
- **GA:** GA2
- **Competency:** Code reading and debugging
- **Difficulty:** Easy

**Question:** Which line of this Python program causes the CPU to switch into kernel mode?

```python
marks = [72, 85, 64, 90]
squares = [m * m for m in marks]
total = sum(squares)
log = open("result.log", "a")
count = len(marks)
```

**A.** squares = [m * m for m in marks]
**B.** log = open("result.log", "a")
**C.** total = sum(squares)
**D.** count = len(marks)

**Answer:** B

**Explanation:** Opening a file needs the OS to find the file on disk and set up an open file entry, so open() makes a system call and the CPU enters kernel mode. The other lines only compute on data already in the program's memory.

**Why the other options are wrong:**
- **A.** Building a list of squares is pure computation in user mode.
- **C.** Adding numbers in a list is pure computation in user mode.
- **D.** len() reads a value the list already stores, with no OS help.

---

#### EL-I-OS-01-0211
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Counting system calls
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A report exporter writes a 1 MB file. It collects data in a 10,000 byte buffer and makes one write() system call each time the buffer fills. Using 1 MB = 10⁶ bytes, how many write() calls does it make?

**A.** 10,000
**B.** 1,000
**C.** 100
**D.** 10

**Answer:** C

**Explanation:** Number of calls = file size ÷ buffer size = 10⁶ ÷ 10⁴ = 100.

**Why the other options are wrong:**
- **A.** 10,000 is the buffer size, not the number of calls.
- **B.** 1,000 would need a 1,000 byte buffer.
- **D.** 10 would need a 100,000 byte buffer.

---

#### EL-I-OS-01-0212
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** System call overhead
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Each system call on a server costs about 5 µs of mode switching overhead. A logger writes 10⁶ bytes one byte per write() call. After a fix, it writes 1,000 bytes per call. About how much overhead time does the fix save?

**A.** About 5 milliseconds
**B.** About 0.5 seconds
**C.** About 50 seconds
**D.** About 5 seconds

**Answer:** D

**Explanation:** Before: 10⁶ calls × 5 µs = 5 × 10⁶ µs = 5 s. After: 10⁶ ÷ 1,000 = 1,000 calls × 5 µs = 5,000 µs = 5 ms. Saving = 5 s − 0.005 s, which is about 5 seconds.

**Why the other options are wrong:**
- **A.** 5 ms is the overhead left after the fix, not the saving.
- **B.** This is off by a factor of 10; recheck 10⁶ × 5 µs.
- **C.** This multiplies by 50 µs instead of 5 µs.

---

#### EL-I-OS-01-0213
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Polling overhead
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A ticket kiosk polls its keypad 100 times per second. Each poll takes 50 µs of CPU time. What share of the CPU does polling use?

**A.** 0.5%
**B.** 5%
**C.** 0.05%
**D.** 50%

**Answer:** A

**Explanation:** CPU time per second = 100 × 50 µs = 5,000 µs = 5 ms. Share = 5 ms ÷ 1,000 ms = 0.5%.

**Why the other options are wrong:**
- **B.** 5% would need 50 ms of polling per second.
- **C.** 0.05% would need only 0.5 ms per second.
- **D.** 50% would need half of every second spent polling.

---

#### EL-I-OS-01-0214
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Polling and interrupts compared
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A network card can be polled 10,000 times per second at 20 µs per poll. Instead, it can raise an interrupt for each of its 500 packets per second, at 10 µs per interrupt. What share of one CPU core does each approach use?

**A.** Polling 2%, interrupts 5%
**B.** Polling 20%, interrupts 0.5%
**C.** Polling 20%, interrupts 5%
**D.** Polling 2%, interrupts 0.5%

**Answer:** B

**Explanation:** Polling: 10,000 × 20 µs = 200,000 µs = 0.2 s per second, which is 20%. Interrupts: 500 × 10 µs = 5,000 µs = 0.005 s per second, which is 0.5%.

**Why the other options are wrong:**
- **A.** Both values are off by a factor of 10 in opposite directions.
- **C.** The interrupt cost is 5,000 µs per second, which is 0.5%, not 5%.
- **D.** The polling cost is 200,000 µs per second, which is 20%, not 2%.

---

#### EL-I-OS-01-0215
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** DMA interrupt count
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A hospital scanner saves a 4 MB image to disk using DMA in blocks of 4,000 bytes, with one interrupt per block. Using 1 MB = 10⁶ bytes, how many interrupts does the CPU handle?

**A.** 4,000,000
**B.** 4,000
**C.** 250
**D.** 1,000

**Answer:** D

**Explanation:** Blocks = 4 × 10⁶ ÷ 4,000 = 1,000. With one interrupt per block, the CPU handles 1,000 interrupts instead of one per byte.

**Why the other options are wrong:**
- **A.** 4,000,000 would be one interrupt per byte, as without DMA.
- **B.** 4,000 is the block size, not the block count.
- **C.** 250 would need blocks of 16,000 bytes.

---

#### EL-I-OS-01-0216
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Boot sequence
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A laptop is switched on. In what order do these steps happen?

**A.** Boot loader, firmware checks, first user process, kernel starts
**B.** Firmware checks, boot loader, kernel starts, first user process
**C.** Kernel starts, firmware checks, boot loader, first user process
**D.** Firmware checks, kernel starts, first user process, boot loader

**Answer:** B

**Explanation:** Firmware in read only memory runs first and checks the hardware. It loads the boot loader, which loads the kernel into memory. The kernel initialises itself and then starts the first user process.

**Why the other options are wrong:**
- **A.** The boot loader is loaded by the firmware, so it cannot run first.
- **C.** The kernel is on disk at power on and must be loaded by the boot loader.
- **D.** The boot loader must run before the kernel, because it is what loads the kernel.

---

#### EL-I-OS-01-0217
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Tool choice for counting system calls
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** A team suspects its web service opens the same configuration file on every request. They want to count the open() calls made while serving 100 requests. Which tool class fits best?

**A.** A source code formatter, since it shows every function in the code
**B.** A unit test framework, since it reports each test that passes
**C.** A static linter, since it lists unused variables and imports
**D.** A system call tracer, accepting that tracing slows the service a little

**Answer:** D

**Explanation:** A system call tracer records every system call a running process makes, with its arguments, so counting open() calls is direct. Its limit is overhead: tracing every call slows the process, so it should be used for a short test run.

**Why the other options are wrong:**
- **A.** A formatter only changes layout; it never observes the running program.
- **B.** Test frameworks report pass or fail results, not system call counts.
- **C.** A linter reads source code without running it, so it cannot count calls made at run time.

---

#### EL-I-OS-01-0218
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Reviewing AI generated output code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant generated this C function to save a 2 MB CSV export. The export takes far longer than expected. What is the best review comment?

```c
#include <unistd.h>

void save(int fd, const char *data, long n) {
    for (long i = 0; i < n; i++) {
        write(fd, &data[i], 1);
    }
}
```

**A.** Buffer the data and write large blocks, so far fewer system calls run
**B.** Add a short sleep inside the loop so the disk can keep up with writes
**C.** Read the disk controller registers directly to skip the kernel entirely
**D.** Keep it, since a system call costs about the same as an addition

**Answer:** A

**Explanation:** Each write() call enters the kernel, so this loop makes 2 × 10⁶ system calls. Writing the whole buffer, or large chunks of it, in a few calls cuts the mode switching overhead dramatically.

**Why the other options are wrong:**
- **B.** Sleeping only adds delay; the cost comes from the number of calls.
- **C.** User programs cannot access device registers; the hardware blocks it.
- **D.** A system call costs far more than an addition because of the mode switch.

---

#### EL-I-OS-01-0219
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Disabling interrupts in user code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A chatbot tells a student to make a counter update atomic by disabling interrupts inside her ordinary user program. What will happen if she tries this?

**A.** It works on one core, so it is a good fix for any user program
**B.** The instruction traps because it is privileged; she should use a lock
**C.** The compiler converts it into a lock automatically during the build
**D.** The OS turns off interrupts for every program until she resets the PC

**Answer:** B

**Explanation:** Disabling interrupts is a privileged instruction. In user mode the CPU raises a trap and the OS stops the program. User programs protect shared data with locks or atomic operations instead.

**Why the other options are wrong:**
- **A.** User programs cannot disable interrupts on any number of cores.
- **C.** Compilers do not rewrite privileged instructions into locks.
- **D.** The OS never lets a user program control interrupts for the whole system.

---

#### EL-I-OS-01-0220
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Clock calls inside a hot loop
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An AI assistant wrote timing code for a numeric loop of 10⁸ iterations. It reads the OS clock, which needs a system call, inside every iteration. What is the best fix?

**A.** Read the clock twice in every iteration for better accuracy
**B.** Move the whole numeric loop into a separate kernel module
**C.** Read the clock once before the loop and once after it ends
**D.** Replace the loop counter with a reading from the OS clock

**Answer:** C

**Explanation:** Each clock read costs a mode switch, so 10⁸ reads can cost more than the loop itself. Reading the time once before and once after gives the elapsed time with only two calls.

**Why the other options are wrong:**
- **A.** Doubling the calls doubles the overhead and distorts the timing further.
- **B.** Moving user computation into the kernel is unsafe and unnecessary.
- **D.** Using the clock as the counter still calls it 10⁸ times.

---

#### EL-I-OS-01-0221
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Check then use race
- **Level:** Apply
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Hard

**Question:** An AI assistant wrote a file copier that first calls access() to check that a file exists and is readable, then calls open() on it in a separate step. Another process can delete or swap the file between the two calls. What is the best fix?

**A.** Call access() twice before open() to be extra sure
**B.** Add a one second sleep between access() and open()
**C.** Call open() directly and handle any error it returns
**D.** Run the copier with administrator rights to avoid errors

**Answer:** C

**Explanation:** The check and the use are two separate system calls, so the result of the check can be out of date by the time open() runs. Opening directly and handling the error makes the check and the use one atomic step.

**Why the other options are wrong:**
- **A.** A second check has the same gap after it.
- **B.** A sleep makes the gap wider, which makes the race easier to exploit.
- **D.** Extra privilege does not close the gap and makes any exploit more dangerous.

---

#### EL-I-OS-01-0222
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Reading user and system time
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An OS accounting tool shows that a report job ran for 10 s: 2 s in user mode and 7 s in kernel mode on behalf of the job. What is the most likely explanation?

**A.** Its own loops do heavy arithmetic on data in memory
**B.** It makes very many system calls, such as tiny reads or writes
**C.** It spends almost all of its time waiting for a slow network
**D.** It leaks memory, which slows each of its own instructions

**Answer:** B

**Explanation:** Kernel mode time charged to a process comes mostly from its system calls. Seven seconds of system time against two of user time points to a very large number of small calls, the classic sign of unbuffered input and output.

**Why the other options are wrong:**
- **A.** Heavy arithmetic in the program shows up as user time, not system time.
- **C.** Waiting for the network is idle time; the process is blocked and uses neither.
- **D.** A memory leak does not move time into kernel mode in this way.

---

#### EL-I-OS-01-0223
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Microkernel message overhead
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** In a monolithic kernel, a file read costs one system call with about 1 µs of mode switching. In a microkernel, the same read needs 4 messages between the app, the file server and the disk driver, each costing about 2 µs. About how many times more overhead does the microkernel add?

**A.** About 4 times
**B.** About 2 times
**C.** About 16 times
**D.** About 8 times

**Answer:** D

**Explanation:** Microkernel overhead = 4 × 2 µs = 8 µs. Monolithic overhead = 1 µs. Ratio = 8 ÷ 1 = 8. This is the price of keeping services outside the kernel.

**Why the other options are wrong:**
- **A.** 4 counts the messages but ignores the 2 µs cost of each.
- **B.** 2 is the cost of one message relative to one trap.
- **C.** 16 double counts the messages.

---

#### EL-I-OS-01-0224
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Kernel modules and crashes
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A laptop runs a monolithic kernel. A loadable Wi-Fi driver module has a null pointer bug, and when it triggers, the whole laptop crashes instead of only the Wi-Fi failing. Why?

**A.** Every driver module runs as a separate user process with its own memory
**B.** User programs share the driver's stack, so all of them crash too
**C.** The bug starts a timer interrupt that stops the whole system
**D.** The module runs in kernel mode inside the kernel's address space

**Answer:** D

**Explanation:** A loaded module becomes part of the kernel. It runs with full privilege in the kernel's address space, so a bad pointer can corrupt kernel data, and the kernel has no protection from its own code.

**Why the other options are wrong:**
- **A.** If drivers were separate processes, the crash would be contained, as in a microkernel.
- **B.** User programs have their own stacks; they do not share a driver's stack.
- **C.** A null pointer fault is a trap at the faulting instruction, not a timer event.

---

#### EL-I-OS-01-0225
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Blocking read trace
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A billing app calls read() on the keyboard, but the cashier has not pressed any key yet. Which sequence of events follows?

**A.** The app spins in user mode until a key arrives, using the CPU
**B.** The read() returns zero at once and the app ends immediately
**C.** Kernel mode entry, the app is blocked, another process is scheduled
**D.** The CPU halts until the cashier presses a key on the keyboard

**Answer:** C

**Explanation:** read() is a system call, so the CPU enters kernel mode. No data is available, so the kernel marks the app as waiting and runs another process. The keyboard interrupt later wakes the app.

**Why the other options are wrong:**
- **A.** A blocking read does not busy wait in user mode.
- **B.** A blocking read waits for data; it does not end the program.
- **D.** The CPU keeps running other processes; it does not halt.

---

#### EL-I-OS-01-0226
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Interrupt coalescing
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A server's network card raises 50,000 interrupts per second at peak, and each costs 4 µs to handle. The card is then set to raise one interrupt for every 10 packets, with the same cost per interrupt. What share of one core goes on interrupt handling after the change?

**A.** 20%
**B.** 0.2%
**C.** 2%
**D.** 10%

**Answer:** C

**Explanation:** Before: 50,000 × 4 µs = 200,000 µs = 20% of a second. After grouping by 10: 5,000 interrupts × 4 µs = 20,000 µs = 2%.

**Why the other options are wrong:**
- **A.** 20% is the share before the change.
- **B.** This divides by 100 instead of by 10.
- **D.** This halves the original share instead of dividing it by 10.

---

#### EL-I-OS-01-0227
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Why system calls use a trap
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** Why does a program enter the kernel through a special trap instruction rather than an ordinary function call to kernel code?

**A.** Ordinary function calls are much slower than traps on every modern CPU
**B.** Kernel code is written in a different language from user programs
**C.** The user stack is too small to hold the arguments of a kernel function
**D.** Only a trap can raise privilege, and it enters at a fixed checked point

**Answer:** D

**Explanation:** The mode can change only through hardware mechanisms such as traps. A trap jumps to a fixed entry point chosen by the kernel, so a program cannot jump into the middle of kernel code with full privilege.

**Why the other options are wrong:**
- **A.** Speed is not the reason; traps are usually slower than plain calls.
- **B.** The language of the kernel is irrelevant to the CPU mode.
- **C.** Arguments are passed in registers or memory either way; stack size is not the issue.

---

#### EL-I-OS-01-0228
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Busy waiting on a device
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A driver waits for a sensor with the loop below. The sensor becomes ready about once every 10 ms, and each check of the loop takes 10 ns. About how many checks are wasted per reading, and what does that suggest?

```c
while ((status_reg & READY_BIT) == 0) {
    /* keep checking */
}
```

**A.** About a thousand, so polling is the cheaper choice here
**B.** About ten thousand, so the loop should simply run faster
**C.** About a million, so an interrupt would serve this device better
**D.** About a billion, so the sensor itself must be faulty

**Answer:** C

**Explanation:** Checks per reading = 10 ms ÷ 10 ns = 10⁻² ÷ 10⁻⁸ = 10⁶. Spending a million checks to catch one event wastes the CPU, so the device should raise an interrupt instead.

**Why the other options are wrong:**
- **A.** 10 ms ÷ 10 ns is 10⁶, not 10³.
- **B.** A faster loop wastes even more checks per reading.
- **D.** 10⁹ would need a one second wait; the numbers say nothing about a fault.

---

#### EL-I-OS-01-0229
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Cooperative multitasking
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An old point of sale terminal uses cooperative multitasking, where each task must call yield() to give up the CPU. A report task runs a long calculation and never calls yield() or blocks. What happens to the other tasks?

**A.** They keep running, because the timer preempts the report task
**B.** They cannot run until the report task yields or blocks
**C.** They run on a second core that the OS creates for them
**D.** They run normally, but at a lower priority than before

**Answer:** B

**Explanation:** In cooperative multitasking the OS has no forced way to take the CPU back. A task that never yields or blocks keeps the CPU, so every other task freezes. Preemptive systems fix this with a timer interrupt.

**Why the other options are wrong:**
- **A.** A cooperative system does not use the timer to preempt tasks.
- **C.** An OS cannot create a new physical core.
- **D.** Priorities do not matter if the running task never gives up the CPU.

---

#### EL-I-OS-01-0230
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Events that enter kernel mode
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Which of these events does NOT switch the CPU from user mode to kernel mode?

**A.** A timer interrupt arriving while the program runs
**B.** A call to a string length function in the C library
**C.** A read() call to fetch data from a saved file
**D.** A divide by zero inside the running program

**Answer:** B

**Explanation:** A string length function only loops over bytes in the program's own memory, so it runs entirely in user mode. Interrupts, system calls and exceptions all transfer control to the kernel.

**Why the other options are wrong:**
- **A.** Interrupts always pass control to a kernel handler.
- **C.** read() is a system call, which enters the kernel.
- **D.** An exception such as divide by zero traps into the kernel.

---

#### EL-I-OS-01-0231
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Mixed critical systems
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A car maker wants one board to run both the braking controller and the music and maps screen. Which design is best?

**A.** Run both on one desktop style OS and give braking a high priority
**B.** Run braking on a hard real time OS, isolated from a general OS for media
**C.** Run both inside one batch OS that executes jobs in fixed groups
**D.** Run braking as a background task inside the media app's process

**Answer:** B

**Explanation:** Braking needs guaranteed deadlines, which a hard real time OS provides. Keeping it isolated from the media software means a crash or overload in the maps screen cannot delay the brakes.

**Why the other options are wrong:**
- **A.** A desktop OS gives no deadline guarantee, even for high priority tasks.
- **C.** Batch processing cannot react to events within milliseconds.
- **D.** Putting braking inside the media process ties its safety to the least critical code.

---

#### EL-I-OS-01-0232
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Choosing an OS type for overnight jobs
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An exam department must run 3,000 grading jobs every night. Nobody watches them, and results are needed by morning. Which kind of OS scheduling suits this best?

**A.** Batch processing that runs queued jobs one after another
**B.** Time sharing tuned for fast response to typing users
**C.** Hard real time scheduling with strict per job deadlines
**D.** Interactive scheduling that favours the most recent job

**Answer:** A

**Explanation:** With no users waiting at screens, fast response does not matter. Batch processing maximises throughput by running queued jobs back to back with little switching.

**Why the other options are wrong:**
- **B.** Time sharing spends effort on response time that nobody needs here.
- **C.** Hard real time guarantees are costly and unnecessary for overnight grading.
- **D.** Favouring the newest job can starve older ones and gives no benefit here.

---

#### EL-I-OS-01-0233
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Kernel design for remote hardware
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Hard

**Question:** A team is designing the onboard computer of a small satellite that nobody can reboot by hand once it is launched. A failed driver must not take down the whole system. Which kernel design is best?

**A.** A microkernel, accepting slower calls for restartable services
**B.** A monolithic kernel, since faster calls matter most in orbit
**C.** A monolithic kernel with all drivers loaded as kernel modules
**D.** No OS at all, with every driver in one large program loop

**Answer:** A

**Explanation:** In a microkernel, drivers run as separate user space services, so a failed driver can be restarted without rebooting. The extra message passing makes calls slower, which is an acceptable price when manual recovery is impossible.

**Why the other options are wrong:**
- **B.** Speed does not help if one driver crash takes down an unreachable system.
- **C.** Kernel modules run in kernel mode, so a module crash still crashes everything.
- **D.** One big loop has no isolation at all between drivers.

---

#### EL-I-OS-01-0234
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Judging an AI claim about drivers
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An AI assistant tells an IoT team: "Move all drivers into kernel mode. It will make the gateway both faster and more reliable." What is the best response?

**A.** Faster perhaps, but less reliable, since one driver bug can crash the kernel
**B.** Accept it, since kernel mode code is checked and cannot crash
**C.** Reject it, since kernel mode drivers are always slower than user mode ones
**D.** Accept it, since reliability depends only on the speed of the hardware

**Answer:** A

**Explanation:** Kernel mode drivers avoid message passing, so calls can be faster. But they share the kernel's address space and privilege, so any driver bug can bring down the whole gateway. Speed and reliability pull in opposite directions here.

**Why the other options are wrong:**
- **B.** Kernel code has no protection from itself; it can crash.
- **C.** Kernel mode drivers are usually faster, not slower.
- **D.** Reliability depends on fault isolation, not on hardware speed alone.

---

#### EL-I-OS-01-0235
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Judging AI advice on polling
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A battery powered weather station receives about 10 bytes per second on its serial port. An AI assistant suggests replacing the interrupt driven code with a polling loop "because polling is simpler and always faster". What is the best judgement?

**A.** Switch to polling, as checking constantly never misses any byte
**B.** Keep interrupts, as polling wastes CPU time and battery for rare data
**C.** Switch to polling, as interrupts drain the battery faster than loops
**D.** Keep interrupts, but add a polling loop alongside them as backup

**Answer:** B

**Explanation:** At 10 bytes per second, data arrives rarely. A polling loop keeps the CPU awake checking an idle port, which drains the battery. Interrupts let the CPU sleep until a byte arrives. Polling only wins when events are very frequent.

**Why the other options are wrong:**
- **A.** Interrupt driven code does not miss bytes at this rate either.
- **C.** Interrupts let the CPU sleep, which saves far more power than a constant loop uses.
- **D.** Adding a polling loop brings back the waste that interrupts avoid.

---

#### EL-I-OS-01-0236
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Profiler or system call tracer
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Hard

**Question:** A report generator is slow. The OS accounting tool shows 80% of its time is in kernel mode on its behalf. The team can use either a sampling profiler of user code or a system call tracer first. Which is the better first choice?

**A.** The system call tracer, since most time is spent inside system calls
**B.** The sampling profiler, since it shows the slowest lines of user code
**C.** Neither, since kernel time can never be traced from user space
**D.** The sampling profiler, since tracers cannot show which calls are made

**Answer:** A

**Explanation:** With 80% of the time in kernel mode, the problem lies in the system calls the program makes. A tracer shows which calls, how many and how long each takes. Its limit is that it slows the program while tracing, so it should be used on a short run.

**Why the other options are wrong:**
- **B.** A user code profiler mostly sees the 20% of time spent in user mode.
- **C.** System call tracers exist exactly to observe this from outside the kernel.
- **D.** Showing which calls are made is the main job of a tracer.

---

#### EL-I-OS-01-0237
- **Course:** Operating Systems
- **Subtopic:** 1. OS structure and system calls
- **Topic:** Judging direct hardware access
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** To "skip OS overhead", an AI assistant suggests that a user program read a camera's memory by jumping to its physical address. What is the best judgement?

**A.** It is fine, as long as the program runs on a fast multicore CPU
**B.** It is fine, because physical addresses are shared by all programs
**C.** It will fault; the program should use the driver through system calls
**D.** It will work, but only after the program is compiled in release mode

**Answer:** C

**Explanation:** User programs work with virtual addresses and cannot touch device memory directly. The access fails with a fault, and even if it were possible, it would bypass protection. The correct route is the camera driver, reached through system calls.

**Why the other options are wrong:**
- **A.** CPU speed has nothing to do with memory protection.
- **B.** Each program has its own virtual address space; physical memory is not shared freely.
- **D.** Build settings do not change the hardware's protection checks.

---

#### EL-I-OS-02-0238
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Program and process
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** In a lab, two students start the same compiler file from disk at the same time. How many processes are running that compiler?

**A.** One, because both share the same program file
**B.** One, with two program counters inside it
**C.** Two, each with its own memory and state
**D.** Two, sharing a single stack between them

**Answer:** C

**Explanation:** A program is a file on disk; a process is a running instance of it. Each start creates a separate process with its own address space, PCB, registers and stack, even though the code comes from the same file.

**Why the other options are wrong:**
- **A.** Sharing a file on disk does not merge two running instances.
- **B.** Two program counters inside one process would describe threads, not two runs of the program.
- **D.** Separate processes never share a stack.

---

#### EL-I-OS-02-0239
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Ready state
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A tax portal process has all its data in memory and is not waiting for any device. It only needs a CPU core, but every core is busy. Which state is it in?

**A.** Waiting
**B.** Ready
**C.** New
**D.** Terminated

**Answer:** B

**Explanation:** Ready means the process could run right now if it had a core. Nothing else is missing, so it sits in the ready queue until the scheduler picks it.

**Why the other options are wrong:**
- **A.** Waiting means it needs something other than the CPU, such as a disk or network reply.
- **C.** New means it is still being created.
- **D.** Terminated means it has finished.

---

#### EL-I-OS-02-0240
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Orphan processes
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A terminal session crashes, but a backup process it started keeps running. What is the backup process now called, and what happens to it?

**A.** A zombie, which the kernel removes from memory at once
**B.** An orphan, which a system process adopts as its new parent
**C.** An orphan, which the kernel kills as soon as the parent dies
**D.** A daemon, which must restart because it lost its parent

**Answer:** B

**Explanation:** A child whose parent has died is an orphan. The OS reassigns it to a long running system process, which later collects its exit status, so it can finish its work normally.

**Why the other options are wrong:**
- **A.** A zombie is a finished child whose status has not been collected, the reverse situation.
- **C.** Orphans are not killed automatically; they keep running.
- **D.** Being a daemon is about running in the background, and nothing forces a restart.

---

#### EL-I-OS-02-0241
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** exec family of calls
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** After fork(), a shell's child process calls exec() to run a backup program. What does exec() do?

**A.** Creates a third process that runs alongside the child
**B.** Copies the parent's memory into the child a second time
**C.** Ends the child and returns control to the parent shell
**D.** Loads the new program into the child, keeping the same PID

**Answer:** D

**Explanation:** exec() loads a new program into the current process, replacing its code, data and stack. The process ID stays the same, which is why fork() followed by exec() is the normal way to start a new program.

**Why the other options are wrong:**
- **A.** exec() does not create a process; fork() does.
- **B.** Copying the parent is what fork() does, not exec().
- **C.** The child keeps running, now as the new program.

---

#### EL-I-OS-02-0242
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** User level threads
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A program uses user level threads managed entirely by a thread library. Who decides which of these threads runs next?

**A.** The kernel scheduler, which sees every user thread
**B.** The thread library, without the kernel knowing about them
**C.** The CPU hardware, using a special thread register
**D.** The compiler, which fixes the order at build time

**Answer:** B

**Explanation:** User level threads are created and switched by a library in user space. The kernel sees only the process, or the kernel threads under it, so it does not schedule the individual user threads.

**Why the other options are wrong:**
- **A.** The kernel cannot schedule threads it does not know about.
- **C.** The hardware has no role in choosing between user level threads.
- **D.** The order is decided at run time, not by the compiler.

---

#### EL-I-OS-02-0243
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Ordinary pipes
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A parent and child process want to send messages in both directions using ordinary pipes. How many pipes do they need?

**A.** One, since every pipe carries data in both directions
**B.** Three, one each way plus one for control messages
**C.** Two, since each ordinary pipe carries data one way only
**D.** One, but only if both processes run on the same core

**Answer:** C

**Explanation:** An ordinary pipe has one read end and one write end, so data flows one way. Two way traffic needs one pipe from parent to child and another from child to parent.

**Why the other options are wrong:**
- **A.** Ordinary pipes are one directional.
- **B.** No extra control pipe is needed.
- **D.** The core a process runs on does not change how a pipe works.

---

#### EL-I-OS-02-0244
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Message passing and shared memory
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Which statement correctly compares message passing with shared memory for interprocess communication?

**A.** Message passing is faster because it never copies any data
**B.** Shared memory works across machines without extra software
**C.** Shared memory needs the kernel to copy every single write
**D.** Message passing copies data but needs no shared locking

**Answer:** D

**Explanation:** Message passing sends data through the kernel, which copies it, but the processes never touch the same memory, so they need no locks around it. Shared memory avoids copies once set up, but the processes must synchronise their access.

**Why the other options are wrong:**
- **A.** Message passing is usually slower precisely because it copies data.
- **B.** Ordinary shared memory works only within one machine.
- **C.** After setup, writes to shared memory need no kernel involvement.

---

#### EL-I-OS-02-0245
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Context switch steps
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** The OS switches the CPU from process P1 to process P2. Which steps does this involve?

**A.** Copy P1's whole memory to disk, then load P2's memory from disk
**B.** Restart P2 from its first instruction with fresh, empty registers
**C.** Merge both PCBs so the two processes share one saved state
**D.** Save P1's state in its PCB, load P2's PCB, and switch address spaces

**Answer:** D

**Explanation:** The kernel saves P1's registers and program counter in P1's PCB, then restores P2's saved values and switches to P2's page table. P2 continues exactly where it stopped.

**Why the other options are wrong:**
- **A.** Memory stays where it is; swapping whole processes is a separate, rare action.
- **B.** P2 resumes where it left off; it does not restart.
- **C.** Each process keeps its own PCB.

---

#### EL-I-OS-02-0246
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** State transitions
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A report process is running when it asks to read a file from disk. The read later completes, and some time after that the scheduler picks it again. Which sequence of states does it pass through?

**A.** Running, Ready, Waiting, Running
**B.** Running, Waiting, Ready, Running
**C.** Running, Waiting, Running
**D.** Running, Ready, Running

**Answer:** B

**Explanation:** The disk request blocks it, so it goes from Running to Waiting. When the read completes, it becomes Ready, since it now needs only the CPU. When the scheduler picks it, it is Running again.

**Why the other options are wrong:**
- **A.** A disk request moves the process to Waiting first, not Ready.
- **C.** A process cannot go straight from Waiting to Running; it must become Ready first.
- **D.** This skips the Waiting state that a disk read always causes.

---

#### EL-I-OS-02-0247
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Separate address spaces after fork
- **Level:** Apply
- **GA:** GA2
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** What does this program print? Assume fork() succeeds.

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int main() {
    int x = 10;
    pid_t pid = fork();
    if (pid == 0) {
        x = x + 5;
        printf("child %d\n", x);
    } else {
        wait(NULL);
        printf("parent %d\n", x);
    }
}
```

**A.** child 15, then parent 15
**B.** parent 10, then child 15
**C.** child 10, then parent 15
**D.** child 15, then parent 10

**Answer:** D

**Explanation:** After fork(), the child has its own copy of x. The child changes its copy to 15 and prints it. The parent waits for the child, then prints its own unchanged copy, 10.

**Why the other options are wrong:**
- **A.** The parent's x is a separate copy, so the child's change does not reach it.
- **B.** wait() makes the parent print only after the child has finished.
- **C.** The child prints its updated value, and the parent's copy is unchanged.

---

#### EL-I-OS-02-0248
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** fork with short circuit evaluation
- **Level:** Apply
- **GA:** GA2
- **Competency:** Code reading and debugging
- **Difficulty:** Hard

**Question:** How many times is "A" printed? Assume every fork() succeeds.

```c
#include <stdio.h>
#include <unistd.h>

int main() {
    fork() && fork();
    printf("A\n");
    return 0;
}
```

**A.** 3
**B.** 4
**C.** 2
**D.** 1

**Answer:** A

**Explanation:** The first fork() makes a child. In the parent it returns a positive PID, which is true, so the parent runs the second fork() and makes another child. In the first child it returns 0, which is false, so && stops and no second fork() runs. That gives 3 processes, each printing once.

**Why the other options are wrong:**
- **B.** 4 would need both processes to run the second fork(), but && skips it in the first child.
- **C.** 2 ignores the second fork() made by the parent.
- **D.** At least one fork() always runs, so there is more than one process.

---

#### EL-I-OS-02-0249
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Sizing a thread pool
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A billing service runs on 4 cores. Each request computes for 10 ms, then waits 40 ms for a database reply. About how many worker threads keep all 4 cores busy?

**A.** 4
**B.** 16
**C.** 20
**D.** 40

**Answer:** C

**Explanation:** Each thread is busy only 10 ms out of every 50 ms, which is one fifth of the time. To keep 4 cores busy, you need 4 × 5 = 20 threads. A common rule is cores × (1 + wait ÷ compute) = 4 × (1 + 4) = 20.

**Why the other options are wrong:**
- **A.** 4 threads would leave the cores idle 80% of the time.
- **B.** 16 uses 4 × 4 and forgets the compute part of the cycle.
- **D.** 40 is far more than needed and only adds switching overhead.

---

#### EL-I-OS-02-0250
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Closing pipe ends
- **Level:** Apply
- **GA:** GA2
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** A parent creates a pipe and then forks. The child will write a status message and the parent will read it. Which pipe ends should each process close?

**A.** The parent closes the read end; the child closes the write end
**B.** Both close the read end, since only writing needs to stay open
**C.** The parent closes the write end; the child closes the read end
**D.** Neither closes anything, since the kernel does this at fork

**Answer:** C

**Explanation:** Each process keeps only the end it uses. If the parent keeps its write end open, its read() will never see end of file after the child finishes, because a writer still exists.

**Why the other options are wrong:**
- **A.** That would leave the parent unable to read and the child unable to write.
- **B.** The parent needs the read end to receive the message.
- **D.** fork() duplicates both ends; the kernel does not close any of them.

---

#### EL-I-OS-02-0251
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Shared memory without synchronisation
- **Level:** Apply
- **GA:** GA5
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** An AI assistant designed a chat feature in which two processes write messages into one shared memory buffer. Messages sometimes come out garbled. What is the best fix?

**A.** Protect the buffer with a semaphore or mutex shared by both
**B.** Make the shared buffer larger so the messages never overlap
**C.** Add a short sleep after each write to slow both writers down
**D.** Copy the buffer to a file after every write as a backup

**Answer:** A

**Explanation:** Shared memory gives speed but no coordination. Two processes writing at once corrupt each other's data. A semaphore or mutex in the shared region makes each write a critical section. A message queue is another option if speed matters less.

**Why the other options are wrong:**
- **B.** A larger buffer still lets two writers hit the same bytes at the same time.
- **C.** Sleeps change timing but do not guarantee mutual exclusion.
- **D.** A backup copy does not stop the corruption.

---

#### EL-I-OS-02-0252
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Reaping child processes
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Hard

**Question:** An AI assistant wrote this server loop. After a day, the process table is full of finished children that are still listed as defunct. What is the best fix?

```c
#include <unistd.h>
#include <stdlib.h>

void server_loop(void) {
    while (1) {
        int c = accept_client();
        if (fork() == 0) {
            serve(c);
            exit(0);
        }
        close(c);
    }
}
```

**A.** Call exit(0) twice in the child so it ends more firmly
**B.** Reap finished children with wait() or a child exit handler
**C.** Make the child sleep before it calls exit() at the end
**D.** Stop closing the client socket in the parent process

**Answer:** B

**Explanation:** Each finished child stays a zombie until the parent collects its exit status. The parent never calls wait(), so zombies pile up and fill the process table. Reaping them, for example with a non blocking wait in a handler for child exit signals, removes them.

**Why the other options are wrong:**
- **A.** The child already exits; the missing step is in the parent.
- **C.** Sleeping delays the exit but the zombie still appears afterwards.
- **D.** Keeping sockets open would leak file descriptors and does not touch zombies.

---

#### EL-I-OS-02-0253
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Tool for viewing the process tree
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** An administrator needs to see which parent process started a group of stuck worker processes, and what state each worker is in. Which tool class fits best?

**A.** A network packet capture tool, since it shows every connection
**B.** A disk usage analyser, since it shows files each process created
**C.** A process monitor listing parent IDs and states, though only as a snapshot
**D.** A compiler with warnings on, since it lists functions in the code

**Answer:** C

**Explanation:** A process monitor shows every process with its ID, parent ID and state, which answers both questions. Its limit is that each listing is a snapshot, so short lived processes can be missed.

**Why the other options are wrong:**
- **A.** Packet capture shows network traffic, not process relationships.
- **B.** Disk usage tools show space used, not parent and child links.
- **D.** A compiler sees source code, not running processes.

---

#### EL-I-OS-02-0254
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** IPC across machines
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An AI assistant suggests linking a web server in Lahore and a database server in Karachi with an ordinary pipe. What is the best correction?

**A.** Use shared memory, since it is faster than a pipe across cities
**B.** Use a socket, since ordinary pipes work only within one machine
**C.** Keep the pipe but make its buffer large enough for both cities
**D.** Keep the pipe but run both programs at a higher priority level

**Answer:** B

**Explanation:** Ordinary pipes and shared memory exist inside one machine's kernel. Communication between machines needs a network mechanism, such as a socket.

**Why the other options are wrong:**
- **A.** Shared memory also works only within a single machine.
- **C.** Buffer size does not let a pipe cross machines.
- **D.** Priority has no effect on whether a pipe can reach another machine.

---

#### EL-I-OS-02-0255
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Thread crash scope
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** In a ticket booking server, one thread frees a shared booking object while another thread is still using it. The second thread crashes, and the whole server goes down. Why does the whole server fail?

**A.** All threads share one address space, so a fault ends the whole process
**B.** Each thread has its own address space, but they share one stack
**C.** The kernel always stops every process when any thread fails
**D.** Freed memory is returned to disk, which locks every thread out

**Answer:** A

**Explanation:** Threads of one process share code, globals and heap. A memory fault in one thread is a fault in the process, and the OS normally ends the entire process.

**Why the other options are wrong:**
- **B.** Threads share the address space; each has a private stack.
- **C.** Other processes on the machine keep running; only this process ends.
- **D.** Freed memory goes back to the heap, not to disk.

---

#### EL-I-OS-02-0256
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Finding the bottleneck from process states
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** On a busy payment server, most worker processes are in the Waiting state, the CPU is only 8% busy, and every waiting worker is blocked on a call to a remote bank service. Where is the bottleneck?

**A.** The CPU, which is too slow for this many workers
**B.** The scheduler, which picks the wrong worker to run
**C.** The local disk, which is too full to store results
**D.** The responses from the remote bank service

**Answer:** D

**Explanation:** Waiting means a process needs something other than the CPU. All workers wait on the same remote service while the CPU is mostly idle, so the remote responses are what limit throughput.

**Why the other options are wrong:**
- **A.** A CPU bottleneck would show high CPU use and many Ready processes.
- **B.** There are few Ready processes for the scheduler to choose from.
- **C.** Nothing in the symptoms points to the local disk.

---

#### EL-I-OS-02-0257
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Code after exec
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** A student's child process runs this code. The listing appears on screen, but "after exec" never prints. Why?

```c
#include <stdio.h>
#include <unistd.h>

int main() {
    if (fork() == 0) {
        execlp("ls", "ls", NULL);
        printf("after exec\n");
    }
    return 0;
}
```

**A.** printf() cannot run in a child process that was made by fork()
**B.** A successful exec replaces the child's code, so later lines are gone
**C.** The parent process deletes the printf() call when the child starts
**D.** exec() runs the listing in a new process and kills this child

**Answer:** B

**Explanation:** When exec succeeds, the child's code and data are replaced by the listing program. The printf() line no longer exists in that process. It would run only if exec failed and returned.

**Why the other options are wrong:**
- **A.** Child processes can call printf() like any other process.
- **C.** The parent has no way to edit the child's code.
- **D.** exec() does not create a new process; it reuses the current one.

---

#### EL-I-OS-02-0258
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Many to one threads on multicore
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A CPU heavy simulation uses 8 user level threads, all mapped to a single kernel thread, on an 8 core machine. About what speedup does it get over running one thread?

**A.** About 8, since there is one thread for every core
**B.** About 4, since user threads share cores in pairs
**C.** About 1, since the kernel can place it on only one core
**D.** About 2, since threads double their speed on multicore

**Answer:** C

**Explanation:** The kernel schedules kernel threads, and there is only one. So at most one core runs this process at any moment, no matter how many user threads it has. A one to one model would allow real parallel work.

**Why the other options are wrong:**
- **A.** Eight cores help only if the kernel sees eight schedulable threads.
- **B.** There is no pairing of user threads onto cores in this model.
- **D.** Nothing doubles the speed; only one core is used.

---

#### EL-I-OS-02-0259
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Counters after fork
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** What does the parent print?

```c
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>

int counter = 0;

int main() {
    pid_t p = fork();
    for (int i = 0; i < 1000; i++) counter++;
    if (p > 0) {
        wait(NULL);
        printf("%d\n", counter);
    }
    return 0;
}
```

**A.** 2000
**B.** A value between 1000 and 2000
**C.** 0
**D.** 1000

**Answer:** D

**Explanation:** After fork(), the parent and child each have their own copy of counter. Each copy reaches 1000. The parent prints its own copy, so the output is 1000. No race occurs because nothing is shared.

**Why the other options are wrong:**
- **A.** 2000 would need both processes to update one shared variable.
- **B.** A random value would come from threads racing on shared memory, not from separate processes.
- **C.** The parent runs the loop too, so its counter is 1000.

---

#### EL-I-OS-02-0260
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Pipe copy cost
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A process sends 100 MB to another process through a pipe. Each byte is copied twice: into the kernel and out again. Memory copies run at 2 × 10⁹ bytes per second. Using 1 MB = 10⁶ bytes, how long does the copying take?

**A.** 0.05 seconds
**B.** 1 second
**C.** 0.2 seconds
**D.** 0.1 seconds

**Answer:** D

**Explanation:** Bytes copied = 2 × 10⁸ (two copies of 10⁸ bytes). Time = 2 × 10⁸ ÷ (2 × 10⁹) = 0.1 s. Shared memory avoids these copies, which is why it is faster for large data.

**Why the other options are wrong:**
- **A.** 0.05 s counts only one of the two copies.
- **B.** 1 s is off by a factor of 10.
- **C.** 0.2 s divides by 10⁹ instead of 2 × 10⁹.

---

#### EL-I-OS-02-0261
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Working back from measured speedup
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A rendering job runs 3 times faster on 4 cores than on 1 core. Using Amdahl's law, about what share of the job runs in parallel?

**A.** About 75%
**B.** About 89%
**C.** About 67%
**D.** About 95%

**Answer:** B

**Explanation:** Speedup = 1 ÷ (S + P ÷ 4) with S = 1 − P. So 1 − P + P ÷ 4 = 1 ÷ 3, which gives 0.75P = 2 ÷ 3 and P = 8 ÷ 9, which is about 0.89.

**Why the other options are wrong:**
- **A.** 75% would give a speedup of about 2.3 on 4 cores.
- **C.** 67% would give a speedup of exactly 2.
- **D.** 95% would give a speedup of about 3.5.

---

#### EL-I-OS-02-0262
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Threads or processes for a scraper
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A price comparison service fetches 50 shop pages at once. All fetches add results to one in memory cache. Which design fits best?

**A.** Threads in one process, sharing the cache under a lock
**B.** 50 separate processes, each holding its own copy of the cache
**C.** One thread that fetches all 50 pages one after the other
**D.** 50 processes that write their results to one shared text file

**Answer:** A

**Explanation:** Threads are cheap to create and share memory, so they can all update one cache. A lock keeps the updates safe. The work is mostly waiting on the network, so threads overlap those waits well.

**Why the other options are wrong:**
- **B.** Separate caches waste memory and still need merging later.
- **C.** One at a time fetching wastes the time spent waiting for each page.
- **D.** A shared text file is slower than memory and still needs locking.

---

#### EL-I-OS-02-0263
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Sharing a large read mostly table
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Hard

**Question:** On one server, 20 analytics processes read the same 200 MB stock price table. One feeder process refreshes the table every second. Which design fits best?

**A.** Shared memory with a reader writer lock taken by the feeder
**B.** A pipe from the feeder to each process carrying a full copy
**C.** A socket per process, resending the whole table each second
**D.** A file on disk that each process reads again every second

**Answer:** A

**Explanation:** Sending a full copy to each of 20 processes moves 4 GB per second. Shared memory lets all readers see one copy with no copying, and a reader writer lock lets them read together while the feeder updates. The cost is careful synchronisation.

**Why the other options are wrong:**
- **B.** Pipes copy 200 MB to each of 20 readers every second.
- **C.** Sockets have the same copying cost plus protocol overhead.
- **D.** Rereading a large file each second adds disk traffic and still copies data.

---

#### EL-I-OS-02-0264
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Pre forked workers
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A university admissions server forks a new process for every request. On result day, creating processes takes more time than serving pages. Which change is best?

**A.** Fork two processes per request to share the extra work
**B.** Serve every request from the parent with no workers at all
**C.** Start a fixed pool of worker processes in advance and reuse them
**D.** Fork per request, but raise every child's priority

**Answer:** C

**Explanation:** Creating a process for each short request wastes time on setup and teardown. A pool of workers created in advance can take requests one after another, so creation cost is paid only once.

**Why the other options are wrong:**
- **A.** More forks make the creation cost worse.
- **B.** One process cannot keep up with the load on result day.
- **D.** Priority does not reduce the cost of creating processes.

---

#### EL-I-OS-02-0265
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Choosing between more cores and better code
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A data cleaning job is 70% parallel. Option 1: run it on 16 cores. Option 2: rewrite it so it is 90% parallel and keep 4 cores. Using Amdahl's law, which gives more speedup?

**A.** Option 1, about 11 against about 3.6
**B.** Option 1, about 2.9 against about 2.5
**C.** Both give the same speedup of about 3
**D.** Option 2, about 3.1 against about 2.9

**Answer:** D

**Explanation:** Option 1: 1 ÷ (0.3 + 0.7 ÷ 16) = 1 ÷ 0.344, which is about 2.9. Option 2: 1 ÷ (0.1 + 0.9 ÷ 4) = 1 ÷ 0.325, which is about 3.1. Shrinking the serial part helps more than adding cores.

**Why the other options are wrong:**
- **A.** This multiplies 16 by 0.7 and ignores the serial share.
- **B.** Option 2 works out to about 3.1, not 2.5.
- **C.** The results differ once the formula is applied to each option.

---

#### EL-I-OS-02-0266
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Judging process per task advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An AI assistant suggests creating a separate process for each of 10,000 tiny tax calculations, each taking about 1 µs. What is the best judgement?

**A.** Creation cost dwarfs the work; batch tasks onto a few workers
**B.** Good, since more processes always finish a job sooner
**C.** Good, as long as each process is given high priority
**D.** Use 10,000 threads instead, since threads cost nothing

**Answer:** A

**Explanation:** Creating a process costs far more than 1 µs, so most of the time would go on setup. Grouping the tasks onto a few workers, about one per core, keeps the useful work much larger than the overhead.

**Why the other options are wrong:**
- **B.** Overhead can make more processes slower overall.
- **C.** Priority does not remove creation cost.
- **D.** Threads are cheaper than processes but still cost far more than 1 µs each.

---

#### EL-I-OS-02-0267
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Debugging an intermittent thread crash
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Hard

**Question:** A multithreaded booking service crashes about once a day, and nobody can reproduce it. Which approach is best for finding the cause?

**A.** Capture a core dump and inspect every thread's stack in a debugger
**B.** Add print statements and wait for a user to report the next crash
**C.** Run a static linter, since it shows run time thread interleavings
**D.** Restart the service hourly, so a crash is never seen by users

**Answer:** A

**Explanation:** A core dump saves the process's memory at the moment of the crash, and a debugger can show where every thread was. That points to the race directly. Its limit is that dumps are large and may hold sensitive data, so they need careful handling.

**Why the other options are wrong:**
- **B.** Print statements change timing and may hide the bug.
- **C.** Linters read code; they cannot show what threads did at run time.
- **D.** Hourly restarts hide symptoms without finding the cause.

---

#### EL-I-OS-02-0268
- **Course:** Operating Systems
- **Subtopic:** 2. Processes, threads, IPC
- **Topic:** Judging threads for untrusted plugins
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** A team will run untrusted third party plugins inside its accounting app. An AI assistant says: "Run each plugin in its own thread; threads are isolated, so a bad plugin cannot affect the app." What is the best judgement?

**A.** Correct; threads have private memory, so plugins are safe
**B.** Wrong; threads share memory, so use separate processes
**C.** Correct, as long as each thread has a larger stack
**D.** Wrong; plugins must run inside the kernel to be safe

**Answer:** B

**Explanation:** Threads share the process's address space, so a buggy or malicious plugin thread can corrupt or crash the whole app. Separate processes give each plugin its own memory, which contains the damage.

**Why the other options are wrong:**
- **A.** Threads do not have private heaps or globals.
- **C.** Stack size does not protect shared memory.
- **D.** Running plugins in the kernel would give them full system privilege.

---

## Scenario and number register for this part

Kept so that waves 2 and 3 never reuse a scenario or number set.

| Item | Topic | Scenario and number set |
|---|---|---|
| 01-0201 | Privileged instructions | student program tries to halt the CPU |
| 01-0202 | Library calls and system calls | printf in a fee receipt printer |
| 01-0203 | Interrupt vector table | interrupt vector table purpose |
| 01-0204 | Traps and exceptions | divide by zero in a marks average |
| 01-0205 | Policy and mechanism | timer as mechanism, time slice length as policy |
| 01-0206 | Layered OS design | layered OS for a teaching kernel |
| 01-0207 | Multiprogramming | university computing centre running batch jobs |
| 01-0208 | Direct memory access | DMA for a large disk read |
| 01-0209 | Soft real time systems | video calling app on a phone |
| 01-0210 | Identifying system calls | Python result summary script |
| 01-0211 | Counting system calls | 1 MB export, 10,000 byte buffer |
| 01-0212 | System call overhead | logger, 5 microseconds per call, 1,000 byte buffer |
| 01-0213 | Polling overhead | polling a keypad 100 times per second, 50 microseconds each |
| 01-0214 | Polling and interrupts compared | network card, polling 10,000 per second versus 500 interrupts |
| 01-0215 | DMA interrupt count | 4 MB scan file, 4,000 byte DMA blocks |
| 01-0216 | Boot sequence | laptop power on order |
| 01-0217 | Tool choice for counting system calls | web service, count open() calls per request |
| 01-0218 | Reviewing AI generated output code | AI writes a CSV export one byte per write() |
| 01-0219 | Disabling interrupts in user code | chatbot suggests disabling interrupts for atomicity |
| 01-0220 | Clock calls inside a hot loop | AI timing code calls the clock in every loop iteration |
| 01-0221 | Check then use race | AI file copier checks existence then opens |
| 01-0222 | Reading user and system time | report job, 2 s user time, 7 s system time |
| 01-0223 | Microkernel message overhead | file read, 4 messages at 2 microseconds versus 1 microsecond trap |
| 01-0224 | Kernel modules and crashes | loadable Wi-Fi driver with a null pointer bug |
| 01-0225 | Blocking read trace | billing app reads keyboard with no key pressed |
| 01-0226 | Interrupt coalescing | 50,000 interrupts per second at 4 microseconds, groups of 10 |
| 01-0227 | Why system calls use a trap | why not call kernel functions directly |
| 01-0228 | Busy waiting on a device | polling loop at 10 ns per check, device ready every 10 ms |
| 01-0229 | Cooperative multitasking | old cooperative OS, report task never yields |
| 01-0230 | Events that enter kernel mode | which event stays in user mode |
| 01-0231 | Mixed critical systems | car board with brakes and infotainment |
| 01-0232 | Choosing an OS type for overnight jobs | overnight grading jobs in an exam department |
| 01-0233 | Kernel design for remote hardware | satellite computer that cannot be rebooted by hand |
| 01-0234 | Judging an AI claim about drivers | AI says kernel drivers are faster and more reliable |
| 01-0235 | Judging AI advice on polling | battery sensor board, AI says polling is always faster |
| 01-0236 | Profiler or system call tracer | report generator with 80% system time |
| 01-0237 | Judging direct hardware access | AI suggests reading device memory from user code |
| 02-0238 | Program and process | two students run the same compiler binary |
| 02-0239 | Ready state | process has data in memory, all cores busy |
| 02-0240 | Orphan processes | parent shell crashes while backup child runs |
| 02-0241 | exec family of calls | shell runs exec after fork |
| 02-0242 | User level threads | user level threads scheduled by a library |
| 02-0243 | Ordinary pipes | parent and child need two way traffic over pipes |
| 02-0244 | Message passing and shared memory | comparing IPC styles |
| 02-0245 | Context switch steps | OS switches between two processes |
| 02-0246 | State transitions | report process reads from disk |
| 02-0247 | Separate address spaces after fork | x = 10, child adds 5 |
| 02-0248 | fork with short circuit evaluation | fork() && fork() |
| 02-0249 | Sizing a thread pool | 4 cores, 10 ms compute, 40 ms database wait |
| 02-0250 | Closing pipe ends | child writes "OK", parent reads |
| 02-0251 | Shared memory without synchronisation | AI chat feature with shared buffer, garbled messages |
| 02-0252 | Reaping child processes | AI server forks per client, never waits |
| 02-0253 | Tool for viewing the process tree | find which parent spawned stuck workers |
| 02-0254 | IPC across machines | AI suggests a pipe between two servers |
| 02-0255 | Thread crash scope | one thread frees an object another uses |
| 02-0256 | Finding the bottleneck from process states | payment workers waiting on remote bank API |
| 02-0257 | Code after exec | printf after execlp never runs |
| 02-0258 | Many to one threads on multicore | 8 user threads on one kernel thread, 8 cores |
| 02-0259 | Counters after fork | two processes each increment a global 1000 times |
| 02-0260 | Pipe copy cost | 100 MB through a pipe, copy rate 2 x 10^9 bytes per second |
| 02-0261 | Working back from measured speedup | speedup 3 on 4 cores, find parallel share |
| 02-0262 | Threads or processes for a scraper | 50 concurrent fetches sharing a result cache |
| 02-0263 | Sharing a large read mostly table | 20 analytics processes read a 200 MB price table refreshed each second |
| 02-0264 | Pre forked workers | busy web server, fork per request versus worker pool |
| 02-0265 | Choosing between more cores and better code | 70% parallel job, 16 cores versus rewrite to 90% on 4 cores |
| 02-0266 | Judging process per task advice | AI spawns 10,000 processes for 1 microsecond tasks |
| 02-0267 | Debugging an intermittent thread crash | multithreaded service crashes once a day |
| 02-0268 | Judging threads for untrusted plugins | AI says threads isolate plugins |

# END OF PART 2
