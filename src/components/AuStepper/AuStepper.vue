<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useTemplateRef, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import { MinusGlyph, PlusGlyph } from '../icons'

/**
 * A value moved by a minus and a plus at the edges, with the figure between them. Holding a button
 * repeats it. With `editable` the figure becomes a field that takes any number, comma or point,
 * clamped to the range but not snapped to the step. `display` replaces only what is drawn, so a
 * value kept in seconds can read "10:00".
 */
const props = withDefaults(
	defineProps<{
		/** Names the group for assistive tech; leave it out when a visible label already names the control. */
		label?: string
		step?: number
		min?: number
		max?: number
		/** A unit after the figure. */
		suffix?: string
		/** What to draw instead of the value; the model keeps the raw number. */
		display?: string
		editable?: boolean
		/** Decimals kept when the value moves, so 0.1 steps don't drift. */
		precision?: number
		size?: 'md' | 'compact'
		disabled?: boolean
		/** Milliseconds a button is held before it starts repeating. */
		repeatDelay?: number
		/** Milliseconds between two repeats. */
		repeatInterval?: number
		/** Disables a button once the value reaches the end of its range. */
		disableAtLimits?: boolean
		/** Classes for the minus and plus buttons, to give them an app's own skin. */
		buttonClass?: HTMLAttributes['class']
		/** Classes for the figure. */
		figureClass?: HTMLAttributes['class']
		class?: HTMLAttributes['class']
	}>(),
	{
		label: undefined,
		step: 1,
		min: 0,
		max: 999,
		suffix: undefined,
		display: undefined,
		editable: false,
		precision: 2,
		size: 'md',
		disabled: false,
		repeatDelay: 400,
		repeatInterval: 120,
		disableAtLimits: true,
		buttonClass: undefined,
		figureClass: undefined,
		class: undefined,
	},
)

const model = defineModel<number>({ required: true })
const messages = useAudhumlaMessages()

const clamp = (value: number) => Math.min(props.max, Math.max(props.min, value))
const round = (value: number) => Number(value.toFixed(props.precision))

let holdTimer: ReturnType<typeof setTimeout> | undefined
let repeatTimer: ReturnType<typeof setInterval> | undefined
let current = 0
let pressed = false

function nudge(direction: 1 | -1) {
	current = round(clamp(current + direction * props.step))
	model.value = current
	if (current <= props.min || current >= props.max) release()
}

function press(direction: 1 | -1) {
	if (props.disabled) return
	release()
	pressed = true
	current = model.value
	nudge(direction)
	holdTimer = setTimeout(() => {
		repeatTimer = setInterval(() => nudge(direction), props.repeatInterval)
	}, props.repeatDelay)
}

/** Also runs when the browser cancels the pointer mid-press (a scroll, a call): no pointerup comes. */
function release() {
	clearTimeout(holdTimer)
	clearInterval(repeatTimer)
	holdTimer = repeatTimer = undefined
	setTimeout(() => (pressed = false), 0)
}

/** A key press fires a click with no pointer events before it; a real click was already applied by `press`. */
function onClick(direction: 1 | -1) {
	if (pressed || props.disabled) return
	current = model.value
	nudge(direction)
}

onBeforeUnmount(release)

const editing = ref(false)
const draft = ref('')
const input = useTemplateRef<HTMLInputElement>('input')

async function startEdit() {
	draft.value = String(model.value)
	editing.value = true
	await nextTick()
	input.value?.focus()
	input.value?.select()
}

function commit() {
	if (!editing.value) return
	editing.value = false
	const parsed = Number(draft.value.trim().replace(',', '.'))
	if (draft.value.trim() === '' || !Number.isFinite(parsed)) return
	model.value = round(clamp(parsed))
}

const BUTTON =
	'grid shrink-0 cursor-pointer touch-manipulation place-items-center rounded-ctl bg-surface-sunken text-ink-muted transition-colors duration-fast select-none hover:text-ink disabled:cursor-not-allowed disabled:opacity-40'
const FIGURE = 'min-w-0 text-center font-mono tabular-nums text-ink'
</script>

<template>
	<div
		role="group"
		:aria-label="label"
		:class="cn('flex w-full items-center justify-between gap-2', props.class)"
	>
		<button
			type="button"
			:disabled="disabled || (disableAtLimits && model <= min)"
			:aria-label="messages.decrease"
			:class="cn(BUTTON, size === 'compact' ? 'size-9 pointer-coarse:size-10' : 'size-12', buttonClass)"
			@pointerdown="press(-1)"
			@pointerup="release"
			@pointerleave="release"
			@pointercancel="release"
			@lostpointercapture="release"
			@click="onClick(-1)"
		>
			<AuIcon :icon="MinusGlyph" />
		</button>
		<input
			v-if="editing"
			ref="input"
			v-model="draft"
			type="text"
			inputmode="decimal"
			autocomplete="off"
			:aria-label="label ?? messages.editValue"
			:class="cn(FIGURE, 'w-24 border-b border-accent bg-transparent focus:outline-none', size === 'compact' ? 'text-lg' : 'text-2xl', figureClass)"
			@keydown.enter.prevent="commit"
			@keydown.esc.prevent="editing = false"
			@blur="commit"
		>
		<button
			v-else-if="editable"
			type="button"
			:disabled="disabled"
			:aria-label="`${messages.editValue}: ${display ?? model}`"
			:class="cn(FIGURE, 'cursor-pointer disabled:cursor-not-allowed', size === 'compact' ? 'text-lg' : 'text-2xl', figureClass)"
			@click="startEdit"
		>
			{{ display ?? model }}<span
				v-if="suffix"
				class="ms-1 text-sm text-ink-faint"
			>{{ suffix }}</span>
		</button>
		<span
			v-else
			role="status"
			:class="cn(FIGURE, size === 'compact' ? 'text-lg' : 'text-2xl', figureClass)"
		>
			{{ display ?? model }}<span
				v-if="suffix"
				class="ms-1 text-sm text-ink-faint"
			>{{ suffix }}</span>
		</span>
		<button
			type="button"
			:disabled="disabled || (disableAtLimits && model >= max)"
			:aria-label="messages.increase"
			:class="cn(BUTTON, 'text-accent hover:text-accent-hover', size === 'compact' ? 'size-9 pointer-coarse:size-10' : 'size-12', buttonClass)"
			@pointerdown="press(1)"
			@pointerup="release"
			@pointerleave="release"
			@pointercancel="release"
			@lostpointercapture="release"
			@click="onClick(1)"
		>
			<AuIcon :icon="PlusGlyph" />
		</button>
	</div>
</template>
