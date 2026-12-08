# NSCT System Analysis: Complete Preparation Guide (BS ISY Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Information Systems). It follows the HEC NSCT 2027 course outline for System Analysis.

## Course Map

| # | Topic |
|---|-------|
| 1 | Information systems and the systems analyst |
| 2 | The SDLC |
| 3 | Development methodologies |
| 4 | Project initiation and feasibility analysis |
| 5 | Requirements elicitation |
| 6 | Process modelling with DFDs |
| 7 | Data modelling with ERDs |
| 8 | Object-oriented analysis with UML |
| 9 | System proposal and documentation |
| 10 | Introduction to design |
| 11 | Implementation and maintenance considerations |
| 12 | Master fact sheet |

---

# 1. Information Systems and the Systems Analyst

## 1.1 Basic Concepts
- **Data:** raw facts. **Information:** processed, meaningful data. **Knowledge:** understanding gained from information.
- **System:** interrelated components working together towards a goal, with **inputs, processes, outputs, feedback**, a **boundary** and an **environment**. Open vs closed systems.
- **Information system (IS):** people, procedures, data, software, hardware and networks that collect, process, store and distribute information to support operations and decision making.

## 1.2 Types of Information Systems
| System | Users | Purpose |
|--------|-------|---------|
| **TPS** (transaction processing) | operational staff | record daily transactions (sales, payroll) |
| **MIS** (management information) | middle managers | routine summary reports |
| **DSS** (decision support) | managers/analysts | what-if analysis for semi-structured decisions |
| **ESS/EIS** (executive support) | senior executives | strategic dashboards |
| **KMS**, **ERP**, **CRM**, **SCM** | various | knowledge, enterprise-wide integration, customers, supply chains |
| **Office automation**, **expert systems** | | |

## 1.3 The Systems Analyst
- A **systems analyst** studies business problems and needs and designs information systems to solve them, acting as a bridge between users, management and programmers.
- Skills: technical, **analytical** (systems thinking), business, **interpersonal and communication**, management, ethics.
- Roles: business analyst, systems analyst, infrastructure analyst, change management analyst, project manager.
- **Stakeholders:** system owners (sponsors), system users (internal and external), system designers, system builders, vendors.

---

# 2. The SDLC

## 2.1 Phases
| Phase | Key activities | Main deliverable |
|-------|----------------|------------------|
| **Planning** | identify opportunity, system request, feasibility analysis, project plan | system request, feasibility study, project plan |
| **Analysis** | understand the as-is system, gather requirements, model processes and data | **requirements definition**, models, **system proposal** |
| **Design** | architecture, interface, database, program design | **system specification** |
| **Implementation** | construction (coding and testing), installation/conversion, training, documentation | installed system |
| **Maintenance/support** | fix bugs, adapt and enhance, evaluate | updated system |

## 2.2 Key Ideas
- The SDLC is a **gradual refinement**: what (analysis) → how (design) → build (implementation).
- **Analysis strategies:** **business process automation** (BPA: automate existing processes; problem analysis, root-cause analysis), **business process improvement** (BPI: moderate change; duration analysis, activity-based costing, benchmarking), **business process reengineering** (BPR: radical redesign; outcome analysis, technology analysis, activity elimination).
- **As-is** (current) system vs **to-be** (proposed) system.

---

# 3. Development Methodologies

## 3.1 Structured (Plan-driven)
- **Waterfall:** sequential phases; each completed before the next. Pros: clear milestones, documentation. Cons: inflexible, users see the system late, costly changes.
- **Parallel development:** splits design and implementation into subprojects done in parallel.
- **V-model:** testing mapped to each phase.

## 3.2 Rapid Application Development (RAD)
- Speed up delivery with CASE tools, JAD sessions, fourth-generation languages, visual programming, code generators.
- **Phased (incremental) development:** deliver the system in versions.
- **Prototyping:** build a quick working version, get feedback, refine; **throwaway prototyping** clarifies requirements and is discarded.
- **Spiral model (Boehm):** risk-driven iterations of planning, risk analysis, engineering and evaluation.

