# NSCT Software Requirement Engineering: Complete Preparation Guide (BS SE Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Software Engineering). It follows the HEC NSCT 2027 course outline for Software Requirement Engineering.

## Course Map

| # | Topic |
|---|-------|
| 1 | Requirements engineering process and challenges |
| 2 | Stakeholders |
| 3 | Elicitation techniques |
| 4 | Functional and non-functional requirements |
| 5 | Requirements analysis, prioritisation and negotiation |
| 6 | Use cases and user stories |
| 7 | Requirements modelling with UML |
| 8 | Writing an SRS |
| 9 | Requirements validation and verification |
| 10 | Traceability and requirements change management |
| 11 | Requirements in agile projects |
| 12 | Master fact sheet |

---

# 1. Requirements Engineering Process and Challenges

## 1.1 What a Requirement Is
A **requirement** is a statement of what a system must do (a service) or a property or constraint it must have. IEEE 610: "a condition or capability needed by a user to solve a problem or achieve an objective".
- **Requirements engineering (RE):** the systematic process of discovering, documenting, analysing, validating and managing requirements.

## 1.2 Levels of Requirements
- **Business requirements:** high-level goals of the organisation (why the system is built).
- **User requirements:** what users need to do, in natural language and diagrams, for customers and managers.
- **System requirements:** detailed, precise descriptions of functions, services and constraints, for developers (the basis of a contract).
- **Domain requirements:** come from the application domain (e.g. banking regulations).

## 1.3 The RE Process
| Activity | Output |
|----------|--------|
| **Feasibility study** (technical, economic, operational, schedule, legal) | feasibility report: should we build it? |
| **Elicitation** (discovery) | raw requirements, stakeholder needs |
| **Analysis** (classification, conflict resolution, prioritisation, negotiation) | agreed, organised requirements and models |
| **Specification** (documentation) | Software Requirements Specification (SRS) |
| **Validation** | checked requirements, review report |
| **Management** (change control, traceability) | baselined requirements, traceability matrix |

Sommerville shows RE as a **spiral**: elicitation, specification and validation repeat at increasing levels of detail. RE is iterative, not a one-time phase.

## 1.4 Why RE Is Hard
- Stakeholders don't know what they want or can't express it; they use domain jargon.
- Different stakeholders have **conflicting** requirements.
- Requirements **change** (business, technology, regulation): **requirements volatility** and **scope creep**.
- **Tacit knowledge** that experts never say aloud.
- Political and organisational factors; poor communication.
- Studies (Standish CHAOS report) list incomplete requirements and changing requirements among the top causes of project failure. Fixing a requirements error after release can cost up to 100 times more than fixing it during RE.

---

# 2. Stakeholders

## 2.1 Who They Are
A **stakeholder** is anyone who has an interest in or is affected by the system: end users, customers/clients who pay, managers, domain experts, developers, testers, maintainers, regulators, the public, operators, marketing.

## 2.2 Identifying and Analysing Stakeholders
- **Stakeholder map / onion model:** system → operators → containing business → wider environment.
- **Power–interest grid:** high power/high interest → manage closely; high power/low interest → keep satisfied; low power/high interest → keep informed; low power/low interest → monitor.
- Record each stakeholder's role, goals, concerns and influence.
- **Personas:** fictional but realistic user profiles representing user groups.
- **Product champion:** a key user representative for each user class (Wiegers).

## 2.3 Viewpoints
Different stakeholder classes see the system differently: **interactor** viewpoints (users), **indirect** viewpoints (managers, regulators), **domain** viewpoints (standards). Viewpoint-oriented elicitation (e.g. VORD) collects and reconciles them.

---

# 3. Elicitation Techniques

## 3.1 Interviews
- **Closed (structured):** predefined questions. **Open (unstructured):** free discussion. **Semi-structured:** a mix.
- Good practice: prepare, use open-ended questions, listen actively, avoid leading questions, confirm understanding, record notes.
- Weakness: misses tacit knowledge and may be biased.

