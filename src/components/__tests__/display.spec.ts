import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import { provideAudhumlaLocale } from '../../i18n'
import AuAlert from '../AuAlert/AuAlert.vue'
import AuAvatar from '../AuAvatar/AuAvatar.vue'
import AuAvatarStack from '../AuAvatar/AuAvatarStack.vue'
import AuCard from '../AuCard/AuCard.vue'
import AuListRow from '../AuListRow/AuListRow.vue'
import AuAnimatedText from '../AuAnimatedText/AuAnimatedText.vue'
import AuAnimatedNumber from '../AuAnimatedNumber/AuAnimatedNumber.vue'
import AuMedia from '../AuMedia/AuMedia.vue'
import AuActionBar from '../AuActionBar/AuActionBar.vue'
import AuChip from '../AuChip/AuChip.vue'
import AuDisclosure from '../AuDisclosure/AuDisclosure.vue'
import AuSteps from '../AuSteps/AuSteps.vue'
import AuMarquee from '../AuMarquee/AuMarquee.vue'
import AuBreakText from '../AuBreakText/AuBreakText.vue'
import AuCollapse from '../AuCollapse/AuCollapse.vue'
import { CheckGlyph } from '../icons'
import AuEmptyState from '../AuEmptyState/AuEmptyState.vue'
import AuProgress from '../AuProgress/AuProgress.vue'
import AuProgressRing from '../AuProgress/AuProgressRing.vue'
import AuSectionHeading from '../AuSectionHeading/AuSectionHeading.vue'
import AuSeparator from '../AuSeparator/AuSeparator.vue'
import AuSkeleton from '../AuSkeleton/AuSkeleton.vue'

describe('AuChip', () => {
	it('is a pill when `round`', () => {
		const classes = mount(AuChip, { props: { round: true }, slots: { default: 'Cardio' } }).classes()
		expect(classes).toContain('rounded-pill')
		expect(classes).not.toContain('rounded-inner')
	})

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

	it('sweeps a light along the filled part while live', () => {
		const still = mount(AuProgress, { props: { value: 40 } })
		expect(still.find('[data-au-progress-sheen]').exists()).toBe(false)
		const live = mount(AuProgress, { props: { value: 40, live: true } })
		const fill = live.element.firstElementChild as HTMLElement
		// Inside the scaled fill, clipped to it: the light crosses only what is done.
		expect(fill.className).toContain('overflow-hidden')
		expect(fill.style.transform).toBe('scaleX(0.4)')
		expect(live.get('[data-au-progress-sheen]').classes()).toEqual(expect.arrayContaining(['animate-sheen', 'au-sheen']))
	})

	it('the ring draws its fraction', () => {
		const ring = mount(AuProgressRing, { props: { value: 50 } })
		const [, arc] = ring.findAll('circle')
		const dash = Number(arc!.attributes('stroke-dasharray'))
		expect(Number(arc!.attributes('stroke-dashoffset'))).toBeCloseTo(dash / 2)
	})
})

