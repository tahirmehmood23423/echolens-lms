# NSCT Digital Logic Design: Complete Preparation Guide (BS CE Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Computer Engineering). It follows the HEC NSCT 2027 course outline for Digital Logic Design.

## Course Map

| # | Topic |
|---|-------|
| 1 | Number systems and codes |
| 2 | Binary arithmetic |
| 3 | Logic gates |
| 4 | Boolean algebra |
| 5 | Simplification: Karnaugh maps |
| 6 | Simplification: Quine–McCluskey method |
| 7 | Combinational logic circuits and design |
| 8 | Arithmetic circuits |
| 9 | Latches and flip-flops (triggered devices) |
| 10 | Synchronous and asynchronous sequential circuits |
| 11 | Counters |
| 12 | Shift registers and memory elements |
| 13 | State machines: Mealy and Moore |
| 14 | Programmable logic devices (CPLD, FPGA) and HDLs |
| 15 | Master formula and fact sheet |

---

# 1. Number Systems and Codes

## 1.1 Positional Number Systems
Value = Σ dᵢ × baseⁱ.
| System | Base | Digits |
|--------|------|--------|
| Binary | 2 | 0, 1 |
| Octal | 8 | 0–7 |
| Decimal | 10 | 0–9 |
| Hexadecimal | 16 | 0–9, A–F |

## 1.2 Conversions
- **Binary → decimal:** 1101.101₂ = 8 + 4 + 0 + 1 + 0.5 + 0 + 0.125 = **13.625**.
- **Decimal → binary:** repeated division by 2 (integer part), repeated multiplication by 2 (fraction). 45 → 101101₂. 0.375 → 0.011₂.
- **Binary ↔ octal:** group 3 bits; **binary ↔ hex:** group 4 bits. 1011 0110₂ = **B6₁₆**; 10 110 110₂ = **266₈**.
- **Hex → decimal:** 2F₁₆ = 2 × 16 + 15 = **47**.

## 1.3 Signed Numbers
- **Sign-magnitude:** MSB = sign. Two zeros (+0, −0).
- **1's complement:** invert all bits. Two zeros.
- **2's complement:** invert and add 1; one zero; range **−2ⁿ⁻¹ to 2ⁿ⁻¹ − 1** (8-bit: −128 to +127). Used by virtually all computers.
- Example: −5 in 8 bits: +5 = 00000101 → invert 11111010 → +1 → **11111011**.

## 1.4 Codes
- **BCD (8421):** each decimal digit in 4 bits; 59 = 0101 1001. Invalid codes 1010–1111.
- **Excess-3:** BCD + 3 (self-complementing). **2421**, 84-2-1 codes.
- **Gray code:** successive values differ in **one bit** (used in K-maps, rotary encoders). Binary → Gray: g₍ₙ₋₁₎ = b₍ₙ₋₁₎, gᵢ = bᵢ₊₁ ⊕ bᵢ. Binary 1011 → Gray **1110**.
- **ASCII** (7-bit), Unicode. **Parity bits** (even/odd) detect single-bit errors; **Hamming codes** correct single-bit errors (parity bits at positions 1, 2, 4, 8…; 2ᵖ ≥ m + p + 1).

---

# 2. Binary Arithmetic

## 2.1 Addition and Subtraction
- Rules: 0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10 (sum 0, carry 1), 1 + 1 + 1 = 11.
- **2's complement subtraction:** A − B = A + (2's complement of B); discard the final carry.
  - Example (8-bit): 12 − 5 = 00001100 + 11111011 = 1 00000111 → discard carry → **00000111 = 7**.
- **Overflow** (signed): occurs when adding two numbers of the same sign gives a result of the opposite sign; detected as **carry into MSB ⊕ carry out of MSB**. Example 4-bit: 0111 (7) + 0001 (1) = 1000 (−8) → overflow.

## 2.2 Multiplication and Division
Shift-and-add multiplication (101 × 011 = 1111 i.e. 5 × 3 = 15); shifting left multiplies by 2, right divides by 2. Division by repeated shift-and-subtract.

## 2.3 BCD Addition
Add as binary; if a digit sum > 9 or produces a carry, **add 6 (0110)** to correct. Example: 8 + 7 = 1000 + 0111 = 1111 (> 9) → + 0110 = 1 0101 → BCD **15**.

---

# 3. Logic Gates

