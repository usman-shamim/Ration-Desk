# Spec: Monthly report

- Feature: 04 Report
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
At the end of the month the supervisor needs to know how many families were helped, where they live, how much stock went out, and which eligible families are still waiting. The report answers those four questions and can be downloaded for the office.

## 2. User stories
- As a supervisor, I want to see how many families got ration in a month, so that I can report to the welfare office.
- As a supervisor, I want the numbers per area, so that I can see which area needs more stock.
- As a supervisor, I want to know how much of each item was used, so that I can order the right amounts.
- As a volunteer, I want the list of eligible families who were not served, so that I can visit them.
- As a supervisor, I want to download the report as a CSV file, so that I can open it in Excel.

## 3. Rules
- R22: The report says how many families got ration in a month.
- R23: The report says how many families got ration in each area, and shows all five areas even when the number is 0.
- R24: The report says how much of each of the five items was used in that month.
- R25: The report lists the eligible families that did not get ration in that month, in the order they were registered.
- R26: The report can be downloaded as a CSV file that opens in Excel with the same numbers.

## 4. Acceptance criteria
- R22-a: Given two families got ration in 2026-12, when the report for 2026-12 is read, then familiesServed is 2.
- R22-b: Given no ration in 2026-11, when the report for 2026-11 is read, then familiesServed is 0.
- R23-a: Given one ration in Orangi and one in Malir in 2026-12, when the report is read, then Orangi is 1, Malir is 1, and the other three areas are 0.
- R23-b: Given no ration at all, when the report is read, then all five areas are present with 0.
- R24-a: Given two small packages were given in 2026-12, when the report is read, then stockUsed is flour 20, rice 10, sugar 4, oil 4, daal 4.
- R24-b: Given no ration at all, when the report is read, then every item is 0.
- R25-a: Given an eligible family did not get ration in 2026-12, when the report is read, then its CNIC is in notServed.
- R25-b: Given an eligible family did get ration in 2026-12, then its CNIC is not in notServed.
- R25-c: Given a review family and a not-eligible family, then neither is in notServed.
- R25-d: Given a ration in 2026-11 only, when the report for 2026-12 is read, then that family is in notServed and familiesServed is 0.
- R26-a: Given a report, when it is turned into a CSV, then the file starts with a month line, then the area lines, then the item lines, then the CNIC lines.

## 5. Edge cases
- A month with no rations still shows all five areas and all five items as 0.
- A CNIC is shown masked in the CSV too, so a downloaded file never carries a full CNIC.
- A name or value containing a comma is wrapped in quotes, so the columns stay correct in Excel.
- A family that got ration last month and this month counts once in this month's numbers.
- The month is always read as YYYY-MM, so 2026-1 and 2026-01 are not mixed up.

## 6. Not included
- Charts or graphs.
- Comparing two months side by side.
- Sending the report by email or WhatsApp.
- Showing who gave each ration.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Which families count as "not served" in a month? | Assumed: every eligible family with no ration in that month, whatever its registration date. |
| What should the CSV contain? | Assumed: month, families served, counts per area, used per item, and the CNICs not served. |
| Must the CSV mask the CNIC? | Assumed: yes, R9 applies to every screen and every file. |

## 8. Change log
- v1 (2026-12-12): first version
