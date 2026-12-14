# Spec: A real database (Level 2, optional)

- Feature: 05 Database
- Status: Draft

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Today the data lives in one browser, so a second laptop at the desk sees nothing and clearing the browser loses the month. The desk needs one shared store so volunteers on two devices see the same families, stock and rations.

## 2. User stories
- As a volunteer on one laptop, I want the family I registered to appear on the second laptop, so that the queue can be split.
- As a supervisor, I want the month's data to survive a cleared browser, so that the report is never lost.
- As the developer, I want the business rules to stay testable without a database, so that the tests stay fast and the hidden tests still pass.

## 3. Rules
- D1: Families, stock, rations and the last slip number are kept in separate tables, not in one text field.
- D2: Every rule R1 to R26 stays exactly as it is, and no rule needs a database to be tested.
- D3: Database code runs on the server only. No page in the browser talks to the database directly.
- D4: If the database cannot be reached, the volunteer sees a clear message and nothing is changed.
- D5: Two devices that open the app see the same families, stock and rations after a refresh.
- D6: Clearing the browser's storage does not lose any data.
- D7: The SQL that creates the tables is kept in the repository and can be run again safely.
- D8: The project still builds and its tests still pass without a database connection.

## 4. Acceptance criteria
- D1-a: Given the schema was run, when we look at the database, then families, stock, rations and the slip counter each have their own table.
- D2-a: Given the 67 tests from Features 1 to 4, when they are run with no database, then all of them pass unchanged.
- D3-a: Given the app is built and started with no database URL, then the build succeeds and only the data screens report a problem.
- D4-a: Given the database is unreachable, when a volunteer registers a family, then a clear message appears and no family is saved.
- D5-a: Given a family is registered on laptop A, when laptop B refreshes the family list, then the family appears there.
- D6-a: Given data was entered, when the browser storage is cleared and the page reloaded, then the families, stock and rations are still there.
- D7-a: Given the schema has already been run, when it is run a second time, then it finishes without an error and without deleting data.
- D8-a: Given the repository is built and tested on a machine with no database, then both are green.

## 5. Edge cases
- The free database sleeps after a few minutes; the first action after that is slower but must not fail.
- Two volunteers register the same CNIC at the same moment: only one is saved, the other is refused with the duplicate message.
- Two volunteers give ration at the same moment: stock must not go below 0 and two different slip numbers must be used.
- A slip number must continue after the app restarts, so it is stored, not counted from memory.
- Rows must be readable back into the same plain data the rules already use, so no rule changes.

## 6. Not included
- Logins and roles (that is Level 3).
- Moving the existing data from a browser into the database by a script.
- A migration tool, backups, or more than one welfare desk.
- Changing any client rule or screen behaviour.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Does anything change for the volunteers on the screen? | No. Same screens, same messages; only the store changes. |
| Is the free plan enough? | Assumed: yes, one small desk, made-up data only. |

## 8. Change log
- v1 (2026-12-14): first version
