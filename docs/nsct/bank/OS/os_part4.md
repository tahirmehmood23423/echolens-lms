# EchoLens NSCT Prep: Core Bank OS, Part 4 (Wave 1)

**Course:** Operating Systems (OS)
**Wave:** 1
**Subtopics in this part:** 5. Deadlocks, 6. Memory management, paging, segmentation
**Seeding:** every item here is a bank item: `set_type = 'bank'`, `wave = 1`. Item headings match `^#### EL-I-OS-[0-9]{2}-[0-9]{4}$`. Upsert by `item_id`.

## Self-check

- **Items in this part:** 67 (subtopic 5: 35, subtopic 6: 32), ids EL-I-OS-05-0336 to EL-I-OS-06-0402 (numbers 0336 to 0402, no gaps).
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
| 7 | 4 of 40 | 3 of 43 | 3 of 32 | 1 of 29 | 11 | 43 | 144 |
| 8 | 1 of 40 | 4 of 43 | 1 of 32 | 3 of 29 | 9 | 43 | 144 |
| All | 77 | 86 | 64 | 55 | 282 | 348 | 1,160 |

---

## Items

#### EL-I-OS-05-0336
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Necessary conditions
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** Which of these is NOT one of the four conditions that must all hold for a deadlock?

**A.** Hold and wait on other resources
**B.** Circular wait among processes
**C.** No preemption of held resources
**D.** Starvation of a low priority job

**Answer:** D

**Explanation:** The four conditions are mutual exclusion, hold and wait, no preemption and circular wait. Starvation is a separate problem in which one process is passed over while others progress.

**Why the other options are wrong:**
- **A.** Hold and wait is one of the four conditions.
- **B.** Circular wait is one of the four conditions.
- **C.** No preemption is one of the four conditions.

---

#### EL-I-OS-05-0337
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Safe state
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** In deadlock avoidance, what makes a system state "safe"?

**A.** No process is currently holding any resource at all
**B.** Every process has already finished all of its work
**C.** All resources are free and none is being requested
**D.** Some order exists in which every process can finish

**Answer:** D

**Explanation:** A state is safe if the processes can be ordered so that each one's remaining needs can be met by what is free plus what earlier processes release.

**Why the other options are wrong:**
- **A.** Processes can hold resources in a safe state.
- **B.** Finished processes are not required; only a possible finishing order.
- **C.** Resources can be in use and requested in a safe state.

---

#### EL-I-OS-05-0338
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Unsafe state
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** The Banker's algorithm reports that a system is in an unsafe state. What does this mean?

**A.** A deadlock has definitely already happened
**B.** At least one process has crashed and must restart
**C.** Deadlock is possible but has not necessarily happened
**D.** No process holds any resource at the moment

**Answer:** C

**Explanation:** Unsafe means no finishing order can be guaranteed. Processes might still release resources early and avoid deadlock, but the OS can no longer promise it.

**Why the other options are wrong:**
- **A.** Unsafe does not mean a deadlock already exists.
- **B.** Crashes are unrelated to the safety check.
- **D.** An unsafe state always involves held resources.

---

#### EL-I-OS-05-0339
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Allowing preemption
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** An OS can take memory frames away from a waiting process and give them to another, restoring them later. Which deadlock condition does this break for memory?

**A.** No preemption
**B.** Mutual exclusion
**C.** Hold and wait
**D.** Circular wait

**Answer:** A

**Explanation:** Taking a resource away by force is preemption. If held resources can be preempted, the no preemption condition fails, so memory cannot be part of a deadlock cycle.

**Why the other options are wrong:**
- **B.** Each frame is still used by one process at a time.
- **C.** Processes can still hold frames while waiting for others.
- **D.** Preemption does not stop cycles forming; it lets the OS break them.

---

#### EL-I-OS-05-0340
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Recovery victim
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** During deadlock recovery, a database chooses one transaction in the cycle to roll back. What is that transaction called?

**A.** The holder
**B.** The waiter
**C.** The owner
**D.** The victim

**Answer:** D

**Explanation:** Recovery picks a victim, rolls it back or kills it, and frees its resources so the others can continue. Good choices are cheap to redo, such as a transaction that has done little work.

**Why the other options are wrong:**
- **A.** Every process in a deadlock holds something; that does not name the one rolled back.
- **B.** Every process in the cycle is waiting.
- **C.** Owner describes who holds a lock, not who is rolled back.

---

#### EL-I-OS-05-0341
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Mutual exclusion is hard to remove
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** Why is breaking the mutual exclusion condition rarely a practical way to prevent deadlock?

**A.** Mutual exclusion is not actually needed for a deadlock
**B.** Removing it always makes programs run much more slowly
**C.** Some resources, such as a write lock, cannot be shared safely
**D.** The OS hardware has no way to share any resource at all

**Answer:** C

**Explanation:** Resources like a write lock on a record or a printer mid job must be used by one holder at a time, so they cannot be made sharable. Prevention usually targets the other conditions instead.

**Why the other options are wrong:**
- **A.** Mutual exclusion is one of the four required conditions.
- **B.** Speed is not the main reason; many resources simply cannot be shared.
- **D.** Read only files, for example, can be shared freely.

---

#### EL-I-OS-05-0342
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Wait for graph
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** To detect deadlock when every resource has a single instance, an OS builds a wait for graph. What does an edge from T1 to T2 mean?

**A.** T1 holds a resource that T2 is waiting for
**B.** T1 and T2 share the same resource right now
**C.** T1 is waiting for a resource that T2 holds
**D.** T1 started running before T2 was created

**Answer:** C

**Explanation:** The wait for graph removes resource nodes and links each waiting thread straight to the thread it waits on. A cycle in this graph means a deadlock.

**Why the other options are wrong:**
- **A.** This reverses the direction of the edge.
- **B.** Single instance resources cannot be shared.
- **D.** Start order is not recorded in the graph.

---

#### EL-I-OS-05-0343
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Detection frequency
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** A system runs deadlock detection periodically. What is the trade off in choosing how often to run it?

**A.** Running it often causes deadlocks; running it rarely prevents them
**B.** Running it often loses data; running it rarely keeps data safe
**C.** Running it often needs more disk; running it rarely needs more RAM
**D.** Frequent runs cost CPU; rare runs leave deadlocks stuck longer

**Answer:** D

**Explanation:** Each detection pass costs CPU time, so frequent checks add overhead. But between checks, any deadlocked processes sit stuck, so rare checks mean longer stalls.

**Why the other options are wrong:**
- **A.** Detection only finds deadlocks; it does not cause or prevent them.
- **B.** Detection reads state; it does not lose data.
- **C.** Storage is not the trade off here.

---

#### EL-I-OS-05-0344
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Need in the Banker's algorithm
- **Level:** Understand
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** In the Banker's algorithm, how is a process's Need found?

**A.** Its maximum claim minus what it holds now
**B.** Its current holding minus its maximum claim
**C.** The available amount minus what it holds now
**D.** Its maximum claim plus what is available now

**Answer:** A

**Explanation:** Need is how much more a process may still request before finishing: Max − Allocation.

**Why the other options are wrong:**
- **B.** This gives a negative value, the reverse of Need.
- **C.** Available is a system wide value, not part of a single process's need.
- **D.** Adding the available amount has no meaning here.

---

#### EL-I-OS-05-0345
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Need for several resource types
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A process declares a maximum claim of (5, 3, 2) for resource types A, B and C, and currently holds (2, 1, 0). What is its Need?

**A.** (7, 4, 2)
**B.** (2, 1, 0)
**C.** (3, 2, 2)
**D.** (3, 2, 0)

**Answer:** C

