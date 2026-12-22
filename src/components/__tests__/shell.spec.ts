import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import AuAccountMenu from '../AuAccountMenu/AuAccountMenu.vue'
import AuAppShell from '../AuAppShell/AuAppShell.vue'
import AuBottomNav from '../AuBottomNav/AuBottomNav.vue'
import AuCommandPalette from '../AuCommandPalette/AuCommandPalette.vue'
import AuPageHeader from '../AuPageHeader/AuPageHeader.vue'
import AuNavItem from '../AuSidebar/AuNavItem.vue'
import AuNavSection from '../AuSidebar/AuNavSection.vue'
import AuSidebar from '../AuSidebar/AuSidebar.vue'
import AuTopNav from '../AuTopNav/AuTopNav.vue'
import { CheckGlyph, CloseGlyph, PlusGlyph } from '../icons'

let wrapper: VueWrapper | undefined
afterEach(() => {
	wrapper?.unmount()
	wrapper = undefined
	vi.restoreAllMocks()
	vi.useRealTimers()
})

/** A screen where only the given queries match. */
function screen(...matching: string[]) {
	vi.spyOn(window, 'matchMedia').mockImplementation(
		(query) => ({ matches: matching.some((part) => query.includes(part)), addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
	)
}
const WIDE = ['48rem', '64rem', 'pointer: fine']

describe('AuSidebar', () => {
	const sidebar = (props: object) =>
		mount(AuSidebar, {
			props,
			slots: { default: () => h(AuNavItem, { label: 'Home', icon: CheckGlyph, href: '#', count: 4, badge: 2, active: true }) },
		})

	it('hands the rail to its items: the label becomes the name, the badge a dot', () => {
		screen(...WIDE)
		wrapper = sidebar({ collapsed: true })
		const item = wrapper.get('a')
		expect(item.attributes('aria-label')).toBe('Home')
		expect(item.attributes('aria-current')).toBe('page')
		expect(item.text()).toBe('2')
		expect(item.get('[data-au-nav-badge] span').classes()).toContain('sr-only')
		expect(wrapper.classes()).toContain('w-14')
	})

	it('marks the page on screen in the accent when asked to', () => {
		wrapper = sidebar({ accent: true })
		expect(wrapper.get('a').classes()).toContain('aria-[current=page]:text-accent')
		expect(wrapper.get('a').classes()).not.toContain('aria-[current=page]:shadow-raised')
	})

	it('never collapses inside a drawer', () => {
		wrapper = sidebar({ collapsed: true, embedded: true })
		expect(wrapper.classes()).toContain('w-full')
		expect(wrapper.get('a').attributes('aria-label')).toBeUndefined()
		expect(wrapper.get('a').text()).toContain('Home')
	})

	it('passes attributes to the row and exposes it, whatever draws it', () => {
		screen(...WIDE)
		const Link = defineComponent({ props: { to: { type: String, required: true } }, setup: (props, { slots }) => () => h('a', { href: props.to }, slots.default?.()) })
		wrapper = mount(AuNavItem, { props: { label: 'Home', as: Link, collapsed: true, to: '/home', 'data-testid': 'row' } as never })
		const link = wrapper.get('a')
		expect(link.attributes()).toMatchObject({ href: '/home', 'data-testid': 'row' })
		expect((wrapper.vm as unknown as { element: HTMLElement }).element).toBe(link.element)
	})

	it('titles a section and lists its items', () => {
		wrapper = mount(AuNavSection, { props: { title: 'Projects' }, slots: { default: () => h('li', 'House') } })
		expect(wrapper.get('h2').text()).toBe('Projects')
		expect(wrapper.get('ul').text()).toBe('House')
	})
})

describe('AuPageHeader', () => {
	it('shows a way back that the app follows', async () => {
		wrapper = mount(AuPageHeader, { props: { title: 'House', caption: 'Projects', back: true } })
		expect(wrapper.get('h1').text()).toBe('House')
		await wrapper.get('button[aria-label="Back"]').trigger('click')
		expect(wrapper.emitted('back')).toHaveLength(1)
	})

	it('has one title, big below the bar on a phone', () => {
		screen()
		wrapper = mount(AuPageHeader, { props: { title: 'Agenda', large: true }, slots: { subtitle: () => 'Today' } })
		expect(wrapper.findAll('h1')).toHaveLength(1)
		expect(wrapper.get('h1').classes()).toContain('text-3xl')
		expect(wrapper.text()).toContain('Today')
	})
})

describe('AuAppShell', () => {
	const slots = { default: () => 'Page', sidebar: ({ inDrawer }: { inDrawer: boolean }) => h('nav', { 'data-drawer': String(inDrawer) }) }

	it('puts the sidebar beside the page on a wide screen', () => {
		screen(...WIDE)
		wrapper = mount(AuAppShell, { slots })
		expect(wrapper.get('nav').attributes('data-drawer')).toBe('false')
		expect(wrapper.get('main').text()).toBe('Page')
	})

	it('keeps it in a drawer below, open with the model', async () => {
		screen()
		wrapper = mount(AuAppShell, { slots, attachTo: document.body })
		expect(document.querySelector('[data-drawer]')).toBeNull()
		await wrapper.setProps({ drawer: true })
		await nextTick()
		expect(document.querySelector('[data-drawer]')?.getAttribute('data-drawer')).toBe('true')
	})

	it('skips the navigation by moving the focus, not only the scroll', async () => {
		wrapper = mount(AuAppShell, { slots, attachTo: document.body })
		const link = wrapper.get('a')
		expect(link.text()).toBe('Skip to content')
		await link.trigger('click')
		await new Promise((resolve) => requestAnimationFrame(resolve))
		expect(document.activeElement).toBe(wrapper.get('main').element)
	})
})

describe('AuCommandPalette', () => {
	const run = vi.fn()
	const groups = [
		{ key: 'projects', label: 'Projects', commands: [{ key: 'house', label: 'House', color: '#ff0000', onSelect: run }] },
		{
			key: 'actions',
			label: 'Actions',
			commands: [
				{ key: 'theme', label: 'Dark theme', icon: CheckGlyph, keywords: 'light colour', onSelect: run },
				{ key: 'close', label: 'Sign out', icon: CloseGlyph, onSelect: run },
			],
		},
	]
	const input = () => document.querySelector<HTMLInputElement>('input[role="combobox"]')!
	const options = () => [...document.querySelectorAll('[role="option"]')].map((option) => option.textContent.trim())
	async function type(text: string) {
		input().value = text
		input().dispatchEvent(new Event('input'))
		await nextTick()
	}

	it('finds commands by label or keyword and drops the groups left empty', async () => {
		wrapper = mount(AuCommandPalette, { props: { open: true, title: 'Commands', groups }, attachTo: document.body })
		await nextTick()
		expect(options()).toEqual(['House', 'Dark theme', 'Sign out'])
		await type('colour')
		expect(options()).toEqual(['Dark theme'])
		expect(document.querySelectorAll('[role="group"]')).toHaveLength(1)
		await type('nothing')
		expect(document.querySelector('[role="listbox"]')?.textContent).toContain('No results')
	})

	it('runs the marked command with Enter, and closes first', async () => {
		run.mockClear()
		wrapper = mount(AuCommandPalette, { props: { open: true, title: 'Commands', groups }, attachTo: document.body })
		await nextTick()
		input().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }))
		await nextTick()
		expect(document.querySelector('[aria-selected="true"]')?.textContent).toContain('Dark theme')
		expect(input().getAttribute('aria-activedescendant')).toBe(document.querySelector('[aria-selected="true"]')?.id)
		input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
		expect(run).toHaveBeenCalledOnce()
		expect(wrapper.emitted('update:open')).toEqual([[false]])
	})

	it('shows no more than the limit of each group', async () => {
		const many = [{ key: 'all', label: 'All', commands: Array.from({ length: 20 }, (_, n) => ({ key: `${n}`, label: `Item ${n}`, onSelect: run })) }]
		wrapper = mount(AuCommandPalette, { props: { open: true, title: 'Commands', groups: many, limit: 5 }, attachTo: document.body })
		await nextTick()
		expect(options()).toHaveLength(5)
	})
})

