import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import AuCheckbox from '../AuCheckbox/AuCheckbox.vue'
import AuDropzone from '../AuDropzone/AuDropzone.vue'
import AuField from '../AuField/AuField.vue'
import AuInput from '../AuInput/AuInput.vue'
import AuRadio from '../AuRadio/AuRadio.vue'
import AuRadioGroup from '../AuRadio/AuRadioGroup.vue'
import AuSegmented from '../AuSegmented/AuSegmented.vue'
import AuSwitch from '../AuSwitch/AuSwitch.vue'
import AuTextarea from '../AuTextarea/AuTextarea.vue'

/** v-model for a mounted component: writes come back as the new prop. */
const model = <T>(value: T) => ({
	modelValue: value,
	'onUpdate:modelValue': function (this: void, next: T) {
		value = next
	},
})

describe('AuField', () => {
	function field(props: Record<string, unknown>) {
		return mount(AuField, {
			props: { label: 'Title', ...props },
			slots: { default: () => h(AuInput, { placeholder: 'Untitled' }) },
		})
	}

	it('never widens past its container: one minmax(0, 1fr) column', () => {
		expect(field({}).classes()).toEqual(expect.arrayContaining(['grid', 'grid-cols-1', 'min-w-0']))
	})

	it('puts the label inside the control as its placeholder, keeping it as the accessible name', () => {
		const wrapper = mount(AuField, {
			props: { label: 'Username', labelInside: true },
			slots: { default: () => h(AuInput) },
		})
		expect(wrapper.get('input').attributes('placeholder')).toBe('Username')
		expect(wrapper.get('label').classes()).toContain('sr-only')
		expect(field({ labelInside: true }).get('input').attributes('placeholder')).toBe('Untitled')
	})

	it('takes markup in the hint slot and points the control at it', () => {
		const wrapper = mount(AuField, {
			props: { label: 'Place' },
			slots: { default: () => h(AuInput), hint: () => h('b', '41.38, 2.17') },
		})
		const hint = wrapper.get('b').element.parentElement!
		expect(wrapper.get('input').attributes('aria-describedby')).toBe(hint.id)
	})

	it('labels its control and points it at the hint', () => {
		const wrapper = field({ hint: 'Shown on the card' })
		const input = wrapper.get('input')
		expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
		const hint = wrapper.get(`#${input.attributes('aria-describedby')}`)
		expect(hint.text()).toBe('Shown on the card')
		expect(input.attributes('placeholder')).toBe('Untitled')
		expect(input.attributes('aria-invalid')).toBeUndefined()
	})

	it('swaps the hint for the error and marks the control invalid', () => {
		const wrapper = field({ hint: 'Shown on the card', error: 'Required' })
		const input = wrapper.get('input')
		expect(input.attributes('aria-invalid')).toBe('true')
		expect(wrapper.get(`#${input.attributes('aria-describedby')}`).text()).toBe('Required')
		expect(wrapper.text()).not.toContain('Shown on the card')
		expect(input.element.parentElement!.classList).toContain('border-danger')
	})

	it('passes required down and hides the asterisk from screen readers', () => {
		const wrapper = field({ required: true })
		expect(wrapper.get('input').attributes('required')).toBeDefined()
		expect(wrapper.get('label span').attributes('aria-hidden')).toBe('true')
	})
})

describe('AuInput', () => {
	it('binds v-model, sends attributes to the input and classes to the box', async () => {
		const onUpdate = (value: unknown) => wrapper.setProps({ modelValue: value as string })
		const wrapper = mount(AuInput, {
			props: { modelValue: 'ash', 'onUpdate:modelValue': onUpdate, class: 'w-40' },
			attrs: { type: 'search', name: 'q' },
		})
		const input = wrapper.get('input')
		expect(input.element.value).toBe('ash')
		expect(input.attributes()).toMatchObject({ type: 'search', name: 'q' })
		expect(wrapper.classes()).toContain('w-40')
		await input.setValue('elm')
		expect(wrapper.props('modelValue')).toBe('elm')
	})

	it('offers a clear button once it holds something', async () => {
		const onUpdate = (value: unknown) => wrapper.setProps({ modelValue: value as string })
		const wrapper = mount(AuInput, { props: { modelValue: '', clearable: true, 'onUpdate:modelValue': onUpdate }, attachTo: document.body })
		expect(wrapper.find('button').exists()).toBe(false)
		await wrapper.setProps({ modelValue: 'oslo' })
		const clear = wrapper.get('button')
		expect(clear.attributes('aria-label')).toBe('Clear')
		await clear.trigger('click')
		expect(wrapper.props('modelValue')).toBe('')
		expect(wrapper.emitted('clear')).toHaveLength(1)
		expect(document.activeElement).toBe(wrapper.get('input').element)
		wrapper.unmount()
	})
})