**Explanation:** Need = Max − Allocation for each type: (5 − 2, 3 − 1, 2 − 0) = (3, 2, 2).

**Why the other options are wrong:**
- **A.** This adds the vectors instead of subtracting.
- **B.** This is the current allocation, not the need.
- **D.** C's need is 2 − 0 = 2, not 0.

---

#### EL-I-OS-05-0346
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Computing available resources
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** A data centre has 15 tape drives. Three backup jobs hold 4, 5 and 3 drives. How many drives are available?

**A.** 12
**B.** 3
**C.** 5
**D.** 0

**Answer:** B

**Explanation:** Allocated = 4 + 5 + 3 = 12, so available = 15 − 12 = 3.

**Why the other options are wrong:**
- **A.** 12 is the number allocated, not available.
- **C.** 5 is one job's holding.
- **D.** Not all 15 drives are allocated.

---

#### EL-I-OS-05-0347
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Safety check with two resource types
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** Available is (3, 2) for resources A and B. Allocations and needs: P0 holds (1, 0) and needs (4, 2); P1 holds (2, 1) and needs (1, 2); P2 holds (0, 2) and needs (3, 1). Which sequence is safe?

**A.** P1, P0, P2
**B.** P0, P1, P2
**C.** P0, P2, P1
**D.** No safe sequence exists

**Answer:** A

**Explanation:** With (3, 2) available, P1 can finish and releases (2, 1), giving (5, 3). P0 needs (4, 2), so it finishes, giving (6, 3). P2 needs (3, 1), so it finishes too.

**Why the other options are wrong:**
- **B.** P0 needs 4 of A, but only 3 are available at the start.
- **C.** This also starts with P0, which cannot finish first.
- **D.** P1, P0, P2 works, so a safe sequence exists.

---

#### EL-I-OS-05-0348
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Fixing opposite lock order
- **Level:** Apply
- **GA:** GA2
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** Two threads call transfer(a, b) and transfer(b, a) at the same moment, and the service freezes. Which change fixes this?

```java
void transfer(Account from, Account to, int amt) {
    synchronized (from) {
        synchronized (to) {
            from.balance -= amt;
            to.balance += amt;
        }
    }
}
```

**A.** Lock the destination first, then the source, in every transfer
**B.** Release the locks in the reverse order from how they were taken
**C.** Lock the smaller account ID first, whatever the transfer direction
**D.** Add a short sleep between taking the first lock and the second

**Answer:** C

**Explanation:** Each call locks its own from account first, so opposite transfers lock in opposite orders and can wait on each other. Ordering locks by a fixed key such as account ID means every thread takes them in the same order, which breaks circular wait.

**Why the other options are wrong:**
- **A.** Destination first still gives opposite orders for opposite transfers.
- **B.** Unlock order does not cause or prevent deadlock.
- **D.** A sleep only changes timing; the cycle can still form.

---

#### EL-I-OS-05-0349
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Minimum resources to avoid deadlock
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** Three processes share identical units of a resource, and each may need up to 4 units at once. What is the smallest number of units that guarantees no deadlock?

**A.** 9
**B.** 12
**C.** 4
**D.** 10

**Answer:** D

**Explanation:** In the worst case, each process holds 3 units and waits for its fourth, using 3 × 3 = 9. One more unit lets some process finish and release its units, so 9 + 1 = 10 guarantees progress.

**Why the other options are wrong:**
- **A.** With 9, all three can hold 3 and wait forever.
- **B.** 12 works but is not the smallest number.
- **C.** 4 lets only one process reach its maximum and can deadlock easily.

---

#### EL-I-OS-05-0350
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Deadlock detection with several instances
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Hard

**Question:** Resource A has 2 instances and B has 1, and none is free. P0 holds one A and requests the B. P1 holds the B and requests two A. P2 holds one A and requests nothing more. Which processes are deadlocked?

**A.** All three processes
**B.** P0 and P1 only
**C.** None of the processes
**D.** P1 only

**Answer:** B

**Explanation:** P2 needs nothing, so it finishes and frees one A, making one A available. P0 still needs B, which P1 holds. P1 needs two A, but only one is free. Neither can proceed, so P0 and P1 are deadlocked.

**Why the other options are wrong:**
- **A.** P2 can finish, so it is not deadlocked.
- **C.** After P2 finishes, P0 and P1 still cannot proceed.
- **D.** P0 is also stuck, waiting for the B that P1 holds.

---

#### EL-I-OS-05-0351
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Banker's request with two resource types
- **Level:** Apply
- **GA:** GA2
- **Competency:** Concurrency and synchronization
- **Difficulty:** Hard

**Question:** Available is (2, 1). P0 holds (1, 1) and needs (2, 1); P1 holds (1, 0) and needs (1, 1); P2 holds (2, 1) and needs (3, 2). P2 now requests (1, 1). Should the Banker's algorithm grant it?

**A.** No, because no safe sequence would remain
**B.** Yes, because (1, 1) is available right now
**C.** Yes, because the sequence P1, P0, P2 stays safe
**D.** No, because P2 would go over its declared maximum

**Answer:** A

**Explanation:** Pretend to grant: available becomes (1, 0) and P2 needs (2, 1). P0 needs (2, 1), P1 needs (1, 1) and P2 needs (2, 1); none fits in (1, 0). No safe sequence exists, so P2 must wait.

**Why the other options are wrong:**
- **B.** Availability alone is not enough; the state must stay safe.
- **C.** After the grant, P1 needs (1, 1) but only (1, 0) is free.
- **D.** P2's request is within its remaining need of (3, 2).

---

#### EL-I-OS-05-0352
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Retrying after a database deadlock
- **Level:** Apply
- **GA:** GA5
- **Competency:** Data management and SQL
- **Difficulty:** Easy

**Question:** An AI assistant wrote booking code that shows "Booking failed" whenever the database reports it chose this transaction as a deadlock victim. What is the best improvement?

**A.** Show the error and ask the user to contact the IT office
**B.** Disable the database's deadlock detection entirely
**C.** Roll back and retry the transaction a few times before failing
**D.** Retry at once in an endless loop until it succeeds

**Answer:** C

**Explanation:** The database broke the deadlock by rolling this transaction back, and a retry will usually succeed because the other transaction has moved on. A small, limited number of retries handles this gracefully.

**Why the other options are wrong:**
- **A.** Users should not see a routine, recoverable event as a failure.
- **B.** Without detection, deadlocked transactions would hang forever.
- **D.** An endless loop can spin forever under heavy contention.

---

#### EL-I-OS-05-0353
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Diagnosing a hung service
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** A Java order service has stopped responding and a deadlock is suspected. Which tool class best shows the cause?

**A.** A network speed test, since a slow link can look like a hang
**B.** A thread dump of held and awaited locks, though only a snapshot
**C.** A source code formatter, since messy code hides lock ordering
**D.** A disk cleanup tool, since a full disk can stop threads

**Answer:** B

**Explanation:** A thread dump lists every thread's stack, which locks it holds and which it is waiting for, so a cycle shows up directly. Its limit is that it captures one moment, so it is best taken while the hang is happening.

**Why the other options are wrong:**
- **A.** A network test does not show thread or lock states.
- **C.** Formatting changes layout, not behaviour, and shows nothing at run time.
- **D.** Disk space does not reveal which threads wait on which locks.

---

#### EL-I-OS-05-0354
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Self deadlock in a callback
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this event code. The program hangs when update() runs. What is the best fix?

```python
import threading

lock = threading.Lock()

def update(callback):
    with lock:
        callback()

def on_change():
    with lock:
        print("changed")

update(on_change)
```

