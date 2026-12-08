# NSCT Software Construction & Development: Complete Preparation Guide (BS SE Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Software Engineering). It follows the HEC NSCT 2027 course outline for Software Construction & Development.

## Course Map

| # | Topic |
|---|-------|
| 1 | Software construction fundamentals |
| 2 | Coding standards, clean code and defensive programming |
| 3 | Code review |
| 4 | Version control and branching strategies |
| 5 | Build automation and continuous integration |
| 6 | Debugging |
| 7 | Unit testing and test-driven development |
| 8 | Refactoring |
| 9 | APIs, libraries and frameworks |
| 10 | Configuration management |
| 11 | Deployment basics |
| 12 | Working in agile teams |
| 13 | Master fact sheet |

---

# 1. Software Construction Fundamentals

## 1.1 What Construction Means
Software construction is the detailed creation of working software through **coding, verification, unit testing, integration testing and debugging**. It is the SWEBOK knowledge area closest to the code. Design says *what* modules exist; construction turns them into tested, maintainable code.

## 1.2 Fundamentals (SWEBOK)
1. **Minimising complexity:** write simple, readable code; humans have limited working memory.
2. **Anticipating change:** isolate parts likely to change (information hiding, configuration files).
3. **Constructing for verification:** write code that is easy to test and review (small functions, no hidden global state).
4. **Reuse:** construction *for* reuse (libraries) and *with* reuse (using existing components).
5. **Standards in construction:** languages, coding standards, platform and tool standards.

## 1.3 Construction Activities
Construction planning (choose language, tools, integration order), measurement (LOC, defects found, complexity), design detailing, coding, testing, integration, and **construction quality** practices (reviews, static analysis, assertions).

## 1.4 Design Principles Used During Construction
- **Cohesion** (high is good) and **coupling** (low is good).
- **DRY** (Don't Repeat Yourself), **KISS** (Keep It Simple), **YAGNI** (You Aren't Gonna Need It).
- **SOLID:** Single responsibility, Open-closed, Liskov substitution, Interface segregation, Dependency inversion.
- **Separation of concerns** and layering (presentation, business logic, data access).
- Common **design patterns**: Singleton, Factory, Strategy, Observer, Adapter, Decorator, MVC.

## 1.5 Integration Strategies
- **Big bang:** integrate everything at once (hard to locate faults).
- **Incremental:** top-down (uses **stubs**), bottom-up (uses **drivers**), sandwich, or **continuous integration** (many small merges per day).

---

# 2. Coding Standards, Clean Code and Defensive Programming

## 2.1 Coding Standards
A coding standard is an agreed set of rules for naming, layout, comments and language use. Benefits: readability, consistency across the team, fewer defects, easier review and maintenance.
- Examples: PEP 8 (Python), Google Java Style, MISRA C (safety-critical), Airbnb JavaScript style.
- Enforced with **linters and formatters**: ESLint, Pylint, Checkstyle, Prettier, Black, clang-format.

## 2.2 Clean Code Practices
- **Meaningful names:** `elapsedDays` not `d`; classes are nouns, methods are verbs; avoid misleading abbreviations.
- **Small functions** that do one thing at one level of abstraction; few parameters.
- Avoid **magic numbers**: use named constants.
- Comments explain *why*, not *what*; good code is self-documenting. Keep comments up to date.
- Consistent formatting and indentation; limit nesting (use guard clauses).
- **Cyclomatic complexity** (McCabe) = decisions + 1; keep it low (often under 10 per function).

## 2.3 Defensive Programming
Write code that protects itself from bad inputs and unexpected situations.
- **Validate inputs** from all external sources (users, files, network): check ranges, types, lengths, nulls.
- **Assertions** document assumptions that should *never* be false (`assert index >= 0`); typically disabled in production.
- **Error handling** for conditions that *can* happen: return codes or **exceptions**. Handle exceptions at the right level; do not swallow them silently.
- **Barricades:** sanitise data at the boundary so inner code can trust it.
- **Fail fast** vs **graceful degradation**; robustness vs correctness trade-off.
- Avoid common security flaws: SQL injection (use parameterised queries), buffer overflows, unchecked deserialisation.
- **Design by contract:** preconditions, postconditions, invariants.

