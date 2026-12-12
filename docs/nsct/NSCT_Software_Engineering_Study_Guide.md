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

All process models do the same four things. What changes from one model to another is **the order, how often they repeat, and how much is written down**. When an exam question describes a project, ask yourself three things:
- Are the requirements **stable or unclear**?
- How big is the **risk** (money, safety, new technology)?
- How **soon** does the customer need something working?

The answers point to the model.

### Why does it work like this?
Building software is mostly decision making. A wrong decision found early costs little to fix; the same decision found late means redoing everything built on top of it. Each process model is a different bet about **where the mistakes will come from**:
- Waterfall bets that the requirements are right, so it plans everything up front.
- Prototyping bets that the requirements are wrong, so it shows the customer something early.
- Spiral bets that the dangerous parts are the risks, so it studies them before every step.
- Incremental and DevOps bet that things will change, so they deliver small pieces often.

### Real-life analogy: building a house
- **Waterfall:** finish the full drawings, then foundation, then walls, then roof. No going back cheaply.
- **Incremental:** build one room, move in, then add the next room.
- **Prototyping:** build a cardboard model so the family can say "the kitchen is too small" before real bricks are laid.
- **Spiral:** before each phase, check what could go wrong (soil, budget, permits).

### Worked example: naming the activity
| What the team is doing | Basic activity |
|---|---|
| Interviewing the hospital about what the booking system must do | Specification |
| Designing the database and writing the code | Design and implementation |
| Hospital staff try the delivered system for a week before paying | Validation |
| Two years later, updating the app because tax slabs changed | Evolution |

## 1.2 Waterfall Model
Phases in strict sequence: **Requirements → Design → Implementation → Testing → Deployment → Maintenance**.
- Each phase produces documents and is "signed off" before the next starts.
- **Good for:** stable, well understood requirements; safety critical or contract based projects; large teams across sites.
- **Problems:** customers see working software **very late**; changes are expensive; real projects rarely flow in one direction.

### Why does it work like this?
Signed documents give everyone one agreed baseline. That helps a fixed-price contract (the documents say exactly what is being paid for) and helps teams in different cities (they all work from the same approved papers). The price is that nobody sees running software until near the end, so a misunderstood requirement is found during testing, after design and code were built on it.

### Analogy: a train timetable
A train leaves each station only when the previous stop is done. That is predictable and easy to plan, but if you realise at the last station that you boarded the wrong train, going back is slow and expensive.

### Worked example: the cost of finding a mistake late
Assume a defect costs Rs 1,000 to fix in requirements and the cost multiplies by 5 for each later phase. (The factor 5 is only an assumption for this example; the point is that it multiplies.)

| Phase where the defect is found | Working | Cost to fix |
|---|---|---|
| Requirements | 1,000 | Rs 1,000 |
| Design | 1,000 x 5 | Rs 5,000 |
| Implementation | 5,000 x 5 | Rs 25,000 |
| Testing | 25,000 x 5 | Rs 125,000 |

Waterfall usually finds requirement mistakes in testing, which is the most expensive row.

### Worked example: rework after a late discovery
Plan: requirements 5 weeks, design 8, coding 15, testing 6 (total 34). In week 3 of testing a requirements error is found; 25% of design and coding must be redone, and testing restarts.
1. Weeks already used: 5 + 8 + 15 + 3 = 31.
2. Rework: 0.25 x 8 = 2 (design) + 0.25 x 15 = 3.75 (coding) + 6 (testing again) = 11.75.
3. New total: 31 + 11.75 = **42.75 weeks**, almost 9 weeks late.

## 1.3 V Model
Waterfall with a **test level paired with each development phase**:

| Development (left side) | Testing (right side) |
|---|---|
| Requirements | Acceptance testing |
| System design | System testing |
| Architectural design | Integration testing |
| Module design | Unit testing |

Test plans are written early, while the matching phase is done. Used in safety critical domains (medical, automotive).

### Why does it work like this?
Each development phase makes a promise, and the matching test level checks that promise. Requirements promise what the user needs, so the user checks it in acceptance testing. Architectural design promises how the parts connect, so integration testing checks the connections. Module design promises what each unit does, so unit testing checks each unit. Writing the test plan while the phase is fresh forces the team to make each promise testable, and every requirement can be traced to a test (which regulators want).

### How to remember the pairs
Read the V from the outside in: the **top** of the left side meets the **top** of the right side. Requirements (top) ↔ Acceptance (top), Module design (bottom) ↔ Unit (bottom).

### Worked example: tracing a failed test
System testing shows two subsystems were given the same job.
1. System testing is paired with **system design**, so the fault started there.
2. Everything built on that design (architecture, modules, code, lower-level tests) may need rework.
3. So the V model still has late feedback like waterfall; the early test plans help find gaps in the documents, but running tests still comes after coding.

## 1.4 Incremental Development
- Build the system in **increments**; each adds functionality and is delivered or shown to the customer.
- Cheaper to change requirements; customers get value early.
- Risk: structure degrades as increments are added unless time is spent on **refactoring**.

### Why does it work like this?
Each increment is small, so a change of mind affects only the increments not yet built. The customer uses the early increments and gives feedback while there is still time to act on it. But each increment adds code onto a structure designed for a smaller system. If the team never stops to reshape the design (refactor), new features get bolted on and the code becomes slow and risky to change.

### Worked example: when does the customer first see working software?
Same 28 weeks of work, two plans.

| Plan | Working | First working software |
|---|---|---|
| Waterfall: 4 + 6 + 12 + 6 weeks | 4 + 6 + 12 + 6 = 28 | Week 28 |
| Incremental: 4 equal increments | 28 / 4 = 7 weeks each | Week 7 |

The customer sees working software 28 - 7 = **21 weeks earlier** with increments.

### Worked example: tracking delivered features
Each increment takes 6 weeks and delivers 12, 8, 10 and 10 of 40 features.

| Increment | Week | Features delivered so far |
|---|---|---|
| 1 | 6 | 12 |
| 2 | 12 | 12 + 8 = 20 (half the system) |
| 3 | 18 | 30 |
| 4 | 24 | 40 |

Half of the features are in users' hands by week 12; waterfall would show nothing until week 24.

## 1.5 Prototyping
- **Throwaway prototype:** quickly built to clarify requirements, then discarded.
- **Evolutionary prototype:** refined step by step into the final system.
- Best when requirements are unclear (especially user interfaces).
- Risk: the customer thinks the prototype is "almost finished".

| | Throwaway | Evolutionary |
|---|---|---|
| Purpose | Learn the requirements | Grow into the final system |
| Starts with | The **least** understood requirements | The **best** understood requirements |
| Quality of code | Quick shortcuts are fine (hard-coded data, no security) | Built carefully from the start |
| At the end | Thrown away; the real system is built properly | Becomes the product |

### Why does it work like this?
Many customers cannot describe what they want, but they can react to something they see ("the button should be here"). A prototype turns guesses into reactions. A throwaway prototype should explore what is least known, because that is where learning pays most. An evolutionary prototype becomes real code, so it starts with what is best known; building production code on guesses wastes work.

### Analogy: a tailor's paper pattern
A tailor cuts a paper pattern and holds it against you before cutting expensive cloth. The pattern is thrown away. Nobody would wear the paper pattern to a wedding, just as nobody should ship a throwaway prototype.

### Worked example: is a prototype worth its cost?
A misunderstood requirement found in acceptance testing would cost Rs 400,000 of rework. A throwaway prototype costs Rs 60,000 and would expose it during requirements, where the fix costs Rs 10,000.
1. Without prototype: Rs 400,000.
2. With prototype: 60,000 + 10,000 = Rs 70,000.
3. Saving: 400,000 - 70,000 = **Rs 330,000**.

## 1.6 Spiral Model (Boehm)
- Each loop of the spiral has four quadrants: **determine objectives → identify and resolve risks → develop and test → plan the next iteration**.
- **Risk driven**. Good for large, expensive, high risk projects.
- Needs risk assessment expertise; can be costly.

### Why does it work like this?
In a big, new, expensive project, the things most likely to sink it are risks: a technology that is too slow, a supplier that is late, a requirement nobody understood. The spiral puts risk analysis **before** development in every loop, so money is not spent building on top of an unchecked danger. A prototype built to test a doubtful technology belongs to the "identify and resolve risks" quadrant. For a small, low-risk project, this repeated analysis is overhead with little benefit.

### Worked example: which risk first?
Use **risk exposure = probability x loss**.

| Risk | Probability | Loss (Rs) | Exposure (Rs) |
|---|---|---|---|
| A | 0.2 | 5,000,000 | 0.2 x 5,000,000 = 1,000,000 |
| B | 0.5 | 1,500,000 | 0.5 x 1,500,000 = 750,000 |
| C | 0.1 | 8,000,000 | 0.1 x 8,000,000 = 800,000 |

Risk A has the highest exposure, so this loop tackles A first. Notice that B is the most likely and C has the biggest loss; neither alone decides the order.

### Worked example: is the fix worth it?
A risk has probability 0.4 and loss Rs 3,000,000. A Rs 200,000 prototype cuts the probability to 0.1. Risk reduction leverage = (exposure before - exposure after) / cost of the fix.
1. Before: 0.4 x 3,000,000 = 1,200,000.
2. After: 0.1 x 3,000,000 = 300,000.
3. Leverage: (1,200,000 - 300,000) / 200,000 = **4.5**. Above 1, so the prototype is worth funding.

## 1.7 Other Models
- **RAD (Rapid Application Development):** short cycles, reusable components, heavy user involvement.
- **Rational Unified Process (RUP):** iterative, four phases: **Inception, Elaboration, Construction, Transition**.
- **Component based / reuse oriented:** assemble the system from existing components (COTS).
- **DevOps:** combines development and operations; continuous integration (CI), continuous delivery / deployment (CD), automated testing and monitoring.

### RUP in a little more detail
| Phase | Main goal |
|---|---|
| Inception | Business case and scope: is the project worth doing? |
| Elaboration | Architecture baseline; tackle the biggest risks |
| Construction | Build and test most of the system |
| Transition | Move the system to its users |

The phases are **stages of the project**, not activities. Workflows such as requirements, design, implementation and test run in **every** phase; only the amount of effort changes (implementation peaks in Construction but also happens in Elaboration to build the architecture baseline).

### CI, continuous delivery and continuous deployment
| Practice | What happens |
|---|---|
| Continuous integration | Developers merge small changes into the shared main branch often; each merge triggers an automatic build and tests |
| Continuous delivery | The code is always ready to release; a person decides when to push it to production |
| Continuous deployment | Every change that passes the pipeline goes to production automatically, with no human approval |

### Why does DevOps work?
When developers hand code over a "wall" to a separate operations team with differently set-up servers, releases fail and each side blames the other. DevOps gives both groups shared ownership and one automated pipeline that builds, tests and deploys the same way every time. Releasing often also means each release is small: if a team makes 3 releases per working day, 5 days a week, then in 13 weeks it makes 3 x 5 x 13 = 195 releases, each carrying a tiny slice of the work, which is easy to test and roll back.

### Worked example: a pipeline that stops on failure (Python)
```python
stages = ["build", "unit tests", "integration tests", "deploy to staging", "deploy to production"]
results = {"build": True, "unit tests": True, "integration tests": False}
ran = []
for s in stages:
    ran.append(s)
    if not results.get(s, True):
        break
print(len(ran), ran[-1])   # prints: 3 integration tests
```
| Step | Stage | Passed? | ran |
|---|---|---|---|
| 1 | build | yes | [build] |
| 2 | unit tests | yes | [build, unit tests] |
| 3 | integration tests | no, break | [build, unit tests, integration tests] |

The broken change never reaches staging or production.

## 1.8 Choosing a Model

| Situation | Best model |
|---|---|
| Requirements fixed and clear, regulated industry | Waterfall / V model |
| Requirements unclear, UI heavy | Prototyping |
| High risk, large budget | Spiral |
| Need early releases, changing requirements | Incremental / Agile |
| Fast releases many times a day | DevOps with CI/CD |

### Scenario walk-throughs
1. **Insulin pump firmware.** Requirements fixed by the regulator, safety critical, every requirement must trace to a test. Stable + regulated + tests planned early → **V model**.
2. **Shopkeeper who says "I'll know it when I see it".** Requirements unclear, UI heavy → **throwaway prototype** of the screens first.
3. **National air-traffic system.** Huge budget, new technology, failure very costly → **spiral**.
4. **Admission portal needed in two months; fee module can wait.** Requirements mostly known, but early delivery needed → **incremental**: application form first.
5. **Software house that already owns tested login and payment components.** → **reuse oriented (component based)**.
6. **Hospital system: stable regulated core, but nurses cannot describe their screens.** Models can be **combined**: a throwaway prototype for the screens, then the V model for the regulated core.

## 1.9 Nature of Software, Professional Practice and Process Structure

### The nature of software
- Software is **developed (engineered), not manufactured**: cost is in design and development, not in copying.
- Software **does not wear out**, but it **deteriorates** because of changes: each change can introduce defects (the idealised failure curve is flat; the actual curve has spikes after every change).
- Most software is still **custom built**, though reuse and components are growing.
- **Software = programs + documentation + configuration data** (and the knowledge needed to operate it).

**Application domains:** system software, application software, engineering/scientific, embedded, product line, web and mobile apps, AI software, and **legacy** software.

