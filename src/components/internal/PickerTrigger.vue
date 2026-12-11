<script setup lang="ts">
import { computed, useAttrs, type Component, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { fieldBoxVariants, useFieldAttrs, useFieldContext } from '../AuField/field'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CloseGlyph } from '../icons'

/**
 * The closed state of a date or time picker: a field-shaped button showing the value (or a
 * placeholder), with an optional clear button beside it. Attributes from the popover that wraps
 * it (aria-expanded, the click) land on the button.
 */
const props = withDefaults(
	defineProps<{
		icon: Component
		text: string
		empty: boolean
		/** Names the button outside an AuField. */
		label?: string
		size?: 'sm' | 'md'
		disabled?: boolean
		clearable?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ label: undefined, size: 'md', disabled: false, clearable: false, class: undefined },
)

const emit = defineEmits<{ clear: [] }>()
defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const field = useFieldContext()
const fieldAttrs = useFieldAttrs(attrs, () => false)
const messages = useAudhumlaMessages()
const ariaLabel = computed(() => (field ? undefined : props.label))
</script>

<template>
	<div :class="cn(fieldBoxVariants({ size, invalid: Boolean(fieldAttrs['aria-invalid']) }), 'min-w-0', props.class)">
		<button
			type="button"
			v-bind="{ 'aria-label': ariaLabel, ...attrs, ...fieldAttrs, required: undefined }"
			:aria-required="field?.required.value || undefined"
			:disabled="disabled"
			class="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 text-start focus-visible:outline-hidden disabled:cursor-not-allowed"
		>
			<AuIcon
				:icon="icon"
				size="sm"
				class="shrink-0 text-ink-muted"
			/>
			<span :class="cn('truncate tabular-nums', empty && 'text-ink-muted')">{{ text }}</span>
		</button>
		<button
			v-if="clearable && !empty && !disabled"
			type="button"
			class="-me-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-inner text-ink-muted hover:bg-surface-sunken hover:text-ink"
			:aria-label="messages.clear"
			@click="emit('clear')"
		>
			<AuIcon
				:icon="CloseGlyph"
				size="sm"
			/>
		</button>
	</div>
</template>
