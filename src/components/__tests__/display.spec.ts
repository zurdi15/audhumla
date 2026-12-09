import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { provideAudhumlaLocale } from '../../i18n'
import AuAlert from '../AuAlert/AuAlert.vue'
import AuAvatar from '../AuAvatar/AuAvatar.vue'
import AuAvatarStack from '../AuAvatar/AuAvatarStack.vue'
import AuCard from '../AuCard/AuCard.vue'
import AuChip from '../AuChip/AuChip.vue'
import AuEmptyState from '../AuEmptyState/AuEmptyState.vue'
import AuProgress from '../AuProgress/AuProgress.vue'
import AuProgressRing from '../AuProgress/AuProgressRing.vue'
import AuSectionHeading from '../AuSectionHeading/AuSectionHeading.vue'
import AuSeparator from '../AuSeparator/AuSeparator.vue'
import AuSkeleton from '../AuSkeleton/AuSkeleton.vue'

describe('AuChip', () => {
	it('names its remove button after the chip, in the current language', async () => {
		const chip = mount(AuChip, { props: { removable: true, label: 'Urgent' }, slots: { default: 'Urgent' } })
		const remove = chip.get('button')
		expect(remove.attributes('aria-label')).toBe('Remove Urgent')
		await remove.trigger('click')
		expect(chip.emitted('remove')).toHaveLength(1)

		const spanish = mount(
			defineComponent({
				setup() {
					provideAudhumlaLocale('es')
					return () => h(AuChip, { removable: true }, () => 'x')
				},
			}),
		)
		expect(spanish.get('button').attributes('aria-label')).toBe('Quitar')
	})

	it('toggles as a button, in the accent tone while pressed, with no nested button', () => {
		const chip = mount(AuChip, { props: { as: 'button', pressed: true, removable: true } })
		expect(chip.attributes()).toMatchObject({ type: 'button', 'aria-pressed': 'true' })
		expect(chip.classes()).toContain('bg-accent-subtle')
		expect(chip.find('button button').exists()).toBe(false)
	})

	it('has a tone for the second accent', () => {
		expect(mount(AuChip, { props: { tone: 'accent-2' } }).classes()).toEqual(
			expect.arrayContaining(['bg-accent-2-subtle', 'text-accent-2']),
		)
	})

	it('shows a data colour as a dot', () => {
		const dot = mount(AuChip, { props: { color: 'rgb(200, 30, 30)' } }).get('span[aria-hidden]')
		expect(dot.attributes('style')).toContain('background-color')
	})
})

describe('AuCard', () => {
	it('is a section named by its title', () => {
		const card = mount(AuCard, { props: { title: 'Week 32', eyebrow: 'Training' }, slots: { default: 'Body' } })
		expect(card.element.tagName).toBe('SECTION')
		expect(card.get(`#${card.attributes('aria-labelledby')}`).text()).toBe('Week 32')
		expect(card.get('h2').classes()).toContain('font-display')
	})

	it('as a link is one target, named by its content', () => {
		const card = mount(AuCard, { props: { as: 'a', title: 'Open' }, attrs: { href: '/x' } })
		expect(card.attributes('aria-labelledby')).toBeUndefined()
		expect(card.classes()).toContain('cursor-pointer')
	})
})

describe('AuAlert', () => {
	it('interrupts for danger and is polite otherwise', () => {
		expect(mount(AuAlert, { props: { tone: 'danger' } }).attributes('role')).toBe('alert')
		expect(mount(AuAlert, { props: { tone: 'success' } }).attributes('role')).toBe('status')
	})

	it('can be dismissed', async () => {
		const alert = mount(AuAlert, { props: { dismissible: true, title: 'Saved' }, slots: { default: 'All set.' } })
		expect(alert.text()).toContain('Saved')
		const close = alert.get('button')
		expect(close.attributes('aria-label')).toBe('Dismiss')
		await close.trigger('click')
		expect(alert.emitted('dismiss')).toHaveLength(1)
	})
})

describe('AuEmptyState', () => {
	it('shows title, description and actions', () => {
		const empty = mount(AuEmptyState, {
			props: { title: 'No trips yet', description: 'Plan one to see it here.' },
			slots: { actions: '<button>New trip</button>' },
		})
		expect(empty.text()).toContain('No trips yet')
		expect(empty.text()).toContain('Plan one')
		expect(empty.find('button').exists()).toBe(true)
	})
})

describe('loading and progress', () => {
	it('skeletons stay out of the accessibility tree and pulse', () => {
		const bone = mount(AuSkeleton, { props: { class: 'h-8 w-32' } })
		expect(bone.attributes('aria-hidden')).toBe('true')
		expect(bone.classes()).toEqual(expect.arrayContaining(['animate-pulse', 'h-8', 'w-32']))
		expect(bone.classes()).not.toContain('h-4')
	})

	it('progress reports its value and moves by transform, clamped', () => {
		const bar = mount(AuProgress, { props: { value: 150, max: 100, label: 'Upload' } })
		expect(bar.attributes()).toMatchObject({ role: 'progressbar', 'aria-valuenow': '150', 'aria-valuemax': '100', 'aria-label': 'Upload' })
		expect(bar.element.firstElementChild!.getAttribute('style')).toContain('scaleX(1)')
		expect(mount(AuProgress, { props: { value: 25 } }).element.firstElementChild!.getAttribute('style')).toContain('scaleX(0.25)')
	})

	it('the ring draws its fraction', () => {
		const ring = mount(AuProgressRing, { props: { value: 50 } })
		const [, arc] = ring.findAll('circle')
		const dash = Number(arc!.attributes('stroke-dasharray'))
		expect(Number(arc!.attributes('stroke-dashoffset'))).toBeCloseTo(dash / 2)
	})
})

describe('AuAvatar', () => {
	it('shows initials named by the person, and falls back from a broken image', async () => {
		const avatar = mount(AuAvatar, { props: { name: 'Ada  Lovelace Byron', src: '/ada.png' } })
		expect(avatar.get('img').attributes('alt')).toBe('Ada  Lovelace Byron')
		await avatar.get('img').trigger('error')
		const fallback = avatar.get('[role="img"]')
		expect(fallback.text()).toBe('AL')
		expect(fallback.attributes('aria-label')).toBe('Ada  Lovelace Byron')
	})

	it('stacks up to max and counts the rest', () => {
		const people = ['Ash', 'Elm', 'Yew', 'Oak', 'Fir'].map((name, id) => ({ id, name }))
		const stack = mount(AuAvatarStack, { props: { people, max: 3 } })
		const avatars = stack.findAll('[role="img"]')
		expect(avatars).toHaveLength(4)
		expect(avatars.at(-1)!.text()).toBe('+2')
		expect(avatars.at(-1)!.attributes('aria-label')).toBe('2 more')
	})
})

describe('AuSeparator', () => {
	it('is decorative by default and a vertical separator on request', () => {
		expect(mount(AuSeparator).attributes('role')).toBe('none')
		const vertical = mount(AuSeparator, { props: { decorative: false, orientation: 'vertical' } })
		expect(vertical.attributes()).toMatchObject({ role: 'separator', 'aria-orientation': 'vertical' })
	})
})

describe('AuSectionHeading', () => {
	it('renders the requested heading level with its count', () => {
		const heading = mount(AuSectionHeading, { props: { title: 'Today', as: 'h3', count: 4, caption: 'Urd' } })
		expect(heading.get('h3').text()).toBe('Today')
		expect(heading.text()).toContain('4')
		expect(heading.get('p').classes()).toContain('au-caption')
	})
})
