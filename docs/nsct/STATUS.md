# NSCT practice MCQs: status

Last updated: 2026-12-08 (by Claude, while the owner was asleep).

## Scope agreed with the owner
- Write the MCQs for **Single / Bundle / Standard** first. **Premium is not started** until the owner says so.
- Prices, the Bundle of 5 price, Mock Pass sizing (it advertises 6 mocks; Standard builds 3) and free vs paid mocks are **deferred** until the MCQs are done.

## Per-course pattern (base pool)
- 30 MCQs per testable subtopic: 3 subtopic tests of 10 each. Files `docs/nsct/mcq/<COURSE>/base-st-NN-*.json`, `"slot": "subtopic"`.
- 150 MCQs per course: 3 course mocks of 50 each. Files `base-cm-NN.json`, `"slot": "mock"`.
- Standard also needs the `standard_full` pool: 15 MCQs per course (all 39 courses), which feed the 3 full NSCT mocks for each programme.
- `node nsct/build-practice-tests.js --subtopics` lists the 482 testable subtopics.

## Done
| Item | Where | State |
| --- | --- | --- |
| Practice-test engine + review fixes | PR #5 (`nsct-mock-engine`) | Waiting for merge approval |
| Domain-course seeding fix | PR #6 | Merged |
| PF: 11 subtopics x 30 + 150 mock = 480 MCQs | PR #7 (`nsct-mcq-pf`) | Waiting for merge approval |
| OOP: subtopics written so far (see below) | branch `nsct-mcq-oop` | In progress |

## In progress
- OOP: done Classes and objects, Constructors and destructors, Encapsulation and access modifiers. Left: Polymorphism and Virtual Functions, Static members, Overloading, Composition and aggregation, Inheritance, Abstract classes and interfaces, Templates and generics, Exception handling, then the 150-question mock pool.

## Left for Standard
1. Core courses: OOP (finish), DB, DS, IS, AI, CN, SE, OS, AOA. OS, CN, AOA, DS and DB have legacy bank questions (pool `base`) that already build some tests; new files are needed to fill each subtopic to 30 and each course to 150 mock questions.
2. The 29 domain courses, in this order: AI, CS, SE, DS, CY, BI, ISY, MG, IT, CE. These have notes only and no MCQs yet.
3. The `standard_full` pool: 15 per course.

Rough size: about 20,900 MCQs for Standard in total. About 810 are written so far.

## Left for Premium (not started, by the owner's choice)
- Pools `premium` (course mocks 4-10 and subtopic tests 4-10, all hard) and `premium_full` (full mocks 4-10).

## How to check and deploy
- `npm run import:mcq -- --check` validates every file, including duplicates within a package.
- The server imports the files and rebuilds the tests on start, so merging to `v8-test` deploys them.

## Judgement calls made
- The "options must be different" check is now case-sensitive, so string-output answers like `Hello` and `hello` can both be options.
- PR #5 review: legacy Single Course entitlements with no course still mean full access, so existing buyers are not locked out. The other review findings are fixed or answered on the PR.
- Merging into `v8-test` was blocked by the safety system while the owner slept, so the PRs are open and waiting for a one-tap approval in the project thread.
