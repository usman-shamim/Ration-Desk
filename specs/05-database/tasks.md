# Tasks: A real database

- Plan: specs/05-database/plan.md

- [x] 1 (D7): Write the schema | Files: db/schema.sql | Done when: running it twice on the Neon console works and creates the four tables
- [x] 2 (D2, D8): Write tests for the pure mapping | Files: tests/05-database.test.ts | Done when: the tests run and fail before the mapper exists
- [x] 3 (D2, D8): Build the row mapping | Files: lib/mappers.ts | Done when: task 2 tests pass and the 67 old tests still pass
- [x] 4 (D3, D4): Build the server-only data layer | Files: lib/db.ts | Done when: the connection is made per request and an unreachable database returns a clear error
- [x] 5 (D1, D5): Build the families and stock endpoints | Files: app/api/families/route.ts, app/api/stock/route.ts | Done when: a family and a stock addition are saved and read back with curl
- [x] 6 (R18, R21, D8): Build the distribution endpoint with one transaction | Files: app/api/distribute/route.ts | Done when: two rations in a row get different slips and stock never goes below 0
- [x] 7 (R22 to R25): Build the report endpoint | Files: app/api/report/route.ts | Done when: the report matches the one from Feature 4 for the same data
- [x] 8 (D5, D6): Move the four pages off localStorage | Files: app/families/page.tsx, app/stock/page.tsx, app/distribute/page.tsx, app/report/page.tsx | Done when: registering on one browser shows on a second browser after a refresh
- [x] 9 (D3, D8): Check the build without a database | Files: none | Done when: `npm run build` and `npm test` pass with no database URL
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
