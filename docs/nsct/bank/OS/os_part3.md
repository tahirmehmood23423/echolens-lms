# EchoLens NSCT Prep: Core Bank OS, Part 3 (Wave 1)

**Course:** Operating Systems (OS)
**Wave:** 1
**Subtopics in this part:** 3. CPU scheduling, 4. Synchronization and critical sections
**Seeding:** every item here is a bank item: `set_type = 'bank'`, `wave = 1`. Item headings match `^#### EL-I-OS-[0-9]{2}-[0-9]{4}$`. Upsert by `item_id`.

## Self-check

- **Items in this part:** 67 (subtopic 3: 33, subtopic 4: 34), ids EL-I-OS-03-0269 to EL-I-OS-04-0335 (numbers 0269 to 0335, no gaps).
- **Em dashes:** 0. **Banned phrases:** 0. **Code blocks over 15 lines:** 0. **Long keys (key more than 15% longer than the longest distractor):** 0. **Other style warnings:** 0.
- **Running totals per subtopic and level** (existing 80 B items plus new items written up to this part; the 50 v2 items are not counted, see Part 1):

| Subtopic | U | Ap | An | E | Total | Wave 1 plan | Whole bank target |
|---|---|---|---|---|---|---|---|
| 1 | 12 of 40 | 13 of 44 | 10 of 33 | 8 of 28 | 43 | 43 | 145 |
| 2 | 12 of 40 | 13 of 44 | 10 of 33 | 8 of 28 | 43 | 43 | 145 |
| 3 | 12 of 40 | 14 of 44 | 10 of 33 | 9 of 29 | 45 | 45 | 146 |
| 4 | 12 of 40 | 13 of 44 | 10 of 33 | 9 of 29 | 44 | 44 | 146 |
| 5 | 3 of 40 | 1 of 44 | 3 of 32 | 1 of 29 | 8 | 43 | 145 |
| 6 | 2 of 40 | 4 of 44 | 5 of 32 | 1 of 29 | 12 | 44 | 145 |
| 7 | 4 of 40 | 3 of 43 | 3 of 32 | 1 of 29 | 11 | 43 | 144 |
| 8 | 1 of 40 | 4 of 43 | 1 of 32 | 3 of 29 | 9 | 43 | 144 |
| All | 58 | 65 | 52 | 40 | 215 | 348 | 1,160 |

---

## Items

#### EL-I-OS-03-0269
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Scheduling criteria
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A scheduler designer lists four measures for a university LMS server. Which one should the scheduler try to make as LARGE as possible?

**A.** Throughput, the number of jobs finished per second
**B.** Waiting time, the time jobs spend in the ready queue
**C.** Turnaround time, from a job's arrival to its finish
**D.** Response time, from arrival until a job first runs

**Answer:** A

**Explanation:** Throughput and CPU utilisation are measures to maximise. Waiting, turnaround and response times are delays, so a good scheduler tries to keep them small.

**Why the other options are wrong:**
- **B.** Waiting time is a delay to keep small.
- **C.** Turnaround time is a delay to keep small.
- **D.** Response time is a delay to keep small.

---

#### EL-I-OS-03-0270
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Turnaround time
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** An admission form processing job is submitted at 10:00:00 and finishes at 10:00:09. Which scheduling measure is this 9 second span?

**A.** Turnaround time
**B.** Waiting time
**C.** Response time
**D.** CPU burst time

**Answer:** A

**Explanation:** Turnaround time runs from arrival to completion, including time spent waiting and running.

**Why the other options are wrong:**
- **B.** Waiting time counts only the time spent in the ready queue.
- **C.** Response time ends when the job first gets the CPU, not when it finishes.
- **D.** CPU burst time is only the time the job actually uses.

---

#### EL-I-OS-03-0271
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Response time
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A student clicks Submit on a quiz page. The request reaches the server and first gets the CPU 40 ms later, then finishes 200 ms after arriving. What is its response time?

**A.** 200 ms
**B.** 160 ms
**C.** 40 ms
**D.** 240 ms

**Answer:** C

**Explanation:** Response time is the time from arrival until the job first runs, which is 40 ms here. The 200 ms span is the turnaround time.

**Why the other options are wrong:**
- **A.** 200 ms is the turnaround time.
- **B.** 160 ms is the time from first running to finishing.
- **D.** 240 ms adds the two figures, which measures nothing useful.

---

#### EL-I-OS-03-0272
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Dispatcher
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** After the scheduler picks the next process, which component actually hands it the CPU by switching context, switching to user mode and jumping to the right instruction?

**A.** The long term scheduler
**B.** The interrupt vector table
**C.** The dispatcher
**D.** The page replacement routine

**Answer:** C

**Explanation:** The dispatcher carries out the scheduler's choice. The time it takes to stop one process and start another is called dispatch latency.

**Why the other options are wrong:**
- **A.** The long term scheduler decides which jobs enter memory, not which one runs next.
- **B.** The interrupt vector table only maps interrupts to handlers.
- **D.** Page replacement manages memory frames, not the CPU.

---

#### EL-I-OS-03-0273
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Non preemptive decision points
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Under non preemptive scheduling, when can the OS pick a new process to run?

**A.** Whenever the timer interrupt fires on a fixed interval
**B.** Only when the running process blocks or terminates
**C.** Whenever a higher priority process arrives in the queue
**D.** Whenever any process in the system finishes a disk read

**Answer:** B

**Explanation:** A non preemptive scheduler never takes the CPU away. It chooses again only when the running process gives up the CPU by waiting or finishing.

**Why the other options are wrong:**
- **A.** Using the timer to switch processes is preemption.
- **C.** Interrupting for a higher priority arrival is preemptive priority scheduling.
- **D.** A completed disk read makes a process Ready, but under non preemptive scheduling the running one keeps the CPU.

---

#### EL-I-OS-03-0274
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Short term scheduler
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Which scheduler runs very often, sometimes every few milliseconds, choosing which ready process gets the CPU next?

**A.** The long term, or job, scheduler
**B.** The medium term, or swapping, scheduler
**C.** The disk scheduler for pending requests
**D.** The short term, or CPU, scheduler

**Answer:** D

**Explanation:** The short term scheduler chooses among Ready processes on every switch, so it must be very fast. The long term scheduler runs rarely and controls how many jobs enter memory.

**Why the other options are wrong:**
- **A.** The long term scheduler runs rarely, when new jobs are admitted.
- **B.** The medium term scheduler swaps whole processes in and out of memory.
- **C.** The disk scheduler orders disk requests, not CPU time.

---

#### EL-I-OS-03-0275
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Predicting burst lengths
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Shortest Job First gives the lowest average waiting time, yet real operating systems rarely use it exactly. What is the main reason?

**A.** It cannot be used when processes arrive at different times
**B.** It always takes more context switches than Round Robin
**C.** It needs a separate CPU core for each waiting process
**D.** The length of the next CPU burst is not known in advance

**Answer:** D

**Explanation:** The scheduler cannot know how long a burst will be until it ends. Systems estimate it from past bursts, for example with exponential averaging, so true SJF is only approximated.

**Why the other options are wrong:**
- **A.** SJF handles different arrival times; it just chooses among those present.
- **B.** Non preemptive SJF switches only when jobs finish, which is usually less than Round Robin.
- **C.** SJF runs on any number of cores.

---

#### EL-I-OS-03-0276
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Processor affinity
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A multicore scheduler tries to run a thread on the same core it used last time. What is the main benefit of this processor affinity?

**A.** The thread gets a higher priority on its favourite core
**B.** Other cores can be switched off to stop them being used
**C.** The core's cache still holds the thread's recent data
**D.** The thread no longer needs any context switches at all

**Answer:** C

**Explanation:** When a thread moves to a new core, that core's cache is cold, so it must reload data from memory. Staying on the same core reuses the warm cache, which speeds the thread up.

**Why the other options are wrong:**
- **A.** Affinity does not change priority.
- **B.** The other cores keep running other threads.
- **D.** The thread is still switched in and out; it just returns to the same core.

---

