# NSCT Parallel & Distributed Computing: Complete Preparation Guide (BS CS Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Computer Science). It follows the HEC NSCT 2027 course outline for Parallel and Distributed Computing.

## Course Map

| # | Topic |
|---|-------|
| 1 | Why parallel and distributed computing |
| 2 | Parallel architectures: Flynn, MIMD/SIMD, memory hierarchies, heterogeneity |
| 3 | Interconnection topologies |
| 4 | Programming models and parallel algorithm design |
| 5 | Multithreaded and shared-memory programming (Pthreads, OpenMP, Cilk) |
| 6 | Synchronisation, concurrency control and memory consistency |
| 7 | Message passing with MPI |
| 8 | GPU architecture and CUDA programming |
| 9 | Performance analysis, scalability and power |
| 10 | Scheduling and load balancing |
| 11 | Distributed systems: communication, fault tolerance and consensus |
| 12 | Parallel I/O, storage systems and big data (Hadoop, FUSE) |
| 13 | Cloud, grid and tools (AWS, OpenStack, Globus, Condor, Swift, gdb) |
| 14 | Master formula and fact sheet |

---

# 1. Why Parallel and Distributed Computing

## 1.1 Definitions
- **Parallel computing:** many processing elements work at the same time on one problem, usually tightly coupled with shared memory or a fast interconnect. Goal: speed.
- **Distributed computing:** independent computers connected by a network cooperate and appear as one system. Goals: sharing, scale, availability, geographic spread.
- **Concurrency** is about dealing with many things at once (structure); **parallelism** is doing many things at once (execution). Concurrency is possible on one core by interleaving.

## 1.2 Motivation
- The **power wall** stopped clock-speed growth (~2004); Moore's law now delivers more cores, not faster ones.
- Big problems: weather simulation, genome analysis, deep learning training, web-scale services.
- **Grand challenge problems** need petaflops and exascale (10¹⁸ FLOPS) machines.

## 1.3 Synchronous vs Asynchronous
- **Synchronous computation:** all workers proceed in lock-step phases separated by barriers (bulk synchronous parallel, BSP).
- **Asynchronous computation:** workers proceed at their own pace and exchange data when available.
- **Synchronous (blocking) communication:** the sender waits until the receiver has the message (or the buffer is safe). **Asynchronous (non-blocking):** the call returns immediately; completion is checked later. Non-blocking communication lets computation overlap communication.

## 1.4 Kinds of Parallelism
- **Bit-level**, **instruction-level** (pipelines, superscalar), **data parallelism** (same operation on many data items), **task parallelism** (different tasks at once), **pipeline parallelism** (stages of a stream).

---

# 2. Parallel Architectures: Flynn, MIMD/SIMD, Memory Hierarchies, Heterogeneity

## 2.1 Flynn's Taxonomy
| Class | Description | Example |
|-------|-------------|---------|
| SISD | one instruction stream, one data stream | old uniprocessor |
| SIMD | one instruction on many data | vector units, AVX, GPU (SIMT) |
| MISD | many instructions on one data | rare, fault-tolerant flight systems |
| MIMD | many instructions on many data | multicore CPUs, clusters |

MIMD is subdivided into **SPMD** (single program, multiple data, the usual MPI style) and **MPMD**.

## 2.2 Memory Organisation
- **Shared memory:** all processors access one address space. **UMA/SMP** (equal latency) vs **NUMA** (local memory is faster; "first-touch" placement matters). Easy to program but limited scalability.
- **Distributed memory:** each node has private memory; data moves by messages. Scales to thousands of nodes (clusters, supercomputers).
- **Hybrid:** clusters of multicore nodes (MPI between nodes + OpenMP inside each node).
- **Distributed shared memory (DSM):** software or hardware gives the illusion of shared memory over distributed nodes.

## 2.3 Memory Hierarchies in Parallel Machines
- Each core has L1/L2; cores share L3; nodes have local DRAM; remote data is across the network.
- **Cache coherence** (MESI, snooping or directory) keeps copies consistent. **False sharing** happens when threads write different variables on the same cache line: pad or align data.
- Locality is even more important: keep data close to the thread that uses it.

## 2.4 Heterogeneity
Modern systems mix CPUs, GPUs, FPGAs, TPUs and big.LITTLE cores. Programmers must split work to suit each device (control-heavy code on the CPU, data-parallel kernels on accelerators) and manage data transfers. Distributed systems are also heterogeneous in hardware, OS and networks, which is handled by **middleware** and standard data formats.

