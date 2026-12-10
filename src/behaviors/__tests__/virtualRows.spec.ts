import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, h, ref } from 'vue'

import { useVirtualRows } from '../useVirtualRows'

const ROW = 72
const OVERSCAN = 2
const THRESHOLD = 10
const VIEWPORT = 720

// A scroller with the list inside, as an app's scrolling <main> holds a long queue.
function makeHarness(initialCount: number) {
	return defineComponent({
		setup() {
			const count = ref(initialCount)
			const rows = useVirtualRows(
				computed(() => count.value),
				{ rowHeight: ROW, overscan: OVERSCAN, threshold: THRESHOLD },
			)
			return { count, ...rows, setList: (element: unknown) => (rows.listEl.value = element as HTMLElement) }
		},
		render() {
			return h('div', { class: 'scroller', style: 'overflow-y: auto' }, [
				h(
					'ul',
					{ ref: this.setList, style: { paddingTop: `${this.padTop}px`, paddingBottom: `${this.padBottom}px` } },
					Array.from({ length: this.end - this.start }, (_, i) =>
						h('li', { key: this.start + i, 'data-index': this.start + i }, `row ${this.start + i}`),
					),
				),
			])
		},
	})
}

// In the document, so getComputedStyle finds the scroller.
function mountHarness(count: number) {
	return mount(makeHarness(count), { attachTo: document.body })
}

// Scrolling moves the list up: its rect top goes negative as the scroller scrolls down.
function stubGeometry(wrapper: ReturnType<typeof mount>) {
	const scroller = wrapper.get('.scroller').element as HTMLElement
	const list = wrapper.get('ul').element as HTMLElement
	Object.defineProperty(scroller, 'clientHeight', { value: VIEWPORT, configurable: true })
	vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({ top: 0 } as DOMRect)
	let scrollTop = 0
	vi.spyOn(list, 'getBoundingClientRect').mockImplementation(() => ({ top: -scrollTop }) as DOMRect)
	return {
		async scrollTo(px: number) {
			scrollTop = px
			scroller.dispatchEvent(new Event('scroll'))
			for (let i = 0; i < 5; i++) await wrapper.vm.$nextTick()
		},
	}
}

describe('useVirtualRows', () => {
	beforeEach(() => {
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
			callback(0)
			return 1
		})
		vi.stubGlobal('cancelAnimationFrame', vi.fn())
	})
	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('renders a short list whole, with no spacers', async () => {
		const wrapper = mountHarness(THRESHOLD)
		await stubGeometry(wrapper).scrollTo(0)
		expect(wrapper.findAll('li')).toHaveLength(THRESHOLD)
		expect([wrapper.vm.virtual, wrapper.vm.padTop, wrapper.vm.padBottom]).toEqual([false, 0, 0])
		wrapper.unmount()
	})

	it('mounts only the rows on screen plus the overscan, keeping the total height', async () => {
		const wrapper = mountHarness(2000)
		const { scrollTo } = stubGeometry(wrapper)
		await scrollTo(0)
		const rendered = Math.ceil(VIEWPORT / ROW) + OVERSCAN
		expect(wrapper.findAll('li')).toHaveLength(rendered)
		expect(wrapper.vm.padBottom).toBe((2000 - rendered) * ROW)

		await scrollTo(ROW * 100)
		expect(wrapper.vm.start).toBe(100 - OVERSCAN)
		expect((wrapper.get('li').element as HTMLElement).dataset.index).toBe(String(100 - OVERSCAN))
		const count = wrapper.findAll('li').length
		expect(wrapper.vm.padTop + count * ROW + wrapper.vm.padBottom).toBe(2000 * ROW)
		wrapper.unmount()
	})

	it('places the window by the measured height of each row', async () => {
		const wrapper = mountHarness(500)
		const { scrollTo } = stubGeometry(wrapper)
		// Rows alternate 60 and 120px; the list and scroller keep their own stubs.
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
			return { height: Number(this.dataset.index) % 2 ? 120 : 60, top: 0 } as DOMRect
		})
		await scrollTo(0)
		expect(wrapper.vm.rowHeight).toBe(90)
		// 60+120+60+120+60+120+60 = 600: row 7 is the first on screen (at a fixed 72px, row 8).
		await scrollTo(600)
		expect(wrapper.vm.start).toBe(7 - OVERSCAN)
		expect(wrapper.vm.padTop).toBe(60 + 120 + 60 + 120 + 60)
		wrapper.unmount()
	})

	it('clamps the window at the end, follows the row count and lets go of the scroller', async () => {
		const wrapper = mountHarness(300)
		const { scrollTo } = stubGeometry(wrapper)
		await scrollTo(ROW * 300)
		expect([wrapper.vm.end, wrapper.vm.padBottom]).toEqual([300, 0])

		await scrollTo(0)
		const before = wrapper.vm.padBottom
		wrapper.vm.count = 700
		await wrapper.vm.$nextTick()
		expect(wrapper.vm.padBottom).toBe(before + 400 * ROW)

		const remove = vi.spyOn(wrapper.get('.scroller').element, 'removeEventListener')
		wrapper.unmount()
		expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function))
	})
})
