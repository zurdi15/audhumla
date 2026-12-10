import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { provideAudhumlaLocale } from '../../i18n'
import AuAlert from '../AuAlert/AuAlert.vue'
import AuAvatar from '../AuAvatar/AuAvatar.vue'
import AuAvatarStack from '../AuAvatar/AuAvatarStack.vue'
import AuCard from '../AuCard/AuCard.vue'
import AuActionBar from '../AuActionBar/AuActionBar.vue'
import AuChip from '../AuChip/AuChip.vue'
import AuDisclosure from '../AuDisclosure/AuDisclosure.vue'
import AuSteps from '../AuSteps/AuSteps.vue'
import { CheckGlyph } from '../icons'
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

	it('keeps an icon written in its label on the same line as the text', () => {
		const chip = mount(AuChip, { props: { size: 'sm' }, slots: { default: () => [h(CheckGlyph), ' Done'] } })
		const label = chip.get('span.truncate')
		expect(label.classes()).toContain('au-inline-icons')
		expect(label.find('svg').exists()).toBe(true)
		expect(label.text()).toBe('Done')
	})

	it('takes icons and anything else before and after the text', () => {
		const chip = mount(AuChip, { props: { icon: CheckGlyph, iconEnd: CheckGlyph }, slots: { default: 'Synced' } })
		expect(chip.findAll('svg')).toHaveLength(2)
		const slotted = mount(AuChip, { slots: { leading: '<i class="lead" />', trailing: '<i class="trail" />', default: 'x' } })
		expect(slotted.element.firstElementChild!.classList).toContain('lead')
		expect(slotted.element.lastElementChild!.classList).toContain('trail')
	})

	it('shows a status dot in its tone, pulsing while live', () => {
		const dot = mount(AuChip, { props: { tone: 'success', dot: true, live: true }, slots: { default: 'Running' } }).get('span[aria-hidden]')
		expect(dot.classes()).toEqual(expect.arrayContaining(['bg-success', 'animate-pulse']))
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

	it('takes its own icon and a row of actions', () => {
		const alert = mount(AuAlert, { props: { icon: CheckGlyph }, slots: { default: 'Plan ready.', actions: '<button>Review</button>' } })
		expect(alert.get('svg path').attributes('d')).toBe('M20 6 9 17l-5-5')
		expect(alert.get('div.mt-2\\.5 button').text()).toBe('Review')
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

	it('progress without a value is indeterminate: no number to announce, a segment crossing', () => {
		const bar = mount(AuProgress, { props: { label: 'Scanning' } })
		expect(bar.attributes('aria-valuenow')).toBeUndefined()
		expect(bar.element.firstElementChild!.classList).toContain('animate-indeterminate')
		expect(mount(AuProgress, { props: { value: 3, indeterminate: true } }).attributes('aria-valuenow')).toBeUndefined()
		expect(mount(AuProgress, { props: { value: 3, size: 'md' } }).classes()).toContain('h-2')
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

describe('AuActionBar', () => {
	it('sticks above the dock and marks itself for the layout', () => {
		const bar = mount(AuActionBar, { slots: { default: '<button>Next</button>' } })
		expect(bar.attributes()).toHaveProperty('data-au-action-bar')
		expect(bar.classes()).toEqual(expect.arrayContaining(['sticky', 'bottom-(--au-dock-bottom)', 'justify-end', 'au-safe-pb']))
		const plain = mount(AuActionBar, { props: { sticky: false, align: 'between', as: 'footer' } })
		expect(plain.element.tagName).toBe('FOOTER')
		expect(plain.classes()).not.toContain('sticky')
		expect(plain.classes()).toContain('justify-between')
		bar.unmount()
		plain.unmount()
	})

	it('lays out start, status and the main actions, with the status on a row of its own on phones', () => {
		const bar = mount(AuActionBar, {
			slots: {
				start: '<button>Back</button>',
				status: '<p>photos/2025/</p>',
				default: '<button>Preview</button>',
			},
		})
		const parts = bar.element.children
		expect([...parts].map((part) => part.textContent)).toEqual(['Back', 'photos/2025/', 'Preview'])
		const status = bar.get('[data-au-action-bar-status]')
		expect(status.classes()).toEqual(expect.arrayContaining(['basis-full', 'max-sm:order-first', 'sm:flex-1']))
		expect(parts[2].classList).toContain('ms-auto')
		// the align prop only speaks for a bar with nothing but actions
		expect(bar.classes()).not.toContain('justify-end')
		bar.unmount()
	})

	it('publishes its height for floating layers only while a sticky bar is mounted', async () => {
		const root = document.documentElement.style
		const first = mount(AuActionBar)
		const second = mount(AuActionBar)
		expect(root.getPropertyValue('--au-action-bar-height')).toMatch(/px$/)
		// a route change mounts the new bar before the old one leaves
		first.unmount()
		expect(root.getPropertyValue('--au-action-bar-height')).toMatch(/px$/)
		await second.setProps({ sticky: false })
		expect(root.getPropertyValue('--au-action-bar-height')).toBe('')
		second.unmount()
		const footer = mount(AuActionBar, { props: { sticky: false } })
		expect(root.getPropertyValue('--au-action-bar-height')).toBe('')
		footer.unmount()
	})
})

describe('AuDisclosure', () => {
	it('opens onto a region named by its summary, rendered on first open', async () => {
		const disclosure = mount(AuDisclosure, {
			props: { title: '3 files without a rule', tone: 'danger', count: 3 },
			slots: { default: '<ul><li>a.jpg</li></ul>' },
		})
		const summary = disclosure.get('button')
		expect(summary.attributes('aria-expanded')).toBe('false')
		expect(disclosure.find('[role="region"]').exists()).toBe(false)
		expect(disclosure.classes()).toContain('bg-danger-subtle')
		expect(summary.text()).toContain('3')

		await summary.trigger('click')
		expect(summary.attributes('aria-expanded')).toBe('true')
		const region = disclosure.get('[role="region"]')
		expect(region.attributes('aria-labelledby')).toBe(summary.attributes('id'))
		expect(summary.attributes('aria-controls')).toBe(region.attributes('id'))
		expect(disclosure.emitted('update:open')?.at(-1)).toEqual([true])

		await summary.trigger('click')
		expect((region.element as HTMLElement).style.display).toBe('none')
	})

	it('takes a richer summary through its slot', () => {
		const disclosure = mount(AuDisclosure, { slots: { summary: '<strong>photo/</strong>', default: 'x' } })
		expect(disclosure.get('button strong').text()).toBe('photo/')
	})
})

describe('AuSteps', () => {
	const steps = [
		{ value: 'files', label: 'Files' },
		{ value: 'destination', label: 'Destination' },
		{ value: 'review', label: 'Review' },
	]

	it('marks the current step and reads the finished ones as done', () => {
		const wrapper = mount(AuSteps, { props: { steps, current: 'destination' } })
		expect(wrapper.attributes('aria-label')).toBe('Steps')
		const items = wrapper.findAll('li')
		expect(items.map((item) => item.attributes('aria-current'))).toEqual([undefined, 'step', undefined])
		expect(items[0]!.text()).toContain('Files, done')
		expect(items[2]!.text()).not.toContain('done')
	})

	it('lets the user go back to a finished step when navigable, never forward', async () => {
		const wrapper = mount(AuSteps, { props: { steps, current: 'destination', navigable: true } })
		const buttons = wrapper.findAll('button')
		expect(buttons).toHaveLength(1)
		await buttons[0]!.trigger('click')
		expect(wrapper.emitted('select')).toEqual([['files']])
		expect(mount(AuSteps, { props: { steps, current: 'destination' } }).find('button').exists()).toBe(false)
	})

	it('shows every step as done once the flow is complete', () => {
		const wrapper = mount(AuSteps, { props: { steps, current: 'review', complete: true } })
		expect(wrapper.findAll('li').every((item) => item.text().includes('done'))).toBe(true)
	})
})