---

# 3. Interconnection Topologies

## 3.1 Metrics
- **Diameter:** longest shortest path between any two nodes (worst-case latency).
- **Degree:** links per node (cost).
- **Bisection width:** minimum links to cut to split the network into two halves (bandwidth measure).
- **Cost:** total number of links.

## 3.2 Common Topologies (p nodes)
| Topology | Diameter | Bisection width | Degree |
|----------|----------|-----------------|--------|
| Fully connected | 1 | p²/4 | p − 1 |
| Star | 2 | 1 | p − 1 (centre) |
| Linear array | p − 1 | 1 | 2 |
| Ring | ⌊p/2⌋ | 2 | 2 |
| 2-D mesh (√p × √p) | 2(√p − 1) | √p | 4 |
| 2-D torus | 2⌊√p/2⌋ | 2√p | 4 |
| Hypercube (d = log₂p) | log₂p | p/2 | log₂p |
| Binary tree | 2 log₂((p+1)/2) | 1 | 3 |

**Worked example:** a 16-node hypercube has d = 4, diameter 4, bisection width 8, and 16 × 4 / 2 = 32 links. In a hypercube, nodes are neighbours when their binary labels differ in exactly one bit.

## 3.3 Static vs Dynamic Networks
- **Static (direct):** fixed point-to-point links (mesh, hypercube).
- **Dynamic (indirect):** switches: **bus** (cheap, does not scale), **crossbar** (p² switches, non-blocking), **multistage networks** (Omega, butterfly: log p stages), **fat tree** (bandwidth grows towards the root, used in data centres).

## 3.4 Communication Cost Model
Time to send m words = **t_s + t_w × m** (startup latency + per-word time). With hops: store-and-forward adds t_h per hop × l hops × m; **cut-through/wormhole routing** makes the hop cost nearly independent of message size. Send fewer, larger messages.

---

# 4. Programming Models and Parallel Algorithm Design

## 4.1 Programming Models
- **Shared memory (threads):** Pthreads, OpenMP, Java threads, Cilk. Implicit communication via variables; needs synchronisation.
- **Distributed memory (process-centric):** separate processes with explicit messages: MPI.
- **Data parallel:** the same operation over collections: CUDA, OpenMP `for`, MapReduce, NumPy-style array ops.
- **Task parallel:** independent tasks and a task graph: Cilk spawn/sync, OpenMP tasks, TBB.
- **PGAS (partitioned global address space):** UPC, Chapel: a global view with locality awareness.

## 4.2 Foster's Methodology (PCAM)
1. **Partitioning:** split computation and data into fine-grained tasks (domain or functional decomposition).
2. **Communication:** identify the data each task needs from others.
3. **Agglomeration:** combine tasks to reduce communication and overhead.
4. **Mapping:** assign tasks to processors for balance and locality.

## 4.3 Decomposition Techniques
- **Data (domain) decomposition:** split arrays/grids into blocks, cyclic or block-cyclic chunks.
- **Recursive decomposition:** divide and conquer (parallel quicksort, mergesort).
- **Exploratory decomposition:** search spaces (puzzles, game trees).
- **Speculative decomposition:** compute possible branches before knowing which is needed.
- **Task dependency graph:** critical path length = minimum parallel time; **degree of concurrency** = work / critical path.

## 4.4 Classic Parallel Algorithms
- **Parallel reduction (sum):** tree of pairwise additions: n numbers in **log₂ n** steps with n/2 processors.
- **Prefix sum (scan):** log₂ n steps; used for stream compaction and radix sort.
- **Matrix multiplication:** block (checkerboard) decomposition, Cannon's algorithm.
- **Parallel sorting:** odd-even transposition sort (n phases on n processors), bitonic sort (O(log² n) stages), sample sort.
- **Graph algorithms:** parallel BFS, parallel Dijkstra/Prim by partitioning vertices.
- **Embarrassingly parallel** problems need no communication: Monte Carlo simulation, rendering frames, parameter sweeps.
- **PRAM model** (EREW, CREW, CRCW) is the theoretical shared-memory machine for analysing parallel algorithms.

---

# 5. Multithreaded and Shared-Memory Programming (Pthreads, OpenMP, Cilk)

