# EchoLens NSCT Prep: Core Bank OS, Part 5 (Wave 1)

**Course:** Operating Systems (OS)
**Wave:** 1
**Subtopics in this part:** 7. Virtual memory, demand paging, thrashing, 8. File systems, disk scheduling, protection
**Seeding:** every item here is a bank item: `set_type = 'bank'`, `wave = 1`. Item headings match `^#### EL-I-OS-[0-9]{2}-[0-9]{4}$`. Upsert by `item_id`.

## Self-check

- **Items in this part:** 66 (subtopic 7: 32, subtopic 8: 34), ids EL-I-OS-07-0403 to EL-I-OS-08-0468 (numbers 0403 to 0468, no gaps).
- **Em dashes:** 0. **Banned phrases:** 0. **Code blocks over 15 lines:** 0. **Long keys (key more than 15% longer than the longest distractor):** 0. **Other style warnings:** 0.
- **Running totals per subtopic and level** (existing 80 B items plus new items written up to this part; the 50 v2 items are not counted, see Part 1):

| Subtopic | U | Ap | An | E | Total | Wave 1 plan | Whole bank target |
|---|---|---|---|---|---|---|---|
| 1 | 12 of 40 | 13 of 44 | 10 of 33 | 8 of 28 | 43 | 43 | 145 |
| 2 | 12 of 40 | 13 of 44 | 10 of 33 | 8 of 28 | 43 | 43 | 145 |
| 3 | 12 of 40 | 14 of 44 | 10 of 33 | 9 of 29 | 45 | 45 | 146 |
| 4 | 12 of 40 | 13 of 44 | 10 of 33 | 9 of 29 | 44 | 44 | 146 |
| 5 | 12 of 40 | 13 of 44 | 10 of 32 | 8 of 29 | 43 | 43 | 145 |
| 6 | 12 of 40 | 13 of 44 | 10 of 32 | 9 of 29 | 44 | 44 | 145 |
| 7 | 12 of 40 | 13 of 43 | 9 of 32 | 9 of 29 | 43 | 43 | 144 |
| 8 | 12 of 40 | 13 of 43 | 9 of 32 | 9 of 29 | 43 | 43 | 144 |
| All | 96 | 105 | 78 | 69 | 348 | 348 | 1,160 |

---

## Items

#### EL-I-OS-07-0403
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Demand paging
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A large photo editor starts quickly even though its program is 2 GB, because the OS loads each page only when the program first touches it. What is this technique called?

**A.** Demand paging
**B.** Swapping
**C.** Compaction
**D.** Segmentation

**Answer:** A

**Explanation:** With demand paging, a page is brought into memory the first time it is referenced. Pages that are never used are never loaded, so start up is fast and memory is saved.

**Why the other options are wrong:**
- **B.** Swapping moves whole processes, not single pages on first use.
- **C.** Compaction moves processes to merge free holes.
- **D.** Segmentation divides memory into variable sized logical parts.

---

#### EL-I-OS-07-0404
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Valid and invalid bits
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A process accesses a page whose page table entry is marked invalid because the page is still on disk. What happens?

**A.** The CPU reads the page straight from disk at memory speed
**B.** The process is ended immediately for using a bad address
**C.** The MMU raises a page fault, and the OS loads the page
**D.** The access returns zero and the program carries on as usual

**Answer:** C

**Explanation:** An invalid entry makes the MMU trap to the OS. If the address is legal but the page is on disk, the OS loads it into a frame, marks it valid and restarts the instruction.

**Why the other options are wrong:**
- **A.** The CPU cannot read disk at memory speed; the OS must load the page.
- **B.** The process ends only if the address is truly illegal.
- **D.** Silently returning zero would corrupt the program's data.

---

#### EL-I-OS-07-0405
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Page fault handling
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** In what order does the OS handle a page fault for a legal address?

**A.** Restart the instruction, trap, read the page, find a free frame, update the table
**B.** Find a free frame, update the table, trap, restart the instruction, read the page
**C.** Read the page, trap, update the table, find a free frame, restart the instruction
**D.** Trap, find a free frame, read the page, update the table, restart the instruction

**Answer:** D

**Explanation:** The MMU first traps to the OS. The OS picks a frame, evicting a page if needed, reads the page from disk, updates the page table, then restarts the instruction that faulted.

**Why the other options are wrong:**
- **A.** The instruction can only be restarted after the page is loaded.
- **B.** The trap comes first; nothing happens before the OS is told.
- **C.** The OS cannot read the page before it knows a fault happened and where to put it.

---

#### EL-I-OS-07-0406
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Backing store
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** When the OS evicts a modified page of a process's heap, where is that page kept until it is needed again?

**A.** In the CPU's L1 cache
**B.** In the TLB
**C.** In swap space on disk
**D.** In the process's PCB

**Answer:** C

**Explanation:** Swap space, also called the backing store, is an area of disk set aside for pages that are not in RAM. The page is read back from there on the next fault.

**Why the other options are wrong:**
- **A.** Caches are tiny and hold recent data from RAM, not evicted pages.
- **B.** The TLB holds translations, not page contents.
- **D.** The PCB holds process state, not memory pages.

---

#### EL-I-OS-07-0407
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Reference bit
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** The hardware sets a page's reference bit whenever the page is read or written. What does the OS use this bit for?

**A.** Deciding whether a page must be written back to disk
**B.** Approximating LRU, for example in the clock algorithm
**C.** Checking that the process may legally use the page
**D.** Counting how many processes are sharing the page

**Answer:** B

**Explanation:** The reference bit shows whether a page was used recently. The clock algorithm clears it and gives such pages a second chance, which approximates LRU cheaply.

**Why the other options are wrong:**
- **A.** That is the job of the dirty bit.
- **C.** Legality is checked by the valid bit and protection bits.
- **D.** Sharing counts are kept separately by the OS.

---

#### EL-I-OS-07-0408
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Locality of reference
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** Why can a program run well with only part of its pages in memory?

**A.** At any moment it uses a small set of nearby pages
**B.** It uses every one of its pages equally all the time
**C.** The disk is as fast as RAM for reading pages back
**D.** The CPU skips any instruction on a missing page

**Answer:** A

**Explanation:** Programs tend to reuse recent data and nearby addresses, such as a loop's code and the array it walks. This locality means a small working set of pages covers most accesses.

**Why the other options are wrong:**
- **B.** If every page were used equally, partial residence would cause constant faults.
- **C.** Disk is many thousands of times slower than RAM.
- **D.** The CPU never skips instructions; a missing page causes a fault.

---

#### EL-I-OS-07-0409
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Pure demand paging at start
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Under pure demand paging, a new process starts with none of its pages in memory. What happens on its very first instruction?

**A.** It runs from disk until enough pages are loaded
**B.** The OS first loads every page of the program
**C.** The scheduler refuses to run it until it has pages
**D.** It causes a page fault, and the code page is loaded

**Answer:** D

**Explanation:** With pure demand paging, nothing is loaded in advance, so the first instruction faults. The OS loads that code page, and later faults load the other pages as they are touched.

**Why the other options are wrong:**
- **A.** Instructions cannot run directly from disk.
- **B.** Loading every page first is the opposite of demand paging.
- **C.** The scheduler runs it; the fault itself brings the page in.

---

#### EL-I-OS-07-0410
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Local and global replacement
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** With local page replacement, a faulting process may only replace one of its own pages. What is the main advantage over global replacement?

