# DESIGN.md

Visual rules for `@webstacks/ui`. Tokens live in code: `src/styles/primitives.css` (Tier 1), `src/styles/semantic.css` (Tier 2), and `src/styles/tokens.json` (W3C DTCG export). This file covers how to use them.

## Tokens

- **Three tiers.** Tier 1 primitives live in `primitives.css` (`@theme static`). Tier 2 semantic tokens live in `semantic.css` (`:root, .light` once, `.dark` overrides, then Tailwind v4 `@theme inline`). Components use Tier 2 utilities such as `bg-canvas`, `bg-surface`, `bg-surface-elevated`, `text-primary`, `text-secondary`, `text-muted`, `border-subtle`, `border-focus`, `bg-inverse`, and `text-inverse`.
- **Color: semantic utilities only.** Use the canonical Tier 2 names. Never a raw hex or a palette step (`text-neutral-400`) in a component.
- **Namespace-scoped `@theme inline` tokens.** Use `--background-color-*`, `--text-color-*`, `--border-color-*`, `--fill-*`, `--stroke-*`, and `--shadow-*` so `/opacity` modifiers work and so `bg-inverse` / `text-inverse`, `text-error` / `border-error`, and `text-primary` / `border-focus` do not collide.
- **Theme scoping.** `.dark` and `.light` classes on `html` and `.origin` force a theme for that subtree. `ThemeProvider` also sets `html[data-theme]`.
- **Type.** Saans is the UI family (`--font-sans`), default weight 400. `font-mono` is TT Interphases Mono.
- **Radii.** `--radius-control` 0.5rem, `--radius-card` 0.75rem, `--radius-sheet` 1rem, `--radius-pill` 9999px. Buttons are pills (`rounded-pill`).

## Building components

- Style with Tailwind utilities that resolve to Tier 2 tokens.
- Buttons: pill shape. Primary is `bg-action-primary text-inverse`. Secondary is `bg-action-secondary text-on-dark`.
- Fields: boxed inputs (`rounded-control border-subtle bg-input`) with `focus:outline-none focus:border-focus`.
- Form labels: sentence case, Saans, weight 400.
- Logo: monochrome (`currentColor` / `text-primary`).
- Focus ring uses `outline-focus` (`#0060FF`).

## Keeping this current

If a change makes this file disagree with the code, update this file in the same change.