## 5.1 Threads
A thread is a lightweight unit of execution sharing its process's address space but with its own stack, registers and PC. Creating and switching threads is cheaper than processes.

**POSIX threads (Pthreads):**
```c
pthread_t t[4];
for (int i = 0; i < 4; i++) pthread_create(&t[i], NULL, work, &ids[i]);
for (int i = 0; i < 4; i++) pthread_join(t[i], NULL);
```
Synchronisation: `pthread_mutex_lock/unlock`, condition variables (`pthread_cond_wait/signal`), barriers, read-write locks.

## 5.2 OpenMP
A directive-based API for C/C++/Fortran using the **fork-join** model.
```c
#pragma omp parallel for reduction(+:sum) schedule(static)
for (int i = 0; i < n; i++) sum += a[i];
```
- `#pragma omp parallel` creates a team of threads; `omp_get_thread_num()`, `omp_get_num_threads()`, `OMP_NUM_THREADS`.
- Data-sharing clauses: `shared`, `private`, `firstprivate`, `lastprivate`, `reduction`.
- **Schedules:** `static` (fixed equal chunks, low overhead), `dynamic` (threads grab chunks; good for uneven work), `guided` (shrinking chunks), `runtime`.
- Synchronisation: `critical`, `atomic`, `barrier`, `single`, `master`, `ordered`. `nowait` removes the implicit barrier.
- Task parallelism: `#pragma omp task` and `taskwait`; `sections` for different code blocks.
- **Common bug:** forgetting `private` on a loop-local variable causes a race condition.

## 5.3 Cilk / Cilk Plus
- Keywords `cilk_spawn` (child may run in parallel), `cilk_sync` (wait for children), `cilk_for`.
- A **work-stealing scheduler**: idle workers steal tasks from the bottom of busy workers' deques. Good for recursive divide and conquer.
- Work-span model: **work T₁**, **span T∞** (critical path), parallelism = T₁ / T∞. Greedy scheduler bound: **T_p ≤ T₁/p + T∞**.

---

# 6. Synchronisation, Concurrency Control and Memory Consistency

## 6.1 Race Conditions and Critical Sections
A **race condition** occurs when the result depends on the timing of threads accessing shared data (e.g. two threads doing `count++`). A **critical section** must run under **mutual exclusion**.
Requirements: mutual exclusion, progress, bounded waiting.

## 6.2 Synchronisation Primitives
- **Locks/mutexes**, **spinlocks** (busy-wait; good for very short sections), **semaphores** (counting, `wait`/`signal`), **monitors** and condition variables, **barriers** (all threads wait until all arrive).
- Hardware support: test-and-set, compare-and-swap (CAS), fetch-and-add, load-linked/store-conditional.
- **Lock-free** and **wait-free** data structures use CAS instead of locks.

## 6.3 Classic Problems
- **Deadlock:** needs mutual exclusion, hold and wait, no preemption, circular wait. Prevent by ordering lock acquisition.
- **Livelock**, **starvation**, **priority inversion**.
- Producer-consumer, readers-writers, dining philosophers.

## 6.4 Concurrency Control in Distributed Data
- **Pessimistic:** locking, **two-phase locking (2PL)**: a growing phase then a shrinking phase; guarantees serialisability.
- **Optimistic:** run without locks, validate at commit, retry on conflict.
- **Timestamp ordering** and **MVCC** (multi-version concurrency control).
- **Distributed transactions:** **two-phase commit (2PC)**: coordinator sends prepare, participants vote, coordinator commits or aborts. It blocks if the coordinator fails; 3PC reduces blocking.

## 6.5 Memory Consistency Models
Define the order in which memory operations from different processors appear to happen.
- **Sequential consistency (Lamport):** the result is as if all operations ran in some single order respecting each thread's program order. Simple but slow.
- **Relaxed models:** total store order (x86 TSO), weak ordering, **release consistency** (acquire/release), ARM/POWER weak models. Hardware and compilers may reorder operations.
- **Memory fences/barriers** force ordering. C++11/Java memory models give `volatile`/`atomic` semantics.
- Data-race-free programs see sequential consistency on most relaxed models.

---

# 7. Message Passing with MPI

