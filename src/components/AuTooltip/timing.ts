const WARM_MS = 300

let lastClosed = Number.NEGATIVE_INFINITY

/**
 * Shared by every tooltip: moving from one to the next shows it at once, the way
 * a toolbar reads, instead of waiting out the delay again.
 */
export const tooltipTiming = {
	openDelay: 500,
	closeGrace: 100,
	isWarm: () => performance.now() - lastClosed < WARM_MS,
	markClosed: () => {
		lastClosed = performance.now()
	},
}
