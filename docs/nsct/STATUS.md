# NSCT practice MCQs: status (2026-12-09)

## Done (all merged into v8-test)
- Engine: pools, builder, access rules, domain tests (PRs 5, 19).
- Core courses (10): PF, OOP, DB, DS, IS, AI, CN, SE, OS, AOA. Per subtopic 30 MCQs (3 tests of 10), 3 course mocks of 50, plus 15 standard_full each (PR 30).
- Domain courses (29, 10 programmes): 10 MCQs per subtopic (one test per subtopic), 15 mock-slot MCQs per course for one combined domain test per programme (NSCT-DT-<PROG>), and 15 standard_full per course (PRs 20-29).
- Fresh-DB build: 30 course mocks, 724 subtopic tests, 10 domain tests, 30 Standard full mocks, 0 gaps. About 8,750 MCQs.

## Left
1. Quality pass on domain wrong-option explanations: many short ones were auto-lengthened and read formulaically (e.g. DBA, SNA, DVIZ, BDA, SSDD, DFOR, CARCH, PDC, MG, CE, ANN, NLP).
2. Check domain questions against the HEC outline text (nsct-hec/HEC_NSCT_2027_course_outlines.txt); they were written from study guides and general knowledge.
3. Hand-verify numeric answers; none were machine-checked.
4. Premium pool (10 full mocks, 10 course tests, 10 subtopic tests, all hard): NOT started, waiting for the user.
5. Prices, Bundle-of-5 price and Mock Pass sizing: decided later by the user.
6. Production: run "Re-run content import" in admin (or restart) after deploy so new tests appear.
