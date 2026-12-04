# Next app template (historical)

This is a historical snapshot of the generated starter template, before it was developed into the marketing site. For the current implementation and setup, see [`next-app/README.md`](../next-app/README.md).

## Overview

`next-app/` is a newly generated Next.js application template using:

- Next.js 16.4.6
- React and React DOM 19.3.1
- TypeScript 5 in strict mode
- Tailwind CSS 4
- shadcn/ui conventions with the `new-york` style
- Base UI for the included button primitive
- `next-themes` for theme switching
- Lucide React for icons

The template is not yet an implementation of Mnemos. It contains one starter page, a sample button, font and theme setup, and standard project configuration.

## Repository layout

- `app/` — Next.js App Router source.
  - `page.tsx` — starter page.
  - `layout.tsx` — root document layout.
  - `globals.css` — Tailwind imports and design tokens.
  - `favicon.ico` — application favicon.
- `components/` — application and reusable components.
  - `theme-provider.tsx` — theme provider and keyboard shortcut.
  - `ui/button.tsx` — shadcn-style button variants.
- `lib/` — shared utilities.
  - `utils.ts` — exports the `cn` class-name utility.
- `hooks/` — reserved for hooks; currently only `.gitkeep` is present.
- `public/` — reserved for static assets; currently only `.gitkeep` is present.
- `node_modules/` — installed npm dependencies.
- `.git/` — the template directory is currently a separate Git repository.

## Starter page

`app/page.tsx` renders:

- a full-viewport-height flex container with `p-6` spacing;
- a maximum-width, single-column content area;
- a heading that reads `Project ready!`;
- text indicating that components can be added and that a button is already included;
- a default button labeled `Button`; and
- a hint below the content explaining that pressing `d` toggles dark mode.

The starter does not contain Mnemos branding, navigation, application state, or domain-specific UI.

## Root layout and typography

`app/layout.tsx` defines the application root as an HTML document with:

- `lang="en"`;
- hydration warning suppression on the `<html>` element;
- the Geist sans-serif font;
- the Geist Mono monospace font;
- antialiasing and the sans-serif font family on the root element; and
- `ThemeProvider` wrapped around the page content.

Both Geist fonts are loaded through `next/font/google` and restricted to the Latin subset. They are exposed as CSS variables:

- `--font-sans`
- `--font-mono`

The generated theme provider is a client component from `next-themes`. Its settings are:

- theme values are stored as a class on the `<html>` element;
- `system` is the default theme;
- system theme changes are respected;
- transitions are disabled while changing themes; and
- `<html>` hydration warnings are suppressed.

The template also listens for the `d` key and swaps between the resolved `dark` and `light` themes. It ignores typing targets, repeat events, default-prevented events, and events using Alt, Control, or Meta.

## Tailwind and CSS setup

The PostCSS configuration enables `@tailwindcss/postcss`.

`app/globals.css` imports:

- Tailwind CSS; and
- `tw-animate-css` for additional CSS animations.

The stylesheet enables Tailwind's dark variant using:

```css
@custom-variant dark (&:is(.dark *));
```

This means classes following the `dark:` convention apply when an element is inside an ancestor with the `.dark` class.

## Colour palette

The palette is defined with CSS custom properties in `:root`.

| Semantic token | Value | Intended use |
|---|---|---|
| `--background` | `hsl(236, 100%, 80%)` | Main page or canvas background |
| `--secondary-background` | `oklch(100% 0 0)` | Secondary/panel background, effectively white |
| `--main` | `hsl(204, 100%, 50%)` | Primary blue/accent colour |
| `--foreground` | `oklch(0% 0 0)` | Primary text, effectively black |
| `--main-foreground` | `oklch(0% 0 0)` | Text placed over the main accent |
| `--border` | `oklch(0% 0 0)` | Borders and outlines, effectively black |
| `--ring` | `oklch(0% 0 0)` | Focus rings, effectively black |
| `--overlay` | `oklch(0% 0 0 / 0.8)` | 80%-opaque black overlays |
| `--shadow` | `4px 4px 0px 0px var(--border)` | Hard-offset shadow |

The theme is exposed to Tailwind under semantic colour names:

- `background`
- `secondary-background`
- `foreground`
- `main`
- `main-foreground`
- `border`
- `ring`
- `overlay`

The Tailwind configuration also maps chart colours:

| Token | Colour |
|---|---|
| `chart-1` / `--chart-1` | `#0099FF` |
| `chart-2` / `--chart-2` | `#7A83FF` |
| `chart-3` / `--chart-3` | `#FACC00` |
| `chart-4` / `--chart-4` | `#05E17A` |
| `chart-5` / `--chart-5` | `#FF4D50` |
| active dot / `--chart-active-dot` | `#000000` |

The palette is primarily a bold, neo-brutalist theme: a blue-violet page background, saturated blue primary action, black borders and shadows, and solid white secondary surfaces.

### Dark-theme status

