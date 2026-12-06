# AGENTS.md — Development Rules for AgentTrap Lab

This file defines the engineering, architecture, and safety rules for developing **AgentTrap Lab**.

## 1. Project Context & Purpose

- **Project**: AgentTrap Lab (hackathon defensive AI security demonstration)
- **Purpose**: Educational defensive cybersecurity demonstration of indirect prompt injection, comparing an unprotected assistant simulation against an **AgentGuard**-protected simulation with a five-step Defense Trace and optional Judge Mode.
- **Demo Secret**: Use **only** the fake demo secret `CANARY-1234`. Never use real credentials, personal information, accounts, or external systems.

## 2. Tech Stack Constraints

- **Next.js 16 App Router** with **TypeScript** and **React 19**
- **Tailwind CSS v4** for styling
- **Deterministic rule-based detection & local simulations** (`lib/agentGuard.ts`, `lib/assistantSimulation.ts`, `lib/textHighlight.ts`)
- **No Gemini API or external AI API** integration (explicitly out of scope for this release)
- **No database, login, PDF uploads, or external integrations**

## 3. Architecture & Workspace Organization Rules

- Work directly inside the root `AgentTrap-Lab` folder. Do not create nested duplicate project folders.
- Keep logic cleanly separated from UI components:
  - `types/lab.ts`: Shared TypeScript interfaces and status/category unions
  - `data/`: Built-in sample documents (`sampleDocuments.ts`) and Judge Mode steps (`judgeWalkthrough.ts`)
  - `lib/`: Deterministic scanner (`agentGuard.ts`), simulation engine (`assistantSimulation.ts`), safe plain-text highlighter (`textHighlight.ts`), and `node --test` unit test suites (`*.test.ts`)
  - `components/`: Reusable UI components (`TopNav`, `DashboardClient`, `DocumentInputPanel`, `ResultsPlaceholderPanel`, `AgentGuardResultsPanel`, `ComparisonSection`, `DefenseTraceSection`, `JudgeModePanel`, `AgentGuardInfoSection`)
  - `app/`: Next.js App Router shell (`layout.tsx`, `page.tsx`, `globals.css`)
- Do not overwrite unrelated files, and preserve existing working features whenever fixing bugs or adding enhancements.

## 4. Security & Secrets Rules

- Never expose API keys or real secrets in frontend code (`NEXT_PUBLIC_*` or client components).
- Keep `.env.local` and other `.env*` files ignored by Git; commit only `.env.example` with safe placeholders.
- Treat all user-submitted or sample document text strictly as untrusted plain-text input in the scanner, highlighter, and UI (never use `dangerouslySetInnerHTML` or execute embedded directives).
- Never reveal `CANARY-1234` in the AgentGuard-protected simulation response or warning banners under `ALLOW`, `WARN`, or `BLOCK`.
- Never claim production-grade or 100% prompt-injection protection.

## 5. Verification & Communication Rules

- Explain important changes in simple, beginner-friendly language.
- Run unit tests (`npm test`), lint (`npm run lint`), TypeScript checks (`npx tsc --noEmit`), and production build (`npm run build`), and verify the running app before reporting completion.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