#### EL-I-OS-03-0277
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Optimal average waiting time
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Five print jobs arrive together at a campus print server and their lengths are known. Which non preemptive order gives the lowest average waiting time?

**A.** First come, first served
**B.** Shortest job first
**C.** Longest job first
**D.** Random order each time

**Answer:** B

**Explanation:** Running short jobs first means fewer jobs wait behind each long one. With all jobs present and lengths known, Shortest Job First minimises the average waiting time.

**Why the other options are wrong:**
- **A.** FCFS can put a long job first, so every other job waits behind it.
- **C.** Longest first gives the worst average waiting time.
- **D.** Random order sometimes matches SJF but cannot guarantee the minimum.

---

#### EL-I-OS-03-0278
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** FCFS average waiting time
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** Three jobs arrive at time 0 in the order P1, P2, P3 with bursts of 8, 4 and 2 ms. Using FCFS, what is the average waiting time?

**A.** 6.67 ms
**B.** 2.67 ms
**C.** 4.67 ms
**D.** 12 ms

**Answer:** A

**Explanation:** P1 waits 0, P2 waits 8 and P3 waits 8 + 4 = 12. Average = (0 + 8 + 12) ÷ 3 = 20 ÷ 3, which is about 6.67 ms.

**Why the other options are wrong:**
- **B.** 2.67 ms is the SJF result, which runs P3, P2, P1.
- **C.** Recheck the sum of the waits: 0 + 8 + 12 = 20.
- **D.** 12 ms is only P3's waiting time.

---

#### EL-I-OS-03-0279
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Round Robin average turnaround
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Round Robin uses a 3 ms time slice. P1 (5 ms), P2 (3 ms) and P3 (7 ms) arrive at time 0 in that order. What is the average turnaround time?

**A.** 9.33 ms
**B.** 5.67 ms
**C.** 11.67 ms
**D.** 10.67 ms

**Answer:** D

**Explanation:** Timeline: P1 0 to 3, P2 3 to 6 (done), P3 6 to 9, P1 9 to 11 (done), P3 11 to 14, P3 14 to 15 (done). Turnaround = 11, 6 and 15, so the average is 32 ÷ 3, which is about 10.67 ms.

**Why the other options are wrong:**
- **A.** 9.33 ms is the FCFS result.
- **B.** 5.67 ms is the average waiting time, not turnaround.
- **C.** This takes P2's finish as 9 instead of 6.

---

#### EL-I-OS-03-0280
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Preemptive priority waiting time
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Preemptive priority scheduling is used, and a lower number means higher priority. Jobs (arrival, burst, priority): P1 (0, 6, 3), P2 (2, 2, 1), P3 (3, 3, 2). What is the average waiting time?

**A.** 2 ms
**B.** 3 ms
**C.** 1.67 ms
**D.** 4 ms

**Answer:** A

**Explanation:** P1 runs 0 to 2. P2 arrives with higher priority and runs 2 to 4. P3 then runs 4 to 7, and P1 finishes 7 to 11. Waits: P1 = 11 − 0 − 6 = 5, P2 = 0, P3 = 7 − 3 − 3 = 1. Average = 6 ÷ 3 = 2 ms.

**Why the other options are wrong:**
- **B.** 3 ms is the non preemptive result, where P1 runs first to 6.
- **C.** Recheck P1's wait: it finishes at 11 after a 6 ms burst, so it waits 5.
- **D.** This does not match any order of the three jobs.

---

#### EL-I-OS-03-0281
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** SRTF average waiting time
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Using preemptive SRTF, what is the average waiting time for P1 (arrives 0, burst 6), P2 (arrives 1, burst 3), P3 (arrives 2, burst 1) and P4 (arrives 4, burst 2)?

**A.** 2 ms
**B.** 3.75 ms
**C.** 4.5 ms
**D.** 1.5 ms

**Answer:** A

**Explanation:** P1 runs 0 to 1, P2 1 to 2, P3 2 to 3, P2 3 to 5, P4 5 to 7, P1 7 to 12. Waits: P1 = 12 − 0 − 6 = 6, P2 = 5 − 1 − 3 = 1, P3 = 0, P4 = 7 − 4 − 2 = 1. Average = 8 ÷ 4 = 2 ms.

**Why the other options are wrong:**
- **B.** 3.75 ms is the non preemptive SJF result.
- **C.** 4.5 ms is the FCFS result.
- **D.** Recheck P1, which waits 6 ms in total.

---

#### EL-I-OS-03-0282
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Exponential averaging
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A scheduler predicts burst lengths with next guess = α × actual + (1 − α) × previous guess, using α = 0.5 and a first guess of 10 ms. The next two actual bursts are 6 ms and then 4 ms. What is the prediction after both?

**A.** 6 ms
**B.** 5 ms
**C.** 8 ms
**D.** 7 ms

**Answer:** A

**Explanation:** After the 6 ms burst: 0.5 × 6 + 0.5 × 10 = 8. After the 4 ms burst: 0.5 × 4 + 0.5 × 8 = 6 ms.

**Why the other options are wrong:**
- **B.** 5 ms is the plain average of the two actual bursts.
- **C.** 8 ms is the prediction after only the first burst.
- **D.** 7 ms averages the first guess, 10, with the last burst, 4.

---

#### EL-I-OS-03-0283
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Measuring CPU queuing
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Easy

**Question:** An admin wants to confirm that a slow server has processes queuing for the CPU rather than waiting on disk. Which measurement from a system performance monitor shows this most directly?

**A.** The free disk space, since a full disk slows the scheduler
**B.** The number of open network ports on the server right now
**C.** The total installed RAM, as listed by the hardware firmware
**D.** The run queue length, though averages can hide short spikes

**Answer:** D

**Explanation:** The run queue length counts processes that are Ready but not running, which is exactly CPU queuing. Its limit is that monitors report averages over time, so brief bursts may not show.

**Why the other options are wrong:**
- **A.** Free disk space does not show CPU contention.
- **B.** Open ports say nothing about the ready queue.
- **C.** Installed RAM is a fixed amount and does not measure queuing.

---

#### EL-I-OS-03-0284
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Fixing an AI Round Robin simulator
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this Round Robin simulator. For bursts [5, 3] with q = 4 it reports finish times [12, 8], but the correct answer is [8, 7]. Which fix is correct?

```python
def rr(bursts, q):
    t, rem = 0, list(bursts)
    finish = [0] * len(bursts)
    while any(r > 0 for r in rem):
        for i in range(len(rem)):
            if rem[i] > 0:
                t += q
                rem[i] -= q
                if rem[i] <= 0:
                    finish[i] = t
    return finish
```

**A.** Change the condition to rem[i] >= 0 so that jobs finish
**B.** Start t at q instead of 0 to count the first slice
**C.** Divide each burst by q before the loop starts
**D.** Run for min(q, rem[i]) and add that amount to t

**Answer:** D

**Explanation:** When a job has less than a full slice left, it finishes early and the CPU moves on. The code always adds the whole q to the clock, so finish times drift too late. Using run = min(q, rem[i]) for both t and rem[i] fixes it.

**Why the other options are wrong:**
- **A.** Changing the comparison would loop on finished jobs and still add full slices.
- **B.** Starting at q shifts every time later instead of fixing the drift.
- **C.** Dividing bursts changes their units and breaks the simulation.

---

#### EL-I-OS-03-0285
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Judging a tiny quantum
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An AI assistant suggests a 0.1 ms Round Robin time slice "for maximum responsiveness". Each context switch costs 0.05 ms. What share of CPU time would switching waste, and is the advice sound?

**A.** About 5%, so the slice is a reasonable choice
**B.** About 33%, so the slice is far too small to be sound
**C.** About 50%, but responsiveness justifies the cost
**D.** About 0.5%, so the slice is the best possible

**Answer:** B

**Explanation:** Wasted share = switch time ÷ (slice + switch) = 0.05 ÷ 0.15, which is about 33%. A third of the CPU would go on switching, so a longer slice of a few milliseconds is better.