## 3.2 Workshops and Group Techniques
- **Requirements workshops / JAD (Joint Application Development):** facilitated sessions with users and developers to agree requirements quickly.
- **Brainstorming:** generate many ideas without criticism, then filter.
- **Focus groups:** guided discussion with representative users.

## 3.3 Observation and Ethnography
- **Observation / job shadowing:** watch users perform their actual work.
- **Ethnography:** the analyst immerses in the work environment to understand social and organisational factors and **tacit knowledge**. Reveals how work is really done, not how documents say it is done.
- **Contextual inquiry:** observe and interview users in their workplace.
- **Apprenticing:** the analyst learns to do the job.

## 3.4 Prototyping
- **Throwaway (rapid) prototype:** built quickly to clarify requirements, then discarded.
- **Evolutionary prototype:** refined into the final system.
- **Low-fidelity** (paper sketches, wireframes, storyboards) vs **high-fidelity** (interactive mock-ups: Figma).
- Great for UI requirements and when users are unsure.

## 3.5 Other Techniques
- **Questionnaires/surveys:** reach many people, quantitative; low depth.
- **Document analysis:** study existing forms, manuals, regulations, legacy systems.
- **Scenarios and storyboards:** concrete examples of use.
- **Reuse** of requirements from similar systems; **domain analysis**.
- **Creativity techniques:** mind mapping, role playing.

## 3.6 Choosing a Technique
Combine techniques. Example: interviews for goals, observation for tacit work practices, prototypes for UI, questionnaires for large user populations, document analysis for regulations.

---

# 4. Functional and Non-Functional Requirements

## 4.1 Functional Requirements (FRs)
Describe what the system **should do**: services, inputs, outputs, behaviour in specific situations.
- Example: "The system shall allow a registered student to download the fee voucher as a PDF."

## 4.2 Non-Functional Requirements (NFRs)
Describe **how well** the system does it or constraints on it (quality attributes). They often apply to the whole system and can be more critical than FRs (an unreliable system may be unusable).

**Sommerville's classification:**
- **Product requirements:** usability, efficiency (performance, space), dependability (reliability, availability), security.
- **Organisational requirements:** environmental, operational, development (language, process, standards).
- **External requirements:** regulatory, ethical, legislative (privacy, safety laws).

**FURPS+ (Grady, HP):** Functionality, Usability, Reliability, Performance, Supportability, plus constraints (design, implementation, interface, physical).

## 4.3 Making NFRs Measurable
Vague: "The system should be fast and user-friendly." Measurable:
| Property | Metric example |
|----------|----------------|
| Performance | 95% of searches return in under 2 seconds with 500 concurrent users |
| Reliability | MTTF ≥ 1000 hours; availability 99.9% |
| Usability | a new user completes registration in under 5 minutes after 1 hour of training |
| Security | passwords stored with salted hashing; lock account after 5 failed logins |
| Portability | runs on the latest two versions of Chrome, Firefox and Safari |
| Size | app download under 50 MB |

## 4.4 Constraints
Design and implementation constraints: must use Oracle DB, must run on Android 10+, must comply with GDPR, budget and deadline.

> **Exam tip:** "shall" statements describe mandatory requirements; "should" is desirable; "may" is optional. Use active voice and one requirement per statement.

---

# 5. Requirements Analysis, Prioritisation and Negotiation

## 5.1 Analysis Activities
- **Classify and organise** requirements into groups (features, subsystems).
- **Detect conflicts, overlaps and gaps:** e.g. security wants 3 login factors; usability wants one-click login.
- **Model** the system (context diagrams, use cases, data flow, class diagrams) to understand it.
- **Feasibility and risk** checks for each requirement.

## 5.2 Prioritisation Techniques
- **MoSCoW:** **M**ust have, **S**hould have, **C**ould have, **W**on't have (this time).
- **Kano model:** basic (must-be) needs, performance (linear satisfaction), **delighters/excitement** features, indifferent, reverse.
- **AHP (Analytic Hierarchy Process):** pairwise comparisons.
- **100-point (cumulative voting):** each stakeholder distributes 100 points.
- **Numerical assignment:** high/medium/low; **value vs cost (Wiegers)**: priority = value / (cost + risk).
- **Ranking**, **top-ten**, **planning game** (XP).

