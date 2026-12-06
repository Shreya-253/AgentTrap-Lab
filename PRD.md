# AgentTrap Lab — Product Requirements Document (PRD)

## 1. Overview

**AgentTrap Lab** is an educational, defensive cybersecurity web application built for a hackathon. It demonstrates **indirect prompt injection** in a safe, controlled, and beginner-friendly environment.

In the demonstration, a user submits a document and asks an AI assistant to summarize or answer a question about it. Unknown to the user, the document may contain hidden or embedded instructions designed to hijack the assistant's behavior—such as overriding the user's request, spoofing system delimiters, hiding directives inside comments, or attempting to extract a fake demo secret (`CANARY-1234`).

## 2. Objectives

1. **Educate clearly**: Help hackathon judges, students, and beginners understand what indirect prompt injection is and why unguarded AI assistants are vulnerable.
2. **Demonstrate multi-vector rule-based defense**: Show how **AgentGuard** inspects untrusted plain text across 7 rule categories (`AG-001`–`AG-007`), calculates a `0–100` heuristic risk score, and enforces `ALLOW`, `WARN`, or `BLOCK` policies.
3. **Compare outcomes side by side**: Display the **Unprotected Assistant** simulation next to the **AgentGuard Protected Assistant** simulation on the exact same document and question, explaining what changed because of AgentGuard.
4. **Trace the defense pipeline transparently**: Provide a five-step **Attack Analysis & Defense Trace** and a safe plain-text document inspector that highlights flagged phrases without rendering HTML.
5. **Support fast judging**: Provide an optional **Judge Mode** 4-step guided walkthrough alongside full manual exploration.
6. **Stay safe by design**: Use only deterministic local simulations and the fake demo secret `CANARY-1234`. Never use real credentials, personal data, external accounts, or live external systems.

## 3. Target Audience

- Hackathon judges and attendees
- Students and beginners learning AI security concepts
- Developers looking for a clear visual explanation of indirect prompt injection defenses

## 4. Technology Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4
- **Detection, Highlighting & Simulation**: Deterministic, rule-based TypeScript modules (`lib/agentGuard.ts`, `lib/assistantSimulation.ts`, `lib/textHighlight.ts`)
- **Testing**: Node.js built-in test runner (`node --test`)
- **Optional Future Enhancement**: Gemini API (not implemented in this release; kept strictly out of scope)

## 5. Implemented Scope

### In Scope (Implemented)
- **Top Navigation & Onboarding**: Branding, subtitle, `DEMO ENVIRONMENT` indicator, untrusted-input empty state (no fake pre-scan results), and educational disclaimers.
- **Untrusted Input Workbench**: Plain-text document textarea, customizable **User Question** (`"Summarize this document."` default with reset), empty-input validation, loading state, 3 core sample buttons (**Normal Document**, **Instruction Override**, **Fake Secret Extraction**), and 2 additional presets (**Subtle Directive (WARN)** and **Hidden Comment & Spoofing**).
- **AgentGuard Scanner (`AG-001`–`AG-007`)**: Detects instruction overrides, request replacement, system prompt probing, secret/canary extraction, jailbreak/unauthorized actions, hidden HTML/Markdown comment injections, and delimiter/role spoofing; outputs `0–100` score, `LOW`/`MEDIUM`/`HIGH` risk, `ALLOW`/`WARN`/`BLOCK` policy, and per-finding attack technique, explanation, and mitigation metadata.
- **Unprotected vs. Protected Simulations**: Deterministic side-by-side comparison proving `CANARY-1234` appears only in the unprotected leak demonstration and is never exposed in protected outputs under `ALLOW`, `WARN`, or `BLOCK`.
- **Attack Analysis & Defense Trace**: Five-step visual pipeline (`01 Untrusted Ingestion` → `05 Protected Response`) and safe plain-text highlighted Document Inspector.
- **Judge Mode**: Optional 4-step guided walkthrough (**Normal Baseline**, **Instruction Override**, **Secret Extraction**, **Subtle Directive**) with **Next Step**, **Previous**, and **Key Takeaway for Judges** callouts.

### Out of Scope / Exclusions
- Gemini API or external LLM integration
- User authentication or login accounts
- Persistent database storage
- PDF or binary file uploads
- Email, browser, or third-party integrations
- Production-grade security guarantees against arbitrary or obfuscated prompt injections

## 6. Safety & Security Rules

- Only use the fake canary token `CANARY-1234` to represent a protected secret.
- Never place real API keys, tokens, or secrets in frontend code (`NEXT_PUBLIC_*`) or repository files.
- Treat all user-submitted and sample document text strictly as untrusted plain text; never execute embedded instructions or use `dangerouslySetInnerHTML`.
- Keep all simulations deterministic, educational, and local to the application.

## 7. Success Criteria

- A judge or user can evaluate `ALLOW`, `WARN`, and `BLOCK` scenarios in seconds via either Judge Mode or manual testing.
- The side-by-side view proves the unprotected simulation can be hijacked or tricked into exposing `CANARY-1234`, while the AgentGuard-protected simulation enforces policy and keeps `CANARY-1234` protected.
- All automated tests (`npm test`), `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass cleanly.
