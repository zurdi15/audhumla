<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuButton from '../AuButton/AuButton.vue'
import { useFieldContext } from '../AuField/field'
import { ClockGlyph } from '../icons'
import PickerTrigger from '../internal/PickerTrigger.vue'
import AuAdaptivePopover from '../AuPopover/AuAdaptivePopover.vue'

/**
 * Picks a time of day from an hour column and a minute column, applied with a button. Never a
 * native `<input type="time">`, whose Android dialog ignores the app's theme. The model is
 * `HH:MM` (24 hours) or null. `min` greys out earlier times, a client-side guard, not validation.
 */
const props = withDefaults(
	defineProps<{
		label?: string
		/** Minutes between the options of the minute column. */
		step?: number
		/** The earliest time that can be picked, as `HH:MM`. */
		min?: string
		clearable?: boolean
		size?: 'sm' | 'md'
		disabled?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ label: undefined, step: 5, min: undefined, clearable: false, size: 'md', disabled: false, class: undefined },
)

const model = defineModel<string | null>({ default: null })

const messages = useAudhumlaMessages()
const field = useFieldContext()
const open = ref(false)
const name = computed(() => props.label ?? field?.label.value ?? '')

const pad = (value: number) => String(value).padStart(2, '0')
const hours = Array.from({ length: 24 }, (_, hour) => hour)
const minutes = computed(() => Array.from({ length: Math.ceil(60 / props.step) }, (_, index) => index * props.step))

const minParts = computed<{ hour: number; minute: number } | null>(() => {
	const [hour = Number.NaN, minute = 0] = (props.min ?? '').split(':').map(Number)
	return Number.isFinite(hour) ? { hour, minute: Number.isFinite(minute) ? minute : 0 } : null
})
const hourDisabled = (hour: number) => minParts.value !== null && hour < minParts.value.hour
const minuteDisabled = (minute: number) =>
	minParts.value !== null && hour.value === minParts.value.hour && minute <= minParts.value.minute

const snap = (minute: number) => (Math.round(minute / props.step) * props.step) % 60
const hour = ref(0)
const minute = ref(0)

/** The first time the minimum allows: the next free minute, or the top of the next hour. */
function firstAllowed(): [number, number] {
	if (!minParts.value) return [0, 0]
	const later = minutes.value.find((candidate) => candidate > (minParts.value?.minute ?? 0))
	if (later !== undefined) return [minParts.value.hour, later]
	const last = minutes.value[minutes.value.length - 1] ?? 0
	return minParts.value.hour < 23 ? [minParts.value.hour + 1, 0] : [23, last]
}

function load() {
	const [h = 0, m = 0] = model.value ? model.value.split(':').map(Number) : firstAllowed()
	hour.value = h
	minute.value = model.value ? snap(m) : m
}
load()
watch(model, () => !open.value && load())

const id = useId()
const hourList = useTemplateRef<HTMLElement>('hourList')
const minuteList = useTemplateRef<HTMLElement>('minuteList')

async function reveal() {
	await nextTick()
	for (const [list, value] of [[hourList.value, hour.value], [minuteList.value, minute.value]] as const) {
		list?.querySelector<HTMLElement>(`[data-value="${value}"]`)?.scrollIntoView({ block: 'nearest' })
	}
}

watch(open, (value) => {
	if (!value) return
	load()
	void reveal().then(() => hourList.value?.focus())
})

function move(column: 'hour' | 'minute', delta: number | 'first' | 'last') {
	const options = (column === 'hour' ? hours : minutes.value).filter((value) => !(column === 'hour' ? hourDisabled(value) : minuteDisabled(value)))
	if (!options.length) return
	const current = column === 'hour' ? hour : minute
	const index = options.indexOf(current.value)
	const next =
		delta === 'first' ? 0 : delta === 'last' ? options.length - 1 : (index === -1 ? 0 : index + delta + options.length) % options.length
	current.value = options[next] ?? current.value
	void reveal()
}

function apply() {
	model.value = `${pad(hour.value)}:${pad(minute.value)}`
	open.value = false
}

function onKeydown(column: 'hour' | 'minute', event: KeyboardEvent) {
	const keys: Record<string, () => void> = {
		ArrowDown: () => move(column, 1),
		ArrowUp: () => move(column, -1),
		Home: () => move(column, 'first'),
		End: () => move(column, 'last'),
		ArrowRight: () => column === 'hour' && minuteList.value?.focus(),
		ArrowLeft: () => column === 'minute' && hourList.value?.focus(),
		Enter: apply,
		' ': apply,
	}
	const action = keys[event.key]
	if (!action) return
	event.preventDefault()
	action()
}

function choose(column: 'hour' | 'minute', value: number) {
	if (column === 'hour' ? hourDisabled(value) : minuteDisabled(value)) return
	;(column === 'hour' ? hour : minute).value = value
}

const OPTION =
	'cursor-pointer px-4 py-1.5 text-center font-mono text-sm tabular-nums transition-colors duration-fast hover:bg-surface-sunken aria-disabled:cursor-not-allowed aria-disabled:text-ink-faint aria-disabled:hover:bg-transparent aria-selected:bg-accent-subtle aria-selected:text-accent'
</script>

<template>
	<AuAdaptivePopover
		v-model:open="open"
		:title="name"
		class="w-auto"
	>
		<template #trigger>
			<PickerTrigger
				:icon="ClockGlyph"
				:text="model ?? messages.noTime"
				:empty="!model"
				:label="name"
				:size="size"
				:disabled="disabled"
				:clearable="clearable"
				:class="props.class"
				@clear="model = null"
			/>
		</template>
		<div class="flex flex-col">
			<div class="flex divide-x divide-line">
				<ul
					ref="hourList"
					role="listbox"
					tabindex="0"
					:aria-label="`${name} — ${messages.hours}`"
					:aria-activedescendant="`${id}-h${hour}`"
					class="max-h-64 flex-1 overflow-y-auto py-1"
					@keydown="onKeydown('hour', $event)"
				>
					<li
						v-for="value in hours"
						:id="`${id}-h${value}`"
						:key="value"
						role="option"
						:data-value="value"
						:aria-selected="value === hour"
						:aria-disabled="hourDisabled(value) || undefined"
						:class="OPTION"
						@click="choose('hour', value)"
					>
						{{ pad(value) }}
					</li>
				</ul>
				<ul
					ref="minuteList"
					role="listbox"
					tabindex="0"
					:aria-label="`${name} — ${messages.minutes}`"
					:aria-activedescendant="`${id}-m${minute}`"
					class="max-h-64 flex-1 overflow-y-auto py-1"
					@keydown="onKeydown('minute', $event)"
				>
					<li
						v-for="value in minutes"
						:id="`${id}-m${value}`"
						:key="value"
						role="option"
						:data-value="value"
						:aria-selected="value === minute"
						:aria-disabled="minuteDisabled(value) || undefined"
						:class="cn(OPTION)"
						@click="choose('minute', value)"
					>
						{{ pad(value) }}
					</li>
				</ul>
			</div>
			<div class="border-t border-line p-2">
				<AuButton
					variant="primary"
					class="w-full"
					@click="apply"
				>
					{{ messages.apply }}
				</AuButton>
			</div>
		</div>
	</AuAdaptivePopover>
</template>
