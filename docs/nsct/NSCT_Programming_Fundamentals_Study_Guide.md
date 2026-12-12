# NSCT Programming Fundamentals: Complete Preparation Guide

A simple-language study guide for the HEC NSCT test. Every topic has: **big idea → key concepts → real-life analogy → worked examples with output/traces**.

> **Language note:** The topics (pointers, dynamic memory, file handling) are typical of **C / C++**, so all examples use **C++** (with the **C** equivalent shown where it differs). The *ideas* are the same in any language.

## Course Map

| # | Topic |
|---|-------|
| 1 | Integer division and type conversion |
| 2 | Problem solving and algorithms |
| 3 | Data types and operators |
| 4 | Conditionals |
| 5 | Loops |
| 6 | Lists and arrays |
| 7 | Functions and the call stack |
| 8 | Strings |
| 9 | Pointers and references |
| 10 | Dynamic memory |
| 11 | File handling |

> **Study tip:** Programming is learned by **tracing code by hand**. For every example below, cover the output, trace it on paper (write each variable's value line by line), then compare.

## The Skeleton of a C++ Program
```cpp
#include <iostream>         // include library for input/output
using namespace std;        // so we can write cout instead of std::cout

int main() {                // execution starts here
    cout << "Hello, world!" << endl;
    return 0;               // 0 = program finished successfully
}
```
- **Compile** (translate source to machine code) → **link** (join libraries) → **run**.
- Comments: `// single line`, `/* multi line */`.
- Statements end with `;`. Blocks use `{ }`.

---

# 1. Integer Division and Type Conversion

## 1.1 The Big Idea
A computer stores every value with a **type**: `int` for whole numbers, `double` for numbers with a decimal point, `char` for single characters, and so on. The type decides **how much memory** the value takes and **which rules** apply to it.

Two things surprise almost every beginner:
1. When you divide **two integers**, the answer is an **integer**. The decimal part is simply thrown away.
2. When an expression **mixes types** (for example `int` and `double`), the computer quietly converts one of them first, and *when* that conversion happens changes the answer.

If you can predict these two things by hand, you can answer most NSCT questions on this topic in seconds. The rest of this chapter shows you how, step by step.

> **How to study this chapter:** for each code box, cover the comment, work out the output on paper, then check. Tracing by hand is the skill the test measures.

## 1.2 Integer Division
When **both operands are integers**, `/` gives an **integer result**: the fractional part is **thrown away (truncated toward zero)**. It is *not* rounded.

```cpp
cout << 7 / 2;      // 3    (not 3.5, not 4)
cout << 9 / 10;     // 0    (0.9 loses its decimal part)
cout << 19 / 5;     // 3    (3.8 is NOT rounded up to 4)
cout << -7 / 2;     // -3   (truncates toward zero, not -4)
cout << 7 / 2.0;    // 3.5  (one operand is double, so real division)
cout << 7.0 / 2;    // 3.5
```

### Why does it work like this?
The CPU has a separate instruction for whole-number division. It produces two whole numbers: the **quotient** (what `/` gives) and the **remainder** (what `%` gives). There is simply no place for a fraction in that answer.

### Analogy: Sharing sweets
7 sweets shared among 2 children: each child gets **3** whole sweets and **1** is left over. You cannot hand out half a sweet. Integer division gives the **quotient (3)**; the modulus gives the **leftover (1)**.

### Worked example: the average that came out wrong
```cpp
int a = 7, b = 8, c = 8;
double avg = (a + b + c) / 3;
cout << avg;        // prints 7, not 7.66667
```
Trace it step by step:
1. `a + b + c` = `23` (an `int`).
2. `23 / 3`: both operands are `int`, so integer division gives `7`.
3. Only now is `7` stored in the `double` variable, so `avg` holds `7.0`, which `cout` prints as `7`.

The variable being `double` does **not** help, because the division already happened in integers. Fix: `(a + b + c) / 3.0`.

## 1.3 The Modulus (Remainder) Operator `%`
`a % b` = the remainder after dividing `a` by `b`. In C and C++ it **works on integers only** (`7.5 % 2` does not compile; use `fmod` from `<cmath>` for doubles).

```cpp
7 % 2     // 1
10 % 5    // 0    (divides exactly)
2 % 7     // 2    (smaller % bigger = the smaller number itself)
-7 % 2    // -1   (sign follows the LEFT operand, the dividend)
7 % -2    // 1
```
**The rule that always holds (for b ≠ 0):**

`a == (a / b) * b + (a % b)`

Use it to check any answer. For `-7 / 2` and `-7 % 2`: (−3) × 2 + (−1) = −7. ✔

### Everyday uses of `/` and `%`
| Task | Code | Example |
|------|------|---------|
| Check even/odd | `n % 2 == 0` → even | 14 % 2 = 0 → even |
| Last digit of a number | `n % 10` | 1234 → 4 |
| Remove last digit | `n / 10` | 1234 → 123 |
| Divisibility | `n % 7 == 0` | 49 % 7 = 0 → divisible |
| Wrap around (clock) | `(hour + 5) % 12` | (10 + 5) % 12 = 3 |
| Minutes → hours and minutes | `h = m / 60; r = m % 60;` | 135 → 2 h 15 min |
| Seconds → h:m:s | `h = s/3600; m = (s%3600)/60; sec = s%60;` | 3725 → 1:2:5 |
| Rupees → notes (greedy) | `n5000 = amt / 5000; amt = amt % 5000;` | 12,000 → 2 notes, 2,000 left |
| Round up a division | `(n + k - 1) / k` | 41 students, 10 per row → 5 rows |

### Worked example: digits of a number
```cpp
int n = 472, sum = 0;
while (n > 0) {
    sum += n % 10;   // take the last digit
    n = n / 10;      // drop the last digit
}
cout << sum;         // 13
```
| Pass | n % 10 | sum | n / 10 |
|------|--------|-----|--------|
| 1 | 2 | 2 | 47 |
| 2 | 7 | 9 | 4 |
| 3 | 4 | 13 | 0 → loop stops |

## 1.4 Division by Zero
- **Integer** `x / 0` or `x % 0` → **undefined behaviour** (usually the program crashes at run time). The compiler may warn, but it is not a syntax error.
- **Floating point** `1.0 / 0` → `inf` (infinity); `-1.0 / 0` → `-inf`; `0.0 / 0` → `nan` (not a number).
- Always check `if (b != 0)` before dividing.

## 1.5 Type Conversion: Two Kinds
### (a) Implicit Conversion (automatic, done by the compiler)
When types differ, the compiler **promotes the narrower type to the wider type** so no information is lost. This is also called **promotion** or **widening**.

`char → short → int → unsigned → long → long long → float → double → long double`

```cpp
int a = 5;
double b = 2.5;
double c = a + b;     // a becomes 5.0 first, c = 7.5
cout << 5 / 2.0;      // 5 → 5.0, result 2.5
char ch = 'a';
cout << ch + 1;       // 98 (char promoted to int, 'a' is ASCII 97)
```
**The rule for `a op b`:** if either operand is `double`, the other becomes `double`; else if either is `float`, both become `float`; else both are integers (`char`, `short` and `bool` are first promoted to `int`).

**Important:** the conversion is decided **one operator at a time**, not for the whole line. That is why the position of the decimal point matters (see 1.7).

### (b) Explicit Conversion (Type Casting, done by *you*)
```cpp
int a = 7, b = 2;
double r1 = (double)a / b;                 // C-style cast  → 3.5
double r2 = static_cast<double>(a) / b;    // C++ style     → 3.5
double r3 = (double)(a / b);               // 3.0  ← cast AFTER integer division, too late!
double r4 = a / b;                         // 3.0  (int division, then stored as double)
```
Why is `r3` wrong? The brackets force `a / b` to run first, in integers, giving `3`. Casting `3` to `double` gives `3.0`. The lost `.5` cannot come back.

> **Golden rule:** Cast **before** the division, and cast at least one operand.

*Analogy: pouring water from a big jug into a small cup (narrowing) may spill; pouring from a small cup into a big jug (widening) is safe.*

## 1.6 Narrowing: Where Data Gets Lost
Assigning a wider type to a narrower one **loses information**:
```cpp
int x = 3.99;          // x = 3   (fraction truncated, NOT rounded)
int y = -3.99;         // y = -3  (toward zero, not -4)
double d = 10;         // d = 10.0  (widening, safe)
char c = 65;           // c = 'A'
int big = 300;
char small = big;      // keeps only the low 8 bits: 300 - 256 = 44 (',') on typical systems
```
C++11 brace initialisation **refuses** narrowing: `int z{3.99};` is a compile error, while `int z = 3.99;` compiles (with a warning at most).

### Rounding properly
```cpp
#include <cmath>
round(3.5)   // 4      round(2.5) // 3 (halves go away from zero in C++)
floor(3.9)   // 3      floor(-3.1) // -4 (always down)
ceil(3.1)    // 4      ceil(-3.9)  // -3 (always up)
int r = (int)(x + 0.5);  // rounds a POSITIVE x to the nearest integer
```
Remember the three different behaviours: **truncate** (toward zero), **floor** (down), **ceil** (up). For positive numbers truncate and floor agree; for negative numbers they differ.

## 1.7 More Conversion Facts
| Fact | Example |
|------|---------|
| Character ↔ integer (ASCII) | `'A'` = 65, `'a'` = 97, `'0'` = 48. `int d = '7' - '0';` → 7 |
| Digit to char | `char c = 5 + '0';` → `'5'` |
| Lowercase → uppercase | `'a' - 32` or `'a' - 'a' + 'A'` → `'A'` |
| Bool → int | `true` = 1, `false` = 0 |
| Int → bool | **0 = false**, **any non-zero = true** (even −5) |
| Mixed in expression | `int * double` → double |

### Order of evaluation matters
Operators of equal precedence (`*`, `/`, `%`) run **left to right**, and each one picks its own type:
```cpp
double avg = (3 + 4) / 2;        // 7/2 = 3  → avg = 3.0   (WRONG)
double avg2 = (3 + 4) / 2.0;     // 3.5   (RIGHT)
double r = 1 / 2 * 5.0;          // (1/2)=0 → 0 * 5.0 = 0.0
double r2 = 5.0 * 1 / 2;         // 5.0*1 = 5.0, then 5.0/2 = 2.5
int pct1 = 45 / 60 * 100;        // 0 * 100 = 0   (WRONG)
int pct2 = 45 * 100 / 60;        // 4500 / 60 = 75 (RIGHT: multiply first)
```
Trace `1 / 2 * 5.0` slowly: `1 / 2` is int ÷ int = `0`. Then `0 * 5.0` = `0.0`. The `5.0` arrives too late to save the division.

## 1.8 Overflow
Each integer type has a fixed range. Going past it **overflows**.
- `int` (32-bit): **−2,147,483,648 to 2,147,483,647** (about ±2.1 billion).
- `unsigned int` (32-bit): **0 to 4,294,967,295**.
- `long long` (64-bit): about ±9.2 × 10¹⁸.
- Signed overflow is **undefined behaviour**; **unsigned** wraps around (modulo 2ⁿ).
```cpp
unsigned int u = 0;
u = u - 1;               // 4294967295 (wraps)
int m = 2147483647;
m = m + 1;               // overflow: typically -2147483648
long long ok = 50000LL * 50000;   // 2500000000, fits in 64 bits
```
*Analogy: a car's odometer rolling from 99999 back to 00000.*

**Trap:** `long long x = 50000 * 50000;` still overflows, because both literals are `int`, so the multiplication happens in `int` *before* the result is stored. Make one operand `long long` (`50000LL`).

### Pitfall: mixing signed and unsigned
`-1 < 0u` is **false** because −1 is converted to a huge unsigned number (4,294,967,295) before the comparison.

## 1.9 How Other Languages Differ (read this for language-neutral questions)
NSCT questions may show C, C++, Java or Python. The ideas are the same; these are the differences that change answers:

| Expression | C, C++, Java | Python 3 |
|------------|--------------|----------|
| `7 / 2` | `3` (int division) | `3.5` (`/` is always true division) |
| `7 // 2` | not an operator (`//` starts a comment) | `3` (floor division) |
| `-7 / 2` (ints) | `-3` (truncate toward zero) | `-3.5` |
| `-7 // 2` | — | `-4` (floor goes down) |
| `-7 % 2` | `-1` (sign of the dividend) | `1` (sign of the divisor) |
| Integer overflow | wraps or is undefined | never: Python ints grow as needed |

Java follows the C++ rules for `/`, `%` and casts, but it refuses narrowing without a cast (`int x = 3.5;` is a compile error in Java).

## 1.10 Common Mistakes to Avoid
1. **Storing in a double and expecting a decimal:** `double r = 7 / 2;` is `3.0`. The type of the variable does not change the division.
2. **Casting too late:** `(double)(a / b)` casts the already-truncated answer.
3. **Thinking truncation rounds:** `(int)3.99` is `3`, never `4`.
4. **Forgetting negatives truncate toward zero:** `-7 / 2` is `-3` in C/C++/Java.
5. **Percentages in the wrong order:** `marks / total * 100` is `0` for marks < total; multiply first.
6. **Overflow before storing:** `long long x = 100000 * 100000;` overflows in `int` first.
7. **Comparing signed with unsigned:** `-1 < 1u` is false.

## 1.11 Check Yourself (answers below)
1. What is `17 / 5` and `17 % 5` in C++?
2. What is printed: `double d = 10 / 4; cout << d;`
3. What is `(int)-2.8`?
4. What is `2 + 7 / 2 * 2.0`?
5. Write the expression for the number of 12-egg trays needed for `n` eggs, with no tray half-empty left out.

**Answers:**

1. `3` and `2` (3 × 5 + 2 = 17).
2. `2` (10 / 4 = 2 in integers, stored as 2.0).
3. `-2` (truncate toward zero).
4. `8` (7 / 2 = 3, then 3 * 2.0 = 6.0, then 2 + 6.0 = 8.0).
5. `(n + 11) / 12`.

## 1.12 Quick Revision Box
- int / int → int (truncates toward zero). Use a `double` operand for real division.
- `%` is for integers; sign follows the dividend; `a == (a/b)*b + a%b`.
- Implicit conversion promotes to the wider type, **one operator at a time**.
- Explicit cast: `(double)a / b` or `static_cast<double>(a) / b`. Cast **before** dividing.
- Assigning double to int truncates. `char` is a small integer (ASCII).
- Integer division by zero crashes; floating division by zero gives `inf` or `nan`.
- Signed overflow is undefined; unsigned wraps around. Use `long long` for big values.
- Python: `/` always gives a float, `//` floors, and `%` takes the sign of the divisor.

---

# 2. Problem Solving and Algorithms

## 2.1 The Big Idea
**Programming = solving problems.** Writing code is the *last* step. First, you must understand the problem and design a step-by-step plan: an **algorithm**.

### Analogy: A recipe
A recipe lists the **ingredients (input)**, the **ordered steps (algorithm)**, and the **dish (output)**. A computer follows your recipe exactly, with no common sense, so every step must be precise.

## 2.2 What is an Algorithm?
A finite, ordered set of **clear, unambiguous steps** that solves a problem.

### Properties of a good algorithm
1. **Input:** zero or more inputs.
2. **Output:** at least one result.
3. **Definiteness:** every step is clear.
4. **Finiteness:** it **ends** after a finite number of steps.
5. **Effectiveness:** every step is simple enough to be carried out.
6. **Correctness** and **efficiency**.

## 2.3 Problem-Solving Steps
1. **Understand** the problem (what is given? what is required? any constraints?).
2. **Plan**: break into smaller parts (*divide and conquer / top-down design*).
3. **Design the algorithm** (pseudocode/flowchart).
4. **Write the code.**
5. **Test and debug** (use sample inputs, edge cases).
6. **Document and maintain.**

### The IPO model
**Input → Process → Output.** Example: Area of a rectangle: Input (length, width) → Process (area = length × width) → Output (area).

## 2.4 Ways to Represent an Algorithm
### (a) Pseudocode (English-like steps)
```
START
  READ a, b, c
  IF a > b AND a > c THEN
      largest = a
  ELSE IF b > c THEN
      largest = b
  ELSE
      largest = c
  END IF
  PRINT largest
END
```
### (b) Flowchart symbols
| Symbol | Shape | Meaning |
|--------|-------|---------|
| Start/End | Oval (terminator) | Begin/finish |
| Input/Output | Parallelogram | Read/print |
| Process | Rectangle | Calculation/assignment |
| Decision | Diamond | Yes/No condition |
| Flow lines | Arrows | Direction of flow |
| Connector | Small circle | Join parts |

### (c) Trace table
A table that tracks variable values step by step (your "debugger on paper").

## 2.5 Basic Control Structures (Building Blocks of All Algorithms)
Every algorithm uses just three:
1. **Sequence:** steps one after another.
2. **Selection:** choose a path (`if`, `switch`).
3. **Iteration:** repeat (`for`, `while`).

## 2.6 Classic Algorithms (Learn These!)
### (1) Swap two numbers using a temp variable
*Analogy: swapping the water in two glasses needs a third empty glass.*
```cpp
int temp = a;  a = b;  b = temp;
```
### (2) Largest of three numbers (see pseudocode above)
### (3) Factorial: n! = 1×2×3×…×n
```
fact = 1
FOR i = 1 TO n
    fact = fact * i
PRINT fact
```
**Trace for n = 4:**
| i | fact |
|---|------|
| (start) | 1 |
| 1 | 1 |
| 2 | 2 |
| 3 | 6 |
| 4 | **24** |

### (4) Sum of digits
n = 1234 → repeat: take `n % 10`, add to sum, `n = n / 10` until n = 0 → 4 + 3 + 2 + 1 = **10**.

### (5) Reverse a number
n = 1234: `rev = rev*10 + n%10`
| n | digit | rev |
|---|-------|-----|
| 1234 | 4 | 4 |
| 123 | 3 | 43 |
| 12 | 2 | 432 |
| 1 | 1 | **4321** |

### (6) Check prime
A number n > 1 is prime if **no number from 2 to √n divides it**.
```
isPrime = true
FOR i = 2 TO sqrt(n)
    IF n % i == 0 THEN isPrime = false, STOP
```
(e.g., 29: check 2,3,4,5 → none divides → prime.)

### (7) GCD by Euclid's algorithm
Repeat: `gcd(a, b) = gcd(b, a % b)` until b = 0.
**gcd(48, 18):** 48 % 18 = 12 → gcd(18, 12) → 18 % 12 = 6 → gcd(12, 6) → 12 % 6 = 0 → **6**.

### (8) Fibonacci: 0, 1, 1, 2, 3, 5, 8, 13...
Each term = sum of the previous two.

### (9) Linear search, Binary search, Bubble sort: see *Lists and Arrays*.

## 2.7 Efficiency (Intro to Complexity)
How does the work grow as input size **n** grows?
| Notation | Name | Example |
|----------|------|---------|
| O(1) | Constant | Accessing `arr[5]` |
| O(log n) | Logarithmic | Binary search |
| O(n) | Linear | Linear search, one loop |
| O(n log n) | | Efficient sorting (merge sort) |
| O(n²) | Quadratic | Nested loops, bubble sort |

*Analogy: finding a name in a phone book. Linear = reading every page; binary = open the middle and halve each time.*

## 2.8 Types of Errors
| Error | When detected | Example |
|-------|---------------|---------|
| **Syntax error** | Compile time | Missing `;`, misspelt keyword |
| **Runtime error** | While running | Division by zero, invalid memory access |
| **Logical error** | Never reported! Output is wrong | Using `+` instead of `*`, wrong condition |
| **Linker error** | Linking | Undefined function |

**Debugging techniques:** trace by hand, print intermediate values, test edge cases (0, 1, negative, maximum), use a debugger with breakpoints.

## 2.9 Programming Paradigms (Awareness)
- **Procedural:** program is a set of functions (C).
- **Object-oriented:** objects with data + methods (C++, Java).
- **Functional, Event-driven**, etc.

## 2.10 How a Computer Runs Your Program: Von Neumann Architecture, Compiler and Linker

### Von Neumann architecture (the stored program idea)
Almost every computer follows the **Von Neumann** design: **program instructions and data are stored together in the same memory**, and the CPU fetches them one at a time.

| Part | Job | Analogy (a dhaba kitchen) |
|---|---|---|
| **CPU: Control Unit (CU)** | Fetches the next instruction, decodes it, directs the other parts | Head cook reading the recipe card |
| **CPU: ALU** | Arithmetic (+, −, ×, ÷) and logic (AND, OR, comparisons) | Assistant who chops and mixes |
| **Registers** | Tiny, very fast storage inside the CPU (PC, IR, accumulator) | Ingredients in the cook's hands |
| **Main memory (RAM)** | Holds the running program and its data; volatile | The counter where all bowls sit |
| **Input / Output devices** | Keyboard, screen, disk, network | Customers' orders in, plates out |
| **Bus** | Wires carrying addresses, data and control signals | The waiter walking between them |

**Fetch → Decode → Execute cycle**
1. **Fetch:** read the instruction at the address in the **Program Counter (PC)** into the Instruction Register; PC moves to the next instruction.
2. **Decode:** the CU works out what the instruction means.
3. **Execute:** the ALU or memory does the work; results go to a register or memory.

- **Von Neumann bottleneck:** instructions and data share one bus, so the CPU often waits for memory. Caches reduce this.
- **Harvard architecture** keeps separate memories for instructions and data (common in microcontrollers).

### From source code to a running program
```
source.cpp ──(preprocessor)──► expanded code ──(compiler)──► source.o (object code)
                                                                   │
                                     library .o / .lib ───────────►(linker)──► program.exe ──(loader)──► RAM
```
| Tool | What it does | Typical error it reports |
|---|---|---|
| **Preprocessor** | Handles `#include`, `#define`, removes comments | Missing header file |
| **Compiler** | Translates the whole source file into machine (object) code; checks syntax and types | Syntax error, type mismatch, undeclared variable |
| **Assembler** | Turns assembly into object code (often inside the compiler) | |
| **Linker** | Joins object files and libraries into one executable; resolves calls to functions defined elsewhere | **"undefined reference to `foo`"** (declared but never defined) |
| **Loader** | Copies the executable into memory and starts it | |

- **Compiler vs interpreter:** a compiler translates the whole program first, then it runs fast (C, C++). An interpreter translates and runs line by line (Python, classic BASIC). Java compiles to **bytecode** that the JVM interprets or JIT compiles.
- **Compile time errors** are found by the compiler; **link time errors** by the linker; **run time errors** (division by zero, bad memory access) appear while running; **logical errors** give wrong output silently.

**Exam tips**
- "Instructions and data in the same memory" → **Von Neumann**.
- "undefined reference" → **linker** error, not compiler.
- The **PC** holds the address of the **next** instruction.

## 2.11 Quick Revision Box
- Algorithm = finite, clear, ordered steps. IPO model.
- Pseudocode, flowchart (oval, parallelogram, rectangle, diamond), trace table.
- Three structures: sequence, selection, iteration.
- Know: swap, largest, factorial, digit sum, reverse, prime, GCD, Fibonacci.
- Errors: syntax (compile), runtime, logical.

---

# 3. Data Types and Operators

## 3.1 The Big Idea
A **variable** is a **named box in memory** that holds a value. Its **data type** tells the computer **how big the box is** and **what kind of thing** goes inside.

### Analogy: Containers in a kitchen
A small spice jar (char), a cup (int), a big jug (double). Putting a litre of water in a spice jar overflows; each container fits a particular kind of content.

## 3.2 Variables and Constants
```cpp
int age = 20;             // declaration + initialisation
double gpa;               // declaration only (holds garbage until assigned!)
gpa = 3.75;               // assignment
const double PI = 3.14159;  // constant: cannot be changed
#define MAX 100           // preprocessor constant (C style)
```
### Identifier (name) rules
- Letters, digits, underscore; **cannot start with a digit**; no spaces or special symbols; **case-sensitive** (`Age` ≠ `age`); cannot be a **keyword** (`int`, `if`, `while`...).
- Good style: meaningful names (`totalMarks`, not `x1`).

## 3.3 Fundamental Data Types
| Type | Typical size | Range / Description | Example |
|------|--------------|---------------------|---------|
| `char` | 1 byte | One character / small integer (−128 to 127) | `'A'` |
| `short` | 2 bytes | −32,768 to 32,767 | |
| `int` | 4 bytes | −2,147,483,648 to 2,147,483,647 | `25` |
| `long` | 4 or 8 bytes | Larger integers | |
| `long long` | 8 bytes | about ±9.2 × 10¹⁸ | `1234567890123LL` |
| `float` | 4 bytes | ~7 digits precision | `3.14f` |
| `double` | 8 bytes | ~15–16 digits precision (default for decimals) | `3.14159` |
| `bool` | 1 byte | `true` / `false` | |
| `void` | – | "no type" (functions returning nothing) | |

- **Modifiers:** `signed`, `unsigned` (only non-negative: doubles the positive range), `short`, `long`.
  `unsigned int` range: **0 to 4,294,967,295**.
- Range of an *n*-bit signed integer: **−2ⁿ⁻¹ to 2ⁿ⁻¹ − 1**; unsigned: **0 to 2ⁿ − 1**.
- Use `sizeof(type)` to see the size on your machine.

### Floating-point accuracy
Decimals are stored in binary approximately: `0.1 + 0.2` is **not exactly** `0.3`.
- Never compare doubles with `==`; use `fabs(a - b) < 1e-9`.

### Characters and ASCII
`char` stores a number (ASCII code). `'A'`=65 … `'Z'`=90, `'a'`=97 … `'z'`=122, `'0'`=48 … `'9'`=57, space = 32.
**Escape sequences:** `\n` newline, `\t` tab, `\\` backslash, `\"` double quote, `\'` single quote, `\0` null character.

### Number representation (short)
Integers are stored in **binary**; negative numbers use **two's complement** (invert bits and add 1). Example (8-bit): +5 = `00000101`; −5 = `11111011`.

## 3.4 Input and Output
```cpp
int n;
cout << "Enter a number: ";     // output
cin >> n;                       // input (stops at whitespace)
cout << "You entered " << n << endl;
```
C equivalents:
```c
printf("Enter a number: ");
scanf("%d", &n);                // note the & (address-of)
printf("You entered %d\n", n);
```
| Format specifier | Type |
|------------------|------|
| `%d` | int |
| `%f` | float / double (printf) |
| `%lf` | double (scanf) |
| `%c` | char |
| `%s` | string |
| `%ld`, `%lld` | long, long long |
| `%u` | unsigned |
| `%.2f` | float with 2 decimal places |

C++ formatting: `cout << fixed << setprecision(2) << x;` (needs `<iomanip>`).

## 3.5 Operators
### (a) Arithmetic
`+  -  *  /  %` (modulus). Unary minus `-x`.

### (b) Assignment and Compound Assignment
`=`, `+=`, `-=`, `*=`, `/=`, `%=`
`x += 5;` means `x = x + 5;`

### (c) Increment and Decrement
| Form | Meaning |
|------|---------|
| `++x` (pre) | increase x, **then** use it |
| `x++` (post) | use x, **then** increase it |

```cpp
int a = 5, b, c;
b = a++;    // b = 5, a = 6   (use first, then increment)
c = ++a;    // a = 7, c = 7   (increment first, then use)
```
*Analogy: "pre" = fill petrol before driving; "post" = drive, then fill.*
> **Never** write expressions like `i++ + ++i` or `a[i] = i++` (undefined behaviour).

### (d) Relational (give true/false → 1/0)
`==  !=  <  >  <=  >=`
> **Trap:** `=` is *assignment*; `==` is *comparison*. `if (x = 5)` assigns 5 and is always true!

### (e) Logical
| Operator | Meaning | Rule |
|----------|---------|------|
| `&&` | AND | true only if **both** true |
| `\|\|` | OR | true if **at least one** true |
| `!` | NOT | reverses |

**Short-circuit evaluation:**
- `A && B`: if A is false, B is **not evaluated**.
- `A || B`: if A is true, B is **not evaluated**.
```cpp
if (b != 0 && a / b > 2)   // safe: division only runs if b != 0
```

Truth table:
| A | B | A && B | A \|\| B |
|---|---|--------|---------|
| T | T | T | T |
| T | F | F | T |
| F | T | F | T |
| F | F | F | F |

### (f) Bitwise (work on bits)
`&` AND, `|` OR, `^` XOR, `~` NOT, `<<` left shift, `>>` right shift.
- `5 & 3` = `101 & 011` = `001` = **1**; `5 | 3` = **7**; `5 ^ 3` = **6**.
- `x << 1` = multiply by 2; `x >> 1` = divide by 2 (integers).

### (g) Conditional (Ternary) `?:`
```cpp
int max = (a > b) ? a : b;     // if a>b then a else b
```

### (h) Others
`sizeof(x)`, comma operator, address-of `&`, dereference `*`, member `.` and `->`, scope `::`.

## 3.6 Operator Precedence and Associativity
Highest → lowest:
| Level | Operators | Associativity |
|-------|-----------|---------------|
| 1 | `()` `[]` `.` `->` `x++ x--` | L → R |
| 2 | `!` `~` `++x --x` unary `+ -` `*` (deref) `&` `sizeof` casts | R → L |
| 3 | `*  /  %` | L → R |
| 4 | `+  -` | L → R |
| 5 | `<<  >>` | L → R |
| 6 | `<  <=  >  >=` | L → R |
| 7 | `==  !=` | L → R |
| 8 | `&` | L → R |
| 9 | `^` | L → R |
| 10 | `\|` | L → R |
| 11 | `&&` | L → R |
| 12 | `\|\|` | L → R |
| 13 | `?:` | R → L |
| 14 | `=  +=  -=  *=  /=  %=` | R → L |
| 15 | `,` | L → R |

**Examples:**
- `2 + 3 * 4` = 2 + 12 = **14** (multiplication first).
- `(2 + 3) * 4` = **20** (brackets first).
- `10 - 4 - 3` = (10−4)−3 = **3** (left to right).
- `a = b = 5` → `b = 5` first, then `a = b` (right to left).
- `5 > 3 && 2 > 4 || 1` → `(T && F) || T` = **true**.
- `!0 + 1` → `(!0) + 1` = 1 + 1 = **2**.

> When in doubt, **use parentheses**.

## 3.7 Common Traps
- Uninitialised variables contain garbage.
- `5 / 2` is 2; `5 / 2.0` is 2.5.
- Comparing floats with `==`.
- `if (x = 0)` instead of `==`.
- `char c = "A"` is wrong: single quotes for characters, double for strings.

## 3.8 Quick Revision Box
- Types: char(1), short(2), int(4), long long(8), float(4), double(8), bool.
- Pre vs post increment; `=` vs `==`; `&&`/`||` short-circuit.
- Precedence: `()` > unary > `* / %` > `+ -` > relational > equality > `&&` > `||` > `?:` > `=`.
- ASCII: 'A' = 65, 'a' = 97, '0' = 48.

---

# 4. Conditionals

## 4.1 The Big Idea
Conditionals let a program **make decisions**, choosing different paths depending on whether a condition is **true or false**.

### Analogy: Everyday decisions
*"If it is raining, take an umbrella; otherwise wear sunglasses."* The program does the same with conditions.

## 4.2 Truth in C/C++
- **0** = false. **Any non-zero** = true.
- Relational/logical expressions produce **1 (true)** or **0 (false)**.

## 4.3 The `if` Statement
```cpp
if (condition) {
    // runs only when condition is true
}
```

## 4.4 `if – else`
```cpp
if (marks >= 50)
    cout << "Pass";
else
    cout << "Fail";
```
Exactly **one** of the two blocks runs.

## 4.5 `if – else if – else` Ladder (multi-way)
Conditions are tested **top to bottom**; the **first true** one runs and the rest are skipped.
```cpp
if (marks >= 90)       grade = 'A';
else if (marks >= 80)  grade = 'B';
else if (marks >= 70)  grade = 'C';
else if (marks >= 60)  grade = 'D';
else                   grade = 'F';
```
For `marks = 85`: first test false → `>= 80` true → grade = 'B' (the rest are not checked).
> **Order matters:** if you wrote `>= 60` first, 95 would get 'D'.

## 4.6 Nested `if`
An `if` inside another `if`.
```cpp
if (age >= 18) {
    if (hasCNIC) cout << "Eligible to vote";
    else         cout << "CNIC required";
}
```
Equivalent flat version: `if (age >= 18 && hasCNIC)`.

### The Dangling Else
```cpp
if (a > 0)
    if (b > 0) cout << "both";
    else cout << "?";     // this else belongs to the NEAREST if (b > 0)
```
Use braces `{ }` to make your intention clear.

## 4.7 The `switch` Statement
Chooses among **many fixed values** of an integer or char expression.
```cpp
switch (choice) {
    case 1:  cout << "Start";  break;
    case 2:  cout << "Stop";   break;
    case 3:
    case 4:  cout << "Pause or Resume"; break;   // grouping cases
    default: cout << "Invalid";
}
```
Rules:
- The expression must be **integral or char** (not float/string in C/C++).
- `case` labels must be **constants** and unique.
- **`break`** exits the switch. **Without `break`, execution "falls through"** into the next case.
- `default` handles everything else (optional, can be anywhere).

**Fall-through example:** `x = 2` with no breaks:
```cpp
switch (x) { case 1: cout << "A"; case 2: cout << "B"; case 3: cout << "C"; default: cout << "D"; }
// prints  BCD
```
*Analogy: A row of dominoes: once case 2 is hit, it keeps falling until a `break` stops it.*

### if-else vs switch
| if-else | switch |
|---------|--------|
| Ranges and complex conditions (`x > 5 && y < 3`) | Exact matches of integer/char values |
| Works with all types | Integer/char/enum only |
| Slightly slower for many cases | Often faster (jump table), neater |

## 4.8 Ternary Operator (Short if-else)
```cpp
string result = (marks >= 50) ? "Pass" : "Fail";
```

## 4.9 Worked Examples
### Leap year
A year is leap if **divisible by 4 and not by 100, OR divisible by 400**.
```cpp
if ((y % 4 == 0 && y % 100 != 0) || (y % 400 == 0))
    cout << "Leap";
else cout << "Not leap";
```
2000 → leap (÷400). 1900 → not (÷100 but not ÷400). 2024 → leap. 2023 → not.

### Vowel check
```cpp
char c = tolower(ch);
if (c=='a' || c=='e' || c=='i' || c=='o' || c=='u') cout << "Vowel";
```

### Simple calculator with switch
```cpp
switch (op) {
    case '+': res = a + b; break;
    case '-': res = a - b; break;
    case '*': res = a * b; break;
    case '/': if (b != 0) res = (double)a / b; else cout << "Cannot divide by 0"; break;
    default: cout << "Bad operator";
}
```

### Largest of three
```cpp
int m = a;
if (b > m) m = b;
if (c > m) m = c;
```

### Triangle type
```cpp
if (a == b && b == c)           cout << "Equilateral";
else if (a == b || b == c || a == c) cout << "Isosceles";
else                            cout << "Scalene";
```

## 4.10 Common Mistakes
| Mistake | Why wrong |
|---------|-----------|
| `if (x = 5)` | Assignment, not comparison |
| `if (x > 5);` then `{ ... }` | The `;` is an empty statement; the block always runs |
| `if (0 < x < 10)` | Evaluates `(0<x)` → 0/1, then `< 10` → always true. Write `x > 0 && x < 10` |
| Missing `break` in switch | Fall-through |
| Comparing doubles with `==` | Precision issues |
| Missing braces with several statements | Only the first statement belongs to the `if` |

## 4.11 Quick Revision Box
- 0 = false, non-zero = true. `else` pairs with nearest `if`.
- else-if ladder: first true wins. Order of conditions matters.
- switch: integral/char, needs `break`, `default` optional; fall-through without break.
- `0 < x < 10` is wrong; use `&&`.

---

# 5. Loops

## 5.1 The Big Idea
A **loop** repeats a block of code while a condition holds, so you don't write the same code 1000 times.

### Analogy
*Washing dishes: while there are dirty dishes, pick one, wash it, put it away.* The loop checks the condition, does the body, and repeats.

## 5.2 The Three Parts of Every Loop
1. **Initialisation:** starting value (`int i = 1;`)
2. **Condition:** keep going while true (`i <= 5`)
3. **Update:** change so the loop eventually ends (`i++`)

Forgetting the update (or a condition that never becomes false) → **infinite loop**.

## 5.3 `while` Loop (entry-controlled)
Checks the condition **first**; may run **zero** times.
```cpp
int i = 1;
while (i <= 5) {
    cout << i << " ";
    i++;
}
// Output: 1 2 3 4 5
```

## 5.4 `for` Loop
Compact form when you know the number of repetitions.
```cpp
for (int i = 1; i <= 5; i++)
    cout << i << " ";
```
Order of execution: **init (once) → check → body → update → check → body → update ... → check fails → exit.**

Variants:
```cpp
for (int i = 10; i >= 1; i--)       // countdown
for (int i = 0; i < 20; i += 2)     // step of 2
for (;;)                            // infinite loop
```

## 5.5 `do-while` Loop (exit-controlled)
Runs the body **first**, checks the condition **afterwards** → runs **at least once**.
```cpp
int choice;
do {
    cout << "Enter 1-5: ";
    cin >> choice;
} while (choice < 1 || choice > 5);   // menu / input validation
```
**Note the semicolon** after `while(...)`.

### Which loop to use?
| Situation | Loop |
|-----------|------|
| Known number of repeats | `for` |
| Repeat until a condition changes (unknown count) | `while` |
| Must run at least once (menus, validation) | `do-while` |

## 5.6 `break` and `continue`
- **`break`**: exits the **innermost** loop (or switch) immediately.
- **`continue`**: skips the rest of **this iteration** and jumps to the next one.
```cpp
for (int i = 1; i <= 10; i++) {
    if (i == 5) continue;     // skip 5
    if (i == 8) break;        // stop at 8
    cout << i << " ";
}
// Output: 1 2 3 4 6 7
```

## 5.7 Nested Loops
A loop inside another. The inner loop runs **completely** for **each** iteration of the outer loop.
**Total executions = outer count × inner count.**
*Analogy: a clock: the minute hand (inner) completes 60 steps for every 1 step of the hour hand (outer).*

### Patterns
```cpp
// Right triangle                // Output (n = 4)
for (int i = 1; i <= n; i++) {   // *
    for (int j = 1; j <= i; j++) // * *
        cout << "* ";            // * * *
    cout << endl;                // * * * *
}
```
```cpp
// Number pyramid rows: spaces then stars
for (int i = 1; i <= n; i++) {
    for (int s = 1; s <= n - i; s++) cout << " ";
    for (int j = 1; j <= 2*i - 1; j++) cout << "*";
    cout << endl;
}
```
**Pattern technique:** the **outer loop = rows**, the **inner loop = columns** (what to print in each row, usually depends on `i`).

## 5.8 Classic Loop Programs
### Sum of 1 to n
```cpp
int sum = 0;
for (int i = 1; i <= n; i++) sum += i;      // n=5 → 15
```
### Factorial
```cpp
long long f = 1;
for (int i = 2; i <= n; i++) f *= i;        // 5! = 120
```
### Multiplication table
```cpp
for (int i = 1; i <= 10; i++) cout << n << " x " << i << " = " << n*i << endl;
```
### Digit sum and reverse
```cpp
while (n > 0) { int d = n % 10; sum += d; rev = rev*10 + d; n /= 10; }
```
### Fibonacci (first n terms)
```cpp
int a = 0, b = 1;
for (int i = 1; i <= n; i++) {
    cout << a << " ";
    int next = a + b;  a = b;  b = next;
}
// n=7 → 0 1 1 2 3 5 8
```
### Prime check
```cpp
bool prime = (n > 1);
for (int i = 2; i * i <= n; i++)
    if (n % i == 0) { prime = false; break; }
```
### Count digits / Armstrong / Palindrome numbers
- Palindrome: reverse the number; if `rev == original` → palindrome (121, 1331).
- Armstrong (3 digits): sum of cubes of digits = number (153 = 1³+5³+3³).

## 5.9 Tracing a Loop
```cpp
int x = 1;
while (x < 50) { x = x * 2; }
```
| Iteration | x before | x after |
|-----------|----------|---------|
| 1 | 1 | 2 |
| 2 | 2 | 4 |
| 3 | 4 | 8 |
| 4 | 8 | 16 |
| 5 | 16 | 32 |
| 6 | 32 | **64** → 64 < 50 false → stop |

Final x = **64**; the loop ran **6** times.

### Counting iterations
- `for (i = 0; i < n; i++)` → **n** times.
- `for (i = 1; i <= n; i++)` → **n** times.
- `for (i = 0; i <= n; i++)` → **n + 1** times.
- `for (i = 1; i < n; i *= 2)` → about **log₂ n** times.
- Nested `for (i...n) for (j...n)` → **n²** times.

## 5.10 Common Loop Bugs
| Bug | Example |
|-----|---------|
| **Off-by-one** | `<=` vs `<`; array loop must be `i < n`, not `i <= n` |
| **Infinite loop** | Missing `i++`; `while (i = 5)` |
| **Stray semicolon** | `for (...);` → empty body; the block runs once after |
| **Modifying the counter inside** | Skips iterations unexpectedly |
| **Uninitialised accumulator** | `int sum;` (garbage) → must be `sum = 0` |
| **Wrong initial value of product** | factorial must start at 1, not 0 |

## 5.11 Range-based `for` (C++11)
```cpp
int a[] = {2, 4, 6};
for (int x : a) cout << x << " ";      // 2 4 6
for (int &x : a) x *= 2;               // reference → modifies the array
```

## 5.12 Quick Revision Box
- `while` (may run 0 times), `for` (counted), `do-while` (≥ 1 time).
- `break` = leave the loop; `continue` = skip to the next iteration.
- Nested loops multiply: outer × inner. Patterns: outer = rows, inner = columns.
- Initialise accumulators (sum = 0, product = 1). Watch off-by-one.

---

# 6. Lists and Arrays

## 6.1 The Big Idea
An **array** stores **many values of the same type** under **one name**, in **consecutive memory locations**, each accessed by an **index**.

### Analogy: A row of lockers / egg tray
One tray (array name), numbered slots (indices 0, 1, 2...), each holding the same kind of item. You don't need 30 separate names for 30 students' marks, just `marks[0]` … `marks[29]`.

## 6.2 Declaring and Initialising
```cpp
int marks[5];                       // 5 ints, uninitialised (garbage)
int a[5] = {10, 20, 30, 40, 50};    // full initialisation
int b[5] = {1, 2};                  // rest become 0 → {1,2,0,0,0}
int c[5] = {0};                     // all zeros
int d[] = {3, 6, 9};                // size deduced = 3
```
- **Index starts at 0.** For size *n*, valid indices are **0 … n−1**.
- `a[0]` = 10 (first), `a[4]` = 50 (last).

## 6.3 Memory Layout
```
Index:    0     1     2     3     4
Value:   10    20    30    40    50
Address: 1000  1004  1008  1012  1016     (int = 4 bytes each)
```
- Address of `a[i]` = **base address + i × sizeof(element)**.
- Array name = address of first element.
- Total size = `n × sizeof(type)`; **number of elements = `sizeof(a) / sizeof(a[0])`** (works only where `a` is a real array, not a function parameter).

## 6.4 Out-of-Bounds Access
```cpp
int a[5];
a[5] = 10;    // INVALID! (valid indices 0-4)
a[-1] = 3;    // INVALID!
```
C/C++ **do not check bounds**: it may silently corrupt other data or crash (**undefined behaviour**, a classic security hole: *buffer overflow*).

## 6.5 Traversing: The Standard Loop
```cpp
for (int i = 0; i < n; i++)
    cout << a[i] << " ";
```

### Reading input into an array
```cpp
for (int i = 0; i < n; i++) cin >> a[i];
```

## 6.6 Common Array Algorithms
### Sum and average
```cpp
int sum = 0;
for (int i = 0; i < n; i++) sum += a[i];
double avg = (double)sum / n;
```
### Maximum / minimum
```cpp
int mx = a[0];
for (int i = 1; i < n; i++) if (a[i] > mx) mx = a[i];
```
(Initialise with `a[0]`, not 0, since all values could be negative.)

### Reverse an array (swap ends)
```cpp
for (int i = 0; i < n / 2; i++) swap(a[i], a[n - 1 - i]);
```
### Count / frequency
Count of even numbers; or frequency array `freq[a[i]]++`.

### Insert at position / delete from position
Shift elements to make room (insert) or close the gap (delete). Both cost **O(n)**.

## 6.7 Searching
### Linear Search: O(n), works on any array
```cpp
int pos = -1;
for (int i = 0; i < n; i++) if (a[i] == key) { pos = i; break; }
```
### Binary Search: O(log n), **array must be sorted**
```cpp
int low = 0, high = n - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (a[mid] == key) return mid;
    else if (key < a[mid]) high = mid - 1;
    else low = mid + 1;
}
return -1;
```
**Trace:** array `{2, 5, 8, 12, 16, 23, 38, 56, 72, 91}`, key = 23
| low | high | mid | a[mid] | Action |
|-----|------|-----|--------|--------|
| 0 | 9 | 4 | 16 | 23 > 16 → low = 5 |
| 5 | 9 | 7 | 56 | 23 < 56 → high = 6 |
| 5 | 6 | 5 | 23 | **Found at index 5** |
*Analogy: guessing a number between 1 and 100: "higher/lower" halving each time (max ~7 guesses).*

## 6.8 Sorting
### Bubble Sort (compare neighbours; the largest "bubbles" to the end each pass)
```cpp
for (int i = 0; i < n - 1; i++)
    for (int j = 0; j < n - 1 - i; j++)
        if (a[j] > a[j+1]) swap(a[j], a[j+1]);
```
**Trace** `{5, 1, 4, 2}`:
- Pass 1: (5,1)→swap `1 5 4 2`; (5,4)→swap `1 4 5 2`; (5,2)→swap `1 4 2 5`
- Pass 2: (1,4) ok; (4,2)→swap `1 2 4 5`
- Pass 3: no swaps → sorted `1 2 4 5`

Time: **O(n²)**; best case O(n) with an "already sorted" flag.

### Selection Sort (find the minimum, put it first)
```cpp
for (int i = 0; i < n - 1; i++) {
    int min = i;
    for (int j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;
    swap(a[i], a[min]);
}
```
**O(n²)**; at most n−1 swaps.

### Insertion Sort (like sorting playing cards in your hand)
Take the next element and insert it into its correct place in the sorted left part. **O(n²)** worst, **O(n)** best; good for nearly sorted data.

## 6.9 Two-Dimensional Arrays (Tables/Matrices)
```cpp
int m[3][4];                      // 3 rows, 4 columns
int g[2][3] = { {1, 2, 3},
                {4, 5, 6} };
cout << g[1][2];                  // 6  (row 1, column 2)
```
- Stored **row by row (row-major order)** in memory.
- Traverse with **nested loops**: outer = rows, inner = columns.
```cpp
for (int i = 0; i < r; i++) {
    for (int j = 0; j < c; j++) cout << m[i][j] << " ";
    cout << endl;
}
```
### Matrix operations
- **Sum of two matrices:** `C[i][j] = A[i][j] + B[i][j]`
- **Transpose:** `T[j][i] = A[i][j]`
- **Product (A: r×n, B: n×c):** `C[i][j] += A[i][k] * B[k][j]` (3 nested loops, O(n³))
- **Diagonal:** elements where `i == j`; anti-diagonal: `i + j == n − 1`.
*Analogy: a cinema seating chart: row and seat number.*

## 6.10 Arrays and Functions
```cpp
void printArray(int arr[], int n) { ... }     // size must be passed separately
void modify(int arr[], int n) { arr[0] = 99; }
```
- Arrays are passed by **address (like by reference)**: the function **modifies the original**.
- Inside the function, `sizeof(arr)` gives the **pointer size**, not the array size, so always pass `n`.
- For 2D arrays the **column size must be given**: `void f(int m[][4], int rows)`.

## 6.11 Lists in C++: `vector` (Dynamic Array)
A **vector** is a resizable array from the STL.
```cpp
#include <vector>
vector<int> v;               // empty list
v.push_back(10);             // add at end
v.push_back(20);
cout << v[0] << v.size();    // 10  2
v.pop_back();                // remove last
v.insert(v.begin() + 1, 5);  // insert at position
v.erase(v.begin());          // remove first
for (int x : v) cout << x;
```
| Array | vector |
|-------|--------|
| Fixed size | Grows/shrinks |
| No built-in size info | `.size()` |
| Faster, simple | Safer (`.at(i)` checks bounds) |

*(In Python, a "list" plays this role: `lst = [1, 2, 3]`, `lst.append(4)`.)*

## 6.12 Quick Revision Box
- Index 0 … n−1; contiguous memory; same type; no bounds checking.
- Address(a[i]) = base + i × size.
- Linear search O(n); binary search O(log n) needs sorted data.
- Bubble/selection/insertion = O(n²).
- 2D: `a[row][col]`, row-major; arrays passed by address; vectors resize.

---

# 7. Functions and the Call Stack

## 7.1 The Big Idea
A **function** is a **named, reusable block of code** that performs one task. It lets you **break big problems into small pieces**, avoid repetition, and test parts separately.

### Analogy: A kitchen appliance / a specialist
A blender: you give it **inputs** (fruit), it does its job, and gives an **output** (juice). You don't need to know how it works inside, just how to use it. In programs, `sqrt(25)` works the same way.

## 7.2 Anatomy of a Function
```cpp
int add(int x, int y) {      // return type, name, parameters
    int sum = x + y;         // body
    return sum;              // return value
}

int main() {
    int r = add(3, 4);       // function CALL with arguments 3 and 4
    cout << r;               // 7
}
```
| Term | Meaning |
|------|---------|
| **Return type** | Type of the value sent back (`void` = nothing) |
| **Parameters (formal)** | Variables in the definition (`x`, `y`) |
| **Arguments (actual)** | Values passed in the call (`3`, `4`) |
| **Function prototype (declaration)** | `int add(int, int);` placed *before* `main` so the compiler knows the function exists |
| **Definition** | The actual code body |

- A function can return **only one value** (use references/pointers/structs for more).
- `return` ends the function immediately.
- `main` returns `int` (0 = success).

### Types of functions
- **Library (built-in):** `sqrt`, `pow`, `abs`, `strlen`, `rand`...
- **User-defined:** you write them.

## 7.3 Parameter Passing
### (a) Pass by Value (default): a copy is sent
```cpp
void change(int n) { n = 100; }
int main() { int a = 5; change(a); cout << a; }   // prints 5 (original unchanged)
```
*Analogy: photocopying a document and giving the copy; scribbling on the copy doesn't change your original.*

### (b) Pass by Reference (C++): the function works on the **original**
```cpp
void change(int &n) { n = 100; }
int main() { int a = 5; change(a); cout << a; }   // prints 100
```
*Analogy: handing over your actual document.*

### (c) Pass by Pointer (C style): send the address
```cpp
void change(int *p) { *p = 100; }
change(&a);                                        // a becomes 100
```
### Classic: swap function
```cpp
void swap(int &a, int &b) { int t = a; a = b; b = t; }
```
(Passing by value would **not** swap the originals.)

### (d) Arrays are passed by address (see *Lists and Arrays*)
### (e) `const` parameters
`void print(const string &s)` → efficient (no copy) and the function can't modify `s`.

## 7.4 Default Arguments and Overloading (C++)
```cpp
int power(int base, int exp = 2) { ... }   // power(5) → 5², power(5,3) → 5³
```
**Function overloading:** same name, **different parameter lists** (number/type), chosen at compile time:
```cpp
int    area(int s);              // square
int    area(int l, int w);       // rectangle
double area(double r);           // circle
```
(Differing *only* in return type is **not** allowed.)

## 7.5 Scope and Lifetime of Variables
| Kind | Where declared | Visible | Lifetime |
|------|----------------|---------|----------|
| **Local** | Inside a function/block | Only there | Created on entry, destroyed on exit |
| **Global** | Outside all functions | Everywhere (after declaration) | Whole program |
| **Static local** | `static int count = 0;` inside a function | Only in that function | **Whole program, keeps its value between calls** |
| **Parameter** | In the header | Function body | During the call |

```cpp
void counter() {
    static int c = 0;     // initialised ONCE
    c++;
    cout << c << " ";
}
// calling counter() three times prints: 1 2 3
// (without static it would print 1 1 1)
```
- A local variable **hides (shadows)** a global one of the same name.
- Different functions can reuse the same local names without conflict.
- Avoid globals when possible (hard to track and debug).

## 7.6 The Call Stack
### The Big Idea
When a function is called, the computer needs to remember: *where to come back to*, plus the function's *local variables and parameters*. It stores these in a **stack frame (activation record)** pushed onto the **call stack**. When the function returns, its frame is **popped**.

**The stack is LIFO (Last In, First Out).**
*Analogy: A stack of plates. You add a plate on top, and you remove from the top. Or: you're reading a book, someone interrupts you with a question, you bookmark, answer, and return to the book.*

### Each frame contains
- Return address (where to resume in the caller)
- Parameters
- Local variables
- Saved registers

### Example
```cpp
int square(int x) { return x * x; }
int sumSquares(int a, int b) { return square(a) + square(b); }
int main() { cout << sumSquares(2, 3); }
```
Stack growth (top at the right):
```
1. main
2. main → sumSquares(2,3)
3. main → sumSquares → square(2)     returns 4  (frame popped)
4. main → sumSquares → square(3)     returns 9  (frame popped)
5. main → sumSquares  returns 13     (popped)
6. main prints 13
```
Output: **13**.

## 7.7 Recursion
A function that **calls itself** to solve smaller versions of the same problem.

**Two essential parts:**
1. **Base case:** when to stop (no more recursion).
2. **Recursive case:** call itself with a **smaller/simpler** input, moving toward the base case.

*Analogy: Russian nesting dolls: open a doll, find a smaller one, keep going until the smallest doll (base case), then close them back up.*

### Factorial
```cpp
int fact(int n) {
    if (n <= 1) return 1;          // base case
    return n * fact(n - 1);        // recursive case
}
```
**Call stack for `fact(4)`:**
```
fact(4) → 4 * fact(3)
            fact(3) → 3 * fact(2)
                        fact(2) → 2 * fact(1)
                                    fact(1) → returns 1     ← base case
                        fact(2) = 2 * 1 = 2
            fact(3) = 3 * 2 = 6
fact(4) = 4 * 6 = 24
```
Four frames build up (winding), then unwind while returning values.

### Fibonacci
```cpp
int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}
```
`fib(5)` = 5. This version is **slow (exponential, ~2ⁿ calls)** because it recomputes the same values.

### Other recursion examples
- Sum 1..n: `sum(n) = n + sum(n−1)`, `sum(0) = 0`.
- Power: `pow(b, e) = b * pow(b, e−1)`.
- GCD: `gcd(a, b) = gcd(b, a % b)`, base: `b == 0 → a`.
- Reverse a string, binary search, Tower of Hanoi (2ⁿ − 1 moves), tree traversals.

### Stack Overflow
If the base case is missing or never reached, frames pile up until the stack memory is exhausted → **stack overflow** crash.
```cpp
int bad(int n) { return bad(n + 1); }   // infinite recursion
```

### Recursion vs Iteration
| Recursion | Iteration (loops) |
|-----------|-------------------|
| Elegant for naturally recursive problems | Usually faster, less memory |
| Uses stack space (one frame per call) | Constant extra space |
| Risk of stack overflow | No such risk |

## 7.8 Other Function Concepts
- **`inline` functions:** suggestion to substitute the body at the call site (saves call overhead).
- **Function pointers, lambdas** (advanced).
- **`main` with arguments:** `int main(int argc, char *argv[])` for command-line arguments.
- **Pure function:** same input → same output, no side effects.
- **Modular design:** one function = one job; meaningful names; keep short.

## 7.9 Quick Revision Box
- Prototype, definition, call; parameters (formal) vs arguments (actual).
- By value = copy; by reference/pointer = original changes.
- Local vs global vs static. Static keeps value between calls.
- Call stack = LIFO of frames. Recursion needs a **base case**; otherwise stack overflow.

---

# 8. Strings

## 8.1 The Big Idea
A **string** is a **sequence of characters** (text). Computers have no real "text" type at the lowest level; strings are built from characters stored one after another.

### Analogy: Beads on a thread
Each bead is a character; the thread is the string; a special **end bead (`'\0'`)** marks where the thread stops.

## 8.2 C-Style Strings (Character Arrays)
A C-string is a `char` array **ending with the null character `'\0'`**.
```cpp
char s1[] = "Hello";          // size 6 → H e l l o \0   (the \0 is added automatically)
char s2[6] = {'H','e','l','l','o','\0'};
char s3[20] = "Hi";           // rest of array filled with \0
```
```
Index:   0   1   2   3   4   5
Char:    H   e   l   l   o   \0
```
- **Always leave room for the `'\0'`.** A string of 5 letters needs an array of size **at least 6**.
- `'A'` (single quotes) = a **character**; `"A"` (double quotes) = a **string** of two chars (`'A'` and `'\0'`).
- `strlen` does **not** count `'\0'`; `sizeof` the array does.

### Input / Output
```cpp
char name[30];
cin >> name;              // reads ONE word (stops at space)
cin.getline(name, 30);    // reads a whole line including spaces
cout << name;
```
C: `scanf("%s", name);` (one word), `fgets(name, 30, stdin);` (a line; keeps the `\n`), `gets` is **dangerous** (removed).

## 8.3 Library Functions `<cstring>` / `<string.h>`
| Function | Purpose | Example |
|----------|---------|---------|
| `strlen(s)` | Length (without `\0`) | `strlen("Hello")` → 5 |
| `strcpy(dest, src)` | Copy src into dest | `strcpy(a, "Hi");` |
| `strncpy(d, s, n)` | Copy at most n chars | safer |
| `strcat(dest, src)` | Append src to end of dest | `"Hel" + "lo"` → `"Hello"` |
| `strcmp(a, b)` | Compare alphabetically | returns **0 if equal**, **< 0** if a < b, **> 0** if a > b |
| `strchr(s, c)` | Find first character | pointer or NULL |
| `strstr(s, sub)` | Find substring | pointer or NULL |
| `strupr/strlwr` | Case change (non-standard) | or use `toupper`/`tolower` |

> **You cannot use `=` or `==` for C-strings.**
> `s1 = s2` (illegal for arrays) and `s1 == s2` compares **addresses**, not content. Use `strcpy` and `strcmp(s1, s2) == 0`.

**Buffer overflow:** `strcpy` into a too-small array overwrites neighbouring memory → bugs/security holes.

## 8.4 Character Functions `<cctype>`
| Function | Checks |
|----------|--------|
| `isalpha(c)` | letter |
| `isdigit(c)` | digit |
| `isalnum(c)` | letter or digit |
| `isupper(c)`, `islower(c)` | case |
| `isspace(c)` | space, tab, newline |
| `ispunct(c)` | punctuation |
| `toupper(c)`, `tolower(c)` | convert case |

## 8.5 C++ `string` Class
Much easier and safer; resizes automatically.
```cpp
#include <string>
string a = "Hello", b = "World";
string c = a + " " + b;         // concatenation with +   → "Hello World"
c.length();  c.size();          // 11
c[0];                           // 'H'   (c.at(0) checks bounds)
a == b;  a < b;                 // comparison works with operators!
c.substr(0, 5);                 // "Hello"   (start, length)
c.find("World");                // 6  (index; string::npos if not found)
c.append("!");  c += "?";
c.insert(5, ",");  c.erase(0, 1);
c.replace(0, 5, "Howdy");
c.empty();  c.clear();
```
### Reading strings
```cpp
string s;
cin >> s;               // one word
getline(cin, s);        // whole line
```
> **Common bug:** after `cin >> n;` a leftover `'\n'` stays in the buffer; the next `getline` reads an empty line. Fix: `cin.ignore();` before `getline`.

### Conversions
- `stoi("123")` → 123, `stod("3.5")` → 3.5, `to_string(42)` → "42".
- C: `atoi`, `atof`, `sprintf`.

## 8.6 Traversing Strings
```cpp
for (int i = 0; s[i] != '\0'; i++) ...      // C-string
for (int i = 0; i < s.length(); i++) ...    // string class
for (char ch : s) ...                       // range-based
```

## 8.7 Classic String Programs
### Count vowels
```cpp
int count = 0;
for (char ch : s) {
    ch = tolower(ch);
    if (ch=='a'||ch=='e'||ch=='i'||ch=='o'||ch=='u') count++;
}
```
### Reverse a string
```cpp
int i = 0, j = s.length() - 1;
while (i < j) { swap(s[i], s[j]); i++; j--; }
```
"Hello" → "olleH".
### Palindrome check
Compare `s[i]` with `s[n−1−i]` for `i < n/2`. "madam", "level", "racecar" are palindromes.
### Count words
Count transitions from a space to a non-space (or count spaces + 1 for single-spaced text).
### Convert to uppercase
`s[i] = toupper(s[i]);` for each character (or `s[i] -= 32` for lowercase letters).
### Frequency of characters
`int freq[26] = {0}; freq[ch - 'a']++;`
### Anagram check
Two words are anagrams if their sorted letters (or frequency tables) match: "listen" ↔ "silent".

## 8.8 Tracing `strlen` and `strcpy` Idea
```cpp
int mylen(const char *s) { int n = 0; while (s[n] != '\0') n++; return n; }
void mycpy(char *d, const char *s) { int i = 0; while ((d[i] = s[i]) != '\0') i++; }
```
`mylen("Cat")` → n goes 0 → 1 → 2 → 3, then `s[3]` is `'\0'` → returns **3**.

## 8.9 Escape Sequences and Special Cases
`\n` newline, `\t` tab, `\\` backslash, `\"` quote, `\0` null. Printing a string with an embedded `\0` stops at that point.
Raw string literal (C++11): `R"(C:\path\file)"`.

## 8.10 Quick Revision Box
- C-string = `char` array ending in `'\0'` (needs size = length + 1).
- Use `strcmp`, `strcpy`, `strcat`, `strlen`; never `==`/`=` on C-strings.
- `cin >>` reads one word; `getline` reads a line.
- C++ `string`: `+`, `==`, `length()`, `substr()`, `find()`.
- `'A'` is a char; `"A"` is a string.

---

# 9. Pointers and References

## 9.1 The Big Idea
Every variable lives at a **memory address**. A **pointer** is a variable that **stores the address of another variable**, rather than a normal value.

### Analogy: House and address card
- A **variable** is a **house** with something inside (the value).
- A **pointer** is a **card with the house's address written on it**.
- Using the card to go to the house and look inside is called **dereferencing**.

## 9.2 Address-of and Dereference
| Operator | Name | Meaning |
|----------|------|---------|
| `&x` | **Address-of** | the memory address of `x` |
| `*p` | **Dereference** | the value stored at the address `p` holds |

```cpp
int x = 10;
int *p = &x;            // p holds the address of x   (int pointer)

cout << x;              // 10
cout << &x;             // address, e.g. 0x7ffd1234
cout << p;              // same address as &x
cout << *p;             // 10   (value at that address)

*p = 25;                // change x THROUGH the pointer
cout << x;              // 25
```
Memory picture:
```
 x:  [ 25 ]   address 1000
 p:  [1000]   address 2000    (p points to x)
```
- `int *p` — the `*` in a **declaration** means "p is a pointer"; `*p` in an **expression** means "the thing p points to".
- A pointer's type matters: `int*` points to an int, `double*` to a double. A pointer variable itself takes **4 or 8 bytes** (32/64-bit systems) regardless of its type.

## 9.3 Null and Uninitialised Pointers
```cpp
int *p = nullptr;          // C++11  (NULL in C): points to nothing
if (p != nullptr) cout << *p;
```
- **Uninitialised (wild) pointer:** holds a random address → using it is dangerous. Always initialise.
- **Dereferencing `nullptr`** → crash (segmentation fault).
- **Dangling pointer:** points to memory that no longer exists (freed memory or a destroyed local variable).

## 9.4 Pointer Arithmetic
`p + 1` moves by **one element** (`sizeof(type)` bytes), not one byte.
```cpp
int a[4] = {10, 20, 30, 40};
int *p = a;           // same as &a[0]
cout << *p;           // 10
cout << *(p + 2);     // 30   (same as a[2])
p++;                  // now points to a[1]
cout << *p;           // 20
```
If `p` is at address 1000, `p + 1` is **1004** (for 4-byte int).
- Allowed: pointer ± integer, pointer − pointer (same array), comparison.
- **Not allowed:** adding two pointers, multiplying/dividing pointers.

### Pointers and Arrays
- Array name = address of the first element: `a == &a[0]`.
- `a[i]` ≡ `*(a + i)`, and even `i[a]`!
- Difference: array name is a **constant** address (can't do `a++`); a pointer variable can move.
- `sizeof(a)` = whole array size; `sizeof(p)` = pointer size.

### Increment precedence puzzle
- `*p++` → use `*p`, then move pointer (post-increment binds to `p`).
- `(*p)++` → increment the **value** pointed to.
- `*++p` → move pointer first, then read.

## 9.5 Pointers and Functions
### Pass by pointer (change caller's variable)
```cpp
void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int x = 3, y = 7;
swap(&x, &y);          // x=7, y=3
```
### Returning multiple results
```cpp
void minmax(int a[], int n, int *mn, int *mx) { ... *mn = ...; *mx = ...; }
```
### Never return a pointer to a local variable
```cpp
int* bad() { int x = 5; return &x; }   // x is destroyed after return → dangling pointer!
```

## 9.6 Pointer to Pointer
```cpp
int x = 5;
int *p = &x;
int **pp = &p;         // pointer to a pointer
cout << **pp;          // 5
```
Used for dynamic 2D arrays and modifying a pointer inside a function.

## 9.7 `const` with Pointers
| Declaration | Meaning |
|-------------|---------|
| `const int *p` | Can't change the **value** via `p`; `p` can point elsewhere |
| `int * const p` | `p` itself is fixed; value can change |
| `const int * const p` | Neither can change |
*Tip: read right to left.*

## 9.8 Pointers to Structures
```cpp
struct Student { int id; double gpa; };
Student s = {1, 3.5};
Student *ps = &s;
cout << (*ps).id;     // 1
cout << ps->id;       // same, with the arrow operator (preferred)
```

## 9.9 `void*` and Function Pointers (Awareness)
- `void *p` holds any address but cannot be dereferenced without a cast (`malloc` returns `void*` in C).
- Function pointer: `int (*fp)(int, int) = add;  fp(2, 3);` (used for callbacks).

## 9.10 References (C++)
A **reference** is an **alias (second name)** for an existing variable.
```cpp
int x = 10;
int &r = x;       // r IS x (same memory)
r = 20;           // x becomes 20
cout << x;        // 20
```
*Analogy: a nickname. "Ali" and "Ali bhai" are the same person.*

### Reference vs Pointer
| Reference | Pointer |
|-----------|---------|
| Must be **initialised** when declared | Can be declared uninitialised |
| **Cannot be reseated** to another variable | Can point elsewhere later |
| **Cannot be null** | Can be `nullptr` |
| No special syntax to use (`r`) | Needs `*p` to access the value |
| Safer and simpler | More flexible (arithmetic, dynamic memory) |

Main uses: **pass by reference** (`void f(int &x)`), avoid copying big objects (`const string &s`), range-based `for (auto &x : v)`.

## 9.11 Common Pointer Bugs
| Bug | Result |
|-----|--------|
| Using an uninitialised pointer | Crash / random corruption |
| Dereferencing `nullptr` | Segmentation fault |
| Dangling pointer (after free or scope exit) | Undefined behaviour |
| Going past array end with pointer arithmetic | Memory corruption |
| `int *p, q;` (only `p` is a pointer, `q` is an `int`) | Confusion; write `int *p, *q;` |
| Confusing `p` (address) with `*p` (value) | Wrong output |

## 9.12 Tracing Example
```cpp
int a = 5, b = 10;
int *p = &a, *q = &b;
*p = *q;        // a = 10
p = q;          // p now points to b
*p = 20;        // b = 20
cout << a << " " << b << " " << *p << " " << *q;
```
Output: `10 20 20 20`.

## 9.13 Quick Revision Box
- `&x` = address; `*p` = value at address. `p + 1` moves by `sizeof(type)`.
- `a[i]` ≡ `*(a + i)`. Array name = address of first element.
- Pass by pointer/reference to modify caller's data.
- Initialise pointers (`nullptr`); never return the address of a local.
- Reference = alias, can't be null or reseated; `->` accesses struct members through a pointer.

---

# 10. Dynamic Memory

## 10.1 The Big Idea
Normally, array sizes are fixed at **compile time** (`int a[100];`). But what if you only know the size when the program **runs** (e.g., the user enters *n*)? **Dynamic memory allocation** lets a program **request memory at run time** and **return it when finished**.

### Analogy: Booking a hall
- **Stack/static memory** = a fixed seat you were assigned at the start.
- **Dynamic memory (heap)** = booking a hall for exactly the number of guests who turn up, then **returning the keys** when the function ends. If you forget to return the keys, nobody else can use the hall: a **memory leak**.

## 10.2 Memory Regions of a Running Program
```
+----------------------+  High addresses
|        Stack         |  local variables, function calls (auto managed, LIFO, fast, limited size)
|          ↓           |
|                      |
|          ↑           |
|         Heap         |  dynamic memory (you manage it: new/delete, malloc/free)
+----------------------+
|  Global / Static     |  global & static variables
+----------------------+
|   Code (Text)        |  program instructions
+----------------------+  Low addresses
```
| Stack | Heap |
|-------|------|
| Automatic allocation/deallocation | Manual allocation/deallocation |
| Fast; small (≈ 1–8 MB) | Slower; large (up to available RAM) |
| Variables die at end of scope | Lives until you free it |
| Overflow → stack overflow | Forgetting to free → leak |

## 10.3 C++: `new` and `delete`
### Single variable
```cpp
int *p = new int;         // allocate one int on the heap
*p = 42;
cout << *p;
delete p;                 // free it
p = nullptr;              // good habit
```
Initialise at allocation: `int *p = new int(42);`

### Dynamic array
```cpp
int n;
cin >> n;
int *arr = new int[n];            // array of n ints (size decided at run time)
for (int i = 0; i < n; i++) arr[i] = i * 2;
delete[] arr;                     // MUST use delete[] for arrays
arr = nullptr;
```
> **`new` ↔ `delete`**, **`new[]` ↔ `delete[]`**. Never mix.

`new` throws `bad_alloc` if memory is unavailable (`new (nothrow)` returns `nullptr`).

## 10.4 C: `malloc`, `calloc`, `realloc`, `free` (`<stdlib.h>`)
```c
int *p = (int*) malloc(5 * sizeof(int));     // 5 ints, uninitialised
if (p == NULL) { printf("Out of memory\n"); return 1; }  // ALWAYS check

int *q = (int*) calloc(5, sizeof(int));      // 5 ints, all set to 0
p = (int*) realloc(p, 10 * sizeof(int));     // resize to 10 ints (may move the block)
free(p);  free(q);                           // release
```
| Function | What it does |
|----------|--------------|
| `malloc(size)` | Allocates `size` **bytes**, **uninitialised** garbage |
| `calloc(n, size)` | Allocates `n × size` bytes, **zero-initialised** |
| `realloc(ptr, newsize)` | Resizes an existing block (contents preserved up to the smaller size) |
| `free(ptr)` | Releases the block |

- `malloc` returns `void*` (cast needed in C++, optional in C).
- Always use `sizeof`: `malloc(n * sizeof(int))`, not `malloc(n * 4)`.
- `sizeof(p)` on a pointer gives the pointer size, not the block size.

## 10.5 Dynamic 2D Array
### Array of pointers (rows can be separate allocations)
```cpp
int **m = new int*[rows];
for (int i = 0; i < rows; i++) m[i] = new int[cols];

m[1][2] = 7;

for (int i = 0; i < rows; i++) delete[] m[i];   // free each row first
delete[] m;                                      // then the array of pointers
```
Memory picture:
```
m → [ ptr0 | ptr1 | ptr2 ]
        ↓      ↓      ↓
      [row0] [row1] [row2]
```

## 10.6 Memory Problems (Very Important!)
| Problem | Cause | Consequence |
|---------|-------|-------------|
| **Memory leak** | Allocated but never freed (or pointer lost) | Memory use grows until the program/PC slows or crashes |
| **Dangling pointer** | Using a pointer after `delete`/`free` | Undefined behaviour |
| **Double free** | Freeing the same block twice | Crash / corruption |
| **Mismatched delete** | `delete` on `new[]`, or `free` on `new` | Undefined behaviour |
| **Buffer overflow** | Writing past the allocated size | Corruption / security hole |
| **Uninitialised heap memory** | `malloc`/`new int` doesn't zero | Garbage values |
| **Null dereference** | Allocation failed and not checked | Crash |

### Leak example
```cpp
void leak() {
    int *p = new int[1000];
    // function ends: p (the pointer) is destroyed, but the 1000 ints stay allocated forever!
}
```
```cpp
int *p = new int(5);
p = new int(10);     // the first block's address is LOST → leaked
```

### Safe habits
1. **Every `new` has a matching `delete`** (every `malloc` a `free`).
2. Set pointers to `nullptr` after freeing (deleting a null pointer is harmless).
3. Check `malloc`'s result for NULL.
4. Free in reverse order of allocation for nested structures.
5. Use tools like **Valgrind** / **AddressSanitizer** to detect leaks.

## 10.7 Dynamic Structures: A Linked List Node
Dynamic memory makes **growing data structures** possible.
```cpp
struct Node {
    int data;
    Node *next;
};

Node *head = new Node{10, nullptr};
head->next = new Node{20, nullptr};
head->next->next = new Node{30, nullptr};
// head → [10|•] → [20|•] → [30|null]

// Traverse
for (Node *cur = head; cur != nullptr; cur = cur->next) cout << cur->data << " ";

// Free all
while (head) { Node *tmp = head; head = head->next; delete tmp; }
```
| Array | Linked list |
|-------|-------------|
| Contiguous, fixed size | Scattered nodes linked by pointers; grows easily |
| O(1) access by index | O(n) access |
| Insert/delete in the middle costs O(n) shifting | O(1) once you have the position |
*Analogy: A train. You can add or remove carriages (nodes) anywhere by re-coupling.*

## 10.8 Resizing an Array Manually
To "grow" a dynamic array:
1. Allocate a bigger one (`new int[2*n]`).
2. Copy the old elements.
3. `delete[]` the old array.
4. Point to the new one.
(`vector` does this for you automatically; `realloc` does it in C.)

## 10.9 Modern C++ Smart Pointers (Awareness)
Automatically free memory when no longer used (RAII):
```cpp
#include <memory>
unique_ptr<int> p = make_unique<int>(5);   // single owner
shared_ptr<int> q = make_shared<int>(7);   // reference-counted
```
No manual `delete` needed. `vector` and `string` also manage their own memory.

## 10.10 Quick Revision Box
- Stack = automatic and small; heap = manual and large.
- C++: `new`/`delete`, `new[]`/`delete[]`. C: `malloc`/`calloc`/`realloc`/`free`.
- Leak = forgot to free; dangling = used after free; double free = freed twice.
- `calloc` zero-initialises; `malloc` doesn't; always check for NULL.
- Dynamic 2D array: allocate array of pointers, then each row; free in reverse.

---

# 11. File Handling

## 11.1 The Big Idea
Variables vanish when the program ends. **Files** store data **permanently on disk** so you can save results and read them later.

### Analogy: A notebook
- **Writing a file** = writing into a notebook.
- **Reading a file** = reading the notebook.
- **Opening/closing** = opening the cover and closing it when done (closing makes sure everything is saved).

## 11.2 Types of Files
| Text file | Binary file |
|-----------|-------------|
| Human-readable characters (`.txt`, `.csv`, `.c`) | Raw bytes as in memory (`.dat`, `.jpg`, `.exe`) |
| Newline translation may occur (on Windows `\n` ↔ `\r\n`) | No translation; exact bytes |
| Larger, slower for numbers | Compact, fast, not readable |
| `<<`, `>>`, `getline` | `read`, `write` / `fread`, `fwrite` |

## 11.3 File Handling in C++ (`<fstream>`)
Three stream classes:
| Class | Purpose |
|-------|---------|
| `ofstream` | **Output** file stream (writing) |
| `ifstream` | **Input** file stream (reading) |
| `fstream` | Both reading and writing |

### Writing to a file
```cpp
#include <fstream>
ofstream out("students.txt");          // creates/overwrites the file
if (!out) { cerr << "Cannot open file\n"; return 1; }

out << "Ali " << 85 << endl;
out << "Sara " << 92 << endl;
out.close();
```
### Reading from a file
```cpp
ifstream in("students.txt");
if (!in.is_open()) { cerr << "File not found\n"; return 1; }

string name; int marks;
while (in >> name >> marks) {          // loop ends at EOF or failure
    cout << name << " : " << marks << endl;
}
in.close();
```
### Reading line by line
```cpp
string line;
while (getline(in, line)) cout << line << endl;
```
### Reading character by character
```cpp
char ch;
while (in.get(ch)) cout << ch;
```

### File Opening Modes (`ios::` flags, combine with `|`)
| Mode | Meaning |
|------|---------|
| `ios::in` | Open for reading |
| `ios::out` | Open for writing (**erases** existing content by default) |
| `ios::app` | **Append**: write at the end, keep old content |
| `ios::trunc` | Truncate (delete content) if it exists |
| `ios::ate` | Go to the end on opening (can move afterwards) |
| `ios::binary` | Binary mode |

```cpp
ofstream log("log.txt", ios::app);                      // append
fstream f("data.bin", ios::in | ios::out | ios::binary);
```

### Checking the stream state
| Function | True when |
|----------|-----------|
| `is_open()` | File opened successfully |
| `eof()` | End of file reached (**after** a read attempt hit the end) |
| `fail()` | A read/format error occurred |
| `bad()` | Serious I/O error |
| `good()` | No errors |

> **Classic bug:** `while (!in.eof()) { in >> x; cout << x; }` prints the **last value twice**, because `eof` becomes true only *after* a failed read. Use **`while (in >> x)`** or `while (getline(in, line))`.

### Binary I/O
```cpp
struct Student { int id; char name[20]; double gpa; };
Student s = {1, "Ali", 3.5};

ofstream fout("stu.dat", ios::binary);
fout.write((char*)&s, sizeof(s));          // write raw bytes
fout.close();

ifstream fin("stu.dat", ios::binary);
Student t;
fin.read((char*)&t, sizeof(t));
```
(Use fixed-size `char[]`, not `std::string`, inside structs for binary files.)

### Random access (moving the file pointer)
| Function | Meaning |
|----------|---------|
| `seekg(pos)` / `seekg(offset, dir)` | Move the **get (read)** pointer |
| `seekp(...)` | Move the **put (write)** pointer |
| `tellg()` / `tellp()` | Current position |
Directions: `ios::beg`, `ios::cur`, `ios::end`.
```cpp
in.seekg(0, ios::end);
long size = in.tellg();        // file size in bytes
in.seekg(0, ios::beg);         // back to the beginning
// Jump to the 3rd record (index 2) in a binary file of Student records:
fin.seekg(2 * sizeof(Student), ios::beg);
```

## 11.4 File Handling in C (`<stdio.h>`)
A **`FILE*`** pointer represents an open file.
```c
FILE *fp = fopen("data.txt", "w");
if (fp == NULL) { printf("Error opening file\n"); return 1; }

fprintf(fp, "%s %d\n", "Ali", 85);     // like printf, but to a file
fclose(fp);

fp = fopen("data.txt", "r");
char name[30]; int marks;
while (fscanf(fp, "%s %d", name, &marks) == 2)
    printf("%s %d\n", name, marks);
fclose(fp);
```
### Modes
| Mode | Meaning | If file exists | If it doesn't |
|------|---------|----------------|---------------|
| `"r"` | Read | opens | **fails (NULL)** |
| `"w"` | Write | **erases content** | creates |
| `"a"` | Append | adds at the end | creates |
| `"r+"` | Read + write | opens, keeps content | fails |
| `"w+"` | Read + write | **erases** | creates |
| `"a+"` | Read + append | opens | creates |
Add **`b`** for binary: `"rb"`, `"wb"`, `"ab"`.

### Functions
| Function | Purpose |
|----------|---------|
| `fopen`, `fclose` | Open / close |
| `fprintf`, `fscanf` | Formatted write/read |
| `fputc`, `fgetc` | One character |
| `fputs`, `fgets` | A string / a line (`fgets(buf, size, fp)`) |
| `fwrite(ptr, size, count, fp)` | Write binary blocks |
| `fread(ptr, size, count, fp)` | Read binary blocks (returns the number of items read) |
| `feof(fp)` | End-of-file indicator |
| `fseek(fp, offset, origin)` | Move position; origin = `SEEK_SET`, `SEEK_CUR`, `SEEK_END` |
| `ftell(fp)` | Current position |
| `rewind(fp)` | Go back to the start |
| `remove(name)`, `rename(old, new)` | Delete / rename a file |
| `fflush(fp)` | Force buffered data to be written |

**Read characters until EOF:**
```c
int ch;                         // int, not char, so EOF (-1) can be detected
while ((ch = fgetc(fp)) != EOF) putchar(ch);
```
**Binary struct example:**
```c
fwrite(&s, sizeof(Student), 1, fp);
while (fread(&s, sizeof(Student), 1, fp) == 1) { ... }
```
**File size:** `fseek(fp, 0, SEEK_END); long size = ftell(fp); rewind(fp);`

## 11.5 Common File Programs
### Count lines, words, characters
```cpp
int lines = 0, words = 0, chars = 0;
string line;
while (getline(in, line)) {
    lines++;
    chars += line.length() + 1;                // +1 for newline
    stringstream ss(line); string w;
    while (ss >> w) words++;
}
```
### Copy one file to another
```cpp
ifstream src("a.txt", ios::binary);
ofstream dst("b.txt", ios::binary);
char ch;
while (src.get(ch)) dst.put(ch);
```
### Append a record, search a record, update a record
- **Append:** open with `ios::app`.
- **Search:** read each record; compare the key.
- **Update:** `seekp` to the record position and overwrite (binary files), or write to a temp file, then `remove` the old and `rename` the temp (text files).
- **Delete a record:** copy all other records to a temp file, remove the original, rename the temp.

### Sum of numbers stored in a file
```cpp
int x, sum = 0;
while (in >> x) sum += x;
```

## 11.6 Good Practices and Pitfalls
| Practice / Pitfall | Why |
|--------------------|-----|
| **Always check** the file opened (`is_open()` / `fp != NULL`) | Missing file or permission problem |
| **Always close** files (`close()` / `fclose()`) | Flushes buffers (data may be lost otherwise), frees resources |
| Opening with `"w"`/`ios::out` **erases** existing data | Use append mode to keep it |
| `while(!eof())` loop | Reads the last item twice |
| Wrong path (`"C:\\folder\\file.txt"` needs doubled backslashes, or use `/`) | `\` starts an escape sequence in strings |
| Relative path depends on the **current working directory** | File "not found" surprises |
| Mixing `>>` and `getline` | Leftover newline problem → use `ignore()` |
| Binary struct with pointers/`std::string` | Writes addresses, not data |
| Reading with `char` instead of `int` for EOF in C | `EOF` detection fails on some systems |
| Buffering | Output may not hit the disk until flush/close/exit |

**Standard streams (always open):** `stdin` (keyboard), `stdout` (screen), `stderr` (error messages) → in C++: `cin`, `cout`, `cerr`.

## 11.7 Quick Revision Box
- C++: `ofstream` (write), `ifstream` (read), `fstream` (both); modes `ios::in/out/app/binary`.
- C: `FILE*`, `fopen("r"/"w"/"a")`, `fprintf/fscanf`, `fgets/fputs`, `fread/fwrite`, `fclose`.
- `"w"` erases, `"a"` appends, `"r"` needs an existing file.
- Loop with `while (in >> x)` or `while (getline(...))`, **not** `while (!eof())`.
- `seekg/seekp/tellg` (C++), `fseek/ftell/rewind` (C) for random access.
- Always check open success and close the file.

---

# 12. Master Fact Sheet

| Topic | Key Facts |
|-------|-----------|
| Integer division | `int/int` truncates toward zero; `-7/2 = -3`; `-7%2 = -1`; `a == (a/b)*b + a%b` |
| Casting | `(double)a / b` cast **before** dividing; `int x = 3.9` → 3 |
| Overflow | `int` max = 2,147,483,647; unsigned wraps around |
| Data type sizes | char 1, short 2, int 4, long long 8, float 4, double 8 bytes |
| ASCII | `'0'` = 48, `'A'` = 65, `'a'` = 97; `'a' - 'A'` = 32 |
| Operators | `=` ≠ `==`; `x++` use then add; `++x` add then use; `&&`/`\|\|` short-circuit |
| Precedence | `()` > unary > `* / %` > `+ -` > `< >` > `== !=` > `&&` > `\|\|` > `?:` > `=` |
| if / switch | else pairs with nearest if; switch needs `break` (fall-through) |
| Loops | `for` (counted), `while` (0+ times), `do-while` (≥ 1); `break` leaves, `continue` skips |
| Loop counts | `i=0; i<n` → n times; `i=0; i<=n` → n+1 times; `i*=2` → log₂n times |
| Arrays | Index 0…n−1; address = base + i×size; no bounds check; passed by address |
| Searching | Linear O(n); binary O(log n), needs sorted input |
| Sorting | Bubble, selection, insertion: O(n²) |
| Functions | By value (copy) vs by reference/pointer (original); static keeps value |
| Call stack | LIFO frames; recursion needs a base case; infinite recursion → stack overflow |
| Strings | C-string ends in `'\0'`; `strcmp == 0` means equal; use `getline` for lines |
| Pointers | `&` address, `*` dereference; `p+1` moves `sizeof(type)`; `a[i]` ≡ `*(a+i)` |
| References | Alias; can't be null or reseated; must be initialised |
| Dynamic memory | `new`/`delete`, `new[]`/`delete[]`; `malloc`/`free`; leak, dangling, double free |
| File handling | `ofstream`/`ifstream`/`fstream`; `"w"` erases, `"a"` appends; check open; close; `while(in >> x)` |
