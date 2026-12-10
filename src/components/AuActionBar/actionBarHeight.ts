/**
 * The height of the sticky action bars on screen, published on the root as
 * `--au-action-bar-height` for what floats over the bottom of the page.
 *
 * A registry rather than one bar at a time: during a route transition the
 * leaving bar unmounts after the arriving one mounts, and must not clear the
 * value the new one set.
 */
const heights = new Map<HTMLElement, number>()
const PROPERTY = '--au-action-bar-height'

function publish() {
	const style = document.documentElement.style
	const tallest = Math.max(0, ...heights.values())
	if (heights.size === 0) style.removeProperty(PROPERTY)
	else style.setProperty(PROPERTY, `${tallest}px`)
}

export function trackActionBar(element: HTMLElement): () => void {
	const measure = () => {
		heights.set(element, element.getBoundingClientRect().height)
		publish()
	}
	measure()
	const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
	observer?.observe(element)
	return () => {
		observer?.disconnect()
		heights.delete(element)
		publish()
	}
}
