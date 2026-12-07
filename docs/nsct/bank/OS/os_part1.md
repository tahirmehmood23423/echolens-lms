# EchoLens NSCT Prep: Core Bank OS, Part 1 (Wave 1): header, plan and subtopic map

**Owner:** Engr. Tahir Mehmood, EchoLens Digital
**Course:** Operating Systems (OS), bank size 1,160 (1,150 plus 10 extra Analyze items)
**Follows:** `NSCT_Core_Course_Build_Brief.md` v4 and `NSCT_Core_Completion_Instructions.md` v4
**This wave:** wave 1, which unlocks Standard v1, Single Course, Weak-5 and Premium papers 1 to 3

| Part | Holds |
|---|---|
| Part 1 | This header, the plan tables and the subtopic map |
| Part 2 | 68 new items, subtopics 1 and 2 (0201 to 0268) |
| Part 3 | 67 new items, subtopics 3 and 4 (0269 to 0335) |
| Part 4 | 67 new items, subtopics 5 and 6 (0336 to 0402) |
| Part 5 | 66 new items, subtopics 7 and 8 (0403 to 0468) |
| Part 6 | The wave 1 Premium rosters: Q-OS-ss-1 to 3, SM-OS-1 to 3, FM1 to FM3-OS |

## Self-check

- **Items in this part:** none (plan and map only).
- **New items in wave 1:** 268, numbered `0201` to `0468` with no gaps.
- **Wave 1 total:** 348 bank items = 80 existing B items + 268 new items. This is exactly what Premium papers 1 to 3 consume: 24 quizzes × 10 + 3 subject mocks × 30 + 3 full mock blocks × 6 = 240 + 90 + 18 = 348.
- **Style across all wave 1 parts:** 0 em dashes, 0 banned phrases, 0 code blocks over 15 lines, 0 long keys.
- **Rosters:** all 30 wave 1 papers pass their blueprints, and every wave 1 item is used exactly once (Part 6).

## Important: the v2 file is missing

The brief says OS already has 130 paid items (80 B + 50 v2, ids 0103 to 0152) and 8 lessons from `NSCT_Core_v2_OS.md`. **That file is not in the EchoLens project**, and I could not find it in past chats. So for this wave:

1. **Wave 1 rosters use the 80 B items plus 268 new items.** No v2 item is referenced anywhere, so wave 1 can be seeded as it stands.
2. **Ids 0103 to 0152 stay reserved** for the v2 items. When the file is added, its 50 items should go into the wave 2 and wave 3 rosters, so waves 2 and 3 need 812 − 50 = **762 new items** (numbers 0469 to 1230).
3. **If the v2 file cannot be found,** waves 2 and 3 need 812 new items (0469 to 1280) and OS needs 8 lessons written to the brief's lesson format. Neither changes anything in wave 1.
4. **Lessons:** none are written here, because the brief assigns OS lessons to the v2 file.

## Plan

Wave 1 per subtopic is sized so that Premium papers 1 to 3 can be built exactly: each subtopic needs 30 items for its three quizzes, plus its share of the three subject mocks (11 or 12) and of the three full mock blocks (2 or 3).

**Existing paid items (80 B items) counted towards wave 1**

| Subtopic | U (GA2) | Ap GA2 | Ap GA5 | An (GA3) | E GA4 | E GA5 | Easy | Medium | Hard | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| 1. OS structure and system calls | 3 | 1 | 0 | 1 | 1 | 0 | 3 | 3 | 0 | 6 |
| 2. Processes, threads, IPC | 4 | 4 | 0 | 3 | 1 | 0 | 3 | 9 | 0 | 12 |
| 3. CPU scheduling | 3 | 4 | 0 | 3 | 2 | 0 | 4 | 6 | 2 | 12 |
| 4. Synchronization and critical sections | 2 | 1 | 0 | 4 | 2 | 1 | 1 | 7 | 2 | 10 |
| 5. Deadlocks | 3 | 1 | 0 | 3 | 1 | 0 | 2 | 3 | 3 | 8 |
| 6. Memory management, paging, segmentation | 2 | 4 | 0 | 5 | 1 | 0 | 3 | 7 | 2 | 12 |
| 7. Virtual memory, demand paging, thrashing | 4 | 3 | 0 | 3 | 1 | 0 | 2 | 5 | 4 | 11 |
| 8. File systems, disk scheduling, protection | 1 | 4 | 0 | 1 | 2 | 1 | 1 | 6 | 2 | 9 |
| **All** | **22** | **22** | **0** | **23** | **11** | **2** | **19** | **46** | **15** | **80** |