**Generic vs customised products:** a generic product (MS Office, a mobile game) is specified by the developer; a customised product (a university's admission portal) is specified by the customer.

#### Why does software deteriorate if it never wears out?
Hardware failures rise with age because parts physically wear (the "bathtub" curve). Software has no parts to wear, so the idealised curve stays flat once early bugs are fixed. But software keeps changing: laws, platforms and users' needs change, so the system must evolve. Each change can bring side effects, so the actual curve spikes after every change. That is why a system that passed its tests ten years ago still needs a maintenance budget.

#### Worked example: engineered, not manufactured
A game costs Rs 30 million to build and sells one million copies. The cost per copy is about 30,000,000 / 1,000,000 = Rs 30, and almost all of that is development; copying one more download costs nearly nothing. A car factory, in contrast, pays for steel and labour for every car.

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

#### Worked example: applying the code
| Situation | Issue / principle | Right action |
|---|---|---|
| Employer asks you to hide a braking fault until after launch | Public comes first; the employer principle is limited by the public interest | Do not hide it |
| Manager asks you to sign a false "fully tested" report for a safety module | Public, Product, Judgement | Refuse and report the true state |
| Web developer takes a bank encryption contract without the skills, and hides it | Competence | Decline or be honest about the gap |
| Copying GPL code into a closed product and ignoring the licence | Intellectual property rights | Follow the licence or do not use the code |
| Sharing a former client's database design with a new employer | Confidentiality | Keep it private |

### Software engineering practice (Polya's problem solving, applied)
1. **Understand the problem** (communication, analysis).
2. **Plan a solution** (modelling, design).
3. **Carry out the plan** (code generation).
4. **Examine the result** (testing, quality assurance).

Example: a developer hears "we need a report" and starts coding a PDF generator, but the client wanted a live dashboard. Step 1 was skipped.

**Hooker's general principles** include: the reason it all exists is to provide value to users; keep it simple; maintain the vision; what you produce, others will consume; be open to the future; plan ahead for reuse; and think.

Example: a design team hands over models full of private abbreviations, and the coders lose two weeks decoding them. They forgot "what you produce, others will consume".

### Software process structure
A **generic process framework** has five **framework activities**:
1. **Communication** with stakeholders.
2. **Planning** (the project plan: tasks, risks, resources, schedule).
3. **Modelling** (requirements analysis and design).
4. **Construction** (code and test).
5. **Deployment** (deliver, support, get feedback).

**Umbrella activities** run across the whole project: project tracking and control, **risk management**, software quality assurance, technical reviews, measurement, **software configuration management**, reusability management, and work product preparation.

**Process flow** describes how the activities are ordered: **linear** (waterfall), **iterative** (repeat activities), **evolutionary** (each cycle produces a more complete version), **parallel** (activities overlap).

#### Analogy: a cricket match
The framework activities are the innings in order (bat, bowl, field). The umbrella activities are the umpire, the scorer and the weather watch: they are there the whole match, not one after another.

#### Worked example: spot the flow
| What the team does | Flow |
|---|---|
| Each activity once, in order, then release | Linear |
| Repeats modelling and construction to improve the same feature | Iterative |
| Each full cycle releases a more complete version | Evolutionary |
| Models the billing module while building the login module in the same weeks | Parallel |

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
- "Short cycles, reusable components, users sit with developers" → **RAD**.
- "Every passing change goes to production with no human approval" → **continuous deployment**.

## 1.11 Common Mistakes to Avoid
- Saying the V model writes test plans after coding. The plans are written **with** each matching phase; only running the tests comes later.
- Mixing up the V pairs. Architectural design ↔ integration testing; module design ↔ unit testing.
- Shipping a throwaway prototype because it "looks finished". Its shortcuts (no checks, no security) make it unfit for release.
- Picking the risk with the highest probability (or the biggest loss) first. Spiral ranks by **exposure = probability x loss**.
- Calling risk management or SCM a framework activity. They are **umbrella** activities.
- Thinking software wears out with age. It **deteriorates because of changes**.
- Believing RUP's phases are activities (coding only in Construction). Workflows run in every phase.
- Confusing continuous delivery (human decides when to release) with continuous deployment (automatic release).
- Using spiral for a small, low-risk project. Its risk analysis overhead is not worth it there.
- Thinking incremental structure stays clean by itself. Without **refactoring**, it degrades.
- Treating the employer's wishes as above public safety. **Public** is the first principle.

## 1.12 Check Yourself (answers below)
1. Which test level is paired with system design in the V model?
2. Risks: X has probability 0.3 and loss Rs 400,000; Y has probability 0.6 and loss Rs 150,000. Which should a spiral team resolve first, and why?
3. A 30-week project is split into 5 equal increments. When does the customer first get working software, and how much earlier is that than a waterfall plan that delivers at week 30?
4. Name two umbrella activities and two framework activities.
5. A team's prototype has hard-coded data and no security. The manager wants to ship it. What do you say?
6. Every change passing the pipeline goes to production with no approval. Is this continuous delivery or continuous deployment?

**Answers:**

1. System testing.
2. X: exposure 0.3 x 400,000 = 120,000, against Y: 0.6 x 150,000 = 90,000. X has the higher exposure, so it goes first, even though Y is more likely.
3. Each increment is 30 / 5 = 6 weeks, so working software arrives at week 6, which is 30 - 6 = 24 weeks earlier.
4. Umbrella: for example risk management and software configuration management (also SQA, technical reviews, measurement, project tracking, reusability management, work product preparation). Framework: for example communication and planning (also modelling, construction, deployment).
5. It was built as a throwaway prototype to learn requirements; its shortcuts make it unfit to ship. Discard it and build the real system properly.
6. Continuous deployment. Continuous delivery would still need a person to approve the release.

## 1.13 Quick Revision Box
- Four basic activities: specification, design and implementation, validation, evolution.
- Waterfall: strict phases with sign-off; good for stable, contract or regulated work; weakness: late feedback, costly change.
- V model: requirements ↔ acceptance, system design ↔ system, architectural design ↔ integration, module design ↔ unit; test plans written early.
- Incremental: early value, cheap change; needs refactoring or the structure degrades.
- Throwaway prototype: learn the least understood requirements, then discard. Evolutionary: start with the best understood, grow into the product.
- Spiral: objectives → risks → develop and test → plan next; rank risks by probability x loss; for large, high-risk projects.
- RAD: short cycles, reuse, heavy user involvement. RUP: Inception, Elaboration, Construction, Transition. Reuse oriented: assemble existing and COTS components.
- DevOps: CI (merge often, auto build and test), continuous delivery (always releasable), continuous deployment (automatic release).
- Software is engineered, not manufactured; it deteriorates through change, it does not wear out; software = programs + documentation + configuration data.
- Framework activities: communication, planning, modelling, construction, deployment. Umbrella: risk management, SQA, SCM, reviews, measurement and more.
- Process flows: linear, iterative, evolutionary, parallel.
- ACM/IEEE code: 8 principles, Public first. Responsibility issues: confidentiality, competence, IP rights, computer misuse.

---

# 2. Agile and Scrum

## 2.1 The Big Idea
**Agile** is a family of methods that deliver working software in **short iterations**, welcome changing requirements, and value close collaboration with the customer.

Think of the old way (plan-driven, like waterfall): write every requirement first, design everything, build everything, and show the customer the result a year later. If the customer's needs changed in that year, or the team misunderstood them, the mistake is found at the very end, when it is most expensive to fix.

Agile flips this. The team builds a **small, working piece** in a few weeks, shows it, learns from the feedback, and plans the next piece. Mistakes are found after weeks, not after a year.

> **How to study this chapter:** most NSCT questions on Agile are short scenarios ("a stakeholder asks for X mid-sprint, what happens?") or small calculations (velocity, forecasts, burndown). For each rule below, ask yourself *who* decides and *why*.

### The Agile Manifesto (2001): we value
1. **Individuals and interactions** over processes and tools.
2. **Working software** over comprehensive documentation.
3. **Customer collaboration** over contract negotiation.
4. **Responding to change** over following a plan.

The items on the right still have value; the items on the left are valued **more**.

**Reading "over" correctly.** "Over" means "more than", not "instead of". Agile teams still write documents, follow plans, use tools and sign contracts. They just do not let these things get in the way of the items on the left. "Agile bans documentation" is a classic wrong answer.

### Spotting the value in a scenario
| What happens in the story | Value it shows |
|---|---|
| Two people talk for two minutes instead of filing a ticket and waiting two days | Individuals and interactions over processes and tools |
| The team demos a working login screen instead of writing a 200-page design spec | Working software over comprehensive documentation |
| A rigid change-request clause is replaced by a weekly priority meeting with the client | Customer collaboration over contract negotiation |
| The client now wants the mobile layout first, so the backlog is reordered | Responding to change over following a plan |

**Tip:** look for *what is being traded away* in the story. A tool or procedure → value 1. A document → value 2. A contract term → value 3. A fixed plan → value 4.

### Selected Agile principles
- Satisfy the customer through **early and continuous delivery**.
- **Welcome changing requirements**, even late.
- Deliver working software **frequently** (weeks rather than months).
- Working software is the **primary measure of progress**.
- **Sustainable pace**; face to face conversation; simplicity; self organising teams; regular reflection.

### Why does it work like this?
- **Short iterations shrink the cost of being wrong.** If a wrong idea is discovered after two weeks, only two weeks of work is lost.
- **Working software is honest.** A plan can be "90% done" for months. A feature either works or it does not, so it is the best measure of progress.
- **Sustainable pace protects quality.** Tired people make more defects. Overtime gives a short boost, then defects rise and people leave. XP calls this the "40-hour week".
- **Face-to-face talk is fast.** A two-minute conversation beats a two-day ticket round trip.

### Real-life analogy: a wedding caterer tasting session
Instead of cooking 500 plates from a written menu and hoping, the caterer brings small samples every week, the family tastes and changes the spice level, and the final menu fits what they actually like.

### When Agile is not the best fit on its own
Agile works best when requirements are uncertain and the customer can give regular feedback. A **safety-critical, regulated system** (for example an insulin pump or flight control software) needs detailed up-front hazard analysis, specifications and traceability that regulators check. There a **plan-driven or hybrid** process (iterative work plus the required documents) is the safer choice. Very large teams spread across sites, and strict fixed-price, fixed-scope contracts, also make pure Agile harder.

## 2.2 Scrum
Scrum is the most popular Agile framework. It organises work into fixed-length **sprints**, with three accountabilities, five events and three artifacts.

### Roles (the Scrum Team)
- **Product Owner:** owns and **prioritises the Product Backlog**; represents the customer; maximises value.
- **Scrum Master:** servant leader; coaches the team on Scrum; **removes impediments**. Not a project manager.
- **Developers:** cross functional, self managing team (typically 10 or fewer people) that builds the increment.

### Who decides what? (the question behind most role MCQs)
| Decision | Who decides |
|---|---|
| **What** is built and in what **order** (Product Backlog order) | Product Owner |
| **How** to build it, who does which task, the size estimate | Developers |
| How many items fit in this sprint | Developers (with the Product Owner during Sprint Planning) |
| Getting a blocker removed (access, another team, a tool) | Scrum Master |
| Cancelling a sprint | Product Owner only |

### Analogy: a restaurant
The **Product Owner** is the owner who decides the menu and which dishes matter most. The **Developers** are the chefs who decide how to cook each dish and who cooks what. The **Scrum Master** is the kitchen coach who makes sure the kitchen runs smoothly and gets the broken oven fixed. A customer who wants a new dish talks to the owner, not to a chef in the middle of service.

### Events
| Event | Time box (for a 1 month sprint) | Purpose |
|---|---|---|
| **Sprint** | 1 to 4 weeks (fixed) | Container for all work; produces a usable increment |
| **Sprint Planning** | up to 8 hours | Decide sprint goal and select backlog items |
| **Daily Scrum** | **15 minutes** | Inspect progress towards the sprint goal, plan the next 24 hours |
| **Sprint Review** | up to 4 hours | Show the increment to stakeholders, get feedback |
| **Sprint Retrospective** | up to 3 hours | Improve the team's process |

**Shorter sprints, shorter events.** The limits above are for a one-month sprint. For shorter sprints the events are usually shorter. A common convention scales them in proportion: a two-week sprint gets up to 8 / 2 = **4 hours** of planning, 4 / 2 = **2 hours** of review and 3 / 2 = **1.5 hours** of retrospective. The **Daily Scrum stays 15 minutes** for every sprint length. Do not halve it.

**Review versus Retrospective.** Both happen at the end of a sprint, so students mix them up.
- **Review** = the **product**. Stakeholders are invited. "Here is what we built; what do you think?"
- **Retrospective** = the **process**. Just the Scrum Team. "How did we work; what will we improve?"

### Artifacts
- **Product Backlog:** ordered list of everything the product might need. Owned by the Product Owner.
- **Sprint Backlog:** items chosen for this sprint + the plan to deliver them. Owned by the Developers.
- **Increment:** the usable, "Done" product at the end of the sprint.
- **Definition of Done (DoD):** shared checklist that an item must meet to be "Done" (coded, reviewed, tested, documented).

### Why the Definition of Done matters
"Done" must mean the same thing to everyone, or progress reports become guesses. If one developer calls "it runs on my laptop" Done while another means "reviewed and tested", the velocity numbers mean nothing. An item that misses even one DoD check is **not Done**: it is not shown as part of the increment and earns **no** points. There is no "half Done".

Lowering the DoD to "deliver more points" is a trap: the skipped review and testing do not disappear, they become **hidden undone work and technical debt** that will cost more later.

### Key rules
- During a sprint, **no changes that endanger the sprint goal**. Scope can be clarified with the Product Owner.
- Only the **Product Owner** can cancel a sprint.

### Worked scenarios: applying the rules step by step
**Scenario 1: a request arrives mid-sprint.** A senior manager emails a developer: "Add an Export to PDF button this week."
1. Is the requester the Product Owner? No.
2. Who orders the Product Backlog? The Product Owner.
3. So the developer politely sends the request to the Product Owner, who adds it to the **Product Backlog** and decides its position, usually for a **future** sprint. Adding it directly to the current sprint could endanger the sprint goal.

**Scenario 2: the sprint goal becomes pointless.** The goal is "launch the summer sale page", and halfway through the company cancels the sale.
1. Does the sprint goal still make sense? No, it is obsolete.
2. Who may cancel a sprint? Only the Product Owner.
3. So the Product Owner may cancel the sprint. Done items are reviewed, unfinished items go back to the Product Backlog, and a new Sprint Planning starts.

**Scenario 3: the team over-committed.** One week in, the Developers see they cannot finish every item.
1. Can the Sprint Backlog change? Yes, as long as the sprint goal is not endangered.
2. So the Developers talk to the Product Owner and agree which lower-value items to drop or defer. They do **not** work unsustainable overtime, and they do **not** lower the DoD.

**Scenario 4: an item is not Done at the end of the sprint.**
1. The sprint is **not** extended; its length is fixed.
2. The item is not presented as Done at the Review.
3. It returns to the Product Backlog, and the Product Owner reorders it (often to the top for the next sprint). It adds **zero** points to this sprint's velocity.

**Scenario 5: the Daily Scrum runs 40 minutes** because two developers debug a database problem while everyone waits. Keep the event to 15 minutes; the two meet straight after to solve the problem.

**Scenario 6: a "Scrum Master" assigns tasks every morning** and asks for hourly reports. That is command-and-control management. The Developers self-manage; the Scrum Master serves and coaches.

## 2.3 Measuring Progress
- **Story points:** relative size estimates (often Fibonacci: 1, 2, 3, 5, 8, 13).
- **Planning poker:** team estimates together with cards to avoid anchoring.
- **Velocity:** story points completed per sprint (average of recent sprints).
- **Burndown chart:** remaining work (y) against time (x); should slope down to zero.
- **Burnup chart:** completed work rising towards total scope.

### Why relative points and not hours?
People are bad at saying "this will take 13 hours" but good at saying "this is about twice as big as that". An 8-point story is about 8 / 2 = **4 times** the size of a 2-point story. Points are **not** hours, days or people.

The **Fibonacci** scale has gaps that grow as items get bigger (1 to 2 is small, 8 to 13 is large). That matches reality: big items are less certain, so arguing "11 or 12?" is false precision. (The Scrum Guide itself does not require story points or any scale; they are a common team practice.)

Because each team picks its own reference stories, **one team's points cannot be compared with another team's**. Team A's 40 points per sprint does not mean it is twice as productive as Team B's 20.

### Planning poker step by step
1. The Product Owner reads a story and answers questions.
2. Each developer privately chooses a card.
3. **Everyone reveals at once**, so nobody is anchored by the first number said aloud.
4. If the cards differ widely (say 3, 3, 5, 13), the **lowest and highest** voters explain their thinking. The 13 voter may know about a hidden risk; the 3 voter may know a simpler approach.
5. Everyone votes again until the team agrees.

Do **not** just average (3 + 3 + 5 + 13) / 4 = 6: that throws away the most useful information, the disagreement.

### Worked example: velocity
Last three sprints completed 21, 24 and 27 points. Velocity ≈ (21 + 24 + 27)/3 = **24**. A backlog of 120 points needs about 120/24 = **5 sprints**.

### Worked example: always round a forecast up
Last three sprints: 26, 30 and 31 points. Backlog: 170 points.

| Step | Working | Result |
|---|---|---|
| Average velocity | (26 + 30 + 31) / 3 = 87 / 3 | 29 points |
| Sprints needed | 170 / 29 | 5.86 |
| Round up | a part sprint is still a sprint | **6 sprints** |

Check: 5 sprints would deliver only 5 × 29 = 145 points, which is less than 170. With two-week sprints, 6 sprints is 6 × 2 = 12 weeks. Always convert sprints to weeks when the question asks for time.

### Worked example: a range forecast
Backlog 144 points; slowest recent sprint 18 points; fastest 24 points.
- Best case: 144 / 24 = **6 sprints**.
- Worst case: 144 / 18 = **8 sprints**.

An honest forecast says "6 to 8 sprints". A single number (144 / 21 ≈ 6.9) hides the uncertainty.

### Worked example: only Done work counts
A sprint finishes items of 5, 8, 3 and 8 points to the DoD. A 13-point item is "about 90% done".

| Item | Points | Done? | Counts |
|---|---|---|---|
| A | 5 | Yes | 5 |
| B | 8 | Yes | 8 |
| C | 3 | Yes | 3 |
| D | 8 | Yes | 8 |
| E | 13 | No (90%) | 0 |
| **Velocity** | | | **24** |

Giving 90% credit (24 + 0.9 × 13 = 35.7) would make the team look faster than it really is, and every future forecast would be too optimistic.

### Worked example: adjusting velocity for capacity
A team of 5 developers averages 40 points in a 10-day sprint, which is 5 × 10 = 50 developer-days. Next sprint, one developer is on leave for all 10 days and another is away for 5 days.

| Step | Working | Result |
|---|---|---|
| Points per developer-day | 40 / 50 | 0.8 |
| Available developer-days | 50 − 10 − 5 | 35 |
| Planned points | 35 × 0.8 | **28** |

Here is the same calculation in Python, the kind of short script a team might use:

```python
# Python: capacity-adjusted velocity
velocity, normal_days = 40, 5 * 10
available = normal_days - 10 - 5
print(velocity / normal_days * available)   # 28.0
```

### Velocity is a planning tool, not a target
If management says "raise velocity by 20%", the team can (often without meaning to) give bigger estimates to the same work. Velocity rises from 30 to 36 (36 / 30 = 1.2), but users get no more features. This is called **point inflation**. Use velocity to forecast your own team's future, never to rank teams or set targets.

### Reading a burndown chart
The **ideal line** is a straight line from the total work on day 0 to zero on the last day.

**Worked example.** A 10-day sprint starts with 60 points. Ideal burn = 60 / 10 = 6 points per day.

| End of day | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Ideal remaining | 60 | 54 | 48 | 42 | 36 | 30 |
| Actual remaining | 60 | 58 | 52 | 52 | 44 | |
| Gap (actual − ideal) | 0 | 4 | 4 | 10 | 8 | |

At the end of day 4 the team has 44 − 36 = **8 points more** left than the ideal, so it is **8 points behind**. (More work left than ideal = behind. Less work left = ahead.)

**What the shape tells you:**
| Shape of the actual line | Most likely meaning |
|---|---|
| Close to the ideal line | Good, steady progress |
| Flat for several days while people are busy | Items started but not Done (too big, stuck in testing) |
| Jumps **up** | Work was added or re-estimated upward mid-sprint |
| Drops in one big step at the end | Items were finished in a rush at the end (hidden risk) |

**Worked example: the rate needed to catch up.** A 10-day sprint starts with 50 points; at the end of day 6, 35 points remain.
1. Days left = 10 − 6 = 4.
2. Needed rate = 35 / 4 = **8.75 points per day**.
3. Pace so far = (50 − 35) / 6 = 2.5 points per day.

The team would need to go more than three times faster. That is a signal to renegotiate scope with the Product Owner now, not on the last day.

### Reading a burnup chart
A burnup has **two** lines: completed work (rising) and total scope. If the scope line rises, you see scope growth directly, which a burndown hides.

**Worked example.** The team completes a steady 20 points per sprint, so after sprint 3 it has done 60 points. Meanwhile scope grew from 200 to 260 points.
- Remaining = 260 − 60 = 200 points.
- More sprints needed = 200 / 20 = **10** (if scope stops growing).

The chart shows the delay comes from **scope growth**, not from a slow team. Using the old scope (200 − 60) / 20 = 7 would be wrong.

## 2.4 Other Agile Methods
- **Extreme Programming (XP):** pair programming, **test driven development (TDD)**, continuous integration, small releases, refactoring, collective code ownership, simple design, on site customer.
- **Kanban:** visual board (To Do, In Progress, Done) with **work in progress (WIP) limits**; continuous flow, no fixed sprints.
- **Lean:** eliminate waste, deliver fast, build quality in.
- **Feature Driven Development (FDD)**, **DSDM**, **Crystal**.

### XP: match the problem to the practice
| Problem | XP practice that targets it |
|---|---|
| Monthly merges cause days of conflicts and broken builds | **Continuous integration**: merge small changes at least daily, with an automated build and tests |
| Only one person knows the payment module | **Collective code ownership** and **pair programming** |
| Code keeps getting messier over time | **Refactoring** (protected by tests) |
| Bugs found late, fixes break other features | **TDD** and automated tests |
| Requirements questions wait days for an answer | **On-site customer** |
| Team burns out after long overtime | **Sustainable pace** (40-hour week) |

Scrum describes how to **organise** the work but prescribes no engineering practices. Many teams use **Scrum for management plus XP for engineering**. A team with good sprints but buggy code and painful releases usually needs XP practices, not more meetings.

### Kanban: WIP limits and flow
Kanban has no sprints. Work flows across the board and people **pull** a new card only when they have capacity. A **WIP limit** caps how many cards a column may hold.

**Why limit WIP?** Starting many things at once means switching between them and finishing nothing. With a limit, the rule becomes "**stop starting, start finishing**".

**Scenario.** "In Progress" has a WIP limit of 3 and holds 3 cards. A developer becomes free. The right move is to **help finish** a card already in progress or further along (pair, review, test), not to pull a fourth card, not to raise the limit, and not to start hidden work.

**Kanban fits** work that arrives unpredictably, like a support team handling urgent bugs every day; waiting two weeks for the next sprint would be too slow.

### Little's Law (a Kanban calculation)
**Average lead time = average WIP / throughput**

- WIP 12 items, throughput 3 items per day → lead time = 12 / 3 = **4 days**.
- Want lead time ≤ 2 days with throughput 5 per day → WIP ≤ 2 × 5 = **10 items**.

So lowering WIP (with the same throughput) shortens lead time.

**Cumulative flow diagram (CFD).** Each band shows how many items sit in a stage over time. A band that keeps getting **wider** (say "Testing") means items enter faster than they leave, so that stage is a **bottleneck**.

### Lean: waste
Lean asks: does this step add value for the customer? If not, it is waste. Common software wastes: **waiting/delays** (a finished feature sitting three weeks for a manual sign-off), partially done work, extra features nobody asked for, handoffs, task switching and defects.

### TDD cycle: Red → Green → Refactor
1. Write a failing test (red).
2. Write just enough code to pass (green).
3. Clean up the code without changing behaviour (refactor).

### Worked example: one TDD cycle in Python
```python
# Python. Step 1 (red): write the test first. It fails, because discount() does not exist yet.
def test_discount():
    assert discount(1000) == 900

# Step 2 (green): write just enough code to pass.
def discount(price):
    return price * 0.9

# Step 3 (refactor): improve names and structure; run the tests again; they must stay green.
RATE = 0.10
def discount(price):
    return price * (1 - RATE)
```

Tracing a red result. A first version of a leap-year check:

```python
# Python
def is_leap(y):
    return y % 4 == 0

tests = [(2024, True), (1900, False), (2000, True)]
failed = [y for y, want in tests if is_leap(y) != want]
print(failed)
```

| Year | is_leap(y) | Expected | Pass? |
|---|---|---|---|
| 2024 | 2024 % 4 == 0 → True | True | Yes |
| 1900 | 1900 % 4 == 0 → True | False | **No** |
| 2000 | 2000 % 4 == 0 → True | True | Yes |

It prints `[1900]`. The suite is still red, so the developer adds the 100 and 400 rules (green) before tidying the code (refactor).

**Why test first?** The failing test proves the test can actually catch the missing behaviour, and it forces you to decide what "correct" means before writing code. Refactoring is safe because the tests tell you at once if behaviour changed.

## 2.5 Exam Tips
- Prioritises the backlog → **Product Owner**. Removes impediments → **Scrum Master**.
- Daily Scrum is **15 minutes**.
- Pair programming and TDD → **XP**. WIP limits → **Kanban**.
- Agile favours **working software** over documentation, but documentation is not banned.

## 2.6 Common Mistakes to Avoid
1. **Reading "over" as "instead of".** The right-hand Manifesto items still have value.
2. **Halving the Daily Scrum for shorter sprints.** It is 15 minutes for every sprint length.
3. **Calling the Scrum Master a project manager.** The Scrum Master coaches and removes impediments; the Developers self-manage.
4. **Mixing up the backlogs.** Product Backlog → Product Owner. Sprint Backlog → Developers.
5. **Giving partial credit.** An item that misses the DoD earns zero points, even at 90%.
6. **Rounding a forecast down.** 5.86 sprints means 6 sprints.
7. **Forgetting to convert sprints to weeks** when the question asks for time.
8. **Treating points as hours** or comparing velocity between teams.
9. **Reading a burndown upside down.** More work left than the ideal line means behind, not ahead. A rising line means scope was added.
10. **Extending a sprint** to finish work. Sprint length is fixed; unfinished work goes back to the Product Backlog.
11. **Holding process talk in the Review.** Process improvement belongs in the Retrospective.
12. **Multiplying in Little's Law.** Lead time = WIP ÷ throughput.

## 2.7 Check Yourself (answers below)
1. A stakeholder asks a developer to add a feature mid-sprint. Who decides where it goes, and in which backlog?
2. A team's last four sprints delivered 17, 23, 20 and 24 points. The backlog is 105 points. What is the velocity, and how many sprints are needed?
3. A 10-day, 80-point sprint has 56 points left at the end of day 4. Is the team ahead or behind the ideal line, and by how much?
4. Which method fits a support team that gets urgent tickets at random times every day, and why?
5. A Kanban team holds 15 items in progress on average and finishes 5 per day. What is the average lead time?
6. Put these TDD steps in order: refactor, write a failing test, write just enough code.

**Answers:**

1. The Product Owner decides. It goes into the Product Backlog, usually for a future sprint.
2. Velocity = (17 + 23 + 20 + 24) / 4 = 84 / 4 = 21. Sprints = 105 / 21 = 5.
3. Ideal remaining = 80 − 4 × 8 = 48. Actual is 56, so the team is 56 − 48 = 8 points behind.
4. Kanban: continuous flow and WIP limits let urgent work start as soon as there is capacity, without waiting for the next sprint.
5. Lead time = 15 / 5 = 3 days.
6. Write a failing test, write just enough code, refactor (red, green, refactor).

## 2.8 Quick Revision Box
- Manifesto: individuals > processes/tools; working software > documentation; collaboration > contracts; responding to change > plan. Right side still has value.
- Working software is the primary measure of progress; keep a sustainable pace.
- Product Owner: orders the Product Backlog, maximises value, only one who can cancel a sprint. Scrum Master: servant leader, removes impediments, not a PM. Developers: self-managing, own the Sprint Backlog and estimates.
- Time boxes (1-month sprint): Planning 8 h, Daily Scrum 15 min (always), Review 4 h, Retro 3 h. Sprint 1 to 4 weeks, fixed.
- Review = product with stakeholders. Retrospective = process, team only.
- DoD: shared checklist; not Done = zero points, not in the increment.
- Velocity = average Done points per sprint; forecast = backlog ÷ velocity, rounded **up**; range = backlog ÷ fastest to backlog ÷ slowest.
- Capacity: velocity × (available developer-days ÷ normal developer-days).
- Burndown: ideal = total ÷ days per day; above ideal = behind; rising = scope added. Burnup shows scope growth as its own line.
- XP: TDD, pairing, CI, refactoring, collective ownership, small releases. Kanban: WIP limits, pull, continuous flow. Lean: eliminate waste.
- Little's Law: lead time = WIP ÷ throughput.
- TDD: Red → Green → Refactor.

---

# 3. Requirements Engineering

## 3.1 The Big Idea
**Requirements** describe what the system should do and the constraints it must satisfy. Most failed projects fail because of **wrong or missing requirements**, and errors found late cost far more to fix.

Requirements engineering (RE) is the work of **finding out, writing down, checking and managing** those requirements. It answers one question before any code is written: *"What exactly are we building, and how will we know it is right?"*

### Real-life analogy: a tailor
A tailor who does not measure carefully, and does not ask whether you want a kurta for a wedding or for daily wear, will stitch the wrong thing beautifully.

The tailor story already contains the whole chapter:
- **Asking** what the kurta is for = **elicitation**.
- **Writing the measurements** on a slip = **specification**.
- **A trial fitting** before the final stitching = **validation**.
- **The customer changes their mind** about the collar = **requirements management** (change control).

### Why do late errors cost so much more?
A wrong requirement is copied into everything built after it: the design, the code, the tests, the user manual and the training. Fixing it in the review stage means editing one sentence. Fixing it after release means changing all of those, re-testing, re-deploying, and sometimes repairing damaged data.

**Worked example (rule of thumb).** Many textbooks give a relative cost of fixing one defect of roughly 1 in requirements, about 5 in design, about 10 in coding, about 20 in testing and up to 100 after release. The exact numbers vary by source, but the pattern (a steep rise) does not. Using these numbers:

| Defect found in | Defects | Cost each | Cost |
|---|---|---|---|
| Requirements review | 8 | 1 | 8 |
| After release | 2 | 100 | 200 |
| **Total** | 10 | | **208** |

If all 10 had been caught in the review, the total would have been just 10. Two missed defects made up almost all of the cost.

> **How to study this chapter:** most NSCT questions here are short scenarios: "classify this requirement", "what is wrong with this requirement?", "which elicitation technique fits?", "include or extend?". For each worked example, cover the answer and decide first.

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

### Why split requirements into these two groups?
- **Functional** requirements are tested one feature at a time: "Can I register? Yes or no."
- **Non-functional** requirements usually apply to the **whole system** and are tested by measuring it: load tests, uptime logs, usability timings, security checks.
- Non-functional requirements often **decide the architecture**. "10,000 concurrent users" may force load balancing; "99.99% availability" may force duplicate servers. Missing one of them can make a system that "works" but is useless.

### Analogy: a car
- Functional: the car can **start, steer, brake and carry 5 people**.
- Non-functional: it goes from **0 to 100 km/h in 10 seconds**, uses **5 litres per 100 km**, and gets a **5-star safety rating**.
Two cars can have the same functions and very different qualities.

### The one-question test
Ask: **"Is this a service the system performs, or a measure of how well or under what limits it performs?"**
- A service with an input and a result → **functional**.
- A speed, amount, percentage, platform, ease or protection level → **non-functional**.

### Worked example: classify eight statements
| Statement | Type | Why |
|---|---|---|
| The app shall let a customer track an order on a map. | Functional | A service the customer uses |
| The app shall send a push notification when the order is dispatched. | Functional | A behaviour triggered by an event |
| 95% of payments shall be confirmed within 3 seconds. | Non-functional: performance | A time limit |
| A cashier with no training shall process a refund in under 2 minutes. | Non-functional: usability | Time for a **person** to learn and finish a task |
| The app shall run on Android 10+ and iOS 15+. | Non-functional: portability | Platforms it must run on |
| The app shall support 20,000 users online at once. | Non-functional: scalability | An amount of load |
| Card data shall be stored only in encrypted form. | Non-functional: security | A constraint on how data is kept |
| Transfers above Rs 1 million shall be reported to the State Bank within 24 hours, as regulations require. | Domain requirement (asks for a function) | Its **source** is the banking law |

### Tricky case: security does not always mean non-functional
"The system shall **record every change** to a student's marks with the user ID and time" is **functional**. It describes something the system *does* (writes an audit entry), even though its purpose is security. Compare:
- "The system shall let an administrator **unlock** a locked account." → functional (a service).
- "Passwords shall be stored only as **salted hashes**." → non-functional (a constraint on how).
- "All traffic shall use **TLS 1.2 or higher**." → non-functional (a constraint on how).

**Rule:** the *content* of the statement decides the type, not its *purpose*.

### Tricky case: usability vs performance
- "A first-time user shall register in under 3 minutes" → **usability** (the clock measures a person working).
- "The registration page shall load in under 2 seconds" → **performance** (the clock measures the system).

### User requirements vs system requirements
| User requirement | System requirement |
|---|---|
| Written for customers and managers | Written for developers and testers |
| Natural language, high level | Detailed, precise, often numbered |
| "Managers should be able to see who tried to log in to staff accounts." | "After a failed login the server shall write the user ID, IP address and UTC time to the audit log." |

One user requirement usually becomes **several** system requirements.

### Worked example: availability numbers
Availability is a percentage of time. To turn it into allowed downtime, multiply the period by the **missing** percentage.

A 365-day year has 365 × 24 = **8,760 hours** = **525,600 minutes**. A 30-day month has **720 hours** = **43,200 minutes**.

| Availability | Downtime share | Per year | Per 30-day month |
|---|---|---|---|
| 99% | 1% | 87.6 hours | 7.2 hours |
| 99.5% | 0.5% | 43.8 hours | 3.6 hours |
| 99.9% | 0.1% | 8.76 hours | 43.2 minutes |
| 99.95% | 0.05% | 4.38 hours | 21.6 minutes |
| 99.99% | 0.01% | about 52.6 minutes | about 4.3 minutes |
| 99.999% | 0.001% | about 5.26 minutes | about 26 seconds |

Step by step for 99.9% per month: 43,200 × 0.001 = **43.2 minutes**. So a weekly 1-hour maintenance window, if it counts as downtime, already breaks a 99.9% monthly target.

**Shortcut:** every extra "9" divides the allowed downtime by 10.

## 3.3 The Requirements Engineering Process
1. **Feasibility study:** is it worth doing? (technical, economic, operational, schedule).
2. **Elicitation:** gather requirements from stakeholders.
3. **Analysis:** organise, prioritise, resolve conflicts.
4. **Specification:** write them down (SRS document, user stories).
5. **Validation:** check they are what the customer really wants.
6. **Management:** handle changes; keep **traceability**.

### Why this order?
- There is no point gathering requirements for a project that should not exist, so **feasibility** comes first.
- You must **collect** wishes before you can **sort** them, and sort them before you **write** them, otherwise the SRS fills with duplicates and contradictions.
- You can only **validate** something that has been written down.
- **Management** is not a final step; it runs for the whole project, because requirements keep changing.

In practice the steps repeat in cycles (especially in Agile), but each cycle still follows this logic.

### The four feasibility questions
| Type | Question | Example |
|---|---|---|
| Technical | Can it be built with available technology and skills? | Can face recognition work with our cameras? |
| Economic | Do the benefits outweigh the costs? | Will the app save more than it costs? |
| Operational | Will people use it, and does it fit how the organisation works? | Will nurses accept tablets at the bedside? |
| Schedule | Can it be finished in time? | Can it be live before admissions open? |

### Stakeholders
A **stakeholder** is anyone who uses, pays for, or is affected by the system: users, customers, managers, regulators, support staff, even the people whose data it holds. Missing a stakeholder group is a classic cause of failure.

**Scenario:** an attendance app is specified by interviewing only the principal. Teachers, who mark attendance every day, find it too slow on their phones and refuse to use it. The requirement "a class of 40 can be marked in under 1 minute on a phone" was never captured because the people who needed it were never asked.

### Elicitation techniques
- **Interviews** (open or closed).
- **Questionnaires / surveys** (many users, quick).
- **Observation / ethnography** (watch people work; reveals tacit knowledge).
- **Workshops / JAD sessions.**
- **Prototyping.**
- **Document analysis** of existing forms and systems.
- **Use cases and scenarios.**

### Why so many techniques?
Each technique finds a different kind of knowledge:
- Some knowledge people can **say** when asked → interviews, questionnaires.
- Some knowledge they **do without thinking** (tacit knowledge) → only observation reveals it.
- Some knowledge is **written down** → document analysis.
- Some needs only appear when people **see something** → prototyping.
- Some needs **conflict between groups** → workshops bring them together to agree.

### Analogy: a doctor
A doctor **asks** about symptoms (interview), uses a **form** in the waiting room (questionnaire), **watches** how you walk (observation), reads your **old reports** (document analysis) and may try a **trial treatment** to see how you respond (prototype). A good doctor uses several.

### Choosing a technique: the decision table
| If the situation says... | Best technique | Why the others are weaker |
|---|---|---|
| Thousands of users, many places, little time or money | **Questionnaire** | Interviews and observation cannot cover so many people |
| "They do it without thinking", hidden workarounds | **Observation / ethnography** | People cannot report what they do not notice |
| "We'll know it when we see it", cannot describe screens | **Prototyping** | Questions ask them to describe what they cannot describe |
| Rules are in old forms, manuals, the current system; the expert has left | **Document analysis** | No one is left to interview or observe |
| Groups disagree and one agreed answer is needed quickly | **Workshop / JAD** | Separate interviews keep the conflict hidden |
| Analyst is new to the domain and wants the expert to explain freely | **Open interview** | Closed questions need the analyst to know what to ask |
| Analyst needs to confirm specific facts | **Closed interview** | An open interview wanders |

### Worked example: a mixed plan
*A bank wants a new loan-approval system. Officers work in 300 branches. Some approval steps depend on officers' unwritten judgement. Head office wants numbers on which steps take longest.*

1. "Unwritten judgement" = tacit knowledge → **observe** a few officers at work.
2. "300 branches" and "numbers" → **questionnaire** to all branches.
3. Official rules → **document analysis** of the loan policy (useful, but it will not show the unwritten steps).

Real projects nearly always **combine** techniques; exam questions that offer a sensible combination are usually right.

### Analysis: resolving conflicts
Stakeholders often want opposite things.

**Worked example.** The security officer wants sessions to expire after 5 minutes idle. Doctors want 60 minutes, because they lose work when interrupted.
1. Write both needs down with their reasons (security risk vs lost work).
2. Bring both sides together and look for an option that meets the real need behind each demand.
3. Agree a measurable result, for example: "Sessions shall expire after 15 minutes idle, and drafts shall be saved automatically every 30 seconds."
4. Record the decision and why, so it can be traced later.

Writing both demands into the SRS and letting developers choose is wrong: it makes the SRS inconsistent and hands a stakeholder decision to the wrong people.

### Validation checks
Validity, consistency (no conflicts), completeness, realism, **verifiability** (can it be tested?).
Techniques: requirements reviews, prototyping, test case generation.

| Check | Question | Failing example |
|---|---|---|
| Validity | Is this what the stakeholders really need? | A report nobody will read |
| Consistency | Do any two requirements contradict? | Section 3: "email reports every Monday"; section 5: "every Friday" |
| Completeness | Is anything missing? | "Calculate late fines" with no rate and no start date |
| Realism | Can it be built with the budget and technology? | "100% face-recognition accuracy in any light with Rs 3,000 webcams" |
| Verifiability | Can a test give a clear pass or fail? | "The system should be fast" |

### Which validation technique finds what?
- **Requirements review:** people read the SRS carefully; good for inconsistency and incompleteness.
- **Prototyping:** users try a mock-up; good for finding **wrong or missing** requirements.
- **Test case generation:** testers try to write a test for each requirement. If no test with a clear expected result can be written, the requirement is **not verifiable**. This is the best technique for exposing vague requirements.

### Traceability
**Traceability** links each requirement to where it came from (its source) and forward to the design, code and tests that deal with it. It is usually kept in a **requirements traceability matrix (RTM)**.

**Worked example: reading an RTM**
| Requirement | Source | Design / code | Test cases |
|---|---|---|---|
| R1 Register for course | Registrar interview | RegistrationService | T1, T2 |
| R2 Download challan | Fee office | ChallanPDF | (none) |
| R3 Search within 2 s for 95% | Student survey | SearchIndex | T3 (load test) |
| R4 Lock after 5 failed logins | Security policy | AuthService | (none) |
| (none) | (none) | ThemeSwitcher | (none) |

- **Forward check:** R2 and R4 have no tests, so nobody can show they were met. Write tests.
- **Backward check:** ThemeSwitcher traces to no requirement. Either someone built an unrequested extra (**gold plating**), or a real requirement was never written down. Investigate.
- **Change impact:** if R3 changes, the RTM shows at once that SearchIndex and T3 must be revisited.

The same check can be automated. This Python script finds requirements without tests:
```python
trace = {"R1": ["T1", "T2"], "R2": [], "R3": ["T3"], "R4": []}
missing = [r for r, tests in trace.items() if not tests]
print(missing)          # ['R2', 'R4']
```

### Requirements management and change
Requirements change because businesses, laws and users change. Change is normal; **uncontrolled** change is the problem (called **scope creep** or requirements creep).

A controlled change goes through these steps:
1. The request is **logged**.
2. Its **impact** on cost, schedule and other requirements is assessed (the RTM helps here).
3. It is **prioritised** and **approved or rejected** by the right people.
4. The SRS, RTM, plan and tests are **updated**.

**Scenario:** a client emails a developer directly, and the developer quietly builds an extra report over the weekend. The report was never assessed, prioritised or traced, and no test covers it. This is exactly how scope creep starts.

**Measuring change.** One common measure is **requirements volatility** = (added + deleted + modified) ÷ requirements in the baseline × 100%. Example: 100 baselined requirements, 5 added, 3 deleted and 12 modified → 20 ÷ 100 = **20%**. A high figure warns that the requirements are unstable.

## 3.4 Writing Good Requirements
A good requirement is **correct, unambiguous, complete, consistent, verifiable, traceable, feasible, and prioritised**.

| Bad (vague) | Better (verifiable) |
|---|---|
| The system should be fast. | The search page shall return results within 2 seconds for 95% of requests. |
| The system should be user friendly. | A first time user shall complete registration in under 3 minutes without help. |
| The system should be secure. | The system shall lock an account after 5 failed login attempts in 10 minutes. |

### Why must a requirement be verifiable?
If no test can say pass or fail, then the customer and the developer can argue for ever about whether it was met. "Fast" means 1 second to one person and 10 seconds to another. A number ends the argument.

### Worked example: checking a numeric requirement
Requirement: "Search results shall appear within 2 seconds for **95%** of requests." A test runs **500** requests; **470** finish within 2 seconds.
1. Share that passed: 470 ÷ 500 = 0.94 = **94%**.
2. Number needed: 0.95 × 500 = **475**.
3. 470 < 475, so the system **fails**, even though "most" requests were fast.

Notes: "within 2 seconds" **includes** exactly 2.0 seconds; and the requirement is about the **share** of requests, not the average time (an average can hide many slow requests).

### Spotting ambiguity
A requirement is **ambiguous** when two careful readers could understand it in different ways. Look for these four warning signs:

| Warning sign | Example | Fix |
|---|---|---|
| **Vague words**: fast, quickly, easy, user friendly, many, most, low, high, adequate, as soon as possible, etc. | "Alert the user when the balance is **low**." | "...when the balance falls below Rs 500." |
| **Unclear pronouns** (it, they, this) | "After the teacher uploads the file to the course page, **it** shall be hidden until the deadline." (the file or the page?) | "...the **uploaded file** shall be hidden..." |
| **Unclear scope of and / or / with** | "Access for staff in finance **and** HR **with** manager approval." (approval for both, or only HR?) | Two clear sentences, or "Finance and HR staff shall get access only after manager approval." |
| **Undefined terms** | "Active students may download the report." (what is "active"?) | Define it in the SRS glossary: "enrolled in at least one course this semester." |

### Other common faults
- **Compound requirements:** "The system shall be easy to use **and** support 500 concurrent users." Two requirements in one sentence cannot be traced, prioritised or tested separately. Split them, then quantify "easy to use".
- **Never / always / 100%:** "The system shall never fail." No finite test can prove "never", and it is usually not realistic.
- **Design hidden inside a requirement:** "The system shall use a MySQL table called fees." Unless it is a real constraint from the customer, say *what* is needed and leave *how* to the designers.

### "Shall" and "should"
Many SRS standards use **shall** for a mandatory requirement and **should** for a desirable one. Swapping the word does not fix a vague requirement; only a measure does.

### Prioritisation: MoSCoW
- **M**ust have, **S**hould have, **C**ould have, **W**on't have (this time).

| Group | Meaning | Example |
|---|---|---|
| Must have | Without it the release is useless, illegal or unsafe | Legal tax deduction in a payroll app |
| Should have | Important, but a workaround exists | Export to Excel (users can copy by hand for now) |
| Could have | Nice extra; first to drop if time runs short | Custom colour themes |
| Won't have (this time) | Agreed out of this release, maybe later | Dark mode in release 1 |

**Why prioritise?** Time and money always run short. Agreeing priorities in advance means the least important items are dropped, not whatever happened to be built last.

**Worked example: fitting a release.** Capacity is 30 story points. Must-haves = 18 points, Should-haves = 8, Could-haves = 9.
1. Must + Should = 18 + 8 = 26.
2. Room left = 30 − 26 = **4** points.
3. Only about 4 of the 9 Could-have points fit; the rest wait for a later release.

## 3.5 Software Requirements Specification (SRS)
IEEE 830 / ISO 29148 style contents: introduction (purpose, scope, definitions), overall description (product perspective, users, constraints, assumptions), specific requirements (functional, non functional, interfaces), appendices.

### Why have an SRS?
- It is the **agreement** between customer and developer: what will be delivered.
- Designers design from it, testers write tests from it, and managers estimate from it.
- It is the **baseline** that change control protects.

### Worked example: where does each item go?
| Item | SRS part |
|---|---|
| "This SRS covers the online fee system of the university." | Introduction: purpose and scope |
| "Challan: a printed fee voucher paid at a bank." | Introduction: definitions |
| "Users are students, accounts staff and administrators." | Overall description: users |
| "Drivers are assumed to have smartphones with mobile data." | Overall description: assumptions and dependencies |
| "The system shall generate a fee challan as a PDF." | Specific requirements: functional |
| "Pages shall load in under 2 seconds on 4G." | Specific requirements: non-functional |
| "The system shall exchange payment data with the bank's API." | Specific requirements: interfaces |
| Sample screen sketches | Appendices |

## 3.6 User Stories (Agile)
Format: **As a** *role*, **I want** *goal*, **so that** *benefit*.

> As a **student**, I want to **download my fee challan as a PDF**, so that **I can pay at the bank**.

### Why this format?
- **Role** keeps the team thinking about a real user, not "the system".
- **Goal** says what to build.
- **Benefit** says why, which helps the team choose a simpler solution if one exists, and helps the product owner prioritise.

A story is short on purpose: it is a **reminder for a conversation**, not a full specification. Details are agreed in discussion and captured in acceptance criteria.

### Acceptance criteria (Given / When / Then)
- **Given** I am logged in and have an unpaid fee, **when** I click "Download challan", **then** a PDF with my roll number, amount and due date downloads.

**Given** = the starting situation, **When** = the user's action, **Then** = a result someone can observe and check. Criteria are written from the **user's** point of view, not as code or database steps.

### INVEST: a good user story is
**I**ndependent, **N**egotiable, **V**aluable, **E**stimable, **S**mall, **T**estable.

- An **epic** is a big story that must be split into smaller stories.

| Letter | Means | Story that fails it |
|---|---|---|
| Independent | Can be built and planned on its own | "Must always be done in the same sprint as Story A" |
| Negotiable | Details open to discussion | Comes with final screens, schema and exact SQL that "may not change" |
| Valuable | Gives value to a user or customer | "As a developer, I want to add an index to the rooms table" |
| Estimable | Team knows enough to estimate | Payment provider not chosen yet, and each works very differently |
| Small | Fits in one sprint | "Manage everything about my studies online" (an epic) |
| Testable | A clear test can show it is done | "The dashboard should look modern" |

### Worked example: fixing a weak story
Weak: "As a user, I want the system to be good, so that I am happy."
1. Role "user" is vague → pick a real role: **hostel warden**.
2. Goal "be good" is untestable → a concrete goal: **see which rooms are empty**.
3. Benefit "happy" is vague → a real benefit: **allot rooms to new students quickly**.

Better: "As a hostel warden, I want to see which rooms are empty, so that I can allot them quickly."
Acceptance criterion: "Given two rooms are empty, when I open the room list, then exactly those two rooms are marked Empty."

### Worked example: splitting an epic
Epic: "As a student, I want to manage everything about my studies online."
Split into stories, each small and valuable on its own:
- As a student, I want to view my timetable, so that I know where my classes are.
- As a student, I want to download my fee challan, so that I can pay at the bank.
- As a student, I want to see my exam results, so that I can plan my next semester.

## 3.7 Use Case Modelling
- **Actor:** a role outside the system that interacts with it (person or another system).
- **Use case:** a goal the actor achieves with the system ("Register for course").
- **Use case description:** name, actor, preconditions, **main success scenario** (steps), **alternative / exception flows**, postconditions.

### Finding the actors
Draw the **system boundary** first. Anything outside it that exchanges information with the system is an actor: students, teachers, a bank's payment gateway, an SMS service.
Things **inside** the boundary are never actors: the system's own database, its modules, its tables. A very common student mistake is drawing "Database" as an actor.

### Worked example: a use case description
| Field | Content |
|---|---|
| Name | Register for course |
| Actor | Student |
| Preconditions | The student is logged in; registration is open |
| Main success scenario | 1. Student opens the course list. 2. System shows courses with free seats. 3. Student selects a course. 4. System checks prerequisites and seats. 5. System registers the student and shows a confirmation. |
| Alternative / exception flows | 4a. Prerequisite missing: system shows the missing course and stops. 4b. Course full: system offers the waiting list. |
| Postconditions | The student is registered and the seat count is reduced by 1 |

How to tell the parts apart:
- **Precondition:** must be true **before** the use case starts.
- **Main success scenario:** the normal path when everything goes right.
- **Alternative / exception flow:** anything that departs from the normal path (wrong PIN three times, course full, deadline passed).
- **Postcondition:** what is true **after** a successful run.

### Relationships
- **«include»:** the base use case **always** uses the included one. "Place order" includes "Validate payment". Arrow points **to** the included use case.
- **«extend»:** optional or conditional behaviour added **to** the base. "Apply discount code" extends "Checkout". Arrow points **to** the base use case.
- **Generalisation:** a specialised actor or use case inherits from a general one ("Admin" is a kind of "User").

### Why does the «extend» arrow point to the base?
Think of who **knows** about whom. The base use case (Checkout) works fine on its own and does not need to know that a discount option exists. The extension (Apply discount code) knows where it plugs in, so it points **at** the base. With «include» it is the other way round: the base cannot finish without the included steps, so the base points **at** what it needs.

### Analogy
- «include» is like **paying** in a shop: every purchase always includes it.
- «extend» is like **gift wrapping**: added only if the customer asks for it.

### Worked example: include or extend?
*In an online shop, Checkout always calculates shipping, and sometimes lets the buyer apply a gift card if they have one.*
1. "Always calculates shipping" → **Checkout «include» Calculate shipping**, arrow from Checkout to Calculate shipping.
2. "Sometimes ... if they have one" → **Apply gift card «extend» Checkout**, arrow from Apply gift card to Checkout.

*At an ATM, Withdraw cash, Transfer money and Check balance each always authenticate the card and PIN.* → each of the three **«include» Authenticate card and PIN**. Pulling the shared steps into one use case avoids writing them three times.

*A library charges a late fine only if a returned book is overdue.* → **Charge late fine «extend» Return book**.

### Worked example: generalisation of actors
A Teacher and an Admin can each do everything a Staff member can, plus their own tasks. Draw **Teacher** and **Admin** as specialised actors of **Staff member** (hollow triangle arrow pointing to Staff member). They inherit all of Staff member's use cases, so you do not repeat the lines. «include» and «extend» are only for use cases, never for actors.

## 3.8 Exam Tips
- Response time, security, availability → **non functional**.
- "Shall be easy to use" is **not verifiable**; rewrite with a measurable number.
- Watching users do their job → **observation / ethnography**.
- «include» = always; «extend» = optional / conditional.
- INVEST: the **T** is Testable.
- A statement **about** security can still be functional if it describes something the system **does** (logging, unlocking an account).
- Many users + little time → questionnaire; "know it when we see it" → prototype; conflicting groups → workshop; rules in old documents → document analysis.
- Untraced code → gold plating or a missing requirement. Requirement with no test → not yet verified.
- Availability: downtime = period × (100% − availability). 99.9% ≈ 8.76 hours a year ≈ 43 minutes a month.

## 3.9 Common Mistakes to Avoid
1. **Calling every security statement non-functional.** "Record every change to marks" is functional; "store passwords as salted hashes" is non-functional.
2. **Mixing usability and performance.** If the clock measures a **person** doing a task, it is usability; if it measures the **system**, it is performance.
3. **Thinking "shall" vs "should" fixes vagueness.** Only a number or a precise definition makes a requirement testable.
4. **Accepting "never" or "100%".** No finite test can prove them, and they usually fail realism.
5. **Checking a percentage requirement with the average.** "95% within 2 s" is about the share of requests, not the mean.
6. **Forgetting that "within 2 seconds" includes 2.0 seconds.**
7. **Choosing interviews for tacit knowledge.** People cannot tell you what they do without noticing; observe them.
8. **Drawing internal parts as actors.** The system's own database is not an actor; an external payment gateway is.
9. **Reversing the arrows.** «include» points to the included use case; «extend» points to the base use case.
10. **Treating an epic as a sprint-ready story.** Split it first.
11. **Writing both sides of a conflict into the SRS.** Resolve conflicts in analysis and record the decision.
12. **Building a change request "quickly" without change control.** That is how scope creep and untraced code begin.

## 3.10 Check Yourself (answers below)
1. Classify: "The system shall email a receipt after each payment" and "Receipts shall be emailed within 30 seconds of payment".
2. What is the ambiguity in: "The system shall notify the student and the parent or the guardian"?
3. A city transport app needs the views of 50,000 commuters within two weeks. Which elicitation technique fits, and why not interviews?
4. How much downtime does 99.95% availability allow in a 30-day month?
5. A test of 200 requests finds 191 within the 2-second limit. Does "95% within 2 seconds" pass?
6. In a hospital system, "Book appointment" sometimes adds "Pay advance fee" (only for specialist doctors). Which relationship is it, and which way does the arrow point?

**Answers:**

1. The first is **functional** (a behaviour: sending a receipt). The second is **non-functional: performance** (a time limit on that behaviour).
2. The scope of "and ... or" is unclear: is it (student and parent) or guardian, or student and (parent or guardian)? Rewrite as "the student, and also the parent or, if there is no parent, the guardian".
3. A **questionnaire** (online survey): it reaches tens of thousands of people quickly and cheaply. 50,000 interviews cannot be done in two weeks.
4. 43,200 minutes × 0.0005 = **21.6 minutes**.
5. 191 ÷ 200 = 95.5%, and 0.95 × 200 = 190 were needed. 191 ≥ 190, so it **passes**.
6. **«extend»** (it happens only under a condition). The arrow goes **from Pay advance fee to Book appointment** (to the base use case).

## 3.11 Quick Revision Box
- **Functional** = what the system does. **Non-functional** = how well, or under what limits (performance, usability, reliability/availability, security, scalability, portability, maintainability).
- **Domain** requirements come from the application area (laws, regulations). **User** requirements = high-level plain language; **system** requirements = detailed and precise.
- Process: **feasibility → elicitation → analysis → specification → validation**, with **management** throughout.
- Feasibility: technical, economic, operational, schedule.
- Elicitation: interviews (open/closed), questionnaires, observation/ethnography (tacit knowledge), workshops/JAD, prototyping, document analysis, use cases and scenarios.
- Validation checks: validity, consistency, completeness, realism, verifiability. Techniques: reviews, prototyping, test case generation.
- Good requirement: correct, unambiguous, complete, consistent, verifiable, traceable, feasible, prioritised. Ambiguity signs: vague words, unclear pronouns, unclear and/or scope, undefined terms.
- **MoSCoW**: Must, Should, Could, Won't (this time).
- **Traceability**: requirement ↔ source, design, code, tests. Untraced code = gold plating or missing requirement.
- Downtime = period × (100% − availability). 8,760 hours a year; 720 hours in a 30-day month.
- User story: As a / I want / so that. Acceptance: Given / When / Then. **INVEST**. Epic → split.
- Use cases: actor is outside the boundary. «include» = always, arrow to included. «extend» = optional, arrow to base. Generalisation = "is a kind of".

---

# 4. System Modelling and UML

## 4.1 The Big Idea
A **model** is a simplified view of a system that helps people understand, discuss and design it. **UML (Unified Modeling Language)** is the standard graphical notation.

A model leaves things out on purpose. A class diagram ignores timing; a sequence diagram ignores most attributes; a deployment diagram ignores the code inside each component. Each model keeps only what is needed to answer **one kind of question**. That is why UML has many diagram types instead of one giant picture.

Why bother drawing before coding?
- **Talking:** a diagram is faster to discuss with a client, a teammate or an examiner than 2,000 lines of code.
- **Finding mistakes early:** a missing operation or an impossible multiplicity is cheap to fix on paper and expensive to fix after release.
- **Documentation:** a new developer reads the class diagram to understand the system in an hour instead of a week.
- **Generating code:** in model driven engineering (4.8 and 4.9) the model *is* the main product, and code is produced from it.

### Real-life analogy: an architect's drawings
Floor plan (structure), electrical wiring diagram (how things connect), and a walkthrough of how a guest moves from the gate to the drawing room (behaviour). Each drawing answers different questions.

> **How to study this chapter:** most NSCT questions on modelling are one of four kinds: (1) "which diagram fits this need?", (2) "what does this symbol mean?", (3) "which relationship does this scenario or this code show?", and (4) "trace this diagram". For each section, cover the answer, decide yourself, then check.

## 4.2 UML Diagram Families

| Structural (static) | Behavioural (dynamic) |
|---|---|
| **Class** diagram | **Use case** diagram |
| Object diagram | **Activity** diagram |
| **Component** diagram | **State machine** diagram |
| **Deployment** diagram | **Sequence** diagram (interaction) |
| Package diagram | Communication diagram (interaction) |
| Composite structure | Timing, interaction overview |

### Why two families?
Ask yourself: **"Does this diagram change if I press Play?"**
- **Structural** diagrams describe what the system **is made of**. They are like a photograph: classes, components, servers. Nothing moves.
- **Behavioural** diagrams describe what the system **does over time**: steps, messages, state changes. They are like a video.

The **interaction diagrams** (sequence, communication, timing, interaction overview) are a sub-group of the behavioural family: they show objects exchanging messages.

### Quick chooser: which diagram answers which question?

| If the question asks... | Pick |
|---|---|
| What classes exist, with what attributes and links? | Class diagram |
| What do the objects and links look like at one moment? | Object diagram |
| What can each kind of user do with the system? | Use case diagram |
| In what order are messages sent between objects? | Sequence diagram |
| What are the steps of a workflow, and who does each step? | Activity diagram (with swimlanes) |
| How does one object react to events in each of its states? | State machine diagram |
| Which software parts exist and which interfaces join them? | Component diagram |
| Which server or device runs which software? | Deployment diagram |
| How are classes grouped, and which group depends on which? | Package diagram |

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

How to read each line:
- `- rollNo : String` means a **private** attribute named `rollNo` of type `String`. The pattern is `visibility name : type`.
- `+ register(c : Course)` means a **public** operation that takes one parameter `c` of type `Course`.
- `+ getCgpa() : float` means a public operation with **no parameters** that **returns** a `float`. The type after the brackets is always the **return type**.
- An **abstract** class has its name in *italics* (or marked `<<abstract>>`) and cannot be instantiated. An interface is marked `<<interface>>`. Words in `<< >>` are **stereotypes**: they add meaning to an element.

### Visibility
`+` public, `-` private, `#` protected, `~` package.

| Symbol | Who can use the member? | C++ / Java keyword |
|---|---|---|
| `+` | everyone | `public` |
| `-` | only the class itself | `private` |
| `#` | the class and its subclasses | `protected` |
| `~` | classes in the same package | Java default (no keyword) |

### Relationships (weakest to strongest)

| Relationship | Notation | Meaning | Example |
|---|---|---|---|
| **Dependency** | dashed arrow | "uses temporarily" | ReportGenerator uses Printer |
| **Association** | solid line | "knows about / is linked to" | Teacher teaches Course |
| **Aggregation** | hollow diamond ◇ at the whole | "has a", parts **can exist independently** | Department ◇— Teacher |
| **Composition** | filled diamond ◆ at the whole | "owns", parts **die with the whole** | House ◆— Room |
| **Generalisation (inheritance)** | hollow triangle arrow to the parent | "is a" | Car → Vehicle |
| **Realisation** | dashed line, hollow triangle | class implements an interface | ArrayList ⇢ List |

### Why are they ordered "weakest to strongest"?
Each step down the table ties the two classes together more tightly:
1. **Dependency:** the link lasts only while a method runs (a parameter, a local variable, a static call). If `Printer` changes, `ReportGenerator` may need changing, but it keeps nothing.
2. **Association:** the link is **stored**, usually as a field. The objects know each other for a long time.
3. **Aggregation:** an association with a **whole-part** meaning, but the part has its **own life**. It can outlive the whole or be shared.
4. **Composition:** whole-part where the whole **owns the part's lifetime**. The part is created with (or by) the whole and destroyed with it, and belongs to **only one whole at a time**.
5. **Generalisation / realisation** are a different kind of link ("is a" / "implements"), between classes rather than between objects.

### Analogy: four kinds of "having"
- You **borrow a taxi** for one trip: dependency.
- You **know your neighbour**: association.
- A **cricket team has players**; if the team breaks up, the players still exist and can join another team: aggregation.
- A **human body has a heart**; the heart does not carry on as "your heart" in another body: composition.

### The lifetime test for diamonds
Ask: **"If I delete the whole, must the part go too?"**
- Yes, and it can belong to only one whole → **composition (filled ◆)**.
- No, it can live on or be shared → **aggregation (hollow ◇)**.
- The diamond **always sits at the whole**, never at the part.

### Worked example: turning a scenario into relationships
*"A university has departments. Closing the university closes all its departments. Each department has professors, who can move to another department. A department prints its timetable using any available Printer object passed to it."*

| Pair | Ask | Relationship |
|---|---|---|
| University – Department | Do departments die with the university? Yes | Composition, ◆ at University |
| Department – Professor | Do professors survive a department closing? Yes | Aggregation, ◇ at Department |
| Department – Printer | Is the printer stored, or used during one call? One call | Dependency, dashed arrow to Printer |

### Mapping code to relationships (C++ and Java)
The exam often shows code and asks which relationship it shows. Use this table:

| What the code does | Relationship |
|---|---|
| Object is only a parameter, a local variable or called through a static function | **Dependency** |
| Object is kept in a field (pointer or reference), created elsewhere, may be shared | **Association** (or **aggregation** if it is a whole-part idea, like a team's players) |
| Object is a member by value, or created and deleted by the owner | **Composition** |
| `class B : public A` (C++), `class B extends A` (Java) | **Generalisation** |
| `class B implements I` (Java), or a C++ class deriving from a class of pure virtual functions | **Realisation** |

C++ example:
```cpp
class Engine { public: void start() {} };
class Car {
    Engine engine;          // member object: created and destroyed with Car
public:
    void drive() { engine.start(); }
};                          // Car ◆— Engine (composition)

class Teacher {};
class Department {
    std::vector<Teacher*> staff;   // pointers to teachers created elsewhere
public:
    void add(Teacher* t) { staff.push_back(t); }
    ~Department() {}               // does not delete them
};                                 // Department ◇— Teacher (aggregation)
```

Java example:
```java
interface Notifier { void send(String msg); }
class SmsNotifier implements Notifier {          // realisation
    public void send(String msg) { /* ... */ }
}
class OrderService {
    private final Notifier notifier;             // field: association
    OrderService(Notifier n) { notifier = n; }
    void place(Order o) {                        // parameter: dependency on Order
        Logger.log("placed");                    // static call: dependency on Logger
        notifier.send("Order placed");
    }
}
```

**Careful:** a pointer does **not** automatically mean aggregation. What matters is **who owns the lifetime**.
```cpp
struct Battery { ~Battery() { cout << "B"; } };
struct Phone {
    Battery* b;
    Phone() : b(new Battery) {}       // Phone creates it
    ~Phone() { delete b; cout << "P"; } // Phone destroys it
};
int main() { { Phone p; } cout << "-"; }   // prints BP-
```
Trace: when `p` leaves its block, `~Phone` runs. `delete b` destroys the battery first (prints `B`), then `P` is printed, then `main` prints `-`. Phone owns the battery's whole life, so this is **composition**, even though it uses a pointer.

### Multiplicity
`1` exactly one, `0..1` zero or one, `*` or `0..*` many, `1..*` one or more.

**Example:** One Department has `1..*` Teachers; a Teacher belongs to exactly `1` Department.

### How to read multiplicity: look at the FAR end
```
Department 1 ------------ 1..* Teacher
```
- Stand at **Department**, look across the line: `1..*`. So **one department has one or more teachers**.
- Stand at **Teacher**, look across: `1`. So **each teacher belongs to exactly one department**.

Other common values: `0..1` (optional, at most one: a person's passport), `2..4` (a range), `4` (exactly four: a car's wheels).

### Worked example: counting objects from multiplicities
*Each Section has `10..40` Students and each Student is in exactly `1` Section. 130 students enrol. How many sections are possible?*

| Step | Working | Result |
|---|---|---|
| Fewest sections | Fill each section to 40: 130 / 40 = 3.25. A part section is impossible, so round **up** | 4 |
| Check | 3 sections hold at most 3 x 40 = 120 < 130, so 3 is too few | 4 is the minimum |
| Most sections | Give each section the minimum 10: 130 / 10 | 13 |
| Check | 14 sections need at least 14 x 10 = 140 > 130 | 13 is the maximum |

So any number of sections from **4 to 13** gives a valid object diagram.

### Self-association
A class can be associated with itself. `Employee` with a `manages` association, `0..1` at the manager end and `0..*` at the subordinate end, means: each employee has zero or one manager (the CEO has none), and a manager can manage any number of employees.

## 4.4 Sequence Diagrams
- Show **objects interacting over time** (time goes **down** the page).
- **Lifelines** (vertical dashed lines), **activation bars** (when an object is busy), **messages** (arrows).
- Solid arrow with filled head: synchronous call. Dashed arrow: return.
- **Combined fragments:** `alt` (if/else), `opt` (if), `loop`, `par` (parallel).

Example: Student → LoginPage: enterCredentials() → AuthService: verify() → Database: findUser() → return.

### The message arrows in full

| Arrow | Meaning | Code it matches |
|---|---|---|
| Solid line, **filled** arrowhead | **Synchronous** call: the caller waits | an ordinary method call |
| Dashed line back to the caller | **Return** of a call, often labelled with the value | `return ok;` |
| Solid line, **open** (stick) arrowhead | **Asynchronous** message: the caller carries on at once | posting to a queue, starting a thread |
| Dashed arrow to the head of a new lifeline | **Create** message: a new object is made | `new Order(...)` |

### Why does a received message matter for the class diagram?
An arrow points at the object that **receives** the message, and the receiver must have a **matching operation** in its class. If a sequence diagram shows `ATM → Bank : verify(pin)`, then the `Bank` class must offer `verify(pin)`. Reviewers cross-check the two diagrams; a message with no matching operation means the models are inconsistent.

### Worked example: reading a sequence diagram
```
Customer            ATM                Bank
   |                  |                   |
   |--insertCard()--->|                   |
   |                  |--verify(pin)----->|
   |                  |<- - - ok - - - - -|
   |<--askAmount()----|                   |
```
Read top to bottom:
1. Customer calls `insertCard()` on ATM, so ATM needs an `insertCard()` operation.
2. ATM calls `verify(pin)` on Bank and waits (synchronous).
3. Bank returns `ok` (dashed return arrow; not an operation).
4. ATM calls `askAmount()` on Customer.

### Worked example: code as a sequence diagram (Python)
```python
class Database:
    def find_user(self, name):
        print("find_user", end=" ")
        return name == "sara"

class AuthService:
    def __init__(self, db): self.db = db
    def verify(self, name):
        print("verify", end=" ")
        ok = self.db.find_user(name)
        print("return", ok, end=" ")
        return ok

class LoginPage:
    def __init__(self, auth): self.auth = auth
    def submit(self, name):
        print("submit", end=" ")
        return self.auth.verify(name)

LoginPage(AuthService(Database())).submit("ali")
# prints: submit verify find_user return False
```
Each call is synchronous, so each caller waits. That is why the messages appear in nested order, top to bottom: `submit` → `verify` → `find_user`, then the result `False` travels back.

### Combined fragments in detail

| Fragment | Like in code | How many operands run? |
|---|---|---|
| `alt` | if / else if / else | exactly one (the one whose guard is true) |
| `opt` | if (no else) | zero or one |
| `loop` | for / while | repeated while the guard holds |
| `par` | threads | all operands, in parallel |

In `par`, messages from **different** operands can interleave in any order, but the order **inside** each operand is kept.

### Worked example: counting messages through fragments
```
Customer -> Cart : checkout()
loop [for each item in cart]
    Cart -> Inventory : reserve(item)
    opt [item is fragile]
        Cart -> Packer : addBubbleWrap(item)
    end
end
Cart -> Payment : charge(total)
```
The cart has 3 items; 1 is fragile. How many messages does **Cart send**?

| Message | Times | Why |
|---|---|---|
| checkout() | 0 | sent **by Customer**, not Cart |
| reserve(item) | 3 | loop body runs once per item |
| addBubbleWrap(item) | 1 | opt runs only when the guard is true |
| charge(total) | 1 | after the loop |
| **Total** | **5** | |

## 4.5 Activity Diagrams
- Like a flowchart: **initial node** (filled circle), **actions** (rounded boxes), **decision** (diamond), **fork / join** (thick bar for parallel flows), **final node** (circle with a dot).
- **Swimlanes** show who does each action.

### Fork, join, decision and merge: do not mix them up

| Node | Shape | Flows | Behaviour |
|---|---|---|---|
| Decision | diamond | 1 in, many out (with guards) | exactly **one** path is taken |
| Merge | diamond | many in, 1 out | passes on **whichever** flow arrives |
| Fork | thick bar | 1 in, many out | **all** outgoing flows start in parallel |
| Join | thick bar | many in, 1 out | waits until **all** incoming flows arrive |

**Why the difference matters:** after a decision only one path is ever taken. If you join the two alternative paths with a **join bar**, it waits forever for the path that never comes. Alternatives are combined with a **merge**; parallel flows are combined with a **join**.

### Worked example: tracing an activity diagram
```
(start) -> [Receive order] -> <stock?>
   <stock?> --[yes]--> FORK ==> [Pack items]    ==> JOIN -> [Ship] -> (end)
                            ==> [Print invoice] ==>
   <stock?> --[no]---> [Notify customer] -> (end)
```
| Case | What happens |
|---|---|
| Stock available | Pack items and Print invoice start together (fork). Ship waits until **both** finish (join). Notify customer never runs. |
| No stock | Only Notify customer runs, then the activity ends. |

*Analogy for swimlanes:* a relay race. Each runner has a lane, and you can see exactly where the baton (the flow) passes from one runner (actor) to the next. In a leave-approval diagram, the lanes might be Employee, Manager and HR.

## 4.6 State Machine Diagrams
- Show the **states** an object passes through and the **events** that cause **transitions**.
- Example: Order: *Placed → Paid → Shipped → Delivered*, with *Cancelled* reachable from Placed or Paid.
- Transition label: `event [guard] / action`.

### Reading a transition label
`coinInserted [credit >= price] / dispenseItem()`

| Part | Here | Meaning |
|---|---|---|
| event | `coinInserted` | what happens that may cause a change |
| [guard] | `[credit >= price]` | condition that must be **true** for the transition to fire |
| / action | `dispenseItem()` | what the object does while changing state |

The **target state** is wherever the arrow points; it is not part of the label.

**Rule:** if an event arrives and the current state has **no transition** for it, the event is **ignored** and the object stays in its state.

### Worked example: tracing the Order machine
Events arrive: `pay`, `ship`, `cancel`, `deliver`.

| Step | State before | Event | Transition exists? | State after |
|---|---|---|---|---|
| 1 | Placed | pay | yes | Paid |
| 2 | Paid | ship | yes | Shipped |
| 3 | Shipped | cancel | **no** (cancel only from Placed or Paid) | Shipped |
| 4 | Shipped | deliver | yes | Delivered |

The same machine in Python:
```python
transitions = {
    ("Placed", "pay"): "Paid",
    ("Placed", "cancel"): "Cancelled",
    ("Paid", "ship"): "Shipped",
    ("Paid", "cancel"): "Cancelled",
    ("Shipped", "deliver"): "Delivered",
}
state = "Placed"
for event in ["pay", "ship", "cancel", "deliver"]:
    state = transitions.get((state, event), state)   # no transition: stay
print(state)   # Delivered
```

### Worked example: guards and actions (turnstile)
```
Locked   --coin / unlock()-->   Unlocked
Locked   --push-->              Locked     (no action)
Unlocked --push / lock()-->     Locked
Unlocked --coin / refund()-->   Unlocked
```
Events: push, coin, coin, push.

| Event | State before | Action | State after |
|---|---|---|---|
| push | Locked | none | Locked |
| coin | Locked | unlock() | Unlocked |
| coin | Unlocked | refund() | Unlocked |
| push | Unlocked | lock() | Locked |

### Guards on the same event must not overlap
From state Review, on event `scored`: `[score >= 50]` → Accepted, `[score >= 40]` → Revise, `[score < 40]` → Rejected. For a score of 70 **both** of the first two guards are true, so the next state is not decided (the machine is **non-deterministic**). Fix: use `[40 <= score < 50]` for Revise. Good guards on one event cover every case **exactly once**.

*Analogy:* a traffic light. It does not follow a list of steps; it **waits** for events (a timer running out, a pedestrian button) and what it does next depends on its current colour.

## 4.7 Other Diagrams
- **Component diagram:** software components and their interfaces.
- **Deployment diagram:** physical nodes (servers, devices) and what runs on them.
- **Package diagram:** grouping of model elements.
- **Data Flow Diagram (DFD)** (not UML, structured analysis): processes, data stores, external entities, data flows; **Level 0 = context diagram** (whole system as one process).
- **ER diagram** (not UML): entities and relationships for databases.

### More detail you may be asked about
- In a **component diagram**, a **provided interface** is drawn as a **lollipop** (a small circle on a stick) and a **required interface** as a **socket** (a half circle). The WebUI component's socket plugs into the OrderService component's lollipop.
- A **deployment diagram** shows **nodes** (3D boxes such as "Web server", "DB server", "Nurse tablet") and the **artefacts** deployed on them.
- A **package diagram** shows groups such as `ui`, `service`, `persistence` and the dependencies between them (for example, `ui` depends on `service`).
- A **Level 0 DFD** shows the whole system as **one process**, the **external entities** and the **data flows** between them. **Data stores** are inside the system, so they first appear at **Level 1**, when the single process is broken into sub-processes.

### Use case relationships (interaction models)
- An **actor** (stick figure) is a role outside the system; a **use case** (oval) is one goal the actor achieves.
- **`<<include>>`**: behaviour that **always** runs as part of a base use case, shared by several. Arrow from the base to the included use case. Example: "Register for course" and "Drop course" both include "Verify fee clearance".
- **`<<extend>>`**: **optional** behaviour that runs only under a condition. Arrow from the extending use case to the base. Example: "Apply discount" extends "Checkout" when the customer has a coupon.

## 4.8 Model Driven Engineering
Models are the main artefacts; code can be generated from them (MDA: platform independent model → platform specific model → code).

*Analogy:* a recipe written in plain steps (platform independent) can be turned into instructions for a gas stove or a microwave (platform specific). If you buy a new oven, you keep the recipe and only redo the oven-specific instructions.

## 4.9 Context, Interaction, Structural and Behavioural Models

Sommerville groups system models into four **perspectives**:

| Perspective | Question it answers | Typical UML / models |
|---|---|---|
| **External (context)** | Where are the system's boundaries? What other systems does it talk to? | **Context diagram**, activity diagram of the business process |
| **Interaction** | How do users and systems interact with this system, and how do its components interact? | **Use case** diagrams, **sequence** diagrams |
| **Structural** | How is the system or its data organised? | **Class** diagrams, generalisation, aggregation, component diagrams |
| **Behavioural** | How does the system respond to events and data? | **Activity** diagrams (data driven), **state machine** diagrams (event driven) |

**Note:** the same notation can serve different perspectives. An activity diagram of the **current business process** (how a student gets a challan, pays at the bank and hands a copy to the exam office) is a **context** model, because it helps decide the system boundary. An activity diagram of how the new system **processes data** is a **behavioural** model. Decide by the **purpose**, not only by the shape of the diagram.

### Context models
- Show the system as **one box** surrounded by **external systems and actors**, with the data that flows between them.
- Deciding the **system boundary** is a political as well as technical decision (what will we build, what stays manual or in another system).
- Example: a university **Fee Management System** exchanges data with the Student Portal, the Bank (payment confirmation), the Exam System (fee clearance) and the Accounts System.

**Why political?** Moving a task inside the boundary changes whose job it is, which department pays for it and which old system is switched off. People and budgets are affected, not only code.

Worked example: deciding what is inside or outside the Fee Management System box.

| Item | Inside or outside? | Reason |
|---|---|---|
| Bank's payment confirmation system | Outside | a separate system that sends data in |
| Exam System (fee clearance) | Outside | a separate system that receives data |
| Late-fine calculation module | Inside | part of what we are building |
| Challan table in the fee database | Inside | internal data, shown in structural/data models |

### Interaction models
- **Use case modelling:** each use case is a discrete task involving an external actor.
- **Sequence diagrams:** the order of messages between objects for one use case scenario.

### Structural models
- **Class diagrams** with associations, multiplicities, **generalisation** (inheritance) and **aggregation**.
- At the start they show **domain (analysis) classes**; later, design and implementation classes.

### Behavioural models
- **Data driven** models: the system processes incoming data (e.g. a payroll run). Use **activity diagrams** or **data flow diagrams**.
- **Event driven** models: the system reacts to events (e.g. a microwave oven, an ATM, a traffic light). Use **state machine diagrams**.

How to tell them apart: does the system **wait** for something to happen (a button, a sensor, a timer)? Then it is **event driven**. Does it take a batch of data and push it through fixed steps? Then it is **data driven**.

### Model driven engineering (MDE / MDA)
Models, not programs, are the main outputs; code is **generated** from them.
- **CIM** (computation independent model) → **PIM** (platform independent model) → **PSM** (platform specific model) → code.
- Benefits: higher abstraction, easier to retarget platforms. Costs: tool support, models for complex logic are hard; less common in agile teams.

Worked example: moving an MDA-built banking app from Java EE to .NET.

| Model | Changes? | Why |
|---|---|---|
| CIM (business view) | No | the business does not depend on technology |
| PIM (design without technology) | No | platform independent by definition |
| PSM | Yes, a new .NET PSM is derived | platform details live here |
| Code | Yes, generated again | it comes from the PSM |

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
- Solid line + hollow triangle = generalisation; **dashed** line + hollow triangle = realisation.
- "Always runs as part of" → `<<include>>`; "only sometimes, under a condition" → `<<extend>>`.

## 4.11 Common Mistakes to Avoid
1. **Putting the diamond at the part.** The diamond always sits at the **whole** (House ◆— Room, not the other way).
2. **Thinking "pointer means aggregation".** Ownership of lifetime decides. A class that creates and deletes its part through a pointer is still composition.
3. **Calling a stored field a dependency.** A field kept for the object's life is an **association**; parameters, local variables and static calls are dependencies.
4. **Reading multiplicity at the near end.** Read the number at the **far** end of the line from the class you start at.
5. **Letting a composed part have two owners.** The whole end of a composition must be `1` or `0..1`; `2..*` there is invalid.
6. **Mixing up solid and dashed triangles.** Solid = inherits from a class; dashed = implements an interface.
7. **Joining alternative paths with a join bar.** After a decision use a **merge**; a join waits forever for the path not taken.
8. **Using opt for if/else.** `opt` has one operand; if/else needs `alt`.
9. **Treating par as a fixed order.** Only the order inside each operand is fixed.
10. **Expecting an unknown event to change state.** With no matching transition, the event is ignored.
11. **Overlapping guards on one event.** Two guards true at once make the machine non-deterministic.
12. **Thinking DFD and ER diagrams are UML.** Both come from outside UML (structured analysis and database design).
13. **Showing data stores in a Level 0 DFD.** Level 0 is one process, external entities and data flows only.
14. **Choosing a state machine for a payroll run.** Batch processing is data driven: use an activity diagram or DFD.

## 4.12 Check Yourself (answers below)
1. A Library deletes a Shelf, but the Books on it are moved to another shelf. Which relationship links Shelf and Book, and where is the symbol drawn?
2. A Java class `Report` has a method `export(PdfWriter w)` and no `PdfWriter` field. Which relationship does `Report` have with `PdfWriter`?
3. `Course 1 ----- 20..60 Student` (each course has 20 to 60 students, each student in exactly one course). With 150 students, what are the fewest and the most courses?
4. A sequence diagram has `loop [3 times]` containing `A -> B : ping()` and, inside it, `opt [first time only]` containing `A -> C : log()`. How many messages does A send?
5. A coffee machine starts in Idle. Transitions: Idle --coin--> Ready; Ready --button / brew()--> Brewing; Brewing --done--> Idle. Events: button, coin, button, done. Which state is it in at the end, and how many times does brew() run?
6. Which model shows the system as one box with external systems around it, and why is drawing it partly a political decision?

**Answers:**

1. Aggregation, with the hollow diamond at the Shelf end (the books survive the shelf).
2. Dependency (a parameter used during one call; no stored reference).
3. Fewest: 150 / 60 = 2.5, rounded up = 3. Most: 150 / 20 = 7.5, rounded down = 7. So 3 to 7 courses.
4. 4 messages: 3 x ping() + 1 x log().
5. Idle, and brew() runs once. The first button is ignored in Idle; coin → Ready; button → brew(), Brewing; done → Idle.
6. The context model (Level 0 context diagram). Choosing the boundary decides what is built, what stays manual or in other systems, and so whose work and budget change.

## 4.13 Quick Revision Box
- A model is a simplified view that answers one kind of question. UML is the standard notation.
- Structural (static): class, object, component, deployment, package, composite structure. Behavioural (dynamic): use case, activity, state machine, sequence, communication, timing, interaction overview.
- Class box: name / attributes / operations. Visibility `+` public, `-` private, `#` protected, `~` package. `name(params) : returnType`.
- Relationships weakest to strongest: dependency (dashed arrow) → association (solid line) → aggregation (hollow ◇ at whole, part lives on) → composition (filled ◆ at whole, part dies with whole, one owner). Generalisation: solid line + hollow triangle to parent. Realisation: dashed line + hollow triangle to interface.
- Code: parameter/local/static call = dependency; field = association; member object or owned lifetime = composition; extends = generalisation; implements = realisation.
- Multiplicity: read at the far end. `1`, `0..1`, `*`/`0..*`, `1..*`.
- Sequence: time goes down; lifelines, activation bars; filled head = synchronous, dashed = return, open head = asynchronous. Fragments: alt (if/else), opt (if), loop, par. A received message needs a matching operation in the receiver's class.
- Activity: decision/merge (diamonds, one path), fork/join (bars, parallel, join waits for all), swimlanes = who does what.
- State machine: `event [guard] / action`; unknown event = ignored; guards on one event must not overlap.
- Component (lollipop = provided, socket = required), deployment (nodes), package (groups). DFD and ER are not UML; Level 0 DFD = one process, no data stores.
- Use case: `<<include>>` always, `<<extend>>` optional under a condition.
- Sommerville perspectives: context (boundary), interaction (use case, sequence), structural (class), behavioural (activity = data driven, state machine = event driven).
- MDA: CIM → PIM → PSM → code. Benefits: abstraction, retargeting. Costs: tools, complex logic, rare in agile.

---

# 5. Architectural Design

## 5.1 The Big Idea
**Software architecture** is the high level structure of a system: its main components, how they relate, and the principles guiding its design. It strongly affects **non functional** qualities: performance, security, availability, maintainability.

Put simply, architecture answers three questions before anyone writes detailed code:
1. **What are the big parts?** (for example: a web front end, an order service, a database)
2. **How do the parts talk?** (direct calls, requests to a server, messages through a broker, a shared store, a stream of data)
3. **What rules do the parts follow?** (for example: "a layer may only call the layer below it", "each service owns its own data")

### Real-life analogy: a city plan
Where the residential, commercial and industrial zones go, and how roads connect them, is decided before any single building is designed. Changing it later is very expensive.

In the analogy:
| City plan | Software architecture |
|---|---|
| Zones (residential, commercial, industrial) | Major components (UI, business logic, data) |
| Roads between zones | Connectors: calls, messages, data flows |
| Zoning rules ("no factories next to schools") | Architectural rules ("UI never touches the database directly") |
| Individual buildings and rooms | Classes and functions (detailed design) |

### Why does architecture affect non functional qualities most?
The same **function** (admit a student, print a transcript) can be built on almost any architecture. What changes from one architecture to another is **how** the system behaves:
- how many hops a request makes (performance),
- how many barriers stand in front of sensitive data (security),
- whether one failure stops everything (availability),
- how far one change ripples (maintainability).

That is why the exam tip says: architecture decisions mainly shape **non functional** requirements.

### Why is it expensive to change later?
Many components are built on top of each architectural decision. Moving from one shared database to "each service owns its data", for example, means rewriting every component that used the shared tables. Changing one function, by contrast, touches only that function.

### Architectural or detailed design? A quick test
| Decision | Level | Why |
|---|---|---|
| Split the system into web front end, order service and database | Architecture | Fixes the main parts and how they talk |
| All services talk through a message broker | Architecture | Fixes the connectors for the whole system |
| Use a `for` loop or a `while` loop inside `calculateDiscount()` | Detailed design | Touches one function only |
| Button colour on the checkout page | UI design | Visible to users but not structural |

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

The sections below explain **why** each style has the strengths and weaknesses in the table. If you understand the why, you do not need to memorise the table.

### 5.2.1 Layered
**Idea:** stack the system in layers. Each layer offers services to the layer above and uses only the layer directly below.

```
Presentation   (web pages, screens)
     ↓
Business       (rules, calculations, workflows)
     ↓
Data           (reading and writing the database)
```

**Why it works:** each layer hides its details behind an interface. You can replace the Data layer (say, move from MySQL to PostgreSQL) and, as long as its interface stays the same, the Business and Presentation layers do not change.

**Why the watch-out:** every request has to travel down through each layer and the reply has to come back up. Each crossing costs time.

**Analogy:** an office where the receptionist (presentation) passes your request to an officer (business), who asks the records clerk (data). You never walk into the records room yourself.

**Strict vs relaxed layering:**
- **Strict:** a layer may call only the layer **directly** below. Easiest to change; slowest.
- **Relaxed:** a layer may call **any** lower layer. Faster (fewer hops), but upper layers become tied to lower layers' details.

#### Worked example: spotting a layering violation
A strict three layer system in Python (Python is used here only to show the calls):

```python
# data layer
def repo_get_marks(sid):
    return {"s1": [70, 80], "s2": [55]}.get(sid, [])

# business layer
def service_average(sid):
    m = repo_get_marks(sid)
    return sum(m) / len(m) if m else 0

# presentation layer
def ui_show(sid):
    print("Average:", service_average(sid))
    print("Count:", len(repo_get_marks(sid)))   # <- violation
```

Check every call against the rule "only the layer directly below":
| Caller (layer) | Callee (layer) | Allowed? |
|---|---|---|
| `service_average` (Business) | `repo_get_marks` (Data) | Yes, one layer down |
| `ui_show` (Presentation) | `service_average` (Business) | Yes, one layer down |
| `ui_show` (Presentation) | `repo_get_marks` (Data) | **No**, skips Business |

Fix: add `service_count(sid)` in the Business layer and call that from `ui_show`.

#### Worked example: the cost of layers
A request passes down through **3** layer boundaries to the database and the reply comes back up through the same 3. Each crossing adds **2 ms**; the database work takes **25 ms**.
1. Crossings on the way down: 3.
2. Crossings on the way up: 3.
3. Total crossings: 3 + 3 = 6, so overhead = 6 × 2 = 12 ms.
4. Total time = 25 + 12 = **37 ms**.

A common mistake is to count only the way down (25 + 6 = 31 ms).

### 5.2.2 Client server
**Idea:** clients send requests; one or more servers do the work and reply. The server holds the shared data.

**Why it works:** shared data lives in one place, so every client sees the same, authoritative copy. Clients can be thin (a browser) and the server can be upgraded without changing them.

**Why the watch-out:** every client depends on the server. If it is overloaded or crashes, all clients are affected at once (bottleneck, single point of failure). Typical fix: several servers behind a load balancer.

**Scenario:** on result day, thousands of students open a results site run on one server. The server crashes and nobody can see results. This is the single point of failure in action.

### 5.2.3 MVC (Model View Controller)
**Idea:** split an interactive application into three parts.
- **Model:** the data and business logic (including database access).
- **View:** displays data to the user.
- **Controller:** handles input, talks to the Model, and chooses a View.

**Why it works:** the same Model can feed many Views (a table and a chart of the same marks), and the look of a page can change without touching the rules. Different people can work on display and logic separately.

**Why the watch-out:** three parts and the wiring between them are extra work. For a tiny single-screen script, that structure costs more than it saves.

### MVC example: a university portal
- **Model:** Student, Course, Enrollment classes and database access.
- **View:** HTML page showing the transcript.
- **Controller:** receives "GET /transcript", asks the model for data, picks the view.

#### Worked example: tracing one request
A student clicks "Enroll in CS-201":
| Step | Who | What happens |
|---|---|---|
| 1 | Controller | Receives the click (an HTTP request) |
| 2 | Controller → Model | Asks the Model to enroll the student |
| 3 | Model | Checks rules (prerequisites, seats), saves an Enrollment row |
| 4 | Controller | Picks the "enrollment confirmed" View |
| 5 | View | Displays the result using data from the Model |

**Red flag:** an HTML template that runs SQL queries. That is the View doing the Model's job. Move the queries into the Model.

#### Worked example: one Model, two Views (Python)
```python
class Model:
    def __init__(self):
        self.marks, self.views = {}, []
    def attach(self, v):
        self.views.append(v)
    def set_mark(self, name, m):
        self.marks[name] = m
        for v in self.views:
            v.render(self)

class TableView:
    def render(self, model):
        print("table", len(model.marks))

class ChartView:
    def render(self, model):
        print("chart", max(model.marks.values()))

m = Model()
m.attach(TableView())
m.attach(ChartView())
m.set_mark("Ali", 72)
m.set_mark("Sara", 85)
```
| Call | marks after the call | Output |
|---|---|---|
| `set_mark("Ali", 72)` | {Ali: 72} | `table 1`, `chart 72` |
| `set_mark("Sara", 85)` | {Ali: 72, Sara: 85} | `table 2`, `chart 85` |

Both views always show the same Model, so they never disagree.

### 5.2.4 Pipe and filter
**Idea:** data flows through a chain of independent steps (filters). Each filter reads input, transforms it and writes output. Pipes carry data from one filter to the next.

**Why it works:** each filter knows nothing about its neighbours, so filters can be reused, tested alone, reordered, or a new one inserted into the chain.

**Why the watch-out:** the design assumes data flows one way, start to end. An interactive system, where the user keeps changing things and expects instant feedback, does not fit that shape.

**Analogy:** a car assembly line. Each station does one job and passes the car on.

Classic examples: compiler phases (lexer → parser → optimiser → code generator) and Unix pipes:
```
cat app.log | grep ERROR | sort | uniq -c
```
Each command is a filter; each `|` is a pipe.

#### Worked example: a pipeline traced (Python generators)
```python
def read(lines):
    for line in lines:
        yield line.strip()

def keep_errors(items):
    for s in items:
        if s.startswith("ERR"):
            yield s

logs = ["ERR disk\n", "OK boot\n", "ERR net\n"]
print(list(keep_errors(read(logs))))
```
| Input line | After `read` | Passes `keep_errors`? |
|---|---|---|
| "ERR disk\n" | "ERR disk" | Yes |
| "OK boot\n" | "OK boot" | No |
| "ERR net\n" | "ERR net" | Yes |

Output: `['ERR disk', 'ERR net']`. To also remove duplicates, you add one more filter at the end of the chain; nothing else changes.

### 5.2.5 Repository (shared data)
**Idea:** components do not send data to each other; they all read and write one central store.

**Why it works:** sharing is easy. A new tool just reads the store. In an IDE, the editor, compiler, debugger and refactoring tool all use one project database of files and symbols.

**Why the watch-out:** everything goes through the store, so it can become a bottleneck and a single point of failure. Also, all components depend on the store's data model, so changing how one record is stored affects every component that reads it.

**Analogy:** a shared notice board in a staff room. Everyone reads and pins notes there. If the board is crowded, everyone waits.

### 5.2.6 Monolith vs microservices
**Monolith:** the whole application is built and deployed as one unit.
- **Why it suits small teams:** one code base, one build, one deployment, no network calls between parts.
- **Why it is hard to scale parts:** if only search is overloaded, you still have to run more copies of the whole application.

**Microservices:** many small services, each independently deployable, each **owns its own data**, talking over APIs.
- **Why they suit large systems:** each team owns and deploys its service; a busy service (search, matching) gets more instances without copying the rest.
- **Why they are complex:** one business action now crosses a network several times. Calls can fail half way, and keeping data consistent across services is hard.

**Analogy:** a monolith is one big restaurant kitchen; microservices are a food court where each stall runs on its own. The food court can add a second burger stall at lunch time, but an order that needs three stalls is harder to coordinate.

#### Worked example: a partial failure
1. The customer places an order.
2. Payment service charges the card: success.
3. Call to Inventory service times out: stock is never reserved.
4. Result: paid but not reserved. The services now disagree.

This is the "network failures, data consistency" watch-out. In a monolith, steps 2 and 3 would be one local transaction.

#### Worked example: sequential vs parallel calls
A page needs data from 4 services. Each call = 30 ms work + 10 ms network = 40 ms.
- One after another: 4 × 40 = **160 ms**.
- All at once (parallel): the page waits for the slowest call = **40 ms**.

#### Signs of a poor microservice split
- Two services share one database table (breaks "each owns its data").
- Two services call each other on every request and are always deployed together (they are really one component: a "distributed monolith").

### 5.2.7 Event driven / publish subscribe
**Idea:** a component publishes an event ("OrderPaid") to a broker. Any component that subscribed to that event reacts. The publisher does not know who listens.

**Why it works:** new consumers can be added without changing the publisher (loose coupling), and reactions happen as soon as events arrive (real time).

**Why the watch-out:** no single piece of code shows the whole chain of reactions, so the flow is hard to trace and debug.

**Analogy:** a radio station broadcasts; anyone who tunes in hears it. The station does not know its listeners.

#### Worked example: tracing events (Python)
```python
subs = {}
def subscribe(topic, fn):
    subs.setdefault(topic, []).append(fn)
def publish(topic, msg):
    for fn in subs.get(topic, []):
        fn(msg)

log = []
subscribe("order", lambda m: log.append("bill:" + m))
subscribe("refund", lambda m: log.append("audit:" + m))
publish("order", "A1")
publish("payment", "A2")
print(log)    # ['bill:A1']
```
| Publish | Subscribers of that topic | Added to log |
|---|---|---|
| ("order", "A1") | bill | "bill:A1" |
| ("payment", "A2") | none | nothing |

### 5.2.8 Peer to peer
**Idea:** every node is both client and server. In file sharing, each laptop downloads pieces from others and uploads pieces to others.

**Why it works:** there is no central server to overload or fail; capacity grows as more peers join.

**Why the watch-out:** any peer can send data, and peers are not trusted by default (security). Peers may hold different copies of data (consistency). Mitigation example: check each downloaded chunk against a trusted hash.

### 5.2.9 Service Oriented Architecture (SOA)
**Idea:** reusable enterprise services connected through an **enterprise service bus (ESB)** that routes and transforms messages.

**Why it works:** large organisations can join many existing systems (COBOL, Java, .NET) without rewriting them; the bus translates formats.

**Why the watch-out:** the bus and its middleware are heavy and complex.

**SOA vs microservices in one line:** SOA = enterprise integration through a central bus; microservices = small independent services, each with its own data, over lightweight APIs.

### 5.2.10 Styles can be combined
Real systems mix styles at different levels: an online store may use MVC in its web front end, a layered structure inside each service, and microservices for the back end. There is no rule of "one style per system".

## 5.3 Architectural Views (4 + 1 model, Kruchten)
- **Logical view:** key abstractions (classes).
- **Process view:** run time processes and interaction.
- **Development view:** how the software is split into modules for developers.
- **Physical view:** hardware and distribution.
- **+1 Scenarios (use cases):** tie the views together.

### Why several views?
No single diagram can show everything. A programmer, a network engineer and a performance tester each need a different picture of the same system. The scenarios are then walked through every view to check that the views fit together and that the design supports what users need.

**Analogy:** a house has a floor plan, a wiring diagram and a plumbing diagram. Each is a view of the same house for a different expert. Walking through "a family cooks dinner" checks that all three work together.

### Worked example: sorting concerns into views
| Concern | View | Clue |
|---|---|---|
| Class diagram of Student, Course, Enrollment | Logical | Key abstractions |
| Order service runs as 3 concurrent processes that pass jobs through a queue | Process | Run time, concurrency |
| How many threads serve requests and how they synchronise | Process | Run time |
| Which team owns which package; build dependencies | Development | Code organisation |
| Load balancer, two web servers, database on a separate machine | Physical | Hardware, distribution |
| "Student registers for a course" walked through all of the above | +1 Scenarios | Use case |

## 5.4 Architecture and Quality Attributes
- **Performance:** keep critical operations in few components; reduce communication.
- **Security:** layered architecture with the most critical assets in the inner layers.
- **Availability:** redundant components, fault tolerance.
- **Maintainability:** fine grained, loosely coupled, replaceable components.
- There are **trade offs**: e.g. more layers improve security and maintainability but can hurt performance.

### Why each guideline works
- **Performance:** every call between components, and especially across a network, adds delay. Fewer components on the critical path means fewer hops.
- **Security:** an attacker must get through every outer layer, each with its own checks, before reaching the inner assets (defence in depth).
- **Availability:** if one copy fails, another copy keeps working.
- **Maintainability:** a small, loosely coupled component can be changed or replaced without disturbing the others.

### Worked example: availability with redundancy (parallel)
Two web servers, each 99% available, fail independently. The site is up if **at least one** is up.
1. Chance one server is down: 1 − 0.99 = 0.01.
2. Chance both are down: 0.01 × 0.01 = 0.0001.
3. Availability = 1 − 0.0001 = 0.9999 = **99.99%**.

### Worked example: availability of a chain (series)
A request needs web server (99.9%), app server (99.9%) and database (99.5%), **all** working.
- Multiply: 0.999 × 0.999 × 0.995 = 0.99301 ≈ **99.30%**.
- A chain is always weaker than its weakest part.

### Worked example: where to add redundancy
Chain: web 99.99%, app 99.9%, database 99.0%. Duplicate one part (a redundant pair).
| Option | New availability of that part | System availability |
|---|---|---|
| No change | — | 0.9999 × 0.999 × 0.99 = 0.98891 |
| Duplicate web | 1 − 0.0001² ≈ 0.99999999 | ≈ 0.98901 |
| Duplicate app | 1 − 0.001² = 0.999999 | ≈ 0.98990 |
| Duplicate database | 1 − 0.01² = 0.9999 | ≈ **0.99880** |

Redundancy helps most at the **weakest link**.

### Worked example: downtime from an availability figure
| Availability | Downtime fraction | Downtime per 365-day year (8760 h) |
|---|---|---|
| 99% | 0.01 | 87.6 hours |
| 99.9% | 0.001 | 8.76 hours |
| 99.99% | 0.0001 | about 52.6 minutes |

### Common trade-offs
| Choice | Improves | Can hurt |
|---|---|---|
| More layers | Security, maintainability | Performance |
| Few large components | Performance | Maintainability |
| Many small components | Maintainability | Performance (more communication) |
| Copies of data on many servers | Availability | Security (more places to protect), consistency |
| Relaxed layering (skip a layer) | Performance | Maintainability (upper layers tied to data details) |

**Balancing a trade-off:** you do not have to choose one goal for the whole system. Make the busiest path coarse grained (fast) and keep the rest fine grained (easy to change).

## 5.5 Exam Tips
- Compiler phases or Unix `cat file | grep x | sort` → **pipe and filter**.
- Independent deployable services with their own databases → **microservices**.
- Separating data, display and input handling → **MVC**.
- Architecture decisions mainly shape **non functional** requirements.

### How to pick a style in a scenario question
Look for the clue words, then check the watch-out does not rule the style out.
| Clue in the question | Likely style |
|---|---|
| Data passes through a fixed sequence of steps; batch; stages | Pipe and filter |
| Many teams; one part must scale on its own; deploy independently | Microservices |
| Small team, first version, release soon | Monolith |
| New consumers added without changing the producer; react to events | Event driven / publish subscribe |
| Several tools share one central database | Repository |
| Many clients, one authoritative shared copy of data | Client server |
| Every node uploads and downloads; no central server | Peer to peer |
| Join many existing enterprise systems; message translation; bus | SOA |
| Separate display, data and input in an interactive app | MVC |
| Presentation, business and data kept apart; replace a layer | Layered |

#### Worked scenario
"A payroll job reads a CSV of hours, validates each row, computes tax, formats a payslip and prints it."
1. Clue words: reads → validates → computes → formats → prints, each step uses the previous output.
2. Is it interactive? No, it is a batch run. So the pipe-and-filter watch-out does not apply.
3. Answer: **pipe and filter**.

## 5.6 Common Mistakes to Avoid
1. **Calling every UI app "MVC must be used".** MVC adds complexity; a tiny single-screen tool does not need it.
2. **Thinking microservices are always better.** For a small team at an early stage, a monolith is usually the right choice.
3. **Letting two microservices share a table.** Each service owns its data; sharing tables couples them.
4. **Mixing up SOA and microservices.** SOA's mark is the enterprise service bus; microservices avoid a central bus.
5. **Putting SQL in a View.** Data access belongs in the Model.
6. **Forgetting the way back when counting layer overhead.** A reply crosses every boundary again.
7. **Multiplying availabilities for parallel copies.** Multiply for parts in **series**; for parallel copies use 1 − (chance all are down).
8. **Mixing up 4+1 views.** Classes = logical, running processes/threads = process, code packages = development, machines = physical.
9. **Believing a system must use only one style.** Styles are combined at different levels.
10. **Using pipe and filter for interactive systems.** It suits one-way data flow, not live user interaction.

## 5.7 Check Yourself
1. A stock dashboard, an alert service and a logger all react to "price changed" messages, and new consumers are added without changing the price feed. Which style is this?
2. In MVC, which part receives the request "GET /transcript"?
3. Two servers, each 98% available, run in parallel; the system is up if either is up. What is the availability?
4. A diagram shows two web servers and a database on separate machines. Which 4+1 view is it?
5. An architect adds two security layers. Which quality attribute is most likely to suffer?
6. Two services must always be deployed together and call each other on every request. What does that suggest?

**Answers**
1. Event driven / publish subscribe: the producer does not know its consumers, so new ones plug in freely.
2. The Controller. It then asks the Model for data and picks the View.
3. Both down = 0.02 × 0.02 = 0.0004, so availability = 1 − 0.0004 = 0.9996 = 99.96%.
4. Physical view (hardware and distribution).
5. Performance, because every request passes through more layers.
6. The service boundary is wrong; they act as one unit and should probably be merged.

## 5.8 Quick Revision Box
- **Architecture** = main components + how they connect + guiding principles. It mainly shapes **non functional** qualities and is expensive to change late.
- **Layered:** each layer uses the one below; easy to replace a layer; overhead per layer.
- **Client server:** shared data on a server; server = bottleneck / single point of failure.
- **MVC:** Model = data/logic, View = display, Controller = input; overkill for tiny apps.
- **Pipe and filter:** chain of transformations (compilers, Unix pipes); not for interactive systems.
- **Repository:** central shared store (IDEs); store = bottleneck; schema change affects all.
- **Monolith:** one unit; small teams; hard to scale parts.
- **Microservices:** small, independently deployable, own their data; distributed complexity, network failures, consistency.
- **Event driven:** publish/subscribe via broker; loose coupling; hard to trace.
- **Peer to peer:** every node client and server; security and consistency risks.
- **SOA:** reusable services through an enterprise service bus; heavy middleware.
- **4+1:** logical (classes), process (run time), development (modules), physical (hardware), +1 scenarios.
- **Qualities:** performance → few components, little communication; security → critical assets inner layers; availability → redundancy; maintainability → small loosely coupled parts.
- **Availability maths:** series → multiply; parallel → 1 − product of downtimes.

---

# 6. Design Quality and Design Patterns

## 6.1 The Big Idea
Good design makes software **easy to understand, change and test**. Two key measures: **cohesion** and **coupling**.

Most of the cost of software comes **after** the first version: fixing bugs, adding features, moving to a new database. A good design keeps each of those changes **small and local**. A bad design turns every small change into a hunt through many files. Everything in this chapter (cohesion, coupling, SOLID, design patterns) is a tool for the same goal: **one change should touch as few places as possible**.

### Real-life analogy: a kitchen
- **High cohesion:** each drawer holds one kind of thing (all spoons together).
- **Low coupling:** you can replace the stove without rebuilding the fridge.

Think of the opposite kitchen: spoons, batteries and medicine mixed in one drawer (low cohesion), and a stove that is wired into the fridge so both must be replaced together (high coupling). It works, but every change is painful.

> **How to study this chapter:** for each scenario or code box, name the cohesion type, coupling type, principle or pattern **before** you read the answer. The NSCT mostly asks you to recognise these in a short description or a snippet.

## 6.2 Cohesion and Coupling
- **Cohesion:** how closely the parts **inside** one module belong together. Aim **high**.
- **Coupling:** how much modules **depend on each other**. Aim **low**.

### Why does it work like this?
- **High cohesion** means that everything about one job lives in one place. When the job changes, you edit one module, and you can understand that module on its own.
- **Low coupling** means a module knows as little as possible about the others. When one module changes inside, the others do not notice. You can also test a loosely coupled module by itself.
- The two usually move together: splitting a muddled module into focused ones (higher cohesion) also tends to reduce how much the pieces must know about each other (lower coupling).

### Cohesion types (worst → best)
Coincidental → Logical → Temporal → Procedural → Communicational → Sequential → **Functional** (best: does exactly one well defined task).

| Cohesion type | Why the parts are together | Example |
|---|---|---|
| Coincidental | No real reason | A `Helpers` class with `formatDate()`, `playBeep()`, `calculateTax()` |
| Logical | Same **kind** of job, one chosen by a flag | `doIO(kind)` that prints, saves to file or sends on the network |
| Temporal | They run at the same **time** | `startup()` that opens the log, clears the cache, loads settings |
| Procedural | They follow a set **order** of steps, data may be unrelated | "check login, then show menu, then play welcome sound" |
| Communicational | They work on the **same data** | Print a customer's address, total their orders, compute their points (same record) |
| Sequential | **Output of one part is input of the next** | `parse` → `validate` → `charge` |
| Functional | Every part serves **one single task** | `computeTax(income)` |

**Memory trick (worst to best):** "**C**an **L**azy **T**eachers **P**lease **C**heck **S**tudents' **F**iles?" = Coincidental, Logical, Temporal, Procedural, Communicational, Sequential, Functional.

### Coupling types (worst → best)
**Content** (one module changes another's internals) → Common (shared global data) → External → Control (passing a flag that controls behaviour) → Stamp (passing a whole structure when only part is needed) → **Data** (passing only needed simple data) → No coupling.

| Coupling type | What the modules share | Example |
|---|---|---|
| Content | One reaches **inside** the other | Class B writes class A's private `balance` directly |
| Common | A **global** variable | Two modules read and write `currentTaxRate` |
| External | An outside format, device or protocol | Two modules both depend on the exact layout of a CSV file |
| Control | A **flag** that steers the other's logic | `printValue(amount, asPercent)` |
| Stamp | A **whole record** when only part is used | `tax(Employee e)` that reads only `e.salary` |
| Data | Only the **simple values needed** | `rent(length, width, rate)` |
| No coupling | Nothing | Two modules that never interact |

### Worked example: improving coupling step by step (C++)
```cpp
// Version 1: control coupling (the flag picks the logic)
void printValue(double amount, bool asPercent) {
    if (asPercent) cout << amount * 100 << "%\n";
    else           cout << amount << "\n";
}

// Version 2: stamp coupling (whole record, one field used)
struct Employee { string name, address; double salary; int leaveDays; };
double tax(const Employee& e) { return e.salary * 0.1; }
```
| Step | Problem | Fix | New coupling |
|---|---|---|---|
| 1 | The caller must know how `printValue()` works inside to choose the flag | Split into `printAmount(x)` and `printPercent(x)` | Data |
| 2 | `tax()` depends on the whole `Employee` layout but needs only `salary` | Change to `tax(double salary)` | Data |
| Check | `tax(50000)` | 50000 × 0.1 | returns 5000 either way |

The behaviour is the same after each fix; only the dependencies got smaller.

### Worked example: naming the cohesion of a module
Scenario: `processPayment(raw)` calls `parseCard(raw)`, gives the result to `validate()`, and gives that result to `charge()`.

1. Is there a reason the parts are together? Yes, so not coincidental.
2. Are they grouped by kind, by time or only by order? No, they are linked by **data**.
3. Do they only share the same input, or does each result feed the next step? Each result feeds the next.
4. So the answer is **sequential** cohesion (second best).

## 6.3 Design Principles

### SOLID
- **S**ingle Responsibility: a class should have one reason to change.
- **O**pen/Closed: open for extension, closed for modification.
- **L**iskov Substitution: a subclass must be usable wherever its parent is expected, without breaking behaviour.
- **I**nterface Segregation: many small specific interfaces are better than one fat interface.
- **D**ependency Inversion: depend on abstractions (interfaces), not concrete classes.

### Why each one helps (with a symptom you can spot)
| Principle | Symptom when it is broken | Typical fix |
|---|---|---|
| Single Responsibility | Several teams keep changing the same class (`Invoice` that calculates, prints, saves and emails) | Split into `Invoice`, `InvoicePrinter`, `InvoiceRepository`, `InvoiceMailer` |
| Open/Closed | Every new type means another `if`/`else if` branch in old code | Put the varying behaviour behind an interface; add new classes |
| Liskov Substitution | A subclass throws an error or quietly changes what a parent method promises | Fix the hierarchy (for example `FlyingBird` separate from `Bird`) |
| Interface Segregation | A class writes empty methods just to satisfy an interface (`Robot.eat()`) | Split the fat interface into small ones |
| Dependency Inversion | A high-level class creates a concrete low-level class with `new` inside | Depend on an interface and pass the object in (dependency injection) |

### Worked example: Open/Closed (Java)
```java
// Breaks Open/Closed: adding Triangle means editing this method
double area(Object s) {
    if (s instanceof Circle) { Circle c = (Circle) s; return 3.14 * c.r * c.r; }
    else if (s instanceof Square) { Square q = (Square) s; return q.side * q.side; }
    return 0;
}

// Follows Open/Closed: a new shape is just a new class
interface Shape { double area(); }
class Square implements Shape {
    double side;
    Square(double side) { this.side = side; }
    public double area() { return side * side; }
}
// new Square(3).area() gives 9.0
```

### Worked example: the Liskov trap (Java)
```java
class Rectangle {
    protected int w, h;
    void setWidth(int w)  { this.w = w; }
    void setHeight(int h) { this.h = h; }
    int area() { return w * h; }
}
class Square extends Rectangle {
    void setWidth(int w)  { this.w = w; this.h = w; }
    void setHeight(int h) { this.w = h; this.h = h; }
}
static void stretch(Rectangle r) { r.setWidth(5); r.setHeight(4); System.out.print(r.area() + " "); }
// stretch(new Rectangle()); stretch(new Square());   prints: 20 16
```
| Call | After `setWidth(5)` | After `setHeight(4)` | `area()` |
|---|---|---|---|
| Rectangle | w = 5, h = 0 | w = 5, h = 4 | 20 |
| Square | w = 5, h = 5 | w = 4, h = 4 | 16 |

`stretch()` was written for any Rectangle and expected 20. The Square gives 16, so a Square cannot safely stand in for a Rectangle: Liskov Substitution is broken even though the code compiles and "a square is a rectangle" sounds right.

### Others
- **DRY:** Don't Repeat Yourself.
- **KISS:** Keep It Simple.
- **YAGNI:** You Aren't Gonna Need It (do not build features "just in case").
- **Information hiding / encapsulation.**
- **Separation of concerns.**
- **Law of Demeter:** talk only to your immediate friends (avoid `a.getB().getC().doX()`).

| Principle | Quick test | Example of breaking it |
|---|---|---|
| DRY | Is the same logic in more than one place? | The same CNIC validation copied into four screens |
| KISS | Is there a simpler design that does the same job? | A plug-in framework for a two-option menu |
| YAGNI | Did anyone actually ask for this? | Export to six formats when only PDF was requested |
| Law of Demeter | Does one line walk through objects returned by other objects? | `order.getCustomer().getAddress().getCity()`; better: `order.getShippingCity()` |

### Code smells and refactoring
- Smells: long method, large class, duplicated code, long parameter list, feature envy, shotgun surgery, god class.
- **Refactoring:** improving internal structure **without changing external behaviour**. Needs good tests.

| Smell | What it looks like | Common refactoring |
|---|---|---|
| Long method | One method of 200 lines | Extract method |
| Large class / god class | One class that knows and does everything | Extract class |
| Duplicated code | Copy-pasted blocks | Extract one shared method |
| Long parameter list | `create(a, b, c, d, e, f, g)` | Introduce a parameter object or a Builder |
| Feature envy | A method uses another class's fields more than its own | Move method to that class |
| Shotgun surgery | One change needs small edits in many classes | Move the scattered logic into one class |

**Why tests matter:** refactoring promises "same behaviour". The only practical proof is a test suite that passes **before** and **after** the change.

## 6.4 Design Patterns (Gang of Four, 23 patterns)
A **design pattern** is a reusable solution to a common design problem.

A pattern is **not** a library you download. It is a named idea ("wrap the object", "notify the list of listeners") that experienced designers have used many times. Knowing the names lets a team say "use a Strategy here" instead of explaining the whole design.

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

The four patterns in the last row in one line each:
- **Chain of Responsibility:** pass a request along a chain of handlers until one handles it (team lead → manager → director approving expenses).
- **Mediator:** objects talk only to one central coordinator instead of to each other (aircraft and a control tower).
- **Visitor:** add new operations to a fixed class hierarchy without editing those classes.
- **Memento:** save an object's internal state as a snapshot and restore it later, without exposing its private fields (game checkpoints).

### How to recognise a pattern in code
Look for the "fingerprint", not the class names:

| You see in the code | Pattern |
|---|---|
| Private constructor + static `getInstance()` returning one stored object | Singleton |
| An abstract `createX()` method overridden by subclasses | Factory Method |
| One factory object with `createButton()`, `createMenu()`, ... for one family | Abstract Factory |
| Chained setters returning `this`, then `build()` | Builder |
| A `clone()` method returning a copy of itself | Prototype |
| A class implementing interface A that holds an object of incompatible type B and translates calls | Adapter |
| A class that **is** an X and **has** an X, adds something, then calls the inner X | Decorator |
| Same interface as the real object, but checks or delays before calling it | Proxy |
| One class whose simple method calls several subsystem classes | Facade |
| Leaf and container share an interface; the container holds a list of children | Composite |
| A list of listeners, all called in a loop when something changes | Observer |
| A context holding a swappable algorithm object chosen by the client | Strategy |
| State objects that decide the next state themselves | State |
| Objects with `execute()` (and often `undo()`) kept in a history list | Command |
| A base-class method calling steps in a fixed order, some steps abstract | Template Method |
| `hasNext()` / `next()` | Iterator |

### Worked example: Strategy (Java)
```java
interface PaymentStrategy { String pay(int amount); }
class CardPayment     implements PaymentStrategy { public String pay(int a) { return "Card paid " + a; } }
class JazzCashPayment implements PaymentStrategy { public String pay(int a) { return "JazzCash paid " + a; } }

class Checkout {
    private PaymentStrategy strategy;
    Checkout(PaymentStrategy s) { strategy = s; }
    void setStrategy(PaymentStrategy s) { strategy = s; }   // swap at run time
    void finish(int amount) { System.out.println(strategy.pay(amount)); }
}
// Checkout c = new Checkout(new CardPayment()); c.finish(1500);
// c.setStrategy(new JazzCashPayment());           c.finish(700);
// prints: Card paid 1500
//         JazzCash paid 700
```
**Why it helps:** adding EasyPaisa means writing one new class. `Checkout` is never edited (Open/Closed), and it depends only on the `PaymentStrategy` interface (Dependency Inversion). Compare this with a long `if (method == "card") ... else if (method == "jazzcash") ...` chain.

### Worked example: Observer, traced (C++)
```cpp
class Observer { public: virtual void notify(int t) = 0; virtual ~Observer() {} };
class Display : public Observer {
    string name;
public:
    Display(string n) : name(n) {}
    void notify(int t) override { cout << name << t << " "; }
};
class Sensor {
    vector<Observer*> obs;
public:
    void attach(Observer* o) { obs.push_back(o); }
    void setTemp(int t) { for (Observer* o : obs) o->notify(t); }
};
int main() {
    Display a("A"), b("B");
    Sensor s;
    s.attach(&a);
    s.setTemp(30);
    s.attach(&b);
    s.setTemp(31);
}
```
| Step | List of observers | Printed |
|---|---|---|
| `attach(&a)` | A | |
| `setTemp(30)` | A | `A30` |
| `attach(&b)` | A, B | |
| `setTemp(31)` | A, B | `A31 B31` |

Output: `A30 A31 B31`. Each update goes only to the observers attached **at that moment**. The Sensor knows only the `Observer` interface, so new kinds of display can be added without editing it.

### Worked example: Decorator, traced (Java)
```java
interface Coffee { int cost(); String desc(); }
class Plain implements Coffee {
    public int cost() { return 200; }
    public String desc() { return "coffee"; }
}
class Milk implements Coffee {
    private Coffee inner;
    Milk(Coffee c) { inner = c; }
    public int cost() { return inner.cost() + 50; }
    public String desc() { return inner.desc() + " + milk"; }
}
class Sugar implements Coffee {
    private Coffee inner;
    Sugar(Coffee c) { inner = c; }
    public int cost() { return inner.cost() + 20; }
    public String desc() { return inner.desc() + " + sugar"; }
}
// Coffee c = new Sugar(new Milk(new Plain()));
// System.out.println(c.desc() + " = " + c.cost());   prints: coffee + milk + sugar = 270
```
Trace `c.cost()` from the outside in:
1. `Sugar.cost()` asks its inner object: `Milk.cost()`.
2. `Milk.cost()` asks its inner object: `Plain.cost()` = 200.
3. Milk adds 50: 250.
4. Sugar adds 20: **270**.

With 2 extras, subclassing would need a class for every combination (Milk, Sugar, MilkSugar, ...). With decorators you just stack wrappers, in any order, at run time. Java's I/O streams work the same way: `new BufferedReader(new FileReader("a.txt"))`.

### Worked example: Adapter (Java)
```java
interface PaymentGateway { void pay(double rupees); }   // what our app expects
class ThirdPartyPay {                                    // library we cannot change
    void makePayment(long paisa) { System.out.println("Paid " + paisa + " paisa"); }
}
class ThirdPartyGateway implements PaymentGateway {      // the adapter
    private ThirdPartyPay api = new ThirdPartyPay();
    public void pay(double rupees) { api.makePayment(Math.round(rupees * 100)); }
}
// new ThirdPartyGateway().pay(250.5);   prints: Paid 25050 paisa
```
Like a travel plug adapter: the socket (library) and the plug (our app) both stay as they are; the adapter sits between them and converts 250.5 rupees into 25050 paisa.

### Worked example: Singleton (Java)
```java
class Logger {
    private static Logger instance;
    private Logger() { System.out.println("Logger created"); }
    static synchronized Logger getInstance() {
        if (instance == null) instance = new Logger();
        return instance;
    }
}
// Logger a = Logger.getInstance(); Logger b = Logger.getInstance();
// System.out.println(a == b);   prints: Logger created
//                                       true
```
**Why `synchronized`?** Without it, two threads could both see `instance == null` at the same moment and each create a Logger, so there would be two "single" instances. Making the method synchronized (or creating the instance eagerly when the class loads) closes that gap.

### Look-alike pairs (the favourite trick questions)
| Pair | How to tell them apart |
|---|---|
| Strategy vs State | Strategy: the **client** picks the algorithm. State: the **state objects** move the object to the next state themselves. |
| Strategy vs Template Method | Strategy uses **composition** (swap an object at run time). Template Method uses **inheritance** (subclasses override steps of a fixed skeleton). |
| Decorator vs Proxy | Both keep the same interface. Decorator **adds behaviour** and can be stacked. Proxy **controls access** (security check, lazy loading). |
| Adapter vs Facade | Adapter **converts** one interface into another (usually one class). Facade gives a **new, simpler** interface to many classes. |
| Factory Method vs Abstract Factory | Factory Method: **one** overridable creation method. Abstract Factory: an object that creates a whole **family** of related products. |
| Composite vs Decorator | Composite holds a **list of children** (a tree). Decorator wraps **exactly one** object. |
| Command vs Memento | Command stores an **action** (with undo). Memento stores a **snapshot of state**. |
| Facade vs Mediator | Facade's subsystem classes do not know the facade exists. In Mediator the colleagues **talk to each other through** the mediator. |

### Analogy round-up
- **Singleton:** a country has one president at a time; everyone refers to the same person.
- **Observer:** subscribing to a YouTube channel; you are told when a video is uploaded.
- **Strategy:** choosing how to travel to university (bus, bike, car) on the day; the destination is the same.
- **Decorator:** adding toppings to a pizza; each topping wraps what was already there and adds its price.
- **Facade:** a hotel receptionist; you ask once and they deal with housekeeping, kitchen and laundry.
- **Proxy:** a security guard at a door; same door, but someone checks before you get in.
- **Command:** a written order slip in a restaurant; it can wait in a queue or be cancelled.

## 6.5 Exam Tips
- Aim for **high cohesion, low coupling**.
- Only one instance → **Singleton**. Notify subscribers → **Observer**. Switch algorithm at run time → **Strategy**. Wrap incompatible interface → **Adapter**. Add features at run time by wrapping → **Decorator**. Simplify a subsystem → **Facade**.
- Refactoring does **not** change external behaviour.
- A subclass that throws an error for a method the parent supports violates **Liskov Substitution**.
- A flag parameter that chooses what a function does → **control coupling**. A shared global → **common coupling**.
- Many matching objects for a theme or platform → **Abstract Factory**. Many optional constructor parameters → **Builder**.
- Undo/redo or queued requests → **Command**. Tree of parts and wholes → **Composite**. Lazy loading or access check → **Proxy**.

## 6.6 Common Mistakes to Avoid
1. **Mixing up the two scales.** Cohesion should be **high**, coupling should be **low**. "Low cohesion, high coupling" is the worst combination.
2. **Getting the direction of a scale wrong.** Coincidental cohesion and content coupling are the **worst**; functional cohesion and data coupling are the **best**.
3. **Calling every bundle of steps "functional".** If the parts are linked only by the same data, it is communicational; if each output feeds the next step, it is sequential.
4. **Thinking passing an object is always fine.** Passing a whole record when only one field is needed is stamp coupling; pass the field instead.
5. **Thinking "is-a" in English guarantees Liskov.** A square "is a" rectangle in maths, but a `Square` class that changes how `setWidth()` behaves breaks code written for `Rectangle`.
6. **Naming a pattern from a class name.** A class called `PaymentAdapter` might really be a Facade. Look at what the code does, not what it is called.
7. **Confusing look-alike patterns** (Strategy/State, Decorator/Proxy, Adapter/Facade). Use the look-alike table above.
8. **Believing refactoring may add features.** Refactoring changes structure only. Adding a feature is a separate step.
9. **Forgetting thread safety in a lazy Singleton.** A plain `if (instance == null) instance = new ...` can create two objects when two threads call it at once.
10. **Using patterns everywhere.** A pattern adds classes. If a simple `if` is enough and nothing will vary, KISS and YAGNI say keep it simple.

## 6.7 Check Yourself
1. Two modules both read and write a global variable `discountRate`. What type of coupling is this?
2. A function `report(Student s)` uses only `s.cgpa`. What coupling is this, and how do you improve it?
3. An app needs one shared configuration object that is loaded once. Which pattern fits?
4. A class `Ostrich` extends `Bird` and throws an error in `fly()`. Which principle is broken?
5. In `new Sugar(new Milk(new Plain()))`, with Plain = 200, Milk = +50 and Sugar = +20, what is `cost()`?
6. A traffic light's state objects decide which light comes next. Is this Strategy or State?

**Answers**
1. Common coupling (shared global data).
2. Stamp coupling. Pass only the needed value, for example `report(double cgpa)`, which gives data coupling.
3. Singleton.
4. Liskov Substitution: the subclass cannot be used everywhere its parent is expected.
5. 270 (200 + 50 + 20). The outer wrapper asks the inner one first, then adds its own part.
6. State, because the state objects choose the next state themselves. In Strategy the client would choose.

## 6.8 Quick Revision Box
| Topic | Remember |
|---|---|
| Goal | High cohesion, low coupling |
| Cohesion (worst → best) | Coincidental, Logical, Temporal, Procedural, Communicational, Sequential, Functional |
| Coupling (worst → best) | Content, Common, External, Control, Stamp, Data, No coupling |
| SOLID | One reason to change; extend without editing; subclasses substitutable; small interfaces; depend on abstractions |
| Other principles | DRY, KISS, YAGNI, information hiding, separation of concerns, Law of Demeter |
| Refactoring | Better structure, same external behaviour, needs tests |
| Creational | Singleton, Factory Method, Abstract Factory, Builder, Prototype |
| Structural | Adapter, Decorator, Facade, Composite, Proxy, Bridge, Flyweight |
| Behavioural | Observer, Strategy, Command, Iterator, State, Template Method, Chain of Responsibility, Mediator, Visitor, Memento |
| Key look-alikes | Strategy (client picks) vs State (states pick); Decorator (adds) vs Proxy (controls); Adapter (converts) vs Facade (simplifies) |

---

# 7. Black Box Testing Techniques

## 7.1 The Big Idea
**Testing** is executing a program to find defects. It can show the **presence** of bugs, never their absence (Dijkstra). **Exhaustive testing is impossible**, so we choose test cases cleverly.

**Black box (functional / specification based) testing:** test **what** the system does using inputs and expected outputs, **without** looking at the code.

You treat the program like a sealed box. You know what goes in, you know (from the specification) what should come out, and you compare. You never open the box to see how it works inside.

### Why is exhaustive testing impossible?
Count the inputs. A form with three fields, each holding any 8-bit value (0 to 255), already has 256 x 256 x 256 = 2^24 = **16,777,216** combinations. Add one more field, a date, or a text box, and the number explodes. Even a fast machine cannot run them all, and a person cannot check every result.

So the real skill is choosing a **small** set of tests that is **likely to find the bugs**. Every technique in this chapter is a different rule for choosing those tests.

### Why "presence, never absence"?
If 2,000 tests pass, you only know those 2,000 inputs work. A bug can hide in input number 2,001. That is why a passing test suite means "no defects found by these tests", not "no defects".

### Real-life analogy: testing a lift's weight limit
A lift is rated for 0 to 800 kg. Testing 100, 200, 300 and 400 kg tells you nothing new; they behave the same. Test a **typical** load once, then the **edges**: 800 kg (should work) and 801 kg (should refuse). Bugs love edges.

> **How to study this chapter:** for every worked example, cover the answer, work it out on paper (count the rules, draw the state table, list the pairs), then check. Counting and tracing by hand is exactly what the test measures.

## 7.2 Equivalence Partitioning (EP)
Split all possible inputs into **partitions** (classes) the system should treat the same way. Test **one value from each** partition, including **invalid** partitions.

### Why does it work?
If the program treats 19, 20 and 21 the same way (same rule, same code path, same output), then one of them is as good as all three. If 20 works, 19 almost certainly works too. If 20 fails, 19 almost certainly fails for the same reason. Testing all three wastes time.

### Worked example: age 17 to 25 (whole numbers)

| Partition | Range | Valid? | Test value |
|---|---|---|---|
| P1 | below 17 | Invalid | 12 |
| P2 | 17 to 25 | Valid | 21 |
| P3 | above 25 | Invalid | 30 |

**3 test cases.** Also consider invalid types (letters, empty, negative) if the specification covers them.

### Worked example: partitions from outputs
A function labels an age as "child" (0 to 12), "teen" (13 to 19) or "adult" (20 to 120). Each different **output** is its own valid partition:

| Partition | Range | Valid? | Test value | Expected |
|---|---|---|---|---|
| P1 | below 0 | Invalid | -5 | error |
| P2 | 0 to 12 | Valid | 8 | child |
| P3 | 13 to 19 | Valid | 16 | teen |
| P4 | 20 to 120 | Valid | 50 | adult |
| P5 | above 120 | Invalid | 150 | error |

5 partitions, so 5 tests.

### Rule: test each invalid partition on its own
Suppose quantity must be 1 to 10 and the coupon code must exist. If one test uses quantity 0 **and** an unknown coupon, the screen says "Invalid input", but which check caught it? If the quantity check is broken, the coupon check still shows the error and hides the bug. This is called **error masking**. So:
- Valid partitions can be combined in one test.
- Each **invalid** partition gets its **own** test, with valid values for every other input.

## 7.3 Boundary Value Analysis (BVA)
Errors cluster at edges (`>` instead of `>=`, off by one). Test **just below, on, and just above** each boundary.

For 17 to 25: **16, 17, 25, 26**. (Some versions also include 18 and 24: the "3 value" approach gives 16, 17, 18, 24, 25, 26.)

### Why do bugs love edges?
The specification says "17 to 25". The programmer must turn that into code, and the easy mistakes are all at the edges:

| Intended | Buggy code | Which test catches it? |
|---|---|---|
| `age >= 17` | `age > 17` | 17 (should be accepted, is refused) |
| `age <= 25` | `age < 25` | 25 (should be accepted, is refused) |
| `age <= 25` | `age <= 26` | 26 (should be refused, is accepted) |

A middle value like 21 passes in every row. Only boundary values expose these bugs.

### Combining both
A strong set: **12, 16, 17, 21, 25, 26, 30**.

### Worked example: marks to grade
Marks 0 to 100. A: 85 to 100, B: 70 to 84, C: 50 to 69, F: 0 to 49.
- Partitions: invalid (< 0), F, C, B, A, invalid (> 100) → **6 partitions**.
- Boundaries: −1, 0, 49, 50, 69, 70, 84, 85, 100, 101.

There are 5 edges (below 0, F/C, C/B, B/A, above 100) and each one is tested on both sides, so 5 x 2 = 10 boundary values.

### Worked example: password length 8 to 16
- EP: 5 (invalid short), 12 (valid), 20 (invalid long).
- BVA: 7, 8, 16, 17.

### Step size matters
The value "just outside" depends on how precise the field is.
- Whole kilograms 1 to 30: just outside is 0 and 31.
- Price 0.01 to 999.99 (two decimal places): the step is 0.01, so the neighbours are **0.00** and **1000.00**, not 0 and 1000 picked at random.

### Counting BVA tests for several inputs
For functions with several numeric inputs, textbooks vary one input at a time and hold the others at a nominal (middle) value:

| Version | Values per input | Formula for n inputs | n = 2 |
|---|---|---|---|
| Normal BVA | min, min+, nominal, max-, max | 4n + 1 | 9 |
| Robust BVA | adds min- and max+ | 6n + 1 | 13 |
| Worst-case BVA | every combination of the 5 values | 5^n | 25 |

The "+1" is the single test where every input is nominal; it is counted once, not once per input.

## 7.4 Other Black Box Techniques
- **Decision table testing:** for combinations of conditions. n binary conditions → up to **2ⁿ** rules.
  - Example: loan approved if salary ≥ 50,000 **and** no default history. 2 conditions → 4 rules.
- **State transition testing:** test valid and invalid transitions (e.g. ATM card blocked after 3 wrong PINs).
- **Use case testing:** test main and alternative flows of each use case.
- **Pairwise (all pairs) testing:** cover every pair of parameter values with far fewer tests than all combinations.
- **Error guessing:** experience based (empty input, zero, very long strings, special characters).
- **Exploratory testing:** simultaneous learning, test design and execution.

Sections 7.5 to 7.10 explain each of these in depth, with worked examples. **Cause-effect graphing**, a close partner of decision tables, is added in 7.6.

## 7.5 Decision Table Testing in Depth

### The Big Idea
EP and BVA look at one input at a time. But many business rules depend on **combinations**: "free delivery if the customer is registered **and** the cart is at least 2,000". A decision table lists every combination of conditions and the action expected for each, so no combination is forgotten.

### Structure
| Part | Contains |
|---|---|
| Conditions (top rows) | the inputs or facts, e.g. "Registered user" |
| Actions (bottom rows) | the outcomes, e.g. "Free delivery" |
| Rules (columns) | one combination of condition values and the actions it triggers |

Each rule (column) becomes at least one test case.

### Worked example: the loan rule
Loan approved if salary ≥ 50,000 **and** no default history.

| | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Salary ≥ 50,000 | Y | Y | N | N |
| No default history | Y | N | Y | N |
| **Approve** | X | | | |
| **Reject** | | X | X | X |

2 conditions → 2^2 = 4 rules. Only R1 (both true) approves, because the rule uses AND.

Test data, one per rule: (60,000, clean), (60,000, defaulted), (40,000, clean), (40,000, defaulted). Add the boundary 50,000 to R1 to catch a `>` versus `>=` bug: decision tables and BVA work well together.

### How many rules?
- **Limited entry** (every condition is Y/N): **2ⁿ** rules. 3 conditions → 8, 5 conditions → 32.
- **Extended entry** (a condition has more than two values): multiply the number of values. Passenger type (child, adult, senior) and day (weekday, weekend) → 3 x 2 = **6** rules.

### Why multiply?
Every value of the first condition can meet every value of the second. Draw it as a grid: 3 rows (passenger types) x 2 columns (days) = 6 boxes. Adding the counts (3 + 2 = 5) is the most common mistake.

### Collapsing with "don't care" (-)
Sometimes one condition decides the outcome alone. In the loan table, if there **is** a default history the loan is rejected whatever the salary. R2 and R4 have the same action and differ only in salary, so they merge:

| | R1 | R2+R4 | R3 |
|---|---|---|---|
| Salary ≥ 50,000 | Y | - | N |
| No default history | Y | N | Y |
| **Approve** | X | | |
| **Reject** | | X | X |

**Check the collapsed table:** each "-" stands for both Y and N, so it doubles that rule. R1 = 1, R2+R4 = 2, R3 = 1. Total 1 + 2 + 1 = 4 = 2^2. The table is still complete.

### Impossible combinations
Some combinations can never happen. With conditions "temperature below 0 °C" and "temperature above 40 °C", both cannot be Y. Of 2^2 = 4 combinations only 3 are feasible, so you test 3 rules, not 4. Always ask: "Can this column actually happen?"

### Checking a table for errors
When rules overlap after collapsing, expand every "-" and compare:
- Two rules cover the same combination with the **same** action → **redundant** (harmless, but untidy).
- Two rules cover the same combination with **different** actions → **contradictory** (a real specification error; ask the analyst).
- A combination no rule covers → **incomplete**.

### Analogy: a restaurant menu grid
Think of a pizza shop's price grid: size (small, medium, large) down the side, crust (thin, thick) across the top. Every box has a price. A decision table is the same grid for rules, and a tester simply orders one pizza from every box.

## 7.6 Cause-Effect Graphing

### The Big Idea
A **cause-effect graph** draws the logic of a specification before you build the decision table. **Causes** are input conditions; **effects** are outputs or actions. They are joined with AND, OR and NOT. The graph is then turned into a decision table, and each column becomes a test.

### Worked example: cash withdrawal
- C1: card is valid
- C2: PIN is correct
- C3: account is frozen
- E1: allow withdrawal = C1 AND C2 AND NOT C3

Of the 2^3 = 8 combinations, E1 is true in exactly **1**: (C1, C2, C3) = (T, T, F). Trace them:

| C1 | C2 | C3 | E1 |
|---|---|---|---|
| T | T | F | **T** |
| T | T | T | F |
| T | F | any | F |
| F | any | any | F |

### Constraints between causes and effects (Myers' notation)
| Symbol | Name | Meaning |
|---|---|---|
| E | Exclusive | at most one of the causes can be true |
| I | Inclusive | at least one of the causes must be true |
| O | One and only one | exactly one of the causes is true |
| R | Requires | if cause A is true, cause B must be true |
| M | Masks | if effect E1 is true, effect E2 is forced false (works on effects) |

### Why do constraints matter?
They remove impossible columns. Payment by card, wallet or cash under **O** gives 3 choices, not 2^3 = 8. If "pay with points" **requires** "logged in", the column (points = T, logged in = F) is dropped. Fewer, cleaner tests, and no time wasted on combinations that cannot occur.

### What does the graph add?
Writing a decision table straight from long text can miss hidden logic. The graph makes the AND/OR/NOT structure and the constraints visible first, so the table that comes out is smaller and correct.

## 7.7 State Transition Testing in Depth

### The Big Idea
Some systems behave differently depending on **what happened before**. A lift, an ATM, a media player, an order (New, Paid, Shipped). The same event (press "Play", send "cancel") can be accepted in one state and refused in another. State transition testing models the system as **states**, **events** and **transitions**, and tests them.

### Parts of a state model
| Term | Meaning | Example |
|---|---|---|
| State | a condition the system stays in | Paused |
| Event | something that happens | press Play |
| Transition | move from one state to another caused by an event | Paused -play-> Playing |
| Guard | a condition that must be true for the transition | ship [address verified] |
| Action | what the system does during the transition | print receipt |

### Worked example: the ATM PIN rule
The card is blocked after 3 wrong PINs in a row.

```
Wait PIN --wrong--> 1 wrong --wrong--> 2 wrong --wrong--> Blocked
   |                   |                  |
   +------correct------+------correct-----+-----> Menu
```

Tests that cover every transition:
1. correct → Menu
2. wrong, correct → Menu
3. wrong, wrong, correct → Menu
4. wrong, wrong, wrong → Blocked

Test 4 is the only one that reaches Blocked. Also send a negative test: after Blocked, a correct PIN must **not** open the menu.

### The state table: finding invalid transitions
A diagram shows only what is allowed. A **state table** has one cell for every state and event pair, so the gaps become visible.

Example: a lamp with states Off, Dim, Bright and events press and hold.

| State \ Event | press | hold |
|---|---|---|
| Off | Dim | **(invalid)** |
| Dim | Bright | Off |
| Bright | Off | Off |

3 states x 2 events = 6 cells; 5 are valid, so **6 - 5 = 1** invalid transition (hold while Off). Test it to check the system ignores or rejects it safely.

**Careful:** a transition that returns to the **same** state (a self-loop, such as a turnstile that stays Locked when pushed) is still a **valid** transition. Only empty cells are invalid.

### Coverage levels
| Coverage | What it means | How to count |
|---|---|---|
| All states | visit every state at least once | number of states |
| 0-switch (all transitions) | fire every valid transition at least once | number of valid transitions |
| 1-switch (transition pairs) | fire every valid pair of consecutive transitions | for each state: (transitions in) x (transitions out), then add |

**Worked count of 1-switch pairs for the lamp:**
- Off: in = 3 (Bright-press, Dim-hold, Bright-hold), out = 1 → 3 pairs
- Dim: in = 1, out = 2 → 2 pairs
- Bright: in = 1, out = 2 → 2 pairs
- Total = 3 + 2 + 2 = **7** pairs

**Coverage percentage:** if a suite visits all 5 states of a model but fires only 4 of its 8 transitions, state coverage is 5/5 = 100% while transition coverage is 4/8 = 50%. Visiting every state is weaker than firing every transition.

### Why go beyond 0-switch?
Some bugs need a **sequence**: Pause, Resume, Pause again quickly. Each single transition passes on its own; only the pair (or longer chain) fails. 1-switch coverage tests those pairs.

### Guards
For a guarded transition, test both sides: guard true (the move happens) and guard false (the system stays where it is, usually with a message).

### Analogy: a traffic light
Green, Yellow, Red. The event "timer" moves Green to Yellow, but must never move Green straight to Red. Testing only the colours (states) is not enough; you test the **moves**, and you try a forbidden one.

## 7.8 Pairwise (All-Pairs) Testing in Depth

### The Big Idea
Many faults are caused by a single value or by **two** values together (this browser on that OS). Few need three or more at once. So instead of every combination, make sure every **pair** of values appears together in at least one test.

### Worked example: 3 two-value parameters in 4 tests
Browser (Chrome, Firefox), OS (Windows, Linux), Language (English, Urdu). All combinations: 2 x 2 x 2 = 8. A pairwise set needs only 4:

| Test | Browser | OS | Language |
|---|---|---|---|
| 1 | Chrome | Windows | English |
| 2 | Chrome | Linux | Urdu |
| 3 | Firefox | Windows | Urdu |
| 4 | Firefox | Linux | English |

Check Browser-OS: Chrome-Windows (1), Chrome-Linux (2), Firefox-Windows (3), Firefox-Linux (4). Do the same for Browser-Language and OS-Language: every pair appears.

### The lower bound
Take the two parameters with the **most** values, say a and b. One test covers only one of their a x b pairs, so you need **at least a x b** tests.
- 3 parameters with 3 values each: at least 3 x 3 = 9 tests, and a 9-row orthogonal array (L9) reaches it, instead of 27.
- Parameters with 3, 2 and 2 values: at least 3 x 2 = 6 tests, instead of 12.

The bound is not always reachable when there are many two-value parameters: 5 on/off settings need 6 tests, not 4.

### Checking a pairwise set
List every pair of parameters, list every pair of their values, and tick each one off against the tests. More tests is not the same as more pairs: a badly chosen 5-test set can still miss a pair that a good 4-test set covers.

### The risk
Pairwise testing does **not** guarantee triples. A bug that appears only for Firefox + Linux + Urdu together can be missed. Use it for configuration-style parameters, not for business rules where the result depends on several conditions together (use a decision table there).

## 7.9 Use Case Testing in Depth

### The Big Idea
A use case describes how an actor reaches a goal: a **main success scenario** (the happy path) and **extensions** (alternative and exception flows). Use case testing writes at least one test for each flow.

### Worked example: "Borrow a book"
Main flow: 1. Member scans card. 2. System checks card. 3. Member scans book. 4. System checks the book can be lent. 5. System records the loan.
Extensions:
- 2a. Card has expired → system refuses and asks the member to renew.
- 4a. Book is reserved for another member → system refuses the loan.
- 4b. Member already has the maximum number of books → system refuses the loan.

Minimum tests, one per flow: 1 (main) + 3 (extensions) = **4**.

| Use case part | Used in the test as |
|---|---|
| Preconditions | the setup before the test starts |
| Steps of the flow | the test steps |
| Extensions | the negative and alternative tests |
| Postconditions (success guarantee) | the expected result to check |

### Why test the extensions?
The happy path is what developers try themselves. Real users forget cards, run out of balance, and lose connection. Those paths are written in the extensions and are where many defects hide.

## 7.10 Experience-Based Techniques: Error Guessing and Exploratory Testing

### Error guessing
The tester uses experience of where programs usually fail:

| Kind of input | Example |
|---|---|
| Empty or blank | "", only spaces |
| Zero and negatives | split a bill among 0 people (division by zero) |
| Very long | 300 characters in a name box |
| Special characters | O'Brien (apostrophe), emoji, < > tags |
| Security probes | `' OR '1'='1` in a search box (SQL injection) |
| Odd dates | 29 February, 31 April |

To make error guessing systematic, keep a **checklist** or fault list built from past defects.

### Exploratory testing
Simultaneous learning, test design and execution. The tester explores, and each result shapes the next test. It is usually run in **time-boxed sessions** guided by a **charter** ("Explore coupon codes at checkout for 90 minutes"), with notes of what was tested and found, so the work can be reviewed.

### Why use them at all?
Systematic techniques only test what the specification says. Experience-based techniques find what the specification forgot. They are a complement, not a replacement.

## 7.11 Choosing the Right Technique

| Situation | Best technique |
|---|---|
| A numeric range (age 17 to 25) | EP + BVA |
| Business rule with several conditions together | Decision table (or cause-effect graph first) |
| Behaviour depends on the current mode or history | State transition |
| Many configuration options (browser, OS, language) | Pairwise |
| User goals with normal and error flows | Use case testing |
| Little documentation, new feature to learn | Exploratory testing |
| Known trouble spots from past projects | Error guessing |

## 7.12 Judging a Test Set (Test Adequacy)
When asked whether a set of tests (perhaps generated by an AI tool) is good enough, check:
- Does it cover **every valid partition**?
- Does it include **invalid** partitions?
- Does it test **each boundary** on both sides?
- Are **expected outputs** stated, not just inputs?
- Are there **duplicate** tests from the same partition that add nothing?

Example: tests 18, 19, 20, 21 for the 17 to 25 rule → **poor**: all in one partition, no invalid input, no boundary.

For the other techniques, ask the matching questions: does every decision table rule have a test? Is every valid transition fired, and at least one invalid one tried? Is every pair covered? Does every use case flow have a test?

## 7.13 Exam Tips
- EP: **one value per partition** (valid and invalid).
- BVA: **just below, on, just above**.
- Black box needs only the **specification**, not the code.
- Decision table with n conditions → up to 2ⁿ columns.
- Extended entry decision table → **multiply** the number of values of each condition.
- A "-" (don't care) entry doubles the rule; the collapsed counts must still add up to the full total.
- State table cells = states x events; invalid transitions = cells - valid transitions. Self-loops are valid.
- 1-switch pairs = sum over states of (in x out).
- Pairwise lower bound = product of the two largest value counts.
- Use case tests = at least one per flow (main + each extension).

## 7.14 Common Mistakes to Avoid
1. **Adding instead of multiplying:** 3 passenger types and 2 day types give 3 x 2 = 6 rules, not 5.
2. **Using 2ⁿ for extended entries:** 2ⁿ is only for yes/no conditions.
3. **Forgetting invalid partitions:** EP needs a test for every invalid class too.
4. **Putting two invalid values in one test:** one error can mask the other.
5. **Ignoring the step size in BVA:** for a price with two decimals, the neighbour of 0.01 is 0.00.
6. **Calling a self-loop invalid:** a defined transition that stays in the same state is valid.
7. **Thinking "all states visited" means "all transitions tested":** state coverage is weaker.
8. **Counting columns of a collapsed table as combinations:** a column with two dashes stands for 4 combinations.
9. **Testing impossible combinations:** drop columns that cannot happen, like "below 0 °C and above 40 °C".
10. **Using pairwise for a rule that needs three conditions together:** pairs do not guarantee triples.
11. **Testing only the happy path of a use case:** extensions are where many bugs live.
12. **Writing inputs without expected results:** a test with no expected result cannot fail.

## 7.15 Check Yourself (answers below)
1. A discount depends on membership (gold, silver, none) and whether the order is online (yes, no). How many rules does the full decision table have?
2. A collapsed decision table for 3 yes/no conditions has these columns: (Y, -, -), (N, Y, -), (N, N, Y), (N, N, N). Is it complete?
3. A machine has 4 states and 3 events, and 7 valid transitions. How many invalid transitions does its state table have?
4. Parameters have 4, 2 and 2 values. What is the lower bound for a pairwise test set?
5. In a cause-effect graph, E1 = C1 AND NOT C2. In how many of the 4 combinations of C1 and C2 is E1 true?
6. A use case has a main flow and extensions 2a, 3a and 5a. What is the minimum number of tests that runs every flow?

**Answers:**

1. 6 (3 x 2; the membership condition has three values, so multiply).
2. Yes. (Y, -, -) stands for 4 combinations, (N, Y, -) for 2, and the last two for 1 each: 4 + 2 + 1 + 1 = 8 = 2^3, and no two columns overlap.
3. 5 (4 x 3 = 12 cells, minus 7 valid).
4. 8 (the two largest are 4 and 2, and 4 x 2 = 8).
5. 1 (only C1 = true, C2 = false).
6. 4 (1 main flow + 3 extensions).

## 7.16 Quick Revision Box
- Black box = test against the specification, no code needed. Testing shows bugs are present, never that they are absent.
- Exhaustive testing is impossible: combinations multiply.
- EP: one value per partition, valid and invalid; test each invalid partition alone.
- BVA: just below, on, just above each boundary; use the field's step size. Normal BVA 4n + 1, robust 6n + 1, worst case 5^n.
- Decision table: conditions, actions, rules. 2ⁿ for yes/no; multiply values for extended entries. "-" doubles a rule. Drop impossible columns; check for contradictions.
- Cause-effect graph: causes (inputs) and effects (outputs) with AND, OR, NOT; constraints E, I, O, R on causes and M on effects; turned into a decision table.
- State transition: states, events, transitions, guards. Invalid = empty cells of the state table. 0-switch = every transition; 1-switch = every consecutive pair.
- Pairwise: every pair of values at least once; lower bound = product of the two largest value counts; does not guarantee triples.
- Use case testing: one test per flow; postconditions give the expected result.
- Error guessing (checklists of likely faults) and exploratory testing (charters, time boxes, notes) complement the systematic techniques.

---

# 8. Test Levels, White Box Testing and Test Strategies

## 8.1 The Big Idea
Testing is how we find out whether software does what it should **before** the customer finds out the hard way. No team can test everything, so testing is organised along three questions:

1. **At what size do we test?** One function, a few modules joined together, the whole system, or the system in the customer's hands. These are the **test levels**.
2. **What do we look at when we design tests?** Only the specification (black box, Chapter 7) or the code itself (white box, this chapter). White box testing measures **coverage**: how much of the code the tests actually ran.
3. **Which kind of risk are we checking?** Did a change break old features (regression)? Does the build even start (smoke)? Does it survive heavy traffic (performance)? These are **test types and strategies**.

A small set of numbers ties it together: **cyclomatic complexity** tells you how many tests you need at minimum, and metrics like **DRE**, **defect density** and **mutation score** tell you how good your testing was.

### Analogy: Building a car
- **Unit testing** is checking each part on the bench: does this spark plug fire?
- **Integration testing** is bolting the engine to the gearbox: do the parts fit and talk to each other?
- **System testing** is driving the finished car on a test track against the design sheet.
- **Acceptance testing** is the customer test-driving it and deciding whether to buy.

> **How to study this chapter:** NSCT questions here are of three kinds: "which level or test type is this scenario", short calculations (cyclomatic complexity, coverage %, minimum tests, DRE, defect density, mutation score), and "which test set achieves this coverage". Work every worked example on paper before reading the answer.

## 8.2 Verification vs Validation
- **Verification:** "Are we building the product **right**?" (conforms to specification). Reviews, inspections, static analysis.
- **Validation:** "Are we building the **right** product?" (meets the customer's real needs). Acceptance testing, demos.

### Why does it work like this?
A product can match its specification perfectly and still be useless, because the specification itself was wrong. So we need two separate checks:
- **Verification** compares one work product with the document it was built from (code against design, design against SRS). It can happen without running anything.
- **Validation** compares the product with the **real need** of the people who will use it. Only the users can really answer it.

### Analogy: The wedding cake
The baker checks that the cake has three tiers, white icing and roses, exactly as written on the order form. That is **verification**. The couple tastes it and says "we wanted chocolate, not vanilla". The order form was followed, but it was not what they needed. That is a **validation** failure.

### Worked example: classify the activity
| Activity | V&V? | Why |
|---|---|---|
| Reviewer checks the design document against every SRS requirement | Verification | Product compared with its specification |
| Running a static analysis tool on the code | Verification | Checks the code against rules; nothing is shown to users |
| Showing a clickable prototype to the shop owner | Validation | Asks whether it suits the real need |
| Users run their daily tasks in acceptance testing | Validation | The real users judge fitness for use |

### Error, fault, failure
- **Error (mistake):** a human action that produces a wrong result (a programmer typo).
- **Fault (defect / bug):** the wrong code that results.
- **Failure:** the observable wrong behaviour when the fault is executed.

### Why does it work like this?
The three words describe a **chain**: a person makes an **error**, which leaves a **fault** in the code, which shows up as a **failure** only when that code runs with the right input. A fault in code that never runs (or never gets the triggering input) causes **no failure**, even though it is still there.

### Worked example: follow the chain
The specification says "free shipping for 10 or more items". The programmer types `if (qty > 10)`.
1. **Error:** the programmer's slip of thinking "more than 10".
2. **Fault:** the line `if (qty > 10)` now sitting in the code.
3. **Failure:** a customer orders exactly 10 items and is charged for shipping.

A customer who orders 25 items never sees a failure, because for 25 the wrong code gives the right answer. That is why test inputs at the boundary matter.

## 8.3 Test Levels

| Level | Tests | Who | Typical technique |
|---|---|---|---|
| **Unit** | One function / class in isolation | Developer | White box, mocks/stubs |
| **Integration** | Interfaces between modules | Developers / testers | Top down, bottom up, big bang |
| **System** | Whole system against requirements (functional + non functional) | Independent QA team | Black box |
| **Acceptance** | Meets the customer's needs; ready to release | Client / users | **Alpha** (at developer site), **Beta** (real users at their site), UAT |

### Why does it work like this?
Small tests are cheap and point straight at the fault: if `calculateTax()` fails alone, the bug is in `calculateTax()`. Bigger tests find problems small ones cannot see: two modules may each pass their unit tests and still disagree about a date format. So each level catches a different kind of defect:
- **Unit:** wrong logic inside one function.
- **Integration:** wrong assumptions **between** modules (formats, order of calls, units such as rupees vs paisa).
- **System:** missing features, and non-functional problems (speed, security, usability) that only appear in the whole system.
- **Acceptance:** "it works, but it is not what we need".

### Worked example: name the level
| Scenario | Level |
|---|---|
| A developer tests `calculateTax()` alone, with a fake object instead of the database | Unit |
| Module A sends dates as DD/MM/YYYY, module B expects YYYY-MM-DD; both pass their own tests, and the mismatch appears only when they are joined | Integration |
| An independent QA team checks every SRS feature and that pages load within 2 seconds | System |
| Hospital nurses run their real daily tasks before signing off | Acceptance (UAT) |
| 500 players try a pre-release game on their own PCs at home | Acceptance (beta) |
| The company's own staff try the release at the developer's office | Acceptance (alpha) |

### Integration approaches
- **Big bang:** combine everything at once. Hard to locate faults.
- **Top down:** start from the top modules; use **stubs** for lower modules not yet built.
- **Bottom up:** start from low level modules; use **drivers** to call them.
- **Sandwich:** both.

> Remember: **Stub** stands in for a module **being called**. **Driver** stands in for a module **that calls**.

### Analogy: Stub and driver
A **stub** is a cardboard cut-out of a person you are going to talk to: you ask it something and it gives a fixed, pre-written answer. A **driver** is a stand-in boss who gives orders to the worker you want to test, because the real boss has not been hired yet.

### Worked example: counting stubs and drivers
Take this call hierarchy: **M1** calls **M2** and **M3**; **M2** calls **M4** and **M5**; **M3** calls **M6**.

```
            M1
          /    \
        M2      M3
       /  \       \
     M4    M5      M6
```

**Top down (breadth first):** integrate M1, M2, M3, M4, M5, M6 in that order.
| Modules integrated so far | Stubs needed (called but not yet real) |
|---|---|
| M1 | M2, M3 → **2 stubs** |
| M1, M2 | M3, M4, M5 → **3 stubs** (M6 is not needed yet: only M3 calls it, and M3 is still a stub) |
| M1, M2, M3 | M4, M5, M6 → **3 stubs** |
| All six | none |

**Bottom up:** test the leaves M4, M5 and M6 first, with **drivers** standing in for their callers M2 and M3. Then integrate M2 and M3 (with a driver standing in for M1), and finally M1. The top module, M1, is tested **last**.

**Sandwich:** one group works down from M1 with stubs while another works up from the leaves with drivers; they meet in the middle layer (M2, M3).

### Why big bang hurts
If twelve modules are joined in one step and the first run fails, the fault could be in any of the twelve modules or in any interface between them. Incremental approaches add one module at a time, so a new failure almost certainly involves the module just added.

### Alpha vs beta
| | Alpha | Beta |
|---|---|---|
| Where | At the **developer's** site | At the **customer's / users'** own site |
| Who | Internal staff or selected users, watched by developers | Real external users, unwatched |
| When | Before beta | After alpha, just before release |

## 8.4 White Box (Structural / Glass Box) Testing
Uses knowledge of the **code**.

### Why does it work like this?
Black box tests come from the specification, so they can miss code the specification never mentions: an extra `else`, an error handler, a special case. White box testing asks "which parts of the code have my tests **actually run**?" Code that was never run can hide any fault at all.

### Coverage criteria (weakest → strongest)
- **Statement coverage:** every statement executed at least once.
- **Branch (decision) coverage:** every branch (true and false) of each decision taken. 100% branch ⇒ 100% statement (not the reverse).
- **Condition coverage:** each boolean sub condition takes true and false.
- **MC/DC:** each condition shown to independently affect the outcome (aviation software).
- **Path coverage:** every possible path; often infeasible with loops.

**Coverage % = items covered / total items × 100.** The "items" are statements, branch outcomes, conditions or paths, depending on the criterion.

### Analogy: Visiting a city
- **Statement coverage:** you have stood on every street at least once.
- **Branch coverage:** at every junction you have taken every turn at least once.
- **Path coverage:** you have driven every possible complete route from home to office. With roundabouts (loops) you could go round again and again, so the number of routes is endless.

### Worked example: statement vs branch
```
if (x > 10) y = 1;
print(y);
```
- One test x = 15 gives **100% statement** coverage.
- Branch coverage needs **x = 15 and x = 5** (2 tests).

Look at what the second test finds: for x = 5, `y` is never set, so `print(y)` uses an uninitialised value (in Python it raises an error). Statement coverage was 100% and still missed this fault. This is why branch coverage is stronger: the **false** branch has no statement of its own, so only branch coverage forces you to take it.

### Worked example: coverage percentage from a trace
```python
def shipping(weight, express):
    cost = 200          # S1
    if weight > 5:      # S2  (decision D1)
        cost += 100     # S3
    if express:         # S4  (decision D2)
        cost *= 2       # S5
    return cost         # S6
```
Test: `shipping(3, True)`.

| Statement | Runs? |
|---|---|
| S1 cost = 200 | yes |
| S2 if weight > 5 | yes (false) |
| S3 cost += 100 | **no** |
| S4 if express | yes (true) |
| S5 cost *= 2 | yes |
| S6 return | yes |

- Statement coverage = 5 / 6 = **83%**.
- Branch outcomes: D1-false and D2-true are taken; D1-true and D2-false are not. Branch coverage = 2 / 4 = **50%**.
- Adding `shipping(8, False)` takes D1-true and D2-false, giving 100% statement and 100% branch coverage with just **2 tests**.

### Worked example: minimum tests for a nested if
```
if (balance >= amount) {
    if (amount > 50000) status = REVIEW;
    else status = OK;
}
else status = DECLINED;
```
Each test follows one route, and there are three routes: outer false; outer true then inner true; outer true then inner false. Every route takes a branch outcome no other route takes, so branch coverage needs **3 tests**. Compare two **sequential** ifs, where one test can take "true" in both and a second test "false" in both: only **2 tests**.

### Condition coverage is not branch coverage
```
if (isAdmin || isOwner) allowEdit();
```
Tests (isAdmin = T, isOwner = F) and (isAdmin = F, isOwner = T) make each condition both true and false, so **condition coverage** is 100%. But the whole decision is **true both times**, so the false branch is never taken: branch coverage is only 50%. That is why condition coverage does not subsume branch coverage.

### MC/DC worked example
For the decision `A && B`, MC/DC needs pairs of tests where **only one condition changes and the outcome changes**.

| Test | A | B | A && B |
|---|---|---|---|
| 1 | T | T | **T** |
| 2 | F | T | F |
| 3 | T | F | F |

- Tests 1 and 2 differ only in A, and the outcome flips: A independently affects the result.
- Tests 1 and 3 differ only in B, and the outcome flips: B independently affects the result.

So **3 tests** (n + 1 for n = 2 conditions) achieve MC/DC, compared with 4 for every combination. For many conditions, n + 1 tests instead of 2ⁿ is the reason aviation standards can demand MC/DC at all.

### Cyclomatic complexity (McCabe)
- **V(G) = E − N + 2P** (edges, nodes, connected components; P = 1 for one program).
- Or **V(G) = number of decision points + 1**.
- Or number of regions in the planar flow graph.
- It equals the number of **independent paths**, i.e. the **minimum number of test cases for basis path coverage**.
- Above 10 is often considered too complex.

### Why does it work like this?
A program with no decisions has exactly one path, so V(G) = 1. Every decision with two outcomes opens **one new** independent path, so each decision adds 1. The formula E − N + 2 counts the same thing from the graph: a straight line of N nodes has N − 1 edges (V = 1), and every extra edge that a decision adds creates one extra route. Counting decisions:
- `if`, `else if` / `elif`, `while`, `for`, `do-while`: 1 each.
- Each `case` of a `switch`: 1 each.
- Plain `else` adds **nothing**: it is the other outcome of the same decision.
- In a compound condition such as `a && b`, many textbooks (and McCabe's own rule for basis path testing) count **each simple condition** as a decision, giving 1 extra per `&&` or `||`. The exam question will say which convention it uses; if it does not, count each `if` once.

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

#### The same example worked three ways
Number the nodes of the flow graph:

| Node | Meaning |
|---|---|
| 1 | `if (a > 0)` |
| 2 | `if (b > 0)` |
| 3 | `x = 1` |
| 4 | `x = 2` |
| 5 | `while (i < n)` (the two ifs join here) |
| 6 | `i++` |
| 7 | exit |

Edges: 1→2, 1→5, 2→3, 2→4, 3→5, 4→5, 5→6, 6→5, 5→7. That is **9 edges and 7 nodes**.
1. **Formula:** 9 − 7 + 2 × 1 = **4**.
2. **Decisions:** nodes 1, 2 and 5 each have two exits → 3 + 1 = **4**.
3. **Regions:** the graph encloses 3 regions (1-2-…-5, the 2-3-5-4 diamond, and the 5-6 loop) plus the outside region = **4**.

A **basis set** of 4 independent paths, each with a test input:

| Path | Route | Test input |
|---|---|---|
| P1 | 1 → 5 → 7 | a = 0, i = 0, n = 0 |
| P2 | 1 → 2 → 3 → 5 → 7 | a = 1, b = 1, i = 0, n = 0 |
| P3 | 1 → 2 → 4 → 5 → 7 | a = 1, b = 0, i = 0, n = 0 |
| P4 | 1 → 5 → 6 → 5 → 7 | a = 0, i = 0, n = 1 |

Each new path uses at least one edge the earlier paths did not (P2 adds 1→2 and 2→3, P3 adds 2→4, P4 adds 5→6 and 6→5).

#### Worked example: more than one component
If a flow graph holds **two separate functions** (P = 2) with 15 edges and 13 nodes in total, V(G) = 15 − 13 + 2 × 2 = **6**. Forgetting P gives the wrong answer 4.

#### Worked example: paths vs complexity
```
if (late)    fine = fine + 50;
if (damaged) fine = fine + 200;
if (student) fine = fine / 2;
```
- V(G) = 3 decisions + 1 = **4** (4 tests give basis path coverage).
- Number of **complete paths** = 2 × 2 × 2 = **8**, because each `if` is independent.
- Branch coverage needs only **2** tests (all true, then all false).

So for the same code: branch 2 ≤ basis paths 4 ≤ all paths 8. Path counts multiply; complexity only adds.

## 8.5 Other Test Types
- **Regression testing:** re run existing tests after a change to check nothing else broke. Best automated (CI).
- **Smoke testing:** quick check that the main functions work after a new build ("does it switch on?").
- **Sanity testing:** narrow check that a specific fix works.
- **Performance testing:** **load** (expected traffic), **stress** (beyond limits until it breaks), **spike**, **endurance/soak**.
- **Security testing:** penetration testing, vulnerability scanning.
- **Usability testing**, **compatibility testing**, **recovery testing**.
- **Static testing:** reviews, walkthroughs, **inspections** (formal, with checklist and roles), static analysis tools. No code execution.
- **Mutation testing:** introduce small changes (mutants) into the code; a good test suite "kills" them. Mutation score = killed / total mutants.

### Telling the look-alikes apart
| Pair | First one | Second one |
|---|---|---|
| Smoke vs sanity | **Broad and shallow**: does the whole new build start and do the main screens work? | **Narrow and focused**: does this one fix work? |
| Sanity vs regression | Checks the **fix itself** | Checks that the fix broke **nothing else** |
| Load vs stress | Expected (normal or peak) traffic | Beyond the limit, until it breaks, to see **how** it fails |
| Spike vs soak | Sudden jump in traffic (ticket sale at 10:00) | Normal load held for a long time (48 hours) to find slow leaks |
| Walkthrough vs inspection | Author leads, informal | Formal: moderator, reader, recorder, checklist, defect log |

### Mutation testing: why it works
Coverage only says the tests **ran** the code; it does not say they would **notice** if the code were wrong. Mutation testing checks exactly that: change the code slightly (a mutant) and see whether any test fails. If no test fails, the mutant **survives**, and you have found a weakness in your tests.

#### Worked example: killing mutants
```python
def is_adult(age): return age >= 18
```
Mutants: M1 `age > 18`, M2 `age <= 18`, M3 `age >= 19`.

| Test | Original | M1 `>` | M2 `<=` | M3 `>= 19` |
|---|---|---|---|---|
| age = 30 | True | True | **False** | True |
| age = 10 | False | False | **True** | False |
| age = 18 | True | **False** | True | **False** |

- With tests {30, 10} only M2 is killed: mutation score = 1 / 3 = **33%**. Both tests are far from the boundary.
- Adding age = 18 kills M1 and M3 as well: score = 3 / 3 = **100%**.

#### Equivalent mutants
```python
def magnitude(x):
    if x > 0:          # mutant: if x >= 0:
        return x
    return -x
```
The only input where `x > 0` and `x >= 0` differ is x = 0, and there the original returns -0 = 0 while the mutant returns 0. The outputs are always the same, so **no test can ever kill it**. Such **equivalent mutants** are left out of the mutation score.

## 8.6 Test Automation and TDD
- **Unit test frameworks:** JUnit, pytest, Jest.
- **Mocks / stubs / fakes** isolate the unit under test.
- **Test pyramid:** many fast unit tests, fewer integration tests, very few slow UI end to end tests.
- **CI:** every commit triggers an automated build and test run.

### Why does it work like this?
A test that takes 5 milliseconds can run thousands of times a day; a UI test that drives a browser may take a minute and break when a button moves. The pyramid puts most checks where they are **fast, cheap and precise** (unit level) and keeps only a few slow end-to-end tests to prove the parts really work together. A suite shaped the other way round (mostly UI tests) is slow and fragile, often called the "ice-cream cone".

### TDD: red, green, refactor
1. **Red:** write a small test for the next bit of behaviour and run it. It fails (often the function does not exist yet).
2. **Green:** write the **simplest** code that makes that test pass.
3. **Refactor:** clean up the code (remove duplication, rename) while all tests stay green.
Then repeat with the next test.

### Worked example: a stub and a driver in Python
```python
def get_rate_stub(currency):
    return 280.0          # stands in for the live exchange-rate service

def to_pkr(amount, currency, get_rate):
    if amount < 0:
        raise ValueError("negative")
    return round(amount * get_rate(currency), 2)

# test driver
print(to_pkr(2.5, "USD", get_rate_stub))    # prints 700.0
```
- `get_rate_stub` is a **stub**: it replaces a module that `to_pkr` **calls**, and always returns 280.0, so the test does not depend on the internet or today's rate.
- The `print(...)` line is a tiny **driver**: it **calls** the unit under test.
- Trace: amount = 2.5 is not negative; 2.5 × 280.0 = 700.0; round to 2 places → 700.0.

### Where tests run in CI
| Test kind | Typical time | Run when |
|---|---|---|
| Unit tests | seconds to a few minutes | Every commit |
| Integration tests | minutes | Every merge, or every commit if fast enough |
| Soak / long performance tests | hours | Nightly or before a release |

## 8.7 Testing Metrics
- **Defect density** = defects / size (e.g. per KLOC).
- **Defect removal efficiency (DRE)** = defects found before release / (before + after release).
- **Test coverage %** = items covered / total items.
- **Mutation score** = killed mutants / total mutants (excluding equivalent mutants).

### Worked example: DRE
Testing found 90 defects; customers later found 10. DRE = 90 / 100 = **90%**.

### Worked example: defect density
24 defects in 8,000 lines → 24 / 8 KLOC = **3 defects per KLOC**.

### More worked examples
**DRE with several phases.** Reviews found 35 defects, testing found 85, and customers found 30 after release.
1. Found before release = 35 + 85 = 120.
2. Total = 120 + 30 = 150.
3. DRE = 120 / 150 = **80%**. (Every defect found before release counts, not only those found by testing.)

**Comparing modules by density.** Module A has 30 defects in 12 KLOC; module B has 18 defects in 4.5 KLOC.
- A: 30 / 12 = **2.5** defects per KLOC.
- B: 18 / 4.5 = **4.0** defects per KLOC.
B has fewer defects but is **more defect-dense**, so it deserves the extra review first. Raw counts mislead when modules differ in size.

**Mutation score with equivalent mutants.** 50 mutants, 5 equivalent, 36 killed.
1. Mutants that could be killed = 50 − 5 = 45.
2. Score = 36 / 45 = **80%**. (Dividing by 50 would wrongly give 72%.)

## 8.8 Exam Tips
- Right product = **validation**; product right = **verification**.
- Stub = called module; driver = calling module.
- Cyclomatic complexity = decisions + 1 = E − N + 2.
- Branch coverage subsumes statement coverage.
- After a bug fix, re run old tests → **regression testing**.
- Beta testing happens at the **customer's** site with real users.

## 8.9 Common Mistakes to Avoid
1. **Mixing up stub and driver:** a stub is **called** (replaces a lower module, used in top down); a driver **calls** (replaces a higher module, used in bottom up).
2. **Counting `else` as a decision:** `if … else` is **one** decision. Only `if`, `else if`, loops and `case` labels add 1.
3. **Forgetting the + 1 (or the 2P):** V(G) = decisions **+ 1**, and E − N **+ 2P**, not E − N.
4. **Thinking 100% statement coverage means 100% branch coverage:** an `if` with no `else` can have every statement run without the false branch ever being taken.
5. **Confusing paths with V(G):** three sequential ifs have V(G) = 4 but 8 complete paths. V(G) is the number of **independent** paths, not all paths.
6. **Assuming condition coverage gives branch coverage:** `(T,F)` and `(F,T)` on `a || b` cover every condition but never make the decision false.
7. **Smoke vs sanity:** smoke is broad and shallow on a new build; sanity is narrow and checks one fix.
8. **DRE upside down:** DRE = before / (before + after), not after / before. A high DRE is good.
9. **Leaving equivalent mutants in the denominator:** mutation score = killed / (total − equivalent).
10. **Calling beta testing "at the developer's site":** that is alpha. Beta is at the users' own site.
11. **Thinking a fault always causes a failure:** a fault in code that never runs causes no failure.

## 8.10 Check Yourself (answers below)
1. A function has four `if` statements one after another and one `while` loop. What is V(G)?
2. A flow graph has 12 edges and 10 nodes (one component). What is V(G)?
3. In top down integration of M1 → {M2, M3}, with only M1 built, how many stubs are needed?
4. 70 defects were found before release and 30 after. What is the DRE?
5. For `if (x > 0) y = 1;` which single test gives 100% statement coverage, and what does branch coverage need?
6. A new build arrives and a tester spends 10 minutes checking that it starts and the login screen works. What testing is this?

**Answers:**

1. 5 decisions + 1 = 6.
2. 12 − 10 + 2 = 4.
3. 2 stubs (one for M2, one for M3).
4. 70 / (70 + 30) = 70%.
5. Any x > 0, such as x = 1, runs every statement. Branch coverage needs a second test with x <= 0, such as x = 0.
6. Smoke testing.

## 8.11 Quick Revision Box
- Verification = product **right** (against the spec); validation = **right** product (against real needs).
- Error (human slip) → fault (wrong code) → failure (wrong behaviour seen when the fault runs).
- Levels: unit (developer, isolation) → integration (interfaces) → system (independent QA, whole SRS incl. non-functional) → acceptance (client: alpha at developer site, beta at user site, UAT).
- Top down uses **stubs** (stand-ins for called modules); bottom up uses **drivers** (stand-ins for callers); sandwich uses both; big bang makes faults hard to locate.
- Coverage strength: statement < branch < condition/MC-DC < path. Branch ⇒ statement; condition does **not** ⇒ branch. MC/DC needs about n + 1 tests for n conditions.
- V(G) = E − N + 2P = decisions + 1 = regions = minimum tests for basis path coverage. Above 10 is too complex.
- Sequential ifs: paths multiply (2ⁿ), V(G) adds (n + 1), branch coverage needs 2 tests.
- Regression = re-run old tests after a change; smoke = broad quick check of a build; sanity = narrow check of a fix.
- Load = expected traffic; stress = beyond limits; spike = sudden jump; soak = long duration.
- Static testing (reviews, inspections, static analysis) runs no code.
- Defect density = defects / KLOC; DRE = before / (before + after); mutation score = killed / (total − equivalent).
- Test pyramid: many unit, fewer integration, very few UI end-to-end. CI runs tests on every commit. TDD = red, green, refactor.

---

# 9. Quality Assurance and Software Metrics

## 9.1 The Big Idea
**Quality Assurance (QA)** is about the **process**: setting standards and procedures so that quality is built in. **Quality Control (QC)** is about the **product**: finding defects (e.g. testing).

Put simply:
- QA asks: "Are we working in a way that stops defects being made?" It **prevents**.
- QC asks: "Does this product have defects in it right now?" It **detects**.

Both are needed. Good process lowers the number of defects; checking the product catches the ones that still get through. To know whether either is working, we need numbers. That is what **software metrics** give us: size, complexity, reliability, defect counts and cost.

### Real-life analogy: a restaurant
- **QA:** hygiene rules, recipe standards, staff training.
- **QC:** tasting each dish before it leaves the kitchen.

### Why does it work like this?
Tasting every dish (QC) finds a salty soup, but it does not stop the next soup being salty. Only fixing the recipe or training the cook (QA) does that. In software, testing finds a bug in this release; a coding standard, a review checklist or a root-cause fix stops the same kind of bug in the next release. That is why QA is described as **prevention** and QC as **detection**.

### Sorting activities: QA or QC?
| Activity | QA or QC? | Reason |
|----------|-----------|--------|
| Writing a coding standard | QA | Defines how work is done |
| Training developers | QA | Prevents defects being made |
| Auditing whether teams follow the test process | QA | Checks the process |
| Root-cause analysis that changes the process | QA | Stops the defect type returning |
| Running the regression test suite | QC | Examines the product |
| Inspecting a design document for defects | QC | Examines a work product |

> **Tip:** if the activity looks at a **thing that was built** (code, a design, a build) to find its defects, it is QC. If it shapes **how things are built**, it is QA.

## 9.2 Software Quality Attributes (ISO/IEC 25010)
Functional suitability, **performance efficiency**, compatibility, **usability**, **reliability**, **security**, **maintainability**, **portability**.

McCall's older model groups factors into product **operation**, product **revision**, and product **transition**.

### Why have a quality model at all?
"Good quality" means different things to different people. A user cares about speed and ease of use; a maintainer cares about how easy the code is to change. A quality model gives everyone one shared list of words, so a requirement such as "the system must be maintainable" can be broken down and measured.

### The eight ISO/IEC 25010 (2011) characteristics, with sub-characteristics
| Characteristic | Some sub-characteristics | Question it answers |
|----------------|--------------------------|---------------------|
| Functional suitability | Completeness, correctness, appropriateness | Does it do the right things, correctly? |
| Performance efficiency | Time behaviour, resource utilisation, capacity | Is it fast enough, with the resources it has? |
| Compatibility | Co-existence, interoperability | Does it work alongside and with other systems? |
| Usability | Learnability, operability, user error protection, accessibility | Can people use it easily? |
| Reliability | Maturity, availability, fault tolerance, recoverability | Does it keep working, and recover when it fails? |
| Security | Confidentiality, integrity, non-repudiation, accountability, authenticity | Does it protect data and actions? |
| Maintainability | Modularity, reusability, analysability, modifiability, testability | Is it easy to change and test? |
| Portability | Adaptability, installability, replaceability | Can it move to other environments? |

Note that **testability** and **reusability** are sub-characteristics of maintainability, not top-level characteristics.

### Worked example: mapping complaints to characteristics
| Complaint | Characteristic (sub-characteristic) |
|-----------|-------------------------------------|
| "The balance is right, but it takes 9 seconds to load." | Performance efficiency (time behaviour) |
| "It shows the wrong total for discounted items." | Functional suitability (correctness) |
| "It crashes every few days and loses my cart." | Reliability (maturity, recoverability) |
| "New staff need two weeks to learn the screens." | Usability (learnability) |
| "Changing the tax rule touched 40 files." | Maintainability (modifiability, modularity) |
| "It only installs on one version of Windows." | Portability (installability, adaptability) |

Read the complaint carefully: a slow but correct answer is **not** a correctness problem, and it is **not** a reliability failure.

### McCall's three groups
| Group | What happens to the product | Factors |
|-------|-----------------------------|---------|
| Product operation | Using it | Correctness, reliability, efficiency, integrity, usability |
| Product revision | Changing it | Maintainability, flexibility, testability |
| Product transition | Moving it to new settings | Portability, reusability, interoperability |

*Memory hook: you **operate** a car, you **revise** (service) it, and you **transition** it when you sell it to someone in another city.*

## 9.3 Reviews and Inspections
- **Informal review:** quick look by a colleague.
- **Walkthrough:** author leads the team through the work.
- **Technical review:** peers check technical content.
- **Inspection (Fagan):** most formal. Roles: moderator, author, reader, recorder, inspectors. Uses checklists and records defects. Finds defects **early and cheaply**.
- **Code review / pull request review:** standard practice in modern teams.

### Why do reviews find defects so cheaply?
A review can look at a requirements document or a design long before any code runs, so defects are found in the phase where they were made. Fixing a wrong sentence in a specification takes minutes; fixing the same mistake after it is built into code, tested and shipped takes days (see 9.6). Reviews also find things testing cannot see, such as unclear requirements, missing error handling or a breach of the coding standard.

### Comparing the review types (least formal to most formal)
| Review | Who leads | Preparation | Records kept | Main purpose |
|--------|-----------|-------------|--------------|--------------|
| Informal review | Nobody in particular | None | Usually none | Quick feedback |
| Walkthrough | The **author** | Little | Some notes | Explain the work, share understanding |
| Technical review | A trained leader or moderator | Yes | Review report | Check technical content against specs |
| Inspection (Fagan) | A trained **moderator** | Yes, individual | Defect log and metrics | Find as many defects as possible |

### Inspection roles
| Role | Job |
|------|-----|
| Moderator | Plans and runs the inspection, keeps the meeting on track, checks the follow-up |
| Author | Wrote the work; answers questions; fixes defects in rework |
| Reader | Paraphrases the work piece by piece during the meeting |
| Recorder (scribe) | Logs every defect found, with its type and severity |
| Inspectors | Look for defects, using checklists |

The author is **not** the moderator or the reader. An author reads what they *meant* to write and fills gaps from memory; a neutral reader exposes what the text really says.

### Fagan inspection stages
1. **Planning:** the moderator checks entry criteria, picks the team, sends out materials.
2. **Overview:** the author briefs the team on the work.
3. **Preparation:** each inspector studies the work alone, with checklists.
4. **Inspection meeting:** the reader paraphrases; defects are found and logged (not fixed).
5. **Rework:** the author fixes the defects.
6. **Follow-up:** the moderator checks every fix and the exit criteria.

*Analogy: a building inspection. The inspector plans the visit, gets a briefing from the builder, studies the drawings, walks the site and lists problems, the builder fixes them, and the inspector comes back to check.*

### Worked example: inspection effort
A 400-LOC module is inspected by 3 inspectors. The guideline says each inspector prepares at 200 LOC per hour.
1. Time per inspector = 400 / 200 = **2 hours**.
2. Each inspector reads the whole module, so effort = 3 x 2 = **6 person-hours**.

The work is **not** shared out; every inspector covers all of it.

### Choosing a review type
| Situation | Best fit |
|-----------|----------|
| Safety-critical code that needs checklists, entry and exit criteria, defect records and follow-up | Inspection |
| The author wants to explain a new design to the team | Walkthrough |
| A quick second opinion on a small change | Informal review |
| Every change in a modern Git workflow | Code review / pull request review |

## 9.4 Process Improvement Models
- **CMMI** (Capability Maturity Model Integration), five maturity levels:
  1. **Initial:** ad hoc, chaotic.
  2. **Managed:** basic project management (requirements, planning, tracking).
  3. **Defined:** organisation wide standard processes.
  4. **Quantitatively managed:** measured and controlled with statistics.
  5. **Optimising:** continuous process improvement.
- **ISO 9001:** quality management system standard.
- **Six Sigma:** reduce variation; target 3.4 defects per million opportunities.

### Why are there levels?
An organisation cannot measure a process with statistics (Level 4) until it has one standard process to measure (Level 3), and it cannot standardise across the organisation until each project at least plans and tracks its work (Level 2). Each level is built on the one below, like floors of a building.

### Worked example: placing an organisation on the CMMI ladder
Ask the questions in order and stop at the first "no".

| Question | If yes |
|----------|--------|
| Does each project manage requirements, plan and track its work? | At least Level 2 |
| Is there one organisation-wide standard process that projects tailor? | At least Level 3 |
| Are key processes controlled with statistics and quantitative goals? | At least Level 4 |
| Is that data used for continuous, root-cause-driven improvement? | Level 5 |

*Scenario:* every project plans and tracks, but each project invents its own process. Question 1 is yes, question 2 is no, so the organisation is at **Level 2 (Managed)**. To reach Level 3 it needs a shared process library; to reach Level 4 after that it needs quantitative goals and statistical control.

### ISO 9001 in plain words
ISO 9001 certification means an external auditor found that the organisation defines, documents and follows its processes and works to improve them. It is about the **quality management system**. It does **not** promise that a product is free of defects, and it does not give a CMMI level.

### Six Sigma in plain words
Six Sigma uses data to cut variation in a process. Its target is **3.4 defects per million opportunities (DPMO)**. An *opportunity* is any place a defect could occur, such as each field on a form.

**DPMO = defects / (units x opportunities per unit) x 1,000,000**

#### Worked example: DPMO
2,000 invoices are processed, each with 5 fields that could be wrong. 7 field errors are found.
1. Opportunities = 2,000 x 5 = **10,000**.
2. DPMO = 7 / 10,000 x 1,000,000 = **700**.
3. Compare with the target: 700 is far above 3.4, so the process is not at Six Sigma.

Six Sigma projects usually follow **DMAIC**: **D**efine the problem, **M**easure the current performance, **A**nalyze the root cause, **I**mprove the process, **C**ontrol it so the gains last.

## 9.5 Software Metrics
### Size
- **LOC / KLOC:** lines of code. Easy but language dependent.
- **Function points (FP):** size from the user's view (inputs, outputs, inquiries, internal files, external interfaces), adjusted by complexity. Language independent.

#### Why is LOC language dependent?
The same feature can take 400 lines of Python or 1,600 lines of C. If you measured size in LOC, the C version would look four times "bigger" though it does exactly the same job. Function points count what the user sees, so both versions have the same FP.

#### Counting LOC
Teams must agree what a "line" is. A common rule is to count only lines that hold code: skip blank lines and lines that are only comments. A line with code followed by a comment still counts.

```python
# Python: count code lines, skipping blanks and comment-only lines
lines = ["# setup", "x = 1", "", "y = x + 1  # add", "    # note"]
loc = [l for l in lines if l.strip() and not l.strip().startswith("#")]
print(len(loc))   # 2  ("x = 1" and "y = x + 1  # add")
```

#### The five function types
| Type | Meaning | Example |
|------|---------|---------|
| External input (EI) | Data coming in that changes stored data | "Add student" form |
| External output (EO) | Output with calculated or derived data | Monthly fee report |
| External inquiry (EQ) | Input and output that only retrieves data | "Search student by roll number" |
| Internal logical file (ILF) | Data the application itself maintains | Student table |
| External interface file (EIF) | Data kept by another application, only referenced | Bank's exchange-rate file |

#### Worked example: function points (IFPUG-style weights)
Common weights (simple / average / complex): EI 3/4/6, EO 4/5/7, EQ 3/4/6, ILF 7/10/15, EIF 5/7/10.

A small system has 3 simple EIs, 2 average EOs, 2 simple EQs, 1 average ILF and 1 simple EIF.

| Type | Count x weight | Points |
|------|----------------|--------|
| EI | 3 x 3 | 9 |
| EO | 2 x 5 | 10 |
| EQ | 2 x 3 | 6 |
| ILF | 1 x 10 | 10 |
| EIF | 1 x 5 | 5 |
| **UFP** | | **40** |

Next, rate 14 general system characteristics from 0 to 5 and add them up (the total degree of influence). Suppose the total is 42.
- **VAF = 0.65 + 0.01 x total = 0.65 + 0.42 = 1.07**
- **FP = UFP x VAF = 40 x 1.07 = 42.8**

VAF can only range from 0.65 (all ratings 0) to 1.35 (all ratings 5, total 70). A total of 35 gives VAF = 1.00, which leaves UFP unchanged.

FP lets you compare across languages. With conversion factors such as "about 50 LOC per FP" for one language and "about 128 LOC per FP" for another (factors vary by source), the same 42.8 FP turns into very different LOC counts.

### Complexity and design
- **Cyclomatic complexity** (*Test levels and strategies*).
- **CK (Chidamber & Kemerer) object oriented metrics:** WMC (weighted methods per class), **DIT** (depth of inheritance tree), **NOC** (number of children), **CBO** (coupling between objects), **RFC** (response for a class), **LCOM** (lack of cohesion in methods).
- Higher CBO and LCOM are **worse**.

#### What each CK metric counts
| Metric | How to count | High value means |
|--------|--------------|------------------|
| WMC | Sum of method weights (weight 1 each = number of methods; or each method's cyclomatic complexity) | Class is complex and harder to test |
| DIT | Levels from the root to the class (root = 0 in this guide) | More inherited behaviour to understand |
| NOC | Number of **immediate** subclasses | More classes depend on this one |
| CBO | Number of other classes coupled to it (uses or used by), each counted once | Harder to change and reuse |
| RFC | Own methods + distinct methods they call directly | More behaviour to test |
| LCOM | Method pairs sharing no field (P) minus pairs sharing a field (Q), or 0 if P <= Q | Low cohesion; the class may do several jobs |

#### Worked example: DIT and NOC
```
Vehicle            (DIT 0)
 |-- Car           (DIT 1)
 |    |-- SportsCar (DIT 2)
 |-- Truck         (DIT 1)
```
- DIT(SportsCar) = 2 (Vehicle 0, Car 1, SportsCar 2).
- NOC(Vehicle) = 2 (Car and Truck). SportsCar is a grandchild, so it is not counted.

In Python every class also inherits from `object`, so code that measures depth with `__mro__` must remove both the class itself and `object`:
```python
# Python
class Vehicle: pass
class Car(Vehicle): pass
class SportsCar(Car): pass
print(len(SportsCar.__mro__) - 2)   # MRO: SportsCar, Car, Vehicle, object -> 4 - 2 = 2
```

#### Worked example: WMC and LCOM
A class has three methods: `m1` uses field {x}, `m2` uses {x, y}, `m3` uses {z}. Their cyclomatic complexities are 2, 1 and 4.
- WMC with complexity weights = 2 + 1 + 4 = **7**; with unit weights = **3**.
- Pairs: (m1, m2) share x, so Q = 1. (m1, m3) and (m2, m3) share nothing, so P = 2.
- LCOM = P - Q = 2 - 1 = **1**. `m3` works on its own data, a hint it may belong in another class.

*Analogy: a cohesive class is a kitchen where every tool is used for cooking. A class with high LCOM is a drawer holding a spoon, a screwdriver and a passport.*

### Reliability
- **MTTF:** mean time to failure. **MTTR:** mean time to repair. **MTBF = MTTF + MTTR**.
- **Availability = MTTF / (MTTF + MTTR)**.
- **POFOD:** probability of failure on demand. **ROCOF:** rate of occurrence of failures.

#### Worked example: availability
MTTF = 990 hours, MTTR = 10 hours. Availability = 990 / 1000 = **99%**.

#### Why is the formula built this way?
A system goes round a cycle: it runs (MTTF), it fails, it is repaired (MTTR), and it runs again. One full cycle lasts MTTF + MTTR, which is the MTBF. The fraction of each cycle it spends running is MTTF / (MTTF + MTTR). That fraction is the availability.

> **Watch the convention.** Some sources write "MTBF" to mean the up time between failures, and then use Availability = MTBF / (MTBF + MTTR). In that usage MTBF plays the role of MTTF. When a question says MTBF = MTTF + MTTR (the full cycle), first find MTTF = MTBF - MTTR. Example: MTBF = 400 h, MTTR = 8 h, so MTTF = 392 h and availability = 392 / 400 = 98%.

#### Worked example: availability from a failure log
| Failure | Hours running before it | Hours to repair |
|---------|-------------------------|-----------------|
| 1 | 100 | 2 |
| 2 | 150 | 4 |
| 3 | 200 | 3 |

1. MTTF = (100 + 150 + 200) / 3 = **150 h**.
2. MTTR = (2 + 4 + 3) / 3 = **3 h**.
3. Availability = 150 / (150 + 3) = 150 / 153 = **98.04%**.

#### How much downtime do the "nines" allow? (365-day year = 8,760 hours)
| Availability | Downtime per year |
|--------------|-------------------|
| 99% | 87.6 hours (about 3.65 days) |
| 99.9% | 8.76 hours |
| 99.99% | about 52.6 minutes |
| 99.999% | about 5.3 minutes |

Each extra 9 divides the allowed downtime by 10.

#### Worked example: parts in series and in parallel
- **Series** (every part must work): multiply. A web server at 99% and a database at 99.5%: 0.99 x 0.995 = **98.505%**. The whole is less available than its weakest part.
- **Parallel** (any one part is enough): multiply the *down* chances. Two servers at 90% each: 1 - (0.1 x 0.1) = **99%**.

#### Worked example: POFOD and ROCOF
- POFOD suits systems used **on demand**, such as a brake controller or an ATM. 3 failures in 10,000 demands gives POFOD = 3 / 10,000 = **0.0003**.
- ROCOF suits systems that run **continuously**. 5 failures in 1,000 hours gives ROCOF = **0.005 failures per hour**. If the rate is constant, MTTF = 1 / ROCOF = **200 hours**.

### Defect metrics
- **Defect density = defects / size** (usually per KLOC, or per FP). 48 defects in 16 KLOC = **3 defects per KLOC**. Convert LOC to KLOC first (divide by 1,000).
- **Defect removal efficiency (DRE) = E / (E + D)**, where E = defects found before release and D = defects found after release. 190 found before and 10 after gives 190 / 200 = **95%**.
- **Phase DRE:** a requirements review finds 30 requirements defects and 10 more are found later, so the review's DRE = 30 / (30 + 10) = **75%**.
- **Defect seeding:** plant known defects and see what share testing finds. 20 seeded, testing finds 16 of them (80%) and 40 real defects, so estimated real total = 40 x 20 / 16 = **50**, about 10 still hidden.

#### Worked example: defect density can mislead
Two teams deliver the same 100-FP system. Team A writes 20 KLOC of C with 40 defects; Team B writes 5 KLOC of Python with 20 defects.

| | Per KLOC | Per FP |
|--|----------|--------|
| Team A | 40 / 20 = 2 | 40 / 100 = 0.4 |
| Team B | 20 / 5 = 4 | 20 / 100 = 0.2 |

Per KLOC, B looks worse; per FP, B has half the defects for the same function. Compare across languages per FP.

```c
/* C: the classic percentage bug in a metrics tool */
int mttf = 990, mttr = 10;
int bad  = mttf / (mttf + mttr) * 100;   /* 990 / 1000 = 0 in integers, so 0 */
int good = mttf * 100 / (mttf + mttr);   /* 99000 / 1000 = 99 */
```

## 9.6 Cost of Quality
Defects cost **more the later they are found**: a requirements error found in maintenance can cost **100 times** more than if found during requirements.

### Why does the cost grow?
A requirements error found late has been built into the design, the code, the tests and the user manual. Fixing it means changing all of those, re-testing, re-releasing and perhaps compensating customers. Found early, it is one sentence in one document.

### Worked example: is a review worth it?
A review costs Rs 100,000 and catches 20 defects that would cost Rs 10,000 each to fix in testing but only Rs 1,000 each at review.
1. Without the review: 20 x 10,000 = **Rs 200,000**.
2. With the review: 100,000 + 20 x 1,000 = **Rs 120,000**.
3. Saving = 200,000 - 120,000 = **Rs 80,000**. Remember to include the review's own cost.

### The four parts of the cost of quality
| Category | Group | Examples |
|----------|-------|----------|
| Prevention | Cost of conformance | Training, standards, process improvement |
| Appraisal | Cost of conformance | Reviews, inspections, testing, audits |
| Internal failure | Cost of non-conformance | Rework and debugging before release |
| External failure | Cost of non-conformance | Customer complaints, patches, support, lost reputation |

**Worked example:** prevention Rs 1 lakh, appraisal Rs 2 lakh, internal failure Rs 3 lakh, external failure Rs 4 lakh.
- Conformance = 1 + 2 = **Rs 3 lakh**. Non-conformance = 3 + 4 = **Rs 7 lakh**. Total cost of quality = **Rs 10 lakh**.
- Spending a little more on prevention and appraisal usually cuts failure costs by much more.

## 9.7 Exam Tips
- QA = process (prevent). QC = product (detect).
- Most formal review = **inspection**.
- CMMI Level 3 = **Defined**; Level 5 = **Optimising**.
- Availability = MTTF / (MTTF + MTTR).
- Function points are **language independent**; LOC is not.

## 9.8 Common Mistakes to Avoid
1. **Calling testing QA:** testing examines the product, so it is QC. QA is the process side (standards, training, audits).
2. **Dividing availability by MTTF only:** 1 - MTTR/MTTF is wrong; the denominator is MTTF + MTTR.
3. **Adding MTTR twice:** if MTBF already includes repair time, use MTTF = MTBF - MTTR before applying the formula.
4. **Forgetting the KLOC conversion:** 25,000 LOC is 25 KLOC, not 2.5 or 250.
5. **Writing DRE as E / D:** DRE = E / (E + D), and it can never exceed 100%.
6. **Averaging availabilities in series:** parts that must all work are multiplied, not averaged.
7. **Counting grandchildren in NOC:** NOC counts direct subclasses only.
8. **Reading LCOM the wrong way:** a higher LCOM means *less* cohesion.
9. **Thinking ISO 9001 certifies a product:** it certifies the quality management system.
10. **Mixing up CMMI Levels 2 and 3:** Level 2 is project-level management; Level 3 is one organisation-wide standard process.
11. **Judging quality by raw defect counts:** divide by size (KLOC or FP) before comparing modules.

## 9.9 Check Yourself (answers below)
1. A team writes a review checklist for all projects. QA or QC?
2. MTTF = 294 hours and MTTR = 6 hours. What is the availability?
3. Before release 144 defects were found; users reported 16 after. What is the DRE?
4. A class hierarchy is A, with B extending A, and C extending B. With A at depth 0, what is DIT(C)? What is NOC(A)?
5. UFP = 120 and the 14 ratings add up to 50. What is the adjusted FP?
6. Which CMMI level first uses statistical control of processes?

**Answers:**

1. QA, because it defines how reviews are done across projects (process).
2. 294 / (294 + 6) = 294 / 300 = 98%.
3. 144 / (144 + 16) = 144 / 160 = 90%.
4. DIT(C) = 2. NOC(A) = 1 (only B is a direct child).
5. VAF = 0.65 + 0.50 = 1.15, so FP = 120 x 1.15 = 138.
6. Level 4, Quantitatively managed.

## 9.10 Quick Revision Box
- QA = process, prevents defects. QC = product, detects defects.
- ISO/IEC 25010: functional suitability, performance efficiency, compatibility, usability, reliability, security, maintainability, portability.
- McCall: operation (use), revision (change), transition (move).
- Reviews, least to most formal: informal, walkthrough, technical review, inspection. Inspection roles: moderator, author, reader, recorder, inspectors.
- Fagan stages: planning, overview, preparation, meeting, rework, follow-up.
- CMMI: 1 Initial, 2 Managed, 3 Defined, 4 Quantitatively managed, 5 Optimising.
- ISO 9001 = quality management system. Six Sigma = 3.4 DPMO; DMAIC.
- LOC depends on language; FP does not. VAF = 0.65 + 0.01 x total (0.65 to 1.35).
- CK: WMC, DIT, NOC, CBO, RFC, LCOM. Higher CBO and LCOM are worse.
- MTBF = MTTF + MTTR. Availability = MTTF / (MTTF + MTTR). Series: multiply; parallel: 1 - product of down chances.
- POFOD for on-demand systems; ROCOF for continuous ones; MTTF = 1 / ROCOF at a constant rate.
- Defect density = defects / KLOC. DRE = E / (E + D).
- Cost of quality = prevention + appraisal (conformance) + internal + external failure (non-conformance). Late defects can cost 100 times more.

---

# 10. Software Evolution and Maintenance

## 10.1 The Big Idea
Software keeps changing after release. **Maintenance** often takes **60% or more** of the total life cycle cost.

Release day is not the end of a project. It is the start of the longest part of its life. A school fee system might take one year to build and then be used, fixed and extended for fifteen years. Every one of those years brings bug reports, new laws, new phones and new requests from users. That is why, added up over the whole life of the system, maintenance usually costs more than building it in the first place.

**Software evolution** is the big-picture word for this: the way a system keeps changing over its whole life. **Maintenance** is the day-to-day work that makes those changes happen after delivery.

### Real-life analogy: owning a car
You buy it once, but for years you fix breakdowns, change tyres for the season, add a better music system, and service it to prevent problems.

Keep this analogy in mind: each of those four car jobs matches one of the four maintenance types in 10.2.

| Car job | Maintenance type |
|---|---|
| Fixing a breakdown | Corrective |
| Changing tyres for the season | Adaptive |
| Adding a better music system | Perfective |
| Regular servicing to prevent problems | Preventive |

### Why does maintenance cost so much?
1. **The system lives a long time.** Small yearly costs add up over 10 to 20 years.
2. **Understanding old code is slow.** Before changing anything, a developer must work out what the existing code does, often code written by someone who has left.
3. **Changes have side effects.** A change in one place can break something somewhere else (the **ripple effect**), so every change must be checked and retested.
4. **The structure gets worse with each change** unless effort is spent to keep it clean (see Lehman's laws in 10.3).

### Worked example: how big is the maintenance bill?
A system costs Rs. 4 million to develop. Over its life, maintenance turns out to be 60% of the total life-cycle cost. How much is maintenance?

1. If maintenance is 60% of the total, development is the other 40%.
2. Total = 4 / 0.40 = **Rs. 10 million**.
3. Maintenance = 60% of 10 = **Rs. 6 million**.
4. Check: 4 + 6 = 10. Maintenance costs one and a half times the original development.

A common slip is to take 60% of the development cost (2.4 million). The 60% is a share of the **total**, not of development.

## 10.2 Types of Maintenance

| Type | Purpose | Example | Share (typical) |
|---|---|---|---|
| **Corrective** | Fix bugs | Fee total calculated wrongly | ~20% |
| **Adaptive** | Adapt to a changed environment | New Android version, new tax law, new database | ~25% |
| **Perfective** | Add or improve features, performance | Add dark mode, speed up reports | ~50% (largest) |
| **Preventive** | Make future maintenance easier | Refactoring, updating documentation | ~5% |

### Why does it work like this?
The four types are sorted by **what triggered the change**:
- Something in **our own code** is wrong → **corrective**.
- Something **outside** our code changed (OS, law, database, an external service) → **adaptive**.
- **Users want more or better** (features, speed, usability) → **perfective**.
- **Nobody asked**, but the team wants future changes to be easier → **preventive**.

Notice that only about one fifth of maintenance is bug fixing. Most of it (perfective + adaptive = 50% + 25% = 75%) is improving the system and keeping it in step with the world. "Maintenance" does not mean "fixing bugs".

### How to classify a change request: three questions
Ask these in order and stop at the first "yes":
1. Was the released system **doing something wrong** (wrong output, crash, security hole)? → **Corrective**.
2. Is the change **forced by something outside** the system (new OS, new law, host drops a database, an API shuts down)? → **Adaptive**.
3. Does it give users something **new or better** (a feature, more speed, a nicer screen)? → **Perfective**.
4. Otherwise, if it only makes the code **easier to change later** (refactoring, tests, documentation) → **Preventive**.

### Worked example: classifying a change log
| # | Change request | Question that says "yes" | Type |
|---|---|---|---|
| 1 | Dashboard shows last month's total as this month's | Doing something wrong | Corrective |
| 2 | Support the new 18% sales tax rate from 1 July | Forced by a new law | Adaptive |
| 3 | Move from MySQL to PostgreSQL because the host drops MySQL | Forced by the platform | Adaptive |
| 4 | Add a button to share invoices on WhatsApp | New feature | Perfective |
| 5 | Monthly report takes 40 minutes; make it faster (figures were correct) | Better performance | Perfective |
| 6 | SQL injection hole found in the released search box | Doing something wrong (a security fault) | Corrective |
| 7 | An SMS provider shuts down its old API next month | Forced by an outside service | Adaptive |
| 8 | Split a 2,000-line class and add unit tests | Only easier future change | Preventive |

Two rows deserve a closer look:
- **Row 5:** slow is not the same as wrong. The report gave correct figures, so there was no fault. Speeding it up is **perfective** (the chapter's own example: "speed up reports").
- **Row 7:** the app has no bug today. It will stop working only because the outside service changes, so the fix is **adaptive**, not corrective.

### Worked example: splitting a maintenance budget
A yearly maintenance budget of Rs. 8 million is split using the typical shares above.

| Type | Share | Amount |
|---|---|---|
| Corrective | 20% | 0.20 × 8 = Rs. 1.6 million |
| Adaptive | 25% | 0.25 × 8 = Rs. 2.0 million |
| Perfective | 50% | 0.50 × 8 = Rs. 4.0 million |
| Preventive | 5% | 0.05 × 8 = Rs. 0.4 million |
| **Total** | 100% | Rs. 8.0 million |

Perfective gets 4 − 1.6 = Rs. 2.4 million more than corrective.

> **Note on textbooks:** the exact percentages differ between books and studies, but every standard source agrees that **perfective (improvements) is the largest share** and that bug fixing is a minority of maintenance effort.

## 10.3 Lehman's Laws (selected)
1. **Continuing change:** a system used in the real world must change or become progressively less useful.
2. **Increasing complexity:** as a system changes, its structure degrades unless work is done to prevent it.
3. **Continuing growth:** functionality must keep growing to keep users satisfied.
4. **Declining quality:** quality appears to decline unless the system is adapted to its environment.

### Which systems do the laws describe?
Lehman studied large systems that are **embedded in the real world** (called **E-type** systems): hospital systems, payroll, banking, LMS platforms. Their requirements come from a world that keeps moving (laws, users, organisations, technology), so they can never be "finished".

A program with a **fixed, complete specification** (an **S-type** program), such as a routine that sorts integers or computes a GCD, is different: once it is correct, it stays correct. Lehman's laws apply weakly or not at all to such programs.

### The full set of eight laws
The chapter lists the four most tested laws. For reference, Lehman's full list has eight:

| Law | What it says in plain words |
|---|---|
| Continuing change | Change it, or it becomes less and less useful. |
| Increasing complexity | Every change makes the structure messier unless you spend effort cleaning up. |
| Self-regulation | Growth and change follow fairly steady, predictable trends over many releases. |
| Conservation of organisational stability | The effective rate of work on the system stays roughly constant; adding staff barely speeds it up. |
| Conservation of familiarity | Each release can only carry about as much change as people can absorb; a huge release is followed by a small fix-up release. |
| Continuing growth | Users expect more functionality over time; standing still feels like shrinking. |
| Declining quality | If not adapted to its changing environment, the system seems to get worse. |
| Feedback system | Evolution is driven by many feedback loops (users, managers, market), not by developers alone. |

### Analogy: a city
A city must keep building roads and services as people move in (continuing change, continuing growth). If new buildings are added without planning, traffic becomes a mess (increasing complexity). A city that never updates looks run-down next to modern ones, even if nothing in it broke (declining quality).

### Worked scenarios: which law fits?
The trick is to look for the **clue word** in the story.

| Scenario | Clue | Law |
|---|---|---|
| A payroll system was frozen for 4 years; staff now call it useless because tax rules and bank formats moved on. | No change → less useful | Continuing change |
| Five years of quick patches added special-case `if` statements; nobody cleaned up; small changes now take weeks. | Changes + no clean-up → messy structure | Increasing complexity |
| An LMS got only bug fixes for two years; nothing was removed, yet users say it "does less" than rivals. | No new features → users unhappy | Continuing growth |
| An online shop's code has not changed, but on new phones and browsers users rate it slow and clumsy. | Environment moved → seems worse | Declining quality |
| Release 3.0 added 40 features at once; everyone was overwhelmed and 3.1 was almost all fixes. | Too much change in one release | Conservation of familiarity |
| The team doubled from 10 to 20 developers, but change delivered per release barely rose. | More staff, same output | Conservation of organisational stability |

**How to separate continuing change from declining quality:** continuing change is about the system becoming **less useful** (it no longer does the job the world now needs). Declining quality is about the system **seeming lower in quality** (slow, clumsy, out of date) because it was not adapted. Exam questions usually give only one of them as an option; pick the one whose clue matches.

### What the laws mean for a team
- Plan for change from day one: maintenance is normal, not a failure.
- Schedule regular clean-up (refactoring) to fight increasing complexity.
- Keep releases a steady size (conservation of familiarity).
- Do not expect adding people to speed up a late, large system much (organisational stability).

## 10.4 Legacy Systems
Old systems still critical to the business (often COBOL, old databases).
Options: **scrap**, **keep maintaining**, **re-engineer**, or **replace**.

- **Reverse engineering:** analyse existing code to recover its design and specification.
- **Re-engineering:** restructure or rewrite to improve maintainability **without changing functionality** (source code translation, restructuring, modularisation, data re-engineering).
- **Forward engineering:** normal design → code.
- **Refactoring:** small, continuous re-engineering at the code level.

### Why are legacy systems kept at all?
Because they **work** and the business **depends** on them. Decades of business rules (how interest is calculated, which claims are paid) live inside the code, often with no other written record. Throwing the system away means losing those rules or rediscovering them at great cost. Both words matter: a system is legacy only if it is **old** *and* **still relied on**. A retired, archived system is not a legacy system the business depends on; a prototype built last week is not legacy either.

### Choosing an option: business value vs quality
A common way to decide is to rate each legacy system on two things: how much the business needs it (**business value**) and how easy it is to maintain (**quality**).

| | **Low quality** (fragile, hard to change) | **High quality** (sound, easy to change) |
|---|---|---|
| **High business value** | **Re-engineer**, or **replace** if a suitable system exists | **Keep** it in operation with normal maintenance |
| **Low business value** | **Scrap** it | Replace, scrap or keep maintaining, whichever is cheapest |

### Worked example: three systems
| System | Value | Quality | Decision |
|---|---|---|---|
| Order processing that brings in most revenue, but fragile and undocumented | High | Low | Re-engineer (or replace) |
| Old room-booking tool, buggy, hardly used since a shared calendar does the job | Low | Low | Scrap |
| Stable, well-structured exam results system used every term | High | High | Keep, normal maintenance |

### Analogy: directions of engineering
- **Forward engineering** is building a house from an architect's drawings.
- **Reverse engineering** is measuring an old house that has no drawings, to draw its plans.
- **Re-engineering** is renovating the house (rewiring, new plumbing) so it is easier to live in, while it stays the same house with the same rooms.
- **Refactoring** is tidying one room at a time, a little every week.

### Re-engineering activities
| Activity | What happens | Example |
|---|---|---|
| Source code translation | Convert the code to another language, same behaviour | A tool converts COBOL to Java statement by statement |
| Reverse engineering | Analyse the code to recover its design | Draw the module structure of an undocumented system |
| Program structure improvement (restructuring) | Clean up control flow and code layout | Replace tangled jumps with clear loops |
| Program modularisation | Group related parts into modules, remove redundancy | Gather all fee logic into one module |
| Data re-engineering | Change how data is stored and clean it | Move flat files into a relational database and merge duplicate records |

### Why re-engineer instead of rewriting from scratch?
A rewrite must rediscover every business rule hidden in the old code, and one forgotten rule can cause serious failures. Re-engineering keeps the tested functionality and improves the structure step by step, so it is usually **cheaper and less risky**. Its limit: it does not add features, and the result is still shaped by the old design.

### Worked example: a legacy system with no documents
A bank's 30-year-old COBOL loan system has no documentation and its developers have retired. The bank wants it on a modern platform with the same loan rules.

1. The rules exist only inside the code, so **reverse engineer** first to recover the design and the business rules.
2. Use what was recovered to **re-engineer** (for example translate and restructure) or migrate to the new platform.
3. **Regression test** the new version against the old one: same inputs must give the same loan results.

Writing a new system "from fresh requirements" without looking at the old code risks losing rules nobody remembers.

### Refactoring in practice (examples in Python)
Refactoring changes the **structure** of code but **not its behaviour**. It is usually triggered by a **code smell**: a sign in the code that it will be hard to maintain.

| Code smell | What it looks like | Typical refactoring |
|---|---|---|
| Duplicated code | The same logic copied in two or more places | Extract method (keep one shared function) |
| Long method | One function doing many jobs | Extract method |
| Magic number | An unexplained literal such as `0.17` | Replace magic number with symbolic constant |
| Long parameter list | Many parameters that travel together | Introduce parameter object |
| Complex condition | A long `if` test that is hard to read | Decompose conditional |
| Unclear name | `d`, `x2`, `tmp` | Rename variable or method |
| Dead code | Lines that can never run, or values never used | Remove dead code |
| Repeated lines in every branch | The same statement at the end of `if` and `else` | Consolidate duplicate conditional fragments |

**Rename variable:**
```python
# before
def fine(d):
    return d * 50

# after
def fine(days_late):
    return days_late * 50
```

**Replace magic number with symbolic constant:**
```python
# before
def price_with_tax(p):
    return p + p * 0.17

# after
SALES_TAX_RATE = 0.17

def price_with_tax(p):
    return p + p * SALES_TAX_RATE
```
If the rate changes, there is now exactly one line to edit.

**Decompose conditional:**
```python
# before
if c.age >= 18 and c.has_cnic and not c.blacklisted:
    open_account(c)

# after
def can_open_account(c):
    return c.age >= 18 and c.has_cnic and not c.blacklisted

if can_open_account(c):
    open_account(c)
```

**Consolidate duplicate conditional fragments:**
```python
# before
if order.express:
    charge(order, 500)
    send_receipt(order)
else:
    charge(order, 200)
    send_receipt(order)

# after
if order.express:
    charge(order, 500)
else:
    charge(order, 200)
send_receipt(order)
```

**Remove dead code:**
```python
def fee(student):
    base = 30000
    if student.scholar:
        return base // 2
        print("half fee")   # dead: can never run, it comes after return
    old_rate = 25000        # dead: assigned but never used
    return base
```

### Worked example: is it really a refactoring? Trace it
A developer "simplified" this function. A refactoring must give the same result for every input, so test the boundary.

```python
def shipping_old(weight):
    if weight > 10:
        return 500
    return 200

def shipping_new(weight):
    return 500 if weight >= 10 else 200
```

| weight | `shipping_old` | `shipping_new` | Same? |
|---|---|---|---|
| 5 | 5 > 10 is false → 200 | 5 >= 10 is false → 200 | Yes |
| 10 | 10 > 10 is false → **200** | 10 >= 10 is true → **500** | **No** |
| 15 | 15 > 10 is true → 500 | 15 >= 10 is true → 500 | Yes |

Changing `>` to `>=` changed the behaviour at exactly 10. This is a **behaviour change**, not a refactoring. A regression test at the boundary value catches it.

Another classic trap is replacing an `if/elif/else` chain with a dictionary and forgetting the `else`:
```python
GRADES = {1: "A", 2: "B"}

def grade_new(code):
    return GRADES.get(code)       # returns None for 3, but the old else returned "C"
```
`dict.get` returns `None` for a missing key (it does not raise an error). The correct refactoring is `GRADES.get(code, "C")`.

## 10.5 Technical Debt
Shortcuts taken now (quick hacks, no tests, poor design) that make future change slower and more expensive, like interest on a loan. Pay it back with refactoring.

### The loan analogy, piece by piece
| Loan | Technical debt |
|---|---|
| Money you borrow | Time saved now by taking the shortcut |
| Interest you pay every month | Extra effort on **every later change** in the messy code |
| Paying back the loan | Refactoring the shortcut away |
| Never paying back | Interest keeps growing until change becomes almost impossible |

Examples of taking on debt: copying the same tax calculation into five screens instead of one shared function, skipping tests to meet a deadline, hard-coding values, leaving out documentation.

### Worked example: was the shortcut worth it?
A shortcut saves **6 developer-days** now. After it, every change to that module costs **1.5 extra days**. The team expects **10 changes** next year.

1. Interest = 10 × 1.5 = **15 days**.
2. Saving = **6 days**.
3. Net = 15 − 6 = **9 days lost** over the year.

### Worked example: when does refactoring pay back?
Refactoring a messy module costs **8 days**. Afterwards each change takes **2 days less**.

| Changes made | Days saved so far | Paid back? |
|---|---|---|
| 1 | 2 | No (2 < 8) |
| 2 | 4 | No |
| 3 | 6 | No |
| 4 | 8 | **Break-even** |
| 5 | 10 | Yes, 2 days ahead |

Break-even = cost / saving per change = 8 / 2 = **4 changes**.

### Which debt to pay first?
Interest is paid **on each change**, so pay back debt where the code **changes most often**. A messy module changed 30 times a year costs far more than an equally messy module changed once in three years.

## 10.6 Maintenance Process
Change request → impact analysis → release planning → change implementation → testing (including **regression**) → system release.

### Why this order?
| Step | Question it answers |
|---|---|
| Change request | What does someone want changed, and why? |
| Impact analysis | Which parts will this touch, what might break, and what will it cost? |
| Release planning | Which release will carry it, alongside which other changes? |
| Change implementation | Make the change (understand the code, edit, update documents). |
| Testing (including regression) | Does the change work, and does everything that worked before still work? |
| System release | Deliver the new version to users. |

You cannot plan a release until you know the cost and effects, you plan before you code, and you test after you code.

### Worked example: impact analysis follows the ripple
Modules and what they use:

| Module | Uses |
|---|---|
| fees | dates |
| exams | dates |
| reports | fees |
| portal | reports, login |
| login | (nothing) |

The `dates` module will change. Which modules must be checked?
1. Direct users of dates: **fees**, **exams**.
2. Who uses fees? **reports**. Who uses exams? nobody.
3. Who uses reports? **portal**.
4. Who uses portal? nobody. Stop.

Affected: exams, fees, portal, reports. **login is not affected**: portal uses login, but login itself uses nothing that changed. The same idea in Python:

```python
uses = {"fees": ["dates"], "reports": ["fees"], "login": [],
        "exams": ["dates"], "portal": ["reports", "login"]}
affected, todo = set(), ["dates"]
while todo:
    m = todo.pop()
    for mod, deps in uses.items():
        if m in deps and mod not in affected:
            affected.add(mod)
            todo.append(mod)
print(sorted(affected))   # ['exams', 'fees', 'portal', 'reports']
```

Designs with **low coupling and high cohesion** keep this list short, because each module depends on few others.

### Worked example: regression testing after a fix
The discount rule was meant to start at 5000, but the old code used `> 5000`. After the corrective fix, the old tests are rerun:

```python
def discount(total):
    return total * 0.1 if total >= 5000 else 0

tests = {"t1": (4000, 0), "t2": (5000, 500.0),
         "t3": (8000, 800.0), "t4": (5000, 0)}
print([n for n, (inp, want) in tests.items() if discount(inp) != want])
```

| Test | Input | Expected | Got | Pass? |
|---|---|---|---|---|
| t1 | 4000 | 0 | 0 | Yes |
| t2 | 5000 | 500.0 | 500.0 | Yes |
| t3 | 8000 | 800.0 | 800.0 | Yes |
| t4 | 5000 | 0 | 500.0 | **No** |

It prints `['t4']`. Test t4 recorded the **old buggy behaviour**, so after a corrective fix that test must be updated. Regression testing tells you what changed; you then decide whether each failure is a new bug or an out-of-date test.

### Emergency repairs
Sometimes a system is down and must be fixed at once (for example, a payment outage at 2 a.m.). The fix may skip impact analysis and normal testing. Afterwards the team must **log the patch, add tests, update the documentation and bring it back through the normal process**. Otherwise emergency patches pile up as hidden technical debt and the documents no longer match the code.

### Version numbers for maintenance releases
Many teams use **semantic versioning**, MAJOR.MINOR.PATCH:
- Bug fix with no interface change: raise PATCH (3.4.2 → 3.4.3).
- New backward-compatible feature: raise MINOR and reset PATCH (3.4.2 → 3.5.0).
- Breaking change: raise MAJOR and reset the others (3.4.2 → 4.0.0).

## 10.7 Exam Tips
- New OS version or new regulation → **adaptive**.
- Adding a new feature users asked for → **perfective**.
- Fixing a reported crash → **corrective**.
- Refactoring to avoid future problems → **preventive**.
- Perfective is usually the **largest** share.
- Recover design from code → **reverse engineering**.
- Faster but already-correct feature → **perfective** (slow is not a bug).
- An outside service or API changing → **adaptive**, even if the symptom looks like a failure.
- Refactoring and re-engineering both **keep functionality**; they differ in **scale** (small and continuous vs large and planned).
- Look for the clue word in Lehman scenarios: frozen system → continuing change; messy after many patches → increasing complexity; no new features → continuing growth; not adapted → declining quality.

## 10.8 Common Mistakes to Avoid
1. **Thinking maintenance means bug fixing.** Corrective work is only about 20%; perfective is the largest share.
2. **Calling performance work corrective.** If the results were right, making it faster is perfective.
3. **Calling an environment change a bug.** A new OS, new law or a retired API makes the work adaptive, even if the app would "break".
4. **Mixing up reverse engineering and re-engineering.** Reverse engineering only *recovers* the design; re-engineering *changes* the structure.
5. **Believing re-engineering adds features.** It keeps the functionality the same by definition.
6. **Calling any code change a refactoring.** If behaviour changes (even at one boundary value), it is not a refactoring.
7. **Taking a percentage of the wrong base.** "60% of the life-cycle cost" is 60% of the total, not of development.
8. **Ignoring indirect callers in impact analysis.** The ripple travels through callers of callers.
9. **Paying back debt where nothing changes.** Refactor first where change is frequent.
10. **Treating a legacy system as "just old".** It must also be still in use and important to the business.

## 10.9 Check Yourself (answers below)
1. A university must change its grading module because HEC announced a new grading policy. Which maintenance type is this?
2. A team adds an index so a correct but slow report runs in 2 minutes instead of 40. Which maintenance type is this?
3. Over many releases, a system has become so tangled that small changes take weeks, because nobody ever cleaned up after patches. Which of Lehman's laws is this?
4. A legacy system is fragile and badly documented but brings in most of the company's revenue. What option fits best?
5. A shortcut saves 5 days. Each later change then costs 2 extra days, and 4 changes are expected. What is the net effect?
6. In MAJOR.MINOR.PATCH, a bug-fix release follows 2.7.4. What is the new version?

**Answers:**

1. Adaptive (a change in regulation, which is part of the environment).
2. Perfective (better performance; the results were never wrong).
3. Increasing complexity.
4. Re-engineer it, or replace it if a suitable system exists (high business value, low quality).
5. Interest = 4 × 2 = 8 days; 8 − 5 = 3 days lost overall.
6. 2.7.5.

## 10.10 Quick Revision Box
- Maintenance often takes **60% or more** of life-cycle cost.
- **Corrective** (~20%) fixes bugs; **adaptive** (~25%) follows environment changes; **perfective** (~50%, largest) adds or improves features and performance; **preventive** (~5%) makes future change easier.
- Lehman: **continuing change**, **increasing complexity**, **continuing growth**, **declining quality** (plus self-regulation, organisational stability, familiarity, feedback). They describe real-world (E-type) systems.
- Legacy options: **scrap**, **keep maintaining**, **re-engineer**, **replace**. High value + low quality → re-engineer or replace; low value + low quality → scrap.
- **Reverse engineering** recovers design from code; **re-engineering** restructures without changing functionality; **forward engineering** is design → code; **refactoring** is small, continuous re-engineering at code level.
- **Technical debt:** shortcuts now, extra cost on every later change (interest); pay back with refactoring, starting where code changes most.
- Process: **change request → impact analysis → release planning → change implementation → testing (incl. regression) → system release**.

---

# 11. Project Management and Estimation

## 11.1 The Big Idea
**Project management** makes sure software is delivered **on time, within budget, and with the required quality**. The classic **triple constraint**: scope, time, cost (quality in the middle).

Think of the three constraints as the three sides of a triangle. If you pull one side, at least one other side has to move, or the area in the middle (quality) shrinks. A manager's job is to keep the triangle balanced and to say clearly which side moves when something changes.

### Real-life analogy: organising a wedding
Guest list (scope), date (time), budget (cost). Increase guests without moving the date or budget, and quality suffers.

### Why does it work like this?
Every piece of software is built by people, and people's time costs money. More features (scope) need more hours. More hours need either more calendar time or more people, and more people need more money. Nothing comes free, so when one side changes, the honest choices are:
- give more **time**, or
- give more **money** (people, tools), or
- cut **scope**, or
- accept lower **quality** (the choice nobody should make silently).

### Worked scenario: the client adds features
A client asks for 10 extra screens in a mobile app but keeps the launch date and the budget fixed.
1. Scope went **up**.
2. Time is **fixed**. Cost is **fixed**.
3. So the only thing left to give is **quality** (less testing, more bugs), unless the manager negotiates.
4. A good manager goes back to the client with options: "move the date by 3 weeks", "add PKR 400,000 for one more developer", or "deliver 6 screens now and 4 in release 2".

> **How to study this chapter:** this chapter has many small formulas. For every worked example, cover the answer, do the sum on paper with a calculator, then check. The NSCT asks you to *use* the formulas, not only to name them.

## 11.2 Activities
Project planning, scheduling, estimation, risk management, people management, reporting and monitoring.

| Activity | What the manager does | Example output |
|---|---|---|
| Planning | Decides goals, scope, approach and milestones | Project plan |
| Estimation | Predicts size, effort, cost and duration | "About 91 person months" |
| Scheduling | Orders the tasks and puts them on a calendar | Gantt chart, network diagram |
| Risk management | Finds what could go wrong and plans for it | Risk register |
| People management | Picks, motivates and organises the team | Team structure, roles |
| Reporting and monitoring | Compares actual progress with the plan | Status report, earned value figures |

### Analogy: a road trip
Planning is choosing the destination. Estimation is working out the distance and fuel. Scheduling is deciding where to stop each night. Risk management is carrying a spare tyre. Monitoring is checking the map every hour to see if you are still on track.

## 11.3 Estimation Techniques
- **Expert judgement** / **Delphi** (anonymous rounds of expert estimates until they converge).
- **Analogy:** compare with similar past projects.
- **Planning poker / story points** (Agile).
- **Function point analysis.**
- **Algorithmic: COCOMO.**

### Why so many techniques?
Early in a project you know very little: the requirements are still changing and nobody knows how many lines of code there will be. Different techniques need different inputs:

| Technique | What it needs | Best used when |
|---|---|---|
| Expert judgement | Experienced people | Very early, new kind of product |
| Delphi | Several experts, a coordinator | You want to stop one loud voice from deciding |
| Analogy | Data from a similar past project | Your company has done something like it before |
| Planning poker | The Agile team and a list of user stories | Sprint and release planning |
| Function points | A list of inputs, outputs, inquiries and files | Requirements are known, code size is not |
| COCOMO | An estimate of size in KLOC | Size can be estimated reasonably |

### How Delphi works, step by step
1. A coordinator sends the project description to each expert separately.
2. Each expert writes an estimate **anonymously**.
3. The coordinator collects them, shares the range (and reasons) without names.
4. Experts revise their estimates in the next round.
5. Repeat until the estimates **converge** (are close together).

**Why anonymous?** So that a senior or forceful person cannot pull everybody towards their number. This pulling effect is called **anchoring**.

### How planning poker works
1. The product owner reads a user story.
2. Each team member picks a card (for example 1, 2, 3, 5, 8, 13 story points) **in secret**.
3. Everyone shows their card **at the same time**.
4. The highest and lowest explain their reasons, then the team votes again until it agrees.

Revealing at the same time does the same job as Delphi's anonymity: nobody copies the first number they hear.

### Basic COCOMO (Boehm)
**Effort (person months) E = a × (KLOC)^b**, **Development time D = c × E^d**, People = E / D.

| Mode | a | b | c | d | Project type |
|---|---|---|---|---|---|
| **Organic** | 2.4 | 1.05 | 2.5 | 0.38 | Small team, familiar problem |
| **Semi detached** | 3.0 | 1.12 | 2.5 | 0.35 | Medium, mixed experience |
| **Embedded** | 3.6 | 1.20 | 2.5 | 0.32 | Tight hardware / regulatory constraints |

- **KLOC** = thousands of lines of code. 32,000 lines = **32** KLOC. Always divide by 1000 first.
- **Person month** = the work one person does in one month. 91 person months could be 91 people for 1 month on paper, but in real life it is more like 6 or 7 people for about 14 months (see D below).

#### Worked example
Organic project of 32 KLOC.
- E = 2.4 × 32^1.05 ≈ 2.4 × 38.1 ≈ **91 person months**.
- D = 2.5 × 91^0.38 ≈ 2.5 × 5.55 ≈ **13.9 months**.
- Staff ≈ 91 / 13.9 ≈ **6.5 people**.

#### Worked example 2: semi detached, 30 KLOC
1. Size = 30 KLOC, mode = semi detached, so a = 3.0, b = 1.12, c = 2.5, d = 0.35.
2. 30^1.12 ≈ 45.1, so E = 3.0 × 45.1 ≈ **135 person months**.
3. 135^0.35 ≈ 5.57, so D = 2.5 × 5.57 ≈ **13.9 months**.
4. People = 135 / 13.9 ≈ **9.7**, so about 10 people.

On a calculator, x^1.12 is the `x^y` (or `^`) key: type 30, `^`, 1.12, `=`.

### Why is b bigger than 1?
Because of **diseconomy of scale**: bigger projects need more meetings, more integration and more coordination per line of code. With b = 1.12, doubling the size multiplies effort by 2^1.12 ≈ 2.17, not by 2. The harder the mode, the bigger b, so the faster effort grows.

### Why is d so small?
D grows very slowly with E (d is about 0.3 to 0.4). Doubling the effort does **not** double the calendar time; it mostly means more people. That matches Brooks' law: you cannot finish a 12-month project in 1 month by hiring 12 times as many people.

**COCOMO II** adds scale factors and cost drivers; it has Application Composition, Early Design and Post Architecture models.

| COCOMO II model | When it is used | Size measure |
|---|---|---|
| Application Composition | Prototyping, screen and report based systems | Object (application) points |
| Early Design | After requirements, before detailed architecture | Function points |
| Post Architecture | After the architecture is fixed | KLOC or function points, with full cost drivers |

### Function points (simplified)
UFP = Σ (count × weight) for External Inputs, External Outputs, External Inquiries, Internal Logical Files, External Interface Files.
**FP = UFP × VAF**, where **VAF = 0.65 + 0.01 × ΣFi** (14 general system characteristics, each rated 0 to 5).
VAF ranges from 0.65 to 1.35.

| Component | Meaning | Simple example |
|---|---|---|
| External Input (EI) | Data coming **into** the system that changes stored data | "Add new book" form |
| External Output (EO) | Data going **out** with some calculation or formatting | Monthly fines report |
| External Inquiry (EQ) | A simple look-up: request in, data out, no calculation | "Search book by title" |
| Internal Logical File (ILF) | Data **kept and updated inside** this system | Members table |
| External Interface File (EIF) | Data **owned by another system** that we only read | University student records read from the university's system |

Standard IFPUG weights (simple / average / complex):

| Component | Simple | Average | Complex |
|---|---|---|---|
| EI | 3 | 4 | 6 |
| EO | 4 | 5 | 7 |
| EQ | 3 | 4 | 6 |
| ILF | 7 | 10 | 15 |
| EIF | 5 | 7 | 10 |

**Why VAF goes from 0.65 to 1.35:** 14 characteristics × maximum rating 5 = 70, so ΣFi is between 0 and 70. 0.65 + 0.00 = 0.65 and 0.65 + 0.70 = 1.35. A very simple system can lose 35% of its size; a very demanding one can gain 35%.

**Why use function points at all?** They are counted from the **requirements**, so you can estimate before any code exists, and the count is the same whatever programming language is used. Lines of code change with the language and the programmer's style.

#### Worked example
UFP = 200, ΣFi = 42. VAF = 0.65 + 0.42 = 1.07. FP = 200 × 1.07 = **214**.

#### Worked example 2: a library system, all components of average complexity
| Component | Count | Weight | Count × weight |
|---|---|---|---|
| EI | 12 | 4 | 48 |
| EO | 6 | 5 | 30 |
| EQ | 8 | 4 | 32 |
| ILF | 5 | 10 | 50 |
| EIF | 2 | 7 | 14 |
| **UFP** | | | **174** |

The 14 characteristics add up to ΣFi = 38. VAF = 0.65 + 0.01 × 38 = 1.03. FP = 174 × 1.03 = **179.22**, about 179 FP.

If the team usually delivers 8 FP per person month, effort ≈ 179 / 8 ≈ 22.4 person months.

## 11.4 Scheduling
- **Work Breakdown Structure (WBS):** break the project into smaller deliverables and tasks.
- **Gantt chart:** bars over a calendar showing tasks and durations.
- **Network diagram (PERT / CPM):** tasks as nodes with dependencies.
- **Critical path:** the **longest path** through the network; determines the minimum project duration. Tasks on it have **zero slack (float)**. Delay on the critical path delays the project.
- **PERT estimate:** **E = (O + 4M + P) / 6**, where O = optimistic, M = most likely, P = pessimistic.

### WBS example: an online shop
```
Online Shop
├── 1 Requirements
│   ├── 1.1 Interview shop owner
│   └── 1.2 Write SRS
├── 2 Design
│   ├── 2.1 Database design
│   └── 2.2 UI mock-ups
├── 3 Build
│   ├── 3.1 Product catalogue
│   ├── 3.2 Cart and checkout
│   └── 3.3 Admin panel
└── 4 Test and deploy
```
Each leaf is small enough to estimate and give to one person. The WBS says **what** has to be done; the Gantt chart says **when**; the network diagram says **in what order** (dependencies).

### Why is the critical path the longest path?
The project cannot finish until **every** path of tasks has finished. The shortest path finishes early and then waits. The longest path is the one everybody waits for, so its length is the project length. That is why it is "critical": any delay on it is a delay to the whole project.

#### Worked example: PERT
O = 4 days, M = 6 days, P = 14 days. E = (4 + 24 + 14)/6 = **7 days**.

Why weight M by 4? The most likely value is the one that happens most often, so it counts four times, while the two extreme values count once each. 4 + 1 + 1 = 6, which is why we divide by 6.

**Extra (often given in the question):** the PERT standard deviation of one task is **σ = (P − O) / 6**. For a path, add the **variances** (σ²) of its tasks and take the square root. Example: O = 3, M = 5, P = 13 gives E = (3 + 20 + 13)/6 = **6 days** and σ = (13 − 3)/6 ≈ **1.67 days**. A bigger gap between O and P means a more uncertain task.

#### Worked example: critical path
Tasks: A (3 days), B (2, after A), C (4, after A), D (1, after B and C).
- Path A-B-D = 6; Path A-C-D = 8. **Critical path = A-C-D, 8 days**. Task B has slack 2 days.

#### Worked example 2: forward and backward pass
Tasks: A (2), B (4, after A), C (3, after A), D (5, after B), E (2, after C), F (3, after D and E).

**Forward pass** (earliest start ES, earliest finish EF = ES + duration; a task starts when its **latest** predecessor finishes):
**Backward pass** (latest finish LF, latest start LS = LF − duration; a task must finish before its **earliest** successor must start):

| Task | Duration | ES | EF | LS | LF | Slack = LS − ES |
|---|---|---|---|---|---|---|
| A | 2 | 0 | 2 | 0 | 2 | 0 |
| B | 4 | 2 | 6 | 2 | 6 | 0 |
| C | 3 | 2 | 5 | 6 | 9 | 4 |
| D | 5 | 6 | 11 | 6 | 11 | 0 |
| E | 2 | 5 | 7 | 9 | 11 | 4 |
| F | 3 | 11 | 14 | 11 | 14 | 0 |

- Project length = EF of F = **14 days**.
- Critical path = tasks with zero slack = **A-B-D-F**. Check: 2 + 4 + 5 + 3 = 14.
- Other path A-C-E-F = 2 + 3 + 2 + 3 = 10, so C and E have 14 − 10 = **4 days** of slack.
- Careful: C and E **share** those 4 days. If C uses 3 of them, E has only 1 left.
- If C slips by 6 days, path A-C-E-F becomes 16 days, so the project now takes 16 days, 2 days late (6 − 4 = 2).

### Shortening a schedule (crashing)
To finish earlier you must shorten a task **on the critical path**; shortening any other task changes nothing. But watch out: as the critical path gets shorter, another path may become the longest, and then that path is the new critical path.

### Brooks' law
"**Adding people to a late software project makes it later**" (training time + communication overhead). Communication paths in a team of n people = **n(n − 1)/2**. For 10 people: 45 paths.

| Team size n | Paths n(n − 1)/2 |
|---|---|
| 2 | 1 |
| 3 | 3 |
| 5 | 10 |
| 10 | 45 |
| 20 | 190 |

**Why n(n − 1)/2?** Each of the n people can talk to n − 1 others, giving n(n − 1). But the path between Ali and Sara is the same path as between Sara and Ali, so every path was counted twice. Divide by 2.

**Why the law holds:** new people do not know the code yet, so existing developers stop to train them. Paths grow roughly with n², so time spent communicating grows much faster than the team. The usual better answers to a late project are to cut or postpone scope, or to renegotiate the deadline.

### Analogy: the kitchen
One cook makes dinner in an hour. Ten cooks in the same small kitchen do not make it in six minutes; they bump into each other and keep asking "where is the salt?"

## 11.5 Risk Management
1. **Risk identification:** technology, people, organisational, requirements, estimation risks.
2. **Risk analysis:** probability × impact (**risk exposure = P × loss**).
3. **Risk planning:** **avoid**, **minimise (mitigate)**, **transfer**, **accept**, contingency plans.
4. **Risk monitoring.**

#### Worked example
Risk: key developer leaves. Probability 0.3, cost if it happens PKR 600,000. Exposure = **PKR 180,000**.

#### Worked example 2: ranking a risk register
| Risk | Probability | Loss (PKR) | Exposure = P × loss |
|---|---|---|---|
| R1 Key developer leaves | 0.3 | 600,000 | 180,000 |
| R2 Requirements change late | 0.6 | 400,000 | 240,000 |
| R3 Server vendor delivers late | 0.2 | 300,000 | 60,000 |

Ranking by exposure: **R2, R1, R3**. Notice that R1 has the biggest loss, but R2 comes first because it is much more likely. Exposure combines both.

**Is a mitigation worth it?** Compare how much the exposure falls with how much the mitigation costs. If cross-training costs PKR 50,000 and cuts R1's probability from 0.3 to 0.1, exposure falls from 180,000 to 60,000, a drop of 120,000. That is more than 50,000, so it is worth doing.

| Strategy | Meaning | Example |
|---|---|---|
| Avoid | Change the plan so the risk cannot happen | Use a proven database instead of an untested new one |
| Minimise (mitigate) | Reduce the probability or the impact | Cross-train two developers on each module |
| Transfer | Pass the loss to someone else | Insurance, a fixed-price contract with a vendor |
| Accept | Do nothing special; the risk is small | Minor UI colour may need changing |
| Contingency plan | Decide in advance what to do if it happens | "If the API is late, use mock data for testing" |

Categories: **project risks** (schedule, resources), **product risks** (quality of software), **business risks** (market, management support).

- Key staff leave → **project** risk (hits schedule and resources).
- A bought-in component is full of defects → **product** risk (hits the quality of the software).
- A competitor launches first, or management stops supporting the project → **business** risk.

## 11.6 Earned Value Management (basics)
- **PV** (planned value), **EV** (earned value), **AC** (actual cost).
- **Schedule variance SV = EV − PV** (negative = behind schedule). **SPI = EV/PV**.
- **Cost variance CV = EV − AC** (negative = over budget). **CPI = EV/AC**.

### What the three numbers mean
- **PV:** the budgeted cost of the work that **should** be done by now.
- **EV:** the budgeted cost of the work that **is actually** done by now. EV = % complete × BAC, where **BAC** (budget at completion) is the total budget.
- **AC:** the money **actually spent** so far.

Memory trick: **EV always comes first** in every formula. Compare EV with PV for time (schedule), and EV with AC for money (cost). Index above 1 = good; below 1 = bad.

#### Worked example
BAC = PKR 1,200,000. By the end of month 3 the plan said 50% done, so PV = 600,000. Really 40% is done, so EV = 0.4 × 1,200,000 = 480,000. Spent so far AC = 540,000.

| Measure | Working | Result | Meaning |
|---|---|---|---|
| SV | 480,000 − 600,000 | −120,000 | Behind schedule |
| SPI | 480,000 / 600,000 | 0.80 | Only 80% of planned progress |
| CV | 480,000 − 540,000 | −60,000 | Over budget |
| CPI | 480,000 / 540,000 | 0.89 | Each rupee buys 89 paisa of work |

**Extra (formula usually given):** forecast final cost **EAC = BAC / CPI** = 1,200,000 / 0.889 ≈ PKR 1,350,000 if the cost trend continues.

### Analogy: building a wall
You planned to lay 100 bricks by Friday (PV). You laid 80 (EV). You paid for 90 bricks' worth of labour (AC). You are behind schedule (80 < 100) and over budget (paid for 90, got 80).

## 11.7 Exam Tips
- Longest path, zero slack → **critical path**.
- PERT: (O + 4M + P)/6.
- COCOMO uses **KLOC**; effort in **person months**.
- Brooks' law: adding people late makes it later.
- Risk exposure = probability × impact.

## 11.8 Common Mistakes to Avoid
1. **Putting raw LOC into COCOMO.** 32,000 lines is 32 KLOC. Using 32,000 gives an absurd answer.
2. **Treating E as a duration.** E is person months (work); D is months (calendar time). People = E / D.
3. **Ignoring the exponent.** 2.4 × 20 = 48 is not the organic effort for 20 KLOC; 2.4 × 20^1.05 ≈ 55.8 is.
4. **Simple average in PERT.** (O + M + P)/3 is wrong; use (O + 4M + P)/6.
5. **Picking the shortest path as critical.** The critical path is the **longest** path.
6. **Thinking any delay delays the project.** A task with slack can slip up to its slack with no effect; only the part beyond the slack delays the project.
7. **Crashing a non-critical task.** It saves nothing. And after crashing, check if another path has become critical.
8. **Swapping the EVM terms.** CV = EV − AC, not AC − EV. A negative CV or CPI below 1 means **over** budget.
9. **Mixing up SV and CV.** SV (with PV) is about time; CV (with AC) is about money.
10. **Using n² or n(n − 1) for communication paths.** Divide by 2: n(n − 1)/2.
11. **Ranking risks by loss alone.** Rank by exposure = probability × loss.
12. **Forgetting VAF in function points.** FP = UFP × VAF, and VAF is never below 0.65 or above 1.35.

## 11.9 Check Yourself
1. An organic project is estimated at 20 KLOC. Find the effort.
2. O = 5, M = 8, P = 17 days. Find the PERT estimate.
3. Tasks: P (4), Q (3, after P), R (6, after P), S (2, after Q and R). Find the critical path and the slack of Q.
4. A team grows from 4 to 7 people. How many extra communication paths appear?
5. PV = 200, EV = 180, AC = 210. Is the project ahead or behind, under or over budget?
6. A company buys insurance against a server-room fire. Which risk strategy is this?

**Answers**
1. E = 2.4 × 20^1.05 ≈ 2.4 × 23.2 ≈ 55.8 person months.
2. E = (5 + 4 × 8 + 17)/6 = (5 + 32 + 17)/6 = 54/6 = 9 days.
3. P-Q-S = 9, P-R-S = 12. Critical path P-R-S, 12 days. Q has slack 12 − 9 = 3 days.
4. 4 people: 4 × 3 / 2 = 6 paths. 7 people: 7 × 6 / 2 = 21 paths. Extra = 15 paths.
5. SV = 180 − 200 = −20, so behind schedule. CV = 180 − 210 = −30, so over budget.
6. Transfer: the financial loss is passed to the insurance company.

## 11.10 Quick Revision Box
| Topic | Remember |
|---|---|
| Triple constraint | Scope, time, cost; quality in the middle |
| Delphi | Anonymous expert rounds until estimates converge |
| Planning poker | Story points, cards shown at the same time |
| Basic COCOMO | E = a × KLOC^b (person months); D = c × E^d (months); People = E / D |
| COCOMO modes | Organic 2.4/1.05/2.5/0.38; Semi detached 3.0/1.12/2.5/0.35; Embedded 3.6/1.20/2.5/0.32 |
| COCOMO II | Scale factors + cost drivers; Application Composition, Early Design, Post Architecture |
| Function points | UFP = Σ count × weight; FP = UFP × VAF; VAF = 0.65 + 0.01 × ΣFi (0.65 to 1.35) |
| PERT | E = (O + 4M + P)/6; σ = (P − O)/6 |
| Critical path | Longest path, zero slack, sets project length |
| Slack | LS − ES; delay beyond slack delays the project |
| Brooks' law | Adding people late makes it later; paths = n(n − 1)/2 |
| Risk exposure | Probability × loss |
| Risk strategies | Avoid, minimise, transfer, accept, contingency |
| Risk types | Project, product, business |
| EVM | SV = EV − PV, SPI = EV/PV; CV = EV − AC, CPI = EV/AC; below 0 or below 1 = bad |

---

# 12. Configuration Management

## 12.1 The Big Idea
**Software Configuration Management (SCM)** controls **changes** to software artefacts (code, documents, builds) so the team always knows **what version** is where and **who changed what, when and why**.

Software never stands still. Bugs are fixed, features are added, and several people edit the same files at the same time. Without control, three things go wrong very quickly:
1. Nobody knows which version of the code went to which customer.
2. One person's edit silently overwrites another person's edit.
3. A change that "looked small" breaks something, and nobody can go back to the last working version.

SCM is the set of rules and tools that stops all three.

### Real-life analogy: a shared family recipe book
Without rules, three cousins edit the biryani recipe at once and nobody knows which version is the real one. SCM is the rule: one master book, everyone records changes, and you can always go back to "Ami's original 2019 version".

> **How to study this chapter:** NSCT questions on this topic are mostly short scenarios ("a team does X; which practice is this?") plus a few Git traces and version-number calculations. For each worked example below, cover the answer and work it out yourself first.

## 12.2 SCM Activities
1. **Version control:** track versions of every file; branching and merging.
2. **System building:** compile and link components into a working system (build tools, CI).
3. **Change management:** handle change requests formally (submit → analyse → approve / reject by a **Change Control Board (CCB)** → implement → verify).
4. **Release management:** prepare and track versions released to customers.

### Why does it work like this?
Each activity answers a different question:
| Activity | Question it answers | Typical tool or record |
|---|---|---|
| Version control | "What did this file look like last Tuesday, and who changed it?" | Git, SVN |
| System building | "Can we turn this exact source into a working program, every time?" | make, Maven, Gradle, a CI server |
| Change management | "Should we make this change at all, and what will it cost?" | Change requests, the CCB |
| Release management | "What exactly did customer X receive in version 3.2?" | Release notes, tags, release branches |

Many textbooks (and the IEEE 828 standard) describe the same work as four **SCM functions**:
- **Configuration identification:** choose which artefacts are configuration items and give them names and version numbers.
- **Change control:** the formal change process above.
- **Configuration status accounting:** record and report the state of every item and change request (what changed, when, and what is in each release).
- **Configuration audit:** check that a release really contains the approved items and approved changes, matching its baseline.

### Worked example: the change-control process step by step
A tester asks for the login screen to offer Urdu (change request CR-114).

| Step | What happens | Who |
|---|---|---|
| 1. Submit | CR-114 is written down and logged with a number | Tester |
| 2. Analyse | **Impact analysis:** which modules, tests and documents change; effort and risk | Engineer |
| 3. Decide | Approve, reject or defer, using the analysis | **Change Control Board** |
| 4. Implement | Code and documents are changed under version control | Developer |
| 5. Verify | The change is tested and reviewed; the baseline is updated | QA |

The order matters. The CCB cannot decide before it knows the cost (step 2), and nobody codes before approval (step 3). If CR-114 is rejected, it stays recorded as rejected, which is useful history too.

## 12.3 Key Terms
- **Configuration item (CI):** any artefact under control (source file, design document, test script).
- **Baseline:** a formally reviewed and agreed version that changes only through change control (e.g. "Release 2.0 baseline").
- **Version:** an instance of an item that differs from others. **Release:** a version distributed to customers.
- **Codeline / mainline / trunk:** the main sequence of versions.
- **Branch:** an independent line of development. **Merge:** combine branches.
- **Tag:** a named reference to a specific commit (e.g. `v2.1.0`).

### Why does it work like this?
- **Every release is a version, but not every version is a release.** Build `2.3.0-rc.1` given only to the in-house QA team is a version. Build `2.3.0` shipped to customers is a version *and* a release.
- **A baseline is a "frozen" point.** After the SRS v1.0 passes its formal review, it becomes a baseline. Editing it now needs a change request, because other work (design, tests, cost estimates) is built on top of it.
- **What should be a CI?** Anything you need to rebuild and understand the system: source code, build scripts, test code, design documents, configuration files. Files the build **generates** (compiled `.class` or `.o` files) are normally *not* stored, because they can always be rebuilt from source; they usually go in `.gitignore`.

### Analogy: tag vs branch
A **tag** is a bookmark glued to one page: it never moves. A **branch** is a ribbon that you keep moving to the newest page you write. That is why releases are marked with tags: `v2.1.0` must always point to exactly the code that was shipped.

```text
Before:  c1 → c2 → c3      v2.1.0 → c3,  release-2.1 → c3
Commit a fix on release-2.1:
After:   c1 → c2 → c3 → c4 v2.1.0 → c3,  release-2.1 → c4   (the tag stays, the branch moves)
```

## 12.4 Version Control Systems
- **Centralised (CVCS):** one central server holds the history (SVN, CVS). Must be online to commit.
- **Distributed (DVCS):** every developer has the **full history** locally (**Git**, Mercurial). Commit offline, push later.

### Why does it matter?
| Situation | Centralised (SVN) | Distributed (Git) |
|---|---|---|
| Commit on a flight with no internet | Not possible | Possible; push later |
| Read old history offline | Not possible | Possible |
| Server disk dies, no backup | History is lost (working copies hold only one version) | Any full clone can rebuild the server |
| Speed of log, diff, branch | Network round trip | Local, very fast |

**Two ways to stop people overwriting each other:**
- **Copy-modify-merge** (Git's normal way): everyone edits their own copy and the tool merges the edits. Works well for text.
- **Lock-modify-unlock** (exclusive checkout): only one person may edit a file at a time. Needed for **binary files** that cannot be merged, such as 3D models, images or CAD drawings (SVN locks, Git LFS locking).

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

### The three areas of Git
Git keeps your work in three places:
1. **Working directory:** the files you edit.
2. **Staging area (index):** a snapshot of what will go into the next commit. `git add` puts things here.
3. **Repository:** the saved commits. `git commit` saves the staging area here.

*Analogy: packing a parcel. The working directory is your room, the staging area is the open box, and a commit is the sealed, labelled parcel. You can keep changing things in your room after you put something in the box; the parcel holds what was in the box when you sealed it.*

### Worked example 1: staging takes a snapshot
```bash
# Git commands (a.txt is already tracked)
echo v2 > a.txt
git add a.txt          # the index now holds v2
echo v3 > a.txt        # only the working directory changes
git commit -m "update a"
```
| After step | Working directory | Index | New commit |
|---|---|---|---|
| `echo v2` | v2 | old | none |
| `git add` | v2 | **v2** | none |
| `echo v3` | **v3** | v2 | none |
| `git commit` | v3 | v2 | **v2** |

The commit holds **v2**, and `git status` shows `a.txt` as **modified**, because the disk copy (v3) differs from the commit.

### Worked example 2: revert vs reset
Start: three commits set file `f` to 1, then 2, then 3.

| Command | Commits in `git log` | `f` contains | History rewritten? |
|---|---|---|---|
| `git revert HEAD` | **4** (a new "undo" commit is added) | 2 | No: safe on shared branches |
| `git reset --hard HEAD~1` | **2** (the last commit leaves the branch) | 2 | Yes: only for unpushed work |
| `git reset --soft HEAD~1` | **2** | 3, and the change is **staged** | Yes |
| `git reset HEAD~1` (default `--mixed`) | **2** | 3, change **unstaged** | Yes |

`HEAD` is the commit you are on; `HEAD~1` is its parent, `HEAD~2` its grandparent.

**Rule:** if anyone else may already have the commit (it was pushed to a shared branch), use `git revert`. Reset, amend and rebase plus a force-push rewrite history, and teammates end up with diverged copies.

### Worked example 3: fast-forward vs three-way merge
**Case A: main has not moved.**
```text
main:     c1
feature:  c1 → c2 → c3
git switch main; git merge feature
Result:   c1 → c2 → c3  ← main   (fast-forward: main just slides forward, no merge commit, 3 commits)
```
**Case B: both branches moved.**
```text
main:     c1 → c3
feature:  c1 → c2
git switch main; git merge feature
Result:   a new merge commit M with TWO parents (c3 and c2); the log has 4 commits
```
Git uses the common ancestor (c1) as the base of a **three-way merge**. It merges **line by line**, so if one branch edits line 3 of a file and the other edits line 40, both edits are kept with **no conflict**. A conflict happens only when both branches change the **same or overlapping lines**.

### Worked example 4: reading conflict markers
On branch `main`, `git merge feature` stops with a conflict in `settings.ini`:
```text
<<<<<<< HEAD
timeout = 45
=======
timeout = 60
>>>>>>> feature
```
- Between `<<<<<<< HEAD` and `=======`: the **current branch** (main) → 45.
- Between `=======` and `>>>>>>> feature`: the **incoming branch** → 60.

To resolve: choose or combine the values, delete all three marker lines, then `git add settings.ini` and `git commit`.

### Worked example 5: rebase
```text
Before:  main:    c1 → c2
         feature: c1 → f1 → f2
git switch feature; git rebase main
After:   feature: c1 → c2 → f1' → f2'   (straight line, no merge commit)
```
`f1'` and `f2'` have the same changes as `f1` and `f2` but **new hashes**, because a commit's hash depends on its parent. That is exactly why you must **not rebase commits other people already have**: their copies still contain the old `f1` and `f2`.

### More Git tools you should recognise
| Need | Command | What it does |
|---|---|---|
| Put half-finished work aside to fix an urgent bug | `git stash` / `git stash pop` | Shelves uncommitted changes and leaves a clean tree; `pop` restores them |
| Copy one fix commit to a release branch | `git cherry-pick <hash>` | Applies that one commit's changes as a new commit on the current branch |
| Merge a feature as one tidy commit | `git merge --squash feature` then `git commit` | Stages all the feature's changes; the commit has one parent (no merge commit) |
| Delete a branch safely | `git branch -d name` | Refuses if the branch has unmerged commits; `-D` forces the delete |
| Stop tracking a file but keep it on disk | `git rm --cached file` | Removes it from the index; older commits still contain it |
| Find which commit introduced a bug | `git bisect` | Binary search through history |

**`.gitignore` only affects untracked files.** If `debug.log` is already committed, adding `*.log` to `.gitignore` does not stop Git watching it; you must also run `git rm --cached debug.log`.

**Detached HEAD:** `git checkout v1.0` (a tag or a commit hash) puts HEAD on a commit instead of a branch. Commits made there belong to no branch and can be lost when you switch away, unless you create a branch (`git switch -c fix-v1`).

**Secrets in history:** if a password or API key is committed and pushed, deleting it in a later commit does **not** remove it from history. Treat it as leaked: revoke it and issue a new one.

### Worked example 6: how many steps does `git bisect` need?
Each test halves the suspect commits. With 200 suspects: 200 → 100 → 50 → 25 → 13 → 7 → 4 → 2 → 1, which is **8 tests**. In general it is ⌈log₂ N⌉: 2⁷ = 128 is too few for 200, 2⁸ = 256 is enough. For 1,000 suspects it is 10 tests, instead of up to 1,000 one by one.

### Branching strategies
- **Git Flow:** main, develop, feature, release, hotfix branches.
- **Trunk based development:** short lived branches merged to main often, with CI and feature flags.

**Git Flow in more detail:**
| Branch | Starts from | Merges into | Purpose |
|---|---|---|---|
| main | — | — | Released code only; every release is tagged |
| develop | main | — | Integration of the next release |
| feature/* | develop | develop | One new feature |
| release/* | develop | main and develop | Stabilise a release (only fixes) |
| hotfix/* | **main** | **main and develop** | Urgent fix to production |

*Worked scenario:* production 2.3.0 has a serious bug, and develop already holds unfinished 2.4 work. Create `hotfix` from main, fix, merge into main and tag **2.3.1**, then also merge into develop so the bug does not return in 2.4.

**Trunk-based development** suits teams that deploy many times a day: everyone merges small changes to main at least daily. Unfinished features are hidden behind a **feature flag** (switched off in production), so they can be merged and tested without users seeing them.

**Which to choose?** A web service deploying 20 times a day → trunk-based. Desktop software that supports versions 3.x and 4.x at the same time → long-lived release (maintenance) branches, so each line can get its own fixes.

**Why long-lived branches hurt:** conflicts grow with the time between integrations. A branch that ignores main for three months may produce hundreds of conflicts ("integration hell"). Integrate small and often.

## 12.5 Semantic Versioning
**MAJOR.MINOR.PATCH** (e.g. 2.4.1).
- **MAJOR:** incompatible API changes.
- **MINOR:** new backward compatible features.
- **PATCH:** backward compatible bug fixes.

Example: from 2.4.1, a bug fix → **2.4.2**; a new compatible feature → **2.5.0**; a breaking change → **3.0.0**.

### Why does it work like this?
The version number is a **promise to the people who use your code**. Seeing 4.0.9 → 5.0.0 tells them "read the release notes, your code may break". Seeing 4.0.9 → 4.0.10 tells them "safe to upgrade".

### The rules, one by one
1. Bump the **highest** part that the changes need. A release with two bug fixes and one compatible feature is a **MINOR** bump.
2. When a part goes up, **every part to its right resets to 0**.
3. Each part is a separate number: 1.9.3 + feature → **1.10.0** (9 + 1 = 10; it does not roll over into MAJOR).
4. In the SemVer 2.0.0 specification, **deprecating** a function (it still works) is a **MINOR** change; removing it later is **MAJOR**.
5. **0.y.z** means initial development: anything may change at any time. **1.0.0** defines the first stable public API.
6. A **pre-release** has a hyphen label and ranks **below** the normal version: 1.9.9 < 2.0.0-beta < 2.0.0-rc.1 < 2.0.0.
7. **Build metadata** after a plus sign is ignored for precedence: 1.4.0+build.77 and 1.4.0+build.12 rank the same.

### Worked example: a run of releases
Start at 1.0.0.
| Release | Change | Rule | New version |
|---|---|---|---|
| 1 | bug fix | PATCH + 1 | 1.0.1 |
| 2 | compatible feature | MINOR + 1, PATCH → 0 | 1.1.0 |
| 3 | bug fix | PATCH + 1 | 1.1.1 |
| 4 | breaking API change | MAJOR + 1, others → 0 | 2.0.0 |
| 5 | compatible feature | MINOR + 1, PATCH → 0 | 2.1.0 |

### Worked example: comparing versions in code (Python)
```python
a, b = "1.10.0", "1.9.0"
print(a > b)                                    # False: text compares '1' < '9'
print(tuple(map(int, a.split("."))) >
      tuple(map(int, b.split("."))))            # True: (1, 10, 0) > (1, 9, 0)
```
Version numbers must be compared **part by part as numbers**, never as plain text. Sorting `["1.10.0", "1.2.10", "1.9.0", "1.2.9"]` as text puts `1.9.0` last, which is wrong; sorting by the integer tuple puts `1.10.0` last.

### Version ranges (npm)
Package managers use semantic versions to choose safe updates. In npm:
- `^1.4.2` (caret) → any version **>= 1.4.2 and < 2.0.0** (new MINOR and PATCH allowed).
- `~1.4.2` (tilde) → **>= 1.4.2 and < 1.5.0** (only new PATCH versions).
- `^0.3.1` → **>= 0.3.1 and < 0.4.0**, because with major 0 the caret locks the MINOR.

### Maintaining several release lines
Customers run 1.8.4 and 2.3.1, and a compatible security fix is needed in both. Apply it on each maintained branch (for example by cherry-picking) and ship **1.8.5** and **2.3.2**: both are PATCH bumps.

## 12.6 CI / CD
- **Continuous Integration:** developers merge often; every commit triggers an automated build and tests.
- **Continuous Delivery:** every change that passes is **ready** to release (manual approval to deploy).
- **Continuous Deployment:** every change that passes is **automatically** released to production.

### The one-word test
| If the scenario says... | It is... |
|---|---|
| "merge several times a day; every push builds and tests" | Continuous **integration** |
| "always releasable; a manager clicks to deploy" | Continuous **delivery** |
| "no human approval; passing changes go live" | Continuous **deployment** |

*Analogy: a bakery. CI is tasting every batch as soon as it comes out of the oven. Continuous delivery is keeping every good batch boxed and ready on the shelf. Continuous deployment is a conveyor belt that sends every good batch straight to the shop window.*

A bank that requires a manager's sign-off for every production release can still automate everything up to that point: that is **continuous delivery**, not deployment.

### Worked example: how long does one pipeline run take?
Stages: checkout 1 min, build 4 min, then unit tests (6 min) and static analysis (3 min) **in parallel**, then integration tests 8 min, deploy to staging 2 min.
- Sequential stages add up; parallel stages cost only the **longest** of them.
- Total = 1 + 4 + max(6, 3) + 8 + 2 = **21 minutes** (24 if every stage ran one after another).

### Good CI/CD habits
- **Stop the line:** when the main build turns red, fix or revert the breaking commit first; nobody pushes more work on top.
- **Build once, deploy many:** promote the exact artefact QA tested (e.g. `app-2.3.0.jar`) through staging to production. Rebuilding for production may give a different binary that was never tested.
- **Pin dependencies:** if `requirements.txt` lists libraries with no versions, a new library release can break today's build with no code change. Pin exact versions (a lock file) so builds are reproducible.

## 12.7 Exam Tips
- Formally agreed version that needs change control → **baseline**.
- Every developer has full history → **distributed** VCS (Git).
- Approves change requests → **Change Control Board**.
- Undo a commit already pushed to a shared branch → `git revert` (not reset).
- Breaking API change → bump **MAJOR**.
- Lists affected modules and cost before the CCB meets → **impact analysis**.
- Reports the status of every change request and what each release contains → **configuration status accounting**.
- Release goes live with no human approval → **continuous deployment**; with an approval click → **continuous delivery**.
- Files that cannot be merged (binaries) → **locking**.
- Urgent production fix in Git Flow → **hotfix from main**, merged into main **and** develop.

## 12.8 Common Mistakes to Avoid
1. **Calling every version a release.** Only a version given to customers is a release.
2. **Rolling MINOR over at 9.** 1.9.3 + feature is 1.10.0, not 2.0.0.
3. **Forgetting to reset.** A MINOR bump resets PATCH to 0 (2.4.1 → 2.5.0, not 2.5.1).
4. **Adding one PATCH step per bug fix.** One release gets one bump, the highest its changes need.
5. **Comparing versions as text.** "1.10.0" > "1.9.0" is False for strings.
6. **Using `git reset` or rebase on a shared branch.** Use `git revert` for pushed commits.
7. **Thinking `.gitignore` untracks a committed file.** Use `git rm --cached` as well.
8. **Thinking a conflict happens whenever two branches touch the same file.** Only overlapping lines conflict.
9. **Mixing up delivery and deployment.** Delivery = ready plus a manual approval; deployment = automatic release.
10. **Deleting a leaked secret and moving on.** It stays in history; revoke and replace it.

## 12.9 Check Yourself (answers below)
1. A library at 3.7.12 gets a backward compatible new function and two bug fixes in one release. What is the new version?
2. Three commits set f to 1, 2, 3. After `git revert HEAD`, how many commits are in the log and what does f contain?
3. The SRS was formally reviewed and may now change only through the CCB. What is it called?
4. Every passing change is deployed to production with no human approval. Which practice is this?
5. Main has not moved since `feature` was created with two commits. What kind of merge happens, and is a merge commit created?
6. Which npm range allows 1.4.9 but not 1.5.0: `^1.4.2` or `~1.4.2`?

**Answers:**

1. 3.8.0 (the feature needs a MINOR bump; PATCH resets to 0).
2. 4 commits; f contains 2 (a new commit undoes the change from 2 to 3).
3. A baseline.
4. Continuous deployment.
5. A fast-forward; no merge commit is created.
6. `~1.4.2` (the tilde allows only PATCH updates below 1.5.0; the caret would allow 1.5.0 too).

## 12.10 Quick Revision Box
- SCM = control changes; know what version is where and who changed what, when and why.
- Four activities: version control, system building, change management, release management. Four functions: identification, change control, status accounting, audit.
- Change control: submit → impact analysis → CCB decides → implement → verify.
- Baseline = reviewed and agreed, changes only through change control. Every release is a version; not every version is a release.
- Tag = fixed name for one commit; branch = pointer that moves with new commits.
- CVCS (SVN, CVS): history on the server, online to commit. DVCS (Git, Mercurial): full history in every clone, commit offline.
- Git areas: working directory → `git add` → staging area → `git commit` → repository.
- `git revert` adds an undo commit (safe when shared); `git reset` moves the branch back (rewrites history).
- Fast-forward when main has not moved; otherwise a merge commit with two parents. Conflicts only on overlapping lines.
- Rebase gives a linear history with new hashes; never rebase shared commits.
- Git Flow: features from develop; hotfix from main, merged into main and develop. Trunk-based: small daily merges + feature flags.
- SemVer MAJOR.MINOR.PATCH: breaking / compatible feature / fix; bump the highest needed and reset the parts to its right. Pre-release < release; build metadata ignored; 0.y.z = unstable.
- CI = merge often, build and test every commit. Delivery = always releasable, manual deploy. Deployment = automatic deploy.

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