**Why the other options are wrong:**
- **A.** 5% would need a slice of about 1 ms.
- **C.** 50% divides by the slice alone; and a third of the CPU is too much to waste.
- **D.** 0.5% would need a slice of about 10 ms.

---

#### EL-I-OS-03-0286
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Adding aging to an AI scheduler
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote a priority scheduler for a shared research cluster. In testing, low priority jobs never run while high priority jobs keep arriving. What is the best fix?

**A.** Add aging, so a job's priority rises the longer it waits
**B.** Lower the priority of the low priority jobs even further
**C.** Switch to non preemptive priority with the same rules
**D.** Restart the low priority jobs whenever they are skipped

**Answer:** A

**Explanation:** Without aging, a steady stream of high priority jobs starves the rest. Aging raises a waiting job's priority over time, so every job eventually runs.

**Why the other options are wrong:**
- **B.** Lowering their priority makes starvation worse.
- **C.** Non preemptive priority scheduling still always picks the highest priority job.
- **D.** Restarting a job does not change its priority, so it starves again.

---

#### EL-I-OS-03-0287
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Checking an AI scheduling report
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** For three jobs arriving at 0 with bursts 4, 2 and 6 ms in FCFS order, an AI assistant reports "average waiting time = 7.33 ms". What is the correct value, and what mistake did it make?

**A.** 7.33 ms; the report is already correct
**B.** 2.67 ms; it should have used SJF order instead
**C.** 4.0 ms; it forgot to add the arrival times
**D.** 3.33 ms; it reported average turnaround time instead

**Answer:** D

**Explanation:** Finish times are 4, 6 and 12, so turnaround averages 22 ÷ 3, which is about 7.33. Waiting times are 0, 4 and 6, which average 10 ÷ 3, about 3.33 ms. The AI reported turnaround as waiting.

**Why the other options are wrong:**
- **A.** 7.33 ms is the average turnaround, not waiting time.
- **B.** The question fixes FCFS order, so the SJF value is not the answer.
- **C.** All arrivals are 0, so arrival times change nothing.

---

#### EL-I-OS-03-0288
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Spotting the convoy effect
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A departmental server uses FCFS. Whenever a large compile job starts, students typing in their editors see long freezes. What best explains this?

**A.** Short interactive requests wait behind the long compile job
**B.** The compile job uses too much disk space for the editors
**C.** FCFS gives interactive jobs a lower priority than compiles
**D.** The editors run too many threads for an FCFS scheduler

**Answer:** A

**Explanation:** Under FCFS, a long job keeps the CPU until it finishes or blocks, so every short request behind it waits. This is the convoy effect. A preemptive scheduler would let the short requests in.

**Why the other options are wrong:**
- **B.** Disk space is not related to CPU waiting.
- **C.** FCFS has no priorities; arrival order alone decides.
- **D.** The thread count does not cause the freezes; the long job ahead of them does.

---

#### EL-I-OS-03-0289
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Quantum versus typical burst
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Measurements on a chat server show most interactive CPU bursts last about 3 ms. The Round Robin time slice is 2 ms. What is the likely effect?

**A.** Every burst finishes in one slice, so there is no effect
**B.** The scheduler starts behaving exactly like FCFS
**C.** Most bursts need two slices, adding switches and delay
**D.** Bursts become shorter to fit the 2 ms slice

**Answer:** C

**Explanation:** A 3 ms burst cannot finish in a 2 ms slice, so almost every request is preempted once and must wait for another turn. A slice a little longer than most bursts lets them finish in one turn.

**Why the other options are wrong:**
- **A.** A 3 ms burst does not fit in a 2 ms slice.
- **B.** RR behaves like FCFS only when the slice is longer than every burst.
- **D.** The scheduler does not change how much work a request needs.

---

#### EL-I-OS-03-0290
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Starvation under SRTF
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A server uses SRTF. A steady stream of short API requests keeps arriving all day, and one long data export never finishes. What best explains this?

**A.** The export has been terminated by the scheduler for using too much CPU
**B.** SRTF serves jobs in arrival order, and the export arrived too late
**C.** The export is stuck in a deadlock with the short requests
**D.** Each new short request has less remaining time, so the export keeps losing

**Answer:** D

**Explanation:** SRTF always runs the job with the least remaining time. As long as shorter jobs keep arriving, the long export is never chosen. This is starvation, and aging would fix it.

**Why the other options are wrong:**
- **A.** The scheduler does not terminate jobs for using CPU.
- **B.** SRTF chooses by remaining time, not arrival order.
- **C.** Nothing is holding resources in a cycle; the export simply is not chosen.

---

#### EL-I-OS-03-0291
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Load imbalance on multicore
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A 4 core server keeps a separate run queue per core. Monitoring shows core 0 with 10 runnable threads while cores 1 to 3 sit idle. What is the most likely cause and fix?

**A.** Too few threads; create more threads on core 0 to fill it
**B.** No load balancing; move threads from busy queues to idle cores
**C.** The idle cores are faulty and should be replaced at once
**D.** Processor affinity is off; pin every thread to core 0

**Answer:** B

**Explanation:** With per core queues, work can pile up on one core unless the OS migrates threads, either by pushing them from busy cores or pulling them to idle ones. Moving work to idle cores raises throughput.

**Why the other options are wrong:**
- **A.** More threads on core 0 makes its queue longer.
- **C.** Idle cores with nothing queued are a scheduling issue, not a hardware fault.
- **D.** Pinning everything to core 0 makes the imbalance worse.

---

#### EL-I-OS-03-0292
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Gaming a feedback queue
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** In a multilevel feedback queue, a job stays in the top queue if it gives up the CPU before its slice ends. One program gives up the CPU after 99% of every slice. What happens, and what is the fix?

**A.** It drops to the bottom queue at once; make slices shorter
**B.** It hogs the top queue; count total time used at each level
**C.** Nothing changes, since every job is treated in the same way
**D.** It is terminated for cheating; restart it at a lower priority

**Answer:** B

**Explanation:** Because it never uses a full slice, the rule keeps it in the top queue while it uses almost all the CPU. Charging each job for its total time at a level, and demoting it once it uses up an allowance, closes this gap.

**Why the other options are wrong:**
- **A.** The rule as written keeps it at the top, not the bottom.
- **C.** The rule rewards this program, so it gets far more than its share.
- **D.** Schedulers do not terminate jobs for their scheduling behaviour.

---

#### EL-I-OS-03-0293
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Response time and turnaround trade off
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Three jobs of 6 ms each arrive at time 0. Compare Round Robin with a 1 ms slice (ignore switching cost) against FCFS. Which statement is true?

**A.** RR has both the lower average response time and the lower turnaround
**B.** FCFS has both the lower average response time and the lower turnaround
**C.** RR has the lower average response time but the higher average turnaround
**D.** Both give the same average response time and the same turnaround

**Answer:** C

**Explanation:** RR: first runs at 0, 1 and 2, so average response is 1 ms; jobs finish at 16, 17 and 18, so average turnaround is 17 ms. FCFS: first runs at 0, 6 and 12, so average response is 6 ms; jobs finish at 6, 12 and 18, so average turnaround is 12 ms.

**Why the other options are wrong:**
- **A.** RR's turnaround of 17 ms is higher than FCFS's 12 ms.
- **B.** FCFS's average response of 6 ms is worse than RR's 1 ms.
- **D.** The figures differ for both measures.

---

#### EL-I-OS-03-0294
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Turnaround with switching cost
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Round Robin uses a 4 ms slice. P1 (8 ms) and P2 (4 ms) arrive at time 0 in that order. Each switch between different processes costs 1 ms. What is the average turnaround time?

**A.** 10 ms
**B.** 12.5 ms
**C.** 11.5 ms
**D.** 11 ms

**Answer:** C

**Explanation:** P1 runs 0 to 4, switch 4 to 5, P2 runs 5 to 9 and finishes, switch 9 to 10, P1 runs 10 to 14 and finishes. Turnaround = (14 + 9) ÷ 2 = 11.5 ms.

