import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref, type Component } from 'vue'

import AuDialog from '../AuDialog/AuDialog.vue'
import AuDrawer from '../AuDrawer/AuDrawer.vue'
import AuMenu from '../AuMenu/AuMenu.vue'
import type { AuMenuEntry } from '../AuMenu/menu'
import AuPopover from '../AuPopover/AuPopover.vue'
import AuTooltip from '../AuTooltip/AuTooltip.vue'

const mounted: VueWrapper[] = []

afterEach(() => {
	mounted.splice(0).forEach((wrapper) => wrapper.unmount())
	document.body.innerHTML = ''
	vi.useRealTimers()
	vi.restoreAllMocks()
})

/** Mounts `component` with a live `open` model; real transitions, so exits run their hooks. */
function mountOverlay(component: Component, props: Record<string, unknown> = {}, slots: Record<string, (scope: never) => unknown> = {}) {
	const open = ref(props.open ?? true)
	const wrapper = mount(
		defineComponent({
			setup: () => () =>
				h(component, { ...props, open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value) }, slots),
		}),
		{ attachTo: document.body, global: { stubs: { transition: false, 'transition-group': false } } },
	)
	mounted.push(wrapper)
	return { open, wrapper }
}

const press = (target: EventTarget) => target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }))
const key = (name: string, target: EventTarget = document.activeElement ?? document.body) =>
	target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))

const dialogs = () => [...document.querySelectorAll('dialog')]

describe('AuDialog', () => {
	it('opens as a modal dialog named by its title and described by its description', async () => {
		mountOverlay(AuDialog, { title: 'Rename trip', description: 'The new name shows on every card.' }, { default: () => 'Body' })
		await nextTick()
		const [dialog] = dialogs()
		expect(dialog?.open).toBe(true)
		expect(document.getElementById(dialog!.getAttribute('aria-labelledby')!)?.textContent).toContain('Rename trip')
		expect(document.getElementById(dialog!.getAttribute('aria-describedby')!)?.textContent).toContain('every card')
	})

	it('draws an icon in a tinted badge before the title', async () => {
		const glyph = defineComponent({ render: () => h('svg', { id: 'glyph' }) })
		mountOverlay(AuDialog, { title: 'Delete trip', icon: glyph, iconTone: 'danger' }, { default: () => 'Body' })
		await nextTick()
		const badge = document.getElementById('glyph')?.closest('span.rounded-pill')
		expect(badge?.className).toContain('text-danger')
		expect(badge?.nextElementSibling?.textContent).toContain('Delete trip')
	})

	it('closes on Escape, and the <dialog> closes once its content has left', async () => {
		const { open } = mountOverlay(AuDialog, { title: 'Rename' }, { default: () => 'Body' })
		await nextTick()
		key('Escape')
		expect(open.value).toBe(false)
		await vi.waitFor(() => expect(dialogs()[0]?.open).toBe(false))
	})

	it('closes on a press on the scrim, not inside the panel', async () => {
		const { open } = mountOverlay(AuDialog, { title: 'Rename' }, { default: () => h('p', { id: 'inside' }, 'Body') })
		await nextTick()
		press(document.getElementById('inside')!)
		expect(open.value).toBe(true)
		press(document.querySelector('.bg-scrim')!)
		expect(open.value).toBe(false)
	})

	it('stays open when it is not dismissible', async () => {
		const { open } = mountOverlay(AuDialog, { title: 'Accept the terms', dismissible: false }, { default: () => 'Body' })
		await nextTick()
		key('Escape')
		press(document.querySelector('.bg-scrim')!)
		expect(open.value).toBe(true)
		expect(document.querySelector('[aria-label="Close"]')).toBeNull()
	})

	it('closes only the top dialog on Escape', async () => {
		const outer = mountOverlay(AuDialog, { title: 'Outer' }, { default: () => 'Outer body' })
		const inner = mountOverlay(AuDialog, { title: 'Inner' }, { default: () => 'Inner body' })
		await nextTick()
		key('Escape')
		expect(inner.open.value).toBe(false)
		expect(outer.open.value).toBe(true)
	})

	it('focuses autofocus content, and gives the focus back to the opener', async () => {
		const opener = document.body.appendChild(document.createElement('button'))
		opener.focus()
		const { open } = mountOverlay(AuDialog, { title: 'Search' }, { default: () => h('input', { 'data-autofocus': '' }) })
		await vi.waitFor(() => expect(document.activeElement?.tagName).toBe('INPUT'))
		open.value = false
		await vi.waitFor(() => expect(document.activeElement).toBe(opener))
	})

	it('hands close() to its slots', async () => {
		const { open } = mountOverlay(
			AuDialog,
			{ title: 'Rename' },
			{
				default: () => 'Body',
				footer: ({ close }: { close: () => void }) => h('button', { id: 'done', onClick: close }, 'Done'),
			},
		)
		await nextTick()
		document.getElementById('done')!.click()
		expect(open.value).toBe(false)
	})

	it('opens from its trigger slot', async () => {
		const { open } = mountOverlay(AuDialog, { title: 'Rename', open: false }, { trigger: () => h('button', { id: 'open' }, 'Rename') })
		const trigger = document.getElementById('open')!
		expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
		trigger.click()
		expect(open.value).toBe(true)
	})

	it('as a sheet: a grabber instead of the close button', async () => {
		mountOverlay(AuDialog, { title: 'Filters', presentation: 'sheet' }, { default: () => 'Body' })
		await nextTick()
		expect(document.querySelector('[aria-label="Close"]')).toBeNull()
		expect(document.querySelector('.rounded-t-sheet')).not.toBeNull()
	})

	it('syncs the model when the browser closes the dialog itself', async () => {
		const { open } = mountOverlay(AuDialog, { title: 'Rename' }, { default: () => 'Body' })
		await nextTick()
		dialogs()[0]!.close()
		expect(open.value).toBe(false)
	})
})

