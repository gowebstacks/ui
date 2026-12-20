# @webstacks/ui

Webstacks product UI: the Origin design system, tokens, and reusable primitives. Components are styled with plain CSS (`origin-*` classes) and do not require Tailwind.

## Install

```bash
npm install @webstacks/ui
```

Peer dependencies: `react >= 18` and `react-dom >= 18`.

## Styles and fonts

Import the stylesheet once at the app root. It loads Saans, TT Interphases Pro Mono, design tokens, and primitive styles:

```ts
import "@webstacks/ui/styles.css";
```

You can also import the pieces separately:

```ts
import "@webstacks/ui/fonts.css";
import "@webstacks/ui/tokens.css";
import "@webstacks/ui/components.css";
```

`@webstacks/ui/styles.css` already includes `fonts.css`, `tokens.css`, `components.css`, and a small document reset. Use the narrower entrypoints when the host app loads fonts itself (for example with `next/font`).

## Theme

Wrap the tree in `ThemeProvider`. It stores `light` | `dark` | `system` in `localStorage` (default key `ws-theme`) and sets `html[data-theme]`. Light tokens live on `.origin`; dark tokens apply under `html[data-theme='dark'] .origin` or `.origin[data-theme='dark']`.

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

Origin can keep its existing key by passing `storageKey="ws-origin-theme"`.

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

`LogoMark` accepts `src`, `lightSrc`, `darkSrc`, or a `children` slot. `IconRail` accepts an `aria-label` via `label` (default `"Webstacks"`).

Radix overlays portal into `.origin`. Keep `AppShell` (or another `.origin` wrapper) mounted so menus and tooltips inherit theme tokens.

## Migrating from 0.5.x

`1.0.0` replaces the Tailwind/shadcn library. Component names and props changed (`Button` now takes `label`, theming uses `ThemeProvider` + `data-theme`, and CSS is imported from `@webstacks/ui/styles.css`). Apps still on `0.5.x` should stay on that major until they migrate.

## Local development

```bash
npm install
npm run build
npm run typecheck
npm run dev:preview
```

## License

MIT