**Why the other options are wrong:**
- **A.** 10 ms ignores the two switches.
- **B.** 12.5 ms adds a third switch that does not happen.
- **D.** 11 ms counts only one of the two switches.

---

#### EL-I-OS-03-0295
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Choosing a time slice
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A shared terminal server has 20 active users. Each user's request must get the CPU within 100 ms, and a switch costs 0.1 ms. Which Round Robin slice is best?

**A.** 0.5 ms
**B.** 4 ms
**C.** 50 ms
**D.** 500 ms

**Answer:** B

**Explanation:** The worst wait is about 19 slices, so the slice must be at most about 5 ms. At 4 ms the worst wait is about 19 × 4.1 = 78 ms and switching wastes about 0.1 ÷ 4.1, roughly 2.4%. At 0.5 ms switching wastes about 17%, and at 50 ms the worst wait is 950 ms.

**Why the other options are wrong:**
- **A.** 0.5 ms meets the deadline but wastes about 17% of the CPU on switching.
- **C.** 50 ms makes the last user wait up to 950 ms.
- **D.** 500 ms makes waits of several seconds.

---

#### EL-I-OS-03-0296
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Preemption for alarms
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An ICU monitoring box runs a slow logging task and an alarm task. When a patient's oxygen level drops, the alarm must sound at once. Which scheduling approach is best?

**A.** Preemptive priority, with the alarm task at the top
**B.** Non preemptive priority, with the alarm task at the top
**C.** FCFS, so that the tasks run strictly in arrival order
**D.** Round Robin with equal slices for both of the tasks

**Answer:** A

**Explanation:** Preemption lets the alarm task interrupt the logger the moment it becomes ready. Without preemption, the alarm would wait until the logger finishes or blocks.

**Why the other options are wrong:**
- **B.** Without preemption, the alarm waits for the running logger to finish.
- **C.** FCFS ignores urgency entirely.
- **D.** Equal slices could make the alarm wait for the logger's full slice.

---

#### EL-I-OS-03-0297
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Overnight batch scheduling
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A bank runs 500 payroll jobs overnight. No user is waiting for any single job, and all must finish by 6 am. Which approach suits this best?

**A.** Non preemptive scheduling, such as FCFS or SJF, to save switching cost
**B.** Round Robin with a 1 ms slice so every job feels responsive
**C.** Preemptive priority that interrupts jobs every few microseconds
**D.** A random choice of job after every timer interrupt fires

**Answer:** A

**Explanation:** With nobody waiting at a screen, response time does not matter. Non preemptive scheduling avoids switching overhead and maximises throughput.

**Why the other options are wrong:**
- **B.** Tiny slices add switching cost that buys nothing here.
- **C.** Frequent preemption wastes time on switches.
- **D.** Random switching adds overhead with no benefit.

---

#### EL-I-OS-03-0298
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Judging SJF for a chat server
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An AI assistant recommends exact Shortest Job First for a chat server, "because it gives the minimum average waiting time". What is the best judgement?

**A.** Burst lengths are unknown and long jobs may starve; use a feedback queue
**B.** Accept it, since minimum average waiting time is all a chat server needs
**C.** Accept it, since SJF never lets any job starve under any load
**D.** Reject it, since SJF gives the maximum average waiting time

**Answer:** A

**Explanation:** SJF needs burst lengths in advance, which a chat server does not have, and long requests can starve. A multilevel feedback queue approximates SJF by favouring jobs that have used little CPU, while aging stops starvation.

**Why the other options are wrong:**
- **B.** Starvation and missing burst data matter as much as the average.
- **C.** SJF can starve long jobs when short ones keep arriving.
- **D.** SJF gives the minimum average waiting time, not the maximum.

---

#### EL-I-OS-03-0299
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Simulation before tuning
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** A team must choose a time slice for a university LMS before exam week. They can test values live on the production server, or replay last term's recorded workload in a scheduling simulator. Which is the better first step?

**A.** Test live on production, since only real students give accurate data
**B.** Simulate with the recorded workload, knowing results depend on its accuracy
**C.** Pick the smallest slice available, since smaller is always better
**D.** Copy the slice another university uses, since workloads are all alike

**Answer:** B

**Explanation:** A simulator lets the team compare many slices safely and cheaply. Its limit is that it is only as good as the recorded workload, so the chosen value should still be watched once it goes live.

**Why the other options are wrong:**
- **A.** Experimenting on production during exams risks harming real students.
- **C.** Very small slices waste CPU time on switching.
- **D.** Workloads differ between institutions.

---

#### EL-I-OS-03-0300
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Judging self assigned priorities
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Hard

**Question:** An AI assistant designs a shared university research cluster where each user sets the priority of their own jobs from 1 to 10. What is the best judgement?

**A.** Good, since users know best which of their jobs matter most
**B.** Good, as long as the scheduler uses Round Robin inside each level
**C.** Good, since priorities never affect how long a job has to wait
**D.** Everyone will pick top priority; set them centrally or by fair share

**Answer:** D

**Explanation:** If users choose their own priority, everyone has a reason to pick the highest, and priority stops meaning anything. Priorities set by administrators, or a fair share policy that balances use between users, prevent this.

**Why the other options are wrong:**
- **A.** Self interest makes self set priorities useless for sharing.
- **B.** Round Robin inside levels does not stop everyone using the top level.
- **C.** Priorities directly decide who waits.

---

#### EL-I-OS-03-0301
- **Course:** Operating Systems
- **Subtopic:** 3. CPU scheduling
- **Topic:** Judging FCFS for voice calls
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An AI assistant suggests FCFS for the audio threads of a voice calling app, "because it is simple and fair". Audio packets must be processed within 20 ms. What is the best judgement?

**A.** Accept it; FCFS meets any deadline as long as the CPU is fast
**B.** Reject it; a long task could block audio, so use preemptive priority
**C.** Accept it; audio threads always arrive before any other work
**D.** Reject it; use SJF, since audio work is always the shortest

**Answer:** B

**Explanation:** Under FCFS, a long task that arrives first holds the CPU and audio misses its 20 ms deadline. Giving audio a high preemptive priority lets it run as soon as it is ready.

**Why the other options are wrong:**
- **A.** A fast CPU does not help if audio waits behind a long task.
- **C.** Arrival order is not guaranteed.
- **D.** SJF needs burst lengths in advance and gives no deadline guarantee.

---

#### EL-I-OS-04-0302
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Bounded waiting
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A lock design guarantees that once a thread asks to enter the critical section, at most a fixed number of other threads can enter before it does. Which requirement does this meet?

**A.** Mutual exclusion
**B.** Bounded waiting
**C.** Progress
**D.** Atomicity

**Answer:** B

**Explanation:** Bounded waiting puts a limit on how many times others can go first, so no thread waits forever.

**Why the other options are wrong:**
- **A.** Mutual exclusion is about at most one thread inside at a time.
- **C.** Progress is about not blocking entry when the section is free.
- **D.** Atomicity describes an operation that happens as one indivisible step.

---

#### EL-I-OS-04-0303
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Binary semaphore start value
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A design lab has one large plotter shared by many threads. A semaphore will control access to it. What should its initial value be?

**A.** 0
**B.** 1
**C.** 2
**D.** The number of threads

**Answer:** B

**Explanation:** A semaphore starts at the number of identical resources available. One plotter means it starts at 1, which makes it a binary semaphore that works like a lock.

**Why the other options are wrong:**
- **A.** Starting at 0 would block the very first thread.
- **C.** Starting at 2 would let two threads use one plotter at once.
- **D.** The thread count is not the number of plotters.

---

#### EL-I-OS-04-0304
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Mutex ownership
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** Thread T1 locks a mutex protecting a shared order list. Which thread should unlock it?

**A.** Any thread waiting for the mutex
**B.** T1, the thread that locked it
**C.** The thread with the highest priority
**D.** The OS scheduler on T1's behalf

**Answer:** B

**Explanation:** A mutex has an owner: the thread that locked it must release it. This ownership is what separates a mutex from a general semaphore, which any thread may signal.