---

# 3. Code Review

## 3.1 Purpose
Find defects early, share knowledge, enforce standards, improve design and mentor junior developers. Reviews find defects cheaper than testing (a defect found in review costs far less than one found in production).

## 3.2 Types of Review
| Type | Formality | Notes |
|------|-----------|-------|
| **Inspection (Fagan)** | most formal | roles (moderator, author, reader, recorder), entry/exit criteria, checklists, metrics |
| **Technical review** | formal | peers evaluate against specifications |
| **Walkthrough** | semi-formal | author leads the team through the code |
| **Pair programming** | continuous | two developers, one keyboard (driver and navigator) |
| **Pull-request / modern code review** | lightweight, tool-based | GitHub, GitLab, Gerrit; asynchronous comments |

## 3.3 Fagan Inspection Steps
Planning → overview → individual preparation → inspection meeting → rework → follow-up.

## 3.4 Good Review Practice
- Review small changes (under ~400 lines at a time); keep sessions under about an hour.
- Use **checklists**: correctness, error handling, security, naming, tests, performance.
- Comment on the code, not the person; explain the reason for a suggestion.
- Automate style checks with linters so humans focus on logic and design.
- **Static analysis** tools (SonarQube, SpotBugs, Coverity) complement human review.

---

# 4. Version Control and Branching Strategies

## 4.1 Version Control Basics
A version control system (VCS) records changes to files over time so you can recall versions, compare, merge and collaborate.
- **Centralised (CVCS):** one server repository (SVN, CVS).
- **Distributed (DVCS):** every clone is a full repository with history (**Git**, Mercurial). Work offline, fast branching.

## 4.2 Core Git Concepts and Commands
| Command | Purpose |
|---------|---------|
| `git init` / `git clone` | create or copy a repository |
| `git status`, `git diff` | see changes |
| `git add` | stage changes |
| `git commit -m` | record a snapshot |
| `git log` | history |
| `git branch`, `git checkout` / `git switch` | create and change branches |
| `git merge` | combine branches |
| `git rebase` | replay commits on a new base (linear history) |
| `git pull` / `git push` / `git fetch` | sync with remotes |
| `git stash` | save uncommitted work temporarily |
| `git revert` | new commit that undoes a commit (safe for shared history) |
| `git reset` | move branch pointer (rewrites local history) |
| `git tag` | mark releases |

- Three areas: **working directory → staging area (index) → repository**.
- **Merge conflict:** the same lines changed differently in two branches; resolve manually, then commit.
- **Fast-forward merge** happens when the target has no new commits.
- `.gitignore` excludes build outputs and secrets.

## 4.3 Branching Strategies
- **Git Flow:** long-lived `main` and `develop`, plus `feature/*`, `release/*`, `hotfix/*` branches. Suits scheduled releases.
- **GitHub Flow:** `main` is always deployable; short-lived feature branches merged via pull requests.
- **Trunk-based development:** everyone commits to trunk (or very short branches) at least daily; uses **feature flags**. Best fit for continuous integration and delivery.
- **Release branching** for maintaining several versions.

## 4.4 Good Commit Practice
Small, focused commits; clear messages (imperative summary line); never commit secrets; review via pull requests; protect the main branch with required checks.

---

# 5. Build Automation and Continuous Integration

## 5.1 Build Automation
A build turns source code into deployable artefacts: compile, link, run tests, package. Automating it gives repeatable builds.
- Tools: **Make** (C/C++), **Maven** and **Gradle** (Java), **npm/yarn** scripts (JavaScript), MSBuild (.NET), CMake, Bazel.
- Maven uses `pom.xml` and a lifecycle (validate, compile, test, package, verify, install, deploy) and manages **dependencies** from repositories.
- **Dependency management:** declare libraries and versions; use lock files (`package-lock.json`) for reproducible builds; **semantic versioning** MAJOR.MINOR.PATCH.