## 3.1 Basic Gates
| Gate | Expression | Output 1 when |
|------|-----------|---------------|
| NOT (inverter) | A' | A = 0 |
| AND | A·B | all inputs 1 |
| OR | A + B | any input 1 |
| NAND | (A·B)' | not all inputs 1 |
| NOR | (A + B)' | all inputs 0 |
| XOR | A ⊕ B = A'B + AB' | inputs differ (odd number of 1s) |
| XNOR | (A ⊕ B)' | inputs equal (equivalence) |

## 3.2 Universal Gates
**NAND** and **NOR** can each implement any Boolean function.
- NOT from NAND: tie inputs (A NAND A = A').
- AND from NAND: NAND followed by NAND-inverter.
- OR from NAND: invert inputs then NAND (A' NAND B' = A + B).

## 3.3 Logic Families and Characteristics
- **TTL** (transistor-transistor logic, 74xx series, 5 V) and **CMOS** (low static power, wide voltage range; dominant today), ECL (fast).
- Parameters: **propagation delay** (tpd), **fan-in**, **fan-out** (number of gate inputs an output can drive), **power dissipation**, **noise margin**, speed-power product.
- **Tri-state buffers** (0, 1, high-impedance Z) allow shared buses. **Open-collector/open-drain** outputs allow wired-AND.
- Positive vs negative logic.

---

# 4. Boolean Algebra

## 4.1 Laws
| Law | AND form | OR form |
|-----|----------|---------|
| Identity | A·1 = A | A + 0 = A |
| Null | A·0 = 0 | A + 1 = 1 |
| Idempotent | A·A = A | A + A = A |
| Complement | A·A' = 0 | A + A' = 1 |
| Involution | (A')' = A | |
| Commutative | AB = BA | A + B = B + A |
| Associative | (AB)C = A(BC) | (A + B) + C = A + (B + C) |
| Distributive | A(B + C) = AB + AC | A + BC = (A + B)(A + C) |
| Absorption | A(A + B) = A | A + AB = A |
| Redundancy | A + A'B = A + B | A(A' + B) = AB |
| **De Morgan** | (AB)' = A' + B' | (A + B)' = A'B' |
| Consensus | AB + A'C + BC = AB + A'C | |

**Duality:** swap AND↔OR and 0↔1 to get the dual of any identity.

## 4.2 Simplification Example
F = AB + AB' + A'B = A(B + B') + A'B = A + A'B = **A + B**.

## 4.3 Canonical Forms
- **Minterm (mᵢ):** AND term with every variable once; equals 1 for exactly one input combination. **Sum of minterms (SOP canonical):** F = Σm(…).
- **Maxterm (Mᵢ):** OR term; equals 0 for exactly one combination. **Product of maxterms (POS canonical):** F = ΠM(…).
- Relationship: F = Σm(1, 3, 5) ⇔ F = ΠM(0, 2, 4, 6, 7) for 3 variables.
- For n variables there are 2ⁿ minterms and 2^(2ⁿ) possible Boolean functions.
- **Truth table → SOP:** write a minterm for each row where F = 1.

---

# 5. Simplification: Karnaugh Maps

## 5.1 K-map Basics
- A grid of 2ⁿ cells arranged in **Gray-code order** so adjacent cells differ in one variable (also wrapping around edges and corners).
- Group 1s in rectangles of size **1, 2, 4, 8, 16** (powers of 2); groups as large as possible and as few as possible; overlapping allowed.
- Each group of 2ᵏ cells eliminates k variables.
- **Prime implicant:** largest possible group. **Essential prime implicant:** covers a 1 that no other prime implicant covers.
- **Don't-care conditions (X/d):** can be treated as 1 or 0 to make bigger groups (e.g. BCD codes 10–15).
- For **POS**, group the 0s and write complemented sums.

## 5.2 Example (4 variables)
F(A,B,C,D) = Σm(0, 2, 5, 7, 8, 10, 13, 15).
- Corners 0, 2, 8, 10 form a quad → **B'D'**.
- 5, 7, 13, 15 form a quad → **BD**.
- **F = B'D' + BD = (B ⊕ D)'** (XNOR of B and D).

## 5.3 Example (3 variables)
F(A,B,C) = Σm(1, 3, 5, 6, 7) → group m1, m3, m5, m7 → **C**; group m6, m7 → **AB** → **F = C + AB**.

K-maps are practical up to 4–5 variables; beyond that use Quine–McCluskey or software (Espresso).

---

# 6. Simplification: Quine–McCluskey Method

## 6.1 Idea
A **tabular**, systematic method that finds all prime implicants and then a minimal cover; suitable for many variables and computer implementation.

## 6.2 Steps
1. List minterms (and don't-cares) in binary, **grouped by the number of 1s**.
2. Compare each term with terms in the next group; if they differ in exactly **one bit**, combine them, replacing that bit with a dash (−), and tick both.
3. Repeat with the combined terms until no more combinations are possible. Unticked terms are **prime implicants**.
4. Build a **prime implicant chart** (rows = prime implicants, columns = minterms, excluding don't-cares).
5. Select **essential prime implicants** (only one X in a column), then cover remaining minterms with the fewest additional implicants (Petrick's method if needed).

## 6.3 Example
F = Σm(0, 1, 2, 5, 6, 7) (3 variables A, B, C).
- Group 0: 000 (0). Group 1: 001 (1), 010 (2). Group 2: 101 (5), 110 (6). Group 3: 111 (7).
- Combine: (0,1) 00−, (0,2) 0−0, (1,5) −01, (2,6) −10, (5,7) 1−1, (6,7) 11−. No further combinations (no matching dash positions that differ in one bit).
- Prime implicants: A'B', A'C', B'C, BC', AC, AB.
- Minimal cover: **F = A'B' + BC' + AC** (or the alternative A'C' + B'C + AB). Each covers all six minterms with three terms.

---

# 7. Combinational Logic Circuits and Design

## 7.1 Design Procedure
1. Understand the specification; determine inputs and outputs.
2. Build the **truth table**.
3. Derive simplified expressions (K-map/QM).
4. Draw the logic diagram (possibly NAND-only or NOR-only).
5. Verify by simulation.

**Example:** a 3-input **majority** circuit (output 1 if at least two inputs are 1): F = Σm(3, 5, 6, 7) = **AB + BC + AC**.

## 7.2 Standard Combinational Blocks
| Circuit | Function |
|---------|----------|
| **Multiplexer (MUX)** 2ⁿ:1 | selects one of 2ⁿ inputs using n select lines; can implement any n+1 variable function |
| **Demultiplexer (DEMUX)** 1:2ⁿ | routes one input to one of 2ⁿ outputs |
| **Decoder** n:2ⁿ | activates one output for each input code (3-to-8 decoder generates all minterms; used for address decoding) |
| **Encoder** 2ⁿ:n | outputs the code of the active input; **priority encoder** handles multiple active inputs |
| **Comparator** | A > B, A = B, A < B |
| **Code converters** | binary ↔ BCD, BCD → 7-segment, binary ↔ Gray |
| **Parity generator/checker** | XOR trees |

- 4:1 MUX output: Y = S₁'S₀'I₀ + S₁'S₀I₁ + S₁S₀'I₂ + S₁S₀I₃.
- **7-segment display decoder** (segments a–g; common anode vs common cathode).
- **Hazards:** static-1 hazard (output glitches to 0 momentarily) caused by unequal path delays; fixed by adding redundant (consensus) terms.

---

# 8. Arithmetic Circuits

## 8.1 Adders
- **Half adder:** S = A ⊕ B, C = AB (no carry-in).
- **Full adder:** S = A ⊕ B ⊕ Cin; Cout = AB + Cin(A ⊕ B) (= AB + ACin + BCin). Built from two half adders and an OR gate.
- **Ripple-carry adder:** n full adders chained; slow (delay grows linearly with n).
- **Carry-lookahead adder (CLA):** generate Gᵢ = AᵢBᵢ, propagate Pᵢ = Aᵢ ⊕ Bᵢ; Cᵢ₊₁ = Gᵢ + PᵢCᵢ computed in parallel → faster.
- **BCD adder:** binary adder + correction (add 6 when sum > 9).

## 8.2 Subtractors and Adder-Subtractor
- **Half subtractor:** D = A ⊕ B, Borrow = A'B. **Full subtractor:** D = A ⊕ B ⊕ Bin, Bout = A'B + A'Bin + BBin.
- **Adder-subtractor:** XOR gates on B controlled by a mode line M (M = 1 inverts B and sets Cin = 1 → 2's complement subtraction).

## 8.3 Other Arithmetic Units
**Multipliers** (array multiplier with AND gates and adders), **magnitude comparators**, **ALU** (arithmetic logic unit: selects add, subtract, AND, OR, XOR via control lines; flags: zero, carry, overflow, sign).

---

# 9. Latches and Flip-Flops (Triggered Devices)

## 9.1 Sequential vs Combinational
Combinational outputs depend only on current inputs; **sequential** outputs depend on inputs **and stored state** (memory).

## 9.2 Latches (level-sensitive)
- **SR latch (NOR):** S = 1 sets Q = 1; R = 1 resets Q = 0; S = R = 0 holds; **S = R = 1 is invalid** (forbidden). NAND version is active-low (S' R').
- **Gated SR latch** and **gated D latch:** an enable input; the D latch is **transparent** when enabled (Q follows D) and holds when disabled; no invalid state.

## 9.3 Flip-Flops (edge-triggered)
Change state only on a **clock edge** (positive/rising or negative/falling). Built as master-slave or edge-triggered designs.
| Flip-flop | Characteristic equation | Behaviour |
|-----------|-------------------------|-----------|
| **SR** | Q⁺ = S + R'Q (SR = 0) | set, reset, hold; S = R = 1 invalid |
| **D** | Q⁺ = D | stores D on the clock edge (registers) |
| **JK** | Q⁺ = JQ' + K'Q | like SR but J = K = 1 **toggles** |
| **T** | Q⁺ = T ⊕ Q | T = 1 toggles (counters) |

**Excitation tables** (required inputs for a desired transition):
| Q → Q⁺ | D | T | J K |
|--------|---|---|-----|
| 0 → 0 | 0 | 0 | 0 X |
| 0 → 1 | 1 | 1 | 1 X |
| 1 → 0 | 0 | 1 | X 1 |
| 1 → 1 | 1 | 0 | X 0 |

## 9.4 Triggering and Timing
- **Level triggering** (latches) vs **edge triggering** (flip-flops: positive edge ↑, negative edge ↓); pulse-triggered master-slave JK (suffers from **ones-catching**).
- **Race-around condition:** in a level-triggered JK with J = K = 1, output toggles repeatedly while the clock is high; solved by master-slave or edge-triggered designs.
- **Setup time** (input stable before the edge), **hold time** (stable after the edge), **propagation delay** (clock-to-Q). Violations cause **metastability**; synchronisers (two flip-flops) reduce it.
- **Asynchronous inputs:** **preset** and **clear** set or reset immediately regardless of the clock.
- Maximum clock frequency: f_max = 1 / (t_clk-to-Q + t_combinational + t_setup).

---

# 10. Synchronous and Asynchronous Sequential Circuits

## 10.1 Synchronous Circuits
All flip-flops share **one clock**; state changes only on clock edges. Easier to design and analyse; timing set by the slowest path.

## 10.2 Asynchronous Circuits
State changes whenever inputs change (no global clock, or flip-flops clocked by other flip-flops). Can be faster and lower power but suffer from **races** (critical races lead to wrong states) and **hazards**; need careful state assignment.

## 10.3 Analysis of a Clocked Sequential Circuit
1. Write **flip-flop input equations** (from the combinational logic) and output equations.
2. Build the **state table** (present state, input → next state, output) using characteristic equations.
3. Draw the **state diagram**.

## 10.4 Design Procedure
1. From the word description, draw a **state diagram**.
2. Build the **state table**; **state reduction** (merge equivalent states).
3. **State assignment** (binary, Gray, one-hot codes).
4. Choose flip-flop type; use **excitation tables** to derive input equations.
5. Simplify with K-maps; draw the circuit; verify.
- Number of flip-flops needed for N states = ⌈log₂ N⌉ (one-hot uses N flip-flops, simpler logic; common in FPGAs).

---

# 11. Counters

## 11.1 Asynchronous (Ripple) Counters
- Flip-flops (T or JK with J = K = 1) toggle; each flip-flop's output clocks the next.
- Simple but **delays accumulate** (ripple), causing glitches; maximum frequency limited.
- An n-bit counter has **modulus 2ⁿ** (counts 0 to 2ⁿ − 1). A 4-bit counter divides the clock frequency by 16 (**frequency division**).

## 11.2 Synchronous Counters
- All flip-flops clocked together; toggle conditions via AND gates (T₀ = 1, T₁ = Q₀, T₂ = Q₀Q₁, T₃ = Q₀Q₁Q₂).
- Faster and glitch-free; designed using excitation tables.

## 11.3 Counter Types
- **Up/down counters** (control input), **mod-N counters** (e.g. **decade/BCD counter**: mod-10, resets after 1001 by detecting 1010 and clearing).
- Number of flip-flops for mod-N: ⌈log₂ N⌉ (mod-10 → 4 flip-flops; mod-60 → 6).
- **Ring counter:** n flip-flops with a single circulating 1 → n states.
- **Johnson (twisted-ring) counter:** complement of last output fed back → **2n states**.
- **Presettable counters**, cascading counters, applications: digital clocks, frequency dividers, timers, event counting.

---

# 12. Shift Registers and Memory Elements

## 12.1 Registers
A **register** is a group of flip-flops (usually D) storing a binary word; parallel load with enable.

## 12.2 Shift Registers
| Type | Input → output |
|------|----------------|
| **SISO** | serial in, serial out (delay line) |
| **SIPO** | serial in, parallel out (serial-to-parallel conversion) |
| **PISO** | parallel in, serial out (parallel-to-serial) |
| **PIPO** | parallel in, parallel out (storage) |
| **Bidirectional / universal** shift register | shift left/right, parallel load, hold (74194) |
- An n-bit SISO register needs n clock pulses to load and n more to read out.
- Shift left = multiply by 2; shift right = divide by 2. Uses: serial communication (UART), data conversion, sequence generators, **LFSR** (linear feedback shift registers for pseudo-random sequences and CRC).

## 12.3 Memory Elements and Organisation
- **RAM:** **SRAM** (flip-flop cells, 6 transistors per bit, fast, no refresh: caches) vs **DRAM** (capacitor + transistor, dense, needs **refresh**: main memory).
- **ROM** types: mask ROM, **PROM** (one-time programmable), **EPROM** (UV-erasable), **EEPROM** (electrically erasable), **Flash** (block-erasable; SSDs, USB).
- **Memory organisation:** a memory with **k address lines** and **n data lines** stores **2ᵏ × n bits**.
  - Example: 64K × 8 memory → 2¹⁶ locations → **16 address lines**, 8 data lines, 512 Kbit total.
- **Memory expansion:** word-size expansion (parallel chips) and capacity expansion (decoder on upper address bits). Example: build 4K × 8 from 1K × 4 chips → (4K/1K) × (8/4) = **8 chips**, with a 2-to-4 decoder.
- **Read/write cycles**, chip select, address decoding; ROMs and PLAs implement combinational logic (ROM as truth-table lookup).

---

# 13. State Machines: Mealy and Moore

## 13.1 Finite State Machines (FSMs)
A sequential circuit defined by states, inputs, outputs, a **next-state function** and an **output function**.

## 13.2 Mealy vs Moore
| Moore machine | Mealy machine |
|---------------|---------------|
| output depends **only on present state** | output depends on **present state and inputs** |
| outputs written inside state circles | outputs written on transitions (input/output) |
| output changes only after clock edge (synchronous, glitch-free) | output can change immediately with input (asynchronous to clock) |
| usually needs **more states** | usually needs **fewer states** |
| output delayed by one clock | faster response |
Every Mealy machine can be converted to an equivalent Moore machine (and vice versa), possibly with extra states.

## 13.3 Example: Sequence Detector "101" (overlapping)
- **Mealy:** states S0 (nothing), S1 (got 1), S2 (got 10).
  - S0: input 1 → S1/0; input 0 → S0/0.
  - S1: input 0 → S2/0; input 1 → S1/0.
  - S2: input 1 → S1/**1** (detected; overlap keeps the last 1); input 0 → S0/0.
  - 3 states → 2 flip-flops.
- **Moore:** needs a 4th state S3 ("101 detected", output 1): S2 on 1 → S3; S3 on 0 → S2, on 1 → S1. 4 states → 2 flip-flops.

## 13.4 Applications
Traffic light controllers, vending machines, elevator controllers, serial protocol decoders, control units of processors, sequence detectors, UART receivers.

---

# 14. Programmable Logic Devices (CPLD, FPGA) and HDLs

## 14.1 Programmable Logic
| Device | Structure |
|--------|-----------|
| **PROM** | fixed AND array (decoder), programmable OR array |
| **PLA** | programmable AND **and** OR arrays (most flexible, slower) |
| **PAL** | programmable AND, **fixed OR** |
| **GAL** | reprogrammable PAL with output macrocells |
| **CPLD** | several PAL-like blocks (macrocells) with a programmable interconnect; non-volatile (EEPROM/Flash); predictable timing; good for glue logic |
| **FPGA** | array of **configurable logic blocks (CLBs)** with **LUTs** (look-up tables, e.g. 4–6 inputs) and flip-flops, programmable routing, I/O blocks, block RAM, DSP slices, PLLs; configuration usually stored in **SRAM** (volatile; loaded from flash at power-up); millions of gates; reconfigurable |
| **ASIC** | custom chip; highest performance and lowest unit cost at volume, but expensive and inflexible to design |
- An n-input LUT can implement **any** Boolean function of n variables (it stores the 2ⁿ-entry truth table).
- Vendors/tools: **AMD/Xilinx** (Vivado), **Intel/Altera** (Quartus), Lattice, Microchip.
- **FPGA design flow:** specification → HDL coding → **simulation** (testbench) → **synthesis** (HDL → gate netlist) → implementation (**place and route**) → timing analysis → bitstream generation → programming and testing on the board.

## 14.2 Verilog HDL
```verilog
// 2-to-1 multiplexer (dataflow)
module mux2 (input a, b, sel, output y);
  assign y = sel ? b : a;
endmodule

// Full adder (behavioural)
module full_adder (input a, b, cin, output sum, cout);
  assign {cout, sum} = a + b + cin;
endmodule

// Positive-edge D flip-flop with asynchronous reset
module dff (input clk, rst, d, output reg q);
  always @(posedge clk or posedge rst)
    if (rst) q <= 1'b0;
    else     q <= d;
endmodule

// 4-bit synchronous up counter
module counter4 (input clk, rst, output reg [3:0] count);
  always @(posedge clk)
    if (rst) count <= 4'b0000;
    else     count <= count + 1;
endmodule
```
- Modelling styles: **gate-level/structural**, **dataflow** (`assign`), **behavioural** (`always` blocks).
- **Blocking (`=`)** assignments for combinational logic; **non-blocking (`<=`)** for sequential logic (all registers update together on the clock edge).
- `wire` (connections) vs `reg` (holds value in procedural blocks); vectors `[3:0]`; `case` statements for FSMs; testbenches with `initial` blocks, `#delay`, `$display`, `$monitor`.

## 14.3 VHDL (brief)
```vhdl
entity and_gate is
  port (a, b : in std_logic; y : out std_logic);
end and_gate;
architecture rtl of and_gate is
begin
  y <= a and b;
end rtl;
```
VHDL uses **entity** (interface) and **architecture** (behaviour), strongly typed; processes with sensitivity lists; `rising_edge(clk)`.

## 14.4 Simulation Tools
**MultiSim** (circuit simulation with virtual instruments), Logisim, ModelSim/Questa, Vivado Simulator, Icarus Verilog + GTKWave, Proteus.

---

# 15. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| n-bit 2's complement range | −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1 |
| 2's complement | invert + 1 |
| Overflow | carry into MSB ⊕ carry out |
| BCD correction | add 6 if sum > 9 |
| Gray code | adjacent values differ in 1 bit |
| Hamming parity bits | 2ᵖ ≥ m + p + 1 |
| Universal gates | NAND, NOR |
| XOR | A'B + AB' |
| De Morgan | (AB)' = A' + B'; (A + B)' = A'B' |
| Absorption | A + AB = A |
| Redundancy | A + A'B = A + B |
| Functions of n variables | 2^(2ⁿ) |
| K-map groups | 1, 2, 4, 8, 16 cells |
| Half adder | S = A ⊕ B, C = AB |
| Full adder | S = A ⊕ B ⊕ Cin; Cout = AB + Cin(A ⊕ B) |
| CLA | G = AB, P = A ⊕ B, C⁺ = G + PC |
| MUX | 2ⁿ inputs, n select lines |
| Decoder | n inputs → 2ⁿ outputs |
| SR latch invalid | S = R = 1 |
| D FF | Q⁺ = D |
| JK FF | Q⁺ = JQ' + K'Q; J = K = 1 toggles |
| T FF | Q⁺ = T ⊕ Q |
| Flip-flops for N states | ⌈log₂ N⌉ |
| Ripple counter modulus | 2ⁿ |
| Ring / Johnson states | n / 2n |
| Memory size | 2ᵏ × n bits (k address lines) |
| SRAM vs DRAM | flip-flop, fast vs capacitor, refresh |
| Moore vs Mealy | output from state vs state + input |
| PLA vs PAL | both arrays programmable vs fixed OR |
| FPGA logic | LUTs + flip-flops in CLBs |
| Verilog sequential | non-blocking <= |
| f_max | 1/(t_cq + t_comb + t_setup) |
