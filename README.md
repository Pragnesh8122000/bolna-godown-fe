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

Not started. The stack has not been chosen yet.

## Dev tooling

Project-level agent skills in `.claude/skills`:

| Skill | Purpose |
| --- | --- |
| `lavish` | Plans, decisions and step logs, reviewed in the browser (`lavish-axi`) |
| `impeccable` | Checks UI design quality, plus hooks that scan UI edits |
| `design-taste-frontend` | Design taste and style guide (taste-skill) |

See `CLAUDE.md` for the Lavish-driven feature workflow.
