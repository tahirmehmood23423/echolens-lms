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

### Analogy: Two class lists

One list has students with a class code, another list has class names. To print "student → class name" you **match the codes** (join). To count students per class you **bundle by class** (group).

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

### Finding unmatched rows

```sql
-- Employees with NO department
SELECT e.name
FROM Employee e LEFT JOIN Department d ON e.dept_id = d.dept_id
WHERE d.dept_id IS NULL;                 -- Zoya
```

### Self join example

```sql
SELECT w.name AS worker, m.name AS manager
FROM Employee w JOIN Employee m ON w.manager_id = m.emp_id;
```

### Join facts

- `ON` gives the **join condition**; `USING (dept_id)` is a shortcut when both columns share a name.
- **NULL never equals NULL**, so rows with NULL keys do **not** match in joins.
- Joining on a column that is not unique **multiplies** rows (many-to-many join).
- A join of `n` tables needs at least `n - 1` join conditions; missing one produces an accidental **cross join**.
- **Old style** `FROM A, B WHERE A.x = B.x` is equivalent to an inner join.

## 1.3 Aggregate Functions

| Function | Meaning | Treats NULL |
| --- | --- | --- |
| `COUNT(*)` | Number of rows | **Counts** all rows |
| `COUNT(col)` | Number of non-NULL values | **Ignores** NULLs |
| `SUM(col)`, `AVG(col)` | Total / average | Ignore NULLs |
| `MIN(col)`, `MAX(col)` | Smallest / largest | Ignore NULLs |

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

```sql
SELECT dept_id, COUNT(*) AS cnt
FROM Employee
WHERE salary > 35000          -- filters ROWS before grouping
GROUP BY dept_id
HAVING COUNT(*) > 1;          -- filters GROUPS after grouping
```

**Output:** dept 1 → 2 (Omar, Hina), dept 2 → 2 (Ali, Sara). Zoya (30000) is removed by `WHERE`.

### Join + group together (counting zeros)

```sql
SELECT d.dept_name, COUNT(e.emp_id) AS staff
FROM Department d LEFT JOIN Employee e ON d.dept_id = e.dept_id
GROUP BY d.dept_name;
```

**Output:** HR 2, IT 2, **Sales 0**. `COUNT(e.emp_id)` gives 0 for Sales, but `COUNT(*)` would wrongly give 1 (the single NULL-padded row).

## 1.5 WHERE vs HAVING

|  | WHERE | HAVING |
| --- | --- | --- |
| Filters | Individual **rows** | **Groups** |
| Runs | **Before** GROUP BY | **After** GROUP BY |
| Can use aggregates | No | Yes |

## 1.6 Logical Order of Execution

`FROM / JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`

This explains why you **cannot use a SELECT alias in WHERE** (WHERE runs earlier), but can in ORDER BY.

**Golden rule:** every column in `SELECT` that is **not** inside an aggregate must appear in `GROUP BY`.

## 1.7 Quick Revision Box

- INNER = matches only; LEFT/RIGHT = keep one side; FULL = keep both; CROSS = all pairs (m × n).
- To find "rows with no match": LEFT JOIN + `WHERE right.key IS NULL`.
- `COUNT(*)` counts rows; `COUNT(col)` skips NULLs.
- `WHERE` filters rows, `HAVING` filters groups.
- Non-aggregated SELECT columns must be in `GROUP BY`.
- NULL never matches NULL in joins; NULLs group together in `GROUP BY`.

---

# 2. Database Concepts and Architecture

## 2.1 The Big Idea

A **database** is an **organised collection of related data**. A **DBMS (Database Management System)** is the **software** that stores, protects and retrieves that data (MySQL, PostgreSQL, Oracle, SQL Server).

### Analogy: Library

Books are the **data**, the catalogue and shelving rules are the **schema**, the librarian is the **DBMS**: you never walk into the storage room yourself, you ask the librarian.

## 2.2 Data, Information, Database Terms

| Term | Meaning |
| --- | --- |
| **Data** | Raw facts ("Ali", 50000) |
| **Information** | Processed, meaningful data ("Average IT salary is 60000") |
| **Schema** | The **design/structure** (tables, columns, types); changes rarely |
| **Instance** (state) | The **actual data** at one moment; changes constantly |
| **Metadata** | Data **about** data, stored in the **data dictionary / catalog** |
| **Database system** | Database + DBMS + applications |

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

## 2.4 Three-Schema (ANSI-SPARC) Architecture

| Level | Name | Describes | Example |
| --- | --- | --- | --- |
| **External** | View level | What **each user group** sees | A *view* showing only names and departments |
| **Conceptual** | Logical level | The **whole database**: entities, relationships, constraints | All tables and keys |
| **Internal** | Physical level | **How data is stored**: files, indexes, blocks | B+ tree index on `emp_id` |

### Data independence

- **Logical data independence:** change the **conceptual** schema (add a column) without changing external views or programs.
- **Physical data independence:** change the **internal** schema (new index, new storage) without changing the conceptual schema.
- Physical independence is **easier to achieve** than logical.

## 2.5 DBMS Components and Users

