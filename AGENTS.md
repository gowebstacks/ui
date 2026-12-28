# AGENTS.md

## Design tokens

`@webstacks/ui` uses a 3-tier token system: `src/styles/primitives.css`,
`src/styles/semantic.css`, and `src/styles/tokens.json`. Color families are
theme-aware `100`–`1000` scales named Gray, Gray Alpha, Blue, Green, Amber,
Red, and Violet. Style components with Tier 2 `@theme inline` utilities. Do
not add `@utility` color wrappers or one-off section tokens.

## Commands

- Install: `npm install`
- Typecheck: `npm run typecheck`
- Build: `npm run build`
- Preview: `npm run dev:preview`

## Working conventions

- Leave nothing behind: no one-off debug scripts, screenshots, or preview routes in the commit.
- Default to no comment; keep a one-line note only for a non-obvious constraint.
