<script setup lang="ts">
import { computed, ref, useAttrs, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { fieldBoxVariants, useFieldAttrs, useFieldContext } from '../AuField/field'

const props = withDefaults(
	defineProps<{
		size?: 'sm' | 'md'
		invalid?: boolean
		/** Classes for the outer box; every other attribute (type, placeholder…) goes to the <input>. */
		class?: HTMLAttributes['class']
	}>(),
	{ size: 'md', invalid: false, class: undefined },
)

defineOptions({ inheritAttrs: false })

const model = defineModel<string | number | null>({ default: '' })

const attrs = useAttrs()
const field = useFieldContext()
const fieldAttrs = useFieldAttrs(attrs, () => props.invalid)
const isInvalid = computed(() => props.invalid || field?.invalid.value === true)
const input = ref<HTMLInputElement | null>(null)

defineExpose({
	focus: () => input.value?.focus(),
	select: () => input.value?.select(),
	input,
})
</script>

<template>
	<div :class="cn(fieldBoxVariants({ size, invalid: isInvalid }), props.class)">
		<span
			v-if="$slots.leading"
			class="flex shrink-0 text-ink-muted"
		>
			<slot name="leading" />
		</span>
		<input
			v-bind="{ ...attrs, ...fieldAttrs }"
			ref="input"
			v-model="model"
			class="h-full min-w-0 flex-1 bg-transparent placeholder:text-ink-faint focus-visible:outline-hidden"
		>
		<slot name="trailing" />
	</div>
</template>