## 5.3 Negotiation
Reach agreement among stakeholders with conflicting goals: identify conflicts, discuss underlying interests (not positions), look for **win-win** solutions (Boehm's **WinWin** spiral model), compromise, escalate to decision makers if needed. Record decisions and their rationale.

## 5.4 Feasibility Analysis
Technical (can it be built with current technology?), economic (cost-benefit, ROI), operational (will users use it?), schedule, legal.

---

# 6. Use Cases and User Stories

## 6.1 Use Cases (Jacobson)
A **use case** describes a sequence of interactions between an **actor** and the system to achieve a goal of value to the actor.
- **Actor:** a role outside the system (person, external system, device). **Primary actor** initiates; **secondary actor** supports.
- **Use case template:** name, ID, primary actor, stakeholders and interests, **preconditions**, **postconditions (success guarantee)**, trigger, **main success scenario**, **alternative flows (extensions)**, exception flows, special requirements, frequency.

**Example: Withdraw Cash (ATM)**
- Precondition: the customer has a valid card.
- Main flow: 1. Customer inserts card. 2. System asks for PIN. 3. Customer enters PIN. 4. System validates. 5. Customer selects amount. 6. System checks balance and dispenses cash. 7. System returns card and prints receipt.
- Alternative 4a: invalid PIN → system asks again; after 3 failures it retains the card.
- Alternative 6a: insufficient balance → system shows message and returns to amount selection.

## 6.2 Use Case Relationships
- **«include»:** the base use case *always* uses the included behaviour (e.g. Withdraw Cash includes Authenticate). Arrow from base to included.
- **«extend»:** optional or conditional behaviour added at an **extension point** (e.g. Print Receipt extends Withdraw Cash). Arrow from extending to base.
- **Generalisation:** between actors (Admin is a kind of User) or between use cases.

## 6.3 User Stories
Format: **"As a ⟨role⟩, I want ⟨goal⟩ so that ⟨benefit⟩."**
- Example: "As a student, I want to download my fee voucher so that I can pay at the bank."
- **3 Cs (Ron Jeffries):** **Card** (written briefly), **Conversation** (details discussed), **Confirmation** (acceptance criteria).
- **INVEST:** Independent, Negotiable, Valuable, Estimable, Small, Testable.
- **Acceptance criteria** in Given–When–Then form: "Given I am logged in, when I click Download, then a PDF voucher is downloaded."
- **Epic:** a large story split into smaller stories. **Themes** group related stories.
- **Story mapping (Jeff Patton):** arrange stories along the user journey to plan releases.

## 6.4 Use Cases vs User Stories
Use cases are more detailed and structured (flows and exceptions); user stories are lightweight placeholders for conversation, used in agile backlogs.

---

# 7. Requirements Modelling with UML

## 7.1 Why Model
Models clarify understanding, reveal gaps and conflicts, and communicate with stakeholders and developers. Different models give different perspectives.

## 7.2 Models and UML Diagrams
| Perspective | Model / diagram | Shows |
|-------------|-----------------|-------|
| Context | **Context diagram**, system boundary | the system and external entities exchanging data |
| Interaction | **Use case diagram** | actors, use cases, relationships |
| Interaction | **Sequence diagram** | messages between objects over time (lifelines, activation bars) |
| Structural | **Class diagram / domain model** | classes, attributes, operations, associations, multiplicity, inheritance, aggregation, composition |
| Behavioural | **Activity diagram** | workflow: actions, decisions, forks/joins, swimlanes |
| Behavioural | **State machine diagram** | states and transitions of one object in response to events |
| Data | ER diagram, data flow diagram (DFD) | data entities and how data moves |

## 7.3 Domain Model (Analysis Class Diagram)
Identify classes from nouns in the requirements (noun phrase analysis), relationships from verbs.
- Multiplicity: 1, 0..1, *, 1..*.
- **Aggregation** (hollow diamond, whole–part, parts can exist alone) vs **composition** (filled diamond, parts die with the whole).

## 7.4 Other Modelling Approaches
- **Goal-oriented RE:** KAOS, i* (goals, softgoals, actors, dependencies).
- **Structured analysis:** DFDs (levels 0, 1, 2), data dictionary, process specifications.
- **Formal specification:** Z, VDM, B, OCL (Object Constraint Language) for precise constraints.
- **Model-driven engineering (MDE)** and BPMN for business processes.

---

# 8. Writing an SRS

## 8.1 Purpose
The **Software Requirements Specification** is the official statement of what the developers should implement. It is used by customers, managers, developers, testers and maintainers, and it can form part of a contract.

## 8.2 IEEE 830 / ISO/IEC/IEEE 29148 Structure
1. **Introduction:** purpose, scope, definitions/acronyms, references, overview.
2. **Overall description:** product perspective, product functions, user classes and characteristics, operating environment, design and implementation constraints, assumptions and dependencies.
3. **Specific requirements:** external interface requirements (user, hardware, software, communication interfaces), functional requirements (organised by feature, mode, user class or object), performance requirements, logical database requirements, design constraints, software system attributes (reliability, availability, security, maintainability, portability).
4. **Appendices** and **index**.

(IEEE 830 was superseded by **ISO/IEC/IEEE 29148**, which keeps a similar structure.)

## 8.3 Characteristics of a Good SRS (IEEE 830)
- **Correct:** every requirement is one the software must meet.
- **Unambiguous:** only one interpretation.
- **Complete:** all requirements, responses to all inputs, labels and references.
- **Consistent:** no conflicting requirements.
- **Ranked for importance and/or stability.**
- **Verifiable:** each requirement can be checked by a cost-effective process (test, inspection).
- **Modifiable:** easy to change (structured, no redundancy).
- **Traceable:** origin is clear and each requirement can be referenced forward.

## 8.4 Writing Good Requirements
- Use "shall", active voice, one requirement per statement, unique IDs (FR-01).
- Avoid ambiguous words: *user-friendly, fast, flexible, efficient, etc., and/or, TBD, as appropriate, minimise, maximise, support*.
- Specify **what**, not **how** (avoid design decisions unless they are constraints).
- Notations: natural language, structured natural language (templates), tables, decision tables, graphical models, mathematical specifications.

---

# 9. Requirements Validation and Verification

## 9.1 Validation vs Verification
- **Requirements validation:** do the documented requirements describe the system the customer really wants?
- **Requirements verification:** are the requirements well written: consistent, complete, unambiguous and conforming to standards?

## 9.2 Checks
Validity (real needs), **consistency**, **completeness**, **realism** (feasible with budget and technology), **verifiability** (testable), comprehensibility, traceability, adaptability.

## 9.3 Validation Techniques
- **Requirements reviews / inspections:** systematic manual analysis by a team of stakeholders using checklists.
- **Prototyping:** let users try an executable model.
- **Test-case generation:** writing tests for each requirement reveals untestable or ambiguous ones (acceptance test design).
- **Model validation:** check models for consistency (e.g. every use case has an actor).
- **Walkthroughs**, **formal verification** (model checking against a formal specification), **simulation**.
- **Automated consistency analysis** with requirements management tools.

---

# 10. Traceability and Requirements Change Management

## 10.1 Traceability
The ability to follow a requirement's life **backwards** to its source (stakeholder, business rule) and **forwards** to design, code and tests.
- **Backward-from / forward-to** traceability; **horizontal** (between requirements) and **vertical** (across artefacts).
- **Requirements Traceability Matrix (RTM):** rows = requirements, columns = design elements, code modules, test cases. Shows coverage and supports **impact analysis**.

| Req ID | Source | Design | Code | Test case |
|--------|--------|--------|------|-----------|
| FR-01 | Registrar | Voucher module | VoucherService | TC-01, TC-02 |

## 10.2 Requirements Management
- **Baseline:** an approved version of the requirements; changes after it go through formal control.
- Requirement **attributes:** ID, status (proposed, approved, implemented, verified, deleted), priority, owner, source, version, risk, effort.
- Tools: IBM DOORS, Jama Connect, Jira, Azure DevOps, ReqView.

## 10.3 Change Management Process
1. **Change request** submitted (what and why).
2. **Problem analysis** and change specification.
3. **Impact analysis** using traceability: cost, effort, schedule, affected artefacts, risk.
4. **Decision** by the **Change Control Board (CCB)**: approve, reject or defer.
5. **Implementation:** update the SRS, design, code and tests.
6. **Verification** and baseline update; notify stakeholders.

## 10.4 Volatility
- **Enduring requirements** (stable, from the core domain) vs **volatile requirements** (mutable, emergent, consequential, compatibility).
- Track volatility metrics (changes per month) and control **scope creep** (uncontrolled growth) and **gold plating** (developers adding unrequested features).

---

# 11. Requirements in Agile Projects

## 11.1 Agile RE Principles
- Requirements emerge and evolve; detailed specification is **just in time**.
- Continuous **customer collaboration**: an on-site customer (XP) or **Product Owner** (Scrum) represents stakeholders.
- Working software and frequent demos act as validation.
- Prefer conversation over documentation, but document enough (lean documentation).

## 11.2 Practices
- **Product backlog:** ordered list of user stories, epics, bugs and technical work; owned by the Product Owner.
- **Backlog refinement (grooming):** split, clarify and estimate stories; add acceptance criteria.
- **Definition of Ready** (story is clear enough to start) and **Definition of Done**.
- **Estimation:** story points, planning poker, T-shirt sizes.
- **Acceptance Test-Driven Development (ATDD)** and **BDD** with Gherkin: Given/When/Then scenarios become automated tests (Cucumber).
- **Sprint reviews** validate increments with stakeholders; **retrospectives** improve the process.
- **Story mapping** and **release planning**; **MVP (minimum viable product)**.

## 11.3 Challenges
NFRs are easily neglected (capture them as acceptance criteria, Definition of Done items or constraint stories), limited documentation for maintenance and regulated domains, dependence on an available and empowered Product Owner, and scaling across many teams (SAFe, LeSS).

## 11.4 Traditional vs Agile RE
| Traditional | Agile |
|-------------|-------|
| Big up-front SRS | evolving backlog of user stories |
| Formal change control board | Product Owner reprioritises each sprint |
| Validation by reviews before design | validation by working increments and demos |
| Contract-based | collaboration-based |

---

# 12. Master Fact Sheet

| Topic | Key point |
|-------|-----------|
| RE activities | feasibility, elicitation, analysis, specification, validation, management |
| Requirement levels | business, user, system, domain |
| FR vs NFR | what it does vs how well / constraints |
| NFR classes (Sommerville) | product, organisational, external |
| FURPS+ | functionality, usability, reliability, performance, supportability |
| Ethnography | reveals tacit knowledge and real work practice |
| Prototypes | throwaway vs evolutionary; low vs high fidelity |
| MoSCoW | Must, Should, Could, Won't |
| Kano | basic, performance, delighters |
| «include» | always used; base → included |
| «extend» | optional at extension point; extending → base |
| User story | As a… I want… so that… |
| 3 Cs | card, conversation, confirmation |
| INVEST | Independent, Negotiable, Valuable, Estimable, Small, Testable |
| SRS standard | IEEE 830 → ISO/IEC/IEEE 29148 |
| Good SRS | correct, unambiguous, complete, consistent, ranked, verifiable, modifiable, traceable |
| Validation | right requirements; verification: requirements written right |
| RTM | links requirements to source, design, code, tests |
| CCB | approves or rejects change requests after impact analysis |
| Scope creep vs gold plating | uncontrolled growth vs unrequested extras |
| Agile RE | backlog, Product Owner, refinement, acceptance criteria, BDD |
