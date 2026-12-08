import { chartSeries } from '../tokens/core'
import { defineTheme } from '../tokens/define'

/**
 * Friendly and light-first: slate neutrals and an emerald brand. The colour of
 * each travel domain (transport, lodging, shared fund, nature) is a domain
 * token in the app; the theme only carries the shared contract.
 *
 * Values are Tailwind's slate/emerald/amber/red/sky steps, written as hex.
 */
export const turtletrips = defineTheme({
	name: 'turtletrips',
	description: 'Friendly travel: slate neutrals, emerald brand, light first.',
	defaultScheme: 'light',
	// Display face not chosen yet: it reuses the body face until it is.
	fontDisplay: "'Inter Variable', ui-sans-serif, system-ui, sans-serif",
	fontImports: [],
	radius: { ctl: '8px', card: '12px', sheet: '20px' },
	schemes: {
		light: {
			canvas: '#f8fafc',
			surface: '#ffffff',
			'surface-raised': '#ffffff',
			'surface-sunken': '#f1f5f9',
			line: '#e2e8f0',
			'line-strong': '#cbd5e1',
			'ink-strong': '#0f172a',
			ink: '#334155',
			'ink-muted': '#64748b',
			'ink-faint': '#8392a7',
			// emerald-700: emerald-600 only reaches 3.8:1 as text on white.
			accent: '#047857',
			'accent-hover': '#065f46',
			'accent-subtle': '#ecfdf5',
			'accent-glow': 'rgb(5 150 105 / 0.25)',
			'on-accent': '#ffffff',
			success: '#15803d',
			'success-subtle': '#f0fdf4',
			warning: '#b45309',
			'warning-subtle': '#fffbeb',
			// red-700: red-600 drops under AA inside its own alert tint.
			danger: '#b91c1c',
			'danger-subtle': '#fef2f2',
			info: '#0369a1',
			'info-subtle': '#f0f9ff',
			'on-state': '#ffffff',
			scrim: 'rgb(15 23 42 / 0.45)',
			focus: '#059669',
			...chartSeries,
			'chart-grid': 'rgb(226 232 240 / 0.8)',
			'shadow-raised': '0 1px 2px rgb(15 23 42 / 0.06)',
			'shadow-overlay': '0 10px 24px -14px rgb(15 23 42 / 0.35), 0 2px 6px rgb(15 23 42 / 0.06)',
		},
		dark: {
			canvas: '#0f172a',
			surface: '#1e293b',
			'surface-raised': '#273449',
			'surface-sunken': '#162032',
			line: '#334155',
			'line-strong': '#475569',
			'ink-strong': '#f8fafc',
			ink: '#e2e8f0',
			'ink-muted': '#94a3b8',
			'ink-faint': '#7c8ba1',
			accent: '#34d399',
			'accent-hover': '#6ee7b7',
			'accent-subtle': 'rgb(52 211 153 / 0.14)',
			'accent-glow': 'rgb(52 211 153 / 0.30)',
			'on-accent': '#022c22',
			success: '#4ade80',
			'success-subtle': 'rgb(74 222 128 / 0.14)',
			warning: '#fbbf24',
			'warning-subtle': 'rgb(251 191 36 / 0.14)',
			danger: '#f87171',
			'danger-subtle': 'rgb(248 113 113 / 0.10)',
			info: '#38bdf8',
			'info-subtle': 'rgb(56 189 248 / 0.14)',
			'on-state': '#0f172a',
			scrim: 'rgb(2 6 23 / 0.6)',
			focus: '#34d399',
			...chartSeries,
			'chart-grid': 'rgb(51 65 85 / 0.6)',
			'shadow-raised': '0 1px 2px rgb(0 0 0 / 0.3)',
			'shadow-overlay': '0 10px 24px -14px rgb(0 0 0 / 0.6), 0 2px 6px rgb(0 0 0 / 0.3)',
		},
	},
})
