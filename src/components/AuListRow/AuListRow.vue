<script lang="ts">
import type { Component } from 'vue'

export type AuListRowActionTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

/** What swiping a row runs, and the button that runs it without swiping. */
export interface AuListRowAction {
	label: string
	icon?: Component
	tone?: AuListRowActionTone
	onAction: () => void
}
</script>

<script setup lang="ts">
import { Comment, computed, ref, useAttrs, type FunctionalComponent, type HTMLAttributes } from 'vue'

import { useSwipeAction } from '../../behaviors/useSwipeAction'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import { ChevronRightGlyph } from '../icons'

/**
 * A row that is one big target: a leading visual, a label with an optional second line,
 * trailing content and an optional chevron. A button by default; `as` makes it a link or a
 * RouterLink (pass `to` as an attribute). The default slot sits under the label for extra lines.
 *
 * `leadingAction` and `trailingAction` add swipe actions on touch screens: drag the row right
 * for the leading one, left for the trailing one, past 40% of its width, and let go. Each is
 * also a button that keyboard and screen reader users reach after the row.
 */
const props = withDefaults(
	defineProps<{
		label: string
		sublabel?: string
		/** Shows a chevron after the content, the cue that the row leads somewhere. */
		chevron?: boolean
		/** Swiping right (towards the end) runs it. */
		leadingAction?: AuListRowAction
		/** Swiping left (towards the start) runs it. */
		trailingAction?: AuListRowAction
		as?: string | Component
		class?: HTMLAttributes['class']
	}>(),
	{
		sublabel: undefined,
		chevron: false,
		leadingAction: undefined,
		trailingAction: undefined,
		as: 'button',
		class: undefined,
	},
)

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()

// Without swipe actions the row is the root, as it always was; with them a clipping frame
// holds the row over the coloured backdrop the swipe uncovers.
// The v-if placeholders of the frame-only parts are dropped, so the row stays a single root.
const Passthrough: FunctionalComponent = (_, { slots }) => {
	const nodes = (slots.default?.() ?? []).filter((node) => node.type !== Comment)
	return nodes.length === 1 ? nodes[0] : nodes
}
const swipeable = computed(() => Boolean(props.leadingAction || props.trailingAction))

const row = ref<HTMLElement | { $el: HTMLElement } | null>(null)
const rowElement = computed<HTMLElement | null>(() => {
	const value = row.value
	return value && '$el' in value ? value.$el : value
})

const TRIGGER_RATIO = 0.4

const swipe = useSwipeAction({
	target: rowElement,
	enabled: swipeable,
	threshold: () => (rowElement.value?.offsetWidth ?? 0) * TRIGGER_RATIO || 72,
	// Getters: the actions may arrive or go after setup, and a side without one does not drag.
	get onSwipeRight() {
		const action = props.leadingAction
		return action ? () => action.onAction() : undefined
	},
	get onSwipeLeft() {
		const action = props.trailingAction
		return action ? () => action.onAction() : undefined
	},
})

const active = computed(() =>
	swipe.direction.value === 'right' ? props.leadingAction : swipe.direction.value === 'left' ? props.trailingAction : undefined,
)

const BACKDROPS: Record<AuListRowActionTone, string> = {
	neutral: 'bg-surface-sunken text-ink',
	accent: 'bg-accent text-on-accent',
	success: 'bg-success text-on-state',
	warning: 'bg-warning text-on-state',
	danger: 'bg-danger text-on-state',
	info: 'bg-info text-on-state',
}

const backdropOf = (action: AuListRowAction | undefined) => BACKDROPS[action?.tone ?? NEUTRAL]
const NEUTRAL: AuListRowActionTone = 'neutral'

const actions = computed(() => [props.leadingAction, props.trailingAction].filter((action) => action !== undefined))
</script>

<template>
	<component
		:is="swipeable ? 'div' : Passthrough"
		:class="swipeable ? 'relative isolate w-full overflow-hidden rounded-card' : undefined"
	>
		<div
			v-if="swipeable"
			aria-hidden="true"
			:class="cn(
				'absolute inset-0 flex items-center px-5 transition-opacity duration-fast ease-out',
				swipe.direction.value === 'left' ? 'justify-end' : 'justify-start',
				backdropOf(active),
				active ? 'opacity-100' : 'opacity-0',
			)"
		>
			<span
				:class="cn(
					'flex items-center gap-2 text-sm font-medium transition-transform duration-base ease-bounce',
					swipe.armed.value ? 'scale-110' : 'scale-90',
				)"
			>
				<AuIcon
					v-if="active?.icon"
					:icon="active.icon"
				/>
				{{ active?.label }}
			</span>
		</div>
		<component
			:is="as"
			ref="row"
			v-bind="attrs"
			:type="as === 'button' ? 'button' : undefined"
			:style="swipeable ? swipe.style.value : undefined"
			:class="cn(
				'flex w-full cursor-pointer items-center gap-3 rounded-card border border-line bg-surface p-3.5 text-start',
				'transition-colors duration-fast ease-out hover:bg-surface-sunken',
				swipeable && 'relative touch-pan-y',
				props.class,
			)"
		>
			<slot name="leading" />
			<span class="block min-w-0 flex-1">
				<span class="block truncate text-base font-medium text-ink">{{ label }}</span>
				<span
					v-if="sublabel"
					class="block truncate text-sm text-ink-muted"
				>{{ sublabel }}</span>
				<slot />
			</span>
			<slot name="trailing" />
			<AuIcon
				v-if="chevron"
				:icon="ChevronRightGlyph"
				class="shrink-0 text-ink-faint"
			/>
		</component>
		<template v-if="swipeable">
			<button
				v-for="action in actions"
				:key="action.label"
				type="button"
				:class="cn(
					'sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:inset-e-2 focus-visible:top-1/2',
					'focus-visible:-translate-y-1/2 focus-visible:rounded-ctl focus-visible:px-3 focus-visible:py-1.5 focus-visible:text-sm',
					backdropOf(action),
				)"
				@click="action.onAction()"
			>
				{{ action.label }}
			</button>
		</template>
	</component>
</template>