**New items written in wave 1**

| Subtopic | U (GA2) | Ap GA2 | Ap GA5 | An (GA3) | E GA4 | E GA5 | Easy | Medium | Hard | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| 1. OS structure and system calls | 9 | 7 | 5 | 9 | 3 | 4 | 11 | 18 | 8 | 37 |
| 2. Processes, threads, IPC | 8 | 5 | 4 | 7 | 4 | 3 | 11 | 12 | 8 | 31 |
| 3. CPU scheduling | 9 | 5 | 5 | 7 | 3 | 4 | 10 | 17 | 6 | 33 |
| 4. Synchronization and critical sections | 10 | 8 | 4 | 6 | 3 | 3 | 13 | 15 | 6 | 34 |
| 5. Deadlocks | 9 | 7 | 5 | 7 | 4 | 3 | 12 | 18 | 5 | 35 |
| 6. Memory management, paging, segmentation | 10 | 5 | 4 | 5 | 4 | 4 | 11 | 16 | 5 | 32 |
| 7. Virtual memory, demand paging, thrashing | 8 | 5 | 5 | 6 | 4 | 4 | 11 | 18 | 3 | 32 |
| 8. File systems, disk scheduling, protection | 11 | 5 | 4 | 8 | 3 | 3 | 12 | 17 | 5 | 34 |
| **All** | **74** | **47** | **36** | **55** | **28** | **28** | **91** | **131** | **46** | **268** |

**Wave 1 total (existing + new)**

| Subtopic | U (GA2) | Ap GA2 | Ap GA5 | An (GA3) | E GA4 | E GA5 | Easy | Medium | Hard | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| 1. OS structure and system calls | 12 | 8 | 5 | 10 | 4 | 4 | 14 | 21 | 8 | 43 |
| 2. Processes, threads, IPC | 12 | 9 | 4 | 10 | 5 | 3 | 14 | 21 | 8 | 43 |
| 3. CPU scheduling | 12 | 9 | 5 | 10 | 5 | 4 | 14 | 23 | 8 | 45 |
| 4. Synchronization and critical sections | 12 | 9 | 4 | 10 | 5 | 4 | 14 | 22 | 8 | 44 |
| 5. Deadlocks | 12 | 8 | 5 | 10 | 5 | 3 | 14 | 21 | 8 | 43 |
| 6. Memory management, paging, segmentation | 12 | 9 | 4 | 10 | 5 | 4 | 14 | 23 | 7 | 44 |
| 7. Virtual memory, demand paging, thrashing | 12 | 8 | 5 | 9 | 5 | 4 | 13 | 23 | 7 | 43 |
| 8. File systems, disk scheduling, protection | 12 | 9 | 4 | 9 | 5 | 4 | 13 | 23 | 7 | 43 |
| **All** | **96** | **69** | **36** | **78** | **39** | **30** | **110** | **177** | **61** | **348** |

**Whole bank targets and what is left**

| Subtopic | Target U | Target Ap | Target An | Target E | Target total | After wave 1 | Left for waves 2 and 3 (incl. 50 v2 items) |
|---|---|---|---|---|---|---|---|
| 1 | 40 | 44 | 33 | 28 | 145 | 43 | 102 |
| 2 | 40 | 44 | 33 | 28 | 145 | 43 | 102 |
| 3 | 40 | 44 | 33 | 29 | 146 | 45 | 101 |
| 4 | 40 | 44 | 33 | 29 | 146 | 44 | 102 |
| 5 | 40 | 44 | 32 | 29 | 145 | 43 | 102 |
| 6 | 40 | 44 | 32 | 29 | 145 | 44 | 101 |
| 7 | 40 | 43 | 32 | 29 | 144 | 43 | 101 |
| 8 | 40 | 43 | 32 | 29 | 144 | 43 | 101 |
| **All** | **320** | **350** | **260** | **230** | **1,160** | **348** | **812** |