## 7.1 Basics
MPI (Message Passing Interface) is a standard library for distributed-memory programs, usually written SPMD style. Implementations: **MPICH**, Open MPI, Intel MPI.
```c
MPI_Init(&argc, &argv);
MPI_Comm_rank(MPI_COMM_WORLD, &rank);
MPI_Comm_size(MPI_COMM_WORLD, &size);
if (rank == 0) MPI_Send(buf, n, MPI_INT, 1, 0, MPI_COMM_WORLD);
else if (rank == 1) MPI_Recv(buf, n, MPI_INT, 0, 0, MPI_COMM_WORLD, &status);
MPI_Finalize();
```
Run with `mpirun -np 4 ./prog` (or `mpiexec`). A message is identified by communicator, source, tag and datatype.

## 7.2 Point-to-Point Modes
- `MPI_Send` (standard, may buffer), `MPI_Ssend` (synchronous), `MPI_Bsend` (buffered), `MPI_Rsend` (ready).
- **Non-blocking:** `MPI_Isend`, `MPI_Irecv` return a request; complete it with `MPI_Wait`/`MPI_Test`. Allows overlap of computation and communication.
- **Deadlock risk:** two processes both calling blocking `MPI_Send` to each other first with large messages. Fix by ordering (even ranks send first), `MPI_Sendrecv` or non-blocking calls.
- Wildcards: `MPI_ANY_SOURCE`, `MPI_ANY_TAG`.

## 7.3 Collective Operations
| Call | Effect |
|------|--------|
| `MPI_Bcast` | root sends the same data to all |
| `MPI_Scatter` | root splits an array, one piece per process |
| `MPI_Gather` | collect pieces to root |
| `MPI_Allgather` | everyone gets all pieces |
| `MPI_Reduce` | combine values (sum, max…) at root |
| `MPI_Allreduce` | reduction result to everyone |
| `MPI_Alltoall` | every process sends distinct data to every other |
| `MPI_Barrier` | synchronise all |

Collectives use tree algorithms, so a broadcast to p processes takes about log₂ p steps.

## 7.4 Other Features
Derived datatypes (`MPI_Type_vector`), communicators and groups (`MPI_Comm_split`), virtual topologies (`MPI_Cart_create`), one-sided communication (`MPI_Put`, `MPI_Get`), MPI-IO for parallel files. `MPI_Wtime` measures time.

---

# 8. GPU Architecture and CUDA Programming

## 8.1 GPU Architecture
- Many **streaming multiprocessors (SMs)**, each with many simple cores, registers, shared memory/L1 and warp schedulers.
- **SIMT:** threads execute in **warps of 32**; all threads in a warp run the same instruction. **Divergence** (if/else inside a warp) serialises paths.
- Latency hiding by fast switching among many resident warps (high **occupancy**).
- Memory: registers (per thread), **shared memory** (per block, fast), **global memory** (device DRAM, slow), constant and texture memory, host memory over PCIe.

## 8.2 CUDA Model
- **Host** (CPU) launches **kernels** on the **device** (GPU).
- Threads are grouped into **blocks**, blocks into a **grid**. Index: `i = blockIdx.x * blockDim.x + threadIdx.x`.
```c
__global__ void add(int n, float *x, float *y) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) y[i] = x[i] + y[i];
}
add<<<(n + 255) / 256, 256>>>(n, d_x, d_y);
```
- Memory steps: `cudaMalloc`, `cudaMemcpy` host→device, launch kernel, `cudaMemcpy` device→host, `cudaFree`. `cudaDeviceSynchronize()` waits for the GPU.
- `__syncthreads()` is a barrier within a block only (not across blocks).
- **Coalesced access:** consecutive threads reading consecutive addresses combine into few memory transactions.
- **Tiling:** load blocks of data into shared memory to reuse them (e.g. tiled matrix multiply).
- Alternatives: **OpenCL** (vendor-neutral), OpenACC, SYCL, HIP.

---

# 9. Performance Analysis, Scalability and Power

## 9.1 Metrics
- **Speedup S(p) = T₁ / T_p** (T₁ is the best serial time).
- **Efficiency E = S(p) / p.** **Cost** = p × T_p; cost-optimal if it equals the serial work order.
- **Overhead T_o = p T_p − T₁** (communication, idle time, extra computation).
- **Superlinear speedup** (S > p) can occur from cache effects or search-order luck.

