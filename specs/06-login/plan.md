# Plan: Login and roles

- Spec: specs/06-login/spec.md

## 1. Approach
Use the login provider's Next.js server helper for sessions, so we never write password code. Keep the role decision in one small pure function that takes an email and the supervisor list, because that is the part worth testing. Every protected request checks the session and the role on the server; the buttons are only a convenience.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/roles.ts | new | pure: parse the supervisor list, role of an email, canApprove |
| lib/auth.ts | new | server-only: the session helper built from the two environment variables |
| middleware.ts | new | sends a signed-out visitor to /sign-in, except for /sign-in and /sign-up |
| db/schema.sql | changed | families gets approved_by and approved_at |
| lib/db.ts | changed | approve a family and read the review list |
| app/api/families/[cnic]/approve/route.ts | new | the approval action, with the role check on the server |
| app/sign-in/page.tsx, app/sign-up/page.tsx | new | the two forms |
| app/header.tsx | new | shows the signed-in email, the role and a Sign out button |
| app/page.tsx and the four data pages | changed | use the header |
| tests/06-login.test.ts | new | tests the pure role rules |

## 3. Data
```
families(..., status text, approved_by text null, approved_at timestamptz null)
```
No other table changes. Approval writes `status = 'eligible'`, `approved_by = supervisor email`, `approved_at = now()` and nothing else.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| parseSupervisors(value) | "a@x, b@x" | ["a@x", "b@x"] | A3 |
| roleFor(email, supervisors) | email and list | "supervisor" or "volunteer" | A3, A6 |
| canApprove(email, supervisors) | email and list | true or false | A4, A7 |
| getSession() | request cookies | user or null | A1, A2 |
| approveFamily(cnic, email, at) | cnic and supervisor email | the changed family | A4, A8 |

## 5. Screens
`/sign-up` and `/sign-in`: one email box, one password box, one button, and a link to the other. Every other page gets a header with the email, the role, and Sign out. The families page gets a Review list where a supervisor sees an Approve button and a volunteer sees only the list.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| A3-a a listed email is a supervisor | A3-a | tests/06-login.test.ts |
| A3-b any other email is a volunteer | A3-b | tests/06-login.test.ts |
| A3-c capitals and spaces in the list do not matter | A3 edge case | tests/06-login.test.ts |
| A3-d an empty list means volunteers only | A3 edge case | tests/06-login.test.ts |
| A4-a canApprove is true for a supervisor | A4-a | tests/06-login.test.ts |
| A4-b canApprove is false for a volunteer | A4-b | tests/06-login.test.ts |
| A1-a sign up then sign in works | A1-a | by hand |
| A1-b a wrong password shows a message | A1-b | by hand |
| A2-a a signed-out visitor is sent to sign-in | A2-a | by hand |
| A6-a the header shows the email and role | A6-a | by hand |
| A7-a a volunteer calling the action directly is refused | A7-a | by hand (curl with a volunteer cookie) |
| A8-a approval writes only the three fields | A8-a | by hand (SQL) |

## 7. Risks
- Hiding the button and calling it security. The route must check the session and the role itself.
- Trusting an email sent by the browser. The email must come from the session, never from the request body.
- The login provider rejects requests from an unknown origin. Add the live link as a trusted domain, or sign-in fails only in production.
- A cookie secret shorter than 32 characters breaks sessions. Generate it with `openssl rand -base64 32`.
- Middleware is not enough on its own for actions: check again inside the route.
