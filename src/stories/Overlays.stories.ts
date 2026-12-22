import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { onMounted, ref } from 'vue'

import {
	AuButton,
	AuConfirmHost,
	AuDialog,
	AuDrawer,
	AuField,
	AuIconButton,
	AuInput,
	AuListbox,
	AuMenu,
	AuPopover,
	AuSelect,
	AuSwitch,
	AuTabs,
	AuToaster,
	AuTooltip,
	confirm,
	toast,
	type AuMenuEntry,
} from '../components'
import { CheckGlyph, CloseGlyph, InfoGlyph, PlusGlyph, SearchGlyph } from '../components/icons'

const meta = {
	title: 'Components/Overlays',
	component: AuDialog,
	args: { title: 'Rename trip', open: false },
	argTypes: { open: { control: 'boolean' } },
} satisfies Meta<typeof AuDialog>

export default meta

type Story = StoryObj<typeof meta>

const page = 'grid max-w-3xl gap-6 p-8'

/** Centred from md up, a sheet with a grabber below. Resize the viewport to see both. */
export const Dialog: Story = {
	render: (args) => ({
		components: { AuButton, AuDialog, AuField, AuInput },
		setup: () => ({ open: ref(args.open), name: ref('Lofoten in winter') }),
		template: `
			<div class="${page}">
				<AuDialog v-model:open="open" title="Rename trip" description="The new name shows on every card and in the share link.">
					<template #trigger><AuButton class="w-fit">Rename…</AuButton></template>
					<AuField label="Name"><AuInput v-model="name" data-autofocus /></AuField>
					<template #footer="{ close }">
						<AuButton variant="ghost" @click="close">Cancel</AuButton>
						<AuButton variant="primary" @click="close">Save</AuButton>
					</template>
				</AuDialog>
			</div>
		`,
	}),
}

export const Sheet: Story = {
	render: (args) => ({
		components: { AuButton, AuDialog, AuSwitch },
		setup: () => ({ open: ref(args.open), photos: ref(true), videos: ref(false) }),
		template: `
			<div class="${page}">
				<AuDialog v-model:open="open" title="Filters" presentation="sheet">
					<template #trigger><AuButton class="w-fit">Filters</AuButton></template>
					<div class="grid gap-3">
						<AuSwitch v-model="photos">Photos</AuSwitch>
						<AuSwitch v-model="videos">Videos</AuSwitch>
					</div>
				</AuDialog>
			</div>
		`,
	}),
}

export const Drawer: Story = {
	render: (args) => ({
		components: { AuButton, AuDrawer },
		setup: () => ({ open: ref(args.open) }),
		template: `
			<div class="${page}">
				<AuDrawer v-model:open="open" title="Navigation">
					<template #trigger><AuButton class="w-fit">Menu</AuButton></template>
					<template #default="{ close }">
						<nav class="grid gap-1 p-3">
							<p class="px-3 pt-2 pb-3 font-display text-lg text-ink-strong">Norna</p>
							<a v-for="item in ['Today', 'Upcoming', 'Projects', 'Settings']" :key="item" href="#" class="rounded-ctl px-3 py-2 text-ink hover:bg-surface-sunken" @click.prevent="close">{{ item }}</a>
						</nav>
					</template>
				</AuDrawer>
			</div>
		`,
	}),
}

export const Popover: Story = {
	render: (args) => ({
		components: { AuButton, AuField, AuInput, AuPopover },
		setup: () => ({ open: ref(args.open), from: ref('2027-02-10') }),
		template: `
			<div class="${page}">
				<AuPopover v-model:open="open" label="Dates">
					<template #trigger><AuButton class="w-fit">Dates</AuButton></template>
					<template #default="{ close }">
						<div class="grid gap-3 p-4">
							<AuField label="From"><AuInput v-model="from" /></AuField>
							<AuButton variant="primary" size="sm" @click="close">Apply</AuButton>
						</div>
					</template>
				</AuPopover>
			</div>
		`,
	}),
}

/** A dropdown with a fine pointer; an action sheet on touch screens. */
export const Menu: Story = {
	render: (args) => ({
		components: { AuIconButton, AuMenu },
		setup: () => {
			const theme = ref('system')
			const items = (): AuMenuEntry[] => [
				{ type: 'label', label: 'Trip' },
				{ label: 'Rename', icon: InfoGlyph, shortcut: 'R', onSelect: () => {} },
				{ label: 'Duplicate', icon: PlusGlyph, onSelect: () => {} },
				{ label: 'Archive', disabled: true, onSelect: () => {} },
				{ type: 'separator' },
				...['light', 'dark', 'system'].map((value) => ({
					label: value[0]!.toUpperCase() + value.slice(1),
					checked: theme.value === value,
					onSelect: () => (theme.value = value),
				})),
				{ type: 'separator' },
				{ label: 'Delete', icon: CloseGlyph, tone: 'danger', onSelect: () => {} },
			]
			return { open: ref(args.open), items, CheckGlyph }
		},
		template: `
			<div class="${page} justify-items-start">
				<AuMenu v-model:open="open" :items="items()" title="Trip actions" align="start">
					<template #trigger><AuIconButton :icon="CheckGlyph" label="Trip actions" variant="secondary" /></template>
				</AuMenu>
			</div>
		`,
	}),
}

