# Changelog

All notable changes to Audhumla. Versions follow [semver](https://semver.org); before 1.0 a
breaking change bumps the minor version.

## 0.5.1 - 2026-12-10

Shared fixes for mobile action chrome, stepper motion and press feedback.

### Added

- `au-accent-press`, a press state that lights a target with the accent instead of scaling it.

### Changed

- `AuActionBar` now paints above the app's bottom navigation while keeping its measured dock
  offset.
- `AuSteps` fills each connector from both markers, rather than starting the second half at
  the middle of the gap.

## 0.5.0 - 2026-12-10

A phone's bottom navigation, and motion where it was missing.

### Added

- `AuBottomNav`: the app's main sections on a phone, as equal items pinned to the bottom.
  A pill travels to the section on screen, the active icon springs up, and an item can carry
  a badge (a dot or a short count, with its meaning read after the label). Items render
  through `as` (a router link) with a `to`, as links with `href`, or as buttons; the `icon`
  slot replaces an icon. While it shows, it publishes its measured height, safe area
  included, as `--au-dock-bottom`.
- `AuMarquee`: a line that never truncates or wraps. When it does not fit, it scrolls past
  in a loop, resting at its start before each pass and pausing under the pointer; with
  reduced motion it stays still and scrolls by hand.
- `AuCollapse`: the unfolding panel of `AuDisclosure` on its own, for an expandable piece
  with a trigger of its own (a whole card). Lazy by default; attributes land on the
  unfolding element.
- `AuBreakText`: a long string with no spaces (a file name, a path) shown whole, breaking
  right after its separators before breaking anywhere.
- `useVirtualRows`: renders only the rows of a long list that are on screen, with padding
  standing in for the rest. Rows may differ in height: each is measured once painted and
  remembered by key (`keyOf`), and rows never painted count as the mean.
- `AuSteps` `labelPosition`: `top` (the default), `bottom` or `end`.
- `delay-fast`, `delay-base`, `delay-slow` and `delay-slower` utilities from the duration
  tokens.
- Utilities: `au-press` (press feedback for an app's own tappable elements), `au-dock-pb`
  (the end of a page under a docked nav, with no space after a sticky action bar),
  `au-no-scrollbar`, `au-fade-end` and `au-dock-skirt`.

### Changed

- `AuSteps` puts each label above its marker by default, so the line between two markers
  spans the whole gap. Moving on happens in two beats: the line fills from one marker to the
  next, then the next marker lights up. Every label stays on screen; `collapse` now defaults
  to on only for labels at the `end`, the previous layout.
- `AuDisclosure` unfolds and folds its details instead of showing them in place, through
  `AuCollapse`. `panelClass` now lands on the panel inside the unfolding row.

### Fixed

- A sticky `AuActionBar` paints the canvas a little below itself, so no hairline of content
  shows between it and the nav under it at a fractional pixel ratio.

## 0.4.0 - 2026-12-10

What the reorganizer's new organize wizard needed, and a pass over every control.

### Added

- `AuActionBar`: the actions of a long screen, sticky at the bottom of the scroller, above
  the app's own bottom chrome (`--au-dock-bottom`). The main actions go at the end, a
  `start` slot at the other end, and a `status` slot holds a short line about them (why the
  next step is not available yet): between both ends on wide screens, on a row of its own
  on phones. While it is mounted it
  publishes its height (`--au-action-bar-height`) and toasts float above it.
- `AuSteps`: where a multi-step flow stands. Done steps can take you back (`navigable`), and
  on phones only the current step keeps its label.
- `AuDisclosure`: a summary that opens onto a panel (`v-model:open`), with a tone, an icon
  and a count. Its content renders on first open.
- `AuButton` slots `loader`, `icon` and `icon-end`. A busy button keeps its size: the
  spinner takes the icon's place, or covers the label when there is no icon.
- `AuChip`: `size="lg"`, `dot` (with `live`, which pulses), `icon-end`, and `leading` and
  `trailing` slots.
- `AuSpinner` `size`, from `xs` to `2xl`. `AuProgress` `indeterminate` and `size`.
- `AuInput` `clearable`. `AuAlert` `icon` and an `actions` slot. `AuSelect` items take a
  `description`, shown as a second line.
- The `au-safe-pb` and `au-float-bottom` utilities.

### Changed

- Every control answers a change of state with motion: switches stretch as they travel,
  checks and radio dots pop in, the segmented control's thumb slides between segments, tabs
  and steps bounce, and buttons, chips and options scale down when pressed. Reduced motion
  still stops them.
- Toasts on wide screens sit above `--au-dock-bottom` and a sticky `AuActionBar`.
- Listbox options are 32px tall with a fine pointer, 44px on touch screens.

### Fixed

- `AuField` no longer grows past its container when a control holds a long value (an id, a
  URL): its column can shrink, so the value truncates.
- An icon inside an `AuChip` label stays inline: a chip with an icon no longer overflows.

## 0.3.1 - 2026-12-09

What the reorganizer migration turned up.

### Added

- `AuChip` `tone="accent-2"`, for a theme's second accent (cobalt in reorganizer, ember in
  berserk). In a theme without one it falls back to the first accent.
- `AuSegmented` `block`: fills its container and gives every segment the same width.

### Changed

- `guard:utilities` also checks radius, shadow, type, motion and z-index utilities: an
  app's old `rounded-sm` or `shadow-lg` no longer passes silently once the bridge has wiped
  those scales. It also fails on a custom property read from the sources (`z-(--app-z)`,
  `var(--app-dur)` in an inline style) that nothing declares. An app that relied on such a
  variable will see a new failure.
- berserk's light second accent is a touch darker (`#A3581D`), so chip text on its tint
  clears 4.5:1.

### Fixed

- `AuSelect` outside an `AuField` takes its accessible name from `label`. Before, its
  trigger had no name.

## 0.3.0 - 2026-12-09

### Added

- Overlays. `AuDialog`: a modal `<dialog>`, centred from `md` up and a bottom sheet below
  that closes when dragged down. `AuDrawer`, `AuPopover`, `AuAdaptivePopover` (a popover
  from `md` up, a sheet below), `AuMenu` (a dropdown, or an action sheet on touch screens)
  and `AuTooltip` (fine pointers only).
- `toast()` with `AuToaster`, and `confirm()` with `AuConfirmHost`. Both hosts go once in
  the app's root component.
- `AuSelect`, `AuListbox` (search, several values, creating a missing one) and `AuTabs`.
- `useAnchoredPosition`, plus `normalizeForSearch()` and `matchesSearch()` for
  accent-insensitive matching.
- New strings in English and Spanish: `close`, `cancel`, `notifications`, `search`,
  `noResults`, `createNamed` and `choose`. An app that passes its own `AudhumlaMessages`
  object has to add them.
- Exit animations for overlays only: `animate-fade-out`, `animate-pop-out`,
  `animate-sheet-out`, `animate-drawer-out`.

### Changed

- A page under a modal dialog no longer scrolls (`:root:has(:modal)` in `base.css`).
- `useDismiss` marks the Escape it handles (`preventDefault`), so the same key isn't also
  taken as the close request of an enclosing `<dialog>`. Presses inside an element with
  `data-au-ignore-outside` never count as outside.
- `useFocusTrap` leaves alone a Tab that something else has already handled.
- `FieldContext` carries the field's `label`.
- `animate-drawer-in` reads `--au-drawer-from`, so a drawer can come in from either edge,
  in either writing direction.

## 0.2.0 - 2026-12-09

### Added

- Components. Actions: `AuButton`, `AuIconButton`, `AuIcon`, `AuSpinner`, `AuKbd`. Forms:
  `AuField`, `AuInput`, `AuTextarea`, `AuCheckbox`, `AuRadioGroup` with `AuRadio`, `AuSwitch`,
  `AuSegmented`. Display: `AuChip`, `AuCard`, `AuAlert`, `AuEmptyState`, `AuSkeleton`,
  `AuProgress`, `AuProgressRing`, `AuAvatar`, `AuAvatarStack`, `AuSeparator`,
  `AuSectionHeading`.
- Behaviours: `useDismiss`, `useLayerStack`, `usePageCovered`, `useFocusTrap`,
  `useRovingFocus`, `useListNavigation`, `useSwipeDismiss`, `useKeyboardInset`,
  `useBreakpoints`, `useMediaQuery`, `useReducedMotion`, plus `tabbables()` and
  `isAppleDevice()`.
- `provideAudhumlaLocale()` and `useAudhumlaMessages()`: the components' own strings in
  English and Spanish, or a whole message set of the app's.
- `cn()`, which knows the contract's scales.
- `rounded-inner`, half the control radius, for small shapes inside a control.
- `animate-spin` and `animate-pulse`, the two loading loops. A spinner marked
  `data-au-motion="essential"` slows down under reduced motion instead of stopping.

### Changed

- The package now depends on `class-variance-authority`, `clsx` and `tailwind-merge`.

## 0.1.0 - 2026-12-09

### Added

- The token contract: surfaces, lines, ink, accent (plus an optional second accent), states,
  scrim, focus and eight chart series, with per-theme display face, radii, shadows and grain.
- The shared core every app uses as is: Inter and JetBrains Mono, the type scale (`3xs`…`3xl`),
  durations, easings, stagger and in-page z-index.
- Seven themes: `rime` (the library's own), `berserk`, `bifrost`, `muninn`, `norna`,
  `reorganizer` and `turtletrips`, carried over from each app's current values.
- `audhumla/tailwind.css`: the Tailwind 4 bridge. It wipes Tailwind's palette and scales and
  maps every token to a semantic utility (`bg-surface`, `text-ink-muted`, `rounded-card`,
  `duration-base`…).
- `audhumla/base.css`: document defaults, focus ring, entrance keyframes, `au-metric`,
  `au-caption`, `au-stagger` and `au-noise`, and the single reduced-motion guard.
- `audhumla/fonts.css`: the shared faces, self-hosted.
- `useColorScheme()`, `applyColorScheme()` and `colorSchemeScript()`: light/dark/system with no
  flash on load, `theme-color` sync and a repaint event for canvas charts.
- The `audhumla` CLI: `tokens build` for an app's domain tokens, `guard` against raw values and
  `dark:` variants, and `guard:utilities` against utilities Tailwind dropped silently.
- Contract tests that measure WCAG contrast for every theme and scheme.

### Changed

Compared with each app's current values, to clear the contract's contrast checks:

- berserk light: danger `#C74436` → `#BB3E30`, and a lighter accent tint.
- norna light: success and warning darkened (lightness 0.56 → 0.52 and 0.53).
- turtletrips: accent emerald-600 → emerald-700 and danger red-600 → red-700 in light; a
  lighter danger tint in dark.
- bifrost: muted and faint ink raised from 50%/32% to 62%/42% opacity; danger and success
  lightened as text (the status dots keep their own colours).
- Chart series 6: `#008300` → `#0a8a0a`, which stays above 3:1 on slate surfaces.