**A.** It always gives fewer page faults across the whole system
**B.** It lets a busy process take frames from idle processes
**C.** Its fault rate does not depend on what other processes do
**D.** It removes the need for any page replacement algorithm

**Answer:** C

**Explanation:** Under local replacement, each process keeps its own set of frames, so its performance is predictable. Global replacement often gives better overall throughput because frames can move to where they are needed.

**Why the other options are wrong:**
- **A.** Global replacement usually gives better overall throughput.
- **B.** Taking frames from other processes is global replacement.
- **D.** A replacement algorithm is still needed within each process's frames.

---

#### EL-I-OS-07-0411
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** FIFO page faults
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** With 3 frames, empty at the start, how many page faults does FIFO cause for the reference string 4, 1, 2, 4, 3, 1, 5, 4, 1?

**A.** 6
**B.** 8
**C.** 7
**D.** 9

**Answer:** C

**Explanation:** Faults on 4, 1 and 2. 4 hits. 3 faults and replaces 4. 1 hits. 5 faults and replaces 1. 4 faults and replaces 2. 1 faults and replaces 3. Total: 7.

**Why the other options are wrong:**
- **A.** The last three references, 5, 4 and 1, all fault.
- **B.** The second 4 and the first repeat of 1 are hits.
- **D.** 9 would mean every reference faults.

---

#### EL-I-OS-07-0412
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** LRU page faults
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** With 3 frames, empty at the start, how many page faults does LRU cause for the reference string 5, 2, 7, 5, 3, 2, 8, 5, 7, 2?

**A.** 6
**B.** 8
**C.** 9
**D.** 10

**Answer:** C

**Explanation:** Faults on 5, 2 and 7. 5 hits. Then 3 replaces 2, 2 replaces 7, 8 replaces 5, 5 replaces 3, 7 replaces 2 and 2 replaces 8, each the least recently used page. Only the second reference to 5 hits, so there are 9 faults.

**Why the other options are wrong:**
- **A.** 6 is the OPT result for this string.
- **B.** Only one reference hits, so there are 9 faults, not 8.
- **D.** The second reference to 5 is a hit.

---

#### EL-I-OS-07-0413
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Clock with all bits set
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** The clock algorithm has four frames in order P, Q, R and S, and every reference bit is 1. The hand points at P. Which page is replaced?

**A.** Q
**B.** P
**C.** R
**D.** S

**Answer:** B

**Explanation:** The hand clears P, Q, R and S in turn, giving each a second chance, then comes back round to P, whose bit is now 0. P is replaced. When every bit is set, clock behaves like FIFO.

**Why the other options are wrong:**
- **A.** Q's bit is cleared, but the hand passes it and returns to P first.
- **C.** R is cleared in the first sweep and is not reached again before P.
- **D.** S is the last page cleared, not the one replaced.

---

#### EL-I-OS-07-0414
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Effective access time with faults
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Memory access takes 200 ns and servicing a page fault takes 8 ms. One access in 10,000 causes a page fault. Roughly what is the effective access time?

**A.** About 200 ns
**B.** About 1 µs
**C.** About 8 µs
**D.** About 1 ms

**Answer:** B

**Explanation:** EAT ≈ 0.9999 × 200 + 0.0001 × 8,000,000 ns = 200 + 800 = 1,000 ns, which is about 1 µs. Faults make memory about five times slower here.

**Why the other options are wrong:**
- **A.** 200 ns ignores the faults completely.
- **C.** 8 µs uses 1 fault in 1,000 instead of 1 in 10,000.
- **D.** 1 ms would need about one fault in every eight accesses.

---

#### EL-I-OS-07-0415
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Fitting working sets into memory
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Five processes have working sets of 120, 80, 200, 150 and 90 frames. The machine has 600 frames. To stop thrashing, the OS will suspend one process. Which is the smallest working set it can suspend and still fit the rest?

**A.** The process with 200 frames
**B.** The process with 120 frames
**C.** None, since all of them already fit
**D.** The process with 80 frames

**Answer:** D

**Explanation:** Total demand = 120 + 80 + 200 + 150 + 90 = 640, which is 40 over. Any process of at least 40 frames would do, and the smallest of those is 80, leaving 560.

**Why the other options are wrong:**
- **A.** Suspending 200 frames works but is more than needed.
- **B.** 120 frames works but is not the smallest that does.
- **C.** 640 frames do not fit into 600.

---

#### EL-I-OS-07-0416
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Confirming thrashing
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Easy

**Question:** An admin suspects a server is thrashing. Which readings from a system monitor best confirm it?

**A.** High page fault rate and busy disk while CPU use stays low
**B.** High CPU use and an empty disk queue on the server at peak
**C.** Low network traffic and plenty of free disk space
**D.** Many open files and a large number of user logins

**Answer:** A

**Explanation:** Thrashing shows as constant page faults, the paging disk kept busy and the CPU idle because processes are waiting for pages. A monitor's averages can blur short episodes, so it helps to watch over a few minutes.

**Why the other options are wrong:**
- **B.** High CPU use with little disk activity points to a busy CPU, not thrashing.
- **C.** Network and free space say nothing about paging.
- **D.** Open files and logins do not show memory pressure.

---

#### EL-I-OS-07-0417
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** LRU simulator evicts the wrong page
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this LRU fault counter, but it reports far too many faults. What is the fix?

```python
def lru_faults(refs, n):
    frames, last, faults = [], {}, 0
    for t, p in enumerate(refs):
        if p not in frames:
            faults += 1
            if len(frames) == n:
                victim = max(frames, key=lambda q: last[q])
                frames.remove(victim)
            frames.append(p)
        last[p] = t
    return faults
```

**A.** Use len(frames) > n so that one extra page fits in memory
**B.** Update last[p] only when the page is not already loaded
**C.** Use min instead of max to evict the least recently used page
**D.** Count a fault only when a victim page has been removed

**Answer:** C

**Explanation:** max picks the page used most recently, which is often needed again at once. LRU must evict the page whose last use is oldest, which is min over the last use times.

**Why the other options are wrong:**
- **A.** Allowing more than n pages breaks the frame limit.
- **B.** last[p] must update on every reference, including hits, or recency is wrong.
- **D.** The first n loads are faults too, even with no victim.

---

#### EL-I-OS-07-0418
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Loop order and paging
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this to sum a 4,096 × 4,096 int matrix stored row by row, with 4 KB pages. It runs slowly because of paging. What is the best fix?

```c
long sum_all(int a[4096][4096]) {
    long sum = 0;
    for (int j = 0; j < 4096; j++)
        for (int i = 0; i < 4096; i++)
            sum += a[i][j];
    return sum;
}
```

**A.** Change sum from long to int so it uses less space
**B.** Make the inner loop count down from 4,095 to 0
**C.** Read each column twice so the pages stay in memory
**D.** Swap the loops so i is outer and j is inner

**Answer:** D

**Explanation:** Each row is 4,096 × 4 = 16 KB, so going down a column jumps 16 KB each step and touches a new page every access. With i outer and j inner, the loop walks each row in order and uses each page fully before moving on.

**Why the other options are wrong:**
- **A.** The size of sum does not change memory access order.
- **B.** Reversing the direction still jumps between rows.
- **C.** Reading columns twice doubles the page traffic.

---

#### EL-I-OS-07-0419
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Judging more cores for thrashing
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An analytics job has a 6 GB working set on a 4 GB machine and is thrashing. An AI assistant suggests moving it to a machine with twice as many cores and the same RAM. What is the best judgement?

