import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'

import {
	AuAlert,
	AuAvatar,
	AuAvatarStack,
	AuButton,
	AuCard,
	AuChip,
	AuEmptyState,
	AuProgress,
	AuProgressRing,
	AuSectionHeading,
	AuSeparator,
	AuSkeleton,
} from '../components'
import { InfoGlyph, SuccessGlyph } from '../components/icons'

const meta = {
	title: 'Components/Display',
	component: AuCard,
} satisfies Meta<typeof AuCard>

export default meta

type Story = StoryObj<typeof meta>

const page = 'grid max-w-3xl gap-8 p-8'

export const Chips: Story = {
	render: () => ({
		components: { AuChip },
		setup: () => ({ pressed: ref(true), SuccessGlyph }),
		template: `
			<div class="${page}">
				<div class="flex flex-wrap gap-2">
					<AuChip v-for="tone in ['neutral', 'accent', 'accent-2', 'success', 'warning', 'danger', 'info']" :key="tone" :tone="tone">{{ tone }}</AuChip>
				</div>
				<div class="flex flex-wrap items-center gap-2">
					<AuChip color="rgb(214 89 38)">Label colour</AuChip>
					<AuChip :icon="SuccessGlyph" tone="success">Synced</AuChip>
					<AuChip removable label="Urgent">Urgent</AuChip>
					<AuChip as="button" :pressed="pressed" @click="pressed = !pressed">Toggle</AuChip>
					<AuChip size="sm">Small</AuChip>
				</div>
			</div>
		`,
	}),
}

export const Cards: Story = {
	render: () => ({
		components: { AuButton, AuCard },
		template: `
			<div class="${page} md:grid-cols-2">
				<AuCard title="Week 32" eyebrow="Training">
					<p class="text-sm text-ink-muted">Four sessions, two of them heavy.</p>
					<template #footer><AuButton size="sm">Open</AuButton></template>
				</AuCard>
				<AuCard as="a" href="#" title="Lofoten" eyebrow="Trip" padding="lg">
					<p class="text-sm text-ink-muted">The whole card is one link.</p>
				</AuCard>
			</div>
		`,
	}),
}

export const Alerts: Story = {
	render: () => ({
		components: { AuAlert },
		setup: () => ({ visible: ref(true) }),
		template: `
			<div class="${page}">
				<AuAlert tone="info">The importer runs every night at 03:00.</AuAlert>
				<AuAlert tone="success" title="Backup finished">2,184 photos copied.</AuAlert>
				<AuAlert tone="warning">The disk is 92% full.</AuAlert>
				<AuAlert v-if="visible" tone="danger" title="Sync failed" dismissible @dismiss="visible = false">
					The server did not answer. Your changes are kept on this device.
				</AuAlert>
			</div>
		`,
	}),
}

export const EmptyAndLoading: Story = {
	name: 'Empty and loading',
	render: () => ({
		components: { AuButton, AuEmptyState, AuProgress, AuProgressRing, AuSkeleton },
		setup: () => ({ InfoGlyph }),
		template: `
			<div class="${page}">
				<AuEmptyState :icon="InfoGlyph" title="No trips yet" description="Plan one and it shows up here, with its days and costs.">
					<template #actions><AuButton variant="primary">New trip</AuButton></template>
				</AuEmptyState>
				<div class="grid gap-3" aria-busy="true">
					<AuSkeleton class="h-5 w-1/3" />
					<AuSkeleton class="w-full" />
					<AuSkeleton class="w-2/3" />
				</div>
				<div class="grid gap-3">
					<AuProgress :value="35" label="Upload" />
					<AuProgress :value="80" tone="success" label="Disk" />
					<div class="flex items-center gap-3 text-accent">
						<AuProgressRing :value="25" label="Quarter" />
						<AuProgressRing :value="66" class="size-6" label="Two thirds" />
					</div>
				</div>
			</div>
		`,
	}),
}

export const PeopleAndHeadings: Story = {
	name: 'People and headings',
	render: () => ({
		components: { AuAvatar, AuAvatarStack, AuSectionHeading, AuSeparator, AuButton },
		setup: () => ({
			people: ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Edsger Dijkstra', 'Barbara Liskov'].map((name, id) => ({ id, name })),
		}),
		template: `
			<div class="${page}">
				<div class="flex items-center gap-3">
					<AuAvatar v-for="size in ['xs', 'sm', 'md', 'lg', 'xl', '2xl']" :key="size" name="Ada Lovelace" :size="size" />
				</div>
				<AuAvatarStack :people="people" size="lg" />
				<AuSeparator />
				<AuSectionHeading title="Today" caption="Urðr" :count="4">
					<template #actions><AuButton size="sm" variant="ghost">Add</AuButton></template>
				</AuSectionHeading>
				<AuSectionHeading title="Overdue" tone="danger" :count="2" as="h3" />
			</div>
		`,
	}),
}
