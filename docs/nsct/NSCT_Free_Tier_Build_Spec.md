# EchoLens NSCT Prep: Free Tier Build Spec and Content

**Owner:** Engr. Tahir Mehmood, EchoLens Digital
**Version:** Free Tier v1
**For:** Claude Code (build) and the EchoLens content team (review)

This file has two parts:

- **Part 1: Build Spec.** What to build, how it behaves, data model, acceptance criteria.
- **Part 2: Content.** The free diagnostic mini test (20 questions) and one sample lesson per Computing Core course (10 lessons, each with notes on one topic and a 20 question practice set covering the whole course). Part 2 follows a strict format so it can be parsed and seeded into the database.

---

# PART 1: BUILD SPEC

## 1.1 Background

HEC's National Skill Competency Test (NSCT) is mandatory for every 7th and 8th semester computing student. The main sitting is in January 2027. Part A is a 2 hour MCQ paper: 75% from 10 Computing Core courses (10% each) and 25% from 3 Domain Core courses of the student's degree. Part B is a 30 minute prompt writing task. MCQs have four options, one correct answer, equal marks and **no negative marking**.

The free tier exists to:
1. Give students real value (a diagnostic score and a taste of the content).
2. Capture leads (name, phone, university, programme).
3. Convert them to paid plans.

## 1.2 Scope of the Free Tier

Build these, and only these, in v1:

| # | Feature | Summary |
|---|---|---|
| F1 | NSCT landing page | Explains the test, the free diagnostic, the plans; main call to action "Take the free diagnostic" |
| F2 | Sign up and login | Email and password with JWT, plus profile fields (below) |
| F3 | Free diagnostic mini test | 20 MCQs, 30 minute timer, auto checked, saved to profile |
| F4 | Diagnostic result page | Score, per course breakdown, per level breakdown, weak areas, full answer review |
| F5 | Sample lessons library | 10 course cards; each opens one sample topic (notes) plus a 20 question practice set with instant feedback |
| F6 | Student profile dashboard | Attempt history, best score, per course progress, sample questions done |
| F7 | Locked content and pricing | Locked topics shown with a lock icon; pricing cards; "Join early bird list" captures interest |
| F8 | Admin view | List of sign ups and attempts, CSV export of leads |

**Not in v1:** payments, full mocks, Part B grader, domain courses. Design the data model so these can be added without migration pain.

## 1.3 Tech Stack

Use the existing EchoLens stack:

- Backend: Node.js with Express
- Database: PostgreSQL
- Auth: JWT (access token), passwords hashed with bcrypt
- Hosting: Render
- Frontend: match the current EchoLens website (navy, teal, mint, cream brand palette below)

**Brand palette:** Navy `#0E3457`, Teal `#028090`, Bright Teal `#16C2B2`, Mint `#03C39A`, Cream `#FAF8F3`.
**Copy rules for all visible text:** no em dashes, no slashes in sentences, no underscores in visible text, plain and friendly English.

## 1.4 Sign Up Fields

| Field | Required | Notes |
|---|---|---|
| Full name | Yes | |
| Email | Yes | Unique, used for login |
| Password | Yes | Minimum 8 characters |
| WhatsApp number | Yes | Pakistani format, for reminders and offers |
| University | Yes | Free text with autocomplete |
| Degree programme | Yes | Dropdown: CS, SE, AI, DS, Cyber Security, IT, Computer Engineering, Information Systems, Bioinformatics, Multimedia and Gaming |
| Current semester | Yes | Dropdown: 6, 7, 8, Graduated |
| City | No | |
| Consent checkbox | Yes | "I agree to receive NSCT prep updates on WhatsApp and email" |

## 1.5 Free Diagnostic Mini Test (F3)

**Rules (mirror the real NSCT):**
- 20 questions, all from Part 2.2 of this file, 2 from each core course.
- 30 minute countdown timer, visible at all times. Auto submit when it reaches zero.
- Questions shown one at a time, grouped in course blocks, in the order of Part 2.2.
- Student can move Next and Previous, and **flag** a question for review.
- A question palette shows answered, unanswered and flagged questions.
- **Shuffle the option order** for each attempt. Store the student's choice by the original option letter so the answer key stays valid.
- No negative marking. Unanswered counts as wrong.
- Before submit, show a summary: "You have 3 unanswered and 2 flagged questions. Submit anyway?"
- Free users get **2 attempts** of the diagnostic. The second attempt shows a note that questions repeat.
- Code snippets display in a monospace block with syntax highlighting and line numbers. Never wrap code lines.

## 1.6 Auto Checking and Saving (F3 and F6)

On submit, the server (never the browser) checks answers against the key and saves:

- the attempt (start time, end time, time taken, score)
- every answer (question id, chosen letter or null, correct or not, flagged or not, time spent on that question)

The answer key and explanations must **never be sent to the browser before submit**.

## 1.7 Result Page (F4)

Show, in this order:

1. **Total score** out of 20 and as a percentage, with a band:
   - 80% and above: "Strong"
   - 60% to 79%: "On track"
   - 40% to 59%: "Needs work"
   - Below 40%: "At risk"
2. **Score by course** (bar chart, 10 bars, each out of 2).
3. **Score by thinking level** (Understand, Apply, Analyze, Evaluate).
4. **Your 3 weakest courses**, each with a button "Open sample lesson" (links to F5) and a locked card "Full practice bank in Complete Pack".
5. **Answer review:** every question with the student's answer, correct answer, explanation and why each wrong option is wrong.
6. **Upgrade block:** pricing cards (see 1.10).
7. **Share card:** a downloadable image "I scored X out of 20 on the EchoLens NSCT Diagnostic" with the EchoLens logo, for WhatsApp and LinkedIn sharing.

## 1.8 Sample Lessons Library (F5)

- A grid of 10 course cards (the 10 Computing Core courses).
- Each card shows the course name, the sample topic name, "20 practice questions", and the student's progress (for example "12 of 20 done, 9 correct").
- Inside a course page:
  - The full sample topic notes (rendered Markdown, including tables and code blocks).
  - Then the 20 question practice set. Questions 1 to 3 practise the sample topic; questions 4 to 20 cover other topics of the course. Show the topic name on each question.
  - **Practice mode:** one question per screen. The student picks an option and immediately sees correct or wrong, the explanation, and why the other options are wrong. Save each practice answer to the profile. Let the student filter by topic, by level, and "only questions I got wrong".
  - At the end of the set, show a summary: score out of 20, score by topic, and the locked full bank for that course.
  - Below that, a list of all other topics in the course, **locked**, with a call to action to the Complete Pack.
- Sample notes and the first 3 practice questions are visible without login. Questions 4 to 20 need login (this captures the lead).

## 1.9 Profile Dashboard (F6)

- Diagnostic attempts: date, score, band, link to review.
- Best score and improvement between attempts.
- Per course progress: diagnostic score plus sample practice score.
- "Recommended next step": the weakest course's sample lesson.

## 1.10 Plans and Pricing (F7)

Show these cards on the landing page, the result page and locked content. In v1, paid buttons open a "Join early bird list" form (saves the plan chosen) instead of payment.

| Plan | Includes | Price |
|---|---|---|
| Free | Diagnostic mini test, 1 sample topic and 20 practice questions per core course | Free |
| Mock Pass | 6 full length mocks with detailed result reports | PKR 999 |
| Single Course | Full notes and practice bank for one course | PKR 399 per course |
| **Complete Pack** (highlight as "Best value") | All 10 core courses, your degree's domain papers, 6 mocks, 5 Part B prompt gradings | PKR 2,499 (early bird PKR 1,999) |
| Pro | Complete Pack plus unlimited Part B grading, 2 live revision sessions, access for the second sitting | PKR 3,999 |
| University Licence | Complete Pack for a full batch plus a weak areas dashboard | Contact us |

## 1.11 Data Model (PostgreSQL)

```sql
users (id, full_name, email UNIQUE, password_hash, whatsapp, university,
       programme, semester, city, consent, role DEFAULT 'student', created_at)

courses (id, code UNIQUE, name, section, programme, sort_order)
  -- section: 'I' core or 'II' domain; programme: 'ALL' for core

topics (id, course_id, title, sort_order, is_free BOOLEAN, notes_md TEXT)

questions (id, code UNIQUE, course_id, topic_id NULL, set_type, level, ga,
           competency, difficulty, stem, code_snippet NULL, code_lang NULL,
           option_a, option_b, option_c, option_d, answer CHAR(1),
           explanation, why_a, why_b, why_c, why_d, status, created_at)
  -- set_type: 'diagnostic' | 'sample' | 'bank' | 'mock'
  -- status: 'draft' | 'reviewed' | 'approved'

tests (id, code UNIQUE, title, type, duration_minutes, max_attempts_free)
test_questions (test_id, question_id, position)

attempts (id, user_id, test_id, started_at, submitted_at, time_taken_sec,
          score, total, band, option_orders JSONB)
attempt_answers (attempt_id, question_id, chosen CHAR(1) NULL,
                 is_correct BOOLEAN, flagged BOOLEAN, time_spent_sec)

practice_answers (id, user_id, question_id, chosen CHAR(1),
                  is_correct BOOLEAN, answered_at)

waitlist (id, user_id NULL, name, email, whatsapp, plan, created_at)
```

## 1.12 Seeding Content From This File

Write a seed script that parses **Part 2** of this file:

- Each course section in 2.3 starts with `## Course:` and contains a `### Sample Topic:` with notes, then `### Practice Questions`.
- Each question starts with a level 4 heading holding its ID, matching the pattern `#### (D|S)-[A-Z]+-[0-9]+` (for example `#### D-PF-01`). Notes also use level 4 headings for subsections, so only headings matching this pattern are questions. Each question is followed by the metadata list, `**Question:**`, an optional fenced code block, four options `**A.**` to `**D.**`, `**Answer:**`, `**Explanation:**` and the `**Why the other options are wrong:**` list.
- IDs starting with `D-` belong to the diagnostic test. IDs starting with `S-` are the free practice questions (20 per course, numbered 01 to 20). The topic of each question is in its `Topic` field; store it so students can filter by topic.
- Everything between `### Sample Topic:` and `### Practice Questions` is stored as `topics.notes_md`.
- The seed script must fail loudly if a question is missing any field, has a key other than A to D, or has duplicate IDs.
- Set all seeded questions to status `approved`.

## 1.13 API Endpoints (suggested)

```
POST /api/auth/register          POST /api/auth/login
GET  /api/me                     GET  /api/me/dashboard

GET  /api/courses                GET  /api/courses/:code/sample
POST /api/practice/:questionId   (returns correct flag, explanation, why list)

POST /api/diagnostic/start       (returns questions WITHOUT answers, shuffled options, attempt id)
POST /api/diagnostic/:attemptId/save     (autosave answers every 15 seconds)
POST /api/diagnostic/:attemptId/submit   (server checks, returns result)
GET  /api/attempts/:attemptId/review

POST /api/waitlist
GET  /api/admin/leads.csv        (admin only)
```

## 1.14 Analytics Events

Track: `landing_view`, `signup_complete`, `diagnostic_start`, `diagnostic_submit`, `sample_open`, `practice_answer`, `pricing_view`, `waitlist_join` (with plan). These tell us the conversion funnel.

## 1.15 Acceptance Criteria

- [ ] A new student can sign up, take the diagnostic, and see a full result in under 35 minutes.
- [ ] Answers are checked on the server; the key is never visible in the browser before submit.
- [ ] Refreshing during the test does not lose answers or reset the timer.
- [ ] The timer auto submits at zero.
- [ ] Results and practice answers appear on the profile dashboard.
- [ ] All 10 sample lessons render correctly, including tables and code.
- [ ] Each course shows exactly 20 practice questions (seed check: 200 S- questions and 20 D- questions).
- [ ] Locked topics and pricing cards appear on result and lesson pages.
- [ ] Admin can export leads as CSV.
- [ ] Works on mobile (most students will use phones).

---

# PART 2: CONTENT

## 2.1 Content Standards (for reviewers)

Every question follows HEC's NSCT setter guidelines:
- One clear question, answerable without seeing the options.
- Four options of similar length; exactly one correct; the correct option is never the longest.
- Distractors are based on real student mistakes.
- No "all of the above" or "none of the above".
- Code is 15 lines or fewer and runs, apart from the bug being asked about.
- All arithmetic can be done by hand. Assumptions as printed on the real paper: 64 bit system, int is 4 bytes, 1 MB = 10^6 bytes, 1 Mbps = 10^6 bits per second.
- Realistic, preferably Pakistani context.

## 2.2 Free Diagnostic Mini Test

**Test code:** NSCT-DIAG-01
**Title:** NSCT Free Diagnostic
**Questions:** 20 (2 per Computing Core course)
**Time:** 30 minutes
**Marking:** 1 mark each, no negative marking

---

#### D-PF-01
- **Course:** Programming Fundamentals
- **Topic:** Loops
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this Python code print?

```python
total = 0
for i in range(1, 10, 3):
    total += i
print(total)
```

**A.** 12
**B.** 22
**C.** 10
**D.** 15

**Answer:** A

**Explanation:** range(1, 10, 3) gives 1, 4 and 7. It stops before 10. So total = 1 + 4 + 7 = 12.

**Why the other options are wrong:**
- **B.** 22 adds 10 as well, but range never includes its stop value.
- **C.** 10 would be 1 + 4 + 5; the step is 3, not 1 after the first number.
- **D.** 15 is not a sum of any valid sequence from this range.

---

#### D-PF-02
- **Course:** Programming Fundamentals
- **Topic:** Functions and parameters
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** A developer expects this program to print 75, but it prints 70. Which change makes it print 75?

```cpp
#include <iostream>
using namespace std;

void addBonus(int marks) {
    marks = marks + 5;
}

int main() {
    int m = 70;
    addBonus(m);
    cout << m;
}
```

**A.** Change int m to double m in main
**B.** Call addBonus(m) two times in main
**C.** Change the parameter to int& marks
**D.** Move the cout statement into addBonus

**Answer:** C

**Explanation:** The function receives a copy of m, so changing the copy does not change m. Passing by reference (int& marks) lets the function change the original variable.

**Why the other options are wrong:**
- **A.** The type is not the problem; a copy is still passed.
- **B.** Each call still changes only a copy, so m stays 70.
- **D.** That would print 75 from inside the function, but m in main is still 70.

---

#### D-OOP-01
- **Course:** Object Oriented Programming
- **Topic:** Encapsulation
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** A BankAccount class keeps balance private. Other code can change it only through deposit(), which rejects negative amounts. Which OOP principle is this?

**A.** Inheritance
**B.** Encapsulation
**C.** Polymorphism
**D.** Composition

**Answer:** B

**Explanation:** Encapsulation means hiding data inside a class and allowing changes only through controlled methods that protect it from invalid values.

**Why the other options are wrong:**
- **A.** Inheritance is about one class reusing another class's features.
- **C.** Polymorphism is about one call behaving differently for different types.
- **D.** Composition is about building a class from other objects.

---

#### D-OOP-02
- **Course:** Object Oriented Programming
- **Topic:** Class relationships
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A ride hailing app has a Car class and an Engine class. Each car has exactly one engine, and engines can be replaced. Which design is best?

**A.** Car inherits from Engine to reuse its code
**B.** Engine inherits from Car since it is a car part
**C.** Copy all Engine methods into the Car class
**D.** Car holds an Engine object as a member

**Answer:** D

**Explanation:** A car "has an" engine; it is not "a kind of" engine. This is composition: Car contains an Engine object, which can also be swapped easily.

**Why the other options are wrong:**
- **A.** Inheritance means "is a". A car is not an engine.
- **B.** An engine is not a kind of car either.
- **C.** Copying code duplicates logic and makes changes error prone.

---

#### D-DB-01
- **Course:** Database Systems
- **Topic:** Normalisation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** The table Enrollment(student_id, course_id, student_name, grade) has the primary key (student_id, course_id). student_name depends only on student_id. Which normal form does this table violate first?

**A.** First normal form
**B.** Second normal form
**C.** Third normal form
**D.** Boyce Codd normal form

**Answer:** B

**Explanation:** student_name depends on only part of the composite key (student_id). This is a partial dependency, which breaks Second Normal Form. Fix: move student_name to a separate Students table.

**Why the other options are wrong:**
- **A.** All values are single and atomic, so 1NF holds.
- **C.** 3NF problems are transitive dependencies; the first failure here is earlier, at 2NF.
- **D.** BCNF is stricter than 3NF, but the table already fails at 2NF.

---

#### D-DB-02
- **Course:** Database Systems
- **Topic:** Indexes
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** An admissions portal searches a 2 million row Applicants table by CNIC thousands of times a day, and each search is slow. What is the best fix?

**A.** Create an index on the cnic column
**B.** Add more columns to the Applicants table
**C.** Use SELECT * so all data loads at once
**D.** Delete applicants older than one month

**Answer:** A

**Explanation:** Without an index, the database scans all 2 million rows for every search. An index on cnic works like a book's index and finds the row in about log(n) steps.

**Why the other options are wrong:**
- **B.** More columns make each row bigger and the scan slower.
- **C.** SELECT * fetches more data, not less, and still scans every row.
- **D.** Deleting real data is unsafe and the scan stays slow as data grows.

---

#### D-DS-01
- **Course:** Data Structures
- **Topic:** Stacks
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A text editor's Undo button always reverses the most recent change first. Which data structure fits this behaviour?

**A.** Queue
**B.** Hash table
**C.** Stack
**D.** Min heap

**Answer:** C

**Explanation:** A stack is Last In, First Out. The last change pushed is the first one popped by Undo, like a pile of plates.

**Why the other options are wrong:**
- **A.** A queue is First In, First Out, so it would undo the oldest change first.
- **B.** A hash table has no order of insertion.
- **D.** A min heap returns the smallest value, not the most recent.

---

#### D-DS-02
- **Course:** Data Structures
- **Topic:** Complexity analysis
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** This function checks a list of 100,000 transaction IDs for duplicates and is too slow. What is its worst case time, and which change improves it while still using comparisons only?

```python
def has_duplicate(ids):
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            if ids[i] == ids[j]:
                return True
    return False
```

**A.** O(n), it is already the best possible
**B.** O(n log n), so remove the inner loop
**C.** O(n²), so use binary search on the list
**D.** O(n²), so sort first and compare neighbours

**Answer:** D

**Explanation:** Two nested loops over n items give about n²÷2 comparisons, which is O(n²). Sorting takes O(n log n), and then any duplicates sit next to each other, so one pass finds them.

**Why the other options are wrong:**
- **A.** The nested loops make it quadratic, not linear.
- **B.** The current code is O(n²), not O(n log n).
- **C.** Binary search only works on a sorted list.

---

#### D-IS-01
- **Course:** Information Security
- **Topic:** CIA triad
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** On result day, attackers flood a university's results website with fake traffic so students cannot open it. Which security property is being attacked?

**A.** Confidentiality
**B.** Integrity
**C.** Availability
**D.** Non repudiation

**Answer:** C

**Explanation:** Availability means authorised users can reach the system when they need it. A flood attack (denial of service) blocks access without stealing or changing data.

**Why the other options are wrong:**
- **A.** No secret data is being read.
- **B.** No data is being changed.
- **D.** Non repudiation is about proving who did an action.

---

#### D-IS-02
- **Course:** Information Security
- **Topic:** Digital signatures
- **Level:** Apply
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** Ali digitally signs a contract PDF and sends it to Sara. Which key does Sara use to verify that Ali really signed it?

**A.** Ali's private key
**B.** Ali's public key
**C.** Sara's private key
**D.** Sara's public key

**Answer:** B

**Explanation:** Ali signs with his private key, which only he has. Anyone can verify the signature with Ali's public key.

**Why the other options are wrong:**
- **A.** Only Ali holds his private key; Sara never gets it.
- **C.** Sara's keys are not involved in checking Ali's signature.
- **D.** Sara's public key is used to encrypt messages for Sara, not to verify Ali.

---

#### D-AI-01
- **Course:** Artificial Intelligence
- **Topic:** Types of learning
- **Level:** Understand
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** easy

**Question:** A mobile network has data on 5 million customers but no labels. It wants to group customers with similar usage so it can design packages. Which approach fits?

**A.** Unsupervised clustering
**B.** Supervised classification
**C.** Reinforcement learning
**D.** Linear regression

**Answer:** A

**Explanation:** There are no labels and the goal is to find natural groups. That is unsupervised learning, specifically clustering (for example, k means).

**Why the other options are wrong:**
- **B.** Classification needs labelled examples of each group.
- **C.** Reinforcement learning learns from rewards through actions.
- **D.** Regression predicts a number from labelled data.

---

#### D-AI-02
- **Course:** Artificial Intelligence
- **Topic:** Evaluating models
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** AI and ML practice
- **Difficulty:** medium

**Question:** An AI assistant builds a fraud detector for a payments app where only 1% of transactions are fraud. It reports "99% accuracy, ready to deploy." What is the best response?

**A.** Deploy it, since 99% accuracy is excellent
**B.** Collect more data until accuracy reaches 100%
**C.** Switch to a deeper neural network immediately
**D.** Check recall on fraud cases before trusting it

**Answer:** D

**Explanation:** A model that labels every transaction "not fraud" also gets 99% accuracy while catching zero fraud. With rare classes, check recall and precision for the fraud class.

**Why the other options are wrong:**
- **A.** High accuracy here can hide a model that catches no fraud.
- **B.** 100% accuracy is unrealistic, and accuracy is the wrong measure anyway.
- **C.** Changing the model does not fix the misleading measurement.

---

#### D-CN-01
- **Course:** Computer Networks
- **Topic:** Transmission delay
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** About how long does it take to transmit a 25 MB file over a 10 Mbps link? Ignore propagation delay and protocol overhead.

**A.** 2.5 seconds
**B.** 20 seconds
**C.** 25 seconds
**D.** 200 seconds

**Answer:** B

**Explanation:** 25 MB = 25 × 8 = 200 megabits. Time = 200 ÷ 10 = 20 seconds.

**Why the other options are wrong:**
- **A.** This divides 25 by 10 without converting bytes to bits.
- **C.** This treats megabytes and megabits as the same.
- **D.** This forgets to divide by the link speed.

---

#### D-CN-02
- **Course:** Computer Networks
- **Topic:** TCP throughput
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** hard

**Question:** A TCP connection between Lahore and a server abroad has a window size of 64 KB and a round trip time of 100 ms. Ignoring other limits, what is its maximum throughput? (1 KB = 1000 bytes)

**A.** 0.64 Mbps
**B.** 51.2 Mbps
**C.** 5.12 Mbps
**D.** 640 Mbps

**Answer:** C

**Explanation:** TCP can send one full window per round trip. 64,000 bytes × 8 = 512,000 bits per 0.1 second = 5,120,000 bits per second = 5.12 Mbps.

**Why the other options are wrong:**
- **A.** This forgets to convert bytes to bits.
- **B.** This divides by 0.01 instead of 0.1 seconds.
- **D.** This mixes up kilobytes and megabytes.

---

#### D-SE-01
- **Course:** Software Engineering
- **Topic:** Requirements
- **Level:** Understand
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** "The admissions portal must support 5,000 users at the same time with each page loading in under 2 seconds." What type of requirement is this?

**A.** Non functional requirement
**B.** Functional requirement
**C.** Business rule
**D.** Design pattern

**Answer:** A

**Explanation:** It describes how well the system performs (speed and capacity), not what it does. That is a non functional (performance) requirement.

**Why the other options are wrong:**
- **B.** Functional requirements describe features, like "submit application".
- **C.** Business rules describe policies, like "minimum 60% marks to apply".
- **D.** A design pattern is a coding solution, not a requirement.

---

#### D-SE-02
- **Course:** Software Engineering
- **Topic:** Process models
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** process, testing and tooling
- **Difficulty:** medium

**Question:** A startup is building a food delivery app. Its requirements change almost every week based on user feedback, and investors want a working version every month. Which process model fits best?

**A.** Waterfall with full upfront design
**B.** V model with fixed test plans
**C.** Big bang with one final release
**D.** Agile with short iterative sprints

**Answer:** D

**Explanation:** Agile delivers working software in short sprints and welcomes changing requirements, which matches weekly feedback and monthly demos.

**Why the other options are wrong:**
- **A.** Waterfall assumes requirements are fixed at the start.
- **B.** The V model also expects stable requirements.
- **C.** One final release gives no working version each month.

---

