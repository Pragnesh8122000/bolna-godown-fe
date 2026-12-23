# bolna-godown-fe

Frontend for **Bolna Godown**, a warehouse management system with a Bolna voice-agent manager.

The Bolna agent orchestrator calls warehouse staff and acts as their manager. It reports and
updates:

- **Inventory**: whether an item is in stock, and its quantity
- **Shipments**: outbound status
- **Deliveries**: inbound and outbound delivery status

This repo is the web dashboard where you can see that data and watch the calls.
Backend: [bolna-godown-be](https://github.com/Pragnesh8122000/bolna-godown-be).

## Status

Phase 1 built: sign in, Position (dashboard), stock register, item detail, add item (owner),
light and dark themes, English with Hindi labels. React + Vite + Tailwind, TypeScript.
Product and design notes: `PRODUCT.md`, `DESIGN.md`.

## Run locally

1. Start the backend (`bolna-godown-be`) on its usual port.
2. `cp .env.example .env` and set `VITE_DEV_PROXY_TARGET` to the backend address. The dev
   server forwards `/api` there, so the backend needs no CORS change.
3. `npm install`, then `npm run dev` and open http://localhost:5173.

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with the `/api` proxy |
| `npm run build` | Type check and production build to `dist/` |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests (`tests/unit`) |
| `npm run check:browser` | Browser check against a running app and backend (see the top of `tests/browser/check.mjs`) |

## Dev tooling

Project-level agent skills in `.claude/skills`:

| Skill | Purpose |
| --- | --- |
| `lavish` | Plans, decisions and step logs, reviewed in the browser (`lavish-axi`) |
| `impeccable` | Checks UI design quality, plus hooks that scan UI edits |
| `design-taste-frontend` | Design taste and style guide (taste-skill) |

See `CLAUDE.md` for the Lavish-driven feature workflow.