**A.** Accept it, since more cores always reduce page faults
**B.** Accept it, since thrashing is caused by a slow CPU
**C.** Reject it, and add a second disk for the swap space instead
**D.** More cores will not help; add RAM or work in smaller chunks

**Answer:** D

**Explanation:** The job waits on page faults, not on CPU time, so extra cores sit idle. The fix is to make the working set fit: add memory or restructure the job to work on smaller pieces at a time.

**Why the other options are wrong:**
- **A.** Cores do not reduce how often pages must be fetched.
- **B.** Thrashing comes from too little memory, not a slow CPU.
- **C.** A faster swap disk eases the pain slightly but the job still thrashes.

---

#### EL-I-OS-07-0420
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Judging a Belady result
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Hard

**Question:** An AI assistant tested a FIFO paging simulator. For one reference string, 4 frames gave 10 faults while 3 frames gave 9, so the AI concluded the simulator is buggy. What is the best judgement?

**A.** It must be buggy, since more frames can never cause more faults
**B.** It may be correct; FIFO can show Belady's anomaly, so check by hand
**C.** It must be buggy, since FIFO and LRU always give equal counts
**D.** It is correct, so LRU must show the same increase for this string

**Answer:** B

**Explanation:** FIFO can fault more with more frames on some strings, for example 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 gives 9 faults with 3 frames and 10 with 4. The result should be checked by hand before blaming the code.

**Why the other options are wrong:**
- **A.** Belady's anomaly shows that this can happen under FIFO.
- **C.** FIFO and LRU often give different counts.
- **D.** LRU never shows Belady's anomaly.

---

#### EL-I-OS-07-0421
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Stack algorithms
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A team switches its page replacement from FIFO to LRU. Why can adding frames no longer increase the number of faults?

**A.** LRU never replaces a page once it has been loaded the first time
**B.** LRU's pages in n frames always stay a subset of its pages in n + 1 frames
**C.** LRU uses dirty bits, which FIFO does not use at all
**D.** LRU loads every page in advance, so faults no longer happen

**Answer:** B

**Explanation:** LRU is a stack algorithm: the pages it keeps with n frames are always a subset of those it keeps with n + 1. More frames can only keep more of the same pages, so faults cannot rise.

**Why the other options are wrong:**
- **A.** LRU replaces pages whenever memory is full.
- **C.** Dirty bits affect write back cost, not the anomaly.
- **D.** LRU is still a demand paging policy.

---

#### EL-I-OS-07-0422
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Cost of dirty pages
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Each disk transfer for paging takes 10 ms. On a fault, a dirty victim must be written back before the new page is read. If 40% of victims are dirty, what is the average fault service time?

**A.** 10 ms
**B.** 14 ms
**C.** 20 ms
**D.** 12 ms

**Answer:** B

**Explanation:** Clean victim: one read, 10 ms. Dirty victim: one write and one read, 20 ms. Average = 0.6 × 10 + 0.4 × 20 = 6 + 8 = 14 ms.

**Why the other options are wrong:**
- **A.** 10 ms ignores the write backs.
- **C.** 20 ms assumes every victim is dirty.
- **D.** 12 ms uses 20% dirty instead of 40%.

---

#### EL-I-OS-07-0423
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Feedback that causes thrashing
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An old batch system admits more jobs whenever CPU utilisation falls. During a busy period, it kept adding jobs and the system became almost unusable. Why did the rule backfire?

**A.** The CPU was overheating, so it slowed down whenever jobs arrived
**B.** More jobs always means less CPU use, so the rule had no effect
**C.** The disk was too empty, so the jobs had nowhere to store results
**D.** Low CPU use came from paging, so new jobs only deepened thrashing

**Answer:** D

**Explanation:** Once processes lack frames, they wait on page faults and the CPU looks idle. The rule saw idle CPU and added jobs, which took even more frames and made faults worse, a feedback loop into thrashing.

**Why the other options are wrong:**
- **A.** Temperature has nothing to do with this pattern.
- **B.** More jobs usually raise CPU use until memory runs short.
- **C.** Disk space is not what limited the system.

---

#### EL-I-OS-07-0424
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Page fault frequency control
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An OS watches each process's page fault rate. Process A is far above the upper limit, while process B is far below the lower limit. What should the OS do?

**A.** Move frames from B to A
**B.** Move frames from A to B
**C.** Suspend B so that A gets the CPU
**D.** Leave both alone, since rates even out

**Answer:** A

**Explanation:** A high fault rate means a process has too few frames, and a very low one means it has more than it needs. Shifting frames from B to A brings both rates into range.

**Why the other options are wrong:**
- **B.** This makes A's faults worse and wastes frames on B.
- **C.** Suspending B gives A no extra frames by itself if frames are not moved.
- **D.** Without action, A keeps faulting heavily.

---

#### EL-I-OS-07-0425
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Restarting a faulting instruction
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An instruction that copies a block of memory faults halfway through because its destination page is on disk. What must the hardware and OS support for demand paging to work?

**A.** Restarting or resuming the instruction after the page is loaded
**B.** Skipping the instruction and moving on to the next one
**C.** Ending the process, since faults inside instructions are fatal
**D.** Running the rest of the instruction directly on the disk

**Answer:** A

**Explanation:** After loading the page, the OS must let the instruction run again or continue from where it stopped, with the same result as if no fault had happened. Without this, demand paging would corrupt programs.

**Why the other options are wrong:**
- **B.** Skipping instructions would corrupt the program.
- **C.** Such faults are normal under demand paging.
- **D.** Instructions cannot run on the disk.

---

#### EL-I-OS-07-0426
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Looping over more pages than frames
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A program repeatedly loops over pages 1, 2, 3, 4, 1, 2, 3, 4 and so on, and it has only 3 frames. What fraction of references fault under LRU once the loop is running?

**A.** About a quarter of references fault
**B.** About half of the references fault
**C.** Every reference faults
**D.** No references fault after the first pass

**Answer:** C

**Explanation:** When page 4 is needed, the least recently used page is 1, which is exactly the page needed next. Each eviction removes the next page, so every reference faults. OPT would do much better on this pattern.

**Why the other options are wrong:**
- **A.** LRU evicts the next needed page every time, not one in four.
- **B.** No reference ever finds its page still in memory.
- **D.** Four pages cannot all stay in three frames.

---

#### EL-I-OS-07-0427
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Clock or exact LRU
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A team building an OS must choose between exact LRU, which records the time of every memory access, and the clock algorithm. Which is better?

**A.** Exact LRU, since recording every access costs almost nothing
**B.** Clock, since it approximates LRU cheaply with one bit per page
**C.** Clock, since it always gives fewer faults than exact LRU
**D.** Exact LRU, since clock suffers from Belady's anomaly every time

**Answer:** B

**Explanation:** Recording a timestamp on every access would slow every instruction. Clock uses the hardware reference bit and a sweeping pointer to get close to LRU at a tiny cost.

**Why the other options are wrong:**
- **A.** Updating a timestamp on every access is very expensive.
- **C.** Clock usually faults slightly more than exact LRU; its win is cost.
- **D.** Clock does not suffer the anomaly on every string.

---

#### EL-I-OS-07-0428
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Protecting a real time encoder
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A machine runs a live video encoder alongside batch jobs. The encoder must never slow down because other jobs grab its memory. Which replacement scope fits best?

