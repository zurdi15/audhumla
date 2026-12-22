import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref, type Component } from 'vue'

import AuField from '../AuField/AuField.vue'
import AuListbox from '../AuListbox/AuListbox.vue'
import AuSelect from '../AuSelect/AuSelect.vue'
import AuTabs from '../AuTabs/AuTabs.vue'

const mounted: VueWrapper[] = []

afterEach(() => {
	mounted.splice(0).forEach((wrapper) => wrapper.unmount())
	document.body.innerHTML = ''
})

function attach<T extends VueWrapper>(wrapper: T): T {
	mounted.push(wrapper)
	return wrapper
}

const places = [
	{ id: 'bodo', name: 'Bodø' },
	{ id: 'tromso', name: 'Tromsø' },
	{ id: 'svolvaer', name: 'Svolvær' },
	{ id: 'reine', name: 'Reine', closed: true },
]

function mountListbox(props: Record<string, unknown> = {}) {
	const model = ref<unknown>(props.modelValue)
	const events: { select: unknown[]; create: unknown[] } = { select: [], create: [] }
	const wrapper = attach(
		mount(
			defineComponent({
				setup: () => () =>
					// A generic component through h() takes its props loosely.
					h(AuListbox as Component, {
						items: places,
						itemKey: (place: (typeof places)[number]) => place.id,
						itemLabel: (place: (typeof places)[number]) => place.name,
						itemDisabled: (place: (typeof places)[number]) => Boolean(place.closed),
						label: 'Place',
						...props,
						modelValue: model.value,
						'onUpdate:modelValue': (value: unknown) => (model.value = value),
						onSelect: (key: unknown) => events.select.push(key),
						onCreate: (query: unknown) => events.create.push(query),
					}),
			}),
			{ attachTo: document.body },
		),
	)
	return { model, events, wrapper }
}

const options = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')]

describe('AuListbox', () => {
	it('filters without caring about case or accents, and Enter takes the top match', async () => {
		const { wrapper, model, events } = mountListbox()
		const input = wrapper.get('input')
		expect(input.attributes('role')).toBe('combobox')
		await input.setValue('tromso')
		expect(options().map((option) => option.textContent?.trim())).toEqual(['Tromsø'])
		await input.trigger('keydown', { key: 'Enter' })
		expect(model.value).toBe('tromso')
		expect(events.select).toEqual(['tromso'])
	})

	it('points the search box at the active option', async () => {
		const { wrapper } = mountListbox()
		const input = wrapper.get('input')
		await input.trigger('keydown', { key: 'ArrowDown' })
		expect(input.attributes('aria-activedescendant')).toBe(options()[1]?.id)
	})

	it('offers to create what was typed when nothing matches it exactly', async () => {
		const { wrapper, events } = mountListbox({ creatable: true })
		await wrapper.get('input').setValue('Henningsvær')
		const create = options().at(-1)!
		expect(create.textContent).toContain('Create “Henningsvær”')
		create.click()
		expect(events.create).toEqual(['Henningsvær'])
	})

	it('toggles values when multiple', async () => {
		const { model } = mountListbox({ multiple: true, modelValue: ['bodo'] })
		options()[1]!.click()
		await nextTick()
		options()[0]!.click()
		expect(model.value).toEqual(['tromso'])
		expect(document.querySelector('[role="listbox"]')?.getAttribute('aria-multiselectable')).toBe('true')
	})

	it('never picks a disabled option', async () => {
		const { model } = mountListbox()
		const reine = options()[3]!
		expect(reine.getAttribute('aria-disabled')).toBe('true')
		reine.click()
		expect(model.value).toBeUndefined()
	})

	it('searches what itemSearch gives, beyond the label', async () => {
		const { wrapper } = mountListbox({
			itemSearch: (place: (typeof places)[number]) => (place.id === 'reine' ? 'Reine Lofoten' : place.name),
		})
		await wrapper.get('input').setValue('lofoten')
		expect(options().map((option) => option.textContent?.trim())).toEqual(['Reine'])
	})

	it('puts the filters slot on the search row, sizes the list with listClass, and can leave focus alone', () => {
		attach(
			mount(
				defineComponent({
					setup: () => () =>
						h(
							AuListbox as Component,
							{
								items: places,
								itemKey: (place: (typeof places)[number]) => place.id,
								itemLabel: (place: (typeof places)[number]) => place.name,
								label: 'Place',
								autofocus: false,
								listClass: 'max-h-none flex-1',
							},
							{ filters: () => h('button', { class: 'region' }, 'Region') },
						),
				}),
				{ attachTo: document.body },
			),
		)
		const input = document.querySelector('input')!
		expect(input.parentElement?.querySelector('.region')).not.toBeNull()
		expect(input.hasAttribute('data-autofocus')).toBe(false)
		const list = document.querySelector('[role="listbox"]')!
		expect(list.classList).toContain('flex-1')
		expect(list.classList).not.toContain('max-h-72')
	})

	it('without a search box, the list takes Space and jumps by typed letters', async () => {
		const { model } = mountListbox({ searchable: false })
		const list = document.querySelector<HTMLElement>('[role="listbox"]')!
		expect(list.tabIndex).toBe(0)
		list.dispatchEvent(new KeyboardEvent('keydown', { key: 's', bubbles: true }))
		await nextTick()
		expect(list.getAttribute('aria-activedescendant')).toBe(options()[2]?.id)
		list.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }))
		expect(model.value).toBe('svolvaer')
	})
})

