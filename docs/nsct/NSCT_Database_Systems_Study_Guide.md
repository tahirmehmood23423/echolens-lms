# NSCT Database Systems: Complete Preparation Guide

A simple-language companion to the NSCT Programming Fundamentals and OOP guides. Every topic has: **big idea → real-life analogy → key concepts → worked examples with output → quick revision box**.

> **Language note:** All SQL is standard SQL (works in MySQL, PostgreSQL, SQL Server and Oracle with minor syntax differences).

## Course Map

| # | Topic |
| --- | --- |
| 1 | Joins and grouping in SQL |
| 2 | Database concepts and architecture |
| 3 | Relational model and keys |
| 4 | Relational algebra |
| 5 | ER modelling |
| 6 | Functional dependencies |
| 7 | Normal forms |
| 8 | Subqueries |
| 9 | Transactions and concurrency |
| 10 | Indexes |
| 11 | Backup and recovery |
| 12 | NoSQL |

> **Study tip:** The most natural learning order is **2 → 3 → 5 → 4 → 1 → 8 → 6 → 7 → 10 → 9 → 11 → 12**: concepts, then design, then querying, then performance and reliability. Practise SQL by **tracing the result rows by hand**.

## Sample Tables Used in the Examples

**Department**

| dept\_id | dept\_name |
| :-: | --- |
| 1 | HR |
| 2 | IT |
| 3 | Sales |

**Employee**

| emp\_id | name | dept\_id | salary |
| :-: | --- | :-: | --: |
| 101 | Ali | 2 | 50000 |
| 102 | Sara | 2 | 70000 |
| 103 | Omar | 1 | 40000 |
| 104 | Zoya | NULL | 30000 |
| 105 | Hina | 1 | 45000 |

Notice: **Zoya has no department** (NULL) and **Sales has no employees**. These two facts make the join examples interesting.

---

# 1. Joins and Grouping in SQL

## 1.1 The Big Idea

Data is split across **several tables** to avoid repetition. A **join** combines rows of two tables **side by side** using a related column. **Grouping** squeezes many rows into **one summary row per group**.

Why split the data at all? If every employee row also stored the department name, the word "IT" would be typed again and again. Rename the department and you must fix every copy; miss one and the data contradicts itself. So we store each fact **once** (department names in `Department`) and keep only a small **key** (`dept_id`) in `Employee`. A join puts the pieces back together when we need to read them.

### Analogy: Two class lists

One list has students with a class code, another list has class names. To print "student → class name" you **match the codes** (join). To count students per class you **bundle by class** (group).

All examples below use the sample tables from the start of this guide:

**Department**: (1, HR), (2, IT), (3, Sales)

**Employee**:

| emp\_id | name | dept\_id | salary |
| :-: | --- | :-: | --: |
| 101 | Ali | 2 | 50000 |
| 102 | Sara | 2 | 70000 |
| 103 | Omar | 1 | 40000 |
| 104 | Zoya | NULL | 30000 |
| 105 | Hina | 1 | 45000 |

Keep two facts in mind: **Zoya has no department** (NULL) and **Sales has no employees**. Almost every tricky join question is about rows like these.

> **How to study this chapter:** for each query, cover the output, list the result rows by hand on paper, then check. Tracing rows by hand is exactly the skill the test measures.

## 1.2 Types of Joins

```sql
SELECT e.name, d.dept_name
FROM Employee e JOIN Department d ON e.dept_id = d.dept_id;
```

| Join | Keeps | Result on sample data |
| --- | --- | --- |
| **INNER JOIN** | Only **matching** rows from both | Ali-IT, Sara-IT, Omar-HR, Hina-HR (**4 rows**; Zoya and Sales are lost) |
| **LEFT (OUTER) JOIN** | **All** left rows + matches (NULL if none) | The 4 above **+ Zoya-NULL** (5 rows) |
| **RIGHT (OUTER) JOIN** | **All** right rows + matches | The 4 above **+ NULL-Sales** (5 rows) |
| **FULL (OUTER) JOIN** | **All** rows of both | 4 matches + Zoya-NULL + NULL-Sales (**6 rows**) |
| **CROSS JOIN** | Every combination (no condition) | 5 × 3 = **15 rows** |
| **SELF JOIN** | A table joined with **itself** (use aliases) | e.g. employee ↔ manager |
| **NATURAL JOIN** | Joins on **all columns with the same name** | Risky; avoid in real work |

`JOIN` on its own means `INNER JOIN`. The word `OUTER` is optional: `LEFT JOIN` and `LEFT OUTER JOIN` are the same thing.

### Why does it work like this?

Think of every join as two steps:

1. **Pair every row of the left table with every row of the right table** (this is the CROSS JOIN: 5 × 3 = 15 pairs).
2. **Keep only the pairs where the `ON` condition is true.** That is the INNER JOIN.

The outer joins add one more step:

3. **Put back any row that lost all its partners**, filling the other table's columns with NULL. LEFT puts back lost left rows, RIGHT puts back lost right rows, FULL puts back both.

A real database does not literally build all 15 pairs (it uses indexes and smarter methods), but the **result is always the same as if it had**. This model lets you answer any join question by hand.

### Worked example: tracing the INNER JOIN

Step 1 gives 15 pairs. Step 2 tests `e.dept_id = d.dept_id` on each one. Here are the pairs for each employee:

| Employee (dept\_id) | with HR (1) | with IT (2) | with Sales (3) | Pairs kept |
| --- | :-: | :-: | :-: | :-: |
| Ali (2) | no | **yes** | no | 1 |
| Sara (2) | no | **yes** | no | 1 |
| Omar (1) | **yes** | no | no | 1 |
| Zoya (NULL) | unknown | unknown | unknown | 0 |
| Hina (1) | **yes** | no | no | 1 |

Total: **4 rows**. Zoya never matches, because `NULL = 1` is not true (it is *unknown*). Sales never appears, because no employee has `dept_id` 3.

### Worked example: tracing the LEFT JOIN

Start from the 4 INNER rows. Now check each **left** (Employee) row: did it get at least one partner?

| Left row | Partners found | What LEFT JOIN outputs |
| --- | :-: | --- |
| Ali | 1 | Ali-IT |
| Sara | 1 | Sara-IT |
| Omar | 1 | Omar-HR |
| Zoya | 0 | **Zoya-NULL** (put back, right side all NULL) |
| Hina | 1 | Hina-HR |

Result: **5 rows**. Swap the table order (`Department d LEFT JOIN Employee e`) and you get the RIGHT JOIN result instead: the 4 matches + NULL-Sales. In other words, `A LEFT JOIN B` gives the same rows as `B RIGHT JOIN A`.

**Row-count rules you can trust:**
- INNER JOIN: anywhere from 0 rows up to m × n rows.
- LEFT JOIN: at least as many rows as the left table (each left row appears one or more times).
- FULL JOIN: at least as many rows as the bigger table.
- CROSS JOIN: exactly m × n rows.

### Finding unmatched rows

```sql
-- Employees with NO department
SELECT e.name
FROM Employee e LEFT JOIN Department d ON e.dept_id = d.dept_id
WHERE d.dept_id IS NULL;                 -- Zoya
```

Why it works: after the LEFT JOIN, the only rows where `d.dept_id` is NULL are the "put back" rows, which are exactly the left rows with no partner. Test the **right table's join key** (or its primary key), because that column can only be NULL on a put-back row. Write `IS NULL`, never `= NULL` (`= NULL` is never true, so it returns nothing).

The mirror question, "departments with no employees", is:

```sql
SELECT d.dept_name
FROM Department d LEFT JOIN Employee e ON d.dept_id = e.dept_id
WHERE e.emp_id IS NULL;                  -- Sales
```

### Self join example

```sql
SELECT w.name AS worker, m.name AS manager
FROM Employee w JOIN Employee m ON w.manager_id = m.emp_id;
```

(The sample Employee table has no `manager_id` column, so here is a small table just for this example.)

**Staff**: (1, Asad, NULL), (2, Bilal, 1), (3, Kiran, 1), (4, Danish, 2) — columns `emp_id, name, manager_id`.

Imagine two photocopies of the same table: one labelled `w` (workers), one labelled `m` (managers). For each worker, look up the row in `m` whose `emp_id` equals the worker's `manager_id`:

| w.name | w.manager\_id | matching m row | Output |
| --- | :-: | --- | --- |
| Asad | NULL | none | (dropped by INNER JOIN) |
| Bilal | 1 | Asad | Bilal - Asad |
| Kiran | 1 | Asad | Kiran - Asad |
| Danish | 2 | Bilal | Danish - Bilal |

INNER self join: **3 rows**. Asad (the boss) disappears because Asad has no manager. Use `Staff w LEFT JOIN Staff m` to keep Asad as Asad - NULL (**4 rows**). The aliases are not optional: without `w` and `m`, SQL cannot tell which copy `name` comes from.

### Join facts

- `ON` gives the **join condition**; `USING (dept_id)` is a shortcut when both columns share a name.
- **NULL never equals NULL**, so rows with NULL keys do **not** match in joins.
- Joining on a column that is not unique **multiplies** rows (many-to-many join).
- A join of `n` tables needs at least `n - 1` join conditions; missing one produces an accidental **cross join**.
- **Old style** `FROM A, B WHERE A.x = B.x` is equivalent to an inner join.

### Worked example: rows multiply

Table A has `id` values 1, 2. Table B has `a_id` values 1, 1, 1, 2, 2. How many rows does `A JOIN B ON A.id = B.a_id` give?

| A row | Matching B rows | Output rows |
| --- | :-: | :-: |
| id 1 | 3 | 3 |
| id 2 | 2 | 2 |

Total **5**. Each A row is **copied once per partner**. This is why `SUM(A.some_column)` after such a join comes out too big: A's values are counted 3 times and 2 times. The rule: when two tables both have duplicates on the join key, the count is the **sum over each key value of (count in A × count in B)**.

### Worked example: ON versus WHERE in a LEFT JOIN

These two queries look almost the same but give different answers:

```sql
-- (a) filter inside ON
SELECT d.dept_name, e.name
FROM Department d LEFT JOIN Employee e
  ON d.dept_id = e.dept_id AND e.salary > 45000;
-- HR-NULL, IT-Ali, IT-Sara, Sales-NULL   (4 rows)

-- (b) filter in WHERE
SELECT d.dept_name, e.name
FROM Department d LEFT JOIN Employee e
  ON d.dept_id = e.dept_id
WHERE e.salary > 45000;
-- IT-Ali, IT-Sara                        (2 rows)
```

Why? In (a) the salary test is **part of the matching**. HR's employees (40000, 45000) fail it, so HR has no partner and is **put back** with NULL. In (b) the join runs first (HR-Omar, HR-Hina, IT-Ali, IT-Sara, Sales-NULL), then WHERE removes every row where `e.salary > 45000` is not true. NULL > 45000 is unknown, so Sales-NULL is removed too. A WHERE test on the right table of a LEFT JOIN quietly **turns it into an inner join**.

## 1.3 Aggregate Functions

| Function | Meaning | Treats NULL |
| --- | --- | --- |
| `COUNT(*)` | Number of rows | **Counts** all rows |
| `COUNT(col)` | Number of non-NULL values | **Ignores** NULLs |
| `SUM(col)`, `AVG(col)` | Total / average | Ignore NULLs |
| `MIN(col)`, `MAX(col)` | Smallest / largest | Ignore NULLs |

### Why does it work like this?

NULL means "value unknown", not "zero". If a student's mark is missing, SQL does not pretend it is 0, because that would drag the average down unfairly. So the column functions simply **skip** NULLs. `COUNT(*)` is different: it is counting **rows**, and a row exists even if some of its values are NULL.

### Worked example: the whole Employee table

| Expression | Working | Result |
| --- | --- | --: |
| `COUNT(*)` | 5 rows | 5 |
| `COUNT(dept_id)` | Zoya's NULL is skipped | 4 |
| `COUNT(DISTINCT dept_id)` | distinct non-NULL values: 1, 2 | 2 |
| `SUM(salary)` | 50000 + 70000 + 40000 + 30000 + 45000 | 235000 |
| `AVG(salary)` | 235000 / 5 | 47000 |
| `MIN(salary)`, `MAX(salary)` | | 30000, 70000 |

### Worked example: AVG with a NULL

A column `marks` holds 60, 80, NULL, 40.

- `AVG(marks)` = (60 + 80 + 40) / **3** = **60** (the NULL row is not counted in the divisor either).
- `SUM(marks) / COUNT(*)` = 180 / **4** = **45** (this treats the NULL as a zero).
- To treat missing marks as 0 on purpose, write `AVG(COALESCE(marks, 0))` = 45.

### Aggregates on zero rows

If `WHERE` removes every row (say `WHERE salary > 100000`), then `COUNT(*)` and `COUNT(col)` return **0**, but `SUM`, `AVG`, `MIN` and `MAX` return **NULL** (there is nothing to add up). Without GROUP BY you still get **one** result row.

## 1.4 GROUP BY and HAVING

```sql
SELECT dept_id, COUNT(*) AS cnt, AVG(salary) AS avg_sal
FROM Employee
GROUP BY dept_id;
```

**Output:**

| dept\_id | cnt | avg\_sal |
| :-: | :-: | --: |
| 1 | 2 | 42500 |
| 2 | 2 | 60000 |
| NULL | 1 | 30000 |

**NULLs form their own group.**

### Worked example: how the groups are built

GROUP BY sorts the rows into buckets by `dept_id`, then each aggregate is worked out **inside each bucket**:

| Bucket | Rows in it | COUNT(\*) | AVG(salary) |
| :-: | --- | :-: | --- |
| 1 | Omar 40000, Hina 45000 | 2 | (40000 + 45000) / 2 = 42500 |
| 2 | Ali 50000, Sara 70000 | 2 | (50000 + 70000) / 2 = 60000 |
| NULL | Zoya 30000 | 1 | 30000 / 1 = 30000 |

Notice the difference from joins: in a **join**, NULL does not match NULL; in **GROUP BY** (and DISTINCT), all NULLs are put **together** in one group. Each bucket becomes exactly **one** output row, so the number of output rows = the number of distinct values (counting NULL as one value).

### Analogy: sorting exam papers

A teacher drops every exam paper into a tray labelled with its section (GROUP BY section). Then, for each tray, the teacher counts the papers (COUNT) and works out the average mark (AVG). Only one line can be written per tray, so the teacher cannot write "the student's name" on that line unless every paper in the tray has the same name. That is the golden rule below.

```sql
SELECT dept_id, COUNT(*) AS cnt
FROM Employee
WHERE salary > 35000          -- filters ROWS before grouping
GROUP BY dept_id
HAVING COUNT(*) > 1;          -- filters GROUPS after grouping
```

**Output:** dept 1 → 2 (Omar, Hina), dept 2 → 2 (Ali, Sara). Zoya (30000) is removed by `WHERE`.

Trace it:
1. **WHERE** keeps rows with salary > 35000: Ali, Sara, Omar, Hina (Zoya goes).
2. **GROUP BY** makes buckets: 1 → {Omar, Hina}, 2 → {Ali, Sara}. There is no NULL bucket now, because Zoya was already removed.
3. **HAVING COUNT(\*) > 1** keeps buckets with 2 or more rows: both stay.

Change the HAVING to `HAVING AVG(salary) > 50000` and only dept 2 (60000) survives; dept 1 (42500) is dropped.

### Grouping by more than one column

`GROUP BY a, b` makes one group for each **distinct pair** (a, b). For example, grouping orders by `(city, year)` gives a separate row for Lahore-2025 and Lahore-2026.

### Join + group together (counting zeros)

```sql
SELECT d.dept_name, COUNT(e.emp_id) AS staff
FROM Department d LEFT JOIN Employee e ON d.dept_id = e.dept_id
GROUP BY d.dept_name;
```

**Output:** HR 2, IT 2, **Sales 0**. `COUNT(e.emp_id)` gives 0 for Sales, but `COUNT(*)` would wrongly give 1 (the single NULL-padded row).

Trace it: the LEFT JOIN gives HR-Omar, HR-Hina, IT-Ali, IT-Sara, Sales-NULL. The Sales bucket holds **one row**, but that row's `e.emp_id` is NULL. `COUNT(*)` counts the row (1); `COUNT(e.emp_id)` skips the NULL (0). With an INNER JOIN, Sales would vanish completely instead of showing 0.

## 1.5 WHERE vs HAVING

|  | WHERE | HAVING |
| --- | --- | --- |
| Filters | Individual **rows** | **Groups** |
| Runs | **Before** GROUP BY | **After** GROUP BY |
| Can use aggregates | No | Yes |

### Why does it work like this?

When WHERE runs, the groups do not exist yet, so there is no "COUNT of the group" to test. That is why `WHERE COUNT(*) > 1` is an error. HAVING runs after the groups are built, so it can test aggregates.

**Rule of thumb:** if a condition is about a **single row** (salary > 35000, city = 'Lahore'), put it in WHERE. It removes rows early, so less work is done, and it changes what the aggregates see. Put only **aggregate** conditions (COUNT, SUM, AVG...) in HAVING.

Note that moving a condition between WHERE and HAVING can change the answer. `WHERE salary > 45000 ... GROUP BY dept_id` counts only the well-paid staff in each department; `HAVING AVG(salary) > 45000` keeps whole departments whose average is high.

## 1.6 Logical Order of Execution

`FROM / JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`

This explains why you **cannot use a SELECT alias in WHERE** (WHERE runs earlier), but can in ORDER BY.

**Golden rule:** every column in `SELECT` that is **not** inside an aggregate must appear in `GROUP BY`.

### Worked example: one query, clause by clause

```sql
SELECT d.dept_name, SUM(e.salary) AS total
FROM Employee e JOIN Department d ON e.dept_id = d.dept_id
GROUP BY d.dept_name
HAVING SUM(e.salary) > 90000
ORDER BY total DESC;
```

| Step | Clause | Rows after this step |
| :-: | --- | --- |
| 1 | FROM / JOIN | Ali-IT, Sara-IT, Omar-HR, Hina-HR (Zoya lost: NULL key) |
| 2 | GROUP BY | IT {50000, 70000}, HR {40000, 45000} |
| 3 | HAVING | IT total 120000 > 90000 kept; HR total 85000 dropped |
| 4 | SELECT | (IT, 120000) |
| 5 | ORDER BY | (IT, 120000) |

Notice that `ORDER BY total` works because ORDER BY runs after SELECT has created the alias. Writing `HAVING total > 90000` is not allowed in standard SQL (some systems such as MySQL accept it), so repeat the aggregate in HAVING.

### Why the golden rule?

Suppose you write `SELECT dept_id, name, COUNT(*) FROM Employee GROUP BY dept_id`. The dept 2 group holds Ali **and** Sara, but the output has room for one `name`. Which one? There is no right answer, so standard SQL rejects the query. (MySQL in some modes and SQLite let it run and pick a name from one of the rows, which is a common source of wrong reports.) The fix is to group by `name` too, or wrap it in an aggregate such as `MIN(name)`.

## 1.7 Common Mistakes to Avoid

1. **Using INNER JOIN when you need "all" rows.** "List every department with its staff count" needs a LEFT JOIN from Department, or Sales disappears.
2. **COUNT(\*) after a LEFT JOIN.** It counts the NULL-padded row as 1. Count a column from the right table, such as `COUNT(e.emp_id)`.
3. **Writing `= NULL`.** Use `IS NULL` / `IS NOT NULL`. `x = NULL` is never true.
4. **Filtering the right table in WHERE after a LEFT JOIN.** It removes the NULL rows and turns the LEFT JOIN into an INNER JOIN. Put the condition in `ON` if you want to keep unmatched rows.
5. **Aggregates in WHERE.** `WHERE COUNT(*) > 1` is an error; use HAVING.
6. **Non-grouped columns in SELECT.** Every plain column in SELECT must be in GROUP BY.
7. **Forgetting a join condition.** Three tables need at least two conditions; a missing one silently multiplies rows (cross join).
8. **Summing after a one-to-many join.** The "one" side's values repeat once per matching row, so the total is inflated.
9. **Thinking AVG treats NULL as 0.** It skips NULLs, so the divisor is the number of non-NULL values.
10. **Using a SELECT alias in WHERE.** WHERE runs before SELECT, so the alias does not exist yet.

## 1.8 Check Yourself (answers below)

1. Table P has 4 rows and table Q has 6 rows. How many rows does `P CROSS JOIN Q` return?
2. Using the sample tables, how many rows does `Department d LEFT JOIN Employee e ON d.dept_id = e.dept_id` return?
3. A column holds 10, NULL, 20, NULL, 30. What are `COUNT(*)`, `COUNT(col)` and `AVG(col)`?
4. Why does `SELECT dept_id FROM Employee WHERE COUNT(*) > 1 GROUP BY dept_id` fail?
5. Using the sample tables, what does `SELECT dept_id, MAX(salary) FROM Employee GROUP BY dept_id HAVING MAX(salary) > 45000` return?
6. Write a query that lists the names of departments that have no employees.

**Answers:**

1. 4 × 6 = 24 rows.
2. 5 rows: HR-Omar, HR-Hina, IT-Ali, IT-Sara, Sales-NULL. (Zoya is not included: Employee is now the right table, and the Zoya row has no match.)
3. COUNT(\*) = 5, COUNT(col) = 3, AVG(col) = (10 + 20 + 30) / 3 = 20.
4. WHERE runs before the groups exist, so it cannot use an aggregate. Move the test to HAVING COUNT(\*) > 1.
5. Only dept 2 with 70000. Dept 1 has max 45000 (not greater than 45000) and the NULL group has max 30000.
6. SELECT d.dept_name FROM Department d LEFT JOIN Employee e ON d.dept_id = e.dept_id WHERE e.emp_id IS NULL;  (result: Sales)

## 1.9 Quick Revision Box

- INNER = matches only; LEFT/RIGHT = keep one side; FULL = keep both; CROSS = all pairs (m × n).
- Think of a join as: all pairs → keep pairs where ON is true → (outer joins) put back unmatched rows with NULLs.
- To find "rows with no match": LEFT JOIN + `WHERE right.key IS NULL`.
- A non-unique join key multiplies rows; sums over the "one" side get inflated.
- A WHERE filter on the right table of a LEFT JOIN turns it into an INNER JOIN; put it in ON to keep unmatched rows.
- `COUNT(*)` counts rows; `COUNT(col)` skips NULLs; `SUM/AVG/MIN/MAX` skip NULLs (AVG divides by the non-NULL count).
- On zero rows: COUNT gives 0, SUM/AVG/MIN/MAX give NULL.
- `WHERE` filters rows, `HAVING` filters groups.
- Order: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.
- Non-aggregated SELECT columns must be in `GROUP BY`.
- NULL never matches NULL in joins; NULLs group together in `GROUP BY`.

---

# 2. Database Concepts and Architecture

## 2.1 The Big Idea

A **database** is an **organised collection of related data**. A **DBMS (Database Management System)** is the **software** that stores, protects and retrieves that data (MySQL, PostgreSQL, Oracle, SQL Server).

Keep these two words apart. The database is the *stuff*; the DBMS is the *program* that looks after the stuff. "PostgreSQL" is a DBMS. "The university's student and course tables" is a database.

Why bother with a DBMS at all? Because the moment many people and many programs share the same data, someone has to make sure that:
1. there is **one correct copy** of each fact,
2. people can **ask new questions** without writing new programs,
3. two people changing the same thing at once do **not overwrite each other**,
4. a crash **does not leave half-finished changes**, and
5. each person sees **only what they are allowed to see**.

The DBMS does all five. Most questions on this topic test whether you can match a situation to the part of the DBMS (or the level of its architecture) that handles it.

### Analogy: Library

Books are the **data**, the catalogue and shelving rules are the **schema**, the librarian is the **DBMS**: you never walk into the storage room yourself, you ask the librarian.

The analogy goes further: the librarian can move books to a new shelf without you noticing (you still ask for the same title), keeps a register of who borrowed what (a log), and refuses to hand rare books to just anyone (authorisation).

> **How to study this chapter:** for every scenario below, first say which *level*, *component* or *SQL group* it belongs to, then check. Classifying quickly is the skill the test measures.

## 2.2 Data, Information, Database Terms

| Term | Meaning |
| --- | --- |
| **Data** | Raw facts ("Ali", 50000) |
| **Information** | Processed, meaningful data ("Average IT salary is 60000") |
| **Schema** | The **design/structure** (tables, columns, types); changes rarely |
| **Instance** (state) | The **actual data** at one moment; changes constantly |
| **Metadata** | Data **about** data, stored in the **data dictionary / catalog** |
| **Database system** | Database + DBMS + applications |

### Why does the schema/instance split matter?
The DBMS checks every change against the schema. Because the schema changes rarely, programs can be written against it and keep working while the instance changes thousands of times a second. **DDL** (`CREATE`, `ALTER`) changes the schema; **DML** (`INSERT`, `UPDATE`, `DELETE`) changes only the instance.

*Analogy:* the schema is the printed form with its blank boxes; the instance is the pile of filled-in forms on a given day.

### Worked example: schema or instance?
A script runs on an empty database:

```sql
CREATE TABLE t(id INTEGER, name TEXT);          -- schema created
INSERT INTO t VALUES (1,'A'), (2,'B'), (3,'C'); -- instance: 3 rows
ALTER TABLE t ADD COLUMN city TEXT;             -- schema changed
DELETE FROM t WHERE id = 2;                     -- instance: 2 rows
UPDATE t SET city = 'Lahore';                   -- instance: values change, still 2 rows
```

| Step | Statement | Group | Schema changed? | Rows after |
| --- | --- | --- | --- | --- |
| 1 | `CREATE TABLE` | DDL | Yes (table defined) | 0 |
| 2 | `INSERT` 3 rows | DML | No | 3 |
| 3 | `ALTER TABLE ... ADD` | DDL | Yes (new column) | 3 |
| 4 | `DELETE ... WHERE id = 2` | DML | No | 2 |
| 5 | `UPDATE ... SET city` | DML | No | 2 |

So 2 DDL statements changed the schema, and the final instance has 2 rows.

### Worked example: data or information?
Temperatures 98.6, 101.2 and 99.1 for patient P7 are **data**. Compare each with a fever line of about 100.4: only 101.2 is above it. The sentence "P7 had a fever on 1 of 3 days" is **information**, because processing gave the numbers meaning.

### Metadata lives in tables too
The catalog is itself stored as tables, so it can be queried. In SQLite the catalog table is called `sqlite_master` (labelled SQLite; standard SQL uses `INFORMATION_SCHEMA`):

```sql
-- SQLite
CREATE TABLE student(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE course(id INTEGER PRIMARY KEY, title TEXT);
CREATE VIEW cs_course AS SELECT * FROM course WHERE title LIKE 'CS%';
SELECT type, name FROM sqlite_master ORDER BY type, name;
-- table|course
-- table|student
-- view|cs_course
```

Every `CREATE` added a row of metadata automatically.

## 2.3 File System vs DBMS

| Problem in file systems | How a DBMS fixes it |
| --- | --- |
| **Data redundancy** and inconsistency | Central, controlled storage, normalisation |
| Hard to query (write a program each time) | **SQL**, a declarative query language |
| No concurrent access control | **Concurrency control**, locking |
| No security per user | **Authorisation**, roles, privileges |
| Crash leaves half-written data | **Recovery**, transactions |
| Data tied to program structure | **Data independence** |
| Hard to enforce rules | **Integrity constraints** |

### Why do files cause these problems?
In a file system, each department writes its own programs and keeps its own files. Nobody owns the data as a whole, so the same fact is stored many times, every new question needs a new program, and nothing stops two programs writing at once. A DBMS puts one program (itself) between all users and the data, so it can enforce the rules for everyone.

### Worked example 1: redundancy in numbers
A college has 10,000 students. Each 120-byte address is kept in 3 files (admissions, fees, hostel).

| Quantity | Working | Result |
| --- | --- | --- |
| Stored now | 3 × 10,000 × 120 bytes | 3,600,000 bytes = 3.6 MB |
| Stored once in a DBMS | 1 × 10,000 × 120 bytes | 1,200,000 bytes = 1.2 MB |
| Duplicate storage removed | 3.6 MB − 1.2 MB | 2.4 MB |

The wasted space is the small problem. The big one is **inconsistency**: a student moves, only the fees file is updated, and now the college has two different addresses for one person.

### Worked example 2: the lost update
A bus company keeps its seat count in a shared text file with no locking. The file says 5, and three agents sell one seat each at the same moment.

| Time | Agent 1 | Agent 2 | Agent 3 | File |
| --- | --- | --- | --- | --- |
| t1 | reads 5 | reads 5 | reads 5 | 5 |
| t2 | writes 5 − 1 = 4 | | | 4 |
| t3 | | writes 5 − 1 = 4 | | 4 |
| t4 | | | writes 5 − 1 = 4 | 4 |

Three seats were sold, so the file should say 2, but it says 4. Two updates were lost. A DBMS's **lock manager** would make agents 2 and 3 wait until agent 1 had finished, so each would read the new value.

### Worked example 3: an integrity rule the DBMS enforces
```sql
CREATE TABLE result(roll INTEGER, marks INTEGER CHECK (marks BETWEEN 0 AND 100));
INSERT INTO result VALUES (1, 88);     -- accepted
INSERT INTO result VALUES (7, 105);    -- rejected: CHECK constraint failed
```
In a file, nothing would stop a program writing 105. The DBMS rejects the bad row with an error; it never silently "fixes" it to 100.

### When a plain file is fine
A DBMS solves sharing, concurrency, security and recovery problems. If one person's script reads a small file once a week and nobody updates it, those problems do not exist, and a file is a fair choice. If needs grow, an embedded DBMS such as SQLite is an easy next step.

## 2.4 Three-Schema (ANSI-SPARC) Architecture

| Level | Name | Describes | Example |
| --- | --- | --- | --- |
| **External** | View level | What **each user group** sees | A *view* showing only names and departments |
| **Conceptual** | Logical level | The **whole database**: entities, relationships, constraints | All tables and keys |
| **Internal** | Physical level | **How data is stored**: files, indexes, blocks | B+ tree index on `emp_id` |

### Why three levels?
Each level hides the one below it. Users see only their views; designers think about tables and keys without worrying about disk blocks; the DBA tunes storage without breaking anybody's programs. The DBMS keeps two **mappings** to join the levels:

- **External/conceptual mapping:** how each view is built from the tables.
- **Conceptual/internal mapping:** how each table is laid out in files and indexes.

When one level changes, the DBMS updates the mapping above it, and the levels further up do not notice.

*Analogy:* a restaurant. Diners see a menu (external). The kitchen has the full list of dishes and recipes (conceptual). The store room decides which shelf holds the rice (internal). Moving the rice to a new shelf does not change the menu.

### Worked example: which level is it?
| Item | Level | Reason |
| --- | --- | --- |
| A view for the fees clerk showing ID, name and dues | External | One user group's slice of the data |
| The `course` table with primary key `code` | Conceptual | Part of the whole logical design |
| A `CHECK (qty > 0)` constraint on `orders` | Conceptual | A rule in the logical design |
| A relationship between customers and orders | Conceptual | Logical structure |
| A B+ tree index on `orders(order_date)` | Internal | A storage and access structure |
| Changing `employees` from a heap file to a hash file | Internal | File organisation |
| A view showing each student only their own results | External | What one user sees |

### Data independence

- **Logical data independence:** change the **conceptual** schema (add a column) without changing external views or programs.
- **Physical data independence:** change the **internal** schema (new index, new storage) without changing the conceptual schema.
- Physical independence is **easier to achieve** than logical.

### Why is physical independence easier?
Programs and views are written in terms of tables and columns. They never mention files, blocks or indexes, so storage can change freely and only the conceptual/internal mapping needs updating. A logical change alters the very things programs refer to. A view can sometimes hide it (by rewriting the mapping), but not always: if a column is **removed**, no mapping can produce data that no longer exists.

### Worked example: logical independence in SQL
Table `emp` has 4 rows.
```sql
CREATE VIEW staff_v AS SELECT name, dept FROM emp;
ALTER TABLE emp ADD COLUMN phone TEXT;   -- conceptual schema changes
SELECT COUNT(*) FROM staff_v;            -- still works: 4
```
The view names only `name` and `dept`, so the new column does not affect it.

### Worked example: hiding a table split
`emp(id, name, salary)` is split into `emp_main(id, name)` and `emp_pay(id, salary)`. Old reports use the view `emp_v(id, name, salary)`. Redefine the view so it rebuilds the old rows:
```sql
CREATE VIEW emp_v AS
SELECT m.id, m.name, p.salary
FROM emp_main m JOIN emp_pay p ON m.id = p.id;
```
| Attempt | What you get | OK? |
| --- | --- | --- |
| `JOIN ... ON m.id = p.id` | One row per employee with that employee's salary | Yes |
| `FROM emp_main m, emp_pay p` with no matching condition | Every name paired with every salary (cross product) | No |
| `UNION` of the two tables | Names and salaries in separate rows | No |

The reports keep running, so this is **logical** data independence.

### Worked example: a view is not a copy
Table `emp`: Sara (IT, 60000), Omar (IT, 80000), Zara (HR, 75000), Ali (HR, 45000).
```sql
CREATE VIEW high_paid AS SELECT name FROM emp WHERE salary > 70000;
INSERT INTO emp VALUES (5, 'Hina', 'HR', 90000);
INSERT INTO emp VALUES (6, 'Bilal', 'IT', 85000);
UPDATE emp SET salary = 50000 WHERE name = 'Omar';
SELECT COUNT(*) FROM high_paid;   -- 3
```
| Moment | Rows with salary > 70000 | Count |
| --- | --- | --- |
| View created | Omar, Zara | 2 |
| After both INSERTs | Omar, Zara, Hina, Bilal | 4 |
| After Omar's UPDATE | Zara, Hina, Bilal | 3 |

A normal view stores only its query; each read runs the query on the current data. (A *materialised* view stores the result and must be refreshed.)

## 2.5 DBMS Components and Users

- **Query processor:** parser, optimiser, executor.
- **Storage manager:** buffer manager, file manager, transaction manager, **recovery manager**, **lock manager**.
- **Users:** **DBA** (administrator), **database designers**, **application programmers**, **end users** (casual, naive, sophisticated).

### The journey of one query
Follow `SELECT * FROM orders WHERE customer_id = 42;`:

| Step | Component | What it does |
| --- | --- | --- |
| 1 | Parser | Checks syntax and names (`SELEC` would fail here), using the catalog |
| 2 | Optimiser | Estimates the cost of each plan and picks the cheapest |
| 3 | Executor | Runs the chosen plan |
| 4 | Buffer manager | Looks for each page in RAM first; reads from disk only on a miss |
| 5 | File manager | Reads and writes pages on disk |
| 6 | Lock manager | Makes conflicting transactions wait |
| 7 | Transaction / recovery manager | Logs changes so they can be committed, undone or redone after a crash |

### Worked example: the optimiser's choice
For the query above the optimiser estimates:
- full table scan: 12,000 page reads;
- index lookup: 3 index pages + 40 data pages = **43** page reads.

