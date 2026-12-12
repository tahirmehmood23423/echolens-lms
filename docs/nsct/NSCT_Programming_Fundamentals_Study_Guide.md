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

Most wrong programs are not wrong because of C++ syntax. They are wrong because the plan was wrong: a variable started at the wrong value, a loop ran one time too many, or a case (like a negative number or an empty list) was never thought about. If you can **plan** and **trace** an algorithm on paper, you can answer most NSCT questions on this topic without running anything.

### Analogy: A recipe
A recipe lists the **ingredients (input)**, the **ordered steps (algorithm)**, and the **dish (output)**. A computer follows your recipe exactly, with no common sense, so every step must be precise.

A human cook reading "add some salt" makes a sensible guess. A computer cannot guess. "Add some salt" is not a valid algorithm step; "add 5 grams of salt" is.

> **How to study this chapter:** for every algorithm below, pick a small input, draw a trace table, and fill it in by hand before you read the answer. Tracing is the skill the test measures.

## 2.2 What is an Algorithm?
A finite, ordered set of **clear, unambiguous steps** that solves a problem.

### Properties of a good algorithm
1. **Input:** zero or more inputs.
2. **Output:** at least one result.
3. **Definiteness:** every step is clear.
4. **Finiteness:** it **ends** after a finite number of steps.
5. **Effectiveness:** every step is simple enough to be carried out.
6. **Correctness** and **efficiency**.

### Why does each property matter?
| Property | What breaks without it | Example of a bad "algorithm" |
|----------|------------------------|------------------------------|
| Input | Nothing; an algorithm may need no input | "Print the first 10 even numbers" needs **zero** inputs and is fine |
| Output | Nobody gets an answer, so nothing was solved | A loop that computes a total but never prints or returns it |
| Definiteness | Two people (or computers) would do different things | "Pick a large number", "add a few marks" |
| Finiteness | The steps never stop, so there is never an answer | `i = 1; while i > 0: i = i + 1` |
| Effectiveness | A step cannot actually be done | "Write down every digit of π", "find the largest integer" |
| Correctness | It ends, but with the wrong answer | Factorial that starts `fact = 0` |
| Efficiency | Correct, but too slow to be useful | Trying all 25! routes for 25 shops |

**Note:** a program that runs forever on purpose (an operating system, a web server) is a *process*, not an algorithm in this strict sense. An algorithm must finish for every valid input.

## 2.3 Problem-Solving Steps
1. **Understand** the problem (what is given? what is required? any constraints?).
2. **Plan**: break into smaller parts (*divide and conquer / top-down design*).
3. **Design the algorithm** (pseudocode/flowchart).
4. **Write the code.**
5. **Test and debug** (use sample inputs, edge cases).
6. **Document and maintain.**

### Why this order?
Fixing a mistake in the plan costs a minute with a pencil. Fixing the same mistake after 200 lines of code costs an hour. So you think first and type last.

### Worked example: the electricity bill
*Problem:* "A unit costs Rs 20 for the first 100 units and Rs 30 for every unit above 100. Print the bill."

1. **Understand.** Given: units used (a whole number, 0 or more). Required: the bill in rupees. Constraint: two price slabs, the boundary is 100.
2. **Plan.** Two cases: units ≤ 100, and units > 100.
3. **Design.**
   ```
   READ units
   IF units <= 100 THEN
       bill = units * 20
   ELSE
       bill = 100 * 20 + (units - 100) * 30
   END IF
   PRINT bill
   ```
4. **Code** it in C++.
5. **Test** with a typical value (50 → 1000), the boundary (100 → 2000), just above it (101 → 2030) and the edge case 0 → 0.
6. **Document**: write a comment explaining the two slabs.

### The IPO model
**Input → Process → Output.** Example: Area of a rectangle: Input (length, width) → Process (area = length × width) → Output (area).

More IPO examples:
| Problem | Input | Process | Output |
|---------|-------|---------|--------|
| Average of 3 marks | m1, m2, m3 | avg = (m1 + m2 + m3) / 3.0 | avg |
| Celsius to Fahrenheit | c | f = c × 9 / 5 + 32 | f |
| Is a year a leap year? | year | (divisible by 4 and not by 100) or divisible by 400 | yes / no |
| Seconds to minutes | s | m = s / 60, r = s % 60 | m, r |

### Top-down design (divide and conquer)
Break a big task into smaller tasks, and those into even smaller ones, until each piece is easy. "Make a result card" → read marks, compute total, compute percentage, decide grade, print card. Each piece later becomes a function.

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
Pseudocode has no fixed syntax. The compiler never sees it. Its job is to let you plan the **logic** without worrying about semicolons and brackets.

**Trace it for a = 5, b = 9, c = 2:** is 5 > 9 AND 5 > 2? No (the first part is false). Is 9 > 2? Yes, so largest = 9. Output **9**.

**Watch out for ties:** with a = 7, b = 7, c = 3, the first test `7 > 7` is false, then `b > c` is true, so largest = 7 (b). The answer is still right. But if the first test were written `a > b OR a > c`, then a = 3, b = 9, c = 1 would wrongly give 3, because 3 > 1 makes the OR true.

### (b) Flowchart symbols
| Symbol | Shape | Meaning |
|--------|-------|---------|
| Start/End | Oval (terminator) | Begin/finish |
| Input/Output | Parallelogram | Read/print |
| Process | Rectangle | Calculation/assignment |
| Decision | Diamond | Yes/No condition |
| Flow lines | Arrows | Direction of flow |
| Connector | Small circle | Join parts |

**Memory trick:** a diamond has two (or more) ways out, just like a decision has a Yes and a No. A parallelogram "leans", like data sliding in and out.

A loop in a flowchart is simply a **diamond whose arrow goes back up** to an earlier box.

### (c) Trace table
A table that tracks variable values step by step (your "debugger on paper").

**How to build one:**
1. Make one column for each variable (and one for the condition if there is a loop).
2. Write the starting values in the first row.
3. Each time a variable changes, write the new value in a new row.
4. Stop when the loop condition becomes false; the last row holds the answer.

**Worked example:** what does this print?
```cpp
int x = 1, count = 0;
while (x < 50) {
    x = x * 3;
    count++;
}
cout << x << " " << count;
```
| x < 50? | x | count |
|---------|---|-------|
| (start) | 1 | 0 |
| 1 < 50 yes | 3 | 1 |
| 3 < 50 yes | 9 | 2 |
| 9 < 50 yes | 27 | 3 |
| 27 < 50 yes | 81 | 4 |
| 81 < 50 no → stop | | |

Output: **81 4**. Notice that x ends *above* 50: the test is checked only at the top of the loop.

## 2.5 Basic Control Structures (Building Blocks of All Algorithms)
Every algorithm uses just three:
1. **Sequence:** steps one after another.
2. **Selection:** choose a path (`if`, `switch`).
3. **Iteration:** repeat (`for`, `while`).

### Why only three?
It has been proved (the *structured program theorem*, Böhm and Jacopini, 1966) that any algorithm can be written with only sequence, selection and iteration. Functions, recursion and `switch` are convenient ways of packaging these three.

| Structure | Flowchart look | C++ example |
|-----------|----------------|-------------|
| Sequence | Boxes in a straight line | `a = 5; b = a * 2;` |
| Selection | A diamond splitting into two paths that join again | `if (m >= 50) pass++; else fail++;` |
| Iteration | A diamond with an arrow going back up | `while (n > 0) n /= 10;` |

### Order matters in a sequence
```cpp
int a = 2, b = 3;
a = a + b;   // a = 5
b = a * 2;   // b = 10 (uses the NEW a)
```
Swap the two lines and you get b = 4, a = 6. A computer never "knows what you meant"; it uses the value a variable has **right now**.

## 2.6 Classic Algorithms (Learn These!)
### (1) Swap two numbers using a temp variable
*Analogy: swapping the water in two glasses needs a third empty glass.*
```cpp
int temp = a;  a = b;  b = temp;
```
**Trace for a = 4, b = 7:**
| Step | a | b | temp |
|------|---|---|------|
| start | 4 | 7 | – |
| temp = a | 4 | 7 | 4 |
| a = b | 7 | 7 | 4 |
| b = temp | 7 | 4 | 4 |

**Why the temp is needed:** `a = b; b = a;` gives a = 7, b = 7, because the first line destroys the old value of a before it is saved.

**Swap without a temp (arithmetic trick):** `a = a + b; b = a - b; a = a - b;`. For a = 4, b = 7: a = 11, b = 11 − 7 = 4, a = 11 − 4 = 7. It works, but it can overflow for very large values, so the temp method is preferred. (C++ also has `std::swap(a, b)`; Python can write `a, b = b, a`.)

### (2) Largest of three numbers (see pseudocode above)
A second method that scales to any number of values: assume the **first** value is the largest, then compare with each of the rest.
```cpp
int largest = a;
if (b > largest) largest = b;
if (c > largest) largest = c;
```
**Why start with the first value and not 0?** If every value is negative (−5, −2, −9), starting at 0 gives 0, which is not even in the list. Starting with the first element always works.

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

**Why start at 1?** 1 is the "do nothing" value for multiplication (the identity). Starting a product at 0 makes every result 0. Starting a *sum* at 0 is correct, because 0 is the identity for addition.

**Edge case:** 0! = 1. The loop `FOR i = 1 TO 0` runs zero times, so fact stays 1, which is right.

**Overflow:** factorials grow very fast. 12! = 479,001,600 fits in a 32-bit `int`, but 13! = 6,227,020,800 does not. Use `long long` (fits up to 20!).

### (4) Sum of digits
n = 1234 → repeat: take `n % 10`, add to sum, `n = n / 10` until n = 0 → 4 + 3 + 2 + 1 = **10**.
```cpp
int n = 1234, sum = 0;
while (n > 0) {
    sum += n % 10;   // last digit
    n /= 10;         // drop the last digit
}
```
| n | n % 10 | sum |
|---|--------|-----|
| 1234 | 4 | 4 |
| 123 | 3 | 7 |
| 12 | 2 | 9 |
| 1 | 1 | **10** |
| 0 → stop | | |

**Variations with the same skeleton:**
- **Count digits:** replace `sum += n % 10` with `count++`. (Careful: for n = 0 the loop never runs, so it says 0 digits. Handle 0 separately.)
- **Product of digits:** start `prod = 1` and use `prod *= n % 10`.
- **Count even digits:** `if ((n % 10) % 2 == 0) count++;`

### (5) Reverse a number
n = 1234: `rev = rev*10 + n%10`
| n | digit | rev |
|---|-------|-----|
| 1234 | 4 | 4 |
| 123 | 3 | 43 |
| 12 | 2 | 432 |
| 1 | 1 | **4321** |

**Why `rev * 10`?** Multiplying by 10 shifts every digit one place left and makes room for the new digit at the end. 43 × 10 = 430, then + 2 = 432.

**Palindrome check:** a number is a palindrome if it equals its reverse. Save the original first (`int orig = n;`), because the loop destroys n. 1221 → reverse 1221 → palindrome. 1230 → reverse 321 → not a palindrome (trailing zeros disappear).

### (6) Check prime
A number n > 1 is prime if **no number from 2 to √n divides it**.
```
isPrime = true
FOR i = 2 TO sqrt(n)
    IF n % i == 0 THEN isPrime = false, STOP
```
(e.g., 29: check 2,3,4,5 → none divides → prime.)

**Why only up to √n?** If n = a × b and both a and b were larger than √n, then a × b would be larger than n. So at least one factor is ≤ √n. If no number up to √n divides n, nothing larger can either.

In C++ the loop is usually written `for (int i = 2; i * i <= n; i++)`, which avoids floating-point `sqrt`.

**Edge cases:** 1 is **not** prime (it has only one divisor). 2 is the only even prime. For n = 2 or 3 the loop does not run at all, so isPrime stays true, which is correct. For n = 1 you must add a separate check, or the algorithm wrongly says "prime".

**Trace for n = 91:** 91 % 2 = 1, 91 % 3 = 1, 91 % 4 = 3, 91 % 5 = 1, 91 % 6 = 1, 91 % 7 = 0 → not prime (91 = 7 × 13). Many students wrongly think 91 is prime.

### (7) GCD by Euclid's algorithm
Repeat: `gcd(a, b) = gcd(b, a % b)` until b = 0.
**gcd(48, 18):** 48 % 18 = 12 → gcd(18, 12) → 18 % 12 = 6 → gcd(12, 6) → 12 % 6 = 0 → **6**.

```cpp
while (b != 0) {
    int t = a % b;
    a = b;
    b = t;
}
// answer is a
```
**Why does it work?** Any number that divides both a and b also divides a − b, a − 2b, ... and so it divides the remainder a % b. So the pair (b, a % b) has exactly the same common divisors as (a, b), but the numbers are smaller. When the remainder reaches 0, the other number is the GCD.

**What if a < b?** gcd(18, 48): 18 % 48 = 18, so the next pair is (48, 18). The first step simply swaps them. No special code is needed.

**LCM from GCD:** lcm(a, b) = a × b / gcd(a, b). lcm(12, 18) = 216 / 6 = 36. (Write it as `a / gcd * b` to reduce the risk of overflow.)

### (8) Fibonacci: 0, 1, 1, 2, 3, 5, 8, 13...
Each term = sum of the previous two.
```cpp
int a = 0, b = 1;
for (int i = 0; i < n; i++) {
    cout << a << " ";
    int next = a + b;
    a = b;
    b = next;
}
```
**Trace for n = 6:**
| i | printed a | next | new a | new b |
|---|-----------|------|-------|-------|
| 0 | 0 | 1 | 1 | 1 |
| 1 | 1 | 2 | 1 | 2 |
| 2 | 1 | 3 | 2 | 3 |
| 3 | 2 | 5 | 3 | 5 |
| 4 | 3 | 8 | 5 | 8 |
| 5 | 5 | 13 | 8 | 13 |

Output: `0 1 1 2 3 5`. The `next` variable plays the same role as `temp` in the swap: without it, updating `a` first would lose the old value.

### (9) Linear search, Binary search, Bubble sort: see *Lists and Arrays*.
Quick reminder of the counting facts used in exam questions:
- **Linear search** on n items: worst case n comparisons (the item is last or missing).
- **Binary search** on n sorted items: worst case about log₂ n + 1 comparisons (1,000 items → about 10; 1,000,000 → about 20). It **only works on sorted data**.

### More patterns worth knowing
| Task | Key idea | Starting value |
|------|----------|----------------|
| Sum of 1..n | loop adding i, or the formula n(n+1)/2 | sum = 0 |
| Count items that pass a test | `if (test) count++;` | count = 0 |
| Minimum of a list | start with the first item; replace when smaller | min = first item |
| Power xⁿ | multiply x into the result n times | result = 1 |
| Even/odd | `n % 2 == 0` | – |
| Leap year | `(y % 4 == 0 && y % 100 != 0) || y % 400 == 0` | – |

The formula n(n+1)/2 is O(1), while the loop is O(n): two correct algorithms with very different efficiency.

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

### Why does the growth rate matter more than the exact count?
Big-O ignores constants and small terms, because for large n the fastest-growing part dominates. 3n² + 5n + 100 is O(n²): at n = 1,000 the 3n² part is 3,000,000, while 5n + 100 is only 5,100.

### How work grows (approximate operation counts)
| n | log₂ n | n | n log₂ n | n² |
|---|--------|---|----------|----|
| 10 | ≈ 3 | 10 | ≈ 33 | 100 |
| 1,000 | ≈ 10 | 1,000 | ≈ 10,000 | 1,000,000 |
| 1,000,000 | ≈ 20 | 1,000,000 | ≈ 20,000,000 | 10¹² |

A typical computer does roughly 10⁸ simple operations per second. So n² for n = 1,000,000 (10¹² steps) takes hours, while n log n takes a fraction of a second.

### Counting loop steps (worked examples)
```cpp
for (int i = 0; i < n; i++)        // runs n times      → O(n)
    sum += i;

for (int i = 0; i < n; i++)        // n times
    for (int j = 0; j < n; j++)    //   × n times        → O(n²)
        count++;

for (int i = 1; i < n; i *= 2)     // i = 1, 2, 4, 8 ... → O(log n)
    count++;

for (int i = 0; i < n; i++) a++;   // n
for (int j = 0; j < n; j++) b++;   // + n = 2n           → O(n), not O(n²)
```
- **Doubling rule of thumb:** if n doubles, an O(n) algorithm takes about 2× as long, O(n²) about 4×, and O(log n) only one more step.
- **Inner loop that depends on i:** `for i in 0..n-1, for j in 0..i-1` runs 0 + 1 + ... + (n − 1) = n(n − 1)/2 times, which is still O(n²).
- **Halving loop count:** for n = 64, `while (n > 0) n /= 2;` runs 7 times (64, 32, 16, 8, 4, 2, 1).

## 2.8 Types of Errors
| Error | When detected | Example |
|-------|---------------|---------|
| **Syntax error** | Compile time | Missing `;`, misspelt keyword |
| **Runtime error** | While running | Division by zero, invalid memory access |
| **Logical error** | Never reported! Output is wrong | Using `+` instead of `*`, wrong condition |
| **Linker error** | Linking | Undefined function |

**Debugging techniques:** trace by hand, print intermediate values, test edge cases (0, 1, negative, maximum), use a debugger with breakpoints.

### Why are logical errors the most dangerous?
The compiler checks **grammar**, not **meaning**. `area = length + width;` is perfectly valid C++, so it compiles and runs, and it prints a wrong answer with no warning. Only testing against known answers finds it.

### Spot the error type
| Code / situation | Error type | Reason |
|------------------|------------|--------|
| `cout << "Hi"` (no `;`) | Syntax | Breaks the grammar; the compiler stops |
| `int x = "five";` | Compile-time (type) | Wrong type; the compiler rejects it |
| `cout << a / b;` with b = 0 at run time | Runtime | Only fails when that value appears |
| `if (marks > 50)` when 50 should pass | Logical | Runs fine, but 50 is wrongly failed |
| `int f(int);` declared, called, never defined | Linker | "undefined reference to `f`" |
| `for (i = 0; i <= n; i++)` reading `a[n]` | Runtime / logical (off-by-one) | Reads past the end of the array |

### Choosing good test cases
- **Typical** values (a normal input).
- **Boundary** values: exactly at a limit and one on each side (49, 50, 51 for a pass mark of 50).
- **Edge cases:** 0, 1, negative numbers, an empty list, the largest allowed value.
- **Invalid** input: letters where a number is expected.

A test that passes does not prove a program correct; it only shows it works for that input. Good tests are chosen to *break* the program.

## 2.9 Programming Paradigms (Awareness)
- **Procedural:** program is a set of functions (C).
- **Object-oriented:** objects with data + methods (C++, Java).
- **Functional, Event-driven**, etc.

| Paradigm | Main idea | Example |
|----------|-----------|---------|
| Procedural | A sequence of steps grouped into functions that act on data | C program with `readMarks()`, `computeGrade()` |
| Object-oriented | Bundle data and the functions that use it into objects | A `Student` class with `name`, `marks`, `getGrade()` |
| Functional | Build results by applying functions; avoid changing variables | Python `map`, `filter`; Haskell |
| Event-driven | Code runs in response to events | A button-click handler in a GUI or web page |

C++ supports more than one paradigm: you can write it in a procedural style or an object-oriented style.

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

**Why "stored program" was a big idea:** early machines were re-programmed by rewiring them. Storing the program in memory, like data, means you change the program just by loading a different file.

**Volatile** means RAM loses its contents when the power goes off. That is why you save files to a disk (non-volatile storage).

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

### Why does the linker report "undefined reference"?
The compiler works on **one file at a time**. When it sees a call to `foo()` and a declaration (prototype) `int foo();`, it trusts that the body exists somewhere else and leaves a "hole" to be filled. The linker then joins all the object files. If no file contains the body of `foo`, the hole cannot be filled, and only the linker can notice that.

**A visible difference between compiled and interpreted code:** in Python, a line with a mistake that is never reached may never be reported, because each line is checked when it runs. In C++, the compiler rejects a syntax error anywhere in the file, even in code that would never run.

**Exam tips**
- "Instructions and data in the same memory" → **Von Neumann**.
- "undefined reference" → **linker** error, not compiler.
- The **PC** holds the address of the **next** instruction.

## 2.11 Common Mistakes to Avoid
1. **Wrong starting value:** a product (factorial, power) must start at 1; a sum or count at 0; a max or min at the first item, not 0.
2. **Swapping without a temp:** `a = b; b = a;` makes both equal.
3. **Off-by-one loops:** `i < n` runs n times from 0; `i <= n` runs n + 1 times. Check the first and last pass.
4. **Forgetting edge cases:** 1 is not prime; 0 has one digit; an empty list has no maximum.
5. **Destroying the input:** reversing or digit-summing changes n; copy it first if you need the original (for a palindrome check).
6. **Testing only typical values:** test the boundary (49, 50, 51) and edge cases too.
7. **Calling a logical error a syntax error:** if it compiles and runs but gives the wrong answer, it is logical.
8. **Calling "undefined reference" a compiler error:** it is a linker error.
9. **Thinking two loops one after another are O(n²):** they are O(n) + O(n) = O(n). Only **nested** loops multiply.
10. **Using binary search on unsorted data:** it gives wrong answers; the data must be sorted.

## 2.12 Check Yourself (answers below)
1. Which property of an algorithm does this break: "Keep adding 1 to x until x is negative", starting with x = 1 (pretend numbers never overflow)?
2. Trace Euclid's algorithm for gcd(56, 21).
3. What is `rev` after reversing n = 905 with `rev = rev*10 + n%10`?
4. How many times does `for (int i = 1; i <= 100; i *= 3)` run?
5. A program compiles and runs, but prints 0 for every factorial. What kind of error is this, and what is the likely cause?
6. Which flowchart symbol shows "READ marks"?

**Answers:**

1. **Finiteness**: x only grows, so the steps never end.
2. 56 % 21 = 14 → (21, 14); 21 % 14 = 7 → (14, 7); 14 % 7 = 0 → **7**.
3. **509** (5, then 50 + 0 = 50, then 500 + 9 = 509).
4. **5** times (i = 1, 3, 9, 27, 81; next 243 > 100).
5. A **logical** error; the product probably starts at 0 instead of 1.
6. The **parallelogram** (input/output).

## 2.13 Quick Revision Box
- Algorithm = finite, clear, ordered steps. IPO model.
- Six properties: input (0 or more), output (1 or more), definiteness, finiteness, effectiveness, correctness and efficiency.
- Steps: understand → plan → design → code → test → document.
- Pseudocode, flowchart (oval, parallelogram, rectangle, diamond), trace table.
- Three structures: sequence, selection, iteration.
- Know: swap, largest, factorial, digit sum, reverse, prime, GCD, Fibonacci.
- Starting values: sum/count = 0, product = 1, max/min = first item.
- Prime: test divisors 2..√n; 1 is not prime. GCD: gcd(a, b) = gcd(b, a % b) until b = 0.
- Efficiency: O(1) < O(log n) < O(n) < O(n log n) < O(n²). Nested loops multiply; loops in sequence add.
- Errors: syntax (compile), runtime, logical, linker ("undefined reference").
- Von Neumann: program and data share one memory; PC holds the next instruction's address.

---

# 3. Data Types and Operators

## 3.1 The Big Idea
A **variable** is a **named box in memory** that holds a value. Its **data type** tells the computer **how big the box is** and **what kind of thing** goes inside.

Every value in a program has a type, and the type decides three things:
1. **How many bytes** the value uses in memory.
2. **Which values** it can hold (its range, and whether decimals are allowed).
3. **Which rules** apply when you use it with an operator (`+`, `/`, `&&`, `<<` ...).

**Operators** are the verbs of a program: they combine values to make new values. When one line has many operators, **precedence** and **associativity** decide which one runs first. Most NSCT questions on this topic are really asking: "Can you work out, in the right order, what each operator does to each type?"

### Analogy: Containers in a kitchen
A small spice jar (char), a cup (int), a big jug (double). Putting a litre of water in a spice jar overflows; each container fits a particular kind of content.

> **How to study this chapter:** for every code box, cover the comment, write the answer on paper, then check. For long expressions, add brackets yourself in precedence order before you calculate anything.

## 3.2 Variables and Constants
```cpp
int age = 20;             // declaration + initialisation
double gpa;               // declaration only (holds garbage until assigned!)
gpa = 3.75;               // assignment
const double PI = 3.14159;  // constant: cannot be changed
#define MAX 100           // preprocessor constant (C style)
```

### Why does an uninitialised variable hold "garbage"?
Declaring `double gpa;` inside a function only **reserves** a box. The computer does not clean the box first, so it still contains whatever bits the last user of that memory left behind. Reading it gives an unpredictable value (in C++ reading it is **undefined behaviour**). Always give a variable a value before you use it.

*Analogy: renting a locker without emptying it. You might find someone else's old shoes inside.*

### Why use `const`?
A `const` variable is checked by the **compiler**. If any line tries to change it, the program does not compile:
```cpp
const int MAX_STUDENTS = 40;
MAX_STUDENTS = 45;        // compile error: assignment of read-only variable
```
This catches mistakes early and makes the meaning of a number clear (`MAX_STUDENTS` says more than `40`).

`#define MAX 100` is different: before compiling, the **preprocessor** simply replaces the text `MAX` with `100` everywhere. It has no type and no checks. This text replacement can surprise you (see 3.6, "Macro trap").

### Identifier (name) rules
- Letters, digits, underscore; **cannot start with a digit**; no spaces or special symbols; **case-sensitive** (`Age` ≠ `age`); cannot be a **keyword** (`int`, `if`, `while`...).
- Good style: meaningful names (`totalMarks`, not `x1`).