- **Query processor:** parser, optimiser, executor.
- **Storage manager:** buffer manager, file manager, transaction manager, **recovery manager**, **lock manager**.
- **Users:** **DBA** (administrator), **database designers**, **application programmers**, **end users** (casual, naive, sophisticated).

## 2.6 SQL Language Groups

| Group | Purpose | Commands |
| --- | --- | --- |
| **DDL** (Definition) | Structure | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` |
| **DML** (Manipulation) | Data | `INSERT`, `UPDATE`, `DELETE`, (`SELECT` is often grouped as **DQL**) |
| **DCL** (Control) | Permissions | `GRANT`, `REVOKE` |
| **TCL** (Transaction) | Transactions | `COMMIT`, `ROLLBACK`, `SAVEPOINT` |

`DELETE` removes rows (can be rolled back, can have `WHERE`). `TRUNCATE` removes **all** rows quickly (no `WHERE`). `DROP` deletes the **whole table** including structure.

## 2.7 Application Architecture and Data Models

- **1-tier:** app and DB on one machine. **2-tier (client–server):** client talks directly to the DB server. **3-tier:** client → **application/web server** → database (most web systems).
- **Data models:** hierarchical, network, **relational** (dominant), object-oriented, document/NoSQL.

## 2.8 Quick Revision Box

- DBMS = software; database = data; schema = design; instance = current contents.
- Three levels: **external (views) / conceptual (logical) / internal (physical)**.
- Logical independence is harder than physical independence.
- DDL → structure; DML → data; DCL → permissions; TCL → transactions.
- `DELETE` (rows, rollback possible) vs `TRUNCATE` (all rows, fast) vs `DROP` (table gone).

---

# 3. Relational Model and Keys

## 3.1 The Big Idea

In the **relational model** (Codd, 1970) all data is stored in **relations**, which look like **tables**. It rests on **set theory** and is the foundation of SQL.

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

### Properties of a relation

- **No duplicate tuples** (it is a set).
- **Order of rows and columns does not matter.**
- Every attribute value is **atomic** (single, indivisible), which is **1NF**.
- Each attribute has a **unique name** within the relation.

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

### Referential actions when a parent row is deleted/updated

| Option | Effect on child rows |
| --- | --- |
| `RESTRICT` / `NO ACTION` | **Block** the operation (default) |
| `CASCADE` | Delete/update the children too |
| `SET NULL` | Set the FK to NULL |
| `SET DEFAULT` | Set the FK to its default value |

Under this schema, `DELETE FROM Department WHERE dept_id = 1` sets Omar's and Hina's `dept_id` to NULL. Inserting `(106, 'Bilal', 9, 30000)` **fails** because department 9 does not exist.

## 3.5 Quick Revision Box

- Relation = table, tuple = row, attribute = column; **degree = columns**, **cardinality = rows**.
- Super key ⊇ candidate key ⊇ primary key; candidate = **minimal** super key.
- Primary key: unique and **NOT NULL**. Foreign key: references a PK, **may be NULL**.
- Entity integrity → PK not NULL; referential integrity → FK must match a PK or be NULL.
- `ON DELETE CASCADE` deletes children; `SET NULL` nulls the FK; `RESTRICT` blocks.
- A table has **one** primary key but **many** candidate/unique keys.

---

# 4. Relational Algebra

## 4.1 The Big Idea

**Relational algebra** is a **procedural query language** made of operators that take **relations as input** and **produce relations as output**. SQL is built on it, and the DBMS **optimiser** rewrites your SQL into relational algebra before executing.

### Analogy: Spreadsheet operations

Filter rows, pick columns, stack two sheets, subtract one sheet from another, match two sheets side by side. Each step gives a new sheet.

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

## 4.3 Derived Operators

| Operator | Symbol | Definition |
| --- | :-: | --- |
| **Intersection** | ∩ | R ∩ S = R − (R − S) |
| **Join (theta)** | ⋈θ | σθ(R × S): product followed by a condition |
| **Equi-join** | ⋈ | Theta join where the condition is **equality** |
| **Natural join** | ⋈ | Equi-join on **all common attributes**, common column shown **once** |
| **Outer joins** | ⟕ ⟖ ⟗ | Keep unmatched rows (padded with NULL) |
| **Division** | ÷ | "For **all**" queries |

**Union compatibility** (for ∪, −, ∩): both relations must have the **same number of attributes** with **compatible domains**.

## 4.4 Worked Examples (on Employee)

**σ salary > 45000 (Employee)** → Ali (50000), Sara (70000)

**π name, salary (Employee)** → all 5 rows, two columns

**π name (σ dept\_id = 2 (Employee))** → { Ali, Sara } *(Read from the inside out: select first, then project.)*

**Employee ⋈ Department** (natural join on `dept_id`) → 4 rows (Ali-IT, Sara-IT, Omar-HR, Hina-HR); Zoya and Sales disappear.

**Equivalent SQL for the third query:**

```sql
SELECT DISTINCT name FROM Employee WHERE dept_id = 2;
```

## 4.5 Division ("for all")

Find the students who took **all** courses.

**Takes(sid, cid):** (1,C1) (1,C2) (2,C1) (3,C1) (3,C2)   **Course(cid):** C1, C2

**Takes ÷ Course** → students **1 and 3** (student 2 missed C2).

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

## 4.7 Notes

- Relational algebra works on **sets**, so **duplicates are removed**; SQL works on **bags** (duplicates kept unless `DISTINCT`).
- Extended operators: **aggregation** (𝒢 / `GROUP BY`), **generalised projection** (expressions in π).
- **Relational calculus** (tuple/domain) is **declarative** (what, not how), equivalent in power to relational algebra (Codd's theorem).
- A language is **relationally complete** if it can express everything relational algebra can.

## 4.8 Quick Revision Box

- **σ = rows (WHERE), π = columns (SELECT)**; × = all pairs; ∪, −, ∩ need union compatibility.
- Six basic operators: **σ, π, ∪, −, ×, ρ**. Join and intersection are **derived**.
- Join = × followed by σ.
- Division answers **"for all"** questions.
- |R × S| = m × n rows, a + b columns.
- Algebra is **procedural** (how); calculus is **declarative** (what).

---

# 5. ER Modelling

## 5.1 The Big Idea

The **Entity-Relationship (ER) model** is a **picture-based design tool** used **before** building the database. You draw the **things** (entities), their **properties** (attributes) and how they **connect** (relationships), then convert the drawing into tables.

### Analogy: Architect's floor plan

You draw the plan first (ER diagram), get everyone to agree, and only then start construction (create tables).

## 5.2 Building Blocks

| Concept | Meaning | Diagram symbol | Example |
| --- | --- | --- | --- |
| **Entity** | A real-world object we store data about | Rectangle | Student, Course |
| **Weak entity** | Cannot be identified by its own attributes; depends on an owner | **Double** rectangle | Dependent (of Employee) |
| **Attribute** | A property of an entity | Oval | name, age |
| **Key attribute** | Uniquely identifies an entity | Oval with **underlined** name | \<u>roll\_no\</u> |
| **Relationship** | Association between entities | Diamond | Student **enrols in** Course |
| **Identifying relationship** | Links a weak entity to its owner | **Double** diamond | Employee **has** Dependent |

### Kinds of attributes

| Kind | Meaning | Example |
| --- | --- | --- |
| **Simple (atomic)** | Cannot be split | age |
| **Composite** | Made of parts | name = first + last; address = street + city |
| **Single-valued** | One value per entity | date\_of\_birth |
| **Multivalued** | Many values (double oval) | phone numbers, skills |
| **Derived** | Computed from others (dashed oval) | age from date\_of\_birth |
| **Key** | Unique identifier (underlined) | cnic |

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

## 5.4 Weak Entities

A **weak entity** has **no key of its own** (only a **partial key**/discriminator). It is identified by **owner's key + partial key** and must have **total participation** in the identifying relationship. If the owner is deleted, the weak entity goes too.

*Example:* **Dependent**(name, age) of **Employee**: the same name "Ali" can exist for different employees, so the key is (emp\_id, dependent\_name).

## 5.5 Extended ER (EER): Specialisation and Generalisation

- **Specialisation (top-down):** split an entity into **sub-classes** (Employee → Teacher, Clerk).
- **Generalisation (bottom-up):** combine similar entities into a **super-class**.
- Sub-classes **inherit** the attributes of the super-class ("IS-A" relationship).
- **Constraints:** **disjoint** (belongs to only one sub-class) vs **overlapping**; **total** vs **partial** specialisation.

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

## 5.7 Quick Revision Box

- Entity = rectangle, attribute = oval, relationship = diamond; weak entity/identifying relationship = **double** lines.
- Cardinality: **1:1, 1:N, M:N**; participation: **total** (double line) or **partial**.
- Attribute kinds: simple, composite, multivalued (double oval), derived (dashed), key (underlined).
- **M:N → new table**; **1:N → FK on the N side**; multivalued → separate table.
- Weak entity key = owner's key + partial key.
- EER adds specialisation/generalisation (IS-A).

---

# 6. Functional Dependencies

## 6.1 The Big Idea

A **functional dependency (FD)** `X → Y` says: **if two rows have the same X value, they must have the same Y value**. X **determines** Y. FDs describe the **rules of the real world** and are the **basis of normalisation**.

### Analogy: CNIC and name

A CNIC number **determines** the person's name: two records with the same CNIC cannot have different names. But a name does **not** determine a CNIC (two people can share a name).

## 6.2 Checking an FD on Data

| A | B |
| :-: | :-: |
| 1 | x |
| 1 | x |
| 2 | y |

`A → B` **holds** (A = 1 always gives x). If a row `(1, y)` were added, `A → B` would be **violated**.

**An FD is a property of the schema's meaning, not just of the current data.** Data can only **disprove** an FD, never prove it.

## 6.3 Types of FDs

| Type | Meaning | Example |
| --- | --- | --- |
| **Trivial** | Y ⊆ X (right side is part of the left) | `{roll, name} → name` |
| **Non-trivial** | Y is **not** contained in X | `roll → name` |
| **Full** | Y depends on **all** of X (no smaller part is enough) | `{order_id, product_id} → qty` |
| **Partial** | Y depends on **part** of a composite key | `{order_id, product_id} → product_name` (needs only `product_id`) |
| **Transitive** | X → Y and Y → Z, so X → Z (Y is not a key) | `roll → dept`, `dept → hod` |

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

## 6.5 Attribute Closure X⁺

The **closure X⁺** is the **set of all attributes determined by X**. Method: start with X, **repeatedly add** the right side of any FD whose left side is already inside, until nothing changes.

**Example:** R(A, B, C, D), F = { A → B, B → C, C → D }

- A⁺: {A} → {A, B} → {A, B, C} → **{A, B, C, D}** = all attributes, so **A is a key**.
- B⁺ = {B, C, D}, not all, so B is **not** a key.

**Uses of closure:**

1. Check if X → Y is implied: it is **iff Y ⊆ X⁺**.
2. Test whether X is a **super key**: X⁺ = **all attributes**.
3. Find **candidate keys**.

## 6.6 Finding Candidate Keys

1. Attributes that **never appear on the right side** of any FD **must be in every key**.
2. Compute the closure of that set. If it covers everything, it is the key.
3. Otherwise add more attributes and recheck; keep only **minimal** sets.

**Example:** R(A, B, C, D), F = { A → B, C → D }

- A and C never appear on the right, so every key contains **AC**.
- (AC)⁺ = {A, C, B, D} = everything, so **AC is the only candidate key**.

## 6.7 Canonical (Minimal) Cover

A simplified set of FDs **equivalent** to the original:

1. Make every right side a **single attribute**.
2. Remove **extraneous attributes** from left sides.
3. Remove **redundant FDs**.

*Example:* { A → BC, B → C, AB → C } reduces to **{ A → B, B → C }** (`A → C` follows by transitivity).

## 6.8 Quick Revision Box

- `X → Y`: same X ⇒ same Y. Trivial when Y ⊆ X.
- Partial = depends on part of a composite key; transitive = through a non-key attribute.
- Armstrong: **reflexivity, augmentation, transitivity** (union, decomposition, pseudo-transitivity derived).
- **X is a super key iff X⁺ = all attributes.**
- Attributes never on any right side are in **every** candidate key.
- Canonical cover = single right sides, no extraneous attributes, no redundant FDs.

---

# 7. Normal Forms

## 7.1 The Big Idea

**Normalisation** is the process of **organising tables to remove redundancy** and the **anomalies** it causes, by **splitting** big tables into smaller well-structured ones using **functional dependencies**.

### Analogy: Tidying a wardrobe

Instead of one heap holding everything, you separate shirts, trousers and socks. Each item lives in **one** place, so you update or remove it in **one** place.

## 7.2 Anomalies (Why Normalise?)

Consider **Student(roll, name, dept, hod)** where every student row repeats the department's head (hod).

| Anomaly | Problem |
| --- | --- |
| **Update** | Changing the HOD of CS needs **many rows** updated; missing one gives inconsistency |
| **Insertion** | You cannot add a **new department** until at least one student exists |
| **Deletion** | Deleting the **last student** of a department **loses** the HOD information |

## 7.3 The Normal Forms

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

## 7.4 Worked Examples

### 1NF violation

| roll | name | phones |
| :-: | --- | --- |
| 1 | Ali | 0300-111, 0321-222 |

`phones` holds **two values** in one cell. **Fix:** one row per phone, or a separate `Phone(roll, phone)` table.

### 2NF violation (partial dependency)

**OrderItem(order\_id, product\_id, product\_name, qty)**, key = **(order\_id, product\_id)**

- `{order_id, product_id} → qty` (full, OK).
- `product_id → product_name` is **partial** (depends on part of the key). ❌

**Decompose:** `Product(product_id, product_name)` and `OrderItem(order_id, product_id, qty)`.

*A table whose key is a **single attribute** is automatically in 2NF.*

### 3NF violation (transitive dependency)

**Student(roll, name, dept\_id, dept\_name)**, key = roll

- `roll → dept_id` and `dept_id → dept_name` so `roll → dept_name` is **transitive**. ❌

**Decompose:** `Student(roll, name, dept_id)` and `Department(dept_id, dept_name)`.

### BCNF violation (3NF but not BCNF)

**Teaching(Student, Course, Teacher)** with FDs: `{Student, Course} → Teacher` and `Teacher → Course` (each teacher teaches one course).

- Candidate keys: **{Student, Course}** and **{Student, Teacher}**.
- `Teacher → Course`: Teacher is **not** a super key, but Course is **prime**, so the relation **is in 3NF but not BCNF**.

**Decompose:** `TeacherCourse(Teacher, Course)` and `StudentTeacher(Student, Teacher)`. The decomposition is **lossless**, but the FD `{Student, Course} → Teacher` is **no longer preserved** in one table.

## 7.5 Good Decomposition Properties

| Property | Meaning |
| --- | --- |
| **Lossless join** | Joining the pieces gives back **exactly** the original rows (no extra or missing). Needed: R1 ∩ R2 must be a **key of R1 or R2**. |
| **Dependency preserving** | Every FD can be checked **within a single table** without joins |

- **3NF** can **always** be reached with **lossless + dependency-preserving** decomposition.
- **BCNF** can always be reached **losslessly**, but **not always** dependency-preserving.

## 7.6 Denormalisation

Sometimes tables are **deliberately merged** (redundancy accepted) to **speed up reads** (fewer joins), common in **data warehouses** and reporting. The cost: more storage and risk of inconsistency.

## 7.7 Quick Revision Box

- **1NF** atomic cells; **2NF** no partial dependency; **3NF** no transitive dependency; **BCNF** every determinant is a super key.
- 3NF condition: `X → A` has X a super key **or** A prime. BCNF: X **must** be a super key.
- Single-attribute key ⇒ automatically 2NF. All-prime-attribute relations are always 3NF.
- Normalisation removes **update, insertion, deletion** anomalies.
- Decomposition should be **lossless**; ideally **dependency-preserving** (3NF always can; BCNF not always).
- Denormalise only for **read performance**.

---

# 8. Subqueries

## 8.1 The Big Idea

A **subquery** (inner query / nested query) is a **SELECT inside another query**, written in **parentheses**. The inner result feeds the outer query.

### Analogy: Two-step question

"Who earns more than the **average** salary?" You first compute the average (inner question), then compare everyone against it (outer question).

## 8.2 Kinds of Subqueries

| Kind | Returns | Used with |
| --- | --- | --- |
| **Scalar** | **One value** (1 row, 1 column) | `=`, `>`, `<`, anywhere a value fits |
| **Row** | One row, many columns | `(a, b) = (SELECT ...)` |
| **Column / multi-row** | One column, many rows | `IN`, `ANY`, `ALL`, `EXISTS` |
| **Table (derived table)** | Full table | In the `FROM` clause with an alias |

**Placement:** `WHERE`, `HAVING`, `FROM`, `SELECT` list; also inside `INSERT`, `UPDATE`, `DELETE`.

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

### The `NOT IN` + NULL trap ⚠️

```sql
SELECT dept_name FROM Department
WHERE dept_id NOT IN (SELECT dept_id FROM Employee);   -- returns NOTHING!
```

`Employee.dept_id` contains a **NULL** (Zoya). `3 NOT IN (2, 2, 1, NULL, 1)` is **UNKNOWN**, not true, so **no rows** come back. Use **`NOT EXISTS`** (or filter `WHERE dept_id IS NOT NULL` inside) instead.

## 8.6 Rules and Tips

- A **scalar** subquery that returns **more than one row** causes an **error**.
- The subquery must be in **parentheses**; `ORDER BY` is normally **not allowed** inside (unless with `LIMIT`/`TOP`).
- A **derived table** in `FROM` **needs an alias**.
- Many subqueries can be rewritten as **joins**; joins are often faster, subqueries are often **clearer**.
- Subqueries can nest several levels deep; the **innermost runs first** (for non-correlated ones).

## 8.7 Quick Revision Box

- Subquery = SELECT inside parentheses; scalar (1 value), column (list), table (derived).
- Non-correlated: runs **once**. Correlated: uses outer columns, runs **per row**.
- `IN` = equals any; `> ANY` = greater than the min; `> ALL` = greater than the max; `EXISTS` = at least one row.
- **`NOT IN` with a NULL in the list returns nothing**; prefer `NOT EXISTS`.
- Scalar subquery returning many rows → error. Derived tables need an alias.

---

# 9. Transactions and Concurrency

## 9.1 The Big Idea

A **transaction** is a **group of database operations treated as one unit of work**: either **all** happen or **none** do. **Concurrency control** keeps many users working **at the same time** without corrupting data.

### Analogy: Bank transfer

Moving Rs. 500 from account A to B is two steps (debit A, credit B). If the system crashes after the debit, the money would vanish. A transaction guarantees both steps happen, or the debit is **undone**.

```sql
START TRANSACTION;
UPDATE Account SET balance = balance - 500 WHERE acc_no = 'A';
UPDATE Account SET balance = balance + 500 WHERE acc_no = 'B';
COMMIT;            -- make permanent  (ROLLBACK; would undo everything)
```

## 9.2 ACID Properties

| Property | Meaning | Ensured by |
| --- | --- | --- |
| **Atomicity** | **All or nothing** | Transaction manager, **undo log** (rollback) |
| **Consistency** | Moves the DB from one **valid state to another** (all constraints hold) | Integrity constraints + the programmer |
| **Isolation** | Concurrent transactions behave **as if run one after another** | **Concurrency control** (locks, MVCC) |
| **Durability** | Once **committed**, changes **survive crashes** | **Recovery manager**, write-ahead **redo log** |

## 9.3 Transaction States

**Active** → **Partially committed** (last statement done) → **Committed** (changes made permanent). From Active or Partially committed a failure leads to **Failed** → **Aborted** (rolled back; restart or kill).

- `COMMIT` = make permanent. `ROLLBACK` = undo all. `SAVEPOINT s1` / `ROLLBACK TO s1` = undo only part.

## 9.4 Concurrency Problems

Example: balance = 100. T1 adds 50, T2 subtracts 30 at the same time. The correct final value is **120**.

| Problem | What goes wrong |
| --- | --- |
| **Lost update** | T1 reads 100, T2 reads 100, T1 writes 150, T2 writes **70**. T1's update is **lost** (final 70, not 120). |
| **Dirty read** | T2 reads a value that T1 **changed but has not committed**; T1 then rolls back, so T2 used **data that never existed**. |
| **Non-repeatable read** | T1 reads a row twice; T2 **updates/commits** in between, so the two reads **differ**. |
| **Phantom read** | T1 runs the same query twice; T2 **inserts** a new matching row in between, so a **new row appears**. |

## 9.5 Isolation Levels (SQL standard)

| Level | Dirty read | Non-repeatable read | Phantom |
| --- | :-: | :-: | :-: |
| **READ UNCOMMITTED** | possible | possible | possible |
| **READ COMMITTED** | **prevented** | possible | possible |
| **REPEATABLE READ** | prevented | **prevented** | possible |
| **SERIALIZABLE** | prevented | prevented | **prevented** |

Higher isolation = **more correctness**, **less concurrency/performance**. Common defaults: PostgreSQL, SQL Server and Oracle use **READ COMMITTED**; MySQL InnoDB uses **REPEATABLE READ**.

## 9.6 Schedules and Serializability

- A **schedule** is the **interleaved order** of operations of several transactions.
- **Serial schedule:** one transaction completes before the next starts (always correct, but slow).
- **Serializable schedule:** interleaved, but **equivalent to some serial schedule** (correct and faster).
- **Conflicting operations:** two operations from **different transactions** on the **same item**, where **at least one is a write** (R–W, W–R, W–W).
- **Conflict serializable** if the **precedence graph** (edge Ti → Tj when an operation of Ti conflicts with a *later* one of Tj) has **no cycle**.
- Reading alone never conflicts (R–R is safe).

## 9.7 Locking

| Lock | Purpose | Compatibility |
| --- | --- | --- |
| **Shared (S)** | Read | Many S locks allowed together |
| **Exclusive (X)** | Write | **Only one**, blocks everyone else |

| Held \\ Requested | S | X |
| --- | :-: | :-: |
| **S** | ✔ | ✘ |
| **X** | ✘ | ✘ |

### Two-Phase Locking (2PL)

- **Growing phase:** the transaction may only **acquire** locks.
- **Shrinking phase:** it may only **release** locks. Once it releases one lock it can never acquire another.
- 2PL **guarantees conflict serializability**, but does **not** prevent deadlocks.
- **Strict 2PL:** holds all **exclusive locks until commit/abort**, which **prevents cascading rollbacks**.

## 9.8 Deadlock

Two (or more) transactions each **wait for a lock the other holds**, so none can proceed.

T1 holds X(A), wants B. T2 holds X(B), wants A. → **Deadlock**.

| Approach | How |
| --- | --- |
| **Detection** | Build a **wait-for graph**; a **cycle = deadlock**; abort a **victim** |
| **Prevention** | **Wait-die** (older waits, younger dies) and **Wound-wait** (older wounds younger) using timestamps |
| **Timeout** | Abort a transaction waiting too long |

**Necessary conditions (Coffman):** mutual exclusion, hold and wait, no pre-emption, circular wait.

## 9.9 Other Concurrency Methods

- **Timestamp ordering:** each transaction gets a timestamp; conflicting operations must follow timestamp order.
- **MVCC (Multi-Version Concurrency Control):** keeps **several versions** of a row so **readers never block writers** (PostgreSQL, Oracle, InnoDB).
- **Optimistic concurrency:** do work freely, **validate at commit**, retry if there was a conflict.

## 9.10 Quick Revision Box

- **ACID** = Atomicity, Consistency, Isolation, Durability.
- Problems: **lost update, dirty read, non-repeatable read, phantom**.
- Isolation levels (low → high): READ UNCOMMITTED < READ COMMITTED < REPEATABLE READ < SERIALIZABLE.
- Conflict = different transactions + same item + at least one write; **cycle in the precedence graph** ⇒ not conflict-serializable.
- S locks share; **X locks exclude**. **2PL** (grow then shrink) ⇒ serializable; strict 2PL avoids cascading aborts.
- Deadlock = circular wait; detect with a **wait-for graph**, prevent with wait-die / wound-wait.

---

# 10. Indexes

## 10.1 The Big Idea

An **index** is an **extra data structure** that lets the database **find rows quickly without scanning the whole table**.

### Analogy: Book index

To find "normalisation" in a 500-page book you look it up in the **index at the back** and jump to page 214, instead of reading every page (a **full table scan**).

```sql
CREATE INDEX idx_emp_name ON Employee(name);
CREATE UNIQUE INDEX idx_emp_email ON Employee(email);
CREATE INDEX idx_emp_dept_sal ON Employee(dept_id, salary);   -- composite
DROP INDEX idx_emp_name;
```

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

## 10.3 B+ Tree Basics

- A **balanced** multi-way tree: **every leaf is at the same depth**.
- **Internal nodes** hold only **keys and child pointers** (routing); **all data pointers live in the leaves**.
- **Leaves are linked** in sorted order, which makes **range scans** (`BETWEEN`, `ORDER BY`) efficient.
- Each node is sized to fit a **disk block**, so it has a **high fan-out** (hundreds of children).
- Search, insert and delete cost **O(log n)** disk reads.

**Example:** with a fan-out of 100, a **3-level** tree indexes up to 100³ = **1,000,000 rows**. Finding one row costs about **3–4 disk reads** instead of scanning up to 1,000,000 rows.

## 10.4 Composite Index: Leftmost-Prefix Rule

Index on **(dept\_id, salary)** helps queries that filter on:

- `dept_id` alone ✔
- `dept_id` **and** `salary` ✔
- `salary` alone ✘ (not the leftmost column)

Column **order matters**: put the **equality** column first and the **range** column last.

## 10.5 When an Index Helps and When It Does Not

| Helps | Does **not** help or is ignored |
| --- | --- |
| `WHERE`, `JOIN ... ON`, `ORDER BY`, `GROUP BY` on the column | **Small tables** (a scan is cheap) |
| **Highly selective** columns (many distinct values) | **Low-selectivity** columns (e.g. gender) with a B-tree |
| Foreign key columns used in joins | `LIKE '%abc'` (**leading wildcard**) |
| **Covering index** (contains all needed columns, so no table access) | **Function on the column**: `WHERE UPPER(name) = 'ALI'` |
|  | Implicit type conversion, or `<>` / `NOT IN` conditions |

## 10.6 Costs of Indexes

- **Slower writes:** every `INSERT`, `UPDATE` and `DELETE` must also **update every index**.
- **Extra storage.**
- Too many indexes hurt more than they help. **Index the columns you actually query.**
- Use **`EXPLAIN`** to see whether the optimiser uses an index (**index seek** vs **full table scan**).

## 10.7 Quick Revision Box

- Index = lookup structure; trades **faster reads** for **slower writes + extra space**.
- **One clustered** index per table (rows sorted); **many non-clustered**.
- **B+ tree** = balanced, data in leaves, leaves linked; O(log n); equality **and** range. **Hash** = equality only.
- Composite index follows the **leftmost-prefix rule**.
- Index is not used for leading-wildcard `LIKE`, functions on the column, or tiny tables.
- Primary key and UNIQUE automatically get an index.

---

# 11. Backup and Recovery

## 11.1 The Big Idea

Systems fail. **Backup** is a **copy of the data kept safely elsewhere**; **recovery** is **restoring the database to a correct state** after a failure. Together they provide **Durability** and protect against data loss.

### Analogy: Saving a game

You save progress regularly (backup) and the game also keeps a log of recent moves (transaction log), so after a crash you reload the save and replay the moves.

## 11.2 Types of Failure

| Failure | Cause | Recovery |
| --- | --- | --- |
| **Transaction failure** | Logical error, constraint violation, deadlock victim | **Rollback** (undo) the transaction |
| **System crash** | Power cut, OS/software crash (memory lost, disk intact) | **Redo** committed work, **undo** uncommitted work using the **log** |
| **Media (disk) failure** | Disk crash, corruption, disaster | **Restore from backup**, then **replay the log** |

## 11.3 Types of Backup

| Type | What it copies | Backup size/time | Restore needs |
| --- | --- | --- | --- |
| **Full** | **Everything** | Largest, slowest | **Just that** backup |
| **Differential** | Changes **since the last FULL** backup | Grows each day | **Last full + latest differential** |
| **Incremental** | Changes **since the last backup of any type** | Smallest, fastest | **Last full + ALL incrementals in order** |

**Example schedule:** Sunday = full. Failure on **Thursday** morning.

- **Incremental Mon–Wed:** restore Sunday full + Mon + Tue + Wed (**4 sets**).
- **Differential Mon–Wed:** restore Sunday full + Wednesday differential only (**2 sets**).

### Other classifications

| By | Kinds |
| --- | --- |
| **Database state** | **Cold** (offline, DB shut down), **Warm**, **Hot** (online, while users work) |
| **Content** | **Logical** (SQL statements/export, portable) vs **Physical** (raw data files, faster) |
| **Location** | On-site, off-site, **cloud** |

**3-2-1 rule:** **3** copies of the data, on **2** different media, with **1** copy **off-site**. Always **test restores**: an untested backup is not a backup.

## 11.4 Transaction Log and Write-Ahead Logging (WAL)

The **log** is an **append-only record** of every change: `<T1, start>`, `<T1, X, old value, new value>`, `<T1, commit>`.

- **WAL rule:** the **log record must reach disk BEFORE the changed data page** does, and **before COMMIT is acknowledged**.
- The log supports **UNDO** (using old values) and **REDO** (using new values).
- A **checkpoint** periodically flushes dirty pages and records the active transactions, so recovery **starts from the last checkpoint** instead of from the beginning of the log.

## 11.5 Recovery After a Crash

Look at each transaction relative to the **last checkpoint** and the **crash**:

| Transaction | State at crash | Action |
| --- | --- | --- |
| Committed **before** the checkpoint | Already on disk | **Nothing** |
| Started before or after the checkpoint and **committed before the crash** | Changes may be lost from memory | **REDO** |
| **Not committed** at crash | Partial changes may be on disk | **UNDO** |

| Update strategy | Idea | Needs |
| --- | --- | --- |
| **Deferred update** | Write to the DB only **after commit** | **REDO** only (no undo) |
| **Immediate update** | Write to the DB **before commit** | **UNDO and REDO** |
| **Shadow paging** | Keep a copy of the page table; switch at commit | No log, but fragmentation |

**ARIES** (used by many DBMSs) has three passes: **Analysis** (find dirty pages and active transactions), **Redo** (repeat history), **Undo** (roll back losers).

## 11.6 Point-in-Time Recovery and Metrics

- **Point-in-time recovery (PITR):** restore the last **full backup**, then **replay archived logs** up to a **chosen moment** (e.g. just before someone ran `DELETE` by mistake).
- **RPO (Recovery Point Objective):** the **maximum data loss** you can accept (measured in time, e.g. 15 min).
- **RTO (Recovery Time Objective):** the **maximum downtime** you can accept.
- **Replication / standby servers** (high availability) reduce RTO; **backups** protect against corruption and human error that replication would copy as well.

## 11.7 Quick Revision Box

- Failures: **transaction, system crash, media**. Backup protects against **media failure**; log protects against **crashes**.
- **Full** (everything) • **Differential** (since last full) • **Incremental** (since last any backup).
- Restore: full + latest differential, **or** full + **all** incrementals in order.
- **WAL:** log first, data later. Log enables **UNDO** (uncommitted) and **REDO** (committed).
- Recovery begins from the last **checkpoint**. Deferred update = redo only; immediate = undo + redo.
- **RPO** = acceptable data loss; **RTO** = acceptable downtime; **3-2-1** backup rule.

---

# 12. NoSQL

## 12.1 The Big Idea

**NoSQL** ("Not Only SQL") databases store data in **non-tabular** models and are designed for **huge scale, high speed and flexible structure**: social media, IoT, real-time apps and big data.

### Analogy: Filing cabinet vs sticky notes

A relational database is a strict filing cabinet with fixed forms. A document store lets every folder hold **differently shaped papers** without redesigning the cabinet.

## 12.2 Why NoSQL?

- **Horizontal scaling** (add more cheap servers, **sharding**) instead of only buying a bigger machine (vertical scaling).
- **Flexible schema** (**schema-on-read**): fields can differ between records.
- Handles **massive volume, velocity and variety** of data.
- Often **faster** for simple lookups and high write rates.

## 12.3 Four Main Types

| Type | Data model | Examples | Best for |
| --- | --- | --- | --- |
| **Key-value** | `key → value` (opaque blob) | Redis, DynamoDB, Riak | Caching, sessions, shopping carts |
| **Document** | **JSON/BSON documents** in collections | **MongoDB**, CouchDB | Content management, catalogues, user profiles |
| **Column-family (wide-column)** | Rows with **dynamic columns grouped in families** | **Cassandra**, HBase | Time-series, logs, huge write loads |
| **Graph** | **Nodes + edges** with properties | **Neo4j**, Amazon Neptune | Social networks, recommendations, fraud detection |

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

## 12.4 CAP Theorem

A **distributed** data store can guarantee **at most two** of three properties **at the same time**:

| Letter | Property | Meaning |
| :-: | --- | --- |
| **C** | **Consistency** | Every read sees the **latest write** |
| **A** | **Availability** | Every request gets a **response** (even if not the latest data) |
| **P** | **Partition tolerance** | The system keeps working **despite network failures** between nodes |

Network partitions **cannot be avoided** in real distributed systems, so the real choice during a partition is **CP** (consistent, may refuse requests; e.g. HBase, MongoDB by default) or **AP** (always available, may return stale data; e.g. Cassandra, DynamoDB).

## 12.5 ACID vs BASE

| ACID (relational) | BASE (many NoSQL) |
| --- | --- |
| **A**tomic, **C**onsistent, **I**solated, **D**urable | **B**asically **A**vailable, **S**oft state, **E**ventually consistent |
| **Strong** consistency | **Eventual** consistency: replicas become identical **after some time** if writes stop |
| Vertical scaling (traditionally) | Horizontal scaling |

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

## 12.7 Quick Revision Box

- NoSQL = non-relational; **key-value, document, column-family, graph**.
- Strengths: **horizontal scaling**, flexible schema, speed. Weakness: weaker joins, often **eventual consistency**.
- **CAP:** pick two of Consistency, Availability, Partition tolerance; partitions are unavoidable, so **CP vs AP**.
- **BASE** = Basically Available, Soft state, Eventually consistent (vs **ACID**).
- MongoDB = document (JSON/BSON); Redis = key-value; Cassandra = column-family; Neo4j = graph.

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