export const Tooltip: Story = {
	render: () => ({
		components: { AuIconButton, AuTooltip },
		setup: () => ({ CheckGlyph, CloseGlyph, SearchGlyph }),
		template: `
			<div class="${page} justify-items-start">
				<div class="flex gap-2">
					<AuTooltip content="Mark done" shortcut="D"><AuIconButton :icon="CheckGlyph" label="Mark done" /></AuTooltip>
					<AuTooltip content="Search" shortcut="Mod+K"><AuIconButton :icon="SearchGlyph" label="Search" /></AuTooltip>
					<AuTooltip content="Delete" side="bottom"><AuIconButton :icon="CloseGlyph" label="Delete" tone="danger" /></AuTooltip>
				</div>
				<p class="text-sm text-ink-muted">Hover or focus a button. Touch screens skip tooltips.</p>
			</div>
		`,
	}),
}

/** `toast()` and `confirm()` render in hosts mounted once in the app's root. */
export const ToastsAndConfirm: Story = {
	name: 'Toasts and confirm',
	render: (args) => ({
		components: { AuButton, AuConfirmHost, AuToaster },
		setup: () => {
			const answer = ref('')
			async function remove() {
				const yes = await confirm({
					title: 'Delete this trip?',
					description: 'Its days, costs and photos go too. This cannot be undone.',
					confirmLabel: 'Delete trip',
					tone: 'danger',
				})
				answer.value = yes ? 'Deleted' : 'Kept'
			}
			onMounted(() => {
				toast.success('Backup finished', { description: '2,184 photos copied.', duration: Infinity })
				toast('Trip archived', { action: { label: 'Undo', onClick: () => {} }, duration: Infinity })
				toast.danger('Sync failed', { description: 'Your changes are kept on this device.', duration: Infinity })
				if (args.open) void remove()
			})
			return {
				answer,
				remove,
				saved: () => toast.success('Saved'),
				failed: () => toast.danger('Could not reach the server'),
			}
		},
		template: `
			<div class="${page} justify-items-start">
				<div class="flex flex-wrap gap-2">
					<AuButton @click="saved">Save</AuButton>
					<AuButton @click="failed">Fail</AuButton>
					<AuButton tone="danger" @click="remove">Delete trip…</AuButton>
				</div>
				<p class="text-sm text-ink-muted" aria-live="polite">{{ answer }}</p>
				<AuToaster />
				<AuConfirmHost />
			</div>
		`,
	}),
}

export const Select: Story = {
	render: (args) => ({
		components: { AuField, AuSelect },
		setup: () => ({
			open: ref(args.open),
			range: ref('week'),
			country: ref<string>(),
			ranges: [
				{ value: 'day', label: 'Day' },
				{ value: 'week', label: 'Week' },
				{ value: 'month', label: 'Month' },
				{ value: 'year', label: 'Year', disabled: true },
			],
			countries: ['Denmark', 'Faroe Islands', 'Finland', 'Iceland', 'Norway', 'Sweden'].map((label) => ({ value: label, label })),
		}),
		template: `
			<div class="grid max-w-sm gap-6 p-8">
				<AuField label="Range" hint="Applies to every chart."><AuSelect v-model="range" :items="ranges" /></AuField>
				<AuField label="Country"><AuSelect v-model="country" :items="countries" searchable placeholder="Pick a country" /></AuField>
			</div>
		`,
	}),
}

/** The body of every picker: search, keyboard, several values, creating a missing one. */
export const Listbox: Story = {
	render: () => ({
		components: { AuListbox },
		setup: () => {
			const labels = ref(['Ferry', 'Hiking', 'Museum', 'Northern lights', 'Sauna'])
			return {
				labels,
				picked: ref(['Hiking']),
				create: (query: string) => labels.value.push(query),
			}
		},
		template: `
			<div class="${page}">
				<div class="w-72 rounded-card border border-line bg-surface-raised shadow-raised">
					<AuListbox v-model="picked" :items="labels" :item-key="(label) => label" :item-label="(label) => label" label="Labels" multiple creatable @create="create" />
				</div>
			</div>
		`,
	}),
}

export const Tabs: Story = {
	render: () => ({
		components: { AuTabs },
		setup: () => ({
			tab: ref('plan'),
			tabs: [
				{ value: 'plan', label: 'Plan' },
				{ value: 'costs', label: 'Costs', count: 12 },
				{ value: 'photos', label: 'Photos', count: 184 },
				{ value: 'notes', label: 'Notes', disabled: true },
			],
		}),
		template: `
			<div class="${page}">
				<AuTabs v-model="tab" :tabs="tabs" label="Trip">
					<template #default="{ value }">
						<p class="text-sm text-ink-muted">The {{ value }} of the trip go here.</p>
					</template>
				</AuTabs>
			</div>
		`,
	}),
}

/** A page's top-level switch: centred, uppercase, the count as text. */
export const TabsCentred: Story = {
	render: () => ({
		components: { AuTabs },
		setup: () => ({
			tab: ref('services'),
			tabs: [
				{ value: 'services', label: 'Services', count: '10/14' },
				{ value: 'bookmarks', label: 'Bookmarks' },
			],
		}),
		template: `
			<div class="${page}">
				<AuTabs v-model="tab" :tabs="tabs" label="Dashboard" align="center" variant="caps" />
			</div>
		`,
	}),
}
