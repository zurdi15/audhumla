import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import { provideAudhumlaLocale } from '../../i18n'
import AuListRow from '../AuListRow/AuListRow.vue'
import AuLogView, { stripAnsi } from '../AuLogView/AuLogView.vue'
import AuPullToRefresh from '../AuPullToRefresh/AuPullToRefresh.vue'
import AuRelativeTime, { formatRelativeTime } from '../AuRelativeTime/AuRelativeTime.vue'
import AuStatusDot from '../AuStatusDot/AuStatusDot.vue'

const touch = (type: string, x: number, y = 10) =>
	new PointerEvent(type, { bubbles: true, pointerType: 'touch', isPrimary: true, pointerId: 1, clientX: x, clientY: y })

function spanish<P extends Record<string, unknown>>(component: unknown, props: P) {
	return mount(
		defineComponent({
			setup() {
				provideAudhumlaLocale('es')
				return () => h(component as never, props)
			},
		}),
	)
}

afterEach(() => {
	vi.useRealTimers()
	document.body.innerHTML = ''
})

describe('AuListRow swipe actions', () => {
	const actions = () => ({
		read: vi.fn(),
		archive: vi.fn(),
	})

	function swipeRow(spies: ReturnType<typeof actions>) {
		return mount(AuListRow, {
			props: {
				label: 'Deploy finished',
				leadingAction: { label: 'Mark read', tone: 'accent', onAction: spies.read },
				trailingAction: { label: 'Archive', tone: 'danger', onAction: spies.archive },
			},
			attachTo: document.body,
		})
	}

	it('stays the row itself without actions, so links and attributes land on it', () => {
		const plain = mount(AuListRow, { props: { label: 'Docs', as: 'a' }, attrs: { href: '/docs', 'aria-current': 'page' } })
		expect(plain.element.tagName).toBe('A')
		expect(plain.attributes()).toMatchObject({ href: '/docs', 'aria-current': 'page' })
	})

	it('runs the side swiped past 40% of the width, and nothing short of it', async () => {
		const spies = actions()
		const wrapper = swipeRow(spies)
		const row = wrapper.get('button').element as HTMLElement
		Object.defineProperty(row, 'offsetWidth', { value: 300 })
		await nextTick()
		row.dispatchEvent(touch('pointerdown', 0))
		row.dispatchEvent(touch('pointermove', 100))
		row.dispatchEvent(touch('pointerup', 100))
		expect(spies.read).not.toHaveBeenCalled()

		row.dispatchEvent(touch('pointerdown', 0))
		row.dispatchEvent(touch('pointermove', 130))
		await nextTick()
		expect(wrapper.text()).toContain('Mark read')
		row.dispatchEvent(touch('pointerup', 130))
		expect(spies.read).toHaveBeenCalledOnce()

		row.dispatchEvent(touch('pointerdown', 300))
		row.dispatchEvent(touch('pointermove', 150))
		row.dispatchEvent(touch('pointerup', 150))
		expect(spies.archive).toHaveBeenCalledOnce()
	})

	it('moves the row with a transform only, and leaves vertical drags to the scroll', async () => {
		const spies = actions()
		const wrapper = swipeRow(spies)
		const row = wrapper.get('button').element as HTMLElement
		expect(row.className).toContain('touch-pan-y')
		await nextTick()
		row.dispatchEvent(touch('pointerdown', 0, 0))
		row.dispatchEvent(touch('pointermove', 50, 0))
		await nextTick()
		expect(row.style.transform).toBe('translateX(50px)')
		row.dispatchEvent(touch('pointerup', 50, 0))

		row.dispatchEvent(touch('pointerdown', 0, 0))
		row.dispatchEvent(touch('pointermove', 5, 60))
		row.dispatchEvent(touch('pointermove', 200, 60))
		await nextTick()
		expect(row.style.transform).toBe('')
	})

	it('offers both actions as buttons for keyboards and screen readers', async () => {
		const spies = actions()
		const wrapper = swipeRow(spies)
		const buttons = wrapper.findAll('button').filter((b) => b.text() !== 'Deploy finished')
		expect(buttons.map((b) => b.text())).toEqual(['Mark read', 'Archive'])
		expect(buttons[0]!.classes()).toContain('sr-only')
		await buttons[1]!.trigger('click')
		expect(spies.archive).toHaveBeenCalledOnce()
	})
})

describe('AuStatusDot', () => {
	it('is an image named by its label, pulsing when live', () => {
		const dot = mount(AuStatusDot, { props: { label: 'Online', tone: 'success', live: true } })
		expect(dot.attributes()).toMatchObject({ role: 'img', 'aria-label': 'Online' })
		expect(dot.classes()).toEqual(expect.arrayContaining(['bg-success', 'animate-pulse']))
	})
})

describe('AuRelativeTime', () => {
	const now = Date.UTC(2026, 11, 20, 12, 0, 0)

	it('says how long ago in the components language', () => {
		expect(formatRelativeTime(new Date(now - 20_000), now, 'en')).toBe('now')
		expect(formatRelativeTime(new Date(now - 5 * 60_000), now, 'en')).toBe('5 minutes ago')
		expect(formatRelativeTime(new Date(now - 86_400_000), now, 'en')).toBe('yesterday')
		expect(formatRelativeTime(new Date(now + 3 * 3_600_000), now, 'es')).toBe('dentro de 3 horas')
	})

	it('renders a time element with the exact moment, and moves on every minute', async () => {
		vi.useFakeTimers()
		vi.setSystemTime(now)
		const wrapper = spanish(AuRelativeTime, { value: now - 59_000 })
		const time = wrapper.get('time')
		expect(time.attributes('datetime')).toBe(new Date(now - 59_000).toISOString())
		expect(time.text()).toBe('ahora')
		vi.advanceTimersByTime(60_000)
		await nextTick()
		expect(wrapper.get('time').text()).toBe('hace 1 minuto')
	})
})

