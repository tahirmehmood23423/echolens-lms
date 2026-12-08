# NSCT Software Quality Engineering: Complete Preparation Guide (BS SE Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Software Engineering). It follows the HEC NSCT 2027 course outline for Software Quality Engineering.

## Course Map

| # | Topic |
|---|-------|
| 1 | Software quality concepts |
| 2 | Cost of quality |
| 3 | Quality models: McCall, Boehm and ISO/IEC 25010 |
| 4 | Quality standards and maturity models: ISO 9001 and CMMI |
| 5 | Software quality assurance planning |
| 6 | Reviews and inspections |
| 7 | Verification and validation |
| 8 | Testing levels and types |
| 9 | Black box testing techniques |
| 10 | White box testing techniques |
| 11 | Test planning, test cases and test automation |
| 12 | Defect management |
| 13 | Software metrics |
| 14 | Process improvement |
| 15 | Master fact sheet |

---

# 1. Software Quality Concepts

## 1.1 Definitions of Quality
- **IEEE:** the degree to which a system, component or process meets specified requirements and customer or user needs and expectations.
- **Crosby:** conformance to requirements. **Juran:** fitness for use. **Deming:** meeting customer needs through continuous improvement.
- **Garvin's five views:** transcendental (recognised, not defined), user-based (fitness for purpose), manufacturing-based (conformance to spec), product-based (measurable attributes), value-based (what the customer will pay).

## 1.2 Error, Fault, Failure
- **Error (mistake):** a human action that produces an incorrect result.
- **Fault (defect, bug):** the flaw in the code or document caused by the error.
- **Failure:** the observable deviation of the system from expected behaviour when a fault executes.
- Not every fault causes a failure (the code may never run).

## 1.3 Quality Assurance vs Quality Control vs Testing
| | Quality Assurance (QA) | Quality Control (QC) | Testing |
|--|--|--|--|
| Focus | the **process** | the **product** | executing the product |
| Goal | prevent defects | detect defects | find failures |
| Nature | proactive | reactive | part of QC |
| Examples | standards, audits, training, process definition | reviews, inspections, testing | unit, system tests |

## 1.4 Product vs Process Quality
Good processes tend to produce good products, but product quality must still be measured. **Total Quality Management (TQM)** involves everyone in continuous improvement and customer focus.

---

# 2. Cost of Quality

## 2.1 Components (Crosby / Feigenbaum)
**Cost of Quality = Cost of conformance + Cost of non-conformance**
- **Prevention costs (conformance):** training, process definition, planning, tools, standards.
- **Appraisal costs (conformance):** reviews, inspections, testing, audits, measuring.
- **Internal failure costs (non-conformance):** rework, re-testing, debugging *before* release.
- **External failure costs (non-conformance):** customer support, patches, warranty, lost reputation, legal costs *after* release.

## 2.2 Key Insight
The cost of fixing a defect rises sharply the later it is found. A requirements defect caught in production can cost 10 to 100 times more than if caught during requirements review. Hence: **invest in prevention and early appraisal** ("shift left").

**Example question:** Which is a prevention cost? → staff training on coding standards. Which is an external failure cost? → issuing a patch after customers report a crash.

---

# 3. Quality Models: McCall, Boehm and ISO/IEC 25010

## 3.1 McCall's Model (1977)
11 quality factors grouped into three perspectives:
- **Product operation:** correctness, reliability, efficiency, integrity, usability.
- **Product revision:** maintainability, flexibility, testability.
- **Product transition:** portability, reusability, interoperability.

## 3.2 Boehm's Model (1978)
Hierarchical: high-level uses (as-is utility, maintainability, portability) → intermediate characteristics (reliability, efficiency, human engineering, testability, understandability, modifiability) → primitive measurable characteristics.

## 3.3 ISO/IEC 9126 → ISO/IEC 25010 (SQuaRE)
ISO/IEC 25010 replaced ISO 9126. Its **product quality model** has **8 characteristics** (the 2023 revision renamed some, but the classic eight are examined):
| Characteristic | Sub-characteristics (examples) |
|----------------|-------------------------------|
| Functional suitability | completeness, correctness, appropriateness |
| Performance efficiency | time behaviour, resource utilisation, capacity |
| Compatibility | co-existence, interoperability |
| Usability | learnability, operability, user error protection, accessibility |
| Reliability | maturity, availability, fault tolerance, recoverability |
| Security | confidentiality, integrity, non-repudiation, accountability, authenticity |
| Maintainability | modularity, reusability, analysability, modifiability, testability |
| Portability | adaptability, installability, replaceability |