It picks the index lookup, because 43 < 12,000. The estimates come from statistics in the catalog.

### Worked example: why the buffer pool matters
A page read from RAM takes 0.1 microseconds (µs); from disk, 10 milliseconds = 10,000 µs. If 99% of requests are found in RAM:

Average = 0.99 × 0.1 + 0.01 × 10,000 = 0.099 + 100 ≈ **100 µs**

With a 90% hit ratio it would be 0.9 × 0.1 + 0.1 × 10,000 ≈ **1,000 µs** (1 ms). The rare disk reads dominate, so every extra percent of hits matters.

### Worked example: how many pages does a table need?
3,000,000 rows of 300 bytes, 8 KB (8,192-byte) pages, and a row may not span two pages:
1. Rows per page = floor(8,192 / 300) = 27 (27 × 300 = 8,100 bytes; 92 bytes unused).
2. Pages = 3,000,000 / 27 = 111,111.1, rounded **up** to **111,112**.

Dividing total bytes by the page size (900,000,000 / 8,192 ≈ 109,864) is wrong, because it lets rows split across pages.

### Worked example: a crash in the middle
A transfer debits account A, then power fails before account B is credited. RAM is lost, but the **log** on disk records the debit and A's old balance. On restart the **recovery manager** sees the transaction never committed and undoes the debit.

### Who uses the database?
| User | Typical work | Example |
| --- | --- | --- |
| **DBA** | Grants access, tunes performance, plans backup and recovery | Adds an index, revokes an intern's rights |
| **Database designer** | Chooses tables, keys and constraints before the system is built | Designs the hostel schema |
| **Application programmer** | Writes programs that use the database | Builds the ATM software |
| **Naive (parametric) end user** | Uses ready-made screens running canned transactions | A customer at an ATM |
| **Casual end user** | Asks occasional, different questions, often through a query tool | A manager checking this month's figures |
| **Sophisticated end user** | Writes complex queries directly | An analyst using joins and grouping |

## 2.6 SQL Language Groups