## 3.3 Agile Development
- Agile Manifesto values; short iterations; working software; customer collaboration.
- **Scrum** (sprints, product backlog, daily stand-up), **Extreme Programming (XP)** (pair programming, TDD, continuous integration), **Kanban**, DSDM.
- Best for changing requirements and small co-located teams.

## 3.4 Object-Oriented Methodologies
**Rational Unified Process (RUP):** use-case driven, architecture-centric, iterative and incremental; phases: **inception, elaboration, construction, transition**; disciplines: business modelling, requirements, analysis and design, implementation, test, deployment.

## 3.5 Choosing a Methodology
| Criterion | Waterfall | Prototyping | Agile |
|-----------|-----------|-------------|-------|
| Unclear requirements | poor | excellent | excellent |
| Unfamiliar technology | poor | poor | good |
| Complex system | good | poor | fair |
| Reliability critical | good | poor | good |
| Short schedule | poor | excellent | excellent |
| Schedule visibility | poor | excellent | excellent |

---

# 4. Project Initiation and Feasibility Analysis

## 4.1 Project Initiation
Projects start from business needs: problems, opportunities, directives (laws). A **system request** documents the **project sponsor**, **business need**, **business requirements**, **business value** (tangible and intangible) and special issues. An **approval committee (steering committee)** selects projects using portfolio management.

## 4.2 Feasibility Analysis
| Type | Question |
|------|----------|
| **Technical** | Can we build it? (familiarity with the application and technology, project size, compatibility) |
| **Economic** | Should we build it? (costs vs benefits) |
| **Organisational (operational)** | If we build it, will they use it? (strategic alignment, stakeholder analysis: champion, management, users) |
| Schedule, legal, political | Can it be done on time and within the law? |

## 4.3 Economic Feasibility (cost-benefit analysis)
- Costs: **development** (one-time: staff, hardware, software, training) and **operational** (recurring: maintenance, licences, support). Benefits: **tangible** (reduced costs, increased sales) and **intangible** (better customer service, morale).
- **Net present value (NPV):** PV = amount / (1 + r)ⁿ; NPV = Σ PV(benefits) − Σ PV(costs). Accept if NPV > 0.
- **Return on investment (ROI)** = (total benefits − total costs) / total costs.
- **Break-even point / payback period:** when cumulative benefits equal cumulative costs.
- **Example:** cost 100,000 now; benefits 60,000 per year for 2 years; discount rate 10%. PV benefits = 60,000/1.1 + 60,000/1.21 = 54,545 + 49,587 = 104,132 → **NPV = 4,132** (feasible). ROI (undiscounted) = (120,000 − 100,000)/100,000 = **20%**. Payback ≈ 1.67 years.

## 4.4 Project Management Basics
Estimate size and effort (function points, COCOMO), create a **work plan** (work breakdown structure), **Gantt chart** and **PERT/CPM** network (critical path), staffing plan, manage **scope creep**, risk register, timeboxing.

---

# 5. Requirements Elicitation

## 5.1 Types of Requirements
- **Business requirements** (what the business needs), **user requirements** (what users do), **functional requirements** (processes the system performs, information it contains), **non-functional requirements** (operational, performance, security, cultural and political).
- Example functional: "The system shall allow customers to track orders online." Non-functional: "Search results shall appear within 2 seconds."

## 5.2 Elicitation Techniques
| Technique | Strengths | Weaknesses |
|-----------|-----------|------------|
| **Interviews** (structured, unstructured; top-down or bottom-up) | rich information, follow-up questions | time-consuming, interviewer bias |
| **JAD (Joint Application Development)** | users and analysts agree quickly in facilitated sessions; reduces scope creep | expensive, needs a skilled facilitator; groupthink |
| **Questionnaires** | reach many people, cheap | low response rate, no depth |
| **Document analysis** | understand the as-is system, forms, reports | documents may be outdated |
| **Observation** | see what people really do | people behave differently when observed (Hawthorne effect) |
| **Prototyping** | clarifies UI needs | users may expect the prototype to be final |
| Brainstorming, focus groups, story-boarding, user stories | | |