**A.** Add a second lock object so the callback has its own
**B.** Call the callback after releasing the lock in update()
**C.** Call update() twice so the lock is released the second time
**D.** Remove the with statement from the callback and keep the rest

**Answer:** B

**Explanation:** update() holds the lock and then calls the callback, which tries to take the same non reentrant lock. The thread waits on itself forever. Calling callbacks outside the lock avoids this; a reentrant lock is another option if the callback truly needs protection.

**Why the other options are wrong:**
- **A.** A separate lock for the callback may leave the data it touches unprotected.
- **C.** Calling it again hangs again at the same point.
- **D.** The callback may need the lock to protect what it reads, so removing it can create a race.

---

#### EL-I-OS-05-0355
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Retry without back off
- **Level:** Apply
- **GA:** GA5
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** An AI assistant fixed a deadlock by making each thread try the second lock, and if it fails, release the first and retry immediately. Under load the CPU is at 100% but few transfers finish. What is the best fix?

**A.** Remove the release step so each thread keeps its first lock
**B.** Add a random back off before each retry so threads stop colliding
**C.** Make the retry loop run faster so threads get through sooner
**D.** Use a fixed 10 ms delay so both threads retry at the same time

**Answer:** B

**Explanation:** The threads keep backing off and retrying in step, so they collide again and again: a livelock. Random delays break the symmetry so one thread gets both locks.

**Why the other options are wrong:**
- **A.** Holding the first lock while waiting brings the deadlock back.
- **C.** Faster retries only increase collisions and CPU waste.
- **D.** Identical delays keep the threads in step, so they keep colliding.

---

#### EL-I-OS-05-0356
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Banker's algorithm without a safety check
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Hard

**Question:** An AI assistant wrote this request handler for a Banker's algorithm module. It sometimes leads the system into deadlock. What is the best fix?

```python
def request(p, req):
    fits_need = all(req[i] <= need[p][i] for i in R)
    fits_free = all(req[i] <= avail[i] for i in R)
    if fits_need and fits_free:
        grant(p, req)
        return True
    return False
```

**A.** Remove the need test so that any request can be granted
**B.** Grant tentatively, run the safety check, and roll back if unsafe
**C.** Grant only when the request is exactly equal to the need
**D.** Check that the request is below half of what is available

**Answer:** B

**Explanation:** The Banker's algorithm must check that a safe sequence still exists after the grant. This code checks only availability, so it can move the system into an unsafe state from which deadlock can follow.

**Why the other options are wrong:**
- **A.** Removing the need check lets processes exceed their declared maximum.
- **C.** Exact matches are not the rule and still skip the safety check.
- **D.** A half rule is arbitrary and does not test safety.

---

#### EL-I-OS-05-0357
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Chain without a cycle
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Easy

**Question:** Each resource has one instance. P1 holds R1 and waits for R2. P2 holds R2 and waits for R3. P3 holds R3 and is not waiting for anything. Is there a deadlock?

**A.** Yes; every process is holding a resource right now
**B.** No; P3 can finish, then P2 and then P1 can proceed
**C.** Yes; P1 and P2 form a cycle of waiting processes
**D.** No; but only because P1 holds the first resource

**Answer:** B

**Explanation:** The waits form a chain, not a cycle. P3 finishes and releases R3, so P2 gets R3, finishes and releases R2, and then P1 can finish.

**Why the other options are wrong:**
- **A.** Holding resources is not enough; there must be a circular wait.
- **C.** P1 waits on P2, but P2 waits on P3, not on P1.
- **D.** The order of resource numbers is not what prevents deadlock here.

---

#### EL-I-OS-05-0358
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Three way circular wait
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** Thread 1 locks A then B. Thread 2 locks B then C. Thread 3 locks C then A. They run at the same time. What can happen?

**A.** All three can deadlock, each holding one lock and waiting for the next
**B.** Only threads 1 and 2 can deadlock, since they share lock B
**C.** No deadlock is possible, since no two threads use opposite orders
**D.** Only thread 3 can be stuck, since it locks A last

**Answer:** A

**Explanation:** If thread 1 takes A, thread 2 takes B and thread 3 takes C, then 1 waits for B, 2 waits for C and 3 waits for A. That is a cycle through all three threads.

**Why the other options are wrong:**
- **B.** Threads 1 and 2 alone cannot deadlock; the cycle needs thread 3.
- **C.** A cycle can form across three threads even without a pair of opposite orders.
- **D.** All three are stuck in the cycle, not just thread 3.

---

#### EL-I-OS-05-0359
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Spooling
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** With a print spooler, programs write jobs to a disk queue and only the spooler talks to the printer. Why does this remove printers from deadlock cycles?

**A.** The printer becomes able to print several jobs at the same time
**B.** The spooler preempts the printer from any process every second
**C.** Programs never hold the printer while waiting for something else
**D.** Disk queues can never fill up, so no process ever needs to wait

**Answer:** C

**Explanation:** Each program hands its job to the spooler and moves on, so no program holds the printer and waits on another resource. Only the spooler uses the printer, so the printer cannot be part of a cycle between programs.

**Why the other options are wrong:**
- **A.** The printer still prints one job at a time.
- **B.** The spooler does not take the printer from programs; they never hold it.
- **D.** Disk queues can fill; that is a different issue.

---

#### EL-I-OS-05-0360
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Patterns that cannot deadlock
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** In a logging library, every thread takes at most one lock at a time and releases it before taking any other. Can these locks cause a deadlock among the threads?

**A.** Yes, if two threads use the same lock at the same moment
**B.** No, because no thread holds one lock while waiting for another
**C.** Yes, if the locks are released in a different order
**D.** No, but only if all the threads have equal priority

**Answer:** B

**Explanation:** Deadlock needs hold and wait. A thread holding one lock never requests another, so no thread waits while holding, and no cycle can form.

**Why the other options are wrong:**
- **A.** Contention on one lock causes waiting, not deadlock.
- **C.** Release order does not matter, and each thread holds only one lock.
- **D.** Priority is not what prevents the deadlock here.

---

#### EL-I-OS-05-0361
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Why locks cannot simply be taken
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** Why can't the OS simply take a mutex away from a deadlocked thread and give it to another, as it can with the CPU?

**A.** Mutexes are stored on disk, where the OS cannot reach them quickly
**B.** Taking a mutex away needs the thread's permission first
**C.** The data the mutex guards may be half updated, so it needs a rollback
**D.** The CPU cannot be preempted either, so the two cases are the same

**Answer:** C

**Explanation:** A thread holding a mutex may be partway through changing shared data. Handing the lock to another thread would expose inconsistent data. Databases can preempt locks because they can roll the transaction back first.

**Why the other options are wrong:**
- **A.** Mutexes live in memory, not on disk.
- **B.** The OS does not ask permission to preempt; the problem is data consistency.
- **D.** The CPU can be preempted because its state can be saved and restored.

---

#### EL-I-OS-05-0362
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Unsafe does not mean deadlock
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** The Banker's algorithm denied a request because the resulting state would be unsafe. A tester shows that granting it on another machine did not lead to deadlock in practice. How can both be true?

**A.** The algorithm was wrong, since an unsafe state always deadlocks
**B.** The other machine had a faster CPU, which prevents deadlock
**C.** Unsafe only means deadlock could happen if processes claim their maximum
**D.** Deadlock cannot happen in practice, so the check is not needed

**Answer:** C

**Explanation:** The Banker's algorithm plans for the worst case, where every process asks for its full maximum. If processes finish early or use less, an unsafe state may never turn into a deadlock. The algorithm is cautious by design.

**Why the other options are wrong:**
- **A.** Unsafe states can deadlock but need not.
- **B.** CPU speed has no effect on resource claims.
- **D.** Deadlocks do happen when the worst case occurs.

