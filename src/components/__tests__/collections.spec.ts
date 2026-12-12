import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref, type Component } from 'vue'

import AuAutoComplete from '../AuAutoComplete/AuAutoComplete.vue'
import AuDataTable from '../AuDataTable/AuDataTable.vue'
import AuMultiSelect from '../AuMultiSelect/AuMultiSelect.vue'
import AuNumberInput from '../AuNumberInput/AuNumberInput.vue'
import AuPasswordInput from '../AuPasswordInput/AuPasswordInput.vue'
import AuSelect from '../AuSelect/AuSelect.vue'
import AuPaginator from '../AuPaginator/AuPaginator.vue'

const mounted: VueWrapper[] = []

afterEach(() => {
	mounted.splice(0).forEach((wrapper) => wrapper.unmount())
	document.body.innerHTML = ''
})

function attach<T extends VueWrapper>(wrapper: T): T {
	mounted.push(wrapper)
	return wrapper
}

const options = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')]

describe('AuMultiSelect', () => {
	const items = [
		{ value: 'a', label: 'Ana' },
		{ value: 'b', label: 'Beto' },
		{ value: 'c', label: 'Cleo' },
		{ value: 'd', label: 'Dan' },
	]

	function mountMulti(initial: string[] = [], props: Record<string, unknown> = {}) {
		const model = ref(initial)
		attach(
			mount(
				defineComponent({
					setup: () => () =>
						h(AuMultiSelect as never, { items, label: 'People', modelValue: model.value, 'onUpdate:modelValue': (value: string[]) => (model.value = value), ...props }),
				}),
				{ attachTo: document.body },
			),
		)
		return { model, trigger: () => document.querySelector<HTMLElement>('[role="combobox"]')! }
	}

	it('spells the chosen labels out, then falls back to a count', () => {
		expect(mountMulti(['a', 'b']).trigger().textContent).toContain('Ana, Beto')
		document.body.innerHTML = ''
		expect(mountMulti(['a', 'b', 'c', 'd']).trigger().textContent).toContain('4 selected')
	})

	it('toggles values and stays open while choosing', async () => {
		const { model, trigger } = mountMulti(['a'])
		trigger().click()
		await nextTick()
		options()[1]!.click()
		await nextTick()
		options()[0]!.click()
		await nextTick()
		expect(model.value).toEqual(['b'])
		expect(trigger().getAttribute('aria-expanded')).toBe('true')
	})

	it('draws chips when asked', () => {
		const { trigger } = mountMulti(['a', 'b'], { display: 'chips' })
		expect(trigger().querySelectorAll('span.rounded-pill')).toHaveLength(2)
	})

	it('drops a chip from its own remove button', async () => {
		const { model, trigger } = mountMulti(['a', 'b'], { display: 'chips' })
		trigger().querySelector<HTMLButtonElement>('button')!.click()
		await nextTick()
		expect(model.value).toEqual(['b'])
	})
})

