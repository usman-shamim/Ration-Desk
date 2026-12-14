# Spec: Login and roles (Level 3, optional)

- Feature: 06 Login
- Status: Draft

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
The desk's data is public on a live link, and any volunteer can currently do anything. Only signed-in people may use the app, and only a supervisor may approve a "review" family or any other action the client marks as supervisor-only.

## 2. User stories
- As a volunteer, I want to sign in with my email and password, so that only the desk can use the app.
- As a supervisor, I want to approve a "review" family, so that a difficult case can get ration.
- As a supervisor, I want the app to record who approved a family, so that every decision can be traced.
- As the desk, I want a volunteer to be refused even if they bypass the screen, so that hiding a button is not the only protection.

## 3. Rules
- A1: A person signs up and signs in with an email and a password, and can sign out.
- A2: Every page except sign-up and sign-in needs a signed-in user; anyone else is sent to sign-in.
- A3: There are two roles: a supervisor, whose email is listed in the supervisor list, and a volunteer, which is everyone else.
- A4: Only a supervisor can approve a "review" family; the approval makes the family eligible and records who approved it and when.
- A5: Only a supervisor can do any action the client later marks as supervisor-only.
- A6: The page shows who is signed in and whether they are a supervisor or a volunteer.
- A7: The refusal is made on the server. A volunteer who calls the approval action directly is refused, even though the button is hidden.
- A8: A family's approval keeps the supervisor's email and the date, and nothing else about the family changes.

## 4. Acceptance criteria
- A1-a: Given a new email and a password, when the person signs up, then they can sign in and reach the families page.
- A1-b: Given a wrong password, when the person signs in, then they stay on the sign-in page with a clear message.
- A1-c: Given a signed-in person, when they sign out, then the families page sends them back to sign-in.
- A2-a: Given nobody is signed in, when `/families` is opened, then the sign-in page is shown instead.
- A2-b: Given nobody is signed in, when `/sign-in` or `/sign-up` is opened, then the page is shown.
- A3-a: Given `supervisor@desk.test` is in the supervisor list, when their role is read, then it is supervisor.
- A3-b: Given any other email, when its role is read, then it is volunteer.
- A4-a: Given a signed-in supervisor and a "review" family, when they approve it, then the family becomes eligible and its approval fields are filled.
- A4-b: Given a signed-in volunteer, when they approve a "review" family, then the server refuses and the family stays "review".
- A5-a: Given the client names a supervisor-only action in a change card, when a volunteer tries it, then the server refuses it.
- A6-a: Given a signed-in supervisor, when any page loads, then the header shows their email and the word supervisor.
- A7-a: Given a volunteer's session, when the approval request is sent without using the button, then it is refused with no change.
- A8-a: Given a family approved by a supervisor, then the saved row keeps that email and the date, and every other field is exactly as before.

## 5. Edge cases
- An email with different capital letters must match the supervisor list the same way.
- A person listed twice in the supervisor list still counts once.
- An empty supervisor list means everyone is a volunteer, never everyone a supervisor.
- Approving an already eligible family changes nothing and says so.
- A signed-out person cannot reach an API action either, not just the pages.
- The approval must survive a refresh, because it changes the saved family.

## 6. Not included
- Passwords or sessions handled by our own code; the login library does that.
- A screen for managing supervisor emails; they live in the environment.
- Two supervisors at the same desk approving the same family at the same moment, beyond "the second one changes nothing".
- Any change to rules R1 to R26 or to the database tables beyond the approval fields.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Which action does the client want kept for a supervisor? | (to ask — it is named in a change card; A5 stays a placeholder until then) |
| Should a volunteer see the "review" list at all? | Assumed: yes, they can see it, but only a supervisor can approve. |

## 8. Change log
- v1 (2026-12-14): first version
