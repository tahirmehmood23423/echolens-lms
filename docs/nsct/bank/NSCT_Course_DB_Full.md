# EchoLens NSCT Prep: Database Systems (Full Course Pack)

**Course code:** DB
**Contents:** full revision notes + question bank of 80 questions (B-DB-021 to B-DB-100)
**Combined with the free tier:** the 20 free practice questions (S-DB-01 to S-DB-20) plus this bank give **100 questions** for this course.
**Level mix:** Analyze 16, Apply 33, Evaluate 10, Understand 21
**Answer key spread:** A 20, B 20, C 20, D 20

## Seeding notes (for Claude Code)

- Same question format as the free tier file. Question headings match `^#### B-[A-Z]+-[0-9]+$`.
- `B-` means paid **question bank**: store with `set_type = 'bank'`, locked to Single Course (DB), Complete Pack and Pro plans.
- Everything between `### Full Notes` and `### Question Bank` is the paid notes for this course. Split it into topics at each `###` heading (the numbered sections, then the revision checklist and common traps) and store each as a locked topic (`is_free = false`). The free sample topic stays as it is.
- Each question's `Topic` field is a finer label than the notes sections; store it for topic filters.
- Fail loudly if the count of B- questions is not 80.

---

## Course: Database Systems

### Full Notes


### 1. Why Databases

**Analogy: one shared register instead of ten notebooks.** If every department keeps its own notebook of student phone numbers, the copies soon disagree. A database keeps **one** shared, controlled copy.

| File based system | Database approach |
|---|---|
| Data repeated across files | Each fact is stored once |
| Copies become inconsistent | Rules (constraints) keep data valid |
| Each program needs its own file format | One query language (SQL) |
| Weak security and sharing | Controlled, multi user access |

**Main parts of a DBMS:** the storage manager, the **query optimiser** (picks the cheapest way to run a query), the transaction manager, and the data dictionary (metadata).

### 2. Architecture and Independence

**Three schema architecture**

| Level | Describes | Example |
|---|---|---|
| External | User views | A student sees only their own marks |
| Conceptual (logical) | The whole database: tables, keys, rules | Students, Courses, Enrollment |
| Internal (physical) | Storage: files, indexes, disks | B+ tree on roll_no, files on SSD |

- **Logical data independence:** change the conceptual schema (for example, add a column) without breaking views.
- **Physical data independence:** change storage (indexes, disks) without changing the schema or apps.

### 3. Relational Model and Keys

- **Relation** = table, **tuple** = row, **attribute** = column, **domain** = the allowed values.
- **Degree** = number of columns. **Cardinality** = number of rows.

| Key | Meaning |
|---|---|
| Superkey | Any set of columns that is unique |
| Candidate key | A **minimal** superkey |
| Primary key | The chosen candidate key (never NULL, should never change) |
| Alternate key | The candidate keys that were not chosen |
| Composite key | A key made of more than one column, such as (student_id, course_id) |
| Foreign key | Refers to a primary key in another table |
| Surrogate key | An artificial ID (auto number), used when natural keys may change |

**Integrity rules**
- **Entity integrity:** primary keys are never NULL.
- **Referential integrity:** a foreign key must match an existing key (or be NULL if allowed).
- **Referential actions:** RESTRICT (block the delete), CASCADE (delete the children too), SET NULL.
- **Other constraints:** NOT NULL, UNIQUE, CHECK (for example `marks BETWEEN 0 AND 100`), DEFAULT.

### 4. Relational Algebra

| Operation | Symbol | Does | SQL idea |
|---|---|---|---|
| Selection | σ | Filters rows | WHERE |
| Projection | π | Picks columns | SELECT column list |
| Union | ∪ | Rows in either relation | UNION |
| Intersection | ∩ | Rows in both | INTERSECT |
| Difference | − | Rows in the first but not the second ("registered but not paid") | EXCEPT or NOT EXISTS |
| Cartesian product | × | Every pairing (4 × 5 = 20 rows) | CROSS JOIN |
| Join | ⋈ | Pairs matching rows | JOIN ... ON |
| Division | ÷ | "Matched with **all**" ("took every core course") | Double NOT EXISTS |

- Union, intersection and difference need **union compatible** relations: the same number of columns, with matching types.
- **Natural join:** matches on columns with the same name. Unmatched rows disappear.

### 5. ER Modelling

- **Entity** (Student), **attribute** (name), **relationship** (Enrolls).
- **Weak entity:** has no key of its own. It is identified with its owner's key plus a partial key (an employee's Dependents).
- **Multivalued attribute** (several phones): store it in its own table.
- **Total participation** ("every employee must have a department"): a NOT NULL foreign key.

#### Mapping ER to tables

| Relationship | Tables |
|---|---|
| One to many (Department → Employees) | Foreign key on the **many** side |
| One to one (Citizen → Passport) | Foreign key + **UNIQUE** |
| Many to many (Students ↔ Courses) | A **junction table** (Enrollment) with both keys, plus relationship attributes such as grade |
| Specialisation (Person → Student, Teacher) | A parent table plus child tables sharing the key |

### 6. SQL

#### Language parts
- **DDL:** CREATE, ALTER, DROP. **DML:** SELECT, INSERT, UPDATE, DELETE.
- **Removing data:** DELETE removes rows (can use WHERE); TRUNCATE empties the table quickly; DROP removes the table itself.

#### Queries in the order they are processed
```
FROM / JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → FETCH FIRST
```

#### Joins (see the free lesson for the basics)
- An **inner join** keeps only matches. One customer with two orders gives two rows.
- A **LEFT JOIN with a WHERE condition on the right table** quietly becomes an inner join, because rows with NULL fail the test. Put the condition in **ON** instead.
- **Self join:** a table joined to itself, for example employees and their managers.
- **Counting with zeros:** `Departments LEFT JOIN Students` with `COUNT(s.roll)` gives 0 for empty departments.

#### Grouping
- Every selected column must be **grouped or aggregated**.
- **WHERE** filters rows before grouping; **HAVING** filters groups after it.

#### Filtering
- `LIKE 'Mu%'` means starts with Mu; `'_'` matches exactly one character.
- `BETWEEN 50 AND 60` **includes** both 50 and 60.
- **Top N:** `ORDER BY marks DESC FETCH FIRST 3 ROWS ONLY`.

#### NULL rules (a favourite exam area)
- `5 + NULL` = NULL. `x = NULL` is never true, so use `IS NULL`.
- Aggregates **skip NULLs**: AVG(80, NULL, 60) = 70; COUNT(col) skips NULLs; COUNT(*) counts every row; COUNT(DISTINCT col) skips NULLs too.
- **`NOT IN (subquery)` returns nothing if the subquery contains a NULL.** Use NOT EXISTS.

#### Subqueries and sets
- A **correlated** subquery uses the outer row's values and runs for each outer row.
- **UNION** removes duplicates; **UNION ALL** keeps them.

#### Views and privacy
- A **view** is a stored query. Use it to hide columns (such as salaries) from some users.
- Never `SELECT *` sensitive tables into APIs; fetch only the columns you need.

### 7. Normalisation

**Analogy: tidying a cupboard.** Every item gets exactly one proper place, so you never have two copies that disagree.

#### Anomalies caused by bad design
- **Update:** a repeated fact is changed in some rows but not others.
- **Insertion:** you cannot add one fact without another (no course until a student enrols).
- **Deletion:** deleting one fact loses another (deleting the last enrolment loses the course).

#### Functional dependencies
- X → Y: the same X always gives the same Y.
- **Armstrong's rules:** reflexivity, augmentation, transitivity (A → B and B → C give A → C).
- **Attribute closure X+:** start with X and keep adding whatever the dependencies give you. If X+ includes all attributes, X is a superkey.
  - Example: A → B, B → C, C → D gives A+ = ABCD, so A is the key.
  - Example: AB → C, C → B gives candidate keys **AB and AC**.

#### Normal forms

