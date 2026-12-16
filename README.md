# dsh-sea-explore

A DeepSeek Harness web-UI bundle that applies liquid glass to host surfaces and
makes the sidebar and Windows title bar transparent. It does **not** move or
rewrite any host DOM, does not intercept host click/keyboard events, and adds
no status line.

## What it does

- **Liquid glass** on the composer input, conversation header island, user
  bubbles (including `[data-dsh-easyrewrite] > .dsh-easyrewrite-bubble` user-info bubbles), menus,
  presented/changed-file cards, code blocks, question cards, plan panel, inline
  code (except the turn-error code `code.LOmM4q_turnErrorCode`), modals, guide
  entries, and the new-session button.
  Host surfaces are made translucent with `color-mix` so the glass has
  something to refract. Menus pop from centre while items stagger in; modals
  pop in on open.
- **Refraction** follows the folia-major reference engine: an SVG
  displacement map built from the rounded-rectangle outward normal (straight
  edges refract perpendicular; corners refract diagonally). Two new per-surface
  knobs come from the preset table — `bend` (refraction-band width, px or `%` of
  the short side) and `thickness` (sampling depth as a multiple of `bend`,
  capped by half the short side and half the distance to the nearest arc
  centre). The gradient highlight edge is drawn inside the filter, so it
  scales with the element. Glass controls also get a press-scale animation.
- **Transparent shell** for the sidebar and Windows title bar. The
  `--dsw-specific-sidebar-fill` token is forced transparent as early as the
  client module factory runs, with an element-level CSS fallback; a
  `theme.overrideTokens` layer covers runtime theme updates. All of this is
  CSS/token work — no DOM migration.
- **Web chat page**: a global "网页对话" entry in the home sidebar opens
  `chat.deepseek.com` in the main column through a host-approved Electron
  `<webview>` guest (lease acquired via `dshDesktop.browser`), so login works
  inside DSH and persists. The webview is absolutely positioned to fill the
  whole main panel — no title bar, no half-height page; while the page is
  mounted it marks `[data-global-panel]` as the positioning context so
  `inset: 0` resolves against the main panel instead of the window. The webview
  keeps Electron's default `display: flex` (its internal iframe needs it to
  fill the height). The standalone created plugin is disabled; this is now
  part of the bundle.
- **AI-working breathing glow** on the composer card: as soon as the host marks
  the turn as executing — `[data-sending]` on the composer button, streaming
  output, session-level work (`[data-session-panel-toggle][data-running]`), or
  a running command row — the input card gets a white `box-shadow` breathing in
  a 1.8 s loop. While the assistant is thinking
  (`[data-variant="think"][data-state="running"]`) it stays blue instead.
  The light is latched for the whole execution: brief gaps between the
  thinking/tool/answer stages keep it on, and it goes out only when no running
  signal returns within a 3 s hold window (work finished or interrupted).
  Reduced-motion users get a static glow. The driver mirrors those host
  attributes onto `<body>` as `dsh-sea-explore-ai-working` and
  `dsh-sea-explore-ai-thinking`; no host DOM is moved.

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
| `vendor/liquidglass.js` | folia-major `shinoinject/{liquidglass,liquidGlassPresets}.ts`, bundled by `tools/convert.cjs` |
| `src/app-body.js` | Hand-written plugin logic (glass wiring and transparency) |

Rebuild after changing either input:

```sh
node tools/convert.cjs   # bundle folia-major TS sources -> vendor JS (esbuild)
node tools/build.cjs     # vendor + app-body -> client.js
```

### Why the conversion is lossless

`example-tsx/liquidglass.ts` is ~1360 lines of numerical and interaction code
(rounded-rect normal sampling, per-pixel displacement-field generation,
in-filter gradient edge, spring integration for the drag jelly, hover light and
press animation). esbuild bundles it together with `liquidGlassPresets.ts`
mechanically; only two module-boundary edits exist:

1. The source imports platform helpers from `@/utils/platform`, which is not
   part of this package. `tools/convert.cjs` substitutes an equivalent inline
   `navigator` probe. Its `liquidglasstext` import (used only by the text-glass
   variant, which this plugin does not use) is satisfied by a no-op stub.
2. Output is an IIFE (`globalName: __ShinoLiquidGlass`) so the browser module
   loader can embed it without a module resolver.

`tools/convert.cjs` fails loudly if the bundle is missing any expected new-engine
symbol (`roundedRectNormal`, `installGlassPress`, `thickness`, `buildGlassEdgeUrl`).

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

