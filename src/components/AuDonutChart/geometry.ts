/** The donut's ring in a 100 × 100 box: its radius and its length. */
export const RADIUS = 40
export const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export interface Arc {
	/** Where the arc starts along the ring, from twelve o'clock, clockwise. */
	start: number
	length: number
	/** Its share of the total, 0–1. */
	share: number
}

/**
 * One arc per value, in order, with `gap` left between neighbours (none when only one value is
 * drawn, so a single slice closes the ring). Negative values count as nothing.
 */
export function donutArcs(values: number[], gap = 1.2): Arc[] {
	const clean = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0))
	const total = clean.reduce((a, b) => a + b, 0)
	const drawn = clean.filter((v) => v > 0).length
	const space = drawn > 1 ? gap : 0
	let start = 0
	return clean.map((v) => {
		const share = total ? v / total : 0
		const full = share * CIRCUMFERENCE
		const arc = { start: start + (v > 0 ? space / 2 : 0), length: v > 0 ? Math.max(0, full - space) : 0, share }
		start += full
		return arc
	})
}