| Form | Rule | Typical violation |
|---|---|---|
| 1NF | Every value is atomic | "0300-1, 0321-2" in one cell |
| 2NF | 1NF + no partial dependency on part of a composite key | course_title depends only on course_id in Enrollment |
| 3NF | 2NF + no transitive dependency on non keys | emp_id → dept_id → dept_name |
| BCNF | Every determinant is a superkey | C → B where C is not a key (can still be 3NF if B is prime) |

**3NF versus BCNF:** for X → Y, 3NF also allows it when Y is a **prime attribute** (part of some candidate key). BCNF does not.

**Lossless decomposition:** the shared attributes must be a key of at least one part. R(A, B, C) with A → B splits safely into (A, B) and (A, C).

**Worked example:** Order(order_id, customer_id, customer_name, product_id, product_name, qty) becomes 4 tables: Orders, Customers, Products and OrderItems.

**Denormalisation:** a deliberate copy for fast reads, such as nightly summary tables for dashboards. Never keep a redundant total that the app updates separately without a transaction.

### 8. Transactions

#### ACID

| Property | Meaning | Analogy |
|---|---|---|
| Atomicity | All or nothing | A transfer never half happens |
| Consistency | Rules hold before and after | Totals always balance |
| Isolation | Concurrent work looks serial | Two clerks do not trample each other |
| Durability | Committed means permanent | It survives a power cut |

#### Concurrency problems

| Problem | What happens |
|---|---|
| Lost update | Two writes, one overwrites the other (10 seats → both write 9) |
| Dirty read | Reading uncommitted data that is later rolled back |
| Non repeatable read | The same row gives different values within one transaction |
| Phantom read | A repeated range query finds new rows |

#### Isolation levels

| Level | Dirty | Non repeatable | Phantom |
|---|---|---|---|
| Read uncommitted | Possible | Possible | Possible |
| Read committed | Prevented | Possible | Possible |
| Repeatable read | Prevented | Prevented | Possible |
| Serializable | Prevented | Prevented | Prevented |

#### Locking and serialisability
- **Shared (S)** locks let many readers in; an **exclusive (X)** lock gives a writer sole access.
- **Two phase locking:** a growing phase, then a shrinking phase. No new locks after the first release. It guarantees conflict serialisability.
- **Conflict serialisability test:** draw an edge Ti → Tj for each conflicting pair (same item, at least one write) where Ti acts first. **A cycle means it is not serialisable.**
- **Deadlocks:** the DBMS finds cycles and rolls back a victim, and the app retries.

### 9. Recovery and Backup

- **Write ahead logging:** the log record reaches disk **before** the data page.
- **After a crash:** **redo** committed transactions and **undo** uncommitted ones.
- **Checkpoints** limit how much log must be replayed.
- **Backups:** full backups plus frequent **transaction log backups** give point in time recovery (for example, within 5 minutes).

### 10. Indexes

**Analogy: the index at the back of a textbook.** It finds the page without reading the whole book.

| Index | Good for | Not good for |
|---|---|---|
| B+ tree | Equality **and ranges**, sorting | Nothing major; it is the default choice |
| Hash | Equality only | Ranges |
| Clustered | Physical row order (**one per table**) | Not applicable |
| Composite (a, b) | Queries on a, or on a and b (the **leftmost prefix**) | Queries on b alone |

- **Costs:** every insert, update and delete must update every index, so heavy write tables need few indexes.
- **Low selectivity** columns (such as gender) gain little from an index.
- **High value targets:** columns that are searched often and are highly selective (CNIC, roll_no, email).

### 11. NoSQL and Distributed Data

| Type | Stores | Good for |
|---|---|---|
| Key value | Simple lookups by key | Sessions, caches |
| Document | JSON like records | Flexible profiles, catalogues |
| Column family | Wide, sparse rows | Huge analytics and time series writes |
| Graph | Nodes and edges | Social networks, recommendations |

- **Use relational databases** for money, enrolments and anything needing ACID transactions.
- **CAP theorem:** during a network partition, a system must choose **consistency or availability**.

### Quick Revision Checklist

- [ ] I can tell the three schema levels and both kinds of data independence apart.
- [ ] I can identify superkeys, candidate keys, primary keys and foreign keys.
- [ ] I can apply relational algebra, including difference and division.
- [ ] I can map ER relationships (1:N, 1:1, M:N, weak entities) to tables.
- [ ] I can predict join, group, NULL and NOT IN results.
- [ ] I can compute attribute closures and find candidate keys.
- [ ] I can name the normal form of a table and normalise it.
- [ ] I can name concurrency anomalies and the isolation level that stops each.
- [ ] I can test a schedule for conflict serialisability.
- [ ] I can choose the right index or database type for a workload.

### Common Traps

1. `= NULL` instead of `IS NULL`; and `NOT IN` with NULLs.
2. A WHERE condition on the right table of a LEFT JOIN.
3. Thinking AVG and COUNT(col) include NULLs.
4. Confusing 3NF with BCNF when the right side is a prime attribute.
5. Choosing a primary key that can change (email, phone).
6. Adding indexes everywhere on write heavy tables.

---

### Question Bank

#### B-DB-021
- **Course:** Database Systems
- **Topic:** Database approach
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Each department of a university keeps its own spreadsheet of students. A student's phone number is different in three of the files. What is the main problem that a database approach solves?

**A.** Phone numbers must always be encrypted
**B.** Spreadsheets cannot store any phone numbers
**C.** Too few files for the number of students
**D.** Redundant copies that become inconsistent

**Answer:** D

**Explanation:** Separate files repeat the same data, and the copies drift apart. A shared database stores each fact once and enforces rules on it.

**Why the other options are wrong:**
- **A.** Encryption is a separate concern.
- **B.** Spreadsheets can store phone numbers.
- **C.** More files would make it worse.

---
#### B-DB-022
- **Course:** Database Systems
- **Topic:** Three schema architecture
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** A student portal shows each student only their own marks, in a simplified layout. Which level of the three schema architecture is this?

**A.** Internal level
**B.** Physical level
**C.** External level
**D.** Conceptual level

**Answer:** C

**Explanation:** The external level gives each user group its own view. The conceptual level describes the whole database, and the internal level describes storage.

**Why the other options are wrong:**
- **A.** The internal level is about storage details.
- **B.** Physical is another name for internal.
- **D.** The conceptual level covers the whole schema, not one user's view.

---
#### B-DB-023
- **Course:** Database Systems
- **Topic:** Data independence
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A DBA adds a new email column to Students. The existing reports keep working without any change. What does this show?

**A.** Physical data independence
**B.** Entity integrity
**C.** Referential integrity
**D.** Logical data independence

**Answer:** D

**Explanation:** Logical data independence means the conceptual schema can change, for example by adding a column, without breaking external views and apps.

**Why the other options are wrong:**
- **A.** Physical independence is about changes to storage.
- **B.** Entity integrity concerns non NULL primary keys.
- **C.** Referential integrity concerns foreign keys.

---
#### B-DB-024
- **Course:** Database Systems
- **Topic:** DBMS components
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Which part of a DBMS decides how to run a SQL query, for example whether to use an index or scan the whole table?

**A.** The report generator
**B.** The backup manager
**C.** The data dictionary
**D.** The query optimiser

**Answer:** D

**Explanation:** The optimiser compares possible execution plans and picks the cheapest one it can find.

**Why the other options are wrong:**
- **A.** Reports present results; they do not plan queries.
- **B.** The backup manager handles copies of the data.
- **C.** The data dictionary stores metadata.

---
#### B-DB-025
- **Course:** Database Systems
- **Topic:** Relational model
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** A table has 5 columns and 120 rows. What are its degree and cardinality?

**A.** Degree 120, cardinality 5
**B.** Degree 5, cardinality 5
**C.** Degree 600, cardinality 1
**D.** Degree 5, cardinality 120

**Answer:** D

**Explanation:** Degree is the number of attributes (columns). Cardinality is the number of tuples (rows).

