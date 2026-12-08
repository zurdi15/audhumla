<script setup lang="ts" generic="T extends RadioValue">
import { computed, useId, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { provideRadioGroup, type RadioValue } from './radio'

const props = withDefaults(
	defineProps<{
		/** The group's legend: radios are never named by their options alone. */
		label: string
		hideLabel?: boolean
		hint?: string
		orientation?: 'vertical' | 'horizontal'
		disabled?: boolean
		/** Defaults to a generated one; set it when the group is part of a submitted form. */
		name?: string
		class?: HTMLAttributes['class']
	}>(),
	{ hideLabel: false, hint: undefined, orientation: 'vertical', disabled: false, name: undefined, class: undefined },
)

// Native radios sharing a name: the browser gives arrow keys and one Tab stop for free.
const model = defineModel<T | null>({ default: null })

const id = useId()
const hintId = `${id}-hint`

provideRadioGroup({
	name: computed(() => props.name ?? id),
	value: computed(() => model.value),
	disabled: computed(() => props.disabled),
	describedBy: computed(() => (props.hint ? hintId : undefined)),
	select: (value) => (model.value = value as T),
})
</script>

<template>
	<fieldset
		:disabled="disabled"
		:class="cn('min-w-0', props.class)"
	>
		<legend :class="cn('mb-2 text-sm font-medium text-ink', hideLabel && 'sr-only')">
			{{ label }}
		</legend>
		<p
			v-if="hint"
			:id="hintId"
			class="-mt-1 mb-2.5 text-xs text-ink-muted"
		>
			{{ hint }}
		</p>
		<div :class="orientation === 'vertical' ? 'flex flex-col gap-2.5' : 'flex flex-wrap gap-x-5 gap-y-2.5'">
			<slot />
		</div>
	</fieldset>
</template>
