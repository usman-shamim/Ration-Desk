# AGENTS.md: rules for AI in this project

## 1. About the project
A web app for a welfare desk in Karachi. Volunteers register families and give free monthly ration. A supervisor checks the difficult ("review") cases.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` holds pages only. `lib/` holds business rules only. `tests/` holds the automated tests. `specs/` holds spec, plan and tasks for each feature.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Read the feature's spec.md, plan.md and tasks.md before writing anything.
- Do one task at a time, then stop and say how to check it.
- Write the tests before the code, and run them to see them fail first.
- Never write feature code before its spec, plan and tasks are committed.
- Tick a task in tasks.md only when its "Done when" check passes.

## 5. Code rules
- Business rules go in `lib/` only. Pages in `app/` call them and never hold rules themselves.
- Keep every name, input and output in `lib/ration-desk.ts` exactly as it is.
- Small functions with clear names. One job each. No clever shortcuts.
- Every action returns a result. `lib/` never shows anything on the screen.
- No new library without asking.

## 6. Testing rules
- Every acceptance criterion in the spec has one test, named with its ID, like "R8-a: ...".
- Test the limits: exactly at, just below and just above.
- Never delete a test, never add `.skip` or `.only`, never change an expected answer to make a test pass.
- A new test must fail before the code exists. A test that passes straight away checks nothing.
- Keep `tests/setup.test.ts` as it is.

## 7. Git rules
- Never commit to main. One branch per feature, like `feature/01-families`.
- Commit after every task, with a short message that names the task.
- Everything reaches main through a pull request, and the checks must be green first.
- Never force push and never rewrite history.
- Run `npm test` and `npm run build` before pushing.

## 8. Safety and data
- Made-up names, CNICs and phone numbers only. Never a real person's details.
- Never show a full CNIC on the screen. Show it masked.
- Never commit `.env.local` or any secret.
- Ask before installing a package, deleting a file, or running a command you do not understand.

## 9. A task is done when
- `npm test` and `npm run build` both pass.
- The task is ticked in tasks.md and committed.
- spec.md, plan.md and the code still agree.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
