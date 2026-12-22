<script setup lang="ts">
import { computed, useId, useSlots, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { provideField } from './field'

const props = withDefaults(
	defineProps<{
		label: string
		/** Text under the control. The `hint` slot takes markup instead (an icon, a link). */
		hint?: string
		/** Replaces the hint while set, and marks the control invalid. */
		error?: string
		required?: boolean
		/** The label stays for screen readers; use when the context already names the field. */
		hideLabel?: boolean
		/**
		 * The label sits inside the control as its placeholder, and stays the accessible name.
		 * For short forms where a label above every box would crowd the screen.
		 */
		labelInside?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ hint: undefined, error: undefined, required: false, hideLabel: false, labelInside: false, class: undefined },
)

const id = useId()
const messageId = `${id}-message`
const slots = useSlots()

provideField({
	id,
	label: computed(() => props.label),
	describedBy: computed(() => (props.error || props.hint || slots.hint ? messageId : undefined)),
	invalid: computed(() => Boolean(props.error)),
	required: computed(() => props.required),
	placeholder: computed(() => (props.labelInside ? props.label : undefined)),
})
// One minmax(0, 1fr) column (grid-cols-1): a long value truncates inside the
// control instead of widening the form.
</script>

<template>
	<div :class="cn('grid min-w-0 grid-cols-1 content-start gap-1.5', props.class)">
		<label
			:for="id"
			:class="cn('text-sm font-medium text-ink', (hideLabel || labelInside) && 'sr-only')"
		>
			{{ label }}<span
				v-if="required"
				class="text-ink-faint"
				aria-hidden="true"
			> *</span>
		</label>
		<slot :id="id" />
		<p
			v-if="error"
			:id="messageId"
			class="text-xs text-danger"
		>
			{{ error }}
		</p>
		<div
			v-else-if="$slots.hint"
			:id="messageId"
			class="text-xs text-ink-muted"
		>
			<slot name="hint" />
		</div>
		<p
			v-else-if="hint"
			:id="messageId"
			class="text-xs text-ink-muted"
		>
			{{ hint }}
		</p>
	</div>
</template>