---

#### EL-I-OS-05-0363
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Cost of detection on every request
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A detection algorithm costs about m × n² steps for n processes and m resource types. A server has n = 1,000 and m = 10, and receives 10⁴ resource requests per second. About how many steps per second would running detection on every request take?

**A.** About 10⁷
**B.** About 10⁹
**C.** About 10¹¹
**D.** About 10¹⁴

**Answer:** C

**Explanation:** One run = 10 × (10³)² = 10⁷ steps. Running it 10⁴ times per second gives 10⁷ × 10⁴ = 10¹¹ steps per second, far more than one CPU can do. Detection must run much less often.

**Why the other options are wrong:**
- **A.** 10⁷ is the cost of a single run.
- **B.** This multiplies by 100 instead of 10⁴.
- **D.** This uses n³ instead of n² for one run.

---

#### EL-I-OS-05-0364
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Prevention by fixed lock order
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** An embedded water pump controller has exactly three locks, all known at design time. Which deadlock strategy fits best?

**A.** Avoidance, by running the Banker's algorithm on every lock
**B.** Detection, by searching for cycles once every hour
**C.** Ignoring it, and rebooting the controller if it hangs
**D.** Prevention, by always taking the locks in one fixed order

**Answer:** D

**Explanation:** With a small, known set of locks, a fixed lock order is simple and guarantees no circular wait, so deadlock cannot occur. It costs almost nothing at run time.

**Why the other options are wrong:**
- **A.** The Banker's algorithm adds overhead that is unnecessary for three known locks.
- **B.** An hour long hang in a pump controller is unacceptable.
- **C.** Rebooting a pump controller in the field is risky and avoidable.

---

#### EL-I-OS-05-0365
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Choosing a victim
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Data management and SQL
- **Difficulty:** Medium

**Question:** A deadlock forms between a 2 hour reporting transaction that is nearly done and a 50 ms seat booking transaction. Which victim should the database choose, and what risk must it watch?

**A.** The report, since longer transactions are always the ones to blame
**B.** Both, since rolling back both is the only safe recovery
**C.** Neither, and wait for one of them to give up its locks
**D.** The booking, since it is cheap to redo, while limiting repeated choices

**Answer:** D

**Explanation:** Rolling back the booking wastes only 50 ms of work, while the report would lose 2 hours. If the same short transaction keeps being chosen, it can starve, so a retry limit or age rule should apply.

**Why the other options are wrong:**
- **A.** Rolling back the report throws away 2 hours of work.
- **B.** Rolling back one victim is enough to break the cycle.
- **C.** In a deadlock, neither transaction will ever give up its locks on its own.

---

#### EL-I-OS-05-0366
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** When avoidance does not fit
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A web app opens files and network connections depending on what each user clicks, so no request knows its maximum needs in advance. Is the Banker's algorithm a good fit?

**A.** Yes, because it handles any workload without extra information
**B.** Yes, because web apps never hold more than one resource at once
**C.** No, because avoidance needs each process's maximum claim in advance
**D.** No, because it works only for a single resource type

**Answer:** C

**Explanation:** The Banker's algorithm depends on declared maximum claims. Without them, it cannot test safety, so prevention through lock ordering or detection with recovery fits better.

**Why the other options are wrong:**
- **A.** The algorithm needs maximum claims; without them it cannot run.
- **B.** Web requests often hold several resources at once.
- **D.** The algorithm works with several resource types.

---

#### EL-I-OS-05-0367
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Setting a detection interval
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A database's deadlock detector takes 2 ms per run. Deadlocks happen about once an hour, and users stuck in one cannot continue until it is found. Which interval is best?

**A.** Every 1 second, costing about 0.2% of the CPU
**B.** Every 10 ms, costing about 20% of the CPU
**C.** Every 10 minutes, costing almost nothing at all
**D.** Every hour, to match how often deadlocks happen

**Answer:** A

**Explanation:** Every 1 s costs 2 ÷ 1,000 = 0.2% of the CPU, and stuck users wait at most about a second. Every 10 ms costs 20%. Every 10 minutes or every hour leaves users frozen for minutes.

**Why the other options are wrong:**
- **B.** 20% of the CPU is far too much for a rare event.
- **C.** Users could stay frozen for up to 10 minutes.
- **D.** A deadlock could go unnoticed for up to an hour.

---

#### EL-I-OS-05-0368
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Judging request everything up front
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** To prevent deadlock in a long running trading server with 500 locks, an AI assistant suggests that every thread take all the locks it might ever need when it starts. What is the best judgement?

**A.** It removes hold and wait but kills concurrency; use a lock order
**B.** Accept it, since it is the fastest way to avoid deadlock
**C.** Accept it, since threads will finish sooner holding everything
**D.** Reject it, since it causes circular wait to appear instead

**Answer:** A

**Explanation:** Taking everything at the start breaks hold and wait, so deadlock is impossible. But threads would hold locks they rarely use for hours, blocking everyone else. A fixed lock order prevents deadlock while letting threads lock only what they need.

**Why the other options are wrong:**
- **B.** It is safe but very slow because threads block each other constantly.
- **C.** Holding unused locks slows others without speeding anyone up.
- **D.** Requesting everything at once cannot create circular wait.

---

#### EL-I-OS-05-0369
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Judging lock timeouts
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Concurrency and synchronization
- **Difficulty:** Medium

**Question:** An AI assistant adds a 5 second timeout to every lock in a ledger service, saying deadlocks will now "fix themselves". What is the best judgement?

**A.** Accept it, since timeouts guarantee that a deadlock can never form
**B.** Accept it, since no thread ever legitimately waits 5 seconds
**C.** Timeouts turn deadlocks into errors that still need rollback and retry
**D.** Reject it, since timeouts make the locks unsafe for shared data

**Answer:** C

**Explanation:** A timeout stops a thread waiting forever, but the thread must then undo its partial work and retry, or the ledger is left inconsistent. Timeouts can also fail valid long waits under heavy load.

**Why the other options are wrong:**
- **A.** Cycles can still form; timeouts only break them afterwards.
- **B.** Busy systems can have legitimate long waits.
- **D.** Locks still give mutual exclusion while they are held.

---

#### EL-I-OS-05-0370
- **Course:** Operating Systems
- **Subtopic:** 5. Deadlocks
- **Topic:** Checking lock order during tests
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** A team wants to catch lock order inversions in its kernel module before release, without waiting for a real deadlock to happen. Which tool class fits best?

**A.** A lock order checker during tests, though it sees only tested paths
**B.** A code formatter, since consistent style reveals lock order
**C.** A network load tester, since heavy traffic shows every deadlock
**D.** A disk benchmark, since slow disks are what cause deadlocks

**Answer:** A

**Explanation:** A lock order checker records the order in which locks are taken while tests run and warns when two code paths take the same locks in opposite orders, before any deadlock happens. Its limit is that it only sees the paths the tests exercise.

**Why the other options are wrong:**
- **B.** Formatting changes layout, not lock behaviour.
- **C.** Load testing may or may not hit the rare timing that deadlocks.
- **D.** Disk speed does not cause lock order deadlocks.

---

#### EL-I-OS-06-0371
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Memory management unit
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A program running on a laptop uses logical addresses. Which hardware component turns them into physical RAM addresses on every access?

**A.** The memory management unit
**B.** The disk controller
**C.** The interrupt controller
**D.** The network interface card

**Answer:** A

**Explanation:** The MMU sits between the CPU and memory and translates each logical address using the page table, or the base and limit registers in simpler systems.

**Why the other options are wrong:**
- **B.** The disk controller moves data to and from disk.
- **C.** The interrupt controller routes device interrupts.
- **D.** The network card sends and receives packets.