#### D-OS-01
- **Course:** Operating Systems
- **Topic:** CPU scheduling
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Three jobs arrive at time 0 in the order P1, P2, P3 with CPU bursts of 24 ms, 3 ms and 3 ms. Using FCFS scheduling, what is the average waiting time?

**A.** 3 ms
**B.** 13 ms
**C.** 17 ms
**D.** 27 ms

**Answer:** C

**Explanation:** P1 waits 0, P2 waits 24, P3 waits 24 + 3 = 27. Average = (0 + 24 + 27) ÷ 3 = 17 ms.

**Why the other options are wrong:**
- **A.** 3 ms is the answer for SJF (shortest job first), not FCFS.
- **B.** Recheck the sum: the waits are 0, 24 and 27.
- **D.** 27 ms is only P3's waiting time, not the average.

---

#### D-OS-02
- **Course:** Operating Systems
- **Topic:** Thrashing
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** After admins raised the number of running processes on a university LMS server from 40 to 120, CPU use fell to 10% while disk activity stayed near 100%. What is the most likely cause?

**A.** The CPU is too weak for the new load
**B.** Processes lack frames, so paging dominates
**C.** The Round Robin time slice is set too large
**D.** The disk controller has a serious hardware fault

**Answer:** B

**Explanation:** Too many processes means each gets too few memory frames. They keep causing page faults, so the disk is always busy and the CPU sits idle. This is thrashing.

**Why the other options are wrong:**
- **A.** A weak CPU would show high CPU use, not 10%.
- **C.** A large time slice affects response time, not disk activity.
- **D.** The problem started exactly when load increased, which points to memory pressure.

---

#### D-AOA-01
- **Course:** Analysis of Algorithms
- **Topic:** Binary search
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** NADRA style records are sorted by ID in a list of 1,000,000 entries. Using binary search, about how many comparisons are needed in the worst case to find one ID?

**A.** About 20
**B.** About 10
**C.** About 1,000
**D.** About 500,000

**Answer:** A

**Explanation:** Binary search halves the list each step. 2 to the power 20 is about 1,000,000, so about 20 comparisons are enough.

**Why the other options are wrong:**
- **B.** 2 to the power 10 is only about 1,000.
- **C.** 1,000 is the square root of a million, not the log.
- **D.** About 500,000 is the average for linear search, not binary search.

---

#### D-AOA-02
- **Course:** Analysis of Algorithms
- **Topic:** Shortest paths
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** A delivery app models roads as a graph. Some edges have negative costs because of fuel discounts, but there are no negative cycles. The team used Dijkstra's algorithm and sometimes gets wrong routes. Why?

**A.** Dijkstra cannot handle graphs with cycles
**B.** The graph needs an adjacency matrix to work
**C.** Dijkstra only works on trees, not on graphs
**D.** Dijkstra assumes edge costs are non negative

**Answer:** D

**Explanation:** Dijkstra finalises a node as soon as it is picked, assuming no later path can be cheaper. A negative edge can break that. Bellman Ford handles negative edges when there are no negative cycles.

**Why the other options are wrong:**
- **A.** Dijkstra works fine on graphs with cycles when weights are non negative.
- **B.** Storage format does not affect correctness.
- **C.** Dijkstra is designed for general graphs.

---

## 2.3 Sample Lessons (One Free Topic per Course)

---

## Course: Programming Fundamentals

**Course code:** PF
**Free topic:** Integer Division and Type Conversion
**Locked topics:** Problem solving and algorithms · Data types and operators · Conditionals · Loops · Lists and arrays · Functions and the call stack · Strings · Pointers and references · Dynamic memory · File handling

### Sample Topic: Integer Division and Type Conversion

**Why this matters:** One of the most common bugs in real code is a wrong average or percentage caused by integer division. NSCT likes to ask you to find and fix it.

**Analogy: sharing rotis with a "whole rotis only" rule.** You have 7 rotis and 2 people. If the rule is "only whole rotis", each person gets 3 and 1 is left over. You cannot give 3.5. Integer division follows the same rule: it throws away the fractional part.

#### How each language behaves

| Expression | C++ and Java | Python 3 |
|---|---|---|
| 7 / 2 | 3 (both are int, so integer division) | 3.5 (/ always gives a float) |
| 7.0 / 2 | 3.5 | 3.5 |
| 7 // 2 | not valid | 3 (floor division) |
| 7 % 2 | 1 | 1 |

**Key rule for C++ and Java:** if **both** operands are integers, the result is an integer, even if you store it in a double.

```java
int total = 245;
int count = 4;
double avg = total / count;   // 61.0, not 61.25
```

The division happens first, using integers (245 ÷ 4 = 61), and only then is 61 converted to 61.0.

#### The correct fix

Convert **one operand before** dividing:

```java
double avg = (double) total / count;   // 61.25
```

#### Common wrong fixes

| Code | Result | Why |
|---|---|---|
| `(double)(total / count)` | 61.0 | The division already happened as integers |
| `total / count * 1.0` | 61.0 | Same: division happens before the multiply |
| `1.0 * total / count` | 61.25 | Works: the left to right order makes it a double first |

#### Negative numbers (a favourite trap)

- C++ and Java **truncate toward zero:** -7 / 2 = -3
- Python's // **floors toward minus infinity:** -7 // 2 = -4
- Python's int() truncates toward zero: int(-7 / 2) = int(-3.5) = -3

#### Quick check

- [ ] I know when division gives an integer in C++ and Java.
- [ ] I can fix an average bug by casting one operand before dividing.
- [ ] I know the difference between // and int() for negative numbers in Python.

### Practice Questions

#### S-PF-01
- **Course:** Programming Fundamentals
- **Topic:** Integer division
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this C++ code print?

```cpp
int a = 7, b = 2;
double r = a / b;
cout << r;
```

**A.** 3.5
**B.** 3
**C.** 4
**D.** Compilation error

**Answer:** B

**Explanation:** a and b are both int, so a / b is integer division and gives 3. Storing it in a double makes it 3.0, which cout prints as 3.

**Why the other options are wrong:**
- **A.** 3.5 needs one operand to be a double before the division.
- **C.** Integer division truncates; it does not round up.
- **D.** Assigning an int result to a double is allowed.

---

#### S-PF-02
- **Course:** Programming Fundamentals
- **Topic:** Integer division
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** A results portal shows a student's average as 61.0 instead of 61.25. Which line fixes the bug?

```java
int total = 245;
int count = 4;
double avg = total / count;
```

**A.** double avg = (double) total / count;
**B.** double avg = (double)(total / count);
**C.** double avg = total / count * 1.0;
**D.** int avg = total / count + 0.25;

**Answer:** A

**Explanation:** Casting total to double before dividing makes the whole division happen in floating point: 245.0 ÷ 4 = 61.25.

**Why the other options are wrong:**
- **B.** The integer division happens inside the brackets first, giving 61.
- **C.** total / count is still done first as integers, giving 61.
- **D.** This hard codes a value, and adding a double to an int then storing it in an int will not compile in Java.

---

#### S-PF-03
- **Course:** Programming Fundamentals
- **Topic:** Integer division
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** hard

**Question:** What does this Python 3 code print?

```python
print(-7 // 2, int(-7 / 2))
```

**A.** -3 -3
**B.** -4 -4
**C.** -3 -4
**D.** -4 -3

**Answer:** D

**Explanation:** // floors toward minus infinity, so -3.5 becomes -4. -7 / 2 gives -3.5, and int() truncates toward zero, giving -3.

**Why the other options are wrong:**
- **A.** // does not truncate toward zero; it floors.
- **B.** int() truncates toward zero, so it gives -3, not -4.
- **C.** This swaps the two results.

---

#### S-PF-04
- **Course:** Programming Fundamentals
- **Topic:** Compiling and linking
- **Level:** Analyze
- **GA:** GA3
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** Every .cpp file in a project compiles without errors, but the build then fails with "undefined reference to calculateFee". Which stage reported this error?

**A.** The preprocessor
**B.** The compiler
**C.** The linker
**D.** The loader at run time

**Answer:** C

**Explanation:** Each file compiled fine, so the syntax is correct. The linker joins compiled files together and could not find the body of calculateFee, usually because a file was not linked or the function was declared but never defined.

**Why the other options are wrong:**
- **A.** The preprocessor only handles #include and macros.
- **B.** The compiler finished every file successfully.
- **D.** The program never got built, so it never reached run time.

---
#### S-PF-05
- **Course:** Programming Fundamentals
- **Topic:** Operators and precedence
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this Python code print?

```python
print(2 + 3 * 4 ** 2)
```

**A.** 80
**B.** 146
**C.** 50
**D.** 400

**Answer:** C

**Explanation:** Power runs first: 4 ** 2 = 16. Then multiplication: 3 × 16 = 48. Then addition: 2 + 48 = 50.

**Why the other options are wrong:**
- **A.** 80 adds 2 + 3 first, ignoring precedence.
- **B.** 146 squares 3 × 4 instead of only 4.
- **D.** 400 applies the square to the whole sum.

---
#### S-PF-06
- **Course:** Programming Fundamentals
- **Topic:** Integer division and modulo
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** A school app converts a number of days into whole weeks and leftover days. What does this print?

```python
days = 100
print(days // 7, days % 7)
```

**A.** 14 2
**B.** 14.28 2
**C.** 2 14
**D.** 15 5

**Answer:** A

**Explanation:** 100 // 7 is 14 whole weeks, and 14 × 7 = 98, so 100 % 7 leaves 2 days.

**Why the other options are wrong:**
- **B.** // gives a whole number, not a decimal.
- **C.** The order of the printed values is weeks first, then days.
- **D.** 15 weeks would be 105 days, more than 100.

---
#### S-PF-07
- **Course:** Programming Fundamentals
- **Topic:** Conditions and short circuit
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What happens when this Java code runs?

```java
int x = 0;
if (x != 0 && 10 / x > 1) {
    System.out.println("A");
} else {
    System.out.println("B");
}
```

**A.** It prints B
**B.** It prints A
**C.** It throws ArithmeticException
**D.** It fails to compile

**Answer:** A

**Explanation:** && stops as soon as the left side is false. x != 0 is false, so 10 / x is never evaluated and no division by zero happens. The else branch prints B.

**Why the other options are wrong:**
- **B.** The condition is false, so the if branch does not run.
- **C.** The division never runs because of short circuit evaluation.
- **D.** The code is valid Java.

---
#### S-PF-08
- **Course:** Programming Fundamentals
- **Topic:** Loops
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this C++ loop print?

```cpp
for (int i = 0; i < 10; i += 2) {
    cout << i;
}
```

**A.** 0246810
**B.** 2468
**C.** 13579
**D.** 02468

**Answer:** D

**Explanation:** i takes the values 0, 2, 4, 6 and 8. When i becomes 10, the condition i < 10 is false, so 10 is not printed.

**Why the other options are wrong:**
- **A.** 10 is not printed because the condition is less than, not less than or equal.
- **B.** The loop starts at 0, so 0 is printed first.
- **C.** Starting at 0 and adding 2 gives even numbers only.

---
#### S-PF-09
- **Course:** Programming Fundamentals
- **Topic:** Loops and lists
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** This code should print the total of all marks, 245, but prints 175. Which change fixes it?

```python
marks = [70, 85, 90]
total = 0
for i in range(1, len(marks)):
    total += marks[i]
print(total)
```

**A.** Change the loop to range(len(marks))
**B.** Change the loop to range(1, len(marks) + 1)
**C.** Use marks[i - 1] inside the same loop
**D.** Start the total at 1 instead of at 0

**Answer:** A

**Explanation:** List indexes start at 0. range(1, ...) skips marks[0], which is 70. range(len(marks)) visits indexes 0, 1 and 2.

**Why the other options are wrong:**
- **B.** This reaches index 3, which does not exist, so it raises IndexError.
- **C.** This adds marks[0] and marks[1] only, giving 155.
- **D.** The starting total is not the problem; the first item is skipped.

---
#### S-PF-10
- **Course:** Programming Fundamentals
- **Topic:** While loops
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this code print?

```python
n = 1
count = 0
while n < 100:
    n *= 3
    count += 1
print(count)
```

**A.** 4
**B.** 5
**C.** 6
**D.** 33

**Answer:** B

**Explanation:** n goes 3, 9, 27, 81, 243. That is 5 multiplications. After the fifth, n = 243 is no longer below 100, so the loop stops with count = 5.

**Why the other options are wrong:**
- **A.** The loop still runs when n is 81, because 81 is below 100.
- **C.** The loop stops once n reaches 243.
- **D.** 33 would be counting by ones up to about 100 ÷ 3.

---
#### S-PF-11
- **Course:** Programming Fundamentals
- **Topic:** Lists and references
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this Python code print?

```python
a = [1, 2, 3]
b = a
b.append(4)
print(len(a))
```

**A.** 3
**B.** 7
**C.** 4
**D.** An error

**Answer:** C

**Explanation:** b = a does not copy the list; both names point to the same list in memory. Appending through b changes that one list, so a has 4 items.

**Why the other options are wrong:**
- **A.** This assumes b is a separate copy. Use a.copy() for that.
- **B.** append adds one item; it does not add the lists together.
- **D.** The code is valid Python.

---
#### S-PF-12
- **Course:** Programming Fundamentals
- **Topic:** Multi dimensional arrays and memory
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** In C++, int grid[3][4] is stored in row major order. grid[0][0] is at address 1000 and an int is 4 bytes. What is the address of grid[2][1]?

**A.** 1020
**B.** 1009
**C.** 1012
**D.** 1036

**Answer:** D

**Explanation:** Elements before grid[2][1] = 2 full rows × 4 + 1 = 9. Address = 1000 + 9 × 4 = 1036.

**Why the other options are wrong:**
- **A.** 1020 uses column major order, which C++ does not use.
- **B.** This forgets to multiply by 4 bytes per int.
- **C.** This counts only 3 elements before it.

---
#### S-PF-13
- **Course:** Programming Fundamentals
- **Topic:** Recursion and the call stack
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this code print?

```python
def f(n):
    if n == 0:
        return 0
    return n + f(n - 1)

print(f(4))
```

**A.** 4
**B.** 10
**C.** 24
**D.** 0

**Answer:** B

**Explanation:** f(4) = 4 + f(3) = 4 + 3 + f(2) = 4 + 3 + 2 + 1 + 0 = 10.

**Why the other options are wrong:**
- **A.** 4 is only the first value, not the full sum.
- **C.** 24 is 4 factorial, which multiplies instead of adds.
- **D.** 0 is only the base case value.

---
#### S-PF-14
- **Course:** Programming Fundamentals
- **Topic:** Recursion and the call stack
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What happens when this code runs?

```python
def countdown(n):
    print(n)
    countdown(n - 1)

countdown(3)
```

**A.** It prints 3, 2, 1 and then stops normally
**B.** It prints 3, 2, 1, 0 and then stops normally
**C.** It prints forever and never raises any error
**D.** It prints until the call stack overflows

**Answer:** D

**Explanation:** There is no base case, so every call makes another call. Each call adds a frame to the call stack until Python raises RecursionError.

**Why the other options are wrong:**
- **A.** Nothing tells the function to stop at 1.
- **B.** Nothing tells the function to stop at 0 either.
- **C.** The stack has a limit, so it ends with an error, not forever.

---
#### S-PF-15
- **Course:** Programming Fundamentals
- **Topic:** Strings
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this Python code print?

```python
s = "lahore"
s.upper()
print(s)
```

**A.** LAHORE
**B.** lahore
**C.** Lahore
**D.** An error

**Answer:** B

**Explanation:** Strings are immutable. upper() returns a new string, but the result is not saved, so s is unchanged. To keep it, write s = s.upper().

**Why the other options are wrong:**
- **A.** The uppercase result was created and then thrown away.
- **C.** That would need capitalize(), and its result would also need saving.
- **D.** Calling upper() and ignoring its result is valid.

---
#### S-PF-16
- **Course:** Programming Fundamentals
- **Topic:** Strings
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this code print?

```python
cnic = "35202-1234567-1"
print(cnic[6:13])
```

**A.** 1234567
**B.** -1234567
**C.** 1234567-
**D.** 234567-

**Answer:** A

**Explanation:** Indexes 0 to 4 are "35202" and index 5 is "-". The slice starts at index 6 and stops before index 13, so it covers the seven digits 1234567.

**Why the other options are wrong:**
- **B.** Index 5, the dash, is not included because the slice starts at 6.
- **C.** Index 13, the second dash, is excluded because the stop index is not included.
- **D.** This shifts the slice one place to the right.

---
#### S-PF-17
- **Course:** Programming Fundamentals
- **Topic:** Pointers
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this C++ code print?

```cpp
int x = 10;
int* p = &x;
*p = 20;
cout << x;
```

**A.** 10
**B.** The address of x
**C.** 20
**D.** A compilation error

**Answer:** C

**Explanation:** p holds the address of x. *p = 20 writes 20 into the memory p points to, which is x itself.

**Why the other options are wrong:**
- **A.** x was changed through the pointer.
- **B.** The code prints x, not p.
- **D.** The code is valid C++.

---
#### S-PF-18
- **Course:** Programming Fundamentals
- **Topic:** Dynamic memory
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** A reporting server calls loadReport() every minute. Its memory use keeps rising until it crashes after a few days. What is the cause?

```cpp
void loadReport() {
    int* data = new int[1000];
    // fill and process data
    // function ends here
}
```

**A.** The array is far too large for the program stack
**B.** The memory is never freed with delete[]
**C.** An int is too large for report data
**D.** new should be replaced by malloc

**Answer:** B

**Explanation:** new allocates on the heap, and that memory stays reserved until delete[] is called. Each call leaks 4,000 bytes, and over days the leaks add up. Add delete[] data; or use std::vector.

**Why the other options are wrong:**
- **A.** new allocates on the heap, not the stack.
- **C.** The data type is not the problem; the missing release is.
- **D.** malloc also needs a matching free, so the leak would remain.

---
#### S-PF-19
- **Course:** Programming Fundamentals
- **Topic:** File handling
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A server needs to count error lines in a 5 GB log file. The machine has 4 GB of RAM. Which approach is best?

**A.** Read the whole file into one string with f.read()
**B.** Load every line into a list using f.readlines()
**C.** Open it with "with open" and loop over the lines
**D.** Copy the file to a RAM disk and then read it all

**Answer:** C

**Explanation:** Looping over the file object reads one line at a time, so memory use stays tiny no matter how big the file is. with also closes the file safely.

**Why the other options are wrong:**
- **A.** A 5 GB string will not fit in 4 GB of RAM.
- **B.** readlines() also loads everything into memory at once.
- **D.** The RAM disk would need more memory than the machine has.

---
#### S-PF-20
- **Course:** Programming Fundamentals
- **Topic:** Data types
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A mobile wallet stores balances in rupees and paisa. Totals sometimes come out like 1049.9999999. Which way of storing money is best?

**A.** A float holding the amount in rupees
**B.** A double holding the amount in rupees
**C.** A string holding the formatted rupee amount
**D.** An integer holding the amount in paisa

**Answer:** D

**Explanation:** Floating point types cannot represent most decimal fractions exactly, so tiny errors build up. Storing whole paisa in an integer (or using a decimal type) keeps every amount exact.

**Why the other options are wrong:**
- **A.** float has the same rounding problem, with even less precision.
- **B.** double is more precise but still cannot store 0.1 exactly.
- **C.** Strings cannot be added or compared as numbers without converting them.

---

## Course: Object Oriented Programming

**Course code:** OOP
**Free topic:** Polymorphism and Virtual Functions
**Locked topics:** Classes and objects · Constructors and destructors · Encapsulation and access modifiers · Static members · Overloading · Composition and aggregation · Inheritance · Abstract classes and interfaces · Templates and generics · Exception handling

### Sample Topic: Polymorphism and Virtual Functions

**Why this matters:** Real systems keep adding new types (new payment methods, new delivery partners). Polymorphism lets you add them without rewriting existing code. NSCT tests both the code behaviour and the design choice.

**Analogy: the "Pay" button.** In a food delivery app, you press one button: **Pay**. If you chose a card, it charges the card. If you chose a mobile wallet, it sends a wallet request. If you chose cash on delivery, it just marks the order. Same command, different behaviour depending on the actual payment type. That is **polymorphism** ("many forms").

#### Overloading versus overriding

| | Overloading | Overriding |
|---|---|---|
| Where | Same class | Parent and child class |
| Signature | Same name, **different** parameters | Same name, **same** parameters |
| Decided | At compile time (static binding) | At run time (dynamic binding) |
| Example | `print(int)` and `print(string)` | `Card::pay()` replacing `Payment::pay()` |

#### Dynamic binding in C++ needs `virtual`

```cpp
class Payment {
public:
    virtual void pay() { cout << "Generic"; }
};
class Card : public Payment {
public:
    void pay() override { cout << "Card"; }
};

Payment* p = new Card();
p->pay();   // prints "Card"
```

- With `virtual`: the call checks the **actual object** (Card) at run time.
- Without `virtual`: the call uses the **pointer type** (Payment) at compile time and prints "Generic".

In **Java**, methods are virtual by default, so overriding works without any keyword. Use `@Override` to let the compiler check your signature.

#### Abstract classes and interfaces

An abstract class or interface says "every payment method **must** have pay()" without saying how.

```java
interface PaymentMethod { void pay(double amount); }
class WalletPay implements PaymentMethod {
    public void pay(double amount) { /* call wallet API */ }
}
```

Checkout code then works with any `PaymentMethod`. Adding a new method means adding a new class, not editing checkout. This is the **Open Closed Principle:** open for extension, closed for modification.

#### Common traps

1. Forgetting `virtual` in C++, so the base version runs.
2. Assigning a child object to a base **object** (not pointer or reference) in C++: `Payment p = Card();` slices off the Card part.
3. Thinking overloading is run time polymorphism. It is decided at compile time.

#### Quick check

- [ ] I can predict the output of a base pointer calling an overridden function, with and without `virtual`.
- [ ] I can tell overloading from overriding.
- [ ] I can explain why an interface beats a long if else chain.

### Practice Questions

#### S-OOP-01
- **Course:** Object Oriented Programming
- **Topic:** Polymorphism
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this C++ program print?

```cpp
#include <iostream>
using namespace std;

class Payment {
public:
    void pay() { cout << "Generic"; }
};
class Card : public Payment {
public:
    void pay() { cout << "Card"; }
};

int main() {
    Payment* p = new Card();
    p->pay();
}
```

**A.** Card
**B.** GenericCard
**C.** Generic
**D.** Compilation error

**Answer:** C

**Explanation:** pay() is not virtual, so the call is bound at compile time using the pointer type, Payment. The Payment version runs.

**Why the other options are wrong:**
- **A.** Card would print only if pay() were virtual in Payment.
- **B.** Only one function is called, not both.
- **D.** A base pointer can legally point to a derived object.

---

#### S-OOP-02
- **Course:** Object Oriented Programming
- **Topic:** Polymorphism
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** In the program from S-OOP-01, which single change makes it print "Card"?

**A.** Make Card's pay() function private
**B.** Add virtual before Payment's pay()
**C.** Change the line to Payment p = Card();
**D.** Remove public from the inheritance line

**Answer:** B

**Explanation:** Declaring pay() virtual in the base class turns on dynamic binding, so the call checks the real object type (Card) at run time.

**Why the other options are wrong:**
- **A.** Making it private does not change binding and blocks access.
- **C.** Assigning to a base object slices the Card part away, so it still prints Generic.
- **D.** Private inheritance would stop Card from being treated as a Payment, so the line does not compile.

---

#### S-OOP-03
- **Course:** Object Oriented Programming
- **Topic:** Polymorphic design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A delivery app adds a new payment method every few months. Today, checkout uses a long if else chain on a type string ("card", "wallet", "cod"). Which design best handles future methods?

**A.** Keep adding else if branches for each new type
**B.** Make one big class with a flag for every method
**C.** Copy the checkout code once for each payment type
**D.** Define a PaymentMethod interface with pay() per type

**Answer:** D

**Explanation:** With an interface, each payment type is its own class with its own pay(). Checkout calls pay() without knowing the type, so new methods need no change to checkout code.

**Why the other options are wrong:**
- **A.** Every new method means editing and retesting checkout.
- **B.** One giant class becomes hard to maintain and test.
- **C.** Duplicated code multiplies bugs and effort.

---

#### S-OOP-04
- **Course:** Object Oriented Programming
- **Topic:** Constructors and destructors
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this C++ program print?

```cpp
class Vehicle {
public:
    Vehicle()  { cout << "V+ "; }
    ~Vehicle() { cout << "V- "; }
};
class Car : public Vehicle {
public:
    Car()  { cout << "C+ "; }
    ~Car() { cout << "C- "; }
};
int main() { Car c; }
```