describe('AuSelect', () => {
	const items = [
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month', disabled: true },
	]

	function mountSelect(initial?: string) {
		const model = ref(initial)
		attach(
			mount(
				defineComponent({
					setup: () => () =>
						h(AuField, { label: 'Range', hint: 'Applies to every chart.' }, () =>
							h(AuSelect, { items, modelValue: model.value, 'onUpdate:modelValue': (value: unknown) => (model.value = value as string | undefined) }),
						),
				}),
				{ attachTo: document.body },
			),
		)
		return { model, trigger: () => document.querySelector<HTMLButtonElement>('button')! }
	}

	it('is labelled and described by its field, and shows the chosen label', () => {
		const { trigger } = mountSelect('week')
		const label = document.querySelector('label')!
		expect(label.getAttribute('for')).toBe(trigger().id)
		expect(trigger().getAttribute('aria-describedby')).toBeTruthy()
		expect(trigger().textContent).toContain('Week')
	})

	it('shows the description of an option as a second line in the list', async () => {
		const wrapper = mount(AuSelect, {
			props: { items: [{ value: 'a1', label: 'Family', description: '8f3c2a91-7d4e-4b6a' }], label: 'Library' },
			attachTo: document.body,
		})
		wrapper.get('button').trigger('click')
		await nextTick()
		expect(options()[0]!.textContent).toContain('8f3c2a91-7d4e-4b6a')
		wrapper.unmount()
	})

	it('says "Choose…" with nothing chosen', () => {
		expect(mountSelect().trigger().textContent).toContain('Choose…')
	})

	it('opens a list named by the field and closes on a pick', async () => {
		const { model, trigger } = mountSelect()
		trigger().click()
		await nextTick()
		expect(document.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe('Range')
		options()[0]!.click()
		await nextTick()
		expect(model.value).toBe('day')
		expect(trigger().getAttribute('aria-expanded')).toBe('false')
	})

	it('takes its name from label outside a field, and leaves it to the field inside one', () => {
		const alone = mount(AuSelect, { props: { items, label: 'Status' } })
		expect(alone.get('button').attributes('aria-label')).toBe('Status')
		alone.unmount()
		expect(mountSelect().trigger().hasAttribute('aria-label')).toBe(false)
	})

	it('opens from the keyboard with the arrows', async () => {
		const { trigger } = mountSelect()
		trigger().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
		await nextTick()
		expect(trigger().getAttribute('aria-expanded')).toBe('true')
	})
})

describe('AuTabs', () => {
	const tabs = [
		{ value: 'plan', label: 'Plan' },
		{ value: 'costs', label: 'Costs', count: 4 },
		{ value: 'notes', label: 'Notes', disabled: true },
		{ value: 'photos', label: 'Photos' },
	]

	function mountTabs(withPanel = true) {
		const model = ref('plan')
		attach(
			mount(
				defineComponent({
					setup: () => () =>
						h(
							AuTabs,
							{ tabs, label: 'Trip', modelValue: model.value, 'onUpdate:modelValue': (value: string) => (model.value = value) },
							withPanel ? { default: ({ value }: { value: string }) => h('p', `Panel ${value}`) } : undefined,
						),
				}),
				{ attachTo: document.body },
			),
		)
		return model
	}

	const tabElements = () => [...document.querySelectorAll<HTMLElement>('[role="tab"]')]

	it('is a named tab list with one tab in the Tab order', () => {
		mountTabs()
		expect(document.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe('Trip')
		expect(tabElements().map((tab) => tab.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false'])
		expect(tabElements().map((tab) => tab.tabIndex)).toEqual([0, -1, -1, -1])
	})

	it('scrolls sideways only, never vertically', () => {
		mountTabs()
		const list = document.querySelector('[role="tablist"]')!
		expect(list.className).toContain('overflow-x-auto')
		expect(list.className).toContain('overflow-y-hidden')
	})

	it('selects with the arrows, skipping disabled tabs', async () => {
		const model = mountTabs()
		tabElements()[0]!.focus()
		tabElements()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
		expect(model.value).toBe('costs')
		await nextTick()
		tabElements()[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
		expect(model.value).toBe('photos')
	})

	it('renders the active panel, labelled by its tab', async () => {
		const model = mountTabs()
		model.value = 'costs'
		await nextTick()
		const panel = document.querySelector('[role="tabpanel"]')!
		expect(panel.textContent).toBe('Panel costs')
		expect(panel.getAttribute('aria-labelledby')).toBe(tabElements()[1]?.id)
		expect(tabElements()[1]?.getAttribute('aria-controls')).toBe(panel.id)
	})

	it('centres the tabs and shows a text count when asked', () => {
		attach(
			mount(AuTabs, {
				props: {
					tabs: [{ value: 'services', label: 'Services', count: '10/14' }, { value: 'bookmarks', label: 'Bookmarks' }],
					label: 'Dashboard',
					align: 'center',
					variant: 'caps',
					modelValue: 'services',
				},
				attachTo: document.body,
			}),
		)
		expect(document.querySelector('[role="tablist"]')?.className).toContain('justify-center')
		expect(tabElements()[0]?.className).toContain('uppercase')
		expect(tabElements()[0]?.textContent).toContain('10/14')
	})

	it('is only a tab list without a panel slot', () => {
		mountTabs(false)
		expect(document.querySelector('[role="tabpanel"]')).toBeNull()
		expect(tabElements()[0]?.hasAttribute('aria-controls')).toBe(false)
	})
})
