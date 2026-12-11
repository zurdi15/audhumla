import { onScopeDispose, type MaybeRefOrGetter } from 'vue'

import { listen } from './internal'

export interface UseLongPressOptions {
	/** Milliseconds the finger stays down. */
	delay?: number
	/** Pixels it may drift before the press counts as a scroll or a drag. */
	distance?: number
	/** Only for these pointers: a mouse has the context menu. */
	pointerTypes?: string[]
}

/**
 * Runs `handler` when a touch rests on the target. Lifting the finger after it would click
 * whatever the response put under it, so that click is swallowed.
 */
export function useLongPress(
	target: MaybeRefOrGetter<HTMLElement | null | undefined>,
	handler: (event: PointerEvent) => void,
	options: UseLongPressOptions = {},
): void {
	const { delay = 450, distance = 8, pointerTypes = ['touch', 'pen'] } = options
	let timer: ReturnType<typeof setTimeout> | undefined
	let startX = 0
	let startY = 0

	function cancel() {
		clearTimeout(timer)
		timer = undefined
	}

	function swallowNextClick() {
		const swallow = (event: Event) => {
			event.preventDefault()
			event.stopPropagation()
		}
		document.addEventListener('click', swallow, { capture: true, once: true })
		setTimeout(() => document.removeEventListener('click', swallow, { capture: true }), 800)
	}

	listen(target, 'pointerdown', (event) => {
		if (!pointerTypes.includes(event.pointerType) || !event.isPrimary) return
		startX = event.clientX
		startY = event.clientY
		cancel()
		timer = setTimeout(() => {
			timer = undefined
			navigator.vibrate?.(8)
			swallowNextClick()
			handler(event)
		}, delay)
	})
	listen(target, 'pointermove', (event) => {
		if (timer !== undefined && Math.hypot(event.clientX - startX, event.clientY - startY) > distance) cancel()
	})
	listen(target, 'pointerup', cancel)
	listen(target, 'pointercancel', cancel)
	onScopeDispose(cancel)
}