**A.** V+ C+ C- V-
**B.** C+ V+ V- C-
**C.** V+ C+ V- C-
**D.** C+ V+ C- V-

**Answer:** A

**Explanation:** The base part is built first, then the derived part. Destruction happens in reverse: the derived part first, then the base.

**Why the other options are wrong:**
- **B.** The base constructor runs before the derived constructor.
- **C.** Destructors run in reverse order, so Car's destructor comes first.
- **D.** Both the construction order and the destruction order are wrong.

---
#### S-OOP-05
- **Course:** Object Oriented Programming
- **Topic:** Access modifiers
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** Class Account has a protected field called limit. Which code can access limit directly?

**A.** Any function anywhere in the whole program
**B.** Only the methods of Account itself
**C.** Only the main function of the program
**D.** Methods of Account and of its subclasses

**Answer:** D

**Explanation:** protected means the class itself and its subclasses can use the member, but outside code cannot.

**Why the other options are wrong:**
- **A.** That describes public.
- **B.** That describes private.
- **C.** main is outside code, so it cannot access a protected member.

---
#### S-OOP-06
- **Course:** Object Oriented Programming
- **Topic:** Static members
- **Level:** Understand
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this Java program print?

```java
class Ticket {
    static int count = 0;
    Ticket() { count++; }
}
public class Main {
    public static void main(String[] args) {
        new Ticket(); new Ticket(); new Ticket();
        System.out.println(Ticket.count);
    }
}
```

**A.** 0
**B.** 1
**C.** 3
**D.** A compilation error

**Answer:** C

**Explanation:** A static field is shared by the whole class, not stored in each object. Every constructor call adds 1 to the same counter, so it reaches 3.

**Why the other options are wrong:**
- **A.** Each constructor call increases the shared counter.
- **B.** That would be true only if each object had its own copy of count.
- **D.** Accessing a static field through the class name is valid.

---
#### S-OOP-07
- **Course:** Object Oriented Programming
- **Topic:** Function overloading
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this Java code print?

```java
static void show(int x)    { System.out.print("int "); }
static void show(double x) { System.out.print("double "); }

public static void main(String[] args) {
    show(5);
    show(5.0);
    show('A');
}
```

**A.** int double int
**B.** int double double
**C.** int double char
**D.** A compilation error

**Answer:** A

**Explanation:** 5 matches int and 5.0 matches double. There is no char version, so Java widens 'A' to the closest type, which is int.

**Why the other options are wrong:**
- **B.** char widens to int before double, because int is the closer match.
- **C.** There is no show(char) method to print "char".
- **D.** Overloading on int and double is valid.

---
#### S-OOP-08
- **Course:** Object Oriented Programming
- **Topic:** Abstract classes
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** Shape is an abstract class with an abstract method area(). Which statement is true?

**A.** Shape can be used as a reference type for subclasses
**B.** You can create an object with new Shape()
**C.** Subclasses of Shape never need to implement area()
**D.** An abstract class is not allowed to have constructors

**Answer:** A

**Explanation:** You cannot create a Shape directly, but you can write Shape s = new Circle(). That is what makes polymorphism possible.

**Why the other options are wrong:**
- **B.** Abstract classes cannot be instantiated directly.
- **C.** Any non abstract subclass must implement area().
- **D.** Abstract classes can have constructors that subclasses call.

---
#### S-OOP-09
- **Course:** Object Oriented Programming
- **Topic:** Interfaces
- **Level:** Apply
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** In Java, a Report class must follow two contracts: the Printable interface and the Shareable interface. Which declaration is correct?

**A.** class Report extends Printable, Shareable
**B.** class Report inherits Printable and Shareable
**C.** class Report implements Printable extends Shareable
**D.** class Report implements Printable, Shareable

**Answer:** D

**Explanation:** A Java class can implement many interfaces, listed after implements and separated by commas.

**Why the other options are wrong:**
- **A.** extends is for classes, and a class can extend only one class.
- **B.** inherits is not a Java keyword.
- **C.** extends must come before implements, and it is for classes, not interfaces.

---
#### S-OOP-10
- **Course:** Object Oriented Programming
- **Topic:** Object equality
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this Java code print?

```java
String a = new String("NUST");
String b = new String("NUST");
System.out.println((a == b) + " " + a.equals(b));
```

**A.** true true
**B.** false false
**C.** true false
**D.** false true

**Answer:** D

**Explanation:** == checks whether two references point to the same object. new creates two separate objects, so it is false. equals() compares the text, which is the same, so it is true.

**Why the other options are wrong:**
- **A.** Two new objects are never the same reference.
- **B.** equals() compares content, and the content matches.
- **C.** This swaps what == and equals() check.

---
#### S-OOP-11
- **Course:** Object Oriented Programming
- **Topic:** Copying objects
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** hard

**Question:** This C++ program crashes when main ends. Why?

```cpp
class Buffer {
    int* data;
public:
    Buffer()  { data = new int[100]; }
    ~Buffer() { delete[] data; }
};
int main() {
    Buffer a;
    Buffer b = a;
}
```

**A.** new int[100] is too large to allocate
**B.** The destructor must be declared virtual
**C.** b is used before it has been initialised
**D.** Both objects delete the same array

**Answer:** D

**Explanation:** The default copy constructor copies the pointer, not the array. a and b point to the same memory, and both destructors call delete[] on it. Fix it with a deep copy constructor, or use std::vector.

**Why the other options are wrong:**
- **A.** 400 bytes is a tiny allocation.
- **B.** virtual destructors matter for inheritance; there is none here.
- **C.** b is initialised as a copy of a.

---
#### S-OOP-12
- **Course:** Object Oriented Programming
- **Topic:** Exception handling
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** What does this Java code print?

```java
try {
    int[] seats = new int[3];
    seats[5] = 1;
    System.out.print("A ");
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.print("B ");
} finally {
    System.out.print("C ");
}
```

**A.** A C
**B.** B C
**C.** A B C
**D.** B

**Answer:** B

**Explanation:** seats[5] is out of range, so the exception jumps straight to catch, skipping "A". finally always runs afterwards.

**Why the other options are wrong:**
- **A.** The line that prints A is never reached.
- **C.** Code after the failing line in try does not run.
- **D.** finally runs even when an exception is caught.

---
#### S-OOP-13
- **Course:** Object Oriented Programming
- **Topic:** Aggregation and composition
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** A Department has Professors. If the department closes, its professors move to other departments. What is this relationship?

**A.** Composition
**B.** Inheritance
**C.** Aggregation
**D.** Overloading

**Answer:** C

**Explanation:** Aggregation is a "has a" relationship where the parts can exist on their own. The professors survive the department, so it is aggregation.

**Why the other options are wrong:**
- **A.** In composition, the parts die with the whole.
- **B.** A professor is not a kind of department.
- **D.** Overloading is about methods, not relationships between objects.

---
#### S-OOP-14
- **Course:** Object Oriented Programming
- **Topic:** Templates and generics
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this C++ code print?

```cpp
template <typename T>
T bigger(T a, T b) {
    return a > b ? a : b;
}
int main() {
    cout << bigger(3, 7) << " " << bigger(2.5, 1.5);
}
```

**A.** 7 2.5
**B.** 7 2
**C.** 3 1.5
**D.** A compilation error

**Answer:** A

**Explanation:** The template creates an int version for (3, 7), which returns 7, and a double version for (2.5, 1.5), which returns 2.5.

**Why the other options are wrong:**
- **B.** The second call uses double, so 2.5 is not cut down to 2.
- **C.** The function returns the larger value, not the smaller one.
- **D.** Each call uses two arguments of the same type, so it compiles.

---
#### S-OOP-15
- **Course:** Object Oriented Programming
- **Topic:** Virtual destructors
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** hard

**Question:** What does this program print, and what is the risk?

```cpp
class Base {
public:
    ~Base() { cout << "B"; }
};
class Derived : public Base {
    int* buf = new int[50];
public:
    ~Derived() { delete[] buf; cout << "D"; }
};
int main() {
    Base* p = new Derived();
    delete p;
}
```

**A.** It prints DB, and there is no problem
**B.** It prints D, and the Base part leaks
**C.** It prints B, and buf is never freed
**D.** It prints BD, and buf is freed twice

**Answer:** C

**Explanation:** Base's destructor is not virtual, so delete p calls only ~Base(). ~Derived() never runs, so buf leaks. Fix: declare virtual ~Base().

**Why the other options are wrong:**
- **A.** DB would print only with a virtual destructor in Base.
- **B.** The Base destructor is the one that does run.
- **D.** ~Derived() never runs, so nothing is freed twice.

---
#### S-OOP-16
- **Course:** Object Oriented Programming
- **Topic:** Inheritance design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** hard

**Question:** A developer makes Square inherit from Rectangle and overrides setWidth() to also change the height. Code that sets width 5 and height 4 and expects an area of 20 now gets 16. What is the best judgement?

**A.** It is fine, because every square is a rectangle
**B.** It breaks substitution, so do not inherit here
**C.** Make setHeight() private to stop the problem
**D.** Override getArea() to always return width × height

**Answer:** B

**Explanation:** A subclass must work anywhere its parent is expected (the Liskov substitution principle). Square changes how Rectangle behaves, so it should not inherit from it. Use a common Shape interface instead.

**Why the other options are wrong:**
- **A.** The maths is right, but in code the behaviour is different, and that is what breaks callers.
- **C.** Hiding the method breaks code that needs it.
- **D.** The height has already been changed, so the area is still 16.

---
#### S-OOP-17
- **Course:** Object Oriented Programming
- **Topic:** Interfaces in design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** Invoice, Certificate and Ticket are unrelated classes that share no code. All three must support exportPdf(). Which design is best?

**A.** Make all three extend the Invoice class
**B.** Create an Exportable interface for all three
**C.** Write one utility that checks the type with if else
**D.** Merge the three classes into one large class

**Answer:** B

**Explanation:** An interface sets a shared contract without forcing unrelated classes into one family tree. Any code can then export any Exportable object.

**Why the other options are wrong:**
- **A.** A Ticket is not a kind of Invoice.
- **C.** Every new class would need another branch in the utility.
- **D.** One giant class mixes unrelated responsibilities.

---
#### S-OOP-18
- **Course:** Object Oriented Programming
- **Topic:** Polymorphism in Java
- **Level:** Apply
- **GA:** GA2
- **Competency:** code reading and debugging
- **Difficulty:** easy

**Question:** What does this Java code print?

```java
class Notifier {
    void send() { System.out.print("Email "); }
}
class SmsNotifier extends Notifier {
    void send() { System.out.print("SMS "); }
}
// in main:
Notifier n = new SmsNotifier();
n.send();
```

**A.** Email
**B.** Email SMS
**C.** SMS
**D.** A compilation error

**Answer:** C

**Explanation:** Java methods are virtual by default. The actual object is SmsNotifier, so its send() runs.

**Why the other options are wrong:**
- **A.** Java chooses the method by the object's type, not the reference type.
- **B.** Only one method runs.
- **D.** A parent reference can hold a child object.

---
#### S-OOP-19
- **Course:** Object Oriented Programming
- **Topic:** Serialization
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** An app saves a Student object's state to a file so the object can be rebuilt exactly when the app restarts. What is this process called?

**A.** Serialization
**B.** Encapsulation
**C.** Instantiation
**D.** Overloading

**Answer:** A

**Explanation:** Serialization turns an object into a stream of bytes or text that can be stored or sent, and later turned back into an object.

**Why the other options are wrong:**
- **B.** Encapsulation is about hiding data inside a class.
- **C.** Instantiation is creating an object from a class.
- **D.** Overloading is having several methods with the same name.

---
#### S-OOP-20
- **Course:** Object Oriented Programming
- **Topic:** Encapsulation review
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** An AI assistant generated a BankAccount class with a public double balance field that any code can change directly. What is the best review comment?

**A.** Fine, since public fields make the code faster
**B.** Make balance private behind checked methods
**C.** Make balance static so all accounts share it
**D.** Rename balance so other code cannot guess it

**Answer:** B

**Explanation:** A public field lets any code set any value, even a negative one. Making it private, with deposit() and withdraw() methods that check their input, protects it. The rounding issue also means money is better stored as whole paisa than as a double.

**Why the other options are wrong:**
- **A.** Speed gains are negligible, and the risk of corrupt balances is real.
- **C.** Every account would then share a single balance.
- **D.** Hiding a name is not protection; access modifiers are.

---

## Course: Database Systems

**Course code:** DB
**Free topic:** Joins and Grouping in SQL
**Locked topics:** Database concepts and architecture · Relational model and keys · Relational algebra · ER modelling · Functional dependencies · Normal forms · Subqueries · Transactions and concurrency · Indexes · Backup and recovery · NoSQL

### Sample Topic: Joins and Grouping in SQL

**Why this matters:** Almost every software job touches SQL. NSCT asks you to write, read and fix queries, including queries written by AI tools.

**Analogy: two registers.** A school keeps a **Students register** (roll number, name) and a separate **Fee register** (roll number, amount paid). To answer "who paid how much", you match the two registers by roll number. That matching is a **join**.

#### Example tables

**Students**

| roll_no | name |
|---|---|
| 1 | Ayesha |
| 2 | Bilal |
| 3 | Hamza |

**Fees**

| roll_no | amount |
|---|---|
| 1 | 50000 |
| 3 | 45000 |

#### Types of joins

| Join | Keeps | Result for our tables |
|---|---|---|
| INNER JOIN | Only rows that match in both | Ayesha, Hamza |
| LEFT JOIN | All rows from the left table; NULL where there is no match | Ayesha, Bilal (amount NULL), Hamza |
| RIGHT JOIN | All rows from the right table | Ayesha, Hamza |
| FULL OUTER JOIN | All rows from both sides | Ayesha, Bilal, Hamza |

**Finding students who have NOT paid** (a very common task):

```sql
SELECT s.name
FROM Students s
LEFT JOIN Fees f ON s.roll_no = f.roll_no
WHERE f.roll_no IS NULL;
```

Result: Bilal. Note: always use `IS NULL`, never `= NULL`.

#### GROUP BY and HAVING

**Analogy:** sorting exam copies into piles by city, then counting each pile.

- **GROUP BY** makes the piles.
- **Aggregate functions** (COUNT, SUM, AVG, MIN, MAX) summarise each pile.
- **WHERE** filters **rows before** grouping.
- **HAVING** filters **groups after** grouping.

```sql
SELECT city, SUM(amount) AS total_sales
FROM Orders
WHERE status = 'delivered'
GROUP BY city
HAVING SUM(amount) > 50000;
```

#### The order SQL actually runs in

```
FROM, JOIN  ->  WHERE  ->  GROUP BY  ->  HAVING  ->  SELECT  ->  ORDER BY
```

This explains why you **cannot** use `SUM()` inside WHERE: the groups do not exist yet.

#### COUNT traps

- `COUNT(*)` counts all rows, including rows with NULLs.
- `COUNT(column)` counts only rows where that column is not NULL.

#### Quick check

- [ ] I can predict how many rows INNER and LEFT joins return.
- [ ] I can find unmatched rows with LEFT JOIN and IS NULL.
- [ ] I know when to use WHERE and when to use HAVING.

### Practice Questions

#### S-DB-01
- **Course:** Database Systems
- **Topic:** Joins
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** The Students table has 5 rows. The Fees table has exactly one row each for 3 of those students and no other rows. How many rows does Students LEFT JOIN Fees ON roll_no return?

**A.** 3
**B.** 5
**C.** 8
**D.** 15

**Answer:** B

**Explanation:** A LEFT JOIN keeps every row of the left table. Each of the 5 students appears once: 3 with fee data, 2 with NULLs.

**Why the other options are wrong:**
- **A.** 3 is the INNER JOIN result.
- **C.** Joins match rows; they do not add the two counts.
- **D.** 15 is the Cartesian product (a join with no condition).

---

#### S-DB-02
- **Course:** Database Systems
- **Topic:** Grouping
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** The table Orders(order_id, city, amount) stores sales. Which query lists the cities whose total sales exceed 50,000?

**A.** SELECT city FROM Orders WHERE SUM(amount) > 50000 GROUP BY city;
**B.** SELECT city FROM Orders GROUP BY amount HAVING city > 50000;
**C.** SELECT city FROM Orders GROUP BY city HAVING SUM(amount) > 50000;
**D.** SELECT city FROM Orders HAVING amount > 50000 ORDER BY city;

**Answer:** C

**Explanation:** Group the rows by city, then use HAVING to keep only the groups whose SUM(amount) is above 50,000.

**Why the other options are wrong:**
- **A.** Aggregates cannot be used in WHERE, because groups do not exist yet.
- **B.** This groups by the wrong column and compares a city name to a number.
- **D.** Without GROUP BY, this does not sum per city.

---

#### S-DB-03
- **Course:** Database Systems
- **Topic:** Joins
- **Level:** Analyze
- **GA:** GA5
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** An AI assistant wrote this query to find students who have not paid fees. It always returns zero rows, even though some students have not paid. Why?

```sql
SELECT s.name
FROM Students s
JOIN Fees f ON s.roll_no = f.roll_no
WHERE f.roll_no IS NULL;
```

**A.** The inner JOIN drops unpaid students, so use LEFT JOIN
**B.** IS NULL should be written as = NULL in this query
**C.** Table aliases such as s and f are not allowed here
**D.** The query needs GROUP BY s.name to return names

**Answer:** A

**Explanation:** An inner JOIN keeps only students who have a fee row, so f.roll_no is never NULL. A LEFT JOIN keeps unpaid students with NULLs, which the WHERE clause can then find.

**Why the other options are wrong:**
- **B.** = NULL is never true in SQL; IS NULL is correct.
- **C.** Aliases are standard SQL.
- **D.** Grouping does not bring back rows the join already removed.

---

#### S-DB-04
- **Course:** Database Systems
- **Topic:** Keys
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** In Students(roll_no, cnic, email, name), each of roll_no, cnic and email is unique for every student. roll_no is chosen as the primary key. What are cnic and email called?

**A.** Foreign keys
**B.** Partial keys
**C.** Composite keys
**D.** Alternate keys

**Answer:** D

**Explanation:** Every column that could uniquely identify a row is a candidate key. Once one is chosen as the primary key, the others are called alternate keys.

**Why the other options are wrong:**
- **A.** A foreign key refers to the key of another table.
- **B.** Partial key is not the term for a unique column like this.
- **C.** A composite key is made of more than one column together.

---
#### S-DB-05
- **Course:** Database Systems
- **Topic:** Integrity constraints
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Fees.roll_no is a foreign key referencing Students.roll_no. A clerk tries to insert a fee record for roll_no 99, but no such student exists. What happens?

**A.** The row is inserted with roll_no set to NULL
**B.** The Fees table is emptied to stay consistent
**C.** A matching student row is created automatically
**D.** The insert is rejected by the foreign key

**Answer:** D

**Explanation:** Referential integrity means a foreign key value must match an existing primary key (or be NULL, if allowed). Roll number 99 does not exist, so the database rejects the insert.

**Why the other options are wrong:**
- **A.** The database does not silently change the values you gave it.
- **B.** No other data is affected by a rejected insert.
- **C.** Databases do not invent parent rows.

---
#### S-DB-06
- **Course:** Database Systems
- **Topic:** Relational algebra
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** What does the relational algebra expression π name (σ city = 'Multan' (Students)) return?

**A.** The names of students whose city is Multan
**B.** Every column for students from Multan
**C.** The cities of students who are named Multan
**D.** The names of all students in the table

**Answer:** A

**Explanation:** σ (selection) keeps only the rows where city is Multan. π (projection) then keeps only the name column.

**Why the other options are wrong:**
- **B.** Projection removes every column except name.
- **C.** The condition is on city, not on name.
- **D.** Selection filters to Multan students first.

---
#### S-DB-07
- **Course:** Database Systems
- **Topic:** Aggregates and NULL
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** The Applicants table has 10 rows, and 3 of them have NULL in the email column. What does SELECT COUNT(*), COUNT(email) FROM Applicants return?

**A.** 10 and 10
**B.** 7 and 7
**C.** 7 and 10
**D.** 10 and 7

**Answer:** D

**Explanation:** COUNT(*) counts every row. COUNT(email) skips rows where email is NULL, so it counts 7.

**Why the other options are wrong:**
- **A.** COUNT(column) ignores NULLs.
- **B.** COUNT(*) does not skip any rows.
- **C.** This swaps the two results.

---
#### S-DB-08
- **Course:** Database Systems
- **Topic:** Subqueries
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Which query lists the students who scored above the class average in the Results(name, marks) table?

**A.** SELECT name FROM Results WHERE marks > AVG(marks);
**B.** SELECT name FROM Results WHERE marks > (SELECT AVG(marks) FROM Results);
**C.** SELECT name FROM Results HAVING marks > AVG(marks);
**D.** SELECT name FROM Results WHERE marks > (SELECT MAX(marks) FROM Results);

**Answer:** B

**Explanation:** The subquery works out the single average first. The outer query then compares each row's marks with that number.

**Why the other options are wrong:**
- **A.** An aggregate cannot be used directly inside WHERE.
- **C.** Without GROUP BY, this does not compare each row with the class average.
- **D.** This compares with the highest mark, so it returns no one.

---
#### S-DB-09
- **Course:** Database Systems
- **Topic:** Normal forms
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Employee(emp_id, name, dept_id, dept_name) has primary key emp_id. dept_name depends on dept_id, which depends on emp_id. Which normal form does this table break?

**A.** First normal form
**B.** Second normal form
**C.** Third normal form
**D.** It is fully normalised

**Answer:** C

**Explanation:** emp_id determines dept_id, and dept_id determines dept_name. That is a transitive dependency, which breaks 3NF. Fix: move dept_id and dept_name into a Departments table.

**Why the other options are wrong:**
- **A.** All values are atomic, so 1NF holds.
- **B.** The key is a single column, so partial dependencies, the 2NF problem, cannot exist.
- **D.** The transitive dependency means it is not fully normalised.

---
#### S-DB-10
- **Course:** Database Systems
- **Topic:** Functional dependencies
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Relation R(A, B, C, D) has the functional dependencies A → B and B → C. What is the closure of A, written A+?

**A.** {A}
**B.** {A, B}
**C.** {A, B, C, D}
**D.** {A, B, C}

**Answer:** D

**Explanation:** Start with A. A → B adds B. B → C adds C. Nothing determines D, so A+ = {A, B, C}.

**Why the other options are wrong:**
- **A.** A determines more than itself.
- **B.** You must also follow B → C.
- **C.** No dependency leads to D.

---
#### S-DB-11
- **Course:** Database Systems
- **Topic:** ER to tables
- **Level:** Analyze
- **GA:** GA3
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** Students and Courses have a many to many Enrolls relationship that also stores a grade. What is the minimum number of tables needed to store this correctly?

**A.** 2
**B.** 4
**C.** 3
**D.** 1

**Answer:** C

**Explanation:** Many to many needs a junction table: Students, Courses and Enrollment(student_id, course_id, grade). That makes 3 tables.

**Why the other options are wrong:**
- **A.** Two tables cannot store many to many without repeating data.
- **B.** No fourth table is needed.
- **D.** One table would repeat student and course data in every row.

---
#### S-DB-12
- **Course:** Database Systems
- **Topic:** Transactions
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** A bank transfer subtracts Rs 5,000 from account A, then the server crashes before adding it to account B. Which ACID property makes sure the subtraction is undone?

**A.** Atomicity
**B.** Consistency
**C.** Isolation
**D.** Durability

**Answer:** A

**Explanation:** Atomicity means a transaction happens completely or not at all. An incomplete transfer is rolled back.

**Why the other options are wrong:**
- **B.** Consistency is about rules such as totals staying valid; atomicity is what rolls back the partial work.
- **C.** Isolation is about transactions running at the same time not interfering.
- **D.** Durability is about committed data surviving crashes.

---
#### S-DB-13
- **Course:** Database Systems
- **Topic:** Concurrency control
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** Two booking clerks both read "10 seats left" at the same moment. Each books one seat and writes back 9. The real number should be 8. What is this problem called?

**A.** Dirty read
**B.** Phantom read
**C.** Deadlock
**D.** Lost update

**Answer:** D

**Explanation:** Both transactions read the same value and the second write overwrote the first. One booking was lost. Locking or proper isolation prevents it.

**Why the other options are wrong:**
- **A.** A dirty read means reading data that was never committed.
- **B.** A phantom read means new rows appearing in a repeated query.
- **C.** Neither clerk is stuck waiting.