describe('AuTopNav', () => {
	const items = [
		{ value: 'home', label: 'Home', icon: CheckGlyph, to: '/' },
		{ value: 'inbox', label: 'Inbox', icon: PlusGlyph, to: '/inbox', badge: 3, badgeLabel: 'unread' },
		{ value: 'more', label: 'More', icon: CloseGlyph, menu: [{ label: 'Settings' }] },
	]
	const Link = defineComponent({ props: { to: { type: String, required: true } }, setup: (props, { slots }) => () => h('a', { href: props.to }, slots.default?.()) })
	/** Each item 100px after the last, and wider than it. */
	function layout() {
		const index = (element: HTMLElement) => [...(element.parentElement?.children ?? [])].indexOf(element)
		vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) { return index(this) * 100 })
		vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return 60 + index(this) * 10 })
	}
	const indicator = () => wrapper!.get('[data-au-top-nav-indicator]')

	it('puts the indicator on the section on screen and follows it', async () => {
		layout()
		wrapper = mount(AuTopNav, { props: { items, active: 'home', as: Link, indicator: 'line' } })
		await nextTick()
		await nextTick()
		expect(indicator().attributes('style')).toContain('translate: 0px')
		expect(indicator().attributes('style')).toContain('width: 60px')
		await wrapper.setProps({ active: 'inbox' })
		await nextTick()
		expect(indicator().attributes('style')).toContain('translate: 100px')
		expect(indicator().attributes('style')).toContain('width: 70px')
		expect(wrapper.findAll('a').map((link) => link.attributes('aria-current'))).toEqual([undefined, 'page'])
	})

	it('fades it in place when the page belongs to no section', async () => {
		layout()
		wrapper = mount(AuTopNav, { props: { items, active: 'inbox', as: Link, indicator: 'pill' } })
		await nextTick()
		await nextTick()
		await wrapper.setProps({ active: undefined })
		await nextTick()
		expect(indicator().classes()).toContain('opacity-0')
		expect(indicator().attributes('style')).toContain('translate: 100px')
	})

	it('names icon-only items with what their badge means, and opens a menu', async () => {
		wrapper = mount(AuTopNav, { props: { items, active: 'home', as: Link, labels: false }, attachTo: document.body })
		expect(wrapper.findAll('[data-au-top-nav-item]').map((item) => item.attributes('aria-label'))).toEqual(['Home', 'Inbox, unread', 'More'])
		await wrapper.get('button').trigger('click')
		expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
		expect(wrapper.emitted('select')).toBeUndefined()
	})

	it('hands an item whole to the app', () => {
		wrapper = mount(AuTopNav, { props: { items, active: 'home' }, slots: { item: ({ item, active }: { item: { value: string }; active: boolean }) => h('b', `${item.value} ${active}`) } })
		expect(wrapper.findAll('b').map((b) => b.text())).toEqual(['home true', 'inbox false', 'more false'])
		expect(wrapper.findAll('[data-au-top-nav-item]')).toHaveLength(0)
	})
})