describe('AuDrawer', () => {
	it('is a modal named by its hidden title, closed by Escape', async () => {
		const { open } = mountOverlay(AuDrawer, { title: 'Navigation' }, { default: () => h('nav', 'Links') })
		await nextTick()
		const [dialog] = dialogs()
		expect(dialog?.open).toBe(true)
		const title = document.getElementById(dialog!.getAttribute('aria-labelledby')!)
		expect(title?.textContent).toContain('Navigation')
		expect(title?.classList).toContain('sr-only')
		key('Escape')
		expect(open.value).toBe(false)
	})
})

describe('AuPopover', () => {
	const trigger = () => document.getElementById('trigger')!

	function mountPopover() {
		return mountOverlay(
			AuPopover,
			{ label: 'Filters', open: false },
			{
				trigger: () => h('button', { id: 'trigger' }, 'Filters'),
				default: () => h('input', { id: 'field' }),
			},
		)
	}

	it('toggles from its trigger, wired with aria-expanded and aria-controls', async () => {
		const { open } = mountPopover()
		expect(trigger().getAttribute('aria-expanded')).toBe('false')
		trigger().click()
		await nextTick()
		const panel = document.querySelector('[role="dialog"]')!
		expect(panel.getAttribute('aria-label')).toBe('Filters')
		expect(trigger().getAttribute('aria-expanded')).toBe('true')
		expect(trigger().getAttribute('aria-controls')).toBe(panel.id)
		trigger().click()
		expect(open.value).toBe(false)
	})

	it('moves the focus in, and back to the trigger on Escape', async () => {
		const { open } = mountPopover()
		trigger().focus()
		trigger().click()
		await vi.waitFor(() => expect(document.activeElement?.id).toBe('field'))
		key('Escape')
		expect(open.value).toBe(false)
		await vi.waitFor(() => expect(document.activeElement).toBe(trigger()))
	})

	it('closes on a press outside, not on its trigger or inside', async () => {
		const { open } = mountPopover()
		trigger().click()
		await nextTick()
		press(document.getElementById('field')!)
		expect(open.value).toBe(true)
		press(document.body)
		expect(open.value).toBe(false)
	})

	it('hangs from an outside element, so one panel can serve many rows', async () => {
		const row = document.createElement('button')
		document.body.append(row)
		const { open } = mountOverlay(AuPopover, { label: 'Row', open: true, anchorTo: row }, { default: () => h('span', 'Shared') })
		await nextTick()
		expect(document.querySelector('[role="dialog"]')?.textContent).toBe('Shared')
		press(row)
		expect(open.value).toBe(true)
		row.remove()
	})
})