---
#### S-DB-14
- **Course:** Database Systems
- **Topic:** Backup and recovery
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A hospital database must never lose more than 5 minutes of data after a crash. Which backup plan fits?

**A.** One full backup every night at midnight
**B.** A full backup each week and nothing else
**C.** Nightly full backups plus log backups every 5 minutes
**D.** A copy of the whole database exported once each month

**Answer:** C

**Explanation:** Transaction log backups every 5 minutes let you restore the last full backup and replay the logs to within 5 minutes of the crash.

**Why the other options are wrong:**
- **A.** A crash in the evening could lose almost a full day of data.
- **B.** Up to a week of data could be lost.
- **D.** Up to a month of data could be lost.

---
#### S-DB-15
- **Course:** Database Systems
- **Topic:** SQL and NoSQL
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** A ride app must store (1) payment records that must never be inconsistent and (2) millions of GPS location pings each minute that are only used for live maps. Which storage plan fits best?

**A.** A NoSQL store for both payments and pings
**B.** A relational database for payments, a scalable store for pings
**C.** A relational database for both, with no changes
**D.** Plain text files for payments and a relational table for pings

**Answer:** B

**Explanation:** Payments need ACID transactions, which relational databases give. Pings are huge in volume and simple in structure, so a store built for fast writes handles them better.

**Why the other options are wrong:**
- **A.** Payments need strict transactional guarantees.
- **C.** Millions of writes a minute can overload a single relational setup.
- **D.** Text files give no transactions or safety for money.

---
#### S-DB-16
- **Course:** Database Systems
- **Topic:** Grouping
- **Level:** Apply
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** Results(city, marks) has three rows: (Lahore, 80), (Lahore, 60) and (Karachi, 90). What does SELECT city, AVG(marks) FROM Results GROUP BY city ORDER BY city; return?

**A.** Karachi 90, Lahore 70
**B.** Lahore 70, Karachi 90
**C.** Karachi 90, Lahore 80
**D.** Karachi 76.7, Lahore 76.7

**Answer:** A

**Explanation:** Lahore's average is (80 + 60) ÷ 2 = 70, and Karachi's is 90. ORDER BY city sorts the names alphabetically, so Karachi comes first.

**Why the other options are wrong:**
- **B.** Alphabetical order puts Karachi before Lahore.
- **C.** Lahore's value is the average, not the first row.
- **D.** That is the overall average, but GROUP BY averages each city separately.

---
#### S-DB-17
- **Course:** Database Systems
- **Topic:** NULL handling
- **Level:** Analyze
- **GA:** GA5
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** An AI assistant suggests SELECT name FROM Students WHERE phone = NULL; to find students without a phone number. It returns no rows, even though some phones are missing. Why?

**A.** The query must use LIKE instead of the = sign
**B.** Any comparison with NULL is unknown, so use IS NULL
**C.** NULL values are deleted automatically by the database
**D.** The phone column must be indexed before it can be searched

**Answer:** B

**Explanation:** NULL means "unknown", so phone = NULL is never true. SQL provides IS NULL and IS NOT NULL for these checks.

**Why the other options are wrong:**
- **A.** LIKE is for text patterns and also fails with NULL.
- **C.** NULLs are stored; they are just not matched by =.
- **D.** Indexes affect speed, not the result.

---
#### S-DB-18
- **Course:** Database Systems
- **Topic:** Data independence
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** medium

**Question:** The DBA moves database files to faster SSDs and adds an index. No application query has to change. What does this show?

**A.** Physical data independence
**B.** Logical data independence
**C.** Normalisation
**D.** Referential integrity checking

**Answer:** A

**Explanation:** Physical data independence means storage details can change without changing the logical schema or the applications.

**Why the other options are wrong:**
- **B.** Logical independence is about changing the logical schema, such as tables and columns, without breaking views.
- **C.** Normalisation is about table design, not storage.
- **D.** Referential integrity is about foreign keys.

---
#### S-DB-19
- **Course:** Database Systems
- **Topic:** Indexes
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A logging table receives 10,000 inserts per second and is rarely queried. After the team added six indexes, inserts became much slower. Why?

**A.** Indexes slow down SELECT statements
**B.** Each insert must also update all six indexes
**C.** Indexes stop rows from being inserted
**D.** Indexes reduce the space on the disk to zero

**Answer:** B

**Explanation:** An index is a separate sorted structure. Every insert must update every index, so six indexes mean much more work per insert. Index only what is actually queried.

**Why the other options are wrong:**
- **A.** Indexes usually speed up reads; here the cost falls on writes.
- **C.** Inserts still succeed, just more slowly.
- **D.** Indexes use some space but do not fill the disk.

---
#### S-DB-20
- **Course:** Database Systems
- **Topic:** Data manipulation
- **Level:** Understand
- **GA:** GA2
- **Competency:** data management and SQL
- **Difficulty:** easy

**Question:** A developer runs UPDATE Students SET fee_status = 'paid'; on the live database. What happens?

**A.** Only the first row is updated
**B.** Nothing happens without a WHERE clause
**C.** Every student is marked as paid
**D.** The query asks for confirmation first

**Answer:** C

**Explanation:** With no WHERE clause, UPDATE changes every row in the table. Always test the WHERE clause with a SELECT first.

**Why the other options are wrong:**
- **A.** UPDATE has no "first row only" behaviour.
- **B.** WHERE is optional, which is exactly why this is dangerous.
- **D.** SQL does not ask for confirmation.

---

## Course: Data Structures

**Course code:** DS
**Free topic:** Hash Tables
**Locked topics:** Complexity and Big O · Arrays and linked lists · Stacks · Queues and deques · Recursion · Sorting algorithms · Searching · Trees and BSTs · Heaps and priority queues · Balanced trees · Graphs and traversals

### Sample Topic: Hash Tables

**Why this matters:** Caches, login sessions, dictionaries in Python, HashMaps in Java: hash tables are everywhere in industry. NSCT asks you to trace insertions and choose when a hash table is the right tool.

**Analogy: the university mailroom.** A mailroom has 100 pigeonholes. Instead of searching every hole, the clerk looks at the last two digits of a roll number and goes straight to that hole. That rule ("take the last two digits") is the **hash function**. Each hole is a **bucket**.

#### Core terms

- **Hash function:** turns a key into a bucket index, for example `h(k) = k mod 10`.
- **Collision:** two keys land in the same bucket (roll numbers 123 and 223 both end in 23).
- **Load factor (α):** number of items ÷ number of buckets. Higher α means more collisions.

#### Handling collisions

| Method | How | Analogy |
|---|---|---|
| Chaining | Each bucket holds a linked list of all keys that land there | Several letters stacked in the same pigeonhole |
| Linear probing (open addressing) | If the bucket is full, try the next one, then the next | Your hole is full, so you use the next empty hole |

#### Worked example: linear probing

Table size 10, `h(k) = k mod 10`. Insert 23, 43, 13, 27.

| Key | h(k) | Where it goes |
|---|---|---|
| 23 | 3 | slot 3 |
| 43 | 3 (taken) | try 4: slot 4 |
| 13 | 3 (taken), 4 (taken) | try 5: slot 5 |
| 27 | 7 | slot 7 |

#### Performance

| Operation | Average | Worst case |
|---|---|---|
| Search, insert, delete | O(1) | O(n) |

The worst case happens when all keys collide into one bucket. A good hash function and resizing the table when α grows keep it near O(1).

#### When NOT to use a hash table

Hash tables have **no order**. If you need sorted output, the smallest or largest item, or a **range** ("all scores between 70 and 80"), use a balanced binary search tree (O(log n) operations) instead.

#### Quick check

- [ ] I can trace insertions with linear probing.
- [ ] I know average and worst case costs.
- [ ] I know when a balanced BST beats a hash table.

### Practice Questions

#### S-DS-01
- **Course:** Data Structures
- **Topic:** Hashing
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A hash table has 10 slots (0 to 9), uses h(k) = k mod 10 and linear probing. Keys 23, 43, 13 and 27 are inserted in that order into an empty table. In which slot does 13 end up?

**A.** 3
**B.** 4
**C.** 5
**D.** 7

**Answer:** C

**Explanation:** 23 goes to slot 3. 43 hashes to 3 (taken) and moves to 4. 13 hashes to 3 (taken), tries 4 (taken), and lands in 5.

**Why the other options are wrong:**
- **A.** Slot 3 already holds 23.
- **B.** Slot 4 already holds 43.
- **D.** Slot 7 is where 27 goes.

---

#### S-DS-02
- **Course:** Data Structures
- **Topic:** Hashing
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** What are the average and worst case times to search a hash table that uses chaining?

**A.** O(1) average, O(n) worst
**B.** O(1) average, O(1) worst
**C.** O(log n) average, O(n) worst
**D.** O(n) average, O(n²) worst

**Answer:** A

**Explanation:** With a good hash function, each bucket holds very few keys, so search is O(1) on average. If every key collides into one bucket, search becomes a linked list scan, which is O(n).

**Why the other options are wrong:**
- **B.** Collisions can make the worst case linear.
- **C.** O(log n) describes balanced trees, not hash tables.
- **D.** Average search is constant, and the worst case is linear, not quadratic.

---

#### S-DS-03
- **Course:** Data Structures
- **Topic:** Choosing a data structure
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A coding contest leaderboard must insert new scores quickly, always show scores in sorted order, and answer queries like "all students between 70 and 80 points". Which structure fits best?

**A.** A hash table keyed by score
**B.** A balanced binary search tree
**C.** An unsorted array of scores
**D.** A stack of recent scores

**Answer:** B

**Explanation:** A balanced BST keeps keys in order with O(log n) insert and search, and supports range queries and sorted traversal.

**Why the other options are wrong:**
- **A.** Hash tables have no order, so sorted output and ranges are expensive.
- **C.** Every sorted view or range query needs a full sort or scan.
- **D.** A stack only gives the most recent item.

---

#### S-DS-04
- **Course:** Data Structures
- **Topic:** Arrays and linked lists
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** How long does it take to reach the k-th element of an array, and of a singly linked list?

**A.** O(1) for both
**B.** O(n) for both
**C.** Array O(n), linked list O(1)
**D.** Array O(1), linked list O(n)

**Answer:** D

**Explanation:** An array computes the address directly from the index. A linked list must follow the pointers from the head, one node at a time.

**Why the other options are wrong:**
- **A.** A linked list has no direct indexing.
- **B.** Arrays allow direct access.
- **C.** This swaps the two.

---
#### S-DS-05
- **Course:** Data Structures
- **Topic:** Stacks
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Starting with an empty stack, these operations run in order: push 5, push 8, pop, push 3, push 9, pop, pop. Which value is now on top?

**A.** 5
**B.** 3
**C.** 8
**D.** 9

**Answer:** A

**Explanation:** After push 5 and push 8, pop removes 8. Push 3 and push 9, then pop removes 9 and pop removes 3. Only 5 remains.

**Why the other options are wrong:**
- **B.** 3 was removed by the last pop.
- **C.** 8 was removed by the first pop.
- **D.** 9 was removed by the second pop.

---
#### S-DS-06
- **Course:** Data Structures
- **Topic:** Queues
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Customers join a bank queue in this order: enqueue A, enqueue B, enqueue C, dequeue, enqueue D, dequeue. Who is now at the front?

**A.** A
**B.** B
**C.** D
**D.** C

**Answer:** D

**Explanation:** A queue is First In, First Out. The first dequeue removes A and the second removes B, so C is at the front.

**Why the other options are wrong:**
- **A.** A was served first.
- **B.** B was served second.
- **C.** D joined last, so it is at the back.

---
#### S-DS-07
- **Course:** Data Structures
- **Topic:** Stacks
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A code editor uses a stack to check for balanced brackets. Which input is NOT balanced?

**A.** {[()]}
**B.** (()[])
**C.** ([)]
**D.** [{}]()

**Answer:** C