Notes on the plan:

- No existing cell overshoots its wave 1 share, so no level moves were needed.
- Wave 1 levels across the whole course: U 96, Ap 105 (69 GA2 + 36 GA5), An 78, E 69 (39 GA4 + 30 GA5); 110 easy, 177 medium, 61 hard. These are the exact totals that 24 quizzes, 3 subject mocks and 3 full mock blocks need.
- Every B item keeps its original key letter. New items had their key letters set while building the rosters, so every quiz has 2 or 3 of each letter and every subject mock 7 or 8.

## Id rules used

- Existing B items keep their numbers: `B-OS-NNN` → `EL-I-OS-ss-0NNN`, with `ss` from the map below.
- Free items stay outside the bank but are tagged for completeness: S-OS-01 → `EL-I-OS-05-0001`; S-OS-02 → `EL-I-OS-05-0002`; S-OS-03 → `EL-I-OS-05-0003`; S-OS-04 → `EL-I-OS-01-0004`; S-OS-05 → `EL-I-OS-02-0005`; S-OS-06 → `EL-I-OS-02-0006`; S-OS-07 → `EL-I-OS-06-0007`; S-OS-08 → `EL-I-OS-04-0008`; S-OS-09 → `EL-I-OS-03-0009`; S-OS-10 → `EL-I-OS-06-0010`; S-OS-11 → `EL-I-OS-07-0011`; S-OS-12 → `EL-I-OS-07-0012`; S-OS-13 → `EL-I-OS-04-0013`; S-OS-14 → `EL-I-OS-08-0014`; S-OS-15 → `EL-I-OS-03-0015`; S-OS-16 → `EL-I-OS-06-0016`; S-OS-17 → `EL-I-OS-03-0017`; S-OS-18 → `EL-I-OS-05-0018`; S-OS-19 → `EL-I-OS-07-0019`; S-OS-20 → `EL-I-OS-02-0020`; D-OS-01 → `EL-I-OS-03-0101`; D-OS-02 → `EL-I-OS-07-0102`.
- v2 items: `0103` to `0152` (reserved, file missing).
- New items: `0201` upwards, subtopic by subtopic, no gaps.

## Subtopic map

Every S, D and B item for OS appears below exactly once.

### Subtopic 1: OS structure and system calls

- **Free items (outside the bank):** S-OS-04 (System calls)
- **Existing paid B items (6):**
  - B-OS-021 → `EL-I-OS-01-0021`, Interrupts
  - B-OS-022 → `EL-I-OS-01-0022`, Dual mode operation
  - B-OS-023 → `EL-I-OS-01-0023`, System calls
  - B-OS-024 → `EL-I-OS-01-0024`, OS structure
  - B-OS-025 → `EL-I-OS-01-0025`, Timer and preemption
  - B-OS-026 → `EL-I-OS-01-0026`, Types of operating systems
- **v2 items:** the subtopic's share of 0103 to 0152 (see the note on v2 above)
- **New wave 1 items (37):** `EL-I-OS-01-0201` to `EL-I-OS-01-0237`
- **Wave 1 total in rosters:** 43

### Subtopic 2: Processes, threads, IPC

- **Free items (outside the bank):** S-OS-05 (Process states); S-OS-06 (Threads); S-OS-20 (Process versus thread design)
- **Existing paid B items (12):**
  - B-OS-027 → `EL-I-OS-02-0027`, Process control block
  - B-OS-028 → `EL-I-OS-02-0028`, Process creation
  - B-OS-029 → `EL-I-OS-02-0029`, Process creation
  - B-OS-030 → `EL-I-OS-02-0030`, Process creation
  - B-OS-031 → `EL-I-OS-02-0031`, Process termination
  - B-OS-032 → `EL-I-OS-02-0032`, Process states
  - B-OS-033 → `EL-I-OS-02-0033`, Interprocess communication
  - B-OS-034 → `EL-I-OS-02-0034`, Threads and context switches
  - B-OS-035 → `EL-I-OS-02-0035`, Threading models
  - B-OS-036 → `EL-I-OS-02-0036`, Multicore performance
  - B-OS-037 → `EL-I-OS-02-0037`, Multicore performance
  - B-OS-038 → `EL-I-OS-02-0038`, Thread pools