describe('AuAutoComplete', () => {
	const cities = [
		{ id: 1, name: 'Bodø', country: 'NO' },
		{ id: 2, name: 'Bergen', country: 'NO' },
		{ id: 3, name: 'Berlin', country: 'DE' },
	]

	function mountAuto(props: Record<string, unknown> = {}) {
		const text = ref('')
		const searches: string[] = []
		const picks: unknown[] = []
		const suggestions = ref<typeof cities>([])
		attach(
			mount(
				defineComponent({
					setup: () => () =>
						h(AuAutoComplete as never, {
							modelValue: text.value,
							'onUpdate:modelValue': (value: string) => (text.value = value),
							suggestions: suggestions.value,
							itemLabel: (city: (typeof cities)[number]) => city.name,
							onSearch: (query: string) => {
								searches.push(query)
								suggestions.value = cities.filter((city) => city.name.toLowerCase().includes(query.toLowerCase()))
							},
							onSelect: (city: unknown) => picks.push(city),
							'aria-label': 'City',
							...props,
						}),
				}),
				{ attachTo: document.body },
			),
		)
		const input = () => document.querySelector<HTMLInputElement>('input')!
		return { text, searches, picks, input }
	}

	async function type(input: HTMLInputElement, value: string) {
		input.value = value
		input.dispatchEvent(new Event('input'))
		await nextTick()
		await nextTick()
	}

	it('asks for suggestions as you type and lists them', async () => {
		const { searches, input } = mountAuto()
		await type(input(), 'ber')
		expect(searches).toEqual(['ber'])
		expect(options().map((option) => option.textContent?.trim())).toEqual(['Bergen', 'Berlin'])
		expect(input().getAttribute('role')).toBe('combobox')
	})

	it('picks with the mouse, filling the box with the label', async () => {
		const { text, picks, input } = mountAuto()
		await type(input(), 'ber')
		options()[1]!.click()
		await nextTick()
		expect(text.value).toBe('Berlin')
		expect(picks).toEqual([cities[2]])
		expect(options()).toHaveLength(0)
	})

	it('picks with the keyboard: arrow down, Enter', async () => {
		const { text, input } = mountAuto()
		await type(input(), 'ber')
		input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
		await nextTick()
		input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
		await nextTick()
		expect(text.value).toBe('Berlin')
	})

	it('says when nothing matches, and heads each group once', async () => {
		const { input } = mountAuto()
		await type(input(), 'zzz')
		expect(document.body.textContent).toContain('No results')
		document.body.innerHTML = ''
		const grouped = mountAuto({ itemGroup: (city: (typeof cities)[number]) => city.country })
		await type(grouped.input(), 'ber')
		expect([...document.querySelectorAll('[role="presentation"]')].map((heading) => heading.textContent?.trim())).toEqual(['NO', 'DE'])
	})
})

describe('AuPaginator', () => {
	it('moves a page at a time and disables the ends', async () => {
		const first = ref(0)
		const wrapper = attach(
			mount(defineComponent({ setup: () => () => h(AuPaginator, { total: 95, first: first.value, rows: 50, 'onUpdate:first': (value: number) => (first.value = value) }) })),
		)
		expect(wrapper.text()).toContain('1 / 2')
		const [previous, next] = wrapper.findAll('button')
		expect(previous!.attributes('disabled')).toBeDefined()
		await next!.trigger('click')
		expect(first.value).toBe(50)
	})
})

describe('AuDataTable', () => {
	const rows = Array.from({ length: 5 }, (_, index) => ({ id: index + 1, name: `Row ${index + 1}` }))
	const columns = [{ key: 'name', header: 'Name' }, { key: 'extra', header: 'Extra', align: 'end' as const }]

	it('shows headers, the property of each row, and a cell slot', () => {
		const wrapper = attach(
			mount(AuDataTable as unknown as Component, {
				props: { rows, columns, rowKey: (row: { id: number }) => row.id },
				slots: { 'cell-extra': '<template #cell-extra="{ row }"><b>#{{ row.id }}</b></template>' },
			}),
		)
		expect(wrapper.findAll('th').map((cell) => cell.text())).toEqual(['Name', 'Extra'])
		expect(wrapper.findAll('tbody tr')).toHaveLength(5)
		expect(wrapper.find('tbody tr td').text()).toBe('Row 1')
		expect(wrapper.find('b').text()).toBe('#1')
		expect(wrapper.findAll('th')[1]!.classes()).toContain('text-end')
	})

	it('pages and selects rows', async () => {
		const selection = ref<typeof rows>([])
		const wrapper = attach(
			mount(
				defineComponent({
					setup: () => () =>
						h(AuDataTable as never, {
							rows,
							columns,
							rowKey: (row: { id: number }) => row.id,
							selectable: true,
							pageSize: 2,
							selection: selection.value,
							'onUpdate:selection': (value: typeof rows) => (selection.value = value),
						}),
				}),
			),
		)
		expect(wrapper.findAll('tbody tr')).toHaveLength(2)
		await wrapper.findAll('tbody input[type="checkbox"]')[0]!.setValue(true)
		expect(selection.value.map((row) => row.id)).toEqual([1])
		await wrapper.get('thead input[type="checkbox"]').setValue(true)
		expect(selection.value.map((row) => row.id).sort()).toEqual([1, 2])
		await wrapper.findAll('nav button')[1]!.trigger('click')
		expect(wrapper.find('tbody td:nth-child(2)').text()).toBe('Row 3')
	})

	it('draws a heading row where the group changes', () => {
		const wrapper = attach(
			mount(
				defineComponent({
					setup: () => () =>
						h(
							AuDataTable as never,
							{ rows, columns, rowKey: (row: { id: number }) => row.id, groupBy: (row: { id: number }) => (row.id <= 2 ? 'low' : 'high') },
							{ group: ({ row }: { row: { id: number } }) => `Group ${row.id <= 2 ? 'low' : 'high'}` },
						),
				}),
			),
		)
		expect(wrapper.findAll('tbody td[colspan]').map((cell) => cell.text())).toEqual(['Group low', 'Group high'])
	})
})

