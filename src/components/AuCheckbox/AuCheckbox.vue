<script setup lang="ts">
import { computed, useAttrs, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { useFieldAttrs } from '../AuField/field'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CheckGlyph, MinusGlyph } from '../icons'

const props = withDefaults(
	defineProps<{
		disabled?: boolean
		invalid?: boolean
		/** Classes for the label; other attributes (name, value…) go to the <input>. */
		class?: HTMLAttributes['class']
	}>(),
	{ disabled: false, invalid: false, class: undefined },
)

defineOptions({ inheritAttrs: false })

/** 'indeterminate' for a parent of partly checked children; a click makes it true. */
const model = defineModel<boolean | 'indeterminate'>({ default: false })

const attrs = useAttrs()
const fieldAttrs = useFieldAttrs(attrs, () => props.invalid)
const glyph = computed(() => (model.value === 'indeterminate' ? MinusGlyph : CheckGlyph))

function onChange(event: Event) {
	model.value = (event.target as HTMLInputElement).checked
}
</script>

<template>
	<label
		:class="cn(
			'group inline-flex items-start gap-2.5 text-base pointer-coarse:text-md',
			disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
			props.class,
		)"
	>
		<span
			:class="cn(
				'relative mt-0.5 grid size-4.5 shrink-0 place-items-center transition-transform duration-fast ease-out pointer-coarse:size-5',
				!disabled && 'group-active:scale-90',
			)"
		>
			<input
				v-bind="{ ...attrs, ...fieldAttrs }"
				type="checkbox"
				:checked="model === true"
				:indeterminate.prop="model === 'indeterminate'"
				:disabled="disabled"
				class="
					peer size-full cursor-pointer appearance-none rounded-inner border border-ink-faint bg-surface
					transition-colors duration-fast ease-out
					checked:border-accent checked:bg-accent
					indeterminate:border-accent indeterminate:bg-accent
					enabled:hover:border-accent
					disabled:cursor-not-allowed
					aria-invalid:border-danger
				"
				@change="onChange"
			>
			<AuIcon
				:icon="glyph"
				:stroke="3.25"
				size="xs"
				class="
					pointer-events-none absolute scale-50 text-on-accent opacity-0 transition duration-base ease-bounce
					peer-checked:scale-100 peer-checked:opacity-100 peer-indeterminate:scale-100 peer-indeterminate:opacity-100
				"
			/>
		</span>
		<span
			v-if="$slots.default"
			class="min-w-0"
		><slot /></span>
	</label>
</template>