**Why the other options are wrong:**
- **A.** This swaps the two.
- **B.** Cardinality counts rows.
- **C.** This multiplies them, which has no meaning.

---
#### B-DB-026
- **Course:** Database Systems
- **Topic:** Keys
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** roll_no is unique for every student. Why is {roll_no, name} a superkey but not a candidate key?

**A.** It is not unique across rows
**B.** name can never be part of any key
**C.** A superkey must contain only one column
**D.** It is not minimal

**Answer:** D

**Explanation:** A candidate key is a minimal superkey. Removing name still leaves a unique identifier.

**Why the other options are wrong:**
- **A.** It is unique, because it contains roll_no.
- **B.** name can be part of a key in other tables.
- **C.** Superkeys can have many columns.

---
#### B-DB-027
- **Course:** Database Systems
- **Topic:** Composite keys
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Enrollment(student_id, course_id, grade) records each student in each course. Why can student_id alone not be the primary key?

**A.** course_id would then become a foreign key
**B.** student_id is always NULL in this table
**C.** Primary keys must be text values
**D.** student_id repeats across courses

**Answer:** D

**Explanation:** One student takes many courses, so student_id repeats. The pair (student_id, course_id) is unique.

**Why the other options are wrong:**
- **A.** course_id can be a foreign key anyway.
- **B.** It is never NULL here.
- **C.** Keys can be numbers.

---
#### B-DB-028
- **Course:** Database Systems
- **Topic:** Integrity constraints
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** What does entity integrity require?

**A.** Foreign keys must match an existing primary key
**B.** Every column must have a default value
**C.** Primary key values can never be NULL
**D.** Tables must be in third normal form

**Answer:** C

**Explanation:** A primary key identifies each row, and a NULL identifies nothing.

**Why the other options are wrong:**
- **A.** That is referential integrity.
- **B.** Defaults are optional.
- **D.** Normal forms are a design guideline.

---
#### B-DB-029
- **Course:** Database Systems
- **Topic:** Relational algebra
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Relation A has 4 rows and relation B has 5 rows. How many rows does the Cartesian product A × B have?

**A.** 9
**B.** 4
**C.** 20
**D.** 16

**Answer:** C

**Explanation:** Every row of A pairs with every row of B: 4 × 5 = 20.

**Why the other options are wrong:**
- **A.** The counts multiply; they do not add.
- **B.** Each A row appears 5 times.
- **D.** This squares the row count of A.

---
#### B-DB-030
- **Course:** Database Systems
- **Topic:** Natural join
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Students(roll, name) has rolls 1, 2 and 3. Results(roll, marks) has 3 rows, with rolls 1, 1 and 2. How many rows does the natural join return?

**A.** 2
**B.** 9
**C.** 6
**D.** 3

**Answer:** D

**Explanation:** It matches on roll: student 1 pairs with two result rows and student 2 with one. Student 3 has no results. That is 3 rows.

**Why the other options are wrong:**
- **A.** Student 1 appears twice.
- **B.** That is the Cartesian product.
- **C.** This counts students times distinct rolls.

---
#### B-DB-031
- **Course:** Database Systems
- **Topic:** Set operations
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** When can two relations be combined with UNION?

**A.** When they have the same number of rows
**B.** When they share a primary key value
**C.** When columns match in number and type
**D.** When one relation is empty

**Answer:** C

**Explanation:** UNION needs "union compatible" relations: the same number of attributes with compatible domains.

**Why the other options are wrong:**
- **A.** Row counts can differ.
- **B.** Keys are irrelevant to UNION.
- **D.** Empty relations are not required.

---
#### B-DB-032
- **Course:** Database Systems
- **Topic:** Relational algebra
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Registered(roll) lists registered students and Paid(roll) lists students who paid. Which operation gives students who registered but did not pay?

**A.** Registered ∪ Paid
**B.** Registered ∩ Paid
**C.** Registered × Paid
**D.** Registered − Paid

**Answer:** D

**Explanation:** Set difference keeps the rows in the first relation that are not in the second.

**Why the other options are wrong:**
- **A.** Union combines everyone.
- **B.** Intersection gives those who did both.
- **C.** The Cartesian product pairs everyone with everyone.

---
#### B-DB-033
- **Course:** Database Systems
- **Topic:** Relational division
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** hard

**Question:** Which relational algebra operation answers "Which students have taken ALL of the core courses"?

**A.** Selection
**B.** Projection
**C.** Division
**D.** Union

**Answer:** C

**Explanation:** Division returns the values of one attribute that are paired with every value in another relation. It is the "for all" query.

**Why the other options are wrong:**
- **A.** Selection filters rows by a condition.
- **B.** Projection picks columns.
- **D.** Union combines relations.

---
#### B-DB-034
- **Course:** Database Systems
- **Topic:** Algebra to SQL
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Which SQL query is equivalent to σ marks > 80 (Results)?

**A.** SELECT marks FROM Results;
**B.** SELECT COUNT(*) FROM Results;
**C.** SELECT * FROM Results ORDER BY marks DESC;
**D.** SELECT * FROM Results WHERE marks > 80;

**Answer:** D

**Explanation:** Selection (σ) filters rows, which is what WHERE does. It keeps all the columns.

**Why the other options are wrong:**
- **A.** This is a projection on marks.
- **B.** This counts rows.
- **C.** Sorting does not filter.

---
#### B-DB-035
- **Course:** Database Systems
- **Topic:** NULL arithmetic
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** What does SELECT 5 + NULL; return?

**A.** 5
**B.** 0
**C.** NULL
**D.** An error

**Answer:** C

**Explanation:** Any arithmetic with NULL ("unknown") gives NULL. Use COALESCE(x, 0) to replace NULLs when needed.

**Why the other options are wrong:**
- **A.** NULL is not treated as 0.
- **B.** The unknown value makes the result unknown.
- **D.** It is valid SQL.

---
#### B-DB-036
- **Course:** Database Systems
- **Topic:** Aggregates and NULL
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** The city column has the values Lahore, Lahore, Karachi, NULL and Multan. What does SELECT COUNT(DISTINCT city) return?

**A.** 5
**B.** 4
**C.** 2
**D.** 3

**Answer:** D

**Explanation:** DISTINCT gives Lahore, Karachi and Multan. COUNT ignores the NULL, so the answer is 3.

**Why the other options are wrong:**
- **A.** Duplicates and NULL are not counted.
- **B.** The NULL is not counted.
- **C.** There are three distinct non NULL cities.

---
#### B-DB-037
- **Course:** Database Systems
- **Topic:** Weak entities
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** An employee's Dependents are identified by name only within that employee, so two employees could each have a dependent named "Ali". What is Dependent in ER terms?

**A.** A multivalued attribute of the dependent
**B.** A strong entity with its own unique key
**C.** A weak entity, keyed by its owner
**D.** A relationship between two employees

**Answer:** C

**Explanation:** A weak entity has no key of its own. Its key combines the owner's key (emp_id) with a partial key (name).

**Why the other options are wrong:**
- **A.** It has its own attributes, so it is more than one attribute.
- **B.** Names alone are not unique.
- **D.** Dependents are not employees.

---
#### B-DB-038
- **Course:** Database Systems
- **Topic:** ER to tables
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** One department has many employees, and each employee works in one department. How is this relationship stored?

**A.** Both tables are merged into one
**B.** An emp_id foreign key in the Departments table
**C.** A separate junction table is required
**D.** A dept_id foreign key in the Employees table

**Answer:** D

**Explanation:** For one to many, put the foreign key on the "many" side, which here is Employees.

**Why the other options are wrong:**
- **A.** Merging repeats department data.
- **B.** Departments would need many emp_id values.
- **C.** Junction tables are for many to many.

---
#### B-DB-039
- **Course:** Database Systems
- **Topic:** ER to tables
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Each citizen has at most one passport, and each passport belongs to exactly one citizen. How should Passports(passport_no, citizen_id, ...) enforce this?

**A.** Add no constraint, and check it in the app
**B.** Make citizen_id a plain foreign key only
**C.** A UNIQUE foreign key on citizen_id
**D.** Store the passport inside the citizen's name