| Name | Valid? | Reason |
|------|--------|--------|
| `totalMarks` | ✔ | letters only |
| `_count2` | ✔ | may start with underscore; digits allowed after the first character |
| `2ndPlace` | ✘ | starts with a digit |
| `total-marks` | ✘ | `-` is the minus operator, not part of a name |
| `my name` | ✘ | contains a space |
| `float` | ✘ | keyword |
| `Float` | ✔ | case-sensitive, so it is not the keyword `float` (but a poor name) |

Because names are case-sensitive, `int Total = 5; int total = 3;` creates **two different** variables, and `Total - total` is `2`.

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

`long` is 4 bytes on 64-bit Windows but 8 bytes on 64-bit Linux, which is why the table says "4 or 8". When you need 64 bits everywhere, use `long long`.

### Why are the ranges these numbers?
*n* bits give **2ⁿ different patterns**. An unsigned type uses all of them for 0, 1, 2, ... so its largest value is 2ⁿ − 1. A signed type gives half the patterns to negative numbers and half to zero and the positives. Zero takes one of the "non-negative" patterns, so the negative side has **one more** value than the positive side.

**Worked example: an 8-bit type**
| | Formula | Result |
|--|---------|--------|
| Number of patterns | 2⁸ | 256 |
| Unsigned range | 0 to 2⁸ − 1 | 0 to 255 |
| Signed range | −2⁷ to 2⁷ − 1 | −128 to 127 |

**Worked example: a 12-bit signed type:** −2¹¹ to 2¹¹ − 1 = **−2048 to 2047**.

### Choosing a type
| Data | Good type | Why |
|------|-----------|-----|
| Number of students in a class | `int` | whole number, small |
| A letter grade such as `'B'` | `char` | one character |
| CGPA such as 3.47 | `double` | has a decimal part |
| Pass / fail flag | `bool` | only two values |
| Temperature in whole degrees, −40 to 125 | `signed char` (or simply `int`) | fits in −128 to 127; `unsigned char` cannot hold −40 |
| Distance between stars in metres | `double` | huge, approximate value |
| Bank account number with 16 digits | `long long` | more than 10 digits does not fit in `int` |

Numeric literals have types too: `25` is `int`, `25LL` is `long long`, `3.14` is `double`, `3.14f` is `float`, `'A'` is `char`. A literal that starts with `0` is **octal** (`010` is 8) and one that starts with `0x` is **hexadecimal** (`0x10` is 16).

### Floating-point accuracy
Decimals are stored in binary approximately: `0.1 + 0.2` is **not exactly** `0.3`.
- Never compare doubles with `==`; use `fabs(a - b) < 1e-9`.

**Why?** In binary, 0.1 is a never-ending fraction (like 1/3 = 0.3333... in decimal). The computer must cut it off, so a tiny error remains.
```cpp
double a = 0.1 + 0.2;
cout << (a == 0.3);                  // 0  (a is 0.30000000000000004)
cout << (fabs(a - 0.3) < 1e-9);      // 1  (close enough counts as equal)
```
A `float` keeps only about 7 significant digits. It stores whole numbers exactly only up to 2²⁴ = 16,777,216. So `float f = 16777217;` actually stores `16777216`. For money, store whole paisa in an integer type instead of rupees in a `double`.

### Characters and ASCII
`char` stores a number (ASCII code). `'A'`=65 … `'Z'`=90, `'a'`=97 … `'z'`=122, `'0'`=48 … `'9'`=57, space = 32.
**Escape sequences:** `\n` newline, `\t` tab, `\\` backslash, `\"` double quote, `\'` single quote, `\0` null character.

