# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + Tailwind CSS, TypeScript, hand-built components (no UI component library), React Router. Backend is the separate `bolna-godown-be` API (Express, JSON stubs, JWT). TypeScript was defaulted to the recommended option, not chosen by the user.

## Users

- **Godown owner**: checks the position of the business (stock value, money billed and owed, what needs reordering) on a laptop at the desk and on a phone on the floor. Has every permission.
- **Floor staff**: on the godown floor with a phone; need to find an item, its rack and how much is there, and what is low or expiring. Permissions: read stock, log inward, damage and transfer.
- **Accountant**: at a desk; reads the position and drafts invoices. Permissions: read stock, draft invoices, read metrics.

Phone and desktop have equal priority.

## Product Purpose

BolStock is the web side of Bolna Godown, a warehouse system in which a Bolna voice agent phones people in the warehouse and acts as their manager. The web app shows the same stock register, money and agent activity that the voice agent works from, so people can check and correct it. Success: the owner can trust the figures at a glance, and floor staff find an item faster than asking someone.

## Positioning

A godown ledger that a voice agent also writes into: every figure on screen is the server's own figure, and the agent's actions appear next to the people's.

## Operating Context

Indian wholesale godown. English with Hindi labels; Indian number formatting (₹, lakh grouping, GST rates 0/5/12/18/28); times in IST. Phones in bright light on the floor, often one-handed; laptops in the office. Sessions last a working day (8 hour token).

## Capabilities and Constraints

Phase 1 (built): sign in with phone + PIN, session restore through `/api/auth/me`, sign out, role-aware navigation and route guards from the server's permissions, Position (dashboard), stock-only home for floor staff, stock register with search and low-stock and expiring filters, item detail by SKU, add item (owner only), loading, empty, error and no-access states, light and dark themes.

Later phases (not built, not shown in navigation): movements, GST invoices, purchase orders, agent calls and "Talk to the agent" (a slot is reserved in the sidebar).

Constraints:
- Money arrives as decimal text and is never turned into floating point.
- The API has no staff names (movements carry staff ids), no customer list and no session renewal; backend changes BC-1 to BC-6 are approved in principle and wait for a separate go-ahead.
- Token storage: `sessionStorage`, behind `src/auth/tokenStore.ts` (defaulted to recommended, not chosen by the user).
- Hindi display: both languages together on main labels, behind `HINDI_MODE` in `src/i18n/config.ts` (defaulted to recommended, not chosen by the user). The Hindi text is a draft for a Hindi speaker at the godown to check.

## Brand Commitments

Name: BolStock (Bolna Godown). Visual direction "A · Bahi ledger" chosen by the user: the red cloth-bound account book (bahi khata) of Indian trade, ruled ledger tables, the double red rule before the rupee column.

## Evidence on Hand

Stub data in the backend repo (`src/stubs/*.json`): 10 SKUs, invoices, purchase orders, three demo staff users. Mockups: `.lavish/frontend-design/dir-a.html` (the visual spec). No real customer data, testimonials or photographs; do not invent them.

## Product Principles

1. The server's figure is the figure: show what the API says, formatted, never re-derived differently.
2. Same facts on every screen size: the phone stacks the ledger, it does not hide columns that matter.
3. Status is always a word and an icon, never colour alone.
4. Show only what exists: later-phase screens appear when they are built, not as placeholders.
5. Labels in both languages, data in its own (item names, SKUs and amounts are not translated).

## Accessibility & Inclusion

WCAG 2.1 AA: text contrast at least 4.5:1 in both themes, visible focus, keyboard reachable, labels on every input, `lang="hi"` on Hindi text, 44px minimum touch targets on phones, reduced motion respected.