## 5.2 Continuous Integration (CI)
Developers merge small changes into the shared mainline frequently (at least daily); each merge triggers an automated build and test.
- Practices: single source repository, automated build, self-testing build, fast builds, fix broken builds immediately, everyone sees results.
- Tools: **Jenkins**, GitHub Actions, GitLab CI, CircleCI, Travis CI, Azure Pipelines.
- A **pipeline** has stages: checkout → build → unit tests → static analysis → package → integration tests → deploy.
- Benefits: early detection of integration bugs, always-releasable code, less "integration hell".

## 5.3 Continuous Delivery and Deployment
- **Continuous delivery:** every change that passes the pipeline *can* be released with a button press.
- **Continuous deployment:** every passing change *is* released automatically.
- Part of **DevOps** culture: collaboration between development and operations, automation, monitoring and fast feedback.

---

# 6. Debugging

## 6.1 Terms
**Error (mistake)** by a person → **fault/defect/bug** in the code → **failure** when the system behaves incorrectly. Debugging is finding and fixing the fault after a failure is observed; testing reveals failures.

## 6.2 Scientific Debugging Process
1. **Reproduce** the failure reliably (stabilise it).
2. **Locate** the fault: gather data, form a hypothesis, design an experiment, test, refine.
3. **Fix** the fault, understanding the root cause rather than the symptom.
4. **Test** the fix and add a **regression test**.
5. Look for **similar defects** elsewhere.

## 6.3 Techniques
- **Debugger:** breakpoints, conditional breakpoints, watch expressions, step into/over/out, call stack inspection (gdb, IDE debuggers, browser DevTools).
- **Logging and tracing:** log levels (DEBUG, INFO, WARN, ERROR); structured logs.
- **Print debugging** for quick checks.
- **Binary search / divide and conquer:** comment out halves; **git bisect** finds the commit that introduced a bug.
- **Rubber duck debugging:** explain the code line by line.
- **Backtracking** from the failure point; **cause elimination** with hypotheses.
- Tools for special bugs: memory checkers (Valgrind, AddressSanitizer), profilers for performance, race detectors.

## 6.4 Common Bug Types
Off-by-one errors, null references, uninitialised variables, integer overflow, wrong operator precedence, resource leaks, race conditions, incorrect boundary handling.

---

# 7. Unit Testing and Test-Driven Development

## 7.1 Unit Testing
A **unit test** checks the smallest testable part (a function or class) in isolation.
- Frameworks (**xUnit family**): JUnit (Java), pytest/unittest (Python), NUnit (.NET), Jest/Mocha (JavaScript), Google Test (C++).
- Structure: **Arrange – Act – Assert (AAA)**, or Given – When – Then.
```python
def test_withdraw_reduces_balance():
    acct = Account(balance=100)      # Arrange
    acct.withdraw(30)                # Act
    assert acct.balance == 70        # Assert
```
- Good tests are **FIRST:** Fast, Independent, Repeatable, Self-validating, Timely.
- **Test doubles:** **stub** (returns canned answers), **mock** (verifies interactions), **fake** (simple working implementation such as an in-memory database), **spy**, **dummy**.
- **Code coverage:** statement, branch, condition, path. 100% statement coverage does not mean bug-free. Tools: JaCoCo, coverage.py, Istanbul.

## 7.2 Test-Driven Development (TDD)
Kent Beck's cycle: **Red → Green → Refactor**.
1. Write a small failing test (red).
2. Write the minimum code to pass it (green).
3. Refactor the code and tests, keeping them green.

Benefits: testable design, executable specification, regression safety net, confidence to refactor. Costs: learning curve, slower start, tests need maintenance.
- **BDD (behaviour-driven development):** tests written as scenarios in business language (Cucumber, Gherkin: Given/When/Then).
- **Test pyramid:** many unit tests, fewer integration tests, few end-to-end UI tests.