describe('AuTextarea', () => {
	it('binds v-model and grows instead of offering a handle', async () => {
		const wrapper = mount(AuTextarea, {
			props: { modelValue: '', 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }) },
		})
		expect(wrapper.classes()).toContain('resize-none')
		expect(wrapper.attributes('rows')).toBe('3')
		await wrapper.setValue('A long note')
		expect(wrapper.props('modelValue')).toBe('A long note')
		expect(mount(AuTextarea, { props: { autosize: false } }).classes()).toContain('resize-y')
	})
})

describe('AuCheckbox', () => {
	it('toggles its model and reaches indeterminate through the DOM property', async () => {
		const value = ref<boolean | 'indeterminate'>('indeterminate')
		const wrapper = mount(
			defineComponent({
				setup: () => () =>
					h(AuCheckbox, { modelValue: value.value, 'onUpdate:modelValue': (next: boolean | 'indeterminate') => {
						value.value = next
					} }, () => 'All'),
			}),
		)
		const input = wrapper.get('input').element
		expect(input.indeterminate).toBe(true)
		expect(wrapper.text()).toBe('All')
		await wrapper.get('input').setValue(true)
		expect(value.value).toBe(true)
		expect(input.indeterminate).toBe(false)
	})

	it('stays in step with a parent that does not take the change', async () => {
		const update = vi.fn()
		const wrapper = mount(AuCheckbox, { props: { modelValue: false, 'onUpdate:modelValue': update } })
		const input = wrapper.get('input')
		await input.setValue(true)
		expect(update).toHaveBeenCalledWith(true)
		await nextTick()
		expect((input.element as HTMLInputElement).checked).toBe(false)
	})

	it('celebrate draws its own tick over a fill that pops in, and glows instead of filling the input', async () => {
		const wrapper = mount(AuCheckbox, { props: { celebrate: true, size: 'lg' }, attrs: { 'aria-label': 'Set done' } })
		const input = wrapper.get('input')
		expect(input.attributes('aria-label')).toBe('Set done')
		expect(input.classes()).toContain('checked:shadow-glow')
		expect(input.classes()).not.toContain('checked:bg-accent')
		const path = wrapper.get('svg path')
		expect(path.attributes('pathLength')).toBe('1')
		expect(wrapper.get('svg').classes()).toContain('peer-checked:[stroke-dashoffset:0]')
		expect(wrapper.find('span.bg-accent').classes()).toContain('peer-checked:scale-100')
		expect(wrapper.get('label > span').classes()).toContain('size-7')
		await input.setValue(true)
		expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
	})
})

describe('AuRadioGroup', () => {
	it('is a fieldset of native radios sharing one name', async () => {
		const value = ref<string | null>('week')
		const wrapper = mount(
			defineComponent({
				setup: () => () =>
					h(
						AuRadioGroup,
						{ label: 'Range', modelValue: value.value, 'onUpdate:modelValue': (next: unknown) => {
							value.value = next as string | null
						} },
						() => [h(AuRadio, { value: 'week' }, () => 'Week'), h(AuRadio, { value: 'month' }, () => 'Month')],
					),
			}),
		)
		expect(wrapper.get('legend').text()).toBe('Range')
		const [week, month] = wrapper.findAll('input')
		expect(week!.attributes('name')).toBe(month!.attributes('name'))
		expect(week!.element.checked).toBe(true)
		await month!.setValue(true)
		expect(value.value).toBe('month')
	})

	it('refuses an AuRadio outside a group', () => {
		expect(() => mount(AuRadio, { props: { value: 'x' } })).toThrow('inside an AuRadioGroup')
	})
})