**Explanation:** In ([)], the ] arrives while ( is on top of the stack. They do not match, even though the counts are equal.

**Why the other options are wrong:**
- **A.** Each closing bracket matches the most recent opening one.
- **B.** All pairs close in the correct order.
- **D.** All pairs close in the correct order.

---
#### S-DS-08
- **Course:** Data Structures
- **Topic:** Binary search trees
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** The keys 50, 30, 70, 20 and 40 are inserted into an empty binary search tree. What does an inorder traversal print?

**A.** 20 30 40 50 70
**B.** 50 30 20 40 70
**C.** 20 40 30 70 50
**D.** 50 30 70 20 40

**Answer:** A

**Explanation:** An inorder traversal (left, root, right) of a BST always gives the keys in sorted order.

**Why the other options are wrong:**
- **B.** This is the preorder traversal.
- **C.** This is the postorder traversal.
- **D.** This is the level order traversal.

---
#### S-DS-09
- **Course:** Data Structures
- **Topic:** Binary search trees
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Roll numbers are inserted into an empty, plain (unbalanced) BST in already sorted order: 10, 20, 30, 40, 50 and so on. What is the worst case search time as the tree grows?

**A.** O(1)
**B.** O(log n)
**C.** O(n log n)
**D.** O(n)

**Answer:** D

**Explanation:** Sorted input makes every new node a right child, so the tree becomes a chain, like a linked list. Searching may visit all n nodes. Balanced trees such as AVL avoid this.

**Why the other options are wrong:**
- **A.** The search must still walk down the tree.
- **B.** O(log n) is only guaranteed for a balanced tree.
- **C.** A single search is never worse than visiting every node once.

---
#### S-DS-10
- **Course:** Data Structures
- **Topic:** Tree traversals
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A binary tree has root A. A's left child is B and its right child is C. B's left child is D and its right child is E. What is the preorder traversal?

**A.** D B E A C
**B.** D E B C A
**C.** A B D E C
**D.** A B C D E

**Answer:** C

**Explanation:** Preorder visits the root, then the left subtree, then the right subtree: A, then B, D, E, then C.

**Why the other options are wrong:**
- **A.** This is inorder.
- **B.** This is postorder.
- **D.** This is level order.

---
#### S-DS-11
- **Course:** Data Structures
- **Topic:** Heaps
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A min heap is stored as the array [2, 5, 3, 9, 6]. After inserting 1, what is the array?

**A.** [1, 2, 3, 5, 6, 9]
**B.** [2, 5, 1, 9, 6, 3]
**C.** [1, 5, 2, 9, 6, 3]
**D.** [1, 5, 3, 9, 6, 2]

**Answer:** C

**Explanation:** 1 goes in at index 5, whose parent is 3 at index 2. Swap them: [2, 5, 1, 9, 6, 3]. Its new parent is 2 at index 0. Swap again: [1, 5, 2, 9, 6, 3].

**Why the other options are wrong:**
- **A.** A heap is not fully sorted.
- **B.** This stops halfway; 1 must keep rising while it is smaller than its parent.
- **D.** Index 5 ends up holding 3, the old parent of that slot, not 2.

---
#### S-DS-12
- **Course:** Data Structures
- **Topic:** Priority queues
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** A hospital emergency room always treats the most critical patient next, not the one who arrived first. Which structure fits best?

**A.** A stack
**B.** A priority queue (heap)
**C.** A simple queue
**D.** A linked list sorted by name

**Answer:** B

**Explanation:** A priority queue always gives the highest priority item next. A heap makes insert and remove O(log n).

**Why the other options are wrong:**
- **A.** A stack serves the most recent arrival.
- **C.** A simple queue serves the earliest arrival.
- **D.** Sorting by name ignores how critical each patient is.

---
#### S-DS-13
- **Course:** Data Structures
- **Topic:** Graph traversal
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A graph has the edges A→B, A→C, B→D, C→D, C→E, D→F and E→F. Neighbours are visited in alphabetical order. What is the BFS order starting from A?

**A.** A B C D E F
**B.** A B D F C E
**C.** A C E F D B
**D.** A B D C E F

**Answer:** A

**Explanation:** BFS visits level by level: A, then its neighbours B and C, then their new neighbours D and E, then F.

**Why the other options are wrong:**
- **B.** This is the DFS order.
- **C.** This picks neighbours in reverse alphabetical order and goes deep.
- **D.** BFS visits C before going deeper to D.

---
#### S-DS-14
- **Course:** Data Structures
- **Topic:** Topological sort
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Course prerequisites: PF before OOP, OOP before DS, PF before DB, and DS before OS. Which is a valid order to take all five courses?

**A.** OOP, PF, DS, DB, OS
**B.** PF, OOP, OS, DS, DB
**C.** DB, PF, OOP, DS, OS
**D.** PF, DB, OOP, DS, OS

**Answer:** D

**Explanation:** A topological order puts every course after all of its prerequisites. PF, DB, OOP, DS, OS satisfies every rule.

**Why the other options are wrong:**
- **A.** OOP comes before PF.
- **B.** OS comes before DS.
- **C.** DB comes before PF.

---
#### S-DS-15
- **Course:** Data Structures
- **Topic:** Complexity analysis
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** What is the time complexity of this loop?

```python
i = 1
while i < n:
    i = i * 2
```

**A.** O(1)
**B.** O(n)
**C.** O(log n)
**D.** O(n log n)

**Answer:** C

**Explanation:** i doubles each time: 1, 2, 4, 8 and so on. It passes n after about log₂ n steps.

**Why the other options are wrong:**
- **A.** The number of steps grows with n.
- **B.** i grows much faster than adding 1 each time.
- **D.** There is only one loop, and it runs about log n times.

---
#### S-DS-16
- **Course:** Data Structures
- **Topic:** Sorting
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A merit list system sorts lists that are usually already sorted, using quicksort that always takes the first element as the pivot. It is very slow. Why?

**A.** Quicksort is always O(n²) on any kind of input
**B.** Sorted input makes every split unbalanced
**C.** Quicksort cannot sort numbers at all
**D.** The first element is always the median

**Answer:** B

**Explanation:** On sorted data, the first element is the smallest, so each split leaves 0 items on one side and n minus 1 on the other. That gives O(n²). A random or median of three pivot fixes it.

**Why the other options are wrong:**
- **A.** Quicksort averages O(n log n).
- **C.** Quicksort sorts any comparable data.
- **D.** On sorted data, the first element is the minimum, not the median.

---
#### S-DS-17
- **Course:** Data Structures
- **Topic:** Graph representation
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A navigation app stores a road network with 1 million intersections, each connected to about 4 roads. Which representation should it use?

**A.** Adjacency matrix with 10¹² cells
**B.** Adjacency list with about 4 million entries
**C.** A single sorted array of all intersections
**D.** A stack of roads in the order they were added

**Answer:** B

**Explanation:** The graph is sparse. A list stores only the roads that exist (about 4 million), while a matrix would need 10¹² cells, almost all of them empty.

**Why the other options are wrong:**
- **A.** The matrix wastes enormous memory on roads that do not exist.
- **C.** An array of nodes does not record which roads connect them.
- **D.** A stack does not support finding a node's neighbours.

---
#### S-DS-18
- **Course:** Data Structures
- **Topic:** Sorting
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** An admissions system sorts applicants by marks. Applicants with equal marks must keep their original order, which is by submission time. Which algorithm fits?

**A.** Heap sort
**B.** Quicksort
**C.** Selection sort
**D.** Merge sort

**Answer:** D

**Explanation:** Merge sort is stable: equal items keep their original order. It also runs in O(n log n).

**Why the other options are wrong:**
- **A.** Heap sort is not stable.
- **B.** Standard quicksort is not stable.
- **C.** Selection sort is not stable and is O(n²).

---
#### S-DS-19
- **Course:** Data Structures
- **Topic:** Linked lists
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** This function removes the node after prev from a linked list on a long running C++ server. What is the main problem?

```cpp
void removeNext(Node* prev) {
    Node* target = prev->next;
    prev->next = target->next;
}
```

**A.** The removed node is never deleted
**B.** It removes prev instead of the next node
**C.** It reverses the rest of the list
**D.** Linked lists cannot remove nodes

**Answer:** A

**Explanation:** The node is unlinked but its memory is never freed. Add delete target;. A safe version also checks that target is not nullptr.

**Why the other options are wrong:**
- **B.** prev stays in the list; the node after it is unlinked.
- **C.** No links are reversed.
- **D.** Removing nodes is a basic linked list operation.

---
#### S-DS-20
- **Course:** Data Structures
- **Topic:** Choosing an approach
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** A system must look up 1,000 values in an unsorted array of 1 million numbers. Option 1: a linear search each time. Option 2: sort once in O(n log n), then use binary search. Which needs fewer steps overall?

**A.** Option 1, about 10⁶ steps in total
**B.** Option 2, about 2 × 10⁷ steps
**C.** Option 1, about 2 × 10⁷ steps
**D.** Both need about the same work

**Answer:** B

**Explanation:** Option 1: 1,000 × 10⁶ = 10⁹ steps. Option 2: sorting takes about 10⁶ × 20 = 2 × 10⁷, plus 1,000 × 20 for the searches. That is about 2 × 10⁷, around 50 times less.

**Why the other options are wrong:**
- **A.** 10⁶ is the cost of only one linear search.
- **C.** The linear option costs about 10⁹, not 2 × 10⁷.
- **D.** The gap is about fifty times.

---

## Course: Information Security

**Course code:** IS
**Free topic:** Storing Passwords Safely
**Locked topics:** Security principles and the CIA triad · Symmetric cryptography · Asymmetric cryptography · Digital signatures and certificates · Authentication and access control · Software vulnerabilities · Malware · Network security and firewalls · Intrusion detection · Risk assessment · Law, ethics and privacy

### Sample Topic: Storing Passwords Safely

**Why this matters:** Data breaches are common, and NSCT often shows AI generated or junior code and asks you to judge whether it is secure.

**Analogy: keys versus fingerprints.** A building should not keep copies of every resident's house key; if the key box is stolen, every house is open. Instead, it stores each resident's **fingerprint**. At the door, it scans your finger and compares. Even if the fingerprint records are stolen, nobody can turn them back into keys. A **password hash** is that fingerprint.

#### Encryption versus hashing

| | Encryption | Hashing |
|---|---|---|
| Reversible? | Yes, with the key | No, one way |
| Use for | Data you need back later (messages, files) | Checking passwords |
| Risk for passwords | If the key leaks, every password leaks | Attacker can only guess and compare |

**Rule:** passwords should be **hashed**, never encrypted, never stored as plain text.

#### Why a fast hash is a bad idea for passwords

General hashes like MD5 and SHA 1 are designed to be **fast**. An attacker with a graphics card can try billions of guesses per second. For passwords you want a hash that is **deliberately slow**: bcrypt, scrypt, Argon2 or PBKDF2. Each guess costs the attacker real time.

#### Salt

A **salt** is a random value, unique for each user, added to the password before hashing. It is stored next to the hash.

- Without salt: two users with the password "pakistan123" get the **same** hash, and attackers can use precomputed tables (rainbow tables).
- With salt: the same password gives **different** hashes, and precomputed tables become useless.

#### Worked example: how long does brute force take?

An 8 character password using letters (upper and lower) and digits has 62 possible symbols per position.

- Combinations = 62⁸ ≈ 2.18 × 10¹⁴
- Fast hash, 10¹⁰ guesses per second: 2.18 × 10¹⁴ ÷ 10¹⁰ ≈ 21,800 seconds ≈ **6 hours**
- Slow hash, 10⁴ guesses per second: about **690 years**

Same password, very different safety. Hash speed matters.

#### Quick check

- [ ] I can explain why passwords are hashed, not encrypted.
- [ ] I know why MD5 is not acceptable for passwords.
- [ ] I can explain what a salt prevents.

### Practice Questions

#### S-IS-01
- **Course:** Information Security
- **Topic:** Password hashing
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** Why should a system add a unique random salt to each user's password before hashing it?

**A.** So the stored hash can be decrypted later if needed
**B.** So that hashing becomes faster for the login server
**C.** So passwords can be shorter without losing any safety
**D.** So equal passwords get different hashes, defeating precomputed tables

**Answer:** D

**Explanation:** A unique salt makes two users with the same password store different hashes, so an attacker cannot use one precomputed table to crack everyone at once.

**Why the other options are wrong:**
- **A.** Hashes are one way; a salt does not make them reversible.
- **B.** Salt has no meaningful effect on speed.
- **C.** Short passwords are still easy to guess, with or without salt.

---

#### S-IS-02
- **Course:** Information Security
- **Topic:** Password hashing
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** An AI assistant generated this sign up code for a student portal. What is the best review comment?

```python
import hashlib

def save_user(db, username, password):
    hashed = hashlib.md5(password.encode()).hexdigest()
    db.insert(username, hashed)
```

**A.** Approve it, since MD5 output cannot be reversed
**B.** Switch to AES encryption so passwords can be recovered
**C.** Use a slow salted hash such as bcrypt or Argon2
**D.** Store plain text but restrict who can read the table

**Answer:** C

**Explanation:** MD5 is fast and this code uses no salt, so leaked hashes can be cracked quickly. A slow, salted password hash like bcrypt or Argon2 makes each guess expensive.

**Why the other options are wrong:**
- **A.** MD5 can be brute forced very fast, and identical passwords give identical hashes.
- **B.** Reversible storage means one leaked key exposes every password.
- **D.** Plain text passwords are exposed by any breach or insider.

---

#### S-IS-03
- **Course:** Information Security
- **Topic:** Brute force estimation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A password has 8 characters, each from 62 symbols. 62⁸ is about 2.18 × 10¹⁴. An attacker can test 10¹⁰ guesses per second against a fast hash. About how long does trying every possibility take?

**A.** About 6 seconds
**B.** About 6 hours
**C.** About 6 months
**D.** About 600 years

**Answer:** B

**Explanation:** 2.18 × 10¹⁴ ÷ 10¹⁰ = 21,800 seconds. 21,800 ÷ 3,600 ≈ 6 hours.

**Why the other options are wrong:**
- **A.** This is off by a factor of about 3,600; it forgets to convert seconds into hours.
- **C.** Six months would need about 1.5 × 10⁷ seconds.
- **D.** This is closer to the time with a deliberately slow hash.

---

#### S-IS-04
- **Course:** Information Security
- **Topic:** Symmetric cryptography
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** Which statement describes symmetric encryption, such as AES?

**A.** The same secret key encrypts and decrypts the data
**B.** A public key encrypts and a private key decrypts it
**C.** It produces a fixed size digest that cannot be reversed
**D.** It needs no key, since the algorithm itself is secret

**Answer:** A

**Explanation:** Symmetric encryption uses one shared secret key for both directions. It is fast, but the key must be shared safely.

**Why the other options are wrong:**
- **B.** That is asymmetric encryption.
- **C.** That is hashing.
- **D.** Security comes from the key, not from hiding the algorithm.

---
#### S-IS-05
- **Course:** Information Security
- **Topic:** Hash functions
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** A software download page shows a SHA-256 checksum next to the file. What is it for?

**A.** It encrypts the file so attackers cannot read it
**B.** It proves your own identity to the server
**C.** It compresses the file for faster downloads
**D.** It lets you check the file was not altered

**Answer:** D

**Explanation:** You hash the downloaded file yourself and compare the result with the published checksum. Any change to the file gives a completely different hash. This protects integrity.

**Why the other options are wrong:**
- **A.** A hash does not hide the content.
- **B.** A checksum identifies the file, not you.
- **C.** Hashing does not compress files.

---
#### S-IS-06
- **Course:** Information Security
- **Topic:** Key management
- **Level:** Apply
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** 10 employees must each be able to talk privately with every other employee using symmetric keys, with one unique key per pair. How many keys are needed?

**A.** 10
**B.** 20
**C.** 45
**D.** 100

**Answer:** C

**Explanation:** Pairs = n(n − 1) ÷ 2 = 10 × 9 ÷ 2 = 45. This fast growth is one reason public key cryptography exists.

**Why the other options are wrong:**
- **A.** One key per person is not enough for private pairs.
- **B.** 20 is the number of keys for public key cryptography (a public and a private key each).
- **D.** This counts each pair twice and includes self pairs.

---
#### S-IS-07
- **Course:** Information Security
- **Topic:** Classical ciphers
- **Level:** Apply
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** A Caesar cipher shifts each letter 3 places forward. What is NUST encrypted?

**A.** KRPQ
**B.** QXVV
**C.** OVTU
**D.** QXVW

**Answer:** D

**Explanation:** N becomes Q, U becomes X, S becomes V and T becomes W, giving QXVW.

**Why the other options are wrong:**
- **A.** This shifts backwards by 3.
- **B.** The last letter T becomes W, not V.
- **C.** This shifts by only 1.

---
#### S-IS-08
- **Course:** Information Security
- **Topic:** Software vulnerabilities
- **Level:** Analyze
- **GA:** GA3
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** A login page builds its query like this. An attacker types admin' -- as the username and gets in without the PIN. What is the attack, and what is the fix?

```python
query = ("SELECT * FROM users WHERE name = '" + name +
         "' AND pin = '" + pin + "'")
cursor.execute(query)
```

**A.** SQL injection, fixed by parameterised queries
**B.** Cross site scripting, fixed by HTML encoding
**C.** Brute force, fixed by longer PIN numbers
**D.** Phishing, fixed by security awareness training

**Answer:** A

**Explanation:** The quote ends the name string and -- comments out the PIN check. Parameterised queries send user input as data, never as SQL code.

**Why the other options are wrong:**
- **B.** XSS injects scripts into web pages, not SQL.
- **C.** No guessing is involved; the check is skipped entirely.
- **D.** The attacker attacks the code, not a person.

---
#### S-IS-09
- **Course:** Information Security
- **Topic:** Authentication
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** A banking app asks for a password and then a code sent by SMS to the registered phone. Why does this count as multi factor authentication?

**A.** It combines knowledge and possession factors
**B.** It uses two passwords, which doubles the strength
**C.** The SMS code is encrypted with the user's password
**D.** Both checks happen on the same login page

**Answer:** A

**Explanation:** The password is something you know; the phone is something you have. An attacker needs both.

**Why the other options are wrong:**
- **B.** The SMS code is not a second password; it proves you have the phone.
- **C.** The codes are independent of each other.
- **D.** Where the checks appear does not matter; the factor types do.

---
#### S-IS-10
- **Course:** Information Security
- **Topic:** Access control
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** A new intern needs to view monthly sales reports and nothing else. Which access should the intern get?

**A.** Read only access to the reports folder
**B.** Administrator access, to avoid delays
**C.** Full access to the reports folder only
**D.** The manager's login, shared for now

**Answer:** A

**Explanation:** The principle of least privilege: give only what the job needs. Viewing needs read access only.

**Why the other options are wrong:**
- **B.** Admin rights are far more than needed and increase risk.
- **C.** Full access allows editing and deleting reports.
- **D.** Shared logins destroy accountability.

---
#### S-IS-11
- **Course:** Information Security
- **Topic:** Web vulnerabilities
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** An attacker posts a comment containing a script on a university forum. The script runs in every visitor's browser and steals their session cookies. What attack is this?

**A.** SQL injection
**B.** Cross site request forgery
**C.** Stored cross site scripting
**D.** Distributed denial of service

**Answer:** C

**Explanation:** The script is saved on the server (stored) and runs in other users' browsers. That is stored XSS. The fix is to encode output and sanitise input.

**Why the other options are wrong:**
- **A.** SQL injection targets the database.
- **B.** CSRF tricks a user's browser into sending unwanted requests.
- **D.** Nothing is being flooded or made unavailable.

---
#### S-IS-12
- **Course:** Information Security
- **Topic:** Network security
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** Which security tool watches network traffic and raises alerts on suspicious patterns, but does not necessarily block them?

**A.** A stateful packet firewall
**B.** An antivirus scanner on each PC
**C.** A VPN
**D.** An intrusion detection system

**Answer:** D

**Explanation:** An IDS monitors and alerts. A firewall enforces rules to allow or block traffic.

**Why the other options are wrong:**
- **A.** A firewall's main job is to block or allow traffic.
- **B.** Antivirus scans files on a machine, not network patterns.
- **C.** A VPN encrypts traffic between two points.

---
#### S-IS-13
- **Course:** Information Security
- **Topic:** Social engineering
- **Level:** Analyze
- **GA:** GA3
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** A student receives an email from hec-gov-pk.com: "Verify your NSCT registration within 24 hours or it will be cancelled. Enter your portal password here." Which sign most strongly suggests phishing?

**A.** The email mentions the NSCT test
**B.** The email is written in English
**C.** The sender domain imitates the real one
**D.** The email arrived during normal office hours

**Answer:** C

**Explanation:** Look alike domains, urgent threats and requests for passwords are classic phishing signs. Real organisations do not ask for your password by email.

**Why the other options are wrong:**
- **A.** Phishing often mentions real events to seem believable.
- **B.** Language alone is not a sign.
- **D.** Timing alone is not a sign.

---
#### S-IS-14
- **Course:** Information Security
- **Topic:** Malware
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** A company's files are suddenly encrypted, and a message demands payment for the decryption key. What type of malware is this?

**A.** Computer worm
**B.** Spyware
**C.** Trojan horse
**D.** Ransomware

**Answer:** D

**Explanation:** Ransomware encrypts victims' files and demands a ransom. Offline backups are the best defence.

**Why the other options are wrong:**
- **A.** A worm spreads itself across networks; it may carry ransomware, but the type described is ransomware.
- **B.** Spyware secretly collects information.
- **C.** A trojan disguises itself as useful software.

---
#### S-IS-15
- **Course:** Information Security
- **Topic:** Certificates
- **Level:** Apply
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** When you open your bank's HTTPS website, why does your browser trust that the public key really belongs to the bank?

**A.** The key is sent over an encrypted channel
**B.** A trusted CA signed the bank's certificate
**C.** The website address begins with https
**D.** The public key is longer than 2048 bits in size

**Answer:** B

**Explanation:** A Certificate Authority that the browser already trusts has signed the certificate, which binds the bank's name to its public key. The browser checks that signature.

**Why the other options are wrong:**
- **A.** Encryption alone does not prove who you are talking to.
- **C.** https means TLS is used; the certificate is what proves identity.
- **D.** Key length gives strength, not identity.

---
#### S-IS-16
- **Course:** Information Security
- **Topic:** Risk assessment
- **Level:** Analyze
- **GA:** GA3
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** Risk is estimated as likelihood × impact. Risk P: 0.1 × Rs 100,000. Risk Q: 0.5 × Rs 10,000. Risk R: 0.02 × Rs 1,000,000. Which should be handled first?

**A.** Risk P
**B.** Risk Q
**C.** Risk R
**D.** All three are equal

**Answer:** C

**Explanation:** P = 10,000, Q = 5,000 and R = 20,000. R has the highest expected loss, even though it is the least likely.

**Why the other options are wrong:**
- **A.** P is 10,000, half of R.
- **B.** Q is the most likely but has the lowest expected loss.
- **D.** The products are different.

---
#### S-IS-17
- **Course:** Information Security
- **Topic:** Secure coding
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** An AI assistant built a website and placed the payment gateway's secret API key inside the frontend JavaScript file. What is the best review comment?

**A.** Fine, since JavaScript files are minified
**B.** Keep the secret on the server and call the API there
**C.** Encode the key in base64 inside the same JavaScript file
**D.** Rename the variable to something unrelated

**Answer:** B

**Explanation:** Anything sent to the browser can be read by anyone. Secrets must stay on the server, which calls the payment API on the user's behalf.

**Why the other options are wrong:**
- **A.** Minified code is still readable.
- **C.** Base64 is encoding, not encryption, and is reversed instantly.
- **D.** Renaming hides nothing from someone reading the file.

---
#### S-IS-18
- **Course:** Information Security
- **Topic:** Privacy
- **Level:** Analyze
- **GA:** GA3
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** A hospital releases patient data for research after removing names, but keeps date of birth, gender and postal code. Why is this still risky?

**A.** Medical data can never be shared for any research
**B.** Combined, these fields can identify individuals
**C.** Dates of birth make the dataset too large
**D.** Removing names makes the data inaccurate

**Answer:** B

**Explanation:** Quasi identifiers such as birth date, gender and postal code together often match one unique person, and can be linked with other datasets. Generalise or remove them.

**Why the other options are wrong:**
- **A.** Properly anonymised data can be shared.
- **C.** Size is not the privacy problem.
- **D.** Removing names does not change the medical values.

---
#### S-IS-19
- **Course:** Information Security
- **Topic:** Brute force defence
- **Level:** Apply
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** An ATM card has a 4 digit PIN and locks after 3 wrong attempts. What is the chance a thief guesses it before it locks?

**A.** 0.03%
**B.** 0.003%
**C.** 3%
**D.** 30%

**Answer:** A

**Explanation:** There are 10,000 possible PINs and 3 tries. 3 ÷ 10,000 = 0.0003, which is 0.03%.

**Why the other options are wrong:**
- **B.** This is ten times too small.
- **C.** This would be the chance with only 100 possible PINs.
- **D.** This would be the chance with only 10 possible PINs.

---
#### S-IS-20
- **Course:** Information Security
- **Topic:** Security design principles
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** A new staff account gets no permissions at all until an administrator explicitly grants them. Which design principle is this?

**A.** Defence in depth
**B.** Fail safe defaults
**C.** Separation of duty
**D.** Open design

**Answer:** B

**Explanation:** Fail safe defaults means the default is to deny access. Access is granted only on purpose.

**Why the other options are wrong:**
- **A.** Defence in depth means using several layers of protection.
- **C.** Separation of duty splits critical tasks between people.
- **D.** Open design means security should not depend on keeping the design secret.

---

## Course: Artificial Intelligence

**Course code:** AI
**Free topic:** Search Algorithms and A*
**Locked topics:** Intelligent agents · Knowledge representation and reasoning · Uninformed search · Local search · Game playing, minimax and alpha beta pruning · Learning from examples · Neural networks basics · Natural language processing basics · Evaluating models · Recent trends in AI

### Sample Topic: Search Algorithms and A*

**Why this matters:** Route planning, game AI and scheduling all use search. NSCT asks which algorithm a node picks next and which heuristic is safe.

**Analogy: finding a route from Gujranwala to Islamabad.**
- **BFS** is like ripples in a pond: explore every city 1 road away, then every city 2 roads away, and so on.
- **DFS** is like a maze runner: go as deep as possible down one road, and come back only at a dead end.
- **A\*** is like a smart traveller: it considers both **how far you have already driven** and **how far you still seem to be** from Islamabad.

#### Uninformed search (no extra knowledge)

| Algorithm | Explores | Finds the best path? |
|---|---|---|
| BFS | Shallowest nodes first (a queue) | Yes, if all steps cost the same (fewest edges) |
| DFS | Deepest nodes first (a stack) | No |
| Uniform Cost Search | Node with the lowest path cost so far, g(n) | Yes, with non negative costs |

#### Informed search (uses a heuristic)

A **heuristic h(n)** is an estimate of the cost from node n to the goal. For road travel, straight line distance is a natural choice.

| Algorithm | Picks the node with the smallest | Optimal? |
|---|---|---|
| Greedy best first | h(n) only | No |
| A* | f(n) = g(n) + h(n) | Yes, if h is admissible |

- **g(n):** actual cost from the start to n
- **h(n):** estimated cost from n to the goal

#### Admissible heuristics

A heuristic is **admissible** if it **never overestimates** the true remaining cost. Straight line distance is admissible because no road is shorter than a straight line.

- Overestimating (for example, 2 × straight line distance) can make A* skip the best path.
- h = 0 is admissible but gives no guidance, so A* becomes Uniform Cost Search and explores more nodes.
- The best heuristic is admissible **and** as close to the true cost as possible.

#### Worked example

Frontier nodes:

| Node | g | h | f = g + h |
|---|---|---|---|
| X | 2 | 9 | 11 |
| Y | 8 | 1 | 9 |
| Z | 4 | 3 | 7 |

- **A\*** expands **Z** (smallest f = 7).
- **Greedy** expands **Y** (smallest h = 1).
- **Uniform Cost Search** expands **X** (smallest g = 2).

#### Quick check

- [ ] I know which data structure BFS and DFS use.
- [ ] I can compute f = g + h and pick the next node for A*.
- [ ] I can say whether a heuristic is admissible.

### Practice Questions

#### S-AI-01
- **Course:** Artificial Intelligence
- **Topic:** Uninformed search
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** In a city map where every road segment counts as one step, what does Breadth First Search guarantee when it reaches the goal?

**A.** A path with the fewest road segments
**B.** A path with the lowest fuel cost
**C.** The path that DFS would also find
**D.** A path found using the least memory

**Answer:** A

**Explanation:** BFS explores level by level, so the first time it reaches the goal, it has used the fewest steps possible.

**Why the other options are wrong:**
- **B.** BFS ignores different costs per road; it counts steps only.
- **C.** DFS can find a much longer path first.
- **D.** BFS often uses more memory than DFS, because it stores a whole level.

---

#### S-AI-02
- **Course:** Artificial Intelligence
- **Topic:** A* search
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** The frontier holds three nodes: X (g = 2, h = 9), Y (g = 8, h = 1) and Z (g = 4, h = 3). Which node does A* expand next?

**A.** X
**B.** Y
**C.** Z
**D.** X and Y tie

**Answer:** C

**Explanation:** A* picks the smallest f = g + h. X = 11, Y = 9, Z = 7. Z is smallest.

**Why the other options are wrong:**
- **A.** X has the smallest g, which is what Uniform Cost Search would choose.
- **B.** Y has the smallest h, which is what Greedy search would choose.
- **D.** X has f = 11 and Y has f = 9, so they do not tie.

---

#### S-AI-03
- **Course:** Artificial Intelligence
- **Topic:** Heuristics
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** AI and ML practice
- **Difficulty:** medium

**Question:** A logistics team uses A* to find the shortest road route between cities, with costs in kilometres. Which heuristic gives guaranteed shortest routes while still searching efficiently?

**A.** Twice the straight line distance to the goal
**B.** Straight line distance to the goal
**C.** Zero for every node in the graph
**D.** 100 km times the cities left on route

**Answer:** B

**Explanation:** Straight line distance never overestimates road distance, so it is admissible and A* stays optimal. It is also close to the true cost, so A* explores few extra nodes.

**Why the other options are wrong:**
- **A.** Doubling can overestimate, so A* may miss the shortest route.
- **C.** Zero is safe but gives no guidance, so the search is slow.
- **D.** Cities can be closer than 100 km apart, so this can overestimate.

---

#### S-AI-04
- **Course:** Artificial Intelligence
- **Topic:** Intelligent agents
- **Level:** Understand
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** easy

**Question:** In a PEAS description of a self driving rickshaw, which item belongs under Environment?

**A.** Steering, brakes and horn
**B.** Cameras, GPS and speed sensors
**C.** Roads, traffic and pedestrians
**D.** Safety, comfort and trip time

**Answer:** C

**Explanation:** PEAS stands for Performance measure, Environment, Actuators and Sensors. The environment is the world the agent works in: roads, traffic and pedestrians.

**Why the other options are wrong:**
- **A.** These are actuators, which the agent uses to act.
- **B.** These are sensors, which the agent uses to perceive.
- **D.** These are performance measures.

---
#### S-AI-05
- **Course:** Artificial Intelligence
- **Topic:** Uninformed search
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Which data structure for the frontier makes a search explore the deepest node first?

**A.** A stack
**B.** A queue
**C.** A priority queue on path cost
**D.** A hash set

**Answer:** A

**Explanation:** A stack is Last In, First Out, so the newest (deepest) node is expanded next. That gives depth first search.

**Why the other options are wrong:**
- **B.** A queue gives breadth first search.
- **C.** A priority queue on cost gives uniform cost search.
- **D.** A hash set is used to remember visited nodes, not to set the order.

---
#### S-AI-06
- **Course:** Artificial Intelligence
- **Topic:** Search complexity
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A search tree has a branching factor of 10, and the goal is at depth 5. Roughly how many nodes must BFS keep in memory at the deepest level, compared with DFS?

**A.** BFS about 50, DFS about 10⁵
**B.** Both about 10⁵
**C.** Both about 50
**D.** BFS about 10⁵, DFS about 50

**Answer:** D

**Explanation:** BFS stores a whole level: 10⁵ nodes at depth 5. DFS stores only the current path plus the siblings along it: about 10 × 5 = 50.

**Why the other options are wrong:**
- **A.** This swaps the two.
- **B.** DFS memory grows with depth, not with the full level size.
- **C.** BFS must keep an entire level.

---
#### S-AI-07
- **Course:** Artificial Intelligence
- **Topic:** Game playing and minimax
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** The root of a game tree is a MAX node with two MIN children. The left MIN node has leaves 3 and 5. The right MIN node has leaves 2 and 9. What is the minimax value of the root?

**A.** 3
**B.** 2
**C.** 5
**D.** 9

**Answer:** A

**Explanation:** The left MIN node takes min(3, 5) = 3 and the right takes min(2, 9) = 2. The MAX root takes max(3, 2) = 3.

**Why the other options are wrong:**
- **B.** 2 is the right child's value, which MAX rejects.
- **C.** MIN would never allow 5 when 3 is available.
- **D.** MIN would never allow 9 when 2 is available.

---
#### S-AI-08
- **Course:** Artificial Intelligence
- **Topic:** Alpha beta pruning
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** In the same tree (left MIN node with leaves 3 and 5; right MIN node with leaves 2 and 9), alpha beta search checks leaves from left to right. Which leaf is pruned and never examined?

**A.** 3
**B.** 5
**C.** 2
**D.** 9

**Answer:** D

**Explanation:** After the left side, MAX is guaranteed at least 3. On the right, the first leaf 2 means that MIN node will be at most 2, which is worse than 3. So the leaf 9 cannot change the result and is skipped.

**Why the other options are wrong:**
- **A.** 3 must be examined to get the left value.
- **B.** 5 must be examined to finish the left MIN node.
- **C.** 2 is examined, and it is what triggers the cut.

---
#### S-AI-09
- **Course:** Artificial Intelligence
- **Topic:** Local search
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** A hill climbing search stops at a peak where every neighbour is worse, but a much higher peak exists elsewhere. What is this called, and what is a common fix?

**A.** A global maximum; stop the search
**B.** A cycle; switch to breadth first search
**C.** A plateau; reduce the step size to zero
**D.** A local maximum; use random restarts

**Answer:** D

**Explanation:** Hill climbing only moves uphill, so it can get stuck on a local peak. Random restarts or simulated annealing help it escape.

**Why the other options are wrong:**
- **A.** It is not the highest peak overall.
- **B.** The search did not loop; it stopped.
- **C.** A plateau is flat; here the neighbours are strictly worse.

---
#### S-AI-10
- **Course:** Artificial Intelligence
- **Topic:** Logic and reasoning
- **Level:** Apply
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** medium

**Question:** A rule says: "If it rains (R), the match is cancelled (C)", written R → C. We learn that the match was NOT cancelled. What can we conclude?

**A.** R is false
**B.** R is true
**C.** Nothing about R
**D.** C is true

**Answer:** A

**Explanation:** If R were true, C would have to be true. C is false, so R must be false. This is called modus tollens.

**Why the other options are wrong:**
- **B.** Rain would have cancelled the match.
- **C.** We can conclude that R is false.
- **D.** We were told C is false.

---
#### S-AI-11
- **Course:** Artificial Intelligence
- **Topic:** Learning from examples
- **Level:** Apply
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** easy

**Question:** A crop disease model scores 99% accuracy on training images but only 62% on new images from the field. What is the most likely problem?

**A.** Underfitting
**B.** A perfectly fitted model
**C.** Overfitting
**D.** Too much training data

**Answer:** C

**Explanation:** Doing very well on training data but badly on new data means the model memorised the training set instead of learning general patterns.

**Why the other options are wrong:**
- **A.** Underfitting means poor results even on the training data.
- **B.** A large gap between training and test scores is a warning sign.
- **D.** More data usually reduces overfitting.

---
#### S-AI-12
- **Course:** Artificial Intelligence
- **Topic:** k nearest neighbours
- **Level:** Apply
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** easy

**Question:** A k nearest neighbours spam filter uses k = 3. The 3 closest emails to a new message are labelled spam, spam and not spam. What is the prediction?

**A.** Not spam
**B.** No prediction is possible
**C.** Spam
**D.** Both labels at once

**Answer:** C

**Explanation:** k NN takes a majority vote among the k nearest neighbours. Spam wins 2 to 1.

**Why the other options are wrong:**
- **A.** Not spam has fewer votes.
- **B.** With k = 3 and two classes, there is always a majority.
- **D.** Classification gives a single label.

---
#### S-AI-13
- **Course:** Artificial Intelligence
- **Topic:** Artificial neurons
- **Level:** Apply
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** medium

**Question:** A neuron has inputs x1 = 1 and x2 = 2, weights w1 = 0.5 and w2 = −1, and bias 1. It outputs 1 if the weighted sum is at least 0, and 0 otherwise. What is the output?

**A.** 1
**B.** 2.5
**C.** −0.5
**D.** 0

**Answer:** D

**Explanation:** Sum = 0.5 × 1 + (−1) × 2 + 1 = 0.5 − 2 + 1 = −0.5. That is below 0, so the step function outputs 0.

**Why the other options are wrong:**
- **A.** The sum is negative.
- **B.** This ignores the minus sign on w2.
- **C.** −0.5 is the weighted sum, not the output of the step function.

---
#### S-AI-14
- **Course:** Artificial Intelligence
- **Topic:** Evaluating models
- **Level:** Analyze
- **GA:** GA3
- **Competency:** AI and ML practice
- **Difficulty:** medium

**Question:** Out of 100 real spam emails, a filter catches 80. It also wrongly flags 40 normal emails as spam. What is its precision?

**A.** About 0.20
**B.** About 0.40
**C.** About 0.80
**D.** About 0.67

**Answer:** D

**Explanation:** Precision = true positives ÷ everything flagged = 80 ÷ (80 + 40) = 0.67. Recall is 80 ÷ 100 = 0.80.

**Why the other options are wrong:**
- **A.** This is the share of spam that was missed.
- **B.** 40 is the false positive count, not a ratio.
- **C.** 0.80 is the recall, not the precision.

---
#### S-AI-15
- **Course:** Artificial Intelligence
- **Topic:** Natural language processing
- **Level:** Understand
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** easy

**Question:** An NLP pipeline splits the sentence "NSCT is in January" into the units "NSCT", "is", "in" and "January". What is this step called?

**A.** Tokenisation
**B.** Stemming
**C.** Parsing
**D.** Machine translation

**Answer:** A

**Explanation:** Tokenisation breaks text into smaller units called tokens, usually words or sub words. It is the first step in most NLP work.

**Why the other options are wrong:**
- **B.** Stemming cuts words to a root form, for example "playing" to "play".
- **C.** Parsing finds grammatical structure.
- **D.** Nothing is being converted into another language.

---
#### S-AI-16
- **Course:** Artificial Intelligence
- **Topic:** Natural language processing
- **Level:** Understand
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** easy

**Question:** A search engine treats "playing", "played" and "plays" as the same word "play". Which technique does this?

**A.** Tokenisation
**B.** Stemming
**C.** Removing stop words
**D.** Part of speech tagging

**Answer:** B

**Explanation:** Stemming cuts words down to a common root, so different forms match the same search.

**Why the other options are wrong:**
- **A.** Tokenisation splits text; it does not merge word forms.
- **C.** Stop word removal drops common words like "the" and "is".
- **D.** Part of speech tagging labels nouns, verbs and so on.

---
#### S-AI-17
- **Course:** Artificial Intelligence
- **Topic:** Choosing a model
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** AI and ML practice
- **Difficulty:** medium

**Question:** A startup has only 500 labelled photos of diseased cotton leaves and wants a disease classifier quickly. Which approach is best?

**A.** Train a large deep network from scratch
**B.** Fine tune a pretrained image model
**C.** Use rule based checks on pixel colours only
**D.** Wait until 1 million images are collected

**Answer:** B

**Explanation:** Transfer learning reuses features learned from millions of images, so a small labelled dataset is enough. Its limitation: the final model still needs testing on real field photos.

**Why the other options are wrong:**
- **A.** 500 images are far too few to train a deep network from scratch; it would overfit.
- **C.** Hand written colour rules break with lighting and background changes.
- **D.** Waiting delays the product when transfer learning works now.

---
#### S-AI-18
- **Course:** Artificial Intelligence
- **Topic:** Limits of AI tools
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** AI and ML practice
- **Difficulty:** medium

**Question:** A clinic's chatbot, built on a large language model, sometimes gives confident but wrong medicine doses. What is the best fix?

**A.** Ask the model to sound less confident
**B.** Make the replies longer and more detailed
**C.** Use verified sources plus clinician review
**D.** Increase the temperature setting for more variety

**Answer:** C

**Explanation:** LLMs can invent facts. In high risk areas, answers should come from verified references, and a qualified human should check dose information.

**Why the other options are wrong:**
- **A.** Sounding less sure does not make the dose correct.
- **B.** Longer answers can contain more errors.
- **D.** Higher temperature makes outputs more random, not more accurate.

---
#### S-AI-19
- **Course:** Artificial Intelligence
- **Topic:** Early AI case studies
- **Level:** Understand
- **GA:** GA2
- **Competency:** AI and ML practice
- **Difficulty:** easy

**Question:** Many users felt the early chatbot ELIZA understood them. How did ELIZA actually work?

**A.** It used deep neural networks trained on dialogue
**B.** It matched patterns and echoed users' words
**C.** It searched the internet for the right answers
**D.** It reasoned with a full model of human psychology

**Answer:** B

**Explanation:** ELIZA used simple keyword patterns and templates, turning "I feel sad" into "Why do you feel sad?". It had no real understanding.

**Why the other options are wrong:**
- **A.** Neural networks like these did not exist in the 1960s.
- **C.** There was no internet search.
- **D.** It had no model of the mind at all.

---
#### S-AI-20
- **Course:** Artificial Intelligence
- **Topic:** Heuristics
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** For the same A* problem, two admissible heuristics satisfy h1(n) ≤ h2(n) ≤ true cost for every node. Which should you use?

**A.** h1, because smaller estimates are safer
**B.** h2, because it is closer to the true cost
**C.** Either one, because they expand the same nodes
**D.** Neither, because A* needs h = 0 to be optimal

**Answer:** B

**Explanation:** Both keep A* optimal. h2 dominates h1, so it gives better guidance and A* expands fewer nodes.

**Why the other options are wrong:**
- **A.** Both are already safe; the larger one is more informative.
- **C.** The more informed heuristic expands fewer nodes.
- **D.** Any admissible heuristic keeps A* optimal.

---

## Course: Computer Networks

**Course code:** CN
**Free topic:** IP Addressing and Subnetting
**Locked topics:** Network models and layers · Physical and data link layers · Switching and LANs · Wireless networks · IPv4 and IPv6 · Routing protocols · TCP and UDP · Flow and congestion control · Application layer protocols · Performance calculations

### Sample Topic: IP Addressing and Subnetting

**Why this matters:** Every networking or DevOps job needs subnetting. NSCT asks you to size subnets, find the network address, and debug why two machines cannot talk.

**Analogy: dividing a housing society.** An IPv4 network is like a housing society. The **network part** of the address is the street name; the **host part** is the house number. Subnetting splits one big street into smaller streets so traffic and management stay organised.

#### The basics

- An IPv4 address has 32 bits, written as 4 numbers from 0 to 255 (for example 192.168.10.77).
- **CIDR notation** /n means the first n bits are the network part.
- Addresses in a subnet = 2^(32 minus n)
- **Usable hosts** = 2^(32 minus n) minus 2, because the first address is the **network address** and the last is the **broadcast address**.

#### Quick reference table

| Prefix | Subnet mask | Addresses | Usable hosts | Block size |
|---|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 | 256 |
| /25 | 255.255.255.128 | 128 | 126 | 128 |
| /26 | 255.255.255.192 | 64 | 62 | 64 |
| /27 | 255.255.255.224 | 32 | 30 | 32 |
| /28 | 255.255.255.240 | 16 | 14 | 16 |
| /30 | 255.255.255.252 | 4 | 2 | 4 |

**Shortcut:** block size = 256 minus the last non zero number of the mask.

#### Finding the subnet of an address

Example: which subnet does **10.0.5.77/27** belong to?

1. /27 gives a block size of 32.
2. Blocks in the last number: 0, 32, 64, 96, ...
3. 77 falls in the block starting at 64.
4. Network address: **10.0.5.64**, broadcast: **10.0.5.95**, usable hosts: .65 to .94.

#### Choosing the right size

Pick the **smallest** subnet whose usable hosts are at least what you need.
Example: 50 hosts needed. /27 gives 30 (too few). /26 gives 62. Answer: **/26**.

#### Why two machines cannot talk

Two hosts can talk directly only if they are in the **same subnet**. Otherwise traffic must go through a router (default gateway).
Example: 192.168.1.20/26 is in the block .0 to .63; 192.168.1.70/26 is in the block .64 to .127. Different subnets, so they need a router.

#### Quick check

- [ ] I can compute usable hosts for any prefix.
- [ ] I can find the network and broadcast address of any host.
- [ ] I can choose the smallest prefix for a given number of hosts.

### Practice Questions

#### S-CN-01
- **Course:** Computer Networks
- **Topic:** Subnetting
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A hospital department needs 50 usable host addresses in one subnet. What is the smallest subnet that fits?

**A.** /24
**B.** /25
**C.** /27
**D.** /26

**Answer:** D

**Explanation:** /26 gives 2⁶ = 64 addresses, so 62 usable hosts, which covers 50. /27 gives only 30 usable hosts.

**Why the other options are wrong:**
- **A.** /24 works but wastes over 200 addresses; it is not the smallest.
- **B.** /25 also works but is larger than needed.
- **C.** /27 gives only 30 usable hosts.

---

#### S-CN-02
- **Course:** Computer Networks
- **Topic:** Subnetting
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** What is the network address of the host 10.0.5.77/27?

**A.** 10.0.5.64
**B.** 10.0.5.32
**C.** 10.0.5.77
**D.** 10.0.5.96

**Answer:** A

**Explanation:** /27 has a block size of 32. The blocks are 0, 32, 64, 96. 77 falls in the block starting at 64, so the network address is 10.0.5.64.

**Why the other options are wrong:**
- **B.** The block starting at 32 ends at 63, before 77.
- **C.** A host's own address is not the network address.
- **D.** The block starting at 96 begins after 77.

---

#### S-CN-03
- **Course:** Computer Networks
- **Topic:** Subnetting
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** In a small office, PC1 is 192.168.1.20/26 and PC2 is 192.168.1.70/26. They are on the same switch, with no router configured, and cannot reach each other. What is the cause?

**A.** The switch must be replaced with a hub
**B.** A /26 mask allows only one host per subnet
**C.** They are in different subnets and need a router
**D.** Both PCs must use a /30 mask to communicate

**Answer:** C

**Explanation:** With /26, PC1 is in 192.168.1.0 to .63 and PC2 is in .64 to .127. Different subnets cannot talk directly; traffic needs a router or gateway.

**Why the other options are wrong:**
- **A.** A hub would not fix the addressing problem.
- **B.** A /26 allows 62 hosts.
- **D.** A /30 allows only 2 hosts and would not place both PCs in the same subnet anyway.

---

#### S-CN-04
- **Course:** Computer Networks
- **Topic:** Network layers
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A router forwards packets between networks based on IP addresses. At which layer of the network model does it mainly work?

**A.** Data link layer
**B.** Application layer
**C.** Transport layer
**D.** Network layer

**Answer:** D

**Explanation:** Routing by IP address is the job of the network layer, layer 3.

**Why the other options are wrong:**
- **A.** The data link layer moves frames within one network using MAC addresses.
- **B.** The application layer covers protocols like HTTP and DNS.
- **C.** The transport layer handles end to end delivery between applications, using ports.

---
#### S-CN-05
- **Course:** Computer Networks
- **Topic:** Switching and LANs
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** An office switch receives a frame. What does it use to decide which port to send the frame out of?

**A.** The destination IP address
**B.** The destination port number
**C.** The destination MAC address
**D.** The website's domain name

**Answer:** C

**Explanation:** A switch works at the data link layer. It learns which MAC address is on which port and forwards frames to match.

**Why the other options are wrong:**
- **A.** IP addresses are used by routers.
- **B.** Port numbers identify applications, at the transport layer.
- **D.** Domain names are resolved by DNS.

---
#### S-CN-06
- **Course:** Computer Networks
- **Topic:** Transport protocols
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A live cricket streaming app must keep video playing smoothly. A few lost frames are acceptable, but delays are not. Which transport protocol suits the live video?

**A.** TCP, because it resends every lost packet
**B.** UDP, because it guarantees ordered delivery
**C.** TCP, because it has no handshake at all
**D.** UDP, since it skips retransmission delays

**Answer:** D

**Explanation:** TCP stops to resend lost packets, which causes stalls. UDP keeps moving, and the player simply skips a lost frame. Live media favours low delay over perfect delivery.

**Why the other options are wrong:**
- **A.** Resending is exactly what causes the delays.
- **B.** UDP does not guarantee order or delivery.
- **C.** TCP does use a three way handshake.

---
#### S-CN-07
- **Course:** Computer Networks
- **Topic:** Propagation delay
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A fibre link between Karachi and Peshawar is about 1,500 km long. Signals travel through fibre at about 2 × 10⁸ m/s. What is the propagation delay?

**A.** 7.5 ms
**B.** 0.75 ms
**C.** 75 ms
**D.** 750 ms

**Answer:** A

**Explanation:** Delay = distance ÷ speed = 1.5 × 10⁶ m ÷ 2 × 10⁸ m/s = 0.0075 s = 7.5 ms.

**Why the other options are wrong:**
- **B.** This is off by a factor of 10.
- **C.** This is off by a factor of 10 the other way.
- **D.** This is far too slow for fibre.

---
#### S-CN-08
- **Course:** Computer Networks
- **Topic:** Bandwidth delay product
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A link runs at 100 Mbps with a round trip time of 20 ms. How many bits can be "in flight" during one round trip?

**A.** 200,000 bits
**B.** 20,000,000 bits
**C.** 2,000,000 bits
**D.** 5,000,000 bits

**Answer:** C

**Explanation:** Bandwidth × RTT = 100 × 10⁶ × 0.02 = 2 × 10⁶ bits. To keep the link full, the TCP window must hold this much.

**Why the other options are wrong:**
- **A.** This uses 2 ms instead of 20 ms.
- **B.** This uses 200 ms instead of 20 ms.
- **D.** This does not match bandwidth × time.

---
#### S-CN-09
- **Course:** Computer Networks
- **Topic:** Application layer
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A browser opens https://portal.hec.gov.pk. Which server port does it connect to by default?

**A.** 80
**B.** 22
**C.** 443
**D.** 8080

**Answer:** C

**Explanation:** HTTPS uses TCP port 443 by default.

**Why the other options are wrong:**
- **A.** Port 80 is plain HTTP.
- **B.** Port 22 is SSH.
- **D.** Port 8080 is a common alternative for HTTP, not the HTTPS default.

---
#### S-CN-10
- **Course:** Computer Networks
- **Topic:** DNS
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** What is the main job of DNS?

**A.** Assign IP addresses to devices automatically
**B.** Choose the best route between routers
**C.** Encrypt traffic between browser and server
**D.** Turn domain names into IP addresses

**Answer:** D

**Explanation:** DNS works like a phone book for the internet, looking up the IP address for a name such as hec.gov.pk.

**Why the other options are wrong:**
- **A.** That is DHCP.
- **B.** That is done by routing protocols.
- **C.** That is TLS.

---
#### S-CN-11
- **Course:** Computer Networks
- **Topic:** TCP connection setup
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** In what order are the messages of TCP's three way handshake sent?

**A.** SYN, SYN ACK, ACK
**B.** ACK, SYN, SYN ACK
**C.** SYN, ACK, FIN
**D.** SYN ACK, SYN, ACK

**Answer:** A

**Explanation:** The client sends SYN, the server replies SYN ACK, and the client confirms with ACK. The connection is then open.

**Why the other options are wrong:**
- **B.** The client must start with SYN.
- **C.** FIN closes a connection; it does not open one.
- **D.** The server cannot reply before the client asks.

---
#### S-CN-12
- **Course:** Computer Networks
- **Topic:** Congestion control
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A TCP connection starts in slow start with a congestion window of 1 segment, and the window doubles every round trip. Assuming no loss, how big is the window after 4 round trips?

**A.** 4 segments
**B.** 8 segments
**C.** 32 segments
**D.** 16 segments

**Answer:** D

**Explanation:** The window grows 1, 2, 4, 8, 16. After 4 doublings it is 16 segments.

**Why the other options are wrong:**
- **A.** This adds 1 per round trip instead of doubling.
- **B.** This is after 3 round trips.
- **C.** This is after 5 round trips.

---
#### S-CN-13
- **Course:** Computer Networks
- **Topic:** IPv6
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** How long is an IPv6 address?

**A.** 32 bits
**B.** 64 bits
**C.** 128 bits
**D.** 256 bits

**Answer:** C

**Explanation:** IPv6 addresses are 128 bits, giving about 3.4 × 10³⁸ addresses. That solves the IPv4 shortage.

**Why the other options are wrong:**
- **A.** 32 bits is IPv4.
- **B.** 64 bits is only the interface ID part of an IPv6 address.
- **D.** No IP version uses 256 bits.

---
#### S-CN-14
- **Course:** Computer Networks
- **Topic:** Multiple access
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Wired Ethernet originally used CSMA with collision detection, but Wi-Fi uses CSMA with collision avoidance. Why?

**A.** Radios cannot hear collisions while sending
**B.** Wi-Fi never has collisions at all
**C.** Collision avoidance is required by law
**D.** Wired cables can carry only one bit at a time

**Answer:** A

**Explanation:** A radio sending its own signal cannot hear a weaker colliding signal from far away (the hidden terminal problem). So Wi-Fi tries to avoid collisions in advance.

**Why the other options are wrong:**
- **B.** Collisions definitely happen on Wi-Fi.
- **C.** This is a technical choice, not a legal one.
- **D.** This has nothing to do with the access method.

---
#### S-CN-15
- **Course:** Computer Networks
- **Topic:** CIDR
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A router has routes for 192.168.0.0/24 and 192.168.1.0/24. Which single route covers exactly these two networks?

**A.** 192.168.0.0/22
**B.** 192.168.0.0/23
**C.** 192.168.0.0/25
**D.** 192.168.0.0/16

**Answer:** B

**Explanation:** Two adjacent /24 blocks combine into one /23 (512 addresses), from 192.168.0.0 to 192.168.1.255.

**Why the other options are wrong:**
- **A.** /22 also covers 192.168.2.x and 192.168.3.x.
- **C.** /25 is smaller than even one /24.
- **D.** /16 covers 256 networks.

---
#### S-CN-16
- **Course:** Computer Networks
- **Topic:** Packet switching
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A 10 Mbps office link serves users who each need 1 Mbps while active, but are active only about 10% of the time. Why can packet switching serve far more than 10 users?

**A.** Packet switching makes the link faster
**B.** Users are rarely active at the same moment
**C.** Circuit switching cannot carry any data traffic
**D.** Packet switching compresses all traffic tenfold

**Answer:** B

**Explanation:** Circuit switching reserves 1 Mbps per user even when idle, so only 10 users fit. Packet switching shares the link on demand, and since few users are active together, many more can be served.

**Why the other options are wrong:**
- **A.** The link speed stays the same.
- **C.** Circuit switching works; it is just wasteful here.
- **D.** Packet switching does not compress data.

---
#### S-CN-17
- **Course:** Computer Networks
- **Topic:** Troubleshooting
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A user can ping 8.8.8.8 successfully but cannot open www.google.com in the browser. What is the most likely cause?

**A.** The network cable is unplugged
**B.** DNS resolution is failing
**C.** The network card is broken
**D.** The internet connection is down

**Answer:** B

**Explanation:** Reaching an IP address proves the cable, network card and internet link all work. Failing on a name points to DNS.

**Why the other options are wrong:**
- **A.** Ping to the internet would fail too.
- **C.** Ping would fail too.
- **D.** Ping to an internet address works.

---
#### S-CN-18
- **Course:** Computer Networks
- **Topic:** Network design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A university building has 120 PCs on the same switches. The finance office must be kept separate from the student labs without buying new switches. What is the best solution?

**A.** Create VLANs for each department
**B.** Give finance PCs static IP addresses
**C.** Replace the switches with hubs
**D.** Turn off DHCP across the building

**Answer:** A

**Explanation:** VLANs split one physical network into separate logical networks. Traffic between them must pass a router or firewall, where rules apply.

**Why the other options are wrong:**
- **B.** Static IPs do not separate traffic.
- **C.** Hubs share all traffic, which is worse.
- **D.** Turning off DHCP adds work without isolating anything.

---
#### S-CN-19
- **Course:** Computer Networks
- **Topic:** Subnetting
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** hard

**Question:** What is the broadcast address of the network 172.16.8.0/22?

**A.** 172.16.8.255
**B.** 172.16.11.255
**C.** 172.16.12.255
**D.** 172.16.15.255

**Answer:** B

**Explanation:** A /22 has a block size of 4 in the third number, so this network covers 172.16.8.0 to 172.16.11.255. The last address is the broadcast.

**Why the other options are wrong:**
- **A.** This treats it as a /24.
- **C.** 172.16.12.x is the start of the next block.
- **D.** This treats it as a /21.

---
#### S-CN-20
- **Course:** Computer Networks
- **Topic:** NAT
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A home router lets 15 devices with private addresses such as 192.168.1.x reach the internet through one public IP address. Which technology does this?

**A.** DNS
**B.** NAT
**C.** ARP
**D.** VLAN

**Answer:** B

**Explanation:** Network Address Translation rewrites private source addresses to the router's public address and tracks each connection using port numbers.

**Why the other options are wrong:**
- **A.** DNS resolves names.
- **C.** ARP maps IP addresses to MAC addresses on the local network.
- **D.** VLANs divide a LAN; they do not translate addresses.

---

## Course: Software Engineering

**Course code:** SE
**Free topic:** Black Box Testing: Equivalence Partitioning and Boundary Values
**Locked topics:** Software process models · Agile and Scrum · Requirements engineering · System modelling and UML · Architectural design · Design patterns · Test levels and strategies · Quality assurance · Software evolution and maintenance · Project management and estimation · Configuration management

### Sample Topic: Black Box Testing

**Why this matters:** Writing good test cases is an everyday industry skill, and NSCT asks you to judge whether a set of tests (sometimes written by AI) is good enough.

**Analogy: testing a lift's weight limit.** A lift is rated for 0 to 800 kg. You would not test it with 100, 200, 300 and 400 kg; those all behave the same. You would test **typical** loads once, and then the **edges**: 800 kg (should work) and 801 kg (should refuse). Bugs love edges.

#### Black box testing

You test **what** the system does using inputs and expected outputs, without looking at the code inside.

#### Equivalence partitioning

Split all possible inputs into groups (**partitions**) that the system should treat the same way. Test **one value from each** partition.

**Example:** an admissions portal accepts applicants aged **17 to 25** (inclusive, whole numbers).

| Partition | Range | Valid? | One test value |
|---|---|---|---|
| P1 | below 17 | Invalid | 12 |
| P2 | 17 to 25 | Valid | 21 |
| P3 | above 25 | Invalid | 30 |

Three partitions give three test cases.

#### Boundary value analysis

Errors often happen at the edges, for example writing `age > 17` instead of `age >= 17`. Test **just below, on, and just above** each boundary.

For 17 to 25: test **16, 17, 25, 26**.

#### Putting both together

A strong test set covers each partition **and** each boundary: 12, 16, 17, 21, 25, 26, 30.

#### Test levels (quick reference)

| Level | Tests | Who |
|---|---|---|
| Unit | One function or class | Developer |
| Integration | Modules working together | Developers |
| System | The whole system against requirements | QA team |
| Acceptance | Does it meet the client's needs | Client or users |

#### Quick check

- [ ] I can list the partitions for a numeric range.
- [ ] I can list boundary test values.
- [ ] I can spot a test set that misses invalid inputs or boundaries.

### Practice Questions

#### S-SE-01
- **Course:** Software Engineering
- **Topic:** Boundary value analysis
- **Level:** Apply
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** A marks entry field accepts whole numbers from 0 to 100 inclusive. Which set of values is the boundary value test set?

**A.** 0, 50, 100
**B.** -1, 0, 100, 101
**C.** 1, 99
**D.** -50, 50, 150

**Answer:** B

**Explanation:** Boundary testing checks just below, on, and just above each edge: -1 and 0 at the lower edge, 100 and 101 at the upper edge.

**Why the other options are wrong:**
- **A.** This misses the invalid values just outside the range.
- **C.** These are inside the range and miss both exact edges.
- **D.** These are partition samples, far from the edges.

---

#### S-SE-02
- **Course:** Software Engineering
- **Topic:** Equivalence partitioning
- **Level:** Understand
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** A scholarship form accepts whole number ages from 17 to 25 inclusive. Using equivalence partitioning, how many partitions (valid and invalid) does the age input have?

**A.** 1
**B.** 2
**C.** 4
**D.** 3

**Answer:** D

**Explanation:** Below 17 (invalid), 17 to 25 (valid), and above 25 (invalid). That makes three partitions.

**Why the other options are wrong:**
- **A.** This counts only the valid range.
- **B.** Values below and above the range are two separate invalid groups.
- **C.** There is no fourth group for whole number ages.

---

#### S-SE-03
- **Course:** Software Engineering
- **Topic:** Test adequacy
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** process, testing and tooling
- **Difficulty:** medium

**Question:** An AI assistant wrote unit tests for isEligible(age), which should accept ages 17 to 25. The tests use ages 18, 20, 22 and 24, and all pass. What is the best judgement?

**A.** Not enough: boundaries and invalid ages are missing
**B.** Enough, because all four tests pass on this build
**C.** Enough, because four tests cover the full range
**D.** Not enough: more ages between 18 and 24 are needed

**Answer:** A

**Explanation:** All four values are from the same valid partition. There are no tests at 16, 17, 25 or 26, and no invalid ages, so a bug like age > 17 would go unnoticed.

**Why the other options are wrong:**
- **B.** Passing tests only show the cases that were tested.
- **C.** The tests cover one partition, not the full range of behaviour.
- **D.** More values from the same partition add nothing new.

---

#### S-SE-04
- **Course:** Software Engineering
- **Topic:** Agile and Scrum
- **Level:** Understand
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** In Scrum, who decides the priority order of items in the product backlog?

**A.** The Scrum Master
**B.** The development team
**C.** The Product Owner
**D.** The client's IT head

**Answer:** C

**Explanation:** The Product Owner owns the backlog and orders it by value to the business and users.

**Why the other options are wrong:**
- **A.** The Scrum Master coaches the team and removes blockers.
- **B.** The team decides how to build the work, not its business priority.
- **D.** Outside stakeholders give input through the Product Owner.

---
#### S-SE-05
- **Course:** Software Engineering
- **Topic:** Process models
- **Level:** Understand
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** What is the correct order of the main phases in the Waterfall model?

**A.** Design, requirements, testing, implementation, maintenance
**B.** Requirements, implementation, design, testing, maintenance
**C.** Requirements, design, implementation, testing, maintenance
**D.** Implementation, testing, requirements, design, maintenance

**Answer:** C

**Explanation:** Waterfall moves step by step: understand what is needed, design it, build it, test it, then maintain it.

**Why the other options are wrong:**
- **A.** You cannot design before knowing the requirements.
- **B.** Design comes before writing code.
- **D.** Coding comes after requirements and design.

---
#### S-SE-06
- **Course:** Software Engineering
- **Topic:** Requirements
- **Level:** Understand
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** "Students can download their admit card as a PDF from the dashboard." What type of requirement is this?

**A.** Non functional requirement
**B.** Quality attribute
**C.** Hardware constraint
**D.** Functional requirement

**Answer:** D

**Explanation:** It describes a specific feature, something the system does. That makes it a functional requirement.

**Why the other options are wrong:**
- **A.** Non functional requirements describe qualities such as speed or security.
- **B.** Quality attributes are non functional.
- **C.** Nothing here is about hardware.

---
#### S-SE-07
- **Course:** Software Engineering
- **Topic:** User stories
- **Level:** Apply
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** Which of these is a well formed user story?

**A.** The system shall hash passwords using bcrypt with cost factor 12
**B.** Password reset feature: high priority
**C.** Build a password reset page by Friday
**D.** As a student, I want to reset my password so I can log in again

**Answer:** D

**Explanation:** A user story follows the pattern "As a [role], I want [goal] so that [benefit]". It focuses on user value, not technical detail.

**Why the other options are wrong:**
- **A.** This is a technical requirement, not a user story.
- **B.** This is a backlog label with no user or benefit.
- **C.** This is a task with a deadline.

---
#### S-SE-08
- **Course:** Software Engineering
- **Topic:** UML class diagrams
- **Level:** Apply
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** In an e-commerce system, an Order contains OrderItems, and OrderItems cannot exist without their Order. Which UML relationship should connect them?

**A.** Composition (filled diamond)
**B.** Aggregation (hollow diamond)
**C.** Generalisation (hollow triangle)
**D.** Dependency (dashed arrow)

**Answer:** A

**Explanation:** Composition is a strong "part of" relationship: when the Order is deleted, its items go with it.

**Why the other options are wrong:**
- **B.** Aggregation is for parts that can exist on their own.
- **C.** Generalisation means inheritance; an item is not a kind of order.
- **D.** Dependency is a weak, temporary use relationship.

---
#### S-SE-09
- **Course:** Software Engineering
- **Topic:** Use case modelling
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** In a use case diagram for an online fee payment system, how should the external payment gateway be shown?

**A.** As a use case
**B.** As a class
**C.** As an actor
**D.** As a system boundary

**Answer:** C

**Explanation:** Actors are anything outside the system that interacts with it, including other systems such as a payment gateway.

**Why the other options are wrong:**
- **A.** Use cases are goals the system achieves, not outside parties.
- **B.** Classes belong in class diagrams.
- **D.** The boundary is drawn around our own system.

---
#### S-SE-10
- **Course:** Software Engineering
- **Topic:** Testing metrics
- **Level:** Apply
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** medium

**Question:** A function contains three separate if statements, with no loops and no else if chains. What is its cyclomatic complexity?

**A.** 3
**B.** 6
**C.** 4
**D.** 8

**Answer:** C

**Explanation:** Cyclomatic complexity = number of decisions + 1 = 3 + 1 = 4. This is the minimum number of test paths for basis path testing.

**Why the other options are wrong:**
- **A.** This forgets the +1.
- **B.** This counts each decision twice.
- **D.** 8 is the number of possible path combinations, not the cyclomatic complexity.

---
#### S-SE-11
- **Course:** Software Engineering
- **Topic:** Project estimation
- **Level:** Apply
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** A Scrum team completes about 30 story points per two week sprint. 180 points remain in the backlog. Roughly how long will they take?

**A.** 6 weeks
**B.** 9 weeks
**C.** 18 weeks
**D.** 12 weeks

**Answer:** D

**Explanation:** 180 ÷ 30 = 6 sprints. 6 sprints × 2 weeks = 12 weeks.

**Why the other options are wrong:**
- **A.** This counts sprints as one week each.
- **B.** This does not follow from the numbers.
- **C.** This assumes three weeks per sprint.

---
#### S-SE-12
- **Course:** Software Engineering
- **Topic:** Test levels
- **Level:** Understand
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** The login module and the profile module each pass their own tests. Now the team tests whether login correctly passes the user ID to profile. What level of testing is this?

**A.** Unit testing
**B.** Acceptance testing
**C.** Integration testing
**D.** Performance load testing

**Answer:** C

**Explanation:** Integration testing checks that modules work correctly together and pass data between them.

**Why the other options are wrong:**
- **A.** Unit tests check one module on its own.
- **B.** Acceptance tests check whether the client's needs are met.
- **D.** Load testing checks performance under heavy use.

---
#### S-SE-13
- **Course:** Software Engineering
- **Topic:** Regression testing
- **Level:** Analyze
- **GA:** GA3
- **Competency:** process, testing and tooling
- **Difficulty:** medium

**Question:** After a developer fixes a bug in fee calculation, the receipt printing feature, which used to work, starts failing. Which practice would have caught this before release?

**A.** Regression testing
**B.** Usability testing
**C.** Alpha testing
**D.** Exploratory design reviews

**Answer:** A

**Explanation:** Regression testing re-runs existing tests after a change to make sure nothing that worked before has broken. Automating it in CI makes this cheap.

**Why the other options are wrong:**
- **B.** Usability testing checks ease of use, not broken features.
- **C.** Alpha testing is early internal testing of a new release, not a recheck after changes.
- **D.** Design reviews do not run the existing features.

---
#### S-SE-14
- **Course:** Software Engineering
- **Topic:** Design patterns
- **Level:** Understand
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** easy

**Question:** An application must have exactly one shared configuration manager object, used everywhere. Which design pattern fits?

**A.** Observer
**B.** Adapter
**C.** Factory Method
**D.** Singleton

**Answer:** D

**Explanation:** Singleton makes sure a class has only one instance and provides one global access point to it.

**Why the other options are wrong:**
- **A.** Observer notifies many objects of changes.
- **B.** Adapter converts one interface into another.
- **C.** Factory Method creates objects without naming their exact class.

---
#### S-SE-15
- **Course:** Software Engineering
- **Topic:** Design patterns
- **Level:** Apply
- **GA:** GA2
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** When exam results are published, the SMS service, the email service and the student dashboard must all update automatically, and more channels will be added later. Which design pattern fits best?

**A.** Singleton
**B.** Observer
**C.** Decorator
**D.** Builder

**Answer:** B

**Explanation:** In Observer, subscribers register with a subject and are notified when it changes. New channels just subscribe, without changing the publisher.

**Why the other options are wrong:**
- **A.** Singleton controls how many instances exist, not notifications.
- **C.** Decorator adds behaviour to an object by wrapping it.
- **D.** Builder constructs complex objects step by step.

---
#### S-SE-16
- **Course:** Software Engineering
- **Topic:** Design patterns
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A new HR app must use an old payroll system whose methods have different names and parameters, and the payroll code cannot be changed. What is the best approach?

**A.** Rewrite the payroll system from scratch
**B.** Write an Adapter that wraps the old interface
**C.** Copy and paste payroll code into the new HR app
**D.** Ask users to enter payroll data twice

**Answer:** B

**Explanation:** An Adapter converts the old interface into the one the new app expects. The legacy system is reused without being touched.

**Why the other options are wrong:**
- **A.** A rewrite is costly and risky when a wrapper solves the problem.
- **C.** Copied code becomes a second copy to maintain.
- **D.** Double entry causes errors and wastes time.

---
#### S-SE-17
- **Course:** Software Engineering
- **Topic:** Design quality
- **Level:** Analyze
- **GA:** GA3
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** One class in a school system sends emails, builds PDF reports, writes to the database and validates fee forms. What is the main design problem?

**A.** Low cohesion: one class has too many unrelated jobs
**B.** High cohesion: the class is too focused on one task
**C.** Low coupling: the class depends on too few classes
**D.** The class has too few methods for its size

**Answer:** A

**Explanation:** Cohesion measures how closely a class's responsibilities belong together. Unrelated jobs mean low cohesion, which makes the class hard to change and test. Split it into focused classes.

**Why the other options are wrong:**
- **B.** High cohesion is good, and this class is not focused.
- **C.** Low coupling is desirable.
- **D.** The number of methods is not the real problem.

---
#### S-SE-18
- **Course:** Software Engineering
- **Topic:** Architecture
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A three person startup needs a working MVP of its tutoring marketplace in two months. Which architecture is the most sensible start?

**A.** Twenty microservices, each with its own database
**B.** A modular monolith with clear internal modules
**C.** A serverless function for every single feature
**D.** No architecture, all code in one big file

**Answer:** B

**Explanation:** A modular monolith is quick to build and deploy for a small team, and its clean module boundaries let parts be split out later if needed.

**Why the other options are wrong:**
- **A.** Microservices add heavy operational work a team of three cannot support.
- **C.** Splitting everything into separate functions adds deployment and debugging complexity.
- **D.** One unstructured file becomes unmaintainable very fast.

---
#### S-SE-19
- **Course:** Software Engineering
- **Topic:** Configuration management
- **Level:** Understand
- **GA:** GA2
- **Competency:** process, testing and tooling
- **Difficulty:** easy

**Question:** Two developers change the same line of the same file on different branches. When the second one merges, what does git report?

**A.** A merge conflict
**B.** A syntax error
**C.** A detached HEAD
**D.** A fast forward merge

**Answer:** A

**Explanation:** git cannot decide which change to keep, so it marks a conflict for a person to resolve.

**Why the other options are wrong:**
- **B.** git does not check code syntax.
- **C.** Detached HEAD means checking out a commit instead of a branch.
- **D.** A fast forward is possible only when the branches have not split apart.

---
#### S-SE-20
- **Course:** Software Engineering
- **Topic:** Quality assurance
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** process, testing and tooling
- **Difficulty:** medium

**Question:** To meet a deadline, a team plans to merge a large AI generated payment module straight into the main branch, with no review and no tests. What is the best response?

**A.** Merge it, since AI generated code is already tested
**B.** Require code review and automated tests first
**C.** Merge it now and review later if users complain
**D.** Ask the AI tool whether its own code is correct

**Answer:** B

**Explanation:** AI tools can produce plausible code with subtle bugs or security holes. Payment code especially needs human review and automated tests before release.

**Why the other options are wrong:**
- **A.** Generated code is not tested unless someone tests it.
- **C.** Payment bugs can cost real money before anyone complains.
- **D.** The tool cannot reliably check itself.

---

## Course: Operating Systems

**Course code:** OS
**Free topic:** Deadlocks
**Locked topics:** OS basics and system calls · Processes and states · Threads · CPU scheduling · Synchronisation and semaphores · Memory management and paging · Virtual memory and page replacement · File systems · Disk scheduling · Protection and virtual machines

### Sample Topic: Deadlocks

**Why this matters:** Deadlocks freeze real systems: payment services, databases, booking apps. NSCT asks you to spot one in code, name the cause, and choose a strategy.

**Analogy: the narrow bridge.** Two cars meet in the middle of a one lane bridge. Each holds half the bridge and waits for the other to reverse. Neither moves, forever. That is a **deadlock**.

#### The four conditions (all four must hold)

| Condition | Meaning | Bridge |
|---|---|---|
| Mutual exclusion | A resource is used by one at a time | One lane only |
| Hold and wait | Holding one resource while waiting for another | Each car holds its half |
| No preemption | Resources cannot be taken away by force | Nobody can lift a car off |
| Circular wait | A waits for B, and B waits for A | Each waits for the other |

**Break any one condition and deadlock cannot happen.**

#### Spotting it in code

```cpp
std::mutex a, b;
void t1() { a.lock(); b.lock(); /* work */ b.unlock(); a.unlock(); }
void t2() { b.lock(); a.lock(); /* work */ a.unlock(); b.unlock(); }
```

If t1 takes `a` while t2 takes `b`, each waits forever for the other.
**Fix:** every thread locks in the **same global order** (always `a` before `b`). This breaks circular wait.

#### Four ways to handle deadlock

| Strategy | Idea | When it fits |
|---|---|---|
| Prevention | Design so one condition can never hold, for example a fixed lock order | Systems with a known set of locks |
| Avoidance | Grant a request only if the system stays in a safe state (**Banker's algorithm**) | Maximum needs known in advance; costly at scale |
| Detection and recovery | Let it happen, detect cycles, then roll back or kill one victim | Databases, where rollback is cheap |
| Ignore it | Assume it is rare; restart if it happens | Some resources in general purpose OSes |

#### Banker's algorithm in one example

12 drives in total. Currently held: 5 + 2 + 2 = 9, so **available = 3**.

| Process | Max need | Holding | Still needs |
|---|---|---|---|
| P0 | 10 | 5 | 5 |
| P1 | 4 | 2 | 2 |
| P2 | 9 | 2 | 7 |

1. Available 3: only P1 (needs 2 more) can finish. It takes 2, finishes, and returns all 4 it now holds: 3 minus 2 plus 4 = **5** available.
2. Available 5: P0 (needs 5 more) can finish and returns all 10: 5 minus 5 plus 10 = **10** available.
3. Available 10: P2 (needs 7 more) can finish.

**Safe sequence: P1, P0, P2.**

**Shortcut:** when a process finishes, available simply goes up by what it was **holding before it asked** (3 + 2 = 5, then 5 + 5 = 10).

#### Common traps

1. **Unlock order** does not cause deadlock; **lock order** does.
2. Deadlock needs **all four** conditions together.
3. "Starvation" is waiting a very long time; "deadlock" is waiting forever in a cycle.

#### Quick check

- [ ] I can name the four conditions and which one lock ordering breaks.
- [ ] I can spot opposite lock orders in code.
- [ ] I can run the Banker's safety check on a small table.

### Practice Questions

#### S-OS-01
- **Course:** Operating Systems
- **Topic:** Deadlock conditions
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** medium

**Question:** In a mobile wallet, transfer threads lock two accounts. The team makes every thread always lock the account with the smaller account number first. Which deadlock condition does this rule remove?

**A.** Mutual exclusion
**B.** Hold and wait
**C.** No preemption
**D.** Circular wait

**Answer:** D

**Explanation:** If everyone takes locks in the same fixed order, a waiting cycle can never form, so circular wait is broken.

**Why the other options are wrong:**
- **A.** Each account is still locked by one thread at a time.
- **B.** Threads still hold the first lock while waiting for the second.
- **C.** Locks still cannot be taken away by force.

---

#### S-OS-02
- **Course:** Operating Systems
- **Topic:** Deadlock in code
- **Level:** Analyze
- **GA:** GA3
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** t1 and t2 run at the same time in a ride booking service. Occasionally the service freezes forever. Why?

```cpp
std::mutex a, b;
void t1() {
    a.lock(); b.lock();
    // update ride and driver
    b.unlock(); a.unlock();
}
void t2() {
    b.lock(); a.lock();
    // update driver and ride
    a.unlock(); b.unlock();
}
```

**A.** Mutexes cannot be locked inside ordinary functions
**B.** The unlock order must match the lock order
**C.** Each may hold one lock and wait on the other
**D.** Two threads are too many for one CPU

**Answer:** C

**Explanation:** If t1 takes a while t2 takes b, t1 waits for b and t2 waits for a. Neither continues. Locking a then b in both functions fixes it.

**Why the other options are wrong:**
- **A.** Mutexes are normally used inside functions.
- **B.** Unlock order does not cause deadlock; lock order does.
- **D.** One CPU can run many threads by switching between them.

---

#### S-OS-03
- **Course:** Operating Systems
- **Topic:** Banker's algorithm
- **Level:** Analyze
- **GA:** GA3
- **Competency:** concurrency and synchronisation
- **Difficulty:** hard

**Question:** A system has 12 drives. P0 holds 5 (max 10), P1 holds 2 (max 4) and P2 holds 2 (max 9). Which is a safe sequence?

**A.** P1, P0, P2
**B.** P0, P1, P2
**C.** P2, P1, P0
**D.** No safe sequence exists

**Answer:** A

**Explanation:** Available = 12 minus 9 = 3. P1 needs 2, so it finishes and frees its drives (available 5). P0 needs 5, finishes (available 10). P2 needs 7, finishes.

**Why the other options are wrong:**
- **B.** P0 still needs 5, but only 3 are available at the start.
- **C.** P2 still needs 7, but only 3 are available at the start.
- **D.** A safe sequence exists if you start with P1.

---

#### S-OS-04
- **Course:** Operating Systems
- **Topic:** System calls
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A student's Python script calls open() to read a marks file stored on disk. What actually happens when this line runs?

**A.** The program reads disk blocks directly in user mode
**B.** The OS performs the read through a system call in kernel mode
**C.** The compiler embeds the whole file into the program beforehand
**D.** The CPU cache fetches the file without any OS involvement

**Answer:** B

**Explanation:** Normal programs cannot touch hardware. They ask the OS through a system call, the CPU switches to kernel mode, and the OS reads the disk on the program's behalf. Like asking a waiter instead of walking into the kitchen.

**Why the other options are wrong:**
- **A.** User mode programs are not allowed to access the disk directly.
- **C.** The file is read at run time, not built into the program.
- **D.** The cache only holds data the OS has already loaded; it does not replace the OS.

---
#### S-OS-05
- **Course:** Operating Systems
- **Topic:** Process states
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A food delivery app's process has sent a payment request and is now waiting for the reply from the bank's server. In which state is this process?

**A.** Running
**B.** Ready
**C.** Waiting
**D.** Terminated

**Answer:** C

**Explanation:** The process is waiting for something other than the CPU (a network reply), so it is in the Waiting (Blocked) state. It moves to Ready only when the reply arrives.

**Why the other options are wrong:**
- **A.** It is not using the CPU while it waits for the network.
- **B.** Ready means only the CPU is missing. Here the network reply is missing.
- **D.** The process has not finished; it still needs the reply.

---
#### S-OS-06
- **Course:** Operating Systems
- **Topic:** Threads
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** easy

**Question:** A university admissions portal runs as one process with several threads, one per incoming request. What do these threads share with each other?

**A.** One single shared stack
**B.** One single program counter
**C.** Global data and open files
**D.** The same register values

**Answer:** C

**Explanation:** Threads in one process are like cooks in one kitchen: they share the fridge and shelves (code, global data, heap, open files) but each has its own hands and current step (stack, registers, program counter).

**Why the other options are wrong:**
- **A.** Each thread has a private stack for its own function calls.
- **B.** Each thread runs its own instructions, so each needs its own program counter.
- **D.** Each thread keeps its own register values, saved on a switch.

---
#### S-OS-07
- **Course:** Operating Systems
- **Topic:** Paging and fragmentation
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A system uses 4 KB pages. A process needs exactly 9 KB of memory. How much memory is wasted inside the last page allocated to it?

**A.** 0 KB
**B.** 1 KB
**C.** 4 KB
**D.** 3 KB

**Answer:** D

**Explanation:** 9 KB needs 3 pages (3 × 4 = 12 KB). 12 minus 9 = 3 KB is wasted inside the last page. This is internal fragmentation.

**Why the other options are wrong:**
- **A.** Pages are fixed size, so a 9 KB process cannot fill pages exactly.
- **B.** 1 KB is 9 mod 4, which is the used part of the last page, not the waste.
- **C.** A whole page is not wasted; 1 KB of the last page is in use.

---
#### S-OS-08
- **Course:** Operating Systems
- **Topic:** Semaphores
- **Level:** Understand
- **GA:** GA2
- **Competency:** concurrency and synchronisation
- **Difficulty:** easy

**Question:** A parking plaza with 50 spaces shows a counter at the gate. A car may enter only if the counter is above zero, and entering lowers it by one; leaving raises it by one. Which OS tool works most like this counter?

**A.** A page table
**B.** A counting semaphore
**C.** An interrupt vector table
**D.** A single mutex lock

**Answer:** B

**Explanation:** A counting semaphore starts at the number of identical resources. wait() lowers it and blocks at zero; signal() raises it. That is exactly the parking counter.

**Why the other options are wrong:**
- **A.** A page table maps pages to frames; it does not count free resources.
- **C.** An interrupt vector tells the CPU which handler to run for each interrupt.
- **D.** A mutex allows only one holder, like a single space, not 50.

---
#### S-OS-09
- **Course:** Operating Systems
- **Topic:** CPU scheduling: Round Robin
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Round Robin with a quantum of 4 ms is used. P1 (10 ms), P2 (4 ms) and P3 (6 ms) all arrive at time 0 in that order. At what time does P3 finish?

**A.** 18 ms
**B.** 12 ms
**C.** 14 ms
**D.** 20 ms

**Answer:** A

**Explanation:** Timeline: P1 0 to 4, P2 4 to 8 (done), P3 8 to 12, P1 12 to 16, P3 16 to 18 (done), P1 18 to 20. P3 finishes at 18 ms.

**Why the other options are wrong:**
- **B.** At 12, P3 has run only 4 of its 6 ms.
- **C.** After 12, P1 runs before P3 gets its second turn.
- **D.** 20 ms is when P1 finishes, the last job.

---
#### S-OS-10
- **Course:** Operating Systems
- **Topic:** Address translation
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Page size is 1 KB (1024 bytes). The page table shows that page 2 is stored in frame 5. What is the physical address for logical address 2500?

**A.** 5120
**B.** 2952
**C.** 7620
**D.** 5572

**Answer:** D

**Explanation:** Page = 2500 ÷ 1024 = 2, offset = 2500 minus 2048 = 452. Physical = 5 × 1024 + 452 = 5572.

**Why the other options are wrong:**
- **A.** 5120 is only the start of frame 5; you forgot to add the offset.
- **B.** Do not add the offset to the logical address; add it to the frame start.
- **C.** Recheck: frame start is 5 × 1024 = 5120, then add 452.

---
#### S-OS-11
- **Course:** Operating Systems
- **Topic:** Page replacement: FIFO
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A system has 3 frames, all empty at the start, and uses FIFO page replacement. How many page faults occur for the reference string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5?

**A.** 7
**B.** 9
**C.** 10
**D.** 12

**Answer:** B

**Explanation:** Faults on 1, 2, 3, 4, 1, 2, 5, then hits on 1 and 2, faults on 3 and 4, hit on 5. Total 9.

**Why the other options are wrong:**
- **A.** 7 is too few; trace each reference and mark faults carefully.
- **C.** 10 is the FIFO count for the same string with 4 frames (Belady's anomaly).
- **D.** Not every reference is a fault; 1, 2 and 5 are hits once.

---
#### S-OS-12
- **Course:** Operating Systems
- **Topic:** Page replacement: LRU
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** With 3 frames, initially empty, and LRU page replacement, how many page faults occur for the reference string 7, 0, 1, 2, 0, 3, 0, 4?

**A.** 5
**B.** 7
**C.** 6
**D.** 8

**Answer:** C

**Explanation:** 7, 0, 1 fault. 2 faults (replaces 7). 0 hits. 3 faults (replaces 1, the least recently used). 0 hits. 4 faults (replaces 2). Total 6.

**Why the other options are wrong:**
- **A.** Count the first three references as faults too; frames start empty.
- **B.** The second 0 is also a hit, not a fault.
- **D.** 8 would mean every reference faults; 0 is hit twice.

---
#### S-OS-13
- **Course:** Operating Systems
- **Topic:** Race conditions
- **Level:** Apply
- **GA:** GA5
- **Competency:** code reading and debugging
- **Difficulty:** medium

**Question:** Two threads call withdraw(800) on the same Wallet object at the same time. Sometimes the balance becomes negative. Which change fixes this bug?

```java
class Wallet {
    private int balance = 1000;
    public void withdraw(int amount) {
        if (balance >= amount) {
            balance = balance - amount;
        }
    }
}
```

**A.** Declare withdraw as synchronized
**B.** Declare balance as final
**C.** Replace the if with a while
**D.** Run each thread on its own separate core

**Answer:** A

**Explanation:** Both threads can pass the check before either subtracts. Making withdraw synchronized lets only one thread run the check and the update at a time, so the critical section is protected.

**Why the other options are wrong:**
- **B.** A final field cannot be changed at all, so the code would not compile.
- **C.** A loop does not stop two threads from entering together.
- **D.** Separate cores make the race more likely, not less.

---
#### S-OS-14
- **Course:** Operating Systems
- **Topic:** Disk scheduling
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** The disk head is at cylinder 50. Pending requests are 82, 170, 43, 140, 24, 16 and 190. Using SSTF (shortest seek time first), what is the total head movement?

**A.** 182 cylinders
**B.** 642 cylinders
**C.** 240 cylinders
**D.** 208 cylinders

**Answer:** D

**Explanation:** Order: 43, 24, 16, 82, 140, 170, 190. Movement = 7 + 19 + 8 + 66 + 58 + 30 + 20 = 208.

**Why the other options are wrong:**
- **A.** Recheck the jump from 16 to 82; it is 66 cylinders.
- **B.** 642 is the FCFS total, serving requests in arrival order.
- **C.** Add each step again: 7, 19, 8, 66, 58, 30, 20.

---
#### S-OS-15
- **Course:** Operating Systems
- **Topic:** Context switch overhead
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A chat server uses Round Robin with a 1 ms quantum. Each context switch takes 0.5 ms. Roughly what share of CPU time is lost to switching?

**A.** About 5%
**B.** About 33%
**C.** About 50%
**D.** About 67%

**Answer:** B

**Explanation:** Each cycle is 1 ms of work plus 0.5 ms of switching. Lost share = 0.5 ÷ 1.5 = about 33%. The quantum is too small.

**Why the other options are wrong:**
- **A.** 0.5 ms is a large part of each 1.5 ms cycle, far more than 5%.
- **C.** 50% is switch time ÷ quantum; divide by the whole cycle instead.
- **D.** 67% is the useful share, not the lost share.

---
#### S-OS-16
- **Course:** Operating Systems
- **Topic:** TLB and effective access time
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A memory access takes 100 ns. The TLB hit ratio is 80% and TLB lookup time is negligible. On a miss, one extra memory access reads the page table. What is the effective memory access time?

**A.** 120 ns
**B.** 100 ns
**C.** 180 ns
**D.** 200 ns

**Answer:** A

**Explanation:** Hit: 100 ns. Miss: 100 + 100 = 200 ns. EAT = 0.8 × 100 + 0.2 × 200 = 80 + 40 = 120 ns.

**Why the other options are wrong:**
- **B.** 100 ns ignores the 20% of accesses that miss the TLB.
- **C.** You may have swapped the hit and miss ratios.
- **D.** 200 ns is the cost of a miss only.

---
#### S-OS-17
- **Course:** Operating Systems
- **Topic:** Scheduler selection
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A bank's ATM switch handles many short customer transactions all day and a few long batch reports. Customers need fast responses, but batch reports must still finish each night. Which scheduling approach fits best?

**A.** Plain FCFS for every job
**B.** Non-preemptive SJF without aging
**C.** Multilevel feedback queue with aging
**D.** Strict priority with customers on top

**Answer:** C

**Explanation:** A multilevel feedback queue serves short interactive jobs quickly, and aging slowly raises waiting batch jobs so they never starve. It meets both needs.

**Why the other options are wrong:**
- **A.** FCFS causes the convoy effect when a batch job arrives first.
- **B.** Without aging, long batch reports may starve all day.
- **D.** Strict priority can starve the batch reports completely.

---
#### S-OS-18
- **Course:** Operating Systems
- **Topic:** Deadlock handling strategy
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** An online exam portal's database uses many row locks. Deadlocks are rare, and rolling back and retrying one transaction is cheap and safe. Which deadlock strategy is most practical?

**A.** Run the Banker's algorithm on every lock
**B.** Make each transaction take all locks first
**C.** Ignore it and reboot the server on a hang
**D.** Detect cycles and roll back one victim

**Answer:** D

**Explanation:** When deadlocks are rare and rollback is cheap, letting them happen and resolving them by detection is the efficient choice. This is what real databases do.

**Why the other options are wrong:**
- **A.** Banker's needs maximum needs in advance and is too slow for thousands of locks.
- **B.** Locking everything up front kills concurrency and needs all locks known early.
- **C.** Rebooting would interrupt every student's exam, not just one transaction.

---
#### S-OS-19
- **Course:** Operating Systems
- **Topic:** Page replacement choice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A team proposes the Optimal (OPT) page replacement algorithm for their production server because it gives the fewest page faults. What is the best response?

**A.** Adopt it, since it is the standard in Linux
**B.** OPT needs the future, so use an LRU approximation
**C.** Use FIFO instead, since it always beats LRU in practice
**D.** Use random replacement, since it equals OPT

**Answer:** B

**Explanation:** OPT removes the page used furthest in the future, which no real system can know. It is only a benchmark. Real systems approximate LRU, for example with the clock algorithm.

**Why the other options are wrong:**
- **A.** No real OS can implement OPT; it is only a benchmark.
- **C.** FIFO does not always beat LRU and suffers Belady's anomaly.
- **D.** Random replacement usually causes more faults than OPT.

---
#### S-OS-20
- **Course:** Operating Systems
- **Topic:** Process versus thread design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** software and system design
- **Difficulty:** medium

**Question:** A telemedicine kiosk app shows several patient tabs. A crash in one tab must never close the other tabs. How should each tab be run?

**A.** As a separate process, accepting more memory use
**B.** As a thread, since shared memory contains crashes
**C.** All tabs in one thread, so no races can occur
**D.** As threads with larger stacks to prevent crashes

**Answer:** A

**Explanation:** Separate processes have separate address spaces, so one crashing tab cannot bring down the rest. The cost is more memory, which is acceptable for safety.

**Why the other options are wrong:**
- **B.** Shared memory spreads damage; one thread crashing usually kills the process.
- **C.** One thread means one crash kills every tab.
- **D.** Bigger stacks do not stop crashes from other bugs.

---

## Course: Analysis of Algorithms

**Course code:** AOA
**Free topic:** Greedy Algorithms versus Dynamic Programming
**Locked topics:** Asymptotic notation · Recurrence relations · Brute force · Divide and conquer · Sorting analysis · Search trees and heaps · Hashing analysis · Graph algorithms and shortest paths · Minimum spanning trees · String matching · Complexity classes

### Sample Topic: Greedy versus Dynamic Programming

**Why this matters:** Choosing the right strategy decides whether your solution is correct and fast. NSCT asks when greedy works, when it fails, and when you need dynamic programming.

**Analogy: making change at a shop.** A shopkeeper giving Rs 180 in change takes the biggest note that fits (100), then the next (50), then (20), then (10). Always grabbing the biggest piece now is a **greedy** strategy. With Pakistani notes, it always gives the fewest notes. But with strange coin systems, greedy can fail.

#### Greedy algorithms

Make the choice that looks best **right now** and never go back.

- **Works when** a locally best choice is always part of a best overall solution.
- **Classic greedy successes:** activity selection (earliest finish first), fractional knapsack, Huffman coding, Dijkstra's shortest path, Prim's and Kruskal's minimum spanning tree.

#### When greedy fails

Coins {1, 3, 4}, make 6:
- Greedy: 4 + 1 + 1 = **3 coins**
- Best: 3 + 3 = **2 coins**

#### Dynamic programming (DP)

Solve each smaller subproblem **once**, store the answer, and build up to the full problem.

DP works when a problem has:
1. **Optimal substructure:** the best solution is built from best solutions of subproblems.
2. **Overlapping subproblems:** the same subproblems appear again and again.

**Example: Fibonacci.**

```python
def fib(n, memo={}):
    if n <= 1:
        return n
    if n not in memo:
        memo[n] = fib(n - 1) + fib(n - 2)
    return memo[n]
```

- Plain recursion recomputes the same values: **O(2ⁿ)** time.
- With memoisation, each value is computed once: **O(n)** time.

#### 0 and 1 knapsack versus fractional knapsack

| Problem | Items can be split? | Correct approach |
|---|---|---|
| Fractional knapsack | Yes | Greedy by value per kg |
| 0 and 1 knapsack | No, take whole or leave it | Dynamic programming over capacity |

#### Quick check

- [ ] I can show a case where greedy coin change fails.
- [ ] I can name the two properties DP needs.
- [ ] I know which knapsack version needs DP.

### Practice Questions

#### S-AOA-01
- **Course:** Analysis of Algorithms
- **Topic:** Greedy algorithms
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Coins of value 1, 3 and 4 are available in unlimited numbers. A greedy algorithm always takes the largest coin that fits. How many coins does it use to make 6?

**A.** 2
**B.** 3
**C.** 4
**D.** 6

**Answer:** B

**Explanation:** Greedy picks 4, leaving 2, then 1 and 1. That is 3 coins. The best answer (3 + 3) uses only 2, which shows greedy is not optimal here.

**Why the other options are wrong:**
- **A.** 2 is the optimal answer, but greedy does not find it.
- **C.** Greedy uses 4, 1 and 1, which is three coins, not four.
- **D.** Six 1 coins is what you get by always taking the smallest coin.

---

#### S-AOA-02
- **Course:** Analysis of Algorithms
- **Topic:** Dynamic programming
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Plain recursive Fibonacci recomputes the same values many times. What are its time complexities before and after adding memoisation?

**A.** O(2ⁿ) before, O(n) after
**B.** O(n) before, O(1) after
**C.** O(n²) before, O(n) after
**D.** O(n log n) before, O(log n) after

**Answer:** A

**Explanation:** Without memoisation, each call branches into two, giving exponential growth. With memoisation, each value from 0 to n is computed once, so the time is linear.

**Why the other options are wrong:**
- **B.** Plain recursion is far worse than linear, and memoised Fibonacci still needs n steps.
- **C.** The plain version grows exponentially, not quadratically.
- **D.** Neither version is logarithmic or n log n.

---

#### S-AOA-03
- **Course:** Analysis of Algorithms
- **Topic:** Choosing a strategy
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A courier truck can carry 100 kg. Each parcel has a weight and a delivery fee, and parcels cannot be split. The company wants the maximum total fee. Which approach guarantees the best answer?

**A.** Greedy, always taking the highest fee first
**B.** Greedy, taking the best fee per kg first
**C.** Dynamic programming over truck capacity
**D.** Taking the lightest parcels first

**Answer:** C

**Explanation:** This is the 0 and 1 knapsack problem: each parcel is taken whole or left. Greedy choices can miss the best combination; dynamic programming checks combinations efficiently and guarantees the optimum.

**Why the other options are wrong:**
- **A.** One very heavy, high fee parcel can block a better combination.
- **B.** Fee per kg is optimal only when parcels can be split.
- **D.** Light parcels may carry very low fees.

---

#### S-AOA-04
- **Course:** Analysis of Algorithms
- **Topic:** Asymptotic growth
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** Which of these grows fastest as n becomes large?

**A.** n log n
**B.** n³
**C.** n²
**D.** 2ⁿ

**Answer:** D

**Explanation:** Exponential growth beats every polynomial. At n = 40, n³ is 64,000, while 2ⁿ is over 10¹².

**Why the other options are wrong:**
- **A.** n log n grows only a little faster than n.
- **B.** n³ is polynomial, and exponential growth overtakes it.
- **C.** n² grows more slowly than n³.

---
#### S-AOA-05
- **Course:** Analysis of Algorithms
- **Topic:** Recurrences
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Merge sort splits the list into two halves, sorts each, and merges them in linear time: T(n) = 2T(n/2) + n. What is its running time?

**A.** Θ(n)
**B.** Θ(log n)
**C.** Θ(n² log n)
**D.** Θ(n log n)

**Answer:** D

**Explanation:** There are log n levels of splitting, and each level does about n work in merging, giving n log n.

**Why the other options are wrong:**
- **A.** This ignores the log n levels.
- **B.** Every level must touch all n items.
- **C.** Splitting in half avoids quadratic work.

---
#### S-AOA-06
- **Course:** Analysis of Algorithms
- **Topic:** Recurrences
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** easy

**Question:** Binary search follows the recurrence T(n) = T(n/2) + 1. What is its running time?

**A.** Θ(log n)
**B.** Θ(n)
**C.** Θ(n log n)
**D.** Θ(1)

**Answer:** A

**Explanation:** Each step halves the problem and does constant work, so there are about log₂ n steps.

**Why the other options are wrong:**
- **B.** Binary search does not look at every item.
- **C.** There is only one subproblem per level.
- **D.** The number of steps grows with n.

---
#### S-AOA-07
- **Course:** Analysis of Algorithms
- **Topic:** Master theorem
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** Using the master theorem, solve T(n) = 4T(n/2) + n.

**A.** Θ(n log n)
**B.** Θ(n)
**C.** Θ(n² log n)
**D.** Θ(n²)

**Answer:** D

**Explanation:** a = 4 and b = 2, so n^(log₂4) = n². The extra work, n, is smaller than n², so the recursion dominates: Θ(n²).

**Why the other options are wrong:**
- **A.** This would be the answer for 2T(n/2) + n.
- **B.** There are 4 subproblems, which adds up to more than linear.
- **C.** The log factor appears only when f(n) equals n².

---
#### S-AOA-08
- **Course:** Analysis of Algorithms
- **Topic:** Asymptotic notation
- **Level:** Understand
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** An algorithm takes f(n) = 3n² + 5n + 20 steps. What is its tightest asymptotic bound?

**A.** Θ(n²)
**B.** Θ(n)
**C.** Θ(n³)
**D.** Θ(3n² + 5n)

**Answer:** A

**Explanation:** For large n, the n² term dominates, and constant factors are dropped. Θ(n²) is both an upper and a lower bound.

**Why the other options are wrong:**
- **B.** The n² term grows faster than n.
- **C.** n³ is a valid upper bound but not a tight one.
- **D.** Θ notation drops constants and lower order terms.

---
#### S-AOA-09
- **Course:** Analysis of Algorithms
- **Topic:** Counting steps
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** What is the value of count when n = 10?

```python
count = 0
for i in range(n):
    for j in range(i):
        count += 1
```

**A.** 55
**B.** 10
**C.** 100
**D.** 45

**Answer:** D

**Explanation:** The inner loop runs 0, 1, 2 and so on up to 9 times. The total is 0 + 1 + ... + 9 = 45, which is n(n − 1) ÷ 2.

**Why the other options are wrong:**
- **A.** 55 adds up to 10, but i stops at 9.
- **B.** 10 counts only the outer loop.
- **C.** 100 assumes the inner loop always runs n times.

---
#### S-AOA-10
- **Course:** Analysis of Algorithms
- **Topic:** Minimum spanning trees
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A fibre company must connect towns A, B, C and D with cables. The costs are A–B 1, B–C 2, A–C 3, C–D 4 and B–D 5. What is the total cost of the minimum spanning tree?

**A.** 8
**B.** 10
**C.** 7
**D.** 15

**Answer:** C

**Explanation:** Kruskal's algorithm takes the cheapest edges that do not form a cycle: A–B (1), B–C (2), skips A–C (it would form a cycle), then C–D (4). Total 7.

**Why the other options are wrong:**
- **A.** This swaps C–D for B–D: 1 + 2 + 5.
- **B.** This includes A–C, which forms a cycle.
- **D.** This adds every edge.

---
#### S-AOA-11
- **Course:** Analysis of Algorithms
- **Topic:** Shortest paths
- **Level:** Apply
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** Edge costs are S→A 4, S→B 1, B→A 2, A→T 1 and B→T 6. What is the shortest path cost from S to T?

**A.** 4
**B.** 5
**C.** 7
**D.** 6

**Answer:** A

**Explanation:** S→B→A→T = 1 + 2 + 1 = 4. The other routes are S→A→T = 5 and S→B→T = 7.

**Why the other options are wrong:**
- **B.** That is the direct S→A→T path, which is not the cheapest.
- **C.** That is S→B→T.
- **D.** No path costs 6.

---
#### S-AOA-12
- **Course:** Analysis of Algorithms
- **Topic:** Dynamic programming
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** hard

**Question:** What is the length of the longest common subsequence of "ABCB" and "BDCAB"?

**A.** 2
**B.** 4
**C.** 5
**D.** 3

**Answer:** D

**Explanation:** "BCB" appears in order in both strings, so the length is 3. No common subsequence of length 4 exists: all of "ABCB" would need A, B, C, B in order inside "BDCAB", and no C follows the A.

**Why the other options are wrong:**
- **A.** Longer common subsequences exist, such as "BCB".
- **B.** A length of 4 would need all of ABCB in order in the second string.
- **C.** The first string has only 4 characters.

---
#### S-AOA-13
- **Course:** Analysis of Algorithms
- **Topic:** Dynamic programming
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A 0 and 1 knapsack DP uses a table with one row per item and one column per unit of capacity. There are 20 items and the capacity is 1,000 kg. About how many cells does it fill?

**A.** 1,020
**B.** 20,000
**C.** 2²⁰
**D.** 1,000²

**Answer:** B

**Explanation:** The table is n × W = 20 × 1,000 = 20,000 cells, so the time is O(nW).

**Why the other options are wrong:**
- **A.** This adds the numbers instead of multiplying them.
- **C.** 2²⁰ is the brute force count of item combinations.
- **D.** The table size does not depend on capacity squared.

---
#### S-AOA-14
- **Course:** Analysis of Algorithms
- **Topic:** Greedy algorithms
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A hall can host one event at a time. The requests are (1 to 4), (3 to 5), (0 to 6), (5 to 7), (8 to 9) and (5 to 9). Using the greedy rule "pick the event that finishes earliest", how many events can be scheduled?

**A.** 2
**B.** 4
**C.** 3
**D.** 5

**Answer:** C

**Explanation:** Pick (1 to 4), then the earliest finishing event starting at 4 or later, (5 to 7), then (8 to 9). That makes 3 events, which is optimal.

**Why the other options are wrong:**
- **A.** Greedy finds more than 2.
- **B.** No four of these events avoid overlapping each other.
- **D.** Too many of the events overlap for 5.

---
#### S-AOA-15
- **Course:** Analysis of Algorithms
- **Topic:** String matching
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A text has n characters and a pattern has m characters. What is the advantage of the KMP algorithm over naive string matching?

**A.** KMP needs no extra memory at all
**B.** KMP runs in O(n + m), not O(nm) worst case
**C.** KMP can only match patterns of length one
**D.** KMP sorts the text first to speed up search

**Answer:** B

**Explanation:** KMP preprocesses the pattern so it never re-reads text characters it has already matched, giving linear time.

**Why the other options are wrong:**
- **A.** KMP uses an O(m) prefix table.
- **C.** KMP works for any pattern length.
- **D.** Sorting would destroy the order of the text.

---
#### S-AOA-16
- **Course:** Analysis of Algorithms
- **Topic:** Complexity classes
- **Level:** Understand
- **GA:** GA2
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** If someone found a polynomial time algorithm for one NP complete problem, what would follow?

**A.** Only that one problem would become easy
**B.** Every problem in NP could be solved in polynomial time
**C.** All problems, including undecidable ones, would be solvable
**D.** Nothing, since NP complete problems are unrelated

**Answer:** B

**Explanation:** Every NP problem reduces to any NP complete problem in polynomial time, so solving one efficiently would prove P = NP.

**Why the other options are wrong:**
- **A.** NP complete problems are linked by reductions.
- **C.** Undecidable problems stay undecidable.
- **D.** The reductions are what connect them.

---
#### S-AOA-17
- **Course:** Analysis of Algorithms
- **Topic:** Choosing an algorithm
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A system must sort 10 million test scores, each a whole number from 0 to 999. Which algorithm is fastest here?

**A.** Merge sort, O(n log n)
**B.** Bubble sort, O(n²)
**C.** Counting sort, O(n + k)
**D.** Binary search, O(log n)

**Answer:** C

**Explanation:** With a small range (k = 1,000), counting sort just counts each value and runs in linear time, beating any comparison sort.

**Why the other options are wrong:**
- **A.** Merge sort works but does about 23 times more steps here.
- **B.** Bubble sort is far too slow for 10 million items.
- **D.** Binary search finds items; it does not sort.

---
#### S-AOA-18
- **Course:** Analysis of Algorithms
- **Topic:** Intractable problems
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** A courier company wants the exact shortest route visiting 60 delivery stops every morning. An AI assistant suggests checking every possible order. What is the best response?

**A.** Agree, since modern computers check orders instantly
**B.** Use a good heuristic, as exact search is infeasible
**C.** Use binary search to find the best order instead
**D.** Sort the stops by name and visit them in that order

**Answer:** B

**Explanation:** 60 stops have about 60! ≈ 10⁸¹ orders, far too many for any computer. This is the travelling salesman problem, so use a heuristic or approximation that gives a near best route quickly.

**Why the other options are wrong:**
- **A.** 10⁸¹ checks would take longer than the age of the universe.
- **C.** Binary search does not solve route ordering.
- **D.** Alphabetical order ignores distances.

---
#### S-AOA-19
- **Course:** Analysis of Algorithms
- **Topic:** Divide and conquer
- **Level:** Analyze
- **GA:** GA3
- **Competency:** algorithmic problem solving
- **Difficulty:** medium

**Question:** An algorithm splits a problem into 3 subproblems of size n/3 and combines the results in linear time: T(n) = 3T(n/3) + n. What is its running time?

**A.** Θ(n log n)
**B.** Θ(n)
**C.** Θ(n²)
**D.** Θ(n log² n)

**Answer:** A

**Explanation:** n^(log₃3) = n, the same as the combine cost. There are log₃ n levels with n work each, giving Θ(n log n).

**Why the other options are wrong:**
- **B.** Each level still costs n, and there are log n levels.
- **C.** The subproblem sizes shrink fast enough to avoid n².
- **D.** Each level costs n, not n log n, so there is only one log factor.

---
#### S-AOA-20
- **Course:** Analysis of Algorithms
- **Topic:** Space complexity
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** What is the space complexity of this function?

```python
def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)
```

**A.** O(1)
**B.** O(log n)
**C.** O(n)
**D.** O(n²)

**Answer:** C

**Explanation:** Each call waits for the next one, so n frames sit on the call stack at once. That is O(n) space. A loop version would need only O(1).

**Why the other options are wrong:**
- **A.** Recursive calls use stack space.
- **B.** The depth drops by 1 each time, not by half.
- **D.** Each frame is constant size, so the total is linear.

---

# END OF FILE

**Content summary:** 20 diagnostic questions (2 per core course) + 10 sample lessons + 200 practice questions (20 per core course) = **220 questions**, all tagged with level, GA, competency and difficulty. In each course's practice set, the answer key is spread evenly (5 each of A, B, C and D) and the correct option is never the longest one.

**Next content batches (paid tier):** full topic notes and question banks for all 10 core courses, then domain papers (CS, SE, AI, DS first), then 6 full mocks, then Part B practice scenarios.