## 5.3 Analysis Techniques
Root-cause analysis (fishbone/Ishikawa), duration analysis, activity-based costing, informal and formal benchmarking, outcome analysis, technology analysis, activity elimination.

## 5.4 Requirements Definition Report
Lists functional and non-functional requirements, numbered and prioritised (MoSCoW), traced to business needs; reviewed and approved by stakeholders.

---

# 6. Process Modelling with DFDs

## 6.1 Data Flow Diagrams
A **DFD** shows how data moves through processes in a system, independent of technology. It shows **what** the system does, not control flow or timing.

## 6.2 Symbols (Gane & Sarson / DeMarco & Yourdon)
| Element | Gane & Sarson | DeMarco & Yourdon | Meaning |
|---------|---------------|-------------------|---------|
| **Process** | rounded rectangle | circle (bubble) | transforms data (verb phrase: "Validate Order") |
| **Data flow** | arrow | arrow | data in motion (noun: "Order Details") |
| **Data store** | open-ended rectangle | parallel lines | data at rest ("D1 Customers") |
| **External entity** | square | rectangle | source or sink outside the system ("Customer") |

## 6.3 Levels
- **Context diagram (level 0 in some books):** the whole system as **one process** with external entities and major flows; no data stores.
- **Level 0 DFD:** major processes (1, 2, 3 …), data stores and flows.
- **Level 1, 2 …:** decompose each process (1.1, 1.2 …) until **primitive** processes.
- **Balancing:** inputs and outputs of a parent process must match those of its child diagram.

## 6.4 Rules
- Every process has at least one input and one output (no **black holes**: inputs only; no **miracles**: outputs only; no **grey holes**: inputs insufficient for outputs).
- Data cannot flow directly between two data stores, between two external entities, or between an external entity and a data store: it must pass through a **process**.
- Labels: processes are verb phrases; flows and stores are nouns.
- **Logical DFD** (what, business view) vs **physical DFD** (how, with technology, people, files).

## 6.5 Supporting Specifications
- **Process descriptions:** **structured English**, **decision tables**, **decision trees** for complex logic.
- **Data dictionary:** defines every data flow, store and element (name, aliases, type, length, allowed values). Notation: = (consists of), + (and), [ | ] (either/or), { } (repetition), ( ) (optional).
  - Example: Order = Order_ID + Order_Date + Customer_ID + {Item_ID + Quantity} + (Discount_Code).

---

# 7. Data Modelling with ERDs

## 7.1 Entity-Relationship Diagrams
An **ERD** models the data the system needs and the relationships among data.
- **Entity:** a person, place, object, event or concept about which data is kept (Customer, Order). An **entity instance** is one occurrence.
- **Attribute:** property of an entity (name, address). **Identifier (primary key):** uniquely identifies an instance. Composite, multi-valued and derived attributes.
- **Relationship:** association between entities ("Customer *places* Order").

## 7.2 Cardinality and Modality
- **Cardinality:** maximum number of instances (**1:1, 1:N, M:N**).
- **Modality (optionality):** minimum number (0 = optional, 1 = mandatory).
- **Crow's foot notation:** | (one), O (zero), crow's foot (many). Chen notation uses diamonds for relationships.
- Example: one Customer places zero or many Orders; each Order is placed by exactly one Customer.

## 7.3 Special Entities and Relationships
- **Weak (dependent) entity:** cannot be identified without its parent (Order Line depends on Order).
- **Associative (intersection) entity:** resolves an **M:N** relationship into two 1:N relationships (Student–Course → Enrolment, with attributes like grade).
- **Recursive (unary) relationship:** an entity relates to itself (Employee supervises Employee).
- **Supertype/subtype** (generalisation/specialisation): Person → Student, Staff.

