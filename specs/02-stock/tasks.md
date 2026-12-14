# Tasks: Stock

- Plan: specs/02-stock/plan.md

- [ ] 1 (R11 to R15): Write tests for every acceptance criterion | Files: tests/02-stock.test.ts | Done when: the tests run and fail with "Not built yet"
- [ ] 2 (R11, R12, R15): Build the stock and addStock | Files: lib/ration-desk.ts | Done when: tests R11-a and R12-a to R12-e pass
- [ ] 3 (R13): Build packageFor | Files: lib/ration-desk.ts | Done when: tests R13-a and R13-b pass
- [ ] 4 (R14): Build getLowStockItems | Files: lib/ration-desk.ts | Done when: tests R14-a to R14-c pass
- [ ] 5 (R12): Save and restore the stock | Files: lib/ration-desk.ts | Done when: a desk rebuilt from getData keeps its stock
- [ ] 6: Build the Stock screen | Files: app/stock/page.tsx, app/page.tsx, app/families/page.tsx | Done when: adding stock works by hand and the warning shows and hides after a refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
