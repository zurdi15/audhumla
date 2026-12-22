import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, ref } from 'vue'

import {
	AuAccountMenu,
	AuAppShell,
	AuBottomNav,
	AuButton,
	AuCommandPalette,
	AuIconButton,
	AuNavItem,
	AuNavSection,
	AuPageHeader,
	AuSidebar,
	AuTopNav,
	type AuCommandGroup,
} from '../components'
import { CalendarGlyph, ChevronsUpDownGlyph, ClockGlyph, CopyGlyph, InfoGlyph, PlusGlyph, SearchGlyph, SuccessGlyph } from '../components/icons'

const meta = {
	title: 'Components/Shell',
	component: AuAppShell,
	parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AuAppShell>

export default meta

const PROJECTS = [
	{ id: 'house', name: 'House', color: '#d65926', count: 4 },
	{ id: 'garden', name: 'Garden', color: '#2f8f5b', count: 12 },
	{ id: 'homelab', name: 'Homelab', color: '#3b82c4', count: 0 },
]

/** The whole frame: resize it to see the sidebar turn into a drawer and the bottom nav come in. */
export const AppShell: StoryObj = {
	render: () => ({
		components: { AuAppShell, AuSidebar, AuNavItem, AuNavSection, AuPageHeader, AuBottomNav, AuCommandPalette, AuButton, AuIconButton },
		setup: () => {
			const page = ref('today')
			const collapsed = ref(false)
			const drawer = ref(false)
			const palette = ref(false)
			const go = (value: string) => () => {
				page.value = value
				drawer.value = false
			}
			const title = computed(() => PROJECTS.find((p) => p.id === page.value)?.name ?? { today: 'Today', upcoming: 'Upcoming' }[page.value] ?? 'Today')
			const groups = computed<AuCommandGroup[]>(() => [
				{ key: 'projects', label: 'Projects', commands: PROJECTS.map((p) => ({ key: p.id, label: p.name, color: p.color, hint: `${p.count} tasks`, onSelect: go(p.id) })) },
				{
					key: 'go',
					label: 'Go to',
					commands: [
						{ key: 'today', label: 'Today', icon: SuccessGlyph, shortcut: 'KeyG KeyO', onSelect: go('today') },
						{ key: 'upcoming', label: 'Upcoming', icon: CalendarGlyph, keywords: 'calendar week', onSelect: go('upcoming') },
					],
				},
			])
			const items = computed(() => [
				{ value: 'today', label: 'Today', icon: SuccessGlyph },
				{ value: 'upcoming', label: 'Upcoming', icon: CalendarGlyph },
				{ value: 'new', label: 'New task', icon: PlusGlyph, primary: true },
				{ value: 'inbox', label: 'Inbox', icon: InfoGlyph, badge: 3, badgeLabel: 'unread' },
				{ value: 'more', label: 'More', icon: ChevronsUpDownGlyph, menu: PROJECTS.map((p) => ({ label: p.name, onSelect: go(p.id) })) },
			])
			return { page, collapsed, drawer, palette, go, title, groups, items, PROJECTS, SuccessGlyph, CalendarGlyph, InfoGlyph, PlusGlyph, SearchGlyph, CopyGlyph, ChevronsUpDownGlyph }
		},
		template: `
			<AuAppShell v-model:drawer="drawer">
				<template #sidebar="{ inDrawer }">
					<AuSidebar :collapsed="collapsed" :embedded="inDrawer">
						<template #header="{ collapsed: rail }">
							<span v-if="!rail" class="flex-1 px-1 font-display text-lg">Audhumla</span>
							<AuIconButton v-if="!inDrawer" size="sm" :icon="ChevronsUpDownGlyph" :label="rail ? 'Expand' : 'Collapse'" @click="collapsed = !collapsed" />
						</template>
						<template #top>
							<AuNavItem as="button" label="Search" :icon="SearchGlyph" @click="palette = true" />
							<AuNavItem as="button" label="Today" :icon="SuccessGlyph" :active="page === 'today'" @click="go('today')()" />
							<AuNavItem as="button" label="Upcoming" :icon="CalendarGlyph" :active="page === 'upcoming'" @click="go('upcoming')()" />
							<AuNavItem as="button" label="Notifications" :icon="InfoGlyph" :badge="3" />
						</template>
						<AuNavSection v-if="!collapsed || inDrawer" title="Projects">
							<template #action><AuIconButton size="sm" class="size-5" :icon="PlusGlyph" label="New project" /></template>
							<li v-for="p in PROJECTS" :key="p.id">
								<AuNavItem as="button" :label="p.name" :color="p.color" :count="p.count" :active="page === p.id" @click="go(p.id)()" />
							</li>
						</AuNavSection>
						<template #footer><AuNavItem as="button" label="Settings" :icon="CopyGlyph" /></template>
					</AuSidebar>
				</template>
				<AuPageHeader :title="title" caption="Audhumla" large>
					<template #leading><AuIconButton class="lg:hidden" :icon="ChevronsUpDownGlyph" label="Open the navigation" @click="drawer = true" /></template>
					<template #actions><AuButton variant="primary" size="sm" :icon="PlusGlyph" collapse-label>New task</AuButton></template>
				</AuPageHeader>
				<div class="grid gap-3 p-4 md:p-6"><div v-for="n in 14" :key="n" class="h-16 rounded-card border border-line bg-surface" /></div>
				<template #nav><AuBottomNav class="md:hidden" :items="items" :active="page" @select="(value) => value !== 'new' && go(value)()" /></template>
			</AuAppShell>
			<AuCommandPalette v-model:open="palette" title="Command palette" placeholder="Search or jump to…" :groups="groups" />
		`,
	}),
}

/** Who is signed in, in the corner of a header. */
export const AccountMenu: StoryObj = {
	render: () => ({
		components: { AuAccountMenu },
		setup: () => ({ items: [{ label: 'Settings', icon: ClockGlyph }, { type: 'separator' as const }, { label: 'Sign out', tone: 'danger' as const }] }),
		template: `
			<div class="flex justify-end gap-4 p-8">
				<AuAccountMenu name="Ana Prueba" detail="ana@example.com" :items="items" />
				<AuAccountMenu name="Bruno" color="oklch(0.58 0.16 242)" :items="items" />
			</div>
		`,
	}),
}

/** The sections in a header, with each indicator. */
export const TopNavs: StoryObj = {
	render: () => ({
		components: { AuTopNav },
		setup: () => {
			const active = ref('today')
			const items = [
				{ value: 'today', label: 'Today', icon: SuccessGlyph },
				{ value: 'upcoming', label: 'Upcoming', icon: CalendarGlyph, badge: 2, badgeLabel: 'new' },
				{ value: 'history', label: 'History', icon: ClockGlyph },
				{ value: 'more', label: 'More', icon: ChevronsUpDownGlyph, menu: [{ label: 'Settings', onSelect: () => (active.value = 'more') }] },
			]
			return { active, items }
		},
		template: `
			<div class="grid gap-10 p-8">
				<AuTopNav label="Dash" :items="items" :active="active" @select="(value) => (active = value)" />
				<div class="border-b border-line"><AuTopNav label="Line" indicator="line" :items="items" :active="active" @select="(value) => (active = value)" /></div>
				<AuTopNav label="Pill" indicator="pill" :items="items" :active="active" @select="(value) => (active = value)" />
				<AuTopNav label="Icons" indicator="pill" :labels="false" :items="items" :active="active" @select="(value) => (active = value)" />
			</div>
		`,
	}),
}

/** The bar as a card over the edge, with and without its labels. */
export const FloatingBottomNavs: StoryObj = {
	render: () => ({
		components: { AuBottomNav },
		setup: () => {
			const active = ref('today')
			const items = [
				{ value: 'today', label: 'Today', icon: SuccessGlyph },
				{ value: 'upcoming', label: 'Upcoming', icon: CalendarGlyph },
				{ value: 'history', label: 'History', icon: ClockGlyph, badge: 2, badgeLabel: 'new' },
				{ value: 'more', label: 'More', icon: ChevronsUpDownGlyph, menu: [{ label: 'Settings', onSelect: () => (active.value = 'more') }] },
			]
			return { active, items }
		},
		template: `
			<div class="grid max-w-md gap-8 p-8">
				<AuBottomNav floating :fixed="false" :dock="false" label="With labels" :items="items" :active="active" @select="(value) => (active = value)" />
				<AuBottomNav floating :labels="false" :fixed="false" :dock="false" label="Icons" :items="items" :active="active" @select="(value) => (active = value)" />
			</div>
		`,
	}),
}
