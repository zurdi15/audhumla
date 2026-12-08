import { computed, ref, type ComputedRef, type Ref, type StyleValue } from 'vue'

import { listen } from './internal'

const START_THRESHOLD = 6
const DISMISS_RATIO = 0.3
const DISMISS_VELOCITY = 0.6 // px per ms

export interface UseSwipeDismissOptions {
	sheet: Readonly<Ref<HTMLElement | null | undefined>>
	/** Grabber and header: drag with any pointer. Needs `touch-action: none`. */
	handle: Readonly<Ref<HTMLElement | null | undefined>>
	/** The scrolling body: drags only from its top, moving down, so it still scrolls. */
	scroller: Readonly<Ref<HTMLElement | null | undefined>>
	enabled: Readonly<Ref<boolean>>
	onDismiss: () => void
}

export interface SwipeDismiss {
	/** The live offset while dragging and the spring back when released short. */
	style: ComputedRef<StyleValue | undefined>
	dragging: Readonly<Ref<boolean>>
	reset: () => void
}

/** Drag a bottom sheet down to dismiss it. */
export function useSwipeDismiss(options: UseSwipeDismissOptions): SwipeDismiss {
	const offset = ref(0)
	const dragging = ref(false)
	const settling = ref(false)

	let startY = 0
	let startTime = 0
	let tracking = false

	function begin(y: number) {
		startY = y
		startTime = performance.now()
		tracking = true
	}

	// True once the gesture is a sheet drag, so the caller can stop the scroll.
	function move(y: number): boolean {
		if (!tracking) return false
		const dy = y - startY
		if (!dragging.value) {
			if (dy < -START_THRESHOLD) {
				tracking = false
				return false
			}
			if (dy < START_THRESHOLD) return false
			dragging.value = true
			settling.value = false
		}
		offset.value = Math.max(0, dy)
		return true
	}

	function end() {
		if (!tracking) return
		tracking = false
		if (!dragging.value) return
		dragging.value = false
		const height = options.sheet.value?.offsetHeight || window.innerHeight
		const velocity = offset.value / Math.max(1, performance.now() - startTime)
		if (offset.value > height * DISMISS_RATIO || velocity > DISMISS_VELOCITY) {
			// The offset stays: the exit animation continues from where the finger let go.
			options.onDismiss()
			return
		}
		settling.value = true
		offset.value = 0
	}

	listen(options.handle, 'pointerdown', (event) => {
		if (!options.enabled.value || event.button !== 0) return
		;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
		begin(event.clientY)
	})
	listen(options.handle, 'pointermove', (event) => move(event.clientY))
	listen(options.handle, 'pointerup', end)
	listen(options.handle, 'pointercancel', end)

	listen(
		options.scroller,
		'touchstart',
		(event) => {
			const scroller = options.scroller.value
			const touch = event.touches[0]
			if (!options.enabled.value || !scroller || scroller.scrollTop > 0 || event.touches.length !== 1 || !touch) return
			begin(touch.clientY)
		},
		{ passive: true },
	)
	listen(
		options.scroller,
		'touchmove',
		(event) => {
			const touch = event.touches[0]
			if (touch && move(touch.clientY)) event.preventDefault()
		},
		{ passive: false },
	)
	listen(options.scroller, 'touchend', end)
	listen(options.scroller, 'touchcancel', end)

	function reset() {
		offset.value = 0
		dragging.value = false
		settling.value = false
		tracking = false
	}

	const style = computed<StyleValue | undefined>(() => {
		if (offset.value === 0 && !settling.value) return undefined
		return {
			transform: `translateY(${offset.value}px)`,
			transition: settling.value ? 'transform var(--au-dur-base) var(--au-ease-out)' : 'none',
		}
	})

	return { style, dragging, reset }
}