- **v2 items:** the subtopic's share of 0103 to 0152 (see the note on v2 above)
- **New wave 1 items (31):** `EL-I-OS-02-0238` to `EL-I-OS-02-0268`
- **Wave 1 total in rosters:** 43

### Subtopic 3: CPU scheduling

- **Free items (outside the bank):** S-OS-09 (CPU scheduling: Round Robin); S-OS-15 (Context switch overhead); S-OS-17 (Scheduler selection); D-OS-01 (CPU scheduling)
- **Existing paid B items (12):**
  - B-OS-041 → `EL-I-OS-03-0041`, CPU scheduling: SJF
  - B-OS-042 → `EL-I-OS-03-0042`, CPU scheduling: SRTF
  - B-OS-043 → `EL-I-OS-03-0043`, CPU scheduling: priority
  - B-OS-044 → `EL-I-OS-03-0044`, Starvation and aging
  - B-OS-045 → `EL-I-OS-03-0045`, Round Robin response time
  - B-OS-046 → `EL-I-OS-03-0046`, Round Robin quantum
  - B-OS-047 → `EL-I-OS-03-0047`, CPU bound and IO bound jobs
  - B-OS-048 → `EL-I-OS-03-0048`, CPU utilisation
  - B-OS-049 → `EL-I-OS-03-0049`, CPU scheduling: FCFS
  - B-OS-050 → `EL-I-OS-03-0050`, Preemptive scheduling
  - B-OS-051 → `EL-I-OS-03-0051`, Multilevel feedback queue
  - B-OS-052 → `EL-I-OS-03-0052`, Real time scheduling
- **v2 items:** the subtopic's share of 0103 to 0152 (see the note on v2 above)
- **New wave 1 items (33):** `EL-I-OS-03-0269` to `EL-I-OS-03-0301`
- **Wave 1 total in rosters:** 45

### Subtopic 4: Synchronization and critical sections

- **Free items (outside the bank):** S-OS-08 (Semaphores); S-OS-13 (Race conditions)
- **Existing paid B items (10):**
  - B-OS-039 → `EL-I-OS-04-0039`, Race conditions
  - B-OS-040 → `EL-I-OS-04-0040`, Synchronisation design
  - B-OS-053 → `EL-I-OS-04-0053`, Critical section
  - B-OS-054 → `EL-I-OS-04-0054`, Semaphores
  - B-OS-055 → `EL-I-OS-04-0055`, Producer and consumer
  - B-OS-056 → `EL-I-OS-04-0056`, Producer and consumer
  - B-OS-057 → `EL-I-OS-04-0057`, Spinlocks
  - B-OS-058 → `EL-I-OS-04-0058`, Hardware support for synchronisation
  - B-OS-059 → `EL-I-OS-04-0059`, Classic synchronisation problems
  - B-OS-060 → `EL-I-OS-04-0060`, Readers and writers
- **v2 items:** the subtopic's share of 0103 to 0152 (see the note on v2 above)
- **New wave 1 items (34):** `EL-I-OS-04-0302` to `EL-I-OS-04-0335`
- **Wave 1 total in rosters:** 44

### Subtopic 5: Deadlocks

