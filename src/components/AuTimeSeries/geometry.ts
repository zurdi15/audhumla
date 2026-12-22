/**
 * Chart geometry, kept apart from the components so it is tested without a DOM. Paths are
 * drawn in a 1000 × 1000 box that the SVG stretches to its element (`preserveAspectRatio`
 * none, strokes that don't scale): labels and markers are HTML positioned in percent, so
 * text never stretches with the plot.
 */

export const BOX = 1000

/** Tones a series can take: the contract's CVD-safe chart colours and the status ones. */
export type AuSeriesTone =
	| 'chart-1'
	| 'chart-2'
	| 'chart-3'
	| 'chart-4'
	| 'chart-5'
	| 'chart-6'
	| 'chart-7'
	| 'chart-8'
	| 'accent'
	| 'success'
	| 'warning'
	| 'danger'
	| 'info'
	| 'neutral'

export interface Scale {
	lo: number
	hi: number
}

/** Maps a value onto [0, BOX]; a flat range sits in the middle rather than dividing by zero. */
export function project(value: number, { lo, hi }: Scale): number {
	if (hi === lo) return BOX / 2
	return ((value - lo) / (hi - lo)) * BOX
}

function round(v: number): number {
	return Math.round(v * 10) / 10
}

/**
 * Round ticks covering `[lo, hi]`, about `count` of them, on steps of 1, 2, 2.5 or 5 times a
 * power of ten. The first and last tick become the scale, so the plot ends on a label.
 */
export function niceTicks(lo: number, hi: number, count = 4): number[] {
	if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [0, 1]
	if (hi < lo) [lo, hi] = [hi, lo]
	if (hi === lo) {
		const pad = Math.abs(lo) > 0 ? Math.abs(lo) * 0.5 : 1
		lo -= pad
		hi += pad
	}
	const raw = (hi - lo) / Math.max(1, count - 1)
	const power = 10 ** Math.floor(Math.log10(raw))
	const step = ([1, 2, 2.5, 5, 10].find((m) => m * power >= raw) ?? 10) * power
	const first = Math.floor(lo / step) * step
	const ticks: number[] = []
	// Until a tick reaches `hi`: the last tick is the top of the scale, so stopping short of it
	// (as `t < hi + step / 2` did for 0–49: 0, 20, 40) draws the peaks outside the plot.
	for (let i = 0, t = first; i <= count * 3; i++, t += step) {
		// Repeated addition drifts (0.30000000000000004): snap to the step's precision.
		const tick = Number(t.toPrecision(12))
		ticks.push(tick)
		if (tick >= hi) break
	}
	return ticks
}

/** The value range of every series (bands included), ignoring gaps. */
export function extent(series: readonly { values: (number | null)[]; min?: (number | null)[]; max?: (number | null)[] }[]): Scale | null {
	let lo = Infinity
	let hi = -Infinity
	for (const s of series) {
		for (const list of [s.values, s.min ?? [], s.max ?? []]) {
			for (const v of list) {
				if (v === null || !Number.isFinite(v)) continue
				if (v < lo) lo = v
				if (v > hi) hi = v
			}
		}
	}
	return lo === Infinity ? null : { lo, hi }
}

/**
 * A line through the points, broken where a value is missing (the agent was offline: a gap,
 * not a slope). `y` grows downwards, so the projection is flipped.
 */
export function linePath(xs: readonly number[], ys: readonly (number | null)[], x: Scale, y: Scale): string {
	let path = ''
	let open = false
	for (let i = 0; i < xs.length; i += 1) {
		const v = ys[i]
		if (v === null || v === undefined || !Number.isFinite(v)) {
			open = false
			continue
		}
		path += `${open ? 'L' : 'M'}${round(project(xs[i]!, x))} ${round(BOX - project(v, y))}`
		open = true
	}
	return path
}

/** The closed area between a series' max and min, one polygon per run without gaps. */
export function bandPath(xs: readonly number[], upper: readonly (number | null)[], lower: readonly (number | null)[], x: Scale, y: Scale): string {
	let path = ''
	let run: number[] = []
	const flush = () => {
		if (run.length > 1) {
			const top = run.map((i) => `${round(project(xs[i]!, x))} ${round(BOX - project(upper[i] as number, y))}`)
			const bottom = run
				.slice()
				.reverse()
				.map((i) => `${round(project(xs[i]!, x))} ${round(BOX - project(lower[i] as number, y))}`)
			path += `M${top.join('L')}L${bottom.join('L')}Z`
		}
		run = []
	}
	for (let i = 0; i < xs.length; i += 1) {
		const hi = upper[i]
		const lo = lower[i]
		if (hi === null || lo === null || hi === undefined || lo === undefined) flush()
		else run.push(i)
	}
	flush()
	return path
}

/** Index of the timestamp closest to `t` in an ascending list. */
export function nearestIndex(xs: readonly number[], t: number): number {
	if (xs.length === 0) return -1
	let lo = 0
	let hi = xs.length - 1
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1
		if (xs[mid]! < t) lo = mid
		else hi = mid
	}
	return Math.abs(xs[lo]! - t) <= Math.abs(xs[hi]! - t) ? lo : hi
}

/** Evenly spaced moments across the time range, for the x axis. */
export function timeTicks(lo: number, hi: number, count = 4): number[] {
	if (hi <= lo) return [lo]
	return Array.from({ length: count }, (_, i) => lo + ((hi - lo) * i) / (count - 1))
}

/** Hours and minutes inside a day and a half, the date beyond. */
export function timeFormat(spanMs: number, locale: string, detailed = false): Intl.DateTimeFormat {
	if (detailed) {
		return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
	}
	return spanMs <= 36 * 3_600_000
		? new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' })
		: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
}