**Answer:** C

**Explanation:** The foreign key makes sure the citizen exists. UNIQUE stops two passports pointing to the same citizen, giving one to one.

**Why the other options are wrong:**
- **A.** The database should enforce the rule.
- **B.** That would allow one to many.
- **D.** This mixes unrelated data.

---
#### B-DB-040
- **Course:** Database Systems
- **Topic:** ER design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A student can have any number of phone numbers. How should this be stored?

**A.** Columns phone1, phone2 and phone3 in Students
**B.** All phones in one comma separated column
**C.** A separate StudentPhones table
**D.** Only the first phone, ignoring the rest

**Answer:** C

**Explanation:** Multivalued attributes go into their own table, one row per value. This supports any count, and searching works properly.

**Why the other options are wrong:**
- **A.** This sets a fixed limit and leaves NULL columns.
- **B.** This breaks 1NF and makes searching hard.
- **D.** This loses data.

---
#### B-DB-041
- **Course:** Database Systems
- **Topic:** Joins
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Orders has 4 rows with customer_id values 1, 1, 2 and 5. Customers has ids 1, 2 and 3. How many rows does Orders INNER JOIN Customers on customer_id return?

**A.** 2
**B.** 4
**C.** 3
**D.** 5

**Answer:** C

**Explanation:** The two orders for customer 1 and the one for customer 2 match. The order for customer 5 has no match. That is 3 rows.

**Why the other options are wrong:**
- **A.** Customer 1 has two orders, so both appear.
- **B.** The order for customer 5 has no matching customer.
- **D.** An inner join never returns more than all the matches.

---
#### B-DB-042
- **Course:** Database Systems
- **Topic:** Grouping
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** The dept column of Employees holds CS, CS, EE, ME, EE and CS. How many rows does SELECT dept, COUNT(*) FROM Employees GROUP BY dept; return?

**A.** 6
**B.** 1
**C.** 2
**D.** 3

**Answer:** D

**Explanation:** GROUP BY makes one row per distinct department: CS (3), EE (2) and ME (1).

**Why the other options are wrong:**
- **A.** Grouping merges rows with the same department.
- **B.** Without GROUP BY there would be one total row.
- **C.** There are three distinct departments.

---
#### B-DB-043
- **Course:** Database Systems
- **Topic:** WHERE and HAVING
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** hard

**Question:** Applicants(city, marks) has six rows: Lahore 70, Lahore 55, Lahore 80, Karachi 65, Multan 90 and Multan 61. Which cities does this query return?

```sql
SELECT city, COUNT(*)
FROM Applicants
WHERE marks >= 60
GROUP BY city
HAVING COUNT(*) >= 2;
```

**A.** Lahore only
**B.** Multan only
**C.** Lahore, Karachi and Multan
**D.** Lahore and Multan

**Answer:** D

**Explanation:** WHERE removes Lahore 55 first. The counts are then Lahore 2, Karachi 1 and Multan 2. HAVING keeps cities with at least 2.

**Why the other options are wrong:**
- **A.** Multan also has 2 rows at 60 or above.
- **B.** Lahore still has 2 rows after WHERE.
- **C.** Karachi has only 1.

---
#### B-DB-044
- **Course:** Database Systems
- **Topic:** Subqueries
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** What makes a subquery "correlated"?

**A.** It uses outer row values, per row
**B.** It returns exactly one value every time
**C.** It is written inside a FROM clause
**D.** It uses the DISTINCT keyword

**Answer:** A

**Explanation:** A correlated subquery refers to the current outer row, such as "the average of this employee's own department", so it is evaluated for each outer row.

**Why the other options are wrong:**
- **B.** Single value subqueries can be uncorrelated.
- **C.** Its position does not define correlation.
- **D.** DISTINCT is unrelated.

---
#### B-DB-045
- **Course:** Database Systems
- **Topic:** NULL traps
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** hard

**Question:** This query returns zero rows, even though many students have not paid. Fees.roll contains one NULL value. Why?

```sql
SELECT name FROM Students
WHERE roll NOT IN (SELECT roll FROM Fees);
```

**A.** A NULL in the list makes NOT IN fail
**B.** NOT IN works only with numbers
**C.** Subqueries cannot be used inside WHERE
**D.** The Students table must be indexed first

**Answer:** A

**Explanation:** roll NOT IN (1, 2, NULL) means roll ≠ 1 AND roll ≠ 2 AND roll ≠ NULL. The last part is unknown, so no row qualifies. Use NOT EXISTS, or filter out the NULLs.

**Why the other options are wrong:**
- **B.** NOT IN works with any type.
- **C.** Subqueries in WHERE are standard SQL.
- **D.** Indexes affect speed, not results.

---
#### B-DB-046
- **Course:** Database Systems
- **Topic:** Pattern matching
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Which condition finds every name that starts with "Mu"?

**A.** name = 'Mu%'
**B.** name LIKE '%Mu'
**C.** name LIKE 'Mu%'
**D.** name LIKE 'Mu_'

**Answer:** C

**Explanation:** % matches any number of characters, so 'Mu%' means "starts with Mu".

**Why the other options are wrong:**
- **A.** = compares exactly, so % is not treated as a wildcard.
- **B.** That means "ends with Mu".
- **D.** _ matches exactly one character, so only 3 letter names would match.

---
#### B-DB-047
- **Course:** Database Systems
- **Topic:** Range conditions
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Which marks are included by WHERE marks BETWEEN 50 AND 60?

**A.** 51 to 59 only
**B.** Anything except 50 to 60
**C.** 50 to 59 only
**D.** 50 to 60 inclusive

**Answer:** D

**Explanation:** BETWEEN is inclusive on both ends: marks >= 50 AND marks <= 60.

**Why the other options are wrong:**
- **A.** Both ends are included.
- **B.** That would be NOT BETWEEN.
- **C.** 60 is also included.

---
#### B-DB-048
- **Course:** Database Systems
- **Topic:** SQL language parts
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Which statement is part of the Data Definition Language (DDL)?

**A.** INSERT INTO Students ...
**B.** UPDATE Students SET marks = ...
**C.** ALTER TABLE Students ADD ...
**D.** SELECT * FROM Students

**Answer:** C

**Explanation:** DDL defines structure: CREATE, ALTER and DROP. DML works with the data: SELECT, INSERT, UPDATE and DELETE.

**Why the other options are wrong:**
- **A.** INSERT is DML.
- **B.** UPDATE is DML.
- **D.** SELECT is a query (DML).

---
#### B-DB-049
- **Course:** Database Systems
- **Topic:** Removing data
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** An old table, Temp2023, must be removed completely, both its rows and its structure. Which statement does this?

**A.** DELETE FROM Temp2023;
**B.** TRUNCATE TABLE Temp2023;
**C.** DROP TABLE Temp2023;
**D.** UPDATE Temp2023 SET * = NULL;

**Answer:** C

**Explanation:** DROP removes the table definition and all its data. DELETE and TRUNCATE empty the table but keep it.

**Why the other options are wrong:**
- **A.** DELETE removes rows but keeps the table.
- **B.** TRUNCATE empties the table but keeps it.
- **D.** This is not valid SQL.

---
#### B-DB-050
- **Course:** Database Systems
- **Topic:** Self joins
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Employees(id, name, manager_id) stores each employee's manager as another employee's id. How can you list each employee's name with their manager's name?

**A.** A self join of Employees
**B.** A UNION of Employees with itself
**C.** GROUP BY manager_id only
**D.** A CROSS JOIN with Departments

**Answer:** A

**Explanation:** Join the table to itself under two aliases: e.manager_id = m.id. Then select e.name and m.name.

**Why the other options are wrong:**
- **B.** UNION stacks rows; it does not pair them.
- **C.** Grouping counts rows but loses the names.
- **D.** Departments are not needed.

---
#### B-DB-051
- **Course:** Database Systems
- **Topic:** Sorting and limiting
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Which standard SQL query returns the 3 highest marks?

