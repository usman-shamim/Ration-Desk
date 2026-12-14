# Plan: Monthly report

- Spec: specs/04-report/spec.md

## 1. Approach
`getMonthlyReport(month)` walks the saved rations for that month and builds the four answers from them. Nothing else is stored. The CSV is made by one small function from the same report object, so the file and the screen can never disagree.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | getMonthlyReport, monthlyReportCsv |
| tests/04-report.test.ts | new | one test for every criterion R22-a to R26-a |
| app/report/page.tsx | new | the report screen and the Download CSV button |
| app/page.tsx, app/families/page.tsx, app/stock/page.tsx, app/distribute/page.tsx | changed | menu gets a Report link |

## 3. Data
No new saved data. The report is read from `families` and `rations`:
```
{ month: "2026-12",
  familiesServed: 2,
  byArea: { "Naya Nazimabad": 0, Orangi: 1, Korangi: 0, Lyari: 0, Malir: 1 },
  stockUsed: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
  notServed: ["42101-5555555-5"] }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | "2026-12" | MonthlyReport | R22 to R25 |
| monthlyReportCsv(month, report) | month and a report | CSV text | R26 |

## 5. Screens
One page at `/report`. A month picker (this month by default), the number of families served, a table of the five areas, a table of the five items used, the list of eligible families not served (name and masked CNIC), and a Download CSV button.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a two families served in December | R22-a | tests/04-report.test.ts |
| R22-b a month with no rations is 0 | R22-b | tests/04-report.test.ts |
| R23-a counts per area are correct | R23-a | tests/04-report.test.ts |
| R23-b all five areas appear with 0 | R23-b | tests/04-report.test.ts |
| R24-a stock used adds up | R24-a | tests/04-report.test.ts |
| R24-b all items are 0 | R24-b | tests/04-report.test.ts |
| R25-a an unserved eligible family is listed | R25-a | tests/04-report.test.ts |
| R25-b a served family is not listed | R25-b | tests/04-report.test.ts |
| R25-c review and not-eligible are never listed | R25-c | tests/04-report.test.ts |
| R25-d last month's ration does not count | R25-d | tests/04-report.test.ts |
| R26-a the CSV has the four sections | R26-a | tests/04-report.test.ts |

## 7. Risks
- Counting a family that got ration in another month: filter the rations by month first.
- A CSV that Excel splits wrongly: quote any value with a comma and mask the CNIC.
- The month picker and the report disagreeing: pass the picked month straight through, never "today".
