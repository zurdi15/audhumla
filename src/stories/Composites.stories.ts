import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'

import { AuCalendar, AuColorDot, AuColorSwatches, AuContextMenu, AuIconButton, AuThreads, type AuMenuEntry } from '../components'
import { CheckGlyph, PlusGlyph } from '../components/icons'

const meta = {
	title: 'Components/Composites',
	component: AuCalendar,
} satisfies Meta<typeof AuCalendar>

export default meta

type Story = StoryObj<typeof meta>

const page = 'grid max-w-sm gap-6 p-8'

/** One day, picked with the mouse or the arrow keys. Days before `min-value` are off. */
export const Calendar: Story = {
	render: () => ({
		components: { AuCalendar },
		setup: () => ({ day: ref<Date | null>(new Date()), min: new Date(new Date().getFullYear(), new Date().getMonth(), 3) }),
		template: `<div class="${page}"><AuCalendar v-model="day" :week-starts-on="1" :min-value="min" /></div>`,
	}),
}

/** The app brings its palette; the picker brings "no colour" and the system picker. */
export const ColorSwatches: Story = {
	render: () => ({
		components: { AuColorDot, AuColorSwatches },
		setup: () => ({
			colour: ref('#418ad1'),
			swatches: [
				{ value: '#418ad1', label: 'Fjord' },
				{ value: '#249c74', label: 'Aurora' },
				{ value: '#d95256', label: 'Lingon' },
				{ value: '#9a6ec9', label: 'Violet' },
			],
		}),
		template: `<div class="${page}"><AuColorSwatches v-model="colour" label="Colour" :swatches="swatches" /><p class="flex items-center gap-2 text-sm"><AuColorDot :color="colour" /> {{ colour || 'none' }}</p></div>`,
	}),
}

/** Right-click, or long-press on a touch screen. */
export const ContextMenu: Story = {
	render: () => ({
		components: { AuContextMenu },
		setup: () => {
			const items: AuMenuEntry[] = [
				{ label: 'Duplicate', onSelect: () => {} },
				{ type: 'separator' },
				{ label: 'Delete', tone: 'danger', onSelect: () => {} },
			]
			return { items }
		},
		template: `<div class="${page}"><AuContextMenu :items="items" title="Task"><p class="au-no-callout select-none rounded-card border border-line p-6 text-sm">Right-click or long-press me</p></AuContextMenu></div>`,
	}),
}

/** The label is the tooltip, and the shortcut rides along. */
export const IconButtonTooltip: Story = {
	render: () => ({
		components: { AuIconButton },
		setup: () => ({ CheckGlyph, PlusGlyph }),
		template: `<div class="${page} flex gap-3"><AuIconButton :icon="PlusGlyph" label="New task" shortcut="N" tooltip /><AuIconButton :icon="CheckGlyph" label="Mark done" tooltip tooltip-side="right" /></div>`,
	}),
}

export const Threads: Story = {
	render: () => ({
		components: { AuThreads },
		template: `<div class="${page}"><AuThreads /></div>`,
	}),
}
