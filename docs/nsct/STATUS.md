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
| Practice-test engine + review fixes | PR #5 | Merged into v8-test |
| Domain-course seeding fix | PR #6 | Merged |
| PF: 11 subtopics x 30 + 150 mock = 480 MCQs | PR #7 | Merged into v8-test |
| OOP: 11 subtopics x 30 = 330 MCQs | PR #8 | Merged into v8-test |
| OOP: course-mock pool, 150 MCQs | PR #9 | Merged into v8-test |
| Robust MCQ seeding + admin MCQ/test counts | PR #8 | Merged into v8-test |
| Correct answers spread over A to D (importer shuffles options by question code) | PR #10 | Merged into v8-test |
| DB: 12 subtopics x 30 + 70 mock questions (with the 80 legacy ones, 3 mocks) | PR #11 | Merged into v8-test |
| DS: 12 subtopics x 30 + 70 mock questions (with the 80 legacy ones, 3 mocks) | PR #12 | Merged on completion |
| IS: 12 subtopics x 30 + 150 mock = 510 MCQs | PR #13 | Merged into v8-test |
| AI: 13 subtopics x 30 + 150 mock = 540 MCQs | PR #14 | Merged into v8-test |
| CN: 100 new MCQs on top of the 425 legacy ones (Wireless, TCP and UDP, Performance calculations, plus 10 for Physical and data link) | PR #15 | Merged into v8-test |
| SE: 13 subtopics x 30 + 150 mock = 540 MCQs. Also replaced placeholder wrong-option reasons in AI, SE, IS, CN with explanatory text | PR #16 | Merged into v8-test |
| OS: 90 new MCQs on top of the 428 legacy ones (Threads, Disk scheduling, Protection and virtual machines) | PR #17 | Merged into v8-test |
| AOA: 15 subtopics x 30 + 70 mock MCQs on top of the 80 legacy ones. All 10 core courses now build every course mock and subtopic test | PR #18 | Merged on completion |

## In progress
- Next: the 29 domain courses (AI first), then the standard_full pool. Run `node nsct/build-practice-tests.js --report` to see how many mock questions each still needs.

## Left for Standard
1. Core courses: all 10 are done.
2. The 29 domain courses, in this order: AI, CS, SE, DS, CY, BI, ISY, MG, IT, CE. These have notes only and no MCQs yet.
3. The `standard_full` pool: 15 per course.

Rough size: about 20,900 MCQs for Standard in total. About 4,120 are written so far (all 10 core courses are complete).

If MCQs do not show on the live site, open the admin dashboard: the Course Content card shows the MCQs and tests per course and the last import result. "Re-run content import" re-runs every seeder.

## Left for Premium (not started, by the owner's choice)
- Pools `premium` (course mocks 4-10 and subtopic tests 4-10, all hard) and `premium_full` (full mocks 4-10).

## How to check and deploy
- Authoring tip: write the correct answer first in the files; the importer shuffles options (and the why texts with them), so do not worry about answer positions.
- `npm run import:mcq -- --check` validates every file, including duplicates within a package.
- The server imports the files and rebuilds the tests on start, so merging to `v8-test` deploys them.

## Judgement calls made
- The "options must be different" check is now case-sensitive, so string-output answers like `Hello` and `hello` can both be options.
- PR #5 review: legacy Single Course entitlements with no course still mean full access, so existing buyers are not locked out. The other review findings are fixed or answered on the PR.
- The owner approved merging finished courses into `v8-test` as they complete (2026-12-08).
