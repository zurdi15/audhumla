import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import { provideAudhumlaLocale } from '../../i18n'
import AuButton from '../AuButton/AuButton.vue'
import AuIconButton from '../AuButton/AuIconButton.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuKbd from '../AuKbd/AuKbd.vue'
import { shortcutToKeycaps, shortcutToSteps } from '../AuKbd/kbd'
import AuSpinner from '../AuSpinner/AuSpinner.vue'
import { CheckGlyph } from '../icons'

describe('AuButton', () => {
	it('is a plain button that does not submit forms by accident', () => {
		const button = mount(AuButton, { slots: { default: 'Save' } })
		expect(button.element.tagName).toBe('BUTTON')
		expect(button.attributes('type')).toBe('button')
		expect(button.text()).toBe('Save')
	})

	it('maps variant and tone to the contract colours', () => {
		const classes = (props: object) => mount(AuButton, { props }).classes()
		expect(classes({ variant: 'primary' })).toContain('bg-accent')
		expect(classes({ variant: 'primary', tone: 'danger' })).toEqual(expect.arrayContaining(['bg-danger', 'text-on-state']))
		expect(classes({ variant: 'ghost', tone: 'danger' })).toContain('text-danger')
		expect(classes({})).toContain('border-line-strong')
	})

	it('lets the class prop replace its own utilities', () => {
		const button = mount(AuButton, { props: { class: 'rounded-pill' } })
		expect(button.classes()).toContain('rounded-pill')
		expect(button.classes()).not.toContain('rounded-ctl')
	})

	it('stays focusable while loading and swallows the click', async () => {
		const onClick = vi.fn()
		const wrapper = mount(
			defineComponent({ setup: () => () => h('div', { onClick }, h(AuButton, { loading: true }, () => 'Save')) }),
		)
		const button = wrapper.get('button')
		expect(button.attributes('disabled')).toBeUndefined()
		expect(button.attributes('aria-busy')).toBe('true')
		expect(button.attributes('aria-disabled')).toBe('true')
		expect(button.find('[data-au-motion="essential"]').exists()).toBe(true)
		await button.trigger('click')
		expect(onClick).not.toHaveBeenCalled()
	})

	it('renders as a link, disabled with aria-disabled since links have no disabled', async () => {
		const link = mount(AuButton, { props: { as: 'a', disabled: true }, attrs: { href: '/home' } })
		expect(link.element.tagName).toBe('A')
		expect(link.attributes('type')).toBeUndefined()
		expect(link.attributes('aria-disabled')).toBe('true')
		const event = new MouseEvent('click', { bubbles: true, cancelable: true })
		link.element.dispatchEvent(event)
		expect(event.defaultPrevented).toBe(true)
	})

	it('shows the shortcut on fine pointers only', () => {
		const kbd = mount(AuButton, { props: { shortcut: 'Mod+Enter' } }).get('kbd')
		expect(kbd.classes()).toEqual(expect.arrayContaining(['hidden', 'pointer-fine:inline-flex']))
	})
})

describe('AuIconButton', () => {
	it('is named by its label, with a hidden icon', () => {
		const button = mount(AuIconButton, { props: { icon: CheckGlyph, label: 'Mark done' } })
		expect(button.attributes('aria-label')).toBe('Mark done')
		expect(button.get('svg').attributes('aria-hidden')).toBe('true')
		expect(button.classes()).toContain('size-8.5')
	})
})

describe('AuIcon', () => {
	it('is decorative unless it has a label', () => {
		expect(mount(AuIcon, { props: { icon: CheckGlyph } }).attributes('aria-hidden')).toBe('true')
		const labelled = mount(AuIcon, { props: { icon: CheckGlyph, label: 'Done' } })
		expect(labelled.attributes()).toMatchObject({ role: 'img', 'aria-label': 'Done' })
		expect(labelled.attributes('aria-hidden')).toBeUndefined()
	})

	it('passes the stroke to the glyph', () => {
		expect(mount(AuIcon, { props: { icon: CheckGlyph, stroke: 3 } }).attributes('stroke-width')).toBe('3')
	})
})

describe('AuSpinner', () => {
	it('keeps turning under reduced motion and only speaks when labelled', () => {
		const quiet = mount(AuSpinner)
		expect(quiet.attributes()).toMatchObject({ 'data-au-motion': 'essential', 'aria-hidden': 'true' })
		expect(mount(AuSpinner, { props: { label: 'Saving' } }).attributes()).toMatchObject({ role: 'status', 'aria-label': 'Saving' })
	})
})

describe('keycaps', () => {
	it('use the platform modifiers', () => {
		expect(shortcutToKeycaps('Mod+Shift+KeyK', true)).toEqual(['⌘', '⇧', 'K'])
		expect(shortcutToKeycaps('Mod+Shift+KeyK', false)).toEqual(['Ctrl', 'Shift', 'K'])
		expect(shortcutToKeycaps('Alt+Digit1', false)).toEqual(['Alt', '1'])
		expect(shortcutToKeycaps('Escape', false)).toEqual(['Esc'])
	})

	it('split a sequence into steps', () => {
		expect(shortcutToSteps('KeyG KeyO', false)).toEqual([['G'], ['O']])
	})

	it('read "then" between steps, in the provided language', () => {
		const wrapper = mount(
			defineComponent({
				setup() {
					provideAudhumlaLocale('es')
					return () => h(AuKbd, { steps: [['g'], ['o']] })
				},
			}),
		)
		expect(wrapper.text()).toBe('Gy luegoO')
	})
})
