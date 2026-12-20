<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { BOX, extent, linePath } from '../AuTimeSeries/geometry'
import type { AuSeriesTone } from '../AuTimeSeries/geometry'
import { SERIES_TONES } from '../AuTimeSeries/tones'

/**
 * A trend in a line, no axes: the last minutes of a metric beside its number. Size it with
 * `h-*` and `w-*`. Decorative unless it gets a `label`; `null` values are gaps.
 */
const props = withDefaults(
	defineProps<{
		values: (number | null)[]
		tone?: AuSeriesTone
		/** Pin the range (0 and 100 for a percentage); left out, it fits the values. */
		min?: number
		max?: number
		/** Fills the area under the line. */
		area?: boolean
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ tone: 'chart-1', min: undefined, max: undefined, area: true, label: undefined, class: undefined },
)

// A little headroom so a flat line at the top or bottom does not get cut in half by the edge.
const PAD = 0.06

const geometry = computed(() => {
	const xs = props.values.map((_, i) => i)
	const fit = extent([{ values: props.values }])
	if (!fit || props.values.length < 2) return null
	let lo = props.min ?? fit.lo
	let hi = props.max ?? fit.hi
	if (hi === lo) {
		lo -= 1
		hi += 1
	}
	const span = hi - lo
	const y = { lo: lo - span * PAD, hi: hi + span * PAD }
	const x = { lo: 0, hi: Math.max(1, xs.length - 1) }
	const line = linePath(xs, props.values, x, y)
	// The area closes each run of the line down to the baseline.
	const area = line
		.split('M')
		.filter(Boolean)
		.map((run) => {
			const points = run.split('L')
			const first = points[0]!.split(' ')[0]
			const last = points[points.length - 1]!.split(' ')[0]
			return `M${run}L${last} ${BOX}L${first} ${BOX}Z`
		})
		.join('')
	return { line, area }
})
</script>

<template>
	<svg
		:role="label ? 'img' : undefined"
		:aria-label="label"
		:aria-hidden="label ? undefined : 'true'"
		:viewBox="`0 0 ${BOX} ${BOX}`"
		preserveAspectRatio="none"
		:class="cn('block h-8 w-24 shrink-0 overflow-visible', props.class)"
	>
		<template v-if="geometry">
			<path
				v-if="area"
				:d="geometry.area"
				:class="cn('opacity-15', SERIES_TONES[tone].fill)"
			/>
			<path
				:d="geometry.line"
				fill="none"
				stroke-width="1.5"
				stroke-linejoin="round"
				stroke-linecap="round"
				vector-effect="non-scaling-stroke"
				:class="SERIES_TONES[tone].stroke"
			/>
		</template>
	</svg>
</template>