## 7.4 Building an ERD
Identify entities → add attributes and identifiers → identify relationships, cardinality and modality → resolve M:N → validate with users and against the DFD (**CRUD matrix** checks that processes create, read, update and delete each entity) → **normalise** (1NF: no repeating groups; 2NF: no partial dependencies; 3NF: no transitive dependencies).

## 7.5 From ERD to Tables
Each entity → table; identifier → primary key; 1:N → foreign key on the "many" side; M:N → associative table with a composite key.

---

# 8. Object-Oriented Analysis with UML

## 8.1 OO Concepts
Classes and objects, attributes and operations (methods), **encapsulation** and information hiding, **inheritance**, **polymorphism**, messages, associations.

## 8.2 UML 2 Diagrams
- **Structure diagrams:** class, object, package, component, deployment, composite structure.
- **Behaviour diagrams:** **use case**, **activity**, **state machine**, and interaction diagrams (**sequence**, communication, timing, interaction overview).

## 8.3 Use Case Modelling (functional view)
- **Actors** (roles outside the system), **use cases** (goals), **system boundary**, **associations**, **«include»** (mandatory shared behaviour), **«extend»** (optional behaviour), **generalisation**.
- Use case description: name, ID, actors, trigger, preconditions, **normal flow**, **alternate/exceptional flows**, postconditions.

