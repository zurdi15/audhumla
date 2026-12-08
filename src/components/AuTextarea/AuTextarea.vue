<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useAttrs, watch, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { useFieldAttrs, useFieldContext } from '../AuField/field'

const props = withDefaults(
	defineProps<{
		invalid?: boolean
		/** Grow with the content instead of showing a resize handle. Default true. */
		autosize?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ invalid: false, autosize: true, class: undefined },
)

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })

const attrs = useAttrs()
const field = useFieldContext()
const fieldAttrs = useFieldAttrs(attrs, () => props.invalid)
const isInvalid = computed(() => props.invalid || field?.invalid.value === true)
const textarea = ref<HTMLTextAreaElement | null>(null)

function fit() {
	const element = textarea.value
	if (!props.autosize || !element) return
	element.style.height = 'auto'
	// scrollHeight leaves out the borders, which border-box sizing counts.
	const borders = element.offsetHeight - element.clientHeight
	element.style.height = `${element.scrollHeight + borders}px`
}

onMounted(fit)
watch(model, () => nextTick(fit))

defineExpose({ focus: () => textarea.value?.focus(), textarea })
</script>

<template>
	<textarea
		v-bind="{ rows: 3, ...attrs, ...fieldAttrs }"
		ref="textarea"
		v-model="model"
		:class="cn(
			'block min-h-20 w-full rounded-ctl border bg-surface px-2.5 py-2 text-base text-ink',
			'transition-colors duration-fast ease-out placeholder:text-ink-faint pointer-coarse:text-lg',
			autosize ? 'resize-none' : 'resize-y',
			isInvalid ? 'border-danger focus-visible:outline-danger' : 'border-line-strong',
			props.class,
		)"
	/>
</template>