**A.** SELECT * FROM Results ORDER BY roll_no DESC FETCH FIRST 3 ROWS ONLY;
**B.** SELECT TOP marks FROM Results WHERE 3;
**C.** SELECT * FROM Results ORDER BY marks DESC FETCH FIRST 3 ROWS ONLY;
**D.** SELECT * FROM Results WHERE marks = MAX(3);

**Answer:** C

**Explanation:** Sort from highest to lowest, then keep the first 3 rows.

**Why the other options are wrong:**
- **A.** This sorts by roll number, not by marks.
- **B.** This is not valid SQL.
- **D.** MAX cannot be used like this in WHERE.

---
#### B-DB-052
- **Course:** Database Systems
- **Topic:** Grouping rules
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Why does this query fail in standard SQL?

```sql
SELECT city, name, COUNT(*)
FROM Applicants
GROUP BY city;
```

**A.** COUNT(*) cannot be used with GROUP BY
**B.** city must appear after COUNT(*)
**C.** name is not grouped or aggregated
**D.** GROUP BY needs an ORDER BY clause

**Answer:** C

**Explanation:** Each group (city) has many names, so SQL cannot pick one. Selected columns must be grouped or aggregated.

**Why the other options are wrong:**
- **A.** COUNT(*) with GROUP BY is the normal pattern.
- **B.** Column order in SELECT does not matter.
- **D.** ORDER BY is optional.

---
#### B-DB-053
- **Course:** Database Systems
- **Topic:** Set operations
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Query 1 returns the values 1, 2 and 3. Query 2 returns 3 and 4. How many rows do UNION and UNION ALL return?

**A.** UNION 5, UNION ALL 4
**B.** Both return 5
**C.** Both return 4
**D.** UNION 4, UNION ALL 5

**Answer:** D

**Explanation:** UNION removes duplicates, giving 1, 2, 3 and 4. UNION ALL keeps all 5 rows, including both 3s.

**Why the other options are wrong:**
- **A.** This swaps the two.
- **B.** UNION removes duplicates.
- **C.** UNION ALL keeps duplicates.

---
#### B-DB-054
- **Course:** Database Systems
- **Topic:** Constraints
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Marks must always be between 0 and 100. Which constraint enforces this inside the database?

**A.** UNIQUE
**B.** PRIMARY KEY
**C.** CHECK (marks BETWEEN 0 AND 100)
**D.** NOT NULL with DEFAULT 0 on marks column

**Answer:** C

**Explanation:** CHECK rejects any insert or update that breaks the condition.

**Why the other options are wrong:**
- **A.** UNIQUE prevents duplicates.
- **B.** A primary key identifies rows.
- **D.** DEFAULT only fills in missing values.

---
#### B-DB-055
- **Course:** Database Systems
- **Topic:** Referential actions
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Fees.roll references Students.roll with ON DELETE CASCADE. A student row is deleted. What happens to that student's fee rows?

**A.** They are deleted automatically
**B.** Their roll values are all set to NULL
**C.** The delete is blocked
**D.** Nothing happens to them

**Answer:** A

**Explanation:** CASCADE carries the delete through to the referencing rows. Use it carefully, because one delete can remove a lot of data.

**Why the other options are wrong:**
- **B.** That is ON DELETE SET NULL.
- **C.** That is the default RESTRICT or NO ACTION behaviour.
- **D.** Leaving them would create orphan rows.

---
#### B-DB-056
- **Course:** Database Systems
- **Topic:** Views
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Clerks need to see employee names and departments, but not salaries. What is the simplest database feature for this?

**A.** A view of the allowed columns
**B.** A second copy of the table with no salaries
**C.** Deleting the salary column from the table
**D.** Asking clerks not to read the salary column

**Answer:** A

**Explanation:** A view is a stored query that acts like a table. Grant clerks access to the view, not to the base table.

**Why the other options are wrong:**
- **B.** A copy becomes outdated.
- **C.** The salaries are still needed.
- **D.** Trust is not access control.

---
#### B-DB-057
- **Course:** Database Systems
- **Topic:** Reviewing AI generated queries
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** An AI assistant wrote an API that runs SELECT * FROM Students and sends every row to the mobile app, which shows only names and photos. The table also holds CNIC numbers and phone numbers. What is the best review comment?

**A.** Fine, since the app hides the extra fields
**B.** Select only the needed columns
**C.** Add more columns so the app can grow later
**D.** Compress the response to speed it up

**Answer:** B

**Explanation:** Anything sent can be captured, so hiding fields in the app is not protection. Fetching only the needed columns protects privacy and reduces data transfer.

**Why the other options are wrong:**
- **A.** Data hidden in the app is still sent over the network.
- **C.** That makes the leak bigger.
- **D.** Compression does not protect privacy.

---
#### B-DB-058
- **Course:** Database Systems
- **Topic:** Aggregates and NULL
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** The marks column has three rows: 80, NULL and 60. What does SELECT AVG(marks) return?

**A.** 46.7
**B.** 70
**C.** NULL
**D.** 140

**Answer:** B

**Explanation:** AVG ignores NULL values: (80 + 60) ÷ 2 = 70.

**Why the other options are wrong:**
- **A.** This treats NULL as 0.
- **C.** Aggregates skip NULLs instead of returning NULL.
- **D.** That is the sum.

---
#### B-DB-059
- **Course:** Database Systems
- **Topic:** Outer join traps
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** hard

**Question:** This query should list every student, with fees above 1000 shown where they exist. Students with no fee rows disappear from the result. Why?

```sql
SELECT s.name, f.amount
FROM Students s
LEFT JOIN Fees f ON s.roll = f.roll
WHERE f.amount > 1000;
```

**A.** LEFT JOIN cannot be used with WHERE
**B.** WHERE drops rows with NULL amount
**C.** The join should be on name instead of roll
**D.** Fees must be the left table

**Answer:** B

**Explanation:** Students without fees get NULL in amount, and NULL > 1000 is not true. WHERE throws those rows away, so the query behaves like an inner join. Move the condition into the ON clause.

**Why the other options are wrong:**
- **A.** LEFT JOIN works with WHERE; the condition is in the wrong place.
- **C.** roll is the correct join key.
- **D.** Swapping the tables keeps fees, not students.

---
#### B-DB-060
- **Course:** Database Systems
- **Topic:** Reporting queries
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A report must show every department with its number of students, including departments that have 0 students. Which approach is right?

**A.** Students INNER JOIN Departments, then COUNT(*)
**B.** Departments LEFT JOIN Students, COUNT(s.roll)
**C.** Count from the Students table only
**D.** Departments CROSS JOIN Students, then COUNT(*)

**Answer:** B

**Explanation:** Starting from Departments keeps empty departments. COUNT(s.roll) counts NULLs as 0, giving the right zero counts.

**Why the other options are wrong:**
- **A.** An inner join drops empty departments.
- **C.** Empty departments have no student rows to count.
- **D.** A cross join pairs everything with everything, so the counts are wrong.

---
#### B-DB-061
- **Course:** Database Systems
- **Topic:** Anomalies
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** A course's teacher name is stored in every enrollment row. A clerk changes it in some rows but misses others. What is this called?

**A.** Update anomaly
**B.** Insertion anomaly
**C.** Deletion anomaly
**D.** Phantom read

**Answer:** A

**Explanation:** When a fact is repeated, updating it in some places and not others leaves the data inconsistent.

**Why the other options are wrong:**
- **B.** An insertion anomaly is being unable to add data without other, unrelated data.
- **C.** A deletion anomaly is losing facts when a row is deleted.
- **D.** A phantom read is a concurrency issue.

---
#### B-DB-062
- **Course:** Database Systems
- **Topic:** Anomalies
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** A new course cannot be recorded until at least one student enrols, because course details live only in the Enrollment table. What is this?

**A.** Update anomaly
**B.** Insertion anomaly
**C.** Deletion anomaly
**D.** Lost update problem

**Answer:** B