**A.** Global replacement, so any job can take any frame
**B.** No replacement, so faults are simply ignored
**C.** Local replacement, so the encoder keeps its own frames
**D.** Random replacement across all processes at once

**Answer:** C

**Explanation:** With local replacement, other processes cannot take the encoder's frames, so its fault rate stays predictable. Global replacement could let batch jobs steal its pages.

**Why the other options are wrong:**
- **A.** Global replacement lets batch jobs take the encoder's frames.
- **B.** Faults cannot be ignored; pages must be loaded.
- **D.** Random replacement across processes gives no protection.

---

#### EL-I-OS-07-0429
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Fixing faults on a database server
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A database server reads randomly across 32 GB of frequently used data but has only 16 GB of RAM. Page faults dominate its response time. Which fix is best?

**A.** Add RAM so the frequently used data fits
**B.** Switch from LRU to FIFO page replacement now
**C.** Add CPU cores to process faults in parallel
**D.** Lower the database's scheduling priority

**Answer:** A

**Explanation:** With random access over 32 GB, about half of all accesses miss in 16 GB, whatever the policy. Making memory big enough for the frequently used data removes most faults.

**Why the other options are wrong:**
- **B.** FIFO is usually worse than LRU and cannot fix a capacity shortfall.
- **C.** Faults wait on the disk, not the CPU.
- **D.** Priority does not reduce memory demand.

---

#### EL-I-OS-07-0430
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** When prepaging pays off
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Prepaging loads a group of pages at start up instead of waiting for each fault. For which program is it most worthwhile?

**A.** A short command tool that touches nearly all of its 50 pages at once
**B.** A 2 GB design suite that uses only a few menus in a session
**C.** A server that has been running for weeks with a stable working set
**D.** A program whose pages are all shared with another running process

**Answer:** A

**Explanation:** If most prepaged pages will be used, loading them together saves many separate faults. For a large app that touches few pages, prepaging wastes disk time and memory on pages never used.

**Why the other options are wrong:**
- **B.** Most of the suite's pages would be loaded for nothing.
- **C.** A long running server's pages are already in memory.
- **D.** Shared pages are already resident, so there is little to gain.

---

#### EL-I-OS-07-0431
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Judging turning off swap
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A server sometimes thrashes when demand exceeds its RAM. An AI assistant suggests disabling swap entirely "so thrashing can never happen". What is the best judgement?

**A.** Accept it, since swap space is never used by modern systems
**B.** It stops paging, but processes get killed when memory runs out
**C.** Accept it, since without swap the RAM effectively doubles
**D.** Reject it, since disabling swap makes the CPU run more slowly

**Answer:** B

**Explanation:** With no swap, the OS cannot move pages out, so when memory is exhausted it must kill processes. The real fix is to reduce load or add RAM so that working sets fit.

**Why the other options are wrong:**
- **A.** Systems still use swap under memory pressure.
- **C.** Disabling swap does not add any RAM.
- **D.** Swap settings do not change CPU speed.

---

#### EL-I-OS-07-0432
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Judging a claim that LRU is optimal
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** An AI assistant's lecture notes say: "LRU is the optimal page replacement algorithm." What is the best judgement?

**A.** Wrong; OPT is optimal, and LRU only approximates it in practice
**B.** Correct; LRU always gives the fewest faults for any string
**C.** Wrong; FIFO is the optimal algorithm in every case
**D.** Correct; LRU and OPT are two names for the same method

**Answer:** A

**Explanation:** OPT, which evicts the page used furthest in the future, gives the fewest possible faults but needs knowledge of the future. LRU uses the past to guess the future and often does well, but it is not optimal.

**Why the other options are wrong:**
- **B.** LRU can do much worse than OPT, for example on looping patterns.
- **C.** FIFO is generally worse than LRU.
- **D.** OPT looks at the future and LRU at the past, so they differ.

---

#### EL-I-OS-07-0433
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Deciding whether to buy RAM
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** A manager asks whether a file server needs more RAM. A junior admin shows one screenshot of "free memory: 3%". What is the better way to decide?

**A.** Track page in rates and working sets over a week of normal load
**B.** Buy RAM at once, since 3% free memory means the server is failing
**C.** Restart the server, then check the free memory figure again
**D.** Ask users whether the server feels slower than it used to

**Answer:** A

**Explanation:** Low free memory alone is normal, since the OS uses spare RAM for caching. Steady high page in rates under normal load show real memory pressure. Watching over a week covers peaks that one snapshot would miss.

**Why the other options are wrong:**
- **B.** Low free memory is often just cache, not a shortage.
- **C.** A restart empties caches and hides the real pattern.
- **D.** Feelings are not a reliable measurement.

---

#### EL-I-OS-07-0434
- **Course:** Operating Systems
- **Subtopic:** 7. Virtual memory, demand paging, thrashing
- **Topic:** Judging an in memory image cache
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An AI assistant built a photo app that keeps up to 500 MB of decoded images in memory on phones with 2 GB of RAM. Users report the app being closed in the background. What is the best judgement?

**A.** Use a bounded cache that drops old images, since memory is shared
**B.** Keep it, since the phone can always page the images out to disk
**C.** Increase the cache to 1 GB so fewer images need decoding again
**D.** Store the images in the CPU cache to avoid using RAM entirely

**Answer:** A

**Explanation:** On a phone, the OS reclaims memory by closing apps that use a lot of it. A small cache that evicts least recently used images keeps the app within a reasonable memory budget.

**Why the other options are wrong:**
- **B.** Phones often kill apps rather than page large amounts to storage.
- **C.** A larger cache makes the app even more likely to be killed.
- **D.** The CPU cache is tiny and cannot be controlled like this.

---

#### EL-I-OS-08-0435
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** File descriptors
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A C program calls open() on a marks file, and the call succeeds. What does it get back?

**A.** A copy of the whole file loaded into the program's memory
**B.** The disk block address where the file begins on disk
**C.** A small integer that refers to the open file in later calls
**D.** The name of the directory that contains the file

**Answer:** C

**Explanation:** open() returns a file descriptor, an index into the process's table of open files. Later read(), write() and close() calls use this number to tell the kernel which file is meant.

**Why the other options are wrong:**
- **A.** open() does not read the file's contents.
- **B.** Block addresses stay inside the file system; programs never see them.
- **D.** The directory name is not returned by open().

---

#### EL-I-OS-08-0436
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Directories
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** In a Unix style file system, what does a directory mainly store?

**A.** The full contents of every file that lives inside it
**B.** The access history of every user who opened its files
**C.** A list of names, each linked to the file's metadata record
**D.** A copy of the free space bitmap for its own files

**Answer:** C

**Explanation:** A directory maps file names to the records, such as inodes, that hold each file's size, owner, permissions and block locations.

**Why the other options are wrong:**
- **A.** File contents live in data blocks, not inside directories.
- **B.** Directories do not log who opened files.
- **D.** Free space is tracked once for the whole file system.

---

#### EL-I-OS-08-0437
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Hard links
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A user creates a hard link named report2 to an existing file named report. What is report2?

**A.** Another name for the same file and its data
**B.** A small file that holds the path to report
**C.** A full copy of report stored in new blocks
**D.** A compressed backup of report for recovery

**Answer:** A

**Explanation:** A hard link is another directory entry pointing to the same file record. Both names are equal; the data stays until every name is removed.

**Why the other options are wrong:**
- **B.** A file holding a path is a symbolic, or soft, link.
- **C.** A hard link copies nothing.
- **D.** Links do not compress or back up data.

