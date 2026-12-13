# Plan: Families

- Spec: specs/01-families/spec.md

## 1. Approach
All checks live in `lib/ration-desk.ts` as pure functions that return a result. The Families page is a client page: it calls `createRationDesk()`, sends each form to `registerFamily()`, and saves `getData()` to localStorage after every change so data survives a refresh. Tests call the same functions, never the page.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | maskCnic, createRationDesk, registerFamily, getFamily, getData |
| tests/01-families.test.ts | new | one test for every criterion R1-a to R10-a |
| app/families/page.tsx | new | the Families screen: form, status, list, errors |
| app/page.tsx | changed | home page with a small menu |

## 3. Data
```
{ families: [ { name: "Rashid Ali", cnic: "42101-1234567-1", phone: "03001234567",
               area: "Orangi", members: 4, income: 20000, status: "eligible" } ] }
```
Saved in localStorage under the key `ration-desk`. Feature 2 and 3 add `stock`, `rations` and `slipCount` to this shape.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| maskCnic(cnic) | "42101-1234567-1" | "42101-*******-1" | R9 |
| createRationDesk(saved?) | saved data or nothing | a desk | R7, getData round trip |
| registerFamily(input) | FamilyInput | { ok, status } or { ok: false, error } | R1 to R8, R10 |
| getFamily(cnic) | cnic | Family or undefined | R7 |
| getData() | none | all saved data | saving to localStorage |

## 5. Screens
One page at `/families`. A form with name, CNIC, phone, area (list of the 5 areas), members and monthly income, and a Register button. Under it, the result of the last registration (a status or a clear error). Below that, a table of families: name, masked CNIC, area, members, status. A small menu links Home and Families.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a empty name is refused | R1-a | tests/01-families.test.ts |
| R1-b spaces-only name is refused | R1-b | tests/01-families.test.ts |
| R1-c name is trimmed | R1-c | tests/01-families.test.ts |
| R2-a CNIC without last digit is refused | R2-a | tests/01-families.test.ts |
| R2-b CNIC with extra digit is refused | R2-b | tests/01-families.test.ts |
| R2-c CNIC without dashes is refused | R2-c | tests/01-families.test.ts |
| R3-a 10-digit phone is refused | R3-a | tests/01-families.test.ts |
| R3-b phone not starting 03 is refused | R3-b | tests/01-families.test.ts |
| R3-c correct phone is accepted | R3-c | tests/01-families.test.ts |
| R4-a unknown area is refused | R4-a | tests/01-families.test.ts |
| R5-a 0 members is refused | R5-a | tests/01-families.test.ts |
| R5-b 21 members is refused | R5-b | tests/01-families.test.ts |
| R5-c 2.5 members is refused | R5-c | tests/01-families.test.ts |
| R5-d 1 member is accepted | R5-d | tests/01-families.test.ts |
| R5-e 20 members is accepted | R5-e | tests/01-families.test.ts |
| R6-a decimal income is refused | R6-a | tests/01-families.test.ts |
| R6-b income 0 is accepted and eligible | R6-b | tests/01-families.test.ts |
| R7-a same CNIC twice is refused | R7-a | tests/01-families.test.ts |
| R8-a exactly 8,000 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b 8,001 per person is review | R8-b | tests/01-families.test.ts |
| R8-c exactly 12,000 per person is review | R8-c | tests/01-families.test.ts |
| R8-d 12,001 per person is not eligible | R8-d | tests/01-families.test.ts |
| R9-a CNIC is masked | R9-a | tests/01-families.test.ts |
| R10-a refused family is not saved | R10-a | tests/01-families.test.ts |

## 7. Risks
- localStorage is read too early and breaks the page: read it inside useEffect on a client page.
- Saving the desk object instead of getData(): always save the plain data, then pass it back to createRationDesk.
