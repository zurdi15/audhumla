# Audhumla: agent instructions

The shared UI library for every zurdi15 app (norna, bifrost, berserk, turtletrips, muninn,
reorganizer). Vue 3 + Tailwind CSS 4, published to npm as `audhumla`. Everything is in
English: code, comments, docs, commits and the CHANGELOG.

## Layout

- `src/tokens/`: the token contract (`contract.ts`), the shared core (`core.ts`), the
  generator (`generate.ts`), `defineTheme`/`defineTokens` (`define.ts`) and the Tailwind
  bridge (`bridge.ts`).
- `src/themes/`: one file per app theme plus `rime.ts`, the library's own.
- `src/css/`: `base.css` (document defaults, focus ring) and `motion.css` (`au-*` utilities, keyframes, the single
  reduced-motion guard) and `fonts.css`.
- `src/behaviors/`: composables (`useColorScheme`, layers and dismissal, focus, media queries).
- `src/components/`: `Au*` components, one folder each, with their variants and contexts;
  `icons/` holds the few glyphs the library draws itself; tests in `__tests__/`.
- `src/i18n/`: the strings components write themselves, in English and Spanish.
- `src/utils/cn.ts`: `cn()`, tailwind-merge taught the contract's scales.
- `src/cli/`: the `audhumla` bin (`tokens build`, `guard`, `guard:utilities`).
- `scripts/build-css.ts`: renders themes and the bridge to `generated/` (local) or `dist/`.
- `.storybook/` + `src/stories/`: the catalogue. Toolbar picks theme and scheme.

## Rules

- **The contract is the API.** Components only use contract tokens. Adding or renaming a key
  is a breaking change for every theme and app: bump accordingly and say so in the CHANGELOG.
- **Theme colours are literal** (hex, `rgb()`, `oklch()`): no `var()`, no `color-mix()`, so the
  contract tests can measure them. Compute derived tints once and write the result down.
- **Contrast is tested, not promised.** `src/tokens/__tests__/contract.spec.ts` checks every
  theme and scheme. If a value fails, change the value (keep the hue, move lightness); never
  lower a threshold to make a theme pass.
- **No raw values outside `src/tokens` and `src/themes`.** `pnpm guard` enforces it.
- **Motion:** `transform`/`opacity` only, durations and easings from tokens. Keyframes are
  for entrances; overlays also animate out (a sheet that vanishes in place breaks the sense of
  a physical panel), and their `-out` keyframes have only a `to` frame, so a half-dragged
  sheet leaves from where it is. The other keyframes are the loops: work going on
  (`animate-spin`, `animate-pulse`, `animate-indeterminate`, the `animate-sheen` of a live
  progress bar) and a line too long for its box (`animate-marquee`). The one layout property
  that moves is a disclosure's row (`grid-template-rows` from `0fr`): details that unfold
  have no transform equivalent.
- **Every change of state moves.** A control that toggles, selects or presses answers with a
  transition, not a keyframe, so a change midway reverses from where it is: presses scale
  down (`active:scale-*`), what appears pops with `ease-bounce` (a check, a radio dot, a
  segmented thumb sliding over), what follows travels with `ease-spring`. Keep the same
  elements across states (lay a button over, toggle `disabled`); never swap the tag with
  `<component :is>`: Vue rebuilds what it swaps, and the new element takes its state without
  a transition. One `prefers-reduced-motion` block, in `motion.css`; a spinner or an
  indeterminate bar carries `data-au-motion="essential"` so it slows down there instead of
  stopping.
- **Class strings live under `src/components/`.** It is the only folder an app's Tailwind scans
  in `dist`, so a utility written anywhere else never reaches the app's CSS.
- **One root element, no comment at the template root.** A root comment survives in dev
  builds and turns the component into a fragment, so `class` and `aria-*` from the parent are
  lost (`structure.spec.ts` checks it).
- **Strings a component writes** go through `useAudhumlaMessages()`, in both languages.
- **Schemes redefine tokens.** Never `dark:` variants.
- **Components are custom**: no Reka, PrimeVue or other UI kit. Build on the web platform
  (`<dialog>`, the Popover API) and write behaviour by hand where it falls short.
- **API conventions** (from norna): cva variants + `cn()`, `defineModel`, `v-model:open` for
  overlays, `variant` for weight and `tone` for semantic colour, `size: sm|md|lg`, an `as` prop,
  required props for accessible names (Dialog `title`, IconButton `label`), icons passed as
  components. No native `<select>` or date/time inputs (Android WebView pickers).
- **Overlays** are `<dialog>`s and `popover="manual"` panels in the top layer, never z-index.
  They render through `usePortalTarget()`: inside the open modal dialog when there is one,
  since everything outside it is inert. Dismissal goes through `useDismiss` (one Escape, one
  layer); triggers are rendered with the internal `Slot`, so the app's element is the trigger.
- Comments explain why, not what.

## Commands

```sh
pnpm dev            # catalogue on :6006
pnpm test           # vitest (regenerates the themes first)
pnpm lint           # eslint + stylelint
pnpm guard          # raw values outside the tokens
pnpm typecheck
pnpm build          # dist/ (vite lib build + vue-tsc declarations + CSS)
pnpm publint
```

Node and pnpm come from `mise.toml`; run commands through `mise x --` if they aren't on PATH.

## Releases

Conventional Commits. A release is a `chore(release): X.Y.Z` commit that bumps
`package.json` and adds the CHANGELOG section (`## X.Y.Z - YYYY-MM-DD`, with Added / Changed
/ Fixed / Removed, written for the apps that consume the library). Then push a `vX.Y.Z` tag:
`release.yml` tests, builds, publishes to npm with provenance and creates the GitHub Release.

Before 1.0, a breaking change bumps the minor version.

## Tasks

Tracked in Norna, project "Audhumla".