The template configures `next-themes` and the `.dark` Tailwind variant, but it does not define a separate `.dark` block or replacement CSS custom-property values in `globals.css`. Consequently, the starter has no custom dark colour palette yet. It can switch the theme class and render `dark:` utilities, but semantic palette variables remain the light-theme values unless dark overrides are added later.

## Typography styles

The stylesheet defines font-weight aliases:

- `--font-weight-base: 500`;
- `--font-weight-heading: 700`.

At the base layer:

- body text uses the base weight;
- headings use the heading weight; and
- body text uses `--foreground` as its text colour.

The starter page uses the Geist sans-serif stack, with Geist Mono for keyboard hints and monospace UI text.

## Shape and shadows

The template uses a neo-brutalist visual language:

- base border radius: `5px`;
- hard border colour: black;
- hard offset shadow: `4px 4px`;
- negative shadow offsets: `-4px`;
- no soft blur or gradient shadows; and
- bold `2px` borders on buttons.

## Custom scrollbar

The stylesheet includes scrollbar styling for the `.scrollbar` class:

- 16px scrollbar width;
- white track; and
- black thumb.

It uses `::-webkit-scrollbar` and falls back to the CSS `scrollbar-color` property for browsers that do not support that selector.

## Animations

The Tailwind theme defines marquee animation names:

- `marquee`, moving content from `0%` translate to `-100%` translate; and
- `marquee2`, moving content from `100%` translate to `0%` translate.

Each animation is defined for a five-second linear, repeating loop. These animations are theme utilities rather than used in the starter page.

## Button component

`components/ui/button.tsx` wraps `@base-ui/react/button` and uses `class-variance-authority` to provide variants and sizes.

### Variants

- `default` — blue background, black border, hard shadow, and a 4px translate/position change on hover that removes the shadow.
- `noShadow` — blue background and black border without elevation.
- `neutral` — white/secondary background, black border, hard shadow, and the same hover translation as default.
- `reverse` — blue background and black border that move in the reverse direction on hover and gain a shadow.

### Sizes

- `default` — 40px tall, 16px horizontal padding.
- `xs` — 32px tall, compact horizontal gaps and 12px text.
- `sm` — 36px tall.
- `lg` — 44px tall and 32px horizontal padding.
- `icon` — 40px square.
- `icon-xs` — 32px square.
- `icon-sm` — 36px square.
- `icon-lg` — 44px square.

All variants include:

- inline-flex centering;
- SVG size and pointer handling;
- disabled opacity;
- a 2px black focus ring with a 2px ring offset; and
- smooth transitions.

## shadcn/ui configuration

`components.json` configures:

- style: `new-york`;
- React Server Components: enabled;
- TSX components: enabled;
- Tailwind CSS variables: enabled;
- icon library: Lucide;
- RTL: disabled;
- CSS file: `app/globals.css`; and
- aliases for `components`, `utils`, `ui`, `lib`, and `hooks`.

The `@/*` path alias maps to the template root.

## npm scripts

- `npm run dev` — start the Next.js development server.
- `npm run build` — create a production build.
- `npm run start` — start the production server.
- `npm run lint` — run ESLint.
- `npm run format` — format TypeScript and TSX files with Prettier.
- `npm run typecheck` — run `tsc --noEmit`.

## Dependencies

### Runtime dependencies

- `@base-ui/react`: `^1.9.0`
- `class-variance-authority`: `^0.7.1`
- `cn`: `^0.5.2`
- `lucide-react`: `^1.85.0`
- `next`: `16.4.6`
- `next-themes`: `^0.4.6`
- `radix-ui`: `^1.8.1`
- `react`: `19.3.1`
- `react-dom`: `19.3.1`
- `tw-animate-css`: `^1.4.0`

### Development dependencies

- Tailwind CSS 4 and `@tailwindcss/postcss`
- ESLint 9 and Next.js ESLint configurations
- Prettier 3.10.1
- Tailwind's Prettier plugin
- React and Node.js type definitions
- TypeScript 5

## Formatting and quality configuration

Prettier uses:

- LF line endings;
- no semicolons;
- double quotes;
- a 80-character print width;
- two-space indentation;
- ES5 trailing commas; and
- Tailwind class sorting through `prettier-plugin-tailwindcss`.

TypeScript has strict checking enabled, no emitted JavaScript, bundler module resolution, ES2017 output targeting, React JSX mode, JavaScript support, and incremental compilation.

ESLint extends both Next.js core-web-vitals and Next.js TypeScript rules, and ignores `.next`, build output, `out`, and generated Next.js declarations.

## Git and ignored files

The `.gitignore` ignores dependencies, coverage output, `.next`, exported and production build output, environment files, debug logs, OS metadata, certificates, TypeScript build information, and generated `next-env.d.ts`.

The outer Mnemos repository currently reports `next-app/` as an untracked directory, and `next-app/` itself has a nested `.git` repository.
