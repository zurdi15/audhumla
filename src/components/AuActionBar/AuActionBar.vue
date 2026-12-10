<script setup lang="ts">
import { onMounted, onScopeDispose, ref, useSlots, watch, type Component, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { publishHeight } from '../internal/publishHeight'

/**
 * The actions of a long screen, kept within thumb's reach while the content
 * scrolls under them.
 *
 * Sticky, not fixed: it stays in the flow, so it never covers the end of the
 * content. Put it last in the scrolling content with nothing below it but
 * `--au-dock-bottom`: any extra space after it (a container's bottom padding)
 * shows up as a jump when the scroll reaches the end, because a sticky element
 * goes back to its place in the flow there.
 *
 * Under the bottom nav, never over it (`z-sticky`): where the two meet, the nav
 * is the chrome that stays. With the nav in the flow after the scroller there
 * is nothing to overlap: the scroller ends where the nav starts.
 *
 * While a sticky bar is mounted its height is published as
 * `--au-action-bar-height`, so toasts float above it instead of over its
 * buttons.
 *
 * Slots: `default` holds the main actions, at the end. `start` holds what goes
 * at the other end (a Back button, a count). `status` is a line about what the
 * actions will act on, such as a destination path: between both ends on wide
 * screens, and on phones a row of its own above the buttons, where it gets the
 * whole width instead of what two buttons leave.
 */
const props = withDefaults(
	defineProps<{
		/** Off: an ordinary footer row, same look. */
		sticky?: boolean
		/** Where the default slot's actions go when there is no `start` or `status`. */
		align?: 'start' | 'center' | 'end' | 'between'
		as?: string | Component
		class?: HTMLAttributes['class']
	}>(),
	{ sticky: true, align: 'end', as: 'div', class: undefined },
)

const slots = useSlots()

const root = ref<HTMLElement | { $el: HTMLElement } | null>(null)
let release: (() => void) | undefined
function track() {
	release?.()
	release = undefined
	const value = root.value
	const element = value instanceof HTMLElement ? value : value?.$el
	if (props.sticky && element instanceof HTMLElement) release = publishHeight('--au-action-bar-height', element)
}
onMounted(track)
watch(() => props.sticky, track, { flush: 'post' })
onScopeDispose(() => release?.())

const ALIGN = {
	start: 'justify-start',
	center: 'justify-center',
	end: 'justify-end',
	between: 'justify-between',
} as const
</script>

<template>
	<component
		:is="as"
		ref="root"
		data-au-action-bar
		:class="cn(
			'flex min-w-0 flex-wrap items-center gap-2 border-t border-line bg-canvas px-4 au-safe-pb pt-3',
			sticky && 'sticky bottom-(--au-dock-bottom) z-sticky au-dock-skirt',
			!slots.start && !slots.status && ALIGN[align],
			props.class,
		)"
	>
		<template v-if="slots.start || slots.status">
			<div
				v-if="slots.start"
				class="flex shrink-0 items-center gap-2"
				data-au-action-bar-start
			>
				<slot name="start" />
			</div>
			<div
				v-if="slots.status"
				class="min-w-0 basis-full text-sm text-ink-muted max-sm:order-first sm:flex-1 sm:basis-0"
				data-au-action-bar-status
			>
				<slot name="status" />
			</div>
			<div class="ms-auto flex shrink-0 items-center gap-2">
				<slot />
			</div>
		</template>
		<slot v-else />
	</component>
</template>
