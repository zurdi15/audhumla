import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref, type Ref } from 'vue'

import { tabbables } from '../focus'
import { useFocusTrap } from '../useFocusTrap'
import { useRovingFocus, type UseRovingFocusOptions } from '../useRovingFocus'

const mounted: VueWrapper[] = []
afterEach(() => {
	while (mounted.length) mounted.pop()?.unmount()
})

const tab = (target: Element, shiftKey = false) =>
	target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }))
const press = (target: Element, key: string) =>
	target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))

describe('tabbables', () => {
	it('finds what Tab reaches, in order', () => {
		const root = document.createElement('div')
		root.innerHTML = `
			<button id="a">a</button>
			<button disabled>no</button>
			<a href="#x" id="b">b</a>
			<a>no href</a>
			<input type="hidden">
			<div tabindex="-1">no</div>
			<div tabindex="0" id="c">c</div>
			<div hidden><button>no</button></div>
			<div inert><button>no</button></div>
		`
		document.body.append(root)
		expect(tabbables(root).map((element) => element.id)).toEqual(['a', 'b', 'c'])
		root.remove()
	})
})

describe('useFocusTrap', () => {
	function trap(active: Ref<boolean>) {
		const wrapper = mount(
			defineComponent({
				setup() {
					const panel = ref<HTMLElement | null>(null)
					useFocusTrap(panel, active)
					return () =>
						h('div', [
							h('button', { id: 'opener' }, 'open'),
							h('div', { ref: panel, tabindex: -1 }, [h('button', { id: 'first' }, '1'), h('button', { id: 'last' }, '2')]),
						])
				},
			}),
			{ attachTo: document.body },
		)
		mounted.push(wrapper)
		return wrapper
	}

	it('moves focus in, wraps Tab at both ends and gives focus back', async () => {
		const active = ref(false)
		const wrapper = trap(active)
		const opener = wrapper.get('#opener').element as HTMLElement
		const first = wrapper.get('#first').element as HTMLElement
		const last = wrapper.get('#last').element as HTMLElement
		opener.focus()

		active.value = true
		await flushPromises()
		expect(document.activeElement).toBe(first)

		last.focus()
		tab(last)
		expect(document.activeElement).toBe(first)
		tab(first, true)
		expect(document.activeElement).toBe(last)

		active.value = false
		await flushPromises()
		expect(document.activeElement).toBe(opener)
	})
})

describe('useRovingFocus', () => {
	function group(options: UseRovingFocusOptions = {}, disabled: number[] = []) {
		const wrapper = mount(
			defineComponent({
				setup() {
					const root = ref<HTMLElement | null>(null)
					const { onKeydown } = useRovingFocus(root, options)
					return () =>
						h(
							'div',
							{ ref: root, onKeydown },
							[0, 1, 2, 3].map((index) =>
								h('button', { 'data-au-roving': '', id: `item-${index}`, disabled: disabled.includes(index) }, String(index)),
							),
						)
				},
			}),
			{ attachTo: document.body },
		)
		mounted.push(wrapper)
		const item = (index: number) => wrapper.get(`#item-${index}`).element as HTMLElement
		return { item }
	}

	it('moves with the arrows, wraps around and jumps with Home and End', () => {
		const onMove = vi.fn()
		const { item } = group({ onMove })
		item(1).focus()

		press(item(1), 'ArrowRight')
		expect(document.activeElement).toBe(item(2))
		expect(onMove).toHaveBeenLastCalledWith(item(2), 2)

		press(item(2), 'End')
		expect(document.activeElement).toBe(item(3))
		press(item(3), 'ArrowRight')
		expect(document.activeElement).toBe(item(0))
		press(item(0), 'ArrowLeft')
		expect(document.activeElement).toBe(item(3))
		press(item(3), 'Home')
		expect(document.activeElement).toBe(item(0))
	})

	it('skips disabled items and stops at the ends without loop', () => {
		const { item } = group({ loop: false }, [1])
		item(0).focus()
		press(item(0), 'ArrowRight')
		expect(document.activeElement).toBe(item(2))
		press(item(2), 'End')
		press(item(3), 'ArrowRight')
		expect(document.activeElement).toBe(item(3))
	})

	it('ignores the other axis', () => {
		const { item } = group({ orientation: 'horizontal' })
		item(0).focus()
		press(item(0), 'ArrowDown')
		expect(document.activeElement).toBe(item(0))
	})
})
