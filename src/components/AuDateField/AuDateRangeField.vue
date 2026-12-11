<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { parseIsoDate, toIsoDate } from '../../utils/isoDate'
import AuCalendar from '../AuCalendar/AuCalendar.vue'
import { CalendarGlyph } from '../icons'
import PickerTrigger from '../internal/PickerTrigger.vue'
import AuAdaptivePopover from '../AuPopover/AuAdaptivePopover.vue'
import { useFieldContext } from '../AuField/field'

/**
 * Picks two days in one calendar: the first click starts the range, the second ends it (the
 * earlier of the two always starts). Both models are `YYYY-MM-DD` or null. `context` shades days
 * that matter without being chosen, such as the dates of a trip.
 */
const props = withDefaults(
	defineProps<{
		label?: string
		placeholder?: string
		/** Shaded for orientation; not selectable differently from any other day. */
		context?: { start: string | null; end: string | null }
		weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
		locale?: string
		clearable?: boolean
		size?: 'sm' | 'md'
		disabled?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{
		label: undefined,
		placeholder: undefined,
		context: undefined,
		weekStartsOn: 1,
		locale: undefined,
		clearable: false,
		size: 'md',
		disabled: false,
		class: undefined,
	},
)

const start = defineModel<string | null>('start', { default: null })
const end = defineModel<string | null>('end', { default: null })

const messages = useAudhumlaMessages()
const field = useFieldContext()
const open = ref(false)
/** Between the first click and the second: the end is being chosen. */
const choosingEnd = ref(false)

const tag = computed(() => props.locale ?? messages.value.locale)
const name = computed(() => props.label ?? field?.label.value ?? '')
const startDate = computed(() => parseIsoDate(start.value))
const endDate = computed(() => parseIsoDate(end.value))
const bands = computed(() => {
	const from = parseIsoDate(props.context?.start)
	const to = parseIsoDate(props.context?.end)
	return from && to ? [{ start: from, end: to }] : []
})

const format = (value: Date) => new Intl.DateTimeFormat(tag.value, { dateStyle: 'medium' }).format(value)
const text = computed(() => {
	if (!startDate.value) return props.placeholder ?? messages.value.noDate
	return endDate.value ? `${format(startDate.value)} – ${format(endDate.value)}` : `${format(startDate.value)} –`
})

function pick(date: Date | null) {
	if (!date) return
	const iso = toIsoDate(date)
	if (choosingEnd.value && start.value) {
		const [first, last] = iso < start.value ? [iso, start.value] : [start.value, iso]
		start.value = first
		end.value = last
		choosingEnd.value = false
		open.value = false
		return
	}
	start.value = iso
	end.value = null
	choosingEnd.value = true
}

function clear() {
	start.value = null
	end.value = null
	choosingEnd.value = false
}

function onOpen(value: boolean) {
	open.value = value
	if (!value) choosingEnd.value = false
}
</script>

<template>
	<AuAdaptivePopover
		:open="open"
		:title="name"
		class="w-auto"
		@update:open="onOpen"
	>
		<template #trigger>
			<PickerTrigger
				:icon="CalendarGlyph"
				:text="text"
				:empty="!startDate"
				:label="name"
				:size="size"
				:disabled="disabled"
				:clearable="clearable"
				:class="props.class"
				@clear="clear"
			/>
		</template>
		<div class="p-3">
			<p
				class="pb-2 text-xs text-ink-muted"
				aria-live="polite"
			>
				{{ choosingEnd ? messages.rangeEnd : messages.rangeStart }}
			</p>
			<AuCalendar
				:model-value="null"
				:range="{ start: startDate, end: endDate }"
				:bands="bands"
				:week-starts-on="weekStartsOn"
				:locale="tag"
				@update:model-value="pick"
			/>
		</div>
	</AuAdaptivePopover>
</template>
