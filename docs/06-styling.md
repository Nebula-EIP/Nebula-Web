# ADR 06 — Styling: Tailwind CSS

**Status:** Accepted

## Context

The frontend needs a styling approach. The React/Next.js ecosystem offers four main families:

1. **Utility-first CSS** — Tailwind
2. **CSS Modules** — built into Next.js
3. **CSS-in-JS** — styled-components, Emotion, vanilla-extract, Panda
4. **Component libraries** with built-in theming — MUI, Mantine, Chakra UI

## Decision

**Tailwind CSS**, with the option to add **shadcn/ui** later for pre-built accessible primitives.

## Pros of Tailwind

- **No naming things** — no `.btn-primary-large-disabled` hierarchies to maintain.
- **Styles live next to markup** — easy to find, easy to delete, no orphan CSS.
- **Tiny production output** — only used classes are generated.
- **Built-in design system** — consistent spacing, colour palette, type scale.
- **Excellent Next.js App Router compatibility** — zero runtime, no SSR/RSC quirks.
- **Huge ecosystem** — shadcn/ui, Headless UI, Radix primitives, countless free components.
- **Strong IDE autocomplete** with the official extension.
- **Familiar to most React devs in 2026** — easy to onboard.

## Cons of Tailwind

- **Long class strings** — readable with practice, ugly at first glance.
- **HTML + styling co-located** — bothers separation-of-concerns purists.
- **Learning curve** if unfamiliar with the utility class names.
- **Reusing visual primitives** (e.g. "the button look") requires extracting components — not extracting class strings.

## Why not CSS Modules?

A perfectly reasonable choice — zero runtime, built into Next.js, scoped class names. Loses to Tailwind on:
- No built-in design system (you maintain your own spacing/colour vars)
- One extra file per component
- Slower to iterate visually

Still a great fallback. May be re-examined if Tailwind's class-string density becomes a recurring complaint.

## Why not CSS-in-JS (styled-components, Emotion)?

- **App Router friction** — most runtime CSS-in-JS libraries pre-date React Server Components and require workarounds (often producing flash-of-unstyled-content).
- **Runtime cost** — extra JS bundle, style computation in the browser.
- **Ecosystem trend** is away from runtime CSS-in-JS toward zero-runtime alternatives (vanilla-extract, Panda CSS) or Tailwind.

Zero-runtime variants (vanilla-extract, Panda) are interesting but add a learning curve with no compelling advantage over Tailwind for this project.

## Why not MUI / Chakra / Mantine?

Great for **internal tools and admin dashboards** where speed > visual differentiation. Loses for a public marketplace because:

- **Big bundle** — MUI is ~300 KB minified.
- **Hard to escape the look-and-feel** — every site using the same library looks the same.
- **Customising deeply = fighting the framework.**
- Most have **App Router compatibility issues** (CSS-in-JS under the hood).

## shadcn/ui (the hybrid we'll likely add)

Not a library you install — a CLI that **copies component source** (built on Tailwind + Radix UI) into the project:

```bash
npx shadcn@latest add button dialog dropdown-menu
```

You own the code, customise freely, no bundle penalty for unused components. Currently the dominant pattern in the Tailwind + Next.js world. We'll add it when the first non-trivial UI work starts.

## Notes on "I'll just make my own CSS later"

A common instinct: skip Tailwind, write a normal `styles.css` so changing a button updates it everywhere. This is fine and totally valid — but it's exactly what **extracting a `<Button />` component** in React already gives you. You get the "change once, update everywhere" benefit from React component reuse, regardless of whether the styles inside are Tailwind classes, CSS Modules, or anything else.

Tailwind doesn't conflict with that pattern; if anything, it encourages it.

## When we might revisit

- Tailwind class soup becomes unmanageable in a few key components → extract them into shadcn-style primitives, **not** rewrite the styling system.
- We adopt a design system shared with the desktop app → consider design tokens (works with Tailwind via the `theme` config).