describe('AuAvatar', () => {
	it('paints the initials on the person\'s colour in an ink that reads on it, and frames the picture', () => {
		const dark = mount(AuAvatar, { props: { name: 'Ada', color: '#1e3a8a' } })
		expect(dark.attributes('style')).toContain('background-color')
		expect(dark.attributes('style')).toContain('color: white')
		expect(mount(AuAvatar, { props: { name: 'Ada', color: '#fde68a' } }).attributes('style')).toContain('color: black')
		const framed = mount(AuAvatar, { props: { name: 'Ada', src: '/ada.png', imageStyle: { objectPosition: '20% 30%' }, size: '3xl' } })
		expect(framed.get('img').attributes('style')).toContain('object-position: 20% 30%')
		expect(framed.classes()).toContain('size-24')
	})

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
		expect(bar.classes()).toEqual(expect.arrayContaining(['sticky', 'bottom-(--au-dock-bottom)', 'z-sticky', 'justify-end', 'au-safe-pb']))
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
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ height: 72 } as DOMRect)
		const root = document.documentElement.style
		const first = mount(AuActionBar)
		const second = mount(AuActionBar)
		expect(root.getPropertyValue('--au-action-bar-height')).toBe('72px')
		// a route change mounts the new bar before the old one leaves
		first.unmount()
		expect(root.getPropertyValue('--au-action-bar-height')).toBe('72px')
		await second.setProps({ sticky: false })
		expect(root.getPropertyValue('--au-action-bar-height')).toBe('')
		second.unmount()
		const footer = mount(AuActionBar, { props: { sticky: false } })
		expect(root.getPropertyValue('--au-action-bar-height')).toBe('')
		footer.unmount()
		vi.restoreAllMocks()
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
		// Laid over the step, it carries the name; the visible label is not read twice.
		expect(buttons[0]!.text()).toBe('Files, done')
		expect(wrapper.findAll('li')[0]!.get('[aria-hidden="true"]').text()).toContain('Files')
		await buttons[0]!.trigger('click')
		expect(wrapper.emitted('select')).toEqual([['files']])
		expect(mount(AuSteps, { props: { steps, current: 'destination' } }).find('button').exists()).toBe(false)
	})

	it('moves to the next step in place: the same marker and line change state, nothing is rebuilt', async () => {
		const wrapper = mount(AuSteps, { props: { steps, current: 'files', navigable: true } })
		const line = wrapper.get('[data-au-steps-line] .origin-left').element
		const marker = wrapper.findAll('li')[0]!.get('.size-6').element
		expect(line.classList.contains('scale-x-0')).toBe(true)
		await wrapper.setProps({ current: 'destination' })
		// Rebuilt elements would take their new state without a transition.
		expect(wrapper.get('[data-au-steps-line] .origin-left').element).toBe(line)
		expect(wrapper.findAll('li')[0]!.get('.size-6').element).toBe(marker)
		expect(line.classList.contains('scale-x-100')).toBe(true)
		expect(wrapper.findAll('li')[0]!.find('button').exists()).toBe(true)
		// Nor when the flow stops being navigable (a job running).
		await wrapper.setProps({ current: 'review', navigable: false })
		expect(wrapper.get('[data-au-steps-line] .origin-left').element).toBe(line)
		expect(wrapper.find('button').exists()).toBe(false)
	})

	it('shows every step as done once the flow is complete', () => {
		const wrapper = mount(AuSteps, { props: { steps, current: 'review', complete: true } })
		expect(wrapper.findAll('li').every((item) => item.text().includes('done'))).toBe(true)
	})

	it('puts the labels above their markers, with one whole line from each marker to the next', () => {
		const wrapper = mount(AuSteps, { props: { steps, current: 'destination' } })
		const first = wrapper.findAll('li')[0]!
		const column = first.get(':scope > *')
		// Each step is a subgrid column: the labels share a row, so the markers stay in line.
		expect(column.classes()).toEqual(expect.arrayContaining(['grid', 'grid-rows-subgrid']))
		expect(column.element.firstElementChild?.textContent).toContain('Files')
		expect(column.element.firstElementChild?.classList.contains('row-start-1')).toBe(true)
		// Every label stays on screen: there is room for them above the markers.
		expect(wrapper.html()).not.toContain('max-sm:sr-only')
		// One line per gap, none after the last step, each filling from its own marker.
		const lines = wrapper.findAll('[data-au-steps-line]')
		expect(lines).toHaveLength(2)
		expect(lines.map((line) => line.get('.origin-left').classes().includes('scale-x-100'))).toEqual([true, false])
		expect(wrapper.findAll('li')[2]!.find('[data-au-steps-line]').exists()).toBe(false)
		// Moving on lights the next marker once its line has filled.
		expect(wrapper.findAll('li')[1]!.html()).toContain('delay-slow')
	})

	it('puts the labels below their markers on request', () => {
		const wrapper = mount(AuSteps, { props: { steps, current: 'files', labelPosition: 'bottom' } })
		const column = wrapper.findAll('li')[0]!.get(':scope > *')
		expect(column.element.firstElementChild?.classList.contains('row-start-2')).toBe(true)
		expect(column.element.lastElementChild?.classList.contains('row-start-1')).toBe(true)
	})

	it('keeps labels after the markers on request, collapsed on small screens', () => {
		const wrapper = mount(AuSteps, { props: { steps, current: 'destination', labelPosition: 'end' } })
		expect(wrapper.findAll('.origin-left')).toHaveLength(2)
		expect(wrapper.findAll('.max-sm\\:sr-only')).toHaveLength(2)
	})
})