| Group | Purpose | Commands |
| --- | --- | --- |
| **DDL** (Definition) | Structure | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` |
| **DML** (Manipulation) | Data | `INSERT`, `UPDATE`, `DELETE`, (`SELECT` is often grouped as **DQL**) |
| **DCL** (Control) | Permissions | `GRANT`, `REVOKE` |
| **TCL** (Transaction) | Transactions | `COMMIT`, `ROLLBACK`, `SAVEPOINT` |

`DELETE` removes rows (can be rolled back, can have `WHERE`). `TRUNCATE` removes **all** rows quickly (no `WHERE`). `DROP` deletes the **whole table** including structure.

### DELETE vs TRUNCATE vs DROP side by side
| | `DELETE` | `TRUNCATE` | `DROP` |
| --- | --- | --- | --- |
| Group | DML | DDL | DDL |
| `WHERE` allowed? | Yes | No | No |
| Removes | Chosen rows (all if no `WHERE`) | All rows | Rows **and** the table definition |
| Table still exists? | Yes | Yes | No |
| Speed on a huge table | Slow (row by row, each logged) | Fast (releases whole pages) | Fast |
| Rollback | Yes, inside a transaction | Depends on the DBMS (see below) | Depends on the DBMS |

**Why is TRUNCATE faster?** `DELETE` logs every row. If each log record is 120 bytes, deleting 2,000,000 rows writes 2,000,000 × 120 = 240,000,000 bytes, about **240 MB** of log. `TRUNCATE` just releases the table's pages.

**DBMS differences (name the DBMS when it matters):** in **Oracle** and **MySQL**, DDL commits implicitly, so a `TRUNCATE` cannot be undone with `ROLLBACK`. **PostgreSQL** and **SQL Server** allow `TRUNCATE` inside a transaction to be rolled back.

### Worked example: what each command leaves behind
Table `orders` has 4 rows.
```sql
DELETE FROM orders;            -- then SELECT COUNT(*) FROM orders;  gives 0
DROP TABLE orders;             -- then SELECT COUNT(*) FROM orders;  gives an error: no such table
```

### Worked example: ROLLBACK
Table `accounts` holds balances 500, 800 and 5000.
```sql
BEGIN;
DELETE FROM accounts WHERE balance < 1000;   -- 2 rows removed, 1 left
ROLLBACK;                                    -- both rows come back
SELECT COUNT(*) FROM accounts;               -- 3
```

### Worked example: SAVEPOINT traced
Table `t` starts with one row, `id = 100`.
```sql
BEGIN;
INSERT INTO t VALUES (101);
SAVEPOINT s1;
INSERT INTO t VALUES (102);
INSERT INTO t VALUES (103);
ROLLBACK TO s1;
INSERT INTO t VALUES (104);
COMMIT;
SELECT id FROM t ORDER BY id;   -- 100, 101, 104
```
| Step | Rows visible | Note |
| --- | --- | --- |
| Start | 100 | |
| INSERT 101 | 100, 101 | |
| SAVEPOINT s1 | 100, 101 | bookmark set here |
| INSERT 102, 103 | 100, 101, 102, 103 | after the bookmark |
| ROLLBACK TO s1 | 100, 101 | only work after s1 is undone; transaction still open |
| INSERT 104 | 100, 101, 104 | |
| COMMIT | 100, 101, 104 | saved permanently |

### Worked example: permissions (DCL)
Privileges add up; a new `GRANT` never takes old ones away. To make `report_app` read-only on `sales` when it has `ALL` privileges:
```sql
REVOKE ALL ON sales FROM report_app;
GRANT SELECT ON sales TO report_app;
```
This is **least privilege**: give each account only what it needs.

### Common syntax traps
- `DELETE * FROM student WHERE id = 5;` is a syntax error. `DELETE` removes whole rows, so it takes no column list: `DELETE FROM student WHERE id = 5;`
- `TRUNCATE TABLE student WHERE dept = 'EE';` is a syntax error. Use `DELETE ... WHERE` to remove some rows.

## 2.7 Application Architecture and Data Models

- **1-tier:** app and DB on one machine. **2-tier (client–server):** client talks directly to the DB server. **3-tier:** client → **application/web server** → database (most web systems).
- **Data models:** hierarchical, network, **relational** (dominant), object-oriented, document/NoSQL.

### Tiers compared
| Architecture | Example | Who connects to the database? |
| --- | --- | --- |
| 1-tier | A pharmacy PC with its billing app and database file | The app on the same machine |
| 2-tier | A desktop app that logs in to a database server | Every client, directly |
| 3-tier | Browser → web server running PHP → MySQL | Only the application server |

Count tiers by **responsibility**, not by boxes: a web server running PHP is one application tier.

### Why 3-tier for most web systems?
1. **Security:** database logins and business rules stay on the server. Clients can only call the actions the application offers. An app that embeds a database password on every phone has effectively published it.
2. **Scalability:** the application server shares a small pool of connections.

**Worked example (connections):** 400 desktop clients in a 2-tier design each hold one connection, so the database handles 400. In 3-tier the application server uses a pool of 25, so the database handles **25**. (400 / 25 = 16 is the number of clients per pooled connection, not a connection count.)

### Data models compared
| Model | Shape | Example | Notes |
| --- | --- | --- | --- |
| Hierarchical | Tree: each record has **one parent** | IBM IMS | Good for one-to-many only |
| Network | Graph: records in **owner–member sets** linked by pointers | CODASYL systems | Handles many-to-many (a part in many products) |
| Relational | Tables linked by **key values** | MySQL, PostgreSQL | Dominant today |
| Object-oriented | Objects with attributes and methods | Object databases | Matches OOP classes |
| Document / NoSQL | Self-contained nested documents (for example JSON) | MongoDB | Records in one collection may have different fields |

**Worked example:** an online shop where books have ISBN and author but phones have RAM and screen size fits a **document** model naturally: each product is one document with only its own fields. A relational table would need a column for every possible attribute, most of them NULL, or extra tables.

## 2.8 Common Mistakes to Avoid

1. **Calling MySQL a database.** MySQL is a DBMS; the data it manages is the database.
2. **Thinking a view stores a copy.** A normal view reruns its query each time, so it shows the latest data. Only a materialised view stores results.
3. **Mixing up the two independences.** New index or new file organisation = physical. Added column or split table hidden by a view = logical.
4. **Believing logical independence hides everything.** A dropped column used by a view breaks that view.
5. **Putting TRUNCATE in DML.** It removes rows, but it is DDL.
6. **Writing `TRUNCATE ... WHERE` or `DELETE * FROM`.** Both are syntax errors.
7. **Assuming DROP keeps the table.** After `DROP`, any query on the table fails.
8. **Assuming every DBMS can roll back TRUNCATE.** Oracle and MySQL commit it implicitly.
9. **Expecting GRANT to replace old rights.** Privileges add up; `REVOKE` first.
10. **Counting tiers by machines or programs.** Count presentation, application logic and data.
11. **Dividing total bytes by page size.** If rows cannot span pages, work out whole rows per page first and round the page count up.

## 2.9 Check Yourself (answers below)

1. Name the level: (a) a hash file organisation, (b) a view for the library desk, (c) the foreign key from `loan` to `book`.
2. A DBA adds an index and no program changes. Which property is this?
3. Classify each into DDL, DML, DCL or TCL: `ALTER`, `SAVEPOINT`, `REVOKE`, `UPDATE`, `TRUNCATE`.
4. Table `t` has 6 rows. `BEGIN; DELETE FROM t; ROLLBACK; SELECT COUNT(*) FROM t;` What is printed?
5. A table has 1,000,000 rows of 500 bytes and 8,192-byte pages; rows may not span pages. How many pages?
6. A customer at a railway ticket machine buys a ticket. What type of database user are they?

**Answers:**

1. (a) Internal, (b) External, (c) Conceptual.
2. Physical data independence.
3. ALTER: DDL. SAVEPOINT: TCL. REVOKE: DCL. UPDATE: DML. TRUNCATE: DDL.
4. 6. The ROLLBACK undoes the DELETE.
5. floor(8,192 / 500) = 16 rows per page; 1,000,000 / 16 = 62,500 pages.
6. A naive (parametric) end user: they run a canned transaction through a fixed screen.

## 2.10 Quick Revision Box

- DBMS = software; database = data; schema = design; instance = current contents.
- Data = raw facts; information = processed, meaningful data; metadata = data about data, kept in the catalog.
- Three levels: **external (views) / conceptual (logical) / internal (physical)**, joined by the external/conceptual and conceptual/internal mappings.
- Logical independence is harder than physical independence.
- A normal view reruns its query each time; it is not a copy.
- Query processor: parser → optimiser → executor. Storage manager: buffer, file, transaction, recovery and lock managers.
- DDL → structure; DML → data; DCL → permissions; TCL → transactions.
- `DELETE` (rows, rollback possible) vs `TRUNCATE` (all rows, fast) vs `DROP` (table gone).
- 1-tier: one machine; 2-tier: clients talk to the DB; 3-tier: client → application server → DB.
- Models: hierarchical (tree), network (graph of sets), relational (tables), object-oriented, document/NoSQL.

---

# 3. Relational Model and Keys

## 3.1 The Big Idea

In the **relational model** (Codd, 1970) all data is stored in **relations**, which look like **tables**. It rests on **set theory** and is the foundation of SQL.

There are no pointers or links hidden inside the data. The only way to find a row, or to connect a row in one table with a row in another, is **by its values**. That is why **keys** are the heart of this chapter:

1. A **key** is a set of columns whose values are different in every row, so it can pick out exactly one row.
2. A **foreign key** stores the key value of a row in another table, and that is how two tables are connected.
3. **Integrity constraints** are the rules the DBMS checks on every INSERT, UPDATE and DELETE so that keys stay unique and links never point to rows that do not exist.

If you can (a) name the parts of a relation, (b) find the candidate keys of a table, and (c) predict what happens to child rows when a parent row is deleted or updated, you can answer almost every NSCT question on this topic.

### Analogy: Roll numbers in a college

Two students can share a name, a city and even a birthday, but no two students share a **roll number**. The roll number is the key. The library does not store "the tall student from Lahore"; it stores the roll number of the borrower. That stored roll number is a **foreign key**, and the library must never accept a roll number that does not belong to a real student.

> **How to study this chapter:** for every table below, cover the answer and work out the keys or the result of the statement yourself first. Reasoning about keys step by step is the skill the test measures.

### Sample tables used in this chapter

These are the guide's sample tables (the same ones used in Chapter 1).

**Department**

| dept\_id | dept\_name |
| :-: | --- |
| 1 | HR |
| 2 | IT |
| 3 | Sales |

**Employee**

| emp\_id | name | dept\_id | salary |
| :-: | --- | :-: | --: |
| 101 | Ali | 2 | 50000 |
| 102 | Sara | 2 | 70000 |
| 103 | Omar | 1 | 40000 |
| 104 | Zoya | NULL | 30000 |
| 105 | Hina | 1 | 45000 |

## 3.2 Terminology

| Formal term | Everyday term | Meaning |
| --- | --- | --- |
| **Relation** | Table | A set of tuples |
| **Tuple** | Row / record | One entry |
| **Attribute** | Column / field | A property |
| **Domain** | Data type + allowed values | e.g. age: integers 0–120 |
| **Degree** | Number of **columns** | Employee has degree 4 |
| **Cardinality** | Number of **rows** | Employee has cardinality 5 |
| **Schema** | `Employee(emp_id, name, dept_id, salary)` | Name + attributes |

A memory trick: **D**egree goes **D**own the header (count the column names); **C**ardinality **C**ounts the rows.

### Why does it work like this?

In mathematics, a relation on domains D1, D2, ..., Dn is a **subset of the Cartesian product** D1 × D2 × ... × Dn. Each tuple picks one value from each domain. So:

- The **degree** is n, the number of domains (columns). It is fixed by the schema.
- The **cardinality** is how many tuples are in the subset right now. It changes with every INSERT and DELETE.

The **schema** (also called the *intension*) is the design, and it rarely changes. The rows stored at one moment are the **instance** or **state** (also called the *extension*), and they change all the time.

### Worked example: degree and cardinality as the table changes

Start with the sample Employee table: degree 4, cardinality 5.

| Step | Statement | Degree | Cardinality | Why |
| :-: | --- | :-: | :-: | --- |
| 0 | (start) | 4 | 5 | 4 columns, 5 rows |
| 1 | `INSERT` one new employee | 4 | 6 | a row is added, columns unchanged |
| 2 | `DELETE` the 2 employees of HR | 4 | 4 | 6 − 2 = 4 rows |
| 3 | `ALTER TABLE Employee ADD phone VARCHAR(15)` | 5 | 4 | a column is added; no rows are added |
| 4 | `UPDATE` every salary by 10% | 5 | 4 | an update changes values, not counts |

### Worked example: the largest possible cardinality

Because a relation is a subset of the Cartesian product of its domains, the largest number of **different** tuples it can hold is the **product of the domain sizes**.

Relation `Slot(day, period, room)` with day ∈ {Mon..Fri} (5 values), period ∈ {1..6} (6 values) and room ∈ {R1, R2, R3} (3 values):

1. Number of possible (day, period, room) combinations = 5 × 6 × 3 = **90**.
2. A relation has no duplicate tuples, so it can hold **at most 90 rows**.
3. The degree is **3** no matter how many rows it holds.

### Properties of a relation

- **No duplicate tuples** (it is a set).
- **Order of rows and columns does not matter.**
- Every attribute value is **atomic** (single, indivisible), which is **1NF**.
- Each attribute has a **unique name** within the relation.

### Why does each property hold?

| Property | Reason |
| --- | --- |
| No duplicate tuples | A set cannot contain the same element twice. Two identical rows would also be impossible to tell apart, so you could never update or delete just one of them. |
| No row order | Sets have no order. "The third row" means nothing; you find rows by their values (`WHERE emp_id = 103`). SQL gives an order only when you write `ORDER BY`. |
| No column order | Columns are reached by **name**, not by position, so `Employee(emp_id, name, ...)` and `Employee(name, emp_id, ...)` describe the same relation. |
| Atomic values | Each cell holds one value from the domain, so a condition such as `phone = '0300-1112223'` has a clear meaning. A cell holding two phone numbers breaks this. |
| Unique attribute names | Otherwise `salary` in a query would be ambiguous. |

**Theory vs SQL:** a SQL table is not forced to be a true set. If a table has **no** primary key or UNIQUE constraint, SQL will happily store two identical rows (SQL tables are *bags*, also called multisets). Declaring a key is what gives a SQL table the "no duplicates" property of a relation.

### Worked example: is this a valid relation?

| roll\_no | name | phones |
| :-: | --- | --- |
| 1 | Asma | 0300-1112223 |
| 2 | Bilal | 0321-4445556, 0333-7778889 |
| 1 | Asma | 0300-1112223 |

1. Rows 1 and 3 are identical: **duplicate tuple**, not allowed.
2. Bilal's `phones` cell holds two numbers: **not atomic**, so it is not in 1NF.
3. Fix: delete the duplicate and move phones into a separate table `StudentPhone(roll_no, phone)` with one phone per row.

## 3.3 Keys

| Key | Definition | Example (Employee) |
| --- | --- | --- |
| **Super key** | **Any set** of attributes that uniquely identifies a tuple | `{emp_id}`, `{emp_id, name}` |
| **Candidate key** | A **minimal** super key (no unnecessary attribute) | `{emp_id}`, `{email}` (if it exists) |
| **Primary key (PK)** | The candidate key **chosen** to identify rows; **no NULLs**, unique | `emp_id` |
| **Alternate key** | Candidate keys **not** chosen as primary | `email` |
| **Composite key** | A key made of **two or more** attributes | `{student_id, course_id}` in Enrolment |
| **Foreign key (FK)** | Attribute(s) that **refer to the PK** of another (or the same) table | `Employee.dept_id → Department.dept_id` |
| **Surrogate key** | An **artificial** key with no business meaning (auto-increment id) | `emp_id` generated by the system |
| **Unique key** | Enforces uniqueness; **may allow one NULL** (varies by DBMS) | `email` |

**Relationship:** Super keys ⊇ Candidate keys ⊇ Primary key. Every candidate key is a super key, but not every super key is a candidate key.

### Why does "minimal" matter?

`{emp_id, name}` identifies every row, but only because `emp_id` already does. `name` is a passenger. A **candidate key** has no passengers: if you remove **any** one attribute, it stops being unique. Minimal does **not** mean "fewest columns of all keys"; it means "nothing can be removed from **this** key". A table can have a 1-column candidate key and a 2-column candidate key at the same time.

### Analogy: a delivery address

"House 12, Street 5, G-9/3, Islamabad, owned by Mr Khan" finds the house, so it is a super key. But "House 12, Street 5, G-9/3, Islamabad" still finds it without the owner's name, so the first address was not minimal. Keep removing parts until removing one more part would make the address ambiguous: what is left is a candidate key.

### Worked example 1: candidate, primary and alternate keys

`Student(roll_no, cnic, email, name, city)`. The college's rules say every student has a different roll number, a different CNIC and a different email; names and cities can repeat.

1. Single attributes that are unique by the rules: `roll_no`, `cnic`, `email`. Each is a super key, and a single attribute cannot be made smaller, so each is a **candidate key**.
2. `name` and `city` repeat, so neither is a key. `{name, city}` can also repeat (two Alis from Lahore), so it is not a key.
3. Choose one candidate key as the **primary key**: `roll_no` (short, never changes, always known at admission).
4. The candidate keys not chosen, `cnic` and `email`, are **alternate keys**. Declare them `UNIQUE` so the DBMS still enforces them.
5. Super keys: every set that contains at least one of `roll_no`, `cnic`, `email`, for example `{roll_no, city}` or `{cnic, email, name}`.

```sql
CREATE TABLE Student (
    roll_no INT PRIMARY KEY,              -- primary key
    cnic    CHAR(15) NOT NULL UNIQUE,     -- alternate key
    email   VARCHAR(60) NOT NULL UNIQUE,  -- alternate key
    name    VARCHAR(50) NOT NULL,
    city    VARCHAR(30)
);
```

### Worked example 2: testing minimality step by step (a composite key)

`Enrolment(student_id, course_id, semester, grade)`. A student may repeat a course in a later semester, but cannot take the same course twice in the same semester.

| Candidate set | Unique? | Why |
| --- | :-: | --- |
| `{student_id}` | No | one student takes many courses |
| `{student_id, course_id}` | No | a repeated course appears twice (Fall and Spring) |
| `{student_id, course_id, semester}` | **Yes** | the rule forbids the same course twice in one semester |
| `{student_id, course_id, semester, grade}` | Yes | but `grade` is a passenger, so it is only a super key |

Now test minimality of `{student_id, course_id, semester}` by removing each attribute in turn:

1. Remove `student_id` → `{course_id, semester}`: many students take CS101 in Fall. Not unique.
2. Remove `course_id` → `{student_id, semester}`: one student takes several courses in a semester. Not unique.
3. Remove `semester` → `{student_id, course_id}`: a repeated course clashes. Not unique.

Nothing can be removed, so `{student_id, course_id, semester}` is a **composite candidate key**. In SQL a composite primary key is declared as a table constraint:

```sql
CREATE TABLE Enrolment (
    student_id INT,
    course_id  CHAR(6),
    semester   CHAR(6),
    grade      CHAR(2),
    PRIMARY KEY (student_id, course_id, semester)
);
```

Note that each **part** of a composite key may repeat on its own; only the **combination** must be unique.

### Worked example 3: counting super keys

`R(A, B, C, D)` where `A` is the **only** candidate key.

1. A set is a super key exactly when it contains `A`.
2. `A` must be in; each of the other 3 attributes can be in or out: 2 × 2 × 2 = 2³ = **8** super keys.
3. Listed: {A}, {A,B}, {A,C}, {A,D}, {A,B,C}, {A,B,D}, {A,C,D}, {A,B,C,D}.

General rule: with n attributes and a single candidate key of k attributes there are **2^(n−k)** super keys.

With **two** single-attribute candidate keys `A` and `B` in `R(A, B, C, D)`, use inclusion–exclusion:

- sets containing A: 2³ = 8
- sets containing B: 2³ = 8
- sets containing both A and B (counted twice): 2² = 4
- total = 8 + 8 − 4 = **12**

### Data can disprove a key, but it cannot prove one

A key is a rule about **every** state the table could ever be in, so it comes from the business rules, not from today's rows. Looking at the sample Employee table:

- `name` is unique in today's 5 rows, but nothing stops a second "Ali" joining tomorrow. So `name` is **not** a key.
- `dept_id` already repeats (2, 2, 1, 1), so the data **proves** it is not a key.

A quick SQL check that the rows *currently* respect a proposed key (useful before adding a constraint):

```sql
SELECT student_id, course_id, COUNT(*)
FROM Enrolment
GROUP BY student_id, course_id
HAVING COUNT(*) > 1;      -- any row returned = this pair is NOT unique
```

### Choosing the primary key: natural vs surrogate

A **natural key** is a real-world value (CNIC, ISBN, email). A **surrogate key** is invented by the system (`AUTO_INCREMENT`, `IDENTITY`, `SERIAL`).

| Question | Natural key (e.g. email) | Surrogate key (e.g. emp\_id) |
| --- | --- | --- |
| Can it change? | Yes (people change emails and phone numbers) | No, it means nothing, so there is no reason to change it |
| Always known when the row is created? | Not always | Yes, the system generates it |
| Size in every foreign key | Often long text | Short integer |
| Stops duplicate real-world entries? | Yes | **No**: you still need `UNIQUE` on the natural value |

A good primary key is **unique, never NULL, stable, and short**. That is why many designs use a surrogate PK **plus** a `UNIQUE` constraint on the natural key.

### Foreign keys in more detail

- A foreign key refers to the **primary key** of the parent table (standard SQL also allows it to refer to any column declared `UNIQUE`, i.e. a candidate key).
- The FK and the key it refers to must have **compatible types**. Their **names do not need to match**.
- A foreign key is usually **not unique**: many employees can have `dept_id = 2`. That is how one-to-many relationships are stored.
- A foreign key may refer to the **same table** (a *self-referencing* or *recursive* key):

```sql
CREATE TABLE Staff (
    emp_id     INT PRIMARY KEY,
    name       VARCHAR(50),
    manager_id INT REFERENCES Staff(emp_id)   -- the boss is also a Staff row
);
```

The top boss has `manager_id = NULL`, which is allowed because a foreign key may be NULL.

### Unique key and NULL

A `UNIQUE` column may hold NULL because NULL means "unknown", and two unknowns are not known to be equal. How many NULLs are allowed varies: **SQL Server** allows only **one** NULL in a UNIQUE column, while **PostgreSQL, MySQL, Oracle and SQLite** allow **many**. A **primary key** never allows NULL in any DBMS that follows the standard.

## 3.4 Integrity Constraints

| Constraint | Rule |
| --- | --- |
| **Domain** | Values must belong to the attribute's domain (`CHECK`, data type) |
| **Entity integrity** | A primary key can **never be NULL** and must be unique |
| **Referential integrity** | A foreign key value must **match an existing PK** value in the parent table, **or be NULL** |
| **Key constraint** | Candidate keys must be unique |

```sql
CREATE TABLE Department (
    dept_id   INT PRIMARY KEY,
    dept_name VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE Employee (
    emp_id  INT PRIMARY KEY,
    name    VARCHAR(50) NOT NULL,
    dept_id INT,
    salary  DECIMAL(10,2) CHECK (salary >= 0),
    FOREIGN KEY (dept_id) REFERENCES Department(dept_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);
```

### Why does it work like this?

- **Entity integrity:** the primary key is the row's identity. A NULL means "unknown", so a row with a NULL key could not be told apart from another row or found again. This applies to **every part** of a composite primary key.
- **Referential integrity:** a foreign key is a promise that "this row belongs to that parent". A value pointing to a parent that does not exist is an **orphan** and breaks joins and reports. NULL is allowed because it honestly says "no parent yet" (Zoya has no department).

### Which operations can break referential integrity?

| Operation | Can it create an orphan? | What the DBMS does |
| --- | :-: | --- |
| INSERT into child (Employee) | Yes, if the FK value has no parent | rejects the row |
| UPDATE the child's FK value | Yes, same reason | rejects the change |
| DELETE a parent (Department) row | Yes, children would lose their parent | applies the `ON DELETE` action |
| UPDATE a parent's PK value | Yes | applies the `ON UPDATE` action |
| INSERT into parent | No | always fine (Sales had no employees and that is valid) |
| DELETE a child row | No | always fine |

### Referential actions when a parent row is deleted/updated

| Option | Effect on child rows |
| --- | --- |
| `RESTRICT` / `NO ACTION` | **Block** the operation (default) |
| `CASCADE` | Delete/update the children too |
| `SET NULL` | Set the FK to NULL |
| `SET DEFAULT` | Set the FK to its default value |

Under this schema, `DELETE FROM Department WHERE dept_id = 1` sets Omar's and Hina's `dept_id` to NULL. Inserting `(106, 'Bilal', 9, 30000)` **fails** because department 9 does not exist.

### Analogy: a building and its tenants

Demolishing a building (deleting a parent row) with tenants (child rows) inside: **RESTRICT** refuses to demolish while anyone lives there; **CASCADE** demolishes and removes the tenants too; **SET NULL** lets the tenants stay but marks them "no address"; **SET DEFAULT** moves them to a default building.

### Worked example: tracing a sequence of statements

Start from the sample tables and the schema above. Each step uses the result of the step before.

| Step | Statement | Result | Reason |
| :-: | --- | --- | --- |
| 1 | `INSERT INTO Employee VALUES (106, 'Bilal', 9, 30000);` | **Rejected** | no department 9 (referential integrity) |
| 2 | `INSERT INTO Employee VALUES (106, 'Bilal', NULL, 30000);` | Accepted | a NULL foreign key is allowed |
| 3 | `UPDATE Department SET dept_id = 20 WHERE dept_id = 2;` | Accepted; Ali and Sara now have `dept_id = 20` | `ON UPDATE CASCADE` carries the new value to the children |
| 4 | `DELETE FROM Department WHERE dept_id = 1;` | Accepted; Omar and Hina now have `dept_id = NULL` | `ON DELETE SET NULL` |
| 5 | `INSERT INTO Employee VALUES (107, 'Asad', 3, -500);` | **Rejected** | `CHECK (salary >= 0)` fails (domain constraint) |
| 6 | `INSERT INTO Department VALUES (4, 'IT');` | **Rejected** | `dept_name` is UNIQUE and 'IT' exists (key constraint) |
| 7 | `INSERT INTO Employee VALUES (103, 'Kamran', 3, 35000);` | **Rejected** | `emp_id` 103 already exists (primary key must be unique) |

After step 6 the Employee table has 6 rows: Ali (20), Sara (20), Omar (NULL), Zoya (NULL), Hina (NULL), Bilal (NULL).

### Worked example: the same delete under each action

Start again from the sample tables and run `DELETE FROM Department WHERE dept_id = 2;` (IT has Ali and Sara).

| `ON DELETE` rule | Department rows after | Employee rows after | Ali and Sara |
| --- | :-: | :-: | --- |
| `RESTRICT` / `NO ACTION` | 3 (delete blocked) | 5 | unchanged, dept\_id = 2 |
| `CASCADE` | 2 | 3 | deleted |
| `SET NULL` | 2 | 5 | dept\_id = NULL |
| `SET DEFAULT` (default 3) | 2 | 5 | dept\_id = 3 (works only because department 3 exists) |

Two traps:

1. **SET NULL on a NOT NULL column** cannot work: the DBMS cannot store NULL there, so the delete **fails**.
2. **SET DEFAULT** still has to satisfy referential integrity: if the default value is not an existing parent key, the delete **fails**.

### Worked example: a cascade chain

`Department → Employee → Dependent`, where both foreign keys say `ON DELETE CASCADE`. Deleting one department deletes its employees, and deleting each employee deletes their dependents, so one DELETE can remove rows from three tables. If **any** link in the chain is `RESTRICT` and has matching rows, the **whole** delete is blocked and nothing is removed, because a statement either succeeds completely or has no effect.

### A note for SQLite users (practice tool)

If you practise in **SQLite**, foreign keys are **not enforced** until you run `PRAGMA foreign_keys = ON;` in each connection. Also, for historical reasons SQLite lets a non-INTEGER primary key column hold NULL unless you add `NOT NULL`. Standard SQL and the big server DBMSs (MySQL, PostgreSQL, SQL Server, Oracle) never allow a NULL primary key.

## 3.5 Common Mistakes to Avoid

1. **Mixing up degree and cardinality:** degree = columns, cardinality = rows. Adding a row never changes the degree.
2. **Thinking "minimal" means "fewest columns":** `{email}` and `{first_name, last_name, dob}` could both be candidate keys if both are minimal.
3. **Calling every super key a candidate key:** `{emp_id, name}` is a super key, not a candidate key, because `name` can be removed.
4. **Deciding a key from today's data:** a column that happens to be unique in 5 rows is not a key unless the business rule guarantees it.
5. **Believing a foreign key must be unique or NOT NULL:** many children share one parent value, and a NULL FK is allowed unless you add `NOT NULL`.
6. **Forgetting that a composite PK forbids NULL in every part:** entity integrity covers each column of the key.
7. **Thinking a surrogate key stops duplicate people:** two rows for the same person get two different ids; add `UNIQUE` on the natural value (e.g. CNIC).
8. **Expecting the parent's INSERT or the child's DELETE to be checked:** only child inserts/updates and parent deletes/updates can create orphans.
9. **Choosing SET NULL for a NOT NULL foreign key:** the delete will fail.
10. **Assuming a table has many primary keys:** a table has exactly **one** primary key (which may be composite) but may have many candidate and unique keys.

## 3.6 Check Yourself (answers below)

1. A relation has 7 columns and 1,200 rows. What are its degree and cardinality? What are they after 3 rows are deleted?
2. `Book(isbn, title, author, copy_no, shelf)` where a library holds several copies of each ISBN. Which set is a candidate key?
3. `R(A, B, C, D, E)` has `{A, B}` as its only candidate key. How many super keys does R have?
4. Using the schema in 3.4 and the original sample data, what happens on `DELETE FROM Department WHERE dept_id = 3;`?
5. Under the same schema, can you insert `(108, 'Sana', NULL, 20000)` into Employee? Why?
6. A table `Payment(pay_id PK, order_id FK NOT NULL)` uses `ON DELETE SET NULL` for `order_id`. What happens when an order with payments is deleted?

**Answers:**

1. Degree 7, cardinality 1,200. After deleting 3 rows: degree 7, cardinality 1,197.
2. `{isbn, copy_no}`: `isbn` alone repeats for each copy, `copy_no` alone repeats across books, and the pair is unique and minimal.
3. 2^(5−2) = 2³ = **8** (A and B must be in; C, D, E each in or out).
4. It succeeds and changes nothing in Employee: Sales has no employees, so no child row is affected.
5. Yes. The PK 108 is new and a NULL foreign key is allowed (referential integrity only checks non-NULL values).
6. The delete fails: SET NULL would put NULL in a NOT NULL column.

## 3.7 Quick Revision Box

- Relation = table, tuple = row, attribute = column; **degree = columns**, **cardinality = rows**.
- Schema = design (rarely changes); instance/state = current rows (changes all the time).
- Maximum number of tuples = product of the domain sizes; a relation has no duplicate rows and no row order.
- Super key ⊇ candidate key ⊇ primary key; candidate = **minimal** super key (remove any attribute and it stops being unique).
- One candidate key of k attributes in n attributes → **2^(n−k)** super keys.
- Primary key: unique and **NOT NULL** (every part of a composite PK). Foreign key: references a PK, **may be NULL**, need not be unique.
- Entity integrity → PK not NULL; referential integrity → FK must match a PK or be NULL.
- Only child INSERT/UPDATE and parent DELETE/UPDATE can break referential integrity.
- `ON DELETE CASCADE` deletes children; `SET NULL` nulls the FK; `RESTRICT` blocks; SET NULL on a NOT NULL FK fails.
- A table has **one** primary key but **many** candidate/unique keys. Surrogate PK + `UNIQUE` natural key is a common design.

---

# 4. Relational Algebra

## 4.1 The Big Idea

**Relational algebra** is a **procedural query language** made of operators that take **relations as input** and **produce relations as output**. SQL is built on it, and the DBMS **optimiser** rewrites your SQL into relational algebra before executing.

Three ideas carry the whole chapter:
1. **Every operator returns a relation.** This is called **closure**. Because the output is again a table, it can be the input of the next operator, so you can nest operators like `π name (σ dept_id = 2 (Employee))`.
2. **Read an expression from the inside out.** The innermost brackets run first. In `π name (σ dept_id = 2 (Employee))` the selection runs first, then the projection.
3. **Relations are sets.** A set has no duplicate rows and no row order. Whenever an operator would produce two identical rows, only one is kept.

### Analogy: Spreadsheet operations

Filter rows, pick columns, stack two sheets, subtract one sheet from another, match two sheets side by side. Each step gives a new sheet.

### Why does it work like this?
A DBMS needs a small, exact set of steps it can rearrange and cost. SQL says **what** you want; relational algebra says **which operations, in which order**. The optimiser can swap the order of these steps (for example, filter before joining) because algebra has clear rules about which rearrangements give the same answer. That is why a NSCT question on "which plan is cheaper" is really a relational algebra question.

### The sample tables (from the start of this guide)

**Department**

| dept\_id | dept\_name |
| :-: | --- |
| 1 | HR |
| 2 | IT |
| 3 | Sales |

**Employee**

| emp\_id | name | dept\_id | salary |
| :-: | --- | :-: | --: |
| 101 | Ali | 2 | 50000 |
| 102 | Sara | 2 | 70000 |
| 103 | Omar | 1 | 40000 |
| 104 | Zoya | NULL | 30000 |
| 105 | Hina | 1 | 45000 |

Keep two facts in mind: **Zoya has no department** and **Sales has no employees**.

## 4.2 Basic (Fundamental) Operators

| Operator | Symbol | Meaning | SQL |
| --- | :-: | --- | --- |
| **Selection** | σ | Pick **rows** satisfying a condition | `WHERE` |
| **Projection** | π | Pick **columns** (removes duplicates) | `SELECT DISTINCT cols` |
| **Union** | ∪ | Rows in R **or** S | `UNION` |
| **Set difference** | − | Rows in R **but not** in S | `EXCEPT` / `MINUS` |
| **Cartesian product** | × | Every pair of rows | `CROSS JOIN` |
| **Rename** | ρ | Rename a relation or attributes | `AS` |

These six are **enough** to express everything else.

**Unary or binary?** σ, π and ρ work on **one** relation (unary). ∪, −, × work on **two** relations (binary).

**Watch the names:** σ is called *selection*, but in SQL it is the `WHERE` clause, not the `SELECT` keyword. The SQL `SELECT` list is the projection π.

### Selection σ: filter rows
`σ condition (R)` keeps the rows where the condition is true. The columns stay the same. The condition may use comparisons (=, ≠, <, >, ≤, ≥) joined by ∧ (AND), ∨ (OR) and ¬ (NOT).

Worked example: `σ dept_id = 1 ∨ salary > 60000 (Employee)`

| Row | dept_id = 1? | salary > 60000? | Kept? |
| --- | --- | --- | --- |
| Ali | no | no | no |
| Sara | no | yes | **yes** |
| Omar | yes | no | **yes** |
| Zoya | unknown (NULL) | no | no |
| Hina | yes | no | **yes** |

Result: 3 rows (Sara, Omar, Hina), all 4 columns. A selection can return anything from **0 rows up to all m rows**; it never adds rows.

### Projection π: choose columns
`π col1, col2 (R)` keeps only the listed columns. Because the result is a set, **identical rows collapse into one**.

Worked example: `π dept_id (σ salary > 35000 (Employee))`
1. Inside first: salary > 35000 keeps Ali (2), Sara (2), Omar (1), Hina (1).
2. Keep only dept_id: 2, 2, 1, 1.
3. Remove duplicates: **{1, 2}**, so 2 rows, not 4.

**Why do duplicates sometimes not appear?** If the projected columns include a **key** (such as emp_id), no two rows can become identical, so the row count stays the same as the input.

### Union ∪ and Set difference −
`R ∪ S` = rows in either (duplicates removed). `R − S` = rows in R that are not in S. Difference is **not commutative**: R − S and S − R are usually different.

Worked example: A = {Ali, Sara, Omar} took Databases, B = {Sara, Hina} took Networks.

| Expression | Result | Rows |
| --- | --- | --- |
| A ∪ B | {Ali, Sara, Omar, Hina} | 4 (Sara once, not twice) |
| A − B | {Ali, Omar} | 2 |
| B − A | {Hina} | 1 |
| A ∩ B | {Sara} | 1 |

A useful formula: **|R ∪ S| = |R| + |S| − |R ∩ S|** (3 + 2 − 1 = 4).

### Cartesian product ×
`R × S` pairs **every** row of R with **every** row of S. Employee × Department has 5 × 3 = **15 rows** and 4 + 2 = **6 columns** (dept_id appears twice, written Employee.dept_id and Department.dept_id). On its own the product is rarely useful; it becomes a join once a selection keeps only the matching pairs.

### Rename ρ
`ρ NewName (R)` or `ρ NewName(a, b) (R)` gives the result a new relation name and, optionally, new column names. It does **not** change the stored table; it only labels the output. Its main use is joining a table with **itself**, where you need two different names for the same relation.

## 4.3 Derived Operators

| Operator | Symbol | Definition |
| --- | :-: | --- |
| **Intersection** | ∩ | R ∩ S = R − (R − S) |
| **Join (theta)** | ⋈θ | σθ(R × S): product followed by a condition |
| **Equi-join** | ⋈ | Theta join where the condition is **equality** |
| **Natural join** | ⋈ | Equi-join on **all common attributes**, common column shown **once** |
| **Outer joins** | ⟕ ⟖ ⟗ | Keep unmatched rows (padded with NULL) |
| **Division** | ÷ | "For **all**" queries |

**Union compatibility** (for ∪, −, ∩): both relations must have the **same number of attributes** with **compatible domains**. The column **names** and their **meaning** do not matter; only the count and the types. So `π name (Employee) ∪ π dept_name (Department)` is legal (one text column each) and gives 8 names, even though it makes little sense.

### Why is intersection "derived"?
Trace R ∩ S = R − (R − S) with R = {1, 2, 3}, S = {2, 3, 4}:
1. R − S = {1} (the part of R that is not shared).
2. R − {1} = {2, 3}, which is exactly the shared part.

Since ∩ can be built from −, it is not needed as a basic operator.

### Join = product + selection (traced)
`Employee ⋈ Employee.dept_id = Department.dept_id Department`
1. Product: 15 pairs.
2. Keep pairs where the two dept_id values are equal: Ali-IT, Sara-IT, Omar-HR, Hina-HR.
3. Result: **4 rows**. Zoya (NULL never equals anything) and Sales (no matching employee) drop out.

### Equi-join vs natural join: count the columns
- The **equi-join** above keeps **both** dept_id columns: 4 + 2 = **6 columns**.
- The **natural join** `Employee ⋈ Department` keeps the common column **once**: 4 + 2 − 1 = **5 columns**.

**Two special cases of natural join:**
- **No common attributes:** nothing to match, so every pair survives. The natural join becomes a **Cartesian product**.
- **All attributes common** (same schema): a row survives only if it is in both, so the natural join becomes an **intersection**.

**Trap:** natural join matches on **every** same-named column. If Student(sid, name, dept) and Dept(dept, name) both have a column called `name` (a student name in one, a department name in the other), the join demands both to be equal and usually returns **no rows**.

### Theta join with a range condition
Grade(g, lo, hi) = (A, 60000, 99999), (B, 45000, 59999), (C, 0, 44999).

`Employee ⋈ salary ≥ lo ∧ salary ≤ hi Grade` matches each employee to the band that contains the salary:

| name | salary | g |
| --- | --: | :-: |
| Sara | 70000 | A |
| Ali | 50000 | B |
| Hina | 45000 | B |
| Omar | 40000 | C |
| Zoya | 30000 | C |

The condition is not equality, so this is a theta join but **not** an equi-join.

### Outer joins on the sample data

| Expression | Rows | Extra rows kept |
| --- | --: | --- |
| Employee ⋈ Department | 4 | none |
| Employee ⟕ Department (left) | 5 | Zoya with NULL dept_name |
| Employee ⟖ Department (right) | 5 | Sales with NULL employee columns |
| Employee ⟗ Department (full) | 6 | both Zoya and Sales |

A common use: `σ dept_name IS NULL (Employee ⟕ Department)` finds employees with no department (Zoya).

## 4.4 Worked Examples (on Employee)

**σ salary > 45000 (Employee)** → Ali (50000), Sara (70000)

**π name, salary (Employee)** → all 5 rows, two columns

**π name (σ dept\_id = 2 (Employee))** → { Ali, Sara } *(Read from the inside out: select first, then project.)*

**Employee ⋈ Department** (natural join on `dept_id`) → 4 rows (Ali-IT, Sara-IT, Omar-HR, Hina-HR); Zoya and Sales disappear.

**Equivalent SQL for the third query:**

```sql
SELECT DISTINCT name FROM Employee WHERE dept_id = 2;
```

### More worked examples

**(a) Departments with no employees**

`π dept_name (Department ⋈ (π dept_id (Department) − π dept_id (Employee)))`
1. π dept_id (Department) = {1, 2, 3}.
2. π dept_id (Employee) = {1, 2, NULL}.
3. Difference = {3}.
4. Join back to Department to get the name: **Sales**.

```sql
SELECT dept_id FROM Department
EXCEPT
SELECT dept_id FROM Employee;      -- 3
```

**(b) Employees NOT in IT (the NULL trap)**

| Attempt | Expression | Result |
| --- | --- | --- |
| Wrong | π name (σ dept_name ≠ 'IT' (Employee ⋈ Department)) | Omar, Hina |
| Right | π name (Employee) − π name (σ dept_name = 'IT' (Employee ⋈ Department)) | Omar, Zoya, Hina |

The join throws Zoya away **before** the condition is checked, so "not in IT" written as a selection after a join misses her. "Everyone minus the IT people" keeps her.

**(c) Forgetting the join condition**

`π name (σ dept_name = 'IT' (Employee × Department))` returns **all 5 names**. Every employee is paired with the IT row once in the product, so every name passes the test. The missing condition `Employee.dept_id = Department.dept_id` is the bug.

**(d) Self-join with rename: who earns more than Ali?**

`π E2.name (σ E1.name = 'Ali' ∧ E2.salary > E1.salary (ρ E1 (Employee) × ρ E2 (Employee)))`
1. ρ gives two copies, E1 and E2, so the columns can be told apart.
2. E1 is fixed to Ali (50000).
3. Keep E2 rows with salary above 50000: **Sara**.

**(e) Highest salary without any aggregate function**

`π salary (Employee) − π E1.salary (σ E1.salary < E2.salary (ρ E1 (Employee) × ρ E2 (Employee)))`
1. The second part lists every salary that is smaller than **some** other salary: 50000, 40000, 30000, 45000.
2. Only one salary is smaller than none: **70000**, which is the maximum.

## 4.5 Division ("for all")

Find the students who took **all** courses.

**Takes(sid, cid):** (1,C1) (1,C2) (2,C1) (3,C1) (3,C2)   **Course(cid):** C1, C2

**Takes ÷ Course** → students **1 and 3** (student 2 missed C2).

### Why does it work? Division built from basic operators
For R(A, B) ÷ S(B):

**R ÷ S = π A (R) − π A ((π A (R) × S) − R)**

Trace it on Takes ÷ Course:

| Step | Expression | Result |
| --- | --- | --- |
| 1 | π sid (Takes) | {1, 2, 3} (every candidate) |
| 2 | π sid (Takes) × Course | (1,C1) (1,C2) (2,C1) (2,C2) (3,C1) (3,C2): "every student should have every course" |
| 3 | step 2 − Takes | {(2, C2)}: the pairs that are **missing** |
| 4 | π sid (step 3) | {2}: students who miss at least one course |
| 5 | step 1 − step 4 | **{1, 3}** |

*Analogy: a teacher writes the full attendance grid (step 2), crosses off what actually happened (step 3), and anyone with a blank box is out (steps 4 and 5).*

### Division in SQL
SQL has no ÷ operator. The usual translation is a double NOT EXISTS: "there is no course that this student has not taken".

```sql
SELECT DISTINCT t.sid FROM Takes t
WHERE NOT EXISTS (
    SELECT * FROM Course c
    WHERE NOT EXISTS (
        SELECT * FROM Takes t2
        WHERE t2.sid = t.sid AND t2.cid = c.cid));
-- 1, 3
```

A shorter version counts: `GROUP BY sid HAVING COUNT(DISTINCT cid) = (SELECT COUNT(*) FROM Course)`. It is only correct if every cid in Takes also appears in Course. If student 2 had also taken an extra course C9 that is not in Course, student 2 would have 2 distinct courses and be wrongly reported. Filter Takes to courses in Course first.

## 4.6 Counting Rows and Columns

For relations R (m rows, a columns) and S (n rows, b columns):

| Expression | Rows | Columns |
| --- | --- | --- |
| R × S | **m × n** | **a + b** |
| R ∪ S | **≤ m + n** | a |
| R ∩ S | **≤ min(m, n)** | a |
| R − S | **≤ m** | a |
| σ(R) | ≤ m | a |
| π(R) | ≤ m | chosen |
| R ⋈ S (natural) | ≤ m × n | a + b − (common) |

### Worked calculations
1. R has 7 rows, S has 5 rows, and 3 rows are in both. Then |R ∪ S| = 7 + 5 − 3 = **9**, |R − S| = 7 − 3 = **4**, |S − R| = 5 − 3 = **2**, |R ∩ S| = **3**.
2. R(A, B, C) ⋈ S(C, D): one common attribute (C), so the result has 3 + 2 − 1 = **4 columns** (A, B, C, D).
3. Three-way product: R (5 rows) × S (3 rows) × T (4 rows) = 5 × 3 × 4 = **60 rows**.
4. Lower bounds: a union has **at least max(m, n)** rows; an intersection and a difference can be **0** rows.

## 4.7 Notes

- Relational algebra works on **sets**, so **duplicates are removed**; SQL works on **bags** (duplicates kept unless `DISTINCT`).
- Extended operators: **aggregation** (𝒢 / `GROUP BY`), **generalised projection** (expressions in π).
- **Relational calculus** (tuple/domain) is **declarative** (what, not how), equivalent in power to relational algebra (Codd's theorem).
- A language is **relationally complete** if it can express everything relational algebra can.

### Sets vs bags in one example
`SELECT dept_id FROM Employee WHERE salary >= 40000;` returns **4 rows** (2, 2, 1, 1). The algebra `π dept_id (σ salary ≥ 40000 (Employee))` returns **2 rows** {1, 2}. To get the algebra answer in SQL, write `SELECT DISTINCT`. Likewise SQL `UNION` removes duplicates (matches ∪) while `UNION ALL` keeps them.

### Aggregation example
`dept_id 𝒢 SUM(salary) (σ dept_id = 1 ∨ dept_id = 2 (Employee))` gives one row per group: (1, 85000) and (2, 120000).

### Query trees and the optimiser
An expression can be drawn as a tree: tables at the leaves, operators above them, evaluated bottom-up. The optimiser uses **equivalence rules** to rearrange the tree without changing the answer:

| Rule | Always true? |
| --- | --- |
| σ c1 (σ c2 (R)) = σ c1 ∧ c2 (R) | yes |
| σ c (R ⋈ S) = σ c (R) ⋈ S, when c uses only R's columns | yes (this is "push selection down") |
| σ c (R ∪ S) = σ c (R) ∪ σ c (S) | yes |
| π L (R ∪ S) = π L (R) ∪ π L (S) | yes |
| π L (σ c (R)) = σ c (π L (R)) | only if c uses columns that are in L |
| π L (R − S) = π L (R) − π L (S) | **no** |

Why does the last one fail? Take R = {(1, x)}, S = {(1, y)} and L = the first column. R − S = {(1, x)}, so the left side is {1}. But π (R) − π (S) = {1} − {1} = {}, which is empty.

**Cost example:** Employee has 10,000 rows and Department has 50 rows, and only one department is called IT. Product first: 10,000 × 50 = **500,000** pairs to check. Select IT first: 10,000 × 1 = **10,000** pairs. Same answer, 50 times less work.

### NULL in selections (SQL behaviour)
A comparison with NULL is **unknown**, and σ (WHERE) keeps only rows where the condition is **true**. So `σ dept_id ≠ 2 (Employee)` keeps Omar and Hina but **not** Zoya.

## 4.8 Common Mistakes to Avoid
1. **Mixing up σ and SELECT:** σ is the WHERE clause; the SELECT list is π.
2. **Projecting before selecting on a dropped column:** `σ salary > 45000 (π name (Employee))` is invalid because salary no longer exists after the projection.
3. **Counting duplicates after π or ∪:** relational algebra results are sets; π dept_id of four rows with values 2, 2, 1, 1 is 2 rows.
4. **Forgetting the join condition:** σ on a product without `R.key = S.key` pairs everything with everything.
5. **Writing "not X" as a selection after a join:** rows that had no partner (like Zoya) are already gone. Use set difference.
6. **Thinking natural join keeps both copies of the common column:** it keeps one; equi-join keeps both.
7. **Natural join on columns that only share a name:** two unrelated `name` columns silently become part of the match.
8. **Assuming − is commutative:** R − S ≠ S − R in general.
9. **Believing union compatibility needs the same column names:** only the number of columns and their domains must match.
10. **Counting-based division without a filter:** extra cids that are not in the divisor make the count wrong.

## 4.9 Check Yourself (answers below)
1. Which of σ, π, ∪, −, ×, ρ are unary?
2. How many rows and columns does `Employee × Department` have?
3. What does `π dept_id (σ salary ≥ 45000 (Employee))` return on the sample data?
4. R has 6 rows, S has 4 rows, and they share 2 rows. How many rows are in R ∪ S and in R − S?
5. Takes = (1,C1) (1,C2) (1,C3) (2,C1) (2,C3) (3,C1) (3,C2) (3,C3) and Course = {C1, C2, C3}. What is Takes ÷ Course?
6. R(A, B) and S(C, D) have no common attribute. R has 3 rows and S has 4. How many rows are in R ⋈ S?

**Answers:**

1. σ, π and ρ (they take one relation).
2. 15 rows (5 × 3) and 6 columns (4 + 2).
3. {1, 2}: Ali (2), Sara (2) and Hina (1) pass the test, and the duplicate 2 collapses, so 2 rows.
4. R ∪ S = 6 + 4 − 2 = 8 rows; R − S = 6 − 2 = 4 rows.
5. {1, 3}: student 2 never took C2.
6. 12 rows: with nothing to match, the natural join is a Cartesian product (3 × 4).

## 4.10 Quick Revision Box

- **σ = rows (WHERE), π = columns (SELECT)**; × = all pairs; ∪, −, ∩ need union compatibility.
- Six basic operators: **σ, π, ∪, −, ×, ρ**. Join and intersection are **derived**.
- Join = × followed by σ.
- Division answers **"for all"** questions.
- |R × S| = m × n rows, a + b columns.
- Algebra is **procedural** (how); calculus is **declarative** (what).
- Every operator returns a relation (closure), so expressions nest; read them **inside out**.
- Results are **sets**: π and ∪ remove duplicates. SQL needs DISTINCT / UNION (not UNION ALL) to match.
- Natural join keeps the common column once; equi-join keeps both. No common column → product; all columns common → intersection.
- |R ∪ S| = |R| + |S| − |R ∩ S|. Difference is not commutative.
- Push selections down to shrink joins; π does **not** distribute over −.
- R ÷ S = π A (R) − π A ((π A (R) × S) − R).

---

# 5. ER Modelling

## 5.1 The Big Idea

The **Entity-Relationship (ER) model** is a **picture-based design tool** used **before** building the database. You draw the **things** (entities), their **properties** (attributes) and how they **connect** (relationships), then convert the drawing into tables.

The whole chapter comes down to three skills:
1. **Read a story** ("each department has many employees...") and find the entities, attributes and relationships in it.
2. **Draw** them with the right symbols, cardinality and participation.
3. **Map** the drawing to tables: which tables you get, which column is the primary key and where each foreign key goes.

NSCT questions test all three, and most of them are short scenarios: "a book can have many authors...", "how many tables?", "where does the foreign key go?". If you can do the worked examples in this chapter by hand, you can answer them.

### Analogy: Architect's floor plan

You draw the plan first (ER diagram), get everyone to agree, and only then start construction (create tables).

### Why design first?
- A diagram is cheap to change. A table that already holds a million rows is not.
- Users (teachers, shop owners, doctors) can read a diagram and say "no, a patient can see *many* doctors". They cannot read `CREATE TABLE` statements.
- The diagram does not depend on any DBMS. The same diagram becomes tables in MySQL, PostgreSQL, SQL Server or Oracle.
- Mistakes in the design (a wrong cardinality, a missing entity) cause wrong or repeated data later. Catching them on paper is the cheapest fix.

## 5.2 Building Blocks

| Concept | Meaning | Diagram symbol | Example |
| --- | --- | --- | --- |
| **Entity** | A real-world object we store data about | Rectangle | Student, Course |
| **Weak entity** | Cannot be identified by its own attributes; depends on an owner | **Double** rectangle | Dependent (of Employee) |
| **Attribute** | A property of an entity | Oval | name, age |
| **Key attribute** | Uniquely identifies an entity | Oval with **underlined** name | \<u>roll\_no\</u> |
| **Relationship** | Association between entities | Diamond | Student **enrols in** Course |
| **Identifying relationship** | Links a weak entity to its owner | **Double** diamond | Employee **has** Dependent |

Two words you will see in questions:
- **Entity** = one thing (the student Ali). **Entity set** (or entity type) = all things of that kind (all students). The rectangle stands for the entity set.
- **Relationship** = one connection (Ali enrols in DB). **Relationship set** = all such connections. The diamond stands for the relationship set.

### Kinds of attributes

| Kind | Meaning | Example |
| --- | --- | --- |
| **Simple (atomic)** | Cannot be split | age |
| **Composite** | Made of parts | name = first + last; address = street + city |
| **Single-valued** | One value per entity | date\_of\_birth |
| **Multivalued** | Many values (double oval) | phone numbers, skills |
| **Derived** | Computed from others (dashed oval) | age from date\_of\_birth |
| **Key** | Unique identifier (underlined) | cnic |

### Why are attributes split into kinds?
Each kind is handled differently when you build tables (see 5.6). A composite attribute becomes several columns, a multivalued one needs its own table, and a derived one is usually not stored at all. So spotting the kind early tells you what the tables will look like.

The kinds can combine. "Address" is usually **composite and single-valued**. "Phone numbers" is **simple and multivalued**. A key attribute must be **single-valued** and must never repeat.

### How to pick a key attribute
Ask: "Can two different entities ever have the same value?" If yes, it is not a key.
- `name` is not a key: two students can both be called Ali.
- `age`, `city`, `cgpa` are not keys: many students share them.
- `roll_no`, `cnic`, `isbn`, `passport_no` are good keys: the organisation issues them uniquely.

### Worked example: finding the parts in a story
> "The library stores each **member's** card number, name (first and last) and **phone numbers**. Each **book** has an ISBN, title and price. A member can **borrow** many books and a book can be borrowed by many members over time; for each loan the library records the issue date."

Step by step:

| Words in the story | What it becomes | Why |
| --- | --- | --- |
| member, book | Entities (rectangles) | Things we store data about |
| card number, ISBN | Key attributes (underlined) | Each value belongs to one member / one book |
| name (first and last) | Composite attribute | Made of two parts |
| phone numbers | Multivalued attribute (double oval) | A member can have several |
| title, price | Simple attributes | One value each, cannot be split |
| borrow | Relationship (diamond) | Connects Member and Book |
| issue date | Attribute of the relationship | Belongs to one loan, not to the member or the book alone |
| "many books ... many members" | M : N cardinality | Many on both sides |

**Tip:** nouns usually become entities or attributes, and verbs usually become relationships. A noun becomes an **entity** if it has its own attributes (a book has a title and price); it stays an **attribute** if it is only one value describing something else (a title).

## 5.3 Relationships

- **Degree:** **unary** (entity with itself, e.g. Employee *manages* Employee), **binary** (two entities, the most common), **ternary** (three entities).
- **Cardinality (mapping constraint):**

| Type | Meaning | Example |
| --- | --- | --- |
| **1 : 1** | One A to at most one B | Person – Passport |
| **1 : N** | One A to many B | Department – Employee |
| **M : N** | Many A to many B | Student – Course |

- **Participation:** **Total** (double line): *every* entity must take part (every Employee must belong to a Department). **Partial** (single line): participation is optional.
- A relationship can have its **own attributes** (e.g. `grade` on *Student enrols in Course*).

### Degree counts entity *sets*, not entities
A unary (also called **recursive**) relationship has degree 1 even though two employees take part in each "manages" pair. Only one entity set (Employee) is involved, so the degree is 1. We give the two ends **role names** (manager, subordinate) to tell them apart.

### How to work out cardinality: ask two questions
For a relationship between A and B, ask:
1. "Can one A be linked to **many** B?"
2. "Can one B be linked to **many** A?"

| Q1 (one A, many B?) | Q2 (one B, many A?) | Cardinality |
| --- | --- | --- |
| No | No | 1 : 1 |
| Yes | No | 1 : N (A is the "1" side) |
| No | Yes | N : 1 (B is the "1" side) |
| Yes | Yes | M : N |

**Worked examples:**

| Story | Q1 | Q2 | Answer |
| --- | --- | --- | --- |
| Airline operates Flight (each flight belongs to one airline) | Yes | No | 1 : N, airline on the 1 side |
| Author writes Book (books can have co-authors) | Yes | Yes | M : N |
| Country has Capital city | No | No | 1 : 1 |
| Customer places Order | Yes | No | 1 : N |
| Doctor treats Patient | Yes | Yes | M : N |

**Watch the time frame.** "A car is rented by one customer at a time" sounds like 1 : N, but if the database keeps the **rental history**, one car is linked to many customers over the years, so it is M : N (with the rental date as an attribute).

### Participation: is every entity forced to take part?
Ask: "Can an A exist without any B?"
- "Every loan must belong to a customer" → Loan has **total** participation (double line between Loan and the diamond).
- "A customer may have no loans yet" → Customer has **partial** participation (single line).

Cardinality and participation are **different questions**. Cardinality is about the **maximum** (one or many). Participation is about the **minimum** (zero or at least one).

### Crow's foot notation (used by many tools)
Many drawing tools use crow's foot notation instead of diamonds. Each line end shows a minimum and a maximum:

| Line end | Meaning |
| --- | --- |
| Two bars `||` | Exactly one (one and only one) |
| Circle + bar `o|` | Zero or one |
| Bar + crow's foot | One or many |
| Circle + crow's foot | Zero or many |

The circle means "zero allowed" (partial). The bar means "at least one" (total). The crow's foot means "many".

### Relationship attributes: where do they belong?
`grade` describes **one student in one course**. It is not a property of the student alone (Ali has different grades in different courses) and not of the course alone (a course has many grades). So it is drawn as an oval attached to the **diamond**.

## 5.4 Weak Entities

A **weak entity** has **no key of its own** (only a **partial key**/discriminator). It is identified by **owner's key + partial key** and must have **total participation** in the identifying relationship. If the owner is deleted, the weak entity goes too.

*Example:* **Dependent**(name, age) of **Employee**: the same name "Ali" can exist for different employees, so the key is (emp\_id, dependent\_name).

### Why can't the weak entity stand alone?
Look at some Dependent rows:

| emp\_id | dependent\_name | age |
| :-: | --- | :-: |
| 101 | Ali | 8 |
| 101 | Sana | 5 |
| 102 | Ali | 3 |

`dependent_name` repeats ("Ali" twice), so it cannot be the key. Only the pair (emp\_id, dependent\_name) is unique. The weak entity "borrows" the owner's key to become identifiable, which is why it cannot exist without its owner.

### More weak entity examples

| Owner | Weak entity | Partial key | Full key |
| --- | --- | --- | --- |
| Building | Room | room\_no (101 exists in many buildings) | (building\_id, room\_no) |
| Invoice | InvoiceLine | line\_no (1, 2, 3 in every invoice) | (invoice\_id, line\_no) |
| Loan | Instalment | instalment\_no | (loan\_id, instalment\_no) |
| Course | Section | section\_no | (course\_id, section\_no) |

**Test for a weak entity:** if the thing is numbered or named *only within* its owner (line 1 of *this* invoice), it is weak. If the organisation gives it a number that is unique everywhere (a course code like CS-201), it is a strong entity.

## 5.5 Extended ER (EER): Specialisation and Generalisation

- **Specialisation (top-down):** split an entity into **sub-classes** (Employee → Teacher, Clerk).
- **Generalisation (bottom-up):** combine similar entities into a **super-class**.
- Sub-classes **inherit** the attributes of the super-class ("IS-A" relationship).
- **Constraints:** **disjoint** (belongs to only one sub-class) vs **overlapping**; **total** vs **partial** specialisation.

### Specialisation or generalisation? Look at the direction
- You **start with Employee** and notice that teachers have a `subject` and clerks have a `typing_speed` → you split downwards: **specialisation**.
- You **start with Car and Truck**, notice that both have `reg_no`, `make` and `model`, and create **Vehicle** above them → you combine upwards: **generalisation**.

The finished diagram looks the same. Only the direction of thinking differs.

### The two constraints, side by side

| | Disjoint (only one sub-class) | Overlapping (may be in several) |
| --- | --- | --- |
| **Total** (must be in at least one) | Every Account is exactly one of Savings or Current | Every university Person is a Student, an Employee, or both |
| **Partial** (may be in none) | A Vehicle may be a Car or a Truck, or neither (a bus) | An Employee may be a Union member, a Club member, both, or neither |

Analogy: a school house system is **total and disjoint** (every student is in exactly one house). School clubs are **partial and overlapping** (a student may join none, one, or several).

## 5.6 Mapping an ER Diagram to Tables

| ER element | Becomes |
| --- | --- |
| **Strong entity** | A table; the key attribute is the **primary key** |
| **Composite attribute** | Its **component** columns (first\_name, last\_name) |
| **Multivalued attribute** | A **separate table** (owner key + value) |
| **Derived attribute** | Usually **not stored** |
| **1 : N relationship** | Put the **FK on the N side** (Employee gets `dept_id`) |
| **1 : 1 relationship** | FK on **either** side (prefer the side with **total participation**), or merge the tables |
| **M : N relationship** | A **new table** with both PKs as a **composite PK** (+ relationship attributes) |
| **Weak entity** | A table with the **owner's PK as FK** + partial key as a **composite PK** |
| **Ternary relationship** | A table holding the **three** keys |
| **Specialisation** | Table per class, or one table with a type column |

```sql
-- M:N  Student enrols in Course (with attribute grade)
CREATE TABLE Enrolment (
    roll_no   INT REFERENCES Student(roll_no),
    course_id INT REFERENCES Course(course_id),
    grade     CHAR(2),
    PRIMARY KEY (roll_no, course_id)
);
```

**Counting tables:** one table per entity + one per **M : N** relationship + one per multivalued attribute (1 : N and 1 : 1 relationships need **no extra table**).

### Why does the FK go on the N side?
A column holds **one value per row**. Each employee belongs to **one** department, so one `dept_id` per Employee row works. If you tried to put the link in Department, one department row would need **many** employee ids in one column, which a table cannot hold (it would break first normal form).

| emp\_id | name | dept\_id |
| :-: | --- | :-: |
| 101 | Ali | 2 |
| 102 | Sara | 2 |
| 103 | Omar | 1 |

Department 2 has two employees, and that is shown simply by two rows carrying `dept_id = 2`. A 1 : N relationship attribute (such as `hire_date` of *WorksIn*) goes in the same table as the FK, the Employee table.

### Why does M : N need its own table?
Both sides are "many", so neither table can hold the link in one column. The new table stores **one row per pair**:

| roll\_no | course\_id | grade |
| :-: | :-: | :-: |
| 1 | 10 | A |
| 1 | 20 | B |
| 2 | 10 | A |

Student 1 appears twice (two courses) and course 10 appears twice (two students). The pair (roll\_no, course\_id) never repeats, so it is the primary key. This also stops the same student enrolling in the same course twice. If one student may take the *same* course again in a different semester, the semester must join the key: (roll\_no, course\_id, semester).

### Why prefer the total side for a 1 : 1 FK?
Example: every Department must have exactly one manager (total), but most employees manage nothing (partial).
- FK `manager_id` in **Department**: every department row has a value. No NULLs.
- FK `manages_dept` in **Employee**: most employee rows hold NULL.

So the FK goes on the total side, and it gets a **UNIQUE** constraint so that the relationship stays 1 : 1. If **both** sides are total (every Car has one Engine and every Engine is in one Car), you may simply **merge** them into one table. If **both** sides are partial, put the FK on the side that leaves fewer NULLs.

**Worked calculation:** 1000 employees, 20 company cars, each car given to at most one employee.
- FK in Employee: 1000 rows, at most 20 filled, so **at least 980 NULLs**.
- FK in Car: 20 rows, at most 20 NULLs (only if no car is given out).

Put the FK (with UNIQUE) in Car.

### Total participation in tables
Total participation of Employee in a 1 : N *WorksIn* relationship becomes `dept_id ... NOT NULL` in the Employee table. Partial participation means the FK may be NULL (in the guide's sample table, Zoya has `dept_id` NULL).

### Mapping a weak entity, with SQL
```sql
CREATE TABLE Dependent (
    emp_id         INT REFERENCES Employee(emp_id) ON DELETE CASCADE,
    dependent_name VARCHAR(50),
    age            INT,
    PRIMARY KEY (emp_id, dependent_name)
);
```
- The owner's key `emp_id` is a FK **and** part of the PK.
- `ON DELETE CASCADE` carries out "if the owner is deleted, the weak entity goes too".
- If the owner's key has two columns, for example Flight(airline\_code, flight\_no), the weak entity FlightLeg gets the PK (airline\_code, flight\_no, leg\_no), three columns.

### Mapping a multivalued attribute
```sql
CREATE TABLE EmployeeSkill (
    emp_id INT REFERENCES Employee(emp_id),
    skill  VARCHAR(30),
    PRIMARY KEY (emp_id, skill)
);
```
One row per (employee, skill). An employee with three skills has three rows.

### Mapping a unary (recursive) relationship
- **1 : N** (Employee manages Employee): add `manager_id` to Employee, a FK that points back to Employee's own PK. No new table.
- **M : N** (Course is a prerequisite of Course): a new table Prerequisite(course\_id, prereq\_id), both FKs to Course.

```sql
-- list each employee with the name of their manager
SELECT e.name, m.name
FROM Employee e JOIN Employee m ON e.manager_id = m.emp_id;
```

### Mapping a ternary relationship
Supplies(Supplier, Part, Project) with attribute `qty` becomes Supplies(supplier\_id, part\_id, project\_id, qty). If it is many on all three sides, all three ids form the PK. If a rule says "each (part, project) pair gets its part from only one supplier", then (part\_id, project\_id) alone is enough as the key.

**Why not three binary tables instead?** Take these three real supplies:

| supplier | part | project |
| --- | --- | --- |
| S1 | P1 | J2 |
| S1 | P2 | J1 |
| S2 | P1 | J1 |

Split them into pairs: SupplierPart {S1-P1, S1-P2, S2-P1}, PartProject {P1-J2, P2-J1, P1-J1}, SupplierProject {S1-J2, S1-J1, S2-J1}. Joining the three pair tables back gives **four** triples, including (S1, P1, J1), which never happened. The pairs lost the information about *which* three went together. That is why a true ternary relationship needs one table with all three keys.

### Mapping specialisation: three common options

| Option | Tables for Employee → Teacher, Clerk | Good when | Problem |
| --- | --- | --- | --- |
| Table per class | Employee(emp\_id, name), Teacher(emp\_id, subject), Clerk(emp\_id, typing\_speed) | Any constraints | Needs a join to get a teacher's name |
| Sub-class tables only | Teacher(emp\_id, name, subject), Clerk(emp\_id, name, typing\_speed) | Total specialisation (and best if disjoint) | An employee in no sub-class has no table to go in; overlapping entities are stored twice |
| One table + type column | Employee(emp\_id, name, type, subject, typing\_speed) | Few sub-class attributes, disjoint | Many NULLs; one type value cannot say "both" for overlapping |

For **overlapping** specialisation in one table, use one yes/no flag per sub-class (is\_student, is\_employee) instead of a single type column.

### Worked example: mapping a whole diagram and counting tables
**University diagram:**
- Entities: Student(\<u>roll\_no\</u>, name(first, last), phones (multivalued), age (derived)), Course(\<u>course\_id\</u>, title), Teacher(\<u>teacher\_id\</u>, name), Department(\<u>dept\_id\</u>, dept\_name).
- Student **enrols in** Course: M : N, attribute grade.
- Department **employs** Teacher: 1 : N, Teacher total.
- Teacher **teaches** Course: 1 : N (one teacher per course).

Step by step:

| Step | ER element | Table result | Running count |
| :-: | --- | --- | :-: |
| 1 | 4 strong entities | Student, Course, Teacher, Department | 4 |
| 2 | Composite name | first\_name, last\_name columns in Student | 4 |
| 3 | Derived age | Not stored | 4 |
| 4 | Multivalued phones | StudentPhone(roll\_no, phone) | 5 |
| 5 | Enrols (M : N) | Enrolment(roll\_no, course\_id, grade) | 6 |
| 6 | Employs (1 : N) | dept\_id NOT NULL in Teacher | 6 |
| 7 | Teaches (1 : N) | teacher\_id in Course | 6 |

**Answer: 6 tables.** The two 1 : N relationships only added columns.

**Columns of Student:** roll\_no, first\_name, last\_name. That is 3 columns. `phones` went to its own table and `age` is computed when needed.

## 5.7 Common Mistakes to Avoid
1. **Putting the FK on the 1 side** of a 1 : N relationship. A department row cannot hold many employee ids. The FK goes on the N side.
2. **Making a new table for every relationship.** Only M : N (and ternary) relationships get their own table. 1 : N and 1 : 1 only add a FK column.
3. **Using only one column as the key of a junction table.** `roll_no PRIMARY KEY` in Enrolment lets each student take only one course. The key is the pair.
4. **Giving a weak entity its partial key as the whole PK.** Two employees can both have a child named Ali. The PK must be (owner key, partial key).
5. **Counting entities in a pair for degree.** "Employee manages Employee" is unary (degree 1), not binary.
6. **Mixing up cardinality and participation.** 1 : N says "at most one / many". Total vs partial says "must take part or not".
7. **Storing derived values without a plan.** A stored `age` or `num_students` goes out of date. Store the base data and compute the rest.
8. **Putting a relationship attribute on one entity.** `grade` in the Student table allows one grade per student for all courses.
9. **Replacing a ternary relationship with three binary ones.** The join can produce combinations that never happened.
10. **Reading the shape wrongly.** Double rectangle = weak entity, double diamond = identifying relationship, double oval = multivalued, dashed oval = derived, double *line* = total participation.

## 5.8 Check Yourself (answers below)
1. A hotel numbers its rooms 101, 102... in every branch. How should Room be modelled, and what is its full key?
2. A Player can play for many Teams over their career and a Team has many Players. The database keeps the history with the joining date. What is the cardinality and where does joining\_date go after mapping?
3. Entities: Customer, Product, Order. Customer places Order (1 : N). Order contains Product (M : N, with quantity). Customer has a multivalued attribute emails. How many tables?
4. Every Country has exactly one Capital and every Capital belongs to exactly one Country (both total). Give the simplest mapping.
5. "A Person can be both a Student and an Employee." Is this specialisation disjoint or overlapping? Can one table with a single `type` column store it?
6. What is the degree of "Course is a prerequisite of Course", and how is it mapped?

**Answers:**

1. As a weak entity of Branch with partial key room\_no. Full key: (branch\_id, room\_no).
2. M : N. A new table PlaysFor(player\_id, team\_id, joining\_date). If a player can rejoin the same team, joining\_date must also be part of the key.
3. 5 tables: Customer, Product, Order, OrderItem(order\_id, product\_id, quantity), CustomerEmail(customer\_id, email). Places adds customer\_id to Order.
4. Merge them into one table (for example Country with capital columns), or put a UNIQUE NOT NULL FK on either side.
5. Overlapping. No: one `type` value cannot say "both". Use one flag per sub-class or a table per class.
6. Degree 1 (unary). Because it is M : N, it needs a new table Prerequisite(course\_id, prereq\_id), both FKs to Course.

## 5.9 Quick Revision Box

- Entity = rectangle, attribute = oval, relationship = diamond; weak entity/identifying relationship = **double** lines.
- Cardinality: **1:1, 1:N, M:N**; participation: **total** (double line) or **partial**.
- Attribute kinds: simple, composite, multivalued (double oval), derived (dashed), key (underlined).
- **M:N → new table**; **1:N → FK on the N side**; multivalued → separate table.
- Weak entity key = owner's key + partial key.
- EER adds specialisation/generalisation (IS-A).
- Degree counts entity **sets**: unary (1), binary (2), ternary (3).
- 1:1 → FK (UNIQUE) on the total side, or merge if both sides are total.
- Total participation in a 1:N → FK column NOT NULL.
- Tables = entities + M:N relationships + multivalued attributes (+ ternary relationships).
- Specialisation constraints: disjoint/overlapping and total/partial; a single type column cannot store overlapping.

---

# 6. Functional Dependencies

## 6.1 The Big Idea

A **functional dependency (FD)** `X → Y` says: **if two rows have the same X value, they must have the same Y value**. X **determines** Y. FDs describe the **rules of the real world** and are the **basis of normalisation**.

Read `X → Y` aloud as "X determines Y" or "Y depends on X". X is the **left side** (the determinant) and Y is the **right side**. Either side can be a single attribute or a set of attributes, for example `{roll, course} → grade`.

### Analogy: CNIC and name

A CNIC number **determines** the person's name: two records with the same CNIC cannot have different names. But a name does **not** determine a CNIC (two people can share a name).

### Why do we care?
FDs tell us **where data gets repeated**. If `dept → dept_phone` holds and we store the phone in every employee row, the same phone number is written again and again. Repeated data causes three problems (anomalies):

| Anomaly | What goes wrong | Example in Emp(emp_id, dept, dept_phone) |
| --- | --- | --- |
| Update | One fact is stored many times, so a change must be made in every copy | CS changes its phone: all 12 CS rows must change |
| Insert | You cannot store a fact without an unrelated fact | A new department with no employees has nowhere to keep its phone |
| Delete | Removing one fact removes another | Deleting the last CS employee loses the CS phone |

Normalisation (Chapter 7) is simply "split the table so that every FD's left side is a key". To do that, you first have to find the FDs and the keys, which is what this chapter teaches.

> **How to study this chapter:** every closure, key and cover in this chapter is a short, mechanical calculation. Do each worked example on paper first, then compare. Speed comes from practice, not from memorising answers.

## 6.2 Checking an FD on Data

| A | B |
| :-: | :-: |
| 1 | x |
| 1 | x |
| 2 | y |

`A → B` **holds** (A = 1 always gives x). If a row `(1, y)` were added, `A → B` would be **violated**.

**An FD is a property of the schema's meaning, not just of the current data.** Data can only **disprove** an FD, never prove it.

### Why can data only disprove?
To break `A → B` you need just **one pair of rows** with the same A and different B. That pair is proof. But no matter how many rows agree today, tomorrow someone may insert a row that breaks the pattern. Whether `email → name` is a rule is decided by the business ("can two customers share one email?"), not by looking at 10,000 rows.

*Analogy: seeing 1,000 white swans does not prove that all swans are white; seeing one black swan proves they are not.*

### Method: the pair test
1. Group the rows by the left side X.
2. Inside each group, look at the right side Y.
3. If any group has **two different Y values**, the FD is violated. Otherwise the data does not violate it.

**Repeated identical rows never break an FD.** Two rows (1, x) and (1, x) agree on A and agree on B.

### Worked example: which FDs does this data violate?

| A | B | C |
| :-: | :-: | :-: |
| 1 | p | x |
| 1 | p | y |
| 2 | q | x |
| 3 | q | z |

| FD | Groups by left side | Verdict |
| --- | --- | --- |
| A → B | 1 → {p}, 2 → {q}, 3 → {q} | Not violated (two A values may share q) |
| B → C | p → {x, y}, q → {x, z} | **Violated** |
| C → A | x → {1, 2}, y → {1}, z → {3} | **Violated** |
| AB → C | (1, p) → {x, y} | **Violated** |

Notice A → B is fine even though B = q appears with A = 2 and A = 3. Different left sides are allowed to share a right side; it is the **same left side with different right sides** that breaks an FD.

### Checking an FD with SQL
To find the X values that break `X → Y`, group by X and count the **distinct** Y values:

```sql
-- Departments that break dept → building
SELECT dept
FROM Staff
GROUP BY dept
HAVING COUNT(DISTINCT building) > 1;
```

For a composite left side, group by every column of X: `GROUP BY course, sec`.

Two traps:
- `COUNT(building)` (without DISTINCT) counts **rows**, so a department with two identical rows is wrongly reported.
- `COUNT(DISTINCT building)` **ignores NULLs**. Rows (Physics, B1) and (Physics, NULL) give a count of 1, so the check misses them. Handle NULLs separately if they matter.

## 6.3 Types of FDs

| Type | Meaning | Example |
| --- | --- | --- |
| **Trivial** | Y ⊆ X (right side is part of the left) | `{roll, name} → name` |
| **Non-trivial** | Y is **not** contained in X | `roll → name` |
| **Full** | Y depends on **all** of X (no smaller part is enough) | `{order_id, product_id} → qty` |
| **Partial** | Y depends on **part** of a composite key | `{order_id, product_id} → product_name` (needs only `product_id`) |
| **Transitive** | X → Y and Y → Z, so X → Z (Y is not a key) | `roll → dept`, `dept → hod` |

### Why do these types matter?
- **Trivial** FDs are always true and tell you nothing; ignore them.
- **Partial** dependencies cause repetition: `product_name` is stored once per order line, although it depends only on the product. Removing them gives **2NF**.
- **Transitive** dependencies also cause repetition: `hod` is repeated for every student of the department. Removing them gives **3NF**.

### Worked example: classify every FD
OrderLine(order_id, product_id, qty, product_name, customer_id, customer_city), key {order_id, product_id}.
Rules: {order_id, product_id} → qty, product_id → product_name, order_id → customer_id, customer_id → customer_city.

| Attribute | Depends on | Type with respect to the key |
| --- | --- | --- |
| qty | the whole key | **Full** |
| product_name | product_id only | **Partial** |
| customer_id | order_id only | **Partial** |
| customer_city | customer_id, which depends on order_id | **Transitive** (through customer_id), and also partial, because order_id alone determines it |

**Test for "full":** remove one attribute from the left side. If the FD still holds, it was not full. `{order_id, product_id} → product_name` still holds with product_id alone, so it is partial.

**Partial needs a composite key.** If the key is a single attribute, nothing can depend on "part" of it, so there are no partial dependencies.

## 6.4 Armstrong's Axioms

| Rule | Statement |
| --- | --- |
| **Reflexivity** | If Y ⊆ X then X → Y |
| **Augmentation** | If X → Y then XZ → YZ |
| **Transitivity** | If X → Y and Y → Z then X → Z |

These are **sound** (never produce a false FD) and **complete** (produce every implied FD).

**Derived rules:**

- **Union:** X → Y and X → Z ⇒ X → YZ
- **Decomposition:** X → YZ ⇒ X → Y and X → Z
- **Pseudo-transitivity:** X → Y and WY → Z ⇒ WX → Z

### Why do the axioms work?
Think about two rows that agree on the left side.
- **Reflexivity:** if they agree on X, they agree on every part of X.
- **Augmentation:** if they agree on XZ, they agree on X, so (by X → Y) on Y; and they already agree on Z. So they agree on YZ.
- **Transitivity:** agree on X ⇒ agree on Y ⇒ agree on Z.

Each step only uses "same left side means same right side", which is why the axioms can never create a false FD (sound).

### Worked derivation 1: proving union
Given A → B and A → C, show A → BC using only the three axioms.

| Step | FD | Reason |
| --- | --- | --- |
| 1 | A → AC | Augment A → C with A (AA = A) |
| 2 | AC → BC | Augment A → B with C |
| 3 | A → BC | Transitivity on steps 1 and 2 |

### Worked derivation 2: proving pseudo-transitivity
Given A → B and BC → D, show AC → D.

| Step | FD | Reason |
| --- | --- | --- |
| 1 | AC → BC | Augment A → B with C |
| 2 | AC → D | Transitivity with BC → D |

### Analogy: a family of rules
The three axioms are like the three basic moves in chess; union, decomposition and pseudo-transitivity are well-known combinations of those moves. They are handy shortcuts, but nothing new.

### Invalid inferences (very common in exams)

| Wrong step | Why it is wrong |
| --- | --- |
| AB → C, so A → C | No rule shrinks a **left** side. (student, course) → grade does not mean student → grade. |
| A → B, so B → A | FDs have a direction. Each student has one advisor, not each advisor one student. |
| A → C, so A → BC | Augmentation adds to **both** sides, giving AB → BC, not A → BC. |

Decomposition splits the **right** side only. Augmentation always adds the **same** attribute to **both** sides.

## 6.5 Attribute Closure X⁺

The **closure X⁺** is the **set of all attributes determined by X**. Method: start with X, **repeatedly add** the right side of any FD whose left side is already inside, until nothing changes.

**Example:** R(A, B, C, D), F = { A → B, B → C, C → D }

- A⁺: {A} → {A, B} → {A, B, C} → **{A, B, C, D}** = all attributes, so **A is a key**.
- B⁺ = {B, C, D}, not all, so B is **not** a key.

**Uses of closure:**

1. Check if X → Y is implied: it is **iff Y ⊆ X⁺**.
2. Test whether X is a **super key**: X⁺ = **all attributes**.
3. Find **candidate keys**.

### Why does closure work?
Every attribute we add is justified by an FD whose left side we already "know", so each addition is a valid use of the axioms. We stop only when no FD can add anything, so nothing implied is missed. Closure is the fast, practical replacement for long chains of axioms.

*Analogy: dominoes. Start by knocking over the attributes in X; an FD is a domino that falls once every domino on its left has fallen. X⁺ is everything that has fallen when the movement stops.*

### Worked example: a closure that needs several passes
R(A, B, C, D, E, G), F = { A → B, BC → D, D → E, CE → G }. Find (AC)⁺.

| Step | FD used | Left side present? | Closure so far |
| --- | --- | --- | --- |
| start | none | none | {A, C} |
| 1 | A → B | A yes | {A, B, C} |
| 2 | BC → D | B, C yes | {A, B, C, D} |
| 3 | D → E | D yes | {A, B, C, D, E} |
| 4 | CE → G | C, E yes | {A, B, C, D, E, G} |

(AC)⁺ = all six attributes, so AC is a superkey. Now compare (AD)⁺: A gives B, D gives E, but BC → D and CE → G both need C, which nothing produces, so (AD)⁺ = {A, B, D, E}.

**The order of the FDs does not matter, but you must keep looping.** If the list is { C → D, B → C, A → B } and you start from A, one pass in list order only adds B (C → D and B → C were checked before C and B existed). A second pass adds C, a third adds D. A⁺ = {A, B, C, D}. Stopping after one pass is a classic bug.

### The algorithm as code (Python, for illustration)
```python
def closure(attrs, fds):            # fds: list of (left_set, right_set)
    result = set(attrs)
    changed = True
    while changed:                  # repeat until a full pass adds nothing
        changed = False
        for left, right in fds:
            if left <= result and not right <= result:
                result |= right
                changed = True
    return result
```

### Worked example: is an FD implied?
F = { A → B, B → C, CD → E }. Is AD → E implied?
(AD)⁺: {A, D} → B → C → (CD → E) E. So (AD)⁺ = {A, B, C, D, E}, which contains E. **Yes.** It does not matter that AD → E is not written in F.

## 6.6 Finding Candidate Keys

1. Attributes that **never appear on the right side** of any FD **must be in every key**.
2. Compute the closure of that set. If it covers everything, it is the key.
3. Otherwise add more attributes and recheck; keep only **minimal** sets.

**Example:** R(A, B, C, D), F = { A → B, C → D }

- A and C never appear on the right, so every key contains **AC**.
- (AC)⁺ = {A, C, B, D} = everything, so **AC is the only candidate key**.

### Why rule 1 works
If nothing has attribute A on its right side, no combination of other attributes can ever produce A. So the only way a closure can contain A is if A was there at the start.

Two more helpful facts:
- An attribute that appears **only on right sides** (never on a left side) determines nothing, so it is **never** part of a candidate key.
- An attribute that appears in **no FD at all** is never on a right side, so by rule 1 it is in **every** key.

### Superkey vs candidate key
- **Superkey:** X⁺ = all attributes.
- **Candidate key:** a superkey with no extra attribute; remove any one attribute and it stops being a superkey (minimal).
- **Prime attribute:** an attribute that belongs to at least one candidate key.

### Worked example: more than one key
R(A, B, C, D), F = { AB → C, C → D, D → B }.

1. Right sides: C, D, B. A never appears on a right side, so A is in every key.
2. A⁺ = {A}. Not enough, so try A plus one attribute:

| Set | Closure | Key? |
| --- | --- | --- |
| AB | A, B → C → D = {A, B, C, D} | Yes |
| AC | A, C → D → B = {A, B, C, D} | Yes |
| AD | A, D → B → C = {A, B, C, D} | Yes |

3. Each pair is minimal (A alone is not a key), so the candidate keys are **AB, AC and AD**. Prime attributes: A, B, C, D. Any larger set such as ABC is a superkey but not a candidate key.

*Analogy: a candidate key is the smallest bunch of keys on a key ring that still opens every door; a superkey is any bunch that opens every door, even with a few useless keys added.*

### Worked example: counting superkeys
R(A, B, C, D) with AB as the only candidate key. A superkey is AB plus any subset of {C, D}: 2² = **4** superkeys (AB, ABC, ABD, ABCD).
If the keys are A and B (each alone), count with inclusion and exclusion: sets containing A: 2³ = 8; containing B: 8; containing both: 2² = 4. Total = 8 + 8 − 4 = **12**.

## 6.7 Canonical (Minimal) Cover

A simplified set of FDs **equivalent** to the original:

1. Make every right side a **single attribute**.
2. Remove **extraneous attributes** from left sides.
3. Remove **redundant FDs**.

*Example:* { A → BC, B → C, AB → C } reduces to **{ A → B, B → C }** (`A → C` follows by transitivity).

### Why bother?
A smaller set of FDs means fewer constraints for the DBMS to check and a cleaner starting point for 3NF synthesis. **Equivalent** means each set implies every FD of the other, so no rule is lost.

### The two tests
- **Is attribute B extraneous in AB → C?** Compute A⁺ using the **whole** F. If C ∈ A⁺, B is extraneous and the FD becomes A → C.
- **Is the FD X → Y redundant?** Remove it, compute X⁺ using the **remaining** FDs. If Y ∈ X⁺, the FD is redundant; drop it.

### Worked example 1: the chapter example step by step
F = { A → BC, B → C, AB → C }

| Step | Action | FDs |
| --- | --- | --- |
| 1 | Split right sides | A → B, A → C, B → C, AB → C |
| 2 | AB → C: is B extraneous? A⁺ = {A, B, C} contains C, so yes. It becomes A → C, which is already there | A → B, A → C, B → C |
| 3 | Is A → C redundant? Without it, A⁺ = {A, B, C}, so yes | A → B, B → C |
| 3 | Is A → B redundant? Without it, A⁺ = {A}, so no. Is B → C? Without it, B⁺ = {B}, so no | A → B, B → C |

Result: **{ A → B, B → C }**.

### Worked example 2
F = { AB → CD, A → C, D → E }

| Step | Action | FDs |
| --- | --- | --- |
| 1 | Split | AB → C, AB → D, A → C, D → E |
| 2 | AB → C: A⁺ = {A, C} contains C, so B is extraneous; becomes A → C (duplicate, dropped) | AB → D, A → C, D → E |
| 2 | AB → D: A⁺ = {A, C} and B⁺ = {B}, neither contains D, so nothing is extraneous | AB → D, A → C, D → E |
| 3 | Redundant? Removing any one FD loses what it gives | AB → D, A → C, D → E |

Result: **{ AB → D, A → C, D → E }**.

**A minimal cover is not always unique.** For F = { A → B, B → A, A → C, B → C }, you may drop either A → C or B → C (one follows from the other through A ↔ B). Both results are correct minimal covers.

## 6.8 Common Mistakes to Avoid
1. **Reading the arrow backwards:** "one advisor has many students" gives student → advisor, not advisor → student. The "one" side goes on the right.
2. **Shrinking a left side:** AB → C does **not** give A → C. Only right sides can be split.
3. **Treating duplicates as violations:** two identical rows never break an FD; the same left side with **different** right sides does.
4. **Proving an FD from data:** a table can only disprove an FD. The rule comes from the meaning of the data.
5. **Stopping a closure too early:** keep looping until a full pass adds nothing.
6. **Forgetting the starting attributes:** X is always inside X⁺.
7. **Calling a superkey a candidate key:** a candidate key must be minimal. ABD is not a key if AB already is.
8. **Missing keys:** after finding one key, check other combinations; attributes in a cycle (A → B, B → A) can swap with each other.
9. **Ignoring attributes in no FD:** they must be in every key.
10. **SQL check without DISTINCT:** `COUNT(y) > 1` flags duplicate rows; use `COUNT(DISTINCT y) > 1`, and remember it ignores NULLs.

## 6.9 Check Yourself (answers below)
1. R(A, B, C, D, E), F = { A → B, B → C, CD → E }. Find (AD)⁺. Is AD a candidate key?
2. A table R(A, B) has rows (1, p), (1, p), (2, q), (3, p). Does the data violate A → B? Does it violate B → A?
3. F = { A → D, D → C }. Is AB → C implied?
4. R(A, B, C, D), F = { A → B, B → A, C → D }. List all candidate keys.
5. Find a canonical cover of F = { A → B, B → C, A → C, AC → B }.
6. In OrderLine with key {order_id, product_id}, what type of dependency is {order_id, product_id} → product_name?

**Answers:**

1. (AD)⁺ = {A, B, C, D, E}: A gives B, B gives C, then CD gives E. A and D never appear on a right side, so they are in every key; AD is the only candidate key.
2. A → B is not violated (A = 1 always gives p; duplicates do not matter). B → A is violated (p appears with A = 1 and A = 3).
3. Yes. (AB)⁺ = {A, B, D, C}, which contains C.
4. AC and BC. C must be in every key (never on a right side), and A and B determine each other.
5. { A → B, B → C }. In AC → B, C is extraneous because A⁺ = {A, B, C} contains B, so it becomes A → B (already there). Then A → C is redundant because A → B and B → C give it.
6. Partial: product_name depends only on product_id, which is part of the key.

## 6.10 Quick Revision Box

- `X → Y`: same X ⇒ same Y. Trivial when Y ⊆ X.
- Data can only **disprove** an FD; one pair of rows with the same X and different Y is enough. Identical rows never break an FD.
- SQL check: `GROUP BY X HAVING COUNT(DISTINCT Y) > 1` (DISTINCT ignores NULLs).
- Partial = depends on part of a composite key; transitive = through a non-key attribute.
- Armstrong: **reflexivity, augmentation, transitivity** (union, decomposition, pseudo-transitivity derived). Sound + complete.
- Only right sides can be split; augmentation adds the same attribute to both sides.
- Closure: start with X, keep adding right sides until a full pass adds nothing. X → Y is implied **iff Y ⊆ X⁺**.
- **X is a super key iff X⁺ = all attributes.** A candidate key is a minimal super key.
- Attributes never on any right side are in **every** candidate key; attributes only on right sides are in **no** candidate key.
- Superkeys with one key of k attributes in R of n attributes: 2ⁿ⁻ᵏ.
- Canonical cover = single right sides, no extraneous attributes, no redundant FDs. It is equivalent to F and not always unique.

---

# 7. Normal Forms

## 7.1 The Big Idea

**Normalisation** is the process of **organising tables to remove redundancy** and the **anomalies** it causes, by **splitting** big tables into smaller well-structured ones using **functional dependencies**.

Put simply: **every fact should be stored in exactly one place.** If the head of the CS department is written in 300 student rows, then that one fact lives in 300 places. Change it in 299 of them and the database now disagrees with itself. Normal forms are a ladder of rules (1NF, 2NF, 3NF, BCNF, ...) that tell you, step by step, where a fact is stored more than once and how to split the table so it is stored once.

The tool that drives all of this is the **functional dependency (FD)** from the previous chapter: `X → Y` means "if two rows agree on X, they must agree on Y". Every normal form is a rule about **which attributes are allowed on the left side of an FD**.

### Analogy: Tidying a wardrobe

Instead of one heap holding everything, you separate shirts, trousers and socks. Each item lives in **one** place, so you update or remove it in **one** place.

> **How to study this chapter:** for each example, cover the answer, write down the keys and the FDs, and decide the normal form yourself before reading on. The NSCT questions on this topic are almost always "find the highest normal form", "which FD breaks it", or "which decomposition is correct".

## 7.2 Anomalies (Why Normalise?)

Consider **Student(roll, name, dept, hod)** where every student row repeats the department's head (hod).

| Anomaly | Problem |
| --- | --- |
| **Update** | Changing the HOD of CS needs **many rows** updated; missing one gives inconsistency |
| **Insertion** | You cannot add a **new department** until at least one student exists |
| **Deletion** | Deleting the **last student** of a department **loses** the HOD information |

### Why does it work like this?
All three anomalies have the same root cause: the fact "CS is headed by Dr. Khan" is **not stored on its own**. It only exists as a passenger inside student rows.
- It is copied into every CS student row, so changing it means changing every copy (**update**).
- It can only enter the table riding on a student row, and the key `roll` cannot be NULL, so with no student there is nowhere to put it (**insertion**).
- It leaves the table when its last passenger leaves (**deletion**).

### Worked example: watching an update anomaly happen (SQL)
| roll | name | dept | hod |
| --- | --- | --- | --- |
| 1 | Ali | CS | Dr. Khan |
| 2 | Sara | CS | Dr. Khan |
| 3 | Omar | EE | Dr. Butt |
| 4 | Hina | CS | Dr. Rana |

Someone updated only Hina's row when CS got a new head. The FD `dept → hod` is now broken in the data. This query finds every department that breaks it:

```sql
SELECT dept, COUNT(DISTINCT hod)
FROM Student
GROUP BY dept
HAVING COUNT(DISTINCT hod) > 1;
-- result: CS | 2
```
Trace: CS has Dr. Khan, Dr. Khan, Dr. Rana, which is **2 distinct** values; EE has 1. Only CS passes `> 1`. Note `COUNT(*)` would give 3 for CS, because it counts rows, not different values.

The fix is to store the fact once: `Student(roll, name, dept)` and `Department(dept, hod)`. Now `dept` is the key of Department, so the DBMS itself refuses a second HOD for CS.

## 7.3 The Tool Kit: Keys, Prime Attributes and Closure

You cannot test a normal form until you know the **candidate keys**. Three ideas do all the work.

| Term | Meaning | How to test it |
| --- | --- | --- |
| **Closure X⁺** | Every attribute that X determines | Start with X; keep adding the right side of any FD whose left side is already inside; stop when nothing changes |
| **Superkey** | A set that determines **all** attributes | X⁺ = all attributes of R |
| **Candidate key** | A **minimal** superkey (remove anything and it stops being a superkey) | X⁺ = R, and no proper subset of X has that property |
| **Prime attribute** | An attribute that is part of **some** candidate key | Collect the attributes of all candidate keys |

### Worked example: computing a closure
R(A, B, C, D, E, F) with `A → BC`, `CD → E`, `B → D`, `E → A`. Find {A}⁺.

| Step | FD used | Closure so far |
| --- | --- | --- |
| start | none | {A} |
| 1 | A → BC | {A, B, C} |
| 2 | B → D | {A, B, C, D} |
| 3 | CD → E (C and D now both present) | {A, B, C, D, E} |
| 4 | E → A (A already there) | no change, stop |

{A}⁺ = {A, B, C, D, E}. F is missing (no FD produces F), so A is **not** a key of R.

### Worked example: finding all candidate keys
R(A, B, C, D, E) with `A → B`, `BC → E`, `ED → A`.
1. **Attributes on no right side must be in every key.** C and D never appear on a right side, so every key contains CD.
2. CD⁺ = {C, D}. Not enough.
3. Try adding one attribute:
   - ACD⁺: A gives B; BC gives E; so {A, B, C, D, E}. Key.
   - BCD⁺: BC gives E; ED gives A; so all five. Key.
   - CDE⁺: ED gives A; A gives B; so all five. Key.
4. Each is minimal because CD alone fails.

Candidate keys: **{A, C, D}, {B, C, D}, {C, D, E}**. Every attribute appears in some key, so **every attribute is prime** here (remember this, it matters in 7.4).

Here is the closure algorithm as a short program (Python, for checking your hand work):
```python
def closure(x, fds):
    c = set(x)
    changed = True
    while changed:
        changed = False
        for lhs, rhs in fds:
            if set(lhs) <= c and not set(rhs) <= c:
                c |= set(rhs)
                changed = True
    return c

fds = [("A", "B"), ("BC", "E"), ("ED", "A")]
print(sorted(closure("ACD", fds)))   # ['A', 'B', 'C', 'D', 'E']
```

## 7.4 The Normal Forms

| Form | Rule | Removes |
| --- | --- | --- |
| **1NF** | All values **atomic**; no repeating groups; each row unique | Multivalued/composite cells |
| **2NF** | In 1NF + **no partial dependency** (non-key attribute depends on the **whole** key) | Partial dependencies |
| **3NF** | In 2NF + **no transitive dependency**. For every `X → A`: **X is a super key** OR **A is a prime attribute** | Transitive dependencies |
| **BCNF** | For **every non-trivial** `X → Y`, **X is a super key** | Remaining anomalies from FDs |
| **4NF** | In BCNF + no non-trivial **multivalued dependencies** | Independent multi-valued facts |
| **5NF** | No **join dependency** that is not implied by candidate keys | Rare redundancy |

**Prime attribute** = part of **some** candidate key. **Hierarchy:** 5NF ⊂ 4NF ⊂ BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF.

**Memory aid:** *"The key (1NF), the whole key (2NF), and nothing but the key (3NF/BCNF), so help me Codd."*

### Why does each rule exist?
- **1NF:** the DBMS can only search, compare and constrain whole cell values. A cell holding "0300-111, 0321-222" cannot be indexed or checked one phone at a time. Columns like phone1, phone2, phone3 are a **repeating group** too: the same kind of fact in numbered slots, with a fixed limit and many NULLs.
- **2NF:** if a non-prime attribute depends on **part** of a composite key, that fact is repeated once for every value of the other part. product_name repeats in every order line of that product.
- **3NF:** if a non-prime attribute depends on **another non-key attribute**, that fact is repeated once for every row sharing that attribute. dept_name repeats for every student of the department.
- **BCNF:** 3NF still lets a non-superkey determine a **prime** attribute (the "OR A is prime" escape). BCNF closes that gap: **every** determinant must be a superkey.

### The two "OR" conditions side by side
For each non-trivial FD `X → A`:

| Test | Passes when |
| --- | --- |
| 3NF | X is a superkey **OR** A is prime |
| BCNF | X is a superkey (no escape) |

So: **BCNF = 3NF without the "A is prime" escape.** That is the whole difference, and it is the most tested fact in this chapter.

### Useful shortcuts (and their limits)
| Shortcut | Why it is true | Trap |
| --- | --- | --- |
| Every candidate key is a single attribute ⇒ 2NF | A single attribute has no "part" to depend on | It must be **every** candidate key. Keys A and BC: a non-prime attribute can still depend on B |
| Every attribute is prime ⇒ 3NF | The "A is prime" half is always true | It does **not** give BCNF |
| Two attributes only ⇒ BCNF | The only FDs are A → B or B → A, and each makes its left side a key | none |
| Two keys that determine each other (A ↔ B) | Both left sides are keys | This is **not** a violation |

### Analogy: a school register
- 1NF: one student per line, one fact per box.
- 2NF: the class teacher's name belongs to the **class**, not to each (class, student) pair, so do not write it on every student's line.
- 3NF: the teacher's phone belongs to the **teacher**, not to the class, so do not copy it through the class.

## 7.5 Worked Examples

### 1NF violation

| roll | name | phones |
| :-: | --- | --- |
| 1 | Ali | 0300-111, 0321-222 |

`phones` holds **two values** in one cell. **Fix:** one row per phone, or a separate `Phone(roll, phone)` table.

Row count check: if Ali has 2 phones, Sara 1 and Bilal 3, the 1NF table has 2 + 1 + 3 = **6** rows (one per phone), not 3.

### 2NF violation (partial dependency)

**OrderItem(order\_id, product\_id, product\_name, qty)**, key = **(order\_id, product\_id)**

- `{order_id, product_id} → qty` (full, OK).
- `product_id → product_name` is **partial** (depends on part of the key). ❌

**Decompose:** `Product(product_id, product_name)` and `OrderItem(order_id, product_id, qty)`.

*A table whose key is a **single attribute** is automatically in 2NF.* (Strictly: when **every** candidate key is a single attribute.)

### 3NF violation (transitive dependency)

**Student(roll, name, dept\_id, dept\_name)**, key = roll

- `roll → dept_id` and `dept_id → dept_name` so `roll → dept_name` is **transitive**. ❌

**Decompose:** `Student(roll, name, dept_id)` and `Department(dept_id, dept_name)`.

### BCNF violation (3NF but not BCNF)

**Teaching(Student, Course, Teacher)** with FDs: `{Student, Course} → Teacher` and `Teacher → Course` (each teacher teaches one course).

- Candidate keys: **{Student, Course}** and **{Student, Teacher}**.
- `Teacher → Course`: Teacher is **not** a super key, but Course is **prime**, so the relation **is in 3NF but not BCNF**.

**Decompose:** `TeacherCourse(Teacher, Course)` and `StudentTeacher(Student, Teacher)`. The decomposition is **lossless**, but the FD `{Student, Course} → Teacher` is **no longer preserved** in one table.

A common wrong claim: "Teaching is not even in 2NF, because Course depends on Teacher, which is part of the key {Student, Teacher}." This is wrong: 2NF and 3NF only restrict **non-prime** attributes, and Course is prime.

### Recipe: finding the highest normal form
1. Find **all** candidate keys (7.3). Mark the prime attributes.
2. **2NF test:** is any non-prime attribute determined by a **proper part** of **any** candidate key? If yes, stop: **1NF**.
3. **3NF test:** for each FD X → A, is X a superkey or A prime? If some FD fails, stop: **2NF**.
4. **BCNF test:** for each FD, is X a superkey? If some FD fails: **3NF**. Otherwise **BCNF**.

Always go in this order and stop at the first failure.

### Worked example: four relations, four answers
| Relation and FDs | Keys | Test that fails first | Highest NF |
| --- | --- | --- | --- |
| R(A,B,C,D): AB → CD, B → C | AB | B → C: C non-prime, B part of key | **1NF** |
| R(A,B,C,D): AB → CD, C → D | AB | C → D: C not superkey, D non-prime | **2NF** |
| R(A,B,C,D): AB → CD, D → A | AB, DB | D → A: D not superkey (but A prime) | **3NF** |
| R(A,B,C,D): A → BCD | A | none | **BCNF** |

Trace for the third row: D⁺ = {D, A}; DB⁺ = {D, B, A, C} = all, so DB is a key. A is in key AB, so A is prime. D → A passes 3NF (A prime) but fails BCNF (D not a superkey).

### Worked example: a full normalisation from 1NF to BCNF
**GradeReport(roll, name, course\_code, course\_title, instructor, office, marks)**

FDs: `roll → name`, `course_code → course_title, instructor`, `instructor → office`, `{roll, course_code} → marks`. Key = **(roll, course\_code)**.

**Step 1 — 2NF.** name depends on roll alone, and course_title and instructor depend on course_code alone: partial dependencies. Pull each out with its determinant:

| Table | Key | FDs inside |
| --- | --- | --- |
| Student(roll, name) | roll | roll → name |
| Course(course\_code, course\_title, instructor, office) | course\_code | course\_code → title, instructor; instructor → office |
| Marks(roll, course\_code, marks) | (roll, course\_code) | full dependency |

**Step 2 — 3NF.** Inside Course, `instructor → office` is transitive (instructor is not a key, office is not prime). Split it:

| Table | Key |
| --- | --- |
| Student(roll, name) | roll |
| Course(course\_code, course\_title, instructor) | course\_code |
| Instructor(instructor, office) | instructor |
| Marks(roll, course\_code, marks) | (roll, course\_code) |

**Step 3 — BCNF check.** In each table every determinant is the key, so all four are in BCNF. Every split shared a key of one part (roll, course_code, instructor), so the result is lossless, and every original FD sits inside one table.

## 7.6 Good Decomposition Properties

| Property | Meaning |
| --- | --- |
| **Lossless join** | Joining the pieces gives back **exactly** the original rows (no extra or missing). Needed: R1 ∩ R2 must be a **key of R1 or R2**. |
| **Dependency preserving** | Every FD can be checked **within a single table** without joins |

- **3NF** can **always** be reached with **lossless + dependency-preserving** decomposition.
- **BCNF** can always be reached **losslessly**, but **not always** dependency-preserving.

### Why does the lossless rule work?
When R1 and R2 are joined, rows are glued together on their shared columns. If the shared columns are a **key** of R2, each R1 row finds **exactly one** partner in R2, so nothing extra appears. If they are not a key of either part, one R1 row can match several R2 rows, and the join invents **spurious rows**. A lossy join never **drops** an original row (each row always matches its own pieces); it **adds** fake ones, and then you can no longer tell the real rows from the fake ones. That is the information that is "lost".

### Worked example: a lossy split, traced in SQL
Emp(emp, project, city) holds 3 rows, and city really belongs to the employee, not the project:

| emp | project | city |
| --- | --- | --- |
| Ali | P1 | Lahore |
| Sara | P1 | Karachi |
| Ali | P2 | Lahore |

Split into EP(emp, project) and PC(project, city). The shared column `project` is not a key of PC (P1 has two cities).
```sql
CREATE TABLE EP AS SELECT DISTINCT emp, project FROM Emp;
CREATE TABLE PC AS SELECT DISTINCT project, city FROM Emp;
SELECT EP.emp, EP.project, PC.city
FROM EP JOIN PC ON EP.project = PC.project;
```
| emp | project | city | real? |
| --- | --- | --- | --- |
| Ali | P1 | Karachi | spurious |
| Ali | P1 | Lahore | real |
| Ali | P2 | Lahore | real |
| Sara | P1 | Karachi | real |
| Sara | P1 | Lahore | spurious |

3 rows in, 5 rows out. The correct split shares the attribute that determines city: Emp(emp, city) and EP(emp, project), joined on emp, which is the key of Emp(emp, city).

### Worked example: checking both properties
R(A, B, C, D) with `A → B`, `B → C`, `C → D` (key A). Three candidate splits:

| Split | Lossless? | Preserves A → B? | B → C? | C → D? |
| --- | --- | --- | --- | --- |
| (A, B), (B, C), (C, D) | yes: B is key of (B, C), C is key of (C, D) | yes | yes | yes |
| (A, B), (A, C), (A, D) | yes: A is key of every part | yes | **no** | **no** |
| (A, B), (C, D) | **no**: no shared attribute | yes | no | yes |

The second split shows that **lossless does not imply dependency preserving**: B and C never sit in the same table, so "B → C" could only be checked with a join.

## 7.7 Decomposition Algorithms

### BCNF decomposition (always lossless)
1. Find an FD `X → Y` in R where X is **not** a superkey.
2. Replace R by **R1 = X ∪ Y** and **R2 = R − (Y − X)**. (R1 ∩ R2 = X, which is a key of R1, so this split is lossless.)
3. Repeat on any piece that is still not in BCNF.

**Worked example.** R(A, B, C, D, E) with `A → B`, `C → D`. Key: ACE (A, C and E never appear on a right side, and ACE⁺ = all).
| Step | Violating FD | Split into | Still to check |
| --- | --- | --- | --- |
| 1 | A → B (A⁺ = {A, B}) | (A, B) and (A, C, D, E) | (A, C, D, E) |
| 2 | C → D (C⁺ = {C, D}) | (C, D) and (A, C, E) | none |

Result: (A, B), (C, D), (A, C, E), all in BCNF, lossless, and here both FDs are kept.

**The order can matter.** For R(A, B, C, D) with `A → B`, `B → C` (key AD), splitting on B → C first gives (B, C), (A, B), (A, D) and keeps both FDs. Splitting on the derived FD A → C first gives (A, C), (A, B), (A, D), which is also BCNF and lossless but **loses B → C**.

### 3NF synthesis (always lossless and dependency preserving)
1. Find a **minimal cover** (single attributes on the right, no redundant FD, no extra attribute on a left side).
2. Make **one table per FD** (X and everything X determines in the cover).
3. If no table contains a candidate key, **add one table that is just a key**.
4. Drop any table whose attributes are all inside another table.

**Worked example.** R(A, B, C, D, E) with `A → B`, `A → C`, `B → C`, `D → E`. Key: AD.
| Step | Work |
| --- | --- |
| Minimal cover | A → C is redundant (A → B and B → C already give it). Cover: A → B, B → C, D → E |
| One table per FD | (A, B), (B, C), (D, E) |
| Key table | none of them contains AD, so add (A, D) |
| Result | (A, B), (B, C), (D, E), (A, D) |

Without the key table (A, D), the three tables could not be joined back correctly (the split would be lossy). If you forget to remove the redundant A → C, you may build (A, B, C), which still has B → C as a transitive dependency.

## 7.8 Beyond BCNF: 4NF and 5NF

A **multivalued dependency** `X ↠ Y` (written `X ->> Y` in plain text) says each X value has a **set** of Y values, independent of the other attributes.

**Worked example.** CourseInfo(course, lecturer, book). CS101 has 3 lecturers and 4 books, which are unrelated. To show that every lecturer can use every book, the table needs every pair: **3 × 4 = 12** rows for CS101. The table has no non-trivial FDs at all (its key is all three columns), so it **is in BCNF**, yet it is full of repetition.

4NF splits it into CourseLecturer(course, lecturer) and CourseBook(course, book): **3 + 4 = 7** rows. Independent facts are **added**, not multiplied, once they live apart.

**5NF** handles the rare case where a table can be rebuilt only by joining **three or more** projections, and no two of them are enough. This is called a **join dependency**.

*Analogy:* a restaurant menu that prints every starter next to every dessert, though you can pick them freely. List starters once and desserts once instead.

## 7.9 Denormalisation

Sometimes tables are **deliberately merged** (redundancy accepted) to **speed up reads** (fewer joins), common in **data warehouses** and reporting. The cost: more storage and risk of inconsistency.

### Worked example: the write cost
Design A stores city only in Customer. Design B keeps city in Customer and also copies it into every Orders row. Customer C7 has 120 orders and moves.

| Design | Rows to update |
| --- | --- |
| A (normalised) | 1 (the Customer row) |
| B (denormalised) | 1 + 120 = 121 |

The DBMS does not keep copies in step by itself. If you denormalise, you must update every copy in the **same transaction** (in application code or a trigger), or accept that copies may disagree.

### When is it reasonable?
| Good fit | Poor fit |
| --- | --- |
| Report tables loaded nightly and read all day | Order entry with many updates per second |
| Warehouse dimensions such as DateDim(date\_key, full\_date, month\_no, quarter), where month\_no → quarter is kept on purpose | Tables whose queries are already simple primary-key lookups |
| Stored totals (order\_total) kept in step inside the same transaction | Any copy that nobody is responsible for keeping in sync |

Denormalise **after** normalising, as a measured tuning step, never as a reason to skip design.

## 7.10 Common Mistakes to Avoid
1. **Testing 2NF against the primary key only.** Partial dependencies on **any** candidate key count (keys A and BC, with B → D, is only 1NF).
2. **Forgetting the "A is prime" escape.** An FD like Teacher → Course does not break 3NF when Course is prime.
3. **Thinking 3NF = BCNF.** All-prime relations are always 3NF but can still fail BCNF.
4. **Calling A ↔ B a violation.** If both are candidate keys, A → B and B → A are fine.
5. **Stopping the closure too early.** Keep looping until a full pass adds nothing; a composite left side like CD fires as soon as both C and D are present.
6. **Splitting on a non-key column.** A split on name, project or any non-unique column creates spurious rows.
7. **Believing "lossless" means "dependency preserving".** They are separate tests.
8. **Skipping the minimal cover in 3NF synthesis**, or forgetting the key table.
9. **Thinking a surrogate key fixes 3NF.** An auto-increment id gives a single-column key (so 2NF), but cust_id → cust_name is still transitive.
10. **Assuming BCNF means no redundancy at all.** Multivalued dependencies (4NF) can still repeat data.

## 7.11 Check Yourself (answers below)
1. R(A, B, C) has A → B and B → C. What is the highest normal form, and what is the fix?
2. R(A, B, C, D) has key AB and FDs AB → C and C → D. Which FD causes trouble, and which normal form does R reach?
3. R(P, Q, R) has PQ → R and R → P. Find the keys and the highest normal form.
4. R(A, B, C) has only A → B. Is the split (A, B), (B, C) lossless? Is (A, B), (A, C)?
5. A course has 5 lecturers and 2 independent textbooks. How many rows does it need before and after the 4NF split?
6. Why can 3NF always be reached with a dependency-preserving decomposition, while BCNF sometimes cannot?

**Answers:**

1. Key is A (single attribute), so 2NF. B → C is transitive (B not a superkey, C not prime), so it is 2NF, not 3NF. Fix: (A, B) and (B, C).
2. C → D: C is not a superkey and D is not prime. No partial dependency exists (A and B alone determine nothing), so R is in 2NF.
3. Keys PQ and QR (R gives P, then PQ gives the rest). All attributes are prime, so 3NF. R → P has a non-superkey left side, so not BCNF. Highest: 3NF.
4. (A, B), (B, C): shared B is a key of neither part, so lossy. (A, B), (A, C): shared A is the key of (A, B), so lossless.
5. Before: 5 x 2 = 10 rows. After: 5 + 2 = 7 rows.
6. 3NF synthesis builds one table per FD of the minimal cover, so every FD lives in some table by construction. BCNF must split away any non-superkey determinant even when that separates the attributes of another FD (as in Teaching, where {Student, Course} → Teacher is lost).

## 7.12 Quick Revision Box

- **1NF** atomic cells; **2NF** no partial dependency; **3NF** no transitive dependency; **BCNF** every determinant is a super key.
- 3NF condition: `X → A` has X a super key **or** A prime. BCNF: X **must** be a super key.
- Single-attribute key ⇒ automatically 2NF (when every candidate key is a single attribute). All-prime-attribute relations are always 3NF (but not always BCNF).
- Find keys first: attributes on no right side are in every key; X is a superkey when X⁺ = R; prime = in some candidate key.
- Recipe: keys → 2NF test (any key) → 3NF test → BCNF test; stop at the first failure.
- Normalisation removes **update, insertion, deletion** anomalies.
- Decomposition should be **lossless** (R1 ∩ R2 is a key of one part); ideally **dependency-preserving** (3NF always can; BCNF not always).
- A lossy join **adds** spurious rows; it never drops original rows.
- BCNF algorithm: split on a violating X → Y into (X ∪ Y) and (R − (Y − X)). 3NF synthesis: minimal cover, one table per FD, add a key table if needed.
- 4NF removes independent multivalued facts (rows go from a × b to a + b); 5NF removes join dependencies.
- Denormalise only for **read performance**, and keep every copy in step in the same transaction.

---

# 8. Subqueries

## 8.1 The Big Idea

A **subquery** (inner query / nested query) is a **SELECT inside another query**, written in **parentheses**. The inner result feeds the outer query.

Some questions cannot be answered in one step, because you need a number or a list **before** you can filter. A subquery lets you write both steps in one statement: the inner query works out the number or list, and the outer query uses it.

### Analogy: Two-step question

"Who earns more than the **average** salary?" You first compute the average (inner question), then compare everyone against it (outer question).

### Analogy: Asking the office clerk

Think of the outer query as you, and the subquery as a clerk you send to the filing room. Sometimes you send the clerk **once** ("bring me the average salary") and reuse the answer for everyone. Sometimes you must send the clerk **again for every person** ("bring me the average salary of *this person's* department"). The first kind is a **non-correlated** subquery, the second is **correlated**. Most exam questions on this topic test whether you can tell the two apart and trace them by hand.

> **How to study this chapter:** keep the sample tables below in front of you. For every query, write the inner result on paper first, then go through the outer rows one by one. That is exactly what the test asks you to do.

**Sample tables used in this chapter** (the same ones as in Chapter 1):

| dept\_id | dept\_name |
| :-: | --- |
| 1 | HR |
| 2 | IT |
| 3 | Sales |

| emp\_id | name | dept\_id | salary |
| :-: | --- | :-: | --: |
| 101 | Ali | 2 | 50000 |
| 102 | Sara | 2 | 70000 |
| 103 | Omar | 1 | 40000 |
| 104 | Zoya | NULL | 30000 |
| 105 | Hina | 1 | 45000 |

Remember the two awkward facts: **Zoya has no department (NULL)** and **Sales has no employees**. Almost every trick question on subqueries is built on one of them.

Useful numbers: total salary = 235000, so the overall average = 235000 / 5 = **47000**. HR average = (40000 + 45000) / 2 = **42500**. IT average = (50000 + 70000) / 2 = **60000**.

## 8.2 Kinds of Subqueries

| Kind | Returns | Used with |
| --- | --- | --- |
| **Scalar** | **One value** (1 row, 1 column) | `=`, `>`, `<`, anywhere a value fits |
| **Row** | One row, many columns | `(a, b) = (SELECT ...)` |
| **Column / multi-row** | One column, many rows | `IN`, `ANY`, `ALL`, `EXISTS` |
| **Table (derived table)** | Full table | In the `FROM` clause with an alias |

**Placement:** `WHERE`, `HAVING`, `FROM`, `SELECT` list; also inside `INSERT`, `UPDATE`, `DELETE`.

### Why does the shape matter?
The **operator around** the subquery decides what shape it must have:
- `salary > ( ... )` compares **one value with one value**, so the subquery must be **scalar**.
- `dept_id IN ( ... )` compares one value with **a list**, so the subquery must return **one column** (any number of rows).
- `FROM ( ... ) t` reads the result **as a table**, so it may have many rows and many columns.

If the shape does not fit the operator, the query fails (for example, a scalar subquery that returns two rows, or `IN` with a two-column subquery).

### Worked examples: one of each kind

```sql
-- Scalar: one value (47000)
SELECT name FROM Employee WHERE salary > (SELECT AVG(salary) FROM Employee);

-- Row: one row, two columns (2, 70000)
SELECT name FROM Employee
WHERE (dept_id, salary) = (SELECT dept_id, MAX(salary) FROM Employee WHERE dept_id = 2 GROUP BY dept_id);
-- Output: Sara

-- Column: one column, many rows (2, 2, 1, NULL, 1)
SELECT dept_name FROM Department WHERE dept_id IN (SELECT dept_id FROM Employee);
-- Output: HR, IT

-- Table (derived table): many rows and columns, named t
SELECT * FROM (SELECT dept_id, COUNT(*) AS n FROM Employee GROUP BY dept_id) t;
-- Output: (1, 2), (2, 2), (NULL, 1) in some order
```

### A subquery in the SELECT list
A subquery in the SELECT list must be **scalar**: each output row has one cell for it. If it finds **no row**, the cell is **NULL**. If it finds **two or more rows**, standard SQL raises an error.

```sql
SELECT d.dept_name,
       (SELECT COUNT(*) FROM Employee e WHERE e.dept_id = d.dept_id) AS staff
FROM Department d;
```

| dept\_name | staff |
| --- | :-: |
| HR | 2 |
| IT | 2 |
| Sales | **0** |

Sales shows **0**, not NULL, because `COUNT(*)` of no rows is 0. (`SUM`, `AVG`, `MAX`, `MIN` of no rows give NULL.) Note also that a SELECT-list subquery **never removes rows**: all three departments appear.

## 8.3 Non-correlated Subqueries (run once)

The inner query is **independent** and runs **once**.

```sql
-- Above average salary (average = 47000)
SELECT name FROM Employee
WHERE salary > (SELECT AVG(salary) FROM Employee);
```

**Output:** Ali (50000), Sara (70000)

```sql
-- Second highest salary
SELECT MAX(salary) FROM Employee
WHERE salary < (SELECT MAX(salary) FROM Employee);
```

**Output:** 50000

```sql
-- Employees of the IT department
SELECT name FROM Employee
WHERE dept_id IN (SELECT dept_id FROM Department WHERE dept_name = 'IT');
```

**Output:** Ali, Sara

```sql
-- Derived table: departments whose average salary exceeds 45000
SELECT dept_id, avg_sal
FROM (SELECT dept_id, AVG(salary) AS avg_sal FROM Employee GROUP BY dept_id) t
WHERE avg_sal > 45000;
```

**Output:** dept 2, 60000 (HR averages 42500; the NULL group averages 30000)

### Why does it run only once?
The inner query does not mention any column of the outer row. Its answer is therefore the **same for every outer row**, so the DBMS works it out once and reuses that one value (or list). You can test this yourself: if you could cut the subquery out and run it on its own, it is non-correlated.

### Worked example: tracing "above average"
1. Inner query: AVG(salary) = 235000 / 5 = **47000**. It is now as if the query said `WHERE salary > 47000`.
2. Outer query, row by row:

| name | salary | salary > 47000? |
| --- | --: | :-: |
| Ali | 50000 | yes |
| Sara | 70000 | yes |
| Omar | 40000 | no |
| Zoya | 30000 | no |
| Hina | 45000 | no |

Result: **Ali, Sara**.

### Worked example: second highest, and going one level deeper
`SELECT MAX(salary) FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee)`
1. Inner: MAX = **70000**.
2. Outer keeps salaries below 70000: 50000, 40000, 30000, 45000. Their MAX is **50000**.

To get the **third** highest, nest once more:

```sql
SELECT MAX(salary) FROM Employee
WHERE salary < (SELECT MAX(salary) FROM Employee
                WHERE salary < (SELECT MAX(salary) FROM Employee));
-- innermost 70000, middle 50000, outer 45000
```

Each extra level removes the current top value. For nested non-correlated subqueries the **innermost runs first**, because the level above needs its answer.

### Worked example: the IN list
`SELECT name FROM Employee WHERE dept_id IN (SELECT dept_id FROM Department WHERE dept_name = 'IT')`
1. Inner list: **(2)**.
2. Outer: Ali (2) yes, Sara (2) yes, Omar (1) no, Zoya (NULL) no (NULL = 2 is unknown), Hina (1) no.

Result: **Ali, Sara**.

### Worked example: the derived table, step by step
1. The inner query builds a small temporary table **t**:

| dept\_id | avg\_sal |
| :-: | --: |
| 1 | 42500 |
| 2 | 60000 |
| NULL | 30000 |

2. The outer query treats **t** like any table and keeps rows with avg\_sal > 45000: only **(2, 60000)**.

Why is a derived table needed here? `WHERE AVG(salary) > 45000` is illegal (WHERE cannot hold an aggregate). You either use `HAVING AVG(salary) > 45000`, or compute the averages first in a derived table and filter them with an ordinary WHERE. The derived table is also how you take an **aggregate of an aggregate**, for example the highest department average:

```sql
SELECT MAX(avg_sal)
FROM (SELECT dept_id, AVG(salary) AS avg_sal FROM Employee GROUP BY dept_id) t;
-- 60000
```

### A subquery inside HAVING
```sql
-- Departments whose average salary is above the company average (47000)
SELECT dept_id FROM Employee
GROUP BY dept_id
HAVING AVG(salary) > (SELECT AVG(salary) FROM Employee);
-- Group averages: 1 -> 42500, 2 -> 60000, NULL -> 30000. Output: 2
```

## 8.4 Correlated Subqueries (run per row)

The inner query **refers to a column of the outer query**, so it is **re-evaluated for every outer row**.

```sql
-- Employees earning more than the average of THEIR OWN department
SELECT name FROM Employee e
WHERE salary > (SELECT AVG(salary) FROM Employee WHERE dept_id = e.dept_id);
```

**Trace:** IT average 60000 → Sara (70000) qualifies; HR average 42500 → Hina (45000) qualifies; Zoya has a NULL department, so the inner average is **NULL** and the comparison is unknown → excluded. **Output:** Sara, Hina

|  | Non-correlated | Correlated |
| --- | --- | --- |
| Depends on outer query | No | **Yes** |
| Executions | **Once** | **Once per outer row** |
| Speed | Usually faster | Can be slow (optimisers often rewrite as joins) |

### Why does it run once per row?
`e.dept_id` is a value from the **current outer row**. When the outer query moves to the next employee, `e.dept_id` may change, so the inner question changes too. The subquery cannot be run on its own (try it: `e.dept_id` would be unknown), and that is the quickest way to recognise a correlated subquery.

### Worked example: the full per-row trace

| Outer row | e.dept\_id | Inner query becomes | Inner result | salary > result? |
| --- | :-: | --- | --: | :-: |
| Ali 50000 | 2 | AVG where dept\_id = 2 | 60000 | no |
| Sara 70000 | 2 | AVG where dept\_id = 2 | 60000 | **yes** |
| Omar 40000 | 1 | AVG where dept\_id = 1 | 42500 | no |
| Zoya 30000 | NULL | AVG where dept\_id = NULL | NULL (no row matches) | unknown → dropped |
| Hina 45000 | 1 | AVG where dept\_id = 1 | 42500 | **yes** |

Result: **Sara, Hina**. Zoya is dropped even though she is "alone in her department", because `dept_id = NULL` is never TRUE.

### Worked example: the top earner of each department
```sql
SELECT name FROM Employee e
WHERE salary = (SELECT MAX(salary) FROM Employee e2 WHERE e2.dept_id = e.dept_id);
```
HR max 45000 → Hina; IT max 70000 → Sara; Zoya → inner MAX is NULL → dropped. **Output:** Hina, Sara.

### Worked example: a correlation bug (very common in exams)
```sql
SELECT name FROM Employee e
WHERE salary > (SELECT AVG(salary) FROM Employee WHERE dept_id = dept_id);   -- forgot "e."
```
An unqualified column name inside a subquery refers to the **nearest** table, here the inner Employee. So `dept_id = dept_id` compares each inner row with **itself**: TRUE for the four rows with a department and unknown for Zoya. The subquery is no longer correlated; it is simply the average of 50000, 70000, 40000, 45000 = **51250**. Only Sara earns more. Always qualify the outer column: `dept_id = e.dept_id`.

### How slow can a correlated subquery be?
Suppose Customer has 10,000 rows and Orders has 50,000 rows with no index. If the correlated subquery scans all of Orders for every customer:

10,000 × 50,000 = **500,000,000** row reads.

A version that reads Orders **once** (a join, or a non-correlated `IN`) reads about **50,000** rows. That is why optimisers often rewrite correlated subqueries as joins, and why an **index** on the correlated column (`Orders.cid`) helps so much.

### Rewriting a correlated subquery as a join
```sql
-- Same result as the "own department average" query above
SELECT e.name
FROM Employee e
JOIN (SELECT dept_id, AVG(salary) AS a FROM Employee GROUP BY dept_id) d
  ON e.dept_id = d.dept_id
WHERE e.salary > d.a;
-- Output: Sara, Hina
```
The averages are computed **once per department** instead of once per employee. Zoya still disappears, because in the join `NULL = NULL` is not TRUE.

## 8.5 IN, ANY, ALL, EXISTS

| Operator | True when |
| --- | --- |
| `x IN (subquery)` | x equals **any** value in the list |
| `x > ANY (subquery)` | x is greater than **at least one** value (same as `> MIN`) |
| `x > ALL (subquery)` | x is greater than **every** value (same as `> MAX`) |
| `EXISTS (subquery)` | The subquery returns **at least one row** (the selected columns do not matter) |
| `NOT EXISTS` | The subquery returns **no rows** |

```sql
-- Earn more than EVERY HR employee (HR salaries: 40000, 45000)
SELECT name FROM Employee
WHERE salary > ALL (SELECT salary FROM Employee WHERE dept_id = 1);
```

**Output:** Ali, Sara

```sql
-- Departments with NO employees
SELECT dept_name FROM Department d
WHERE NOT EXISTS (SELECT 1 FROM Employee e WHERE e.dept_id = d.dept_id);
```

**Output:** Sales

### Analogy: ANY versus ALL
"Can you lift **any** of these boxes?" You only need to manage the lightest one. "Can you lift **all** of these boxes?" You must manage the heaviest one. So `> ANY` is about the **minimum** and `> ALL` is about the **maximum**.

### Worked example: ANY and ALL on a number line
The HR salaries are (40000, 45000).

| Employee | salary | > ANY (beats 40000?) | > ALL (beats 45000?) |
| --- | --: | :-: | :-: |
| Ali | 50000 | yes | yes |
| Sara | 70000 | yes | yes |
| Omar | 40000 | no (40000 is not > 40000) | no |
| Zoya | 30000 | no | no |
| Hina | 45000 | yes | no (45000 is not > 45000) |

So `salary > ANY (...)` returns **Ali, Sara, Hina** and `salary > ALL (...)` returns **Ali, Sara**.

Other useful equivalences:
- `= ANY` is the same as `IN`.
- `<> ALL` is the same as `NOT IN`.
- `<> ANY` is **not** NOT IN. It is TRUE if x differs from **at least one** value, which is almost always true.
- `>= ALL` picks the maximum itself (Sara, because 70000 >= 70000), while `> ALL` over the whole salary column returns nobody.

### What happens with an empty list?

| Test on an empty subquery result | Result | Why |
| --- | --- | --- |
| `x IN ()` / `x > ANY ()` | FALSE | There is no value to match or beat |
| `x > ALL ()` | **TRUE** | No value breaks the rule ("vacuously true") |
| `x > (SELECT MAX(...))` | unknown | MAX of no rows is NULL |
| `EXISTS ()` | FALSE | No row came back |
| `NOT EXISTS ()` | TRUE | No row came back |

Example: Sales (dept 3) has no employees. `salary > ALL (SELECT salary FROM Employee WHERE dept_id = 3)` returns **all five** employees, but `salary > (SELECT MAX(salary) FROM Employee WHERE dept_id = 3)` returns **none**. So "`> ALL` is the same as `> MAX`" holds only when the list is non-empty and has no NULLs.

### Worked example: EXISTS with and without correlation
```sql
-- Correlated: departments that have at least one employee
SELECT dept_name FROM Department d
WHERE EXISTS (SELECT 1 FROM Employee e WHERE e.dept_id = d.dept_id);
-- HR, IT

-- NOT correlated: the inner query ignores d completely
SELECT dept_name FROM Department
WHERE EXISTS (SELECT 1 FROM Employee WHERE salary > 60000);
-- HR, IT, Sales  (Sara earns 70000, so EXISTS is TRUE for every department)
```
Without the link `e.dept_id = d.dept_id`, EXISTS asks the same question for every outer row and gives the same answer every time.

### Worked example: "every employee" and the empty department
```sql
-- Departments where EVERY employee earns at least 45000
SELECT dept_name FROM Department d
WHERE NOT EXISTS (SELECT 1 FROM Employee e
                  WHERE e.dept_id = d.dept_id AND e.salary < 45000);
```
HR has Omar (40000) → dropped. IT (50000, 70000) → kept. Sales has nobody, so nobody earns below 45000 → **kept**. Output: **IT, Sales**. "For all" over an empty group is always TRUE; if that is not what you want, also require EXISTS (an employee in the department).

The same "double negative" idea answers "for all" questions such as "students who take **every** course": *there is no course that the student does not take*, written as `NOT EXISTS (... NOT EXISTS (...))`. In relational-algebra terms this is **division**; a plain EXISTS is a **semi-join** and NOT EXISTS an **anti-join**.

### The `NOT IN` + NULL trap ⚠️

```sql
SELECT dept_name FROM Department
WHERE dept_id NOT IN (SELECT dept_id FROM Employee);   -- returns NOTHING!
```

`Employee.dept_id` contains a **NULL** (Zoya). `3 NOT IN (2, 2, 1, NULL, 1)` is **UNKNOWN**, not true, so **no rows** come back. Use **`NOT EXISTS`** (or filter `WHERE dept_id IS NOT NULL` inside) instead.

### Why does one NULL break NOT IN?
`x NOT IN (a, b, c)` means `x <> a AND x <> b AND x <> c`. Work it out for Sales (3):

| Part | Value |
| --- | --- |
| 3 <> 2 | TRUE |
| 3 <> 2 | TRUE |
| 3 <> 1 | TRUE |
| 3 <> NULL | **UNKNOWN** |
| 3 <> 1 | TRUE |
| TRUE AND ... AND UNKNOWN | **UNKNOWN** |

WHERE keeps only TRUE rows, so Sales is dropped, and the same happens to every other department. The two safe fixes:

```sql
SELECT dept_name FROM Department
WHERE dept_id NOT IN (SELECT dept_id FROM Employee WHERE dept_id IS NOT NULL);   -- Sales

SELECT dept_name FROM Department d
WHERE NOT EXISTS (SELECT 1 FROM Employee e WHERE e.dept_id = d.dept_id);         -- Sales
```

Two related facts students often mix up:
- A NULL in the list does **not** break plain `IN`. `dept_id IN (2, 2, 1, NULL, 1)` is still TRUE for 1 and 2, so HR and IT are returned.
- A NULL in the **outer** column is dropped by both IN and NOT IN: Zoya's `NULL NOT IN (1)` is unknown, so `WHERE dept_id NOT IN (SELECT dept_id FROM Department WHERE dept_name = 'HR')` returns Ali and Sara, not Zoya.

### IN versus JOIN: duplicates
```sql
SELECT name FROM Employee WHERE emp_id IN (SELECT ...);     -- each outer row at most once
SELECT e.name FROM Employee e JOIN ... ON ...;              -- one row per match
```
`IN` and `EXISTS` only ask "is there a match?", so an outer row appears **at most once**. A join pairs the outer row with **every** match, so a customer with two orders appears twice. When you rewrite a subquery as a join, you may need `DISTINCT`.

## 8.6 Subqueries That Change Data

Subqueries also work inside `INSERT`, `UPDATE` and `DELETE`.

```sql
-- UPDATE: raise everyone earning below the average (47000)
UPDATE Employee SET salary = salary + 5000
WHERE salary < (SELECT AVG(salary) FROM Employee);
```
The average is taken from the data **as it was before the update** (47000), so Omar, Zoya and Hina each get 5000. Total salary goes from 235000 to **250000**.

```sql
-- UPDATE with a correlated subquery in SET (assume Department has a headcount column)
UPDATE Department
SET headcount = (SELECT COUNT(*) FROM Employee e WHERE e.dept_id = Department.dept_id);
-- HR 2, IT 2, Sales 0
```

```sql
-- DELETE: remove departments with no employees
DELETE FROM Department
WHERE NOT EXISTS (SELECT 1 FROM Employee e WHERE e.dept_id = Department.dept_id);
-- Sales is deleted, 2 departments remain
```

```sql
-- INSERT ... SELECT: copy the high earners into another table
INSERT INTO HighEarner (emp_id, name)
SELECT emp_id, name FROM Employee
WHERE salary > (SELECT AVG(salary) FROM Employee);
-- copies Ali and Sara (2 rows)
```

## 8.7 Rules and Tips

- A **scalar** subquery that returns **more than one row** causes an **error**.
- The subquery must be in **parentheses**; `ORDER BY` is normally **not allowed** inside (unless with `LIMIT`/`TOP`).
- A **derived table** in `FROM` **needs an alias**.
- Many subqueries can be rewritten as **joins**; joins are often faster, subqueries are often **clearer**.
- Subqueries can nest several levels deep; the **innermost runs first** (for non-correlated ones).

More rules worth knowing:
- A scalar subquery that returns **no row** is not an error; it gives **NULL**. So `salary > (SELECT salary FROM Employee WHERE name = 'Bilal')` returns nothing when there is no Bilal.
- `IN` with a subquery needs **exactly one column**; `WHERE id IN (SELECT id, name ...)` is an error.
- Aggregates cannot appear in `WHERE`; put a subquery comparison on an aggregate in `HAVING`.
- Always qualify outer columns inside a correlated subquery (`e.dept_id`), or the name may silently bind to the inner table.
- **DBMS note:** standard SQL (PostgreSQL, Oracle, SQL Server) raises an error when a scalar subquery returns several rows. **SQLite** quietly uses the first row instead, which can hide a bug. MySQL insists on derived-table aliases; SQLite and PostgreSQL 16+ are lenient. Answer exam questions by the **standard** rules.

## 8.8 Common Mistakes to Avoid

1. **Using `=` with a subquery that can return several rows.** Use `IN` (or `= ANY`) for a list.
2. **Using `NOT IN` on a column that may hold NULL.** One NULL makes the whole result empty; use `NOT EXISTS`.
3. **Forgetting the correlation.** `EXISTS (SELECT 1 FROM Employee WHERE salary > 60000)` is TRUE for every outer row; link it with `e.dept_id = d.dept_id`.
4. **Writing `dept_id = dept_id` instead of `dept_id = e.dept_id`.** The unqualified name binds to the inner table, so the test compares a row with itself.
5. **Mixing up ANY and ALL.** `> ANY` = beat the smallest; `> ALL` = beat the largest.
6. **Thinking `<> ANY` means NOT IN.** NOT IN is `<> ALL`.
7. **Expecting 0 from SUM or AVG over no rows.** They give NULL; only `COUNT` gives 0. Use `COALESCE(..., 0)` when you need 0.
8. **Forgetting the alias on a derived table**: `FROM (SELECT ...) t`, not `FROM (SELECT ...)`.
9. **Putting an aggregate in WHERE**: `WHERE AVG(salary) > ...` is illegal; use `HAVING`.
10. **Expecting IN and JOIN to return the same number of rows.** A join repeats the outer row once per match.
11. **Forgetting empty groups.** `NOT EXISTS (... salary < 45000)` keeps a department with no employees at all.

## 8.9 Check Yourself (answers below)

1. Is `SELECT name FROM Employee WHERE salary > (SELECT AVG(salary) FROM Employee WHERE dept_id = 1)` correlated or non-correlated, and what does it return?
2. What does `SELECT name FROM Employee WHERE salary > ANY (SELECT salary FROM Employee WHERE dept_id = 2)` return?
3. Why does `SELECT dept_name FROM Department WHERE dept_id NOT IN (SELECT dept_id FROM Employee)` return no rows, and how do you fix it?
4. What does `SELECT dept_name, (SELECT MAX(salary) FROM Employee e WHERE e.dept_id = d.dept_id) FROM Department d` show for Sales?
5. Sales has no employees. How many rows does `SELECT name FROM Employee WHERE salary > ALL (SELECT salary FROM Employee WHERE dept_id = 3)` return?
6. A query uses `WHERE dept_id = (SELECT dept_id FROM Department WHERE dept_name IN ('HR', 'IT'))`. What goes wrong in standard SQL, and what is the fix?

**Answers:**

1. Non-correlated (it uses only the constant 1). The inner query gives HR's average 42500 once. Salaries above 42500: Ali, Sara, Hina.
2. IT salaries are (50000, 70000), so `> ANY` means "> 50000" (beat the smallest). Only Sara (70000) qualifies.
3. Employee.dept_id contains NULL (Zoya), so every `x NOT IN (..., NULL, ...)` is UNKNOWN, never TRUE. Fix: add `WHERE dept_id IS NOT NULL` inside the subquery, or use `NOT EXISTS (SELECT 1 FROM Employee e WHERE e.dept_id = d.dept_id)`. Either way the result is Sales.
4. NULL. The subquery finds no employee in Sales, and MAX of no rows is NULL. (HR shows 45000 and IT shows 70000.)
5. All 5 rows. `> ALL` over an empty list is TRUE because no value breaks the rule.
6. The subquery returns two rows (1 and 2), but `=` needs one value, so standard SQL raises an error. Replace `=` with `IN`; the query then returns Ali, Sara, Omar and Hina.

## 8.10 Quick Revision Box

- Subquery = SELECT inside parentheses; scalar (1 value), row (1 row, many columns), column (list), table (derived).
- Non-correlated: runs **once** (you could run it on its own). Correlated: uses outer columns, runs **per row**.
- `IN` = equals any; `> ANY` = greater than the min; `> ALL` = greater than the max; `EXISTS` = at least one row.
- `= ANY` is `IN`; `<> ALL` is `NOT IN`; `<> ANY` is **not** NOT IN.
- **`NOT IN` with a NULL in the list returns nothing**; prefer `NOT EXISTS`. A NULL in the list does not hurt plain `IN`.
- Empty list: `> ALL` is TRUE, `> ANY` and `IN` are FALSE, MAX/SUM/AVG give NULL, COUNT gives 0.
- Scalar subquery returning many rows → error; returning no row → NULL. Derived tables need an alias.
- In a correlated subquery, qualify the outer column (`e.dept_id`), or it binds to the inner table.
- IN/EXISTS return each outer row once; a JOIN repeats it per match.
- Correlated over n × m rows can mean n × m reads; a join or an index usually fixes the speed.

---

# 9. Transactions and Concurrency

## 9.1 The Big Idea

A **transaction** is a **group of database operations treated as one unit of work**: either **all** happen or **none** do. **Concurrency control** keeps many users working **at the same time** without corrupting data.

Two different dangers are handled in this chapter:
1. **Failures.** A crash, a power cut or an error can stop a transaction halfway. The database must never be left half-changed.
2. **Other users.** Hundreds of transactions run at once. If their steps mix in the wrong way, one user's work can overwrite or confuse another's.

Transactions solve the first problem. Concurrency control (locks, timestamps, versions) solves the second. Most NSCT questions on this topic ask you to **trace** what happens: what value ends up in a row, whether a schedule is safe, who waits and who is aborted. This chapter shows you how to do each trace step by step.

### Analogy: Bank transfer

Moving Rs. 500 from account A to B is two steps (debit A, credit B). If the system crashes after the debit, the money would vanish. A transaction guarantees both steps happen, or the debit is **undone**.

```sql
START TRANSACTION;
UPDATE Account SET balance = balance - 500 WHERE acc_no = 'A';
UPDATE Account SET balance = balance + 500 WHERE acc_no = 'B';
COMMIT;            -- make permanent  (ROLLBACK; would undo everything)
```

`START TRANSACTION` is the SQL standard spelling. PostgreSQL, MySQL and SQLite also accept `BEGIN;`, which the examples below use.

### Why does it work like this?
The DBMS does not change data "for real" until COMMIT. Before every change it writes a note in a **log**: the old value (so it can undo) and the new value (so it can redo). If anything goes wrong before COMMIT, it reads the log backwards and puts every old value back. That is why a transaction can promise "all or nothing".

## 9.2 ACID Properties

| Property | Meaning | Ensured by |
| --- | --- | --- |
| **Atomicity** | **All or nothing** | Transaction manager, **undo log** (rollback) |
| **Consistency** | Moves the DB from one **valid state to another** (all constraints hold) | Integrity constraints + the programmer |
| **Isolation** | Concurrent transactions behave **as if run one after another** | **Concurrency control** (locks, MVCC) |
| **Durability** | Once **committed**, changes **survive crashes** | **Recovery manager**, write-ahead **redo log** |

### Why each property needs its own mechanism
- **Atomicity** is about a transaction that did **not** finish. The undo log holds the old values (before-images), so the DBMS can reverse every change.
- **Consistency** is partly your job. The DBMS checks only the rules it knows (PRIMARY KEY, FOREIGN KEY, CHECK, NOT NULL). If your program subtracts 500 from A but adds 50 to B, no declared rule is broken, so the DBMS happily commits the wrong amounts.
- **Isolation** is about **other** transactions running at the same time. Locks or row versions stop them seeing or overwriting each other's half-done work.
- **Durability** is about a transaction that **did** finish. With write-ahead logging, the DBMS reports "COMMIT successful" only after the transaction's **log records and commit record** are on disk. The changed data pages can stay in memory and be written later, because after a crash the redo log can rebuild them.

### Worked example: which property is at work?
| Situation | Property |
| --- | --- |
| Crash after the debit, before the credit; after restart A has its old balance | Atomicity (undo) |
| "Order placed" shown after COMMIT; power cut; order still there after restart | Durability (redo) |
| Two clerks update the same stock row at once; neither loses the other's change | Isolation |
| `CHECK (balance >= 0)` rejects a withdrawal that would make the balance -50 | Consistency |

*Analogy: atomicity is the "undo" button, durability is "saved to disk", isolation is "a fitting room with a door", and consistency is "the shop's rules about what may be sold".*

## 9.3 Transaction States

**Active** → **Partially committed** (last statement done) → **Committed** (changes made permanent). From Active or Partially committed a failure leads to **Failed** → **Aborted** (rolled back; restart or kill).

```
            last statement done           commit made permanent
  Active  ------------------->  Partially  ------------------->  Committed
    |                           committed
    | failure                       | failure
    v                               v
  Failed  ------- rollback ------->  Aborted  (restart as a new transaction, or kill)
```

Why is there a "partially committed" state? Because running the last statement is not the same as making the work permanent. Until the commit record is safely on disk, a failure can still happen, and then the transaction goes to Failed, not Committed.

- `COMMIT` = make permanent. `ROLLBACK` = undo all. `SAVEPOINT s1` / `ROLLBACK TO s1` = undo only part.

### Savepoints: a partial undo
A savepoint is a bookmark inside a transaction. `ROLLBACK TO SAVEPOINT s1` undoes only the work done **after** s1, and the transaction **stays open**. `RELEASE SAVEPOINT s1` just forgets the bookmark; it does **not** commit anything.

**Worked example 1** (table Item starts empty):
```sql
BEGIN;
INSERT INTO Item VALUES (1, 'pen');
SAVEPOINT s1;
INSERT INTO Item VALUES (2, 'ink');
ROLLBACK TO SAVEPOINT s1;     -- undoes row 2 only
INSERT INTO Item VALUES (3, 'cap');
COMMIT;                       -- rows 1 and 3 are saved
```

**Worked example 2** (nested savepoints; A = 1000, B = 200 at the start):
```sql
BEGIN;
UPDATE Account SET bal = bal - 300 WHERE acc = 'A';
SAVEPOINT s1;
UPDATE Account SET bal = bal + 300 WHERE acc = 'B';
SAVEPOINT s2;
UPDATE Account SET bal = bal - 100 WHERE acc = 'B';
ROLLBACK TO SAVEPOINT s1;
COMMIT;
```
| Step | A | B | Note |
| --- | --- | --- | --- |
| after first UPDATE | 700 | 200 | before s1 |
| after second UPDATE | 700 | 500 | after s1 |
| after third UPDATE | 700 | 400 | after s2 |
| ROLLBACK TO s1 | 700 | 200 | undoes everything after s1, including the work after s2 |
| COMMIT | 700 | 200 | final |

Rolling back to an **earlier** savepoint also wipes out every later savepoint.

**Worked example 3** (RELEASE is not COMMIT):
```sql
BEGIN;
UPDATE Seat SET booked = 1 WHERE no = 'A1';
SAVEPOINT s1;
UPDATE Seat SET booked = 1 WHERE no = 'A2';
RELEASE SAVEPOINT s1;
ROLLBACK;                     -- both bookings are undone
```

## 9.4 Concurrency Problems

Example: balance = 100. T1 adds 50, T2 subtracts 30 at the same time. The correct final value is **120**.

| Problem | What goes wrong |
| --- | --- |
| **Lost update** | T1 reads 100, T2 reads 100, T1 writes 150, T2 writes **70**. T1's update is **lost** (final 70, not 120). |
| **Dirty read** | T2 reads a value that T1 **changed but has not committed**; T1 then rolls back, so T2 used **data that never existed**. |
| **Non-repeatable read** | T1 reads a row twice; T2 **updates/commits** in between, so the two reads **differ**. |
| **Phantom read** | T1 runs the same query twice; T2 **inserts** a new matching row in between, so a **new row appears**. |

### Why does a lost update happen?
Each transaction computes its new value from **its own earlier read**. If the other transaction writes in between, that read is stale, and the later write simply replaces the earlier one. Writes **overwrite**; they never add up.

### Worked example: tracing a lost update
Stock = 200. T1 adds 70, T2 removes 40. Order of steps: R1, R2, W1, W2.

| Step | T1's copy | T2's copy | Stock in table |
| --- | --- | --- | --- |
| R1 | 200 | | 200 |
| R2 | 200 | 200 | 200 |
| W1 (200 + 70) | | | 270 |
| W2 (200 - 40) | | | **160** |

Correct serial result: 200 + 70 - 40 = 230. T1's +70 is lost because T2 wrote last, using its stale 200. **Trick:** the final value is always "start value + the change of whoever wrote LAST".

### How to tell the read problems apart
| Clue in the question | Problem |
| --- | --- |
| The other transaction later **rolls back** | Dirty read |
| The **same row** gives a different value the second time | Non-repeatable read |
| A **new row** appears (COUNT goes up, a new name is listed) | Phantom read |
| Two transactions **both write** the same item from stale reads | Lost update |

*Analogy: a dirty read is reading a draft letter that the writer then tears up; a phantom is counting people in a room and finding one more on the recount because someone walked in.*

## 9.5 Isolation Levels (SQL standard)

| Level | Dirty read | Non-repeatable read | Phantom |
| --- | :-: | :-: | :-: |
| **READ UNCOMMITTED** | possible | possible | possible |
| **READ COMMITTED** | **prevented** | possible | possible |
| **REPEATABLE READ** | prevented | **prevented** | possible |
| **SERIALIZABLE** | prevented | prevented | **prevented** |

Higher isolation = **more correctness**, **less concurrency/performance**. Common defaults: PostgreSQL, SQL Server and Oracle use **READ COMMITTED**; MySQL InnoDB uses **REPEATABLE READ**.

```sql
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;   -- standard syntax, before the transaction's first statement
```

### How to choose: find the lowest level that is enough
1. List the anomalies that would hurt the application.
2. Pick the **lowest** row of the table where all of them are "prevented".

| Requirement | Lowest level |
| --- | --- |
| Never show data that may be rolled back; small changes between refreshes are fine | READ COMMITTED |
| The same row read twice must give the same value; new rows do not matter | REPEATABLE READ |
| A repeated query must return exactly the same set of rows | SERIALIZABLE |

Why not always use SERIALIZABLE? Because it holds more locks for longer (or aborts more transactions at validation), so throughput drops and the application must be ready to retry.

### Worked example: a wrong total at READ COMMITTED
A = 500 and B = 300 (true total 800). A report reads A, then B. In between, a transfer of 100 from A to B commits.

| Step | Report reads | A | B |
| --- | --- | --- | --- |
| report reads A | 500 | 500 | 300 |
| transfer commits | | 400 | 400 |
| report reads B | 400 | 400 | 400 |

The report adds 500 + 400 = **900**. Both values were committed, so READ COMMITTED allows it; they were just committed at different moments. A snapshot (MVCC) or SERIALIZABLE would give 800.

## 9.6 Schedules and Serializability

- A **schedule** is the **interleaved order** of operations of several transactions.
- **Serial schedule:** one transaction completes before the next starts (always correct, but slow).
- **Serializable schedule:** interleaved, but **equivalent to some serial schedule** (correct and faster).
- **Conflicting operations:** two operations from **different transactions** on the **same item**, where **at least one is a write** (R–W, W–R, W–W).
- **Conflict serializable** if the **precedence graph** (edge Ti → Tj when an operation of Ti conflicts with a *later* one of Tj) has **no cycle**.
- Reading alone never conflicts (R–R is safe).

Notation used in questions: `r1(A)` = T1 reads A, `w2(B)` = T2 writes B, `c1` = T1 commits, `a1` = T1 aborts.

### Why does a cycle mean "not serializable"?
An edge T1 → T2 says "in any equivalent serial order, T1 must come before T2", because swapping two conflicting operations would change a value someone reads or the final value. If the graph has T1 → T2 **and** T2 → T1, T1 would have to come both before and after T2. No serial order can do that.

### Counting schedules
- With n transactions there are **n!** serial schedules (3 transactions: 3! = 6).
- If T1 has 3 operations and T2 has 2, the number of interleavings that keep each transaction's own order is C(5, 2) = 10 (choose which 2 of the 5 positions belong to T2).

### Worked example 1: a cycle
Schedule: `r1(A) r2(A) w1(A) w2(A)`

| Conflicting pair | Edge |
| --- | --- |
| r1(A) ... w2(A) | T1 → T2 |
| r2(A) ... w1(A) | T2 → T1 |
| w1(A) ... w2(A) | T1 → T2 (already there) |

T1 → T2 and T2 → T1 form a cycle, so it is **not** conflict serializable. (This is the lost update pattern.)

### Worked example 2: three transactions, one serial order
Schedule: `r3(A) w1(A) r2(B) w3(B) w2(C) r1(C)`

| Conflicting pair | Edge |
| --- | --- |
| r3(A) ... w1(A) | T3 → T1 |
| r2(B) ... w3(B) | T2 → T3 |
| w2(C) ... r1(C) | T2 → T1 |

No cycle. Find the order like a topological sort: start with the transaction that has **no incoming edge** (T2), remove it, repeat (T3, then T1). Equivalent serial order: **T2, T3, T1**.

### Worked example 3: more than one serial order
Schedule: `r1(A) w1(A) r2(B) w2(B) r3(A) r3(B)` gives T1 → T3 and T2 → T3, and no edge between T1 and T2. T3 must be last; T1 and T2 can be in either order. So it is equivalent to **two** serial schedules: T1, T2, T3 and T2, T1, T3.

### Step-by-step method (use it in the exam)
1. Write the operations in order and number them.
2. For each operation, look **only to its right** for operations of another transaction on the same item where at least one is a write.
3. Draw an edge from the earlier transaction to the later one (one edge per pair of transactions is enough).
4. Cycle? Not conflict serializable. No cycle? A topological order gives the equivalent serial schedule.

### Going further: view serializability
A schedule is **view serializable** if it is equivalent to a serial schedule in what each transaction **reads** (same initial values, same "reads-from" pairs) and in who makes the **final write** of each item. Every conflict-serializable schedule is view serializable, but not the other way round. Example: `r1(A) w2(A) w1(A) w3(A)` has a cycle (T1 → T2, T2 → T1), yet it is view equivalent to T1, T2, T3, because w2 and w1 are **blind writes** (writes without a read) that T3 overwrites anyway.

## 9.7 Recoverable and Cascadeless Schedules

Serializability is about concurrent transactions giving a correct answer. These ideas are about what happens when a transaction **aborts**.

- T2 **reads from** T1 when T2 reads an item last written by T1.
- **Recoverable:** every transaction commits only **after** the transactions it read from have committed.
- **Cascading rollback:** one abort forces others to abort, because they read its uncommitted data.
- **Cascadeless (avoids cascading aborts):** transactions read only **committed** data. Every cascadeless schedule is recoverable.
- **Strict 2PL** (section 9.8) produces cascadeless schedules.

| Schedule | Recoverable? | Cascadeless? | Why |
| --- | --- | --- | --- |
| `w1(A) r2(A) c2 c1` | No | No | T2 read from T1 but committed first |
| `w1(A) r2(A) c1 c2` | Yes | No | T2 read uncommitted A, but commits after T1 |
| `w1(A) c1 r2(A) c2` | Yes | Yes | T2 reads A only after T1 committed |

### Worked example: a cascading rollback
`w1(A) r2(A) w2(B) r3(B) w4(C) r4(D)`, nobody has committed, then T1 aborts.
1. T2 read A from T1, so T2 must roll back.
2. T3 read B from T2, so T3 must roll back too.
3. T4 read nothing from T1, T2 or T3, so it continues.

*Analogy: if a teacher withdraws the answer key, every student who copied from it, and everyone who copied from those students, must redo their work.*

## 9.8 Locking

| Lock | Purpose | Compatibility |
| --- | --- | --- |
| **Shared (S)** | Read | Many S locks allowed together |
| **Exclusive (X)** | Write | **Only one**, blocks everyone else |

| Held \\ Requested | S | X |
| --- | :-: | :-: |
| **S** | ✔ | ✘ |
| **X** | ✘ | ✘ |

*Analogy: S is a library book many people can read in the reading room at once; X is taking the book home to write notes in it, so nobody else can even read it.*

### Worked example: lock requests
| Step | Request | Result |
| --- | --- | --- |
| 1 | T1 asks S(R) | granted |
| 2 | T2 asks S(R) | granted (S with S is fine) |
| 3 | T3 asks X(R) | waits (X conflicts with the two S locks) |
| 4 | T1 asks to upgrade to X(R) | waits (T2 still holds S) |

If T2 now also asks to upgrade to X(R), T1 waits for T2 and T2 waits for T1: a **deadlock**. Many systems avoid this with an "update" lock or `SELECT ... FOR UPDATE` taken at the first read.

### Two-Phase Locking (2PL)

- **Growing phase:** the transaction may only **acquire** locks.
- **Shrinking phase:** it may only **release** locks. Once it releases one lock it can never acquire another.
- 2PL **guarantees conflict serializability**, but does **not** prevent deadlocks.
- **Strict 2PL:** holds all **exclusive locks until commit/abort**, which **prevents cascading rollbacks**.

The **lock point** is the moment a transaction gets its **last** lock (the end of the growing phase). A 2PL schedule is equivalent to the serial order of the transactions' lock points: if T2's lock point is at step 4, T3's at step 6 and T1's at step 9, the schedule is equivalent to T2, T3, T1.

### Why does 2PL give serializability?
Before its lock point a transaction never lets go of anything, so no one can slip in between its reads and writes on items it has locked. Every conflict between two transactions is therefore ordered the same way as their lock points, and the precedence graph cannot have a cycle.

### Worked example: checking a lock sequence
`lock-S(A), read(A), lock-X(B), unlock(A), write(B), lock-X(C), write(C), unlock(B), unlock(C)`

| Step | Phase |
| --- | --- |
| lock-S(A), lock-X(B) | growing |
| unlock(A) | shrinking starts |
| lock-X(C) | a new lock while shrinking: **breaks 2PL** |

Fix: request X(C) before unlock(A).

| | Basic 2PL | Strict 2PL |
| --- | --- | --- |
| Conflict serializable | Yes | Yes |
| Deadlock possible | Yes | Yes |
| Cascading rollback possible | Yes (X lock may be released before commit) | No (X locks held to commit/abort) |

## 9.9 Deadlock

Two (or more) transactions each **wait for a lock the other holds**, so none can proceed.

T1 holds X(A), wants B. T2 holds X(B), wants A. → **Deadlock**.

| Approach | How |
| --- | --- |
| **Detection** | Build a **wait-for graph**; a **cycle = deadlock**; abort a **victim** |
| **Prevention** | **Wait-die** (older waits, younger dies) and **Wound-wait** (older wounds younger) using timestamps |
| **Timeout** | Abort a transaction waiting too long |

**Necessary conditions (Coffman):** mutual exclusion, hold and wait, no pre-emption, circular wait.

### Worked example: reading a wait-for graph
Edges (Ti → Tj means Ti waits for Tj): T1 → T2, T2 → T3, T3 → T2, T4 → T1.
- T2 → T3 → T2 is a cycle, so **T2 and T3** are deadlocked.
- T1 and T4 are only blocked. Once a victim (T2 or T3) is aborted, they can continue.

A cycle can involve three or more transactions: T1 waits for T2, T2 waits for T3, T3 waits for T1 is also a deadlock, and aborting **one** of them is enough.

### Wait-die and wound-wait step by step
A smaller timestamp means an **older** transaction. Only the **younger** transaction is ever rolled back, and it restarts with its **original** timestamp so that it grows older and cannot starve.

| Requester vs holder | Wait-die | Wound-wait |
| --- | --- | --- |
| Requester is **older** | requester **waits** | holder (younger) is **rolled back** ("wounded") |
| Requester is **younger** | requester **dies** (rolled back) | requester **waits** |

**Worked example (wound-wait):** timestamps T1 = 10, T2 = 20, T3 = 30. T2 holds X(A).
1. T3 requests A. T3 (30) is younger than T2 (20), so T3 waits.
2. T1 requests A. T1 (10) is older than T2 (20), so T2 is rolled back and T1 gets A. T3 keeps waiting.

Memory trick: in **wait-die** the old one is patient (waits) and the young one gives up (dies). In **wound-wait** the old one is aggressive (wounds) and the young one is patient (waits).

### Which approach fits?
Prevention schemes abort transactions on conflicts that would never have become deadlocks, and short timeouts abort healthy waits. If deadlocks are rare and transactions are expensive to restart, **detection** is usually the better fit, because it aborts only when a real cycle exists.

## 9.10 Other Concurrency Methods

- **Timestamp ordering:** each transaction gets a timestamp; conflicting operations must follow timestamp order.
- **MVCC (Multi-Version Concurrency Control):** keeps **several versions** of a row so **readers never block writers** (PostgreSQL, Oracle, InnoDB).
- **Optimistic concurrency:** do work freely, **validate at commit**, retry if there was a conflict.

### Timestamp ordering rules
Each item keeps a **R-timestamp** (largest timestamp that read it) and a **W-timestamp** (largest timestamp that wrote it).

| Request by Ti | Rule |
| --- | --- |
| read(A) | if TS(Ti) < W-timestamp(A): roll back Ti (a younger transaction already overwrote A); else read |
| write(A) | if TS(Ti) < R-timestamp(A): roll back Ti (a younger transaction already read the old value) |
| write(A) | else if TS(Ti) < W-timestamp(A): roll back Ti; with **Thomas' write rule**, just **ignore** this obsolete write |
| write(A) | else write |

Example: TS(T1) = 10, W-timestamp(A) = 20. T1's read(A) arrives too late (10 < 20), so T1 is rolled back. There is no waiting in basic timestamp ordering: requests are allowed or rejected at once.

### MVCC and snapshot isolation
Under MVCC a transaction reads a **snapshot**: the versions committed when it started. A long report can run while clerks update rows; neither blocks the other. Many systems call this snapshot isolation (PostgreSQL and InnoDB use it for REPEATABLE READ).

Snapshot isolation stops two writers changing the **same** row (first committer wins), but it allows **write skew**. Example: rule "at least one doctor on call"; two doctors are on call; each reads the count 2 from its snapshot and sets **its own** row off call. They update different rows, so both commit, and no one is on call. True SERIALIZABLE (or locking the rows read) prevents this.

### Optimistic concurrency with a version column
```sql
-- The row was loaded with version 5.
UPDATE Product SET qty = 5, version = version + 1
WHERE id = 7 AND version = 5;
-- 0 rows updated => someone else saved first: reload and retry.
```
If another user already saved (version is now 6), the WHERE matches nothing and nothing is overwritten. This prevents a lost update without holding locks while the user thinks.

## 9.11 Common Mistakes to Avoid
1. **Thinking two reads conflict.** R–R never conflicts; a conflict needs at least one write.
2. **Drawing edges the wrong way.** The edge goes from the transaction whose operation comes **first** to the one whose conflicting operation comes **later**.
3. **Counting operations of the same transaction as a conflict.** Conflicts are only between **different** transactions.
4. **Mixing up non-repeatable read and phantom.** Changed existing row = non-repeatable; new row from an INSERT = phantom.
5. **Thinking ROLLBACK TO SAVEPOINT ends the transaction.** It is a partial undo; you still need COMMIT or ROLLBACK. And RELEASE SAVEPOINT does not commit.
6. **Believing 2PL prevents deadlock.** It guarantees serializability only; deadlocks can still happen.
7. **Swapping wait-die and wound-wait.** In both, only the younger transaction is ever rolled back; the difference is who waits.
8. **Saying "deadlocked" for every waiting transaction.** Only transactions on a cycle are deadlocked; others are just blocked.
9. **Assuming consistency is fully automatic.** The DBMS checks only declared constraints; business rules in code are the programmer's job.
10. **Thinking durability needs every data page on disk at commit.** The log records and commit record are enough; redo rebuilds the pages.

## 9.12 Check Yourself (answers below)
1. Balance is 300. T1 adds 100, T2 subtracts 50. Steps: R1, R2, W2, W1. What is the final balance?
2. Draw the precedence graph of `w1(A) r2(A) w2(B) r1(B)`. Is the schedule conflict serializable?
3. Which is the lowest SQL-standard isolation level that prevents non-repeatable reads?
4. Wait-die: T1 (timestamp 8) requests a lock held by T2 (timestamp 3). What happens to T1?
5. Is `w1(A) r2(A) c1 c2` recoverable? Is it cascadeless?
6. A transaction runs `lock-X(A), unlock(A), lock-S(B), unlock(B)`. Does it follow 2PL?

**Answers:**

1. 400. W1 is the last write and is based on T1's read of 300, so 300 + 100 = 400. T2's -50 is lost (the correct result is 350).
2. w1(A) ... r2(A) gives T1 → T2; w2(B) ... r1(B) gives T2 → T1. It has a cycle, so it is not conflict serializable.
3. REPEATABLE READ.
4. T1 (8) is younger than T2 (3), so T1 dies (is rolled back) and restarts later with timestamp 8.
5. Recoverable: yes, T2 commits after T1. Cascadeless: no, T2 read A before T1 committed.
6. No. It acquires S(B) after releasing A, which is a new lock in the shrinking phase.

## 9.13 Quick Revision Box

- **ACID** = Atomicity, Consistency, Isolation, Durability.
- Atomicity uses the **undo** log; durability uses the **redo** log (log + commit record on disk before COMMIT returns).
- Problems: **lost update, dirty read, non-repeatable read, phantom**.
- Isolation levels (low → high): READ UNCOMMITTED < READ COMMITTED < REPEATABLE READ < SERIALIZABLE. Pick the lowest level that blocks the anomalies that matter.
- Conflict = different transactions + same item + at least one write; **cycle in the precedence graph** ⇒ not conflict-serializable. No cycle ⇒ a topological order gives the serial order.
- n transactions have n! serial schedules.
- Recoverable = commit after those you read from; cascadeless = read only committed data.
- S locks share; **X locks exclude**. **2PL** (grow then shrink) ⇒ serializable; strict 2PL avoids cascading aborts. Equivalent serial order = order of lock points.
- Deadlock = circular wait; detect with a **wait-for graph**, prevent with wait-die / wound-wait. Only the younger transaction is rolled back, and it keeps its timestamp.
- Timestamp ordering: a request that arrives "too late" rolls back its transaction; Thomas' rule ignores an obsolete write.
- MVCC: readers never block writers; snapshot isolation still allows write skew.
- `SAVEPOINT` / `ROLLBACK TO` undo part of a transaction; `RELEASE` does not commit.

---

# 10. Indexes

## 10.1 The Big Idea

An **index** is an **extra data structure** that lets the database **find rows quickly without scanning the whole table**.

Without an index, the only way to answer `WHERE name = 'Ali'` is to read **every row** and check it. That is fine for 50 rows. It is painful for 50 million rows. An index keeps the values of one or more columns in an **organised order** (usually a tree), each with a pointer to where the full row lives. The database walks the index to the right place and jumps straight to the row.

The whole topic comes down to one trade:
- **Reads get faster** (fewer disk blocks to read).
- **Writes get slower and storage grows** (every index must be kept up to date).

Most NSCT questions ask you to judge this trade: will this index be used, which index fits this query, how many disk reads does a lookup cost, and what does an index cost on a busy table.

### Analogy: Book index

To find "normalisation" in a 500-page book you look it up in the **index at the back** and jump to page 214, instead of reading every page (a **full table scan**).

The analogy goes further than it first seems:
- The book index is **sorted alphabetically**, so you can find a word fast. A database index is sorted by its key for the same reason.
- The book index has **page numbers**, not the full text. A database index stores **pointers** to rows, not (usually) the whole row.
- When the author adds a new chapter, the **index must be updated** too. That is the write cost.
- An index of **every word** ("the", "and", "is") would be useless: each points to almost every page. That is why indexing a **low-selectivity** column rarely helps.

```sql
CREATE INDEX idx_emp_name ON Employee(name);
CREATE UNIQUE INDEX idx_emp_email ON Employee(email);
CREATE INDEX idx_emp_dept_sal ON Employee(dept_id, salary);   -- composite
DROP INDEX idx_emp_name;
```

(The `DROP INDEX name;` form is used by PostgreSQL, SQLite and Oracle. MySQL writes `DROP INDEX idx_emp_name ON Employee;`.)

### Why does it work like this?
Data lives on disk in **blocks (pages)**, often 4 KB to 16 KB each. Reading one block from disk is far slower than any work the CPU does on it, so the cost of a query is measured mostly in **block reads**.

- A full scan of a table stored in 10,000 blocks costs 10,000 block reads.
- A B+ tree index on the same table is usually 3 or 4 levels deep, so a lookup costs about 3 or 4 index block reads plus 1 read for the data block.

An index does **not** change the answer of a query. It only changes **how** the database finds the answer. The same `SELECT` returns the same rows with or without the index.

### Worked example: scan vs index
`Employee` has 1,000,000 rows and 100 rows fit in one block.

| Step | Full table scan | B+ tree index (3 levels) |
| --- | --- | --- |
| Blocks to read | 1,000,000 / 100 = **10,000** | 3 index blocks + 1 data block = **4** |
| Rows checked | all 1,000,000 | only the matching row |

The index does about 10,000 / 4 = **2,500 times** less disk work for one lookup.

## 10.2 Types of Indexes

| Type | Description |
| --- | --- |
| **Clustered (primary)** | The **table's rows are physically sorted** by the index key. Only **one per table** (usually the primary key). |
| **Non-clustered (secondary)** | A **separate structure** with key + pointer to the row. **Many per table.** |
| **Dense** | **One entry for every row** |
| **Sparse** | **One entry per block/page** (only works on **sorted** data, so with clustered indexes) |
| **Unique** | Prevents duplicate keys (automatically created for PRIMARY KEY and UNIQUE) |
| **Composite** | On **several columns**; follows the **leftmost-prefix rule** |
| **B+ tree** | The **default** in most DBMSs; supports **equality and range** queries |
| **Hash** | Very fast for **equality** (`=`) only; **no range** queries or ordering |
| **Bitmap** | One bit-map per value; good for **low-cardinality** columns (gender, status), common in warehouses |

### Why only ONE clustered index?
A clustered index decides the **physical order of the rows themselves**. Rows can be sorted in only one order at a time, just as a shelf of books can be arranged by author **or** by title, not both. Any other order needs a **separate** list of pointers, which is exactly what a non-clustered index is.

### Analogy: Dictionary vs textbook index
- A **dictionary** is a clustered index: the entries themselves are in alphabetical order. Finding "zebra" takes you straight to the word and its meaning.
- A **textbook's back index** is a non-clustered index: a separate sorted list that points to pages. You look up the word, then jump to the page. A book can have several such lists (an index of names, an index of topics).

### Why clustered helps range queries
Suppose a query returns 2,000 rows and 100 rows fit in a block.
- **Clustered** on the searched column: the 2,000 rows sit next to each other, so they fill about 2,000 / 100 = **20 blocks**.
- **Non-clustered**: each matching row can be in a different block, so in the worst case the database reads **2,000 blocks**, one per row.

This is why the optimiser sometimes skips a non-clustered index when a query matches a large share of the table: jumping all over the disk can cost more than one smooth scan.

### Worked example: dense vs sparse
A table is stored **sorted by roll_no** in 600 blocks, 50 rows per block (30,000 rows).

| Index | Entries | Why |
| --- | --- | --- |
| Dense on roll_no | **30,000** | one per row |
| Sparse on roll_no | **600** | one per block: the first roll_no in each block |

**Lookup with the sparse index:** to find roll_no 12,345, find the **largest index entry that is ≤ 12,345**. That entry points to the block that must hold 12,345 (because the file is sorted). Read that block and search inside it.

A sparse index needs **sorted** data. If the rows were in random order, knowing the first key of a block would tell you nothing about the other keys in it. So a **secondary** (non-clustered) index on an unsorted column must be **dense**.

### Hash and bitmap in one picture
- **Hash index:** the key goes through a hash function, for example `key mod 10`. Key 47 goes to bucket 7. An equality search computes the bucket and reads it, often in about **one** block read. But neighbouring keys (47, 48, 49) land in unrelated buckets, so `BETWEEN 40 AND 50` or `ORDER BY` gets no help.
- **Bitmap index:** for each distinct value, keep one bit per row (1 = the row has that value).

| Row | gender | status |
| --- | --- | --- |
| 1 | M | active |
| 2 | F | closed |
| 3 | F | active |
| 4 | M | active |

Bitmaps: gender=F → `0110`, status=active → `1011`.
Query `WHERE gender = 'F' AND status = 'active'`: AND the bitmaps bit by bit: `0110 AND 1011 = 0010`, so only **row 3** matches. Bit operations are extremely fast, which is why warehouses that run many such filters on low-cardinality columns use bitmaps. Size: one bit per row per distinct value, so 1,000,000 rows with 4 status values need 4 × 1,000,000 bits = 500,000 bytes.

## 10.3 B+ Tree Basics

- A **balanced** multi-way tree: **every leaf is at the same depth**.
- **Internal nodes** hold only **keys and child pointers** (routing); **all data pointers live in the leaves**.
- **Leaves are linked** in sorted order, which makes **range scans** (`BETWEEN`, `ORDER BY`) efficient.
- Each node is sized to fit a **disk block**, so it has a **high fan-out** (hundreds of children).
- Search, insert and delete cost **O(log n)** disk reads.

**Example:** with a fan-out of 100, a **3-level** tree indexes up to 100³ = **1,000,000 rows**. Finding one row costs about **3–4 disk reads** instead of scanning up to 1,000,000 rows.

### Why a B+ tree and not a binary search tree?
A binary tree has fan-out 2. To hold 1,000,000 keys it needs about log₂(1,000,000) ≈ **20 levels**, and each level can be a separate disk read. A B+ tree node fills a whole block, so it can hold hundreds of keys. With fan-out 100 the same million keys need only **3 levels**. Fewer levels means fewer disk reads.

**Where fan-out comes from:** fan-out ≈ block size / (key size + pointer size). A 4,096-byte block with an 8-byte key and an 8-byte pointer gives 4,096 / 16 = **256** children per node.

### Worked example: how many levels?
Rule: a tree with fan-out f and L levels can index up to f^L entries. Find the **smallest L** with f^L ≥ n.

Fan-out 50, n = 2,000,000:

| L | 50^L | Enough? |
| --- | --- | --- |
| 1 | 50 | no |
| 2 | 2,500 | no |
| 3 | 125,000 | no |
| 4 | 6,250,000 | **yes** |

So 4 levels, and one lookup reads about 4 index blocks plus 1 data block.

Growth is very slow: with fan-out 100, going from 1 million rows (3 levels) to 50 million rows only needs 4 levels (100⁴ = 100,000,000). Fifty times more data, one extra read.

### Worked example: tracing a search
A small B+ tree (tiny fan-out so it fits on the page):

```text
                 [ 30 | 60 ]                 <- root (routing keys only)
           /          |           \
   [10 20 25]  ->  [30 45 50]  ->  [60 70 80]    <- leaves, linked left to right
```

Convention used here: a key equal to a routing key goes to the **right** child.

**Search for 45:**
1. Root: 45 ≥ 30 and 45 < 60, so follow the **middle** pointer.
2. Leaf [30 45 50]: 45 is found. Follow its data pointer to the row.
Total: 2 node reads (the tree has 2 levels).

**Range search 25 to 65:**
1. Search for 25 as above: 25 < 30, so go to the **left** leaf; 25 is there.
2. Read rightwards along the **leaf links**: 25 (left leaf), 30, 45, 50 (middle leaf), 60 (right leaf). Stop at 70 because 70 > 65.
Result: 25, 30, 45, 50, 60. The tree is never climbed again: the linked leaves do all the work after the first search.

### Worked example: a leaf split
A leaf can hold at most 3 keys and is full: [10 20 30]. Insert 25.
1. Put 25 in order: 10 20 25 30 (4 keys, too many).
2. Split: the left leaf keeps [10 20], the new right leaf gets [25 30] (convention: left keeps the first 2).
3. The first key of the new right leaf, **25, is copied up** to the parent as a new routing key.
If the parent is also full, it splits too, and so on upward. Only when the **root** splits does the tree grow one level taller, which is why all leaves always stay at the same depth.

## 10.4 Composite Index: Leftmost-Prefix Rule

Index on **(dept\_id, salary)** helps queries that filter on:

- `dept_id` alone ✔
- `dept_id` **and** `salary` ✔
- `salary` alone ✘ (not the leftmost column)

Column **order matters**: put the **equality** column first and the **range** column last.

### Why does it work like this?
A composite index is sorted by the **first column**, and only **within each value of the first column** is it sorted by the second.

```text
(dept_id, salary) index entries, in index order:
(1, 40000) (1, 45000) (2, 50000) (2, 70000) (3, 30000) (3, 65000)
```

- `WHERE dept_id = 2`: all dept 2 entries sit together. Easy.
- `WHERE dept_id = 2 AND salary > 60000`: go to the dept 2 group, then the salaries inside it are sorted, so jump to 60000 and read on. Easy.
- `WHERE salary > 60000`: salaries 65000 and 70000 are scattered across different dept groups. The order of the index does not help, so the database must scan.

### Analogy: Phone book
A phone book is sorted by (surname, first name). Finding every "Khan" is easy. Finding "Khan, Sara" is easy. Finding every "Sara" whatever her surname means reading the whole book.

### Why equality first, range last
Query: `WHERE status = 'open' AND created_at > '2025-01-01'`.
- Index **(status, created_at)**: jump to the 'open' group, then to the first date after 2025-01-01, and read one continuous run of entries.
- Index **(created_at, status)**: the range on created_at covers a huge stretch of the index, and inside it 'open' and 'closed' entries are mixed. The database reads everything after the date and filters status as it goes.

### Worked table: index on (city, age, name)

| Query filter | Uses the index? |
| --- | --- |
| `city = 'Lahore'` | Yes, leftmost column |
| `city = 'Lahore' AND age = 25` | Yes, both leading columns |
| `city = 'Lahore' AND age > 25` | Yes: city by equality, age as a range |
| `city = 'Lahore' AND name = 'Ali'` | Partly: only the city part narrows the search; age is skipped, so name cannot be used for seeking |
| `age = 25` | No seek: leading column missing |
| `name = 'Ali'` | No seek: leading columns missing |

## 10.5 When an Index Helps and When It Does Not

| Helps | Does **not** help or is ignored |
| --- | --- |
| `WHERE`, `JOIN ... ON`, `ORDER BY`, `GROUP BY` on the column | **Small tables** (a scan is cheap) |
| **Highly selective** columns (many distinct values) | **Low-selectivity** columns (e.g. gender) with a B-tree |
| Foreign key columns used in joins | `LIKE '%abc'` (**leading wildcard**) |
| **Covering index** (contains all needed columns, so no table access) | **Function on the column**: `WHERE UPPER(name) = 'ALI'` |
|  | Implicit type conversion, or `<>` / `NOT IN` conditions |

### Why each "does not help" case fails
- **Leading wildcard:** the index is sorted by the **start** of the value. `LIKE 'Ali%'` means "starts with Ali", a continuous stretch of the sorted index. `LIKE '%Ali'` means "ends with Ali", and such values are spread all over.
- **Function on the column:** the index stores `name`, not `UPPER(name)`. To compare `UPPER(name)`, the database must compute it for every row.
- **Implicit conversion:** if `phone` is a text column and the query says `WHERE phone = 3001234567` (a number), many DBMSs convert every stored phone to a number before comparing, which is the same problem as a function on the column.
- **`<>` and `NOT IN`:** "everything except one value" usually matches most of the table, so a scan is cheaper.
- **Low selectivity:** if `gender = 'F'` matches half of 1,000,000 rows, using a non-clustered index means about 500,000 separate row lookups. A sequential scan is cheaper. But a **rare** value is different: if `status = 'failed'` matches 0.1% of rows, an index on status is very useful for that query.

**Selectivity** = number of distinct values / number of rows. A unique email column on 1,000,000 rows has selectivity 1 (the best). A gender column with 2 values has 2 / 1,000,000 = 0.000002.

### Rewriting a condition so the index can be used
The fix is always the same: **leave the column bare** on one side of the comparison.

| Index cannot be used | Index-friendly rewrite |
| --- | --- |
| `WHERE salary * 12 > 600000` | `WHERE salary > 50000` |
| `WHERE YEAR(order_date) = 2025` | `WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'` |
| `WHERE UPPER(name) = 'ALI'` | store names in one case, or use an expression index where the DBMS supports one |
| `WHERE phone = 3001234567` (phone is text) | `WHERE phone = '3001234567'` |

### Covering index: worked example
Index on `(dept_id, salary)`.
- `SELECT salary FROM Employee WHERE dept_id = 2;` Every column the query needs (dept_id, salary) is in the index. The database reads only the index: an **index-only scan**. No table access at all.
- `SELECT name, salary FROM Employee WHERE dept_id = 2;` name is not in the index. The database finds the matching entries in the index, then follows each pointer to the table to fetch name. If 1,000 rows match, that can be 1,000 extra row lookups.

### Index for ORDER BY and joins
- `WHERE dept_id = 3 ORDER BY salary` with an index on (dept_id, salary): the dept 3 entries are already in salary order, so the database reads them in order and **skips the sort step**.
- Joining `Orders` (10,000 rows) to `Customer` (100,000 rows) on `customer_id`. Without any index, a nested-loop join compares 10,000 × 100,000 = 1,000,000,000 pairs. With a B+ tree on `Customer.customer_id` (3 levels), each order row costs about 3 index reads: 10,000 × 3 = 30,000 reads. This is why **foreign key columns used in joins** are standard index candidates.

## 10.6 Costs of Indexes

- **Slower writes:** every `INSERT`, `UPDATE` and `DELETE` must also **update every index**.
- **Extra storage.**
- Too many indexes hurt more than they help. **Index the columns you actually query.**
- Use **`EXPLAIN`** to see whether the optimiser uses an index (**index seek** vs **full table scan**).

### Worked example: write cost
A table has 5 indexes. One `INSERT` must change the table **and** all 5 indexes: **6 structures**. 10,000 inserts per minute means 60,000 structure updates per minute. On a write-heavy logging table that is rarely queried, most of those indexes cost far more than they save.

- An `UPDATE` that changes an **indexed** column must move that entry in the index (remove the old key, insert the new key), because the index is sorted by that column.
- A `DELETE` must remove the row's entry from every index.

### Worked example: storage cost
A dense index on 10,000,000 rows, with an 8-byte key and an 8-byte pointer per entry, needs about 10,000,000 × 16 = 160,000,000 bytes, roughly **160 MB**, for the leaf level alone.

### Practical habits
- **Bulk loads:** loading millions of rows into a table with many indexes updates every index row by row. It is often faster to **drop the indexes, load, then recreate** them in one sorted pass.
- **Choose the clustered key with care:** an ever-increasing key (an auto-increment id) adds new rows at the end. A random key (a random UUID) inserts into the middle of full pages, causing many **page splits** and wasted space.
- **Reading EXPLAIN:** a plan line like "Index Seek" / "Index Scan using idx_..." means the index was used. "Table Scan" / "Seq Scan on orders" means every row was read. If you expected an index, look for a function on the column, a leading wildcard, a type mismatch or a missing leading column.

## 10.7 Choosing Indexes: A Worked Scenario

Table `Orders(order_id PK, customer_id, status, order_date, amount)` with 5 million rows. Queries the app runs:

1. `SELECT * FROM Orders WHERE order_id = 9876;`
2. `SELECT * FROM Orders o JOIN Customer c ON o.customer_id = c.customer_id WHERE c.city = 'Multan';`
3. `SELECT order_id, amount FROM Orders WHERE status = 'pending' AND order_date >= '2025-06-01';`
4. `SELECT COUNT(*) FROM Orders WHERE amount * 1.17 > 1000;`

| Query | Decision | Reason |
| --- | --- | --- |
| 1 | Nothing new | The primary key already has an index |
| 2 | Index `Orders(customer_id)` | Foreign key used in a join |
| 3 | Index `(status, order_date)`; add `order_id, amount` to make it covering if this query is very frequent | Equality first, range last; covering removes table lookups |
| 4 | Rewrite as `amount > 1000 / 1.17` | The expression on the column hides it from an index on amount |

Not chosen: an index on `status` alone (few distinct values, and query 3 is served better by the composite index).

## 10.8 Common Mistakes to Avoid
1. **Thinking an index changes the result.** It changes only the speed. Without `ORDER BY`, even the row order is not guaranteed.
2. **Ignoring column order in a composite index.** (a, b) helps `a` and `a, b`, not `b` alone.
3. **Putting the range column first** in a composite index. Equality first, range last.
4. **Expecting a hash index to help ranges or ORDER BY.** Hash is equality only.
5. **Wrapping the indexed column in a function** (`UPPER(name)`, `YEAR(date)`, `salary * 12`) and wondering why the index is ignored.
6. **Indexing every column "just in case".** Each index slows every write and uses space.
7. **Calling the optimiser wrong for skipping an index on a tiny table** or on a value that matches most rows. A scan is cheaper there.
8. **Mixing up dense and sparse.** Sparse = one entry per block and needs sorted data; a secondary index must be dense.
9. **Believing a table can have several clustered indexes.** Rows can be physically sorted in only one order.
10. **Forgetting the index on the foreign key** side of a join, the most common cause of slow joins.

## 10.9 Check Yourself (answers below)
1. A B+ tree has fan-out 200. What is the largest number of entries 3 levels can index?
2. A sorted file has 800 blocks with 40 rows each. How many entries do a dense and a sparse index on the sort key have?
3. An index exists on (city, age). Which can use it for a seek: `WHERE age = 30`, or `WHERE city = 'Quetta' AND age > 30`?
4. Rewrite `WHERE price + 100 > 600` so an index on price can be used.
5. A table has 4 indexes. How many structures does one INSERT change?
6. Why can a hash index not answer `WHERE score BETWEEN 50 AND 60`?

**Answers:**

1. 200³ = 8,000,000 entries.
2. Dense: 800 × 40 = 32,000 entries. Sparse: 800 entries (one per block).
3. `WHERE city = 'Quetta' AND age > 30`. The other query is missing the leftmost column city.
4. `WHERE price > 500`.
5. 5: the table itself plus the 4 indexes.
6. Hashing scatters neighbouring values into unrelated buckets, so there is no sorted order to read a range from. Only exact equality (`=`) can be found by computing the bucket.

## 10.10 Quick Revision Box

- Index = lookup structure; trades **faster reads** for **slower writes + extra space**.
- **One clustered** index per table (rows sorted); **many non-clustered**.
- **B+ tree** = balanced, data in leaves, leaves linked; O(log n); equality **and** range. **Hash** = equality only.
- Composite index follows the **leftmost-prefix rule**.
- Index is not used for leading-wildcard `LIKE`, functions on the column, or tiny tables.
- Primary key and UNIQUE automatically get an index.
- Levels needed = smallest L with fan-out^L ≥ rows; fan-out ≈ block size / (key + pointer).
- **Dense** = one entry per row; **sparse** = one per block, sorted data only.
- **Bitmap** = one bit per row per value; AND/OR bitmaps for multi-column filters on low-cardinality columns.
- **Covering index** answers the query from the index alone; composite order: **equality first, range last**.
- Keep the column **bare** in the condition (`salary > 50000`, not `salary * 12 > 600000`). Check with **EXPLAIN**.

---

# 11. Backup and Recovery

## 11.1 The Big Idea

Systems fail. **Backup** is a **copy of the data kept safely elsewhere**; **recovery** is **restoring the database to a correct state** after a failure. Together they provide **Durability** and protect against data loss.

A "correct state" has two parts:
1. Every transaction that **committed** is still there (nothing the user was told "saved" is lost).
2. No trace is left of a transaction that **did not commit** (no half-done work).

Two tools do almost all the work in this chapter:
- The **backup**: a copy of the data taken at some moment. It protects you when the data itself is destroyed.
- The **transaction log**: a running diary of every change. It protects you when memory is lost, and it lets you move a backup forward in time.

If you can answer three questions for any failure, you can answer most NSCT questions on this topic: *What was lost? Which backups do I need? Which log records do I redo or undo?*

> **How to study this chapter:** for every worked example, cover the answer, work it out on paper with a small table, then check. The exam mostly asks you to apply the rules to a schedule or a log.

### Analogy: Saving a game

You save progress regularly (backup) and the game also keeps a log of recent moves (transaction log), so after a crash you reload the save and replay the moves.

Push the analogy a little further:
- If you only had the save file, you would lose every move since the last save. That gap is the **RPO** (11.6).
- If the save file itself is on a broken memory card, you need a **second copy elsewhere** (off-site backup).
- If you made a terrible move, you would like to reload and replay moves **only up to just before** that move. That is **point-in-time recovery**.

### Why does it work like this?
A DBMS keeps recently used pages in **memory (the buffer)** because disk is slow. Memory is fast but **volatile**: a power cut wipes it. Disk is **non-volatile** but can still break. So the DBMS needs:
- a way to rebuild what was only in memory (the **log**, written to disk in a cheap, sequential way), and
- a way to rebuild what was on a broken disk (a **backup** on different media).

Writing a small log record sequentially is far cheaper than forcing every changed data page to disk at each commit. That is why databases log first and write data pages later.

## 11.2 Types of Failure

| Failure | Cause | Recovery |
| --- | --- | --- |
| **Transaction failure** | Logical error, constraint violation, deadlock victim | **Rollback** (undo) the transaction |
| **System crash** | Power cut, OS/software crash (memory lost, disk intact) | **Redo** committed work, **undo** uncommitted work using the **log** |
| **Media (disk) failure** | Disk crash, corruption, disaster | **Restore from backup**, then **replay the log** |

### Why the recovery differs
Ask "**what was lost?**"
- Transaction failure: **nothing** was lost. One transaction simply has to be cancelled, while the rest of the system keeps running.
- System crash: **memory** was lost. The disk survived, so the data files and the log are still there, but some committed changes may only have been in memory, and some uncommitted changes may already be on disk.
- Media failure: **the disk** was lost. The data files are gone, so you need a copy from elsewhere (backup), then the log to bring it up to date.

### Worked example: classify the failure

| Event | What was lost? | Failure type | Recovery |
| --- | --- | --- | --- |
| The DBMS picks T7 as the deadlock victim | Nothing | Transaction failure | Roll back T7 only |
| An INSERT breaks a CHECK constraint | Nothing | Transaction failure | Roll back that transaction |
| The UPS fails and the server switches off | Memory (buffer) | System crash | Redo committed, undo uncommitted (log) |
| Linux kernel panic | Memory | System crash | Same as above |
| The disk holding the data files fails | Data files | Media failure | Restore backup, replay log |
| A fire destroys the server room | Everything on site | Media failure (disaster) | Restore from **off-site** backup |

Notice the last row: a backup kept in the same room burns with the server. That is why location matters (11.3).

## 11.3 Types of Backup

| Type | What it copies | Backup size/time | Restore needs |
| --- | --- | --- | --- |
| **Full** | **Everything** | Largest, slowest | **Just that** backup |
| **Differential** | Changes **since the last FULL** backup | Grows each day | **Last full + latest differential** |
| **Incremental** | Changes **since the last backup of any type** | Smallest, fastest | **Last full + ALL incrementals in order** |

**Example schedule:** Sunday = full. Failure on **Thursday** morning.

- **Incremental Mon–Wed:** restore Sunday full + Mon + Tue + Wed (**4 sets**).
- **Differential Mon–Wed:** restore Sunday full + Wednesday differential only (**2 sets**).

### Why does it work like this?
Each type answers "changes since **when**?"
- A **differential** always measures from the last **full** backup, so Wednesday's differential already contains Monday's and Tuesday's changes. That is why it grows every day, and why you need only the latest one.
- An **incremental** measures from the **previous backup of any kind**, so each one holds only one day's changes. That keeps it small, but every incremental is a link in a chain: lose one link and the later ones cannot be applied correctly.

### Analogy: a notebook of changes
- Full backup = photocopying the whole notebook.
- Differential = each evening, photocopying every page changed since the big photocopy. By Saturday that is a thick bundle, but it is one bundle.
- Incremental = each evening, photocopying only today's changed pages. Thin bundles, but to rebuild the notebook you must lay them down one by one, in order.

### Worked example 1: sizes over a week
A 500 GB database is fully backed up on Sunday night. Each day about 20 GB of **different** data changes.

| Night | Incremental size | Differential size |
| --- | --- | --- |
| Mon | 20 GB | 20 GB |
| Tue | 20 GB | 40 GB |
| Wed | 20 GB | 60 GB |
| Thu | 20 GB | 80 GB |
| Fri | 20 GB | 100 GB |
| Sat | 20 GB | 120 GB |
| **Total stored (Mon–Sat)** | **120 GB** | **420 GB** |

Differentials cost more space and time to take; incrementals cost more effort to restore.

### Worked example 2: restore sets for a Saturday-morning failure
Sunday full, then nightly backups Monday to Friday. The disk fails on Saturday morning.

| Plan | Sets to restore, in order | Count |
| --- | --- | --- |
| Incrementals Mon–Fri | Sun full, Mon, Tue, Wed, Thu, Fri | 6 |
| Differentials Mon–Fri | Sun full, Fri differential | 2 |

### Worked example 3: a mixed schedule
Sunday full, Monday incremental, Tuesday incremental, **Wednesday differential**, Thursday incremental, Friday incremental. Failure on Saturday.

Step by step:
1. Start with the **Sunday full**.
2. The **Wednesday differential** holds every change since Sunday, so Monday's and Tuesday's incrementals are no longer needed.
3. Thursday's incremental holds changes since the last backup of any type, which is Wednesday's differential. Apply it.
4. Apply Friday's incremental.

Restore: **Sun full + Wed differential + Thu incremental + Fri incremental = 4 sets**.

### Worked example 4: one damaged file
Sunday full. Failure Thursday morning. **Tuesday's** backup file turns out to be corrupt, and there is **no log archive**.

| Plan | What can be restored? | Data lost |
| --- | --- | --- |
| Incrementals Mon–Wed | Sun full + Mon only. Wednesday's incremental depends on Tuesday's changes being there, so the chain breaks at Tuesday. | Tuesday's and Wednesday's changes |
| Differentials Mon–Wed | Sun full + Wed differential (Tuesday's file is not needed) | Nothing beyond the normal gap |

An incremental chain is only as strong as its weakest link.

### Other classifications

| By | Kinds |
| --- | --- |
| **Database state** | **Cold** (offline, DB shut down), **Warm**, **Hot** (online, while users work) |
| **Content** | **Logical** (SQL statements/export, portable) vs **Physical** (raw data files, faster) |
| **Location** | On-site, off-site, **cloud** |

**3-2-1 rule:** **3** copies of the data, on **2** different media, with **1** copy **off-site**. Always **test restores**: an untested backup is not a backup.

### Why each choice matters
- **Cold** backup: the database is shut down, so nothing changes during the copy and the copy is consistent by itself. The price is downtime.
- **Hot** backup: users keep working, so pages change while they are being copied. The copy alone may be inconsistent; the DBMS also keeps the **log records written during the backup** so the restore can be made consistent. A 24/7 shop needs hot backups.
- **Warm** backup: the database is up but restricted (for example, read-only) during the copy.
- **Logical** backup (for example a `.sql` dump): it is plain SQL, so it can be loaded into a newer version or even a different DBMS. It is slower to restore for large databases because every row is re-inserted and every index rebuilt.
- **Physical** backup: copies the data files byte for byte. It is fast to take and restore, but it is tied to the same DBMS (and usually the same version and platform).

### Worked example 5: checking the 3-2-1 rule

| Plan | 3 copies? | 2 media? | 1 off-site? | Meets 3-2-1? |
| --- | --- | --- | --- | --- |
| Live DB + copy on a second disk in the same server + NAS in the same room | Yes | Yes | **No** | No |
| Live DB + nightly copy on tape in the building + weekly copy in cloud storage | Yes | Yes | Yes | **Yes** |
| Live DB + copy in cloud storage | **No** (only 2) | Yes | Yes | No |
| Live DB + 3 copies on one USB disk kept at home | Yes | **No** (all on one device) | Yes | No |

### A logical backup in SQL
A quick, small-scale logical copy can be made with plain SQL. The copy is a separate table, so later changes to the original do not touch it:
```sql
CREATE TABLE orders_bak AS SELECT * FROM orders;  -- copy of the rows now
DELETE FROM orders WHERE id = 3;                   -- a mistake later
INSERT INTO orders                                 -- put back what is missing
  SELECT * FROM orders_bak
  WHERE id NOT IN (SELECT id FROM orders);
```
Rows added to `orders` after the copy are kept, because the `NOT IN` only brings back rows that are missing. Real backup tools (`pg_dump`, `mysqldump`) produce the same idea for a whole database.

An incremental copy can be picked with a "last changed" column:
```sql
SELECT * FROM item
WHERE updated_at > (SELECT MAX(finished) FROM backup_history WHERE type = 'FULL');
```
This selects rows changed since the last **full** backup, which is the content of a **differential**. Comparing with the last backup of **any** type instead gives an **incremental**.

## 11.4 Transaction Log and Write-Ahead Logging (WAL)

The **log** is an **append-only record** of every change: `<T1, start>`, `<T1, X, old value, new value>`, `<T1, commit>`.

- **WAL rule:** the **log record must reach disk BEFORE the changed data page** does, and **before COMMIT is acknowledged**.
- The log supports **UNDO** (using old values) and **REDO** (using new values).
- A **checkpoint** periodically flushes dirty pages and records the active transactions, so recovery **starts from the last checkpoint** instead of from the beginning of the log.

### Why does WAL need both halves?
1. **Log before data page.** Suppose an uncommitted change to page P reaches disk and then the server crashes. To undo it, recovery needs the old value. If the log record was not written first, the old value is gone for ever and the database keeps a half-done change. Atomicity is broken.
2. **Log before "committed".** Suppose the DBMS tells the user "committed" while the commit record is still only in memory. A crash now loses the commit record, so recovery treats the transaction as unfinished and undoes it. The user was promised durability and lost the data.

So: **the log is the truth**. Data pages may be written lazily, at any time, as long as their log records are already on disk.

### Analogy: a shop's receipt book
Before the cashier changes the stock count on the shelf (data page), the cashier writes the sale in the receipt book (log). If the cashier is interrupted, the book says exactly what was done and how to reverse it.

### Worked example: reading log records

| Log record | Meaning | UNDO writes | REDO writes |
| --- | --- | --- | --- |
| `<T1, start>` | T1 begins | - | - |
| `<T1, X, 50, 80>` | T1 changed X from 50 to 80 | X = 50 (old value) | X = 80 (new value) |
| `<T1, commit>` | T1 committed | - | - |

Remember: **UNDO uses the old value, REDO uses the new value.**

### Why redo and undo are safe to repeat
REDO writes a fixed new value ("set X to 80"), not an action ("add 30 to X"). Writing 80 once or five times gives the same result. This property is called **idempotence**, and it matters because the system can crash again **during** recovery. Recovery simply starts over and gets the same answer.

### Checkpoints: why and at what cost
Without checkpoints, recovery would have to read the log from the very first record, which could take hours. A checkpoint writes the dirty pages to disk and records `<checkpoint {active transactions}>`. Anything committed before it is already safe on disk.

Trade-off: **frequent checkpoints** mean **shorter recovery** but **more disk writes during normal work**. Rare checkpoints mean the reverse.

## 11.5 Recovery After a Crash

Look at each transaction relative to the **last checkpoint** and the **crash**:

| Transaction | State at crash | Action |
| --- | --- | --- |
| Committed **before** the checkpoint | Already on disk | **Nothing** |
| Started before or after the checkpoint and **committed before the crash** | Changes may be lost from memory | **REDO** |
| **Not committed** at crash | Partial changes may be on disk | **UNDO** |

### The method in four steps
1. Find the **last checkpoint** and read its list of active transactions.
2. Scan forward to the crash. Every transaction with a `commit` record goes in the **redo list**. Every transaction that started (or was active at the checkpoint) **without** a `commit` record goes in the **undo list**.
3. **UNDO** the undo list by scanning the log **backwards**, writing old values.
4. **REDO** the redo list by scanning **forwards**, writing new values.

(Textbooks differ on whether undo or redo runs first; ARIES redoes first, then undoes. When the same item was touched by both a winner and a loser, follow the method your exam gives. In the examples below the order does not change the result.)

### Worked example 1: a full log trace
```
1   <T1, start>
2   <T1, A, 100, 150>
3   <T1, commit>
4   <T2, start>
5   <T2, B, 40, 60>
6   <checkpoint {T2}>
7   <T3, start>
8   <T3, A, 150, 120>
9   <T2, C, 7, 9>
10  <T2, commit>
11  <T4, start>
12  <T4, B, 60, 90>
--- crash ---
```

Classify:

| Transaction | Commit before checkpoint? | Commit before crash? | Action |
| --- | --- | --- | --- |
| T1 | Yes (line 3) | Yes | Nothing |
| T2 | No (active at checkpoint) | Yes (line 10) | REDO |
| T3 | No | No | UNDO |
| T4 | No | No | UNDO |

Trace the values:

| Step | Log line used | A | B | C |
| --- | --- | --- | --- | --- |
| Undo T4 (backwards) | 12: B old = 60 | ? | 60 | ? |
| Undo T3 | 8: A old = 150 | 150 | 60 | ? |
| Redo T2 (forwards) | 5: B new = 60 | 150 | 60 | ? |
| Redo T2 | 9: C new = 9 | 150 | 60 | 9 |

Final: **A = 150, B = 60, C = 9**. Check: those are exactly the values the committed transactions (T1, T2) produced. T3 and T4 left no trace.

### Worked example 2: why undo goes backwards
```
<T5, start>
<T5, Q, 5, 10>
<T5, Q, 10, 15>
--- crash ---
```
T5 did not commit, so undo it.
- **Backwards (correct):** last record first: Q = 10, then the earlier record: Q = 5. Final **Q = 5**, the value before T5.
- Forwards (wrong): first record: Q = 5, then Q = 10. Final Q = 10, a value T5 itself made.

Undo must reverse the changes in the **opposite order** they were made, like taking off socks and shoes: shoes first.

| Update strategy | Idea | Needs |
| --- | --- | --- |
| **Deferred update** | Write to the DB only **after commit** | **REDO** only (no undo) |
| **Immediate update** | Write to the DB **before commit** | **UNDO and REDO** |
| **Shadow paging** | Keep a copy of the page table; switch at commit | No log, but fragmentation |

### Why these needs follow
- **Deferred update:** an uncommitted transaction never touched the database on disk, so there is **nothing to undo**. A committed one may not have finished writing, so it may need **redo**. After a crash, the log records of an uncommitted transaction are simply ignored.
- **Immediate update:** changes can reach disk before commit, so uncommitted changes may need **undo**; and committed changes may still be only in memory, so they may need **redo**.
- **Shadow paging:** the transaction writes to new copies of pages, and the old page table (the shadow) still points at the old pages. Commit = switch one pointer to the new page table. A crash before the switch leaves the old table in place, so there is nothing to undo or redo. The cost: pages get scattered on disk (fragmentation), old pages need garbage collection, and it is hard to use with many concurrent transactions.

**ARIES** (used by many DBMSs) has three passes: **Analysis** (find dirty pages and active transactions), **Redo** (repeat history), **Undo** (roll back losers).

### ARIES in plain words
- **Analysis:** read forward from the last checkpoint to find which transactions were still running at the crash (the **losers**) and which pages might be dirty.
- **Redo:** "repeat history". Reapply **every** logged update from the right starting point, **including the losers' updates**, so the database is exactly as it was at the moment of the crash.
- **Undo:** roll back the losers, newest change first. ARIES also writes small records while undoing (compensation log records), so a crash during undo does not undo the same change twice.

## 11.6 Point-in-Time Recovery and Metrics

- **Point-in-time recovery (PITR):** restore the last **full backup**, then **replay archived logs** up to a **chosen moment** (e.g. just before someone ran `DELETE` by mistake).
- **RPO (Recovery Point Objective):** the **maximum data loss** you can accept (measured in time, e.g. 15 min).
- **RTO (Recovery Time Objective):** the **maximum downtime** you can accept.
- **Replication / standby servers** (high availability) reduce RTO; **backups** protect against corruption and human error that replication would copy as well.

### Worked example 1: a PITR walk-through
At 15:42:10 an admin runs `DROP TABLE payments;` by mistake. A full backup was taken at 01:00 and logs are archived continuously.
1. Restore the 01:00 full backup onto a server.
2. Replay archived log records from 01:00 **up to 15:42:09** (just before the mistake).
3. Stop. The table is back as it was at 15:42:09.

Trade-off: good transactions committed **after** 15:42:10 (for example new orders) are also not in the restored copy. They must be re-applied separately (for example, from the remaining log or by re-entering them).

### Worked example 2: RPO in numbers

| Plan | Failure at 23:30 | Worst-case data loss |
| --- | --- | --- |
| Nightly full at 01:00 only | Restore 01:00 copy | 22 h 30 min (and up to almost 24 h) |
| Nightly full + log shipped every 15 min | Restore + replay to last shipped log | 15 min |
| Synchronous replica | Replica already has every commit | About 0 |
| Asynchronous replica lagging 30 s | Replica misses the last 30 s | Up to 30 s |

The worst-case loss of a plan must be **less than or equal to** the RPO.

### Worked example 3: RTO in numbers
Restore full backup: 90 min. Apply 3 incrementals: 20 min each. Integrity checks: 15 min.

Total = 90 + 3 x 20 + 15 = **165 min = 2 h 45 min**. If the RTO is 3 h, the plan meets it; if the RTO is 2 h, it does not, and you need a standby server or a faster restore method.

Another case: logs are produced at 2 GB per hour and can be replayed at 10 GB per hour. The last full backup is 30 hours old. Replay = 30 x 2 / 10 = 6 h, plus a 2 h restore = **8 h**. More frequent full or differential backups shorten this.

### Analogy: RPO and RTO
- RPO: "How many pages of my essay can I afford to retype?" It looks **backwards** from the failure.
- RTO: "How long can I go without a computer?" It looks **forwards** from the failure.

### Why replication is not a backup
A replica copies **every** change, good or bad, within seconds. If someone runs `DELETE FROM orders;` by mistake, the replica deletes the orders too. Replication protects against a **broken server**; backups (plus logs) protect against **bad changes** and corruption. RAID is the same: it survives a disk failure but faithfully stores a mistaken delete.

### Choosing a backup plan

| Situation | Good choice | Reason |
| --- | --- | --- |
| Small database, long night window | Nightly full | Simplest; restore needs one set |
| Very large database, short window | Weekly full + nightly incrementals | Each nightly backup is small and fast |
| Need fast restore, moderate window | Weekly full + nightly differentials | Restore needs only two sets |
| Can lose at most a few minutes | Any of the above + continuous log archiving | Logs close the gap between backups |
| Must be back within minutes | Standby replica (plus backups) | Replica cuts RTO; backups cover human error |
| Moving to a new DBMS version | Logical backup (dump) | Portable SQL |

## 11.7 Common Mistakes to Avoid
1. **Swapping differential and incremental.** Differential = since the last **full**; incremental = since the last backup of **any** type.
2. **Forgetting the full backup in the restore count.** Sunday full + Mon + Tue + Wed is **4** sets, not 3.
3. **Restoring only the latest incremental.** You need **all** incrementals after the full, in order.
4. **Thinking backups fix a system crash.** A crash loses memory, not the disk; the **log** handles it. Backups are for media failure and human error.
5. **Undoing forwards.** Undo scans the log **backwards** so the oldest old value is written last.
6. **Using the new value for undo.** UNDO writes the **old** value; REDO writes the **new** value.
7. **Redoing transactions that committed before the checkpoint.** Their pages are already on disk; do nothing.
8. **Saying deferred update needs undo.** Uncommitted changes never reached the database, so only redo is needed.
9. **Mixing up RPO and RTO.** RPO = data loss (backwards in time); RTO = downtime (forwards in time).
10. **Treating replication or RAID as a backup.** Both copy mistakes instantly.
11. **Keeping the log on the same disk as the data.** If that disk fails, the log goes too, and you can recover only to the last backup.
12. **Never testing a restore.** An untested backup may be empty, corrupt or missing files.

## 11.8 Check Yourself (answers below)
1. Sunday full, differentials Monday to Thursday. The disk fails on Friday morning. Which sets do you restore?
2. The log ends with `<T6, start>`, `<T6, X, 20, 25>`, then a crash. What value does recovery write to X?
3. A log has `<checkpoint {T2}>`. T1 committed before it, T2 commits after it, T3 starts after it and does not commit. What happens to each?
4. A plan takes a full backup at midnight and ships logs every 10 minutes. Does it meet an RPO of 15 minutes?
5. A DBMS writes changes to the database only after a transaction commits. Which recovery operations can it ever need after a crash?
6. A company keeps the live database and two copies on two different disks in the same server. Which part of the 3-2-1 rule is missing?

**Answers:**

1. Sunday full + Thursday differential (2 sets). Thursday's differential already holds Monday to Thursday's changes.
2. X = 20. T6 did not commit, so it is undone with the old value.
3. T1: nothing (already on disk). T2: redo (committed after the checkpoint). T3: undo (not committed).
4. Yes. The worst case is losing up to 10 minutes of changes, which is within 15 minutes.
5. Only REDO. Deferred update never writes uncommitted changes to the database, so there is nothing to undo.
6. The off-site copy (and arguably the "2 media" part, since all copies are disks in one machine). One copy must be kept in another location.

## 11.9 Quick Revision Box

- Failures: **transaction, system crash, media**. Backup protects against **media failure**; log protects against **crashes**.
- **Full** (everything) • **Differential** (since last full) • **Incremental** (since last any backup).
- Restore: full + latest differential, **or** full + **all** incrementals in order. A broken incremental breaks every later one.
- Differentials grow each day; incrementals stay small.
- Cold = offline and consistent; hot = online, needs the log written during the backup. Logical = portable SQL; physical = fast file copy.
- **WAL:** log first, data later. Log enables **UNDO** (uncommitted, old values, backwards) and **REDO** (committed, new values, forwards). Commit is acknowledged only after the commit record is on disk.
- Recovery begins from the last **checkpoint**. Deferred update = redo only; immediate = undo + redo. Shadow paging = no log, switch the page table at commit.
- ARIES: **Analysis, Redo (repeat history, losers too), Undo (losers)**.
- PITR: restore full + replay logs to just before the mistake; later good work must be re-applied.
- **RPO** = acceptable data loss; **RTO** = acceptable downtime; **3-2-1** backup rule. Replication and RAID are not backups. Test your restores.

---

# 12. NoSQL

## 12.1 The Big Idea

**NoSQL** ("Not Only SQL") databases store data in **non-tabular** models and are designed for **huge scale, high speed and flexible structure**: social media, IoT, real-time apps and big data.

A relational database asks you to decide the shape of your data first (tables, columns, keys) and then fit every record into that shape. A NoSQL database turns this around: it stores data in the shape the application already uses (a key and a value, a JSON document, a wide row, a web of links) and spreads it over many cheap machines.

Two ideas sit behind almost every NoSQL question in the exam:
1. **Pick the model that matches how the data is read.** Read by one key? Key-value. Read as one whole record with nested parts? Document. Huge streams of time-stamped writes? Column-family. Walking relationships? Graph.
2. **Spreading data over many machines has a price.** When the network between machines fails, the system cannot be both perfectly up to date and always answering. That is the CAP theorem, and it is why many NoSQL stores accept **eventual** consistency (BASE) instead of ACID.

### Analogy: Filing cabinet vs sticky notes

A relational database is a strict filing cabinet with fixed forms. A document store lets every folder hold **differently shaped papers** without redesigning the cabinet.

> **How to study this chapter:** for every scenario below, first say out loud *how the data is read and written*, then pick the model. For every CAP or sharding question, write the numbers or the timeline on paper before choosing.

## 12.2 Why NoSQL?

- **Horizontal scaling** (add more cheap servers, **sharding**) instead of only buying a bigger machine (vertical scaling).
- **Flexible schema** (**schema-on-read**): fields can differ between records.
- Handles **massive volume, velocity and variety** of data.
- Often **faster** for simple lookups and high write rates.

### Why does it work like this?

A single machine has a ceiling: you can only buy so much RAM, CPU and disk, and the biggest machines are very expensive. Many NoSQL systems were built by web companies that hit that ceiling. Their answer was to split the data into pieces and put each piece on a different ordinary server. Keeping joins and strict transactions working across many servers is hard and slow, so these systems kept the data model simple (look up by key, store related data together) to make splitting easy.

### Vertical vs horizontal scaling

| | Vertical scaling (scale up) | Horizontal scaling (scale out) |
| --- | --- | --- |
| What you do | Buy a bigger machine | Add more machines |
| Example | 32 GB server replaced by a 256 GB server | 4 servers become 8 servers |
| Limit | The biggest machine you can buy | Network and coordination costs |
| Typical of | Traditional relational databases | Most NoSQL systems |

### Analogy: one big bus vs many vans

Vertical scaling is replacing your bus with a bigger bus: simple, but there is a largest bus. Horizontal scaling is adding more vans: no real limit, but now you must decide which passenger goes in which van.

### Sharding: deciding which server holds which record

**Sharding** splits a collection horizontally: each shard (server) holds some of the records. A **shard key** decides where each record goes. Two common methods:
- **Hash sharding:** shard = hash(key) % number_of_shards. Spreads records evenly.
- **Range sharding:** each shard holds a range of key values (ids 1-5000, 5001-10000, ...). Good for range queries, but risky when keys keep increasing.

### Worked example 1: placing users with hash sharding

A cluster has 4 shards and uses `shard = user_id % 4`.

| user_id | user_id % 4 | Shard |
| --- | --- | --- |
| 101 | 1 | 1 |
| 102 | 2 | 2 |
| 103 | 3 | 3 |
| 104 | 0 | 0 |
| 105 | 1 | 1 |
| 106 | 2 | 2 |
| 107 | 3 | 3 |
| 110 | 2 | 2 |

Shard 2 holds 102, 106 and 110. Every shard gets a fair share, so the load is spread.

### Worked example 2: why plain modulo is costly to grow

The cluster grows from 4 to 5 shards, still using `key % n`. A key stays where it is only if `key % 4 == key % 5`.

```python
moved = 0
for key in range(20):
    if key % 4 != key % 5:
        moved += 1
print(moved)   # 16
```

Only keys 0, 1, 2 and 3 keep the same remainder, so **16 of 20 keys (80%) must move** to another server. Real systems avoid this with **consistent hashing**, where adding a server moves only about 1/n of the keys.

### Worked example 3: the hot spot

| Shard key | What happens | Verdict |
| --- | --- | --- |
| `country` for a Pakistani app (90% of users in Pakistan) | One shard gets 90% of the traffic | Hot spot |
| `created_at` with range sharding | Every new record falls in the newest range | Hot spot on the latest shard |
| hash of `order_id` | Records spread evenly | Good |

Range sharding with increasing ids, traced: ids 20001 to 20009 with ranges of 5000 all give `(id - 1) // 5000 = 4`, so all 9 new orders go to shard 4. With `id % 3` they go 3, 3, 3 to the three shards.

**Rule:** a good shard key has many different values, used about equally, and does not always increase.

### Worked example 4: how many shards?

Each shard handles 5,000 writes per second. Today: 28,000 writes per second, growing by 50%.
1. New load = 28,000 x 1.5 = 42,000 writes per second.
2. 42,000 / 5,000 = 8.4 shards.
3. You cannot run 0.4 of a server, so round **up**: **9 shards**.

## 12.3 Four Main Types

| Type | Data model | Examples | Best for |
| --- | --- | --- | --- |
| **Key-value** | `key → value` (opaque blob) | Redis, DynamoDB, Riak | Caching, sessions, shopping carts |
| **Document** | **JSON/BSON documents** in collections | **MongoDB**, CouchDB | Content management, catalogues, user profiles |
| **Column-family (wide-column)** | Rows with **dynamic columns grouped in families** | **Cassandra**, HBase | Time-series, logs, huge write loads |
| **Graph** | **Nodes + edges** with properties | **Neo4j**, Amazon Neptune | Social networks, recommendations, fraud detection |

### Key-value stores

A key-value store is a giant hash table spread over many servers. Give it a key and it returns the value in about one step. The value is **opaque**: the store does not look inside it.

- Good: "get the cart for `cart:1001`", "save this session", "delete this key".
- Poor: "which carts contain product P-77?" The store would have to read every value.

Worked example: tracing Redis commands on an empty server.

| Command | Value of `counter` |
| --- | --- |
| `SET counter 10` | 10 |
| `INCR counter` | 11 |
| `INCRBY counter 5` | 16 |
| `DECR counter` | 15 |
| `GET counter` | returns "15" |

**TTL (time to live):** `SET session:9 "abc" EX 1800` at 10:00:00 makes the key expire after 1800 seconds, at 10:30:00. At 10:20:00, `TTL session:9` returns the seconds **left**: 1800 - 1200 = 600. At 10:31:00, `GET session:9` returns nil.

**Why counters use INCR:** if two app servers each do GET (both read 100) and then SET (both write 101), one view is lost. `INCR` does the read and the add as one atomic step on the server, so two INCRs always give 102.

### Document stores

A document is a self-describing JSON (stored as BSON in MongoDB) record that can hold arrays and nested documents. Documents live in collections, and two documents in the same collection may have different fields.

### Document example (MongoDB)

```javascript
db.students.insertOne({
    roll: 1,
    name: "Ali",
    skills: ["SQL", "Python"],              // array inside the document
    address: { city: "Lahore", zip: 54000 } // nested document
});

db.students.find({ "address.city": "Lahore" }, { name: 1, _id: 0 });
```

The SQL equivalent would need separate `Skill` and `Address` tables plus joins; here the data lives **together in one document**.

### Worked example: reading MongoDB queries step by step

Suppose the collection holds three documents:

| roll | name | skills | address.city | address.zip |
| --- | --- | --- | --- | --- |
| 1 | Ali | ["SQL", "Python"] | Lahore | 54000 |
| 2 | Sara | ["Java"] | Karachi | 74000 |
| 3 | Hina | ["SQL", "C++"] | Lahore | 54000 |

| Query | Result | Why |
| --- | --- | --- |
| `find({ "address.city": "Lahore" }, { name: 1, _id: 0 })` | `{ name: "Ali" }`, `{ name: "Hina" }` | Dot notation looks inside `address`; the projection keeps only `name` |
| `find({ "address.city": "Lahore" }, { name: 1 })` | names **plus `_id`** | `_id` is shown unless you write `_id: 0` |
| `countDocuments({ skills: "SQL" })` | 2 | On an array field, equality matches if **any element** equals the value |
| `find({ address: { city: "Lahore" } })` | nothing | A sub-document value must match the **whole** embedded document exactly (Ali's also has `zip`) |
| `find({ city: "Lahore", city: "Karachi" })` | only Karachi documents | In a JavaScript object a repeated key keeps only its **last** value; use `$in` for "either" |

The first argument of `find` is the **filter** (like WHERE), the second is the **projection** (like the SELECT list). Conditions side by side in one filter are joined with **AND**.

Translating SQL to MongoDB:

```sql
SELECT name FROM students WHERE cgpa > 3.5 ORDER BY cgpa DESC LIMIT 3;
```

```javascript
db.students.find({ cgpa: { $gt: 3.5 } }, { name: 1, _id: 0 })
           .sort({ cgpa: -1 })     // -1 = descending, 1 = ascending
           .limit(3);
```

Common operators: `$gt` (>), `$gte` (>=), `$lt` (<), `$lte` (<=), `$in` (one of a list), `$ne` (not equal).

### Worked example: updates

Start: `{ sku: "A1", stock: 10, tags: ["pen"] }`.

| Statement | Result | Note |
| --- | --- | --- |
| `updateOne({ sku: "A1" }, { $inc: { stock: -2 } })` | stock 8 | `$inc` **adds** to the value |
| `updateOne({ sku: "A1" }, { $push: { tags: "blue" } })` | tags ["pen", "blue"] | `$push` appends, even if the value is already there |
| `updateOne({ sku: "A1" }, { $addToSet: { tags: "pen" } })` | tags unchanged | `$addToSet` adds only if missing |
| `updateOne({ sku: "B9" }, { $inc: { stock: -1 } })` | nothing changes | No match, and no `upsert: true` |

Careful with nested fields. For `address: { city: "Lahore", zip: 54000 }`:
- `{ $set: { "address.city": "Karachi" } }` gives `{ city: "Karachi", zip: 54000 }` (only city changes).
- `{ $set: { address: { city: "Karachi" } } }` gives `{ city: "Karachi" }` (the **whole** sub-document is replaced, zip is lost).

### Embed or reference?

| Embed (put it inside the parent) | Reference (own collection, store the id) |
| --- | --- |
| Small and bounded: an address, 2-3 phone numbers, a few tags | Grows without limit: years of orders, log entries |
| Always read together with the parent | Often read on its own, or shared by many parents |
| One read fills the page | Avoids huge documents (MongoDB caps a document at 16 MB) |

**Denormalisation has a cost.** If an author's name is copied into each of her 4,000 posts, a rename means 4,000 updates; missed copies show the old name. This is the same update anomaly that normalisation prevents in SQL. You trade cheaper reads for more expensive writes.

### Column-family (wide-column) stores

Data is organised by a **row key** (in Cassandra, a **partition key** decides which nodes hold the row). Each row can have many columns, and new columns can be added as data arrives.

```
row key: sensor42
  2026-12-01T10:00 = 31.5
  2026-12-01T10:05 = 31.9
  2026-12-01T10:10 = 32.4   <- new readings simply add columns
```

**Why it suits huge write loads:** a write only appends to one partition, and partitions are spread over many nodes.

**Design rule: design the table around the query.** For "latest 50 messages of a conversation", use partition key `conversation_id` with rows clustered by `sent_at` descending: one partition, newest first, one quick slice. A query that cannot use the partition key (for example "every reading above 50 degrees across all sensors") must scan the whole cluster, which is a poor fit.

### Graph databases

Data is stored as **nodes** (entities such as people, accounts, products) and **edges** (relationships such as FRIEND_OF, BOUGHT), and both can have properties. Each node keeps its edges, so moving one hop means following stored links.

Worked example: friends of friends of Ali (two hops, not Ali, not already a friend).

| Ali's friend | Their friends | Kept |
| --- | --- | --- |
| Sara | Ali, Hina, Omar | Hina, Omar |
| Bilal | Ali, Omar, Zara | Omar (already kept), Zara |

Result: Hina, Omar, Zara.

**Why graphs beat SQL for deep hops:** with a `Friendship(a, b)` table, every extra hop is another self-join (three hops means three copies of the table in one query). A graph database just follows the edges of the nodes it has reached, so the work depends on how many nodes are visited, not on the size of the whole table.

### Choosing a model: quick guide

| If the main need is... | Choose |
| --- | --- |
| Get or set a value by one key, very fast (sessions, cache, carts) | Key-value |
| Read a whole record with nested parts; fields vary (posts, profiles, catalogues) | Document |
| Very high write rates of time-stamped data (IoT, logs, messages) | Column-family |
| Follow relationships many hops deep (social, recommendations, fraud rings) | Graph |

## 12.4 CAP Theorem

A **distributed** data store can guarantee **at most two** of three properties **at the same time**:

| Letter | Property | Meaning |
| :-: | --- | --- |
| **C** | **Consistency** | Every read sees the **latest write** |
| **A** | **Availability** | Every request gets a **response** (even if not the latest data) |
| **P** | **Partition tolerance** | The system keeps working **despite network failures** between nodes |

Network partitions **cannot be avoided** in real distributed systems, so the real choice during a partition is **CP** (consistent, may refuse requests; e.g. HBase, MongoDB by default) or **AP** (always available, may return stale data; e.g. Cassandra, DynamoDB).

### Why does it work like this?

Picture two replicas, one in Lahore and one in Karachi, and the link between them breaks. A user in Karachi asks for a balance that was just changed in Lahore. The Karachi node has only two options:
1. **Refuse to answer** (or wait) until it can check with Lahore. It stays **consistent** but is not **available**. This is **CP**.
2. **Answer with what it has**, which may be old. It stays **available** but is not **consistent**. This is **AP**.

There is no third option, because the Karachi node simply cannot know what Lahore did. "CA" describes only a system that never partitions, such as a database on one server.

### Analogy: two shop branches with a broken phone line

Two branches share one stock list by phone. The line goes dead. A customer wants the last unit. Branch A can say "Sorry, I can't confirm stock right now" (CP) or "Sure, here it is" and risk that branch B sold it too (AP).

### Worked example: CP or AP?

| Scenario during a partition | Choice | Why |
| --- | --- | --- |
| Bank branch refuses withdrawals until the link is back | CP | No stale balance is ever used; requests are refused |
| Name-lookup service answers from cached records | AP | Always answers; a record may be a minute old |
| Shop sells the last unit of an item | Should be CP | Overselling causes real harm |
| Product reviews and view counters | Can be AP | Slightly old data harms nobody |

### Two common traps

- **CAP needs a distributed system.** A single-server database has no network link between nodes to break, so the CAP trade-off does not arise.
- **CAP's C is not ACID's C.** CAP consistency means every read sees the latest write. ACID consistency means a transaction keeps the database valid (keys, constraints and rules hold). Same word, different idea.

### Tunable consistency: quorums

Many stores (Cassandra, DynamoDB-style systems) keep **N** copies of each item and let you choose how many must confirm a write (**W**) and how many are asked on a read (**R**).

**Rule:** if **R + W > N**, every read set overlaps every write set in at least one replica, so a read always sees the latest write.

| N | W | R | R + W > N? | Read sure to see latest write? |
| --- | --- | --- | --- | --- |
| 3 | 2 | 2 | 4 > 3 yes | Yes |
| 3 | 1 | 3 | 4 > 3 yes | Yes (fast writes, slow reads) |
| 3 | 1 | 2 | 3 > 3 no | No |
| 5 | 3 | 2 | 5 > 5 no | No |
| 5 | 3 | 3 | 6 > 5 yes | Yes |

Worked example: with N = 5, W = 3, R = 2 there are C(5,3) = 10 possible write sets and C(5,2) = 10 read sets, so 100 pairs. For each write set, exactly one read set (the other two replicas) shares nothing with it, so 10 of the 100 pairs miss the latest write.

**QUORUM** means a majority: floor(N / 2) + 1. With replication factor 5, QUORUM is 3; using QUORUM for both reads and writes gives 3 + 3 = 6 > 5, so reads are up to date.

### Worked example: storage with replication

2 TB of data, replication factor 3, nodes with 1.5 TB of usable disk each.
1. Total stored = 2 TB x 3 = 6 TB.
2. Nodes = 6 / 1.5 = **4** (and at least 3, so each copy is on a different node).

## 12.5 ACID vs BASE

| ACID (relational) | BASE (many NoSQL) |
| --- | --- |
| **A**tomic, **C**onsistent, **I**solated, **D**urable | **B**asically **A**vailable, **S**oft state, **E**ventually consistent |
| **Strong** consistency | **Eventual** consistency: replicas become identical **after some time** if writes stop |
| Vertical scaling (traditionally) | Horizontal scaling |

### What each BASE word means

- **Basically available:** the system keeps answering, even when parts of it fail.
- **Soft state:** a replica's data may keep changing over time, even with no new writes, as updates from other replicas arrive.
- **Eventually consistent:** if writes stop, all replicas end up with the same value.

### Worked example: an eventual consistency timeline

Sana changes her profile picture. Replica A is in her region; replica B is far away.

| Time | Replica A | Replica B | What a friend near B sees |
| --- | --- | --- | --- |
| 0.0 s | new picture written | old picture | old picture |
| 1.0 s | new | old (update on its way) | old picture |
| 2.0 s | new | new | new picture |

For two seconds the copies disagreed; then they converged. That is eventual consistency. It is not data loss.

### Worked example: last-write-wins (LWW)

A common way replicas settle disagreements is to keep the value with the **highest timestamp**. Three replicas receive the updates (1, red), (3, green), (2, blue) in different orders:

| Replica | Order received | Value after each step | Final |
| --- | --- | --- | --- |
| A | red, green, blue | red, green, green | green |
| B | blue, green, red | blue, green, green | green |
| C | green, red, blue | green, green, green | green |

All replicas converge on green. **But LWW can lose data:** if replica A holds cart ["bag", "pen"] at time 105 and replica B holds ["bag", "book"] at time 104, LWW keeps A's whole cart and the book disappears. Shopping carts therefore merge both versions instead.

### Read-your-writes

A user posts a comment to the leader, then the page reloads from a replica that is 3 seconds behind, and the comment is missing. The fix is **read-your-writes** consistency: for a short time after a write, send that user's reads to the leader (or to an up-to-date replica).

### Which data can be eventual?

| Can be eventual (BASE) | Needs strong (ACID) |
| --- | --- |
| Like counts, view counts | Wallet and bank balances |
| Reviews, feeds, profile pictures | Stock of the last unit, seat bookings |
| "Recently viewed" lists | Payments and order records |

## 12.6 SQL vs NoSQL

|  | SQL (relational) | NoSQL |
| --- | --- | --- |
| Structure | Fixed **tables**, schema-on-write | **Flexible** (documents, key-value, graphs...) |
| Query language | Standard **SQL** | Database-specific APIs |
| Relationships | **Joins**, foreign keys | Embed or reference (limited joins) |
| Consistency | Strong, **ACID** | Often eventual (**BASE**), tunable |
| Scaling | Mostly vertical | Mostly **horizontal** |
| Best for | Banking, ERP, complex queries, strict integrity | Big data, real-time, rapidly changing data |

The boundary is blurring: many NoSQL systems now support **transactions**, and many SQL systems support **JSON** columns. The right choice depends on the **workload**.

### Why "schema-less" is not "no design"

Schema-on-read moves the schema from the database into the application: the code still expects certain fields and types. Good document design (what to embed, what to reference, which fields to index and shard on) comes from how the data is read and written. MongoDB can also enforce rules with optional schema validation.

### Worked example: JSON inside a SQL database (SQLite)

```sql
-- Table students(id, doc); doc holds one JSON document per row:
-- 1: {"roll":1, "name":"Ali",  "skills":["SQL","Python"],    "address":{"city":"Lahore", "zip":54000}}
-- 2: {"roll":2, "name":"Sara", "skills":["Java"],            "address":{"city":"Karachi", "zip":74000}}
-- 3: {"roll":3, "name":"Hina", "skills":["SQL","C++","Go"],  "address":{"city":"Lahore"}}

SELECT json_extract(doc, '$.name')
FROM students
WHERE json_extract(doc, '$.address.city') = 'Lahore'
  AND json_extract(doc, '$.address.zip') IS NULL;      -- Hina
```

A missing JSON field reads as NULL, which is schema-on-read inside a relational database. `json_array_length(doc, '$.skills')` gives 2, 1 and 3 for the three rows.

### Worked example: choosing for each part of one app (polyglot persistence)

| Part of an e-commerce app | Access pattern | Store |
| --- | --- | --- |
| Payments and orders | Strict integrity, transactions | Relational |
| Login sessions | Fetch by session id on every page, expire automatically | Key-value (Redis, with TTL) |
| Product catalogue | Each product has different attributes | Document |
| "Customers who bought this also bought" | Walk customer-product-customer links | Graph |
| Click stream and logs | Huge write rate, time-ordered | Column-family |

Using several database types in one application is called **polyglot persistence**.

## 12.7 Common Mistakes to Avoid

1. **Thinking NoSQL means "no SQL at all".** It means "not only SQL": non-relational models, and some stores even offer SQL-like languages (Cassandra's CQL).
2. **Thinking "schema-less" means no design.** The schema lives in the application; bad embedding or shard keys cause slow queries and hot spots.
3. **Choosing "CA" for a distributed system.** Partitions cannot be ruled out, so the real choice is CP or AP during a partition.
4. **Mixing up CAP's C and ACID's C.** CAP: reads see the latest write. ACID: constraints and rules hold.
5. **Thinking eventual consistency means data loss.** Replicas converge; they are only briefly out of date. (Last-write-wins merges can lose concurrent updates, which is a separate design issue.)
6. **Picking a skewed or ever-increasing shard key** (country, timestamp with range sharding). It creates a hot spot.
7. **Rounding down in capacity sums.** 8.4 shards means 9 shards.
8. **Forgetting replication in storage sums.** 2 TB with replication factor 3 is 6 TB on disk.
9. **Using R + W >= N instead of R + W > N.** With N = 3, R = 1 and W = 2 do not guarantee fresh reads.
10. **Writing `{ address: { city: "Lahore" } }` to search a nested field.** That asks for an exact sub-document; use `"address.city"`.
11. **Forgetting that `_id` is returned by default** in a MongoDB projection.
12. **Using `$set` on a whole sub-document when you meant one field.** It replaces the sub-document and drops its other fields.
13. **Embedding a list that grows forever** (all orders ever placed). Reference it instead.
14. **Saying NoSQL can never do transactions.** MongoDB, for example, supports multi-document ACID transactions.

## 12.8 Check Yourself (answers below)

1. A shop stores sessions read on every page and expiring after 30 minutes. Which NoSQL model fits, and which feature handles the expiry?
2. A cluster uses `shard = id % 4`. Which shard holds id 110?
3. A store has N = 3, W = 2, R = 1. Is a read sure to see the latest write?
4. During a partition, a system answers every request from its local copy. Is it CP or AP?
5. Student roll 1 has `address: { city: "Lahore", zip: 54000 }`. What is the address after `updateOne({ roll: 1 }, { $set: { "address.city": "Multan" } })`?
6. Each shard handles 4,000 writes per second. The expected load is 30,000 writes per second. How many shards are needed?

**Answers:**

1. Key-value (for example Redis), with a TTL (time to live) such as `EX 1800` so the key expires automatically.
2. 110 = 27 x 4 + 2, so 110 % 4 = 2: shard 2.
3. No. R + W = 3, which is not greater than N = 3, so the one replica read may be the one the write missed.
4. AP: it stays available and may return stale data.
5. `{ city: "Multan", zip: 54000 }`. Dot notation changes only the city.
6. 30,000 / 4,000 = 7.5, rounded up to 8 shards.

## 12.9 Quick Revision Box

- NoSQL = non-relational; **key-value, document, column-family, graph**.
- Strengths: **horizontal scaling**, flexible schema, speed. Weakness: weaker joins, often **eventual consistency**.
- **CAP:** pick two of Consistency, Availability, Partition tolerance; partitions are unavoidable, so **CP vs AP**.
- **BASE** = Basically Available, Soft state, Eventually consistent (vs **ACID**).
- MongoDB = document (JSON/BSON); Redis = key-value; Cassandra = column-family; Neo4j = graph.
- **Shard key:** many values, evenly used, not always increasing; otherwise a **hot spot**. Plain `key % n` moves most keys when n changes.
- **Quorum rule:** R + W > N gives fresh reads; QUORUM = floor(N / 2) + 1.
- **MongoDB:** `find(filter, projection)`; dot notation for nested fields; array equality matches any element; `_id` shown unless `_id: 0`; `$inc` adds, `$push` appends, `$addToSet` skips duplicates.
- **Embed** small, bounded data read together; **reference** data that grows without limit (16 MB document cap).
- CAP's C (latest write) is not ACID's C (rules hold). CAP needs a distributed system.

---

# 13. Sample MCQs (20)

**Q1.** A `LEFT JOIN` returns:

A) Only matching rows  B) All rows of the **left** table plus matches  C) All rows of the right table  D) All rows of both tables

