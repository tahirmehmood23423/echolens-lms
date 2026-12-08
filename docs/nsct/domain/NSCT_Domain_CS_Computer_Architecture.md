# NSCT Computer Architecture: Complete Preparation Guide (BS CS Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Computer Science). It follows the HEC NSCT 2027 course outline for Computer Architecture.

## Course Map

| # | Topic |
|---|-------|
| 1 | Fundamentals, performance and energy |
| 2 | Instruction set architecture (RISC-V / MIPS) |
| 3 | Instruction formats, addressing modes, RISC vs CISC |
| 4 | Computer arithmetic and IEEE 754 floating point |
| 5 | Datapath and control: single-cycle and multi-cycle |
| 6 | Pipelining and hazards |
| 7 | Forwarding, stalls and branch prediction |
| 8 | Memory hierarchy and caches |
| 9 | Virtual memory, page tables and TLBs |
| 10 | Instruction-level parallelism: superscalar and out-of-order |
| 11 | Data-level parallelism: vector, SIMD and GPU |
| 12 | Thread-level parallelism: multicore and cache coherence |
| 13 | I/O, buses and storage |
| 14 | Master formula and fact sheet |

---

# 1. Fundamentals, Performance and Energy

## 1.1 Architecture vs Organisation
- **Architecture (ISA):** what the programmer sees: instructions, registers, addressing modes, data types.
- **Organisation (microarchitecture):** how it is built: pipelines, caches, buses. Two CPUs can share an ISA (x86) but differ in organisation (Intel vs AMD).
- **Von Neumann:** one memory for code and data (shared bus, the "Von Neumann bottleneck"). **Harvard:** separate instruction and data memories (used in L1 caches and microcontrollers).

## 1.2 Eight Great Ideas
Design for Moore's law, use abstraction, make the common case fast, performance via parallelism, via pipelining, via prediction, hierarchy of memories, dependability via redundancy.

## 1.3 The CPU Performance Equation
**CPU time = Instruction count × CPI × Clock cycle time = (IC × CPI) / Clock rate**

- IC depends on the program, compiler and ISA. CPI depends on the ISA and microarchitecture. Clock rate depends on technology and organisation.
- **Worked example:** 10⁹ instructions, CPI 2, clock 2 GHz → time = 10⁹ × 2 / (2 × 10⁹) = **1 s**.
- **Weighted CPI:** classes A (CPI 1, 50%), B (CPI 2, 30%), C (CPI 3, 20%) → CPI = 0.5 + 0.6 + 0.6 = **1.7**.
- **MIPS** = Clock rate / (CPI × 10⁶). Misleading across different ISAs.

## 1.4 Speedup and Amdahl's Law
- Speedup = Time_old / Time_new. "A is n times faster than B" means Time_B / Time_A = n.
- **Amdahl:** Speedup = 1 / ((1 − f) + f/s), where f is the fraction improved and s its speedup.
- Example: 80% of time sped up 4× → 1 / (0.2 + 0.2) = **2.5×**. Maximum possible (s → ∞) = 1/0.2 = 5×.

## 1.5 Power and Energy
- **Dynamic power ∝ ½ × C × V² × f** (capacitive load, voltage, frequency). Energy per switch ∝ C × V².
- Lowering voltage by 15% cuts dynamic power to about 0.85² ≈ 72% at the same frequency.
- The **power wall** ended frequency scaling around 2004 and pushed industry to **multicore**.
- **Static (leakage) power** grows as transistors shrink. Benchmarks: **SPEC CPU**, SPECpower.

> **Exam tip:** Clock rate alone never decides performance. Always multiply IC × CPI × cycle time.

---

# 2. Instruction Set Architecture (RISC-V / MIPS)

## 2.1 Registers and Operands
- MIPS and RISC-V have **32 general-purpose registers** of 32 bits (RV32) or 64 bits (RV64). MIPS `$zero` and RISC-V `x0` are hard-wired to 0.
- Operands come from registers, immediates (constants in the instruction) or memory (only through load/store).
- **Load-store architecture:** only `lw`/`sw` (MIPS) or `lw`/`ld`/`sw`/`sd` (RISC-V) touch memory. Arithmetic works on registers.

