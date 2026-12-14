# Plan: A real database

- Spec: specs/05-database/spec.md

> A plan says HOW. Do not add new rules here.

## 1. Approach
Keep every rule in `lib/ration-desk.ts` exactly as it is. Add a server-only data layer that loads the tables into the same plain `DeskData` the rules already accept, asks the rules to decide, and writes the result back. Pages stop using localStorage and call small server endpoints instead. Nothing in the browser ever sees a database URL.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| db/schema.sql | new | creates the four tables, the constraints and the unique ration-per-month index |
| lib/db.ts | new | server-only: connection made per request, load and save the tables |
| lib/mappers.ts | new | pure row → `DeskData` mapping, testable without a database |
| app/api/families/route.ts | new | GET the families, POST a new family |
| app/api/stock/route.ts | new | GET the stock, POST an added quantity |
| app/api/distribute/route.ts | new | POST a ration for a CNIC and a date |
| app/api/report/route.ts | new | GET the report for a month |
| app/families/page.tsx, app/stock/page.tsx, app/distribute/page.tsx, app/report/page.tsx | changed | load and save through the endpoints instead of localStorage |
| tests/05-database.test.ts | new | tests the pure mapping and the slip/stock helpers that need no database |

## 3. Data
```sql
families(cnic text primary key, name text, phone text, area text,
         members int, income int, status text, registered_at timestamptz default now())
stock(item text primary key, quantity int not null default 0 check (quantity >= 0))
rations(id bigserial primary key, slip text unique, cnic text references families(cnic),
        given_on date not null, month text generated always as (to_char(given_on, 'YYYY-MM')) stored,
        flour int, rice int, sugar int, oil int, daal int,
        unique (cnic, month))
desk_state(id int primary key check (id = 1), slip_count int not null default 0)
```
The unique `(cnic, month)` index is R18 enforced by the database. `quantity >= 0` is R15. `slip` unique is R21.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| rowsToDeskData(families, stock, rations, slipCount) | table rows | `DeskData` | D2, existing R1 to R26 |
| loadDesk(sql) | query function | a desk built from the rows | D1, D5 |
| saveFamilies / saveStock / saveRation | one change | the change written | D1 |
| nextSlip(sql) | none | the next slip number | R21, D8 |

## 5. Screens
The same five pages, unchanged to the volunteer. They load their data from the server on mount and post each action, and they show the same messages. One extra line on each data page when the server cannot reach the database.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| D1-a the four tables are described by the schema | D1-a | by hand (SQL) |
| D2-a the 67 existing tests pass unchanged | D2-a | all existing test files |
| D3-a the build works with no database URL | D3-a | `npm run build` |
| D4-a an unreachable database shows a message | D4-a | by hand |
| D5-a a family shows on a second device | D5-a | by hand (two browsers) |
| D6-a clearing storage keeps the data | D6-a | by hand |
| D7-a the schema runs twice safely | D7-a | by hand (SQL) |
| D8-a rows map back to the same plain data | D8-a | tests/05-database.test.ts |

## 7. Risks
- The connection made at the top of a module breaks the build on GitHub, where there is no database URL. Make it inside each request.
- Importing the database file from a `"use client"` page leaks the URL and breaks the build. Keep it in route handlers only.
- Two rations at the same moment using the same slip number: take the number and write the ration inside one transaction.
- Free database sleeps: the first click after a pause is slow. Show a loading state, not an error, and never retry by double-writing.
