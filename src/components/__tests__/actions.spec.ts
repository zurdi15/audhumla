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
	it('keeps the label as the accessible name when it collapses to the icon', () => {
		const button = mount(AuButton, { props: { collapseLabel: true }, slots: { default: 'Delete' } })
		const label = button.get('span')
		expect(label.classes()).toContain('max-sm:sr-only')
		expect(button.text()).toBe('Delete')
		expect(mount(AuButton, { props: { collapseLabel: 'md' }, slots: { default: 'Delete' } }).get('span').classes()).toContain('max-md:sr-only')
	})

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

	it('has no box as a link: only the room of its words, whatever the size', () => {
		const classes = mount(AuButton, { props: { variant: 'link', size: 'md' } }).classes()
		expect(classes).toEqual(expect.arrayContaining(['h-auto', 'px-0', 'text-accent', 'underline', 'pointer-coarse:h-auto']))
		expect(classes).not.toContain('h-9')
		expect(classes).not.toContain('pointer-coarse:h-10')
		expect(mount(AuButton, { props: { variant: 'link', tone: 'danger' } }).classes()).toContain('text-danger')
	})

	it('is a toggle with `pressed`, and a pressed one takes the accent over its hover', () => {
		expect(mount(AuButton).attributes('aria-pressed')).toBeUndefined()
		const off = mount(AuButton, { props: { pressed: false } })
		expect(off.attributes('aria-pressed')).toBe('false')
		expect(off.classes()).not.toContain('bg-accent-subtle')
		const on = mount(AuButton, { props: { pressed: true } })
		expect(on.attributes('aria-pressed')).toBe('true')
		expect(on.classes()).toEqual(expect.arrayContaining(['bg-accent-subtle', 'text-accent', 'hover:bg-accent-subtle']))
		expect(on.classes()).not.toContain('hover:bg-surface-sunken')
		const icon = mount(AuIconButton, { props: { label: 'Bold', icon: CheckGlyph, pressed: true } })
		expect(icon.attributes('aria-pressed')).toBe('true')
		expect(icon.classes()).toContain('text-accent')
	})

	it('shows a count after the label that stays when the label collapses, readable on a primary button', () => {
		const button = mount(AuButton, { props: { count: 2, collapseLabel: true }, slots: { default: 'Filters' } })
		const badge = button.findAll('span').at(-1)!
		expect(badge.text()).toBe('2')
		expect(badge.classes()).not.toContain('max-sm:sr-only')
		expect(badge.classes()).toContain('bg-accent')
		const primary = mount(AuButton, { props: { count: 2, variant: 'primary' }, slots: { default: 'Filters' } })
		expect(primary.findAll('span').at(-1)!.classes()).toContain('bg-on-accent')
		expect(mount(AuButton, { slots: { default: 'Filters' } }).findAll('span')).toHaveLength(0)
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

	it('while loading, the spinner takes the place of the icon', () => {
		const leading = mount(AuButton, { props: { loading: true, icon: CheckGlyph }, slots: { default: 'Refresh' } })
		expect(leading.findAll('svg')).toHaveLength(1)
		expect(leading.element.firstElementChild!.getAttribute('data-au-motion')).toBe('essential')
		expect(leading.text()).toBe('Refresh')

		const trailing = mount(AuButton, { props: { loading: true, iconEnd: CheckGlyph }, slots: { default: 'Next' } })
		expect(trailing.findAll('svg')).toHaveLength(1)
		expect(trailing.element.lastElementChild!.getAttribute('data-au-motion')).toBe('essential')
	})

	it('without icons, keeps its width and its name, with the spinner over the label', () => {
		const button = mount(AuButton, { props: { loading: true }, slots: { default: 'Save' } })
		const label = button.get('span.opacity-0')
		expect(label.text()).toBe('Save')
		expect(button.text()).toBe('Save')
		expect(button.find('span.absolute [data-au-motion="essential"]').exists()).toBe(true)
	})

	it('takes its own loader and icons through slots', () => {
		const button = mount(AuButton, {
			props: { loading: true },
			slots: { icon: '<i class="mine" />', loader: '<b class="dots" />', default: 'Sync' },
		})
		expect(button.find('.dots').exists()).toBe(true)
		expect(button.find('.mine').exists()).toBe(false)
		expect(mount(AuButton, { slots: { icon: '<i class="mine" />' } }).find('.mine').exists()).toBe(true)
	})

	it('hands a click to its parent once, even with a frozen clock', () => {
		vi.useFakeTimers({ now: new Date('2026-08-06T12:00:00Z'), toFake: ['Date'] })
		const onClick = vi.fn()
		const wrapper = mount(AuButton, { attrs: { onClick }, attachTo: document.body })
		wrapper.element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
		vi.useRealTimers()
		wrapper.unmount()
		expect(onClick).toHaveBeenCalledTimes(1)
	})

	it('gives a little when pressed, but not while busy', () => {
		expect(mount(AuButton).classes()).toContain('not-aria-disabled:active:scale-97')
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
	it('is a circle when `round`', () => {
		const classes = mount(AuIconButton, { props: { icon: CheckGlyph, label: 'Next', round: true } }).classes()
		expect(classes).toContain('rounded-pill')
		expect(classes).not.toContain('rounded-ctl')
	})

	it('is named by its label, with a hidden icon', () => {
		const button = mount(AuIconButton, { props: { icon: CheckGlyph, label: 'Mark done' } })
		expect(button.attributes('aria-label')).toBe('Mark done')
		expect(button.get('svg').attributes('aria-hidden')).toBe('true')
		expect(button.classes()).toContain('size-9')
	})

	it('swaps its icon for the spinner while loading', () => {
		const button = mount(AuIconButton, { props: { icon: CheckGlyph, label: 'Refresh', loading: true } })
		expect(button.findAll('svg')).toHaveLength(1)
		expect(button.get('svg').attributes('data-au-motion')).toBe('essential')
		expect(button.attributes('aria-label')).toBe('Refresh')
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

	it('comes in the icon sizes, plus one for a page-level wait', () => {
		expect(mount(AuSpinner, { props: { size: 'lg' } }).classes()).toContain('size-5')
		expect(mount(AuSpinner, { props: { size: '2xl' } }).classes()).toContain('size-9')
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