---

#### EL-I-OS-06-0372
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Pages and frames
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** In a paging system, what is a frame?

**A.** A fixed size block of a process's logical memory
**B.** A variable sized region such as a stack or heap
**C.** A fixed size block of physical memory
**D.** An entry in the TLB that caches a translation

**Answer:** C

**Explanation:** Physical memory is split into frames, and each process's logical memory is split into pages of the same size. A page is placed into any free frame.

**Why the other options are wrong:**
- **A.** That describes a page.
- **B.** Variable sized regions are segments.
- **D.** A TLB entry caches a page to frame mapping; it is not a frame.

---

#### EL-I-OS-06-0373
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Base and limit registers
- **Level:** Understand
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** In a simple contiguous allocation scheme, each process has a base register and a limit register. What do they do?

**A.** Count how many times each memory location has been accessed
**B.** Store the next instruction the process will run after a switch
**C.** Relocate addresses and stop a process reaching outside its region
**D.** Record which pages of the process are currently in the TLB

**Answer:** C

**Explanation:** The base register is added to every address to place the process in RAM, and the limit register sets its size. Any address at or beyond the limit causes a trap.

**Why the other options are wrong:**
- **A.** Access counting is not their job.
- **B.** The program counter holds the next instruction.
- **D.** TLB contents are managed separately.

---

#### EL-I-OS-06-0374
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Internal fragmentation in fixed partitions
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** An old system divides memory into fixed 8 MB partitions. A 5 MB process is loaded into one of them. What is the unused 3 MB inside that partition called?

**A.** External fragmentation
**B.** Internal fragmentation
**C.** Thrashing
**D.** Swap space

**Answer:** B

**Explanation:** The waste lies inside space already given to the process, which is internal fragmentation.

**Why the other options are wrong:**
- **A.** External fragmentation is free space scattered between allocations.
- **C.** Thrashing is constant paging due to too few frames.
- **D.** Swap space is disk area used for paged out memory.

---

#### EL-I-OS-06-0375
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Compaction
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** What does memory compaction do?

**A.** Compresses each process's data so it uses fewer bytes
**B.** Swaps every idle process out to disk to free memory
**C.** Splits each process into fixed size pages and frames
**D.** Moves processes together so free holes merge into one

**Answer:** D

**Explanation:** Compaction shuffles processes in memory so the scattered free holes join into one large block. It fixes external fragmentation, but copying memory is slow and needs relocatable addresses.

**Why the other options are wrong:**
- **A.** Compression shrinks data; compaction moves it.
- **B.** Swapping moves whole processes to disk.
- **C.** Splitting into pages is paging, a different approach.

---

#### EL-I-OS-06-0376
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** TLB entries
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** What does each entry in a translation lookaside buffer hold?

**A.** A full copy of the page's data from memory
**B.** The process's saved registers from its last run
**C.** The disk address of every page in the process
**D.** A page number and the frame number it maps to

**Answer:** D

**Explanation:** The TLB is a small, fast cache of recent page to frame translations. On a hit, the MMU gets the frame without reading the page table in memory.

**Why the other options are wrong:**
- **A.** Page data lives in memory and the CPU caches, not the TLB.
- **B.** Saved registers belong in the PCB.
- **C.** Disk locations are kept by the OS, not the TLB.

---

#### EL-I-OS-06-0377
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** First fit
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** Free holes, in order, are 300 KB, 600 KB, 350 KB and 200 KB. A request for 320 KB arrives. Which hole does first fit choose?

**A.** 350 KB
**B.** 300 KB
**C.** 200 KB
**D.** 600 KB

**Answer:** D

**Explanation:** First fit scans from the start and takes the first hole big enough. 300 KB is too small, so it takes 600 KB.

**Why the other options are wrong:**
- **A.** 350 KB is the best fit choice, the smallest that fits.
- **B.** 300 KB is smaller than 320 KB.
- **C.** 200 KB is far too small.

---

#### EL-I-OS-06-0378
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Shared pages
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Thirty users on a terminal server run the same text editor. The OS maps the editor's code pages into all thirty processes. Why is this safe?

**A.** Each user gets a private copy of the code when they log in
**B.** The editor runs on a separate core for every single user
**C.** The code pages are stored on disk and never placed in RAM
**D.** The code pages are read only, so no user can change them

**Answer:** D

**Explanation:** Code that is never written can safely appear in many page tables at once. Each user still has private data pages. Sharing saves memory, since one copy of the code serves everyone.

**Why the other options are wrong:**
- **A.** Private copies would waste memory; sharing avoids that.
- **B.** Core assignment has nothing to do with page sharing.
- **C.** Code must be in RAM to run.

---

#### EL-I-OS-06-0379
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Inverted page tables
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An inverted page table has one entry per physical frame, not one per page of each process. What is its main advantage and cost?

**A.** Much less memory for tables, but slower lookups by page
**B.** Faster lookups by page, but much more memory for tables
**C.** No internal fragmentation, but more external fragmentation
**D.** No need for a TLB, but larger pages for every process

**Answer:** A

**Explanation:** The table size depends on RAM size, not on the number of processes, so it saves memory. Finding the entry for a given page needs a search, usually helped by a hash table and the TLB.

**Why the other options are wrong:**
- **B.** This reverses the trade off.
- **C.** Page tables do not change fragmentation.
- **D.** A TLB is still needed, and page size is unaffected.

---

#### EL-I-OS-06-0380
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Protection with page tables
- **Level:** Understand
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** Why can't one process read another process's memory in a paging system?

**A.** Every page is encrypted with a key unique to the process
**B.** The CPU runs one process per core, so they never meet
**C.** The OS copies memory to disk whenever processes switch
**D.** Each process's page table maps only to its own frames

**Answer:** D

**Explanation:** A process can reach only the frames listed in its own page table. Since the OS builds those tables, it controls exactly which frames each process can touch.

**Why the other options are wrong:**
- **A.** Ordinary paging does not encrypt memory.
- **B.** Many processes share cores; isolation comes from page tables.
- **C.** Switching does not copy memory to disk.

---

#### EL-I-OS-06-0381
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Pages needed and wasted space
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A process needs 18,500 bytes, and pages are 4,096 bytes. How many pages does it get, and how many bytes are wasted in the last page?

**A.** 4 pages, 2,116 bytes wasted
**B.** 5 pages, 2,116 bytes wasted
**C.** 5 pages, 1,980 bytes wasted
**D.** 4 pages, no bytes wasted

**Answer:** C

**Explanation:** 4 pages hold only 16,384 bytes, so 5 are needed: 20,480 bytes. Waste = 20,480 − 18,500 = 1,980 bytes.

**Why the other options are wrong:**
- **A.** 4 pages are too small for 18,500 bytes.
- **B.** 2,116 is the amount by which 18,500 exceeds 4 pages, not the waste.
- **D.** 4 pages cannot hold the process.

---

#### EL-I-OS-06-0382
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Address bits
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A small device uses 16 bit logical addresses and 512 byte pages. How many bits form the page number and the offset?

**A.** 9 bit page number, 7 bit offset
**B.** 8 bit page number, 8 bit offset
**C.** 7 bit page number, 9 bit offset
**D.** 6 bit page number, 10 bit offset

**Answer:** C

**Explanation:** 512 = 2⁹, so the offset needs 9 bits. The remaining 16 − 9 = 7 bits form the page number, giving 128 pages.

**Why the other options are wrong:**
- **A.** This swaps the two parts.
- **B.** An 8 bit offset fits 256 byte pages.
- **D.** A 10 bit offset fits 1,024 byte pages.

---

