# dsh-sea-explore

A DeepSeek Harness web-UI bundle that applies liquid glass to host surfaces and
makes the sidebar and Windows title bar transparent. It does **not** move or
rewrite any host DOM, does not intercept host click/keyboard events, and adds
no status line.

## What it does

- **Liquid glass** on the composer input, conversation header island, user
  bubbles, menus, presented/changed-file cards, code blocks, question cards,
  plan panel, inline code, modals, guide entries, and the new-session button.
  Host surfaces are made translucent with `color-mix` so the glass has
  something to refract. Menus pop from centre while items stagger in; modals
  pop in on open.
- **Transparent shell** for the sidebar and Windows title bar. The
  `--dsw-specific-sidebar-fill` token is forced transparent as early as the
  client module factory runs, with an element-level CSS fallback; a
  `theme.overrideTokens` layer covers runtime theme updates. All of this is
  CSS/token work — no DOM migration.

Removed from earlier versions: the sidebar navigation-rail DOM migration,
navigation click delegation, right-click nav menu, collapse/panel memory,
modal close-event interception, and the session status strip.

## Reload (HMR) safety

A fresh load is clean, but reloading the bundle inside the app — or HMR — used
to shrink/misalign the refraction and stack several light effects on one move.
Both come from module-level state in `vendor/liquidglass.js` that survives in
the DOM but is re-created in the new module instance:

- **Filter ids.** `makeGlass()` numbers filters `lg-0`, `lg-1`, … from a
  per-module counter. The old instance's `<filter>` nodes stay in the document,
  so the new instance reuses the same ids. `resetLiquidGlassState()` clears the
  shared `<defs id="filter-defs">` and strips every glass marker so surfaces
  are rebuilt against fresh defs.
- **Effect listeners.** `installGlassJelly` / `installGlassLight` guard with a
  module-local boolean. `installGlassEffectsOnce()` uses a `window`-level flag
  so the listeners are installed only on the first load.

The vendor file itself is generated and stays untouched.
`tools/verify-reload.cjs` simulates two loads and checks there is one defs, no
stale filters, no stale markers, and no duplicate SVG container.

## Source layout

`client.js` is generated — do not edit it. It is assembled from two inputs by
`tools/build.cjs`:

| Input | Origin |
|---|---|
| `vendor/liquidglass.js` | `example-tsx/liquidglass.ts`, converted by `tools/convert.cjs` |
| `src/app-body.js` | Hand-written plugin logic (glass wiring and transparency) |

Rebuild after changing either input:

```sh
node tools/convert.cjs   # TS/TSX -> plain JS (esbuild, types stripped only)
node tools/build.cjs     # vendor + app-body -> client.js
```

### Why the conversion is lossless

`example-tsx/liquidglass.ts` is 1070 lines of numerical code (rounded-rect SDF,
per-pixel displacement-field generation, spring integration, pointer session
state). esbuild's TypeScript loader strips type annotations mechanically;
only two module-boundary edits exist:

1. The source imports platform helpers from `@/utils/platform`, which is not
   part of this package. `tools/convert.cjs` substitutes an equivalent inline
   `navigator` probe.
2. Output is an IIFE (`globalName: __ShinoLiquidGlass`) so the browser module
   loader can embed it without a module resolver.

`tools/convert.cjs` fails loudly if the platform import line does not match.

## Glass details

The plugin stamps glass attributes onto host elements found by stable
attributes (`[data-composer-card]`, `[data-message-bubble]`,
`[data-menu-material]`, …), then calls `makeGlass()` from the converted module.
A `useLayoutEffect` runs after every commit and a `MutationObserver` on
`document.body` catches nodes arriving between commits. The driver lives in
`shell.overlay` (root-scoped) so it keeps working on every page.

The composer's filter lives on an inserted first-child layer
(`[data-shino-card-filter]`), not the card itself: a `backdrop-filter` element
is its own backdrop root, and the input-trigger menu is rendered inside the
card. Keeping the filter layer and the popup as siblings preserves both.

`protectMenuGlass()` transiently suppresses ancestor `backdrop-filter`s so a
menu layer can sample the page, skipping our own glass surfaces so the
composer's glass is not lost when a menu opens.

`prefers-reduced-transparency: reduce` restores stock opaque fills, and
`LIQUID_GLASS_BLOCKED_BY_GPU_PREFERENCE` (localStorage `gpu_preference` =
`low-power`) suppresses the whole effect.

## Files

```
package.json          bundle manifest (dsh.bundle.patch + dsh.client)
cordis.patch.yml      inserts the plugin row
index.js              Host half (empty apply)
client.js             GENERATED browser bundle
src/app-body.js       hand-written plugin logic (the build input)
vendor/liquidglass.js GENERATED from example-tsx (the other build input)
tools/convert.cjs     TS/TSX -> JS conversion
tools/build.cjs       assembles client.js
example-tsx/          the original reference implementation (kept for provenance)
locale/{en,zh}.json   Plugin Manager title and description
docs/DETAIL*.md       one-image detail documents
docs/preview.svg      feature illustration
icon.svg              plugin icon
```

## Install

Add the package directory through **Plugins** > **Add plugin** (local directory),
or install it as a bundle; the profile keeps the dependency as
`"dsh-sea-explore": "link:C:/Users/11251/dsh-plugins/dsh-sea-explore"`.