Useful facts that follow from the codes:
- Lowercase and uppercase differ by **32**: `'a' - 'A'` = 97 − 65 = 32.
- Letters are in order, so `c >= 'a' && c <= 'z'` tests for a lowercase letter.
- An escape sequence is written with two characters but is **one** character in memory: `strlen("ab\\n\t")` is 5 (`a`, `b`, `\`, `n`, tab).

```cpp
cout << "He said \"Hi\"\n";     // He said "Hi"
cout << "C:\\temp";             // C:\temp
```

### Number representation (short)
Integers are stored in **binary**; negative numbers use **two's complement** (invert bits and add 1). Example (8-bit): +5 = `00000101`; −5 = `11111011`.

**Worked example: −20 in 8-bit two's complement**
| Step | Bits |
|------|------|
| +20 in binary | `00010100` |
| Invert every bit | `11101011` |
| Add 1 | `11101100` → this is −20 |

Check: `00010100 + 11101100` = `1 00000000`. The ninth bit falls off, leaving 0, so the two really are opposites. **Why two's complement?** The CPU can use the same adding circuit for positive and negative numbers, and there is only one zero.

It also explains `~x` (bitwise NOT): inverting the bits of x without adding 1 gives −x − 1. So `~5` is **−6**.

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

### Why does `scanf` need `&`?
`scanf` must **change** your variable, so it needs to know **where** the variable lives. `&n` passes its address. Writing `scanf("%d", n)` passes the (garbage) value instead, and `scanf` writes to a random address: undefined behaviour, usually a crash. `printf` only reads values, so it takes `n` without `&`.

*Analogy: to deliver a parcel to your house, the courier needs your address (`&n`), not a photo of your house (`n`).*

### How `cin >>` reads: a trace
`cin >>` skips leading spaces, then reads characters **only while they fit the variable's type**, and stops at the first one that does not fit (or at whitespace).
```cpp
string name;
cin >> name;            // user types: Ali Khan
cout << name;           // Ali   (stops at the space; "Khan" waits in the input)
```
```cpp
int a; double b;
cin >> a >> b;          // user types: 3.75 2
cout << a << " " << b;  // 3 0.75
```
| Step | Input left | Action |
|------|-----------|--------|
| `cin >> a` | `3.75 2` | reads `3`; stops at `.` because `.` cannot be part of an int. a = 3 |
| `cin >> b` | `.75 2` | reads `.75` as a double. b = 0.75 |
| (unused) | ` 2` | stays in the input |

### Formatting output
`printf` **rounds** to the number of decimals you ask for:
```c
printf("%.2f", 2.678);      /* 2.68 (rounded, not cut to 2.67) */
printf("%c %d", 66, 'B');   /* B 66: the same number shown two ways */
```
In C++, `setprecision(n)` alone means **n significant digits**; after `fixed` it means **n digits after the decimal point**:
```cpp
double x = 12.3456;
cout << setprecision(3) << x;            // 12.3     (3 significant digits)
cout << fixed << setprecision(3) << x;   // 12.346   (3 decimals)
cout << setfill('*') << setw(5) << 42;   // ***42    (width 5, padded on the left)
cout << boolalpha << (4 > 9);            // false    (instead of 0)
cout << hex << 255;                      // ff
```
Most manipulators are **sticky**: `fixed`, `setprecision`, `hex` and `boolalpha` stay on for every later output until changed. `setw` is the exception: it applies to the next item only.

## 3.5 Operators
### (a) Arithmetic
`+  -  *  /  %` (modulus). Unary minus `-x`.

(Integer division, `%` with negatives and type conversion are covered in Chapter 1.)

### (b) Assignment and Compound Assignment
`=`, `+=`, `-=`, `*=`, `/=`, `%=`
`x += 5;` means `x = x + 5;`

**Trap:** the whole right side is worked out first. `x *= 2 + 3;` means `x = x * (2 + 3)`, not `x = x * 2 + 3`.
```cpp
int x = 4;
x *= 2 + 3;    // x = 4 * 5 = 20
```
Assignment is itself an expression whose value is the value stored. That is why `a = b = 5` works, and why `if (x = 0)` is legal (and wrong).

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

**Worked example: decrement**
```cpp
int x = 10;
int y = x--;     // y gets the OLD value
int z = --x;     // x changes first, z gets the NEW value
cout << x << " " << y << " " << z;   // 8 10 8
```
| Line | x | y | z |
|------|---|---|---|
| `int x = 10;` | 10 | – | – |
| `int y = x--;` | 9 | 10 | – |
| `int z = --x;` | 8 | 10 | 8 |

**Worked example: post-increment in a loop**
```cpp
int i = 0, s = 0;
while (i < 3)
    s += i++;       // adds the old i, then increases i
cout << s << " " << i;   // 3 3
```
| Pass | i before | added to s | s | i after |
|------|----------|-----------|---|---------|
| 1 | 0 | 0 | 0 | 1 |
| 2 | 1 | 1 | 1 | 2 |
| 3 | 2 | 2 | 3 | 3 → loop stops |

**Why is `i++ + ++i` undefined?** C++ does not say which side of `+` runs first, and the variable is changed twice with no rule about the order. Different compilers may give different answers, and the standard allows anything. On its own line (`i++;` or `++i;`) the two forms do exactly the same job.

### (d) Relational (give true/false → 1/0)
`==  !=  <  >  <=  >=`
> **Trap:** `=` is *assignment*; `==` is *comparison*. `if (x = 5)` assigns 5 and is always true!

The opposite case is just as bad: `if (x = 0)` stores 0, the value of the expression is 0, so the condition is **always false**, and x has been destroyed.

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

**Why short-circuit?** Once the left side decides the answer (false for `&&`, true for `||`), the right side cannot change it, so the computer skips it. This saves time and lets you put a safety test first.

*Analogy: a guard checks your ID card first. If you have no card (false), he does not bother checking your bag.*

**Worked example: skipped side effects**
```cpp
int x = 0, y = 0;
if (x++ && y++)
    cout << "in ";
cout << x << " " << y;    // 1 0
```
`x++` gives the old value 0 (false) and then makes x 1. Because the left side is false, `y++` never runs, so y stays 0 and "in " is not printed.

Logical operators treat any non-zero number as true and always give 1 or 0: `5 && -3` is 1. Do not confuse them with the bitwise operators: `2 & 1` is 0 (no common bits) but `2 && 1` is 1 (both non-zero).

**Trap:** `if (ch == 'y' || 'Y')` is **always true**. It means `(ch == 'y') || ('Y')`, and `'Y'` is 89, which is non-zero. Write `ch == 'y' || ch == 'Y'`.

### (f) Bitwise (work on bits)
`&` AND, `|` OR, `^` XOR, `~` NOT, `<<` left shift, `>>` right shift.
- `5 & 3` = `101 & 011` = `001` = **1**; `5 | 3` = **7**; `5 ^ 3` = **6**.
- `x << 1` = multiply by 2; `x >> 1` = divide by 2 (integers).

**Worked example: 12 and 5, bit by bit**
| | 8 | 4 | 2 | 1 | Value |
|--|---|---|---|---|-------|
| 12 | 1 | 1 | 0 | 0 | |
| 5 | 0 | 1 | 0 | 1 | |
| `12 & 5` (both 1) | 0 | 1 | 0 | 0 | **4** |
| `12 \| 5` (either 1) | 1 | 1 | 0 | 1 | **13** |
| `12 ^ 5` (different) | 1 | 0 | 0 | 1 | **9** |

**Shifts:** each left shift doubles, each right shift halves (dropping any remainder):
- `3 << 4` = 3 × 2⁴ = 48.
- `40 >> 3` = 40 / 2³ = 5.

**Two useful bit tricks**
- `n & 1` is 1 for odd n and 0 for even n (the last bit).
- For positive n, `(n & (n - 1)) == 0` is true exactly when n is a **power of 2** (1, 2, 4, 8, ...), because a power of 2 has a single 1 bit and n − 1 turns that bit off: `8 & 7` = `1000 & 0111` = 0.

*Analogy: bitwise operators are like a row of light switches. `&` keeps a light on only if it is on in both rows; `|` if it is on in either; `^` if the two rows disagree.*

### (g) Conditional (Ternary) `?:`
```cpp
int max = (a > b) ? a : b;     // if a>b then a else b
```
Ternaries can be chained, and they group from the right:
```cpp
int n = 0;
cout << (n > 0 ? "pos" : n < 0 ? "neg" : "zero");   // zero
```
Read it as `n > 0 ? "pos" : (n < 0 ? "neg" : "zero")`.

### (h) Others
`sizeof(x)`, comma operator, address-of `&`, dereference `*`, member `.` and `->`, scope `::`.

- `sizeof` is worked out by the **compiler**. The expression inside is **not run**: after `int x = 5; sizeof(x++);`, x is still 5.
- The **comma operator** runs the left side, throws its value away, and gives the right side: `int y = (5, 8);` sets y to 8. It has the **lowest** precedence of all, even below `=`, so `x = 5, 8;` means `(x = 5), 8;` and x becomes 5.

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

### Why two rules?
- **Precedence** decides between **different** operators: `*` beats `+`.
- **Associativity** decides between operators on the **same level**: `100 / 10 / 5` is `(100 / 10) / 5` = 2, not `100 / (10 / 5)` = 50.

*Analogy: precedence is like rank in an army (a captain's order beats a sergeant's). Associativity is the rule for two people of the same rank: the one on the left speaks first (or, for `=` and `?:`, the one on the right).*

### Worked example: bracket it, then calculate
`2 + 3 * 4 % 5`

| Step | Rule | Expression |
|------|------|-----------|
| 1 | `*` and `%` are level 3, left to right | `2 + ((3 * 4) % 5)` |
| 2 | `3 * 4` | `2 + (12 % 5)` |
| 3 | `12 % 5` | `2 + 2` |
| 4 | `+` | **4** |

### Worked example: chained assignment
```cpp
int a, b;
a = b = 4;
a += b *= 2;               // right to left: b *= 2 first
cout << a << " " << b;     // 12 8
```
`b *= 2` makes b 8 and gives the value 8; then `a += 8` makes a 12.

### Precedence traps that appear in tests
| Code | Looks like | Really is | Result |
|------|-----------|-----------|--------|
| `x & 1 == 0` | `(x & 1) == 0` | `x & (1 == 0)` = `x & 0` | always 0 |
| `1 << 2 + 1` | `(1 << 2) + 1` = 5 | `1 << (2 + 1)` | 8 |
| `5 & 3 << 1` | `(5 & 3) << 1` = 2 | `5 & (3 << 1)` = `5 & 6` | 4 |
| `3 == 3 > 2` | `(3 == 3) > 2` | `3 == (3 > 2)` = `3 == 1` | 0 |
| `1 \|\| 0 && 0` | `(1 \|\| 0) && 0` = 0 | `1 \|\| (0 && 0)` | 1 |
| `!5 + 2` | `!(5 + 2)` = 0 | `(!5) + 2` = 0 + 2 | 2 |
| `a < b ? a : b * 2` | `(a < b ? a : b) * 2` | `a < b ? a : (b * 2)` | a when a < b |

**The `cout` trap.** In `cout << 5 + 3 << 2;` the `<<` is the output operator, but it keeps the shift operator's precedence. `+` is higher, so this is `(cout << 8) << 2`, which prints `8` then `2`: **82**. To print a shift, use brackets: `cout << (8 << 2);` prints 32.

**Macro trap.** `#define` does plain text replacement, so precedence can change:
```cpp
#define SQ(x) x * x
cout << SQ(2 + 3);     // becomes 2 + 3 * 2 + 3 = 11, not 25
```
Fix: `#define SQ(x) ((x) * (x))`, or better, a function.

## 3.7 Common Traps
- Uninitialised variables contain garbage.
- `5 / 2` is 2; `5 / 2.0` is 2.5.
- Comparing floats with `==`.
- `if (x = 0)` instead of `==`.
- `char c = "A"` is wrong: single quotes for characters, double for strings.

### Common Mistakes to Avoid
1. **Using a variable before giving it a value.** Its content is unpredictable.
2. **Changing a `const`.** The program will not compile.
3. **Forgetting `&` in `scanf`**, or using `%f` instead of `%lf` to read a double.
4. **Expecting `cin >> name` to read a full name.** It stops at the first space.
5. **Reading `x *= 2 + 3` as `x * 2 + 3`.** The right side is worked out first.
6. **Mixing up `x++` and `++x` inside a bigger expression.** Post gives the old value; pre gives the new one.
7. **Writing `if (ch == 'y' || 'Y')`.** The second part is always true.
8. **Using `&` or `|` where you meant `&&` or `||`.** The bitwise versions do not short-circuit, so `b != 0 & a / b > 2` still divides by zero when b is 0.
9. **Forgetting that `&`, `|`, `^` are below `==`.** Write `(x & 1) == 0`.
10. **Writing `cout << a << 2` to mean a shifted by 2.** Put the shift in brackets.
11. **Writing a number with a leading zero.** `010` is octal 8, not ten.
12. **Comparing doubles with `==`.** Use `fabs(a - b) < 1e-9`.

## 3.8 How Other Languages Differ
| Feature | C / C++ | Java | Python 3 |
|---------|---------|------|----------|
| `++` / `--` | yes | yes | **no**: `++x` is just `+(+x)`, so x does not change |
| Order inside `a++ + ++a` | undefined | defined, left to right: with a = 10 it is 10 + 12 = 22 | – |
| Logical operators | `&&  \|\|  !` | `&&  \|\|  !` | `and  or  not` (`not` is below `==`) |
| Number as condition | allowed (non-zero is true) | not allowed (`if (1)` does not compile) | allowed |
| `+` with a string | – | joins text once a string appears: `1 + 2 + "3" + 4` is `"334"` | error if you mix str and int |
| Power | `pow(a, b)` | `Math.pow(a, b)` | `**` (binds tighter than unary minus: `-2 ** 2` is −4) |
| `x += 3.7` when x is int | allowed, truncates | allowed, hidden cast (`x = x + 3.7` would not compile) | x becomes a float |
| Type of `'A'` | `int` in C, `char` in C++ | `char` | a string of length 1 |

The type of `'A'` explains a classic difference: in C, `sizeof('A')` is `sizeof(int)` (usually 4); in C++ it is 1.

## 3.9 Check Yourself (answers below)
1. What is the range of a 10-bit unsigned integer?
2. What does this print? `int x = 7; int y = x++ + 1; cout << x << " " << y;`
3. What is `6 | 3` and `6 ^ 3`?
4. What does `cout << (10 > 5 > 2);` print in C++, and why?
5. What does `printf("%.1f", 2.46);` print?
6. After `int a = 0, b = 0; if (a == 0 || ++b) {}`, what is b?

**Answers:**

1. 0 to 1023 (2¹⁰ − 1 = 1023).
2. `8 8` (y uses the old x, 7, plus 1; then x becomes 8).
3. 7 and 5 (110 | 011 = 111; 110 ^ 011 = 101).
4. `0`: `10 > 5` is 1, then `1 > 2` is false, which is 0.
5. `2.5` (rounded to one decimal place).
6. 0 (the left side is true, so `++b` is skipped).

## 3.10 Quick Revision Box
- Types: char(1), short(2), int(4), long long(8), float(4), double(8), bool.
- n-bit range: signed −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1; unsigned 0 to 2ⁿ − 1. Two's complement: invert and add 1; `~x` = −x − 1.
- Uninitialised local variables hold garbage; `const` values cannot change.
- Pre vs post increment; `=` vs `==`; `&&`/`||` short-circuit.
- Precedence: `()` > unary > `* / %` > `+ -` > relational > equality > `&&` > `||` > `?:` > `=`.
- Shifts sit below `+ -`; `& ^ |` sit below `==`; comma is lowest of all.
- `scanf` needs `&` and `%lf` for double; `cin >>` stops at whitespace or the first character that does not fit.
- `setprecision(n)` alone = n significant digits; with `fixed` = n decimals. `hex`, `fixed`, `boolalpha` stay on.
- ASCII: 'A' = 65, 'a' = 97, '0' = 48.
- Never compare doubles with `==`; use a small tolerance.

---

# 4. Conditionals

## 4.1 The Big Idea
Conditionals let a program **make decisions**, choosing different paths depending on whether a condition is **true or false**.

Without conditionals, a program runs every line from top to bottom, the same way every time. With conditionals, the program can look at its data (marks, age, a menu choice, a password) and react differently to each case.

Every conditional has two parts:
1. A **condition**: a question with a yes/no answer, such as `marks >= 50`.
2. One or more **blocks of code**: what to do for each answer.

### Analogy: Everyday decisions
*"If it is raining, take an umbrella; otherwise wear sunglasses."* The program does the same with conditions.

*A railway junction is another good picture: the train (your program) reaches a switch point (the condition) and goes down exactly one track. It never runs on both tracks at once.*

> **How to study this chapter:** for each code box, cover the comment, decide which path runs and what is printed, then check. NSCT questions on this topic are almost always "trace the code" or "find the bug" questions.

## 4.2 Truth in C/C++
- **0** = false. **Any non-zero** = true.
- Relational/logical expressions produce **1 (true)** or **0 (false)**.

```cpp
cout << (7 > 3);          // 1
cout << (7 < 3);          // 0
cout << (5 > 3) + (2 > 1); // 2   (1 + 1: the results are ordinary numbers)
if (-4)  cout << "yes";   // yes  (-4 is non-zero, so true)
if (0)   cout << "never"; // nothing: 0 is false
bool b = (10 == 10);
cout << b;                // 1
cout << boolalpha << b;   // true  (boolalpha prints bool as words)
```

### Why does it work like this?
C was designed before it had a `bool` type. A condition was just an integer: the CPU checks "is this value zero or not?", which is one very fast instruction. C++ added `bool`, but kept the old rule so that old C code still works. That is why any number, a `char`, or even a pointer can be used as a condition.

### Watch out: characters and doubles are numbers too
| Condition | True or false? | Why |
|-----------|----------------|-----|
| `if (0)` | false | zero |
| `if (-1)` | true | non-zero |
| `if ('0')` | **true** | the character '0' has ASCII code 48, not 0 |
| `if ('\0')` | false | the null character has code 0 |
| `if (0.0)` | false | zero |
| `if (0.4)` | true | non-zero (it is not rounded first) |
| `if ((int)0.4)` | false | the cast truncates 0.4 to 0 first |

### Relational and logical operators (quick reference)
| Operator | Meaning | Example (x = 5) | Result |
|----------|---------|-----------------|--------|
| `==` | equal to | `x == 5` | 1 |
| `!=` | not equal to | `x != 5` | 0 |
| `<` `>` `<=` `>=` | comparisons | `x >= 5` | 1 |
| `&&` | AND: both must be true | `x > 0 && x < 10` | 1 |
| `\|\|` | OR: at least one true | `x < 0 \|\| x > 3` | 1 |
| `!` | NOT: flips true/false | `!(x == 5)` | 0 |

**Precedence (high to low):** `!` → arithmetic → `<` `>` `<=` `>=` → `==` `!=` → `&&` → `||` → `?:` → `=`.
So `a || b && c` means `a || (b && c)`, and `!x == 0` means `(!x) == 0`.

### Short-circuit evaluation
`&&` and `||` stop as soon as the answer is known:
- `A && B`: if A is false, B is **never evaluated** (the answer is already false).
- `A || B`: if A is true, B is **never evaluated** (the answer is already true).

```cpp
int x = 0;
if (x != 0 && 10 / x > 1) cout << "big";   // safe: 10 / x never runs when x is 0
int i = 0;
if (i > 0 && ++i > 0) { }                  // ++i is skipped, so i stays 0
```
*Analogy: a security guard checks your ID first. If you have no ID, he does not bother checking your ticket.*

## 4.3 The `if` Statement
```cpp
if (condition) {
    // runs only when condition is true
}
```
If the condition is false, the block is skipped and the program carries on after the closing brace.

### Braces decide what belongs to the `if`
Without braces, **only the next single statement** belongs to the `if`. Indentation means nothing to the compiler.
```cpp
int count = 0, x = -3;
if (x > 0)
    count++;
    count++;          // NOT part of the if, even though it is indented
cout << count;        // 1
```
Trace: `x > 0` is false, so the first `count++` is skipped. The second `count++` always runs. `count` is 1.

### The stray semicolon
```cpp
int x = 2;
if (x > 5);           // the ; is an empty statement: it IS the if's body
{
    cout << "Hi";     // an ordinary block that always runs
}
// prints Hi
```

## 4.4 `if – else`
```cpp
if (marks >= 50)
    cout << "Pass";
else
    cout << "Fail";
```
Exactly **one** of the two blocks runs.

### Worked example: even or odd
```cpp
int n = -7;
if (n % 2 == 0) cout << "even";
else            cout << "odd";      // odd
```
Use `n % 2 == 0` (or `n % 2 != 0` for odd). Do **not** test `n % 2 == 1` for odd: in C/C++/Java `-7 % 2` is `-1`, so that test fails for negative odd numbers.

### `else` must follow its `if` directly
```cpp
if (x > 5) cout << "A";
cout << "B";          // the if has ended here
else cout << "C";     // compilation error: 'else' without a previous 'if'
```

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

### Why does it work like this?
`else if` is not a special keyword. It is an `else` whose single statement happens to be another `if`. So once any condition is true, its block runs and all the remaining `else` parts are skipped automatically.

### Worked example: trace three inputs
| marks | `>= 90`? | `>= 80`? | `>= 70`? | `>= 60`? | grade | Conditions checked |
|-------|----------|----------|----------|----------|-------|--------------------|
| 92 | true | (skipped) | | | A | 1 |
| 70 | false | false | **true** | (skipped) | C | 3 |
| 55 | false | false | false | false | F (else) | 4 |

Notice two things: a boundary value like 70 lands in 'C' because the test is `>=`; and a low mark costs the most comparisons, because every test must fail before the `else` runs. Put the most common case first if speed matters.

### Ladder vs separate `if`s
```cpp
char g = ' ';
int x = 95;
if (x >= 90) g = 'A';
if (x >= 80) g = 'B';
if (x >= 70) g = 'C';
if (x >= 60) g = 'D';
cout << g;            // D  (every if runs; the last true one wins)
```
Without `else`, each `if` is tested on its own. 95 passes all four tests, and each one overwrites `g`. Use an `else if` ladder when the cases should be **mutually exclusive**.

### `>` versus `>=` at the boundary
```cpp
int marks = 80;
if (marks > 80)       cout << "A";
else if (marks > 60)  cout << "B";   // B: 80 is not greater than 80
```
Always ask: "Which group should the boundary value itself fall into?"

## 4.6 Nested `if`
An `if` inside another `if`.
```cpp
if (age >= 18) {
    if (hasCNIC) cout << "Eligible to vote";
    else         cout << "CNIC required";
}
```
Equivalent flat version: `if (age >= 18 && hasCNIC)`.
(Careful: the flat version only replaces the "Eligible to vote" part. The nested version also prints "CNIC required" for an adult without a CNIC, and prints nothing for anyone under 18.)

### Worked example: trace the nest
| age | hasCNIC | Outer test | Inner test | Output |
|-----|---------|------------|------------|--------|
| 20 | true | true | true | Eligible to vote |
| 20 | false | true | false | CNIC required |
| 15 | true | false | (not reached) | nothing |

### The Dangling Else
```cpp
if (a > 0)
    if (b > 0) cout << "both";
    else cout << "?";     // this else belongs to the NEAREST if (b > 0)
```
Use braces `{ }` to make your intention clear.

**Rule:** an `else` always pairs with the **nearest unmatched `if` above it**, no matter how the lines are indented.

Trace with `a = -1, b = 5`: the outer `if (a > 0)` is false, and the whole inner `if ... else` is its body, so **nothing** is printed. The `else` is not "the other side" of `a > 0`.

To attach the `else` to the outer `if`, use braces:
```cpp
if (a > 0) {
    if (b > 0) cout << "both";
} else {
    cout << "a is not positive";   // now pairs with if (a > 0)
}
```
With `a = -1` this prints `a is not positive`; with `a = 5, b = 0` it prints nothing.

### Variables declared inside a block
A variable declared inside an `if` block lives only inside that block:
```cpp
int x = 1;
if (x > 0) {
    int x = 5;        // a NEW x that hides the outer one
}
cout << x;            // 1
```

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

### Why does it work like this?
Think of `case` labels as **bookmarks**, not separate boxes. `switch` jumps to the matching bookmark and simply starts running from there, line after line, until it meets a `break` or the closing brace. The next `case` label is just a bookmark it walks past. This is also why grouping works: `case 3:` has no code, so execution walks straight into `case 4:`'s code.

### Worked example: fall-through that adds up
```cpp
int x = 2, s = 0;
switch (x) {
    case 1: s += 1;
    case 2: s += 2;      // starts here
    case 3: s += 3;      // falls through
            break;       // stops here
    case 4: s += 4;
}
cout << s;               // 5
```
| Step | Line | s |
|------|------|---|
| 1 | jump to `case 2`, `s += 2` | 2 |
| 2 | fall into `case 3`, `s += 3` | 5 |
| 3 | `break` leaves the switch | 5 |

### Worked example: `default` in the middle
```cpp
int x = 9;
switch (x) {
    default: cout << "D";    // no case matches 9, so jump here
    case 1:  cout << "1";    // no break above, so fall through
             break;
    case 2:  cout << "2";
}
// prints D1
```
`default` is chosen only when no `case` matches, wherever it is written. After that, the normal fall-through rule applies.

### Worked example: ranges with `switch` using division
`switch` cannot test ranges like `marks >= 80`, but integer division can turn a range into a single value:
```cpp
int marks = 87;
switch (marks / 10) {     // 87 / 10 = 8
    case 10:
    case 9:  cout << "A"; break;
    case 8:  cout << "B"; break;   // B
    case 7:  cout << "C"; break;
    default: cout << "F";
}
```

### Rules that cause compile errors
```cpp
int x = 2, n = 2;
switch (n) { case x: ... }        // error: case label must be a constant
const int K = 2;
switch (n) { case K: ... }        // OK: K is a compile-time constant
double d = 2.0;
switch (d) { ... }                // error: switch needs an integral type
switch (n) {
    case 1: int y = 5;            // error when another case follows:
            break;                //   jumping to case 2 would skip y's
    case 2: cout << "two";        //   initialisation
}
```
Fix for the last one: put the case's code in braces, `case 1: { int y = 5; ... break; }`.

### if-else vs switch
| if-else | switch |
|---------|--------|
| Ranges and complex conditions (`x > 5 && y < 3`) | Exact matches of integer/char values |
| Works with all types | Integer/char/enum only |
| Slightly slower for many cases | Often faster (jump table), neater |

**Why can switch be faster?** When the case values are close together (for example 1 to 50), the compiler can build a **jump table**: an array of addresses indexed by the value. It jumps straight to the right case in one step, instead of testing up to 50 conditions one by one as an `else if` ladder would.

## 4.8 Ternary Operator (Short if-else)
```cpp
string result = (marks >= 50) ? "Pass" : "Fail";
```
Form: `condition ? value_if_true : value_if_false`. Unlike `if`, the ternary operator is an **expression**: it produces a value you can store, print or return.

```cpp
int a = 7, b = 12;
int big = (a > b) ? a : b;                   // 12
cout << (n % 2 == 0 ? "even" : "odd");       // brackets needed inside cout
int m = a > b ? (a > c ? a : c) : (b > c ? b : c);  // largest of three
```

### Three traps with `?:`
1. **Low precedence with `<<`:** `cout << (n > 5) ? "big" : "small";` compiles but means `(cout << (n > 5)) ? "big" : "small";` so it prints `1` or `0`. Put the whole ternary in brackets.
2. **Low precedence with arithmetic:** `int y = x > 3 ? 10 : 20 + 1;` means `x > 3 ? 10 : (20 + 1)`. The `+ 1` belongs to the false branch only.
3. **One common type:** both branches are converted to a common type. In `x > 3 ? 7 / 2 : 2.5` the result type is `double`, but `7 / 2` is still integer division (3), so the value is `3.0`, printed as `3`.

## 4.9 Worked Examples
### Leap year
A year is leap if **divisible by 4 and not by 100, OR divisible by 400**.
```cpp
if ((y % 4 == 0 && y % 100 != 0) || (y % 400 == 0))
    cout << "Leap";
else cout << "Not leap";
```
2000 → leap (÷400). 1900 → not (÷100 but not ÷400). 2024 → leap. 2023 → not.

| y | `y%4==0` | `y%100!=0` | first part | `y%400==0` | Leap? |
|---|----------|------------|------------|------------|-------|
| 2024 | true | true | true | (skipped) | yes |
| 1900 | true | false | false | false | no |
| 2000 | true | false | false | true | yes |
| 2023 | false | (skipped) | false | false | no |

A common bug is to drop the 400 rule: `y % 4 == 0 && y % 100 != 0` wrongly says 2000 is not a leap year.

### Vowel check
```cpp
char c = tolower(ch);
if (c=='a' || c=='e' || c=='i' || c=='o' || c=='u') cout << "Vowel";
```
Without `tolower`, `'E'` would fail every test, because `'E'` (69) and `'e'` (101) are different characters.

The same check with `switch` and grouped cases:
```cpp
switch (tolower(ch)) {
    case 'a': case 'e': case 'i': case 'o': case 'u':
        cout << "Vowel"; break;
    default:
        cout << "Not a vowel";
}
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
With `a = 7, b = 2, op = '/'`: `b != 0`, so `res = 7.0 / 2 = 3.5`. The cast matters: without it, `7 / 2` would give 3.

### Largest of three
```cpp
int m = a;
if (b > m) m = b;
if (c > m) m = c;
```
Trace with `a = 4, b = 9, c = 6`:
| Step | Test | m |
|------|------|---|
| start | | 4 |
| `b > m`? | 9 > 4 true | 9 |
| `c > m`? | 6 > 9 false | 9 |

Here separate `if`s are correct (not `else if`), because each new value must be compared with the best so far.

### Triangle type
```cpp
if (a == b && b == c)           cout << "Equilateral";
else if (a == b || b == c || a == c) cout << "Isosceles";
else                            cout << "Scalene";
```
For 5, 5, 8: the first test fails (`b == c` is false), the second passes (`a == b`), so it prints Isosceles. The equilateral test must come first, because an equilateral triangle also passes the isosceles test.

## 4.10 Common Mistakes
| Mistake | Why wrong |
|---------|-----------|
| `if (x = 5)` | Assignment, not comparison |
| `if (x > 5);` then `{ ... }` | The `;` is an empty statement; the block always runs |
| `if (0 < x < 10)` | Evaluates `(0<x)` → 0/1, then `< 10` → always true. Write `x > 0 && x < 10` |
| Missing `break` in switch | Fall-through |
| Comparing doubles with `==` | Precision issues |
| Missing braces with several statements | Only the first statement belongs to the `if` |

### Why each one happens (with a trace)
1. **`if (x = 5)`**: `=` stores 5 in x, and the value of the whole expression is 5, which is non-zero, so the condition is always true (and x is changed). With `if (x = 0)` the condition is always false. Some programmers write `if (5 == x)` so that a typo `5 = x` becomes a compile error.
2. **`0 < x < 10`** with `x = 20`: `0 < 20` gives `1`, then `1 < 10` gives `1`, so it says 20 is in range. (Python is different: `0 < x < 10` is a real chained comparison there.)
3. **`&&` where you need `||`**: `if (age < 18 && age > 60)` is never true, because no number is both below 18 and above 60. To catch ages **outside** a range, use `||`.
4. **Doubles with `==`**: `0.1 + 0.2 == 0.3` is false, because 0.1 and 0.2 cannot be stored exactly in binary. Compare with a tolerance: `fabs(a - b) < 1e-9`. A `float` and a `double` holding "0.1" are also different values, so `0.1f == 0.1` is false.
5. **`&` instead of `&&`**: `&` is bitwise AND. `2 & 1` is `0` (no common bits), so `if (a & b)` can be false even when both a and b are non-zero. Also `x & 1 == 0` means `x & (1 == 0)` = `x & 0` = `0`, because `==` binds tighter than `&`. Write `(x & 1) == 0`.
6. **`!x == 0`**: means `(!x) == 0`, not `!(x == 0)`. Use brackets to say what you mean.
7. **Signed vs unsigned in a condition**: with `unsigned int u = 5; int i = -1;`, the test `i < u` is false, because -1 is converted to 4294967295 first (on a typical system with 32-bit int).

## 4.11 How Other Languages Differ
NSCT questions may show C, C++, Java or Python. These differences change answers:

| Feature | C / C++ | Java | Python 3 |
|---------|---------|------|----------|
| Condition type | any number (0 = false) | **must be boolean**: `if (n)` with an int is a compile error | any value; `0`, `0.0`, `""`, `[]`, `None` are false; **`"False"` (non-empty string) is true** |
| `if (x = 5)` | compiles, always true | compile error (int is not boolean) | syntax error |
| `0 < x < 10` | `(0 < x) < 10`, always true | compile error | real chained comparison |
| Logical operators | `&&` `\|\|` `!` | `&&` `\|\|` `!` | `and` `or` `not` |
| switch on strings | not allowed | allowed (`case "a":`) | no switch; `match` (3.10+) |
| Fall-through | yes, without `break` | yes, without `break` (classic switch) | **never**: `match` runs one case only |
| Which `if` gets the `else`? | the nearest `if` (braces override) | the nearest `if` | decided by **indentation** |
| Ternary | `c ? a : b` | `c ? a : b` | `a if c else b` |
| Comparing strings | `std::string` `==` compares text | `==` compares references; use `.equals()` | `==` compares text |

Java example of the string trap:
```java
String a = new String("hi");
if (a == "hi") System.out.println("same");      // not printed: different objects
if (a.equals("hi")) System.out.println("equal"); // printed
```

Python example of indentation deciding the `else`:
```python
a, b = 5, 0
if a > 0:
    if b > 0:
        print("X")
else:              # lined up with "if a > 0", so it belongs to it
    print("Y")
# prints nothing
```

## 4.12 Common Mistakes to Avoid
1. **Using `=` instead of `==`** in a condition: it assigns and is almost always true.
2. **Putting a `;` straight after `if (...)`**: the block below then runs every time.
3. **Forgetting braces** around two or more statements: only the first one is controlled.
4. **Trusting indentation** for the dangling `else`: it pairs with the nearest `if`.
5. **Writing an `else if` ladder in the wrong order**: the first true test wins, so put the strictest test first.
6. **Using separate `if`s when cases are exclusive**: later tests overwrite earlier results.
7. **Forgetting `break`** in a `switch`: the following cases run too.
8. **Writing `0 < x < 10`** in C/C++/Java: use `x > 0 && x < 10`.
9. **Comparing floating-point values with `==`**: use a small tolerance.
10. **Confusing `&` with `&&`** (or `|` with `||`): bitwise operators do not short-circuit and can give 0 for two non-zero values.
11. **Leaving out brackets around `?:` inside `cout <<`**.

## 4.13 Check Yourself (answers below)
1. What does `int x = 4; if (x = 0) cout << "A"; else cout << "B";` print, and what is x afterwards?
2. For `marks = 60` in the grade ladder of 4.5, which grade is given and how many conditions are checked?
3. What does this print for `n = 3`? `switch (n) { case 3: cout << "x"; case 4: cout << "y"; break; case 5: cout << "z"; }`
4. Is `if ('0')` true or false? Why?
5. Rewrite `if (x > 0) { if (y > 0) cout << "Q1"; }` as one `if`.
6. What does `cout << (5 > 2 ? 10 : 20 + 5);` print?

**Answers:**

1. It prints `B`, and x is now `0`. The assignment stores 0, and 0 is false.
2. Grade `D`. Four conditions are checked: `>= 90`, `>= 80` and `>= 70` are false, then `>= 60` is true.
3. `xy`. It jumps to case 3, prints x, falls into case 4, prints y, then breaks.
4. True. The character '0' has ASCII code 48, which is non-zero.
5. `if (x > 0 && y > 0) cout << "Q1";`
6. `10`. The `+ 5` belongs only to the false branch, which is not chosen.

## 4.14 Quick Revision Box
- 0 = false, non-zero = true. `else` pairs with nearest `if`.
- else-if ladder: first true wins. Order of conditions matters.
- switch: integral/char, needs `break`, `default` optional; fall-through without break.
- `0 < x < 10` is wrong; use `&&`.
- Relational and logical operators give 1 or 0; `'0'` (48) is true, `'\0'` is false.
- `&&` and `||` short-circuit: the right side may never run.
- Without braces, only one statement belongs to an `if`; a `;` after `if (...)` ends it.
- Separate `if`s all run; an `else if` ladder runs at most one block.
- `case` labels must be unique constants; a declaration with an initialiser needs braces inside a case.
- `?:` has very low precedence: bracket it inside `cout <<` and arithmetic.
- Never compare doubles with `==`; use `fabs(a - b) < 1e-9`.
- Java needs a boolean condition and compares strings with `.equals()`; Python uses indentation for `else`, has no fall-through, and supports `0 < x < 10`.

---

# 5. Loops

## 5.1 The Big Idea
A **loop** repeats a block of code while a condition holds, so you don't write the same code 1000 times.

Every loop answers three questions:
1. **Where do I start?**
2. **When do I stop?**
3. **How do I move one step closer to stopping?**

If you can answer those three questions for any loop, you can predict its output and count how many times it runs. That is exactly what NSCT loop questions ask you to do.

### Analogy
*Washing dishes: while there are dirty dishes, pick one, wash it, put it away.* The loop checks the condition, does the body, and repeats.

Notice the order: you **look first** ("are there dirty dishes?") and only then wash. If the sink is empty when you arrive, you wash nothing. That is how a `while` loop behaves.

> **How to study this chapter:** for every code box, cover the output comment, make a small table of the variables on paper, and fill it in row by row. Tracing by hand is the skill the test measures.

## 5.2 The Three Parts of Every Loop
1. **Initialisation:** starting value (`int i = 1;`)
2. **Condition:** keep going while true (`i <= 5`)
3. **Update:** change so the loop eventually ends (`i++`)

Forgetting the update (or a condition that never becomes false) → **infinite loop**.

### Why does it work like this?
The computer has no idea what you *meant*. It only checks the condition. If nothing inside the loop ever changes the values in the condition, the condition gives the same answer forever, and the loop never stops. The update is the part that **moves the loop towards its exit**.

### Spot the three parts
```cpp
int i = 1;                 // 1. initialisation
while (i <= 5) {           // 2. condition
    cout << i << " ";
    i++;                   // 3. update
}
```
In a `for` loop the same three parts sit together on one line: `for (int i = 1; i <= 5; i++)`.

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

### Worked example: trace it
| Check `i <= 5` | Prints | `i` after `i++` |
|----------------|--------|-----------------|
| 1 <= 5 true | 1 | 2 |
| 2 <= 5 true | 2 | 3 |
| 3 <= 5 true | 3 | 4 |
| 4 <= 5 true | 4 | 5 |
| 5 <= 5 true | 5 | 6 |
| 6 <= 5 **false** | — | loop ends, `i` is **6** |

Two facts that tests love:
- The condition is checked **one more time** than the body runs (6 checks, 5 bodies).
- After the loop, the counter holds the **first value that failed** the test (6 here), not the last value printed.

### Zero iterations
```cpp
int n = 0;
while (n > 0) {
    cout << "Hi";
    n--;
}
// prints nothing: 0 > 0 is false at the very first check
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

### Why does it work like this?
A `for` loop is just a `while` loop with its three parts collected on one line. These two pieces of code do the same thing:
```cpp
for (int i = 0; i < 3; i++) { cout << i; }

{   int i = 0;
    while (i < 3) { cout << i; i++; }
}
```
This is why the update `i++` runs **after** the body, never before it.

### Scope of the loop variable
If you declare the counter inside the `for` brackets (`for (int i = 0; ...)`), it exists **only inside the loop**. Using `i` after the loop is a compile error in C++ and Java. If you need the final value, declare it before the loop:
```cpp
int i;
for (i = 0; i < 4; i++) { }
cout << i;          // 4
```

### Worked example: a step of 3
```cpp
for (int i = 2; i < 15; i += 3)
    cout << i << " ";
// Output: 2 5 8 11 14
```
| i | i < 15? | Prints |
|---|---------|--------|
| 2 | yes | 2 |
| 5 | yes | 5 |
| 8 | yes | 8 |
| 11 | yes | 11 |
| 14 | yes | 14 |
| 17 | no | loop ends |

**Shortcut for counting:** a loop from `start` while `i < end` with step `k` runs `ceil((end − start) / k)` times. Here (15 − 2) / 3 = 4.33, rounded up = **5** times.

### Analogy
A `for` loop is like a running track with a lap counter. You set the counter to 0 before the race (init), check if the race is over before each lap (condition), run a lap (body) and click the counter (update).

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

### Why does it work like this?
For input validation, you cannot check the user's answer before you have asked the question. So the body (ask) must run before the check. `do-while` builds that order into the loop.

### Worked example: the condition is false from the start
```cpp
int k = 10;
do {
    cout << k << " ";
    k++;
} while (k < 5);
// Output: 10
```
The body prints `10` and makes `k` 11. Only then is `11 < 5` checked; it is false, so the loop stops. A `while (k < 5)` loop with the same body would print **nothing**.

### Which loop to use?
| Situation | Loop |
|-----------|------|
| Known number of repeats | `for` |
| Repeat until a condition changes (unknown count) | `while` |
| Must run at least once (menus, validation) | `do-while` |

*Analogy: a `while` loop is a shop guard who checks your ticket at the door before you enter. A `do-while` loop is a restaurant that serves the meal first and checks if you can pay afterwards: you always get at least one meal.*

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

### Where does `continue` jump?
- In a **`for`** loop, `continue` jumps to the **update** (`i++`), then the check. So the counter still moves.
- In a **`while`** or **`do-while`** loop, `continue` jumps straight to the **check**. If the update is written *after* the `continue`, it is skipped, and the loop can get stuck forever.

```cpp
int i = 0;
while (i < 5) {
    if (i == 2) continue;   // i stays 2 forever -> infinite loop
    cout << i;
    i++;
}
```
Fix: put `i++` before the `continue`, or use a `for` loop.

### `break` leaves only one loop
In nested loops, `break` leaves **only the inner loop**. The outer loop carries on with its next round.
```cpp
for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) {
        if (j == 2) break;      // leaves the j loop only
        cout << i << j << " ";
    }
}
// Output: 11 21 31
```

*Analogy: `continue` is skipping one song in a playlist; `break` is switching the music off.*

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

### When the inner loop depends on `i`
"Outer × inner" works only when the inner loop has a fixed count. In the right triangle the inner loop runs `i` times, so the total is a **sum**:

1 + 2 + 3 + … + n = **n(n + 1) / 2**. For n = 4: 1 + 2 + 3 + 4 = 10 stars.

| Inner loop | Total runs |
|------------|-----------|
| `j = 0; j < m` (fixed) | n × m |
| `j = 1; j <= i` | n(n + 1) / 2 |
| `j = 0; j < i` (i from 0 to n−1) | n(n − 1) / 2 |
| `j = i; j < n` (i from 0 to n−1) | n(n + 1) / 2 |

### Worked example: pyramid for n = 3
| Row i | Spaces (n − i) | Stars (2i − 1) | Line |
|-------|----------------|----------------|------|
| 1 | 2 | 1 | `  *` |
| 2 | 1 | 3 | ` ***` |
| 3 | 0 | 5 | `*****` |

## 5.8 Classic Loop Programs
### Sum of 1 to n
```cpp
int sum = 0;
for (int i = 1; i <= n; i++) sum += i;      // n=5 → 15
```
(Check with the formula n(n + 1) / 2 = 5 × 6 / 2 = 15.)

### Factorial
```cpp
long long f = 1;
for (int i = 2; i <= n; i++) f *= i;        // 5! = 120
```
Why `long long`? Factorials grow very fast. 13! = 6,227,020,800 is already bigger than a 32-bit `int` can hold (about 2.1 billion).

### Multiplication table
```cpp
for (int i = 1; i <= 10; i++) cout << n << " x " << i << " = " << n*i << endl;
```
### Digit sum and reverse
```cpp
while (n > 0) { int d = n % 10; sum += d; rev = rev*10 + d; n /= 10; }
```
Trace for n = 432 (sum = 0, rev = 0 at the start):

| Pass | d = n % 10 | sum | rev = rev*10 + d | n /= 10 |
|------|-----------|-----|------------------|---------|
| 1 | 2 | 2 | 2 | 43 |
| 2 | 3 | 5 | 23 | 4 |
| 3 | 4 | 9 | 234 | 0 → stop |

Note that `n` is **destroyed** (it ends as 0). Save a copy first if you need the original, for example to check a palindrome.

### Fibonacci (first n terms)
```cpp
int a = 0, b = 1;
for (int i = 1; i <= n; i++) {
    cout << a << " ";
    int next = a + b;  a = b;  b = next;
}
// n=7 → 0 1 1 2 3 5 8
```
| i | prints a | next | new a | new b |
|---|----------|------|-------|-------|
| 1 | 0 | 1 | 1 | 1 |
| 2 | 1 | 2 | 1 | 2 |
| 3 | 1 | 3 | 2 | 3 |
| 4 | 2 | 5 | 3 | 5 |
| 5 | 3 | 8 | 5 | 8 |

The variable `next` is needed because `a = b; b = a + b;` would use the **new** `a`, giving the wrong sum.

### Prime check
```cpp
bool prime = (n > 1);
for (int i = 2; i * i <= n; i++)
    if (n % i == 0) { prime = false; break; }
```
**Why only up to √n?** If n = a × b, one of a or b must be ≤ √n. So if no divisor is found up to √n, there is none at all. For n = 97 the loop tries only i = 2 to 9 instead of 2 to 96. `i * i <= n` is the same test as `i <= sqrt(n)` but uses only integers.

### Count digits / Armstrong / Palindrome numbers
- Palindrome: reverse the number; if `rev == original` → palindrome (121, 1331).
- Armstrong (3 digits): sum of cubes of digits = number (153 = 1³+5³+3³).
- Count digits: `while (n > 0) { count++; n /= 10; }`. Careful: for n = 0 this gives 0 digits; a `do-while` version gives the correct answer 1.

### Accumulator rules
| Goal | Start value | Update |
|------|------------|--------|
| Sum | 0 | `sum += x` |
| Product / factorial | 1 | `p *= x` |
| Count | 0 | `count++` |
| Maximum | first element (or a very small number) | `if (x > mx) mx = x` |
| Minimum | first element (or a very large number) | `if (x < mn) mn = x` |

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

### Why does doubling give log₂ n?
Each pass doubles `i`: 1, 2, 4, 8, 16, … After k passes, `i` = 2ᵏ. The loop stops when 2ᵏ reaches n, so k ≈ log₂ n. For n = 1,000,000 that is only about 20 passes. Halving (`n /= 2`) behaves the same way.

### Worked example: a tricky trace
```cpp
int s = 0;
for (int i = 1; i <= 10; i += 3)
    s += i;
cout << s;      // 22
```
| i | s after `s += i` |
|---|-----------------|
| 1 | 1 |
| 4 | 5 |
| 7 | 12 |
| 10 | 22 |
| 13 | loop ends (13 <= 10 false) |

## 5.10 Common Loop Bugs
| Bug | Example |
|-----|---------|
| **Off-by-one** | `<=` vs `<`; array loop must be `i < n`, not `i <= n` |
| **Infinite loop** | Missing `i++`; `while (i = 5)` |
| **Stray semicolon** | `for (...);` → empty body; the block runs once after |
| **Modifying the counter inside** | Skips iterations unexpectedly |
| **Uninitialised accumulator** | `int sum;` (garbage) → must be `sum = 0` |
| **Wrong initial value of product** | factorial must start at 1, not 0 |

### Why is `while (i = 5)` infinite?
`=` is **assignment**, not comparison. `i = 5` stores 5 in `i` and the whole expression has the value 5. Any non-zero value counts as **true**, so the condition is true every time. (`while (i = 0)` would be the opposite: always false, so the body never runs.)

### Worked example: the stray semicolon
```cpp
int i;
for (i = 0; i < 3; i++);     // <- this semicolon IS the loop body
cout << i;                    // runs once, after the loop: prints 3
```
The loop runs three times doing nothing, leaves `i` at 3, and then the next line runs once.

### Unsigned counters that never stop
An `unsigned int` can never be negative, so `i >= 0` is **always true**. When `i` is 0 and you do `i--`, it wraps around to 4,294,967,295 (on a typical system with 32-bit `unsigned int`) and the loop keeps going.

### Floating-point counters
```cpp
for (double x = 0; x != 1.0; x += 0.1) { ... }   // may never stop
```
0.1 cannot be stored exactly in binary, so after ten steps `x` is 0.9999999999999999, not exactly 1.0. Use `<` instead of `!=`, or count with an integer.

## 5.11 Range-based `for` (C++11)
```cpp
int a[] = {2, 4, 6};
for (int x : a) cout << x << " ";      // 2 4 6
for (int &x : a) x *= 2;               // reference → modifies the array
```

### Why does the `&` matter?
In `for (int x : a)`, `x` is a **copy** of each element. Changing the copy does not change the array. In `for (int &x : a)`, `x` is a **reference**: another name for the real element, so changes go into the array.

```cpp
int a[] = {1, 2, 3};
for (int x : a) x = 0;      // array still 1 2 3
for (int &x : a) x += 10;   // array is now 11 12 13
```
*Analogy: a copy is a photocopy of a form; writing on it does not change the original. A reference is the original form itself.*

## 5.12 How Other Languages Differ
NSCT questions may show C, Java or Python. The loop ideas are the same; these differences change answers:

| Point | C / C++ / Java | Python 3 |
|-------|----------------|----------|
| Counted loop | `for (int i = 0; i < 5; i++)` | `for i in range(5):` → 0 to 4 |
| End value | you write the test | `range(a, b)` stops **before** b |
| Step | `i += 2` | `range(0, 10, 2)` |
| Counting down | `for (i = 5; i > 0; i--)` | `range(5, 0, -1)`; `range(5, 0)` is **empty** |
| do-while | exists | does not exist; use `while True:` with `break` |
| Loop variable after the loop | out of scope if declared in the `for` | still exists, holds the last value |
| Changing the counter in the body | changes the next value | does not change the next value from `range` |
| `else` on a loop | not available | runs if the loop ended **without** `break` |

In C (before C99) you had to declare the counter outside the `for`. Java's enhanced for (`for (int x : arr)`) works like C++'s range-based for without the `&`: `x` is a copy.

## 5.13 Common Mistakes to Avoid
1. **Off-by-one:** `i <= n` runs one more time than `i < n`. Count the iterations with a tiny value of n.
2. **Forgetting the update in a `while` loop**, or placing it after a `continue`.
3. **A semicolon right after `for (...)` or `while (...)`**: it becomes an empty body.
4. **Using `=` instead of `==`** in the condition.
5. **Not initialising the accumulator:** `sum` must start at 0 and a product at 1.
6. **Thinking `do-while` can run zero times.** It always runs at least once.
7. **Thinking `break` leaves all loops.** It leaves only the innermost one.
8. **Multiplying outer × inner when the inner count depends on `i`.** Add up the inner counts instead.
9. **Reading the counter after the loop as the last printed value.** It holds the first value that failed the test.
10. **Using an `unsigned` counter with `i >= 0`**: the test is always true.

## 5.14 Check Yourself (answers below)
1. How many times does `for (int i = 3; i <= 12; i += 3)` run?
2. What is printed: `int i = 5; while (i < 3) i++; cout << i;`
3. What is printed: `int k = 0; do { k += 2; } while (k < 7); cout << k;`
4. How many stars: `for (i = 0; i < 4; i++) for (j = i; j < 4; j++) cout << "*";`
5. What is printed: `for (int i = 1; i <= 6; i++) { if (i % 2 == 0) continue; cout << i; }`
6. In Python, what does `list(range(2, 11, 4))` give?

**Answers:**

1. 4 times (i = 3, 6, 9, 12).
2. 5 (the condition 5 < 3 is false at once, so the body never runs).
3. 8 (k = 2, 4, 6, 8; the check 8 < 7 is false).
4. 10 stars (4 + 3 + 2 + 1).
5. 135 (even values are skipped).
6. [2, 6, 10] (11 is not included, and 14 is past the end).

## 5.15 Quick Revision Box
- `while` (may run 0 times), `for` (counted), `do-while` (≥ 1 time).
- `break` = leave the loop; `continue` = skip to the next iteration.
- Nested loops multiply: outer × inner. Patterns: outer = rows, inner = columns.
- Initialise accumulators (sum = 0, product = 1). Watch off-by-one.
- The condition is checked one more time than the body runs; after the loop the counter holds the first failing value.
- `for (int i...)`: `i` is not visible after the loop. In a `for`, `continue` still runs the update; in a `while` it may skip it.
- `i < n` from 0 → n times; `i <= n` from 0 → n + 1 times; doubling or halving → about log₂ n times.
- Inner count depends on `i` → add the counts (1 + 2 + … + n = n(n + 1)/2).
- Stray `;` after `for(...)` = empty body; `while (i = 5)` = always true; unsigned `i >= 0` = always true.
- Range-based for: `int x` is a copy, `int &x` changes the array. Python `range(a, b)` stops before b; Python has no do-while.

---

# 6. Lists and Arrays

## 6.1 The Big Idea
An **array** stores **many values of the same type** under **one name**, in **consecutive memory locations**, each accessed by an **index**.

Without arrays, 30 students' marks would need 30 variables: `m1`, `m2`, … `m30`. You could not loop over them, because a loop cannot "build" a variable name. With an array, the marks live in `marks[0]` … `marks[29]`, and the index can be a variable, so one loop handles all 30.

Three facts explain almost every NSCT question on arrays:
1. **Indices start at 0**, so the last valid index of an array of size *n* is **n − 1**.
2. The elements sit **side by side in memory**, so the computer finds `a[i]` with simple arithmetic.
3. C and C++ **do not check** whether an index is valid. That is your job.

### Analogy: A row of lockers / egg tray
One tray (array name), numbered slots (indices 0, 1, 2...), each holding the same kind of item. You don't need 30 separate names for 30 students' marks, just `marks[0]` … `marks[29]`.

> **How to study this chapter:** for each code box, draw the array as a row of boxes with the index under each box. Update the boxes as you trace. Almost every array mistake is caught this way.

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

### Why does the index start at 0?
The index is really an **offset**: "how many elements to skip from the start". The first element is 0 steps from the start, so it is `a[0]`. The fifth element is 4 steps away, so it is `a[4]`. This is why `a[5]` does not exist in an array of 5: it would be 5 steps away, just past the end.

### More initialisation facts
| Declaration | Contents | Why |
|-------------|----------|-----|
| `int c[5] = {0};` | `0 0 0 0 0` | the first is set to 0, the rest are filled with 0 |
| `int e[5] = {7};` | `7 0 0 0 0` | only the **first** is 7; `{7}` does **not** fill all with 7 |
| `int f[5] = {};` | `0 0 0 0 0` | empty braces zero everything (C++) |
| `int g[3] = {1, 2, 3, 4};` | compile error | too many initialisers |
| `int marks[5];` inside a function | garbage | local arrays are not initialised |
| `int h[5];` declared globally | `0 0 0 0 0` | global (and `static`) arrays start at zero |

- The size must be known at compile time in standard C++: `const int N = 5; int a[N];` is fine. (`int n; cin >> n; int a[n];` is a compiler extension, not standard C++; use `vector` instead.)
- You cannot assign one array to another: `b = a;` does not compile. Copy element by element in a loop.

## 6.3 Memory Layout
```
Index:    0     1     2     3     4
Value:   10    20    30    40    50
Address: 1000  1004  1008  1012  1016     (int = 4 bytes each)
```
- Address of `a[i]` = **base address + i × sizeof(element)**.
- Array name = address of first element.
- Total size = `n × sizeof(type)`; **number of elements = `sizeof(a) / sizeof(a[0])`** (works only where `a` is a real array, not a function parameter).

### Why does it work like this?
Because the elements are the same size and sit side by side, the computer never has to "walk" to element 700. It multiplies 700 by the element size and adds the base address: one calculation, whatever the index. That is why reading `a[i]` is **O(1)** (constant time).

### Worked example: finding an address
`double p[10];` starts at address 2000, and a `double` is 8 bytes. Where is `p[6]`?
1. Offset = i × size = 6 × 8 = 48 bytes.
2. Address = 2000 + 48 = **2048**.

Total size of `p`: 10 × 8 = 80 bytes, so `sizeof(p) / sizeof(p[0])` = 80 / 8 = **10** elements.

### Worked example: memory estimate
How much memory do 1,000,000 `int` values need? 1,000,000 × 4 bytes = 4,000,000 bytes ≈ **4 MB**. The same count of `char` needs ≈ 1 MB; of `double`, ≈ 8 MB.

## 6.4 Out-of-Bounds Access
```cpp
int a[5];
a[5] = 10;    // INVALID! (valid indices 0-4)
a[-1] = 3;    // INVALID!
```
C/C++ **do not check bounds**: it may silently corrupt other data or crash (**undefined behaviour**, a classic security hole: *buffer overflow*).

### Why doesn't C++ check?
Checking every access costs time. C and C++ were designed to be fast, so they trust the programmer. The address formula still runs for `a[5]`: it simply points at whatever happens to sit after the array, maybe another variable. Writing there changes that variable, which is how attackers exploit buffer overflows.

### How other languages behave
| Language | `a[5]` on a 5-element array |
|----------|-----------------------------|
| C / C++ (raw array) | undefined behaviour: garbage, corruption or crash |
| C++ `vector` with `v.at(5)` | throws `std::out_of_range` |
| Java | throws `ArrayIndexOutOfBoundsException` |
| Python list | raises `IndexError` (but `a[-1]` is legal: it means the last element) |

### The classic off-by-one bug
```cpp
int a[5] = {1, 2, 3, 4, 5};
for (int i = 0; i <= 5; i++)   // BUG: <= runs i = 5 too
    cout << a[i];
```
The loop runs 6 times (i = 0 … 5), and the last pass reads `a[5]`, which is outside the array. The fix is `i < 5`.

## 6.5 Traversing: The Standard Loop
```cpp
for (int i = 0; i < n; i++)
    cout << a[i] << " ";
```
Read it as: "start at the first index (0), stop **before** n, step by one". `i < n` runs exactly n times.

### Reading input into an array
```cpp
for (int i = 0; i < n; i++) cin >> a[i];
```

### Range-based for loop (C++11)
```cpp
for (int x : a) cout << x << " ";     // x is a COPY of each element
for (int &x : a) x = x * 2;           // &x refers to the element, so this changes the array
```
Without `&`, changing `x` only changes the copy; the array stays the same.

### Worked example: traversing backwards and skipping
```cpp
int a[6] = {4, 8, 15, 16, 23, 42};
for (int i = 5; i >= 0; i -= 2) cout << a[i] << " ";
```
| i | a[i] | printed so far |
|---|------|----------------|
| 5 | 42 | 42 |
| 3 | 16 | 42 16 |
| 1 | 8 | 42 16 8 |
| −1 | loop stops | |

## 6.6 Common Array Algorithms
### Sum and average
```cpp
int sum = 0;
for (int i = 0; i < n; i++) sum += a[i];
double avg = (double)sum / n;
```
Two traps: `sum` must start at 0 (a local `int sum;` holds garbage), and the cast is needed, because `sum / n` alone is integer division.

### Maximum / minimum
```cpp
int mx = a[0];
for (int i = 1; i < n; i++) if (a[i] > mx) mx = a[i];
```
(Initialise with `a[0]`, not 0, since all values could be negative.)

**Trace** `a = {-7, -3, -9, -4}`:
| i | a[i] | a[i] > mx? | mx |
|---|------|-----------|----|
| start | | | −7 |
| 1 | −3 | yes | −3 |
| 2 | −9 | no | −3 |
| 3 | −4 | no | −3 |

Answer: −3. If `mx` had started at 0, no element would beat it, and the wrong answer 0 would be printed.

To find **where** the maximum is, keep its index instead: `int pos = 0; ... if (a[i] > a[pos]) pos = i;`. With `>` the **first** largest wins; with `>=` the **last** one wins.

### Reverse an array (swap ends)
```cpp
for (int i = 0; i < n / 2; i++) swap(a[i], a[n - 1 - i]);
```
**Why n / 2?** Each swap fixes two elements, one at each end. After n / 2 swaps the two ends meet in the middle. If the loop went all the way to n, the second half would swap everything back, and the array would end up unchanged.

**Trace** `{1, 2, 3, 4, 5}`, n = 5, n / 2 = 2:
| i | swap | array after |
|---|------|-------------|
| 0 | a[0] ↔ a[4] | 5 2 3 4 1 |
| 1 | a[1] ↔ a[3] | 5 4 3 2 1 |
The middle element `3` stays put.

### Count / frequency
Count of even numbers; or frequency array `freq[a[i]]++`.

**Worked example: frequency array** (values known to be 0 … 4)
```cpp
int a[7] = {2, 4, 2, 0, 4, 2, 1};
int freq[5] = {0};
for (int i = 0; i < 7; i++) freq[a[i]]++;
// freq = {1, 1, 3, 0, 2}
```
Each value is used **as an index** into `freq`. `freq[2]` is 3 because 2 appears three times. The `freq` array must be big enough for the largest value, and must start at zero.

### Insert at position / delete from position
Shift elements to make room (insert) or close the gap (delete). Both cost **O(n)**.

**Insert 99 at index 1** in `{10, 20, 30, 40}` (array has room for 5, n = 4):
```cpp
for (int i = n; i > pos; i--) a[i] = a[i - 1];   // shift right, starting from the END
a[pos] = 99; n++;
// {10, 99, 20, 30, 40}
```
Shift from the **end** backwards. If you start at the front, you copy 20 over 30, then 20 over 40, and lose the data.

**Delete index 1** from `{10, 20, 30, 40}`:
```cpp
for (int i = pos; i < n - 1; i++) a[i] = a[i + 1];   // shift left, from the gap forwards
n--;
// {10, 30, 40}
```

### Other common patterns
| Task | Idea |
|------|------|
| Prefix sums | `p[i] = p[i-1] + a[i]`; sum of a range in O(1) afterwards |
| Rotate left by one | save `a[0]`, shift everything left, put the saved value at the end |
| Second largest | keep `first` and `second`; when a new max arrives, the old max becomes `second` |
| Check if sorted | `a[i] > a[i+1]` for any i < n−1 means not sorted |

## 6.7 Searching
### Linear Search: O(n), works on any array
```cpp
int pos = -1;
for (int i = 0; i < n; i++) if (a[i] == key) { pos = i; break; }
```
- Best case: the key is first (1 comparison). Worst case: the key is last or missing (n comparisons).
- `pos = -1` is a **sentinel**: −1 can never be a valid index, so it means "not found".
- Without `break`, the loop keeps going and `pos` ends up as the **last** match.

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

### Why does binary search work, and why so fast?
Because the array is sorted, one comparison with the middle tells you which **half** cannot contain the key, and you throw that half away. Each step halves the search space: 1024 → 512 → 256 → … → 1, which is 10 steps, since 2¹⁰ = 1024. For 1,000,000 elements it needs about **20** comparisons, while linear search may need 1,000,000.

| n | linear search (worst) | binary search (worst, about log₂ n) |
|---|-----------------------|-------------------------------------|
| 16 | 16 | 5 |
| 1,000 | 1,000 | 10 |
| 1,000,000 | 1,000,000 | 20 |

### Worked example: a key that is not there
Same array, key = 10:
| low | high | mid | a[mid] | Action |
|-----|------|-----|--------|--------|
| 0 | 9 | 4 | 16 | 10 < 16 → high = 3 |
| 0 | 3 | 1 | 5 | 10 > 5 → low = 2 |
| 2 | 3 | 2 | 8 | 10 > 8 → low = 3 |
| 3 | 3 | 3 | 12 | 10 < 12 → high = 2 |
| 3 | 2 | | | low > high → stop, return −1 |

### Details that exam questions test
- `while (low <= high)`, not `<`: with `<`, the last remaining element (low == high) is never checked.
- `high = mid - 1` and `low = mid + 1`: writing `high = mid` can loop forever.
- `mid = low + (high - low) / 2` gives the same value as `(low + high) / 2`, but it cannot overflow when low and high are huge.
- On an **unsorted** array binary search does not crash; it simply may give the wrong answer.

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

**Why `n - 1 - i`?** After pass i, the last i elements are already the biggest and in place, so there is no need to compare them again. The inner loop also stops at `n - 1` (not n) so that `a[j+1]` stays inside the array.

**Counting comparisons:** the basic version always makes (n−1) + (n−2) + … + 1 = n(n−1)/2 comparisons. For n = 5 that is 4 + 3 + 2 + 1 = **10**.

**The "already sorted" flag:**
```cpp
for (int i = 0; i < n - 1; i++) {
    bool swapped = false;
    for (int j = 0; j < n - 1 - i; j++)
        if (a[j] > a[j+1]) { swap(a[j], a[j+1]); swapped = true; }
    if (!swapped) break;      // no swaps in a whole pass → already sorted
}
```
On a sorted array this does one pass of n − 1 comparisons and stops: **O(n)**.

### Selection Sort (find the minimum, put it first)
```cpp
for (int i = 0; i < n - 1; i++) {
    int min = i;
    for (int j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;
    swap(a[i], a[min]);
}
```
**O(n²)**; at most n−1 swaps.

**Trace** `{29, 10, 14, 37, 13}`:
| i | smallest in a[i..4] | swap | array after |
|---|---------------------|------|-------------|
| 0 | 10 (index 1) | a[0] ↔ a[1] | 10 29 14 37 13 |
| 1 | 13 (index 4) | a[1] ↔ a[4] | 10 13 14 37 29 |
| 2 | 14 (index 2) | none needed | 10 13 14 37 29 |
| 3 | 29 (index 4) | a[3] ↔ a[4] | 10 13 14 29 37 |

Selection sort always makes n(n−1)/2 comparisons, even on sorted data, so its best case is still O(n²). Its strength is the small number of swaps, which matters when moving data is expensive.

### Insertion Sort (like sorting playing cards in your hand)
Take the next element and insert it into its correct place in the sorted left part. **O(n²)** worst, **O(n)** best; good for nearly sorted data.

```cpp
for (int i = 1; i < n; i++) {
    int key = a[i], j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }   // shift bigger ones right
    a[j + 1] = key;
}
```
**Trace** `{4, 3, 5, 1}`:
| i | key | sorted left part after inserting key |
|---|-----|--------------------------------------|
| 1 | 3 | 3 4 · 5 1 |
| 2 | 5 | 3 4 5 · 1 (5 is already in place: 1 comparison) |
| 3 | 1 | 1 3 4 5 (1 shifts past all three) |

On sorted data each new key needs just one comparison, which is why the best case is O(n).

### Summary of the three simple sorts
| Sort | Best | Worst | Swaps / moves | Note |
|------|------|-------|---------------|------|
| Bubble | O(n) with flag | O(n²) | many swaps | largest reaches the end each pass |
| Selection | O(n²) | O(n²) | at most n − 1 swaps | smallest reaches the front each pass |
| Insertion | O(n) | O(n²) | shifts | best for nearly sorted data |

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

### Why row-major matters: the address formula
In memory, `g[2][3]` is really one long row: `1 2 3 4 5 6`. Row 0 comes first, then row 1. For an array with C columns:

**Address of `m[i][j]` = base + (i × C + j) × sizeof(element)**

Worked example: `int m[3][4]` starts at 1000 (4-byte ints). Where is `m[1][2]`?
1. Elements before it: i × C + j = 1 × 4 + 2 = 6.
2. Address = 1000 + 6 × 4 = **1024**.

Note that the formula uses the number of **columns**, not rows. This is why a function needs the column size (see 6.10).

### Worked example: sum of the main diagonal
```cpp
int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int d = 0, ad = 0;
for (int i = 0; i < 3; i++) { d += m[i][i]; ad += m[i][2 - i]; }
// d = 1 + 5 + 9 = 15,  ad = 3 + 5 + 7 = 15
```

### Partial initialisation in 2D
`int t[2][3] = {{1}, {4, 5}};` gives rows `1 0 0` and `4 5 0`: each inner brace fills its own row, and the gaps become 0. Without inner braces, `int u[2][3] = {1, 2, 3, 4};` fills row by row: `1 2 3` and `4 0 0`.

### Matrix product size and cost
A (r × n) times B (n × c) gives C (r × c). The inner sizes must match. Each of the r × c results needs n multiplications, so the total is r × n × c; for square n × n matrices, n³ multiplications. A 2 × 3 matrix times a 3 × 4 matrix gives a 2 × 4 matrix, using 2 × 3 × 4 = 24 multiplications.

## 6.10 Arrays and Functions
```cpp
void printArray(int arr[], int n) { ... }     // size must be passed separately
void modify(int arr[], int n) { arr[0] = 99; }
```
- Arrays are passed by **address (like by reference)**: the function **modifies the original**.
- Inside the function, `sizeof(arr)` gives the **pointer size**, not the array size, so always pass `n`.
- For 2D arrays the **column size must be given**: `void f(int m[][4], int rows)`.

### Why does this happen? "Array decay"
When you pass an array, C++ does not copy all its elements. It passes only the address of the first element, so `int arr[]` in a parameter list really means `int *arr`. This is called **decay**. Two results follow:
1. The function works on the **same memory** as the caller, so changes are seen outside.
2. The function no longer knows how long the array is: `sizeof(arr)` is the size of a pointer (8 bytes on a typical 64-bit system).

To stop a function from changing the array, write `const int arr[]`. Then `arr[0] = 99;` is a compile error.

A function cannot return a local array (it is destroyed when the function ends). Return a `vector`, or fill an array the caller passes in.

### Worked example
```cpp
void addOne(int arr[], int n) { for (int i = 0; i < n; i++) arr[i]++; }
int main() {
    int a[3] = {1, 2, 3};
    addOne(a, 3);
    cout << a[0] << a[1] << a[2];   // 234
}
```
Compare with a plain `int`: `void f(int x) { x++; }` does **not** change the caller's variable, because an `int` is passed by value.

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

### Trace the vector example
| Step | v | v.size() |
|------|---|----------|
| `vector<int> v;` | (empty) | 0 |
| `push_back(10)` | 10 | 1 |
| `push_back(20)` | 10 20 | 2 |
| `pop_back()` | 10 | 1 |
| `insert(v.begin() + 1, 5)` | 10 5 | 2 |
| `erase(v.begin())` | 5 | 1 |

### More vector facts
```cpp
vector<int> a(4);        // 4 elements, all 0
vector<int> b(4, 7);     // 4 elements, all 7: {7, 7, 7, 7}
vector<int> c = {4, 7};  // 2 elements: {4, 7}
vector<int> d = c;       // a real, independent copy (unlike raw arrays)
```
- `v[i]` does **not** check bounds (like an array); `v.at(i)` throws `out_of_range`.
- `v.size()` returns an **unsigned** type. `for (int i = 0; i <= v.size() - 1; i++)` on an empty vector is a trap: `0 - 1` wraps to a huge number.
- `push_back` is fast on average (amortised O(1)). When the vector is full it allocates a bigger block (usually about double) and copies the elements across; `capacity()` ≥ `size()` always.
- `insert` and `erase` in the middle shift elements, so they cost O(n), just like with arrays.
- `sort(v.begin(), v.end());` (from `<algorithm>`) sorts a vector in O(n log n).
- Passing a vector to a function **copies** it unless you write `vector<int> &v`. This is the opposite of raw arrays.

### Python lists in one table (for language-neutral questions)
| Python | Meaning | C++ equivalent |
|--------|---------|----------------|
| `len(a)` | number of elements | `v.size()` |
| `a.append(x)` | add at end | `v.push_back(x)` |
| `a.pop()` | remove and return last | `v.back()` then `v.pop_back()` |
| `a[-1]` | last element | `v.back()` or `v[v.size()-1]` |
| `a.insert(i, x)` | insert at index i | `v.insert(v.begin()+i, x)` |
| `b = a` | **same** list, two names | (a vector copy would be independent) |
| `b = a[:]` or `a.copy()` | independent copy | `vector<int> b = a;` |

## 6.12 Common Mistakes to Avoid
1. **Using index n:** in an array of size n the last index is n − 1; `i <= n` reads one past the end.
2. **Believing `int a[5] = {7};` fills with 7:** only `a[0]` is 7; the rest are 0.
3. **Forgetting local arrays hold garbage:** `int a[5];` inside a function is not zeroed, and neither is `int sum;`.
4. **Starting max at 0:** fails when all values are negative. Start with `a[0]`.
5. **Reversing with a loop up to n:** the second half swaps everything back. Stop at n / 2.
6. **Binary search on unsorted data:** it gives wrong answers silently. Sort first.
7. **Writing `while (low < high)`:** misses the case when one element is left.
8. **Using `sizeof(arr)` inside a function:** it gives the pointer size. Pass n.
9. **Expecting a function to get a copy of an array:** raw arrays are passed by address, so the caller's data changes. (A `vector` passed without `&` *is* copied.)
10. **Shifting the wrong way when inserting:** shift from the end towards the gap, or you overwrite data.
11. **Mixing up rows and columns:** `m[i][j]` is row i, column j; the address formula uses the number of columns.
12. **Range-for without `&` to modify:** `for (int x : a) x *= 2;` changes only copies.

## 6.13 Check Yourself (answers below)
1. `int a[6] = {5, 10};` What is `a[1] + a[5]`?
2. `int a[8]` starts at address 500 and an int is 4 bytes. What is the address of `a[3]`?
3. How many comparisons does basic bubble sort (no flag) make on 6 elements?
4. In the binary search trace for key 23 above, how many times was `a[mid]` compared with the key before it was found?
5. `int m[4][5]` starts at 0 (4-byte ints). What is the address of `m[2][3]`?
6. A function `void f(int arr[], int n)` sets `arr[0] = 0`. After `f(x, 3)` in `main`, has `x[0]` changed?

**Answers:**

1. `10` (a[1] is 10 and a[5] is 0, because missing values become 0).
2. `512` (500 + 3 × 4).
3. `15` (5 + 4 + 3 + 2 + 1).
4. 3 times (mid = 4, 7, then 5, where it matched).
5. `52` ((2 × 5 + 3) × 4 = 13 × 4).
6. Yes. The array is passed by address, so the function changes the caller's array.

## 6.14 Quick Revision Box
- Index 0 … n−1; contiguous memory; same type; no bounds checking.
- Address(a[i]) = base + i × size. 2D: base + (i × columns + j) × size.
- `{1, 2}` fills the rest with 0; `{7}` sets only the first to 7; local arrays without `=` hold garbage.
- `sizeof(a) / sizeof(a[0])` counts elements only for a real array, not a parameter.
- Out of bounds in C/C++ is undefined behaviour; Java throws an exception; Python raises `IndexError`.
- Max/min: start with `a[0]`. Reverse: swap up to n / 2. Insert: shift from the end.
- Linear search O(n); binary search O(log n) needs sorted data (`low <= high`, `mid ± 1`).
- Bubble/selection/insertion = O(n²). Bubble with a flag and insertion are O(n) on sorted data; selection does at most n − 1 swaps.
- 2D: `a[row][col]`, row-major; arrays passed by address; vectors resize.
- `vector`: `push_back`, `pop_back`, `size()`, `at()` checks bounds; passed by value unless you use `&`.

---

# 7. Functions and the Call Stack

## 7.1 The Big Idea
A **function** is a **named, reusable block of code** that performs one task. It lets you **break big problems into small pieces**, avoid repetition, and test parts separately.

Three questions decide almost every NSCT item on this topic:
1. **What goes in?** Is the function given a *copy* of the value or the *original* variable?
2. **What lives where?** Which variable does a name refer to (local, global, static, parameter), and how long does it live?
3. **What is on the stack right now?** Which calls are waiting, and in what order do they finish?

If you can answer these three by tracing on paper, you can predict the output of any function code in the test.

### Analogy: A kitchen appliance / a specialist
A blender: you give it **inputs** (fruit), it does its job, and gives an **output** (juice). You don't need to know how it works inside, just how to use it. In programs, `sqrt(25)` works the same way.

### Why do we bother with functions?
- **Write once, use many times.** If the same 10 lines appear in 5 places, a bug must be fixed 5 times. In a function it is fixed once.
- **Hide details.** The caller only needs the name, the inputs and the output (the *interface*), not the body.
- **Test in small pieces.** You can check `isPrime(7)` alone before trusting the whole program.
- **Read like a story.** `readMarks(); computeGrade(); printReport();` is easier to follow than 300 lines in `main`.

> **How to study this chapter:** for each code box, cover the comment, trace the output on paper (write down every variable and every call), then check.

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

### Why does a prototype matter?
C++ reads a file **from top to bottom**. If `main` calls `add` and the compiler has not yet seen `add`, it does not know the return type or the parameters, so it reports an error. A prototype is a promise: "a function with this name and these parameter types exists; its body comes later."
```cpp
int add(int, int);           // prototype: names of parameters are optional here

int main() {
    cout << add(3, 4);       // OK: the compiler already knows add
}

int add(int x, int y) {      // definition after main
    return x + y;
}
```

### Worked example: the arguments are matched by position
```cpp
int diff(int a, int b) { return a - b; }

int main() {
    int a = 2, b = 9;
    cout << diff(b, a);      // 7, not -7
}
```
1. The **first** argument (`b`, value 9) goes into the **first** parameter `a`.
2. The **second** argument (`a`, value 2) goes into the parameter `b`.
3. Inside the function `a - b` is `9 - 2 = 7`.

The names in `main` and the names in the function are **unrelated**. Only the order counts.

### Worked example: `return` ends the function at once
```cpp
int firstEven(int n) {
    for (int i = 1; i <= n; i++) {
        if (i % 2 == 0) return i;    // leaves the function immediately
    }
    return -1;                        // only reached if no even number was found
}
// firstEven(7) → 2      firstEven(1) → -1
```
`return` does not just leave the loop (that is `break`); it leaves the **whole function**.

### Returning the wrong type
The return value is converted to the **declared return type**:
```cpp
int half(int n) { return n / 2.0; }   // 7 / 2.0 = 3.5, converted to int → 3
```
And a non-`void` function that reaches its closing brace without `return` gives an **undefined** value in C++ (Java refuses to compile it).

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
When you pass an array, the function receives the **address of its first element**, not a copy. So changes to the elements inside the function change the caller's array, even without `&`.
```cpp
void zeroFirst(int arr[]) { arr[0] = 0; }
int main() { int m[3] = {4, 5, 6}; zeroFirst(m); cout << m[0]; }   // prints 0
```
Inside the function `sizeof(arr)` is the size of a **pointer** (8 bytes on a 64-bit system), not of the array, so always pass the length as a separate parameter.

### (e) `const` parameters
`void print(const string &s)` → efficient (no copy) and the function can't modify `s`.

### Why does it work like this?
A parameter is a **new local variable** inside the function's own frame. With pass by value, the argument's value is **copied** into that new variable, so the two are separate boxes in memory. A reference parameter (`int &n`) is **not a new box**; it is a second name (an alias) for the caller's box. A pointer parameter is a new box that holds the **address** of the caller's box, so `*p` reaches back to the original.

| Way | Header | Call | Can change the caller's variable? | Copy made? |
|-----|--------|------|-----------------------------------|------------|
| By value | `void f(int n)` | `f(a)` | No | Yes (of the value) |
| By reference | `void f(int &n)` | `f(a)` | Yes | No |
| By pointer | `void f(int *p)` | `f(&a)` | Yes, through `*p` | Yes (of the address) |
| By const reference | `void f(const int &n)` | `f(a)` | No (compile error if it tries) | No |

### Worked example: one reference, one value
```cpp
void update(int &x, int y) {
    x = x + y;
    y = 0;
}
int main() {
    int a = 3, b = 4;
    update(a, b);
    cout << a << " " << b;   // 7 4
}
```
| Step | x (alias of a) | y (copy of b) | a | b |
|------|----------------|---------------|---|---|
| Enter `update` | 3 | 4 | 3 | 4 |
| `x = x + y` | 7 | 4 | 7 | 4 |
| `y = 0` | 7 | 0 | 7 | 4 |
| Return to `main` | (gone) | (gone) | **7** | **4** |

### Worked example: changing the pointer versus changing what it points to
```cpp
void f(int *p) {
    *p = 50;       // changes the caller's variable
    p = nullptr;   // changes only the local copy of the address
}
int main() { int a = 1; int *q = &a; f(q); cout << a << " " << (q != nullptr); }  // 50 1
```
The pointer itself is passed **by value**. Changing `*p` reaches the original; changing `p` does not change `q` in `main`.

### Reference parameters need a variable
`void change(int &n)` cannot be called as `change(5)` or `change(a + 1)`: a non-const reference must bind to a real variable (an *lvalue*). A `const int &` parameter **can** accept `5` or `a + 1`.

### Other languages (read for language-neutral questions)
| Language | What really happens |
|----------|---------------------|
| **C** | Only pass by value. To change the caller's variable, pass a pointer (`&a`). There are no `&` references. |
| **Java** | Always pass by value. For objects and arrays, the value copied is the *reference*, so a method can change the object's contents, but reassigning the parameter does not affect the caller. |
| **Python** | Names are passed as references to objects. A list can be changed in place (`items.append(3)` is seen by the caller), but `items = [9]` only rebinds the local name. Integers and strings cannot be changed in place, so they behave like pass by value. |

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

### Rules for default arguments
1. Defaults must be at the **right end** of the list. `void f(int a = 1, int b);` is an error. `void f(int a, int b = 1);` is fine.
2. Arguments fill parameters **from the left**. You cannot skip one in the middle: for `void g(int a, int b = 2, int c = 3)`, `g(1, , 5)` is illegal.
3. Give the default **once**, usually in the prototype, not again in the definition.

```cpp
int vol(int l, int w = 2, int h = 3) { return l * w * h; }
// vol(4)       → 4 * 2 * 3 = 24
// vol(4, 5)    → 4 * 5 * 3 = 60
// vol(4, 5, 6) → 4 * 5 * 6 = 120
```

### How does the compiler pick an overload?
It looks at the **types of the arguments** in the call:
- `area(4)` → the `int` version (exact match).
- `area(2.5)` → the `double` version.
- `area(3, 5)` → the two-parameter version.
- A call that matches two versions equally well (for example `f(5)` when only `f(long)` and `f(double)` exist) is **ambiguous** and does not compile.
- A `char` argument with `f(int)` and `f(double)` available goes to `f(int)` (char → int is a promotion, which is a better match than a conversion to double).

### Why can't return type alone separate overloads?
In `area(4);` the result may be ignored, so the compiler has nothing to tell it which return type you wanted. Only the argument list is always visible at the call.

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

### Scope versus lifetime: two different questions
- **Scope** asks: *where in the code can I use this name?* (a compile-time idea)
- **Lifetime** asks: *how long does the box exist in memory?* (a run-time idea)

A static local has **small scope** (only its function) but **long lifetime** (the whole program). That is exactly why it can count calls.

*Analogy: a static local is a notebook kept in one office drawer. Only people in that office can read it, but it stays there overnight, so tomorrow's entry continues from yesterday's. An ordinary local is a whiteboard wiped clean every time the meeting ends.*

### Worked example: global, shadowing local and the scope operator
```cpp
int x = 10;                 // global
void show() {
    int x = 3;              // local x hides the global x
    cout << x << " " << ::x;   // 3 10   (:: reaches the global)
}
int main() { show(); x = x + 1; cout << " " << x; }   // full output: 3 10 11
```
1. In `show`, the name `x` means the **nearest** declaration, the local `3`.
2. `::x` names the global explicitly, so it prints `10`.
3. Back in `main` there is no local `x`, so `x` is the global: `10 + 1 = 11`.

### Worked example: a static local versus an ordinary local
```cpp
int f() {
    int a = 0;          // re-created as 0 on EVERY call
    static int s = 0;   // created and set to 0 only ONCE
    a++; s++;
    return a * 10 + s;
}
// f() → 11, f() → 12, f() → 13
```
| Call | a after `a++` | s after `s++` | returns |
|------|---------------|---------------|---------|
| 1st | 1 | 1 | 11 |
| 2nd | 1 | 2 | 12 |
| 3rd | 1 | 3 | 13 |

### Block scope
A variable declared inside `{ }` (for example inside a loop or an `if`) exists only inside those braces. `for (int i = 0; ...)` — `i` cannot be used after the loop ends.

### Dangling references: a lifetime bug
```cpp
int* bad() { int t = 5; return &t; }   // t dies when bad() returns
```
Using the returned pointer is **undefined behaviour**, because the frame that held `t` has been popped. Return the value itself, or use a `static` or a heap object instead.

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

### Why a stack and not some other structure?
The function called **last** always finishes **first**: `square` must return before `sumSquares` can finish, and `sumSquares` before `main`. That is exactly LIFO, so a stack fits perfectly. Pushing and popping a frame is also very cheap: the CPU just moves one register (the *stack pointer*) up or down.

### Key facts about the stack
- The **deepest** the stack gets is the number of calls that are *active at the same time*, not the total number of calls ever made. In the example above, 4 calls happen in total (main, sumSquares, square, square), but at most **3 frames** exist together.
- Stack memory is limited (often about **1 MB on Windows** and **8 MB on Linux** by default). Big local arrays and very deep recursion use it up.
- Memory from `new` / `malloc` lives on the **heap**, not the stack, and survives after the function returns.

### Worked example: order of output with nested calls
```cpp
void c() { cout << "C "; }
void b() { cout << "B1 "; c(); cout << "B2 "; }
void a() { cout << "A1 "; b(); cout << "A2 "; }
int main() { a(); }          // A1 B1 C B2 A2
```
Each function prints its first line, then **pauses** while the inner call runs, then prints its second line when the inner frame is popped. The output is "inside out": A1 B1 C B2 A2.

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

### Why does recursion work?
Trust the smaller call. To write `fact(n)`, assume `fact(n - 1)` already gives the right answer, and only ask: "how do I build the answer for `n` from it?" The base case makes sure the chain of "assume" ends somewhere real. This is the same idea as proof by induction in maths.

### Worked example: GCD traced
```cpp
int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}
// gcd(48, 18)
```
| Call | a | b | a % b | next call |
|------|---|---|-------|-----------|
| 1 | 48 | 18 | 12 | gcd(18, 12) |
| 2 | 18 | 12 | 6 | gcd(12, 6) |
| 3 | 12 | 6 | 0 | gcd(6, 0) |
| 4 | 6 | 0 | — | base case: return **6** |

The answer 6 is passed straight back up through every frame unchanged.

### Worked example: print before versus print after the call
```cpp
void down(int n) { if (n == 0) return; cout << n << " "; down(n - 1); }
void up(int n)   { if (n == 0) return; up(n - 1); cout << n << " "; }
// down(3) prints 3 2 1      up(3) prints 1 2 3
```
- In `down`, each call prints **before** going deeper, so the biggest number appears first (printed while winding).
- In `up`, each call prints **after** the deeper call returns, so the smallest number appears first (printed while unwinding).

### Worked example: counting the calls of the slow Fibonacci
Calls made by `fib(n)`, written C(n): C(0) = C(1) = 1 and C(n) = 1 + C(n − 1) + C(n − 2).

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| fib(n) | 0 | 1 | 1 | 2 | 3 | 5 | 8 |
| calls C(n) | 1 | 1 | 3 | 5 | 9 | 15 | 25 |

The number of calls grows almost as fast as 2ⁿ, but the stack depth for `fib(n)` is only about **n**, because only one path down the call tree is active at any moment.

### Worked example: sum of digits by recursion
```cpp
int digitSum(int n) {
    if (n < 10) return n;                 // one digit left
    return n % 10 + digitSum(n / 10);     // last digit + the rest
}
// digitSum(472) = 2 + digitSum(47) = 2 + (7 + digitSum(4)) = 2 + 7 + 4 = 13
```

### How deep, how many, how fast?
| Function | Recursive calls per call | Depth | Total calls | Time |
|----------|--------------------------|-------|-------------|------|
| `fact(n)`, `sum(n)` | 1, with n − 1 | n | n | O(n) |
| `pow(b, e)` simple | 1, with e − 1 | e | e + 1 | O(e) |
| fast power with e / 2 | 1, with e / 2 | log₂ e | about log₂ e | O(log e) |
| binary search | 1, half the range | log₂ n | about log₂ n | O(log n) |
| naive `fib(n)` | 2 | n | about 2ⁿ | exponential |
| Tower of Hanoi | 2, with n − 1 | n | 2ⁿ − 1 moves | O(2ⁿ) |

Peak stack use ≈ **depth × frame size**. For example, 1,000 levels × 48 bytes per frame ≈ 48 KB.

## 7.8 Other Function Concepts
- **`inline` functions:** suggestion to substitute the body at the call site (saves call overhead).
- **Function pointers, lambdas** (advanced).
- **`main` with arguments:** `int main(int argc, char *argv[])` for command-line arguments.
- **Pure function:** same input → same output, no side effects.
- **Modular design:** one function = one job; meaningful names; keep short.

### More detail on these ideas
- **`inline`** is only a *request*; the compiler may ignore it (for example for a recursive function). It is best for tiny functions called very often.
- **`argc` and `argv`:** running `./prog in.txt 5` gives `argc = 3`, with `argv[0] = "./prog"`, `argv[1] = "in.txt"`, `argv[2] = "5"`. Every argument arrives as text, so `"5"` must be converted (for example with `atoi` or `stoi`).
- **A lambda** is a small function without a name, written where it is used:
```cpp
auto twice = [](int n) { return 2 * n; };
cout << twice(6);       // 12
```
- **A side effect** is anything a function does besides returning a value: printing, changing a global, changing a reference parameter, writing a file. A pure function has none, so you can test it with input and expected output alone.

## 7.9 Common Mistakes to Avoid
1. **Expecting pass by value to change the original.** `void inc(int n) { n++; }` does nothing to the caller's variable. Use `int &n`.
2. **Mixing up `&` in two places.** In a header, `int &n` means "reference parameter". In a call, `f(&a)` means "address of a", which needs a pointer parameter `int *p`.
3. **Thinking the names must match.** Arguments go to parameters by **position**, never by name.
4. **Forgetting that `return` leaves the whole function**, not only the loop.
5. **Ignoring the return-type conversion.** `int f() { return 2.9; }` returns `2`.
6. **Putting a default argument before a non-default one.** `void f(int a = 0, int b)` does not compile.
7. **Overloading on return type alone.** `int g(int)` and `double g(int)` cannot both exist.
8. **Forgetting that `static` initialises once.** The line `static int c = 0;` does not reset `c` on later calls.
9. **Missing or unreachable base case.** `fact(n)` with `return n * fact(n - 1);` and no stop condition, or a base case `n == 0` when the input goes down by 2 from an odd number, leads to stack overflow.
10. **Confusing total calls with stack depth.** Naive `fib(5)` makes 15 calls but the stack is at most 5 frames deep (plus `main`).
11. **Returning the address of a local variable.** The frame is popped, so the pointer dangles.
12. **Using `sizeof` on an array parameter.** Inside the function it gives the pointer size, not the array size.

## 7.10 Check Yourself (answers below)
1. What does this print?
```cpp
void f(int a, int &b) { a = a * 2; b = b * 2; }
int main() { int x = 3, y = 4; f(x, y); cout << x << " " << y; }
```
2. For `int vol(int l, int w = 2, int h = 3)`, what is `vol(5, 4)`?
3. A function `tick()` has `static int n = 10;` and `return n--;`. What do three calls return?
4. What does `up(4)` print, where `up(n)` calls `up(n - 1)` first and prints `n` after (base case `n == 0`)?
5. How many times is `fib` called in total for naive `fib(4)`, and what is the maximum number of `fib` frames on the stack at once?
6. Why does `int g(int x); double g(int x);` fail to compile?

**Answers:**

1. `3 8` (a is a copy, b is an alias of y).
2. `60` (5 × 4 × 3; only h uses its default).
3. `10`, `9`, `8` (n-- returns the old value, and n keeps its value between calls).
4. `1 2 3 4` (each value is printed while the stack unwinds).
5. 9 calls in total; at most 4 `fib` frames at once (fib(4) → fib(3) → fib(2) → fib(1)).
6. The two differ only in return type, and overloads must differ in their parameter lists.

## 7.11 Quick Revision Box
- Prototype, definition, call; parameters (formal) vs arguments (actual). Arguments match parameters **by position**.
- `return` ends the whole function; the value is converted to the declared return type.
- By value = copy; by reference/pointer = original changes. Arrays always pass as an address.
- `const T &` = no copy and no changes; it can accept a literal like `5`.
- Defaults go at the right end; overloads differ in parameter lists, never only in return type.
- Local vs global vs static. Static keeps value between calls; a local shadows a global; `::x` reaches the global.
- Call stack = LIFO of frames (return address, parameters, locals, saved registers). Stack depth = calls active at once, not total calls.
- Recursion needs a **base case** and progress toward it; otherwise stack overflow. Print before the call → winding order; print after → unwinding order.
- Naive `fib` is exponential; `fact`, `sum` are linear; halving recursion (binary search, fast power) is logarithmic.
- C passes only by value (use pointers); Java passes by value (object references are copied); Python lists can be changed in place but rebinding a parameter does not affect the caller.

---

# 8. Strings

## 8.1 The Big Idea
A **string** is a **sequence of characters** (text). Computers have no real "text" type at the lowest level; strings are built from characters stored one after another.

Every character is really a small number (its ASCII code). So a string is just a row of small numbers in memory, side by side. Everything in this chapter follows from that one fact:
1. To know **where a string ends**, C and C++ put a special character `'\0'` (the number 0) after the last letter.
2. A C-style string is an **array**, so the array rules apply: you cannot assign or compare whole arrays with `=` or `==`.
3. C++ wraps all of this inside the **`string` class**, which remembers its own length and grows by itself, so it is easier and safer.

### Analogy: Beads on a thread
Each bead is a character; the thread is the string; a special **end bead (`'\0'`)** marks where the thread stops.

> **How to study this chapter:** for each code box, cover the comment, work out the output on paper, then check. Draw the array as a row of boxes with index numbers under them. Most string questions are answered by drawing those boxes.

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

### Why does it work like this?
An array does not store its own length. When you pass `s1` to a function, the function receives only the **address of the first character**. It has no idea how many characters follow. The `'\0'` is an agreement: "keep reading until you meet a 0". Every C-string function (`strlen`, `strcpy`, `cout <<` on a `char` array) walks forward one character at a time and stops at the first `'\0'`.

That is also why a missing `'\0'` is dangerous: the function keeps walking past the end of the array into whatever memory comes next.

```cpp
char bad[3] = {'C', 'a', 't'};   // no room for '\0': NOT a valid C-string
cout << bad;                     // undefined behaviour: may print "Cat" plus garbage
```

### Worked example: `strlen` versus `sizeof`
```cpp
char a[] = "Pak";     // compiler sizes it: 3 letters + '\0' = 4
char b[10] = "Pak";   // you chose 10 boxes; 3 letters, then 7 '\0's
cout << strlen(a) << " " << sizeof(a);   // 3 4
cout << strlen(b) << " " << sizeof(b);   // 3 10
```
| Array | Boxes in memory | `strlen` (letters before first `\0`) | `sizeof` (bytes reserved) |
|-------|-----------------|------|------|
| `a` | `P a k \0` | 3 | 4 |
| `b` | `P a k \0 \0 \0 \0 \0 \0 \0` | 3 | 10 |

`strlen` is about the **text**; `sizeof` is about the **box size**. They agree only by accident.

### Input / Output
```cpp
char name[30];
cin >> name;              // reads ONE word (stops at space)
cin.getline(name, 30);    // reads a whole line including spaces
cout << name;
```
C: `scanf("%s", name);` (one word), `fgets(name, 30, stdin);` (a line; keeps the `\n`), `gets` is **dangerous** (removed).

**Trace:** the user types `Ali Khan` and presses Enter.

| Statement | What `name` holds | Left in the input |
|-----------|-------------------|-------------------|
| `cin >> name;` | `"Ali"` | ` Khan\n` |
| `cin.getline(name, 30);` (fresh input) | `"Ali Khan"` | nothing (the `\n` is read and thrown away) |
| `fgets(name, 30, stdin);` (fresh input) | `"Ali Khan\n"` | nothing (the `\n` is kept inside `name`) |

`cin.getline(name, 30)` stores **at most 29** characters, because one box is kept for the `'\0'`. `gets` was removed because it has no size limit at all, so a long line overflows the array.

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

### Why can't I use `==`?
The name of an array, used in an expression, turns into the **address of its first box**. Two different arrays live at two different addresses, so `s1 == s2` asks "are these the same array?", not "do they hold the same letters?". Even if both hold `"cat"`, the answer is false.

*Analogy: two houses can have identical furniture, but they still have different street addresses. `==` on C-strings compares the addresses; `strcmp` walks inside and compares the furniture.*

### Worked example: how `strcmp` decides
`strcmp` compares the strings **character by character, using ASCII codes**, and stops at the first difference (or when both end).

`strcmp("apple", "apply")`:

| Index | 0 | 1 | 2 | 3 | 4 |
|-------|---|---|---|---|---|
| first | a | p | p | l | e (101) |
| second | a | p | p | l | y (121) |
| same? | yes | yes | yes | yes | **no**: 101 < 121 |

Result: a **negative** number, so `"apple"` comes before `"apply"`. The exact value (−1, −20, ...) depends on the library, so test only `< 0`, `== 0` or `> 0`.

Two traps:
- **Uppercase comes before lowercase** in ASCII (`'Z'` = 90, `'a'` = 97). So `strcmp("Zoo", "apple")` is **negative**: "Zoo" sorts first.
- A **shorter prefix comes first**: `strcmp("car", "cart")` is negative, because `"car"` ends (`'\0'` = 0) where `"cart"` still has `'t'`.

### Worked example: `strcat` step by step
```cpp
char x[10] = "Hel";
strcat(x, "lo");
cout << x << " " << strlen(x) << " " << sizeof(x);   // Hello 5 10
```
1. `strcat` finds the `'\0'` of `x` at index 3.
2. It copies `'l'` to index 3, `'o'` to index 4, and a new `'\0'` to index 5.
3. `x` now reads `"Hello"`; its length is 5, but the array is still 10 bytes.

`strcat` never checks the size of `dest`. If `x` had been `char x[4]`, writing 6 bytes would overflow it.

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

### ASCII facts that make these work
| Characters | Codes | Useful trick |
|------------|-------|--------------|
| `'0'` to `'9'` | 48 to 57 | `ch - '0'` turns a digit character into its value: `'7' - '0'` = 7 |
| `'A'` to `'Z'` | 65 to 90 | `ch - 'A'` gives 0 to 25 (position in the alphabet) |
| `'a'` to `'z'` | 97 to 122 | lowercase = uppercase + 32 |
| `' '` (space) | 32 | |

Two details catch students:
- The `is...` functions return **non-zero for true** (not always 1) and 0 for false. Write `if (isdigit(c))`, never `if (isdigit(c) == 1)`.
- `toupper` and `tolower` **return an `int`**. `cout << toupper('a');` prints **65**, not `A`. Store the result in a `char` or cast it: `cout << (char)toupper('a');` prints `A`.
- `toupper` leaves anything that is not a lowercase letter unchanged: `toupper('5')` is `'5'`, `toupper('A')` is `'A'`.

### Worked example: classify each character
```cpp
char s[] = "R2-d2!";
int L = 0, D = 0, P = 0;
for (int i = 0; s[i] != '\0'; i++) {
    if (isalpha(s[i])) L++;
    else if (isdigit(s[i])) D++;
    else if (ispunct(s[i])) P++;
}
cout << L << D << P;     // 222
```
| i | char | letter? | digit? | punct? | L D P |
|---|------|---------|--------|--------|-------|
| 0 | R | yes | | | 1 0 0 |
| 1 | 2 | | yes | | 1 1 0 |
| 2 | - | | | yes | 1 1 1 |
| 3 | d | yes | | | 2 1 1 |
| 4 | 2 | | yes | | 2 2 1 |
| 5 | ! | | | yes | 2 2 2 |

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

### Trace of the code box above
| After | `c` holds | Why |
|-------|-----------|-----|
| `c = a + " " + b` | `Hello World` | 5 + 1 + 5 = 11 characters |
| `c.append("!")` | `Hello World!` | adds at the end |
| `c += "?"` | `Hello World!?` | same as append |
| `c.insert(5, ",")` | `Hello, World!?` | puts `,` **before** index 5 (the space) |
| `c.erase(0, 1)` | `ello, World!?` | removes 1 character starting at index 0 |
| `c.replace(0, 5, "Howdy")` | `Howdy World!?` | the 5 characters `ello,` are swapped for `Howdy` |
| `c.clear()` | (empty) | `c.empty()` is now true |

### Why does `string` behave so differently from `char[]`?
A `string` is an **object** that keeps three things inside: a pointer to its characters, its current **length**, and how much room it has. Because it knows its own length, `size()` is instant, `+` can make a new bigger string, and `==` is written (by the library) to compare the **letters**, not the addresses. You still get `[]` indexing because the letters are stored in a row, just like an array.

### More facts that come up in questions
| Fact | Example |
|------|---------|
| Two arguments of `substr` are **(start, length)**, not (start, end) | `string("Lahore").substr(1, 3)` → `"aho"` |
| `substr(start)` with one argument goes to the end | `string("Hello World").substr(6)` → `"World"` |
| A length past the end is cut short (no error) | `string("Hello World").substr(8, 100)` → `"rld"` |
| `find` returns the index of the **first** match | `string("Hello World").find('o')` → 4 |
| `rfind` returns the **last** match | `string("Hello World").rfind('o')` → 7 |
| Not found gives `string::npos` (a huge unsigned number) | always test `if (pos != string::npos)` |
| `s[i]` does not check the index; `s.at(i)` throws `out_of_range` | `s.at(99)` on a short string throws |
| `==`, `<`, `>` compare letter by letter by ASCII, like `strcmp` | `string("Zoo") < string("apple")` is true |
| `+` needs at least one `string` on each step | `"ab" + "cd"` does **not** compile (two `const char*`); `string("ab") + "cd"` works |
| `+` with a `char` adds one character | `string("ab") + 'c'` → `"abc"` |
| `length()` returns an **unsigned** type (`size_t`) | `s.length() - 1` on an empty string wraps to a huge number |

### Reading strings
```cpp
string s;
cin >> s;               // one word
getline(cin, s);        // whole line
```
> **Common bug:** after `cin >> n;` a leftover `'\n'` stays in the buffer; the next `getline` reads an empty line. Fix: `cin.ignore();` before `getline`.

**Trace of the bug.** The user types `21`, Enter, `Sara Ali`, Enter. The input buffer holds `21\nSara Ali\n`.

| Statement | Reads | Buffer after |
|-----------|-------|--------------|
| `cin >> n;` | `21` (stops before `\n`) | `\nSara Ali\n` |
| `getline(cin, s);` | everything up to the first `\n`, which is **nothing** | `Sara Ali\n` |

So `s` is `""`. With `cin.ignore();` before `getline`, the stray `\n` is thrown away first and `s` becomes `"Sara Ali"`.

### Conversions
- `stoi("123")` → 123, `stod("3.5")` → 3.5, `to_string(42)` → "42".
- C: `atoi`, `atof`, `sprintf`.

More detail:
- `stoi("42abc")` → 42 (it reads digits until the first non-digit). `stoi("abc")` throws `invalid_argument`.
- `atoi("abc")` returns **0** (no error is reported), which is why `stoi` is preferred.
- `"5" + 1` is **not** "51" in C++: `"5"` is a `const char*`, so `+ 1` moves the pointer to the `'\0'`, giving an empty string. Use `to_string(5) + "1"` or `string("5") + "1"`.

## 8.6 Traversing Strings
```cpp
for (int i = 0; s[i] != '\0'; i++) ...      // C-string
for (int i = 0; i < s.length(); i++) ...    // string class
for (char ch : s) ...                       // range-based
```
The range-based loop gives you a **copy** of each character. Changing `ch` does not change `s`. To change the string, use a reference: `for (char &ch : s) ch = toupper(ch);`

**Trace:** count the `'a'` characters in `"banana"` with `for (char ch : s) if (ch == 'a') k++;`

| ch | b | a | n | a | n | a |
|----|---|---|---|---|---|---|
| k after | 0 | 1 | 1 | 2 | 2 | 3 |

## 8.7 Classic String Programs
### Count vowels
```cpp
int count = 0;
for (char ch : s) {
    ch = tolower(ch);
    if (ch=='a'||ch=='e'||ch=='i'||ch=='o'||ch=='u') count++;
}
```
For `s = "Education"`: E→e (1), d, u (2), c, a (3), t, i (4), o (5), n → **5**. Without `tolower`, the capital `E` would be missed and the answer would be 4.

### Reverse a string
```cpp
int i = 0, j = s.length() - 1;
while (i < j) { swap(s[i], s[j]); i++; j--; }
```
"Hello" → "olleH".

| Step | i | j | swap | s after |
|------|---|---|------|---------|
| 1 | 0 | 4 | H ↔ o | `oellH` |
| 2 | 1 | 3 | e ↔ l | `olleH` |
| 3 | 2 | 2 | stop (i < j is false) | `olleH` |

The middle letter of an odd-length string never moves. Using `i <= j` would also work (it swaps the middle with itself), but looping `i` all the way to `n - 1` would swap everything **twice** and give back the original string.

### Palindrome check
Compare `s[i]` with `s[n−1−i]` for `i < n/2`. "madam", "level", "racecar" are palindromes.
```cpp
bool isPal(string s) {
    int n = s.length();
    for (int i = 0; i < n / 2; i++)
        if (s[i] != s[n - 1 - i]) return false;   // one mismatch is enough
    return true;
}
```
For `"level"` (n = 5): i = 0 compares l/l, i = 1 compares e/e, then i = 2 is not < 2, so it returns true. Note the case: `"Level"` is **not** a palindrome to this code, because `'L'` ≠ `'l'`.

### Count words
Count transitions from a space to a non-space (or count spaces + 1 for single-spaced text).
```cpp
int words = 0; bool inWord = false;
for (char ch : s) {
    if (ch != ' ' && !inWord) { words++; inWord = true; }   // a word starts
    else if (ch == ' ') inWord = false;
}
```
For `"  the quick  brown fox "` this gives **4**. "Spaces + 1" would give 8 here, because of the extra spaces. That is why the transition method is the safe one.

### Convert to uppercase
`s[i] = toupper(s[i]);` for each character (or `s[i] -= 32` for lowercase letters).

`s[i] -= 32` is only safe after checking `islower(s[i])`; applied to `'5'` (53) it gives 21, a control character.

### Frequency of characters
`int freq[26] = {0}; freq[ch - 'a']++;`

For `"abca"`: `'a' - 'a'` = 0, so `freq[0]` becomes 1, then 2; `freq[1]` (b) and `freq[2]` (c) become 1. This only works for lowercase letters; a space or capital would give an index outside 0 to 25.

### Anagram check
Two words are anagrams if their sorted letters (or frequency tables) match: "listen" ↔ "silent".

Sorting both words costs O(n log n); counting with a 26-slot table costs O(n).

## 8.8 Tracing `strlen` and `strcpy` Idea
```cpp
int mylen(const char *s) { int n = 0; while (s[n] != '\0') n++; return n; }
void mycpy(char *d, const char *s) { int i = 0; while ((d[i] = s[i]) != '\0') i++; }
```
`mylen("Cat")` → n goes 0 → 1 → 2 → 3, then `s[3]` is `'\0'` → returns **3**.

**Trace `mycpy(d, "Hi")`:** the condition first **copies** `s[i]` into `d[i]`, then tests the copied value.

| i | copy | value copied | is it `'\0'`? |
|---|------|--------------|---------------|
| 0 | `d[0] = s[0]` | `'H'` | no → i = 1 |
| 1 | `d[1] = s[1]` | `'i'` | no → i = 2 |
| 2 | `d[2] = s[2]` | `'\0'` | yes → stop |

The `'\0'` is copied **before** the loop stops, so `d` is a proper C-string. `mylen` runs in O(n): it must visit every character. That is why calling `strlen(s)` in a loop condition (`i < strlen(s)`) turns an O(n) loop into O(n²).

## 8.9 Escape Sequences and Special Cases
`\n` newline, `\t` tab, `\\` backslash, `\"` quote, `\0` null. Printing a string with an embedded `\0` stops at that point.
Raw string literal (C++11): `R"(C:\path\file)"`.

Each escape sequence is **one** character, even though you type two:
```cpp
cout << strlen("a\tb");            // 3   (a, tab, b)
cout << strlen("C:\\x");           // 4   (C, :, \, x)
cout << "Hi\0there";               // Hi  (output stops at the first \0)
cout << sizeof("Hi\0there");       // 9   (8 typed characters + the automatic \0)
cout << strlen("Hi\0there");       // 2
```
A raw string keeps backslashes as they are: `R"(C:\new)"` has length 6 and contains no newline, while `"C:\new"` has length 5 and contains a real newline (`\n`).

## 8.10 How Other Languages Differ (read this for language-neutral questions)
| Idea | C | C++ `string` | Java `String` | Python `str` |
|------|---|--------------|---------------|--------------|
| End marker | `'\0'` | hidden (keeps a length) | none (keeps a length) | none |
| Length | `strlen(s)` | `s.length()` / `s.size()` | `s.length()` | `len(s)` |
| Compare content | `strcmp(a, b) == 0` | `a == b` | `a.equals(b)` (`==` compares references) | `a == b` |
| Join | `strcat` | `a + b` | `a + b` | `a + b` |
| Change one character | `s[0] = 'J';` | `s[0] = 'J';` | not allowed (immutable) | not allowed (immutable) |
| Substring | (manual copy) | `s.substr(start, length)` | `s.substring(start, end)` (end excluded) | `s[start:end]` (end excluded) |
| Number + text | not possible | compile error / pointer maths | `"Age " + 5` → `"Age 5"` | `"Age " + 5` → TypeError |

Watch the **substring arguments**: C++ uses (start, **length**); Java and Python use (start, **end**). For `"Lahore"`, C++ `substr(1, 3)` is `"aho"`, Java `substring(1, 3)` is `"ah"`.

Java also adds left to right: `1 + 2 + "x"` is `"3x"`, but `"x" + 1 + 2` is `"x12"`.

## 8.11 Common Mistakes to Avoid
1. **Forgetting room for `'\0'`:** `char s[5] = "Hello";` is a compile error in C++ (6 bytes needed).
2. **Using `==` on C-strings:** it compares addresses. Use `strcmp(a, b) == 0`.
3. **Assigning arrays:** `s1 = s2;` does not compile for `char` arrays. Use `strcpy`.
4. **Mixing up `strlen` and `sizeof`:** `strlen` counts letters; `sizeof` counts the bytes of the array, `'\0'` included.
5. **Reading `strcmp` as true/false:** `if (strcmp(a, b))` is true when the strings are **different**.
6. **Reading `substr(start, end)`:** in C++ the second argument is a **length**.
7. **Forgetting `cin.ignore()`** between `cin >> n` and `getline`.
8. **Printing `toupper(c)` directly:** it prints a number. Store it in a `char` first.
9. **Assuming case does not matter:** `'A'` (65) and `'a'` (97) are different; uppercase sorts first.
10. **Changing `ch` in `for (char ch : s)`:** it is a copy. Use `char &ch`.
11. **`"5" + 1` in C++:** this is pointer arithmetic, not "51".
12. **`strcpy` / `strcat` into a small buffer:** they never check the size; this is a buffer overflow.

## 8.12 Check Yourself (answers below)
1. What does `char s[] = "Lahore"; cout << sizeof(s) - strlen(s);` print?
2. What does `string t = "Programming"; cout << t.substr(3, 4);` print?
3. What is the sign of `strcmp("Cat", "cat")`, and why?
4. What does `string s = "ab"; s.insert(1, "XY"); cout << s;` print?
5. After `cin >> age;` the next `getline(cin, name);` gives an empty `name`. Give the one-line fix.
6. What does `cout << strlen("A\\B\n");` print?

**Answers:**

1. `1` (sizeof is 7 with the `'\0'`, strlen is 6).
2. `gram` (start at index 3, take 4 characters: g, r, a, m).
3. Negative: `'C'` is 67 and `'c'` is 99, so `"Cat"` comes first.
4. `aXYb` (the new text goes before index 1).
5. Put `cin.ignore();` before the `getline` to throw away the leftover newline.
6. `4` (`A`, one backslash, `B`, one newline).

## 8.13 Quick Revision Box
- C-string = `char` array ending in `'\0'` (needs size = length + 1).
- Use `strcmp`, `strcpy`, `strcat`, `strlen`; never `==`/`=` on C-strings.
- `strcmp` returns 0 for equal, negative if the first comes first, positive otherwise; uppercase sorts before lowercase.
- `strlen` counts letters before `'\0'`; `sizeof` counts the whole array.
- `cin >>` reads one word; `getline` reads a line. Use `cin.ignore()` after `cin >>`.
- C++ `string`: `+`, `==`, `length()`, `substr()`, `find()`.
- `substr(start, length)`; `find` returns an index or `string::npos`.
- `toupper`/`tolower` return `int`; `ch - '0'` turns a digit character into its value.
- An escape sequence like `\n` or `\\` is one character; output stops at an embedded `\0`.
- `'A'` is a char; `"A"` is a string.
- Java compares strings with `.equals`; Java and Python strings are immutable; their substring end index is excluded.

---

# 9. Pointers and References

## 9.1 The Big Idea
Every variable lives at a **memory address**. A **pointer** is a variable that **stores the address of another variable**, rather than a normal value.

Think of memory as a very long street of numbered boxes. Each box holds one byte, and each box has a number (its address). When you write `int x = 10;`, the compiler picks 4 boxes in a row, writes 10 into them, and remembers that `x` starts at, say, box 1000. A pointer is simply another variable whose value is a box number like 1000.

Why do we need this? Three reasons come up again and again:
1. **A function can change the caller's variables** if it is given their addresses (or references).
2. **Arrays and strings are handled through addresses.** The array name itself behaves like the address of the first element.
3. **Big objects can be shared instead of copied.** Passing an 8-byte address is cheaper than copying a 10,000-element vector.

### Analogy: House and address card
- A **variable** is a **house** with something inside (the value).
- A **pointer** is a **card with the house's address written on it**.
- Using the card to go to the house and look inside is called **dereferencing**.

Two people can hold cards with the same address. If one of them goes to the house and repaints it, the other person will see the new paint too, because there is only one house. That is exactly what happens when two pointers point to the same variable.

> **How to study this chapter:** draw boxes. For every pointer question, draw a box for each variable, write its value inside and its address underneath, and draw an arrow from each pointer to the box it points to. Then follow the arrows line by line.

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

### Why does it work like this?
`&` and `*` are opposites. `&` goes from a variable to its address. `*` goes from an address back to the variable. So `*&x` is just `x`, and `&*p` is just `p`.

The pointer's type tells the compiler **how many bytes to read and how to read them** when you write `*p`. An `int*` reads 4 bytes as an integer; a `double*` reads 8 bytes as a floating-point number. The address alone does not say what is stored there, so the type is needed.

A pointer is the same size whatever it points to, because every address on a machine has the same width. On a 64-bit system `sizeof(char*)`, `sizeof(int*)` and `sizeof(double*)` are all 8.

### Worked example: changing a variable two ways
```cpp
int x = 4;
int *p = &x;
x = 9;          // change x directly
cout << *p;     // 9
*p = *p + 1;    // change x through p
cout << x;      // 10
```
| Step | x | p | *p |
|------|---|---|----|
| after `int *p = &x;` | 4 | address of x | 4 |
| after `x = 9;` | 9 | address of x | 9 |
| after `*p = *p + 1;` | 10 | address of x | 10 |

There is only one integer in this program. `x` and `*p` are two ways of naming the same box, so a change through either name shows up in both.

## 9.3 Null and Uninitialised Pointers
```cpp
int *p = nullptr;          // C++11  (NULL in C): points to nothing
if (p != nullptr) cout << *p;
```
- **Uninitialised (wild) pointer:** holds a random address → using it is dangerous. Always initialise.
- **Dereferencing `nullptr`** → crash (segmentation fault).
- **Dangling pointer:** points to memory that no longer exists (freed memory or a destroyed local variable).

### Why does it work like this?
A local variable that you do not initialise keeps whatever bits were left in that memory. For an `int` that means a garbage number. For a pointer it means a **garbage address**, which might point anywhere: into the middle of another variable, into the operating system's memory, or nowhere at all. Writing through it can silently corrupt other data, which is worse than a crash.

`nullptr` is a special value that means "this card has no address written on it". You can test for it, and the condition `if (p)` is true only when `p` is not null. A null pointer converts to `false`; any other pointer converts to `true`.

### The three bad pointers, side by side
| Kind | How it happens | Can you test for it? |
|------|----------------|----------------------|
| Wild | `int *p;` and never assigned | No: it looks like a normal address |
| Null | `int *p = nullptr;` | Yes: `if (p != nullptr)` |
| Dangling | the target was freed or went out of scope | No: the old address still looks valid |

*Analogy:* a wild pointer is a card with a scribbled, made-up address. A null pointer is a blank card. A dangling pointer is a card with the correct address of a house that has since been demolished.

### Worked example: a dangling pointer from a block
```cpp
int *p;
{
    int x = 5;
    p = &x;       // fine here: x exists
}                 // x is destroyed at this brace
cout << *p;       // undefined behaviour: x no longer exists
```
The output might be 5, might be garbage, might crash. "It printed 5 when I tried it" does not make the code correct; it only means the old memory had not been reused yet.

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

### Why does it work like this?
Pointer arithmetic is designed for walking through arrays. If `p + 1` moved one byte, it would land in the middle of an `int` and you would read nonsense. So the compiler multiplies for you: `p + k` really means "address in p plus `k * sizeof(*p)` bytes".

| Pointer type (64-bit system) | `sizeof` element | p holds 1000, so p + 1 holds |
|------------------------------|------------------|------------------------------|
| `char*` | 1 | 1001 |
| `short*` | 2 | 1002 |
| `int*` | 4 | 1004 |
| `double*` | 8 | 1008 |

Subtracting two pointers into the same array goes the other way: it divides the byte gap by the element size, so the answer is a **count of elements**. If `p` points to `a[2]` and `q` to `a[7]`, then `q - p` is 5 (not 20) and `p - q` is −5.

Why can't you add two pointers? Ask what it would mean. "House 1000 plus house 1004" is not a house. The difference of two addresses (how far apart) has a meaning; their sum does not.

### Pointers and Arrays
- Array name = address of the first element: `a == &a[0]`.
- `a[i]` ≡ `*(a + i)`, and even `i[a]`!
- Difference: array name is a **constant** address (can't do `a++`); a pointer variable can move.
- `sizeof(a)` = whole array size; `sizeof(p)` = pointer size.

Why does `i[a]` work? Because the compiler rewrites `x[y]` as `*(x + y)`, and `a + i` equals `i + a`. So `2[a]` is `*(2 + a)`, which is `a[2]`. Nobody writes this in real code, but it shows that indexing is really pointer arithmetic.

### Worked example: walking an array with a pointer
```cpp
int a[] = {3, 1, 4, 1, 5};
int s = 0;
for (int *p = a + 1; p < a + 5; p += 2)
    s += *p;
cout << s;      // 2
```
| Pass | p points to | *p | s | next p |
|------|-------------|----|---|--------|
| 1 | a[1] | 1 | 1 | a[3] |
| 2 | a[3] | 1 | 2 | a[5] = a + 5, loop stops |

The condition `p < a + 5` compares addresses. `a + 5` is the address one past the last element. Pointing there is allowed (as a stop marker), but reading `*(a + 5)` is not.

### Increment precedence puzzle
- `*p++` → use `*p`, then move pointer (post-increment binds to `p`).
- `(*p)++` → increment the **value** pointed to.
- `*++p` → move pointer first, then read.

Postfix `++` binds tighter than `*`, so `*p++` is `*(p++)`: the pointer moves, but the old address is the one that gets dereferenced. Prefix `++` and `*` have the same precedence and group right to left, so `*++p` is `*(++p)` and `++*p` is `++(*p)`.

### Worked example: the three forms on one array
```cpp
int a[] = {10, 20, 30};
int *p = a;
cout << *p++;     // prints 10, p now at a[1]
cout << *++p;     // p moves to a[2], prints 30
p = a;
cout << (*p)++;   // prints 10, a[0] becomes 11, p does not move
cout << a[0];     // 11
```
| Expression | What moves? | Value printed |
|------------|-------------|---------------|
| `*p++` | the pointer (after reading) | old element |
| `*++p` | the pointer (before reading) | new element |
| `(*p)++` | the value (after reading) | old value |
| `++*p` | the value (before reading) | new value |

### 2D arrays are stored row by row
```cpp
int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
int *q = &m[0][0];
cout << *(q + 4);          // 5  (memory order: 1 2 3 4 5 6)
cout << *(*(m + 1) + 2);   // 6  (row 1, column 2)
```
C and C++ store a 2D array as one long row-major block, so element `[r][c]` of an array with `C` columns sits at offset `r * C + c`. For `m[1][1]` that is `1 * 3 + 1 = 4`, which is why `*(q + 4)` is 5. In `*(*(m + 1) + 2)`, `m + 1` jumps a whole row, `*` turns it into a pointer to that row's first int, `+ 2` moves two ints, and the last `*` reads 6.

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

### Why does it work like this?
C++ passes arguments **by value**: the function gets a copy. When the argument is an `int`, the function changes its own copy and the caller's variable is untouched. When the argument is an **address**, the function still gets a copy, but a copy of an address is just as good for finding the house. So `*a = ...` reaches the caller's variable.

The catch: the **pointer itself** is still a copy. If the function changes where its pointer parameter points (`a = b;`), only the copy moves. The caller sees no change.

### Worked example: swapping pointers does nothing for the caller
```cpp
void swapPtrs(int *a, int *b) { int *t = a; a = b; b = t; }

int main() {
    int x = 1, y = 2;
    swapPtrs(&x, &y);
    cout << x << " " << y;   // 1 2
}
```
Inside the function, `a` and `b` swap which addresses they hold, but no `*` is used, so no integer is ever written. When the function returns, the copies are thrown away and `x`, `y` are unchanged.

### Worked example: min and max through pointers
```cpp
void minmax(int a[], int n, int *mn, int *mx) {
    *mn = *mx = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] < *mn) *mn = a[i];
        if (a[i] > *mx) *mx = a[i];
    }
}
int main() {
    int v[] = {4, 9, 1, 7}, lo, hi;
    minmax(v, 4, &lo, &hi);
    cout << lo << " " << hi;   // 1 9
}
```
| i | a[i] | *mn (lo) | *mx (hi) |
|---|------|----------|----------|
| start | 4 | 4 | 4 |
| 1 | 9 | 4 | 9 |
| 2 | 1 | 1 | 9 |
| 3 | 7 | 1 | 9 |

A function can `return` only one value, but it can write to as many addresses as it is given.

### Why is returning the address of a local wrong, but a `static` local fine?
An ordinary local variable lives on the call stack and is destroyed when the function returns. A `static` local is created once and lives until the program ends, so returning its address is safe:
```cpp
int* counter() { static int c = 0; c++; return &c; }
int *a = counter();   // c = 1
counter();            // c = 2
cout << *a;           // 2  (a still points to the same static c)
```

## 9.6 Pointer to Pointer
```cpp
int x = 5;
int *p = &x;
int **pp = &p;         // pointer to a pointer
cout << **pp;          // 5
```
Used for dynamic 2D arrays and modifying a pointer inside a function.

### Why does it work like this?
`pp` holds the address of `p`. One `*` follows one arrow: `*pp` is `p` (an address), and `**pp` is `*p`, which is `x`.
```
 x:  [   5  ]  address 1000
 p:  [ 1000 ]  address 2000
 pp: [ 2000 ]  address 3000
```
| Expression | Means | Value |
|------------|-------|-------|
| `pp` | address of p | 2000 |
| `*pp` | p | 1000 |
| `**pp` | x | 5 |

So `**pp = 8;` changes `x`, while `*pp = &y;` changes **where p points**.

### Worked example: a function that changes the caller's pointer
```cpp
void pick(int **pp, int *target) { *pp = target; }

int main() {
    int a = 4, b = 9;
    int *q = &a;
    pick(&q, &b);      // q now points to b
    cout << *q;        // 9
}
```
To change an `int` in a function you pass an `int*`. To change an `int*` in a function you pass an `int**`, one level up. In C++ you can also pass the pointer by reference: `void reset(int *&p) { p = nullptr; }`.

## 9.7 `const` with Pointers
| Declaration | Meaning |
|-------------|---------|
| `const int *p` | Can't change the **value** via `p`; `p` can point elsewhere |
| `int * const p` | `p` itself is fixed; value can change |
| `const int * const p` | Neither can change |
*Tip: read right to left.*

### Why does it work like this?
`const` applies to what is immediately on its left (or, if nothing is on its left, to what is on its right). Reading right to left:
- `const int *p` → "p is a pointer to an int that is const". The int is read-only through p.
- `int * const p` → "p is a const pointer to an int". The pointer is locked; the int is not.
- `const int * const p` → "p is a const pointer to a const int". Both are locked.

```cpp
int x = 1, y = 2;
const int *a = &x;  a = &y;   // OK: a can move
                    // *a = 5;  error: value is read-only through a
int * const b = &x; *b = y;   // OK: x becomes 2
                    // b = &y;  error: b cannot move
```
Note that `const int *a` only stops you changing `x` **through `a`**. The variable `x` itself is not const, so `x = 7;` is still fine.

*Analogy:* `const int *p` is a card that lets you **look** into the house but not touch anything. `int * const p` is a card glued to one house: you can rearrange the furniture, but you can never visit a different house.

## 9.8 Pointers to Structures
```cpp
struct Student { int id; double gpa; };
Student s = {1, 3.5};
Student *ps = &s;
cout << (*ps).id;     // 1
cout << ps->id;       // same, with the arrow operator (preferred)
```

### Why do we need the brackets or the arrow?
The dot `.` binds tighter than `*`. So `*ps.id` means `*(ps.id)`, which asks for the member `id` of a pointer. A pointer has no members, so it does not compile. `(*ps).id` forces the dereference first. Because this is so common, C and C++ give a shortcut: `ps->id` means exactly `(*ps).id`.

### Worked example: arrow on an array of structs
```cpp
struct S { int v; };
S arr[3] = {{5}, {6}, {7}};
S *p = arr;
p++;                                 // p now points to arr[1]
cout << p->v + (p + 1)->v;           // 6 + 7 = 13
```
Pointer arithmetic on `S*` moves by `sizeof(S)`, one whole struct, so `p + 1` is the next struct, not the next byte.

### Worked example: a tiny linked list
```cpp
struct Node { int v; Node *next; };
Node c = {3, nullptr}, b = {2, &c}, a = {1, &b};
int sum = 0;
for (Node *p = &a; p != nullptr; p = p->next)
    sum += p->v;
cout << sum;        // 6
```
| Pass | p points to | p->v | sum | p->next |
|------|-------------|------|-----|---------|
| 1 | a | 1 | 1 | &b |
| 2 | b | 2 | 3 | &c |
| 3 | c | 3 | 6 | nullptr → stop |

## 9.9 `void*` and Function Pointers (Awareness)
- `void *p` holds any address but cannot be dereferenced without a cast (`malloc` returns `void*` in C).
- Function pointer: `int (*fp)(int, int) = add;  fp(2, 3);` (used for callbacks).

### Why can't you dereference a `void*`?
`void*` means "an address, type unknown". Dereferencing needs to know how many bytes to read and how to interpret them, and `void` gives neither. So `*vp` is a compile error; you first convert it: `*(int*)vp` or `*static_cast<int*>(vp)`. Pointer arithmetic on `void*` is not allowed in standard C++ for the same reason.

### Function pointers, step by step
```cpp
int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }

int (*fp)(int, int) = add;   // fp points to add
cout << fp(2, 3);            // 5
fp = mul;                    // now points to mul
cout << fp(2, 3);            // 6
```
Read `int (*fp)(int, int)` from the name outwards: "fp is a pointer to a function taking (int, int) and returning int". The brackets around `*fp` matter: without them, `int *fp(int, int)` declares a function that returns `int*`.

A function can take another function as a parameter, which is how callbacks work:
```cpp
int apply(int (*f)(int), int x) { return f(f(x)); }
int sq(int n) { return n * n; }
cout << apply(sq, 3);   // sq(sq(3)) = sq(9) = 81
```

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

### Why does it work like this?
A reference is not a separate box. Once `int &r = x;` runs, the name `r` is glued to `x` for the rest of its life. That is why:
- it must be glued to something at once (no `int &r;`),
- it can never be glued to something else (there is no syntax for it),
- `&r` gives the address of `x`, because `r` and `x` are the same object.

The big trap: `r = y;` does **not** make `r` refer to `y`. It copies the value of `y` into `x`.

### Worked example: "reseating" that is really assignment
```cpp
int x = 5, y = 8;
int &r = x;
r = y;          // x = 8  (r still means x)
y = 1;          // only y changes
cout << x << " " << y << " " << r;   // 8 1 8
```

### Worked example: by value vs by reference
```cpp
void f(int a, int &b) { a++; b++; }
int main() {
    int x = 1, y = 1;
    f(x, y);
    cout << x << " " << y;   // 1 2
}
```
`a` is a copy of `x`, so `a++` only changes the copy. `b` is another name for `y`, so `b++` changes `y`.

### Worked example: range-based for, with and without `&`
```cpp
vector<int> v = {1, 2, 3};
for (int x : v)  x *= 10;   // x is a copy: v unchanged
for (int &y : v) y += 1;    // y is each element: v becomes {2, 3, 4}
cout << v[0] << " " << v[2]; // 2 4
```

### More reference facts
- A reference to a reference is just another name for the same object: `int &a = x; int &b = a;` makes `a`, `b` and `x` all the same int.
- A plain reference cannot bind to a literal: `int &r = 5;` does not compile. A **const** reference can: `const int &r = 5;` is legal (the compiler makes a hidden temporary).
- A function may return a reference to something that outlives the call, such as an array element passed in. It must never return a reference to its own local variable.
```cpp
int& at(int a[], int i) { return a[i]; }
int v[] = {1, 2, 3};
at(v, 1) = 50;      // v[1] becomes 50
```

### How other languages compare
| Language | What a variable of an object or array type holds | Can a function change the caller's variable itself? |
|----------|-----------------------------------------------|----------------------------------------------------|
| C | values; you pass addresses (`int *`) by hand | yes, through a pointer |
| C++ | values, pointers or references | yes, with a pointer or a reference |
| Java | a reference to the object or array | no: the reference is copied, but the object it points to can be changed |
| Python | a name bound to an object | no: rebinding a parameter is local, but mutating a list is seen by the caller |

```python
def f(a, b):
    a.append(1)      # changes the caller's list
    b = b + [1]      # makes a new list; only the local name b moves
x, y = [], []
f(x, y)
print(len(x), len(y))   # 1 0
```

## 9.11 Common Pointer Bugs
| Bug | Result |
|-----|--------|
| Using an uninitialised pointer | Crash / random corruption |
| Dereferencing `nullptr` | Segmentation fault |
| Dangling pointer (after free or scope exit) | Undefined behaviour |
| Going past array end with pointer arithmetic | Memory corruption |
| `int *p, q;` (only `p` is a pointer, `q` is an `int`) | Confusion; write `int *p, *q;` |
| Confusing `p` (address) with `*p` (value) | Wrong output |

### Why is `int* p, q;` a trap?
The `*` belongs to the **name**, not to the type, even if you write it next to `int`. So `int* p, q;` declares `p` as `int*` and `q` as plain `int`. Then `q = &x;` is a compile error because an address cannot be stored in an `int`.

### One more: `cout` and `char*`
`cout` treats a `char*` as a C-string and prints characters until it finds `'\0'`. So:
```cpp
char s[] = "code";
char *p = s + 1;
cout << p;      // ode   (not an address)
cout << *p;     // o     (one character)
```
The same `cout << p` with an `int*` would print an address.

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

Trace with a table. The key is to tell apart "copy a value" (`*p = *q`) from "copy an address" (`p = q`).

| Line | a | b | p points to | q points to |
|------|---|---|-------------|-------------|
| start | 5 | 10 | a | b |
| `*p = *q;` | 10 | 10 | a | b |
| `p = q;` | 10 | 10 | b | b |
| `*p = 20;` | 10 | 20 | b | b |

At the end both pointers point to `b`, so `*p` and `*q` are both 20.

### A second trace: pointer and reference together
```cpp
int x = 5;
int *p = &x;
int &r = *p;    // r is another name for x
int y = 8;
p = &y;         // p moves; r does NOT
r = 1;          // x = 1
cout << x << " " << *p;   // 1 8
```
| Line | x | y | p points to | r is |
|------|---|---|-------------|------|
| `int &r = *p;` | 5 | - | x | x |
| `p = &y;` | 5 | 8 | y | x |
| `r = 1;` | 1 | 8 | y | x |

The reference was glued to `x` at the moment it was made. Moving `p` later has no effect on `r`.

## 9.13 Common Mistakes to Avoid
1. **Mixing up `p` and `*p`:** `p = 5;` tries to store 5 as an address; `*p = 5;` stores 5 in the target.
2. **Using a pointer before giving it an address:** `int *p; *p = 3;` writes to a random place. Initialise to `nullptr` or a real address.
3. **Thinking `p + 1` adds one byte:** it adds one element, `sizeof(type)` bytes.
4. **Reading `*p++` as "increment the value":** it moves the pointer. Use `(*p)++` to change the value.
5. **Declaring two pointers as `int* p, q;`:** only `p` is a pointer. Write `int *p, *q;`.
6. **Returning `&local` or a reference to a local:** the local dies when the function returns.
7. **Expecting a function to change the caller's pointer** when the pointer was passed by value. Pass `int**` or `int*&`.
8. **Thinking `r = y;` reseats a reference:** it copies `y`'s value into the original variable.
9. **Writing `*ps.id`:** the dot binds first; write `ps->id` or `(*ps).id`.
10. **Taking `sizeof` of a pointer to get an array's size:** `sizeof(p)` is 8 on a 64-bit system, whatever the array length.

## 9.14 Check Yourself (answers below)
1. `int a[] = {2, 4, 6}; int *p = a + 2;` What is `p[-1]`?
2. `int x = 3; int *p = &x; int **pp = &p; **pp = 7;` What is `x`?
3. Which of these compiles: `int &r = 5;` or `const int &r = 5;`?
4. `int a[2][3] = {{1,2,3},{4,5,6}}; int *q = &a[0][0];` What is `*(q + 5)`?
5. `int x = 1, y = 2; int * const p = &x;` Is `*p = y;` legal? Is `p = &y;` legal?
6. On a 64-bit system, what does `char s[] = "hi"; cout << sizeof(s);` print?

**Answers:**

1. `4` (p is at a[2], so p[-1] is a[1]).
2. `7` (two dereferences reach x).
3. Only `const int &r = 5;` compiles; a plain reference cannot bind to a literal.
4. `6` (offset 5 in row-major order 1 2 3 4 5 6).
5. `*p = y;` is legal (x becomes 2). `p = &y;` is a compile error because p itself is const.
6. `3` (two letters plus the hidden `'\0'`; s is an array, not a pointer).

## 9.15 Quick Revision Box
- `&x` = address; `*p` = value at address. `p + 1` moves by `sizeof(type)`.
- `a[i]` ≡ `*(a + i)`. Array name = address of first element.
- Pointer minus pointer (same array) = number of elements between them.
- `*p++` moves the pointer; `(*p)++` changes the value.
- Pass by pointer/reference to modify caller's data. To change a caller's pointer, pass `int**` or `int*&`.
- Initialise pointers (`nullptr`); never return the address of a local (a `static` local is fine).
- `const int *p`: value locked; `int * const p`: pointer locked. Read right to left.
- Reference = alias, can't be null or reseated; `->` accesses struct members through a pointer.
- `void*` must be cast before dereferencing. `int (*fp)(int, int)` is a function pointer.
- A pointer is 8 bytes on a 64-bit system whatever it points to.

---

# 10. Dynamic Memory

## 10.1 The Big Idea
Normally, array sizes are fixed at **compile time** (`int a[100];`). But what if you only know the size when the program **runs** (e.g., the user enters *n*)? **Dynamic memory allocation** lets a program **request memory at run time** and **return it when finished**.

Three ideas carry this whole chapter:
1. **You ask, you get an address.** `new` (C++) or `malloc` (C) finds free memory on the heap and gives you back a **pointer** to it. The memory has no name of its own; the pointer is your only way to reach it.
2. **You give it back yourself.** Heap memory is **not** freed when a function ends. It stays allocated until you call `delete` / `free` (or the whole program ends).
3. **The pointer and the memory are two different things.** The pointer is a small local variable (usually 8 bytes). The block it points to can be huge. Destroying one does **not** destroy the other.

Almost every NSCT question on this topic is about point 3: what happens when the pointer dies but the block lives (a **leak**), or the block dies but the pointer lives (a **dangling pointer**).

### Analogy: Booking a hall
- **Stack/static memory** = a fixed seat you were assigned at the start.
- **Dynamic memory (heap)** = booking a hall for exactly the number of guests who turn up, then **returning the keys** when the function ends. If you forget to return the keys, nobody else can use the hall: a **memory leak**.

Extend the analogy: the **pointer is the booking slip** with the hall's address on it. If you throw the slip away before returning the keys, the hall stays booked and you can never find it again (leak). If you return the keys but keep using the slip to walk in, you may find someone else's party inside (dangling pointer).

> **How to study this chapter:** for every code box, draw two columns on paper: "pointer variables" and "heap blocks". Draw an arrow from each pointer to its block. When a block is freed, cross it out. When a pointer is changed, move its arrow. Leaks are blocks with no arrow; dangling pointers are arrows to crossed-out blocks.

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

### Why does it work like this?
- The **stack** grows and shrinks like a pile of plates. When a function is called, a "frame" for its local variables is put on top; when it returns, the frame is removed. Allocation is just moving one pointer up or down, so it is extremely fast. But the size of every frame must be known in advance, and the total stack is small.
- The **heap** is a big pool managed by an **allocator**. Each request has to search for a free gap of the right size and keep records of what is in use. That bookkeeping makes it slower, but blocks can be any size, decided at run time, and they live as long as you want.

### Worked example: where does each variable live?
```cpp
int counter = 0;               // global
void f(int n) {
    static int calls = 0;      // static
    int x = 5;                 // local
    int *p = new int[n];       // p is local; the n ints are on the heap
    calls++;
    delete[] p;
}
```
| Name | Region | Lives until |
|------|--------|-------------|
| `counter` | Global/static | Program ends |
| `calls` | Global/static (because of `static`) | Program ends |
| `n`, `x`, `p` | Stack (frame of `f`) | `f` returns |
| the `n` ints that `p` points to | Heap | `delete[] p` runs |
| the machine code of `f` | Code (text) | Program ends |

Notice the key point: `p` itself is on the **stack**, but what it points to is on the **heap**.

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

Trace it with the two-column picture:

| Step | Pointer `p` | Heap |
|------|-------------|------|
| `int *p = new int;` | points to block A | A: garbage (not initialised) |
| `*p = 42;` | points to A | A: 42 |
| `cout << *p;` | points to A | prints 42 |
| `delete p;` | still holds A's old address (dangling!) | A: freed |
| `p = nullptr;` | null (safe) | — |

`delete p` frees the **block**, not the variable `p`. After it, `p` still holds the old address, which is why we set it to `nullptr`.

### Parentheses vs square brackets
| Code | Meaning |
|------|---------|
| `new int(5)` | **one** int, value 5 |
| `new int[5]` | an **array of five** ints, values not set |
| `new int[5]()` | five ints, all set to 0 |
| `new int[3]{1, 2, 3}` | three ints: 1, 2, 3 |
| `new int` | one int, value not set (garbage) |
| `new int()` | one int, value 0 |

`new int(5)` vs `new int[5]` is a favourite exam trap: round brackets give a value, square brackets give a count.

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

Trace with n = 4:

| i | arr[i] = i * 2 |
|---|----------------|
| 0 | 0 |
| 1 | 2 |
| 2 | 4 |
| 3 | 6 |

The array holds `0 2 4 6`. Valid indexes are 0 to n − 1 = 3. `arr[4]` would be past the end (buffer overflow).

### Why `delete[]` and not `delete`?
For an array, the run-time system must know how many elements there are, so it can run the clean-up (destructor) for each one and give back the right amount of memory. `delete[]` tells it "this was an array". Using plain `delete` on an array (or `delete[]` on a single object) is **undefined behaviour**: it may seem to work for `int`, then crash or corrupt memory for objects.

`new` throws `bad_alloc` if memory is unavailable (`new (nothrow)` returns `nullptr`).

```cpp
int *big = new (nothrow) int[n];
if (big == nullptr) { cout << "Out of memory"; }
```

### Pointer arithmetic still works
A dynamic array is used exactly like a normal array, because `arr[i]` means `*(arr + i)`:
```cpp
int *a = new int[4]{5, 10, 15, 20};
cout << *(a + 2);      // 15
cout << a[1] + *a;     // 10 + 5 = 15
delete[] a;
```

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

### Why does `malloc` count bytes, not elements?
`malloc` does not know what type you will store. It only hands out raw bytes. So **you** must multiply: number of elements × size of one element. `malloc(5)` gives 5 **bytes**, which is only room for one 4-byte int, not five ints.

### Worked example: how many bytes?
Assume a typical 64-bit system: `char` 1 byte, `int` 4, `double` 8, any pointer 8.

| Call | Bytes requested |
|------|-----------------|
| `malloc(10 * sizeof(char))` | 10 |
| `malloc(10 * sizeof(int))` | 40 |
| `calloc(6, sizeof(double))` | 48 |
| `malloc(3 * sizeof(int*))` | 24 (three pointers) |
| `malloc(10)` | 10 (only 2 whole ints fit) |

### The `sizeof` trap
```c
int arr[10];
int *p = malloc(10 * sizeof(int));
printf("%zu %zu\n", sizeof(arr), sizeof(p));   // 40 8  (on a 64-bit system)
```
`sizeof(arr)` sees a real array of 10 ints (40 bytes). `sizeof(p)` sees only a pointer (8 bytes). The program **cannot** ask a pointer how big its block is; you must remember the size yourself.

### `realloc` step by step
`realloc(p, newsize)` tries to grow the block where it is. If there is no room, it:
1. allocates a new block of `newsize`,
2. copies the old contents,
3. frees the old block,
4. returns the new address.

So after `realloc`, the block **may be at a different address**; any other pointer to the old block is now dangling. If `realloc` fails it returns `NULL` and the old block is **left untouched**. That is why `p = realloc(p, ...)` is risky: on failure `p` becomes `NULL` and the old block is leaked. The safe pattern:
```c
int *tmp = realloc(p, 20 * sizeof(int));
if (tmp == NULL) { /* p is still valid; handle the error */ }
else p = tmp;
```
Two special cases: `realloc(NULL, n)` behaves like `malloc(n)`. `free(NULL)` does nothing (it is safe).

### Analogy: `malloc` vs `calloc`
`malloc` gives you a rented room "as is", with the last tenant's rubbish still inside (garbage values). `calloc` gives you the room freshly cleaned (all zero). Cleaning costs a little time.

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

### Why free the rows first?
The row addresses are stored **inside** the block `m` points to. If you `delete[] m` first, those addresses are gone (or the memory they were in is no longer yours), so you can no longer reach the rows to free them: every row leaks. Rule: **free the inside before the outside**, the reverse of the order you allocated.

### Counting allocations
For `rows = 3`, `cols = 4`:
- `new` calls: 1 (array of pointers) + 3 (one per row) = **4**
- `delete[]` calls needed: also **4**
- ints stored: 3 × 4 = **12**

A one-block alternative avoids many allocations: `int *flat = new int[rows * cols];` and use `flat[i * cols + j]` for row i, column j. For `rows = 3, cols = 4`, element `[2][1]` is `flat[2 * 4 + 1] = flat[9]`.

### Rows of different lengths ("jagged" array)
Because each row is a separate allocation, rows can have different sizes:
```cpp
int **t = new int*[3];
for (int i = 0; i < 3; i++) t[i] = new int[i + 1];   // lengths 1, 2, 3
```
This shape is useful for things like Pascal's triangle.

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

### Worked example: counting leaks
```cpp
int *a = new int(1);     // block A
int *b = new int(2);     // block B
a = b;                   // a now points to B; nothing points to A
delete b;                // frees B
```
| After line | `a` → | `b` → | Blocks still allocated | Reachable? |
|------------|-------|-------|------------------------|------------|
| 1 | A | — | A | A yes |
| 2 | A | B | A, B | both yes |
| 3 | B | B | A, B | A **no** (lost) |
| 4 | B (dangling) | B (dangling) | A | A no |

Result: **one leak** (block A) and **two dangling pointers** (`a` and `b` both hold B's freed address). Also note: calling `delete a;` now would be a **double free**, because `a` and `b` are the same address.

### Worked example: a dangling pointer from a function
```cpp
int* bad() {
    int x = 10;
    return &x;          // address of a stack variable that dies on return
}
int* good() {
    return new int(10); // heap block survives the return
}
```
`bad` returns the address of `x`, which is destroyed when `bad` returns, so the caller gets a dangling pointer. `good` is fine, but the **caller** must now `delete` the result.

### Why are these bugs dangerous and not just "wrong answers"?
Freed memory is handed back to the allocator, which can give it to the next `new`. So a dangling pointer may read or overwrite **someone else's data**. A double free can corrupt the allocator's own records. These bugs may work fine in testing and crash later, which is why the standard calls them **undefined behaviour**: nothing is promised.

### Safe habits
1. **Every `new` has a matching `delete`** (every `malloc` a `free`).
2. Set pointers to `nullptr` after freeing (deleting a null pointer is harmless).
3. Check `malloc`'s result for NULL.
4. Free in reverse order of allocation for nested structures.
5. Use tools like **Valgrind** / **AddressSanitizer** to detect leaks.

Habit 2 in action:
```cpp
int *p = new int(3);
delete p;
p = nullptr;
delete p;      // safe: deleting nullptr does nothing
if (p) cout << *p;   // skipped, so no dangling read
```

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

### Trace: traversal
| Pass | `cur` points to | prints | `cur = cur->next` gives |
|------|-----------------|--------|-------------------------|
| 1 | node 10 | 10 | node 20 |
| 2 | node 20 | 20 | node 30 |
| 3 | node 30 | 30 | nullptr → loop stops |

Output: `10 20 30 `.

### Trace: freeing the list
| Pass | `tmp` | `head` after `head = head->next` | deleted |
|------|-------|----------------------------------|---------|
| 1 | node 10 | node 20 | node 10 |
| 2 | node 20 | node 30 | node 20 |
| 3 | node 30 | nullptr | node 30 |

### Why the temporary pointer?
If you wrote `delete head; head = head->next;`, the second statement reads `next` from a node that was **already freed** (use after free). You must save what you need (`head->next`) **before** deleting the node. Either order works as long as you never touch a node after deleting it:
```cpp
while (head) { Node *nxt = head->next; delete head; head = nxt; }   // also correct
```

### Inserting at the front
```cpp
Node *n = new Node{5, head};   // new node points to the old first node
head = n;                      // head now points to the new node
// head → [5|•] → [10|•] → [20|•] → [30|null]
```
Two pointer changes and no shifting, which is why insertion is O(1) once you know where.

## 10.8 Resizing an Array Manually
To "grow" a dynamic array:
1. Allocate a bigger one (`new int[2*n]`).
2. Copy the old elements.
3. `delete[]` the old array.
4. Point to the new one.
(`vector` does this for you automatically; `realloc` does it in C.)

```cpp
int n = 3;
int *a = new int[n]{4, 7, 9};
int *bigger = new int[2 * n];              // step 1: room for 6
for (int i = 0; i < n; i++) bigger[i] = a[i];   // step 2: copy 4 7 9
delete[] a;                                // step 3: free the old block
a = bigger;                                // step 4: a now points to the new block
n = 2 * n;
a[3] = 12;                                 // now legal
```
| After step | `a` → | `bigger` → | Old block | New block |
|------------|-------|------------|-----------|-----------|
| 1 | old | new | 4 7 9 | ? ? ? ? ? ? |
| 2 | old | new | 4 7 9 | 4 7 9 ? ? ? |
| 3 | old (dangling) | new | freed | 4 7 9 ? ? ? |
| 4 | new | new | freed | 4 7 9 ? ? ? |

Common slips: forgetting step 3 (leak), doing step 3 before step 2 (copying from freed memory), or forgetting step 4 (still using the freed block).

### Why double instead of adding 1?
Copying costs time proportional to the number of elements. If you grow by 1 each time, adding n items costs about 1 + 2 + … + n ≈ n²/2 copies. If you **double**, the total copying stays below 2n, so each push costs O(1) on average ("amortised"). That is exactly how `vector` grows. Starting from capacity 1 and doubling, the capacities go 1, 2, 4, 8, … so storing 1000 elements needs only 10 grow steps (2¹⁰ = 1024).

## 10.9 Modern C++ Smart Pointers (Awareness)
Automatically free memory when no longer used (RAII):
```cpp
#include <memory>
unique_ptr<int> p = make_unique<int>(5);   // single owner
shared_ptr<int> q = make_shared<int>(7);   // reference-counted
```
No manual `delete` needed. `vector` and `string` also manage their own memory.

**RAII** ("Resource Acquisition Is Initialisation") means: tie the memory to an object whose **destructor** frees it. When the object goes out of scope (even because of an exception), the destructor runs automatically, so the memory cannot leak.

| Smart pointer | Owners | Copy allowed? | Freed when |
|---------------|--------|---------------|------------|
| `unique_ptr` | exactly one | No (only `std::move`) | the owner goes out of scope |
| `shared_ptr` | many | Yes (count + 1) | the last owner goes away (count reaches 0) |
| `weak_ptr` | none (observer) | Yes | does not keep the object alive |

```cpp
shared_ptr<int> a = make_shared<int>(9);   // count 1
{
    shared_ptr<int> b = a;                 // count 2
}                                          // b destroyed, count 1
cout << *a;                                // 9, still alive
```

## 10.10 How Other Languages Differ
| Feature | C | C++ | Java | Python |
|---------|---|-----|------|--------|
| Allocate | `malloc`/`calloc` | `new` | `new` | automatic (every object) |
| Free | `free` | `delete` / `delete[]` | garbage collector | garbage collector (reference counting + cycle detector) |
| Leaks possible? | Yes | Yes | Yes, by keeping unneeded references | Yes, by keeping unneeded references |
| Dangling pointers? | Yes | Yes | No | No |
| New arrays zeroed? | only `calloc` | only with `()` or `{}` | Yes, always (0, false, null) | — (lists are built with values) |

In Java, `int[] a = new int[n];` is always filled with zeros, and there is no `delete`: the garbage collector frees objects once nothing refers to them.

## 10.11 Common Mistakes to Avoid
1. **Thinking the memory is freed when the pointer goes out of scope.** Only the pointer dies; the heap block leaks.
2. **Mixing the pairs:** `delete` on `new[]`, `delete[]` on `new`, `free` on `new`, or `delete` on `malloc`. All undefined.
3. **Confusing `new int(5)` with `new int[5]`:** one int holding 5 vs five uninitialised ints.
4. **Forgetting `sizeof` in `malloc`:** `malloc(n)` gives n bytes, not n ints.
5. **Using `sizeof(p)` to get the block size:** it gives the pointer size (8 on a 64-bit system).
6. **Writing `p = realloc(p, ...)`:** if it fails, the old block is lost.
7. **Expecting `malloc` or `new int[n]` to give zeros.** Only `calloc`, `new int[n]()` or `new int[n]{}` do.
8. **Overwriting the only pointer** (`p = new int(10);` while `p` still owns a block): leak.
9. **Using memory after freeing it**, including reading `head->next` after `delete head`.
10. **Freeing twice**, often through two pointers to the same block (`q = p; delete p; delete q;`).
11. **Freeing the outer array of a 2D array before its rows:** every row leaks.
12. **Returning the address of a local variable** instead of heap memory.

## 10.12 Check Yourself (answers below)
1. How many bytes does `malloc(8 * sizeof(int))` request when `int` is 4 bytes?
2. What is printed: `int *p = new int[3](); cout << p[0] + p[2]; delete[] p;`
3. How many blocks leak: `int *p = new int(1); p = new int(2); p = new int(3);` (no delete at all)?
4. Which line frees memory from `int *a = new int[50];`?
5. For a 2D array made with `new int*[4]` and then `new int[6]` for each row, how many `delete[]` calls are needed in total?
6. After `int *p = new int(7); int *q = p; delete p;`, is it safe to use `*q`?

**Answers:**

1. 32 (8 × 4).
2. 0 (the `()` sets all three ints to 0, so 0 + 0 = 0).
3. 3 (all three blocks are allocated and none is freed; the first two are also unreachable).
4. `delete[] a;`
5. 5 (4 rows + 1 array of pointers).
6. No. `q` holds the same address as `p`, and that block was freed, so `q` is a dangling pointer.

## 10.13 Quick Revision Box
- Stack = automatic and small; heap = manual and large.
- C++: `new`/`delete`, `new[]`/`delete[]`. C: `malloc`/`calloc`/`realloc`/`free`.
- Leak = forgot to free; dangling = used after free; double free = freed twice.
- `calloc` zero-initialises; `malloc` doesn't; always check for NULL.
- Dynamic 2D array: allocate array of pointers, then each row; free in reverse.
- The pointer lives on the stack; the block lives on the heap. They die separately.
- `new int(5)` = one int with value 5; `new int[5]` = five ints.
- `malloc` counts **bytes**: always multiply by `sizeof`. `sizeof(pointer)` is 8 on 64-bit systems.
- `new` throws `bad_alloc` on failure; `new (nothrow)` and `malloc` return null.
- Safe `realloc`: assign to a temporary, check for NULL, then copy into `p`.
- Grow arrays by doubling: allocate, copy, free old, re-point.
- Smart pointers (`unique_ptr`, `shared_ptr`) and `vector` free memory automatically (RAII). Java and Python use a garbage collector.

---

# 11. File Handling

## 11.1 The Big Idea
Variables vanish when the program ends. **Files** store data **permanently on disk** so you can save results and read them later.

Every variable lives in RAM. RAM is fast, but it is wiped when the program stops or the computer is switched off. A file lives on a disk (SSD, hard disk, USB stick). It survives after the program ends, so the next run, or a different program, can read it back.

Working with any file always follows the same four steps:
1. **Open** the file (and say whether you want to read, write or append).
2. **Check** that the open worked.
3. **Read or write** the data.
4. **Close** the file.

If you can trace what each step does to the file on disk, you can answer most NSCT questions on this topic.

### Analogy: A notebook
- **Writing a file** = writing into a notebook.
- **Reading a file** = reading the notebook.
- **Opening/closing** = opening the cover and closing it when done (closing makes sure everything is saved).

Two more parts of the analogy are useful:
- **Write mode (`"w"`, `ios::out`)** = tearing out every old page and starting on a blank one.
- **Append mode (`"a"`, `ios::app`)** = turning to the first empty page and carrying on after the old writing.

> **How to study this chapter:** for each code box, imagine the file contents before and after each line. Write them down. Tracing the file is the skill the test measures.

## 11.2 Types of Files
| Text file | Binary file |
|-----------|-------------|
| Human-readable characters (`.txt`, `.csv`, `.c`) | Raw bytes as in memory (`.dat`, `.jpg`, `.exe`) |
| Newline translation may occur (on Windows `\n` ↔ `\r\n`) | No translation; exact bytes |
| Larger, slower for numbers | Compact, fast, not readable |
| `<<`, `>>`, `getline` | `read`, `write` / `fread`, `fwrite` |

### Why does it work like this?
In a text file, the number `123456` is stored as six characters `'1' '2' '3' '4' '5' '6'`, which is 6 bytes (7 with a space or newline after it). Reading it back means converting characters to a number again. In a binary file, the same `int` is stored as its 4 raw bytes, exactly as it sits in memory. No conversion is needed, so it is smaller and faster, but a text editor shows only strange symbols.

### Worked example: how big is the file?
Write the int `2000000000` five times.
| | Text file (one number per line, `\n` on Linux) | Binary file (`write` of an `int`) |
|---|---|---|
| Bytes per number | 10 digits + 1 newline = 11 | `sizeof(int)` = 4 (typical) |
| Total for 5 numbers | 55 bytes | 20 bytes |

Small numbers change the picture: `7` takes only 2 bytes in text (`'7'` and `'\n'`) but still 4 bytes in binary. Binary has a **fixed** size per value; text depends on the number of digits.

## 11.3 File Handling in C++ (`<fstream>`)
Three stream classes:
| Class | Purpose |
|-------|---------|
| `ofstream` | **Output** file stream (writing) |
| `ifstream` | **Input** file stream (reading) |
| `fstream` | Both reading and writing |

A memory trick: **i**fstream = **i**nput (data comes **in** to the program), **o**fstream = **o**utput (data goes **out** to the file). They work just like `cin` and `cout`: you use `>>` with an `ifstream` and `<<` with an `ofstream`.

### Writing to a file
```cpp
#include <fstream>
ofstream out("students.txt");          // creates/overwrites the file
if (!out) { cerr << "Cannot open file\n"; return 1; }

out << "Ali " << 85 << endl;
out << "Sara " << 92 << endl;
out.close();
```
After this runs, `students.txt` holds exactly two lines:
```
Ali 85
Sara 92
```
Note that `<<` writes **exactly** what you give it. If you write `out << 1 << 2 << 3;` the file holds `123` with no spaces. You must add spaces or newlines yourself if you want to read the numbers back separately.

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
#### Why does `while (in >> name >> marks)` work?
`in >> x` does two things: it tries to read into `x`, and then it **returns the stream itself**. A stream used as a condition is `true` if the last read worked and `false` if it failed (end of file or bad data). So the loop body runs **only when the read succeeded**. That is why this loop never processes a value twice.

#### Trace: reading `students.txt`
| Pass | Read attempt | Success? | Printed |
|------|--------------|----------|---------|
| 1 | name = Ali, marks = 85 | yes | `Ali : 85` |
| 2 | name = Sara, marks = 92 | yes | `Sara : 92` |
| 3 | hits end of file | **no** | loop stops, nothing printed |

`>>` skips **whitespace** (spaces, tabs, newlines) before each value, and stops at the next whitespace. So it does not matter whether the values are on one line or on many lines.

### Reading line by line
```cpp
string line;
while (getline(in, line)) cout << line << endl;
```
`getline` reads everything up to the next `'\n'`, **including spaces**, and throws the `'\n'` away (it is not stored in `line`). Use it when a line can hold spaces, like a full name "Ali Khan". `in >> name` would stop at the space and read only "Ali".

### Reading character by character
```cpp
char ch;
while (in.get(ch)) cout << ch;
```
`get(ch)` does **not** skip whitespace. It reads every single byte, including spaces and `'\n'`. By contrast `in >> ch` skips spaces and newlines.

#### Worked example: `>>` vs `getline` vs `get` on the same file
File `t.txt` holds two lines: `Ali Khan` and `90` (each ending in `\n`).
| Code | What it gets |
|------|--------------|
| `in >> s;` | `"Ali"` (stops at the space) |
| `getline(in, s);` | `"Ali Khan"` (whole line, no `\n`) |
| `in.get(c);` | `'A'` (one character) |
| count of `in.get(c)` reads to the end | 12 (8 + 1 newline + 2 + 1 newline) |
| count of `in >> w` reads to the end | 3 words: Ali, Khan, 90 |
| count of `getline` reads to the end | 2 lines |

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
#### Why combine with `|`?
Each mode is a single bit in a number. `|` (bitwise OR) switches on several bits at once, so `ios::in | ios::out` means "both reading and writing". Using `||` (logical OR) instead would be a bug, because it just gives `true`.

#### Default modes (what you get when you give no mode)
| Stream | Default mode | Effect |
|--------|--------------|--------|
| `ofstream f("x.txt");` | `ios::out` (which also truncates) | creates the file, or **erases** it if it exists |
| `ifstream f("x.txt");` | `ios::in` | opens for reading; **fails** if the file does not exist |
| `fstream f("x.txt");` | `ios::in \| ios::out` | opens for both; **fails** if the file does not exist (it does not create it) |

#### `ios::app` vs `ios::ate`
Both start at the end of the file, but:
- `ios::app`: **every** write goes to the end, even if you move the pointer with `seekp`.
- `ios::ate`: only the **starting** position is the end; you can then move anywhere and overwrite.

#### Trace: running a program twice
```cpp
ofstream f("log.txt", ios::app);
f << "run\n";
```
| After run | `log.txt` contains |
|-----------|--------------------|
| 1 | `run` |
| 2 | `run` `run` (2 lines) |

Without `ios::app` (plain `ofstream f("log.txt");`), the file would hold only **one** `run` line after any number of runs, because each run erases the file first.

### Checking the stream state
| Function | True when |
|----------|-----------|
| `is_open()` | File opened successfully |
| `eof()` | End of file reached (**after** a read attempt hit the end) |
| `fail()` | A read/format error occurred |
| `bad()` | Serious I/O error |
| `good()` | No errors |

Extra facts that tests like to ask:
- When a read fails, the stream goes into a **fail state**, and **every later read does nothing** until you call `in.clear()`.
- Reading letters into an `int` (for example the file holds `12 abc 5` and you read ints) sets `fail()`. The loop `while (in >> x)` stops at `abc`, so `5` is never read. In C++11 and later the failed int is set to 0.
- `if (!in)` and `if (in.fail())` mean the same thing for checking whether an open worked.

> **Classic bug:** `while (!in.eof()) { in >> x; cout << x; }` prints the **last value twice**, because `eof` becomes true only *after* a failed read. Use **`while (in >> x)`** or `while (getline(in, line))`.

#### Trace of the classic bug
File holds `3 5 7` followed by a newline.
| Pass | `eof()` before the read | `in >> x` | x | Printed |
|------|-------------------------|-----------|---|---------|
| 1 | false | reads 3 | 3 | 3 |
| 2 | false | reads 5 | 5 | 5 |
| 3 | false | reads 7 (stops at the `\n`, not yet at the end) | 7 | 7 |
| 4 | false | **fails**, finds the end of file | 7 (old value kept) | 7 again |
| 5 | **true** | loop stops | | |

The loop checks `eof()` **before** reading, but the end is only discovered **during** the read, so one extra pass runs with a stale value. When the read fails because only whitespace was left, `x` is not touched, so the old `7` is used again. (When a read fails on bad data such as letters, C++11 and later set the int to 0 instead.)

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

#### Why the cast `(char*)&s`?
`write` and `read` work with **bytes**. They want a pointer to the first byte (`char*`) and a count of bytes. `&s` is a `Student*`; casting it to `char*` says "treat this struct as a row of bytes". `sizeof(s)` says how many bytes. Nothing is converted to text.

#### Why not `std::string` inside the struct?
A `std::string` object holds a **pointer** to characters stored somewhere else on the heap. Writing the struct writes that pointer (a memory address), not the letters. When another run reads it back, the address points to nothing useful. A `char name[20]` holds the letters **inside** the struct, so they are saved.

#### `sizeof` and padding
On a typical 64-bit system, `sizeof(Student)` above is 4 + 20 + 8 = 32 bytes, because 4 + 20 = 24 is already a multiple of 8 for the `double`. In other structs the compiler may add **padding** bytes for alignment, so always use `sizeof`, never add the member sizes by hand.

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
Memory trick: **g** = **g**et (reading), **p** = **p**ut (writing).

#### Why does `tellg()` at the end give the size?
Positions are counted in bytes **from 0**. The first byte is at position 0. If a file has 10 bytes, they sit at positions 0 to 9, and the "end" is position 10. So moving to the end and asking "where am I?" gives the number of bytes.

#### Worked example: seeking in a text file
File `t.txt` holds `abcdefgh` (8 bytes, no newline).
| Code | Pointer after | Next `in.get(c)` gives |
|------|---------------|------------------------|
| `in.seekg(0, ios::beg);` | 0 | `a` |
| `in.seekg(3);` | 3 | `d` |
| `in.seekg(-2, ios::end);` | 8 − 2 = 6 | `g` |
| `in.seekg(3); in.get(c); in.seekg(1, ios::cur);` | 3 → 4 → 5 | `f` |

Record `k` (counting from 0) of a binary file of fixed-size records starts at byte `k * sizeof(record)`. Record number 5 in "human" counting (1, 2, 3...) is index 4, so it starts at `4 * sizeof(record)`. This off-by-one is a common test trap.

#### Analogy: a cursor in a word processor
The file pointer is like the blinking cursor. Each read or write moves it forward. `seekg`/`seekp` is clicking somewhere else with the mouse. `tellg`/`tellp` is reading the "character number" in the status bar.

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
#### Why `== 2`?
`fscanf` returns **how many values it filled**. With `"%s %d"` it should fill 2. At the end of file it returns `EOF` (−1), and on bad data it returns less than 2. Checking `== 2` covers all those cases. Writing `while (fscanf(...))` alone is a bug, because `EOF` is −1, which is non-zero and so counts as **true**: the loop would never stop.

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

How to remember: **r** needs the file to exist; **w** always starts empty; **a** always writes at the end. The `+` adds the other direction (read or write) but keeps the base rule. So `"r+"` overwrites from the start without erasing first, while `"w+"` erases first.

#### Worked example: `"r+"` vs `"w"`
`f.txt` holds `HELLO WORLD`. A program opens it and writes `abc` straight away, then closes it.
| Mode | File afterwards | Why |
|------|-----------------|-----|
| `"w"` | `abc` | erased first, then `abc` written |
| `"a"` | `HELLO WORLDabc` | written at the end |
| `"r+"` | `abcLO WORLD` | not erased; the first 3 bytes are overwritten |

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

#### Details that tests check
- `fgets(buf, size, fp)` reads **at most `size − 1`** characters (it keeps one place for `'\0'`), stops after a newline, and **keeps the `'\n'`** in `buf`. C++ `getline` throws the newline away; C `fgets` keeps it.
- `fgets` returns `NULL` at the end of file, so `while (fgets(buf, sizeof buf, fp) != NULL)` is the right loop.
- `fputs` does **not** add a newline (unlike `puts`, which does).
- `fread` returns the number of **items** (not bytes) it read. Reading into 10-item blocks from a file that has 7 items left returns 7.
- `fopen` returns `NULL` on failure; it never crashes by itself. The crash comes later if you use the `NULL` pointer.

**Read characters until EOF:**
```c
int ch;                         // int, not char, so EOF (-1) can be detected
while ((ch = fgetc(fp)) != EOF) putchar(ch);
```
#### Why must `ch` be `int`?
`fgetc` returns any byte value 0 to 255 **or** the special value `EOF` (−1). That is 257 different values, which do not fit in a `char` (256 values). If `char` is unsigned, `EOF` becomes 255 and `ch != EOF` is always true, so the loop never ends. If `char` is signed, a real byte 255 looks like `EOF` and the loop stops early. An `int` holds all 257 values.

**Binary struct example:**
```c
fwrite(&s, sizeof(Student), 1, fp);
while (fread(&s, sizeof(Student), 1, fp) == 1) { ... }
```
**File size:** `fseek(fp, 0, SEEK_END); long size = ftell(fp); rewind(fp);`

### C vs C++ side by side
| Task | C | C++ |
|------|---|-----|
| Open to write | `fp = fopen("a.txt", "w");` | `ofstream f("a.txt");` |
| Open to append | `fopen("a.txt", "a")` | `ofstream f("a.txt", ios::app);` |
| Check open | `if (fp == NULL)` | `if (!f)` or `if (!f.is_open())` |
| Write formatted | `fprintf(fp, "%d\n", x);` | `f << x << '\n';` |
| Read a number | `fscanf(fp, "%d", &x)` | `f >> x` |
| Read a line | `fgets(buf, n, fp)` (keeps `\n`) | `getline(f, s)` (drops `\n`) |
| Move pointer | `fseek(fp, off, SEEK_SET)` | `f.seekg(off, ios::beg)` |
| Position | `ftell(fp)` | `f.tellg()` |
| Close | `fclose(fp);` | `f.close();` (or automatic at end of scope) |

In C++, a stream object closes its file **automatically** when it goes out of scope (its destructor runs). In C you **must** call `fclose`.

### How other languages differ (for language-neutral questions)
- **Python:** `open("a.txt", "w")` erases, `"a"` appends, `"r"` (the default) raises `FileNotFoundError` if the file is missing. `with open(...) as f:` closes the file automatically, even if an error happens. `for line in f:` gives each line **with** its `'\n'`.
- **Java:** `new FileWriter("a.txt")` erases; `new FileWriter("a.txt", true)` appends. A missing file for `FileReader` throws `FileNotFoundException`. Use try-with-resources to close automatically.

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
#### Trace: file with the lines `hi there` and `ok`
| Line read | `lines` | `line.length() + 1` | `chars` | words in line | `words` |
|-----------|---------|---------------------|---------|---------------|---------|
| `hi there` | 1 | 8 + 1 = 9 | 9 | 2 | 2 |
| `ok` | 2 | 2 + 1 = 3 | 12 | 1 | 3 |

Result: 2 lines, 3 words, 12 characters. The `+1` adds back the `'\n'` that `getline` removed.

### Copy one file to another
```cpp
ifstream src("a.txt", ios::binary);
ofstream dst("b.txt", ios::binary);
char ch;
while (src.get(ch)) dst.put(ch);
```
Binary mode makes sure every byte is copied exactly, with no newline translation. `get` (not `>>`) is used so that spaces and newlines are copied too. A copy that used `src >> ch` would lose every space and newline.

### Append a record, search a record, update a record
- **Append:** open with `ios::app`.
- **Search:** read each record; compare the key.
- **Update:** `seekp` to the record position and overwrite (binary files), or write to a temp file, then `remove` the old and `rename` the temp (text files).
- **Delete a record:** copy all other records to a temp file, remove the original, rename the temp.

#### Why can't you simply edit a line in the middle of a text file?
A file is one long row of bytes. If a new line is longer or shorter than the old one, everything after it would have to shift. Files do not shift by themselves, so you would overwrite the next line. That is why text files are updated by writing a **new** temp file. Binary files with **fixed-size** records can be updated in place, because the new record has exactly the same size as the old one.

### Sum of numbers stored in a file
```cpp
int x, sum = 0;
while (in >> x) sum += x;
```

### Worked example: find the highest mark
`marks.txt` holds `Ali 70`, `Sara 92`, `Bilal 85` on three lines.
```cpp
ifstream in("marks.txt");
string name, best; int m, top = -1;
while (in >> name >> m)
    if (m > top) { top = m; best = name; }
cout << best << " " << top;    // Sara 92
```
| Pass | name, m | m > top? | best, top |
|------|---------|----------|-----------|
| 1 | Ali, 70 | 70 > −1 yes | Ali, 70 |
| 2 | Sara, 92 | 92 > 70 yes | Sara, 92 |
| 3 | Bilal, 85 | 85 > 92 no | Sara, 92 |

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

### Why does buffering exist?
Talking to the disk is slow, like a trip to the shop. Instead of going to the shop for every single item, the program collects writes in a **buffer** (a shopping bag in memory) and writes them to disk in one trip when the buffer is full, when you call `flush`/`fflush`, when you close the file, or when the program ends normally. If the program **crashes** before that, whatever was still in the bag is lost. `endl` writes a newline **and** flushes; `'\n'` only writes a newline, so it is faster in a loop.

### The leftover-newline problem, traced
The user types `25`, Enter, `Ali Khan`, Enter.
```cpp
int age; string name;
cin >> age;            // reads 25, leaves '\n' in the input
getline(cin, name);    // reads up to that '\n' → name = "" (empty)
```
Fix: `cin.ignore();` (or `cin >> ws;`) after `cin >> age` to throw away the leftover newline. The same thing happens with an `ifstream` that mixes `>>` and `getline`.

### The backslash problem, traced
`"C:\new\table.txt"` contains `\n` (a newline) and `\t` (a tab), so the program looks for a file with a newline and a tab in its name. Write `"C:\\new\\table.txt"` or `"C:/new/table.txt"`.

## 11.7 Common Mistakes to Avoid
1. **Opening with write mode to "add" data:** `ofstream f("log.txt");` and `fopen(..., "w")` erase the file. Use `ios::app` or `"a"`.
2. **Looping on `eof()`:** `while (!in.eof())` runs one extra time. Loop on the read itself.
3. **Not checking the open:** reading from a stream that failed to open silently does nothing; using a `NULL` `FILE*` crashes.
4. **Expecting `>>` to read a full line:** it stops at the first space. Use `getline` for lines with spaces.
5. **Forgetting separators when writing:** `out << a << b;` glues the numbers together (`12` and `34` become `1234`).
6. **Storing `fgetc`'s result in a `char`:** use `int` so `EOF` is detected.
7. **Testing `fscanf` as true/false:** compare with the expected count (`== 2`), because `EOF` is −1 and counts as true.
8. **Forgetting that `fgets` keeps the `'\n'`** while C++ `getline` drops it.
9. **Writing a struct that holds `std::string` or pointers** in binary: only addresses are saved.
10. **Off-by-one in record seeking:** record number `n` (from 1) starts at byte `(n − 1) * sizeof(record)`.
11. **Assuming data is on disk before close:** buffered output can be lost if the program crashes.
12. **Forgetting `clear()` after a failed read:** a stream in the fail state ignores every later read, even after `seekg`.

## 11.8 Check Yourself (answers below)
1. `log.txt` holds `A`. A program runs `ofstream f("log.txt"); f << "B";` twice. What does `log.txt` hold afterwards?
2. A file holds `10 20 30` (with a newline at the end). `sum` starts at 0. What does `while (!in.eof()) { in >> x; sum += x; }` give for `sum`?
3. A file holds `abcdef`. After `in.seekg(-2, ios::end);`, what does `in.get(c)` read?
4. Which C mode opens an existing file for reading and writing without erasing it?
5. `fgets(buf, 5, fp)` is called on a file holding `abcdefgh`. What is in `buf`?
6. Why must the variable that stores `fgetc(fp)` be an `int`?

**Answers:**

1. `B`. Each run opens in the default `ios::out` mode, which erases the file first, so the last run leaves only `B`.
2. `90`, not the correct `60`: the fourth pass fails at the end of file, leaves `x` at 30, and adds 30 again.
3. `e` (the file has 6 bytes; 6 − 2 = position 4, which is `e`).
4. `"r+"`.
5. `abcd` (at most 5 − 1 = 4 characters, then `'\0'`).
6. `fgetc` can return 256 byte values plus `EOF` (−1). Only an `int` holds all 257, so `ch != EOF` works correctly.

## 11.9 Quick Revision Box
- C++: `ofstream` (write), `ifstream` (read), `fstream` (both); modes `ios::in/out/app/binary`.
- C: `FILE*`, `fopen("r"/"w"/"a")`, `fprintf/fscanf`, `fgets/fputs`, `fread/fwrite`, `fclose`.
- `"w"` erases, `"a"` appends, `"r"` needs an existing file. `"r+"` keeps content; `"w+"` erases.
- Loop with `while (in >> x)` or `while (getline(...))`, **not** `while (!eof())`.
- `>>` skips whitespace and stops at a space; `getline` reads a whole line and drops `\n`; `get` reads every byte.
- `fgets` keeps the `\n` and reads at most size − 1 characters; `fscanf` returns the count of values read.
- `seekg/seekp/tellg` (C++), `fseek/ftell/rewind` (C) for random access. Positions start at 0; record k starts at `k * sizeof(record)`.
- Binary files: `write`/`read` with `(char*)&obj, sizeof(obj)`; no `std::string` or pointers inside.
- Use `int` for `fgetc`; compare `fscanf`/`fread` results with the expected count.
- Always check open success and close the file. Closing (or `flush`) pushes buffered data to disk.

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