## 2.2 Core Instruction Groups (RISC-V syntax)
| Group | Examples |
|-------|----------|
| Arithmetic | `add x5, x6, x7`, `sub`, `addi x5, x6, 10` |
| Logical/shift | `and`, `or`, `xor`, `sll`, `srl`, `sra` |
| Memory | `lw x5, 8(x6)` loads word at address x6 + 8 |
| Branch | `beq x5, x6, L`, `bne`, `blt`, `bge` |
| Jump | `jal x1, func` (call), `jalr x0, 0(x1)` (return) |
| Upper imm | `lui`, `auipc` for large constants and addresses |

## 2.3 Translating C
`A[8] = h + A[8];` with base of A in x22, h in x21, 4-byte ints:
```
lw   x9, 32(x22)    # 8 × 4 = 32 byte offset
add  x9, x21, x9
sw   x9, 32(x22)
```
- **Byte addressing:** word i of an int array is at offset 4i (8i for 64-bit data).
- **Endianness:** big-endian stores the most significant byte at the lowest address (MIPS classic); little-endian stores the least significant first (x86, RISC-V).

## 2.4 Procedures
- Steps: put arguments in argument registers (`a0`–`a7` in RISC-V, `$a0`–`$a3` in MIPS), jump-and-link, allocate stack frame, run, place result in `a0`, return via `jalr`/`jr $ra`.
- **Caller-saved** (temporaries) vs **callee-saved** (saved registers `s0`–`s11`). The stack grows towards lower addresses; `sp` points to the top.
- Recursive functions must save `ra` and arguments on the stack.

## 2.5 Stored-Program Concept
Instructions are numbers stored in memory like data. This lets compilers, loaders and operating systems treat programs as data. Toolchain: **compiler → assembler → linker → loader**.

---

# 3. Instruction Formats, Addressing Modes, RISC vs CISC

## 3.1 RISC-V Formats (all 32 bits)
| Format | Fields | Used for |
|--------|--------|----------|
| R | funct7, rs2, rs1, funct3, rd, opcode | register-register ALU |
| I | imm[11:0], rs1, funct3, rd, opcode | addi, loads, jalr |
| S | imm split, rs2, rs1, funct3, opcode | stores |
| B (SB) | branch offset split | conditional branches |
| U | imm[31:12], rd, opcode | lui, auipc |
| J (UJ) | 20-bit offset | jal |

MIPS uses three formats: **R** (op, rs, rt, rd, shamt, funct), **I** (op, rs, rt, 16-bit immediate) and **J** (op, 26-bit address).

## 3.2 Addressing Modes
- **Immediate:** operand in the instruction (`addi`).
- **Register:** operand in a register (`add`).
- **Base/displacement:** address = register + offset (`lw x5, 8(x6)`).
- **PC-relative:** target = PC + offset (branches). Branch offsets are in multiples of 2 bytes in RISC-V and words in MIPS.
- **Pseudo-direct:** MIPS `j`: upper PC bits concatenated with 26-bit address × 4.
- CISC adds **direct, indirect, indexed, auto-increment** and memory-to-memory modes.

## 3.3 Design Principles
1. Simplicity favours regularity (fixed-length instructions, same field positions).
2. Smaller is faster (only 32 registers).
3. Good design demands good compromises (several formats, same length).
4. Make the common case fast (small immediates fit in the instruction).

## 3.4 RISC vs CISC
| RISC (RISC-V, ARM, MIPS) | CISC (x86) |
|---|---|
| Few simple instructions, fixed length | Many complex instructions, variable length (1–15 bytes in x86) |
| Load-store only | Memory operands in ALU ops |
| Many registers, simple decode, easy pipelining | Fewer registers, complex decode |
| Hard-wired control | Often microprogrammed |

Modern x86 decodes CISC instructions into RISC-like **micro-ops** internally.

---

# 4. Computer Arithmetic and IEEE 754 Floating Point

## 4.1 Integers
- **Two's complement:** negate by inverting bits and adding 1. n-bit range: −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1. 8-bit: −128 to 127.
- **Sign extension:** copy the sign bit into the upper bits when widening.
- **Overflow:** adding two positives gives a negative (or two negatives gives a positive). Unsigned overflow appears as a carry out.
- **Ripple-carry adder** is slow (carry passes through every bit); **carry-lookahead** uses generate gᵢ = aᵢbᵢ and propagate pᵢ = aᵢ + bᵢ to compute carries in parallel.

