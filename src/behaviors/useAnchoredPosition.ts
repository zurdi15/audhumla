import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

import { inBrowser } from './internal'

export type Side = 'top' | 'right' | 'bottom' | 'left'
export type Align = 'start' | 'center' | 'end'

export interface PositionInput {
	anchor: { top: number; left: number; width: number; height: number }
	floating: { width: number; height: number }
	viewport: { width: number; height: number }
	side: Side
	align: Align
	offset: number
	padding: number
	rtl: boolean
}

export interface Position {
	top: number
	left: number
	side: Side
	/** Room on the chosen side: the panel scrolls past it instead of leaving the screen. */
	maxHeight: number
	transformOrigin: string
}

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

function clamp(value: number, min: number, max: number): number {
	return max < min ? min : Math.min(Math.max(value, min), max)
}

/**
 * Where a floating panel goes next to its anchor: on the preferred side unless it
 * fits better on the opposite one, aligned along the anchor, and shifted back
 * inside the viewport. `start` and `end` follow the writing direction.
 */
export function computePosition(input: PositionInput): Position {
	const { anchor, floating, viewport, offset, padding } = input
	const bottom = anchor.top + anchor.height
	const right = anchor.left + anchor.width

	const room: Record<Side, number> = {
		top: anchor.top - offset - padding,
		bottom: viewport.height - bottom - offset - padding,
		left: anchor.left - offset - padding,
		right: viewport.width - right - offset - padding,
	}
	const vertical = input.side === 'top' || input.side === 'bottom'
	const size = vertical ? floating.height : floating.width
	const opposite = OPPOSITE[input.side]
	const side = size > room[input.side] && room[opposite] > room[input.side] ? opposite : input.side

	// Physical start and end of the cross axis.
	const align = vertical && input.rtl ? ({ start: 'end', center: 'center', end: 'start' } as const)[input.align] : input.align

	let top: number
	let left: number
	if (vertical) {
		const height = Math.min(floating.height, Math.max(0, room[side]))
		top = side === 'bottom' ? bottom + offset : anchor.top - offset - height
		left = align === 'start' ? anchor.left : align === 'end' ? right - floating.width : anchor.left + (anchor.width - floating.width) / 2
		left = clamp(left, padding, viewport.width - floating.width - padding)
	} else {
		left = side === 'right' ? right + offset : anchor.left - offset - floating.width
		top = align === 'start' ? anchor.top : align === 'end' ? bottom - floating.height : anchor.top + (anchor.height - floating.height) / 2
		top = clamp(top, padding, viewport.height - floating.height - padding)
	}

	const crossOrigin = vertical ? { start: 'left', center: 'center', end: 'right' }[align] : { start: 'top', center: 'center', end: 'bottom' }[align]
	const maxHeight = vertical ? Math.max(0, room[side]) : viewport.height - 2 * padding

	return {
		top: Math.round(top),
		left: Math.round(left),
		side,
		maxHeight: Math.floor(maxHeight),
		transformOrigin: vertical ? `${crossOrigin} ${OPPOSITE[side]}` : `${OPPOSITE[side]} ${crossOrigin}`,
	}
}

export interface UseAnchoredPositionOptions {
	/** Default `bottom`; flips when the other side has more room. */
	side?: MaybeRefOrGetter<Side>
	/** Default `start`. */
	align?: MaybeRefOrGetter<Align>
	/** Gap between anchor and panel, in px. Default 6. */
	offset?: number
	/** Closest the panel gets to the viewport's edges, in px. Default 8. */
	padding?: number
	/** At least as wide as the anchor, like a select's list. */
	matchWidth?: MaybeRefOrGetter<boolean>
}

export interface AnchoredPosition {
	/** The side the panel ended up on, after flipping. */
	side: Readonly<Ref<Side>>
	update: () => void
}

/**
 * Keeps a `position: fixed` panel (a popover in the top layer) next to its
 * anchor while it is open, through scrolling, resizing and size changes. The
 * styles go straight onto the element, so the first frame is already in place.
 */
export function useAnchoredPosition(
	anchor: MaybeRefOrGetter<HTMLElement | null | undefined>,
	floating: Readonly<Ref<HTMLElement | null | undefined>>,
	options: UseAnchoredPositionOptions = {},
): AnchoredPosition {
	const side = ref<Side>(toValue(options.side) ?? 'bottom')

	function update() {
		const anchorElement = toValue(anchor)
		const element = floating.value
		if (!inBrowser || !anchorElement || !element) return

		const rect = anchorElement.getBoundingClientRect()
		if (toValue(options.matchWidth)) element.style.minWidth = `${rect.width}px`
		// offsetWidth ignores transforms, so a panel scaling in measures at its real size.
		const position = computePosition({
			anchor: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
			floating: { width: element.offsetWidth, height: element.scrollHeight || element.offsetHeight },
			viewport: { width: document.documentElement.clientWidth || window.innerWidth, height: window.innerHeight },
			side: toValue(options.side) ?? 'bottom',
			align: toValue(options.align) ?? 'start',
			offset: options.offset ?? 6,
			padding: options.padding ?? 8,
			rtl: getComputedStyle(anchorElement).direction === 'rtl',
		})
		Object.assign(element.style, {
			position: 'fixed',
			inset: 'auto',
			top: `${position.top}px`,
			left: `${position.left}px`,
			maxHeight: `${position.maxHeight}px`,
			transformOrigin: position.transformOrigin,
		})
		side.value = position.side
	}

	let frame = 0
	function schedule() {
		cancelAnimationFrame(frame)
		frame = requestAnimationFrame(update)
	}

	let stop = () => {}
	watch(
		() => [toValue(anchor), floating.value] as const,
		([anchorElement, element]) => {
			stop()
			if (!inBrowser || !anchorElement || !element) return
			update()
			// Capture: a scroll in any container can move the anchor.
			window.addEventListener('scroll', schedule, { capture: true, passive: true })
			window.addEventListener('resize', schedule)
			const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
			observer?.observe(anchorElement)
			observer?.observe(element)
			stop = () => {
				cancelAnimationFrame(frame)
				window.removeEventListener('scroll', schedule, { capture: true })
				window.removeEventListener('resize', schedule)
				observer?.disconnect()
			}
		},
		{ immediate: true, flush: 'post' },
	)
	onScopeDispose(() => stop())

	return { side, update }
}