#### EL-I-OS-06-0383
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Translating a decimal address
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Pages are 2 KB (2,048 bytes). Logical address 7,000 is used, and the page table maps page 3 to frame 9. What is the physical address?

**A.** 18,432
**B.** 19,288
**C.** 7,856
**D.** 24,576

**Answer:** B

**Explanation:** Page = 7,000 ÷ 2,048 = 3 (whole part), offset = 7,000 − 6,144 = 856. Physical = 9 × 2,048 + 856 = 18,432 + 856 = 19,288.

**Why the other options are wrong:**
- **A.** 18,432 is only the start of frame 9; the offset is missing.
- **C.** This adds the offset to the logical address instead of the frame start.
- **D.** This uses frame 9 plus the start of page 3 instead of the offset.

---

#### EL-I-OS-06-0384
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Segment limit check
- **Level:** Apply
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Hard

**Question:** A segment table has segment 0 (base 2,000, limit 600), segment 1 (base 6,000, limit 1,200) and segment 2 (base 9,000, limit 300). Which access makes the hardware raise a trap?

**A.** Segment 0, offset 599
**B.** Segment 1, offset 1,199
**C.** Segment 2, offset 300
**D.** Segment 1, offset 0

**Answer:** C

**Explanation:** A valid offset must be less than the limit. Segment 2's limit is 300, so offsets 0 to 299 are allowed and offset 300 traps.

**Why the other options are wrong:**
- **A.** 599 is below segment 0's limit of 600, so it maps to 2,599.
- **B.** 1,199 is below segment 1's limit of 1,200, so it maps to 7,199.
- **D.** Offset 0 is always inside a segment and maps to 6,000.

---

#### EL-I-OS-06-0385
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Two level page table size
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A 32 bit system uses a two level page table: 10 bits for the outer index, 10 bits for the inner index and a 12 bit offset. Each table is 4 KB. A process uses only the lowest 2²² bytes (code) and the highest 2²² bytes (stack). How much memory do its page tables need?

**A.** 8 KB
**B.** 4 MB
**C.** 16 KB
**D.** 12 KB

**Answer:** D

**Explanation:** Each inner table covers 2¹⁰ pages × 4 KB = 2²² bytes. Code needs one inner table and stack needs one, plus the outer table: 3 tables × 4 KB = 12 KB. A single level table would need 4 MB.

**Why the other options are wrong:**
- **A.** This forgets the outer table.
- **B.** 4 MB is the single level table size.
- **C.** 16 KB counts an extra inner table that no region needs.

---

#### EL-I-OS-06-0386
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Tool for finding a memory leak
- **Level:** Apply
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Easy

**Question:** A long running notification service grows from 200 MB to 3 GB of memory over a week. Which tool class best finds the cause?

**A.** A network sniffer, since growing memory means growing traffic
**B.** A disk defragmenter, since memory problems start on the disk
**C.** A spreadsheet of server prices, to plan a bigger machine
**D.** A heap profiler that tracks allocations, though it slows the service

**Answer:** D

**Explanation:** A heap profiler records where memory is allocated and which allocations are never freed, which points to the leak. Its limit is the overhead it adds, so it is used on a test copy or for short periods.

**Why the other options are wrong:**
- **A.** Network traffic does not show which code leaks memory.
- **B.** Defragmenting a disk has no effect on a memory leak.
- **C.** A bigger machine only delays the crash.

---

#### EL-I-OS-06-0387
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Wrong page size constant
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this to split addresses for 4 KB pages, but the translations come out wrong. What is the best fix?

```c
unsigned page_of(unsigned addr) {
    return addr / 1000;
}

unsigned offset_of(unsigned addr) {
    return addr % 1000;
}
```

**A.** Use 1,024, since a kilobyte is 1,024 bytes
**B.** Use 4,000, since the pages are 4 KB in size
**C.** Use 4,096, or shift right by 12 and mask with 0xFFF
**D.** Keep 1,000 and add 96 to every offset afterwards

**Answer:** C

**Explanation:** A 4 KB page is 4,096 = 2¹² bytes. The page number is addr ÷ 4,096, which is addr shifted right by 12, and the offset is addr mod 4,096, which is addr AND 0xFFF.

**Why the other options are wrong:**
- **A.** 1,024 is the size of a 1 KB page, not a 4 KB page.
- **B.** Page sizes are powers of two, so 4 KB means 4,096 here.
- **D.** Patching the offset does not fix the wrong page number.

---

#### EL-I-OS-06-0388
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Fixed size blocks for messages
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An AI assistant's chat server calls the general purpose allocator for every 64 byte message and frees it moments later. Profiling shows heavy fragmentation and slow allocation. What is the best change?

**A.** Allocate each message as a separate 4 KB page instead
**B.** Keep a pool of fixed 64 byte blocks and reuse them
**C.** Never free messages, so the allocator has less work
**D.** Switch every message to a different allocator at random

**Answer:** B

**Explanation:** When all objects have the same size, a pool of equal blocks avoids searching for holes and leaves no awkward gaps, so allocation is fast and fragmentation disappears.

**Why the other options are wrong:**
- **A.** A 4 KB page per 64 byte message wastes almost all of each page.
- **C.** Never freeing memory turns the problem into a leak.
- **D.** Random allocator choice adds complexity without fixing anything.

---

#### EL-I-OS-06-0389
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Checking an AI access time figure
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** TLB lookup takes 10 ns, memory access takes 100 ns, and the TLB hit ratio is 95%. A miss needs one extra memory access for the page table. An AI assistant reports "EAT = 0.95 × 110 + 0.05 × 110 = 110 ns". What is the correct value?

**A.** 110 ns
**B.** 115 ns
**C.** 120 ns
**D.** 104.5 ns

**Answer:** B

**Explanation:** Hit: 10 + 100 = 110 ns. Miss: 10 + 100 + 100 = 210 ns. EAT = 0.95 × 110 + 0.05 × 210 = 104.5 + 10.5 = 115 ns. The AI forgot the page table access on a miss.

**Why the other options are wrong:**
- **A.** 110 ns treats a miss as costing the same as a hit.
- **C.** 120 ns would need a hit ratio of 90%.
- **D.** 104.5 ns is only the hit part of the sum.

---

#### EL-I-OS-06-0390
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Why paging ends external fragmentation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** After a school's server moved from variable sized partitions to paging, "not enough contiguous memory" errors stopped, but a little memory is now wasted per process. Why?

**A.** Any free frame can hold any page, but last pages are partly empty
**B.** Paging compresses every process, which wastes a little space
**C.** Paging moves all processes together, but fixed headers add waste
**D.** Paging keeps all memory in one block, but loses a few frames

**Answer:** A

**Explanation:** Since pages can go in any free frames, a process never needs one contiguous region, so external fragmentation disappears. Each process's last page is usually only partly used, which is internal fragmentation.

**Why the other options are wrong:**
- **B.** Paging does not compress memory.
- **C.** Paging does not move processes together; that is compaction.
- **D.** Frames can be anywhere; memory is not kept as one block.

---

#### EL-I-OS-06-0391
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Locality and the TLB
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A loop sums an array of 10,000 ints stored in a few consecutive pages. The TLB has only 64 entries, yet the hit ratio is above 99%. Why?

**A.** The TLB stores the whole array, so every access becomes a hit
**B.** The loop runs in kernel mode, where the TLB is bypassed
**C.** Arrays are not translated by the MMU at all during a loop
**D.** Nearby accesses share a few pages, so one entry serves many

**Answer:** D

**Explanation:** Each 4 KB page holds 1,024 ints, so the whole array spans about 10 pages. After the first access to each page, the following accesses hit the same entry. This locality of reference is why small TLBs work.