## 4.2 Multiplication and Division
- Shift-and-add multiplier: for each multiplier bit that is 1, add the shifted multiplicand. **Booth's algorithm** handles signed numbers and runs of 1s.
- Division: restoring/non-restoring shift-and-subtract; produces quotient and remainder.
- Shifting left by k multiplies by 2ᵏ; arithmetic right shift divides signed numbers (rounding towards −∞).

## 4.3 IEEE 754
| Format | Sign | Exponent | Fraction | Bias |
|--------|------|----------|----------|------|
| Single (32-bit) | 1 | 8 | 23 | 127 |
| Double (64-bit) | 1 | 11 | 52 | 1023 |

Value = (−1)ˢ × (1 + fraction) × 2^(exponent − bias).

**Worked example:** −0.75 in single precision. 0.75 = 0.11₂ = 1.1₂ × 2⁻¹. Sign 1, exponent −1 + 127 = 126 = 01111110, fraction 1000…0. Bits: **1 01111110 10000000000000000000000** = 0xBF400000.

## 4.4 Special Values and Rounding
- Exponent all 0s, fraction 0 → ±0. Exponent all 0s, fraction ≠ 0 → **denormal** (gradual underflow).
- Exponent all 1s, fraction 0 → ±∞. Exponent all 1s, fraction ≠ 0 → **NaN**.
- Rounding uses **guard, round and sticky** bits; default mode is round to nearest even.
- FP addition is **not associative**: (x + y) + z can differ from x + (y + z) due to rounding.
- FP add steps: align exponents, add significands, normalise, round.

---

# 5. Datapath and Control: Single-Cycle and Multi-Cycle

## 5.1 Datapath Elements
PC, instruction memory, register file (2 read ports, 1 write port), ALU, immediate generator (sign extend), data memory, adders for PC + 4 and branch target, multiplexers.

## 5.2 Instruction Execution Steps
1. **IF:** fetch instruction at PC, PC ← PC + 4.
2. **ID:** decode, read registers, generate immediate.
3. **EX:** ALU operation or address calculation; compare for branches.
4. **MEM:** load or store.
5. **WB:** write result to register.

## 5.3 Control Signals
| Signal | Meaning |
|--------|---------|
| RegWrite | write register file |
| ALUSrc | second ALU input from register (0) or immediate (1) |
| MemRead / MemWrite | access data memory |
| MemtoReg | write-back value from ALU (0) or memory (1) |
| Branch | combine with ALU Zero to choose PC + offset |

ALU control uses a two-level decode: main control produces ALUOp, then ALU control combines ALUOp with funct fields.

## 5.4 Single-Cycle vs Multi-Cycle
- **Single-cycle:** every instruction takes one long cycle, set by the slowest instruction (load: IF + ID + EX + MEM + WB). CPI = 1 but the cycle is long and hardware units cannot be shared.
- **Multi-cycle:** each step is one short cycle; instructions take 3–5 cycles. Units (ALU, memory) are reused across cycles. Control is a **finite state machine** (hard-wired) or **microprogram** (microcode in a control store).
- **Example:** stage delays IF 200, ID 100, EX 200, MEM 200, WB 100 ps. Single-cycle clock = 800 ps. Multi-cycle clock = 200 ps; a load takes 5 × 200 = 1000 ps, an R-type 4 × 200 = 800 ps.

---

# 6. Pipelining and Hazards

## 6.1 The Idea
Overlap instructions like a laundry line. The classic **5-stage pipeline**: IF, ID, EX, MEM, WB with pipeline registers IF/ID, ID/EX, EX/MEM, MEM/WB between stages.
- Pipelining improves **throughput**, not the latency of one instruction.
- Clock period = slowest stage + register overhead.
- Ideal speedup ≈ number of stages (when stages are balanced and there are no hazards).

## 6.2 Pipeline Timing
n instructions on a k-stage pipeline take **k + (n − 1)** cycles.
- Example: 100 instructions, 5 stages → 104 cycles. Non-pipelined (5 cycles each) → 500 cycles. Speedup ≈ 4.8.

## 6.3 Hazards
- **Structural:** two instructions need the same hardware in one cycle (solved by separate instruction and data memories/caches).
- **Data:** an instruction needs a result not yet written. Types: **RAW** (true dependence, the real problem in the 5-stage pipeline), **WAR** and **WAW** (name dependences, matter with out-of-order execution).
- **Control:** the next PC is unknown until a branch resolves.