**Answer: B.** Unmatched left rows are padded with NULL.

**Q2.** Which clause filters **groups** after `GROUP BY`?

A) WHERE  B) ORDER BY  C) HAVING  D) LIMIT

**Answer: C.** `WHERE` filters rows before grouping.

**Q3.** What does `COUNT(column_name)` do with NULL values?

A) Counts them  B) **Ignores** them  C) Treats them as 0  D) Raises an error

**Answer: B.** `COUNT(*)` counts all rows.

**Q4.** A **candidate key** is:

A) Any unique column  B) A **minimal** super key  C) A foreign key  D) A column that allows NULL

**Answer: B.** The primary key is the chosen candidate key.

**Q5.** A **foreign key** value may be:

A) Never NULL  B) NULL or equal to an existing primary key value  C) Always unique  D) Any value

**Answer: B.** Referential integrity.

**Q6.** The **degree** of a relation is the number of:

A) Rows  B) Tables  C) **Attributes (columns)**  D) Keys

**Answer: C.** The number of rows is the cardinality.

**Q7.** R has 4 rows and 3 columns; S has 5 rows and 2 columns. How many rows and columns does R × S have?

A) 9 rows, 5 columns  B) 20 rows, 6 columns  C) **20 rows, 5 columns**  D) 9 rows, 6 columns

