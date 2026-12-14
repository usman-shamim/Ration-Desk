# Spec: Distribution day

- Feature: 03 Distribution
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
On distribution day a volunteer types a family's CNIC and gives out its monthly package. The desk must refuse anyone who is not allowed a ration, so no family collects twice and stock does not go negative.

## 2. User stories
- As a volunteer, I want to give a family its ration with one CNIC, so that the queue moves quickly.
- As a volunteer, I want a slip number for every ration, so that the family can be checked at the gate.
- As a supervisor, I want the desk to refuse ineligible and repeat families, so that stock is not wasted.

## 3. Rules
- R16: Only an eligible family gets ration. A "review" family and a "not eligible" family are refused, each with a clear message.
- R17: A CNIC that is not registered is refused.
- R18: A family gets ration only once in a calendar month. A ration on 31 December does not block 1 January.
- R19: The family gets the package for its size (Small for 1 to 4 members, Large for 5 or more). If any item is short, the ration is refused and nothing changes.
- R20: Giving a ration reduces the stock by the package amounts.
- R21: Every ration gets a slip number. Slip numbers count up from 1, and a refused attempt does not use one.

## 4. Acceptance criteria
- R16-a: Given an eligible family and enough stock, when the volunteer gives ration, then the result is ok.
- R16-b: Given a "review" family, when ration is asked for, then it is refused with a clear message and the stock does not change.
- R16-c: Given a "not eligible" family, when ration is asked for, then it is refused with a clear message.
- R17-a: Given a CNIC that was never registered, when ration is asked for, then it is refused and nothing changes.
- R17-b: Given an unregistered CNIC and an empty stock, when ration is asked for, then the message is the CNIC one, not the stock one.
- R18-a: Given a family was served in 2026-12, when ration is asked for again in 2026-12, then it is refused.
- R18-b: Given a family was served on 2026-12-31, when ration is asked for on 2027-01-01, then it is accepted.
- R19-a: Given a family of 4, when it gets ration, then the package is flour 10, rice 5, sugar 2, oil 2, daal 2.
- R19-b: Given a family of 5, when it gets ration, then the package is flour 20, rice 10, sugar 4, oil 4, daal 4.
- R19-c: Given every item is enough except rice (one short), when ration is asked for, then it is refused and no item is reduced.
- R20-a: Given 100 of every item, when a family of 4 gets ration, then the stock becomes 90, 95, 98, 98, 98.
- R21-a: Given two different families get ration in the same month, then their slips are "1" and "2".
- R21-b: Given a refused attempt, when the next family gets ration, then its slip is "1", because the refusal used no number.

## 5. Edge cases
- A date that is not YYYY-MM-DD is refused, so the month can be read safely.
- Exactly enough stock is accepted and leaves that item at 0, which then shows as running low.
- A CNIC typed without dashes still finds the family, because every CNIC is saved in one shape.
- A refusal must leave stock, slip numbers and saved rations exactly as they were.
- The slip number continues correctly after a page refresh, because it is saved with the rest of the data.

## 6. Not included
- Printing the slip.
- Cancelling a ration after it is given.
- Giving a different package than the two the client described.
- Choosing which check to report when the client has not said (see section 7).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Does "once a month" mean a calendar month? | Assumed: yes, a calendar month; 31 December then 1 January is allowed. |
| What does a slip number look like, and does a refused try use one? | Assumed: 1, 2, 3… and a refused try uses no number. |
| Which message comes first when more than one check fails? | Assumed order: not registered, then not eligible, then already served, then not enough stock. |

## 8. Change log
- v1 (2026-12-12): first version
