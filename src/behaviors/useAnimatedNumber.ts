import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

import { useReducedMotion } from './useMediaQuery'

export interface UseAnimatedNumberOptions {
	/** Milliseconds a change takes to settle. */
	duration?: MaybeRefOrGetter<number | undefined>
	/** Decimals of the values drawn on the way; the final value is exact. */
	decimals?: MaybeRefOrGetter<number | undefined>
}

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

/**
 * A number that chases its source with a count-up: the first value counts from 0, later ones
 * from what is on screen. `null` (no data) shows at once. Without `requestAnimationFrame`, or
 * with reduced motion, it jumps to the target. The in-between frames are rounded to `decimals`,
 * so a half-counted 1567.4972637 never widens the box it sits in.
 */
export function useAnimatedNumber(
	source: MaybeRefOrGetter<number | null | undefined>,
	options: UseAnimatedNumberOptions = {},
): Readonly<Ref<number | null>> {
	const display = ref<number | null>(null)
	const reduced = useReducedMotion()
	let frame = 0

	function stop() {
		if (frame && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame)
		frame = 0
	}

	function animate(from: number, to: number) {
		const duration = toValue(options.duration) ?? 550
		const decimals = toValue(options.decimals) ?? 0
		if (typeof requestAnimationFrame !== 'function' || duration <= 0 || reduced.value) {
			display.value = to
			return
		}
		display.value = from
		const start = performance.now()
		const step = (now: number) => {
			const progress = Math.min(1, (now - start) / duration)
			display.value = progress < 1 ? Number((from + (to - from) * easeOutCubic(progress)).toFixed(decimals)) : to
			frame = progress < 1 ? requestAnimationFrame(step) : 0
		}
		frame = requestAnimationFrame(step)
	}

	watch(
		() => toValue(source),
		(target) => {
			stop()
			if (target == null) {
				display.value = null
				return
			}
			const from = display.value ?? 0
			if (from === target) display.value = target
			else animate(from, target)
		},
		{ immediate: true },
	)

	onScopeDispose(stop)
	return display
}
