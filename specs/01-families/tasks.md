# Tasks: Families

- Plan: specs/01-families/plan.md

- [x] 1 (R1 to R10): Write tests for every acceptance criterion | Files: tests/01-families.test.ts | Done when: the tests run and fail with "Not built yet"
- [x] 2 (R1 to R7, R10): Build the checks and save the family | Files: lib/ration-desk.ts | Done when: the refusal and duplicate tests pass
- [x] 3 (R8): Build the income-per-person status | Files: lib/ration-desk.ts | Done when: tests R8-a to R8-d pass
- [x] 4 (R9): Build maskCnic | Files: lib/ration-desk.ts | Done when: test R9-a passes
- [x] 5 (R7): Build getData and createRationDesk(saved) | Files: lib/ration-desk.ts | Done when: a desk rebuilt from getData still has its families
- [x] 6: Build the Families screen and save to the browser | Files: app/families/page.tsx, app/page.tsx | Done when: registering works by hand and the list stays after refresh
- [x] 7 (R2, R7): Add the dashes to the CNIC automatically | Files: lib/ration-desk.ts, app/families/page.tsx, tests/01-families.test.ts | Done when: tests R2-c, R2-d and R7-b pass and the CNIC box shows the dashes while typing
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
