import { chartSeries } from '../tokens/core'
import { defineTheme } from '../tokens/define'

/**
 * The bridge at night: a near-black blue sky, translucent hairlines, and the
 * aurora as a single thin line of light. Light is the same bridge by day. The aurora gradient and the metric
 * colours are domain tokens and stay in the app.
 */
export const bifrost = defineTheme({
	name: 'bifrost',
	description: 'The bridge at night: blue-black sky, glass hairlines, a single line of aurora.',
	defaultScheme: 'dark',
	fontDisplay: "'Schibsted Grotesk Variable', ui-sans-serif, system-ui, sans-serif",
	fontImports: ['@fontsource-variable/schibsted-grotesk'],
	radius: { ctl: '9px', card: '14px', sheet: '18px' },
	schemes: {
		dark: {
			canvas: '#0a0d16',
			surface: '#121620',
			'surface-raised': '#171c29',
			'surface-sunken': '#0d1019',
			line: 'rgb(148 163 184 / 0.09)',
			'line-strong': 'rgb(148 163 184 / 0.18)',
			'ink-strong': '#ffffff',
			ink: '#e7ebf4',
			'ink-muted': 'rgb(231 235 244 / 0.62)',
			'ink-faint': 'rgb(231 235 244 / 0.42)',
			accent: '#60a5fa',
			'accent-hover': '#93c5fd',
			'accent-subtle': 'rgb(96 165 250 / 0.12)',
			'accent-glow': 'rgb(96 165 250 / 0.30)',
			'on-accent': '#0a0d16',
			// Status colours as text. The app's status dots keep their own tokens.
			success: '#2fbf5b',
			'success-subtle': 'rgb(12 163 12 / 0.12)',
			warning: '#fab219',
			'warning-subtle': 'rgb(250 178 25 / 0.12)',
			danger: '#ef6461',
			'danger-subtle': 'rgb(208 59 59 / 0.12)',
			info: '#60a5fa',
			'info-subtle': 'rgb(96 165 250 / 0.12)',
			'on-state': '#0a0d16',
			scrim: 'rgb(7 9 16 / 0.72)',
			focus: '#60a5fa',
			...chartSeries,
			'chart-grid': 'rgb(148 163 184 / 0.08)',
			'shadow-raised': '0 1px 2px rgb(0 0 0 / 0.3)',
			'shadow-overlay': '0 12px 32px -16px rgb(0 0 0 / 0.6), 0 2px 6px rgb(0 0 0 / 0.3)',
		},
		light: {
			// The bridge by day: the night's blue survives as the tint of every neutral.
			canvas: '#f3f5fa',
			surface: '#ffffff',
			'surface-raised': '#ffffff',
			'surface-sunken': '#e9edf5',
			line: 'rgb(30 41 70 / 0.10)',
			'line-strong': 'rgb(30 41 70 / 0.20)',
			'ink-strong': '#0a0d16',
			ink: '#1b2236',
			'ink-muted': '#566078',
			'ink-faint': '#7a849b',
			accent: '#1f5fbf',
			'accent-hover': '#184c9a',
			'accent-subtle': 'rgb(31 95 191 / 0.09)',
			'accent-glow': 'rgb(31 95 191 / 0.25)',
			'on-accent': '#ffffff',
			success: '#14743a',
			'success-subtle': 'rgb(20 116 58 / 0.10)',
			warning: '#8a5a06',
			// Brown over a blue canvas turns grey: the tint is the night's amber.
			'warning-subtle': 'rgb(250 178 25 / 0.18)',
			danger: '#b93631',
			'danger-subtle': 'rgb(185 54 49 / 0.08)',
			info: '#1f5fbf',
			'info-subtle': 'rgb(31 95 191 / 0.09)',
			'on-state': '#ffffff',
			// A scrim always darkens: the night sky, never pure black.
			scrim: 'rgb(10 13 22 / 0.45)',
			focus: '#1f5fbf',
			...chartSeries,
			'chart-grid': 'rgb(30 41 70 / 0.10)',
			'shadow-raised': '0 1px 2px rgb(20 28 48 / 0.06)',
			'shadow-overlay': '0 12px 32px -12px rgb(20 28 48 / 0.22), 0 2px 6px rgb(20 28 48 / 0.08)',
		},
	},
})
