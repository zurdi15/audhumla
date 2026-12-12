/**
 * The shared core: values every app uses as they are. This is the family
 * resemblance (one body face, one mono face, one motion language); a theme
 * cannot override any of it.
 */
export const core = {
	font: {
		body: "'Inter Variable', ui-sans-serif, system-ui, sans-serif",
		mono: "'JetBrains Mono Variable', ui-monospace, 'SFMono-Regular', Menlo, monospace",
	},
	dur: {
		fast: '120ms',
		base: '200ms',
		slow: '320ms',
		slower: '600ms',
		// A sheet or drawer travels most of the screen: shorter than this it reads as a slam.
		sheet: '450ms',
	},
	ease: {
		// Default for entrances and colour changes.
		out: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
		'in-out': 'cubic-bezier(0.65, 0, 0.35, 1)',
		// Settles without overshoot: sheets, panels.
		spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
		// Eases into the travel before settling, so a sheet gathers speed instead of starting at full tilt.
		sheet: 'cubic-bezier(0.32, 0.72, 0, 1)',
		// Overshoots and comes back: only for indicators that travel (tab pills).
		bounce: 'cubic-bezier(0.34, 1.3, 0.5, 1)',
	},
	// Entrances cascade by this much per item, capped at 8 items in base.css.
	stagger: {
		step: '40ms',
	},
	// Overlays live in the top layer (<dialog>, popover), so z-index only orders
	// in-page layers.
	z: {
		sticky: '10',
		nav: '40',
	},
	radius: {
		pill: '9999px',
	},
	// A light passing over a coloured fill (a progress bar at work). White in every theme and
	// scheme: every accent and state fill is a colour a light reads on.
	sheen: 'oklch(1 0 0 / 0.42)',
} as const

/**
 * The type scale, shared by every app. `md` is the body size on touch screens,
 * `base` the body size with a fine pointer; inputs use `lg` on touch so iOS
 * doesn't zoom.
 */
export const typeScale = {
	'3xs': ['0.625rem', '1rem'],
	'2xs': ['0.6875rem', '1rem'],
	xs: ['0.75rem', '1.1rem'],
	sm: ['0.8125rem', '1.25rem'],
	base: ['0.875rem', '1.35rem'],
	md: ['0.9375rem', '1.4rem'],
	lg: ['1rem', '1.5rem'],
	xl: ['1.125rem', '1.55rem'],
	'2xl': ['1.375rem', '1.75rem'],
	'3xl': ['1.75rem', '2rem'],
} as const satisfies Record<string, readonly [size: string, lineHeight: string]>

/**
 * Chart series validated for colour-vision deficiency, at least 3:1 against
 * both dark surfaces and white (first drawn for bifrost).
 */
export const chartSeries = {
	'chart-1': '#3987e5',
	'chart-2': '#d95926',
	'chart-3': '#199e70',
	'chart-4': '#c98500',
	'chart-5': '#d55181',
	// Lighter than bifrost's #008300, which fell under 3:1 on slate-800.
	'chart-6': '#0a8a0a',
	'chart-7': '#9085e9',
	'chart-8': '#e66767',
} as const
