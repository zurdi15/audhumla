import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'

import { useBreakpoints, useMediaQuery } from '../useMediaQuery'

function fakeMatchMedia(initial: Record<string, boolean>) {
	const lists = new Map<string, { matches: boolean; listeners: Set<() => void> }>()
	vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => {
		const entry = lists.get(query) ?? { matches: initial[query] ?? false, listeners: new Set<() => void>() }
		lists.set(query, entry)
		return {
			get matches() {
				return entry.matches
			},
			media: query,
			addEventListener: (_: string, listener: () => void) => entry.listeners.add(listener),
			removeEventListener: (_: string, listener: () => void) => entry.listeners.delete(listener),
		} as unknown as MediaQueryList
	})
	return {
		set(query: string, matches: boolean) {
			const entry = lists.get(query)!
			entry.matches = matches
			entry.listeners.forEach((listener) => listener())
		},
		listeners: (query: string) => lists.get(query)?.listeners.size ?? 0,
	}
}

afterEach(() => vi.restoreAllMocks())

describe('useMediaQuery', () => {
	it('follows the query and stops listening with its scope', () => {
		const media = fakeMatchMedia({ '(min-width: 48rem)': true })
		const scope = effectScope()
		const matches = scope.run(() => useMediaQuery('(min-width: 48rem)'))!
		expect(matches.value).toBe(true)
		media.set('(min-width: 48rem)', false)
		expect(matches.value).toBe(false)
		scope.stop()
		expect(media.listeners('(min-width: 48rem)')).toBe(0)
	})
})

describe('useBreakpoints', () => {
	it('is one shared instance, released with its last user', () => {
		const media = fakeMatchMedia({ '(pointer: fine)': true })
		const a = effectScope()
		const b = effectScope()
		const first = a.run(() => useBreakpoints())!
		const second = b.run(() => useBreakpoints())!
		expect(second).toBe(first)
		expect(first.hasFinePointer.value).toBe(true)
		expect(media.listeners('(pointer: fine)')).toBe(1)
		a.stop()
		expect(media.listeners('(pointer: fine)')).toBe(1)
		b.stop()
		expect(media.listeners('(pointer: fine)')).toBe(0)
	})
})

describe('useMediaQuery on an older MediaQueryList', () => {
	it('falls back to addListener, or to nothing at all, instead of throwing', () => {
		const listeners: Array<() => void> = []
		vi.spyOn(window, 'matchMedia').mockReturnValue({
			matches: true,
			addListener: (listener: () => void) => listeners.push(listener),
			removeListener: () => undefined,
		} as unknown as MediaQueryList)
		const scope = effectScope()
		expect(scope.run(() => useMediaQuery('(x)'))!.value).toBe(true)
		expect(listeners).toHaveLength(1)
		scope.stop()

		vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false } as unknown as MediaQueryList)
		expect(effectScope().run(() => useMediaQuery('(y)'))!.value).toBe(false)
	})
})