It also defines a **quality in use** model: effectiveness, efficiency, satisfaction, freedom from risk, context coverage.

> **Exam tip:** ISO 9126 had 6 characteristics (functionality, reliability, usability, efficiency, maintainability, portability). ISO 25010 added **security** and **compatibility** as separate characteristics.

---

# 4. Quality Standards and Maturity Models: ISO 9001 and CMMI

## 4.1 ISO 9001
- An international standard for a **Quality Management System (QMS)** for any organisation, not just software. Organisations are **certified** by external auditors.
- Principles: customer focus, leadership, engagement of people, **process approach**, improvement, evidence-based decision making, relationship management.
- Uses the **PDCA (Plan–Do–Check–Act)** cycle and risk-based thinking. Requires documented processes, internal audits, management review, corrective actions.
- **ISO/IEC 90003** gives guidance for applying ISO 9001 to software.

## 4.2 CMMI (Capability Maturity Model Integration)
Developed by the SEI (Carnegie Mellon), now by the CMMI Institute. Evolved from the SW-CMM.

**Five maturity levels (staged representation):**
| Level | Name | Characteristics |
|-------|------|-----------------|
| 1 | Initial | ad hoc, chaotic, success depends on heroes |
| 2 | Managed | basic project management: requirements management, planning, monitoring, configuration management, QA |
| 3 | Defined | organisation-wide standard processes, training, verification, validation, risk management |
| 4 | Quantitatively Managed | processes controlled using statistics and metrics |
| 5 | Optimising | continuous process improvement, causal analysis and innovation |

- **Continuous representation** uses **capability levels** (0–3) per process area.
- **SCAMPI** is the appraisal method.

## 4.3 Other Standards
- **IEEE 730:** Software Quality Assurance Plans. **IEEE 829 / ISO/IEC/IEEE 29119:** software test documentation and testing. **IEEE 1028:** reviews and audits. **IEEE 1012:** verification and validation.
- **ISO/IEC 15504 (SPICE)**, now ISO/IEC 330xx: process assessment.
- **Six Sigma:** reduce variation; target 3.4 defects per million opportunities; DMAIC cycle.

---

# 5. Software Quality Assurance Planning

## 5.1 SQA Activities
Define the process and standards, plan SQA, conduct reviews and audits, oversee testing, manage defects, measure quality, manage configuration and change, train staff, and report to management. An **independent SQA group** gives objectivity.

## 5.2 SQA Plan (IEEE 730) Contents
1. Purpose and scope
2. Reference documents
3. Management: organisation, tasks, roles and responsibilities
4. Documentation to be produced and reviewed (SRS, design, test plans, user manuals)
5. Standards, practices, conventions and metrics
6. Reviews and audits (which, when, by whom)
7. Testing
8. Problem reporting and corrective action
9. Tools, techniques and methodologies
10. Code control, media control, supplier control
11. Records collection, maintenance and retention
12. Training
13. Risk management

## 5.3 Quality Goals and Entry/Exit Criteria
Set measurable goals (e.g. defect density under 0.5 per KLOC at release, 80% branch coverage). Define **entry criteria** (when an activity may start) and **exit criteria** (when it is complete) for each phase.

---

# 6. Reviews and Inspections

## 6.1 Static Techniques
Reviews and static analysis examine work products **without executing** them. They can be applied to requirements, design, code, test plans and documents, and they find defects early when they are cheapest.

## 6.2 Types of Review (IEEE 1028)
| Type | Led by | Purpose | Formality |
|------|--------|---------|-----------|
| Informal review / desk check | anyone | quick feedback | lowest |
| Walkthrough | author | understanding, knowledge transfer, finding defects | low–medium |
| Technical review | trained moderator / technical lead | consensus on technical content | medium |
| **Inspection** | trained moderator (not the author) | find defects with checklists and metrics | highest |
| Management review / audit | management / independent auditors | progress, compliance | formal |

