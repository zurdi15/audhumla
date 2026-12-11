<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { useFieldContext } from '../AuField/field'
import { parseIsoDate, toIsoDate } from '../../utils/isoDate'
import AuCalendar from '../AuCalendar/AuCalendar.vue'
import { CalendarGlyph } from '../icons'
import PickerTrigger from '../internal/PickerTrigger.vue'
import AuAdaptivePopover from '../AuPopover/AuAdaptivePopover.vue'

/**
 * Picks one day in a calendar: a popover from md up, a sheet below. Never a native
 * `<input type="date">`, whose Android picker ignores the app's theme. The model is
 * `YYYY-MM-DD` (or null), so no timezone moves the day.
 */
const props = withDefaults(
	defineProps<{
		/** Names the picker and the sheet; default: the enclosing field's label. */
		label?: string
		placeholder?: string
		/** The first day that can be picked, as `YYYY-MM-DD`. */
		min?: string
		/** 0 = Sunday … 6 = Saturday. */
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
		min: undefined,
		weekStartsOn: 1,
		locale: undefined,
		clearable: false,
		size: 'md',
		disabled: false,
		class: undefined,
	},
)

const model = defineModel<string | null>({ default: null })

const messages = useAudhumlaMessages()
const field = useFieldContext()
const open = ref(false)

const tag = computed(() => props.locale ?? messages.value.locale)
const date = computed({
	get: () => parseIsoDate(model.value),
	set: (value) => {
		model.value = value ? toIsoDate(value) : null
		open.value = false
	},
})
const text = computed(() =>
	date.value ? new Intl.DateTimeFormat(tag.value, { dateStyle: 'medium' }).format(date.value) : (props.placeholder ?? messages.value.noDate),
)
const name = computed(() => props.label ?? field?.label.value ?? '')
</script>

<template>
	<AuAdaptivePopover
		v-model:open="open"
		:title="name"
		class="w-auto"
	>
		<template #trigger>
			<PickerTrigger
				:icon="CalendarGlyph"
				:text="text"
				:empty="!date"
				:label="name"
				:size="size"
				:disabled="disabled"
				:clearable="clearable"
				:class="props.class"
				@clear="model = null"
			/>
		</template>
		<div class="p-3">
			<AuCalendar
				v-model="date"
				:min-value="parseIsoDate(min) ?? undefined"
				:week-starts-on="weekStartsOn"
				:locale="tag"
			/>
		</div>
	</AuAdaptivePopover>
</template>