**Why the other options are wrong:**
- **A.** The TLB holds translations, not data.
- **B.** The loop runs in user mode and its addresses are translated.
- **C.** Every access to the array is translated by the MMU.

---

#### EL-I-OS-06-0392
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Halving the page size
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A 32 bit system changes its page size from 4 KB to 2 KB. What happens to a process's single level page table and to internal fragmentation?

**A.** The table halves in entries; internal waste per process roughly doubles
**B.** The table is unchanged; internal waste per process disappears completely
**C.** The table doubles in entries; internal waste per process roughly halves
**D.** The table doubles in entries; external fragmentation then appears

**Answer:** C

**Explanation:** Twice as many pages cover the same address space, so the table needs twice the entries. The average waste in a process's last page is about half a page, so smaller pages waste about half as much.

**Why the other options are wrong:**
- **A.** Smaller pages mean more pages, not fewer.
- **B.** Internal waste shrinks but does not vanish.
- **D.** Paging still has no external fragmentation.

---

#### EL-I-OS-06-0393
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Cold TLB after a switch
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Monitoring shows a burst of TLB misses each time a server switches from one process to another. What best explains this?

**A.** The new process's pages have all been moved out to the disk
**B.** Old entries were flushed or no longer match, so new ones must load
**C.** The CPU turns the TLB off during every context switch
**D.** The new process uses a page size that the TLB cannot hold

**Answer:** B

**Explanation:** Translations belong to one address space. On a switch, the OS flushes the TLB or the old entries simply do not match, so the new process misses until its working entries are loaded again. Tagging entries with an address space ID reduces this.

**Why the other options are wrong:**
- **A.** Pages stay in RAM across a switch.
- **C.** The TLB stays on; only its entries become useless.
- **D.** Both processes use the same page size.

---

#### EL-I-OS-06-0394
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Single level tables on 64 bit systems
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A 64 bit CPU uses 48 bit virtual addresses, 4 KB pages and 8 byte page table entries. How large would a single level page table be for one process?

**A.** 2³⁶ bytes
**B.** 2³⁹ bytes
**C.** 2²² bytes
**D.** 2⁴¹ bytes

**Answer:** B

**Explanation:** Pages = 2⁴⁸ ÷ 2¹² = 2³⁶. Size = 2³⁶ × 2³ bytes = 2³⁹ bytes, which is about 550 billion bytes per process. This is why 64 bit systems use four or more levels of tables.

**Why the other options are wrong:**
- **A.** 2³⁶ is the number of entries, not the size in bytes.
- **C.** 2²² bytes is the size for a 32 bit system with 4 byte entries.
- **D.** This uses 32 byte entries instead of 8.

---

#### EL-I-OS-06-0395
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** First fit or best fit
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A busy order system allocates and frees memory blocks thousands of times per second. Which hole selection policy is usually the better default?

**A.** Best fit, since it always leaves the least wasted memory overall
**B.** Worst fit, since huge leftover holes are always the most useful
**C.** Best fit, since searching the whole list costs nothing at all
**D.** First fit, since it is fast and fragments about as well as best fit

**Answer:** D

**Explanation:** Studies of real workloads show first fit fragments about as much as best fit while stopping its search early, so it is faster. Best fit must scan the whole list and tends to leave tiny unusable slivers.

**Why the other options are wrong:**
- **A.** Best fit often leaves many tiny holes and must scan every hole.
- **B.** Worst fit tends to break up the large holes that big requests need.
- **C.** Scanning the full list has a real cost at thousands of requests per second.

---

#### EL-I-OS-06-0396
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Sharing code pages
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Fifty staff run the same 40 MB report tool on a shared server. The admin can give each process its own copy of the code or share one read only copy. Using 1 MB = 10⁶ bytes, which is better and roughly how much memory does it save?

**A.** Share one copy, saving about 1,960 MB
**B.** Share one copy, saving about 40 MB
**C.** Give each its own copy, saving about 1,960 MB
**D.** Give each its own copy, since sharing saves nothing

**Answer:** A

**Explanation:** Fifty copies use 50 × 40 = 2,000 MB. One shared copy uses 40 MB, saving 1,960 MB. Code is read only, so sharing is safe.

**Why the other options are wrong:**
- **B.** 40 MB is the size of one copy, not the saving.
- **C.** Separate copies use more memory, not less.
- **D.** Sharing read only code saves a large amount.

---

#### EL-I-OS-06-0397
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Paging or segmentation
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A team building a new general purpose OS must choose between pure segmentation and paging for physical memory. Which is the better choice?

**A.** Paging, since any frame can be used and no compaction is needed
**B.** Segmentation, since variable sized pieces never fragment memory
**C.** Segmentation, since it needs no tables of any kind at all
**D.** Paging, since it removes all internal fragmentation completely

**Answer:** A

**Explanation:** Paging places pages in any free frames, so it avoids external fragmentation and compaction. Segments can still be used as a logical view on top of paging.

**Why the other options are wrong:**
- **B.** Variable sized segments cause external fragmentation.
- **C.** Segmentation needs a segment table.
- **D.** Paging still has some internal fragmentation in last pages.

---

#### EL-I-OS-06-0398
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Page size for many small processes
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A server runs 3,000 small services, each using about 1 MB in several separate regions. An engineer proposes 2 MB pages to cut TLB misses. Is this a good choice?

**A.** Yes; larger pages always reduce memory use as well as TLB misses
**B.** No; each region would waste most of a 2 MB page, so 4 KB suits better
**C.** Yes; 2 MB pages remove internal fragmentation for small processes
**D.** No; 2 MB pages cannot be used on any server with many processes

**Answer:** B

**Explanation:** A 1 MB service with several regions would round each one up to 2 MB, wasting gigabytes across 3,000 services. Large pages help big, dense data sets, not many small processes.

**Why the other options are wrong:**
- **A.** Large pages increase internal fragmentation.
- **C.** Larger pages make internal fragmentation worse, not zero.
- **D.** Servers can use large pages; they just do not fit this workload.

---

#### EL-I-OS-06-0399
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Judging removal of memory protection
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** To speed up a hospital records system, an AI assistant suggests running all its services in a single shared address space with no memory protection between them. What is the best judgement?

**A.** Reject it; one buggy service could silently corrupt every other one
**B.** Accept it; services in one hospital can always trust each other
**C.** Accept it; memory protection makes no difference to reliability
**D.** Reject it; protection is needed only for services on the internet

**Answer:** A

**Explanation:** Separate address spaces mean a bad pointer in one service cannot overwrite another's data. For medical records, silent corruption is far worse than the small cost of protection.

**Why the other options are wrong:**
- **B.** Trust does not stop bugs from corrupting memory.
- **C.** Protection is exactly what contains a faulty service.
- **D.** Internal services fail and corrupt data too.

---

#### EL-I-OS-06-0400
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Finding out of bounds writes
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Process, testing and tooling
- **Difficulty:** Medium

**Question:** A C billing service crashes now and then with heap corruption. The team suspects out of bounds writes. Which tool class should they use first?

**A.** A code formatter, since layout errors cause heap corruption
**B.** A database index tuner, since slow queries corrupt the heap
**C.** A memory error detector in testing, though it slows the program
**D.** A network firewall, since corrupt packets cause the crashes

**Answer:** C

**Explanation:** A memory error detector instruments the program to catch reads and writes outside allocated blocks the moment they happen. Its limits are a large slowdown and that it only checks the paths the tests run.

**Why the other options are wrong:**
- **A.** Formatting does not change program behaviour.
- **B.** Query tuning does not touch heap memory errors.
- **D.** A firewall does not detect bugs inside the program.

---

