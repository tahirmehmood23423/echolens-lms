# NSCT practice MCQs

One folder per course code (`OS/`, `ML/`, ...), one or more JSON files per pool. The format and the checks are in `nsct/import-mcq.js`.

| Pool | Feeds | Per course |
| --- | --- | --- |
| `base` | 5 course mocks (50 MCQs) + 3 tests per subtopic (10 MCQs) | 250 with `"slot": "mock"` (mocks 4-5 use ids `cm2-...`, so mocks 1-3 keep their questions) + 30 per subtopic with `"slot": "subtopic"` |
| `standard_full` | Standard's 3 full NSCT mocks | 15 (some core courses use only 13 or 14, but write 15 so every rotation fits) |
| `practice` | 3 practice tests of 20 per subtopic | 60 per subtopic |
| `core_full` | Standard's 5 overall core mocks (50 MCQs, 5 from each core course) | 25 per core course |
| `premium` | Premium's course mocks 6-12 and subtopic tests 4-10 (hard only) | 350 mock + 70 per subtopic |
| `premium_full` | Premium's full NSCT mocks 4-10 (hard only) | 32 to 35 |

- `node nsct/build-practice-tests.js --subtopics` lists the subtopics that get their own tests.
- `npm run import:mcq -- --check` validates the files without touching the database.
- `npm run import:mcq` imports them and rebuilds the tests. The server also does this on every start.
- Every question needs four options, one answer, an explanation, and a `why` text for each option. Explaining why each wrong option is wrong is what students see after a test.

Core courses prepare in three levels: subtopic tests and practice tests (Level 1), course mocks (Level 2), overall core mocks (Level 3).
