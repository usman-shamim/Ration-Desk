# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

## 1. Approach
`distribute(cnic, date)` runs the checks in the agreed order and only changes the stock and the slip counter after every check passes. The ration is saved as a small record (slip, cnic, date, package) so the monthly report can count it later. The page only shows what the function returns.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | distribute, rations and slipCount inside getData |
| tests/03-distribution.test.ts | new | one test for every criterion R16-a to R21-b |
| app/distribute/page.tsx | new | the distribution screen and the slip |
| app/page.tsx, app/families/page.tsx, app/stock/page.tsx | changed | menu gets a Distribution link |

## 3. Data
```
{ families: [ ... ],
  stock: { flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 },
  rations: [ { slip: "1", cnic: "42101-1234567-1", date: "2026-12-14",
               package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } } ],
  slipCount: 1 }
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | "42101-1234567-1", "2026-12-14" | { ok, slip, package } or { ok: false, error } | R16 to R21 |

## 5. Screens
One page at `/distribute`. A CNIC box, a date box (today by default) and a Give ration button. On success: a slip with the slip number, family name, masked CNIC, area, date, package size and the five amounts. On refusal: the reason in simple words. The stock and the low-stock warning refresh after every ration.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a an eligible family gets ration | R16-a | tests/03-distribution.test.ts |
| R16-b a review family is refused | R16-b | tests/03-distribution.test.ts |
| R16-c a not-eligible family is refused | R16-c | tests/03-distribution.test.ts |
| R17-a an unregistered CNIC is refused | R17-a | tests/03-distribution.test.ts |
| R17-b the CNIC message comes before the stock message | R17-b | tests/03-distribution.test.ts |
| R18-a a second ration in the same month is refused | R18-a | tests/03-distribution.test.ts |
| R18-b 31 December then 1 January is allowed | R18-b | tests/03-distribution.test.ts |
| R19-a a family of 4 gets Small | R19-a | tests/03-distribution.test.ts |
| R19-b a family of 5 gets Large | R19-b | tests/03-distribution.test.ts |
| R19-c one item short refuses the whole ration | R19-c | tests/03-distribution.test.ts |
| R20-a stock drops by the package amounts | R20-a | tests/03-distribution.test.ts |
| R21-a two rations get slips 1 and 2 | R21-a | tests/03-distribution.test.ts |
| R21-b a refusal uses no slip number | R21-b | tests/03-distribution.test.ts |

## 7. Risks
- Reducing one item before noticing another is short: check every item first, then reduce.
- Slip numbers restarting after a refresh: keep `slipCount` inside the saved data and add to it.
- Month comparison splitting "2026-12-14" wrongly: compare only the first 7 characters.
