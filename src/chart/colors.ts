export type ChartColor = 'accent' | 'warning' | 'danger' | 'success' | 'ink'

const VARIABLE: Record<ChartColor, string> = {
	accent: '--au-accent',
	warning: '--au-warning',
	danger: '--au-danger',
	success: '--au-success',
	ink: '--au-ink',
}

/** The computed value of a custom property on the root; a canvas cannot read CSS, so it is resolved on every paint. */
export function cssVariable(name: string): string {
	return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function resolveSeriesStroke(color: ChartColor): string {
	return cssVariable(VARIABLE[color])
}