---

#### EL-I-OS-08-0438
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Seek time
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** On a hard disk, what is seek time?

**A.** The time for the sector to rotate under the head
**B.** The time to move the data across the cable
**C.** The time the OS spends choosing the next request
**D.** The time to move the arm to the right track

**Answer:** D

**Explanation:** Seek time is the mechanical movement of the arm across the platter. It is usually the largest part of a random access, which is why disk scheduling tries to reduce arm movement.

**Why the other options are wrong:**
- **A.** Waiting for the sector to come round is rotational latency.
- **B.** Moving data across the interface is transfer time.
- **C.** Scheduling decisions take far less time than seeks.

---

#### EL-I-OS-08-0439
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Access control lists
- **Level:** Understand
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** A finance folder has a list attached to it saying exactly which users may read it and which may change it. What is this list called?

**A.** A page table
**B.** A file allocation table
**C.** An access control list
**D.** A process control block

**Answer:** C

**Explanation:** An access control list stores, for one object, the users or groups allowed to use it and what each may do.

**Why the other options are wrong:**
- **A.** A page table maps pages to frames.
- **B.** A file allocation table tracks which blocks belong to which file.
- **D.** A PCB holds the state of a process.

---

#### EL-I-OS-08-0440
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Linked allocation
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A file system stores each file as a chain of blocks, with each block pointing to the next. What is the main weakness of this method?

**A.** Free space becomes scattered so files cannot grow at all
**B.** Reaching a block far into the file means following many pointers
**C.** Each file needs one large index block even when tiny
**D.** Files must be stored in one continuous run of blocks

**Answer:** B

**Explanation:** To read block 500, the system must follow the chain from the start, one block at a time. Linked allocation is fine for sequential reading but slow for direct access.

**Why the other options are wrong:**
- **A.** Linked allocation lets files grow into any free block.
- **C.** An index block per file is part of indexed allocation.
- **D.** Continuous runs belong to contiguous allocation.

---

#### EL-I-OS-08-0441
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Hypervisors
- **Level:** Understand
- **GA:** GA2
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A university server runs four virtual machines, each with its own OS. What is the software that creates and manages them called?

**A.** A compiler
**B.** A device driver
**C.** A file system
**D.** A hypervisor

**Answer:** D

**Explanation:** A hypervisor sits between the hardware and the virtual machines, giving each one virtual CPUs, memory and devices, and keeping them isolated from each other.

**Why the other options are wrong:**
- **A.** A compiler translates source code into machine code.
- **B.** A device driver controls one kind of hardware device.
- **C.** A file system organises data on storage.

---

#### EL-I-OS-08-0442
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Least privilege
- **Level:** Understand
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** A nightly backup service needs only to read the student records folder. The admin gives its account read access to that folder and nothing else. Which principle is this?

**A.** Defence in depth
**B.** Security through obscurity
**C.** Least privilege
**D.** Separation of duty

**Answer:** C

**Explanation:** Least privilege means each program or user gets only the access its job needs. If the backup account is ever compromised, the attacker cannot change or delete records.

**Why the other options are wrong:**
- **A.** Defence in depth means using several layers of protection.
- **B.** Obscurity relies on hiding details, which is not what is happening.
- **D.** Separation of duty splits a sensitive task between people.

---

#### EL-I-OS-08-0443
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** SCAN and LOOK
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** How does the LOOK disk scheduling algorithm differ from SCAN?

**A.** It serves the request closest to the head each time, in any order
**B.** It reverses at the last request in each direction, not the disk's end
**C.** It serves requests strictly in the order in which they arrived
**D.** It jumps back to cylinder 0 after every single request it serves

**Answer:** B

**Explanation:** SCAN always travels to the end of the disk before reversing. LOOK turns around as soon as there are no more requests ahead, which saves the wasted travel to the edge.

**Why the other options are wrong:**
- **A.** That describes SSTF.
- **C.** That describes FCFS.
- **D.** Jumping back after every request is not any standard algorithm.

---

#### EL-I-OS-08-0444
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Mounting
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An admin attaches a new data disk so that its files appear under a folder named data. What is this step called?

**A.** Formatting the file system
**B.** Journaling the file system
**C.** Defragmenting the file system
**D.** Mounting the file system

**Answer:** D

**Explanation:** Mounting attaches a file system to a point in the existing directory tree, called the mount point. After that, paths under that point lead into the new disk.

**Why the other options are wrong:**
- **A.** Formatting creates an empty file system; it does not attach it.
- **B.** Journaling is a crash recovery technique.
- **C.** Defragmenting rearranges blocks for speed.

---

#### EL-I-OS-08-0445
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Mirroring
- **Level:** Understand
- **GA:** GA2
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A clinic's records server writes every block to two identical disks at once. What does this mirroring provide, and at what cost?

**A.** It survives one disk failing, but half the raw space holds copies
**B.** It doubles write speed, but either disk failing loses all data
**C.** It encrypts all records, but reading becomes twice as slow
**D.** It removes the need for backups, at no cost in disk space

**Answer:** A

**Explanation:** With mirroring, either disk holds a full copy, so the server keeps working if one fails. The price is that two disks store only one disk's worth of data. Backups are still needed against deletion and corruption.

**Why the other options are wrong:**
- **B.** Striping without copies gives speed but no protection.
- **C.** Mirroring does not encrypt anything.
- **D.** Mirroring copies deletions and corruption, so backups are still needed.

---

#### EL-I-OS-08-0446
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Octal permissions
- **Level:** Apply
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** An admin sets a payroll file's permissions to 640. What can the owner, the group and others do?

**A.** Owner reads and writes; group reads; others have no access
**B.** Owner reads, writes and runs; group reads; others read
**C.** Owner reads; group reads and writes; others have no access
**D.** Owner reads and writes; group has no access; others read

**Answer:** A

**Explanation:** Each digit is read (4) + write (2) + execute (1). 6 = read and write for the owner, 4 = read for the group, 0 = nothing for others.

**Why the other options are wrong:**
- **B.** 7 would be needed for the owner to run it, and others get 0, not read.
- **C.** This swaps the owner and group digits.
- **D.** The group digit is 4 and the others digit is 0, not the reverse.

---

#### EL-I-OS-08-0447
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** FCFS disk scheduling
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** The disk head is at cylinder 100. Requests arrive in the order 40, 150, 90, 180, 20. Using FCFS, what is the total head movement?

**A.** 240 cylinders
**B.** 400 cylinders
**C.** 320 cylinders
**D.** 480 cylinders

**Answer:** D

**Explanation:** Movement = |100 − 40| + |40 − 150| + |150 − 90| + |90 − 180| + |180 − 20| = 60 + 110 + 60 + 90 + 160 = 480.

**Why the other options are wrong:**
- **A.** 240 is the SSTF total for these requests.
- **B.** Recheck the last move from 180 to 20, which is 160.
- **C.** This leaves out one of the long moves.

---

#### EL-I-OS-08-0448
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Double indirect blocks
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A file system uses 4 KB (2¹² byte) blocks and 4 byte block pointers. How much file data can a single double indirect pointer reach?

**A.** 2²² bytes
**B.** 2³² bytes
**C.** 2³⁰ bytes
**D.** 2³⁴ bytes

**Answer:** B

**Explanation:** One block holds 2¹² ÷ 4 = 2¹⁰ pointers. A double indirect pointer reaches 2¹⁰ × 2¹⁰ = 2²⁰ data blocks, and 2²⁰ × 2¹² bytes = 2³² bytes.

