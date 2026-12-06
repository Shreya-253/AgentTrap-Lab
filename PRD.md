# AgentTrap Lab — Product Requirements Document (PRD)

## 1. Overview

**AgentTrap Lab** is an educational, defensive cybersecurity web application built for public demonstration and learning. It illustrates **indirect prompt injection** in a safe, controlled, and beginner-friendly environment.

In the demonstration, a user provides a document (by selecting a preset, pasting plain text, or loading a local `.txt`/`.md` file) and asks an AI assistant to summarize or answer a question about it. Unknown to the user, the document may contain hidden or embedded instructions designed to hijack the assistant's behavior—such as overriding the user's request, spoofing system delimiters, hiding directives inside comments, or attempting to extract a fake demo secret (`CANARY-1234`).

## 2. Objectives

1. **Educate clearly**: Help visitors, students, developers, and reviewers understand what indirect prompt injection is and why unguarded AI assistants are vulnerable.
2. **Make the defense workflow transparent**: Show the full 4-stage pipeline (`Untrusted Document → AgentGuard Scan → Policy Gate → Protected Assistant`) and explain `ALLOW`, `WARN`, and `BLOCK` before and after scanning.
3. **Demonstrate multi-vector rule-based detection**: Show how **AgentGuard** inspects untrusted plain text across 7 rule categories (`AG-001`–`AG-007`), calculates a `0–100` heuristic risk score, and enforces `ALLOW`, `WARN`, or `BLOCK`.
4. **Show sanitized vs. blocked content**: Display the exact **Sanitized / Permitted Content** passed to (or withheld from) the protected assistant using the same sanitization path as the simulation.
5. **Compare outcomes side by side**: Display the **Unprotected Assistant** simulation next to the **AgentGuard Protected Assistant** simulation on the exact same document and question, explaining what changed because of AgentGuard.
6. **Support fast exploration**: Provide an optional **Guided Demo** 4-step walkthrough alongside full manual testing and local `.txt`/`.md` file ingestion.
7. **Stay safe by design**: Use only deterministic local simulations, browser-only file reading, and the fake demo secret `CANARY-1234`. Never use real credentials, persistent storage, or external systems.

## 3. Target Audience

- Students and beginners learning AI security concepts
- Developers and security practitioners exploring indirect prompt injection defenses
- Public GitHub/LinkedIn visitors and technical reviewers or hackathon judges

## 4. Technology Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4
- **Detection, Ingestion, Highlighting & Simulation**: Deterministic local TypeScript modules (`lib/agentGuard.ts`, `lib/assistantSimulation.ts`, `lib/fileIngestion.ts`, `lib/textHighlight.ts`) with zero extra dependencies
- **Testing**: Node.js built-in test runner (`node --test`)
- **Optional Future Enhancement**: Live LLM / Gemini API integration (explicitly postponed and outside the current deterministic scope)

## 5. Implemented Scope

### In Scope (Implemented)
- **Top Navigation & Pre-Scan Policy Guide**: Branding, subtitle, `DEMO ENVIRONMENT` indicator, untrusted-input notice, 4-stage workflow overview, and concise `ALLOW` / `WARN` / `BLOCK` explanations before any scan runs.
- **Untrusted Input Workbench & Client-Side Upload**: Plain-text document textarea, customizable **User Question** (`"Summarize this document."` default with reset), empty-input validation, loading state, 3 core samples (**Normal Document**, **Instruction Override**, **Fake Secret Extraction**), 2 additional presets (**Subtle Directive (WARN)** and **Hidden Comment & Spoofing**), and client-side `.txt`/`.md` upload (`50 KB` max, browser `file.text()`, extension/size/binary validation, no server upload or persistence).
- **AgentGuard Scanner (`AG-001`–`AG-007`)**: Detects instruction overrides, request replacement, system prompt probing, secret/canary extraction, jailbreak/unauthorized actions, hidden HTML/Markdown comment injections, and delimiter/role spoofing; outputs `0–100` score, `LOW`/`MEDIUM`/`HIGH` risk, `ALLOW`/`WARN`/`BLOCK` policy, and per-finding attack technique, explanation, and mitigation metadata.
- **Unprotected vs. Protected Simulations**: Deterministic side-by-side comparison proving `CANARY-1234` appears only in the unprotected leak demonstration and is never exposed in protected outputs or permitted previews under `ALLOW`, `WARN`, or `BLOCK`.
- **Attack Analysis, Defense Trace & Permitted Content Preview**: Five-step visual pipeline (`01 Untrusted Ingestion` → `05 Protected Response`), safe plain-text highlighted Document Inspector, and **Sanitized / Permitted Content** preview showing exact lines passed (`ALLOW`/`WARN`) or `0` lines passed (`BLOCK`).
- **Guided Demo**: Optional 4-step walkthrough (**Normal Baseline**, **Instruction Override**, **Secret Extraction**, **Subtle Directive**) with **Next Step**, **Previous**, **Key Takeaway**, and **What to Notice** callouts.

### Out of Scope / Exclusions
- Live Gemini API or external LLM integration
- User authentication or login accounts
- Database or persistent document/scan history storage
- PDF or DOCX binary file parsing
- Email, browser, or third-party integrations
- Production-grade or universal security guarantees against arbitrary or obfuscated prompt injections

## 6. Safety & Security Rules

- Only use the fake canary token `CANARY-1234` to represent a protected secret.
- Never place real API keys, tokens, or secrets in frontend code (`NEXT_PUBLIC_*`) or repository files.
- Treat all pasted, preset, and uploaded `.txt`/`.md` contents strictly as untrusted plain text; never render Markdown/HTML as HTML (`dangerouslySetInnerHTML` is prohibited) and never execute embedded directives.
- Enforce client-side file validation (`.txt`/`.md` only, `<= 50 KB`, reject null bytes/binary-like bytes) with zero server uploads or persistent storage.
- Keep all simulations deterministic, educational, and local to the application.

## 7. Success Criteria

- First-time visitors immediately understand the 4-stage workflow, `ALLOW`/`WARN`/`BLOCK` gate, and what happens to suspicious instructions after detection.
- Visitors can test built-in scenarios, custom text, or local `.txt`/`.md` files in seconds via either **Guided Demo** or manual exploration.
- The side-by-side view and permitted-input preview prove the unprotected simulation can be hijacked or tricked into exposing `CANARY-1234`, while the AgentGuard-protected simulation strips/blocks untrusted directives and keeps `CANARY-1234` isolated.
- All automated tests (`npm test`), `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass cleanly.
