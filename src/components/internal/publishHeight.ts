/**
 * The height of chrome at the bottom of the screen, published on the root as a custom
 * property for whatever has to clear it: `--au-dock-height` and `--au-dock-bottom` from a
 * bottom nav, `--au-action-bar-height` from a sticky action bar.
 *
 * Measured rather than declared: a border of 1px renders thinner at a fractional pixel
 * ratio, and a declared height that is off by that much leaves a seam between the nav and
 * the bar pinned above it.
 *
 * A registry per property rather than one element at a time: during a route transition the
 * leaving element unmounts after the arriving one mounts, and must not clear the value the
 * new one set.
 */
const registries = new Map<string, Map<HTMLElement, number>>()

function publish(property: string) {
	const heights = registries.get(property)
	const style = document.documentElement.style
	const tallest = Math.max(0, ...(heights?.values() ?? []))
	// Hidden at this breakpoint (display: none measures 0): the stylesheet's value stands.
	if (tallest === 0) style.removeProperty(property)
	else style.setProperty(property, `${tallest}px`)
}

export function publishHeight(property: string, element: HTMLElement): () => void {
	let heights = registries.get(property)
	if (!heights) registries.set(property, (heights = new Map()))
	const measure = () => {
		heights.set(element, element.getBoundingClientRect().height)
		publish(property)
	}
	measure()
	const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
	observer?.observe(element)
	return () => {
		observer?.disconnect()
		heights.delete(element)
		publish(property)
	}
}
