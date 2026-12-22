<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'

/**
 * The digits of a one-time code, a box each. Typing moves on, Backspace goes back, and a
 * pasted code (or the one the phone offers from a message) fills them all. `complete` fires
 * with the last digit, so the app can check the code with no button. Emptied from outside,
 * after a wrong code, it starts over at the first box.
 */
const props = withDefaults(
	defineProps<{
		/** Names the group: "One-time password". */
		label: string
		length?: number
		disabled?: boolean
		/** The last code was wrong. */
		invalid?: boolean
		/** Takes the focus when it appears. */
		autofocus?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ length: 6, disabled: false, invalid: false, autofocus: false, class: undefined },
)

const emit = defineEmits<{ complete: [code: string] }>()
const model = defineModel<string>({ default: '' })
const messages = useAudhumlaMessages()
const group = ref<HTMLElement | null>(null)
const digits = computed(() => Array.from({ length: props.length }, (_, index) => model.value[index] ?? ''))

function focus(index = 0) {
	const box = group.value?.querySelectorAll('input')[Math.min(Math.max(index, 0), props.length - 1)]
	box?.focus()
	box?.select()
}
defineExpose({ focus: () => focus(model.value.length) })
// The attribute alone only works while the page loads, not on a view reached from another.
onMounted(() => {
	if (props.autofocus) focus(model.value.length)
})

function set(value: string) {
	const next = value.replace(/\D/g, '').slice(0, props.length)
	if (next === model.value) return
	model.value = next
	if (next.length === props.length) emit('complete', next)
}

async function onInput(index: number, event: Event) {
	const box = event.target as HTMLInputElement
	const typed = box.value.replace(/\D/g, '')
	// The code has no holes: a digit typed ahead of the others joins them.
	const at = Math.min(index, model.value.length)
	set(model.value.slice(0, at) + typed + model.value.slice(at + Math.max(typed.length, 1)))
	// What the box shows is the model's: a letter, or a digit that went elsewhere, does not stay.
	box.value = digits.value[index]!
	await nextTick()
	if (typed) focus(at + typed.length)
}

function onKeydown(index: number, event: KeyboardEvent) {
	if (event.key === 'Backspace' && !digits.value[index] && index > 0) {
		event.preventDefault()
		set(model.value.slice(0, index - 1) + model.value.slice(index))
		focus(index - 1)
	} else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
		event.preventDefault()
		focus(index + (event.key === 'ArrowLeft' ? -1 : 1))
	}
}

function onPaste(event: ClipboardEvent) {
	event.preventDefault()
	set(event.clipboardData?.getData('text') ?? '')
	focus(model.value.length)
}

watch(model, (value, before) => {
	// Only a whole code emptied at once is the app starting over; deleting ends at the first box by itself.
	if (value === '' && before.length === props.length) void nextTick(() => focus())
})
function onFocusin(event: FocusEvent) {
	;(event.target as HTMLInputElement).select()
}
</script>

<template>
	<div
		ref="group"
		role="group"
		:aria-label="label"
		:class="cn('flex justify-center gap-2', props.class)"
		@focusin="onFocusin"
	>
		<input
			v-for="(digit, index) in digits"
			:key="index"
			:value="digit"
			:disabled="disabled"
			:autofocus="autofocus && index === 0"
			:data-autofocus="autofocus && index === 0 ? '' : undefined"
			:aria-label="messages.digitOf(index + 1, length)"
			:aria-invalid="invalid || undefined"
			type="text"
			inputmode="numeric"
			:autocomplete="index === 0 ? 'one-time-code' : 'off'"
			:maxlength="length"
			class="
				size-11 min-w-0 rounded-ctl border border-line-strong bg-surface-sunken text-center text-lg text-ink tabular-nums
				transition
				duration-fast ease-out outline-none
				focus:border-accent focus:ring-2 focus:ring-focus
				disabled:opacity-50
				aria-invalid:border-danger
			"
			@input="onInput(index, $event)"
			@keydown="onKeydown(index, $event)"
			@paste="onPaste"
		>
	</div>
</template>
