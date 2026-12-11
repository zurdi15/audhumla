<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import { ChevronLeftGlyph, ChevronRightGlyph } from '../icons'

interface Cell {
	date: Date
	key: number
	inMonth: boolean
	disabled: boolean
}

/**
 * A month grid to pick one day. The model is a `Date`: picking keeps the time of day it already
 * has, and picking the chosen day again keeps it (clearing is an explicit action of the picker).
 * Arrow keys move by day and week, Home and End to the week's edges, Page Up and Down by month.
 */
const props = withDefaults(
	defineProps<{
		/** 0 = Sunday … 6 = Saturday. */
		weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
		/** The first day that can be picked. */
		minValue?: Date
		/** A span drawn as selected, for pickers that choose two days: both ends solid, the days between tinted. */
		range?: { start: Date | null; end: Date | null }
		/** Spans shaded for context (the dates of a trip) without being selected. */
		bands?: { start: Date; end: Date }[]
		/** BCP 47 tag for month and weekday names; the library's language by default. */
		locale?: string
		class?: HTMLAttributes['class']
	}>(),
	{ weekStartsOn: 1, minValue: undefined, range: undefined, bands: () => [], locale: undefined, class: undefined },
)

const model = defineModel<Date | null>({ default: null })

const messages = useAudhumlaMessages()
const grid = useTemplateRef<HTMLElement>('grid')

const keyOf = (date: Date) => date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
const day = (year: number, month: number, date: number) => new Date(year, month, date)

const today = day(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())
function startingDay(): Date {
	const chosen = model.value ?? today
	return day(chosen.getFullYear(), chosen.getMonth(), chosen.getDate())
}

const view = ref({ year: startingDay().getFullYear(), month: startingDay().getMonth() })
const focused = ref<Date>(startingDay())

const tag = computed(() => props.locale ?? messages.value.locale)
const heading = computed(() =>
	new Intl.DateTimeFormat(tag.value, { month: 'long', year: 'numeric' }).format(day(view.value.year, view.value.month, 1)),
)
const weekdays = computed(() =>
	Array.from({ length: 7 }, (_, offset) => {
		const weekday = (props.weekStartsOn + offset) % 7
		const sample = day(2023, 0, 1 + weekday)
		return {
			short: new Intl.DateTimeFormat(tag.value, { weekday: 'narrow' }).format(sample),
			long: new Intl.DateTimeFormat(tag.value, { weekday: 'long' }).format(sample),
		}
	}),
)

const minKey = computed(() => (props.minValue ? keyOf(props.minValue) : -Infinity))

const weeks = computed<Cell[][]>(() => {
	const { year, month } = view.value
	const first = day(year, month, 1)
	const lead = (first.getDay() - props.weekStartsOn + 7) % 7
	return Array.from({ length: 6 }, (_, row) =>
		Array.from({ length: 7 }, (_, column) => {
			const date = day(year, month, 1 - lead + row * 7 + column)
			return { date, key: keyOf(date), inMonth: date.getMonth() === month, disabled: keyOf(date) < minKey.value }
		}),
	)
})

const selectedKey = computed(() => (model.value ? keyOf(model.value) : null))
const rangeStart = computed(() => (props.range?.start ? keyOf(props.range.start) : null))
const rangeEnd = computed(() => (props.range?.end ? keyOf(props.range.end) : null))
const bandKeys = computed(() => props.bands.map((band) => [keyOf(band.start), keyOf(band.end)] as const))

function inSpan(key: number, start: number | null, end: number | null) {
	return start !== null && end !== null && key > Math.min(start, end) && key < Math.max(start, end)
}
const isEdge = (key: number) => key === selectedKey.value || key === rangeStart.value || key === rangeEnd.value
const todayKey = keyOf(today)

const tabKey = computed(() => {
	const cells = weeks.value.flat()
	const inView = (key: number | null) => key !== null && cells.some((cell) => cell.key === key && cell.inMonth)
	if (inView(keyOf(focused.value))) return keyOf(focused.value)
	if (inView(selectedKey.value)) return selectedKey.value
	if (inView(todayKey)) return todayKey
	return keyOf(day(view.value.year, view.value.month, 1))
})

const previousDisabled = computed(() => keyOf(day(view.value.year, view.value.month, 0)) < minKey.value)

function showMonth(offset: number) {
	const next = day(view.value.year, view.value.month + offset, 1)
	view.value = { year: next.getFullYear(), month: next.getMonth() }
}

