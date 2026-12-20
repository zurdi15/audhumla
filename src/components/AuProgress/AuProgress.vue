<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

const props = withDefaults(
	defineProps<{
		/** Leave it out (or pass `indeterminate`) while the total is unknown. */
		value?: number
		max?: number
		/** Work under way with no measure yet: a segment crosses the track. */
		indeterminate?: boolean
		/**
		 * Work under way that moves slowly (a large upload): a light sweeps along the filled
		 * part now and then, so the bar shows it is alive between two steps of the value.
		 */
		live?: boolean
		size?: 'sm' | 'md'
		/** Names the bar; leave it out only when visible text next to it already does. */
		label?: string
		tone?: 'accent' | 'success' | 'warning' | 'danger'
		/**
		 * Tones the bar by how full it is, for a budget or a quota: success, warning from 80 %,
		 * danger from 100 %. Pass the two fractions to move them (a disk is in danger well before
		 * it is full). Overrides `tone`.
		 */
		thresholds?: boolean | { warning: number; danger: number }
		class?: HTMLAttributes['class']
	}>(),
	{ value: undefined, max: 100, indeterminate: false, live: false, size: 'sm', label: undefined, tone: 'accent', thresholds: false, class: undefined },
)

const unknown = computed(() => props.indeterminate || props.value === undefined)
const fraction = computed(() =>
	props.max > 0 && props.value !== undefined ? Math.min(1, Math.max(0, props.value / props.max)) : 0,
)

const activeTone = computed(() => {
	if (!props.thresholds) return props.tone
	const { warning, danger } = props.thresholds === true ? { warning: 0.8, danger: 1 } : props.thresholds
	if (fraction.value >= danger) return 'danger'
	return fraction.value >= warning ? 'warning' : 'success'
})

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
		:aria-valuenow="unknown ? undefined : value"
		:aria-valuemin="0"
		:aria-valuemax="max"
		:aria-label="label"
		:class="cn('w-full overflow-hidden rounded-pill bg-line', size === 'md' ? 'h-2' : 'h-1', props.class)"
	>
		<!-- Scaled, not resized: the bar moves with transform only. -->
		<div
			v-if="unknown"
			data-au-motion="essential"
			:class="cn('h-full w-1/3 animate-indeterminate rounded-pill', TONES[activeTone])"
		/>
		<div
			v-else
			:class="cn(
				'h-full origin-left transition-transform duration-slow ease-out rtl:origin-right',
				live && 'relative overflow-hidden',
				TONES[activeTone],
			)"
			:style="{ transform: `scaleX(${fraction})` }"
		>
			<!-- Inside the scaled fill, so the sweep crosses what is done whatever its length. -->
			<span
				v-if="live"
				data-au-progress-sheen
				class="absolute inset-y-0 inset-s-0 w-1/2 animate-sheen au-sheen rtl:[--au-sheen-dir:-1]"
			/>
		</div>
	</div>
</template>
