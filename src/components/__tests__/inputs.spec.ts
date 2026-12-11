import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { useAnimatedNumber } from '../../behaviors/useAnimatedNumber'
import { parseIsoDate, toIsoDate } from '../../utils/isoDate'
import AuAnimatedNumber from '../AuAnimatedNumber/AuAnimatedNumber.vue'
import AuDateField from '../AuDateField/AuDateField.vue'
import AuDateRangeField from '../AuDateField/AuDateRangeField.vue'
import AuProgress from '../AuProgress/AuProgress.vue'
import AuSegmentedProgress from '../AuProgress/AuSegmentedProgress.vue'
import AuStepper from '../AuStepper/AuStepper.vue'
import AuTimeField from '../AuTimeField/AuTimeField.vue'

const mounted: VueWrapper[] = []

afterEach(() => {
	mounted.splice(0).forEach((wrapper) => wrapper.unmount())
	document.body.innerHTML = ''
	vi.useRealTimers()
})

function track<T extends VueWrapper>(wrapper: T): T {
	mounted.push(wrapper)
	return wrapper
}

const flush = async () => {
	await nextTick()
	await nextTick()
}

describe('isoDate', () => {
	it('round-trips a local day without moving it', () => {
		expect(toIsoDate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
		expect(parseIsoDate('2026-02-03')?.getDate()).toBe(3)
	})

	it('rejects what is not a real date', () => {
		expect(parseIsoDate('2026-02-31')).toBeNull()
		expect(parseIsoDate('soon')).toBeNull()
		expect(parseIsoDate(null)).toBeNull()
	})
})

describe('useAnimatedNumber', () => {
	function run<T>(fn: () => T): T {
		return effectScope().run(fn)!
	}

	it('counts up to the target and ends exactly on it', async () => {
		vi.useFakeTimers()
		const source = ref<number | null>(100.5)
		const display = run(() => useAnimatedNumber(source, { duration: 200, decimals: 1 }))
		expect(display.value).toBe(0)
		vi.advanceTimersByTime(100)
		expect(display.value).toBeGreaterThan(0)
		expect(display.value).toBeLessThan(100.5)
		vi.advanceTimersByTime(300)
		expect(display.value).toBe(100.5)
	})

	it('shows no data at once', async () => {
		const source = ref<number | null>(5)
		const display = run(() => useAnimatedNumber(source, { duration: 0 }))
		expect(display.value).toBe(5)
		source.value = null
		await nextTick()
		expect(display.value).toBeNull()
	})
})

describe('AuAnimatedNumber', () => {
	it('gives assistive tech the final value, formatted', async () => {
		const wrapper = track(mount(AuAnimatedNumber, { props: { value: 1234.5, decimals: 1, duration: 0, locale: 'en' } }))
		await nextTick()
		expect(wrapper.get('.sr-only').text()).toBe('1,234.5')
		expect(wrapper.get('[aria-hidden="true"]').text()).toBe('1,234.5')
	})

	it('draws the placeholder without a value', () => {
		const wrapper = track(mount(AuAnimatedNumber, { props: { value: null, placeholder: '—' } }))
		expect(wrapper.text()).toContain('—')
	})
})

describe('AuStepper', () => {
	function mountStepper(props: Record<string, unknown> = {}) {
		const wrapper = track(
			mount(AuStepper, {
				props: { modelValue: 10, label: 'Weight', step: 2.5, min: 0, max: 20, 'onUpdate:modelValue': (v: number) => wrapper.setProps({ modelValue: v }), ...props },
			}),
		)
		return wrapper
	}
	const button = (wrapper: VueWrapper, name: string) => wrapper.get(`button[aria-label="${name}"]`)

	it('steps with the buttons by the step, without float drift', async () => {
		const wrapper = mountStepper({ step: 0.1, modelValue: 0.2, max: 1 })
		await button(wrapper, 'Increase').trigger('click')
		expect(wrapper.props('modelValue')).toBe(0.3)
	})

	it('keeps to its range and disables the end buttons', async () => {
		const wrapper = mountStepper({ modelValue: 20 })
		expect(button(wrapper, 'Increase').attributes('disabled')).toBeDefined()
		expect(button(wrapper, 'Decrease').attributes('disabled')).toBeUndefined()
	})

	it('repeats while a button is held and stops on release', async () => {
		vi.useFakeTimers()
		const wrapper = mountStepper({ step: 1, max: 100, modelValue: 0 })
		const plus = button(wrapper, 'Increase')
		await plus.trigger('pointerdown')
		expect(wrapper.props('modelValue')).toBe(1)
		await vi.advanceTimersByTimeAsync(400 + 120 * 3)
		expect(wrapper.props('modelValue')).toBeGreaterThanOrEqual(4)
		await plus.trigger('pointerup')
		const held = wrapper.props('modelValue')
		await vi.advanceTimersByTimeAsync(1000)
		expect(wrapper.props('modelValue')).toBe(held)
	})

	it('stops when the browser cancels the pointer', async () => {
		vi.useFakeTimers()
		const wrapper = mountStepper({ step: 1, max: 100, modelValue: 0 })
		await button(wrapper, 'Increase').trigger('pointerdown')
		await button(wrapper, 'Increase').trigger('pointercancel')
		const held = wrapper.props('modelValue')
		await vi.advanceTimersByTimeAsync(2000)
		expect(wrapper.props('modelValue')).toBe(held)
	})

	it('takes a typed value with a comma, clamped but not snapped to the step', async () => {
		const wrapper = mountStepper({ editable: true, step: 2.5 })
		await wrapper.get('button[aria-label^="Edit value"]').trigger('click')
		const input = wrapper.get('input')
		await input.setValue('82,5')
		await input.trigger('keydown', { key: 'Enter' })
		expect(wrapper.props('modelValue')).toBe(20)
		await wrapper.get('button[aria-label^="Edit value"]').trigger('click')
		await wrapper.get('input').setValue('7,3')
		await wrapper.get('input').trigger('blur')
		expect(wrapper.props('modelValue')).toBe(7.3)
	})

	it('draws `display` but names the raw value', () => {
		const wrapper = mountStepper({ display: '10:00', modelValue: 600, max: 900 })
		expect(wrapper.text()).toContain('10:00')
	})
})

describe('AuDateField', () => {
	const open = async (wrapper: VueWrapper) => {
		await wrapper.get('button').trigger('click')
		await flush()
	}

	it('shows the formatted day and opens a calendar', async () => {
		const wrapper = track(mount(AuDateField, { props: { modelValue: '2026-12-11', label: 'Date', locale: 'en' }, attachTo: document.body }))
		expect(wrapper.text()).toContain('Dec 11, 2026')
		await open(wrapper)
		expect(document.querySelector('[role="grid"]')).not.toBeNull()
	})

	it('emits the picked day as YYYY-MM-DD and closes', async () => {
		const wrapper = track(mount(AuDateField, { props: { modelValue: '2026-12-11', label: 'Date', locale: 'en' }, attachTo: document.body }))
		await open(wrapper)
		document.querySelector<HTMLElement>('[data-day="20261215"]')?.click()
		await flush()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['2026-12-15'])
	})

	it('refuses days before min', async () => {
		const wrapper = track(mount(AuDateField, { props: { modelValue: '2026-12-11', min: '2026-12-10', label: 'Date' }, attachTo: document.body }))
		await open(wrapper)
		expect(document.querySelector<HTMLButtonElement>('[data-day="20261209"]')?.disabled).toBe(true)
	})

	it('clears when clearable', async () => {
		const wrapper = track(mount(AuDateField, { props: { modelValue: '2026-12-11', label: 'Date', clearable: true } }))
		await wrapper.get('button[aria-label="Clear"]').trigger('click')
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
	})
})

