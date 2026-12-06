# AgentTrap Lab

**AgentTrap Lab** is an educational defensive cybersecurity web app demonstrating **indirect prompt injection**.

When a user asks an AI assistant to summarize a document, hidden instructions inside that document can try to override the user's request or trick the assistant into revealing a fake demo secret (`CANARY-1234`). AgentTrap Lab compares:

1. **Unprotected Assistant Simulation** — shows how an unguarded assistant can be manipulated.
2. **Protected Assistant Simulation (AgentGuard)** — uses rule-based scanning to detect and block suspicious embedded instructions.
3. **Side-by-Side Comparison** — clearly visualizes how protection changes the outcome.

> **Safety Note:** This project uses only local simulations and the fake demo secret `CANARY-1234`. Do not enter real passwords, API keys, or personal data.

## Tech Stack

- Next.js (App Router)
- React & TypeScript
- Tailwind CSS
- Rule-based detection (MVP)

## Prerequisites

- [Node.js](https://nodejs.org/) (v20 or newer recommended)
- npm (comes with Node.js)

## Setup Instructions

1. Install project dependencies:

   ```bash
   npm install
   ```

2. (Optional) Copy `.env.example` to `.env.local` if you need local environment variables later:

   ```bash
   copy .env.example .env.local
   ```

   `.env.local` is ignored by Git so secrets are never accidentally committed.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open your browser and visit [http://localhost:3000](http://localhost:3000).

## Available Scripts

- `npm run dev` — Starts the local development server
- `npm run build` — Creates an optimized production build
- `npm run start` — Runs the production server after building
- `npm run lint` — Runs ESLint code quality checks
