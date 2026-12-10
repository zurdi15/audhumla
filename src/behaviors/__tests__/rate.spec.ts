import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { useRate } from '../useRate'

describe('useRate', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.spyOn(performance, 'now').mockImplementation(() => Date.now())
	})
	afterEach(() => {
		vi.useRealTimers()
		vi.restoreAllMocks()
	})

	it('measures a steady pace, and the time left to the total', () => {
		const sent = ref(0)
		const scope = effectScope()
		const { rate, remaining } = scope.run(() => useRate(sent, { total: 10_000 }))!
		expect(rate.value).toBe(0)
		expect(remaining.value).toBeUndefined()
		for (let tick = 0; tick < 6; tick++) {
			sent.value += 500
			vi.advanceTimersByTime(500)
		}
		expect(rate.value).toBeCloseTo(1000)
		expect(remaining.value).toBeCloseTo(7)
		scope.stop()
	})

	it('decays when the count stalls, so a stuck transfer reads as stuck', () => {
		const sent = ref(0)
		const scope = effectScope()
		const { rate } = scope.run(() => useRate(sent, { smoothing: 1 }))!
		sent.value = 1000
		vi.advanceTimersByTime(500)
		const moving = rate.value
		vi.advanceTimersByTime(3000)
		expect(rate.value).toBeLessThan(moving / 10)
		scope.stop()
	})

	it('has no pace while inactive, and starts over when the count goes back', async () => {
		const sent = ref(0)
		const active = ref(true)
		const scope = effectScope()
		const { rate } = scope.run(() => useRate(sent, { active }))!
		sent.value = 1000
		vi.advanceTimersByTime(500)
		expect(rate.value).toBeGreaterThan(0)
		sent.value = 0
		vi.advanceTimersByTime(500)
		expect(rate.value).toBe(0)
		sent.value = 500
		vi.advanceTimersByTime(500)
		expect(rate.value).toBeGreaterThan(0)
		active.value = false
		await nextTick()
		expect(rate.value).toBe(0)
		sent.value = 5000
		vi.advanceTimersByTime(2000)
		expect(rate.value).toBe(0)
		scope.stop()
	})
})