#### EL-I-OS-06-0401
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Judging claims about paging and fragmentation
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An AI assistant says: "With paging, we never need to think about memory fragmentation again." What is the best judgement?

**A.** Fully true; paging removes every kind of memory waste
**B.** Partly; external is gone, but internal waste and tables remain
**C.** False; paging makes external fragmentation much worse than before
**D.** False; paging only works for processes under one page

**Answer:** B

**Explanation:** Paging removes external fragmentation, but each process's last page is usually partly wasted, and page tables themselves use memory. Large pages make the internal waste larger.

**Why the other options are wrong:**
- **A.** Internal fragmentation and table overhead remain.
- **C.** Paging removes external fragmentation; it does not worsen it.
- **D.** Paging handles processes of any size.

---

#### EL-I-OS-06-0402
- **Course:** Operating Systems
- **Subtopic:** 6. Memory management, paging, segmentation
- **Topic:** Judging pointers passed between processes
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Easy

**Question:** An AI assistant's code writes a pointer value to a file so a second process can read the data at that address. What is the best judgement?

**A.** The address means nothing in the other process; use shared memory or IPC
**B.** It works, as long as both processes run on the same CPU core
**C.** It works, because virtual addresses are the same for every process
**D.** It works, if the second process starts within one second

**Answer:** A

**Explanation:** Each process has its own virtual address space, so the same number points to different data, or nothing, in another process. Data must be shared through shared memory or sent through an IPC channel.

**Why the other options are wrong:**
- **B.** Core placement does not change address spaces.
- **C.** Virtual addresses are private to each process.
- **D.** Timing does not make another process's address valid.

---

## Scenario and number register for this part

Kept so that waves 2 and 3 never reuse a scenario or number set.

| Item | Topic | Scenario and number set |
|---|---|---|
| 05-0336 | Necessary conditions | which is not a deadlock condition |
| 05-0337 | Safe state | definition of safe state |
| 05-0338 | Unsafe state | unsafe state versus deadlock |
| 05-0339 | Allowing preemption | OS can take memory frames away from a process |
| 05-0340 | Recovery victim | victim in deadlock recovery |
| 05-0341 | Mutual exclusion is hard to remove | why mutual exclusion is rarely broken |
| 05-0342 | Wait for graph | wait for graph for single instance resources |
| 05-0343 | Detection frequency | how often to run deadlock detection |
| 05-0344 | Need in the Banker's algorithm | Need = Max minus Allocation |
| 05-0345 | Need for several resource types | Max (5, 3, 2), Allocation (2, 1, 0) |
| 05-0346 | Computing available resources | 15 tape drives, allocations 4, 5, 3 |
| 05-0347 | Safety check with two resource types | Available (3, 2); P0 Need (4, 2), P1 Need (1, 2), P2 Need (3, 1) |
| 05-0348 | Fixing opposite lock order | transfer locks from then to, opposite transfers deadlock |
| 05-0349 | Minimum resources to avoid deadlock | 3 processes each need at most 4 units |
| 05-0350 | Deadlock detection with several instances | A has 2 instances, B has 1; P2 finishes, P0 and P1 stuck |
| 05-0351 | Banker's request with two resource types | Available (2, 1); P2 requests (1, 1) |
| 05-0352 | Retrying after a database deadlock | AI code gives up when the database reports deadlock |
| 05-0353 | Diagnosing a hung service | hung service, suspected deadlock, thread dump |
| 05-0354 | Self deadlock in a callback | AI code calls callback while holding a non reentrant lock |
| 05-0355 | Retry without back off | AI tryLock loop, both threads retry at once |
| 05-0356 | Banker's algorithm without a safety check | AI Banker grants if request fits need and available |
| 05-0357 | Chain without a cycle | P1 waits for P2, P2 waits for P3, P3 runs |
| 05-0358 | Three way circular wait | threads lock A then B, B then C, C then A |
| 05-0359 | Spooling | print spooler removes direct printer holding |
| 05-0360 | Patterns that cannot deadlock | threads hold at most one lock at a time |
| 05-0361 | Why locks cannot simply be taken | why not preempt a lock from a deadlocked thread |
| 05-0362 | Unsafe does not mean deadlock | denied request would not actually have deadlocked |
| 05-0363 | Cost of detection on every request | 1,000 processes, 10 resource types, 10,000 requests per second |
| 05-0364 | Prevention by fixed lock order | embedded controller with 3 known locks |
| 05-0365 | Choosing a victim | 2 hour report transaction versus 50 ms seat booking |
| 05-0366 | When avoidance does not fit | web app with unpredictable resource needs |
| 05-0367 | Setting a detection interval | detection run 2 ms; deadlocks about once an hour |
| 05-0368 | Judging request everything up front | AI suggests requesting all 500 locks at start |
| 05-0369 | Judging lock timeouts | AI adds 5 second timeouts to all locks |
| 05-0370 | Checking lock order during tests | lock order checker before release |
| 06-0371 | Memory management unit | which hardware translates addresses |
| 06-0372 | Pages and frames | what a frame is |
| 06-0373 | Base and limit registers | contiguous allocation protection |
| 06-0374 | Internal fragmentation in fixed partitions | 8 MB fixed partition, 5 MB process |
| 06-0375 | Compaction | moving processes to merge holes |
| 06-0376 | TLB entries | what a TLB entry holds |
| 06-0377 | First fit | holes 300, 600, 350, 200 KB; request 320 KB |
| 06-0378 | Shared pages | many users run same editor, share code pages |
| 06-0379 | Inverted page tables | one table entry per physical frame |
| 06-0380 | Protection with page tables | separate page tables isolate processes |
| 06-0381 | Pages needed and wasted space | process of 18,500 bytes, 4,096 byte pages |
| 06-0382 | Address bits | 2^16 logical addresses, 512 byte pages |
| 06-0383 | Translating a decimal address | 2 KB pages, address 7000, page 3 in frame 9 |
| 06-0384 | Segment limit check | segment table bases 2000, 6000, 9000; limits 600, 1200, 300 |
| 06-0385 | Two level page table size | 10, 10 and 12 bit split; code uses lowest 2^22 bytes, stack highest 2^22 bytes |
| 06-0386 | Tool for finding a memory leak | memory use climbs in a long running service |
| 06-0387 | Wrong page size constant | AI uses 1000 instead of 4096 for page split |
| 06-0388 | Fixed size blocks for messages | AI uses general allocator for many 64 byte messages |
| 06-0389 | Checking an AI access time figure | AI EAT ignores extra access on TLB miss |
| 06-0390 | Why paging ends external fragmentation | switch from variable partitions to paging |
| 06-0391 | Locality and the TLB | loop over an array, high TLB hit ratio |
| 06-0392 | Halving the page size | 32 bit address space, 4 KB to 2 KB pages |
| 06-0393 | Cold TLB after a switch | TLB misses spike after context switch |
| 06-0394 | Single level tables on 64 bit systems | 48 bit virtual address, 4 KB pages, 8 byte entries |
| 06-0395 | First fit or best fit | busy allocator choosing hole policy |
| 06-0396 | Sharing code pages | 50 users, 40 MB report tool code |
| 06-0397 | Paging or segmentation | designing memory management for a new OS |
| 06-0398 | Page size for many small processes | thousands of tiny services each about 1 MB |
| 06-0399 | Judging removal of memory protection | AI suggests one address space for all hospital services |
| 06-0400 | Finding out of bounds writes | heap corruption in a C service, choose a tool |
| 06-0401 | Judging claims about paging and fragmentation | AI says paging ends all fragmentation worries |
| 06-0402 | Judging pointers passed between processes | AI passes a raw pointer through a file to another process |

# END OF PART 4