## 6.4 Pipelined CPI
Effective CPI = 1 + stall cycles per instruction.
- Example: 20% loads, half followed by a dependent use (1 stall each); 15% branches, 1-cycle penalty → CPI = 1 + 0.2 × 0.5 × 1 + 0.15 × 1 = **1.25**.

---

# 7. Forwarding, Stalls and Branch Prediction

## 7.1 Forwarding (Bypassing)
Route the ALU result from EX/MEM or MEM/WB registers straight back to the ALU input.
- EX hazard: if EX/MEM.RegWrite and EX/MEM.rd ≠ 0 and EX/MEM.rd = ID/EX.rs1 → forward from EX/MEM.
- MEM hazard: same test against MEM/WB, used only if the EX hazard does not apply (most recent value wins).

## 7.2 Load-Use Hazard
```
lw  x1, 0(x2)
add x3, x1, x4   # needs x1 in EX, but it arrives after MEM
```
Even with forwarding, one **stall (bubble)** is needed. The **hazard detection unit** in ID checks: if ID/EX.MemRead and ID/EX.rd equals a source of the instruction in ID → stall (hold PC and IF/ID, insert nop).
- Compilers **reorder code** (instruction scheduling) to fill load delay slots with independent instructions.

## 7.3 Control Hazards
- **Stall** until the branch resolves (simple, slow).
- **Move branch decision to ID** (compare registers early) → penalty of 1 cycle.
- **Predict not taken:** keep fetching sequentially; **flush** if wrong.
- **Delayed branch** (classic MIPS): the instruction after the branch always executes.

## 7.4 Dynamic Branch Prediction
- **Branch prediction buffer / branch history table:** indexed by low PC bits.
- **1-bit predictor:** mispredicts twice per loop (last iteration and first of next run).
- **2-bit saturating counter:** must miss twice to change prediction; states strongly/weakly taken/not taken. A loop of 10 iterations run repeatedly mispredicts only once per run.
- **Branch target buffer (BTB):** caches target addresses so the fetch can redirect in IF.
- **Correlating / tournament predictors** combine local and global history.
- Penalty cost: CPI += branch frequency × misprediction rate × penalty.

---

# 8. Memory Hierarchy and Caches

## 8.1 Locality
- **Temporal:** recently used items will be used again (loops, variables).
- **Spatial:** nearby items will be used soon (arrays, sequential code).
- Hierarchy: registers → L1 → L2 → L3 → DRAM → SSD/disk. Faster levels are smaller and more expensive per byte.

## 8.2 Cache Organisation
Address split: **Tag | Index | Block offset**.
- **Direct-mapped:** each block maps to exactly one line (index = block address mod number of lines).
- **n-way set-associative:** a block can go in any of n lines in its set.
- **Fully associative:** anywhere; needs a tag compare for every line.
- Each line has a **valid bit**, tag, data (and a dirty bit for write-back).

**Worked example:** 32-bit address, 16 KB direct-mapped cache, 64-byte blocks. Offset = log₂64 = 6 bits. Lines = 16 KB / 64 = 256 → index 8 bits. Tag = 32 − 8 − 6 = **18 bits**. If it were 4-way, sets = 64 → index 6 bits, tag 20 bits.

## 8.3 Misses: the Three Cs
- **Compulsory (cold):** first access to a block.
- **Capacity:** cache too small for the working set.
- **Conflict:** too many blocks map to the same set (reduced by associativity).

## 8.4 Policies
- **Replacement:** LRU, FIFO, random.
- **Write-through:** update memory on every write (use a write buffer). **Write-back:** update memory only when a dirty block is evicted.
- **Write-allocate** (fetch block on write miss, usual with write-back) vs **no-write-allocate** (usual with write-through).

## 8.5 Cache Performance
**AMAT = Hit time + Miss rate × Miss penalty**
- Example: hit 1 cycle, miss rate 5%, penalty 100 → AMAT = 1 + 5 = **6 cycles**.
- Two levels: AMAT = H₁ + MR₁ × (H₂ + MR₂ × Penalty₂). L1 hit 1, MR 5%; L2 hit 10, local MR 20%; memory 100 → 1 + 0.05 × (10 + 20) = **2.5 cycles**.
- Memory stall CPI = memory accesses per instruction × miss rate × miss penalty.
- Optimisations: larger blocks (spatial), higher associativity, multilevel caches, prefetching, critical word first, loop interchange and blocking (tiling) in software.

---

# 9. Virtual Memory, Page Tables and TLBs

