# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

- [x] 1 (R16 to R21): Write tests for every acceptance criterion | Files: tests/03-distribution.test.ts | Done when: the tests run and fail with "Not built yet"
- [x] 2 (R16, R17): Build the checks for the family and its status | Files: lib/ration-desk.ts | Done when: tests R16-a to R17-b pass
- [x] 3 (R18): Build the once-a-month check | Files: lib/ration-desk.ts | Done when: tests R18-a and R18-b pass
- [x] 4 (R19): Build the package choice and the "all items enough" check | Files: lib/ration-desk.ts | Done when: tests R19-a to R19-c pass
- [x] 5 (R20, R21): Reduce the stock and give a slip number | Files: lib/ration-desk.ts | Done when: tests R20-a and R21-a to R21-b pass
- [x] 6: Save the rations and the slip count | Files: lib/ration-desk.ts | Done when: a desk rebuilt from getData keeps its rations and the next slip number
- [x] 7: Build the Distribution screen | Files: app/distribute/page.tsx, app/page.tsx, app/families/page.tsx, app/stock/page.tsx | Done when: a full ration works by hand, the slip shows, and a refusal changes nothing
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
