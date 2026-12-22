import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, onBeforeUnmount, ref } from 'vue'

import {
	AuAlert,
	AuAvatar,
	AuAvatarStack,
	AuButton,
	AuCard,
	AuAutoComplete,
	AuDataTable,
	AuListRow,
	AuMultiSelect,
	AuMedia,
	AuActionBar,
	AuChip,
	AuDisclosure,
	AuEmptyState,
	AuProgress,
	AuProgressRing,
	AuSectionHeading,
	AuSeparator,
	AuSkeleton,
	AuSteps,
	AuMarquee,
	AuBottomNav,
	AuBreakText,
	AuCollapse,
} from '../components'
import { useRate } from '../behaviors/useRate'
import { formatBytes, formatDuration, formatRate } from '../utils/format'
import { CheckGlyph, InfoGlyph, SuccessGlyph, WarningGlyph } from '../components/icons'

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
		setup: () => ({ pressed: ref(true), SuccessGlyph, CheckGlyph, WarningGlyph }),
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
					<AuChip round>Pill</AuChip>
					<AuChip size="lg" tone="accent">Large</AuChip>
				</div>
				<div class="flex flex-wrap items-center gap-2">
					<AuChip size="sm" tone="success"><component :is="CheckGlyph" /> Icon in the label</AuChip>
					<AuChip size="sm" tone="accent-2" dot live>Running</AuChip>
					<AuChip size="sm" :icon-end="WarningGlyph">Trailing icon</AuChip>
					<AuChip tone="info"><template #leading><span class="au-metric">42</span></template>Leading slot</AuChip>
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
					<AuProgress :value="18" live size="md" label="A large video, uploading" />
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

/** A flow in steps: done steps can take the user back. Labels above (default), below or at the end. */
export const Steps: Story = {
	render: () => ({
		components: { AuSteps, AuButton },
		setup: () => {
			const steps = [
				{ value: 'files', label: 'Files' },
				{ value: 'destination', label: 'Destination' },
				{ value: 'review', label: 'Review' },
				{ value: 'organize', label: 'Organize' },
			]
			const current = ref('destination')
			const complete = ref(false)
			const move = (by: number) => {
				const index = steps.findIndex((step) => step.value === current.value) + by
				complete.value = index >= steps.length
				current.value = steps[Math.max(0, Math.min(steps.length - 1, index))]!.value
			}
			return { steps, current, complete, move }
		},
		template: `
			<div class="${page}">
				<AuSteps :steps="steps" :current="current" :complete="complete" navigable @select="(value) => { current = value; complete = false }" />
				<AuSteps :steps="steps" :current="current" :complete="complete" label-position="bottom" />
				<AuSteps :steps="steps" :current="current" :complete="complete" label-position="end" />
				<div class="flex gap-2">
					<AuButton @click="move(-1)">Back</AuButton>
					<AuButton variant="primary" @click="move(1)">Next</AuButton>
				</div>
			</div>
		`,
	}),
}

/** Summary rows that open onto their details, in every tone. */
export const Disclosures: Story = {
	render: () => ({
		components: { AuDisclosure },
		setup: () => ({ WarningGlyph }),
		template: `
			<div class="${page}">
				<AuDisclosure tone="danger" :icon="WarningGlyph" title="3 files without a rule go to _unknown/">
					<ul class="au-metric text-xs"><li>notes.txt</li><li>scan.pdf</li><li>IMG_0001.heic</li></ul>
				</AuDisclosure>
				<AuDisclosure tone="warning" :icon="WarningGlyph" title="2 names already taken: they will be renamed" />
				<AuDisclosure :count="34">
					<template #summary><span class="au-metric">photo/</span></template>
					<p class="text-sm text-ink-muted">IMG_2001.jpg … IMG_2034.jpg</p>
				</AuDisclosure>
			</div>
		`,
	}),
}

/** The actions of a long screen, stuck to the bottom while the content scrolls. */
export const ActionBar: Story = {
	render: () => ({
		components: { AuActionBar, AuButton },
		template: `
			<div class="h-96 overflow-y-auto">
				<div class="${page}">
					<p v-for="n in 30" :key="n" class="text-sm text-ink-muted">Row {{ n }}</p>
				</div>
				<AuActionBar>
					<template #start><AuButton>Back</AuButton></template>
					<template #status>
						<p class="truncate sm:text-center">Waiting for 3 uploads to finish</p>
					</template>
					<AuButton variant="primary" disabled>Preview</AuButton>
				</AuActionBar>
			</div>
		`,
	}),
}

/** A line that never truncates: when it does not fit, it scrolls past in a loop. */
export const Marquee: Story = {
	render: () => ({
		components: { AuMarquee },
		template: `
			<div class="${page} max-w-xs">
				<AuMarquee class="au-metric text-sm" text="/photo/2026/" />
				<AuMarquee class="au-metric text-sm" text="/photo/2026/12 - Christmas at the cabin in the north/drone/raw" />
			</div>
		`,
	}),
}

