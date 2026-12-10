import { computed, onScopeDispose, readonly, ref, toValue, watch, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue'

export interface UseRateOptions {
	/** Sampling runs while true; off, the rate is 0 (a paused transfer has no speed). Default: always. */
	active?: MaybeRefOrGetter<boolean>
	/** Where the count is heading: gives `remaining`. */
	total?: MaybeRefOrGetter<number | undefined>
	/** Between two samples, in ms. Default 500. */
	interval?: number
	/**
	 * How long a change of pace takes to settle into the rate, in seconds: longer reads
	 * steadier and follows slower. Default 4.
	 */
	smoothing?: number
}

export interface Rate {
	/** Units per second, smoothed; 0 until the count first moves. */
	rate: Readonly<Ref<number>>
	/** Seconds left at the current rate, when there is a total and the count moves. */
	remaining: ComputedRef<number | undefined>
	/** Forgets the history, as when a new run starts from zero. */
	reset: () => void
}

/**
 * How fast a growing count grows (bytes sent, items processed), smoothed so a figure on
 * screen does not jump with every sample, and how long the rest will take at that pace.
 * When the count stalls the rate decays towards 0 and the time left grows: a stuck transfer
 * reads as stuck.
 */
export function useRate(count: MaybeRefOrGetter<number>, options: UseRateOptions = {}): Rate {
	const { interval = 500, smoothing = 4 } = options
	const rate = ref(0)
	let last: { value: number; time: number } | undefined
	let timer: ReturnType<typeof setInterval> | undefined

	function sample() {
		const value = toValue(count)
		const time = typeof performance === 'undefined' ? Date.now() : performance.now()
		const previous = last
		last = { value, time }
		if (!previous) return
		// A count that goes back is a new run: start over rather than report a negative pace.
		if (value < previous.value) {
			rate.value = 0
			return
		}
		const seconds = (time - previous.time) / 1000
		if (seconds <= 0) return
		const instant = (value - previous.value) / seconds
		// The first movement is taken as it is, so the figure shows up at once; after that,
		// smoothing over time rather than samples, so a late tick weighs what it covers.
		if (rate.value === 0) rate.value = instant
		else rate.value += (instant - rate.value) * (1 - Math.exp(-seconds / smoothing))
	}

	function reset() {
		last = undefined
		rate.value = 0
		if (timer !== undefined) sample()
	}

	function stop() {
		if (timer !== undefined) clearInterval(timer)
		timer = undefined
		last = undefined
		rate.value = 0
	}

	watch(
		() => toValue(options.active ?? true),
		(on) => {
			if (!on) return stop()
			if (timer !== undefined) return
			sample()
			timer = setInterval(sample, interval)
		},
		{ immediate: true },
	)
	onScopeDispose(stop)

	const remaining = computed(() => {
		const total = toValue(options.total)
		if (total === undefined || rate.value <= 0) return undefined
		return Math.max(0, (total - toValue(count)) / rate.value)
	})

	return { rate: readonly(rate), remaining, reset }
}
