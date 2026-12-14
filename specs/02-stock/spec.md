# Spec: Stock of the five items

- Feature: 02 Stock
- Status: Done

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
The desk keeps flour, rice, sugar, oil and daal. Volunteers add what arrives, and the desk warns before an item runs too low to give a family its package.

## 2. User stories
- As a volunteer, I want to add the stock that arrives, so that the desk knows what we have.
- As a volunteer, I want a warning before an item is too low, so that we can buy more before distribution day.
- As a supervisor, I want the desk to know the package each family size gets, so that everyone gets the same amount.

## 3. Rules
- R11: The stock has 5 items: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). Every item starts at 0.
- R12: A volunteer adds stock when it arrives. The quantity must be a whole number above 0, and the item must be one of the five.
- R13: Each family gets one of two packages:
  - Small, for 1 to 4 members: flour 10, rice 5, sugar 2, oil 2, daal 2.
  - Large, for 5 or more members: flour 20, rice 10, sugar 4, oil 4, daal 4.
- R14: An item is "running low" when there is less stock than one Small package needs. The desk shows a warning that names every item running low.
- R15: Stock never goes below 0.

## 4. Acceptance criteria
- R11-a: Given a new desk, when we read the stock, then flour, rice, sugar, oil and daal are all 0.
- R12-a: Given a new desk, when we add 50 rice, then the result is ok and rice is 50.
- R12-b: Given a new desk, when we add 0 of any item, then it is refused and the stock stays the same.
- R12-c: Given a new desk, when we add -5 of any item, then it is refused and the stock stays the same.
- R12-d: Given a new desk, when we add 2.5 of any item, then it is refused and the stock stays the same.
- R12-e: Given a new desk, when we add 10 of an item called "salt", then it is refused and the stock stays the same.
- R13-a: Given a family of 4 members, when we ask for its package, then it is Small: 10, 5, 2, 2, 2.
- R13-b: Given a family of 5 members, when we ask for its package, then it is Large: 20, 10, 4, 4, 4.
- R14-a: Given a new desk (everything 0), when we ask for low stock, then all five items are named.
- R14-b: Given exactly one Small package of every item, when we ask for low stock, then no item is named.
- R14-c: Given one Small package of every item, when the rice drops to 4, then rice alone is named.
- R15-a: Given a desk with 0 flour, when a negative add is refused, then flour is still 0 and never below it.

## 5. Edge cases
- An item name in a different case ("Rice") is not one of the five, so it is refused.
- Adding a huge quantity is allowed: the brief sets no maximum.
- An empty item name is refused like any unknown item.
- Exactly at the Small amount is not low, because the desk can still serve one small family.
- Stock saved with getData brings the same amounts back after a refresh.

## 6. Not included
- Removing stock by hand, or correcting a wrong entry (the client said no correction in this version).
- Buying or ordering stock.
- Different packages from the client.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| At what quantity is an item "running low", and is exactly that quantity still a warning? | Less than one Small package (flour 10, rice 5, sugar 2, oil 2, daal 2). Exactly that amount is not a warning. |
| Can a wrong stock entry be corrected, and by whom? | No. Stock cannot be corrected in this version; the volunteer adds the right amount again. |

## 8. Change log
- v1 (2026-12-12): first version
