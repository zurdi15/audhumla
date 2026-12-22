import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import { contrastInk, toCssColor, toCssHex } from '../../utils/color'
import AuCalendar from '../AuCalendar/AuCalendar.vue'
import AuColorDot from '../AuColor/AuColorDot.vue'
import AuColorSwatches from '../AuColor/AuColorSwatches.vue'
import AuContextMenu from '../AuContextMenu/AuContextMenu.vue'
import AuIconButton from '../AuButton/AuIconButton.vue'
import { CheckGlyph } from '../icons'
import AuThreads from '../AuThreads/AuThreads.vue'
import { dismissToast, toast, toasts } from '../AuToast/toast'

const mounted: VueWrapper[] = []

afterEach(() => {
	mounted.splice(0).forEach((wrapper) => wrapper.unmount())
	document.body.innerHTML = ''
	toasts.value.forEach((item) => dismissToast(item.id))
	vi.useRealTimers()
})

function track<T extends VueWrapper>(wrapper: T): T {
	mounted.push(wrapper)
	return wrapper
}

describe('colour helpers', () => {
	it('reads stored colours with or without the hash', () => {
		expect(toCssHex('e8e8e8')).toBe('#e8e8e8')
		expect(toCssHex('#e8e8e8')).toBe('#e8e8e8')
		expect(toCssHex('')).toBeUndefined()
		expect(toCssHex('#')).toBeUndefined()
		expect(toCssHex('nope')).toBeUndefined()
	})

	it('picks black on light backgrounds and white on dark ones', () => {
		expect(contrastInk('#ffffff')).toBe('black')
		expect(contrastInk('f5e642')).toBe('black')
		expect(contrastInk('#000000')).toBe('white')
		expect(contrastInk('#1f2a44')).toBe('white')
		expect(contrastInk('#fff')).toBe('black')
		expect(contrastInk(undefined)).toBe('black')
	})

	it('also takes colour functions such as oklch(), as apps on Tailwind 4 store them', () => {
		expect(toCssColor('oklch(76.9% 0.188 70.08)')).toBe('oklch(76.9% 0.188 70.08)')
		expect(toCssColor(' rgb(10 20 30) ')).toBe('rgb(10 20 30)')
		expect(toCssColor('e8e8e8')).toBe('#e8e8e8')
		expect(toCssColor('url(x)')).toBeUndefined()
		expect(contrastInk('oklch(76.9% 0.188 70.08)')).toBe('black')
		expect(contrastInk('oklch(0.379 0.146 265)')).toBe('white')
		expect(contrastInk('rgb(0, 0, 0)')).toBe('white')
		expect(contrastInk('rgb(255 255 255)')).toBe('black')
	})
})

describe('AuColorDot', () => {
	it('paints the stored colour, and stays neutral without one', () => {
		const painted = track(mount(AuColorDot, { props: { color: 'd9534f' } }))
		expect(painted.attributes('style')).toContain('background-color')
		const plain = track(mount(AuColorDot, { props: { color: null } }))
		expect(plain.attributes('style')).toBeUndefined()
	})
})

describe('AuColorSwatches', () => {
	const swatches = [
		{ value: '#418ad1', label: 'Blue' },
		{ value: '#d95256', label: 'Red' },
	]

	it('picks a swatch, clears, and marks the current one', async () => {
		const wrapper = track(mount(AuColorSwatches, { props: { label: 'Colour', swatches, modelValue: '#418ad1' } }))
		const radios = wrapper.findAll('[role="radio"]')
		expect(radios.map((radio) => radio.attributes('aria-checked'))).toEqual(['false', 'true', 'false'])
		await wrapper.get('[aria-label="Red"]').trigger('click')
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['#d95256'])
		await wrapper.get('[aria-label="No colour"]').trigger('click')
		expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([''])
	})

	it('marks a swatch stored as a colour function', () => {
		const palette = [{ value: 'oklch(76.9% 0.188 70.08)', label: 'Amber' }]
		const wrapper = track(mount(AuColorSwatches, { props: { label: 'Colour', swatches: palette, modelValue: 'oklch(76.9% 0.188 70.08)', clearable: false } }))
		expect(wrapper.get('[aria-label="Amber"]').attributes('aria-checked')).toBe('true')
		expect(wrapper.get('input[type="color"]').element.getAttribute('value')).toBe('#000000')
	})

	it('leaves out the system picker when `custom` is off', () => {
		const wrapper = track(mount(AuColorSwatches, { props: { label: 'Colour', swatches, modelValue: '', custom: false } }))
		expect(wrapper.find('input[type="color"]').exists()).toBe(false)
	})

	it('takes any other colour from the system picker', async () => {
		const wrapper = track(mount(AuColorSwatches, { props: { label: 'Colour', swatches, modelValue: '#123456' } }))
		const input = wrapper.get('input[type="color"]')
		expect((input.element as HTMLInputElement).value).toBe('#123456')
		await input.setValue('#abcdef')
		expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#abcdef'])
	})

	it('hides the clear swatch when it is not clearable', () => {
		const wrapper = track(mount(AuColorSwatches, { props: { label: 'Colour', swatches, clearable: false } }))
		expect(wrapper.find('[aria-label="No colour"]').exists()).toBe(false)
	})
})