describe('AuCollapse', () => {
	it('renders on first open, keeps its content after, and takes the attributes on the unfolding element', async () => {
		const collapse = mount(AuCollapse, {
			props: { open: false, class: 'p-4' },
			attrs: { id: 'details', role: 'region' },
			slots: { default: '<p>details</p>' },
		})
		expect(collapse.find('#details').exists()).toBe(false)
		await collapse.setProps({ open: true })
		const region = collapse.get('#details')
		expect(region.attributes('role')).toBe('region')
		// One column that shrinks: a long line inside cannot widen the panel past its container.
		expect(region.classes()).toEqual(expect.arrayContaining(['grid', 'grid-cols-1']))
		expect(region.get('p').element.parentElement?.className).toBe('p-4')
		await collapse.setProps({ open: false })
		expect((region.element as HTMLElement).style.display).toBe('none')
		expect(collapse.find('p').exists()).toBe(true)
	})

	it('renders closed content up front when not lazy', () => {
		const collapse = mount(AuCollapse, { props: { open: false, lazy: false }, slots: { default: '<p>details</p>' } })
		expect(collapse.find('p').exists()).toBe(true)
	})
})

describe('AuBreakText', () => {
	it('keeps the whole text and lets it break right after its separators', () => {
		const text = mount(AuBreakText, { props: { text: 'PXL_20261210_183245123.NIGHT.jpg' } })
		expect(text.text()).toBe('PXL_20261210_183245123.NIGHT.jpg')
		expect(text.findAll('wbr')).toHaveLength(4)
		expect(text.classes()).toContain('wrap-anywhere')
		expect(mount(AuBreakText, { props: { text: 'a-b_c', after: '' } }).findAll('wbr')).toHaveLength(0)
		expect(mount(AuBreakText, { props: { text: 'a]b^c', after: ']^' } }).findAll('wbr')).toHaveLength(2)
	})
})

describe('AuMarquee', () => {
	afterEach(() => vi.restoreAllMocks())

	function widths(box: number, line: number) {
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
			// The box, a copy (the line and the gap after it), or the line itself.
			const width = this.hasAttribute('data-test-box') ? box : this.classList.contains('shrink-0') ? line + 40 : line
			return { width, height: 20, top: 0, left: 0, right: width, bottom: 20, x: 0, y: 0, toJSON: () => ({}) } as DOMRect
		})
	}

	it('shows a line that fits once, still', () => {
		widths(300, 120)
		const marquee = mount(AuMarquee, { props: { text: '/photos/2026' }, attrs: { 'data-test-box': '' } })
		expect(marquee.text()).toBe('/photos/2026')
		expect(marquee.find('[aria-hidden="true"]').exists()).toBe(false)
		expect(marquee.find('.animate-marquee').exists()).toBe(false)
	})

	it('scrolls a line that does not fit, with a hidden second copy and a duration from its length', async () => {
		widths(100, 600)
		const marquee = mount(AuMarquee, { props: { text: '/photos/2026/a very long trip/day one', speed: 40 }, attrs: { 'data-test-box': '' } })
		await marquee.vm.$nextTick()
		expect(marquee.attributes('data-overflowing')).toBe('')
		const copies = marquee.findAll('.shrink-0')
		expect(copies).toHaveLength(2)
		expect(copies[1]!.attributes('aria-hidden')).toBe('true')
		const track = marquee.get('.animate-marquee')
		expect(track.classes()).toContain('motion-reduce:animate-none')
		expect(Number.parseFloat((track.element as HTMLElement).style.animationDuration)).toBeGreaterThan(0)
	})
})

