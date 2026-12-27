# @webstacks/ui

Webstacks product UI: canonical 3-tier design tokens and reusable primitives. Components are styled with Tailwind CSS v4 utilities that resolve to Tier 2 semantic tokens. Color families are theme-aware `100`–`1000` scales: Gray, Gray Alpha, Blue, Green, Amber, Red, and Violet.

## Install

```bash
npm install @webstacks/ui
```

Peer dependencies: `react >= 18` and `react-dom >= 18`.

## Styles and fonts

Import the compiled stylesheet once at the app root. It loads Saans, TT Interphases Mono, design tokens, Tailwind utilities used by the primitives, and a small document reset:

```ts
import "@webstacks/ui/styles.css";
```

Token sources for Tailwind hosts:

```ts
import "@webstacks/ui/fonts.css";
import "@webstacks/ui/primitives.css";
import "@webstacks/ui/semantic.css";
```

W3C DTCG export: `@webstacks/ui/tokens.json`.

`@webstacks/ui/tokens.css` re-exports `primitives.css` and `semantic.css`.

## Theme

Wrap the tree in `ThemeProvider`. It stores `light` | `dark` | `system` in `localStorage` (default key `ws-theme`) and sets `html[data-theme]` plus the `light` / `dark` class. Semantic tokens live on `:root, .light`; `.dark` overrides them.

```tsx
import { AppShell, ThemeProvider, getThemeInitScript } from "@webstacks/ui";
import "@webstacks/ui/styles.css";

// Optional: prevent a light-mode flash before hydration
// <script dangerouslySetInnerHTML={{ __html: getThemeInitScript() }} />

export function Root({ children }) {
  return (
    <ThemeProvider storageKey="ws-theme">
      <AppShell rail={null}>{children}</AppShell>
    </ThemeProvider>
  );
}
```

## Links

Internal links default to `<a>`. Next.js apps can pass `next/link` through `LinkProvider`, `AppShell`, or a `linkComponent` prop:

```tsx
import Link from "next/link";
import { AppShell, LinkProvider } from "@webstacks/ui";

<LinkProvider component={Link}>
  <AppShell rail={rail} linkComponent={Link}>
    {children}
  </AppShell>
</LinkProvider>
```

## Components

```tsx
import {
  Button,
  DataTable,
  Input,
  Modal,
  Panel,
  ThemeProvider,
} from "@webstacks/ui";

<Panel title="Account">
  <Input id="email" label="Email" value={email} onChange={setEmail} />
  <Button label="Save" variant="primary" />
</Panel>
```

Exported primitives:

- Actions: `Button`, `IconButton`, `SplitButton`, `TextLink`, `ActionMenu`
- Forms: `Form`, `Input`, `Select`, `CellSelect`, `Checkbox`, `Switch`
- Feedback: `Tooltip`, `InfoTip`, `Pill`, `StatusTag`, `Progress`, `Skeleton`, `EmptyState`, `Modal`
- Layout: `Panel`, `Split`, `Stack`, `Stat`, `ListRow`, `SegmentedControl`, `Tabs`
- Data: `DataTable`
- Shell: `AppShell`, `AppBody`, `IconRail`, `TopBar`, `Breadcrumbs`, `LogoMark`
- Theme / routing: `ThemeProvider`, `useTheme`, `LinkProvider`, `useOriginPortalContainer`

`LogoMark` accepts `src`, `lightSrc`, `darkSrc`, or a `children` slot. The default mark is monochrome. `IconRail` accepts an `aria-label` via `label` (default `"Webstacks"`).

Radix overlays portal into `.origin`. Keep `AppShell` (or another `.origin` wrapper) mounted so menus and tooltips inherit theme tokens.

## Local development

```bash
npm install
npm run build
npm run typecheck
npm run dev:preview
```

## License

MIT