function pick(cell: Cell) {
	if (cell.disabled) return
	const next = model.value ? new Date(model.value) : new Date(cell.date.getFullYear(), 0, 1)
	next.setFullYear(cell.date.getFullYear(), cell.date.getMonth(), cell.date.getDate())
	model.value = next
	focused.value = cell.date
	if (!cell.inMonth) view.value = { year: cell.date.getFullYear(), month: cell.date.getMonth() }
}

async function moveTo(date: Date) {
	const floor = props.minValue ? day(props.minValue.getFullYear(), props.minValue.getMonth(), props.minValue.getDate()) : null
	const target = floor && date < floor ? floor : date
	focused.value = target
	view.value = { year: target.getFullYear(), month: target.getMonth() }
	await nextTick()
	grid.value?.querySelector<HTMLElement>(`[data-day="${keyOf(target)}"]`)?.focus()
}

function onKeydown(event: KeyboardEvent, cell: Cell) {
	const { date } = cell
	const step = (days: number) => day(date.getFullYear(), date.getMonth(), date.getDate() + days)
	const month = (months: number) => {
		const target = day(date.getFullYear(), date.getMonth() + months, 1)
		const last = day(target.getFullYear(), target.getMonth() + 1, 0).getDate()
		return day(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), last))
	}
	const column = (date.getDay() - props.weekStartsOn + 7) % 7
	const targets: Record<string, Date> = {
		ArrowLeft: step(-1),
		ArrowRight: step(1),
		ArrowUp: step(-7),
		ArrowDown: step(7),
		Home: step(-column),
		End: step(6 - column),
		PageUp: month(event.shiftKey ? -12 : -1),
		PageDown: month(event.shiftKey ? 12 : 1),
	}
	const target = targets[event.key]
	if (!target) return
	event.preventDefault()
	void moveTo(target)
}

const full = (date: Date) => new Intl.DateTimeFormat(tag.value, { dateStyle: 'full' }).format(date)

const NAV =
	'grid size-8 cursor-pointer place-items-center rounded-ctl text-ink-muted hover:bg-surface-sunken hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:size-10'
</script>

<template>
	<div :class="cn('w-full select-none', props.class)">
		<div class="flex items-center gap-1 pb-2">
			<h2
				class="flex-1 ps-1 text-sm font-semibold first-letter:uppercase"
				aria-live="polite"
			>
				{{ heading }}
			</h2>
			<button
				type="button"
				:class="NAV"
				:aria-label="messages.previousMonth"
				:disabled="previousDisabled"
				@click="showMonth(-1)"
			>
				<AuIcon :icon="ChevronLeftGlyph" />
			</button>
			<button
				type="button"
				:class="NAV"
				:aria-label="messages.nextMonth"
				@click="showMonth(1)"
			>
				<AuIcon :icon="ChevronRightGlyph" />
			</button>
		</div>
		<div
			ref="grid"
			role="grid"
			:aria-label="heading"
			class="w-full"
		>
			<div
				role="row"
				class="grid grid-cols-7"
			>
				<span
					v-for="weekday in weekdays"
					:key="weekday.long"
					role="columnheader"
					:aria-label="weekday.long"
					class="py-1 text-center au-caption"
				>{{ weekday.short }}</span>
			</div>
			<div
				v-for="(week, row) in weeks"
				:key="row"
				role="row"
				class="grid grid-cols-7"
			>
				<div
					v-for="cell in week"
					:key="cell.key"
					role="gridcell"
					:aria-selected="isEdge(cell.key) || inSpan(cell.key, rangeStart, rangeEnd)"
					class="grid place-items-center p-px"
				>
					<button
						type="button"
						:data-day="cell.key"
						:tabindex="cell.key === tabKey ? 0 : -1"
						:disabled="cell.disabled"
						:aria-label="full(cell.date)"
						:aria-current="cell.key === todayKey ? 'date' : undefined"
						:class="cn(
							'grid size-8 cursor-pointer place-items-center rounded-ctl font-mono text-xs text-ink tabular-nums transition-colors duration-fast',
							'hover:bg-surface-sunken disabled:pointer-events-none disabled:opacity-40 pointer-coarse:size-10 pointer-coarse:text-sm',
							!cell.inMonth && 'text-ink-faint',
							cell.key === todayKey && 'font-semibold text-accent',
							bandKeys.some(([start, end]) => cell.key >= start && cell.key <= end) && 'bg-surface-sunken',
							inSpan(cell.key, rangeStart, rangeEnd) && 'rounded-none bg-accent-subtle',
							isEdge(cell.key) && 'bg-accent text-on-accent hover:bg-accent-hover',
						)"
						@click="pick(cell)"
						@keydown="onKeydown($event, cell)"
					>
						{{ cell.date.getDate() }}
					</button>
				</div>
			</div>
		</div>
	</div>
</template>