describe('AuSwitch', () => {
	it('is a switch that flips aria-checked', async () => {
		const wrapper = mount(AuSwitch, { props: model(false) })
		expect(wrapper.attributes()).toMatchObject({ role: 'switch', 'aria-checked': 'false', type: 'button' })
		await wrapper.trigger('click')
		expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
	})

	it('wraps itself in a label when it has text', () => {
		const wrapper = mount(AuSwitch, { props: model(true), slots: { default: 'Notifications' } })
		expect(wrapper.element.tagName).toBe('LABEL')
		expect(wrapper.get('[role="switch"]').attributes('aria-checked')).toBe('true')
	})
})

describe('AuSegmented', () => {
	const items = [
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week', disabled: true },
		{ value: 'month', label: 'Month' },
	]

	it('is a radio group with a single Tab stop on the selection', () => {
		const wrapper = mount(AuSegmented, { props: { items, label: 'Range', ...model('month') } })
		expect(wrapper.attributes()).toMatchObject({ role: 'radiogroup', 'aria-label': 'Range' })
		const options = wrapper.findAll('[role="radio"]')
		expect(options.map((option) => option.attributes('aria-checked'))).toEqual(['false', 'false', 'true'])
		expect(options.map((option) => option.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
	})

	it('selects with a click and with the arrows, skipping disabled options', async () => {
		const wrapper = mount(AuSegmented, { props: { items, label: 'Range', ...model('day') }, attachTo: document.body })
		const [day, , month] = wrapper.findAll('[role="radio"]')
		await month!.trigger('click')
		expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['month'])

		;(day!.element as HTMLElement).focus()
		await day!.trigger('keydown', { key: 'ArrowRight' })
		expect(document.activeElement).toBe(month!.element)
		expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['month'])
		wrapper.unmount()
	})

	it('fills its container with equal segments when block', () => {
		const wrapper = mount(AuSegmented, { props: { items, label: 'Range', block: true, ...model('day') } })
		expect(wrapper.classes()).toEqual(expect.arrayContaining(['flex', 'w-full']))
		expect(wrapper.classes()).not.toContain('w-fit')
		expect(wrapper.findAll('[role="radio"]').every((option) => option.classes().includes('flex-1'))).toBe(true)
	})

	it('fills its container only below the breakpoint, and collapses labels there', () => {
		const icon = { render: () => null }
		const wrapper = mount(AuSegmented, {
			props: { items: [{ value: 'a', label: 'All', icon }, { value: 'b', label: 'Bare' }], label: 'View', block: 'sm', collapseLabels: true, ...model('a') },
		})
		expect(wrapper.classes()).toEqual(expect.arrayContaining(['inline-flex', 'w-fit', 'max-sm:flex', 'max-sm:w-full']))
		const [withIcon, bare] = wrapper.findAll('[role="radio"]')
		expect(withIcon!.classes()).toContain('max-sm:flex-1')
		expect(withIcon!.get('span').classes()).toContain('max-sm:sr-only')
		// Without an icon there would be nothing left to see: its label stays.
		expect(bare!.get('span').classes()).not.toContain('max-sm:sr-only')
	})

	it('slides one pill to the selection instead of painting each option', async () => {
		const wrapper = mount(AuSegmented, { props: { items, label: 'Range', ...model('day') }, attachTo: document.body })
		await nextTick()
		const pill = wrapper.get('span[aria-hidden="true"]')
		expect(pill.classes()).toContain('bg-surface-raised')
		expect(wrapper.get('[aria-checked="true"]').classes()).not.toContain('aria-checked:bg-surface-raised')
		wrapper.unmount()
	})
})