describe('AuMenu', () => {
	const onRename = vi.fn()
	const onDelete = vi.fn()
	const items: AuMenuEntry[] = [
		{ type: 'label', label: 'Trip' },
		{ label: 'Rename', onSelect: onRename },
		{ label: 'Archive', disabled: true, onSelect: () => {} },
		{ type: 'separator' },
		{ label: 'Delete', tone: 'danger', onSelect: onDelete },
	]

	function mountMenu(entries = items) {
		return mountOverlay(AuMenu, { items: entries, title: 'Trip actions', open: false }, { trigger: () => h('button', { id: 'more' }, 'More') })
	}

	const menuItems = () => [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')]

	it('paints a suggested item in the accent and a destructive one in danger', async () => {
		mountMenu([
			{ label: 'Sync', tone: 'accent', onSelect: () => {} },
			{ label: 'Rename', onSelect: () => {} },
			{ label: 'Delete', tone: 'danger', onSelect: () => {} },
		])
		document.getElementById('more')!.click()
		await nextTick()
		const [sync, rename, remove] = menuItems()
		expect(sync?.className).toContain('text-accent')
		expect(rename?.className).toContain('text-ink')
		expect(remove?.className).toContain('text-danger')
	})

	it('shows an item\'s count after its label', async () => {
		mountMenu([{ label: 'Inbox', count: 3, onSelect: () => {} }])
		document.getElementById('more')!.click()
		await nextTick()
		const [label, count] = [...menuItems()[0]!.querySelectorAll(':scope > span')].map((span) => span.textContent?.trim())
		expect([label, count]).toEqual(['Inbox', '3'])
	})

	it('gives an item a hint line, and makes an item with href a download link', async () => {
		mountMenu([
			{ label: 'Export', hint: 'All expenses as CSV', href: '/expenses.csv', download: true },
			{ label: 'Import', onSelect: () => {} },
		])
		document.getElementById('more')!.click()
		await nextTick()
		const [exportItem, importItem] = menuItems()
		expect(exportItem!.tagName).toBe('A')
		expect(exportItem!.getAttribute('href')).toBe('/expenses.csv')
		expect(exportItem!.getAttribute('download')).toBe('')
		expect(exportItem!.textContent).toContain('All expenses as CSV')
		expect(importItem!.tagName).toBe('BUTTON')
	})

	it('opens a menu of items from its trigger and focuses the first one', async () => {
		mountMenu()
		const trigger = document.getElementById('more')!
		expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
		trigger.click()
		await nextTick()
		const menu = document.querySelector('[role="menu"]')!
		expect(menu.getAttribute('aria-label')).toBe('Trip actions')
		expect(menuItems().map((item) => item.textContent?.trim())).toEqual(['Rename', 'Archive', 'Delete'])
		await vi.waitFor(() => expect(document.activeElement?.textContent).toContain('Rename'))
	})

	it('moves with the arrows past disabled items, and runs the action on click', async () => {
		const { open } = mountMenu()
		document.getElementById('more')!.click()
		await vi.waitFor(() => expect(document.activeElement?.textContent).toContain('Rename'))
		key('ArrowDown')
		expect(document.activeElement?.textContent).toContain('Delete')
		;(document.activeElement as HTMLElement).click()
		expect(onDelete).toHaveBeenCalledOnce()
		expect(open.value).toBe(false)
		expect(document.activeElement?.id).toBe('more')
	})

	it('opens on its last item with ArrowUp and jumps by first letter', async () => {
		mountMenu()
		const trigger = document.getElementById('more')!
		trigger.focus()
		key('ArrowUp', trigger)
		await vi.waitFor(() => expect(document.activeElement?.textContent).toContain('Delete'))
		key('r')
		expect(document.activeElement?.textContent).toContain('Rename')
	})

	it('closes on Tab instead of trapping it', async () => {
		const { open } = mountMenu()
		document.getElementById('more')!.click()
		await vi.waitFor(() => expect(document.activeElement?.textContent).toContain('Rename'))
		key('Tab')
		expect(open.value).toBe(false)
	})

	it('marks a checked item as a radio item', async () => {
		mountMenu([
			{ label: 'Light', checked: false, onSelect: () => {} },
			{ label: 'Dark', checked: true, onSelect: () => {} },
		])
		document.getElementById('more')!.click()
		await nextTick()
		const [light, dark] = menuItems()
		expect(light?.getAttribute('role')).toBe('menuitemradio')
		expect(light?.getAttribute('aria-checked')).toBe('false')
		expect(dark?.getAttribute('aria-checked')).toBe('true')
	})

	it('is an action sheet on touch screens', async () => {
		const matchMedia = window.matchMedia.bind(window)
		vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
			query.includes('min-width') ? ({ ...matchMedia(query), matches: false, addEventListener() {}, removeEventListener() {} } as MediaQueryList) : matchMedia(query),
		)
		mountMenu()
		const trigger = document.getElementById('more')!
		expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
		trigger.click()
		await nextTick()
		expect(dialogs()[0]?.open).toBe(true)
		const rename = [...document.querySelectorAll('dialog button')].find((button) => button.textContent?.includes('Rename'))
		;(rename as HTMLElement).click()
		expect(onRename).toHaveBeenCalled()
	})
})

