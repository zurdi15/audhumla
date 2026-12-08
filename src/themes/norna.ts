import { chartSeries } from '../tokens/core'
import { defineTheme } from '../tokens/define'

/**
 * Nordic, modern and quiet (Linear/Notion as references): snow and polar-night
 * neutrals around hue 255, the Fjord steel-blue accent, aurora/ember/lingon
 * states, and runic radii (straight, carved edges).
 *
 * Tints that norna derived with color-mix() are written out here, computed in
 * OKLCH exactly as the browser did, so the contract tests can measure them.
 */
export const norna = defineTheme({
	name: 'norna',
	description: 'Nordic and quiet: snow and polar night, Fjord steel accent, runic radii.',
	defaultScheme: 'light',
	fontDisplay: "'IBM Plex Sans Variable', ui-sans-serif, system-ui, sans-serif",
	fontImports: ['@fontsource-variable/ibm-plex-sans'],
	radius: { ctl: '5px', card: '8px', sheet: '14px' },
	schemes: {
		light: {
			canvas: 'oklch(0.985 0.003 250)',
			surface: 'oklch(1 0 0)',
			'surface-raised': 'oklch(1 0 0)',
			'surface-sunken': 'oklch(0.966 0.005 250)',
			line: 'oklch(0.918 0.006 250)',
			'line-strong': 'oklch(0.855 0.01 250)',
			'ink-strong': 'oklch(0.17 0.02 258)',
			ink: 'oklch(0.225 0.02 258)',
			'ink-muted': 'oklch(0.47 0.02 256)',
			'ink-faint': 'oklch(0.55 0.015 255)',
			accent: 'oklch(0.47 0.065 248)',
			'accent-hover': 'oklch(0.436 0.059 249.4)',
			'accent-subtle': 'oklch(0.942 0.007 248)',
			'accent-glow': 'oklch(0.47 0.065 248 / 0.25)',
			'on-accent': 'oklch(0.99 0 0)',
			// Darker than norna's 0.56/0.56, which only reached 4.4:1 and 4.1:1 inside their alerts.
			success: 'oklch(0.52 0.115 165)',
			'success-subtle': 'oklch(0.956 0.012 165)',
			warning: 'oklch(0.53 0.14 62)',
			'warning-subtle': 'oklch(0.947 0.017 62)',
			danger: 'oklch(0.55 0.18 25)',
			'danger-subtle': 'oklch(0.96 0.016 25)',
			info: 'oklch(0.47 0.065 248)',
			'info-subtle': 'oklch(0.942 0.007 248)',
			'on-state': 'oklch(0.99 0 0)',
			scrim: 'oklch(0.22 0.02 258 / 0.32)',
			focus: 'oklch(0.47 0.065 248)',
			...chartSeries,
			'chart-grid': 'oklch(0.47 0.02 256 / 0.14)',
			'shadow-raised': '0 1px 2px oklch(0.25 0.03 258 / 0.06)',
			'shadow-overlay': '0 16px 40px -12px oklch(0.25 0.03 258 / 0.22), 0 2px 6px oklch(0.25 0.03 258 / 0.06)',
		},
		dark: {
			canvas: 'oklch(0.163 0.011 258)',
			surface: 'oklch(0.203 0.013 258)',
			'surface-raised': 'oklch(0.238 0.014 258)',
			'surface-sunken': 'oklch(0.188 0.012 258)',
			line: 'oklch(0.285 0.014 258)',
			'line-strong': 'oklch(0.365 0.016 258)',
			'ink-strong': 'oklch(0.99 0 0)',
			ink: 'oklch(0.945 0.005 250)',
			'ink-muted': 'oklch(0.735 0.014 252)',
			'ink-faint': 'oklch(0.62 0.014 255)',
			accent: 'oklch(0.74 0.055 244)',
			'accent-hover': 'oklch(0.769 0.048 244.8)',
			'accent-subtle': 'oklch(0.262 0.018 256.5)',
			'accent-glow': 'oklch(0.74 0.055 244 / 0.25)',
			'on-accent': 'oklch(0.17 0.02 258)',
			success: 'oklch(0.76 0.12 165)',
			'success-subtle': 'oklch(0.259 0.024 248.7)',
			warning: 'oklch(0.8 0.13 72)',
			'warning-subtle': 'oklch(0.275 0.027 278.9)',
			danger: 'oklch(0.7 0.16 22)',
			'danger-subtle': 'oklch(0.248 0.026 269.2)',
			info: 'oklch(0.74 0.055 244)',
			'info-subtle': 'oklch(0.262 0.018 256.5)',
			'on-state': 'oklch(0.17 0.02 258)',
			scrim: 'oklch(0.05 0.01 258 / 0.62)',
			focus: 'oklch(0.74 0.055 244)',
			...chartSeries,
			'chart-grid': 'oklch(0.735 0.014 252 / 0.12)',
			'shadow-raised': '0 1px 2px oklch(0 0 0 / 0.3)',
			'shadow-overlay': '0 16px 40px -12px oklch(0 0 0 / 0.55), 0 2px 6px oklch(0 0 0 / 0.3)',
		},
	},
})
