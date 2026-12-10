<script setup lang="ts">
import { computed, ref, useAttrs, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { fieldBoxVariants, useFieldAttrs, useFieldContext } from '../AuField/field'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CloseGlyph } from '../icons'

const props = withDefaults(
	defineProps<{
		size?: 'sm' | 'md'
		invalid?: boolean
		/** A button that empties the field once it holds something: search boxes, filters. */
		clearable?: boolean
		/** Classes for the outer box; every other attribute (type, placeholder…) goes to the <input>. */
		class?: HTMLAttributes['class']
	}>(),
	{ size: 'md', invalid: false, clearable: false, class: undefined },
)

const emit = defineEmits<{ clear: [] }>()

defineOptions({ inheritAttrs: false })

const model = defineModel<string | number | null>({ default: '' })

const attrs = useAttrs()
const field = useFieldContext()
const fieldAttrs = useFieldAttrs(attrs, () => props.invalid)
const isInvalid = computed(() => props.invalid || field?.invalid.value === true)
const input = ref<HTMLInputElement | null>(null)
const messages = useAudhumlaMessages()

const showClear = computed(() => props.clearable && model.value !== '' && model.value !== null && attrs.disabled === undefined)

function clear() {
	model.value = ''
	emit('clear')
	input.value?.focus()
}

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
		<button
			v-if="showClear"
			type="button"
			class="-me-1 grid size-6 shrink-0 animate-pop-in cursor-pointer place-items-center rounded-inner text-ink-muted hover:bg-surface-sunken hover:text-ink"
			:aria-label="messages.clear"
			@click="clear"
		>
			<AuIcon
				:icon="CloseGlyph"
				size="sm"
			/>
		</button>
		<slot name="trailing" />
	</div>
</template>
