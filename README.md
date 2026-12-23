<p align="center">
  <img src="docs/logo.svg" width="96" alt="Audhumla logo" />
</p>

<h1 align="center">Audhumla</h1>

<p align="center">
  The shared UI library that feeds every app.
</p>

<p align="center">
  <a href="https://github.com/zurdi15/audhumla/actions/workflows/ci.yml"><img src="https://github.com/zurdi15/audhumla/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI" /></a>
  <a href="https://github.com/zurdi15/audhumla/tags"><img src="https://img.shields.io/github/v/tag/zurdi15/audhumla?sort=semver&amp;label=release&amp;color=orange" alt="Release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/zurdi15/audhumla" alt="License" /></a>
</p>

> Before the gods there was Auðumbla, the cosmic cow. Her milk fed Ymir, the first
> giant, and she licked Búri, the first of the gods, out of the salty rime ice.

Audhumla is the shared UI library of the [zurdi15](https://github.com/zurdi15) apps. It has a
theme for each of norna, bifrost, berserk, turtletrips, muninn and reorganizer (muninn and
reorganizer run on it today), and each one is carved out of the same block:

- **One token contract.** Every component reads the same semantic names (`surface`, `ink-muted`,
  `accent`, `radius-card`…), so any theme that fills the contract drives every component.
- **A theme per app.** Each app keeps its own identity (palette, display face, radii,
  texture) through its theme. Rime is the library's own theme.
- **A shared base.** All apps share the body and mono faces (Inter, JetBrains Mono), the type
  scale, the motion language and the shape of the components: one family, distinct characters.
- **Guards, not guidelines.** The contract tests measure WCAG contrast for every theme and
  scheme; the CLI fails an app's build on raw values that skip the tokens.

Vue 3 and Tailwind CSS 4. Components land from 0.2.0 (see the [roadmap](#roadmap)).

## Screenshots

<p align="center">
  <img src="docs/screenshots/theme-rime.png" alt="Rime, the library's own theme: the visual language and its tokens" width="100%" />
</p>

<table align="center">
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/theme-bifrost.png" alt="Time series in the Bifrost theme" /><br /><sub>Bifrost</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/theme-berserk.png" alt="Cards in the Berserk theme" /><br /><sub>Berserk</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/theme-muninn.png" alt="Calendar in the Muninn theme" /><br /><sub>Muninn</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/theme-turtletrips.png" alt="Form fields in the Turtle Trips theme" /><br /><sub>Turtle Trips</sub></td>
  </tr>
</table>

## Install

```sh
npm install audhumla
```

Peer dependencies: `vue ^3.5` and `tailwindcss ^4.1` (with `@tailwindcss/vite`).
The CLI needs Node 22.18 or newer (it loads TypeScript token files natively).

## Use it in an app

```css
/* src/main.css */
@import "tailwindcss";
@import "audhumla/tailwind.css";        /* the bridge: token utilities, Tailwind palette wiped */
@import "audhumla/fonts.css";           /* Inter + JetBrains Mono, self-hosted */
@import "audhumla/base.css";            /* document defaults and focus ring, plus motion.css */
@import "audhumla/themes/berserk.css";  /* the app's identity, with its display face */
```

Then write semantic utilities only:

```html
<section class="rounded-card border border-line bg-surface shadow-raised">
  <p class="au-caption">Volume</p>
  <h2 class="font-display text-2xl">Week 32</h2>
  <span class="au-metric text-accent">12,480 kg</span>
</section>
```

`bg-red-500` and friends don't exist: the bridge wipes Tailwind's palette and scales, so a
utility can only use a contract token.

### Components

```vue
<script setup lang="ts">
import { AuButton, AuField, AuInput } from 'audhumla'
import { Save } from '@lucide/vue'
</script>

<template>
  <AuField label="Trip name" hint="Shown on the card." :error="errors.name">
    <AuInput v-model="name" />
  </AuField>
  <AuButton variant="primary" :icon="Save" :loading="saving" type="submit">Save</AuButton>
</template>
```

| Group | Components |
| --- | --- |
| Actions | `AuButton` `AuIconButton` `AuIcon` `AuSpinner` `AuKbd` |
| Forms | `AuField` `AuInput` `AuTextarea` `AuCheckbox` `AuRadioGroup` + `AuRadio` `AuSwitch` `AuSegmented` `AuDropzone` |
| Display | `AuChip` `AuCard` `AuAlert` `AuDisclosure` `AuCollapse` `AuMarquee` `AuBreakText` `AuEmptyState` `AuSkeleton` `AuProgress` `AuProgressRing` `AuAvatar` `AuAvatarStack` `AuSeparator` `AuSectionHeading` `AuColorDot` `AuThreads` `AuAnimatedNumber` `AuSegmentedProgress` `AuListRow` `AuStatusDot` `AuRelativeTime` `AuLogView` `AuMedia` `AuAnimatedText` `AuMultiSelect` `AuAutoComplete` `AuDataTable` `AuPaginator` `AuNumberInput` `AuPasswordInput` |
| Data (SVG, no dependencies) | `AuTimeSeries` `AuSparkline` `AuGauge` |
| Charts (`audhumla/chart`, needs `uplot`) | `AuChart` `AuHeatmap` |
| Layout | `AuActionBar` `AuSteps` `AuBottomNav` `AuLoginScreen` `AuPullToRefresh` |
| Overlays | `AuDialog` `AuDrawer` `AuPopover` `AuAdaptivePopover` `AuMenu` `AuContextMenu` `AuTooltip` `AuToaster` + `toast()` `AuConfirmHost` + `confirm()` |
| Pickers and navigation | `AuSelect` `AuListbox` `AuTabs` `AuCalendar` `AuColorSwatches` `AuDateField` `AuDateRangeField` `AuTimeField` `AuStepper` |

They all follow the same conventions:

- `variant` is the weight (`primary`, `secondary`, `ghost`), `tone` the meaning (`danger`,
  `success`…), `size` is `sm | md | lg`.
- `v-model` for values. `class` is merged with `cn()`, so a utility you pass replaces the
  component's own: `class="rounded-pill"` beats `rounded-ctl`.
- `as` renders another element or component: `<AuButton :as="RouterLink" to="/trips">`.
- Accessible names are required props: `AuIconButton` `label`, `AuSegmented` and
  `AuRadioGroup` `label`.
- Icons are components (`:icon="Check"`): lucide, an app's own SVGs, anything that takes
  `stroke-width`. The library draws its few glyphs itself and depends on no icon set.
- Inside an `AuField`, a control picks up its id, description, invalid and required state.
- Overlays take `v-model:open` and a `trigger` slot; whatever you put there (a button, an
  `AuButton`, a link) becomes the trigger itself, with no wrapper.
- A busy `AuButton` keeps its size: the spinner takes its icon's place, or covers the
  label when it has none. The `loader`, `icon` and `icon-end` slots take your own.

The signed-out screen is the same in every app: `AuLoginScreen` takes the app's icon, name
and tagline, and its buttons go in the slot.

```vue
<AuLoginScreen title="Muninn" description="Tu memoria personal" logo="/icon-192.png">
  <AuButton as="a" href="/api/auth/login" variant="primary" size="lg" block :icon="LogIn">SSO</AuButton>
</AuLoginScreen>
```

On phones, `AuBottomNav` holds the app's main sections: equal items at the bottom, with a
pill that travels to the section on screen. Give it `:as="RouterLink"` and a `to` per item;
a `badge` (a dot or a short count) sits on an item's icon. Hide it from `sm` up with a class
(`class="sm:hidden"`).

Build the app's frame on the box fixed chrome uses (`fixed inset-0`), with one scroller and
the nav in the flow after it (`:fixed="false"`). The scroller then ends exactly where the
nav starts, whatever the browser's toolbar does. A frame sized in `100dvh` with the nav
fixed over it can disagree with the nav on a phone, while the toolbar slides or with the
address bar at the bottom, and whatever sticks to the bottom of the scroller slips behind
the nav or leaves a gap above it.

```vue
<div class="fixed inset-0 flex flex-col">
  <main class="min-h-0 flex-1 overflow-y-auto">…</main>
  <AuBottomNav
    class="sm:hidden"
    :fixed="false"
    :items="[{ value: 'trips', label: 'Trips', icon: Map, to: { name: 'trips' } }, …]"
    :active="route.name"
    :as="RouterLink"
  />
</div>
```

While it shows, the nav publishes its height, safe area included, as `--au-dock-height`:
toasts clear it and the home indicator is left to it. Fixed over the page (the default), it
also publishes `--au-dock-bottom`, the part of the scroller it covers, for the page and a
sticky bar to clear; in the flow it covers nothing and that stays 0.

A screen whose actions should stay within reach ends with an `AuActionBar`. It sticks to the
bottom of the scroller, right on top of whatever sits in `--au-dock-bottom` (a fixed
`AuBottomNav`, or the height of the app's own fixed chrome, safe area included), and leave no
padding after the bar, or it jumps when the scroll reaches the end. Its `start` slot holds a
Back button or a count, and its `status` slot a short line about the actions, which gets a
row of its own on phones:

```vue
<AuActionBar>
  <template #start><AuButton :icon="ArrowLeft">Back</AuButton></template>
  <template v-if="uploading" #status>Waiting for {{ left }} uploads</template>
  <AuButton variant="primary" :disabled="uploading">Preview</AuButton>
</AuActionBar>
```

While a sticky bar is on screen, toasts float above it.

A line that must not be cut short (a path, a long file name) goes in an `AuMarquee`: when
it does not fit, it scrolls past in a loop instead of truncating or wrapping. Where it may
wrap instead, `AuBreakText` shows it whole and breaks it right after its separators
(`PXL_20261210_` / `183245123.jpg`) before breaking it anywhere.

`AuSteps` shows where a multi-step flow stands. Moving on, the line from the step behind
fills in one stroke from its marker to the next, and then the next marker lights up; going
back, the line retracts first. With `navigable`, finished steps take the user back to them.

Files come in through an `AuDropzone`: a large target that opens the system picker and takes
files dropped on it, lighting up with the accent while pressed or while files are dragged
over it. Once files are in, `compact` makes it one row.

```vue
<AuDropzone label="Add photos and videos" hint="or drop them here" accept="image/*,video/*" :compact="hasFiles" @files="enqueue" />
```

A long transfer should never look stuck: give its `AuProgress` `live` while it moves (a
light sweeps along the filled part now and then), measure its pace with `useRate`, and write
it with the formatters, in the reader's language:

```ts
import { formatBytes, formatDuration, formatRate, useRate } from 'audhumla'

const { rate, remaining } = useRate(() => sentBytes.value, { active: uploading, total: totalBytes })
// "240 MB of 1.6 GB · 12.3 MB/s · ~2 min left"
const line = computed(() => [
  `${formatBytes(sentBytes.value, locale)} of ${formatBytes(totalBytes, locale)}`,
  formatRate(rate.value, locale),
  `~${formatDuration(remaining.value ?? 0, locale, { estimate: true })} left`,
].join(' · '))
```

`AuDisclosure` unfolds its details; for an expandable piece with a trigger of its own (a
whole card), `AuCollapse` is that same unfolding panel on its own:

```vue
<button :aria-expanded="open" aria-controls="job-42" @click="open = !open">…</button>
<AuCollapse id="job-42" :open="open" class="border-t border-line p-4">…</AuCollapse>
```

Utilities for an app's own markup, from `motion.css` (`base.css` imports it; an app with its own document styles imports only `audhumla/motion.css`):

| Utility | What it does |
| --- | --- |
| `au-press` | An element that is not an `AuButton` (a card, a row, a chip) gives a little under the finger |
| `au-accent-press` | A large target lights up with the accent when pressed, and fades back slowly; `data-au-lit` holds the light |
| `au-dock-pb` | The end of the page in the scroller: room for a fixed `AuBottomNav` (none in the flow) and a breath, or nothing more when the page ends in an `AuActionBar` |
| `au-safe-pb` | Bottom padding that clears the home indicator, unless a bottom nav below already does |
| `au-safe-top` `au-safe-bottom` `au-safe-start` `au-safe-end` | Padding exactly the size of a safe area, one per side |
| `au-thread` | A 1px line that fills the rest of a row after a heading |
| `au-no-callout` | Keeps iOS from showing its link and image callout on a long-press target |
| `au-float-bottom` | Bottom offset for what floats over the page, clear of the bottom nav and an action bar |
| `au-no-scrollbar` | A row that scrolls sideways with no scrollbar |
| `au-stagger` | Children rise in one after another (set `--i` on each) |

Overlays are built on the platform: `AuDialog` and `AuDrawer` are modal `<dialog>`s, and
popovers, menus, selects and tooltips are `popover="manual"` panels in the top layer, so
nothing clips them and no z-index is involved. Escape and a press outside close the topmost
layer only. With a fine pointer and from `md` up, `AuDialog` is a centred panel and `AuMenu`
a dropdown; on phones they become sheets you can drag down, and tooltips stay out of the way.

`toast()` and `confirm()` are plain functions; their hosts go once in the root component:

```vue
<!-- App.vue -->
<template>
  <RouterView />
  <AuToaster />
  <AuConfirmHost />
</template>
```

```ts
import { confirm, toast } from 'audhumla'

toast.success('Saved')
toast('Trip archived', { action: { label: 'Undo', onClick: restore } })
if (await confirm({ title: 'Delete this trip?', confirmLabel: 'Delete', tone: 'danger' })) remove()
```

The strings components write themselves ("Dismiss", "Remove Urgent", "3 more") come in
English and Spanish:

```ts
// App.vue
import { provideAudhumlaLocale } from 'audhumla'

provideAudhumlaLocale(() => locale.value) // 'en' | 'es' | a whole AudhumlaMessages object
```

`cn()` is exported for an app's own components: it knows the contract's scales, so
`cn('text-sm', 'text-2xs')` keeps `text-2xs` and `cn('rounded-ctl', 'rounded-card')` keeps
`rounded-card`.

### Behaviours

The composables the components are built on, for an app's own pieces:

| Composable | What it does |
| --- | --- |
| `useDocumentTitle` | Names the tab `Page \| App`: `useDocumentTitle('Home', 'Muninn')` |
| `useDismiss` | Escape and outside press close a layer, only the topmost one (`useLayerStack` underneath) |
| `useFocusTrap` | Keeps Tab inside a non-modal panel and gives focus back on close |
| `useRovingFocus` | Arrow keys across a group that is one Tab stop, mirrored in RTL |
| `useListNavigation` | The combobox pattern: arrows and Enter in a search box over a list |
| `useAnchoredPosition` | Keeps a fixed panel next to its anchor: flips, shifts, follows scrolling |
| `useSwipeDismiss` | Drag a bottom sheet down to close it |
| `useSwipeAction` | Swipe a list row sideways to act on it, with the row following the finger |
| `useAnimatedNumber` | A number that counts up to its source, honouring reduced motion |
| `useLongPress` | Runs a handler when a touch rests on an element, and swallows the click that follows |
| `useKeyboardInset` | Height of the iOS on-screen keyboard, to keep sheets above it |
| `useBreakpoints` `useMediaQuery` `useReducedMotion` | Media queries, at the widths of Tailwind's `md` and `lg` |
| `usePageCovered` | Whether a layer covers the page, including its exit animation |
| `useVirtualRows` | Renders only the rows of a long list on screen; rows may differ in height |
| `useRate` | The smoothed pace of a growing count (bytes sent) and the time left at that pace |

And plain functions: `formatBytes`, `formatRate` and `formatDuration` write sizes ("4,8 MB",
powers of 1000), speeds ("12,3 MB/s") and lengths of time ("1 h 5 min") through `Intl`, in
the locale you pass.

### Light, dark and system

A theme ships one or both schemes. With both, the default scheme sits on `:root`, the other
applies on `<html data-scheme="…">` or, with no explicit choice, when the OS prefers it. So
"system" needs no JavaScript at all.

```ts
import { useColorScheme } from 'audhumla'

const { preference, scheme, setPreference } = useColorScheme({ storageKey: 'berserk:theme' })
setPreference('light') // 'light' | 'dark' | 'system'
```

`setPreference` persists the choice (pass `storageKey: null` if the app stores it in its own
database), syncs `<meta name="theme-color">` with the canvas token, and fires
`au:color-scheme-change` on `window` so canvas charts can repaint.

To avoid a flash of the wrong scheme, inline the script from `colorSchemeScript(key)` in
`<head>`, before any stylesheet:

```html
<script>(function(){try{var p=localStorage.getItem("berserk:theme");if(p==='light'||p==='dark')document.documentElement.dataset.scheme=p}catch(e){}})()</script>
```

### Domain tokens

Values only one app needs (turtletrips' lodging violet, bifrost's metric colours) stay in the
app, under its own prefix, with the same scheme switching:

```ts
// src/tokens.ts
import { defineTokens } from 'audhumla/tokens'

export default defineTokens({
  prefix: 'tt',
  defaultScheme: 'light',
  schemes: {
    light: { lodging: '#7c3aed', 'lodging-tint': '#f5f3ff' },
    dark: { lodging: '#a78bfa', 'lodging-tint': 'rgb(76 29 149 / 0.35)' },
  },
})
```

```sh
npx audhumla tokens build src/tokens.ts   # → src/tokens.css, imported after the theme
```

### Guards

```sh
npx audhumla guard                 # raw hex, raw cubic-bezier(), [13px], dark: variants
npx audhumla guard:utilities       # after a build: utilities Tailwind dropped, variables never declared
```

Run them in `npm run build` and in CI. A line containing `audhumla-guard-ignore` is skipped;
say why on the same line.

## The contract

| Group | Tokens |
| --- | --- |
| Surfaces | `canvas` `surface` `surface-raised` `surface-sunken` |
| Lines and ink | `line` `line-strong` `ink-strong` `ink` `ink-muted` `ink-faint` |
| Accent | `accent` `accent-hover` `accent-subtle` `accent-glow` `on-accent`, optional `accent-2` `accent-2-subtle` |
| States | `success` `warning` `danger` `info`, each with `-subtle`, and `on-state` |
| Overlay and focus | `scrim` `focus` |
| Data | `chart-1` … `chart-8` `chart-grid` |
| Per theme | `font-display`, radii `ctl` `card` `sheet` (and `inner`, half of `ctl`), shadows `raised` `overlay` `glow`, `noise` |
| Shared core | `font-body` `font-mono`, type scale `3xs`…`3xl`, durations `fast` `base` `slow` `slower`, easings `out` `in-out` `spring` `bounce`, `z-sticky` `z-nav`, `radius-pill` |

Every colour is checked in every scheme: body text at 7:1, secondary text, accents and states
at 4.5:1 (also inside their own tinted alerts), focus rings, hints and chart series at 3:1.

## Themes

| Theme | Identity | Schemes |
| --- | --- | --- |
| `rime` | Milk snow and frost night, glacier accent, horn ochre | light, dark |
| `berserk` | Norse-futurist slabs, aurora accent, ember for records, Chakra Petch | dark, light |
| `bifrost` | The bridge at night, glass hairlines, Schibsted Grotesk | dark, light |
| `muninn` | Near-black zinc, warm hairlines, ember orange | dark |
| `norna` | Snow and polar night, Fjord steel accent, runic radii, IBM Plex Sans | light, dark |
| `reorganizer` | Darkroom: neutral greys, amber for photos, cobalt for video, Space Grotesk | dark, light |
| `turtletrips` | Slate neutrals, emerald brand, friendly radii | light, dark |

## Roadmap

- **0.1** Tokens and themes: the contract, seven themes, generator, Tailwind bridge, base
  layer, colour-scheme runtime, CLI guards, catalogue.
- **0.2** Behaviours and the first primitives: actions, form controls and display
  components, with English and Spanish strings.
- **0.3** Overlays on the web platform (`<dialog>`, the Popover API): dialogs and sheets,
  drawer, popovers, menus, tooltips, toasts, `confirm()`, select, listbox, tabs.
- Then the apps migrate one by one, reorganizer first, and the library grows with them
  (date and time fields, charts, app-shell pieces).

## Development

```sh
mise install            # Node and pnpm, pinned in mise.toml
pnpm install
pnpm dev                # the catalogue (Storybook) on :6006, theme and scheme in the toolbar
pnpm test               # contract, generator, CSS and CLI tests
pnpm lint && pnpm guard && pnpm typecheck
pnpm build              # dist/: JS, types, theme stylesheets, bridge
```

## License

MIT — see [LICENSE](LICENSE).
