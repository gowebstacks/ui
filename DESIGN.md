# DESIGN.md

Visual rules for `@webstacks/ui`. Tokens live in code: `src/styles/primitives.css` (Tier 1), `src/styles/semantic.css` (Tier 2), and `src/styles/tokens.json` (W3C DTCG export). This file covers how to use them.

## Tokens

- **Three tiers.** Tier 1 primitives live in `primitives.css` (`@theme static`). Tier 2 semantic tokens live in `semantic.css` (`:root, .light` once, `.dark` overrides, then Tailwind v4 `@theme inline`). Components use Tier 2 utilities such as `bg-canvas`, `bg-surface`, `bg-surface-elevated`, `text-primary`, `text-secondary`, `text-muted`, `border-subtle`, `border-focus`, `bg-inverse`, and `text-inverse`.
- **Color: semantic utilities only.** Use the canonical Tier 2 names. Never a raw hex in a component.
- **Color families.** Canonical scales use plain names: Gray, Gray Alpha, Blue, Green, Amber, Red, and Violet. Each family is a theme-aware 10-step ladder (`100`–`1000`) that flips between light and dark.
- **Scale roles.** `100`–`300` are component backgrounds, `400`–`600` are borders, `700`–`800` are high-contrast solid fills, and `900`–`1000` are text and icons. Prefer semantic utilities in components. Use a scale step only when a semantic role does not exist, such as Badge tones.
- **Gray vs Gray Alpha.** Use solid Gray by default. Use Gray Alpha only when the background should show through.
- **Namespace-scoped `@theme inline` tokens.** Use `--background-color-*`, `--text-color-*`, `--border-color-*`, `--fill-*`, `--stroke-*`, and `--shadow-*` so `/opacity` modifiers work and so `bg-inverse` / `text-inverse`, `text-error` / `border-error`, and `text-primary` / `border-focus` do not collide.
- **Theme scoping.** `.dark` and `.light` classes on `html` and `.origin` force a theme for that subtree. `ThemeProvider` also sets `html[data-theme]`.
- **Type.** Saans is the UI family (`--font-sans`), default weight 400. `font-mono` is TT Interphases Mono.
- **Radii.** `--radius-control` 0.5rem, `--radius-card` 0.75rem, `--radius-sheet` 1rem. Buttons are pills (`rounded-full`).

## Building components

- Style with Tailwind utilities that resolve to Tier 2 tokens.
- Buttons: pill shape. Primary is `bg-action-primary text-inverse`. Secondary is `bg-action-secondary text-on-dark`. Amber filled buttons use `bg-amber-700 text-on-light`.
- Badges: tones `neutral`, `blue`, `green`, `amber`, `red`, and `violet` use `100` fill, `400` border, and `1000` text.
- Fields: boxed inputs (`rounded-control border-default bg-input`) with `focus:outline-none focus:border-focus`.
- Form labels: sentence case, Saans, weight 400.
- Logo: monochrome (`currentColor` / `text-primary`).
- Focus ring uses `outline-focus`.

## Keeping this current

If a change makes this file disagree with the code, update this file in the same change.