describe('AuNumberInput', () => {
	function mountNumber(props: Record<string, unknown> = {}, initial: number | null = null) {
		const model = ref<number | null>(initial)
		const wrapper = attach(
			mount(
				defineComponent({
					setup: () => () => h(AuNumberInput, { modelValue: model.value, 'onUpdate:modelValue': (value: number | null) => (model.value = value), locale: 'en', ...props }),
				}),
			),
		)
		return { model, input: () => wrapper.get('input') }
	}

	it('formats the value with the digits asked for and edits it raw', async () => {
		const { model, input } = mountNumber({ minFractionDigits: 2, suffix: ' kg' }, 1234.5)
		expect(input().element.value).toBe('1234.50 kg')
		await input().trigger('focus')
		expect(input().element.value).toBe('1234.50')
		await input().setValue('12,5')
		expect(model.value).toBe(12.5)
		await input().trigger('blur')
		expect(input().element.value).toBe('12.50 kg')
	})

	it('shows an amount as money for the locale and edits the bare number', async () => {
		const { model, input } = mountNumber({ currency: 'EUR' }, 1234.5)
		expect(input().element.value).toBe('€1,234.50')
		await input().trigger('focus')
		expect(input().element.value).toBe('1234.50')
		await input().setValue('7,125')
		await input().trigger('blur')
		expect(model.value).toBe(7.13)
		expect(input().element.value).toBe('€7.13')
	})

	it('accepts both separators, clamps on blur and is null when empty', async () => {
		const { model, input } = mountNumber({ min: 0, max: 100 })
		await input().trigger('focus')
		await input().setValue('1.234,5')
		expect(model.value).toBe(1234.5)
		await input().trigger('blur')
		expect(model.value).toBe(100)
		await input().trigger('focus')
		await input().setValue('')
		await input().trigger('blur')
		expect(model.value).toBeNull()
	})
})

describe('AuPasswordInput', () => {
	it('hides what is typed until the eye is pressed', async () => {
		const wrapper = attach(mount(AuPasswordInput, { props: { modelValue: 'secret' } }))
		expect(wrapper.get('input').attributes('type')).toBe('password')
		await wrapper.get('button').trigger('click')
		expect(wrapper.get('input').attributes('type')).toBe('text')
		expect(wrapper.get('button').attributes('aria-label')).toBe('Hide password')
	})
})

describe('AuSelect with null and slots', () => {
	it('lets null be a value, and draws rows and the choice from slots', async () => {
		const model = ref<number | null | undefined>(null)
		attach(
			mount(
				defineComponent({
					setup: () => () =>
						h(
							AuSelect as never,
							{
								label: 'Payer',
								items: [{ value: null, label: 'Nobody' }, { value: 7, label: 'Ana' }],
								modelValue: model.value,
								'onUpdate:modelValue': (value: number | null) => (model.value = value),
							},
							{ item: ({ item }: { item: { label: string } }) => h('i', { class: 'row' }, item.label), value: ({ item }: { item?: { label: string } }) => h('b', { class: 'shown' }, item?.label ?? 'none') },
						),
				}),
				{ attachTo: document.body },
			),
		)
		expect(document.querySelector('.shown')?.textContent).toBe('Nobody')
		document.querySelector<HTMLButtonElement>('button')!.click()
		await nextTick()
		expect(document.querySelectorAll('.row')).toHaveLength(2)
		options()[1]!.click()
		await nextTick()
		expect(model.value).toBe(7)
		document.querySelector<HTMLButtonElement>('button')!.click()
		await nextTick()
		options()[0]!.click()
		await nextTick()
		expect(model.value).toBeNull()
	})
})
