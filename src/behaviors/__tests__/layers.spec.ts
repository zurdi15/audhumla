import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref, type Ref } from 'vue'

import { useDismiss, type DismissReason } from '../useDismiss'
import { useLayerStack, usePageCovered, type LayerState } from '../useLayerStack'

const mounted: VueWrapper[] = []
afterEach(() => {
	while (mounted.length) mounted.pop()?.unmount()
	vi.useRealTimers()
})

function layer(open: Ref<boolean>, onDismiss = vi.fn<(reason: DismissReason) => void>()) {
	let state!: LayerState
	const wrapper = mount(
		defineComponent({
			setup() {
				const panel = ref<HTMLElement | null>(null)
				state = useDismiss({ open, inside: () => [panel.value], onDismiss })
				return () => h('div', { ref: panel }, h('button', 'inside'))
			},
		}),
		{ attachTo: document.body },
	)
	mounted.push(wrapper)
	return { wrapper, state, onDismiss }
}

const escape = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
const pressOn = (target: EventTarget) =>
	target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, composed: true, button: 0 }))

describe('useLayerStack', () => {
	it('puts the last layer opened on top', () => {
		const first = ref(true)
		const second = ref(true)
		const a = layer(first)
		const b = layer(second)
		expect(a.state.isTop.value).toBe(false)
		expect(b.state.isTop.value).toBe(true)
		expect([a.state.depth.value, b.state.depth.value]).toEqual([0, 1])

		second.value = false
		expect(a.state.isTop.value).toBe(true)
	})

	it('leaves the stack when its scope ends', () => {
		const open = ref(true)
		const { wrapper } = layer(open)
		const other = mount(
			defineComponent({
				setup() {
					const state = useLayerStack(ref(true))
					return () => h('i', String(state.depth.value))
				},
			}),
		)
		mounted.push(other)
		expect(other.text()).toBe('1')
		wrapper.unmount()
		mounted.splice(mounted.indexOf(wrapper), 1)
		return nextTick().then(() => expect(other.text()).toBe('0'))
	})

	it('keeps the page covered until the last layer has animated out', async () => {
		vi.useFakeTimers()
		const covered = usePageCovered()
		const open = ref(false)
		layer(open)
		open.value = true
		await nextTick()
		expect(covered.value).toBe(true)
		open.value = false
		await nextTick()
		expect(covered.value).toBe(true)
		vi.advanceTimersByTime(250)
		expect(covered.value).toBe(false)
	})
})

describe('useDismiss', () => {
	it('closes only the top layer on Escape', () => {
		const first = ref(true)
		const second = ref(true)
		const a = layer(first, vi.fn(() => {
			first.value = false
		}))
		const b = layer(second, vi.fn(() => {
			second.value = false
		}))

		escape()
		expect(b.onDismiss).toHaveBeenCalledWith('escape')
		expect(a.onDismiss).not.toHaveBeenCalled()

		escape()
		expect(a.onDismiss).toHaveBeenCalledOnce()
	})

	it('closes one layer per Escape even when the top one was mounted first', () => {
		const later = ref(false)
		const earlier = ref(true)
		const top = layer(later, vi.fn(() => {
			later.value = false
		}))
		const below = layer(earlier, vi.fn(() => {
			earlier.value = false
		}))
		later.value = true

		escape()
		expect(top.onDismiss).toHaveBeenCalledOnce()
		expect(below.onDismiss).not.toHaveBeenCalled()
	})

	it('closes on a press outside, not inside', () => {
		const open = ref(true)
		const { wrapper, onDismiss } = layer(open)
		pressOn(wrapper.find('button').element)
		expect(onDismiss).not.toHaveBeenCalled()
		pressOn(document.body)
		expect(onDismiss).toHaveBeenCalledWith('outside')
	})

	it('ignores everything while closed', () => {
		const { onDismiss } = layer(ref(false))
		escape()
		pressOn(document.body)
		expect(onDismiss).not.toHaveBeenCalled()
	})
})
