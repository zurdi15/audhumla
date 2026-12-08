import { chartSeries } from '../tokens/core'
import { defineTheme } from '../tokens/define'

/**
 * The bridge at night: a near-black blue sky, translucent hairlines, and the
 * aurora as a single thin line of light. The aurora gradient and the metric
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
	},
})
