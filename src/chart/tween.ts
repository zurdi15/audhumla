/**
 * One frame of the reveal: every real point already reached by `targetX`, plus a synthetic tip
 * interpolated between the last reached point and the next, so the stroke slides instead of
 * jumping a whole point at a time. `targetX` advances linearly over the x range, not over the
 * index, so dense stretches do not bunch up at the end. A gap (`null`) is never interpolated across.
 */
export function tweenFrame(xs: number[], ys: (number | null)[], targetX: number): [number[], (number | null)[]] {
	let reached = 0
	while (reached < xs.length && xs[reached]! <= targetX) reached++
	const outX = xs.slice(0, reached)
	const outY = ys.slice(0, reached)
	if (reached > 0 && reached < xs.length && xs[reached - 1] !== targetX) {
		const x0 = xs[reached - 1]!
		const x1 = xs[reached]!
		const y0 = ys[reached - 1]!
		const y1 = ys[reached]!
		if (y0 !== null && y1 !== null) {
			outX.push(targetX)
			outY.push(y0 + ((targetX - x0) / (x1 - x0)) * (y1 - y0))
		}
	}
	return [outX, outY]
}