- **Free items (outside the bank):** S-OS-01 (Deadlock conditions); S-OS-02 (Deadlock in code); S-OS-03 (Banker's algorithm); S-OS-18 (Deadlock handling strategy)
- **Existing paid B items (8):**
  - B-OS-061 → `EL-I-OS-05-0061`, Resource allocation graphs
  - B-OS-062 → `EL-I-OS-05-0062`, Resource allocation graphs
  - B-OS-063 → `EL-I-OS-05-0063`, Banker's algorithm
  - B-OS-064 → `EL-I-OS-05-0064`, Banker's algorithm
  - B-OS-065 → `EL-I-OS-05-0065`, Deadlock prevention
  - B-OS-066 → `EL-I-OS-05-0066`, Livelock
  - B-OS-067 → `EL-I-OS-05-0067`, Deadlock handling strategy
  - B-OS-068 → `EL-I-OS-05-0068`, Starvation and deadlock
- **v2 items:** the subtopic's share of 0103 to 0152 (see the note on v2 above)
- **New wave 1 items (35):** `EL-I-OS-05-0336` to `EL-I-OS-05-0370`
- **Wave 1 total in rosters:** 43

### Subtopic 6: Memory management, paging, segmentation

- **Free items (outside the bank):** S-OS-07 (Paging and fragmentation); S-OS-10 (Address translation); S-OS-16 (TLB and effective access time)
- **Existing paid B items (12):**
  - B-OS-069 → `EL-I-OS-06-0069`, Paging
  - B-OS-070 → `EL-I-OS-06-0070`, Page table size
  - B-OS-071 → `EL-I-OS-06-0071`, Address translation
  - B-OS-072 → `EL-I-OS-06-0072`, TLB
  - B-OS-073 → `EL-I-OS-06-0073`, TLB
  - B-OS-074 → `EL-I-OS-06-0074`, Contiguous allocation
  - B-OS-075 → `EL-I-OS-06-0075`, External fragmentation
  - B-OS-076 → `EL-I-OS-06-0076`, Segmentation
  - B-OS-077 → `EL-I-OS-06-0077`, Segmentation
  - B-OS-078 → `EL-I-OS-06-0078`, Multi level page tables
  - B-OS-079 → `EL-I-OS-06-0079`, Page size trade offs
  - B-OS-080 → `EL-I-OS-06-0080`, Swapping
- **v2 items:** the subtopic's share of 0103 to 0152 (see the note on v2 above)
- **New wave 1 items (32):** `EL-I-OS-06-0371` to `EL-I-OS-06-0402`
- **Wave 1 total in rosters:** 44

### Subtopic 7: Virtual memory, demand paging, thrashing

- **Free items (outside the bank):** S-OS-11 (Page replacement: FIFO); S-OS-12 (Page replacement: LRU); S-OS-19 (Page replacement choice); D-OS-02 (Thrashing)
- **Existing paid B items (11):**
  - B-OS-081 → `EL-I-OS-07-0081`, Page replacement: Optimal
  - B-OS-082 → `EL-I-OS-07-0082`, Page replacement: LRU
  - B-OS-083 → `EL-I-OS-07-0083`, Belady's anomaly
  - B-OS-084 → `EL-I-OS-07-0084`, Page fault cost
  - B-OS-085 → `EL-I-OS-07-0085`, Page fault cost
  - B-OS-086 → `EL-I-OS-07-0086`, Dirty bit
  - B-OS-087 → `EL-I-OS-07-0087`, Working set
  - B-OS-088 → `EL-I-OS-07-0088`, Thrashing
  - B-OS-089 → `EL-I-OS-07-0089`, Clock algorithm
  - B-OS-090 → `EL-I-OS-07-0090`, Copy on write
  - B-OS-091 → `EL-I-OS-07-0091`, Memory mapped files
- **v2 items:** the subtopic's share of 0103 to 0152 (see the note on v2 above)
- **New wave 1 items (32):** `EL-I-OS-07-0403` to `EL-I-OS-07-0434`
- **Wave 1 total in rosters:** 43

### Subtopic 8: File systems, disk scheduling, protection

- **Free items (outside the bank):** S-OS-14 (Disk scheduling)
- **Existing paid B items (9):**
  - B-OS-092 → `EL-I-OS-08-0092`, File system structure
  - B-OS-093 → `EL-I-OS-08-0093`, Free space management
  - B-OS-094 → `EL-I-OS-08-0094`, Disk scheduling: SCAN
  - B-OS-095 → `EL-I-OS-08-0095`, Disk scheduling: C-SCAN
  - B-OS-096 → `EL-I-OS-08-0096`, Disk scheduling on SSDs
  - B-OS-097 → `EL-I-OS-08-0097`, Journaling
  - B-OS-098 → `EL-I-OS-08-0098`, File allocation
  - B-OS-099 → `EL-I-OS-08-0099`, Protection
  - B-OS-100 → `EL-I-OS-08-0100`, Virtual machines and containers
- **v2 items:** the subtopic's share of 0103 to 0152 (see the note on v2 above)
- **New wave 1 items (34):** `EL-I-OS-08-0435` to `EL-I-OS-08-0468`
- **Wave 1 total in rosters:** 43

# END OF PART 1
