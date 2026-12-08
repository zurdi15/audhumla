import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'

import { useListNavigation } from '../useListNavigation'

const key = (name: string, target: EventTarget = document.body) => {
	const event = new KeyboardEvent('keydown', { key: name, cancelable: true })
	Object.defineProperty(event, 'target', { value: target })
	return event
}

function setup(initialIndex?: () => number) {
	const items = ref(['ash', 'elm', 'yew'])
	const onSelect = vi.fn()
	const nav = useListNavigation({ items, getKey: (item) => item, onSelect, idPrefix: 'tree', initialIndex })
	return { items, onSelect, nav }
}

describe('useListNavigation', () => {
	it('moves the active option with the arrows, wrapping around', () => {
		const { nav } = setup()
		expect(nav.activeDescendant.value).toBe('tree-ash')
		nav.onKeydown(key('ArrowUp'))
		expect(nav.activeItem.value).toBe('yew')
		nav.onKeydown(key('ArrowDown'))
		expect(nav.activeItem.value).toBe('ash')
	})

	it('picks the active option on Enter', () => {
		const { nav, onSelect } = setup()
		nav.onKeydown(key('ArrowDown'))
		const enter = key('Enter')
		nav.onKeydown(enter)
		expect(onSelect).toHaveBeenCalledWith('elm')
		expect(enter.defaultPrevented).toBe(true)
	})

	it('leaves Home and End to the text cursor in a search box', () => {
		const { nav } = setup()
		const home = key('End', document.createElement('input'))
		nav.onKeydown(home)
		expect(home.defaultPrevented).toBe(false)
		expect(nav.activeIndex.value).toBe(0)
		nav.onKeydown(key('End'))
		expect(nav.activeItem.value).toBe('yew')
	})

	it('starts on the current value and resets when the list changes', async () => {
		const { nav, items } = setup(() => 1)
		expect(nav.activeItem.value).toBe('elm')
		nav.onKeydown(key('ArrowDown'))
		items.value = ['oak', 'elm']
		await nextTick()
		expect(nav.activeItem.value).toBe('elm')
		items.value = ['oak']
		await nextTick()
		expect(nav.activeItem.value).toBe('oak')
	})
})