describe('AuDropzone', () => {
	const file = (name: string) => new File(['x'], name, { type: 'image/jpeg' })
	const drag = (files: File[] = [], types = ['Files']) => ({ dataTransfer: { types, files } })

	it('opens the picker and hands over what was picked', async () => {
		const zone = mount(AuDropzone, { props: { label: 'Add photos', hint: 'or drop them here', accept: 'image/*' } })
		const input = zone.get('input').element as HTMLInputElement
		expect(input.accept).toBe('image/*')
		expect(input.multiple).toBe(true)
		const click = vi.spyOn(input, 'click').mockImplementation(() => {})
		await zone.get('button').trigger('click')
		expect(click).toHaveBeenCalled()

		Object.defineProperty(input, 'files', { value: [file('a.jpg'), file('b.jpg')], configurable: true })
		await zone.get('input').trigger('change')
		expect(zone.emitted('files')![0]![0]).toHaveLength(2)
		expect(zone.get('button').text()).toContain('Add photos')
		// The drag hint is for a fine pointer only.
		expect(zone.get('button span.pointer-fine\\:block').text()).toBe('or drop them here')
	})

	it('says it is getting the files ready from the moment the picker opens until they arrive', async () => {
		const zone = mount(AuDropzone, { props: { label: 'Add photos', hint: 'or drop them here' } })
		const input = zone.get('input').element as HTMLInputElement
		vi.spyOn(input, 'click').mockImplementation(() => {})
		await zone.get('button').trigger('click')

		const button = zone.get('button')
		expect(button.text()).toBe('Getting the files ready…')
		expect(button.attributes('aria-busy')).toBe('true')
		expect(button.attributes('data-au-lit')).toBeDefined()
		expect(zone.find('svg[data-au-motion="essential"]').exists()).toBe(true)

		Object.defineProperty(input, 'files', { value: [file('a.jpg')], configurable: true })
		await zone.get('input').trigger('change')
		expect(button.text()).toContain('Add photos')
		expect(button.attributes('aria-busy')).toBeUndefined()
		expect(button.attributes('data-au-lit')).toBeUndefined()
	})

	it('stops waiting when the picker is dismissed, or after a long ceiling where that goes unsaid', async () => {
		vi.useFakeTimers()
		try {
			const zone = mount(AuDropzone, { props: { label: 'Add photos', waitingLabel: 'Preparing 300 files…' } })
			vi.spyOn(zone.get('input').element as HTMLInputElement, 'click').mockImplementation(() => {})
			await zone.get('button').trigger('click')
			expect(zone.get('button').text()).toBe('Preparing 300 files…')
			await zone.get('input').trigger('cancel')
			expect(zone.get('button').text()).toBe('Add photos')
			expect(zone.emitted('files')).toBeUndefined()

			await zone.get('button').trigger('click')
			vi.advanceTimersByTime(10 * 60 * 1000)
			await nextTick()
			expect(zone.get('button').text()).toBe('Add photos')
		} finally {
			vi.useRealTimers()
		}
	})

	it('lights up while files are dragged over it, and takes them when dropped', async () => {
		const zone = mount(AuDropzone, { props: { label: 'Add photos' } })
		const button = zone.get('button')
		expect(button.classes()).toContain('au-accent-press')
		await zone.trigger('dragenter', drag())
		await zone.trigger('dragenter', drag())
		await zone.trigger('dragleave', drag())
		// Still over a child: one leave does not put the light out.
		expect(button.attributes('data-au-lit')).toBeDefined()
		await zone.trigger('drop', drag([file('a.jpg')]))
		expect(button.attributes('data-au-lit')).toBeUndefined()
		expect(zone.emitted('files')![0]![0]).toHaveLength(1)
		// Dragged text is not a file: no light.
		await zone.trigger('dragenter', drag([], ['text/plain']))
		expect(button.attributes('data-au-lit')).toBeUndefined()
	})

	it('shrinks to one row once files are in, and stays shut while disabled', async () => {
		const compact = mount(AuDropzone, { props: { label: 'Add more', hint: 'or drop', compact: true } })
		expect(compact.get('button').classes()).not.toContain('flex-col')
		expect(compact.text()).not.toContain('or drop')
		const off = mount(AuDropzone, { props: { label: 'Add', disabled: true } })
		expect(off.get('button').attributes('disabled')).toBeDefined()
		await off.trigger('dragenter', drag())
		await off.trigger('drop', drag([file('a.jpg')]))
		expect(off.emitted('files')).toBeUndefined()
	})
})
