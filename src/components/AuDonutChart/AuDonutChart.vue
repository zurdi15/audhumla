<script lang="ts">
import type { AuSeriesTone } from '../AuTimeSeries/geometry'

export interface AuDonutItem {
	label: string
	value: number
	tone?: AuSeriesTone
	/** A CSS colour over `tone`: data an app owns, such as a category's. */
	color?: string | null
}
</script>

<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { toCssColor } from '../../utils/color'
import { SERIES_ORDER, SERIES_TONES } from '../AuTimeSeries/tones'
import { CIRCUMFERENCE, RADIUS, donutArcs } from './geometry'

/**
 * Parts of a whole as a ring, the total in the middle and a legend underneath with each part's
 * value and share. Pointing at a slice or its row (or focusing the row) puts that part in the
 * middle and dims the rest. The ring fades in slice by slice on mount.
 */
const props = withDefaults(
	defineProps<{
		items: readonly AuDonutItem[]
		/** Names the chart for assistive tech. */
		label: string
		/** Formats a value in the middle and in the legend. */
		format?: (value: number) => string
		/** Under the total in the middle, such as "spent". */
		totalLabel?: string
		/** The legend's rows: off for a ring on its own. */
		legend?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ format: undefined, totalLabel: undefined, legend: true, class: undefined },
)

const messages = useAudhumlaMessages()
const numberFormat = computed(() => new Intl.NumberFormat(messages.value.locale, { maximumFractionDigits: 1 }))
const percent = computed(() => new Intl.NumberFormat(messages.value.locale, { style: 'percent', maximumFractionDigits: 0 }))
function formatValue(value: number): string {
	return props.format ? props.format(value) : numberFormat.value.format(value)
}

const total = computed(() => props.items.reduce((sum, item) => sum + Math.max(0, item.value), 0))
const arcs = computed(() => donutArcs(props.items.map((item) => item.value)))
const slices = computed(() =>
	props.items.map((item, i) => {
		const css = toCssColor(item.color)
		const tone = item.tone ?? SERIES_ORDER[i % SERIES_ORDER.length]!
		return {
			...item,
			arc: arcs.value[i]!,
			css,
			stroke: css ? undefined : SERIES_TONES[tone].stroke,
			bg: css ? undefined : SERIES_TONES[tone].bg,
		}
	}),
)
const empty = computed(() => total.value === 0)

const active = ref<number | null>(null)
const middle = computed(() => {
	const slice = active.value === null ? undefined : slices.value[active.value]
	if (!slice) return { value: formatValue(total.value), caption: props.totalLabel ?? '' }
	return { value: formatValue(slice.value), caption: `${slice.label} · ${percent.value.format(slice.arc.share)}` }
})
</script>

<template>
	<figure
		:aria-label="label"
		:class="cn('m-0 grid min-w-0 justify-items-center gap-4', props.class)"
	>
		<div class="relative aspect-square w-full max-w-60">
			<svg
				role="img"
				:aria-label="label"
				viewBox="0 0 100 100"
				class="size-full -rotate-90 animate-pop-in"
			>
				<circle
					cx="50"
					cy="50"
					:r="RADIUS"
					fill="none"
					stroke-width="12"
					class="stroke-chart-grid"
				/>
				<template v-if="!empty">
					<circle
						v-for="(slice, i) in slices"
						v-show="slice.arc.length > 0"
						:key="`${i}-${slice.label}`"
						data-testid="donut-slice"
						cx="50"
						cy="50"
						:r="RADIUS"
						fill="none"
						stroke-width="12"
						:stroke-dasharray="`${slice.arc.length} ${CIRCUMFERENCE}`"
						:stroke-dashoffset="-slice.arc.start"
						:class="cn(
							'animate-fade-in transition-opacity duration-base',
							slice.stroke,
							active !== null && active !== i && 'opacity-30',
						)"
						:style="{ stroke: slice.css, animationDelay: `${Math.min(i, 8) * 60}ms` }"
						@pointerenter="active = i"
						@pointerleave="active = null"
					/>
				</template>
			</svg>
			<div class="pointer-events-none absolute inset-[22%] grid place-content-center text-center">
				<p
					v-if="empty"
					class="text-xs text-ink-faint"
				>
					{{ messages.noData }}
				</p>
				<template v-else>
					<p
						data-testid="donut-value"
						class="au-metric text-lg font-semibold text-ink"
					>
						{{ middle.value }}
					</p>
					<p
						v-if="middle.caption"
						class="truncate text-xs text-ink-muted"
					>
						{{ middle.caption }}
					</p>
				</template>
			</div>
		</div>

		<ul
			v-if="legend && !empty"
			class="m-0 grid w-full max-w-sm list-none gap-0.5 p-0 text-sm"
		>
			<li
				v-for="(slice, i) in slices"
				:key="`${i}-${slice.label}`"
				tabindex="0"
				:class="cn(
					'flex min-w-0 items-center gap-2 rounded-inner px-1.5 py-0.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus',
					active === i && 'bg-surface-sunken',
				)"
				@pointerenter="active = i"
				@pointerleave="active = null"
				@focus="active = i"
				@blur="active = null"
			>
				<span
					aria-hidden="true"
					:class="cn('inline-block size-2 shrink-0 rounded-pill', slice.bg)"
					:style="slice.css ? { backgroundColor: slice.css } : undefined"
				/>
				<span class="min-w-0 flex-1 truncate text-ink-muted">{{ slice.label }}</span>
				<span class="au-metric text-ink">{{ formatValue(slice.value) }}</span>
				<span class="w-9 text-end au-metric text-xs text-ink-faint">{{ percent.format(slice.arc.share) }}</span>
			</li>
		</ul>
	</figure>
</template>
