# Agent rules — Bolna Godown

Bolna Godown is a warehouse management system. A Bolna voice agent orchestrator calls people in
the warehouse and acts as their manager. It answers questions about stock levels, shipments and
deliveries.

## Lavish workflow: required for every feature

All feature work runs through Lavish (`.claude/skills/lavish`, CLI `lavish-axi`). The user follows
and decides in the Lavish window, not in chat.

1. **Plan.** Before writing code, create `.lavish/<feature-slug>/index.html` with the plan: goal,
   approach, affected files, API and data changes, risks. Use `lavish-axi playbook plan`, and add
   `diagram` / `comparison` as needed.
2. **Decide.** When there is an open choice (library, schema, endpoint shape, UX), present it in the
   artifact as selectable options using `lavish-axi playbook input`. Do not choose for the user.
3. **Open and poll.** Run `lavish-axi .lavish/<feature-slug>/index.html`, then
   `lavish-axi poll .lavish/<feature-slug>/index.html`. Act only on the feedback it returns.
4. **Log every step.** While implementing, add a step-log section to the same artifact: each step,
   the commands run, test results, and responses or errors received. Re-render after each
   meaningful step so progress can be monitored.
5. **Review.** At the end, show the diff summary, test output and remaining questions in the
   artifact (`lavish-axi playbook code`), then poll again for approval before committing.

Use these skills for UI work (frontend): `impeccable` and `design-taste-frontend`.

`.lavish/` is gitignored. Run `lavish-axi export` when an artifact needs to be shared.