The composer seat (host `.composerSeat`, selected through the stable
`[data-composer-seat]` attribute in both active phases) is painted with the
gradient `linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-base)
0%, transparent) 50%, var(--dsw-alias-bg-base))` so the transcript fades out
into the input area.

The visual edge treatment is a single rule: `[data-glass]{ box-shadow: 0px 8px
16px rgba(40,40,40,0.2); outline: 1px solid rgba(35,35,35,0.3); }`. Because the
engine marks every glass surface with `data-glass` (including the composer's
dedicated filter layer), one rule covers all surfaces; the bright refraction
highlight itself is drawn by the SVG filter.

## Settings pages

The bundle contributes two pages to DSH's Settings panel through the
`settings.section` slot, each with a matching `settings.section.icon`:

- **Liquid glass** (id `dsh-sea-explore-liquid-glass`, droplet icon): sliders
  for refraction strength, bend width (with a px / % unit switch), glass
  thickness, edge falloff, blur and saturation, plus switches for the hover
  light and jelly effects and a "reset to defaults" action. `zh` uses the
  supplied glass-parameter wording; `en` supplies fallbacks.
- **Background image** (id `dsh-sea-explore-background`, image icon): an enable
  switch, a local file picker with thumbnail, an optional http(s) image URL,
  a cover / contain / repeat fit selector, an image opacity slider, and a
  **main page opacity** slider that tunes the `--dsw-alias-bg-base` share in
  the centre-column veil. See below.

Values are written to the same `localStorage` keys the engine reads at startup
and applied immediately through `applyLiquidGlassParams` /
`setLiquidGlassLightEnabled` / `setLiquidGlassJellyEnabled`, so changes take
effect without a reload and persist across restarts. When `gpu_preference` is
`low-power` the page shows that the effect is disabled.

### Custom background image

The **Background image** page places a picture behind the app shell so the
glass surfaces have something to refract. Pick a local image (stored in this
browser as a data URL, capped at about 1.5 MB) or paste an http(s) URL — a URL
takes precedence over an uploaded file. `cover` fills and crops, `contain`
shows the whole picture, `repeat` tiles it at natural size, and the opacity
slider controls how strongly it shows through.

**Main page opacity** controls the percentage of `--dsw-alias-bg-base` inside
the `color-mix()` that paints the centre-column veil (58% in light theme, 38%
in dark theme by default). Lower values make the veil more transparent so more
of the background image shows through; the dark-theme value is always 20 points
below the light one. The slider writes `--dsh-sea-explore-main-alpha` and
`--dsh-sea-explore-main-alpha-dark` on `<body>`, which the CSS reads directly —
no reload needed, and the value persists in `dsh_sea_explore_main_alpha`.

The image is restored at module-load time (before React renders) and applied
immediately on every change; all values live under `dsh_sea_explore_bg_*`
`localStorage` keys and survive restarts. Rendering uses one fixed-position,
`pointer-events: none` layer appended to `<body>` at `z-index: -1`, and the
`body` background is emptied only while the image is active — no host DOM is
moved. On unload the layer and its stylesheet are removed; an owner token
keeps HMR reloads from deleting the new instance's nodes.

The user bubble and `[data-dsh-easyrewrite] > .dsh-easyrewrite-bubble`
user-info bubble share one set of translucent fills (`color-mix(in srgb,
#7c9fd3 50%, transparent)` by day and `#0660c4 30%` in dark theme), so the two
look the same under the glass.

## Files

```
package.json          bundle manifest (dsh.bundle.patch + dsh.client)
cordis.patch.yml      inserts the plugin row
index.js              Host half (empty apply)
client.js             GENERATED browser bundle
src/app-body.js       hand-written plugin logic (the build input)
vendor/liquidglass.js GENERATED from folia-major shinoinject TS (the other build input)
tools/convert.cjs     bundles the TS sources into vendor JS
tools/build.cjs       assembles client.js
example-tsx/          copied reference sources + stub shims (build inputs)
locale/{en,zh}.json   Plugin Manager title and description
docs/DETAIL*.md       one-image detail documents
docs/preview.svg      feature illustration
icon.svg              plugin icon
```

## Install

Add the package directory through **Plugins** > **Add plugin** (local directory),
or install it as a bundle; the profile keeps the dependency as
`"dsh-sea-explore": "link:C:/Users/11251/dsh-plugins/dsh-sea-explore"`.