**Why the other options are wrong:**
- **A.** Waiting threads cannot release a lock they do not hold.
- **C.** Priority does not give a thread the right to release another's lock.
- **D.** The scheduler does not unlock mutexes for threads.

---

#### EL-I-OS-04-0305
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Condition variables
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A worker thread must sleep until the job queue is not empty, without using CPU while it waits. What does a condition variable's wait operation do?

**A.** Keeps the mutex and checks the queue again in a fast loop
**B.** Releases the mutex and sleeps until another thread signals it
**C.** Ends the thread so that a new one can start when jobs arrive
**D.** Locks the queue so that no other thread can add any jobs

**Answer:** B

**Explanation:** wait() atomically releases the mutex and puts the thread to sleep. When another thread signals, the waiter wakes, takes the mutex again and rechecks the condition.

**Why the other options are wrong:**
- **A.** Keeping the mutex would stop producers from adding jobs, and a fast loop wastes CPU.
- **C.** The thread sleeps; it is not ended.
- **D.** Releasing the mutex is what lets producers add jobs.

---

#### EL-I-OS-04-0306
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Atomic operations
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** Many threads increase a page view counter on a news site. What does it mean for the increase to be atomic?

**A.** It happens as one indivisible step that others cannot interrupt
**B.** It happens on the fastest core of the CPU each time
**C.** It is stored on disk straight after every single change
**D.** It runs only when no other thread exists in the process

**Answer:** A

**Explanation:** An atomic increment reads, adds and writes as a single step, so no other thread can see or change the value halfway through. That prevents lost updates without a separate lock.

**Why the other options are wrong:**
- **B.** Atomicity is about indivisibility, not which core runs it.
- **C.** Writing to disk is about durability, not atomicity.
- **D.** Atomic operations exist precisely so that threads can run together safely.

---

#### EL-I-OS-04-0307
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Critical section
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** In a multithreaded booking system, what is a critical section?

**A.** Code that runs only when the system is about to crash
**B.** Code that must always run with the highest thread priority
**C.** Code using shared data that two threads must not run at once
**D.** Code that the compiler marks as too slow to optimise

**Answer:** C

**Explanation:** A critical section is any part of the code that reads or writes shared data, such as a seat table. If two threads ran it at the same time, their updates could interfere.

**Why the other options are wrong:**
- **A.** Critical sections are normal code, not crash handlers.
- **B.** Priority has nothing to do with being a critical section.
- **D.** The compiler's view of speed is unrelated.

---

#### EL-I-OS-04-0308
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Monitors
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A monitor groups shared data with the procedures that use it. Which rule does a monitor enforce?

**A.** Every thread inside it runs on a separate core
**B.** Its data can be read only by the thread that created it
**C.** Its procedures can never call wait or signal
**D.** At most one thread is active inside the monitor at a time

**Answer:** D

**Explanation:** A monitor guarantees mutual exclusion for all its procedures, so programmers do not have to place locks by hand. Synchronized methods on one object in Java behave like a monitor.

**Why the other options are wrong:**
- **A.** Monitors are about exclusion, not core placement.
- **B.** Any thread may use the monitor's procedures, one at a time.
- **C.** Monitors use condition variables with wait and signal.

---

#### EL-I-OS-04-0309
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Signal with no waiter
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** A counting semaphore has value 0 and no thread is waiting on it. A thread calls signal(). What happens?

**A.** The value becomes 1, so a later wait() passes at once
**B.** Nothing happens, and the signal is lost for good
**C.** The signalling thread blocks until someone calls wait()
**D.** The value becomes −1, so a waiter is recorded

**Answer:** A

**Explanation:** A semaphore remembers signals in its value. With no waiter, signal() raises the value to 1, and the next wait() lowers it to 0 without blocking. Condition variables, by contrast, lose a signal that has no waiter.

**Why the other options are wrong:**
- **B.** Losing the signal is how condition variables behave, not semaphores.
- **C.** signal() never blocks the caller.
- **D.** signal() increases the value; it does not decrease it.

---

#### EL-I-OS-04-0310
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Busy waiting
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A thread waits for a lock by checking it again and again in a tight loop. What is the main cost of this busy waiting?

**A.** It uses a large amount of disk space while waiting
**B.** It makes the lock unsafe, so two threads can both enter it
**C.** It always causes a deadlock between the two threads
**D.** It uses CPU time that other threads could use for real work

**Answer:** D

**Explanation:** A busy waiting thread keeps the CPU busy doing nothing useful. On one core it even delays the lock holder. It is only worth it for very short waits on multicore machines.

**Why the other options are wrong:**
- **A.** Spinning uses CPU, not disk.
- **B.** A correctly built spinlock is still safe; the issue is waste.
- **C.** Busy waiting does not by itself cause a deadlock.

---

#### EL-I-OS-04-0311
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Barriers
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** In a weather simulation, 8 threads each compute one region per step. No thread may start the next step until all 8 finish the current one. Which tool fits?

**A.** A barrier
**B.** A spinlock
**C.** A reader writer lock
**D.** A binary semaphore

**Answer:** A

**Explanation:** A barrier blocks each thread that reaches it until all the threads in the group have arrived, then releases them together.

**Why the other options are wrong:**
- **B.** A spinlock protects a critical section; it does not gather threads.
- **C.** A reader writer lock controls access to shared data, not step timing.
- **D.** A single binary semaphore does not count arrivals by itself.

---

#### EL-I-OS-04-0312
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Sizing a connection pool semaphore
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A school portal keeps a pool of 5 database connections. Each request must take a connection before querying and return it afterwards. Which semaphore set up is correct?

**A.** Start at 5; wait() before taking one, signal() after returning it
**B.** Start at 0; signal() before taking one, wait() after returning it
**C.** Start at 1; wait() before taking one, signal() after returning it
**D.** Start at 5; signal() before taking one, wait() after returning it

**Answer:** A

**Explanation:** The semaphore counts free connections, so it starts at 5. wait() takes one, blocking if none are free, and signal() gives it back.

**Why the other options are wrong:**
- **B.** Starting at 0 and reversing the calls breaks the counting.
- **C.** Starting at 1 lets only one request use the pool at a time.
- **D.** The calls are in the wrong order, so the count goes up before use.

---

#### EL-I-OS-04-0313
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Finding the critical section in code
- **Level:** Apply
- **GA:** GA2
- **Competency:** Code reading and debugging
- **Difficulty:** Easy

**Question:** Several threads call book() at the same time. Which lines must be protected together as one critical section?

```java
void book(int seat) {
    log("request " + seat);        // line 1
    if (!taken[seat]) {            // line 2
        taken[seat] = true;        // line 3
    }
    sendEmail(seat);               // line 4
}
```

**A.** Line 3 only
**B.** Lines 2 and 3
**C.** Lines 1 and 4
**D.** Line 2 only

**Answer:** B

**Explanation:** The check on line 2 and the update on line 3 must happen together. If two threads both pass the check before either sets the flag, the same seat is booked twice. Logging and email do not touch the shared seat table.

**Why the other options are wrong:**
- **A.** Protecting only the write still lets two threads pass the check first.
- **C.** These lines do not change the shared seat table.
- **D.** Protecting only the check still lets two threads both write.

---

#### EL-I-OS-04-0314
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Semaphore value trace
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A semaphore S starts at 2. Threads then call wait(S), wait(S), signal(S) and wait(S), in that order. What is S afterwards, and is any thread blocked?

**A.** 0, with no thread blocked
**B.** 0, with one thread blocked
**C.** 1, with no thread blocked
**D.** −1, with one thread blocked

**Answer:** A

**Explanation:** S goes 2, 1, 0, then signal makes it 1, then the last wait makes it 0. It never went below 0, so no thread blocked.

**Why the other options are wrong:**
- **B.** A thread blocks only when wait finds the value at 0.
- **C.** This misses the final wait.
- **D.** The value never drops below 0 here.

---

#### EL-I-OS-04-0315
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Lost update trace
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** The balance is 1000. Two threads each deposit 100 without a lock. The order of steps is: T1 reads 1000, T2 reads 1000, T1 writes 1100, T2 writes 1100. What is the final balance?