## 9.1 Why Virtual Memory
Gives each process its own address space, protection between processes, and the illusion of more memory than DRAM by using disk. Main memory acts as a cache for disk.

## 9.2 Address Translation
Virtual address = **virtual page number (VPN) | page offset**. The page table maps VPN → physical page number (PPN). The offset is unchanged.
- **Worked example:** 32-bit virtual address, 4 KB pages → offset 12 bits, VPN 20 bits → 2²⁰ page table entries. With 4-byte entries the table is 4 MB per process.
- Page table entry: valid bit, PPN, dirty bit, reference (use) bit, protection bits.
- **Page fault:** valid bit 0 → OS loads the page from disk (millions of cycles), so memory is fully associative with LRU-like replacement and write-back.
- **Multi-level (hierarchical) page tables** and **inverted page tables** reduce table size.

## 9.3 Translation Lookaside Buffer (TLB)
A small, fully or highly associative cache of recent translations. A TLB hit translates in one cycle; a miss walks the page table (hardware or OS).
- Sequence: VA → TLB → PA → cache → memory.
- **Virtually indexed, physically tagged (VIPT)** L1 caches look up the cache and TLB in parallel.
- Context switches flush the TLB or use address-space IDs (ASIDs).

---

# 10. Instruction-Level Parallelism: Superscalar and Out-of-Order

## 10.1 ILP Concepts
ILP is overlap among instructions. Limits: true data dependences, control dependences, resource limits.
- **Loop unrolling** (compiler) exposes more independent instructions and reduces branch overhead.
- **Static multiple issue (VLIW):** the compiler packs independent operations into one long instruction (issue packet).
- **Dynamic multiple issue (superscalar):** hardware issues 2–8 instructions per cycle. Ideal CPI < 1, so we use **IPC** (instructions per cycle).

## 10.2 Out-of-Order Execution
- **Tomasulo's algorithm:** reservation stations hold instructions until operands are ready; a common data bus broadcasts results.
- **Register renaming** removes WAR and WAW hazards by mapping architectural registers to more physical registers.
- **Reorder buffer (ROB):** results commit **in order**, which gives precise exceptions and allows speculative execution.
- **Speculation:** execute past predicted branches; discard results on misprediction.
- Pipeline view: in-order fetch/decode → out-of-order issue/execute → in-order commit.

## 10.3 Limits
Branch mispredictions, cache misses, the power cost of wide issue and complex logic. This "ILP wall" is another reason for multicore designs. **Multithreading** (fine-grained, coarse-grained, **simultaneous multithreading** such as Hyper-Threading) keeps units busy with instructions from other threads.

---

# 11. Data-Level Parallelism: Vector, SIMD and GPU

## 11.1 Flynn's Taxonomy
| Class | Meaning | Example |
|-------|---------|---------|
| SISD | single instruction, single data | classic uniprocessor |
| SIMD | single instruction, multiple data | vector units, SSE/AVX, GPUs |
| MISD | multiple instruction, single data | rare (fault-tolerant pipelines) |
| MIMD | multiple instruction, multiple data | multicore, clusters |

## 11.2 Vector Architectures
- Vector registers hold many elements; one instruction (e.g. `vadd`) operates on all of them.
- Features: **vector length register**, **strip mining** for loops longer than the register, **mask registers** for conditionals, **strided** and **gather/scatter** memory access, **chaining** (forward results between vector units), multiple **lanes**.
- DAXPY (Y = a × X + Y) needs about 6 vector instructions instead of ~600 scalar ones for 64 elements.

## 11.3 SIMD Extensions
x86 MMX → SSE (128-bit) → AVX (256-bit) → AVX-512; ARM NEON/SVE; RISC-V V extension. They pack several narrow values in one wide register.

## 11.4 GPU Architecture
- Thousands of simple cores organised into **streaming multiprocessors (SMs)**; threads run in groups of 32 called **warps** (SIMT: single instruction, multiple threads).
- Hide memory latency by switching between many warps rather than with big caches.
- Memory: global (DRAM), shared memory per SM (fast, programmer-managed), registers, constant memory.
- **Branch divergence** inside a warp serialises the two paths.
- Programming models: **CUDA**, **OpenCL**. GPUs excel at regular data-parallel work: graphics, matrix maths, deep learning.

---

# 12. Thread-Level Parallelism: Multicore and Cache Coherence