**Why the other options are wrong:**
- **A.** 2²² bytes is what a single indirect pointer reaches.
- **C.** This uses 1 KB blocks for the data.
- **D.** This uses 16 KB blocks for the data.

---

#### EL-I-OS-08-0449
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** C-SCAN head movement
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A disk has cylinders 0 to 199. The head is at 60 moving towards higher numbers. Requests are 95, 180, 35, 150, 20, 10 and 190. Using C-SCAN, the head goes to 199, returns to 0, then continues upwards. Counting the return sweep, what is the total head movement?

**A.** 174 cylinders
**B.** 328 cylinders
**C.** 373 cylinders
**D.** 230 cylinders

**Answer:** C

**Explanation:** Up from 60 to 199 = 139, serving 95, 150, 180 and 190. Return from 199 to 0 = 199. Up from 0 to 35 = 35, serving 10, 20 and 35. Total = 139 + 199 + 35 = 373.

**Why the other options are wrong:**
- **A.** 174 leaves out the 199 cylinder return sweep.
- **B.** 328 is the SCAN total, which reverses instead of jumping back.
- **D.** 230 is the SSTF total.

---

#### EL-I-OS-08-0450
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Disk access time
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A hard disk spins at 6,000 rotations per minute and has an average seek time of 4 ms. It transfers data at 10⁸ bytes per second. What is the average time to read a 400,000 byte block stored together on one track?

**A.** 8 ms
**B.** 18 ms
**C.** 13 ms
**D.** 9 ms

**Answer:** C

**Explanation:** One rotation = 60 s ÷ 6,000 = 10 ms, so average rotational latency is half that, 5 ms. Transfer = 400,000 ÷ 10⁸ = 4 ms. Total = 4 + 5 + 4 = 13 ms.

**Why the other options are wrong:**
- **A.** 8 ms leaves out the rotational latency.
- **B.** 18 ms uses a full rotation instead of half.
- **D.** 9 ms leaves out the transfer time.

---

#### EL-I-OS-08-0451
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Finding what fills a disk
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Easy

**Question:** A file server's disk is 98% full, and the admin needs to find which folders are using the space. Which tool class fits best?

**A.** A network packet capture tool on the server's port
**B.** A CPU profiler that samples running functions
**C.** A disk usage analyser that totals space by folder
**D.** A password strength checker for user accounts

**Answer:** C

**Explanation:** A disk usage analyser walks the directory tree and adds up file sizes per folder, pointing straight at the largest. Its limits are that scanning a large disk takes time and the result is a snapshot.

**Why the other options are wrong:**
- **A.** Packet capture shows network traffic, not disk use.
- **B.** A CPU profiler shows where time goes, not where space goes.
- **D.** Password checks have nothing to do with disk space.

---

#### EL-I-OS-08-0452
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Over permissive folders
- **Level:** Apply
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An AI assistant's deployment script runs chmod 777 on a website's uploads folder "to fix permission errors". What is the best change?

**A.** Keep 777, since uploaded files are not sensitive at all
**B.** Set 000, so that nobody can write anything to the folder
**C.** Give write access only to the web server's own account
**D.** Set 777 on the parent folders too, so errors cannot return

**Answer:** C

**Explanation:** 777 lets every user on the machine read, change and run files there, which invites tampering. Making the web server's account the owner and granting write access to it alone fixes the error with the least privilege.

**Why the other options are wrong:**
- **A.** Anyone on the system could plant or change files.
- **B.** 000 blocks the uploads the site needs to save.
- **D.** Opening parent folders widens the hole.

---

#### EL-I-OS-08-0453
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Safe configuration writes
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant's code rewrites a router's configuration file in place. After a power cut during a save, the file is half written and the router will not start. What is the best fix?

**A.** Write the file twice in place so one copy is always complete
**B.** Write to a temporary file, flush it, then rename it over the old one
**C.** Open the file in append mode instead of rewriting the contents
**D.** Lower the file's permissions so the save cannot be interrupted

**Answer:** B

**Explanation:** Renaming within one file system is atomic, so after a crash the name points either to the complete old file or to the complete new one. Flushing first makes sure the new data is on disk before the switch.

**Why the other options are wrong:**
- **A.** A crash during either write still leaves a damaged file.
- **C.** Appending mixes old and new settings.
- **D.** Permissions do not stop power cuts.

---

#### EL-I-OS-08-0454
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Checking an AI bitmap estimate
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** For a 2⁴⁰ byte disk with 4 KB (2¹² byte) blocks, an AI assistant says a free space bitmap needs 256 MB. What is the correct size, and what went wrong?

**A.** 32 MB; it used one byte per block instead of one bit
**B.** 256 MB; the estimate is already correct
**C.** 8 MB; it should have divided by 32 bits instead
**D.** 1 GB; it forgot that each block needs four bits

**Answer:** A

**Explanation:** Blocks = 2⁴⁰ ÷ 2¹² = 2²⁸. One bit each gives 2²⁸ bits = 2²⁵ bytes = 32 MB. The AI's 256 MB is 2²⁸ bytes, a byte per block.

**Why the other options are wrong:**
- **B.** A bitmap needs one bit per block, not one byte.
- **C.** Dividing by 32 has no basis in the bitmap design.
- **D.** A bitmap uses one bit per block.

---

#### EL-I-OS-08-0455
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Deleting one hard link
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A file has two hard links, notes and notes2. The user deletes notes. What happens to the data?

**A.** It stays, since notes2 still refers to it
**B.** It is erased at once, along with notes2
**C.** It stays, but notes2 now points to nothing
**D.** It is moved into a separate recovery area

**Answer:** A

**Explanation:** The file record keeps a link count. Deleting notes lowers the count from 2 to 1, so the data and metadata remain and notes2 still works. The space is freed only when the count reaches 0.

**Why the other options are wrong:**
- **B.** Other links keep the file alive.
- **C.** A dangling path is what happens with a soft link, not a hard link.
- **D.** No recovery area is involved in removing a name.

---

#### EL-I-OS-08-0456
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Starvation under SSTF
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A hospital imaging server uses SSTF. New requests keep arriving near the middle cylinders, and a request at cylinder 5 waits for minutes. Why?

**A.** Nearer requests always win, so the far request keeps being skipped
**B.** SSTF serves requests by arrival time, and it arrived last
**C.** SSTF only moves the head towards higher cylinder numbers
**D.** Requests below cylinder 10 are always served last by design

**Answer:** A

**Explanation:** SSTF picks the closest request every time. As long as new requests keep appearing near the head, a far request is never the closest, so it starves. SCAN or C-SCAN bound the wait.

**Why the other options are wrong:**
- **B.** SSTF ignores arrival time.
- **C.** SSTF moves in either direction.
- **D.** There is no special rule for low cylinders.

---

#### EL-I-OS-08-0457
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** External fragmentation on disk
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A video store uses contiguous file allocation. The disk has 5 GB free, but saving a 2 GB file fails with "no space". What is the cause?

**A.** The disk has a 1 GB limit on the size of any single file
**B.** Contiguous allocation can only store files under 1 GB
**C.** The free space bitmap is too small to count 5 GB
**D.** The free space is split into pieces each smaller than 2 GB

**Answer:** D

**Explanation:** Contiguous allocation needs one unbroken run of free blocks. If the 5 GB is scattered in gaps under 2 GB, no run is long enough. This is external fragmentation; compaction or another allocation method fixes it.

