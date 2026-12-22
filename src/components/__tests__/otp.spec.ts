import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import AuOtpInput from '../AuOtpInput/AuOtpInput.vue'

let wrapper: VueWrapper | undefined
afterEach(() => wrapper?.unmount())

/** The field with its model wired, as an app has it. */
function field(modelValue = '', props: object = {}) {
	wrapper = mount(AuOtpInput, {
		props: { 'label': 'One-time password', modelValue, 'onUpdate:modelValue': (value: string) => wrapper!.setProps({ modelValue: value }), ...props },
		attachTo: document.body,
	})
	return wrapper
}
const boxes = () => wrapper!.findAll('input')
const shown = () => boxes().map((box) => box.element.value).join('|')
const focused = () => boxes().findIndex((box) => box.element === document.activeElement)
async function type(index: number, text: string) {
	boxes()[index]!.element.value = text
	await boxes()[index]!.trigger('input')
	await nextTick()
}

describe('AuOtpInput', () => {
	it('moves on as digits are typed and completes with the last one', async () => {
		field('', { length: 4 })
		for (const [i, digit] of ['1', '2', '3', '4'].entries()) {
			await type(i, digit)
			expect(focused()).toBe(Math.min(i + 1, 3))
		}
		expect(shown()).toBe('1|2|3|4')
		expect(wrapper!.emitted('complete')).toEqual([['1234']])
	})

	it('takes a whole code pasted, or offered by the phone, in any box', async () => {
		field()
		await boxes()[2]!.trigger('paste', { clipboardData: { getData: () => '12 34-56' } })
		expect(shown()).toBe('1|2|3|4|5|6')
		wrapper!.unmount()
		field()
		await type(0, '654321')
		expect(wrapper!.emitted('complete')).toEqual([['654321']])
	})

	it('does not keep a letter', async () => {
		field()
		await type(0, 'a')
		expect(shown()).toBe('|||||')
		expect(focused()).toBe(-1)
	})

	it('leaves no hole when a box ahead is typed first', async () => {
		field('12')
		await type(4, '9')
		expect(shown()).toBe('1|2|9|||')
	})

	it('corrects a digit in place, and goes back with Backspace and the arrows', async () => {
		field('1234')
		await type(1, '7')
		expect(shown()).toBe('1|7|3|4||')
		boxes()[4]!.element.focus()
		await boxes()[4]!.trigger('keydown', { key: 'Backspace' })
		expect(shown()).toBe('1|7|3|||')
		expect(focused()).toBe(3)
		await boxes()[3]!.trigger('keydown', { key: 'ArrowLeft' })
		expect(focused()).toBe(2)
	})

	it('starts over at the first box when the app empties a wrong code', async () => {
		field('123456', { invalid: true })
		await wrapper!.setProps({ modelValue: '' })
		await nextTick()
		expect(focused()).toBe(0)
		expect(boxes()[0]!.attributes('aria-invalid')).toBe('true')
	})

	it('takes the focus when it appears only if asked to', () => {
		field()
		expect(focused()).toBe(-1)
		wrapper!.unmount()
		field('12', { autofocus: true })
		expect(focused()).toBe(2)
	})

	it('names the group and each box, and offers the phone one place for the code', () => {
		field()
		expect(wrapper!.attributes()).toMatchObject({ 'role': 'group', 'aria-label': 'One-time password' })
		expect(boxes()[1]!.attributes('aria-label')).toBe('Digit 2 of 6')
		expect(boxes().map((box) => box.attributes('autocomplete'))).toEqual(['one-time-code', 'off', 'off', 'off', 'off', 'off'])
	})
})
