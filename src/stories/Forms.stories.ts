import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'

import { AuCheckbox, AuDropzone, AuField, AuInput, AuRadio, AuRadioGroup, AuSegmented, AuSwitch, AuTextarea } from '../components'
import { InfoGlyph } from '../components/icons'

const meta = {
	title: 'Components/Forms',
	component: AuField,
	args: { label: 'Trip name' },
} satisfies Meta<typeof AuField>

export default meta

type Story = StoryObj<typeof meta>

const page = 'grid max-w-md gap-6 p-8'

/** A field wires its label, hint and error to the control inside it. */
export const Fields: Story = {
	render: () => ({
		components: { AuField, AuInput, AuTextarea },
		setup: () => ({ name: ref('Lofoten'), empty: ref(''), note: ref('Ferry from Bodø at 15:00.\nBook the cabin.'), InfoGlyph }),
		template: `
			<div class="${page}">
				<AuField label="Trip name" hint="Shown on the trip card." required>
					<AuInput v-model="name" />
				</AuField>
				<AuField label="Budget" error="Use a number, like 1200.">
					<AuInput v-model="empty" placeholder="0" inputmode="decimal">
						<template #trailing><span class="text-sm text-ink-muted">EUR</span></template>
					</AuInput>
				</AuField>
				<AuField label="Search" hide-label>
					<AuInput v-model="empty" type="search" placeholder="Search places" size="sm">
						<template #leading><svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></template>
					</AuInput>
				</AuField>
				<AuField label="Notes">
					<AuTextarea v-model="note" />
				</AuField>
				<AuField label="Disabled">
					<AuInput model-value="Read only" disabled />
				</AuField>
			</div>
		`,
	}),
}

export const Choices: Story = {
	render: () => ({
		components: { AuCheckbox, AuRadio, AuRadioGroup, AuSwitch },
		setup: () => ({
			all: ref<boolean | 'indeterminate'>('indeterminate'),
			photos: ref(true),
			videos: ref(false),
			range: ref('week'),
			notify: ref(true),
			sync: ref(false),
		}),
		template: `
			<div class="${page}">
				<div class="grid gap-2.5">
					<AuCheckbox v-model="all">All media</AuCheckbox>
					<AuCheckbox v-model="photos" class="ms-7">Photos</AuCheckbox>
					<AuCheckbox v-model="videos" class="ms-7">Videos</AuCheckbox>
					<AuCheckbox disabled>Unavailable</AuCheckbox>
				</div>
				<AuRadioGroup v-model="range" label="Range" hint="Applies to every chart.">
					<AuRadio value="day">Day</AuRadio>
					<AuRadio value="week">Week</AuRadio>
					<AuRadio value="month">Month</AuRadio>
					<AuRadio value="year" disabled>Year</AuRadio>
				</AuRadioGroup>
				<div class="grid gap-3">
					<AuSwitch v-model="notify">Notifications</AuSwitch>
					<AuSwitch v-model="sync">Background sync</AuSwitch>
					<AuSwitch disabled>Locked</AuSwitch>
				</div>
			</div>
		`,
	}),
}

export const Segmented: Story = {
	render: () => ({
		components: { AuSegmented },
		setup: () => ({
			view: ref('list'),
			span: ref('week'),
			views: [
				{ value: 'list', label: 'List' },
				{ value: 'board', label: 'Board' },
				{ value: 'calendar', label: 'Calendar' },
			],
			spans: [
				{ value: 'day', label: 'Day' },
				{ value: 'week', label: 'Week' },
				{ value: 'month', label: 'Month', disabled: true },
			],
		}),
		template: `
			<div class="${page}">
				<AuSegmented v-model="view" :items="views" label="View" />
				<AuSegmented v-model="span" :items="spans" label="Span" size="sm" />
			</div>
		`,
	}),
}

/**
 * Where files come in. Pressed, or with files dragged over it, it lights up with the accent;
 * once files are in, `compact` makes it one row.
 */
export const Dropzone: Story = {
	render: () => ({
		components: { AuDropzone },
		setup: () => ({ picked: ref<string[]>([]) }),
		template: `
			<div class="${page}">
				<AuDropzone label="Add photos and videos" hint="or drop them here" accept="image/*,video/*" @files="(files) => (picked = files.map((file) => file.name))" />
				<AuDropzone label="Add more" compact @files="(files) => (picked = files.map((file) => file.name))" />
				<p v-if="picked.length" class="au-metric text-xs text-ink-muted">{{ picked.join(', ') }}</p>
			</div>
		`,
	}),
}

