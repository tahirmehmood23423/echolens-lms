# NSCT Software Engineering: Complete Preparation Guide

A simple-language study guide for the HEC NSCT test. Every topic has: **big idea → key concepts → real-life analogy → worked examples → exam tips**. A master formula and fact sheet is at the end.

## Course Map

| # | Topic |
|---|-------|
| 1 | Software process models |
| 2 | Agile and Scrum |
| 3 | Requirements engineering |
| 4 | System modelling and UML |
| 5 | Architectural design |
| 6 | Design quality and design patterns |
| 7 | Black box testing techniques |
| 8 | Test levels, white box testing and test strategies |
| 9 | Quality assurance and software metrics |
| 10 | Software evolution and maintenance |
| 11 | Project management and estimation |
| 12 | Configuration management |
| 13 | Master formula and fact sheet |

> **Study tip:** Follow the life of one project. *Choose how to work (1, 2) → find out what to build (3) → model it (4) → design its structure (5, 6) → test it (7, 8) → check quality (9) → keep it alive (10)*. Topics 11 and 12 run through the whole life: planning the work and controlling the changes.

---

# 1. Software Process Models

## 1.1 The Big Idea
A **software process** is a structured set of activities to build software. Every process includes four basic activities:
1. **Specification:** what should the system do?
2. **Design and implementation:** build it.
3. **Validation:** does it do what the customer wants?
4. **Evolution:** change it as needs change.

A **process model** is a simplified description of *how* these activities are ordered.

### Real-life analogy: building a house
- **Waterfall:** finish the full drawings, then foundation, then walls, then roof. No going back cheaply.
- **Incremental:** build one room, move in, then add the next room.
- **Prototyping:** build a cardboard model so the family can say "the kitchen is too small" before real bricks are laid.
- **Spiral:** before each phase, check what could go wrong (soil, budget, permits).

## 1.2 Waterfall Model
Phases in strict sequence: **Requirements → Design → Implementation → Testing → Deployment → Maintenance**.
- Each phase produces documents and is "signed off" before the next starts.
- **Good for:** stable, well understood requirements; safety critical or contract based projects; large teams across sites.
- **Problems:** customers see working software **very late**; changes are expensive; real projects rarely flow in one direction.

## 1.3 V Model
Waterfall with a **test level paired with each development phase**:

| Development (left side) | Testing (right side) |
|---|---|
| Requirements | Acceptance testing |
| System design | System testing |
| Architectural design | Integration testing |
| Module design | Unit testing |

Test plans are written early, while the matching phase is done. Used in safety critical domains (medical, automotive).

## 1.4 Incremental Development
- Build the system in **increments**; each adds functionality and is delivered or shown to the customer.
- Cheaper to change requirements; customers get value early.
- Risk: structure degrades as increments are added unless time is spent on **refactoring**.

## 1.5 Prototyping
- **Throwaway prototype:** quickly built to clarify requirements, then discarded.
- **Evolutionary prototype:** refined step by step into the final system.
- Best when requirements are unclear (especially user interfaces).
- Risk: the customer thinks the prototype is "almost finished".

## 1.6 Spiral Model (Boehm)
- Each loop of the spiral has four quadrants: **determine objectives → identify and resolve risks → develop and test → plan the next iteration**.
- **Risk driven**. Good for large, expensive, high risk projects.
- Needs risk assessment expertise; can be costly.

## 1.7 Other Models
- **RAD (Rapid Application Development):** short cycles, reusable components, heavy user involvement.
- **Rational Unified Process (RUP):** iterative, four phases: **Inception, Elaboration, Construction, Transition**.
- **Component based / reuse oriented:** assemble the system from existing components (COTS).
- **DevOps:** combines development and operations; continuous integration (CI), continuous delivery / deployment (CD), automated testing and monitoring.

## 1.8 Choosing a Model

| Situation | Best model |
|---|---|
| Requirements fixed and clear, regulated industry | Waterfall / V model |
| Requirements unclear, UI heavy | Prototyping |
| High risk, large budget | Spiral |
| Need early releases, changing requirements | Incremental / Agile |
| Fast releases many times a day | DevOps with CI/CD |

## 1.9 Nature of Software, Professional Practice and Process Structure

### The nature of software
- Software is **developed (engineered), not manufactured**: cost is in design and development, not in copying.
- Software **does not wear out**, but it **deteriorates** because of changes: each change can introduce defects (the idealised failure curve is flat; the actual curve has spikes after every change).
- Most software is still **custom built**, though reuse and components are growing.
- **Software = programs + documentation + configuration data** (and the knowledge needed to operate it).

**Application domains:** system software, application software, engineering/scientific, embedded, product line, web and mobile apps, AI software, and **legacy** software.