**Answer: C.** Rows multiply (4 × 5), columns add (3 + 2).

**Q8.** The key of a **weak entity** is formed from:

A) Its own attributes only  B) **Owner's key + partial key**  C) A foreign key only  D) It has no key

**Answer: B.**

**Q9.** An **M : N** relationship is mapped to:

A) A foreign key on one side  B) A foreign key on both sides  C) **A new table** with both keys  D) Nothing

**Answer: C.** The new table has a composite primary key.

**Q10.** R(A, B, C) with FDs A → B and B → C. What is A⁺?

A) {A}  B) {A, B}  C) **{A, B, C}**  D) {B, C}

**Answer: C.** A is therefore a candidate key.

**Q11.** **2NF** removes:

A) Transitive dependencies  B) **Partial dependencies**  C) Multivalued attributes  D) Join dependencies

**Answer: B.** On a composite key, non-key attributes must depend on the **whole** key.

**Q12.** A relation is in **BCNF** if:

A) Every attribute is atomic  B) There are no partial dependencies  C) **Every determinant is a super key**  D) There are no multivalued dependencies

**Answer: C.**

**Q13.** `SELECT ... WHERE dept_id NOT IN (SELECT dept_id FROM Employee)` returns **no rows** when the subquery result contains:

A) Duplicates  B) **A NULL**  C) Zero rows  D) Negative numbers