---

# 8. Refactoring

## 8.1 Definition
**Refactoring** (Martin Fowler) changes the internal structure of code *without changing its external behaviour*, to make it easier to understand and cheaper to modify. Always refactor with tests in place.

## 8.2 Code Smells (signs refactoring is needed)
| Smell | Description |
|-------|-------------|
| Duplicated code | same logic in several places |
| Long method | method does too much |
| Large class (God class) | too many responsibilities |
| Long parameter list | too many arguments |
| Feature envy | method uses another class's data more than its own |
| Data clumps | same group of fields passed around together |
| Primitive obsession | primitives instead of small objects (money as double) |
| Switch statements | repeated type switches; prefer polymorphism |
| Shotgun surgery | one change requires edits in many classes |
| Divergent change | one class changes for many reasons |
| Dead code, speculative generality | unused or "just in case" code |

## 8.3 Common Refactorings
**Extract Method**, Inline Method, **Rename** variable/method, **Extract Class**, Move Method/Field, **Replace Magic Number with Symbolic Constant**, Introduce Parameter Object, **Replace Conditional with Polymorphism**, Encapsulate Field, Decompose Conditional, Pull Up / Push Down Method.

## 8.4 When to Refactor
Rule of three (third time you duplicate, refactor), before adding a feature, when fixing a bug, during code review. **Technical debt** is the future cost of shortcuts; refactoring pays it down. IDEs automate many refactorings safely.

---

# 9. APIs, Libraries and Frameworks

## 9.1 Definitions
- **API (Application Programming Interface):** the contract by which software components interact (functions, classes, endpoints).
- **Library:** reusable code *you* call (you control the flow).
- **Framework:** a skeleton that calls *your* code (**inversion of control**, "Hollywood principle: don't call us, we'll call you"). Examples: Spring, Django, Angular, React (library), Express, .NET.

## 9.2 Using APIs Well
- Read documentation; respect contracts, error codes and rate limits.
- Wrap third-party APIs behind your own interface (adapter) to limit coupling.
- Handle versioning and deprecation; pin dependency versions.
- Check licences (MIT, Apache, GPL) and security advisories.

## 9.3 Web APIs
- **REST:** resources identified by URLs; HTTP methods **GET** (read), **POST** (create), **PUT** (replace), **PATCH** (update), **DELETE**. Stateless; JSON payloads. Status codes 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Server Error.
- Idempotent methods: GET, PUT, DELETE (repeating has the same effect).
- Alternatives: GraphQL, gRPC, SOAP. Document with OpenAPI/Swagger.

## 9.4 Designing a Good API
Easy to use and hard to misuse, consistent naming, minimal surface, clear errors, backward compatible, well documented. Use **dependency injection** to keep components testable.

## 9.5 Developing with a Modern Framework (CLO-4)
Typical MVC web application: **Model** (data and rules, often via an ORM such as Hibernate, Django ORM, Entity Framework), **View** (templates/UI), **Controller** (handles requests). Routing, middleware, validation, authentication and database migrations are provided by the framework.

---

# 10. Configuration Management

## 10.1 Software Configuration Management (SCM)
SCM identifies, controls and tracks the versions of all work products (code, documents, build scripts, environments) throughout the lifecycle.

## 10.2 SCM Activities
1. **Configuration identification:** decide which items are **configuration items (CIs)** and name/version them; define **baselines** (formally reviewed and agreed versions).
2. **Configuration control (change control):** change requests are evaluated by a **Change Control Board (CCB)** before approved changes are made to baselines.
3. **Configuration status accounting:** record and report the status of CIs and changes.
4. **Configuration audit:** functional audit (does it meet requirements?) and physical audit (does the build match its documentation?).
5. **Release management and delivery.**

