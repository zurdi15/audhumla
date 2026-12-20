import type { AuSeriesTone } from './geometry'

/** Literal class strings per tone, so Tailwind finds them under src/components. */
export const SERIES_TONES: Record<AuSeriesTone, { stroke: string; fill: string; bg: string; text: string }> = {
	'chart-1': { stroke: 'stroke-chart-1', fill: 'fill-chart-1', bg: 'bg-chart-1', text: 'text-chart-1' },
	'chart-2': { stroke: 'stroke-chart-2', fill: 'fill-chart-2', bg: 'bg-chart-2', text: 'text-chart-2' },
	'chart-3': { stroke: 'stroke-chart-3', fill: 'fill-chart-3', bg: 'bg-chart-3', text: 'text-chart-3' },
	'chart-4': { stroke: 'stroke-chart-4', fill: 'fill-chart-4', bg: 'bg-chart-4', text: 'text-chart-4' },
	'chart-5': { stroke: 'stroke-chart-5', fill: 'fill-chart-5', bg: 'bg-chart-5', text: 'text-chart-5' },
	'chart-6': { stroke: 'stroke-chart-6', fill: 'fill-chart-6', bg: 'bg-chart-6', text: 'text-chart-6' },
	'chart-7': { stroke: 'stroke-chart-7', fill: 'fill-chart-7', bg: 'bg-chart-7', text: 'text-chart-7' },
	'chart-8': { stroke: 'stroke-chart-8', fill: 'fill-chart-8', bg: 'bg-chart-8', text: 'text-chart-8' },
	accent: { stroke: 'stroke-accent', fill: 'fill-accent', bg: 'bg-accent', text: 'text-accent' },
	success: { stroke: 'stroke-success', fill: 'fill-success', bg: 'bg-success', text: 'text-success' },
	warning: { stroke: 'stroke-warning', fill: 'fill-warning', bg: 'bg-warning', text: 'text-warning' },
	danger: { stroke: 'stroke-danger', fill: 'fill-danger', bg: 'bg-danger', text: 'text-danger' },
	info: { stroke: 'stroke-info', fill: 'fill-info', bg: 'bg-info', text: 'text-info' },
	neutral: { stroke: 'stroke-ink-faint', fill: 'fill-ink-faint', bg: 'bg-ink-faint', text: 'text-ink-faint' },
}

/** The series colours in order, for series that don't pick one. */
export const SERIES_ORDER: AuSeriesTone[] = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6', 'chart-7', 'chart-8']