describe('AuBottomNav as a floating dock', () => {
	const items = [
		{ value: 'home', label: 'Home', icon: CheckGlyph },
		{ value: 'new', label: 'New task', icon: PlusGlyph, primary: true },
		{ value: 'more', label: 'More', icon: CloseGlyph, badge: 2, badgeLabel: 'updates', menu: [{ label: 'Settings' }] },
	]

	it('names icon-only items, badge included', () => {
		wrapper = mount(AuBottomNav, { props: { items, active: 'home', floating: true, labels: false } })
		expect(wrapper.findAll('button').map((button) => button.attributes('aria-label'))).toEqual(['Home', 'New task', 'More, updates'])
		expect(wrapper.text()).not.toContain('Home')
	})

	it('emits the primary action without making it the section on screen, and a menu goes nowhere', async () => {
		wrapper = mount(AuBottomNav, { props: { items, active: 'more' }, attachTo: document.body })
		const [, create, more] = wrapper.findAll('button')
		await create!.trigger('click')
		expect(create!.attributes('aria-current')).toBeUndefined()
		await more!.trigger('click')
		expect(wrapper.emitted('select')).toEqual([['new']])
		expect(more!.attributes('aria-expanded')).toBe('true')
	})

	it('draws an item with nowhere to go as a button among router links', async () => {
		const Link = defineComponent({ props: { to: { type: String, required: true } }, setup: (props, { slots }) => () => h('a', { href: props.to }, slots.default?.()) })
		wrapper = mount(AuBottomNav, { props: { items: [{ ...items[0]!, to: '/' }, { value: 'search', label: 'Search', icon: CloseGlyph }], as: Link } })
		expect(wrapper.findAll('a')).toHaveLength(1)
		await wrapper.get('button').trigger('click')
		expect(wrapper.emitted('select')).toEqual([['search']])
	})

	it('leaves while the on-screen keyboard is up, and comes back once it has settled', async () => {
		vi.useFakeTimers()
		screen()
		const field = document.createElement('input')
		document.body.append(field)
		wrapper = mount(AuBottomNav, { props: { items, active: 'home' }, attachTo: document.body })
		const nav = wrapper.element as HTMLElement
		field.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
		await nextTick()
		expect(nav.style.display).toBe('none')
		field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
		await nextTick()
		expect(nav.style.display).toBe('none')
		vi.advanceTimersByTime(300)
		await nextTick()
		expect(nav.style.display).toBe('')
		field.remove()
	})
})

describe('AuAccountMenu', () => {
	const props = { name: 'Ana Prueba', detail: 'ana@example.com', items: [{ label: 'Settings', onSelect: vi.fn() }, { label: 'Sign out', tone: 'danger' as const }] }

	it('is a button that says whose account it is, and heads the menu with it', async () => {
		screen(...WIDE)
		wrapper = mount(AuAccountMenu, { props, attachTo: document.body })
		const button = wrapper.get('button')
		expect(button.attributes('aria-label')).toBe('Account: Ana Prueba')
		await button.trigger('click')
		await nextTick()
		const menu = document.querySelector('[role="menu"]')!
		expect(menu.querySelector('[role="presentation"]')!.textContent).toContain('Ana Prueba')
		expect(menu.textContent).toContain('ana@example.com')
		expect(menu.querySelectorAll('[role="menuitem"]')).toHaveLength(2)
	})

	it('does not repeat the name under the title of a phone sheet', async () => {
		screen()
		wrapper = mount(AuAccountMenu, { props, attachTo: document.body })
		await wrapper.get('button').trigger('click')
		await nextTick()
		const sheet = document.querySelector('dialog')!
		expect(sheet.textContent.match(/Ana Prueba/g)).toHaveLength(1)
		expect(sheet.textContent).toContain('ana@example.com')
	})
})
