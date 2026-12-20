import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { onBeforeUnmount, ref } from 'vue'

import { AuListRow, AuLogView, AuPullToRefresh, AuRelativeTime, AuStatusDot, type AuLogLine } from '../components'
import { CheckGlyph, CloseGlyph } from '../components/icons'

const meta = {
	title: 'Components/Mobile',
	component: AuListRow,
} satisfies Meta<typeof AuListRow>

export default meta


const page = 'grid max-w-sm gap-4 p-8'

/** Swipe right to mark read, left to archive (touch); Tab reaches the same two buttons. */
export const SwipeActions: StoryObj = {
	render: () => ({
		components: { AuListRow, AuStatusDot },
		setup: () => {
			const rows = ref([
				{ id: 1, title: 'berserk 0.44.0 deployed', unread: true },
				{ id: 2, title: 'jotun is offline', unread: true },
				{ id: 3, title: 'Nightly backup finished', unread: false },
			])
			const read = (id: number) => rows.value.forEach((row) => row.id === id && (row.unread = false))
			const archive = (id: number) => (rows.value = rows.value.filter((row) => row.id !== id))
			return { rows, read, archive, CheckGlyph, CloseGlyph }
		},
		template: `
			<div class="${page}">
				<AuListRow
					v-for="row in rows"
					:key="row.id"
					:label="row.title"
					sublabel="k3s-1 · 2 min"
					:leading-action="{ label: 'Mark read', icon: CheckGlyph, tone: 'accent', onAction: () => read(row.id) }"
					:trailing-action="{ label: 'Archive', icon: CloseGlyph, tone: 'danger', onAction: () => archive(row.id) }"
				>
					<template #leading><AuStatusDot :label="row.unread ? 'Unread' : 'Read'" :tone="row.unread ? 'accent' : 'neutral'" /></template>
				</AuListRow>
			</div>
		`,
	}),
}

/** Pull down from the top of the list on a touch screen. */
export const PullToRefresh: StoryObj = {
	render: () => ({
		components: { AuPullToRefresh, AuListRow },
		setup: () => {
			const count = ref(8)
			const refresh = () => new Promise<void>((resolve) => setTimeout(() => {
				count.value += 1
				resolve()
			}, 1200))
			return { count, refresh }
		},
		template: `
			<div class="p-8">
				<AuPullToRefresh class="h-96 max-w-sm rounded-card border border-line" @refresh="refresh">
					<div class="grid gap-2 p-2">
						<AuListRow v-for="n in count" :key="n" :label="'Row ' + n" />
					</div>
				</AuPullToRefresh>
			</div>
		`,
	}),
}

export const StatusDots: StoryObj = {
	render: () => ({
		components: { AuStatusDot },
		template: `
			<div class="${page}">
				<div v-for="tone in ['success', 'warning', 'danger', 'info', 'neutral']" :key="tone" class="flex items-center gap-2 text-sm text-ink">
					<AuStatusDot :tone="tone" :label="tone" :live="tone === 'warning'" /> {{ tone }}
				</div>
			</div>
		`,
	}),
}

export const RelativeTimes: StoryObj = {
	render: () => ({
		components: { AuRelativeTime },
		setup: () => ({ moments: [Date.now() - 20_000, Date.now() - 5 * 60_000, Date.now() - 3 * 3_600_000, Date.now() - 86_400_000, Date.now() - 40 * 86_400_000] }),
		template: `<ul class="${page} text-sm text-ink"><li v-for="m in moments" :key="m"><AuRelativeTime :value="m" /></li></ul>`,
	}),
}

/** New lines arrive every half second; scroll up to stop following the tail. */
export const LogView: StoryObj = {
	render: () => ({
		components: { AuLogView },
		setup: () => {
			const lines = ref<AuLogLine[]>([{ text: '\u001B[32mready\u001B[0m listening on :8000', ts: Date.now() }])
			const timer = setInterval(() => lines.value.push({ text: `GET /api/v1/nodes 200 ${Math.round(Math.random() * 40)}ms`, ts: Date.now() }), 500)
			onBeforeUnmount(() => clearInterval(timer))
			return { lines, wrap: ref(false) }
		},
		template: '<div class="p-8"><AuLogView v-model:wrap="wrap" class="h-80 max-w-2xl" label="Container logs" :lines="lines" :max="200" /></div>',
	}),
}
