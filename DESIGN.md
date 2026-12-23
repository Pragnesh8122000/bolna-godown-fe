---
name: BolStock
description: A godown ledger in the manner of a red cloth-bound bahi, for owner, floor staff and accountant.
colors:
  cloth: "#7a1f1f"
  cloth-deep: "#5e1717"
  cloth-muted: "#f3d9d5"
  ground: "#ffffff"
  panel: "#faf6f5"
  ink: "#1f1b1a"
  muted: "#5c5552"
  hindi: "#6b4a45"
  rule: "#e5d6d3"
  rule-strong: "#1f1b1a"
  rule-red: "#c0392b"
  edge: "#cdbdb9"
  warn: "#7a4b00"
  warn-bg: "#fff1d6"
  ok: "#1e6b3c"
  bad: "#a01b1b"
  bad-bg: "#fde8e8"
  soon: "#1e3a8a"
  soon-bg: "#e8eefc"
  focus: "#1d4ed8"
  dark-cloth: "#3d1413"
  dark-ground: "#151211"
  dark-box: "#1b1716"
  dark-ink: "#efe7e5"
  dark-muted: "#b5a8a4"
  dark-rule: "#3a312f"
  dark-rule-red: "#d4574a"
  dark-primary: "#a83232"
  dark-focus: "#8ab4ff"
typography:
  heading:
    fontFamily: "Anek Latin Variable, Anek Devanagari Variable, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Anek Latin Variable, Anek Devanagari Variable, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  ledger:
    fontFamily: "Anek Latin Variable, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
  hindi:
    fontFamily: "Anek Devanagari Variable, Anek Latin Variable, sans-serif"
    fontSize: "0.82em"
    fontWeight: 450
    lineHeight: 1.25
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "22px"
components:
  button-primary:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.ground}"
    rounded: "{rounded.md}"
    padding: "0 12px"
  button-primary-hover:
    backgroundColor: "{colors.cloth-deep}"
  sidebar:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.ground}"
  flag-warn:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.warn}"
    rounded: "{rounded.sm}"
---

# Design System: BolStock

## Overview

Direction A, "Bahi ledger": the red cloth-bound account book of Indian trade. The cloth is the frame (sidebar, phone top bar, bottom tabs, sign-in band); the pages are plain and ruled. Figures sit in ruled tables with tabular numerals, and every rupee column is set off by a double red rule, as a munim rules off the amount column. Hindi labels sit under or beside the English in a warmer brown. The source of truth for tokens is `src/index.css` (light `:root`, dark `[data-theme="dark"]`); the visual spec is `.lavish/frontend-design/dir-a.html`.

## Colors

### Primary

`cloth` is the binding: navigation frame and primary buttons. In dark theme the cloth deepens (`dark-cloth`) and primary buttons lift to `dark-primary` so they keep 4.5:1 with white text.

### Neutral

`ground` and `panel` are the paper; `ink` and `muted` the writing; `rule` the faint page lines, `rule-strong` the line under a table head.

### Named Rules

**The Double Red Rule.** Every money column gets `border-left: 3px double rule-red`, in tables and in the phone's stacked entries. Nothing else uses red lines.

**The Word-and-Icon Rule.** Status colours (`warn`, `ok`, `bad`, `soon`) never appear alone: each flag carries an icon and a word in English and Hindi.

## Typography

Anek Latin for English and figures (tabular, lining numerals; `font-stretch: 90%` in tables, 80% for SKUs), Anek Devanagari for Hindi, both as self-hosted variable fonts. One family, two scripts with matched proportions.

### Hierarchy

Page heading 24px/650 (22px on phones) with its Hindi line below at 15px. Table captions 16px/650. Ledger cells 14px; table heads 13px muted. Phone entries: item name 17px/600, key quantity 20px/700, secondary lines 15px.

## Layout

Desktop: 224px cloth sidebar with bilingual navigation, content padded 22px 28px. Phone (≤760px): cloth top bar with theme and sign-out icon buttons, fixed bottom tab bar, and ledger tables replaced by stacked ledger entries (name and key figure on the first line, SKU and rack under it, status and price on the third). Position uses a two-column statement (Stock, Money) over a two-column grid (low stock, agent call log) that stacks on phones.

## Elevation & Depth

Flat. Boxes are separated by 1px `rule` borders and 8px corners; no shadows.

## Shapes

Corners: 4px flags, 6px buttons and inputs, 8px boxes. Icons are one stroke set on a 24px grid, 2px stroke, round caps.

## Components

Ledger table (`.ledger`), statement (`.stmt`), stacked entry (`.entry`), status flag (`.flag`), segmented filter (`.seg`, `aria-pressed`), search field, form field with hint and error (`.field`, `aria-invalid`), notice (`.notice`), skeleton rows, buttons (`.btn`, `.btn.primary`, `.iconbtn`). All touch targets are at least 44px on phones.

## Do's and Don'ts

- Do show amounts with Indian grouping and two decimals, without ₹ inside a column headed "Amount ₹".
- Do keep later-phase screens out of navigation until they exist.
- Do put `lang="hi"` on every Hindi string.
- Don't use colour as the only signal, or red lines anywhere but the money rule.
- Don't add a UI component library or decorative imagery; the ledger is the decoration.
