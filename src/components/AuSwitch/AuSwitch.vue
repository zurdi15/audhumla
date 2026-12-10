<script setup lang="ts">
import { useAttrs, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { useFieldAttrs } from '../AuField/field'

const props = withDefaults(
	defineProps<{
		disabled?: boolean
		/** Classes for the root: the label when there is slot content, the switch otherwise. */
		class?: HTMLAttributes['class']
	}>(),
	{ disabled: false, class: undefined },
)

defineOptions({ inheritAttrs: false })

const model = defineModel<boolean>({ default: false })

const attrs = useAttrs()
const fieldAttrs = useFieldAttrs(attrs, () => false)

const SWITCH = `
	group relative inline-flex h-5 w-8.5 shrink-0 cursor-pointer items-center rounded-pill bg-ink-faint p-0.5
	transition-colors duration-base ease-out
	aria-checked:bg-accent
	disabled:cursor-not-allowed disabled:opacity-60
	pointer-coarse:h-6 pointer-coarse:w-10
`
// The thumb overshoots a little as it lands, and stretches towards where it is
// going while pressed: the springy feel of a physical toggle.
const THUMB = `
	block size-4 origin-left rounded-pill bg-surface-raised shadow-raised transition-transform duration-base ease-bounce
	group-active:scale-x-125 group-aria-checked:origin-right
	rtl:origin-right rtl:group-aria-checked:origin-left
	group-aria-checked:translate-x-3.5
	rtl:group-aria-checked:-translate-x-3.5
	pointer-coarse:size-5
	pointer-coarse:group-aria-checked:translate-x-4
	pointer-coarse:rtl:group-aria-checked:-translate-x-4
`
</script>

<template>
	<label
		v-if="$slots.default"
		:class="cn('inline-flex items-center gap-2.5 text-base pointer-coarse:text-md', disabled ? 'cursor-not-allowed text-ink-muted' : 'cursor-pointer', props.class)"
	>
		<button
			v-bind="{ ...attrs, ...fieldAttrs, required: undefined }"
			type="button"
			role="switch"
			:aria-checked="model"
			:disabled="disabled"
			:class="SWITCH"
			@click="model = !model"
		>
			<span :class="THUMB" />
		</button>
		<span class="min-w-0"><slot /></span>
	</label>
	<button
		v-else
		v-bind="{ ...attrs, ...fieldAttrs, required: undefined }"
		type="button"
		role="switch"
		:aria-checked="model"
		:disabled="disabled"
		:class="cn(SWITCH, props.class)"
		@click="model = !model"
	>
		<span :class="THUMB" />
	</button>
</template>
