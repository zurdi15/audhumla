# Changelog

All notable changes to Audhumla. Versions follow [semver](https://semver.org); before 1.0 a
breaking change bumps the minor version.

## 0.42.0 - 2026-12-23

### Added

- `bifrost` ships a light scheme. An app that uses it and wants to stay dark needs `<html data-scheme="dark">` or `useColorScheme()`: with no explicit choice it now follows the system, as every theme with two schemes does.

## 0.41.1 - 2026-12-22

### Fixed

- `AuOtpInput` `autofocus` takes the focus also on a view reached from another one, not only while the page loads.

## 0.41.0 - 2026-12-22

### Added

- `AuOtpInput`: a one-time code, a box per digit. Typing moves on, Backspace and the arrows go back, a code pasted or offered by the phone fills them all, and `complete` fires with the last digit. Emptied after a wrong code, it starts over at the first box.
- `AuAccountMenu`: who is signed in, in the corner of a header. Their avatar opens a menu headed by their name and a `detail`, such as an email.
- `AuMenu` `description`, under the title of the action sheet, and headings (`type: 'label'`) with a `hint` and `plain`, for something with a name of its own instead of a section's caption.

## 0.40.0 - 2026-12-22

### Added

- `AuTopNav`: the app's main sections in its header, the wide counterpart of `AuBottomNav` with the same items. An indicator travels to the section on screen, as a `dash`, a `line` on the header's border or a `pill` in a capsule. `:labels="false"` leaves the icons, named by tooltips, and the `item` slot hands a section whole to the app.
- `AuBottomNav` `glass`: the page shows blurred through the bar. Under an open sheet it turns solid, since a blur there flickers on Android.
- `AuSidebar` `accent`: the page on screen is marked in the accent, with an edge, instead of as a raised card.

## 0.39.0 - 2026-12-22

The app shell, taken out of norna: the frame, the sidebar, the page header and the command palette.

### Added

- `AuAppShell`: the frame every page sits in. A link to skip the navigation, the sidebar beside the page from `lg` up and in a drawer below (`v-model:drawer`), the page, a panel beside it and the bottom nav.
- `AuSidebar`, `AuNavSection` and `AuNavItem`: the app's sections down the side, with a header, a part that scrolls and a foot. `collapsed` turns it into a rail of icons and its items follow by themselves. An item takes an icon or a `color` dot, a quiet `count` or a loud `badge`, and any router link through `as`.
- `AuPageHeader`: the way back, a caption, the title and the actions, at the top while the page scrolls. `large` gives phones a big title below the bar.
- `AuCommandPalette`: the app's commands in groups, found by label or `keywords`, run with Enter. With `v-model:query` the app can answer the empty search itself, such as with recent items.
- `AuBottomNav` `floating`: a card over the edge instead of a bar across it, and `:labels="false"` for icons only.
- `AuBottomNav` items take `primary`, the bar's main action, and `menu`, the sections that don't fit, opened over the bar. An item with neither `to` nor `href` is a button, also among router links.
- `useKeyboardOpen()`: whether the on-screen keyboard is up, also where Android does not report it.

### Changed

- `AuBottomNav` goes away while the on-screen keyboard is up: it would sit on top of the field being typed in.

## 0.38.0 - 2026-12-22

### Added

- `AuButton` `variant="link"`: an action inside or under text, underlined and with no box, in the accent or `tone="danger"`.
- `AuIconButton` `round`: a circle instead of the theme's corners, for the arrows of a carousel or over a picture.
- `AuChip` `round`: a pill instead of the theme's corners.

## 0.37.1 - 2026-12-22

### Fixed

- List props (`items`, `tabs`, `steps`, `rows`, `columns`, `series`, `swatches`…) take readonly arrays. An app's options declared `as const` no longer fail the typecheck.

## 0.37.0 - 2026-12-22

### Added

- `AuSegmented` `block="sm"` (or `"md"`): fills its row only below that breakpoint, a control that sits beside others on wider screens.
- `AuSegmented` `collapseLabels`: below `sm` (or `md`) the options with an icon show only the icon, and the label stays as their accessible name. Several options fit a phone's width.

## 0.36.0 - 2026-12-22

### Added

- `AuBarChart`: values per category as bars, one or more series side by side or `stacked`. Theme tones by default, or the app's own colours per series (`color`) or per bar (`colors`), such as a category's. Pointing at a category, touching it or reaching it with the arrow keys reads its values in the legend. Counts get whole ticks, and the bars rise from the baseline on mount.
- `AuDonutChart`: parts of a whole as a ring, with the total in the middle and a legend of each part's value and share. Pointing at a slice or its row puts that part in the middle.
- `AuTimeSeries` series take `area`: a fill down to the axis, for a running total.
- `tickFormat` on `AuTimeSeries` and `AuBarChart`: formats the axis alone, so round ticks can go without the decimals a reading needs.
- `animate-grow-in`: an entrance that rises from the element's origin, for bars.

## 0.35.0 - 2026-12-22

### Added

- `toCssColor()`: a stored colour as CSS. Hex is read as `toCssHex` reads it, and a colour function such as `oklch(…)`, `rgb(…)` or `hsl(…)` passes as it is. Apps on Tailwind 4 store their palette in `oklch()`.

### Changed

- `AuColorDot`, `AuAvatar` `color` and `AuColorSwatches` take colour functions as well as hex. Before, an `oklch()` dot fell back to the neutral tone.
- `contrastInk()` also reads `rgb()`, `oklch()` and `oklab()`.

## 0.34.0 - 2026-12-22

### Added

- `AuField` `hint` slot: a hint with markup, such as an icon or a link. The control points at it like at the `hint` text.
- `AuMenu` items take `hint`, a second, fainter line under the label for when the name is not enough.
- `AuMenu` items take `href` (and `download`): the item is a link, such as a file to download, and `onSelect` becomes optional.
- `AuButton` `count`: a number after the label, such as the filters in use. It stays visible when `collapseLabel` hides the label, and reads on a primary button too.
- `AuAvatar` `color`: a colour from the app's data behind the initials, which take black or white, whichever reads on it.
- `AuAvatar` `imageStyle`: applied to the picture, for an `object-position` that keeps the face in the circle.
- `AuAvatar` `size="3xl"`, 6rem, for a profile page.
- `AuMedia` `imageClass`: classes for the picture itself, such as a zoom on the parent's hover, a fade-out mask, or a height of its own.

### Changed

- `AuMedia` without `previewSrc`: a shimmer holds the place until the picture has loaded, and the picture fades in, instead of popping in over an empty box.

## 0.33.0 - 2026-12-22

### Added

- `AuButton` and `AuIconButton` `pressed`: makes the button a toggle. It sets `aria-pressed`, and a pressed button takes the accent, also under the pointer. Use it for an on/off choice that reads as a button, such as a picker of glyphs.

## 0.32.0 - 2026-12-22

### Added

- `AuCheckbox` `size="lg"`: a bigger box for a check that is the row's main action, such as marking a set or a task done.
- `AuCheckbox` `celebrate`: for a check that completes something. The fill springs in, the tick draws itself and the box glows. All of it is transitions, so nothing plays on first paint.

### Fixed

- `AuCheckbox` stays in step with its model: when the parent refuses or defers a change (it deletes the row, or saves first), the box goes back to showing the parent's value instead of keeping the click.

## 0.31.0 - 2026-12-22

### Added

- `AuListbox` `itemSearch`: what the search matches, when an item should be found by more than its label (a synonym, its name in another language).
- `AuListbox` `filters` slot: controls that narrow the list, such as a category select, on the search box's row.
- `AuListbox` `listClass`: sizes the scrolling list, e.g. `max-h-none flex-1` to fill a sheet.
- `AuListbox` `autofocus` (on by default): turn it off where a phone keyboard popping up on open would hide the list.

## 0.30.0 - 2026-12-22

### Added

- `AuMenu` items take `tone: 'accent'`, for the suggested action or the current page.
- `AuMenu` items take `count` (a number or a short text), shown after the label.

## 0.29.0 - 2026-12-22

### Added

- `AuTabs` `align="center"`: the tabs sit in the middle of their rule, for a page's top-level switch.
- `AuTabs` `variant="caps"`: uppercase, tracked labels with the active tab in the accent.
- `AuTab` `count` also takes a short text, such as `10/14` (running of total).

## 0.28.1 - 2026-12-22

### Fixed

- `AuTimeSeries`: the value axis always reaches the highest value. A series up to 49 got ticks 0, 20, 40 and was drawn above the plot; it now gets 0, 20, 40, 60. `niceTicks()` changes the same way.

## 0.28.0 - 2026-12-20

### Added

- `AuTimeSeries`: values over time in SVG, one or more series in the contract's `chart-*` colours (or a state tone), so it follows the colour scheme without repainting. `null` values break the line; a series with `min` and `max` gets a band. The axes take round ticks, `min`/`max` pin the values and `start`/`end` the time window. Dragging across the plot, hovering, or the arrow keys once it is focused read a moment in the legend, which otherwise shows the newest values; vertical drags still scroll the page. It needs no `uplot`, unlike `AuChart` in `audhumla/chart`.
- `AuSparkline`: a trend line without axes, decorative unless it gets a `label`.
- `AuGauge`: a 270° dial (`role="meter"`) with the number and a caption in the middle; past `warnAt` and `dangerAt` the arc turns warning and danger, and both marks sit on the track.
- `niceTicks()` and the `AuSeriesTone` type are exported too.
- Messages: `noData`. An app that passes its own `AudhumlaMessages` object must add it.

### Changed

- `AuProgress` `thresholds` also takes `{ warning, danger }` fractions, for a quota that is in danger before it is full. `true` keeps 0.8 and 1.

## 0.27.0 - 2026-12-20

### Added

- `AuListRow` `leadingAction` and `trailingAction` (`{ label, icon?, tone?, onAction }`): on a touch screen, swiping the row right or left past 40% of its width and letting go runs the action, over a backdrop in its tone. Each action is also a button that keyboard and screen reader users reach after the row. A row without actions renders exactly as before.
- `AuPullToRefresh`: a scroller that reloads when pulled down from its top. `@refresh` may return a promise; the spinner stays until it settles. `refresh()` is exposed for a button that does the same.
- `AuStatusDot`: a dot in a chip tone with a required `label` for assistive tech; `live` pulses.
- `AuLogView`: log lines in mono with tabular timestamps, ANSI escapes stripped, only the newest `max` lines drawn (5000 by default), `v-model:wrap`, copy, and it follows the tail until scrolled up, when a button brings it back. `stripAnsi()` is exported too.
- `AuRelativeTime`: a `<time>` that reads "5 minutes ago" in the components' language and refreshes every minute; `formatRelativeTime()` is exported too.
- `useSwipeAction` `threshold` accepts a function, read when each swipe starts.
- Messages: `refreshing`, `wrapLines`, `copyLog`, `copied`, `jumpToEnd`, `earlierLines`. An app that passes its own `AudhumlaMessages` object must add them.

## 0.26.1 - 2026-12-12

### Fixed

- `AuTabs` no longer scrolls vertically inside its tab strip: scrolling sideways made the other axis scrollable too.

## 0.26.0 - 2026-12-12

### Added

- `AuDialog` `icon` and `iconTone` (`accent` | `danger`): a glyph in a tinted badge before the title.

### Changed

- `confirm()` draws its `icon` through that badge, beside the title, instead of as a lone glyph below the message.

## 0.25.1 - 2026-12-12

### Changed

- The selected option of a listbox (`AuSelect`, `AuMultiSelect`, `AuAutoComplete`) is tinted and set in medium weight, not only marked with a check, so the current choice reads at a glance in a bottom sheet.

## 0.25.0 - 2026-12-12

### Changed

- Bottom sheets and side drawers open over 450ms on a new `--au-ease-sheet` curve instead of 320ms on `--au-ease-spring`. The old curve covered 57% of the travel in the first 50ms and then sat still, which on a phone felt like the sheet slamming into place. New tokens: `--au-dur-sheet`, `--au-ease-sheet`.

## 0.24.1 - 2026-12-12

### Fixed

- `AuStepper` `compact` buttons measure like the other controls (36px, 40px under a coarse pointer) instead of 32px, so a compact stepper lines up with the fields and buttons beside it.

## 0.24.0 - 2026-12-12

### Changed

- One height for every control, so a button, a field, a select and a segmented control line up in a row: `sm` 32px, `md` 36px (40px under a coarse pointer), `lg` 44px. Buttons grow from 34px to 36px (`sm` from 28px to 32px), fields under a coarse pointer shrink from 44px to 40px, and `AuSegmented` and `AuMultiSelect` measure the same as the rest from the outside.

## 0.23.0 - 2026-12-12

### Added

- `AuNumberInput` takes `currency` (an ISO 4217 code): it shows the amount as money for the locale, with the currency's own digits unless you set them, and edits the bare number.
- `AuButton` takes `collapseLabel` (`true`, `'sm'` or `'md'`): below that width only the icon shows and the label stays as the accessible name.
- `confirm()` takes an `icon`, drawn above the question and tinted by its tone.

### Changed

- `minFractionDigits` of `AuNumberInput` is unset by default (it was 0); without a currency it still means 0.

## 0.22.0 - 2026-12-12

### Added

- `AuDataTable` groups rows with `groupBy`: a heading row, drawn by the `group` slot, opens each run of rows that share a key.

### Changed

- The page size of `AuDataTable` is a model (`v-model:page-size`), so the app can read it and jump to the page of a row.

## 0.21.0 - 2026-12-12

### Added

- `AuPopover` takes `anchorTo`: an element outside the component to hang the panel from, so one panel can serve many rows.

## 0.20.0 - 2026-12-12

### Added

- `AuMultiSelect` takes items that carry more than a value and a label, and its `item` slot draws a row of the list and its `chip` slot a chosen one (with `remove`).

### Changed

- The trigger of `AuMultiSelect` is a `combobox` element, so a chip can hold its own remove button; chips are removable one by one.

## 0.19.2 - 2026-12-12

### Changed

- `AuSelect` items may carry more than a value and a label (a colour, an owner), and the `item` and `value` slots get them back typed. The `value` slot is always drawn, with the chosen item or none, so a value that matches no option can still be shown.

## 0.19.1 - 2026-12-12

### Added

- `AuSelect` takes `null` as a value ("none"), and draws a row of the list from an `item` slot and the choice on the trigger from a `value` slot.

## 0.19.0 - 2026-12-12

### Added

- `AuNumberInput`: a number field for amounts and measures; shows what you type, takes a comma or a point, and formats and clamps on leaving.
- `AuPasswordInput`: a password field with an eye that shows what is typed.
- `AuIconButton` draws its glyph from an `icon` slot when no `icon` component is given, for icon fonts.
- Messages `showPassword` and `hidePassword`; the `EyeGlyph` and `EyeOffGlyph` glyphs.

## 0.18.0 - 2026-12-12

### Added

- `AuMultiSelect`: picks several values, with the list open while choosing, chips or a comma line on the trigger and a count past `maxLabels`.
- `AuAutoComplete`: a text box that asks for suggestions as you type (`search`), lists them, optionally grouped, and reports the pick (`select`); focus stays in the input.
- `AuDataTable`: header, striped rows, cell slots, checkbox selection and paging.
- `AuPaginator`: previous, next and "page / pages", with an optional rows-per-page choice.
- Messages `selectedCount`, `previousPage`, `nextPage`, `pageOf` and `rowsPerPage`.

## 0.17.1 - 2026-12-12

### Fixed

- `AuHeatmap` cells were transparent in apps: `tailwind.css` only scanned the components, so the utilities used by `audhumla/chart` were never generated.

## 0.17.0 - 2026-12-12

### Added

- `audhumla/chart`, a separate entry so the base package never pulls in a chart engine: `AuChart` (a line chart over time, drawn by uPlot, with a reveal and a touch tooltip) and `AuHeatmap` (a year of activity as twelve month grids). `uplot` is an optional peer dependency.
- `AuAnimatedText`: text that arrives letter by letter, with the `animate-letter-in` utility.
- `AuAnimatedNumber` hands its running value to a default slot, for figures that carry their own markup.

## 0.16.0 - 2026-12-12

### Added

- `AuListRow`: a row that is one big target, with a leading visual, a label and second line, trailing content and an optional chevron; a button by default, a link or RouterLink through `as`.
- `AuMedia`: an image that fades in over a blurred preview and falls back to a slot when it is missing or fails.

## 0.15.0 - 2026-12-12

### Added

- `AuColorSwatches` takes `custom` (default on): turn it off to keep the system colour picker out of an app that offers only its palette.

## 0.14.0 - 2026-12-12

### Added

- `AuField` takes `labelInside`: the label becomes the control's placeholder and stays its accessible name, for short forms where a label above every box would crowd the screen.

### Fixed

- `AuButton` registers its click guard only while it is disabled or busy. Before, every click ran two listeners, and the second was dropped whenever the clock did not advance between them (specs that freeze `Date`).

## 0.13.0 - 2026-12-12

### Added

- `AuTooltip` takes `tap`: a tap opens it and a tap elsewhere closes it, for a trigger whose only job is to explain itself on touch screens.
- `AuSegmentedProgress` numbers its segments with `data-segment`, so a page can address them.

## 0.12.0 - 2026-12-12

### Added

- `AuStepper` takes `repeatDelay`, `repeatInterval`, `disableAtLimits`, `buttonClass` and `figureClass`, so an app can give it its own feel (repeat at once, buttons that stay enabled at the ends) and skin without forking it.

### Changed

- `AuStepper`'s `label` is optional: leave it out when a visible label already names the control.

### Fixed

- `useMediaQuery` no longer throws on a `MediaQueryList` without `addEventListener`: it falls back to `addListener`, or to the first value alone.

## 0.11.0 - 2026-12-12

### Added

- `audhumla/motion.css`: the entrance keyframes, the `au-*` utilities and the reduced-motion guard, without the document defaults. An app with its own base styles (Berserk) imports it instead of `base.css` and gets the components' motion without its `html`, `body`, heading and focus rules changing under it.

### Changed

- `base.css` now only holds the document defaults and the focus ring, and imports `motion.css`. Apps that import `base.css` see no difference.

## 0.10.0 - 2026-12-12

The inputs that Berserk and Turtle Trips each wrote for themselves, once.

### Added

- `AuStepper`: minus and plus at the edges with the figure between. Holding a button repeats it (and stops if the browser cancels the pointer); `editable` turns the figure into a field that takes comma or point, clamped to the range but not snapped to the step; `display` draws something else than the value, such as `10:00` for 600 seconds.
- `AuDateField` and `AuDateRangeField`: a day, or two, picked in an `AuCalendar` in a popover from md up and a sheet below, never the native date input. Models are `YYYY-MM-DD` strings so no timezone moves the day. The range field takes two clicks (the earlier day always starts) and shades a `context` span, such as the dates of a trip.
- `AuTimeField`: hour and minute columns applied with a button; `step` sets the minute options and `min` greys out earlier times. A time off the step snaps to the nearest option.
- `AuAnimatedNumber` and `useAnimatedNumber`: a count-up that rounds its in-between frames, jumps under reduced motion and gives screen readers the final value.
- `AuSegmentedProgress`: one filled segment per block, a dot above the current one, each segment a button.
- `AuProgress` takes `thresholds`: success, warning from 80 %, danger from 100 %.
- `AuCalendar` takes `range` (a selected span) and `bands` (shaded context spans).
- `parseIsoDate` and `toIsoDate`.
- `increase`, `decrease`, `editValue`, `hours`, `minutes`, `apply`, `rangeStart`, `rangeEnd`, `noDate` and `noTime` in `AudhumlaMessages`, in English and Spanish. A custom `AudhumlaMessages` object must now include them.

## 0.9.0 - 2026-12-11

What Norna kept to itself now lives here: a calendar, colour pickers, a context menu, toasts you can address, and an icon button that explains itself.

### Added

- `AuCalendar`: a month grid to pick one day, with arrow-key, Home/End and Page Up/Down navigation. The model is a `Date` and picking keeps its time of day; `minValue`, `weekStartsOn` and `locale` configure it.
- `AuColorSwatches` (a row of colours, an optional "no colour" and the system picker for any other), `AuColorDot` and `AuThreads` (a decorative motif for empty pages).
- `AuContextMenu`: right-click on pointer screens, long press as an action sheet on touch. It reuses `AuMenu`, which gains an `anchor` and a `presentation` prop to open beside any element, or as a sheet at any width.
- `AuIconButton` takes `tooltip`, `tooltipSide` and `shortcut`: the label shows on hover and focus, with the shortcut. Off by default; parent attributes (a menu trigger's) reach the button either way.
- Toasts have an optional `id`: showing another with the same id replaces it, and `toast.dismiss(id)` closes by id or number.
- `useLongPress` and `useSwipeAction` behaviours; `toCssHex` and `contrastInk` (black or white ink for a user-chosen background, at least 4.58:1).
- Utilities `au-thread`, `au-no-callout` and `au-safe-top`, `-bottom`, `-start`, `-end` (padding exactly the size of a safe area).
- `locale`, `previousMonth`, `nextMonth`, `noColor` and `customColor` in `AudhumlaMessages`, in English and Spanish. A custom `AudhumlaMessages` object must now include them.

## 0.8.1 - 2026-12-11

Menus open where their trigger is, whatever the trigger is made of.

### Added

- `provideField` is exported, for an app's own row that frames a control the way `AuField` does.

### Fixed

- `AuMenu` and `AuPopover` anchored to `$el`, which is a text node when the trigger is a
  component with several roots (an icon button wrapped in an `AuTooltip`): the panel opened in
  the corner of the page and logged `getBoundingClientRect is not a function`. They now anchor
  to the first element the trigger draws.

## 0.8.0 - 2026-12-11

One sign-in screen for every app, and one way to name the tab.

### Added

- `AuLoginScreen`: the whole signed-out screen, a centred card with the app's icon, name and
  tagline. Its buttons go in the default slot.
- `useDocumentTitle(page, app)`: names the tab "Page | App".

## 0.7.0 - 2026-12-10

A dropzone that says the files are on their way.

### Added

- `AuDropzone` waits visibly between opening the system picker and getting the files: with
  hundreds of photos a phone takes a while to hand them over, and the page hears nothing until
  it has them all. The zone lights up, swaps its icon for a spinner, reads "Getting the files
  ready…" and is `aria-busy`. A dismissed picker ends the wait (the input's `cancel` event);
  where that event is missing, a drop or a ten-minute ceiling do. `waitingLabel` replaces the
  text.
- `preparingFiles` in `AudhumlaMessages`, in English and Spanish.

### Changed

- An app that passes its own `AudhumlaMessages` object to `provideAudhumlaLocale` (rather than
  `'en'` or `'es'`) has to add `preparingFiles`.

## 0.6.0 - 2026-12-10

A bottom nav that holds on a real phone, steps that move as one line, and uploads that show
they are alive.

### Added

- `AuDropzone`: where files come in. A large target that opens the system picker and takes
  files dropped on it; pressed, or with files dragged over it, it lights up with the accent
  instead of shrinking under the thumb. `compact` makes it one row once files are in.
- `AuProgress` `live`: a light sweeps along the filled part now and then (`animate-sheen`,
  `au-sheen`), so a long transfer that moves slowly still shows it is alive. The light is a
  shared core value, `--au-sheen`.
- `useRate`: the smoothed pace of a growing count (bytes sent) and the time left at that
  pace. A stalled count decays towards 0, so a stuck transfer reads as stuck.
- `formatBytes`, `formatRate` and `formatDuration`: sizes ("4,8 MB", powers of 1000), speeds
  ("12,3 MB/s") and lengths of time ("1 h 5 min") through `Intl`, in the locale passed.
  `{ estimate: true }` steps a time left by 5 s under a minute.
- `--au-dock-height`: the bottom nav's height wherever it is on screen, published by
  `AuBottomNav` next to `--au-dock-bottom`.
- `au-accent-press` takes `data-au-lit`, to hold the light while something else goes on.

### Changed

- `AuBottomNav` with `:fixed="false"` sits in the flow (it no longer shrinks in a flex
  column) and publishes only `--au-dock-height`: it covers none of the scroller, so
  `--au-dock-bottom` stays 0. The README shows the frame it is meant for: `fixed inset-0`,
  one scroller, the nav after it. That layout ends the scroller exactly at the nav, where a
  `100dvh` frame under a fixed nav could disagree with it on a phone and slip a sticky
  `AuActionBar` behind it.
- `au-safe-pb` and `au-float-bottom` clear `--au-dock-height` rather than `--au-dock-bottom`.
  With a fixed nav the two are the same; with one in the flow, toasts still clear it and a
  bar above it leaves the home indicator to it.
- `AuSteps` above or below the labels: every step is an equal column of one grid, so a label
  on two lines no longer pushes its marker out of line, and each gap has one whole line that
  fills from its marker to the next in one stroke before the next marker lights up. A
  finished step of a `navigable` flow gets a button laid over it instead of becoming one.
- `au-accent-press` lights up at once and fades back over `dur-slower`, so a quick tap that
  opens a picker on top is seen to have landed.

### Fixed

- `AuSteps` lines started from the middle of the gap: finishing a step turned it from a span
  into a button, Vue rebuilt its marker and its half of the line, and they jumped to their new
  state. The same elements now change state in place, so the check pops and the line fills.
- The number in an `AuSteps` marker turned to the accent before its line had filled.
- `AuActionBar` paints under the bottom nav again (`z-sticky`): 0.5.1 lifted it to the nav's
  layer, which changed nothing visible and left the bar on top wherever the two overlap.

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
