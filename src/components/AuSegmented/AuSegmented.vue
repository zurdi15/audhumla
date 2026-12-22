<script setup lang="ts" generic="T extends string">
import { computed, nextTick, onMounted, onScopeDispose, ref, watch, type Component, type HTMLAttributes } from 'vue'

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
		items: readonly AuSegmentedItem<T>[]
		/** Names the group for assistive tech. */
		label: string
		size?: 'sm' | 'md'
		/**
		 * Fills its container, every segment the same width: a setting row on a phone. `sm` or `md`
		 * does it only below that breakpoint, a control that sits in a row on wider screens.
		 */
		block?: boolean | 'sm' | 'md'
		/**
		 * Below the breakpoint (`sm` when true) the options with an icon show only the icon, and the
		 * label stays as their accessible name: several options in a phone's width.
		 */
		collapseLabels?: boolean | 'sm' | 'md'
		class?: HTMLAttributes['class']
	}>(),
	{ size: 'md', block: false, collapseLabels: false, class: undefined },
)

// Literal strings, so Tailwind finds them.
const ROOT_BLOCK = { true: 'flex w-full', sm: 'inline-flex w-fit max-sm:flex max-sm:w-full', md: 'inline-flex w-fit max-md:flex max-md:w-full' }
const ITEM_BLOCK = { true: 'min-w-0 flex-1', sm: 'max-sm:min-w-0 max-sm:flex-1', md: 'max-md:min-w-0 max-md:flex-1' }
const rootBlock = computed(() => (props.block ? ROOT_BLOCK[props.block === true ? 'true' : props.block] : 'inline-flex w-fit'))
const itemBlock = computed(() => (props.block ? ITEM_BLOCK[props.block === true ? 'true' : props.block] : undefined))
const collapseClass = computed(() => (props.collapseLabels === 'md' ? 'max-md:sr-only' : props.collapseLabels ? 'max-sm:sr-only' : undefined))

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

// The selection is a pill that slides to the chosen option. Measured, since
// options size to their labels; until then the option paints its own pill.
const thumb = ref<{ x: number; y: number; width: number; height: number } | null>(null)
const settled = ref(false)

function measure() {
	const option = root.value?.querySelector<HTMLElement>('[aria-checked="true"]')
	thumb.value = option
		? { x: option.offsetLeft, y: option.offsetTop, width: option.offsetWidth, height: option.offsetHeight }
		: null
}

watch([model, () => props.items, () => props.block, () => props.size], measure, { flush: 'post', deep: true })

let observer: ResizeObserver | undefined
onMounted(() => {
	measure()
	// The first position is set without sliding there from the edge.
	void nextTick(() => requestAnimationFrame(() => (settled.value = true)))
	if (typeof ResizeObserver !== 'undefined' && root.value) {
		observer = new ResizeObserver(measure)
		observer.observe(root.value)
	}
})
onScopeDispose(() => observer?.disconnect())
</script>

<template>
	<div
		ref="root"
		role="radiogroup"
		:aria-label="label"
		:class="cn('relative gap-0.5 rounded-ctl border border-line bg-surface-sunken p-0.5', rootBlock, props.class)"
		@keydown="onKeydown"
	>
		<span
			v-if="thumb"
			aria-hidden="true"
			:class="cn(
				'pointer-events-none absolute top-0 left-0 rounded-inner bg-surface-raised shadow-raised ring-1 ring-line',
				settled && 'transition-[translate,width,height] duration-base ease-bounce',
			)"
			:style="{ translate: `${thumb.x}px ${thumb.y}px`, width: `${thumb.width}px`, height: `${thumb.height}px` }"
		/>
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
				'relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-inner px-2.5 whitespace-nowrap',
				'text-ink-muted transition duration-fast ease-out hover:text-ink active:scale-95 aria-checked:text-ink',
				!thumb && 'aria-checked:bg-surface-raised aria-checked:shadow-raised aria-checked:ring-1 aria-checked:ring-line',
				'disabled:cursor-not-allowed disabled:opacity-50',
				size === 'sm' ? 'h-6.5 text-xs' : 'h-7.5 text-sm pointer-coarse:h-8.5',
				itemBlock,
			)"
			@click="model = item.value"
		>
			<AuIcon
				v-if="item.icon"
				:icon="item.icon"
				size="sm"
			/>
			<span
				v-if="!item.iconOnly"
				:class="cn('truncate', item.icon && collapseClass)"
			>{{ item.label }}</span>
		</button>
	</div>
</template>
