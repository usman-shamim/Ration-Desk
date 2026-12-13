# Spec: Register families and decide who is eligible

- Feature: 01 Families
- Status: Checked

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Volunteers at the welfare desk register each family once, so the same family cannot collect ration twice. The system decides from the family's income whether it is eligible, needs a supervisor's review, or is not eligible.

## 2. User stories
- As a volunteer, I want to register a family, so that the desk knows who needs ration.
- As a volunteer, I want to see at once whether the family is eligible, so that I do not promise ration to the wrong family.
- As a supervisor, I want every family's status to follow the income rule, so that the decision is the same for everyone.

## 3. Rules
- R1: A family is saved only with the name of its head.
- R2: The CNIC must look like 42101-1234567-1: 5 digits, a dash, 7 digits, a dash, 1 digit.
- R3: The phone must be 11 digits and start with 03.
- R4: The area must be one of Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: The monthly income of the whole family is a whole number of rupees.
- R7: The same CNIC cannot be registered twice.
- R8: The status comes from income per person (income divided by members): up to Rs 8,000 is eligible, more than Rs 8,000 and up to Rs 12,000 is review, more than Rs 12,000 is not eligible.
- R9: The full CNIC is never shown. It is shown masked, like 42101-*******-1.
- R10: If anything is wrong, nothing is saved and the volunteer sees a clear message.

## 4. Acceptance criteria
- R1-a: Given a new desk, when we register a family with an empty name, then it is refused and nothing is saved.
- R1-b: Given a new desk, when the name is only spaces ("   "), then it is refused and nothing is saved.
- R1-c: Given a new desk, when the name is "  Rashid Ali  ", then it is saved as "Rashid Ali".
- R2-a: Given a new desk, when the CNIC is 42101-1234567, then it is refused.
- R2-b: Given a new desk, when the CNIC is 42101-1234567-11, then it is refused.
- R2-c: Given a new desk, when the CNIC is 4210112345671, then it is refused.
- R3-a: Given a new desk, when the phone has 10 digits (0300123456), then it is refused.
- R3-b: Given a new desk, when the phone is 04001234567, then it is refused.
- R3-c: Given a new desk, when the phone is 03001234567, then it is accepted.
- R4-a: Given a new desk, when the area is "Gulshan", then it is refused.
- R5-a: Given a new desk, when members is 0, then it is refused.
- R5-b: Given a new desk, when members is 21, then it is refused.
- R5-c: Given a new desk, when members is 2.5, then it is refused.
- R5-d: Given a new desk, when members is 1, then it is accepted.
- R5-e: Given a new desk, when members is 20, then it is accepted.
- R6-a: Given a new desk, when income is 20000.5, then it is refused.
- R6-b: Given a new desk, when income is 0, then it is accepted and the status is eligible.
- R7-a: Given 42101-1234567-1 is registered, when the same CNIC is registered again, then it is refused and the family count stays 1.
- R8-a: Given income 40,000 and 5 members (exactly 8,000 per person), then the status is eligible.
- R8-b: Given income 40,005 and 5 members (8,001 per person), then the status is review.
- R8-c: Given income 60,000 and 5 members (exactly 12,000 per person), then the status is review.
- R8-d: Given income 60,005 and 5 members (12,001 per person), then the status is not_eligible.
- R9-a: Given the CNIC 42101-1234567-1, when it is shown, then it reads 42101-*******-1.
- R10-a: Given a family with a bad phone, when it is refused, then that CNIC is still not registered.

## 5. Edge cases
- A CNIC typed without dashes (4210112345671) is refused: it does not look like the required shape.
- Numbers with a decimal part (2.5 members, 20000.5 rupees) are refused, never rounded.
- The same CNIC is judged on the exact text, because R2 already forces one shape.
- A name made only of spaces is treated as empty.
- Income 0 is allowed: the family is eligible.

## 6. Not included
- Editing or deleting a family.
- Approving a "review" family (a supervisor does this later, if the client asks).
- Seeing which volunteer registered a family.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Is a CNIC typed without dashes refused, or cleaned up first? | (to ask) |
| What happens to a "review" family in this version? | (to ask) |

## 8. Change log
- v1 (2026-12-12): first version