describe('AuCalendar', () => {
	const mountCalendar = (modelValue: Date | null, props: Record<string, unknown> = {}) =>
		track(mount(AuCalendar, { props: { modelValue, locale: 'en', ...props }, attachTo: document.body }))

	it('shows six weeks of the month starting on the chosen weekday', () => {
		const wrapper = mountCalendar(new Date(2026, 11, 11), { weekStartsOn: 1 })
		expect(wrapper.get('h2').text()).toBe('December 2026')
		expect(wrapper.findAll('[role="row"]')).toHaveLength(7)
		expect(wrapper.findAll('[role="columnheader"]')[0]?.attributes('aria-label')).toBe('Monday')
		expect(wrapper.findAll('[role="gridcell"]')).toHaveLength(42)
	})

	it('picks a day and keeps the time of day', async () => {
		const wrapper = mountCalendar(new Date(2026, 11, 11, 18, 30))
		await wrapper.get('[data-day="20261215"]').trigger('click')
		const picked = wrapper.emitted('update:modelValue')?.[0]?.[0] as Date
		expect([picked.getFullYear(), picked.getMonth(), picked.getDate(), picked.getHours(), picked.getMinutes()]).toEqual([2026, 11, 15, 18, 30])
	})

	it('marks the chosen day and today', () => {
		const today = new Date()
		const wrapper = mountCalendar(new Date(today.getFullYear(), today.getMonth(), today.getDate()))
		const key = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()
		const cell = wrapper.get(`[data-day="${key}"]`)
		expect(cell.attributes('aria-current')).toBe('date')
		expect(cell.element.closest('[role="gridcell"]')?.getAttribute('aria-selected')).toBe('true')
	})

	it('disables days before the minimum and the arrow that leads only to them', async () => {
		const wrapper = mountCalendar(new Date(2026, 11, 11), { minValue: new Date(2026, 11, 5) })
		expect(wrapper.get('[data-day="20261204"]').attributes('disabled')).toBeDefined()
		expect(wrapper.get('[data-day="20261205"]').attributes('disabled')).toBeUndefined()
		expect(wrapper.get('[aria-label="Previous month"]').attributes('disabled')).toBeDefined()
	})

	it('moves by month with the arrows', async () => {
		const wrapper = mountCalendar(new Date(2026, 11, 11))
		await wrapper.get('[aria-label="Next month"]').trigger('click')
		expect(wrapper.get('h2').text()).toBe('January 2027')
	})

	it('moves the focus with the keyboard and crosses into the next month', async () => {
		const wrapper = mountCalendar(new Date(2026, 11, 30))
		const cell = wrapper.get('[data-day="20261230"]')
		expect(cell.attributes('tabindex')).toBe('0')
		await cell.trigger('keydown', { key: 'ArrowDown' })
		await nextTick()
		await nextTick()
		expect(wrapper.get('h2').text()).toBe('January 2027')
		expect(document.activeElement?.getAttribute('data-day')).toBe('20270106')
		await wrapper.get('[data-day="20270106"]').trigger('keydown', { key: 'PageUp' })
		await nextTick()
		await nextTick()
		expect(wrapper.get('h2').text()).toBe('December 2026')
	})
})