**Generic vs customised products:** a generic product (MS Office, a mobile game) is specified by the developer; a customised product (a university's admission portal) is specified by the customer.

### Professional software development and ethics
Software engineering is "an engineering discipline concerned with **all aspects of software production**, from specification to maintenance" (Sommerville). Good software is **maintainable, dependable and secure, efficient, and acceptable** to its users.

**ACM/IEEE Software Engineering Code of Ethics: 8 principles**
1. **Public:** act consistently with the public interest.
2. **Client and employer:** act in their best interests, consistent with the public interest.
3. **Product:** meet the highest professional standards.
4. **Judgement:** maintain integrity and independence.
5. **Management:** promote an ethical approach to managing software.
6. **Profession:** advance its integrity and reputation.
7. **Colleagues:** be fair to and supportive of colleagues.
8. **Self:** keep learning and practise ethically.

**Professional responsibility issues:** confidentiality, competence (do not accept work outside your ability), intellectual property rights (licences, copyright, patents), and computer misuse (e.g. Pakistan's PECA 2016).

### Software engineering practice (Polya's problem solving, applied)
1. **Understand the problem** (communication, analysis).
2. **Plan a solution** (modelling, design).
3. **Carry out the plan** (code generation).
4. **Examine the result** (testing, quality assurance).

**Hooker's general principles** include: the reason it all exists is to provide value to users; keep it simple; maintain the vision; what you produce, others will consume; be open to the future; plan ahead for reuse; and think.

### Software process structure
A **generic process framework** has five **framework activities**:
1. **Communication** with stakeholders.
2. **Planning** (the project plan: tasks, risks, resources, schedule).
3. **Modelling** (requirements analysis and design).
4. **Construction** (code and test).
5. **Deployment** (deliver, support, get feedback).

**Umbrella activities** run across the whole project: project tracking and control, **risk management**, software quality assurance, technical reviews, measurement, **software configuration management**, reusability management, and work product preparation.

**Process flow** describes how the activities are ordered: **linear** (waterfall), **iterative** (repeat activities), **evolutionary** (each cycle produces a more complete version), **parallel** (activities overlap).

**Exam tips**
- "Software doesn't wear out but deteriorates" → changes introduce side effects.
- Risk management and SCM are **umbrella** activities, not framework activities.
- The **first** principle of the ACM/IEEE code is **Public**.

## 1.10 Exam Tips
- "Risk analysis in every iteration" → **Spiral**.
- "Testing level for every development phase" → **V model**.
- "Customer unsure what they want" → **Prototyping**.
- "Inception, Elaboration, Construction, Transition" → **RUP**.
- Waterfall's biggest weakness: **late feedback, costly changes**.

---

# 2. Agile and Scrum

## 2.1 The Big Idea
**Agile** is a family of methods that deliver working software in **short iterations**, welcome changing requirements, and value close collaboration with the customer.

### The Agile Manifesto (2001): we value
1. **Individuals and interactions** over processes and tools.
2. **Working software** over comprehensive documentation.
3. **Customer collaboration** over contract negotiation.
4. **Responding to change** over following a plan.

The items on the right still have value; the items on the left are valued **more**.

### Selected Agile principles
- Satisfy the customer through **early and continuous delivery**.
- **Welcome changing requirements**, even late.
- Deliver working software **frequently** (weeks rather than months).
- Working software is the **primary measure of progress**.
- **Sustainable pace**; face to face conversation; simplicity; self organising teams; regular reflection.

### Real-life analogy: a wedding caterer tasting session
Instead of cooking 500 plates from a written menu and hoping, the caterer brings small samples every week, the family tastes and changes the spice level, and the final menu fits what they actually like.

## 2.2 Scrum

### Roles (the Scrum Team)
- **Product Owner:** owns and **prioritises the Product Backlog**; represents the customer; maximises value.
- **Scrum Master:** servant leader; coaches the team on Scrum; **removes impediments**. Not a project manager.
- **Developers:** cross functional, self managing team (typically 10 or fewer people) that builds the increment.

### Events
| Event | Time box (for a 1 month sprint) | Purpose |
|---|---|---|
| **Sprint** | 1 to 4 weeks (fixed) | Container for all work; produces a usable increment |
| **Sprint Planning** | up to 8 hours | Decide sprint goal and select backlog items |
| **Daily Scrum** | **15 minutes** | Inspect progress towards the sprint goal, plan the next 24 hours |
| **Sprint Review** | up to 4 hours | Show the increment to stakeholders, get feedback |
| **Sprint Retrospective** | up to 3 hours | Improve the team's process |

### Artifacts
- **Product Backlog:** ordered list of everything the product might need. Owned by the Product Owner.
- **Sprint Backlog:** items chosen for this sprint + the plan to deliver them. Owned by the Developers.
- **Increment:** the usable, "Done" product at the end of the sprint.
- **Definition of Done (DoD):** shared checklist that an item must meet to be "Done" (coded, reviewed, tested, documented).

### Key rules
- During a sprint, **no changes that endanger the sprint goal**. Scope can be clarified with the Product Owner.
- Only the **Product Owner** can cancel a sprint.

## 2.3 Measuring Progress
- **Story points:** relative size estimates (often Fibonacci: 1, 2, 3, 5, 8, 13).
- **Planning poker:** team estimates together with cards to avoid anchoring.
- **Velocity:** story points completed per sprint (average of recent sprints).
- **Burndown chart:** remaining work (y) against time (x); should slope down to zero.
- **Burnup chart:** completed work rising towards total scope.

### Worked example: velocity
Last three sprints completed 21, 24 and 27 points. Velocity ≈ (21 + 24 + 27)/3 = **24**. A backlog of 120 points needs about 120/24 = **5 sprints**.

## 2.4 Other Agile Methods
- **Extreme Programming (XP):** pair programming, **test driven development (TDD)**, continuous integration, small releases, refactoring, collective code ownership, simple design, on site customer.
- **Kanban:** visual board (To Do, In Progress, Done) with **work in progress (WIP) limits**; continuous flow, no fixed sprints.
- **Lean:** eliminate waste, deliver fast, build quality in.
- **Feature Driven Development (FDD)**, **DSDM**, **Crystal**.

### TDD cycle: Red → Green → Refactor
1. Write a failing test (red).
2. Write just enough code to pass (green).
3. Clean up the code without changing behaviour (refactor).

## 2.5 Exam Tips
- Prioritises the backlog → **Product Owner**. Removes impediments → **Scrum Master**.
- Daily Scrum is **15 minutes**.
- Pair programming and TDD → **XP**. WIP limits → **Kanban**.
- Agile favours **working software** over documentation, but documentation is not banned.

---

# 3. Requirements Engineering

## 3.1 The Big Idea
**Requirements** describe what the system should do and the constraints it must satisfy. Most failed projects fail because of **wrong or missing requirements**, and errors found late cost far more to fix.

### Real-life analogy: a tailor
A tailor who does not measure carefully, and does not ask whether you want a kurta for a wedding or for daily wear, will stitch the wrong thing beautifully.

## 3.2 Types of Requirements

### Functional requirements
What the system **does**: services, inputs, outputs, behaviour.
- "The system shall allow a student to register for courses."
- "The system shall generate a fee challan as a PDF."

### Non functional requirements (quality attributes)
How **well** the system does it, or constraints on it.

| Category | Example |
|---|---|
| Performance | Search results within 2 seconds for 95% of queries |
| Usability | A new user can register in under 3 minutes |
| Reliability / availability | 99.9% uptime (about 8.76 hours down per year) |
| Security | Passwords stored hashed; session expires after 15 minutes idle |
| Scalability | Support 10,000 concurrent users |
| Portability | Runs on Android 10 and above |
| Maintainability | New report type added in under 2 days |

Also: **domain requirements** (from the application area, e.g. banking regulations) and **user vs system requirements** (high level natural language vs detailed specification).

## 3.3 The Requirements Engineering Process
1. **Feasibility study:** is it worth doing? (technical, economic, operational, schedule).
2. **Elicitation:** gather requirements from stakeholders.
3. **Analysis:** organise, prioritise, resolve conflicts.
4. **Specification:** write them down (SRS document, user stories).
5. **Validation:** check they are what the customer really wants.
6. **Management:** handle changes; keep **traceability**.

### Elicitation techniques
- **Interviews** (open or closed).
- **Questionnaires / surveys** (many users, quick).
- **Observation / ethnography** (watch people work; reveals tacit knowledge).
- **Workshops / JAD sessions.**
- **Prototyping.**
- **Document analysis** of existing forms and systems.
- **Use cases and scenarios.**

### Validation checks
Validity, consistency (no conflicts), completeness, realism, **verifiability** (can it be tested?).
Techniques: requirements reviews, prototyping, test case generation.

## 3.4 Writing Good Requirements
A good requirement is **correct, unambiguous, complete, consistent, verifiable, traceable, feasible, and prioritised**.

| Bad (vague) | Better (verifiable) |
|---|---|
| The system should be fast. | The search page shall return results within 2 seconds for 95% of requests. |
| The system should be user friendly. | A first time user shall complete registration in under 3 minutes without help. |
| The system should be secure. | The system shall lock an account after 5 failed login attempts in 10 minutes. |

### Prioritisation: MoSCoW
- **M**ust have, **S**hould have, **C**ould have, **W**on't have (this time).

## 3.5 Software Requirements Specification (SRS)
IEEE 830 / ISO 29148 style contents: introduction (purpose, scope, definitions), overall description (product perspective, users, constraints, assumptions), specific requirements (functional, non functional, interfaces), appendices.

## 3.6 User Stories (Agile)
Format: **As a** *role*, **I want** *goal*, **so that** *benefit*.

> As a **student**, I want to **download my fee challan as a PDF**, so that **I can pay at the bank**.

### Acceptance criteria (Given / When / Then)
- **Given** I am logged in and have an unpaid fee, **when** I click "Download challan", **then** a PDF with my roll number, amount and due date downloads.

### INVEST: a good user story is
**I**ndependent, **N**egotiable, **V**aluable, **E**stimable, **S**mall, **T**estable.

- An **epic** is a big story that must be split into smaller stories.

## 3.7 Use Case Modelling
- **Actor:** a role outside the system that interacts with it (person or another system).
- **Use case:** a goal the actor achieves with the system ("Register for course").
- **Use case description:** name, actor, preconditions, **main success scenario** (steps), **alternative / exception flows**, postconditions.

### Relationships
- **«include»:** the base use case **always** uses the included one. "Place order" includes "Validate payment". Arrow points **to** the included use case.
- **«extend»:** optional or conditional behaviour added **to** the base. "Apply discount code" extends "Checkout". Arrow points **to** the base use case.
- **Generalisation:** a specialised actor or use case inherits from a general one ("Admin" is a kind of "User").

## 3.8 Exam Tips
- Response time, security, availability → **non functional**.
- "Shall be easy to use" is **not verifiable**; rewrite with a measurable number.
- Watching users do their job → **observation / ethnography**.
- «include» = always; «extend» = optional / conditional.
- INVEST: the **T** is Testable.

---

# 4. System Modelling and UML

## 4.1 The Big Idea
A **model** is a simplified view of a system that helps people understand, discuss and design it. **UML (Unified Modeling Language)** is the standard graphical notation.

### Real-life analogy: an architect's drawings
Floor plan (structure), electrical wiring diagram (how things connect), and a walkthrough of how a guest moves from the gate to the drawing room (behaviour). Each drawing answers different questions.

## 4.2 UML Diagram Families

| Structural (static) | Behavioural (dynamic) |
|---|---|
| **Class** diagram | **Use case** diagram |
| Object diagram | **Activity** diagram |
| **Component** diagram | **State machine** diagram |
| **Deployment** diagram | **Sequence** diagram (interaction) |
| Package diagram | Communication diagram (interaction) |
| Composite structure | Timing, interaction overview |

## 4.3 Class Diagrams
A class box has three parts: **name**, **attributes**, **operations**.

```
+-------------------------+
|        Student          |
+-------------------------+
| - rollNo : String       |
| - cgpa : float          |
+-------------------------+
| + register(c : Course)  |
| + getCgpa() : float     |
+-------------------------+
```

### Visibility
`+` public, `-` private, `#` protected, `~` package.

### Relationships (weakest to strongest)

| Relationship | Notation | Meaning | Example |
|---|---|---|---|
| **Dependency** | dashed arrow | "uses temporarily" | ReportGenerator uses Printer |
| **Association** | solid line | "knows about / is linked to" | Teacher teaches Course |
| **Aggregation** | hollow diamond ◇ at the whole | "has a", parts **can exist independently** | Department ◇— Teacher |
| **Composition** | filled diamond ◆ at the whole | "owns", parts **die with the whole** | House ◆— Room |
| **Generalisation (inheritance)** | hollow triangle arrow to the parent | "is a" | Car → Vehicle |
| **Realisation** | dashed line, hollow triangle | class implements an interface | ArrayList ⇢ List |

### Multiplicity
`1` exactly one, `0..1` zero or one, `*` or `0..*` many, `1..*` one or more.

**Example:** One Department has `1..*` Teachers; a Teacher belongs to exactly `1` Department.

## 4.4 Sequence Diagrams
- Show **objects interacting over time** (time goes **down** the page).
- **Lifelines** (vertical dashed lines), **activation bars** (when an object is busy), **messages** (arrows).
- Solid arrow with filled head: synchronous call. Dashed arrow: return.
- **Combined fragments:** `alt` (if/else), `opt` (if), `loop`, `par` (parallel).

Example: Student → LoginPage: enterCredentials() → AuthService: verify() → Database: findUser() → return.

## 4.5 Activity Diagrams
- Like a flowchart: **initial node** (filled circle), **actions** (rounded boxes), **decision** (diamond), **fork / join** (thick bar for parallel flows), **final node** (circle with a dot).
- **Swimlanes** show who does each action.

## 4.6 State Machine Diagrams
- Show the **states** an object passes through and the **events** that cause **transitions**.
- Example: Order: *Placed → Paid → Shipped → Delivered*, with *Cancelled* reachable from Placed or Paid.
- Transition label: `event [guard] / action`.

## 4.7 Other Diagrams
- **Component diagram:** software components and their interfaces.
- **Deployment diagram:** physical nodes (servers, devices) and what runs on them.
- **Package diagram:** grouping of model elements.
- **Data Flow Diagram (DFD)** (not UML, structured analysis): processes, data stores, external entities, data flows; **Level 0 = context diagram** (whole system as one process).
- **ER diagram** (not UML): entities and relationships for databases.

## 4.8 Model Driven Engineering
Models are the main artefacts; code can be generated from them (MDA: platform independent model → platform specific model → code).

## 4.9 Context, Interaction, Structural and Behavioural Models

Sommerville groups system models into four **perspectives**:

| Perspective | Question it answers | Typical UML / models |
|---|---|---|
| **External (context)** | Where are the system's boundaries? What other systems does it talk to? | **Context diagram**, activity diagram of the business process |
| **Interaction** | How do users and systems interact with this system, and how do its components interact? | **Use case** diagrams, **sequence** diagrams |
| **Structural** | How is the system or its data organised? | **Class** diagrams, generalisation, aggregation, component diagrams |
| **Behavioural** | How does the system respond to events and data? | **Activity** diagrams (data driven), **state machine** diagrams (event driven) |

### Context models
- Show the system as **one box** surrounded by **external systems and actors**, with the data that flows between them.
- Deciding the **system boundary** is a political as well as technical decision (what will we build, what stays manual or in another system).
- Example: a university **Fee Management System** exchanges data with the Student Portal, the Bank (payment confirmation), the Exam System (fee clearance) and the Accounts System.

### Interaction models
- **Use case modelling:** each use case is a discrete task involving an external actor.
- **Sequence diagrams:** the order of messages between objects for one use case scenario.

### Structural models
- **Class diagrams** with associations, multiplicities, **generalisation** (inheritance) and **aggregation**.
- At the start they show **domain (analysis) classes**; later, design and implementation classes.

### Behavioural models
- **Data driven** models: the system processes incoming data (e.g. a payroll run). Use **activity diagrams** or **data flow diagrams**.
- **Event driven** models: the system reacts to events (e.g. a microwave oven, an ATM, a traffic light). Use **state machine diagrams**.

### Model driven engineering (MDE / MDA)
Models, not programs, are the main outputs; code is **generated** from them.
- **CIM** (computation independent model) → **PIM** (platform independent model) → **PSM** (platform specific model) → code.
- Benefits: higher abstraction, easier to retarget platforms. Costs: tool support, models for complex logic are hard; less common in agile teams.

**Exam tips**
- "Shows the system boundary and external systems" → **context model**.
- "Reacts to events such as button presses" → **state machine (event driven behavioural model)**.
- PIM → PSM → code is **MDA**.

## 4.10 Exam Tips
- Filled diamond = **composition** (part dies with whole). Hollow diamond = **aggregation**.
- Hollow triangle = **inheritance**.
- "Order of messages over time" → **sequence diagram**.
- "States and events of one object" → **state machine diagram**.
- "Which server runs which component" → **deployment diagram**.
- Parallel flow in an activity diagram → **fork / join bar**.

---

# 5. Architectural Design

## 5.1 The Big Idea
**Software architecture** is the high level structure of a system: its main components, how they relate, and the principles guiding its design. It strongly affects **non functional** qualities: performance, security, availability, maintainability.

### Real-life analogy: a city plan
Where the residential, commercial and industrial zones go, and how roads connect them, is decided before any single building is designed. Changing it later is very expensive.

## 5.2 Common Architectural Patterns / Styles

| Pattern | Idea | Good for | Watch out for |
|---|---|---|---|
| **Layered** | Each layer uses only the layer below (Presentation → Business → Data) | Separation of concerns, replace a layer | Performance overhead through layers |
| **Client server** | Clients request services from servers | Web apps, shared data | Server is a bottleneck / single point of failure |
| **MVC** (Model View Controller) | Model = data/logic, View = display, Controller = input handling | Interactive UIs, web frameworks | Extra complexity for small apps |
| **Pipe and filter** | Data flows through a chain of transformations | Compilers, data processing, Unix pipes | Not for interactive systems |
| **Repository (shared data)** | Components share a central data store | IDEs, management systems | Central store is a bottleneck |
| **Microservices** | Many small independently deployable services, each owns its data, communicate over APIs | Large systems, independent scaling, many teams | Distributed complexity, network failures, data consistency |
| **Monolith** | Whole application deployed as one unit | Small teams, early stage | Hard to scale parts independently |
| **Event driven / publish subscribe** | Components emit and react to events via a broker | Loose coupling, real time | Hard to trace flow |
| **Peer to peer** | Every node is both client and server | File sharing, blockchain | Security, consistency |
| **Service Oriented Architecture (SOA)** | Reusable services via an enterprise bus | Enterprise integration | Heavy middleware |

### MVC example: a university portal
- **Model:** Student, Course, Enrollment classes and database access.
- **View:** HTML page showing the transcript.
- **Controller:** receives "GET /transcript", asks the model for data, picks the view.

## 5.3 Architectural Views (4 + 1 model, Kruchten)
- **Logical view:** key abstractions (classes).
- **Process view:** run time processes and interaction.
- **Development view:** how the software is split into modules for developers.
- **Physical view:** hardware and distribution.
- **+1 Scenarios (use cases):** tie the views together.

## 5.4 Architecture and Quality Attributes
- **Performance:** keep critical operations in few components; reduce communication.
- **Security:** layered architecture with the most critical assets in the inner layers.
- **Availability:** redundant components, fault tolerance.
- **Maintainability:** fine grained, loosely coupled, replaceable components.
- There are **trade offs**: e.g. more layers improve security and maintainability but can hurt performance.

## 5.5 Exam Tips
- Compiler phases or Unix `cat file | grep x | sort` → **pipe and filter**.
- Independent deployable services with their own databases → **microservices**.
- Separating data, display and input handling → **MVC**.
- Architecture decisions mainly shape **non functional** requirements.

---

# 6. Design Quality and Design Patterns

## 6.1 The Big Idea
Good design makes software **easy to understand, change and test**. Two key measures: **cohesion** and **coupling**.

### Real-life analogy: a kitchen
- **High cohesion:** each drawer holds one kind of thing (all spoons together).
- **Low coupling:** you can replace the stove without rebuilding the fridge.

## 6.2 Cohesion and Coupling
- **Cohesion:** how closely the parts **inside** one module belong together. Aim **high**.
- **Coupling:** how much modules **depend on each other**. Aim **low**.

### Cohesion types (worst → best)
Coincidental → Logical → Temporal → Procedural → Communicational → Sequential → **Functional** (best: does exactly one well defined task).

### Coupling types (worst → best)
**Content** (one module changes another's internals) → Common (shared global data) → External → Control (passing a flag that controls behaviour) → Stamp (passing a whole structure when only part is needed) → **Data** (passing only needed simple data) → No coupling.

## 6.3 Design Principles

### SOLID
- **S**ingle Responsibility: a class should have one reason to change.
- **O**pen/Closed: open for extension, closed for modification.
- **L**iskov Substitution: a subclass must be usable wherever its parent is expected, without breaking behaviour.
- **I**nterface Segregation: many small specific interfaces are better than one fat interface.
- **D**ependency Inversion: depend on abstractions (interfaces), not concrete classes.

### Others
- **DRY:** Don't Repeat Yourself.
- **KISS:** Keep It Simple.
- **YAGNI:** You Aren't Gonna Need It (do not build features "just in case").
- **Information hiding / encapsulation.**
- **Separation of concerns.**
- **Law of Demeter:** talk only to your immediate friends (avoid `a.getB().getC().doX()`).

### Code smells and refactoring
- Smells: long method, large class, duplicated code, long parameter list, feature envy, shotgun surgery, god class.
- **Refactoring:** improving internal structure **without changing external behaviour**. Needs good tests.

## 6.4 Design Patterns (Gang of Four, 23 patterns)
A **design pattern** is a reusable solution to a common design problem.

### Creational (how objects are created)
| Pattern | Use when | Example |
|---|---|---|
| **Singleton** | Exactly one instance, global access | Logger, configuration manager |
| **Factory Method** | Let subclasses decide which class to create | `ShapeFactory.create("circle")` |
| **Abstract Factory** | Create families of related objects | Light theme vs dark theme widgets |
| **Builder** | Build a complex object step by step | Building an HTTP request or a pizza order |
| **Prototype** | Create by cloning an existing object | Copying a document template |

### Structural (how objects are composed)
| Pattern | Use when | Example |
|---|---|---|
| **Adapter** | Make an incompatible interface work with yours | Plug adapter; wrap a third party payment API |
| **Decorator** | Add responsibilities dynamically without subclassing | Add milk, sugar to a coffee object; Java I/O streams |
| **Facade** | Simple front for a complex subsystem | `HomeTheatre.watchMovie()` turns on everything |
| **Composite** | Treat individual objects and groups uniformly (tree) | Files and folders |
| **Proxy** | Placeholder controlling access | Lazy loading images, access control |
| **Bridge**, **Flyweight** | Separate abstraction from implementation; share many small objects | |

### Behavioural (how objects interact)
| Pattern | Use when | Example |
|---|---|---|
| **Observer** | One change must notify many dependents | YouTube subscribers notified on upload; MVC views |
| **Strategy** | Swap algorithms at run time | Payment by card / JazzCash / EasyPaisa; sorting strategies |
| **Command** | Encapsulate a request as an object (undo, queue) | Undo/redo in an editor |
| **Iterator** | Traverse a collection without exposing internals | `for (x : list)` |
| **State** | Behaviour changes with internal state | Order, traffic light |
| **Template Method** | Fixed algorithm skeleton, subclasses fill in steps | Data import: open, parse, save |
| **Chain of Responsibility**, **Mediator**, **Visitor**, **Memento** | | |

## 6.5 Exam Tips
- Aim for **high cohesion, low coupling**.
- Only one instance → **Singleton**. Notify subscribers → **Observer**. Switch algorithm at run time → **Strategy**. Wrap incompatible interface → **Adapter**. Add features at run time by wrapping → **Decorator**. Simplify a subsystem → **Facade**.
- Refactoring does **not** change external behaviour.
- A subclass that throws an error for a method the parent supports violates **Liskov Substitution**.

---

# 7. Black Box Testing Techniques

## 7.1 The Big Idea
**Testing** is executing a program to find defects. It can show the **presence** of bugs, never their absence (Dijkstra). **Exhaustive testing is impossible**, so we choose test cases cleverly.

**Black box (functional / specification based) testing:** test **what** the system does using inputs and expected outputs, **without** looking at the code.

### Real-life analogy: testing a lift's weight limit
A lift is rated for 0 to 800 kg. Testing 100, 200, 300 and 400 kg tells you nothing new; they behave the same. Test a **typical** load once, then the **edges**: 800 kg (should work) and 801 kg (should refuse). Bugs love edges.

## 7.2 Equivalence Partitioning (EP)
Split all possible inputs into **partitions** (classes) the system should treat the same way. Test **one value from each** partition, including **invalid** partitions.

### Worked example: age 17 to 25 (whole numbers)

| Partition | Range | Valid? | Test value |
|---|---|---|---|
| P1 | below 17 | Invalid | 12 |
| P2 | 17 to 25 | Valid | 21 |
| P3 | above 25 | Invalid | 30 |

**3 test cases.** Also consider invalid types (letters, empty, negative) if the specification covers them.

## 7.3 Boundary Value Analysis (BVA)
Errors cluster at edges (`>` instead of `>=`, off by one). Test **just below, on, and just above** each boundary.

For 17 to 25: **16, 17, 25, 26**. (Some versions also include 18 and 24: the "3 value" approach gives 16, 17, 18, 24, 25, 26.)

### Combining both
A strong set: **12, 16, 17, 21, 25, 26, 30**.

### Worked example: marks to grade
Marks 0 to 100. A: 85 to 100, B: 70 to 84, C: 50 to 69, F: 0 to 49.
- Partitions: invalid (< 0), F, C, B, A, invalid (> 100) → **6 partitions**.
- Boundaries: −1, 0, 49, 50, 69, 70, 84, 85, 100, 101.

### Worked example: password length 8 to 16
- EP: 5 (invalid short), 12 (valid), 20 (invalid long).
- BVA: 7, 8, 16, 17.

## 7.4 Other Black Box Techniques
- **Decision table testing:** for combinations of conditions. n binary conditions → up to **2ⁿ** rules.
  - Example: loan approved if salary ≥ 50,000 **and** no default history. 2 conditions → 4 rules.
- **State transition testing:** test valid and invalid transitions (e.g. ATM card blocked after 3 wrong PINs).
- **Use case testing:** test main and alternative flows of each use case.
- **Pairwise (all pairs) testing:** cover every pair of parameter values with far fewer tests than all combinations.
- **Error guessing:** experience based (empty input, zero, very long strings, special characters).
- **Exploratory testing:** simultaneous learning, test design and execution.

## 7.5 Judging a Test Set (Test Adequacy)
When asked whether a set of tests (perhaps generated by an AI tool) is good enough, check:
- Does it cover **every valid partition**?
- Does it include **invalid** partitions?
- Does it test **each boundary** on both sides?
- Are **expected outputs** stated, not just inputs?
- Are there **duplicate** tests from the same partition that add nothing?

Example: tests 18, 19, 20, 21 for the 17 to 25 rule → **poor**: all in one partition, no invalid input, no boundary.

## 7.6 Exam Tips
- EP: **one value per partition** (valid and invalid).
- BVA: **just below, on, just above**.
- Black box needs only the **specification**, not the code.
- Decision table with n conditions → up to 2ⁿ columns.

---

# 8. Test Levels, White Box Testing and Test Strategies

## 8.1 Verification vs Validation
- **Verification:** "Are we building the product **right**?" (conforms to specification). Reviews, inspections, static analysis.
- **Validation:** "Are we building the **right** product?" (meets the customer's real needs). Acceptance testing, demos.

### Error, fault, failure
- **Error (mistake):** a human action that produces a wrong result (a programmer typo).
- **Fault (defect / bug):** the wrong code that results.
- **Failure:** the observable wrong behaviour when the fault is executed.

## 8.2 Test Levels

| Level | Tests | Who | Typical technique |
|---|---|---|---|
| **Unit** | One function / class in isolation | Developer | White box, mocks/stubs |
| **Integration** | Interfaces between modules | Developers / testers | Top down, bottom up, big bang |
| **System** | Whole system against requirements (functional + non functional) | Independent QA team | Black box |
| **Acceptance** | Meets the customer's needs; ready to release | Client / users | **Alpha** (at developer site), **Beta** (real users at their site), UAT |

### Integration approaches
- **Big bang:** combine everything at once. Hard to locate faults.
- **Top down:** start from the top modules; use **stubs** for lower modules not yet built.
- **Bottom up:** start from low level modules; use **drivers** to call them.
- **Sandwich:** both.

> Remember: **Stub** stands in for a module **being called**. **Driver** stands in for a module **that calls**.

## 8.3 White Box (Structural / Glass Box) Testing
Uses knowledge of the **code**.

### Coverage criteria (weakest → strongest)
- **Statement coverage:** every statement executed at least once.
- **Branch (decision) coverage:** every branch (true and false) of each decision taken. 100% branch ⇒ 100% statement (not the reverse).
- **Condition coverage:** each boolean sub condition takes true and false.
- **MC/DC:** each condition shown to independently affect the outcome (aviation software).
- **Path coverage:** every possible path; often infeasible with loops.

### Cyclomatic complexity (McCabe)
- **V(G) = E − N + 2P** (edges, nodes, connected components; P = 1 for one program).
- Or **V(G) = number of decision points + 1**.
- Or number of regions in the planar flow graph.
- It equals the number of **independent paths**, i.e. the **minimum number of test cases for basis path coverage**.
- Above 10 is often considered too complex.

#### Worked example
```
if (a > 0) {          // decision 1
  if (b > 0) x = 1;   // decision 2
  else x = 2;
}
while (i < n) i++;     // decision 3
```
V(G) = 3 + 1 = **4**.

Graph example: 9 edges, 7 nodes, 1 component → V(G) = 9 − 7 + 2 = **4**.

### Statement vs branch example
```
if (x > 10) y = 1;
print(y);
```
- One test x = 15 gives **100% statement** coverage.
- Branch coverage needs **x = 15 and x = 5** (2 tests).

## 8.4 Other Test Types
- **Regression testing:** re run existing tests after a change to check nothing else broke. Best automated (CI).
- **Smoke testing:** quick check that the main functions work after a new build ("does it switch on?").
- **Sanity testing:** narrow check that a specific fix works.
- **Performance testing:** **load** (expected traffic), **stress** (beyond limits until it breaks), **spike**, **endurance/soak**.
- **Security testing:** penetration testing, vulnerability scanning.
- **Usability testing**, **compatibility testing**, **recovery testing**.
- **Static testing:** reviews, walkthroughs, **inspections** (formal, with checklist and roles), static analysis tools. No code execution.
- **Mutation testing:** introduce small changes (mutants) into the code; a good test suite "kills" them. Mutation score = killed / total mutants.

## 8.5 Test Automation and TDD
- **Unit test frameworks:** JUnit, pytest, Jest.
- **Mocks / stubs / fakes** isolate the unit under test.
- **Test pyramid:** many fast unit tests, fewer integration tests, very few slow UI end to end tests.
- **CI:** every commit triggers an automated build and test run.

## 8.6 Testing Metrics
- **Defect density** = defects / size (e.g. per KLOC).
- **Defect removal efficiency (DRE)** = defects found before release / (before + after release).
- **Test coverage %** = items covered / total items.
- **Mutation score** = killed mutants / total mutants (excluding equivalent mutants).

### Worked example: DRE
Testing found 90 defects; customers later found 10. DRE = 90 / 100 = **90%**.

### Worked example: defect density
24 defects in 8,000 lines → 24 / 8 KLOC = **3 defects per KLOC**.

## 8.7 Exam Tips
- Right product = **validation**; product right = **verification**.
- Stub = called module; driver = calling module.
- Cyclomatic complexity = decisions + 1 = E − N + 2.
- Branch coverage subsumes statement coverage.
- After a bug fix, re run old tests → **regression testing**.
- Beta testing happens at the **customer's** site with real users.

---

# 9. Quality Assurance and Software Metrics

## 9.1 The Big Idea
**Quality Assurance (QA)** is about the **process**: setting standards and procedures so that quality is built in. **Quality Control (QC)** is about the **product**: finding defects (e.g. testing).

### Real-life analogy: a restaurant
- **QA:** hygiene rules, recipe standards, staff training.
- **QC:** tasting each dish before it leaves the kitchen.

## 9.2 Software Quality Attributes (ISO/IEC 25010)
Functional suitability, **performance efficiency**, compatibility, **usability**, **reliability**, **security**, **maintainability**, **portability**.

McCall's older model groups factors into product **operation**, product **revision**, and product **transition**.

## 9.3 Reviews and Inspections
- **Informal review:** quick look by a colleague.
- **Walkthrough:** author leads the team through the work.
- **Technical review:** peers check technical content.
- **Inspection (Fagan):** most formal. Roles: moderator, author, reader, recorder, inspectors. Uses checklists and records defects. Finds defects **early and cheaply**.
- **Code review / pull request review:** standard practice in modern teams.

## 9.4 Process Improvement Models
- **CMMI** (Capability Maturity Model Integration), five maturity levels:
  1. **Initial:** ad hoc, chaotic.
  2. **Managed:** basic project management (requirements, planning, tracking).
  3. **Defined:** organisation wide standard processes.
  4. **Quantitatively managed:** measured and controlled with statistics.
  5. **Optimising:** continuous process improvement.
- **ISO 9001:** quality management system standard.
- **Six Sigma:** reduce variation; target 3.4 defects per million opportunities.

## 9.5 Software Metrics
### Size
- **LOC / KLOC:** lines of code. Easy but language dependent.
- **Function points (FP):** size from the user's view (inputs, outputs, inquiries, internal files, external interfaces), adjusted by complexity. Language independent.

### Complexity and design
- **Cyclomatic complexity** (*Test Levels, White Box Testing and Test Strategies*).
- **CK (Chidamber & Kemerer) object oriented metrics:** WMC (weighted methods per class), **DIT** (depth of inheritance tree), **NOC** (number of children), **CBO** (coupling between objects), **RFC** (response for a class), **LCOM** (lack of cohesion in methods).
- Higher CBO and LCOM are **worse**.

### Reliability
- **MTTF:** mean time to failure. **MTTR:** mean time to repair. **MTBF = MTTF + MTTR**.
- **Availability = MTTF / (MTTF + MTTR)**.
- **POFOD:** probability of failure on demand. **ROCOF:** rate of occurrence of failures.

#### Worked example: availability
MTTF = 990 hours, MTTR = 10 hours. Availability = 990 / 1000 = **99%**.

## 9.6 Cost of Quality
Defects cost **more the later they are found**: a requirements error found in maintenance can cost **100 times** more than if found during requirements.

## 9.7 Exam Tips
- QA = process (prevent). QC = product (detect).
- Most formal review = **inspection**.
- CMMI Level 3 = **Defined**; Level 5 = **Optimising**.
- Availability = MTTF / (MTTF + MTTR).
- Function points are **language independent**; LOC is not.

---

# 10. Software Evolution and Maintenance

## 10.1 The Big Idea
Software keeps changing after release. **Maintenance** often takes **60% or more** of the total life cycle cost.

### Real-life analogy: owning a car
You buy it once, but for years you fix breakdowns, change tyres for the season, add a better music system, and service it to prevent problems.

## 10.2 Types of Maintenance

| Type | Purpose | Example | Share (typical) |
|---|---|---|---|
| **Corrective** | Fix bugs | Fee total calculated wrongly | ~20% |
| **Adaptive** | Adapt to a changed environment | New Android version, new tax law, new database | ~25% |
| **Perfective** | Add or improve features, performance | Add dark mode, speed up reports | ~50% (largest) |
| **Preventive** | Make future maintenance easier | Refactoring, updating documentation | ~5% |

## 10.3 Lehman's Laws (selected)
1. **Continuing change:** a system used in the real world must change or become progressively less useful.
2. **Increasing complexity:** as a system changes, its structure degrades unless work is done to prevent it.
3. **Continuing growth:** functionality must keep growing to keep users satisfied.
4. **Declining quality:** quality appears to decline unless the system is adapted to its environment.

## 10.4 Legacy Systems
Old systems still critical to the business (often COBOL, old databases).
Options: **scrap**, **keep maintaining**, **re-engineer**, or **replace**.

- **Reverse engineering:** analyse existing code to recover its design and specification.
- **Re-engineering:** restructure or rewrite to improve maintainability **without changing functionality** (source code translation, restructuring, modularisation, data re-engineering).
- **Forward engineering:** normal design → code.
- **Refactoring:** small, continuous re-engineering at the code level.

## 10.5 Technical Debt
Shortcuts taken now (quick hacks, no tests, poor design) that make future change slower and more expensive, like interest on a loan. Pay it back with refactoring.

## 10.6 Maintenance Process
Change request → impact analysis → release planning → change implementation → testing (including **regression**) → system release.

## 10.7 Exam Tips
- New OS version or new regulation → **adaptive**.
- Adding a new feature users asked for → **perfective**.
- Fixing a reported crash → **corrective**.
- Refactoring to avoid future problems → **preventive**.
- Perfective is usually the **largest** share.
- Recover design from code → **reverse engineering**.

---

# 11. Project Management and Estimation

## 11.1 The Big Idea
**Project management** makes sure software is delivered **on time, within budget, and with the required quality**. The classic **triple constraint**: scope, time, cost (quality in the middle).

### Real-life analogy: organising a wedding
Guest list (scope), date (time), budget (cost). Increase guests without moving the date or budget, and quality suffers.

## 11.2 Activities
Project planning, scheduling, estimation, risk management, people management, reporting and monitoring.

## 11.3 Estimation Techniques
- **Expert judgement** / **Delphi** (anonymous rounds of expert estimates until they converge).
- **Analogy:** compare with similar past projects.
- **Planning poker / story points** (Agile).
- **Function point analysis.**
- **Algorithmic: COCOMO.**

### Basic COCOMO (Boehm)
**Effort (person months) E = a × (KLOC)^b**, **Development time D = c × E^d**, People = E / D.

| Mode | a | b | c | d | Project type |
|---|---|---|---|---|---|
| **Organic** | 2.4 | 1.05 | 2.5 | 0.38 | Small team, familiar problem |
| **Semi detached** | 3.0 | 1.12 | 2.5 | 0.35 | Medium, mixed experience |
| **Embedded** | 3.6 | 1.20 | 2.5 | 0.32 | Tight hardware / regulatory constraints |

#### Worked example
Organic project of 32 KLOC.
- E = 2.4 × 32^1.05 ≈ 2.4 × 38.1 ≈ **91 person months**.
- D = 2.5 × 91^0.38 ≈ 2.5 × 5.55 ≈ **13.9 months**.
- Staff ≈ 91 / 13.9 ≈ **6.5 people**.

**COCOMO II** adds scale factors and cost drivers; it has Application Composition, Early Design and Post Architecture models.

### Function points (simplified)
UFP = Σ (count × weight) for External Inputs, External Outputs, External Inquiries, Internal Logical Files, External Interface Files.
**FP = UFP × VAF**, where **VAF = 0.65 + 0.01 × ΣFi** (14 general system characteristics, each rated 0 to 5).
VAF ranges from 0.65 to 1.35.

#### Worked example
UFP = 200, ΣFi = 42. VAF = 0.65 + 0.42 = 1.07. FP = 200 × 1.07 = **214**.

## 11.4 Scheduling
- **Work Breakdown Structure (WBS):** break the project into smaller deliverables and tasks.
- **Gantt chart:** bars over a calendar showing tasks and durations.
- **Network diagram (PERT / CPM):** tasks as nodes with dependencies.
- **Critical path:** the **longest path** through the network; determines the minimum project duration. Tasks on it have **zero slack (float)**. Delay on the critical path delays the project.
- **PERT estimate:** **E = (O + 4M + P) / 6**, where O = optimistic, M = most likely, P = pessimistic.

#### Worked example: PERT
O = 4 days, M = 6 days, P = 14 days. E = (4 + 24 + 14)/6 = **7 days**.

#### Worked example: critical path
Tasks: A (3 days), B (2, after A), C (4, after A), D (1, after B and C).
- Path A-B-D = 6; Path A-C-D = 8. **Critical path = A-C-D, 8 days**. Task B has slack 2 days.

### Brooks' law
"**Adding people to a late software project makes it later**" (training time + communication overhead). Communication paths in a team of n people = **n(n − 1)/2**. For 10 people: 45 paths.

## 11.5 Risk Management
1. **Risk identification:** technology, people, organisational, requirements, estimation risks.
2. **Risk analysis:** probability × impact (**risk exposure = P × loss**).
3. **Risk planning:** **avoid**, **minimise (mitigate)**, **transfer**, **accept**, contingency plans.
4. **Risk monitoring.**

#### Worked example
Risk: key developer leaves. Probability 0.3, cost if it happens PKR 600,000. Exposure = **PKR 180,000**.

Categories: **project risks** (schedule, resources), **product risks** (quality of software), **business risks** (market, management support).

## 11.6 Earned Value Management (basics)
- **PV** (planned value), **EV** (earned value), **AC** (actual cost).
- **Schedule variance SV = EV − PV** (negative = behind schedule). **SPI = EV/PV**.
- **Cost variance CV = EV − AC** (negative = over budget). **CPI = EV/AC**.

## 11.7 Exam Tips
- Longest path, zero slack → **critical path**.
- PERT: (O + 4M + P)/6.
- COCOMO uses **KLOC**; effort in **person months**.
- Brooks' law: adding people late makes it later.
- Risk exposure = probability × impact.

---

# 12. Configuration Management

## 12.1 The Big Idea
**Software Configuration Management (SCM)** controls **changes** to software artefacts (code, documents, builds) so the team always knows **what version** is where and **who changed what, when and why**.

### Real-life analogy: a shared family recipe book
Without rules, three cousins edit the biryani recipe at once and nobody knows which version is the real one. SCM is the rule: one master book, everyone records changes, and you can always go back to "Ami's original 2019 version".

## 12.2 SCM Activities
1. **Version control:** track versions of every file; branching and merging.
2. **System building:** compile and link components into a working system (build tools, CI).
3. **Change management:** handle change requests formally (submit → analyse → approve / reject by a **Change Control Board (CCB)** → implement → verify).
4. **Release management:** prepare and track versions released to customers.

## 12.3 Key Terms
- **Configuration item (CI):** any artefact under control (source file, design document, test script).
- **Baseline:** a formally reviewed and agreed version that changes only through change control (e.g. "Release 2.0 baseline").
- **Version:** an instance of an item that differs from others. **Release:** a version distributed to customers.
- **Codeline / mainline / trunk:** the main sequence of versions.
- **Branch:** an independent line of development. **Merge:** combine branches.
- **Tag:** a named reference to a specific commit (e.g. `v2.1.0`).

## 12.4 Version Control Systems
- **Centralised (CVCS):** one central server holds the history (SVN, CVS). Must be online to commit.
- **Distributed (DVCS):** every developer has the **full history** locally (**Git**, Mercurial). Commit offline, push later.

### Git essentials
| Command | Purpose |
|---|---|
| `git init` / `git clone` | Create / copy a repository |
| `git add` | Stage changes |
| `git commit` | Save a snapshot locally |
| `git push` / `git pull` | Send / receive changes from a remote |
| `git branch` / `git checkout` (`git switch`) | Create / move between branches |
| `git merge` | Combine branches |
| `git rebase` | Replay commits on top of another branch (linear history) |
| `git revert` | Make a new commit that undoes an earlier one (safe on shared branches) |
| `git log` / `git diff` / `git status` | Inspect history and changes |

- **Merge conflict:** two branches changed the same lines; a human must resolve.
- **Pull request / merge request:** propose merging a branch, with code review.

### Branching strategies
- **Git Flow:** main, develop, feature, release, hotfix branches.
- **Trunk based development:** short lived branches merged to main often, with CI and feature flags.

## 12.5 Semantic Versioning
**MAJOR.MINOR.PATCH** (e.g. 2.4.1).
- **MAJOR:** incompatible API changes.
- **MINOR:** new backward compatible features.
- **PATCH:** backward compatible bug fixes.

Example: from 2.4.1, a bug fix → **2.4.2**; a new compatible feature → **2.5.0**; a breaking change → **3.0.0**.

## 12.6 CI / CD
- **Continuous Integration:** developers merge often; every commit triggers an automated build and tests.
- **Continuous Delivery:** every change that passes is **ready** to release (manual approval to deploy).
- **Continuous Deployment:** every change that passes is **automatically** released to production.

## 12.7 Exam Tips
- Formally agreed version that needs change control → **baseline**.
- Every developer has full history → **distributed** VCS (Git).
- Approves change requests → **Change Control Board**.
- Undo a commit already pushed to a shared branch → `git revert` (not reset).
- Breaking API change → bump **MAJOR**.

---

# 13. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|-------|----------------|
| Process | Spiral = risk driven; V model pairs each phase with a test level; RUP = Inception, Elaboration, Construction, Transition |
| Agile | 4 values: individuals, working software, collaboration, responding to change |
| Scrum | PO prioritises backlog; SM removes impediments; Daily Scrum 15 min; Sprint 1 to 4 weeks |
| Agile | Velocity = average points per sprint; sprints needed = backlog / velocity |
| Requirements | Functional = what; Non functional = how well; must be verifiable |
| Requirements | User story: As a … I want … so that …; INVEST |
| Use cases | «include» = always; «extend» = optional |
| UML | ◆ composition (part dies with whole); ◇ aggregation; △ inheritance |
| Design | High cohesion, low coupling; functional cohesion best, content coupling worst |
| Design | SOLID; Singleton, Observer, Strategy, Adapter, Decorator, Facade, Factory |
| Testing | EP: one value per partition; BVA: below, on, above each boundary |
| Testing | Decision table: n conditions → 2ⁿ rules |
| Testing | V(G) = E − N + 2P = decisions + 1 |
| Testing | Branch coverage ⇒ statement coverage |
| Testing | Stub = replaces called module; Driver = replaces calling module |
| Metrics | DRE = pre release defects / total defects |
| Metrics | Defect density = defects / KLOC |
| Reliability | Availability = MTTF / (MTTF + MTTR); MTBF = MTTF + MTTR |
| CMMI | 1 Initial, 2 Managed, 3 Defined, 4 Quantitatively managed, 5 Optimising |
| Maintenance | Corrective (bugs), Adaptive (environment), Perfective (features, largest), Preventive |
| Estimation | COCOMO E = a·KLOC^b; D = c·E^d; Organic a = 2.4, b = 1.05 |
| Estimation | FP = UFP × (0.65 + 0.01·ΣFi) |
| Scheduling | PERT E = (O + 4M + P)/6; critical path = longest path, zero slack |
| Teams | Communication paths = n(n−1)/2; Brooks' law |
| Risk | Exposure = probability × loss |
| EVM | SV = EV − PV; CV = EV − AC; SPI = EV/PV; CPI = EV/AC |
| SCM | Baseline; CCB; Git = distributed; SemVer MAJOR.MINOR.PATCH |