**Answer: B.** Comparison with NULL is UNKNOWN. Use `NOT EXISTS`.

**Q14.** Which ACID property ensures committed data **survives a crash**?

A) Atomicity  B) Consistency  C) Isolation  D) **Durability**

**Answer: D.**

**Q15.** Reading data written by another transaction that has **not yet committed** is called a:

A) Lost update  B) **Dirty read**  C) Phantom read  D) Deadlock

**Answer: B.**

**Q16.** **Two-phase locking** guarantees:

A) No deadlocks  B) **Conflict serializability**  C) No rollbacks  D) Faster reads

**Answer: B.** Deadlocks can still occur.

**Q17.** How many **clustered** indexes can a table have?

A) Unlimited  B) Two  C) **One**  D) None

**Answer: C.** The rows can be physically sorted in only one order.

**Q18.** Sunday = full backup, Mon–Wed = **differential** backups, and the system fails Thursday. What do you restore?

A) Sunday full only  B) Sunday + Mon + Tue + Wed  C) **Sunday full + Wednesday differential**  D) Wednesday differential only

**Answer: C.** A differential contains everything since the last full backup.

**Q19.** MongoDB is an example of which NoSQL type?

A) Key-value  B) **Document**  C) Graph  D) Column-family

**Answer: B.**