describe('AuTooltip', () => {
	function mountTooltip(props: Record<string, unknown> = {}) {
		const wrapper = mount(AuTooltip, {
			props: { content: 'Archive', shortcut: 'E', ...props },
			slots: { default: () => h('button', { id: 'archive', 'aria-label': 'Archive' }) },
			attachTo: document.body,
			global: { stubs: { transition: false } },
		})
		mounted.push(wrapper)
		return document.getElementById('archive')!
	}

	const tooltip = () => document.querySelector('[role="tooltip"]')

	it('shows after a delay on hover, and describes its trigger', async () => {
		vi.useFakeTimers()
		const trigger = mountTooltip()
		trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
		await nextTick()
		expect(tooltip()).toBeNull()
		vi.advanceTimersByTime(500)
		await nextTick()
		expect(tooltip()?.textContent).toContain('Archive')
		expect(trigger.getAttribute('aria-describedby')).toBe(tooltip()?.id)
	})

	it('takes an Escape for itself, so the layer below stays open', async () => {
		vi.useFakeTimers()
		const trigger = mountTooltip()
		trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
		vi.advanceTimersByTime(500)
		await nextTick()
		const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
		trigger.dispatchEvent(event)
		await nextTick()
		expect(trigger.getAttribute('aria-describedby')).toBeNull()
	})

	it('renders only its trigger when disabled or empty', () => {
		const trigger = mountTooltip({ content: '' })
		expect(trigger.getAttribute('aria-describedby')).toBeNull()
		trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
		expect(tooltip()).toBeNull()
	})

	it('with `tap`, a touch tap opens it and a tap elsewhere closes it', async () => {
		const trigger = mountTooltip({ tap: true })
		const tap = async () => {
			trigger.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }))
			trigger.click()
			await nextTick()
		}
		await tap()
		expect(trigger.getAttribute('aria-describedby')).toBe(tooltip()?.id)
		await tap()
		expect(trigger.getAttribute('aria-describedby')).toBeNull()
		await tap()
		expect(trigger.getAttribute('aria-describedby')).not.toBeNull()
		document.body.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }))
		await nextTick()
		expect(trigger.getAttribute('aria-describedby')).toBeNull()
	})
})