/** A phone's main sections. The pill travels to the section chosen; badges sit on the icon. */
export const BottomNav: Story = {
	render: () => ({
		components: { AuBottomNav },
		setup: () => {
			const active = ref('organize')
			const items = [
				{ value: 'organize', label: 'Organize', icon: CheckGlyph, badge: true, badgeLabel: 'uploads in progress' },
				{ value: 'history', label: 'History', icon: InfoGlyph, badge: 3 },
				{ value: 'settings', label: 'Settings', icon: WarningGlyph },
			]
			return { active, items }
		},
		template: `
			<div class="relative h-48 overflow-hidden rounded-card border border-line bg-canvas">
				<AuBottomNav :items="items" :active="active" :fixed="false" :dock="false" class="absolute inset-x-0 bottom-0" @select="(value) => (active = value)" />
			</div>
		`,
	}),
}

/** A whole card that opens: the trigger is the app's own, the panel unfolds. */
export const Collapse: Story = {
	render: () => ({
		components: { AuCollapse, AuButton },
		setup: () => ({ open: ref(false) }),
		template: `
			<div class="${page}">
				<article class="overflow-hidden rounded-card border border-line bg-surface">
					<button type="button" class="au-press block w-full p-4 text-start" :aria-expanded="open" aria-controls="collapse-demo" @click="open = !open">
						Trip to the north · 42 files
					</button>
					<AuCollapse id="collapse-demo" :open="open" class="border-t border-line p-4">
						<p class="text-sm text-ink-muted">Every file of the job, its destination and what happened to it.</p>
					</AuCollapse>
				</article>
			</div>
		`,
	}),
}

/** A file name shown whole in a narrow column: it breaks after its separators first. */
export const BreakText: Story = {
	render: () => ({
		components: { AuBreakText },
		template: `
			<div class="${page} max-w-40">
				<AuBreakText class="au-metric text-sm" text="PXL_20261210_183245123.NIGHT.RAW-01.COVER.jpg" />
			</div>
		`,
	}),
}

/**
 * A transfer that shows it is alive: the bar's light sweeps along what is done, the pace and
 * the time left come from `useRate` and read through the formatters.
 */
export const Transfer: Story = {
	render: () => ({
		components: { AuProgress },
		setup: () => {
			const total = 1_600_000_000
			const sent = ref(240_000_000)
			const timer = setInterval(() => {
				sent.value = sent.value >= total ? 0 : sent.value + 6_000_000 + Math.random() * 4_000_000
			}, 400)
			onBeforeUnmount(() => clearInterval(timer))
			const { rate, remaining } = useRate(sent, { total })
			const line = computed(() =>
				[
					`${formatBytes(sent.value, 'en')} of ${formatBytes(total, 'en')}`,
					rate.value > 0 ? formatRate(rate.value, 'en') : undefined,
					remaining.value === undefined ? undefined : `~${formatDuration(remaining.value, 'en', { estimate: true })} left`,
				]
					.filter(Boolean)
					.join(' · '),
			)
			return { sent, total, line }
		},
		template: `
			<div class="${page} max-w-md">
				<AuProgress :value="sent" :max="total" live size="md" label="VID_0042.mp4" />
				<p class="au-metric text-xs text-ink-muted">{{ line }}</p>
			</div>
		`,
	}),
}


export const ListRows: StoryObj = {
	render: () => ({
		components: { AuListRow, AuMedia },
		template: `
			<div class="grid max-w-sm gap-2">
				<AuListRow label="Routines" sublabel="3 saved" chevron>
					<template #leading><AuMedia class="size-10 rounded-ctl" /></template>
				</AuListRow>
				<AuListRow label="Settings" chevron />
			</div>
		`,
	}),
}

export const Collections: StoryObj = {
	render: () => ({
		components: { AuMultiSelect, AuAutoComplete, AuDataTable },
		setup: () => {
			const people = ref(['a'])
			const text = ref('')
			const suggestions = ref<{ name: string }[]>([])
			const search = (query: string) => (suggestions.value = ['Bodø', 'Bergen', 'Berlin'].filter((n) => n.toLowerCase().includes(query.toLowerCase())).map((name) => ({ name })))
			const rows = [{ id: 1, name: 'Flights', total: '420' }, { id: 2, name: 'Food', total: '180' }]
			const columns = [{ key: 'name', header: 'Category' }, { key: 'total', header: 'Total', align: 'end' as const }]
			return { people, text, suggestions, search, rows, columns }
		},
		template: `
			<div class="grid max-w-md gap-4">
				<AuMultiSelect v-model="people" label="People" display="chips" :items="[{ value: 'a', label: 'Ana' }, { value: 'b', label: 'Beto' }]" />
				<AuAutoComplete v-model="text" aria-label="City" dropdown :suggestions="suggestions" :item-label="(c) => c.name" @search="search" />
				<AuDataTable :rows="rows" :columns="columns" :row-key="(r) => r.id" />
			</div>
		`,
	}),
}