**Q20.** During a network partition, a system that **keeps answering every request**, possibly with stale data, chooses:

A) CP  B) CA  C) **AP**  D) None of these

**Answer: C.** Availability and Partition tolerance (e.g. Cassandra).

---

# 14. Master Fact Sheet

| Topic | Key Facts |
| --- | --- |
| Joins & grouping | INNER = matches; LEFT/RIGHT keep one side; FULL keeps both; CROSS = m × n. `WHERE` = rows, `HAVING` = groups. `COUNT(*)` vs `COUNT(col)`. NULL ≠ NULL in joins. Non-aggregated SELECT columns go in `GROUP BY`. |
| DB architecture | External / conceptual / internal levels; logical vs physical data independence. DDL, DML, DCL, TCL. `DELETE` < `TRUNCATE` < `DROP`. |
| Relational model & keys | Degree = columns, cardinality = rows. Super ⊇ candidate ⊇ primary. PK unique + NOT NULL; FK may be NULL. `CASCADE`, `SET NULL`, `RESTRICT`. |
| Relational algebra | σ rows, π columns, ∪, −, ×, ρ basic; ∩, ⋈, ÷ derived. |
| ER modelling | Entity, attribute, relationship; 1:1, 1:N, M:N; total/partial participation. M:N → new table; 1:N → FK on N side. Weak entity = owner key + partial key. |
| Functional dependencies | X → Y; trivial, partial, transitive. Armstrong: reflexivity, augmentation, transitivity. Key test: X⁺ = all attributes. |
| Normal forms | 1NF atomic; 2NF no partial; 3NF no transitive; BCNF determinant = super key. Lossless join; 3NF can preserve dependencies, BCNF may not. |
| Subqueries | Scalar / column / table; correlated runs per row. `IN`, `ANY`, `ALL`, `EXISTS`. `NOT IN` + NULL returns nothing; use `NOT EXISTS`. |
| Transactions | ACID; lost update, dirty read, non-repeatable read, phantom. 4 isolation levels. 2PL ⇒ serializable; deadlock = circular wait (wait-for graph). |
| Indexes | B+ tree (balanced, linked leaves, O(log n)); hash = equality only. One clustered per table. Leftmost-prefix rule. Speeds reads, slows writes. |
| Backup & recovery | Full / differential / incremental. WAL: log before data. Checkpoint; REDO committed, UNDO uncommitted. RPO = data loss, RTO = downtime. 3-2-1 rule. |
| NoSQL | Key-value, document, column-family, graph. CAP: choose CP or AP under partition. BASE = eventual consistency. Horizontal scaling. |