**Explanation:** Facts about courses depend on enrollments existing. A separate Courses table fixes this.

**Why the other options are wrong:**
- **A.** Nothing is being updated.
- **C.** Nothing is being deleted.
- **D.** A lost update is a concurrency issue.

---
#### B-DB-063
- **Course:** Database Systems
- **Topic:** First normal form
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** A Students table has a phones column containing values like "0300-1234567, 0321-7654321". Which normal form does it violate?

**A.** First normal form
**B.** Second normal form
**C.** Third normal form
**D.** None; it is fine

**Answer:** A

**Explanation:** 1NF requires atomic (single) values in each cell. A list in one cell breaks it.

**Why the other options are wrong:**
- **B.** 2NF builds on 1NF; this fails earlier.
- **C.** 3NF also comes after 1NF.
- **D.** The list makes searching and updating unreliable.

---
#### B-DB-064
- **Course:** Database Systems
- **Topic:** Functional dependencies
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Given A → B and B → C, which dependency always follows?

**A.** C → A
**B.** B → A
**C.** C → B
**D.** A → C

**Answer:** D

**Explanation:** Transitivity: if A decides B and B decides C, then A decides C.

**Why the other options are wrong:**
- **A.** Dependencies do not reverse automatically.
- **B.** Dependencies do not reverse automatically.
- **C.** Dependencies do not reverse automatically.

---
#### B-DB-065
- **Course:** Database Systems
- **Topic:** Finding keys
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** R(A, B, C, D) has A → B, B → C and C → D. What is the candidate key?

**A.** AB
**B.** A
**C.** B
**D.** ABCD

**Answer:** B

**Explanation:** A+ = {A, B, C, D}, the whole relation, and A is a single attribute, so it is minimal.

**Why the other options are wrong:**
- **A.** AB is a superkey but not minimal.
- **C.** B+ = {B, C, D} misses A.
- **D.** ABCD is a superkey but not minimal.

---
#### B-DB-066
- **Course:** Database Systems
- **Topic:** Finding keys
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** hard

**Question:** R(A, B, C) has AB → C and C → B. AB is one candidate key. Which other set is also a candidate key?

**A.** BC
**B.** C
**C.** AC
**D.** A

**Answer:** C

**Explanation:** AC+ = {A, C} plus B (from C → B), which is all of R. Neither A nor C alone determines everything, so AC is minimal.

**Why the other options are wrong:**
- **A.** BC+ = {B, C} never reaches A.
- **B.** C+ = {C, B} misses A.
- **D.** A+ = {A} on its own.

---
#### B-DB-067
- **Course:** Database Systems
- **Topic:** BCNF
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** hard

**Question:** In R(A, B, C) with AB → C and C → B (candidate keys AB and AC), what is the highest normal form R satisfies?

**A.** 1NF
**B.** 2NF
**C.** BCNF
**D.** 3NF

**Answer:** D

**Explanation:** C → B has C, which is not a superkey, so BCNF fails. B is part of a candidate key (a prime attribute), so 3NF holds.

**Why the other options are wrong:**
- **A.** It satisfies more than 1NF.
- **B.** It reaches 3NF, not just 2NF.
- **C.** C → B breaks BCNF.

---
#### B-DB-068
- **Course:** Database Systems
- **Topic:** Decomposition
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** R(A, B, C) with A → B is split into R1(A, B) and R2(A, C). Is this decomposition lossless?

**A.** Yes, as A is a key of R1
**B.** No, because every split loses data
**C.** Yes, because both tables have 2 columns
**D.** No, because C has been separated from B

**Answer:** A

**Explanation:** A split is lossless if the common attributes form a key of one of the parts. Here A is shared and A → B, so joining back gives exactly R.

**Why the other options are wrong:**
- **B.** Well chosen splits lose nothing.
- **C.** Column counts are not the test.
- **D.** Joining on A rebuilds the B and C pairs.

---
#### B-DB-069
- **Course:** Database Systems
- **Topic:** Second normal form
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Enrollment(student_id, course_id, course_title, grade) has key (student_id, course_id), and course_id → course_title. What is the correct 2NF fix?

**A.** Move course_title into a Courses table
**B.** Add course_title to the composite primary key
**C.** Delete the grade column
**D.** Use only course_id as the key

**Answer:** A

**Explanation:** course_title depends on only part of the key. Moving it out removes the partial dependency and its repetition.

**Why the other options are wrong:**
- **B.** That does not remove the repetition.
- **C.** The grade belongs to the pair.
- **D.** Rows would then repeat course_id.

---
#### B-DB-070
- **Course:** Database Systems
- **Topic:** Denormalisation
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A management dashboard runs a slow 6 table join hundreds of times an hour, but the underlying data changes only once a night. What is a reasonable design choice?

**A.** Delete the foreign keys to make joins faster
**B.** A nightly refreshed summary table
**C.** Store everything as one large text file
**D.** Remove indexes so the joins run faster

**Answer:** B

**Explanation:** Controlled denormalisation, such as a summary table or a materialised view, trades storage and refresh work for fast reads. Here the data barely changes.

**Why the other options are wrong:**
- **A.** Foreign keys protect integrity and do not slow joins much.
- **C.** Text files lose all the database's benefits.
- **D.** Indexes speed joins up.

---
#### B-DB-071
- **Course:** Database Systems
- **Topic:** Normal forms
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Assignment(emp_id, project_id, hours) has key (emp_id, project_id) and no other dependencies. What is its highest normal form?

**A.** 1NF
**B.** 2NF
**C.** 3NF only
**D.** BCNF

**Answer:** D

**Explanation:** The only dependency is key → hours, and the key is a superkey. So every determinant is a superkey, which is BCNF.

**Why the other options are wrong:**
- **A.** It meets much more than 1NF.
- **B.** There are no partial dependencies.
- **C.** It also meets BCNF.

---
#### B-DB-072
- **Course:** Database Systems
- **Topic:** Attribute closure
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** R(A, B, C) has A → B and B → C. Is B a key of R?

**A.** Yes, because B determines C
**B.** No, because B+ = {B, C} and misses A
**C.** Yes, because every attribute is a key
**D.** No, because B is in the middle of the chain

**Answer:** B

**Explanation:** A key must determine every attribute. B+ = {B, C} does not include A.

**Why the other options are wrong:**
- **A.** Determining one attribute is not enough.
- **C.** Most attributes are not keys.
- **D.** Position in a chain is not the test; the closure is.

---
#### B-DB-073
- **Course:** Database Systems
- **Topic:** Participation constraints
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** The rule is "every employee must belong to a department". How is this total participation enforced in Employees(emp_id, dept_id, ...)?

**A.** dept_id as a NOT NULL foreign key
**B.** dept_id as an optional foreign key
**C.** A UNIQUE constraint on dept_id
**D.** A CHECK that dept_id is above 0

**Answer:** A

**Explanation:** NOT NULL forces every employee to have a department, and the foreign key makes sure that department exists.

**Why the other options are wrong:**
- **B.** Optional means some employees could have none.
- **C.** UNIQUE would allow only one employee per department.
- **D.** The number could still point to no real department.

---
#### B-DB-074
- **Course:** Database Systems
- **Topic:** Mapping specialisation
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Person is specialised into Student and Teacher, which share name and CNIC but have different extra fields. Which mapping is common and keeps the data clean?

**A.** A Person table plus linked subtype tables
**B.** One table holding every column of every type
**C.** Separate unrelated tables that copy name and CNIC
**D.** Storing the type only in a comment

**Answer:** A

**Explanation:** Shared fields live once in Person. Each subtype table adds its own fields, linked by the same key.

**Why the other options are wrong:**
- **B.** This works, but leaves many NULL columns.
- **C.** Copying shared data invites inconsistency.
- **D.** Comments are not data.

---
#### B-DB-075
- **Course:** Database Systems
- **Topic:** Functional dependencies
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** What does the functional dependency roll_no → name mean?

