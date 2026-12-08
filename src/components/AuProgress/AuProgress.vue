<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

const props = withDefaults(
	defineProps<{
		value: number
		max?: number
		/** Names the bar; leave it out only when visible text next to it already does. */
		label?: string
		tone?: 'accent' | 'success' | 'warning' | 'danger'
		class?: HTMLAttributes['class']
	}>(),
	{ max: 100, label: undefined, tone: 'accent', class: undefined },
)

const fraction = computed(() => (props.max > 0 ? Math.min(1, Math.max(0, props.value / props.max)) : 0))

const TONES = {
	accent: 'bg-accent',
	success: 'bg-success',
	warning: 'bg-warning',
	danger: 'bg-danger',
} as const
</script>

<template>
	<div
		role="progressbar"
		:aria-valuenow="value"
		:aria-valuemin="0"
		:aria-valuemax="max"
		:aria-label="label"
		:class="cn('h-1 w-full overflow-hidden rounded-pill bg-line', props.class)"
	>
		<!-- Scaled, not resized: the bar moves with transform only. -->
		<div
			:class="cn('h-full origin-left transition-transform duration-slow ease-out rtl:origin-right', TONES[tone])"
			:style="{ transform: `scaleX(${fraction})` }"
		/>
	</div>
</template>
