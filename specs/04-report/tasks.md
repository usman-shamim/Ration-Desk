# Tasks: Monthly report

- Plan: specs/04-report/plan.md

- [ ] 1 (R22 to R26): Write tests for every acceptance criterion | Files: tests/04-report.test.ts | Done when: the tests run and fail with "Not built yet"
- [ ] 2 (R22, R23): Build the count of families served per area | Files: lib/ration-desk.ts | Done when: tests R22-a to R23-b pass
- [ ] 3 (R24): Build the stock used per item | Files: lib/ration-desk.ts | Done when: tests R24-a and R24-b pass
- [ ] 4 (R25): Build the list of eligible families not served | Files: lib/ration-desk.ts | Done when: tests R25-a to R25-d pass
- [ ] 5 (R26): Build the CSV text | Files: lib/ration-desk.ts | Done when: test R26-a passes
- [ ] 6: Build the Report screen with the month picker and the download | Files: app/report/page.tsx and the menus | Done when: the numbers show by hand and the CSV opens in a spreadsheet
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
