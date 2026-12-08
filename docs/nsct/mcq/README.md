# NSCT practice MCQs

One folder per course code (`OS/`, `ML/`, ...), one or more JSON files per pool. The format and the checks are in `nsct/import-mcq.js`.

| Pool | Feeds | Per course |
| --- | --- | --- |
| `base` | 3 course mocks (50 MCQs) + 3 tests per subtopic (10 MCQs) | 150 with `"slot": "mock"` + 30 per subtopic with `"slot": "subtopic"` |
| `standard_full` | Standard's 3 full NSCT mocks | 15 (some core courses use only 13 or 14, but write 15 so every rotation fits) |
| `premium` | Premium's course mocks 4-10 and subtopic tests 4-10 (hard only) | 350 mock + 70 per subtopic |
| `premium_full` | Premium's full NSCT mocks 4-10 (hard only) | 32 to 35 |

- `node nsct/build-practice-tests.js --subtopics` lists the subtopics that get their own tests.
- `npm run import:mcq -- --check` validates the files without touching the database.
- `npm run import:mcq` imports them and rebuilds the tests. The server also does this on every start.
- Every question needs four options, one answer, an explanation, and a `why` text for each option. Explaining why each wrong option is wrong is what students see after a test.
