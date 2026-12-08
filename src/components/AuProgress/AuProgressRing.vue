<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

const props = withDefaults(
	defineProps<{
		value: number
		max?: number
		label?: string
		/** Size it with `size-*` through `class`; the stroke scales with it. */
		class?: HTMLAttributes['class']
	}>(),
	{ max: 100, label: undefined, class: undefined },
)

const RADIUS = 9
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const fraction = computed(() => (props.max > 0 ? Math.min(1, Math.max(0, props.value / props.max)) : 0))
</script>

<template>
	<svg
		viewBox="0 0 24 24"
		role="progressbar"
		:aria-valuenow="value"
		:aria-valuemin="0"
		:aria-valuemax="max"
		:aria-label="label"
		:class="cn('size-4 shrink-0 -rotate-90', props.class)"
	>
		<circle
			cx="12"
			cy="12"
			:r="RADIUS"
			fill="none"
			class="stroke-line"
			stroke-width="3"
		/>
		<circle
			cx="12"
			cy="12"
			:r="RADIUS"
			fill="none"
			class="stroke-accent transition-[stroke-dashoffset] duration-slow ease-out"
			stroke-width="3"
			stroke-linecap="round"
			:stroke-dasharray="CIRCUMFERENCE"
			:stroke-dashoffset="CIRCUMFERENCE * (1 - fraction)"
		/>
	</svg>
</template>