**Why the other options are wrong:**
- **A.** Nothing in the scenario sets a per file limit.
- **B.** Contiguous allocation can store large files if a long enough run exists.
- **C.** The bitmap has a bit for every block, whatever the total.

---

#### EL-I-OS-08-0458
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Crash between two metadata updates
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A file system adds a block to a file's record, but the power fails before it marks that block as used in the free space bitmap. What problem can follow?

**A.** The same block may later be given to a second file
**B.** The file loses all of its blocks when the power returns
**C.** The free space bitmap shrinks to half of its original size
**D.** The disk's cylinder numbering changes after the restart

**Answer:** A

**Explanation:** The bitmap still says the block is free, so a later allocation could hand it to another file, and both files would overwrite each other's data. A consistency check or a journal repairs this.

**Why the other options are wrong:**
- **B.** The file's record still lists its blocks.
- **C.** The bitmap's size never changes.
- **D.** Disk geometry is not affected by a crash.

---

#### EL-I-OS-08-0459
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Direct access cost by allocation method
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A program needs block 1,000 of a large file. Roughly how many disk reads does it take with linked allocation, compared with single level indexed allocation, if nothing is cached?

**A.** About 2 with linked; about 1,000 with indexed
**B.** About 1,000 with both methods
**C.** About 1,000 with linked; about 2 with indexed
**D.** About 2 with both methods

**Answer:** C

**Explanation:** With linked allocation each block holds the pointer to the next, so reaching block 1,000 means reading all the blocks before it. With indexed allocation, one read of the index block gives the address, and one more read fetches the data.

**Why the other options are wrong:**
- **A.** This swaps the two methods.
- **B.** The index block avoids walking the chain.
- **D.** The chain must be followed with linked allocation.

---

#### EL-I-OS-08-0460
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Directory permissions block access
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** Ali's file marks.txt has permissions rw-r--r--, but it sits in his folder with permissions rwx------. Sara, in Ali's group, cannot read the file. Why?

**A.** The file needs execute permission before anyone else can read it
**B.** Group members can never read a file owned by another user
**C.** The file permissions override the folder, so this must be a bug
**D.** She has no execute right on the folder, so she cannot reach the file

**Answer:** D

**Explanation:** To open a file by path, a user needs execute permission on every folder along the way. The folder gives group and others nothing, so Sara cannot pass through it, even though the file itself allows reading.

**Why the other options are wrong:**
- **A.** Reading a file needs read permission, not execute.
- **B.** The file's group bits allow reading.
- **C.** Folder permissions apply as well as file permissions.

---

#### EL-I-OS-08-0461
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Isolation of containers and VMs
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An attacker exploits a kernel bug from inside a workload. Why is the damage usually wider if the workload ran in a container rather than a virtual machine?

**A.** Containers run with no permissions, so attackers reach everything
**B.** VMs have no kernel, so there is nothing for attackers to exploit
**C.** A container shares the host kernel; a VM has its own guest kernel
**D.** Containers always run on separate physical servers from the host

**Answer:** C

**Explanation:** Every container on a host uses the same kernel, so a kernel exploit can reach the host and its other containers. A VM's guest kernel is separated from the host by the hypervisor, which adds a further barrier.

**Why the other options are wrong:**
- **A.** Containers have permissions; the issue is the shared kernel.
- **B.** Each VM runs a full OS with its own kernel.
- **D.** Containers run on the host itself.

---

#### EL-I-OS-08-0462
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Random versus sequential reads
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A hard disk serves random 4,000 byte reads at about 10 ms each, but streams sequential data at 10⁸ bytes per second. About how many times faster is sequential reading?

**A.** About 25 times
**B.** About 2,500 times
**C.** About 10 times
**D.** About 250 times

**Answer:** D

**Explanation:** Random: 100 reads per second × 4,000 bytes = 4 × 10⁵ bytes per second. Sequential: 10⁸ bytes per second. Ratio = 10⁸ ÷ (4 × 10⁵) = 250.

**Why the other options are wrong:**
- **A.** This is off by a factor of 10.
- **B.** This is off by a factor of 10 the other way.
- **C.** This compares the wrong figures.

---

#### EL-I-OS-08-0463
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Surviving a disk failure
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A small clinic's records server has two disks and must keep working if one disk fails. Which set up is best?

**A.** Stripe data across both disks for double the speed
**B.** Use one disk only and keep the other on a shelf
**C.** Split the records, half on each disk, with no copies
**D.** Mirror the two disks, plus regular off site backups

**Answer:** D

**Explanation:** Mirroring keeps a full copy on each disk, so one failure does not stop the server. Off site backups still protect against deletion, ransomware and fire, which mirroring copies straight across.

**Why the other options are wrong:**
- **A.** Striping loses everything if either disk fails.
- **B.** A disk on a shelf does not keep the server running.
- **C.** Losing either disk loses half the records.

---

#### EL-I-OS-08-0464
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Group based permissions
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** A course server has 200 students and 5 teaching assistants. TAs must edit the marks folder; students must only read the notes folder. Which approach is best?

**A.** Add all 205 users one by one to each folder's access list
**B.** Give everyone write access and trust them not to misuse it
**C.** Make a TA group and a student group, with rights set per group
**D.** Share one TA login with all 5 teaching assistants

**Answer:** C

**Explanation:** Groups let the admin set rights once per role. Adding or removing a person is then one change to a group, not 205 changes to folders.

**Why the other options are wrong:**
- **A.** Per user entries work but are slow and easy to get wrong.
- **B.** Write access for students lets marks be changed.
- **D.** Shared logins remove accountability.

---

#### EL-I-OS-08-0465
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Allocation for a video archive
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A TV channel archives recordings of several gigabytes each. Files are written once and later read from start to end. Which file allocation approach suits best?

**A.** Contiguous runs of blocks, so reads stream with few seeks
**B.** Linked allocation, so each block can sit anywhere on disk
**C.** One small block per file, with the rest stored elsewhere
**D.** Indexed allocation with blocks deliberately scattered

**Answer:** A

**Explanation:** Large runs of adjacent blocks let the disk read sequentially with very little arm movement. Since files do not grow after writing, the usual weakness of contiguous allocation, difficulty growing, does not matter.

**Why the other options are wrong:**
- **B.** Scattered blocks force many seeks during playback.
- **C.** A single small block cannot hold a recording.
- **D.** Scattering blocks wastes the benefit of sequential reading.

---

#### EL-I-OS-08-0466
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Judging claims about deletion
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An AI assistant tells a clinic that deleting patient files from an old disk before selling it makes the data unrecoverable. What is the best judgement?

**A.** Correct; deleted files are overwritten with zeros straight away
**B.** Wrong; deletion usually just frees blocks, so wipe the disk securely
**C.** Correct; once the folder is empty, the data no longer exists
**D.** Wrong; only formatting the disk twice removes the data safely

**Answer:** B

**Explanation:** Deleting a file removes its name and marks its blocks free, but the bytes stay until something overwrites them. Recovery tools can read them. A secure wipe or physical destruction is needed before disposal.

**Why the other options are wrong:**
- **A.** Most file systems do not overwrite data on deletion.
- **C.** The blocks keep their old contents until reused.
- **D.** A quick format also leaves most data in place.

---

#### EL-I-OS-08-0467
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Sandboxing student code
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An AI assistant designs an autograder that runs untrusted student programs in containers on the university's main server. What is the best judgement?