**A.** 1200
**B.** 1000
**C.** 2200
**D.** 1100

**Answer:** D

**Explanation:** Both threads read the same starting value and each writes 1000 + 100. T2's write overwrites T1's, so one deposit is lost and the balance ends at 1100 instead of 1200.

**Why the other options are wrong:**
- **A.** 1200 would need T2 to read after T1's write.
- **B.** Both writes store 1100, so the value does change.
- **C.** Nothing adds the two balances together.

---

#### EL-I-OS-04-0316
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Ordering with a semaphore
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** Thread A loads a configuration file, and thread B must not start processing until A has finished. Using one semaphore S, which design is correct?

**A.** S starts at 1; A calls wait(S) after loading; B calls signal(S) before processing
**B.** S starts at 0; A calls wait(S) before loading; B calls signal(S) after processing
**C.** S starts at 0; A calls signal(S) after loading; B calls wait(S) before processing
**D.** S starts at 1; both A and B call wait(S) before doing their own work

**Answer:** C

**Explanation:** Starting at 0 makes B block on wait(S). A's signal(S) after loading raises S to 1 and lets B continue, so B always runs after A.

**Why the other options are wrong:**
- **A.** Starting at 1 lets B pass at once, before A loads.
- **B.** A would block forever, since nobody signals before it loads.
- **D.** With S at 1, whichever thread calls first proceeds, so order is not guaranteed.

---

#### EL-I-OS-04-0317
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Bounded buffer state
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** A bounded buffer of size 5 uses semaphores empty and full. It currently holds 2 items and no thread is blocked. What are the values of empty and full?

**A.** empty = 2, full = 3
**B.** empty = 5, full = 2
**C.** empty = 3, full = 5
**D.** empty = 3, full = 2

**Answer:** D

**Explanation:** full counts filled slots, which is 2. empty counts free slots, which is 5 − 2 = 3.

**Why the other options are wrong:**
- **A.** This swaps the meanings of the two semaphores.
- **B.** empty must drop as items are added.
- **C.** full cannot exceed the 2 items actually stored.

---

#### EL-I-OS-04-0318
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Possible results of a race
- **Level:** Apply
- **GA:** GA2
- **Competency:** Code reading and debugging
- **Difficulty:** Hard

**Question:** A shared int x starts at 0. Thread T1 runs x = x + 1 and thread T2 runs x = x * 2, with no lock. Each statement loads x, computes, then stores. Which set lists every possible final value?

**A.** {1, 2}
**B.** {2}
**C.** {0, 1, 2, 3}
**D.** {0, 1, 2}

**Answer:** D

**Explanation:** T1 then T2 gives (0 + 1) × 2 = 2. T2 then T1 gives 0 × 2 + 1 = 1. If both load 0 before either stores, the last store wins: T1 stores 1 or T2 stores 0. So the results are 0, 1 and 2.

**Why the other options are wrong:**
- **A.** This misses the case where T2's store of 0 comes last.
- **B.** 2 is only one of the possible orders.
- **C.** No order produces 3.

---

#### EL-I-OS-04-0319
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Semaphore trace with blocking
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Hard

**Question:** A semaphore S starts at 2 and may go negative to count waiters. T1, T2, T3 and T4 each call wait(S) in that order. Then T1 and T2 each call signal(S). What is S now, and which threads are inside the protected section?

**A.** S = 2; no threads are inside
**B.** S = −2; T1 and T2 are inside
**C.** S = 0; T1 and T2 are inside
**D.** S = 0; T3 and T4 are inside

**Answer:** D

**Explanation:** The waits take S to 1, 0, −1 and −2, with T3 and T4 blocked. T1's signal raises S to −1 and wakes T3. T2's signal raises S to 0 and wakes T4. T1 and T2 have left, so T3 and T4 are inside.

**Why the other options are wrong:**
- **A.** The two signals only cancel the two blocked waits.
- **B.** −2 is the value before the signals.
- **C.** T1 and T2 signalled because they left.

---

#### EL-I-OS-04-0320
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Flag used as a lock
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Easy

**Question:** An AI assistant wrote this lock for a shared ledger. Two threads still sometimes enter the critical section together. Why, and what is the fix?

```c
int busy = 0;

void enter(void) {
    while (busy) { }
    busy = 1;
}

void leave(void) {
    busy = 0;
}
```

**A.** The loop is too short; add more empty statements inside the loop
**B.** busy should start at 1, so the first thread waits as well
**C.** Check and set are separate steps; use an atomic test and set
**D.** leave() should set busy to 2 so that waiters notice faster

**Answer:** C

**Explanation:** Both threads can see busy as 0 and leave the loop before either sets it to 1. An atomic test and set instruction, or a library mutex built on one, makes checking and setting one indivisible step.

**Why the other options are wrong:**
- **A.** A longer loop does not close the gap between the check and the set.
- **B.** Starting at 1 would block every thread forever.
- **D.** The value written does not fix the race.

---

#### EL-I-OS-04-0321
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Check outside the lock
- **Level:** Apply
- **GA:** GA5
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** An AI assistant wrote this to sell items from shared stock. Under load, stock sometimes goes negative. What is the best fix?

```java
void sell() {
    if (stock > 0) {
        synchronized (this) {
            stock--;
        }
    }
}
```

**A.** Make the decrement use stock -= 1 instead of stock--
**B.** Add a second synchronized block around the same decrement line
**C.** Move the check inside the synchronized block with the decrement
**D.** Make stock a long so it can hold larger values

**Answer:** C

**Explanation:** Two threads can both see stock as 1, then each takes the lock in turn and decrements, reaching −1. The check and the update must sit in the same critical section.

**Why the other options are wrong:**
- **A.** The form of the decrement does not change the race.
- **B.** A second block around the same line still leaves the check unprotected.
- **D.** The type of stock is not the problem.

---

#### EL-I-OS-04-0322
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Finding data races with tools
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** A team wants to find unsynchronised accesses to shared data in its multithreaded server before release. Which tool class fits best?

**A.** A code formatter, since consistent layout makes races easier to see
**B.** A dynamic race detector run on tests, though it misses untested paths
**C.** A disk benchmark, since it measures how fast threads write files
**D.** A spell checker, since it flags misnamed shared variables in code

**Answer:** B

**Explanation:** A dynamic race detector watches memory accesses while tests run and reports shared data touched by two threads without a lock. Its limits are that it only checks code the tests actually execute, and it slows the program.

**Why the other options are wrong:**
- **A.** Formatting does not detect anything at run time.
- **C.** A disk benchmark measures storage speed, not races.
- **D.** Spelling has nothing to do with synchronisation.

---

#### EL-I-OS-04-0323
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** If instead of while around wait
- **Level:** Apply
- **GA:** GA5
- **Competency:** Concurrency and synchronization
- **Difficulty:** Hard

**Question:** An AI assistant wrote this consumer for a job queue shared by several consumer threads. Occasionally it crashes by reading an empty queue. What is the best fix?

```cpp
#include <mutex>
#include <queue>
#include <condition_variable>

std::mutex m;
std::condition_variable cv;
std::queue<int> jobs;

int take() {
    std::unique_lock<std::mutex> lk(m);
    if (jobs.empty()) cv.wait(lk);
    int j = jobs.front();
    jobs.pop();
    return j;
}
```

**A.** Call cv.wait twice in a row to be sure a job is there
**B.** Release the mutex before calling front() and pop() on the queue
**C.** Replace the condition variable with a sleep of one millisecond
**D.** Use while instead of if, so the thread rechecks after waking

**Answer:** D

**Explanation:** A woken thread may find the queue empty again, because another consumer took the job first or the wakeup was spurious. Waiting in a while loop rechecks the condition after every wakeup.

**Why the other options are wrong:**
- **A.** Two waits in a row still never recheck the queue.
- **B.** Reading the queue without the mutex adds a data race.
- **C.** Sleeping polls blindly and still does not guarantee a job is there.

---

