import { chartSeries } from '../tokens/core'
import { defineTheme } from '../tokens/define'

/**
 * The raven's memory: near-black zinc with warm brown hairlines and an ember
 * orange brand. Dark only.
 */
export const muninn = defineTheme({
	name: 'muninn',
	description: "The raven's memory: near-black zinc, warm hairlines, ember orange.",
	defaultScheme: 'dark',
	// Display face not chosen yet: it reuses the body face until it is.
	fontDisplay: "'Inter Variable', ui-sans-serif, system-ui, sans-serif",
	fontImports: [],
	radius: { ctl: '8px', card: '12px', sheet: '16px' },
	schemes: {
		dark: {
			canvas: '#0D0D0E',
			surface: '#141416',
			'surface-raised': '#1C1C1F',
			'surface-sunken': '#0A0A0B',
			line: '#2A211C',
			'line-strong': '#3D3029',
			'ink-strong': '#FAFAFA',
			ink: '#E4E4E7',
			'ink-muted': '#A1A1AA',
			'ink-faint': '#71717A',
			accent: '#E85D1A',
			'accent-hover': '#F59E42',
			'accent-subtle': 'rgb(232 93 26 / 0.12)',
			'accent-glow': 'rgb(232 93 26 / 0.30)',
			// White on this orange only reaches 3.4:1; near-black clears AA.
			'on-accent': '#0D0D0E',
			success: '#4ADE80',
			'success-subtle': 'rgb(74 222 128 / 0.12)',
			warning: '#FBBF24',
			'warning-subtle': 'rgb(251 191 36 / 0.12)',
			danger: '#F87171',
			'danger-subtle': 'rgb(248 113 113 / 0.12)',
			info: '#60A5FA',
			'info-subtle': 'rgb(96 165 250 / 0.12)',
			'on-state': '#0D0D0E',
			scrim: 'rgb(0 0 0 / 0.6)',
			focus: '#F59E42',
			...chartSeries,
			'chart-grid': 'rgb(161 161 170 / 0.10)',
			'shadow-raised': '0 1px 2px rgb(0 0 0 / 0.4)',
			'shadow-overlay': '0 4px 10px rgb(0 0 0 / 0.4), 0 12px 32px rgb(0 0 0 / 0.5)',
		},
	},
})