## 6.3 Fagan Inspection Process
1. **Planning:** moderator checks entry criteria, selects team, schedules.
2. **Overview (kick-off):** author explains the product.
3. **Preparation:** each inspector studies the material individually with checklists.
4. **Inspection meeting:** reader paraphrases; defects are logged (not fixed); recorder notes them.
5. **Rework:** author fixes defects.
6. **Follow-up:** moderator verifies fixes and exit criteria.

Roles: **moderator, author, reader, recorder (scribe), inspector**.

## 6.4 Static Analysis
Tools (SonarQube, PMD, FindBugs/SpotBugs, ESLint, Coverity) detect coding-standard violations, unreachable code, null dereferences, security vulnerabilities, complexity and duplication.

---

# 7. Verification and Validation

## 7.1 Definitions (Boehm)
- **Verification:** "Are we building the product **right**?" Does each work product conform to its specification? Mostly static: reviews, inspections, walkthroughs, static analysis.
- **Validation:** "Are we building the **right** product?" Does the final product meet the user's real needs? Mostly dynamic: testing, acceptance tests, prototypes, beta testing.

## 7.2 The V-Model
Each development phase on the left has a matching test level on the right:
| Development phase | Test level |
|-------------------|-----------|
| Requirements analysis | Acceptance testing |
| System design | System testing |
| Architectural (high-level) design | Integration testing |
| Module (detailed) design | Unit testing |
| Coding | (bottom of the V) |

Test planning starts early: acceptance tests are designed during requirements.

## 7.3 Independent V&V (IV&V)
Performed by an organisation independent of the developers (technical, managerial and financial independence). Used in safety-critical systems (aviation, medical, space). Standard: **IEEE 1012**.

## 7.4 Formal Methods
Mathematical specification (Z, VDM, B) and verification (model checking, theorem proving) for high-assurance software.

---

# 8. Testing Levels and Types

## 8.1 Testing Principles (ISTQB)
1. Testing shows the presence of defects, not their absence.
2. Exhaustive testing is impossible.
3. Early testing saves time and money.
4. Defects cluster together (Pareto: about 80% of defects in 20% of modules).
5. Beware the pesticide paradox (repeating the same tests stops finding new bugs).
6. Testing is context dependent.
7. Absence-of-errors fallacy (bug-free but unusable software is still a failure).