#### EL-I-OS-04-0324
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Lock contention
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A report server is correct but barely faster on 16 cores than on 2. Profiling shows threads spend most of their time waiting for the same mutex. What is the most likely cause?

**A.** The mutex is broken and lets threads enter together
**B.** The server has run out of disk space for its threads
**C.** Contention on that one lock serialises the threads
**D.** The cores are too fast for the mutex to keep up with

**Answer:** C

**Explanation:** When every thread needs the same lock, only one makes progress at a time, so extra cores sit idle. Smaller critical sections or finer grained locks reduce contention.

**Why the other options are wrong:**
- **A.** The program is correct, so mutual exclusion works.
- **B.** Disk space does not affect lock waiting.
- **D.** Core speed does not limit a mutex in this way.

---

#### EL-I-OS-04-0325
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Strict alternation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** Two threads use this code to enter a critical section. Thread 0 finishes its last entry and will never enter again. Thread 1 now gets stuck even though the section is free. Which requirement is broken?

```c
/* code for thread i, where i is 0 or 1 */
while (turn != i) { }
/* critical section */
turn = 1 - i;
```

**A.** Mutual exclusion
**B.** Atomicity of the turn update
**C.** Progress
**D.** Correctness of the critical section

**Answer:** C

**Explanation:** The threads must strictly take turns. After thread 1 leaves, turn becomes 0, and only thread 0 can hand it back. Since thread 0 never enters again, thread 1 waits forever for a free section, which breaks progress.

**Why the other options are wrong:**
- **A.** Only one thread can be inside at a time, so mutual exclusion holds.
- **B.** The single write to turn is not the problem.
- **D.** The work inside the section is unaffected; the issue is entry.

---

#### EL-I-OS-04-0326
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Priority inversion
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** In an infusion pump, a high priority sensor task needs a bus mutex held by a low priority logging task. A medium priority display task keeps running, so the sensor task misses its deadline. What is happening, and what fixes it?

**A.** Deadlock; make each task request all of its locks at the start
**B.** Starvation by aging; lower the sensor task's priority over time
**C.** A race condition; remove the mutex from the bus completely
**D.** Priority inversion; let the lock holder inherit the waiter's priority

**Answer:** D

**Explanation:** The low priority task cannot run to release the mutex because the medium task preempts it, so the high priority task is blocked behind both. Priority inheritance temporarily raises the lock holder to the waiter's priority so it can finish and release the lock.

**Why the other options are wrong:**
- **A.** No cycle of waiting exists, so this is not deadlock.
- **B.** Aging raises the priority of waiting tasks; lowering it would make things worse.
- **C.** The mutex is needed; removing it would corrupt the bus.

---

#### EL-I-OS-04-0327
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Missed wakeup
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** A producer signals a condition variable just before the consumer calls wait(). The consumer does not check any shared state first, and it then sleeps forever. Why?

**A.** The producer should have called wait() instead of signal()
**B.** Condition variables can be used by only one thread in total
**C.** The consumer slept because the mutex was released too early
**D.** A condition variable does not remember a signal sent with no waiter

**Answer:** D

**Explanation:** Signalling a condition variable with no waiter has no effect. The consumer should check the shared condition under the mutex and wait only if it is false. A semaphore, by contrast, remembers the signal in its value.

**Why the other options are wrong:**
- **A.** The producer's role is to signal; waiting would block it.
- **B.** Many threads can share a condition variable.
- **C.** The problem is the lost signal, not the timing of the release.

---

#### EL-I-OS-04-0328
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Reordering breaks a software lock
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Hard

**Question:** A two thread lock built only from ordinary flag and turn variables is proven correct on paper, but on a modern multicore CPU both threads sometimes enter together. What is the most likely reason?

**A.** The algorithm only works when both threads run on the same core
**B.** Modern CPUs cannot run more than one thread of a process at a time
**C.** The proof assumed integers, but flags are stored as single bits
**D.** The CPU and compiler reorder memory operations, so a barrier is needed

**Answer:** D

**Explanation:** Hardware and compilers may reorder independent loads and stores for speed. A thread can then read the other thread's flag before its own write is visible, so both enter. Memory barriers or atomic operations restore the order the proof assumed.

**Why the other options are wrong:**
- **A.** Being on one core is not a requirement of the algorithm.
- **B.** Modern CPUs run many threads of one process at once.
- **C.** How a flag is stored does not explain both threads entering.

---

#### EL-I-OS-04-0329
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Writer starvation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Hard

**Question:** A results cache uses a reader preference lock: a new reader may enter whenever other readers are inside. Readers arrive constantly on result day, and an admin's update never gets in. Why?

**A.** Overlapping readers keep the count above zero, so the writer waits
**B.** Writers must wait for a timer before any reader is allowed in
**C.** The lock lets readers and writers both enter at the same time
**D.** The writer deadlocks because it holds a lock that readers need

**Answer:** A

**Explanation:** With reader preference, the writer must wait until no reader is inside. If new readers keep arriving before the last one leaves, that moment never comes. A writer preference or fair lock stops new readers once a writer is waiting.

**Why the other options are wrong:**
- **B.** No timer is involved in a reader preference lock.
- **C.** A writer always gets exclusive access when it enters.
- **D.** The writer holds nothing; it is simply never admitted.

---

#### EL-I-OS-04-0330
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Lock granularity
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** A bank's transfer service protects a million accounts with one global lock, and throughput is poor. Which design is best?

**A.** One global lock held for less time inside each transfer
**B.** A lock per account, always taken in account number order
**C.** No locks at all, relying on transfers being rare
**D.** A lock per account, taken in whatever order transfers need

**Answer:** B

**Explanation:** Per account locks let unrelated transfers run in parallel. Taking them in a fixed order, such as lowest account number first, prevents two transfers from deadlocking.

**Why the other options are wrong:**
- **A.** A global lock still serialises every transfer.
- **C.** Transfers are frequent and concurrent, so no locking corrupts balances.
- **D.** Without a fixed order, two opposite transfers can deadlock.

---

#### EL-I-OS-04-0331
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Atomic counter or mutex
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A busy news site increases a single page view counter millions of times per hour from many threads. Which approach is best?

**A.** An atomic increment on the counter
**B.** A mutex around a database transaction per view
**C.** A global lock over the whole request handler
**D.** No protection, since a few lost counts are fine

**Answer:** A

**Explanation:** An atomic increment is a single hardware step, so it is both safe and fast for one shared counter. A full lock or transaction adds far more cost than needed.

**Why the other options are wrong:**
- **B.** A transaction per view is very slow for a simple counter.
- **C.** Locking the whole handler serialises every request.
- **D.** Lost updates can add up to large errors at this volume.

---

#### EL-I-OS-04-0332
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Synchronising a printer pool
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** A university print service has 3 identical printers and one shared queue of jobs. Which combination is best?

**A.** A counting semaphore at 3 for printers, plus a mutex for the queue
**B.** One mutex for everything, so only one job prints at a time
**C.** A counting semaphore at 3 used for both printers and queue
**D.** A binary semaphore per job, created when the job arrives

**Answer:** A

**Explanation:** The counting semaphore lets up to 3 jobs print at once. The queue is a shared data structure, so it needs its own mutex to keep insertions and removals safe.

**Why the other options are wrong:**
- **B.** One mutex leaves two printers idle.
- **C.** Up to 3 threads could change the queue at once, corrupting it.
- **D.** Per job semaphores do not limit how many printers are in use.

---

#### EL-I-OS-04-0333
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Judging volatile for thread safety
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** An AI assistant claims that declaring a shared C++ counter volatile makes counter++ safe across threads. What is the best judgement?

**A.** Correct; volatile forces each thread to lock the counter first
**B.** Wrong; volatile does not make the increment atomic, so use an atomic type
**C.** Correct; volatile stores the counter in a CPU register for speed
**D.** Wrong; shared counters can never be made safe across threads

**Answer:** B

**Explanation:** volatile only stops the compiler from caching or removing accesses. counter++ is still a separate load, add and store, so two threads can lose updates. An atomic integer or a mutex makes it safe.