## 12.1 Shared-Memory Multiprocessors
- **UMA / SMP:** all cores see the same memory latency. **NUMA:** memory is distributed; local access is faster than remote.
- **Multicore:** several cores on one chip with private L1/L2 and a shared L3.
- **Message passing** (clusters) vs **shared memory** (multicore).

## 12.2 The Coherence Problem
Two cores may cache the same address; a write by one must become visible to the other.
- **Coherence:** all processors see writes to one location in the same order.
- **Consistency:** when writes to different locations become visible (sequential consistency is the strictest model).

## 12.3 Protocols
- **Snooping:** each cache watches a shared bus. **Write-invalidate** (most common) invalidates other copies on a write; **write-update** broadcasts the new value.
- **MSI / MESI states:** Modified (dirty, only copy), Exclusive (clean, only copy), Shared (clean, maybe many copies), Invalid.
  - Read miss → fetch block, go to S (or E if no other copy).
  - Write to S → send invalidate, go to M.
  - Another core reads a block in M → supply data, go to S.
- **Directory-based:** a directory tracks which caches hold each block; scales better than snooping for many cores.
- **False sharing:** different variables on the same cache block cause needless invalidations.

## 12.4 Synchronisation
Atomic instructions: **test-and-set**, **compare-and-swap**, **load-reserved / store-conditional** (RISC-V `lr`/`sc`, MIPS `ll`/`sc`). These build locks, barriers and semaphores.

---

# 13. I/O, Buses and Storage

## 13.1 I/O Communication
- **Memory-mapped I/O:** device registers occupy memory addresses; ordinary loads/stores reach them. **Port-mapped (isolated) I/O:** special instructions such as x86 `in`/`out`.
- **Polling:** CPU repeatedly checks a status register (wastes cycles).
- **Interrupts:** the device signals the CPU when ready; the CPU runs an interrupt service routine. Supports priorities and vectored interrupts.
- **DMA (direct memory access):** a DMA controller transfers blocks between device and memory without the CPU, interrupting only at the end. DMA must stay coherent with caches.

## 13.2 Buses and Interconnects
- Bus lines: **data, address, control**. Synchronous buses use a clock; asynchronous buses use **handshaking**.
- **Arbitration:** daisy chain, centralised parallel, distributed.
- Modern systems use point-to-point serial links: **PCI Express** (lanes ×1 to ×16), USB, SATA, NVMe over PCIe; on-chip networks link cores.

## 13.3 Storage
- **Magnetic disk access time = seek + rotational latency + transfer + controller overhead.** Average rotational latency = half a revolution: at 7200 RPM, 0.5 / (7200/60) s ≈ **4.17 ms**.
- **Flash / SSD:** no moving parts, fast random reads, limited write cycles (wear levelling), erase in blocks.
- **RAID:** RAID 0 striping (speed, no redundancy), RAID 1 mirroring, RAID 5 block striping with distributed parity (survives one disk failure), RAID 6 two parities, RAID 10 mirrored stripes.
- **Dependability:** MTTF, MTTR, availability = MTTF / (MTTF + MTTR).

---

# 14. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| CPU time | IC × CPI / clock rate |
| Amdahl's law | 1 / ((1 − f) + f/s) |
| Dynamic power | ∝ ½ C V² f |
| Pipeline time | k + (n − 1) cycles |
| Pipelined CPI | 1 + stalls per instruction |
| Branch cost | freq × mispredict rate × penalty |
| AMAT | hit time + miss rate × miss penalty |
| Cache bits | offset = log₂(block), index = log₂(sets), tag = rest |
| Page offset | log₂(page size); 4 KB → 12 bits |
| IEEE single | 1 + 8 + 23, bias 127 |
| IEEE double | 1 + 11 + 52, bias 1023 |
| Two's complement range | −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1 |
| Disk rotation | avg latency = 0.5 / (RPM / 60) |
| Availability | MTTF / (MTTF + MTTR) |

**Quick facts**
- Only loads and stores access memory in RISC ISAs.
- Load-use hazards need 1 stall even with forwarding.
- 2-bit predictors change their prediction only after two misses.
- Three Cs: compulsory, capacity, conflict.
- Register renaming removes WAR/WAW; the ROB commits in order.
- MESI: Modified, Exclusive, Shared, Invalid.
- GPU warps are 32 threads; divergence serialises paths.
- DMA frees the CPU during bulk transfers.