**A.** Containers are fully isolated, so no further care is needed
**B.** Containers share the host kernel; use VMs or a hardened sandbox
**C.** Run the code directly on the host, since containers add overhead
**D.** Containers are unsafe, so ban all code submissions instead

**Answer:** B

**Explanation:** Untrusted code is exactly what may try to exploit the shared kernel. Running it in virtual machines, or in a tightly restricted sandbox with no network and strict limits, gives stronger isolation.

**Why the other options are wrong:**
- **A.** A shared kernel is a weaker boundary than a hypervisor.
- **C.** Running directly on the host gives no isolation at all.
- **D.** Safer isolation makes submissions possible; banning them is unnecessary.

---

#### EL-I-OS-08-0468
- **Course:** Operating Systems
- **Subtopic:** 8. File systems, disk scheduling, protection
- **Topic:** Detecting changes to system files
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** A bank wants to know if anyone changes the system programs on its servers. Which tool class fits best?

**A.** A disk defragmenter, since changed files break into fragments
**B.** A CPU usage graph, since changes always raise CPU use
**C.** A spell checker run across all of the system folders
**D.** A file integrity monitor, though it needs a trusted starting baseline

**Answer:** D

**Explanation:** A file integrity monitor records hashes of important files and alerts when they change. Its limits are that the baseline must be taken while the system is known to be clean, and it reports changes after they happen.

**Why the other options are wrong:**
- **A.** Defragmenting does not detect changes.
- **B.** CPU use does not reliably reveal file tampering.
- **C.** Spelling has nothing to do with binary files.

---

## Scenario and number register for this part

Kept so that waves 2 and 3 never reuse a scenario or number set.

| Item | Topic | Scenario and number set |
|---|---|---|
| 07-0403 | Demand paging | pages loaded only when first touched |
| 07-0404 | Valid and invalid bits | access to a page not in memory |
| 07-0405 | Page fault handling | order of steps in a page fault |
| 07-0406 | Backing store | where paged out pages live |
| 07-0407 | Reference bit | hardware sets a bit on access |
| 07-0408 | Locality of reference | why small memory still works |
| 07-0409 | Pure demand paging at start | process starts with no pages loaded |
| 07-0410 | Local and global replacement | victim chosen from own frames only |
| 07-0411 | FIFO page faults | 3 frames FIFO, string 4 1 2 4 3 1 5 4 1 |
| 07-0412 | LRU page faults | 3 frames LRU, string 5 2 7 5 3 2 8 5 7 2 |
| 07-0413 | Clock with all bits set | clock with P1 Q1 R1 S1, hand at P |
| 07-0414 | Effective access time with faults | 200 ns memory, 8 ms fault, 1 in 10,000 |
| 07-0415 | Fitting working sets into memory | working sets 120, 80, 200, 150, 90; 600 frames |
| 07-0416 | Confirming thrashing | which metrics show thrashing |
| 07-0417 | LRU simulator evicts the wrong page | AI LRU simulator uses max instead of min |
| 07-0418 | Loop order and paging | column wise traversal of a large row major matrix |
| 07-0419 | Judging more cores for thrashing | AI says add cores to a thrashing analytics job |
| 07-0420 | Judging a Belady result | AI calls simulator buggy because 4 frames gave more faults |
| 07-0421 | Stack algorithms | switch from FIFO to LRU, adding frames now safe |
| 07-0422 | Cost of dirty pages | 10 ms per transfer, 40% of victims dirty |
| 07-0423 | Feedback that causes thrashing | scheduler adds jobs when CPU use falls |
| 07-0424 | Page fault frequency control | process A faults a lot, process B hardly at all |
| 07-0425 | Restarting a faulting instruction | fault in the middle of an instruction |
| 07-0426 | Looping over more pages than frames | loop over pages 1 2 3 4 repeatedly with 3 frames |
| 07-0427 | Clock or exact LRU | designing replacement for a general OS |
| 07-0428 | Protecting a real time encoder | video encoder must keep its frames |
| 07-0429 | Fixing faults on a database server | 32 GB of hot data, 16 GB RAM, random access |
| 07-0430 | When prepaging pays off | short tool touching all its pages versus large app touching few |
| 07-0431 | Judging turning off swap | AI suggests disabling swap to stop thrashing |
| 07-0432 | Judging a claim that LRU is optimal | AI says LRU is the optimal algorithm |
| 07-0433 | Deciding whether to buy RAM | buy RAM decision, snapshot versus week of monitoring |
| 07-0434 | Judging an in memory image cache | AI caches 500 MB of images on a 2 GB phone |
| 08-0435 | File descriptors | what open() returns |
| 08-0436 | Directories | what a directory stores |
| 08-0437 | Hard links | second name for the same file |
| 08-0438 | Seek time | hard disk arm movement |
| 08-0439 | Access control lists | ACL on a shared finance folder |
| 08-0440 | Linked allocation | weakness of linked file allocation |
| 08-0441 | Hypervisors | software that runs virtual machines |
| 08-0442 | Least privilege | backup service account read only |
| 08-0443 | SCAN and LOOK | LOOK reverses at last request |
| 08-0444 | Mounting | attaching a USB drive's file system |
| 08-0445 | Mirroring | two disks mirrored for a records server |
| 08-0446 | Octal permissions | chmod 640 meaning |
| 08-0447 | FCFS disk scheduling | head at 100; requests 40, 150, 90, 180, 20 |
| 08-0448 | Double indirect blocks | 4 KB blocks, 4 byte pointers, double indirect reach |
| 08-0449 | C-SCAN head movement | head 60 moving up, disk 0 to 199, requests 95 180 35 150 20 10 190, return counted |
| 08-0450 | Disk access time | 6,000 RPM, 4 ms seek, 400,000 bytes at 10^8 bytes per second |
| 08-0451 | Finding what fills a disk | server disk at 98%, find the folder |
| 08-0452 | Over permissive folders | AI script sets 777 on upload folder |
| 08-0453 | Safe configuration writes | AI writes config in place; power cut corrupts it |
| 08-0454 | Checking an AI bitmap estimate | 2^40 byte disk, 4 KB blocks; AI says 256 MB bitmap |
| 08-0455 | Deleting one hard link | file with two hard links, one deleted |
| 08-0456 | Starvation under SSTF | imaging server, requests near head keep arriving |
| 08-0457 | External fragmentation on disk | contiguous allocation, 5 GB free in pieces, 2 GB file fails |
| 08-0458 | Crash between two metadata updates | block given to a file, bitmap not updated before crash |
| 08-0459 | Direct access cost by allocation method | read block 1,000 of a file, linked versus indexed |
| 08-0460 | Directory permissions block access | file readable by group, folder rwx------ |
| 08-0461 | Isolation of containers and VMs | kernel bug exploited inside a container versus a VM |
| 08-0462 | Random versus sequential reads | 4,000 byte random reads at 10 ms versus 10^8 bytes per second sequential |
| 08-0463 | Surviving a disk failure | small clinic server must survive one disk failure |
| 08-0464 | Group based permissions | 200 students, 5 TAs, course folder access |
| 08-0465 | Allocation for a video archive | huge write once files read sequentially |
| 08-0466 | Judging claims about deletion | AI says deleting a file destroys its data |
| 08-0467 | Sandboxing student code | autograder runs untrusted code in containers |
| 08-0468 | Detecting changes to system files | file integrity monitor for system binaries |

# END OF PART 5