describe('AuLogView', () => {
	it('strips ANSI escapes and stamps lines that carry a time', () => {
		expect(stripAnsi('\u001B[32mready\u001B[0m \u001B]0;title\u0007ok')).toBe('ready ok')
		const wrapper = mount(AuLogView, {
			props: { label: 'Logs', lines: ['plain', { text: '\u001B[1mbold\u001B[0m', ts: Date.UTC(2026, 0, 1, 9, 5, 7) }] },
		})
		expect(wrapper.get('[role="log"]').attributes('aria-label')).toBe('Logs')
		expect(wrapper.text()).toContain('bold')
		expect(wrapper.text()).not.toContain('\u001B')
		expect(wrapper.findAll('.tabular-nums')).toHaveLength(1)
	})

	it('keeps only the newest lines and says how many it hides', () => {
		const lines = Array.from({ length: 12 }, (_, i) => `line ${i}`)
		const wrapper = spanish(AuLogView, { label: 'Logs', lines, max: 10 })
		expect(wrapper.text()).toContain('2 líneas anteriores ocultas')
		expect(wrapper.text()).not.toContain('line 1\n')
		expect(wrapper.findAll('[role="log"] > div')).toHaveLength(10)
	})

	it('toggles wrapping through v-model and copies the whole log', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
		const wrapper = mount(AuLogView, { props: { label: 'Logs', lines: ['a', 'b'], wrap: false } })
		const [wrapButton, copyButton] = wrapper.findAll('button')
		await wrapButton!.trigger('click')
		expect(wrapper.emitted('update:wrap')).toEqual([[true]])
		await copyButton!.trigger('click')
		expect(writeText).toHaveBeenCalledWith('a\nb')
	})

	it('follows the tail until scrolled up, then offers to jump back', async () => {
		const wrapper = mount(AuLogView, { props: { label: 'Logs', lines: ['a'] }, attachTo: document.body })
		const log = wrapper.get('[role="log"]').element as HTMLElement
		Object.defineProperties(log, {
			scrollHeight: { value: 1000, configurable: true },
			clientHeight: { value: 200, configurable: true },
		})
		await wrapper.setProps({ lines: ['a', 'b'] })
		await nextTick()
		expect(log.scrollTop).toBe(1000)

		log.scrollTop = 100
		await wrapper.get('[role="log"]').trigger('scroll')
		const jump = wrapper.findAll('button').at(-1)!
		expect(jump.attributes('tabindex')).toBe('0')
		await wrapper.setProps({ lines: ['a', 'b', 'c'] })
		await nextTick()
		expect(log.scrollTop).toBe(100)
		await jump.trigger('click')
		expect(log.scrollTop).toBe(1000)
	})
})

describe('AuPullToRefresh', () => {
	const touchEvent = (type: string, y: number) =>
		new TouchEvent(type, {
			bubbles: true,
			cancelable: true,
			touches: type === 'touchend' ? [] : [new Touch({ identifier: 0, target: document.body, clientX: 0, clientY: y })],
		})

	it('refreshes once pulled past the threshold from the top, holding the spinner until done', async () => {
		let finish: () => void = () => {}
		const onRefresh = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
		const wrapper = mount(AuPullToRefresh, { props: { onRefresh }, slots: { default: '<p>list</p>' }, attachTo: document.body })
		const scroller = wrapper.get('.overflow-y-auto').element as HTMLElement
		await nextTick()
		scroller.dispatchEvent(touchEvent('touchstart', 0))
		const move = touchEvent('touchmove', 200)
		scroller.dispatchEvent(move)
		expect(move.defaultPrevented).toBe(true)
		scroller.dispatchEvent(touchEvent('touchend', 200))
		await nextTick()
		expect(onRefresh).toHaveBeenCalledOnce()
		expect(wrapper.attributes('aria-busy')).toBe('true')
		expect(wrapper.find('[data-au-motion="essential"]').exists()).toBe(true)
		finish()
		await new Promise((resolve) => setTimeout(resolve, 0))
		await nextTick()
		expect(wrapper.attributes('aria-busy')).toBeUndefined()
	})

	it('ignores short pulls, pushes up and pulls that start below the top', async () => {
		const onRefresh = vi.fn()
		const wrapper = mount(AuPullToRefresh, { props: { onRefresh }, attachTo: document.body })
		const scroller = wrapper.get('.overflow-y-auto').element as HTMLElement
		await nextTick()
		scroller.dispatchEvent(touchEvent('touchstart', 0))
		scroller.dispatchEvent(touchEvent('touchmove', 60))
		scroller.dispatchEvent(touchEvent('touchend', 60))
		scroller.dispatchEvent(touchEvent('touchstart', 200))
		const up = touchEvent('touchmove', 100)
		scroller.dispatchEvent(up)
		expect(up.defaultPrevented).toBe(false)
		scroller.scrollTop = 40
		scroller.dispatchEvent(touchEvent('touchstart', 0))
		scroller.dispatchEvent(touchEvent('touchmove', 300))
		scroller.dispatchEvent(touchEvent('touchend', 300))
		await nextTick()
		expect(onRefresh).not.toHaveBeenCalled()
	})
})
