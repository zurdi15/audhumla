<script setup lang="ts" generic="T extends string">
import { nextTick, onMounted, onScopeDispose, ref, useId, watch, type Component, type HTMLAttributes } from 'vue'

import { useRovingFocus } from '../../behaviors/useRovingFocus'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'

export interface AuTab<V extends string> {
	value: V
	label: string
	icon?: Component
	/** A number, or a short text such as `3/7` (running of total). */
	count?: number | string
	disabled?: boolean
}

/**
 * Tabs over one panel: the default slot gets the active value and renders it.
 * Without a default slot it is only the tab list (routes render their own view).
 */
const props = withDefaults(
	defineProps<{
		tabs: readonly AuTab<T>[]
		/** Required: names the tab list. */
		label: string
		/** `center` puts the tabs in the middle of the rule, for a page's top-level switch. */
		align?: 'start' | 'center'
		/** `caps`: uppercase, tracked labels with the active one in the accent, for a page heading. */
		variant?: 'default' | 'caps'
		class?: HTMLAttributes['class']
	}>(),
	{ align: 'start', variant: 'default', class: undefined },
)

const model = defineModel<T>({ required: true })

const id = useId()
const tabId = (value: string) => `${id}-tab-${value.replace(/\s/g, '_')}`
const panelId = `${id}-panel`

const list = ref<HTMLElement | null>(null)

// Arrow keys select as they move, the automatic activation of the ARIA pattern.
const { onKeydown } = useRovingFocus(list, {
	selector: '[role="tab"]',
	onMove: (item) => (model.value = item.dataset.value as T),
})

// The indicator slides under the active tab. Measured, since tabs size to their labels.
const indicator = ref<{ x: number; width: number } | null>(null)
const settled = ref(false)

function measure() {
	const tab = list.value?.querySelector<HTMLElement>('[aria-selected="true"]')
	indicator.value = tab ? { x: tab.offsetLeft, width: tab.offsetWidth } : null
}

watch([model, () => props.tabs], measure, { flush: 'post', deep: true })

let observer: ResizeObserver | undefined
onMounted(() => {
	measure()
	// The first position is set without sliding there from the edge.
	void nextTick(() => requestAnimationFrame(() => (settled.value = true)))
	if (typeof ResizeObserver !== 'undefined' && list.value) {
		observer = new ResizeObserver(measure)
		observer.observe(list.value)
	}
})
onScopeDispose(() => observer?.disconnect())
</script>

<template>
	<div :class="cn('flex min-w-0 flex-col', props.class)">
		<div
			ref="list"
			role="tablist"
			:aria-label="label"
			:class="cn(
				'relative flex shrink-0 gap-5 overflow-x-auto overflow-y-hidden border-b border-line',
				align === 'center' && 'justify-center',
			)"
			@keydown="onKeydown"
		>
			<button
				v-for="tab in tabs"
				:id="tabId(tab.value)"
				:key="tab.value"
				type="button"
				role="tab"
				:data-value="tab.value"
				:aria-selected="tab.value === model"
				:aria-controls="$slots.default ? panelId : undefined"
				:tabindex="tab.value === model ? 0 : -1"
				:disabled="tab.disabled"
				:class="cn(
					`flex h-10 shrink-0 cursor-pointer items-center gap-2 text-sm whitespace-nowrap text-ink-muted -outline-offset-2
					transition duration-fast ease-out
					hover:text-ink active:scale-97
					disabled:cursor-not-allowed disabled:opacity-50
					aria-selected:text-ink-strong
					pointer-coarse:h-11`,
					variant === 'caps' && 'px-1 text-xs font-semibold tracking-widest uppercase aria-selected:text-accent',
				)"
				@click="model = tab.value"
			>
				<AuIcon
					v-if="tab.icon"
					:icon="tab.icon"
					size="sm"
				/>
				{{ tab.label }}
				<span
					v-if="tab.count !== undefined"
					:class="cn('au-metric text-2xs text-ink-muted', variant === 'caps' && 'tracking-normal normal-case')"
				>{{ tab.count }}</span>
			</button>
			<span
				v-if="indicator"
				aria-hidden="true"
				:class="cn(
					'pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-pill bg-accent',
					settled && 'transition-[translate,width] duration-base ease-bounce',
				)"
				:style="{ translate: `${indicator.x}px 0`, width: `${indicator.width}px` }"
			/>
		</div>
		<div
			v-if="$slots.default"
			:id="panelId"
			role="tabpanel"
			:aria-labelledby="tabId(model)"
			tabindex="0"
			class="min-w-0 pt-4 -outline-offset-2"
		>
			<slot :value="model" />
		</div>
	</div>
</template>