## 10.3 Application Configuration
- Keep configuration (database URLs, keys, feature flags) **outside the code**: environment variables, config files (the **Twelve-Factor App** principle).
- Never commit secrets; use secret managers (Vault, AWS Secrets Manager).
- **Infrastructure as Code (IaC):** Terraform, Ansible, Puppet, Chef describe environments in version-controlled files.
- Separate environments: development, test/staging, production.

---

# 11. Deployment Basics

## 11.1 Deployment Pipeline
Build artefact once → deploy to test → automated tests → staging → production. Promote the same artefact through environments.

## 11.2 Packaging and Environments
- Artefacts: JAR/WAR, Docker images, npm packages, executables, installers.
- **Containers (Docker):** package an app with its dependencies; consistent across machines. **Orchestration (Kubernetes)** manages scaling, restarts and rolling updates.
- **Virtual machines** vs containers: VMs include a full OS; containers share the host kernel and start faster.
- Cloud platforms: IaaS, PaaS (Heroku, App Engine), serverless functions.

## 11.3 Release Strategies
- **Rolling update:** replace instances gradually.
- **Blue-green deployment:** two identical environments; switch traffic to the new one, switch back instantly if needed.
- **Canary release:** release to a small percentage of users first.
- **Feature flags/toggles:** deploy code dark and enable it later.
- **Rollback** plan and database migration strategy (backward-compatible schema changes).

## 11.4 After Deployment
Monitoring (metrics, logs, alerts), health checks, incident response, post-mortems. Maintenance types: **corrective, adaptive, perfective, preventive**.

---

# 12. Working in Agile Teams

## 12.1 Agile Values (Agile Manifesto, 2001)
Individuals and interactions over processes and tools; working software over comprehensive documentation; customer collaboration over contract negotiation; responding to change over following a plan.

## 12.2 Scrum
- **Roles:** Product Owner (owns the product backlog, maximises value), Scrum Master (coaches, removes impediments), Developers (cross-functional, self-managing).
- **Events:** Sprint (1–4 weeks), Sprint Planning, **Daily Scrum** (15 minutes), Sprint Review (demo to stakeholders), Sprint Retrospective (improve the process).
- **Artefacts:** Product Backlog, Sprint Backlog, Increment; **Definition of Done**.
- **Velocity:** story points completed per sprint; **burndown chart** shows remaining work.

## 12.3 Extreme Programming (XP) Practices
Pair programming, TDD, continuous integration, refactoring, collective code ownership, coding standards, small releases, simple design, sustainable pace (40-hour week), on-site customer.

## 12.4 Kanban
Visualise work on a board (To Do, In Progress, Done), **limit work in progress (WIP)**, manage flow, measure lead and cycle time. No fixed sprints.

## 12.5 Team Practices
User stories with acceptance criteria, estimation (planning poker, story points), collaboration tools (Jira, Trello, Slack), shared code ownership, code review via pull requests, and frequent customer feedback.

---

# 13. Master Fact Sheet

| Topic | Key point |
|-------|-----------|
| SWEBOK construction fundamentals | minimise complexity, anticipate change, construct for verification, reuse, standards |
| Defensive programming | validate inputs, assertions, exception handling, barricades |
| Fagan inspection | planning, overview, preparation, meeting, rework, follow-up |
| Git areas | working dir → staging → repository |
| `git revert` vs `reset` | revert adds an undo commit; reset rewrites history |
| Branching | Git Flow, GitHub Flow, trunk-based |
| CI | frequent merges + automated build and tests |
| Delivery vs deployment | can release vs does release automatically |
| TDD | Red → Green → Refactor |
| AAA | Arrange, Act, Assert |
| Test doubles | stub, mock, fake, spy, dummy |
| Refactoring | change structure, not behaviour |
| Library vs framework | you call library; framework calls you |
| SCM | identification, control, status accounting, audit |
| Release strategies | rolling, blue-green, canary, feature flags |
| Scrum | PO, Scrum Master, Developers; 5 events; 3 artefacts |
| Semantic versioning | MAJOR.MINOR.PATCH |
| Cyclomatic complexity | decisions + 1 |