describe('AuContextMenu', () => {
	function mountMenu(onSelect = vi.fn()) {
		return track(
			mount(AuContextMenu, {
				props: { title: 'Task', items: [{ label: 'Duplicate', onSelect }] },
				slots: { default: () => h('p', { id: 'row' }, 'Row') },
				attachTo: document.body,
			}),
		)
	}

	it('opens its items where the pointer is on a right click', async () => {
		const select = vi.fn()
		const wrapper = mountMenu(select)
		wrapper.get('#row').element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 60 }))
		await nextTick()
		await nextTick()
		const item = document.querySelector<HTMLElement>('[role="menuitem"]')
		expect(item?.textContent).toContain('Duplicate')
		item?.click()
		expect(select).toHaveBeenCalledOnce()
	})

	it('does nothing while disabled', async () => {
		const wrapper = track(
			mount(AuContextMenu, {
				props: { title: 'Task', disabled: true, items: [{ label: 'Duplicate', onSelect: vi.fn() }] },
				slots: { default: () => h('p', { id: 'row' }, 'Row') },
				attachTo: document.body,
			}),
		)
		wrapper.get('#row').element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))
		await nextTick()
		expect(document.querySelector('[role="menuitem"]')).toBeNull()
	})

	it('still opens from its parent while the gestures are disabled', async () => {
		const wrapper = track(
			mount(AuContextMenu, {
				props: { title: 'Task', disabled: true, items: [{ label: 'Duplicate', onSelect: vi.fn() }] },
				slots: { default: () => h('p', { id: 'row' }, 'Row') },
				attachTo: document.body,
			}),
		)
		;(wrapper.vm as unknown as { open: () => void }).open()
		await nextTick()
		await nextTick()
		expect(document.querySelector('dialog')).not.toBeNull()
	})

	it('opens as a sheet after a long press', async () => {
		vi.useFakeTimers()
		const wrapper = mountMenu()
		await nextTick()
		wrapper.get('#row').element.dispatchEvent(
			new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true, clientX: 10, clientY: 10 }),
		)
		vi.advanceTimersByTime(500)
		await nextTick()
		await nextTick()
		expect(document.querySelector('dialog')).not.toBeNull()
	})

	it('cancels the long press when the finger drifts', async () => {
		vi.useFakeTimers()
		const wrapper = mountMenu()
		await nextTick()
		const row = wrapper.get('#row').element
		row.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true, clientX: 10, clientY: 10 }))
		row.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'touch', clientX: 60, clientY: 10 }))
		vi.advanceTimersByTime(600)
		await nextTick()
		expect(document.querySelector('dialog')).toBeNull()
	})

	it('opens at the end of a press that stayed put, not before the delay', async () => {
		vi.useFakeTimers()
		const wrapper = mountMenu()
		await nextTick()
		wrapper.get('#row').element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', isPrimary: true }))
		vi.advanceTimersByTime(200)
		wrapper.get('#row').element.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }))
		vi.advanceTimersByTime(600)
		await nextTick()
		expect(document.querySelector('dialog')).toBeNull()
	})
})

describe('AuIconButton tooltip', () => {
	it('is a plain button unless asked for a tooltip', () => {
		const wrapper = track(mount(AuIconButton, { props: { icon: CheckGlyph, label: 'Done' } }))
		expect(wrapper.element.tagName).toBe('BUTTON')
	})

	it('forwards a parent trigger\'s attributes to the button when it has a tooltip', () => {
		const wrapper = track(
			mount(
				defineComponent({
					setup: () => () => h(AuIconButton, { icon: CheckGlyph, label: 'Done', tooltip: true, 'aria-haspopup': 'menu' }),
				}),
				{ attachTo: document.body },
			),
		)
		expect(wrapper.get('button').attributes('aria-haspopup')).toBe('menu')
		expect(wrapper.get('button').attributes('aria-label')).toBe('Done')
	})
})

describe('toast ids', () => {
	it('replaces the toast that has the same id instead of stacking', () => {
		toast('Offline', { id: 'offline', tone: 'warning', duration: Infinity })
		toast('Still offline', { id: 'offline', tone: 'warning', duration: Infinity })
		expect(toasts.value).toHaveLength(1)
		expect(toasts.value[0]?.title).toBe('Still offline')
	})

	it('closes a toast by its id', () => {
		toast('Update ready', { id: 'update', duration: Infinity })
		toast.dismiss('update')
		expect(toasts.value).toHaveLength(0)
	})

	it('still closes by number', () => {
		const id = toast('Saved')
		toast.dismiss(id)
		expect(toasts.value).toHaveLength(0)
	})
})

describe('AuThreads', () => {
	it('is decorative', () => {
		expect(track(mount(AuThreads)).attributes('aria-hidden')).toBe('true')
	})
})