**Why the other options are wrong:**
- **A.** volatile does not add any locking.
- **C.** volatile prevents register caching rather than causing it.
- **D.** Atomic types and mutexes make shared counters safe.

---

#### EL-I-OS-04-0334
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Judging claims of thread safety from tests
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** An AI assistant ran a concurrent queue test 100 times, saw it pass every time, and declared the queue "proven thread safe". What is the best judgement?

**A.** Passing runs cannot rule out races; add review and race detection
**B.** Accept it, since 100 passes is enough to rule out any race
**C.** Accept it, if the test ran on the fastest machine in the team
**D.** Reject it, since concurrent code can never be tested at all

**Answer:** A

**Explanation:** Races depend on rare timings that a test may never hit. Passing runs show only that those runs worked. Code review of the locking, stress tests and a race detector give much stronger evidence.

**Why the other options are wrong:**
- **B.** Races can hide for millions of runs before appearing.
- **C.** A faster machine may make the bad timing even rarer.
- **D.** Concurrent code can be tested; tests just cannot prove the absence of races.

---

#### EL-I-OS-04-0335
- **Course:** Operating Systems
- **Subtopic:** 4. Synchronization and critical sections
- **Topic:** Long critical sections
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Hard

**Question:** An AI assistant designed a cinema booking service that holds the seat table lock while calling an external payment service, which takes about 2 s. On weekends the site crawls. What is the best redesign?

**A.** Keep the design but buy a server with twice as many CPU cores
**B.** Remove the lock and fix any double bookings by hand later
**C.** Use a spinlock instead, since spinning is faster than sleeping
**D.** Reserve under the lock, pay outside it, then confirm under the lock

**Answer:** D

**Explanation:** Holding a lock during a 2 s network call lets only one booking proceed every 2 s. Marking the seat as held, releasing the lock for payment, then confirming or releasing the hold keeps the critical section short while staying correct.

**Why the other options are wrong:**
- **A.** More cores do not help when every thread waits on one lock.
- **B.** Removing the lock causes double bookings.
- **C.** Spinning for 2 s wastes whole cores and does not shorten the wait.

---

## Scenario and number register for this part

Kept so that waves 2 and 3 never reuse a scenario or number set.

| Item | Topic | Scenario and number set |
|---|---|---|
| 03-0269 | Scheduling criteria | which criterion to maximise |
| 03-0270 | Turnaround time | admission form job, submitted to finished |
| 03-0271 | Response time | user clicks, first CPU time |
| 03-0272 | Dispatcher | dispatcher hands CPU to chosen process |
| 03-0273 | Non preemptive decision points | when a non preemptive scheduler runs |
| 03-0274 | Short term scheduler | scheduler that runs every few milliseconds |
| 03-0275 | Predicting burst lengths | why SJF is hard in practice |
| 03-0276 | Processor affinity | keep a thread on the same core |
| 03-0277 | Optimal average waiting time | all jobs arrive together, minimise average wait |
| 03-0278 | FCFS average waiting time | bursts 8, 4, 2 in order at time 0 |
| 03-0279 | Round Robin average turnaround | quantum 3, bursts 5, 3, 7 |
| 03-0280 | Preemptive priority waiting time | P1 (0, 6, pri 3), P2 (2, 2, pri 1), P3 (3, 3, pri 2) |
| 03-0281 | SRTF average waiting time | P1 (0, 6), P2 (1, 3), P3 (2, 1), P4 (4, 2) |
| 03-0282 | Exponential averaging | alpha 0.5, initial guess 10, actual bursts 6 then 4 |
| 03-0283 | Measuring CPU queuing | is the server queuing for CPU |
| 03-0284 | Fixing an AI Round Robin simulator | AI RR simulator adds full quantum even when job ends early |
| 03-0285 | Judging a tiny quantum | AI suggests 0.1 ms quantum, switch 0.05 ms |
| 03-0286 | Adding aging to an AI scheduler | AI priority scheduler, low priority jobs never run |
| 03-0287 | Checking an AI scheduling report | AI reports turnaround as waiting, bursts 4, 2, 6 |
| 03-0288 | Spotting the convoy effect | compile job freezes interactive users under FCFS |
| 03-0289 | Quantum versus typical burst | bursts mostly 3 ms, quantum 2 ms |
| 03-0290 | Starvation under SRTF | steady short requests, big job never completes |
| 03-0291 | Load imbalance on multicore | one core has 10 runnable threads, three idle |
| 03-0292 | Gaming a feedback queue | process yields just before slice ends to stay at top of MLFQ |
| 03-0293 | Response time and turnaround trade off | three 6 ms jobs, RR q=1 versus FCFS |
| 03-0294 | Turnaround with switching cost | RR q=4, P1 8, P2 4, switch 1 ms |
| 03-0295 | Choosing a time slice | 20 interactive users, response under 100 ms, switch 0.1 ms |
| 03-0296 | Preemption for alarms | ICU monitor alarm task versus logging task |
| 03-0297 | Overnight batch scheduling | payroll batch, no users watching |
| 03-0298 | Judging SJF for a chat server | AI recommends exact SJF for a chat server |
| 03-0299 | Simulation before tuning | choose quantum for LMS, simulator versus live testing |
| 03-0300 | Judging self assigned priorities | AI lets users set their own priorities on a shared cluster |
| 03-0301 | Judging FCFS for voice calls | AI says FCFS for a voice call app |
| 04-0302 | Bounded waiting | definition of bounded waiting |
| 04-0303 | Binary semaphore start value | one plotter in a design lab |
| 04-0304 | Mutex ownership | who may unlock a mutex |
| 04-0305 | Condition variables | consumer waits until queue has jobs |
| 04-0306 | Atomic operations | page view counter updated by many threads |
| 04-0307 | Critical section | definition of critical section |
| 04-0308 | Monitors | monitor with synchronized methods |
| 04-0309 | Signal with no waiter | semaphore signal when nobody waits |
| 04-0310 | Busy waiting | thread loops checking a lock |
| 04-0311 | Barriers | simulation threads wait at end of each step |
| 04-0312 | Sizing a connection pool semaphore | 5 database connections in a pool |
| 04-0313 | Finding the critical section in code | seat booking with check and set |
| 04-0314 | Semaphore value trace | S starts 2, wait, wait, signal, wait |
| 04-0315 | Lost update trace | two deposits of 100 on balance 1000, interleaved |
| 04-0316 | Ordering with a semaphore | thread A must load before thread B runs |
| 04-0317 | Bounded buffer state | buffer size 5 holding 2 items |
| 04-0318 | Possible results of a race | x starts 0; T1 x = x + 1, T2 x = x * 2 |
| 04-0319 | Semaphore trace with blocking | S starts 2; T1 to T4 wait, T1 and T2 signal |
| 04-0320 | Flag used as a lock | AI uses a plain busy flag as a lock |
| 04-0321 | Check outside the lock | AI locks only the decrement of stock |
| 04-0322 | Finding data races with tools | choose a tool to find unsynchronised accesses |
| 04-0323 | If instead of while around wait | AI condition variable code uses if |
| 04-0324 | Lock contention | correct program slow on 16 cores, threads wait on one lock |
| 04-0325 | Strict alternation | turn variable lock for two threads |
| 04-0326 | Priority inversion | infusion pump, low priority task holds bus mutex |
| 04-0327 | Missed wakeup | producer signals before consumer waits on condition variable |
| 04-0328 | Reordering breaks a software lock | two flag software lock fails on modern multicore |
| 04-0329 | Writer starvation | reader preference lock, constant readers, writer never enters |
| 04-0330 | Lock granularity | bank with a million accounts, one global lock |
| 04-0331 | Atomic counter or mutex | page view counter on busy site |
| 04-0332 | Synchronising a printer pool | 3 printers, shared job queue |
| 04-0333 | Judging volatile for thread safety | AI says volatile makes counter++ safe in C++ |
| 04-0334 | Judging claims of thread safety from tests | AI says 100 passing runs prove thread safety |
| 04-0335 | Long critical sections | AI holds a seat lock across a 2 second payment call |

# END OF PART 3