## 9.2 Amdahl's Law (fixed problem size)
**S(p) = 1 / (f + (1 − f)/p)**, f = serial fraction.
- Example: f = 0.1, p = 10 → 1 / (0.1 + 0.09) ≈ **5.26**. Maximum as p → ∞ is 1/f = **10**.

## 9.3 Gustafson's Law (scaled problem size)
**S(p) = p − f(p − 1)** (f is the serial fraction of the parallel run).
- Example: f = 0.1, p = 10 → 10 − 0.9 = **9.1**. Larger machines solve larger problems.

## 9.4 Scalability
- **Strong scaling:** fixed total problem, more processors (Amdahl view).
- **Weak scaling:** fixed problem per processor (Gustafson view).
- **Isoefficiency:** how fast the problem size must grow with p to keep efficiency constant; smaller is more scalable.
- **Karp-Flatt metric** e = (1/S − 1/p) / (1 − 1/p) estimates the experimentally measured serial fraction.

## 9.5 Performance Tuning
Profile first (gprof, perf, Intel VTune, NVIDIA Nsight, TAU, Scalasca), find hotspots, reduce communication, improve locality, balance load, overlap communication with computation, avoid false sharing, choose good chunk sizes. **Roofline model:** attainable FLOPS = min(peak FLOPS, bandwidth × arithmetic intensity).

## 9.6 Power
- Dynamic power ∝ C V² f. Many slower cores at lower voltage give more work per watt than one fast core.
- **DVFS** (dynamic voltage and frequency scaling), power gating, **race-to-idle**, energy-aware scheduling.
- Metric: **FLOPS per watt** (Green500). Data centres use **PUE** = total facility power / IT power.

---

# 10. Scheduling and Load Balancing

## 10.1 Load Balancing
Goal: keep all processors busy and finish together. Parallel time is set by the slowest processor.
- **Static:** decide the distribution before running (block, cyclic, block-cyclic, graph partitioning such as METIS). Low overhead; works when work per item is predictable.
- **Dynamic:** redistribute at run time: **centralised work queue** (master-worker / task farm), **work stealing** (idle processors steal from busy ones), **diffusion** (neighbours exchange load).
- **Example:** rows of the Mandelbrot set cost different amounts. Cyclic or dynamic assignment balances better than contiguous blocks.

## 10.2 Scheduling
- Map a **task DAG** onto processors to minimise makespan (NP-hard in general). Heuristics: **list scheduling**, critical-path first, HEFT for heterogeneous systems.
- Loop scheduling in OpenMP: static, dynamic, guided.
- **Gang scheduling:** schedule related threads at the same time across processors.
- Cluster job schedulers and resource managers: **Slurm**, PBS, **HTCondor**.
- Grain size trade-off: fine grain balances well but adds overhead; coarse grain is cheap but may be unbalanced.

---

# 11. Distributed Systems: Communication, Fault Tolerance and Consensus

## 11.1 Characteristics and Challenges
Heterogeneity, openness, security, scalability, failure handling, concurrency, transparency (access, location, migration, replication, failure). No global clock and no shared memory.

## 11.2 Communication
- **RPC / RMI** (remote procedure call / method invocation), gRPC, REST, message queues (publish-subscribe, Kafka, RabbitMQ).
- Architectures: client-server, peer-to-peer, multi-tier, microservices.

## 11.3 Time and Ordering
- Physical clock sync: **Cristian's algorithm**, **Berkeley algorithm**, **NTP**.
- **Lamport logical clocks:** increment on each event; on receive, set C = max(local, received) + 1. If a → b then C(a) < C(b), but not the reverse.
- **Vector clocks** capture causality exactly.
- **Mutual exclusion:** centralised, Ricart-Agrawala, token ring. **Election:** bully and ring algorithms.

## 11.4 Fault Tolerance
- Failure types: crash, omission, timing, **Byzantine** (arbitrary/malicious).
- Techniques: **redundancy** (information, time, physical), **replication** (active/passive, primary-backup), **checkpointing and rollback recovery**, heartbeats and timeouts.
- **Consensus:** Paxos and **Raft** (leader election, log replication); need a majority (2f + 1 nodes tolerate f crash failures). Byzantine tolerance needs **3f + 1** nodes.
- **CAP theorem:** under a network Partition a system must choose Consistency or Availability. Eventual consistency (BASE) vs ACID.

---

# 12. Parallel I/O, Storage Systems and Big Data (Hadoop, FUSE)