describe('AuListRow', () => {
	it('is a button with the label, a second line and a chevron', async () => {
		const wrapper = mount(AuListRow, { props: { label: 'Routines', sublabel: '3 saved', chevron: true } })
		expect(wrapper.element.tagName).toBe('BUTTON')
		expect(wrapper.attributes('type')).toBe('button')
		expect(wrapper.text()).toContain('Routines')
		expect(wrapper.text()).toContain('3 saved')
		expect(wrapper.find('svg').exists()).toBe(true)
	})

	it('renders as a link and fills the leading and trailing slots', () => {
		const wrapper = mount(AuListRow, {
			props: { label: 'Docs', as: 'a' },
			attrs: { href: '/docs' },
			slots: { leading: '<i class="lead" />', trailing: '<b class="trail" />' },
		})
		expect(wrapper.element.tagName).toBe('A')
		expect(wrapper.attributes('type')).toBeUndefined()
		expect(wrapper.find('.lead').exists() && wrapper.find('.trail').exists()).toBe(true)
	})
})

describe('AuMedia', () => {
	const picture = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('img').find((img) => img.attributes('alt') !== '')!

	it('shows the blurred preview until the picture has loaded', async () => {
		const wrapper = mount(AuMedia, { props: { src: '/a.jpg', previewSrc: '/a.lq.jpg', alt: 'A' } })
		expect(wrapper.findAll('img')).toHaveLength(2)
		expect(picture(wrapper).classes()).toContain('opacity-0')
		await picture(wrapper).trigger('load')
		expect(wrapper.findAll('img')).toHaveLength(1)
		expect(picture(wrapper).classes()).toContain('opacity-100')
	})

	it('without a preview, a shimmer holds the place and the picture fades in; imageClass reaches the picture', async () => {
		const wrapper = mount(AuMedia, { props: { src: '/a.jpg', alt: 'A', imageClass: 'group-hover:scale-105' } })
		expect(wrapper.find('.animate-pulse').exists()).toBe(true)
		expect(picture(wrapper).classes()).toEqual(expect.arrayContaining(['opacity-0', 'group-hover:scale-105']))
		await picture(wrapper).trigger('load')
		expect(wrapper.find('.animate-pulse').exists()).toBe(false)
		expect(picture(wrapper).classes()).toContain('opacity-100')
	})

	it('falls back when there is no source, or when it fails', async () => {
		const slots = { fallback: '<i class="hole" />' }
		expect(mount(AuMedia, { slots }).find('.hole').exists()).toBe(true)
		const wrapper = mount(AuMedia, { props: { src: '/broken.jpg', alt: 'B' }, slots })
		await picture(wrapper).trigger('error')
		expect(wrapper.find('.hole').exists()).toBe(true)
		await wrapper.setProps({ src: '/fixed.jpg' })
		expect(wrapper.find('.hole').exists()).toBe(false)
	})
})

describe('AuAnimatedText', () => {
	it('spells the text out letter by letter but is read as one word, and replays on change', async () => {
		const wrapper = mount(AuAnimatedText, { props: { text: 'Push' } })
		expect(wrapper.attributes('aria-label')).toBe('Push')
		expect(wrapper.findAll('span[aria-hidden]')).toHaveLength(4)
		expect(wrapper.findAll('span[aria-hidden]')[2]!.attributes('style')).toContain('52ms')
		const before = wrapper.findAll('span[aria-hidden]')[0]!.element
		await wrapper.setProps({ text: 'Pull' })
		expect(wrapper.findAll('span[aria-hidden]')[0]!.element).not.toBe(before)
	})
})

describe('AuAnimatedNumber slot', () => {
	it('hands the running value to the slot', () => {
		const wrapper = mount(AuAnimatedNumber, { props: { value: 5 }, slots: { default: '<template #default="{ value }"><b>{{ value }}</b></template>' } })
		expect(wrapper.find('b').exists()).toBe(true)
	})
})
