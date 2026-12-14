# Plan: Stock

- Spec: specs/02-stock/spec.md

## 1. Approach
Stock lives inside the desk, next to the families, so `getData()` saves both and `createRationDesk(saved)` restores both. `addStock` checks the item and the quantity before touching the stock, so a refusal changes nothing. The page shows the five amounts, the warning, and the two packages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | addStock, getStock, getLowStockItems, packageFor, stock inside getData |
| tests/02-stock.test.ts | new | one test for every criterion R11-a to R15-a |
| app/stock/page.tsx | new | the Stock screen: add form, table, warning, packages |
| app/page.tsx, app/families/page.tsx | changed | menu gets a Stock link |

## 3. Data
```
{ families: [ ... ],
  stock: { flour: 0, rice: 50, sugar: 0, oil: 0, daal: 0 } }
```
Saved in localStorage with the families under the key `ration-desk`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| addStock(item, quantity) | "rice", 50 | { ok: true } or { ok: false, error } | R12, R15 |
| getStock() | none | { flour, rice, sugar, oil, daal } | R11 |
| getLowStockItems() | none | items below one Small package | R14 |
| packageFor(members) | 4 | { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } | R13 |

## 5. Screens
One page at `/stock`. A form: item (list of the five) and quantity, and an Add stock button. A table with each item, its amount and its unit. A warning line naming every low item. A small table of the two packages so the volunteer can see what a family will get.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a stock starts at 0 | R11-a | tests/02-stock.test.ts |
| R12-a 50 rice is added | R12-a | tests/02-stock.test.ts |
| R12-b quantity 0 is refused | R12-b | tests/02-stock.test.ts |
| R12-c quantity -5 is refused | R12-c | tests/02-stock.test.ts |
| R12-d quantity 2.5 is refused | R12-d | tests/02-stock.test.ts |
| R12-e unknown item is refused | R12-e | tests/02-stock.test.ts |
| R13-a a family of 4 gets Small | R13-a | tests/02-stock.test.ts |
| R13-b a family of 5 gets Large | R13-b | tests/02-stock.test.ts |
| R14-a an empty stock is all low | R14-a | tests/02-stock.test.ts |
| R14-b exactly one Small package is not low | R14-b | tests/02-stock.test.ts |
| R14-c one item below the amount is low | R14-c | tests/02-stock.test.ts |
| R15-a a refused add leaves stock unchanged | R15-a | tests/02-stock.test.ts |

## 7. Risks
- Saving stock without the families: always save the whole `getData()`, never a single field.
- The low-stock rule hidden inside the page instead of `getLowStockItems()`: keep it in lib/ so the tests can see it.
