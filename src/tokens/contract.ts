/**
 * The token contract: the names every Audhumla theme must give a value to.
 *
 * Components only ever reference these names (as `--au-<name>` variables or the
 * semantic Tailwind utilities bridged from them), so any theme that fills the
 * contract can drive every component. Adding a key here is a breaking change
 * for every theme: the type system and the contract tests make sure none is
 * left behind.
 */

/** Colors that change with the scheme (light/dark). */
export const COLOR_KEYS = [
	// Surfaces, from the page background up to overlays.
	'canvas',
	'surface',
	'surface-raised',
	'surface-sunken',

	// Hairlines. Borders come first; shadows only lift overlays.
	'line',
	'line-strong',

	// Text.
	'ink-strong',
	'ink',
	'ink-muted',
	'ink-faint',

	// The app's accent. It is used as text too, so it must clear AA on surfaces.
	'accent',
	'accent-hover',
	'accent-subtle',
	'accent-glow',
	'on-accent',

	// Optional second accent (berserk's ember, reorganizer's cobalt).
	// A theme that leaves it out gets the accent instead.
	'accent-2',
	'accent-2-subtle',

	// States.
	'success',
	'success-subtle',
	'warning',
	'warning-subtle',
	'danger',
	'danger-subtle',
	'info',
	'info-subtle',
	'on-state',

	// Overlay backdrop (always darkens, in both schemes) and focus ring.
	'scrim',
	'focus',

	// Data visualisation: eight CVD-safe series and the grid.
	'chart-1',
	'chart-2',
	'chart-3',
	'chart-4',
	'chart-5',
	'chart-6',
	'chart-7',
	'chart-8',
	'chart-grid',
] as const

/** Non-color values that still change with the scheme. */
export const SCHEME_EFFECT_KEYS = ['shadow-raised', 'shadow-overlay', 'noise'] as const

export const OPTIONAL_COLOR_KEYS = ['accent-2', 'accent-2-subtle'] as const

export type ColorKey = (typeof COLOR_KEYS)[number]
export type OptionalColorKey = (typeof OPTIONAL_COLOR_KEYS)[number]
export type RequiredColorKey = Exclude<ColorKey, OptionalColorKey>

export type SchemeEffectKey = (typeof SCHEME_EFFECT_KEYS)[number]

/**
 * Everything a theme defines per scheme. Colors are literal CSS colors (hex,
 * rgb() or oklch()): no var() and no color-mix(), so the contract tests can
 * measure real contrast. Derived tints are computed once, by hand or by script,
 * and written down.
 */
export type SchemeTokens = Record<RequiredColorKey, string> &
	Partial<Record<OptionalColorKey, string>> & {
		'shadow-raised': string
		'shadow-overlay': string
		/** Opacity of the optional `.au-noise` grain layer. Defaults to 0. */
		noise?: string
	}

export type Scheme = 'light' | 'dark'

/** The identity part of a theme that doesn't change with the scheme. */
export interface ThemeIdentity {
	/** Font family stack for headings and display text. */
	fontDisplay: string
	/**
	 * CSS imports that load the display font (fontsource specifiers). They are
	 * emitted at the top of the generated theme stylesheet.
	 */
	fontImports: readonly string[]
	radius: {
		/** Controls: buttons, inputs, chips. */
		ctl: string
		/** Cards and panels. */
		card: string
		/** Sheets, dialogs and drawers. */
		sheet: string
	}
}

export interface ThemeChecks {
	/**
	 * Every grey (canvas, surfaces, lines, ink) must be neutral: no channel more
	 * than 6 points away from the others. For apps whose chrome must stay
	 * colourless next to user content (reorganizer's photos).
	 */
	neutralGreys?: boolean
}

export interface ThemeDefinition extends ThemeIdentity {
	/** Machine name: the generated file is `themes/<name>.css`. */
	name: string
	/** One line about the identity, shown in the catalogue. */
	description: string
	/** The scheme used when the user hasn't picked one and the OS has no say. */
	defaultScheme: Scheme
	/** Schemes this theme ships. A theme may be dark-only or light-only. */
	schemes: Partial<Record<Scheme, SchemeTokens>>
	checks?: ThemeChecks
}