## 8.2 Testing Levels
- **Unit (component) testing:** individual modules, by developers, with stubs and drivers.
- **Integration testing:** interfaces between modules: big bang, **top-down** (stubs replace lower modules), **bottom-up** (drivers replace higher modules), sandwich.
- **System testing:** the complete system against the SRS (functional and non-functional).
- **Acceptance testing:** by users/customers: **UAT**, **alpha** (at the developer's site), **beta** (at customer sites), contract and regulatory acceptance.

## 8.3 Testing Types
- **Functional** testing: what the system does.
- **Non-functional:** performance, **load** (expected load), **stress** (beyond limits), volume, scalability, **security**, **usability**, compatibility, reliability, recovery, installation.
- **Regression testing:** re-run tests after changes to make sure nothing broke.
- **Smoke testing:** quick check that the build's main functions work. **Sanity testing:** narrow check of a specific fix.
- **Exploratory testing:** simultaneous learning, test design and execution. **Ad hoc testing:** informal.
- **Static vs dynamic** testing; **manual vs automated**.

---

# 9. Black Box Testing Techniques

Black box (specification-based) testing designs tests from requirements without looking at the code.

## 9.1 Equivalence Class Partitioning (ECP)
Divide inputs into classes that the program should treat the same; test one value from each.
- **Example:** age valid 18–60. Classes: < 18 (invalid), 18–60 (valid), > 60 (invalid) → 3 tests, e.g. 10, 35, 70.

## 9.2 Boundary Value Analysis (BVA)
Errors cluster at edges. Test at and around each boundary.
- For 18–60: 17, 18, 19, 59, 60, 61 (or the 2-value form: 17, 18, 60, 61).
- Normal BVA for n variables tests 4n + 1 cases; robust BVA 6n + 1.

## 9.3 Decision Table Testing
List conditions and actions; each column (rule) is a combination of conditions. n binary conditions give up to **2ⁿ** rules. Good for business rules (discount if member AND order > 5000).

## 9.4 State Transition Testing
Model states, events and transitions; design tests to cover all states, all transitions and invalid transitions (e.g. ATM: idle → card inserted → PIN entered → locked after 3 wrong PINs).

## 9.5 Use Case Testing
Test the main success scenario and each alternative and exception flow.

## 9.6 Other Techniques
**Cause-effect graphing**, **pairwise (all-pairs) testing** to cover combinations of parameter values efficiently, error guessing, and random/fuzz testing.

---

# 10. White Box Testing Techniques

White box (structure-based, glass box) testing designs tests from the code.

## 10.1 Coverage Criteria
- **Statement coverage:** every statement executed at least once.
- **Branch (decision) coverage:** every decision takes both true and false outcomes. Branch coverage subsumes statement coverage.
- **Condition coverage:** each atomic condition takes true and false.
- **Condition/decision**, **MC/DC (modified condition/decision coverage):** each condition independently affects the decision; required in avionics (DO-178C level A).
- **Path coverage:** every path (often infeasible with loops).
- **Loop testing:** skip the loop, one pass, two passes, typical, max − 1, max, max + 1.

**Example:**
```
if (a > 0 && b > 0) x = 1;
```
Statement coverage needs 1 test (a = 1, b = 1). Branch coverage needs 2 (add a = 0, b = 1).

## 10.2 Basis Path Testing (McCabe)
**Cyclomatic complexity V(G) = E − N + 2P** (edges, nodes, connected components), or **predicates + 1**, or number of regions in the flow graph. V(G) gives the number of **independent paths** and the minimum test cases for basis path coverage.
- **Example:** a flow graph with 9 edges and 7 nodes → V(G) = 9 − 7 + 2 = **4**.

## 10.3 Data Flow Testing
Track **definitions** and **uses** of variables (def-use pairs); find anomalies such as using a variable before it is defined.

## 10.4 Mutation Testing
Make small changes (**mutants**) to the code; good tests should **kill** them. Mutation score = killed mutants / total non-equivalent mutants. Measures test suite strength.

## 10.5 Grey Box Testing
Combines black box testing with partial knowledge of internals (e.g. database schemas).

---

# 11. Test Planning, Test Cases and Test Automation

## 11.1 Test Plan (IEEE 829 / ISO 29119)
Test plan identifier, introduction, **test items**, **features to be tested**, features not to be tested, **approach**, **pass/fail criteria**, suspension and resumption criteria, test deliverables, testing tasks, environment, responsibilities, staffing and training, **schedule**, **risks and contingencies**, approvals.

## 11.2 Test Case Design
A test case has: ID, title, preconditions, test data, steps, **expected result**, actual result, status (pass/fail), priority.
- **Test scenario:** a high-level thing to test. **Test suite:** a group of test cases. **Test script:** automated steps.
- **Traceability matrix:** maps requirements to test cases to make sure every requirement is tested.

## 11.3 Test Process
Planning and control → analysis and design → implementation and execution → evaluating exit criteria and reporting → test closure.

## 11.4 Test Automation
- Automate repetitive, stable, high-value tests: regression, smoke, data-driven, performance.
- Do not automate one-off or rapidly changing UI tests early, or exploratory and usability testing.
- Tools: **Selenium**, Cypress, Playwright (web UI); **JUnit, TestNG, pytest** (unit); **JMeter**, LoadRunner, Gatling (performance); Postman/REST Assured (API); Appium (mobile); Cucumber (BDD).
- Frameworks: linear, modular, **data-driven**, **keyword-driven**, hybrid; **Page Object Model** for UI tests.
- Integrate automated tests into the **CI pipeline**.
- ROI: automation costs more up front but pays back over many regression cycles.

---

# 12. Defect Management

## 12.1 Defect Life Cycle
**New → Assigned → Open → Fixed → Retest → Verified → Closed**, with branches to **Rejected** (not a bug), **Duplicate**, **Deferred** (fix later) and **Reopened** (fix failed).

## 12.2 Defect Report Fields
ID, summary, description, steps to reproduce, expected vs actual result, environment, **severity**, **priority**, attachments (screenshots, logs), reporter, assignee, status.

## 12.3 Severity vs Priority
- **Severity:** the technical impact on the system (critical, major, minor, trivial). Set by testers.
- **Priority:** how soon it must be fixed (high, medium, low). Set by product owners/managers.
- **High severity, low priority:** crash in a rarely used admin report. **Low severity, high priority:** company logo misspelt on the home page.

## 12.4 Tools and Analysis
Jira, Bugzilla, Redmine, Azure DevOps. **Root cause analysis** (5 Whys, fishbone/Ishikawa diagram), **Pareto analysis**, **orthogonal defect classification (ODC)**, defect prevention meetings.

---

# 13. Software Metrics

## 13.1 Kinds of Metrics
- **Product metrics:** size, complexity, defects, reliability.
- **Process metrics:** defect removal efficiency, effort, cycle time.
- **Project metrics:** cost, schedule, productivity, staffing.
- **Direct** (LOC, defects counted) vs **indirect/derived** (defect density, productivity).

## 13.2 Size and Complexity
- **LOC / KLOC:** simple but language dependent.
- **Function points (Albrecht):** count external inputs, outputs, inquiries, internal logical files, external interface files; weight them; adjust by 14 general system characteristics. FP = UFP × (0.65 + 0.01 × ΣFᵢ).
- **Cyclomatic complexity**, **Halstead metrics** (operators/operands: volume, difficulty, effort).
- **OO metrics (CK suite):** WMC, DIT (depth of inheritance), NOC (number of children), CBO (coupling), RFC, LCOM (lack of cohesion).

## 13.3 Quality Metrics
- **Defect density** = defects / KLOC (or per function point).
- **Defect Removal Efficiency (DRE)** = E / (E + D), where E = defects found before release and D = defects found after. **Example:** 90 before, 10 after → DRE = 90 / 100 = **90%**.
- **Test coverage** = items exercised / total items.
- **Reliability:** MTTF, MTBF = MTTF + MTTR, **availability** = MTTF / (MTTF + MTTR), failure rate λ, ROCOF.
- **Customer metrics:** customer-reported problems, satisfaction scores.

## 13.4 Goal-Question-Metric (GQM)
Basili's approach: define a **goal**, derive **questions** that tell whether the goal is met, then choose **metrics** that answer the questions. Avoid collecting metrics without purpose.

---

# 14. Process Improvement

## 14.1 Improvement Cycles
- **PDCA (Deming/Shewhart):** Plan, Do, Check, Act.
- **IDEAL model (SEI):** Initiating, Diagnosing, Establishing, Acting, Learning.
- **Six Sigma DMAIC:** Define, Measure, Analyse, Improve, Control.
- **Quality Improvement Paradigm (QIP)** and the **Experience Factory** (Basili).

## 14.2 Process Assessment Frameworks
CMMI (maturity levels 1–5), ISO/IEC 15504 / 330xx (SPICE), ISO 9001, **TMMi** (Test Maturity Model integration) and **TPI Next** for test process improvement.

## 14.3 Personal and Team Processes
- **PSP (Personal Software Process)** and **TSP (Team Software Process)** by Watts Humphrey: track time, size and defects to improve individual estimation and quality.
- **Agile improvement:** retrospectives, Kaizen (continuous small improvements), Lean (eliminate waste), DevOps feedback loops.

## 14.4 Root Causes and Prevention
Use defect data to find recurring root causes and change the process (training, checklists, better reviews) so the same defect type does not reappear: **causal analysis and resolution** (CMMI level 5).

---

# 15. Master Fact Sheet

| Topic | Key point |
|-------|-----------|
| Error → fault → failure | mistake → defect in code → observable wrong behaviour |
| QA vs QC | process/prevention vs product/detection |
| Cost of quality | prevention + appraisal + internal failure + external failure |
| McCall | operation, revision, transition (11 factors) |
| ISO 25010 | 8 characteristics incl. security and compatibility |
| ISO 9001 | QMS certification, PDCA, process approach |
| CMMI levels | Initial, Managed, Defined, Quantitatively Managed, Optimising |
| IEEE 730 | SQA plan |
| IEEE 829 / 29119 | test documentation |
| Verification | building the product right |
| Validation | building the right product |
| Inspection roles | moderator, author, reader, recorder, inspector |
| V-model | requirements ↔ acceptance; design ↔ system/integration; module ↔ unit |
| ECP / BVA | one value per class / test edges |
| Decision table | 2ⁿ rules for n conditions |
| Cyclomatic complexity | E − N + 2P = predicates + 1 |
| Branch ⊃ statement coverage | branch coverage subsumes statement coverage |
| DRE | E / (E + D) |
| Defect density | defects / KLOC |
| Availability | MTTF / (MTTF + MTTR) |
| Severity vs priority | impact vs urgency |
| GQM | goal → question → metric |