## 8.4 Structural Modelling
- **CRC cards** (Class, Responsibilities, Collaborators) to discover classes.
- **Class diagram:** classes with attributes and operations (visibility + public, − private, # protected), **associations** with multiplicity (1, 0..1, *, 1..*), **aggregation** (hollow diamond, part can exist alone), **composition** (filled diamond, part dies with whole), **generalisation** (hollow triangle arrow).
- **Object diagram:** a snapshot of instances.

## 8.5 Behavioural Modelling
- **Sequence diagram:** lifelines, messages in time order, activation bars, return messages, combined fragments (alt, opt, loop).
- **Communication diagram:** same interactions emphasising links between objects.
- **Activity diagram:** workflow with initial/final nodes, actions, decisions/merges, **forks/joins** (parallel), **swimlanes** (who does what). Replaces flowcharts and can model business processes.
- **State machine diagram:** states of one object, transitions triggered by events with guards and actions (Order: Placed → Paid → Shipped → Delivered / Cancelled).

## 8.6 Structured vs OO Analysis
| Structured | Object-oriented |
|-----------|-----------------|
| processes (DFDs) and data (ERDs) modelled separately | data and behaviour encapsulated in objects |
| functional decomposition | use cases, classes, interactions |
| suited to transaction systems | suited to complex, evolving systems; reuse |

---

# 9. System Proposal and Documentation

## 9.1 The System Proposal
The main deliverable of the analysis phase, given to the approval committee to decide whether to continue.
Typical contents:
1. Cover letter / table of contents
2. **Executive summary** (recommendation, summary of findings)
3. System request
4. Work plan
5. Feasibility analysis (technical, economic, organisational)
6. Requirements definition
7. Functional, structural and behavioural models (use cases, DFDs, ERDs, class diagrams)
8. Alternative solutions and recommendation (**alternative matrix**: custom development, packaged software (COTS), outsourcing; weighted scoring)
9. Appendices

## 9.2 Alternatives and Acquisition Strategies
- **Custom development:** tailored, builds skills; costly and slow.
- **Packaged software / COTS:** fast, proven; may need customisation or workarounds; vendor dependence. ERP is a common example.
- **Outsourcing:** external vendor builds/runs it; time-and-arrangements, fixed-price or value-added contracts.
- Request for proposal (**RFP**) / request for information (RFI) to vendors; **benchmarking** and weighted **alternative matrices**.

## 9.3 Documentation
- **System documentation:** models, data dictionary, design specifications, code documentation for developers and maintainers.
- **User documentation:** reference manuals, procedures manuals, tutorials, online help, FAQs.
- Presentation skills: walkthroughs, demonstrations, structured reports.

---

# 10. Introduction to Design

## 10.1 Moving from Analysis to Design
Convert logical models into physical ones; decide the **design strategy** (custom, package, outsource) and the architecture.

## 10.2 Architecture Design
- **Server-based** (mainframe and terminals), **client-based** (file server), **client-server** (2-tier, 3-tier, n-tier), **cloud** and web-based architectures.
- Thin vs thick clients; presentation, application (business) logic, data access and data storage layers.
- Non-functional requirements (performance, security, cultural/political, operational) drive architecture choices; hardware and software specification.

## 10.3 User Interface Design
Principles: layout, content awareness, aesthetics, user experience, consistency, minimise user effort. Navigation design (menus, commands), input design (forms, validation, data entry controls: completeness, format, range, check digit, consistency, database checks), output design (reports, screens). Prototype and evaluate (heuristic evaluation, walkthroughs, usability testing).

## 10.4 Data Storage Design
Choose file vs database (relational, object, NoSQL); transform the ERD into tables; **normalise** for integrity, **denormalise** for performance; indexing, sizing.

## 10.5 Program Design
**Structure charts** (modules, calls, couples), high **cohesion** and low **coupling**, **program specifications** (pseudocode), design patterns, class design and method specifications in OO design.

---

# 11. Implementation and Maintenance Considerations

## 11.1 Construction and Testing
Programming, **test plans**, unit tests, integration tests (top-down, bottom-up), system tests (requirements, usability, security, performance), **acceptance tests** (alpha and beta).

## 11.2 Conversion (Installation) Strategies
| Strategy | Description | Risk | Cost |
|----------|-------------|------|------|
| **Direct (cold turkey / big bang)** | switch to the new system at once | high | low |
| **Parallel** | run old and new together until confident | low | high |
| **Pilot** | install in one location/group first | medium | medium |
| **Phased** | introduce modules or parts step by step | medium | medium |

Also data conversion (migration, cleansing) and modules: whole system vs module-by-module.

## 11.3 Change Management and Training
Resistance to change is normal; manage it with communication, involvement, training and incentives (unfreeze, move, refreeze: **Lewin's model**). Training: classroom, one-on-one, computer-based, train-the-trainer.

## 11.4 Maintenance and Support
- **Types of maintenance:** **corrective** (fix errors), **adaptive** (adapt to new environment/regulations), **perfective** (add features, improve performance), **preventive** (improve maintainability to prevent future problems). Maintenance is often 60–80% of lifetime cost.
- **Support:** help desk, online support, problem management, change requests.
- **Post-implementation review (PIR):** project assessment (lessons learned), system review (did it deliver the promised benefits?).
- System end of life: when maintenance costs exceed value, replace (back to planning).

---

# 12. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| SDLC phases | planning, analysis, design, implementation (+ maintenance) |
| BPA / BPI / BPR | automate / improve / radically redesign |
| RUP phases | inception, elaboration, construction, transition |
| Feasibility | technical, economic, organisational (+ schedule, legal) |
| NPV | Σ PV benefits − Σ PV costs; PV = A/(1 + r)ⁿ |
| ROI | (benefits − costs)/costs |
| JAD | facilitated group sessions |
| DFD elements | process, data flow, data store, external entity |
| Context diagram | single process, no data stores |
| Balancing | parent and child DFD flows match |
| Black hole / miracle | input-only / output-only process |
| Data dictionary | = + [ ] { } ( ) |
| ERD cardinality | 1:1, 1:N, M:N |
| Associative entity | resolves M:N |
| Normal forms | 1NF repeating groups, 2NF partial, 3NF transitive |
| «include» vs «extend» | always vs optional |
| Aggregation vs composition | hollow vs filled diamond |
| Activity diagram | workflow with swimlanes and forks |
| System proposal | key deliverable of analysis |
| Conversion strategies | direct, parallel, pilot, phased |
| Lowest-risk conversion | parallel |
| Maintenance types | corrective, adaptive, perfective, preventive |
