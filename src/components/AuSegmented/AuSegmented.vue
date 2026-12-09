<script setup lang="ts" generic="T extends string">
import { computed, ref, type Component, type HTMLAttributes } from 'vue'

import { useRovingFocus } from '../../behaviors/useRovingFocus'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'

export interface AuSegmentedItem<V extends string> {
	value: V
	label: string
	icon?: Component
	/** Hide the text and keep it only as the accessible name. */
	iconOnly?: boolean
	disabled?: boolean
}

const props = withDefaults(
	defineProps<{
		items: AuSegmentedItem<T>[]
		/** Names the group for assistive tech. */
		label: string
		size?: 'sm' | 'md'
		/** Fills its container, every segment the same width: a setting row on a phone. */
		block?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ size: 'md', block: false, class: undefined },
)

const model = defineModel<T>({ required: true })

const root = ref<HTMLElement | null>(null)

// One Tab stop: the selected option, or the first enabled one when nothing matches.
const focusable = computed(
	() => props.items.find((item) => item.value === model.value && !item.disabled) ?? props.items.find((item) => !item.disabled),
)

// A radio group: arrows move the selection along with focus.
const { onKeydown } = useRovingFocus(root, {
	onMove: (element) => {
		const value = element.dataset.value as T | undefined
		if (value !== undefined) model.value = value
	},
})
</script>

<template>
	<div
		ref="root"
		role="radiogroup"
		:aria-label="label"
		:class="cn('gap-0.5 rounded-ctl border border-line bg-surface-sunken p-0.5', block ? 'flex w-full' : 'inline-flex w-fit', props.class)"
		@keydown="onKeydown"
	>
		<button
			v-for="item in items"
			:key="item.value"
			type="button"
			role="radio"
			data-au-roving
			:data-value="item.value"
			:aria-checked="item.value === model"
			:aria-label="item.iconOnly ? item.label : undefined"
			:tabindex="item === focusable ? 0 : -1"
			:disabled="item.disabled"
			:class="cn(
				'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-inner px-2.5 whitespace-nowrap',
				'text-ink-muted transition-colors duration-fast ease-out hover:text-ink',
				'aria-checked:bg-surface-raised aria-checked:text-ink aria-checked:shadow-raised aria-checked:ring-1 aria-checked:ring-line',
				'disabled:cursor-not-allowed disabled:opacity-50',
				size === 'sm' ? 'h-6 text-xs pointer-coarse:h-9' : 'h-7 text-sm pointer-coarse:h-10',
				block && 'min-w-0 flex-1',
			)"
			@click="model = item.value"
		>
			<AuIcon
				v-if="item.icon"
				:icon="item.icon"
				size="sm"
			/>
			<span v-if="!item.iconOnly">{{ item.label }}</span>
		</button>
	</div>
</template>