**A.** Two rows with the same roll_no always have the same name
**B.** Two rows with the same name always have the same roll_no
**C.** roll_no and name must be equal
**D.** name is calculated from roll_no

**Answer:** A

**Explanation:** The left side decides the right side: one roll number maps to exactly one name.

**Why the other options are wrong:**
- **B.** That is name → roll_no, a different dependency.
- **C.** The values are not equal.
- **D.** Dependency does not mean a formula.

---
#### B-DB-076
- **Course:** Database Systems
- **Topic:** Dependencies in data
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A table has the rows (Lahore, Punjab), (Lahore, Punjab), (Karachi, Sindh) and (Multan, Punjab). Which dependency does this data rule out?

**A.** city → province
**B.** province → city
**C.** city → city
**D.** None; both directions hold

**Answer:** B

**Explanation:** Punjab appears with both Lahore and Multan, so province cannot determine city. city → province is consistent with the data.

**Why the other options are wrong:**
- **A.** Each city always maps to the same province.
- **C.** Every attribute trivially determines itself.
- **D.** province → city is broken.

---
#### B-DB-077
- **Course:** Database Systems
- **Topic:** Schema design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A developer wants to store each student's enrolled courses as a text column such as "CS101,CS102,MA201" to avoid extra tables. What is the best response?

**A.** Good, since fewer tables are always better
**B.** Use an Enrollment junction table
**C.** Good, as long as the commas are spaced evenly
**D.** Use one column per course instead

**Answer:** B

**Explanation:** A junction table keeps 1NF, supports joins and counts, and lets the database enforce valid course codes.

**Why the other options are wrong:**
- **A.** Fewer tables can make the data harder to use.
- **C.** Formatting does not fix the design.
- **D.** This limits the number of courses and wastes space.

---
#### B-DB-078
- **Course:** Database Systems
- **Topic:** Normalisation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** hard

**Question:** Order(order_id, customer_id, customer_name, product_id, product_name, qty) has the dependencies order_id → customer_id, customer_id → customer_name, product_id → product_name and (order_id, product_id) → qty. How many tables does a full 3NF design need?

**A.** 2
**B.** 3
**C.** 4
**D.** 5

**Answer:** C

**Explanation:** Orders(order_id, customer_id), Customers(customer_id, customer_name), Products(product_id, product_name) and OrderItems(order_id, product_id, qty).

**Why the other options are wrong:**
- **A.** Customer and product data would still repeat.
- **B.** One dependency would still be mixed in with another.
- **D.** Four tables cover every dependency.

---
#### B-DB-079
- **Course:** Database Systems
- **Topic:** Key choice
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Students sometimes change their email address. A designer suggests using email as the primary key of Students. What is the better choice?

**A.** Use email, since it is unique
**B.** A stable surrogate student_id
**C.** Use the student's name
**D.** Use a combination of name and city

**Answer:** B

**Explanation:** Primary keys should never change, because every foreign key points to them. Keep email as a UNIQUE column.

**Why the other options are wrong:**
- **A.** Changing a key means updating every reference.
- **C.** Names are not unique.
- **D.** This is still not reliably unique, and it can change.

---
#### B-DB-080
- **Course:** Database Systems
- **Topic:** Reviewing AI designs
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** An AI designed schema stores each payment in Payments and also a total_paid column in Students, updated by the app. After a month, some totals do not match the payments. What is the best fix?

**A.** Recalculate total_paid by hand each month
**B.** Derive totals or update both together
**C.** Delete the Payments table and keep only totals
**D.** Increase the precision of total_paid

**Answer:** B

**Explanation:** Stored totals are redundant copies that drift when an update fails. Compute them with a query, or update both values in one transaction.

**Why the other options are wrong:**
- **A.** Manual fixes do not stop the drift.
- **C.** This loses the payment history.
- **D.** Precision is not the cause.

---
#### B-DB-081
- **Course:** Database Systems
- **Topic:** ACID properties
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Two clerks book seats at the same time, and the final result is as if one booking finished before the other began. Which ACID property is this?

**A.** Atomicity
**B.** Consistency
**C.** Isolation
**D.** Durability

**Answer:** C

**Explanation:** Isolation makes concurrent transactions behave as if they ran one after another.

**Why the other options are wrong:**
- **A.** Atomicity is all or nothing within one transaction.
- **B.** Consistency keeps data valid under the rules.
- **D.** Durability keeps committed data after a crash.

---
#### B-DB-082
- **Course:** Database Systems
- **Topic:** ACID properties
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** A fee payment is committed, and one second later the server loses power. After restart, the payment is still there. Which property guarantees this?

**A.** Isolation
**B.** Durability
**C.** Atomicity
**D.** Normalisation

**Answer:** B

**Explanation:** Durability means committed changes survive failures, usually because the commit is first written to a log on disk.

**Why the other options are wrong:**
- **A.** Isolation is about running at the same time as other transactions.
- **C.** Atomicity is about partial work being undone.
- **D.** Normalisation is a design topic.

---
#### B-DB-083
- **Course:** Database Systems
- **Topic:** Concurrency problems
- **Level:** Apply
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** T1 changes a student's marks but has not committed. T2 reads the new marks and prints a result card. T1 then rolls back. What problem occurred?

**A.** Dirty read
**B.** Lost update
**C.** Phantom read
**D.** Deadlock

**Answer:** A

**Explanation:** T2 read uncommitted data that never officially existed.

**Why the other options are wrong:**
- **B.** A lost update is one write overwriting another.
- **C.** A phantom read is new rows appearing.
- **D.** Nobody is stuck waiting.

---
#### B-DB-084
- **Course:** Database Systems
- **Topic:** Concurrency problems
- **Level:** Apply
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** Inside one transaction, T1 reads a student's balance twice and gets two different values, because T2 committed an update in between. What is this called?

**A.** Dirty read
**B.** Non repeatable read
**C.** Phantom read
**D.** Lost update problem

**Answer:** B

**Explanation:** The same row gives different values within one transaction, because another transaction committed a change.

**Why the other options are wrong:**
- **A.** The data T1 read was committed.
- **C.** Phantom reads involve new or removed rows.
- **D.** T1 did not write anything.

---
#### B-DB-085
- **Course:** Database Systems
- **Topic:** Concurrency problems
- **Level:** Apply
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** A transaction counts students with marks above 80 twice and gets 50, then 51, because another transaction inserted a new row in between. What is this?

**A.** Phantom read
**B.** Dirty read
**C.** Lost update
**D.** Deadlock cycle

**Answer:** A

**Explanation:** A phantom is a new row that appears in a repeated range query.

**Why the other options are wrong:**
- **B.** The inserted row was committed.
- **C.** Nothing was overwritten.
- **D.** No one is waiting.

---
#### B-DB-086
- **Course:** Database Systems
- **Topic:** Isolation levels
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** Which isolation level prevents dirty reads, non repeatable reads and phantom reads?

**A.** Read uncommitted
**B.** Read committed
**C.** Repeatable read
**D.** Serializable

**Answer:** D

**Explanation:** Serializable behaves as if transactions ran one by one, which prevents all three. It is the safest but the slowest.

**Why the other options are wrong:**
- **A.** Read uncommitted allows all three.
- **B.** Read committed stops only dirty reads.
- **C.** Repeatable read can still allow phantoms.

---
#### B-DB-087
- **Course:** Database Systems
- **Topic:** Two phase locking
- **Level:** Apply
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** Under two phase locking (2PL), what is a transaction forbidden from doing?

**A.** Reading any data item
**B.** Locking again after any release
**C.** Holding more than one lock at the same time
**D.** Committing while it holds locks

**Answer:** B

**Explanation:** 2PL has a growing phase (only acquire locks) and a shrinking phase (only release them). This guarantees conflict serialisable schedules.

**Why the other options are wrong:**
- **A.** Reading is allowed once the lock is held.
- **C.** Holding many locks is normal.
- **D.** Strict 2PL actually holds locks until commit.

---
#### B-DB-088
- **Course:** Database Systems
- **Topic:** Serialisability
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** hard

