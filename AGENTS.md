# AGENTS.md — Development Rules for AgentTrap Lab

This file defines the engineering and safety rules for developing **AgentTrap Lab**.

## 1. Project Context & Purpose

- **Project**: AgentTrap Lab (6-hour hackathon project)
- **Purpose**: Educational defensive cybersecurity demonstration of indirect prompt injection, comparing an unprotected assistant simulation against an **AgentGuard**-protected simulation.
- **Demo Secret**: Use **only** the fake demo secret `CANARY-1234`. Never use real credentials, personal information, accounts, or external systems.

## 2. Tech Stack Constraints

- **Next.js App Router** with **TypeScript** and **React**
- **Tailwind CSS** for styling
- **Rule-based detection** for the MVP
- **No Gemini API** integration yet (explicitly deferred until requested)
- **No database, login, PDF uploads, or external integrations** in the MVP

## 3. Workspace & Code Organization Rules

- Work directly inside the root `AgentTrap-Lab` folder. Do not create nested duplicate project folders.
- Create complete, working files directly in the workspace.
- Keep code modular, typed, and easy to maintain (e.g., separate scanner logic, simulation logic, sample datasets, and UI components cleanly).
- Do not overwrite unrelated files.
- Preserve existing working features whenever fixing bugs or adding new functionality.

## 4. Security & Secrets Rules

- Never expose API keys or real secrets in frontend code (`NEXT_PUBLIC_*` or client components).
- Keep `.env.local` ignored by Git; commit only `.env.example` with safe placeholders.
- Treat all user-submitted or sample document text as untrusted input in the scanner and UI (never render raw HTML unsafely).

## 5. Verification & Communication Rules

- Explain important changes in simple, beginner-friendly language.
- Run lint, type/build checks (`npm run lint`, `npm run build`), and verify the running app before reporting completion.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