## 12.1 Parallel I/O
I/O often becomes the bottleneck at scale. Techniques: **striping** files across many disks/servers, **collective I/O** (MPI-IO `MPI_File_write_all` merges small requests), data sieving, buffering and asynchronous I/O. Libraries: HDF5, NetCDF, ADIOS.

## 12.2 Storage Systems
- **Parallel file systems:** Lustre, GPFS (IBM Spectrum Scale), PVFS/OrangeFS: separate metadata servers and object storage servers.
- **Distributed file systems:** NFS, **HDFS**, Ceph. Object storage (Amazon S3). SAN vs NAS. RAID for redundancy.
- **FUSE (Filesystem in Userspace):** lets a user-level program implement a file system without kernel code (e.g. sshfs, s3fs).

## 12.3 Hadoop and MapReduce
- **HDFS:** large blocks (128 MB default), each replicated (default **3 copies**); **NameNode** keeps metadata, **DataNodes** store blocks.
- **MapReduce:** **map** emits (key, value) pairs → **shuffle and sort** groups by key → **reduce** aggregates. Word count is the classic example.
- **YARN** manages cluster resources. Data locality: move computation to the data.
- **Apache Spark** keeps data in memory (RDDs) and is much faster for iterative jobs.

---

# 13. Cloud, Grid and Tools

## 13.1 Cloud Computing
- Service models: **IaaS** (VMs: Amazon EC2, OpenStack Nova), **PaaS** (Google App Engine, Heroku), **SaaS** (Gmail, Office 365).
- Deployment: public, private, hybrid, community.
- **Amazon AWS:** EC2 (compute), S3 (object storage), EMR (managed Hadoop/Spark), Lambda (serverless).
- **OpenStack:** open-source IaaS platform: Nova (compute), Swift (object storage), Cinder (block storage), Neutron (networking), Keystone (identity), Glance (images).
- Virtualisation (hypervisors) and containers (Docker, Kubernetes) enable elastic scaling.

## 13.2 Grid and High-Throughput Computing
- **Grid computing:** shares resources across organisations (virtual organisations).
- **Globus Toolkit / Globus:** grid middleware for secure data transfer (GridFTP), authentication and resource management.
- **HTCondor (Condor):** high-throughput job scheduler that harvests idle machines; supports checkpointing and migration.
- **Swift (parallel scripting language):** expresses many-task workflows that run in parallel on clusters and grids. (Not to be confused with Apple's Swift or OpenStack Swift.)

## 13.3 Developer Tools
| Tool | Use |
|------|-----|
| CUDA | NVIDIA GPU programming |
| OpenMP | shared-memory directives |
| MPICH | MPI implementation |
| Cilk | task parallelism with work stealing |
| Pthreads | low-level threads |
| Hadoop | distributed storage and MapReduce |
| FUSE | user-space file systems |
| gdb | debugger; `thread apply all bt`, `info threads`; attach to MPI ranks |
| Valgrind / Helgrind, ThreadSanitizer | find races and memory errors |

---

# 14. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| Speedup | S = T₁ / T_p |
| Efficiency | E = S / p |
| Amdahl | S = 1 / (f + (1 − f)/p); max 1/f |
| Gustafson | S = p − f(p − 1) |
| Work-span | T_p ≤ T₁/p + T∞; parallelism = T₁/T∞ |
| Message cost | t_s + t_w m |
| Hypercube | diameter log₂p, bisection p/2 |
| 2-D mesh | diameter 2(√p − 1), bisection √p |
| Ring | diameter ⌊p/2⌋, bisection 2 |
| Reduction | log₂ n steps |
| Crash consensus | 2f + 1 nodes |
| Byzantine consensus | 3f + 1 nodes |
| CUDA index | blockIdx.x × blockDim.x + threadIdx.x |
| HDFS | 128 MB blocks, replication 3 |

**Quick facts**
- OpenMP uses fork-join and threads; MPI uses processes and messages.
- `MPI_Allreduce` = reduce + broadcast.
- `__syncthreads()` synchronises one block only; warps are 32 threads.
- Strong scaling: fixed total size; weak scaling: fixed size per processor.
- Sequential consistency = one global order respecting program order.
- 2PL gives serialisability; 2PC gives atomic distributed commit.
- Lamport clocks order events; vector clocks capture causality.
- CAP: choose consistency or availability during a partition.