**Question:** Schedule: T1 reads X, then T2 writes X, then T1 writes X. Is it conflict serialisable?

**A.** Yes, it is equivalent to running T1 then T2
**B.** Yes, it is equivalent to running T2 then T1
**C.** No, the conflicts form a cycle
**D.** Yes, because there are only two transactions

**Answer:** C

**Explanation:** T1's read of X comes before T2's write, so T1 must come before T2. T2's write comes before T1's write, so T2 must come before T1. The cycle means there is no equivalent serial order.

**Why the other options are wrong:**
- **A.** T2's write before T1's write breaks this order.
- **B.** T1's read before T2's write breaks this order.
- **D.** Two transactions can still conflict.

---
#### B-DB-089
- **Course:** Database Systems
- **Topic:** Locks
- **Level:** Apply
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** easy

**Question:** Two reports read the same row while a clerk wants to update it. How do shared and exclusive locks handle this?

**A.** Readers share; the writer waits
**B.** All three must take turns, one at a time
**C.** The writer updates immediately, while they read
**D.** The readers must wait for the writer to finish

**Answer:** A

**Explanation:** Shared (S) locks are compatible with each other. An exclusive (X) lock needs no other locks on the item.

**Why the other options are wrong:**
- **B.** Readers do not block each other.
- **C.** The writer needs exclusive access.
- **D.** The readers already hold their locks.

---
#### B-DB-090
- **Course:** Database Systems
- **Topic:** Database deadlocks
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** T1 locks row A and waits for row B. T2 locks row B and waits for row A. How does a typical DBMS resolve this?

**A.** It waits forever until an admin restarts it
**B.** It rolls back one victim
**C.** It lets both write at the same time
**D.** It deletes rows A and B

**Answer:** B

**Explanation:** The DBMS finds the cycle in its wait for graph and aborts one transaction, which the application can retry.

**Why the other options are wrong:**
- **A.** Databases detect deadlocks automatically.
- **C.** That would break isolation.
- **D.** Data is never deleted to resolve locks.

---
#### B-DB-091
- **Course:** Database Systems
- **Topic:** Logging
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** What does the write ahead logging (WAL) rule require?

**A.** Log records reach disk before data pages
**B.** Data pages are written first and the log afterwards
**C.** Logs are written only once a week
**D.** The log is kept only in RAM

**Answer:** A

**Explanation:** With the log saved first, the DBMS can always redo or undo changes after a crash.

**Why the other options are wrong:**
- **B.** That order makes recovery unreliable.
- **C.** Logging happens continuously.
- **D.** A RAM only log disappears in a crash.

---
#### B-DB-092
- **Course:** Database Systems
- **Topic:** Recovery
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** When the server crashed, T1 had committed and T2 had not. What does log based recovery do?

**A.** Undo T1 and redo T2
**B.** Redo both transactions
**C.** Undo both transactions
**D.** Redo T1 and undo T2

**Answer:** D

**Explanation:** Committed work must survive, so T1 is redone. Unfinished work must vanish, so T2 is undone.

**Why the other options are wrong:**
- **A.** This is the wrong way round.
- **B.** T2 never committed.
- **C.** T1's commit must be kept.

---
#### B-DB-093
- **Course:** Database Systems
- **Topic:** Checkpoints
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Why does a DBMS take regular checkpoints?

**A.** To shorten crash recovery
**B.** To speed up every individual SELECT query
**C.** To encrypt the database files on disk
**D.** To remove the need for backups

**Answer:** A

**Explanation:** At a checkpoint, changes up to that point are on disk, so recovery starts from there instead of the beginning of the log.

**Why the other options are wrong:**
- **B.** Checkpoints do not speed up queries.
- **C.** They are unrelated to encryption.
- **D.** Backups protect against other failures, such as disk loss.

---
#### B-DB-094
- **Course:** Database Systems
- **Topic:** Index types
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A query often runs WHERE marks BETWEEN 60 AND 80. Which index type helps most?

**A.** A hash index on marks
**B.** A B+ tree index on marks
**C.** No index, since ranges cannot use indexes
**D.** An index on the name column

**Answer:** B

**Explanation:** B+ trees keep keys sorted and link their leaves, so range scans are efficient.

**Why the other options are wrong:**
- **A.** Hash indexes support only equality lookups.
- **C.** Sorted indexes handle ranges well.
- **D.** The filter is on marks.

---
#### B-DB-095
- **Course:** Database Systems
- **Topic:** Composite indexes
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** There is an index on (city, marks). Why can a query with only WHERE marks > 80 not use it efficiently?

**A.** Composite indexes cannot handle numbers
**B.** The index is ordered by city first
**C.** Indexes work only with = conditions
**D.** marks must be indexed twice

**Answer:** B

**Explanation:** Like a phone book sorted by city and then marks, it cannot jump to the marks without knowing the city. Lookups must use the leftmost column.

**Why the other options are wrong:**
- **A.** Numbers are fine.
- **C.** B+ tree indexes support ranges.
- **D.** One index on marks would help; duplicating it would not.

---
#### B-DB-096
- **Course:** Database Systems
- **Topic:** Clustered indexes
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Why can a table have only one clustered index?

**A.** It sets the physical row order
**B.** It uses too much memory for two
**C.** SQL syntax allows only one index
**D.** It works only on the primary key

**Answer:** A

**Explanation:** A table can be stored in only one physical order. Other indexes are non clustered and point to the rows.

**Why the other options are wrong:**
- **B.** Memory is not the reason.
- **C.** Many non clustered indexes are allowed.
- **D.** Other columns can be clustered.

---
#### B-DB-097
- **Course:** Database Systems
- **Topic:** Index selectivity
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** An index on gender (two values) in a 5 million row table barely speeds up WHERE gender = 'F'. Why?

**A.** Each value matches half the table
**B.** Text columns cannot be indexed
**C.** The table is too small for indexes
**D.** Indexes work only on numeric columns

**Answer:** A

**Explanation:** Low selectivity: a lookup still returns about 2.5 million rows, so a full scan is often just as fast.

**Why the other options are wrong:**
- **B.** Text columns can be indexed.
- **C.** 5 million rows is large.
- **D.** Indexes work on many types.

---
#### B-DB-098
- **Course:** Database Systems
- **Topic:** NoSQL
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A social app must quickly answer "friends of friends of this user, up to 3 steps away". Which kind of database fits best?

**A.** A key value store
**B.** A graph database
**C.** A column family store
**D.** Flat CSV files

**Answer:** B

**Explanation:** Graph databases store relationships directly and are built for following links many steps deep.

**Why the other options are wrong:**
- **A.** Key value stores look up single keys.
- **C.** Column stores suit wide analytics tables.
- **D.** Files have no relationship queries.

---
#### B-DB-099
- **Course:** Database Systems
- **Topic:** Distributed databases
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** According to the CAP theorem, what must a distributed database give up when a network partition happens?

**A.** Consistency or availability
**B.** Both consistency and availability
**C.** Partition tolerance alone
**D.** Nothing; it keeps all three

**Answer:** A

**Explanation:** When nodes cannot talk to each other, the system must either refuse some requests (giving up availability) or allow possibly stale answers (giving up consistency).

**Why the other options are wrong:**
- **B.** It can keep one of the two.
- **C.** The partition is already happening.
- **D.** All three cannot be kept during a partition.

---
#### B-DB-100
- **Course:** Database Systems
- **Topic:** Judging AI advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** An AI assistant suggests turning off transactions in the fee posting service "for speed", posting the debit and credit as separate statements. What is the best response?

**A.** Agree, since speed matters most
**B.** Keep the transaction
**C.** Agree, but run it only at night
**D.** Remove the credit step to save time

**Answer:** B

**Explanation:** Without a transaction, a crash between the two statements loses or creates money. Use batching, indexes or better queries for speed.

**Why the other options are wrong:**
- **A.** Correctness of money is not optional.
- **C.** Crashes can happen at night too.
- **D.** Then the books never balance.

---

# END OF FILE
