import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import AuBottomNav from '../AuBottomNav/AuBottomNav.vue'
import { CheckGlyph } from '../icons'

const items = [
	{ value: 'organize', label: 'Organize', icon: CheckGlyph },
	{ value: 'history', label: 'History', icon: CheckGlyph },
	{ value: 'settings', label: 'Settings', icon: CheckGlyph },
]

describe('AuBottomNav', () => {
	afterEach(() => {
		vi.restoreAllMocks()
		document.documentElement.style.removeProperty('--au-dock-bottom')
		document.documentElement.style.removeProperty('--au-dock-height')
	})

	it('marks the section on screen and slides its pill there', () => {
		const nav = mount(AuBottomNav, { props: { items, active: 'history' } })
		expect(nav.attributes('aria-label')).toBe('Navigation')
		const buttons = nav.findAll('button')
		expect(buttons.map((button) => button.attributes('aria-current'))).toEqual([undefined, 'page', undefined])
		const indicator = nav.get('[data-au-bottom-nav-indicator]').element as HTMLElement
		expect(indicator.style.getPropertyValue('--au-nav-shift')).toBe('100%')
		expect(indicator.className).not.toContain('opacity-0')
	})

	it('hides the pill when the page is outside the nav', () => {
		const nav = mount(AuBottomNav, { props: { items, active: undefined } })
		expect(nav.get('[data-au-bottom-nav-indicator]').classes()).toContain('opacity-0')
	})

	it('emits the item chosen, and renders router links through `as`', async () => {
		const nav = mount(AuBottomNav, { props: { items, active: 'organize' } })
		await nav.findAll('button')[2]!.trigger('click')
		expect(nav.emitted('select')).toEqual([['settings']])

		const Link = defineComponent({
			props: { to: { type: Object, required: true } },
			setup: (props, { slots }) => () => h('a', { href: `#${(props.to as { name: string }).name}` }, slots.default?.()),
		})
		const routed = mount(AuBottomNav, {
			props: { items: items.map((item) => ({ ...item, to: { name: item.value } })), active: 'organize', as: Link },
		})
		expect(routed.findAll('a').map((link) => link.attributes('href'))).toEqual(['#organize', '#history', '#settings'])
		expect(routed.get('a').attributes('aria-current')).toBe('page')
	})

	it('shows a badge on the icon and reads what it means after the label', () => {
		const nav = mount(AuBottomNav, {
			props: {
				items: [{ ...items[0]!, badge: true, badgeLabel: 'uploads in progress' }, { ...items[1]!, badge: 3 }, items[2]!],
				active: 'organize',
			},
		})
		const badges = nav.findAll('[data-au-bottom-nav-badge]')
		expect(badges).toHaveLength(2)
		expect(badges[1]!.text()).toBe('3')
		expect(nav.get('button').text()).toContain('Organize, uploads in progress')
	})

	it('lets the page show through when it is glass', () => {
		const nav = mount(AuBottomNav, { props: { items, active: 'home', floating: true, glass: true } })
		expect(nav.get('div').classes()).toContain('backdrop-blur-lg')
		expect(nav.get('div').classes()).not.toContain('bg-surface')
	})

	it('publishes its height as the dock while mounted', () => {
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ height: 64.75 } as DOMRect)
		const nav = mount(AuBottomNav, { props: { items, active: 'organize' } })
		const root = document.documentElement.style
		expect(nav.classes()).toEqual(expect.arrayContaining(['fixed', 'bottom-0']))
		expect(root.getPropertyValue('--au-dock-height')).toBe('64.75px')
		expect(root.getPropertyValue('--au-dock-bottom')).toBe('64.75px')
		nav.unmount()
		expect(root.getPropertyValue('--au-dock-height')).toBe('')
		expect(root.getPropertyValue('--au-dock-bottom')).toBe('')

		mount(AuBottomNav, { props: { items, active: 'organize', dock: false } })
		expect(root.getPropertyValue('--au-dock-height')).toBe('')
		expect(root.getPropertyValue('--au-dock-bottom')).toBe('')
	})

	it('in the flow, covers none of the page: only its height is published', () => {
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ height: 64.75 } as DOMRect)
		const nav = mount(AuBottomNav, { props: { items, active: 'organize', fixed: false } })
		const root = document.documentElement.style
		expect(nav.classes()).not.toContain('fixed')
		expect(nav.classes()).toContain('shrink-0')
		expect(root.getPropertyValue('--au-dock-height')).toBe('64.75px')
		expect(root.getPropertyValue('--au-dock-bottom')).toBe('')
	})
})
