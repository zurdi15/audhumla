<script setup lang="ts">
import { onMounted, onScopeDispose, ref, watch, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

/**
 * One line that is never cut short and never wraps: a path, a long file name. When it does
 * not fit, it scrolls past in a loop, resting at its start before each pass and pausing
 * under the pointer. With reduced motion it stays still and scrolls by hand instead.
 *
 * It takes the width its container gives it, so in a flex row or a grid give it room to
 * shrink (`min-w-0`, `minmax(0, 1fr)`): an auto track grows to the whole line instead.
 */
const props = withDefaults(
	defineProps<{
		/** The line. The default slot replaces it for richer content. */
		text?: string
		/** Scrolling speed, in pixels per second. */
		speed?: number
		as?: string
		class?: HTMLAttributes['class']
	}>(),
	{ text: undefined, speed: 32, as: 'span', class: undefined },
)

const root = ref<HTMLElement | null>(null)
const line = ref<HTMLElement | null>(null)
const copy = ref<HTMLElement | null>(null)
const overflowing = ref(false)
const duration = ref(0)

// The pass takes 85% of the cycle; the rest is the pause at the start.
const MOVING_SHARE = 0.85

function measure() {
	if (!root.value || !line.value) return
	overflowing.value = line.value.getBoundingClientRect().width > root.value.getBoundingClientRect().width + 0.5
	// One copy and the gap after it: the distance of a whole pass.
	const travel = copy.value?.getBoundingClientRect().width ?? 0
	duration.value = travel / props.speed / MOVING_SHARE
}

let observer: ResizeObserver | undefined
onMounted(() => {
	measure()
	if (typeof ResizeObserver === 'undefined') return
	observer = new ResizeObserver(() => measure())
	if (root.value) observer.observe(root.value)
	if (line.value) observer.observe(line.value)
})
watch(() => [props.text, props.speed], measure, { flush: 'post' })
onScopeDispose(() => observer?.disconnect())
</script>

<template>
	<component
		:is="as"
		ref="root"
		:class="cn(
			'block min-w-0 overflow-hidden whitespace-nowrap',
			overflowing && 'motion-safe:au-fade-end motion-reduce:overflow-x-auto',
			props.class,
		)"
		:data-overflowing="overflowing ? '' : undefined"
	>
		<span
			:class="cn(
				'inline-flex align-top',
				overflowing && 'animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none rtl:[--au-marquee-dir:-1]',
			)"
			:style="overflowing && duration > 0 ? { animationDuration: `${duration}s` } : undefined"
		>
			<span
				ref="copy"
				:class="cn('shrink-0', overflowing && 'pe-10')"
			>
				<span ref="line"><slot>{{ text }}</slot></span>
			</span>
			<!-- The second copy follows the first in, so the loop has no seam. -->
			<span
				v-if="overflowing"
				class="shrink-0 pe-10 motion-reduce:hidden"
				aria-hidden="true"
			><slot>{{ text }}</slot></span>
		</span>
	</component>
</template>
