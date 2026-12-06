# AgentTrap Lab — Product Requirements Document (PRD)

## 1. Overview

**AgentTrap Lab** is an educational, defensive cybersecurity web application built for a six-hour hackathon. It demonstrates **indirect prompt injection** in a safe, controlled, and beginner-friendly environment.

In the demonstration, a user submits a document and asks an AI assistant to summarize it. Unknown to the user, the document may contain hidden or embedded instructions designed to hijack the assistant's behavior—such as overriding the user's request or attempting to extract a fake demo secret (`CANARY-1234`).

## 2. Goals

1. **Educate clearly**: Help users and judges understand what indirect prompt injection is and why naive AI assistants are vulnerable.
2. **Demonstrate defense**: Show how **AgentGuard**, a rule-based defensive scanner, detects and neutralizes suspicious embedded instructions before they reach the assistant.
3. **Compare outcomes side by side**: Display the unprotected assistant simulation next to the protected assistant simulation so the impact of defense is immediately visible.
4. **Stay safe by design**: Use only local simulations and the fake demo secret `CANARY-1234`. Never use real credentials, personal data, external accounts, or live external systems.

## 3. Target Audience

- Hackathon judges and attendees
- Students and beginners learning AI security concepts
- Developers looking for a simple visual explanation of indirect prompt injection defenses

## 4. Technology Stack

- **Framework**: Next.js (App Router)
- **UI Library**: React
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Detection Engine (MVP)**: Deterministic, rule-based scanner (`AgentGuard`)
- **Optional Future Enhancement**: Gemini API (not included in the MVP; deferred until after core features are complete)

## 5. MVP Scope (6-Hour Hackathon)

### In Scope
- Clean, educational single-page or multi-panel web interface
- Sample documents (benign and malicious indirect prompt injection examples) plus custom text input
- **Unprotected Assistant Simulation**: Shows how an unguarded assistant can be tricked into following hidden instructions or leaking `CANARY-1234`
- **AgentGuard Scanner**: Rule-based detection that flags suspicious patterns, assigns risk indicators, and sanitizes or blocks malicious instructions
- **Protected Assistant Simulation**: Runs with AgentGuard protection enabled so the assistant safely summarizes the document without leaking `CANARY-1234`
- **Side-by-Side Comparison View**: Clearly contrasts the unprotected vs. protected results, highlighted detections, and security status

### Out of Scope (Not Built in MVP)
- Gemini API or external LLM integration (kept optional for a later phase)
- User authentication or login accounts
- Persistent database storage
- PDF or binary file uploads
- External network calls, real secrets, or third-party integrations

## 6. Safety & Security Rules

- Only use the fake canary token `CANARY-1234` to represent a sensitive secret.
- Never place real API keys, tokens, or secrets in frontend code or repository files.
- Keep all MVP simulations deterministic, educational, and local to the app.

## 7. Success Criteria

- A user can test both safe and injected documents in seconds.
- The side-by-side view clearly proves that the unprotected simulation fails (leaks or follows injected instructions) while the AgentGuard-protected simulation stays safe.
- The codebase is clean, modular, type-safe, and passes `npm run lint` and `npm run build`.
