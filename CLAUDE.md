# CLAUDE.md

Visual rules live in @DESIGN.md. Read it before building or restyling UI.

## Design tokens

Canonical tokens are a 3-tier Tailwind CSS v4 system in `src/styles/`:
`primitives.css` (Tier 1 `@theme static`), `semantic.css` (Tier 2 `:root, .light`
+ `.dark` + namespace-scoped `@theme inline`), and `tokens.json` (W3C DTCG).
Use Tier 2 utilities (`bg-canvas`, `bg-surface-elevated`, `text-primary`,
`text-muted`, `border-subtle`, `border-focus`). Canonical color families use
plain names: Gray, Gray Alpha, Blue, Green, Amber, Red, and Violet. Each
family is a theme-aware `100`–`1000` scale. Prefer solid Gray; use
`gray-alpha-*` only when the background should show through. Do not add
`@utility` color wrappers or one-off section tokens.

## Commands

```bash
npm install
npm run build
npm run typecheck
npm run dev:preview
```

Working conventions shared with other agents live in @AGENTS.md.
