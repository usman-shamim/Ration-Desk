# Tasks: Login and roles

- Plan: specs/06-login/plan.md

- [ ] 1 (A3, A4): Write tests for the role rules | Files: tests/06-login.test.ts | Done when: the tests run and fail before the functions exist
- [ ] 2 (A3, A4): Build the role rules | Files: lib/roles.ts | Done when: task 1 tests pass
- [ ] 3 (A8): Add the approval fields to the schema | Files: db/schema.sql | Done when: the schema runs again without deleting data and the two columns exist
- [ ] 4 (A1): Build the sign-up and sign-in pages | Files: app/sign-up/page.tsx, app/sign-in/page.tsx, lib/auth.ts | Done when: a new email can sign up, sign in, and sign out
- [ ] 5 (A2): Block every other page when signed out | Files: middleware.ts | Done when: opening /families signed out shows sign-in
- [ ] 6 (A6): Show who is signed in | Files: app/header.tsx, app/page.tsx and the four data pages | Done when: every page shows the email and the role
- [ ] 7 (A4, A7, A8): Build the approval action with the server check | Files: app/api/families/[cnic]/approve/route.ts, lib/db.ts | Done when: a supervisor approves and a volunteer is refused by curl
- [ ] 8 (A4): Build the Review list on the families page | Files: app/families/page.tsx | Done when: a supervisor sees Approve and a volunteer does not
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green, and the live link works after adding it as a trusted domain