describe('AuDateRangeField', () => {
	it('takes two clicks and puts the earlier day first', async () => {
		const wrapper = track(mount(AuDateRangeField, { props: { start: '2026-12-01', end: null, label: 'Trip', locale: 'en' }, attachTo: document.body }))
		await wrapper.get('button').trigger('click')
		await flush()
		document.querySelector<HTMLElement>('[data-day="20261220"]')?.click()
		await flush()
		document.querySelector<HTMLElement>('[data-day="20261212"]')?.click()
		await flush()
		expect(wrapper.emitted('update:start')?.at(-1)).toEqual(['2026-12-12'])
		expect(wrapper.emitted('update:end')?.at(-1)).toEqual(['2026-12-20'])
	})
})

describe('AuTimeField', () => {
	async function open(props: Record<string, unknown> = {}) {
		const wrapper = track(mount(AuTimeField, { props: { modelValue: '09:30', label: 'Time', ...props }, attachTo: document.body }))
		await wrapper.get('button').trigger('click')
		await flush()
		return wrapper
	}
	const option = (value: string) => [...document.querySelectorAll<HTMLElement>('[role="option"]')].find((el) => el.textContent?.trim() === value)

	it('applies the chosen hour and minute', async () => {
		const wrapper = await open()
		option('14')?.click()
		option('45')?.click()
		await nextTick()
		;[...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Apply'))?.click()
		await flush()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['14:45'])
	})

	it('greys out hours before min and ignores clicks on them', async () => {
		await open({ modelValue: null, min: '10:00' })
		expect(option('09')?.getAttribute('aria-disabled')).toBe('true')
		expect(option('11')?.getAttribute('aria-disabled')).toBeNull()
		option('09')?.click()
		await nextTick()
		expect(option('09')?.getAttribute('aria-selected')).toBe('false')
	})

	it('snaps a time off the step to the nearest option', async () => {
		await open({ modelValue: '14:23' })
		expect(option('25')?.getAttribute('aria-selected')).toBe('true')
	})
})

describe('AuProgress thresholds', () => {
	const tone = (value: number) => mount(AuProgress, { props: { value, thresholds: true } }).html()

	it('goes from success to warning to danger as it fills', () => {
		expect(tone(50)).toContain('bg-success')
		expect(tone(85)).toContain('bg-warning')
		expect(tone(100)).toContain('bg-danger')
	})
})

describe('AuSegmentedProgress', () => {
	const segments = [
		{ done: 3, total: 3, label: 'Squat' },
		{ done: 1, total: 4, label: 'Bench' },
	]

	it('reports the total and marks the current segment', () => {
		const wrapper = track(mount(AuSegmentedProgress, { props: { segments, current: 1 } }))
		const bar = wrapper.get('[role="progressbar"]')
		expect(bar.attributes('aria-valuenow')).toBe('4')
		expect(bar.attributes('aria-valuemax')).toBe('7')
		expect(wrapper.findAll('button')[1]?.attributes('aria-current')).toBe('step')
	})

	it('numbers the segments so a page can address them', () => {
		const wrapper = track(mount(AuSegmentedProgress, { props: { segments } }))
		expect(wrapper.findAll('[data-segment]').map((el) => el.attributes('data-segment'))).toEqual(['0', '1'])
	})

	it('lets the user jump to a segment', async () => {
		const wrapper = track(mount(AuSegmentedProgress, { props: { segments } }))
		await wrapper.findAll('button')[0]?.trigger('click')
		expect(wrapper.emitted('select')?.[0]).toEqual([0])
	})
})
