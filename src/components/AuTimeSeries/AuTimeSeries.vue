<script lang="ts">
import type { AuSeriesTone } from './geometry'

export interface AuTimeSeriesSeries {
	label: string
	/** Values aligned with `times`; `null` is a gap, drawn as a break in the line. */
	values: (number | null)[]
	tone?: AuSeriesTone
	/** The range around each value (min and max of an aggregated bucket), drawn as a band. */
	min?: (number | null)[]
	max?: (number | null)[]
	/** Fills from the line down to the bottom of the scale, for a running total. */
	area?: boolean
}
</script>

<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { BOX, bandPath, extent, linePath, nearestIndex, niceTicks, project, timeFormat, timeTicks } from './geometry'
import { SERIES_ORDER, SERIES_TONES } from './tones'

/**
 * Values over time, one or more series, drawn in SVG with the theme's chart colours, so it
 * follows the colour scheme with no repaint. A gap in the data is a break in the line, and a
 * series with `min` and `max` gets a band around it (one with `area`, a fill down to the axis).
 * Dragging a finger (or hovering, or the arrow keys once focused) reads the values at a moment
 * in the legend; vertical drags still scroll the page.
 */
const props = withDefaults(
	defineProps<{
		/** Milliseconds since the epoch, ascending. */
		times: readonly number[]
		series: readonly AuTimeSeriesSeries[]
		/** Names the chart for assistive tech. */
		label: string
		/** Appended to values on the axis and in the legend, such as `%`. */
		unit?: string
		/** Formats a value; overrides `unit`. */
		format?: (value: number) => string
		/** Formats the axis alone: round ticks can go without the decimals a reading needs. */
		tickFormat?: (value: number) => string
		/** Pin the value axis; left out, it fits the data. */
		min?: number
		max?: number
		/** Pin the time axis, in milliseconds; left out, it spans the data. */
		start?: number
		end?: number
		/** Height of the plot; size it with `h-*`. */
		plotClass?: HTMLAttributes['class']
		class?: HTMLAttributes['class']
	}>(),
	{
		unit: '',
		format: undefined,
		tickFormat: undefined,
		min: undefined,
		max: undefined,
		start: undefined,
		end: undefined,
		plotClass: undefined,
		class: undefined,
	},
)

const messages = useAudhumlaMessages()

const numberFormat = computed(() => new Intl.NumberFormat(messages.value.locale, { maximumFractionDigits: 1 }))
function formatValue(value: number | null | undefined): string {
	if (value === null || value === undefined || !Number.isFinite(value)) return '–'
	return props.format ? props.format(value) : `${numberFormat.value.format(value)}${props.unit}`
}

const toned = computed(() =>
	props.series.map((s, i) => ({ ...s, tone: s.tone ?? SERIES_ORDER[i % SERIES_ORDER.length]! })),
)

const xScale = computed(() => ({
	lo: props.start ?? props.times[0] ?? 0,
	hi: props.end ?? props.times[props.times.length - 1] ?? 1,
}))

const yTicks = computed(() => {
	const fit = extent(props.series)
	const lo = props.min ?? fit?.lo ?? 0
	const hi = props.max ?? fit?.hi ?? 1
	return niceTicks(lo, hi)
})
const yScale = computed(() => ({ lo: yTicks.value[0]!, hi: yTicks.value[yTicks.value.length - 1]! }))
const empty = computed(() => props.times.length < 2 || extent(props.series) === null)

const paths = computed(() =>
	toned.value.map((s) => ({
		tone: s.tone,
		line: linePath(props.times, s.values, xScale.value, yScale.value),
		band: s.min && s.max
			? bandPath(props.times, s.max, s.min, xScale.value, yScale.value)
			: s.area
				? bandPath(props.times, s.values, s.values.map((v) => (v === null ? null : yScale.value.lo)), xScale.value, yScale.value)
				: '',
	})),
)

const yLabels = computed(() =>
	yTicks.value.map((tick) => ({ tick, text: props.tickFormat ? props.tickFormat(tick) : formatValue(tick), top: 100 - project(tick, yScale.value) / (BOX / 100) })),
)
const widestY = computed(() => yLabels.value.reduce((a, b) => (b.text.length > a.length ? b.text : a), ''))

const xLabels = computed(() => {
	const { lo, hi } = xScale.value
	const formatter = timeFormat(hi - lo, messages.value.locale)
	const ticks = timeTicks(lo, hi)
	return ticks.map((t, i) => ({
		t,
		text: formatter.format(t),
		left: project(t, xScale.value) / (BOX / 100),
		align: i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'center',
	}))
})

// ── reading a moment ──────────────────────────────────────────────────────
const index = ref<number | null>(null)
const plot = ref<HTMLElement | null>(null)

function readAt(clientX: number) {
	const box = plot.value?.getBoundingClientRect()
	if (!box || box.width === 0 || props.times.length === 0) return
	const fraction = Math.min(1, Math.max(0, (clientX - box.left) / box.width))
	const { lo, hi } = xScale.value
	index.value = nearestIndex(props.times, lo + fraction * (hi - lo))
}
function onPointer(event: PointerEvent) {
	if (empty.value) return
	readAt(event.clientX)
}
function clear() {
	index.value = null
}
function onKey(event: KeyboardEvent) {
	if (empty.value) return
	const last = props.times.length - 1
	if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
		event.preventDefault()
		const step = event.key === 'ArrowLeft' ? -1 : 1
		index.value = Math.min(last, Math.max(0, (index.value ?? last) + step))
	} else if (event.key === 'Home' || event.key === 'End') {
		event.preventDefault()
		index.value = event.key === 'Home' ? 0 : last
	} else if (event.key === 'Escape') {
		clear()
	}
}

/** The moment the legend reads: the one touched, else the newest value of each series. */
const readout = computed(() =>
	toned.value.map((s) => {
		if (index.value !== null) return formatValue(s.values[index.value])
		for (let i = s.values.length - 1; i >= 0; i -= 1) {
			const v = s.values[i]
			if (v !== null && v !== undefined) return formatValue(v)
		}
		return formatValue(null)
	}),
)
const readTime = computed(() => {
	if (index.value === null) return ''
	const { lo, hi } = xScale.value
	return timeFormat(hi - lo, messages.value.locale, true).format(props.times[index.value])
})
const marker = computed(() => {
	if (index.value === null) return null
	const i = index.value
	return {
		left: project(props.times[i]!, xScale.value) / (BOX / 100),
		dots: toned.value
			.map((s) => ({ tone: s.tone, value: s.values[i] }))
			.filter((d): d is { tone: AuSeriesTone; value: number } => d.value !== null && d.value !== undefined)
			.map((d) => ({ tone: d.tone, top: 100 - project(d.value, yScale.value) / (BOX / 100) })),
	}
})
</script>

<template>
	<figure
		:aria-label="label"
		:class="cn('m-0 grid min-w-0 gap-2', props.class)"
	>
		<figcaption class="flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
			<span
				v-for="(s, i) in toned"
				:key="s.label"
				class="inline-flex items-center gap-1.5"
			>
				<span
					aria-hidden="true"
					:class="cn('inline-block size-2 rounded-pill', SERIES_TONES[s.tone].bg)"
				/>
				<span>{{ s.label }}</span>
				<span class="au-metric text-ink">{{ readout[i] }}</span>
			</span>
			<span
				v-if="readTime"
				class="ms-auto au-metric"
			>{{ readTime }}</span>
		</figcaption>

		<div class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
			<div
				aria-hidden="true"
				class="relative au-metric text-2xs text-ink-faint"
			>
				<span class="invisible block whitespace-nowrap">{{ widestY }}</span>
				<span
					v-for="y in yLabels"
					:key="y.tick"
					class="absolute inset-e-0 -translate-y-1/2 whitespace-nowrap"
					:style="{ top: `${y.top}%` }"
				>{{ y.text }}</span>
			</div>

			<div
				ref="plot"
				role="img"
				:tabindex="empty ? -1 : 0"
				:aria-label="label"
				:class="cn('relative h-40 touch-pan-y rounded-inner outline-none focus-visible:ring-2 focus-visible:ring-focus', plotClass)"
				@pointerdown="onPointer"
				@pointermove="onPointer"
				@pointerleave="clear"
				@pointercancel="clear"
				@keydown="onKey"
				@blur="clear"
			>
				<svg
					aria-hidden="true"
					class="absolute inset-0 size-full animate-fade-in overflow-visible"
					:viewBox="`0 0 ${BOX} ${BOX}`"
					preserveAspectRatio="none"
				>
					<line
						v-for="y in yLabels"
						:key="y.tick"
						x1="0"
						:x2="BOX"
						:y1="(y.top / 100) * BOX"
						:y2="(y.top / 100) * BOX"
						class="stroke-chart-grid"
						stroke-width="1"
						vector-effect="non-scaling-stroke"
					/>
					<template v-if="!empty">
						<path
							v-for="(p, i) in paths"
							v-show="p.band"
							:key="`band-${i}`"
							:d="p.band"
							:class="cn('opacity-15', SERIES_TONES[p.tone].fill)"
						/>
						<path
							v-for="(p, i) in paths"
							:key="`line-${i}`"
							:d="p.line"
							fill="none"
							stroke-width="1.75"
							stroke-linejoin="round"
							stroke-linecap="round"
							vector-effect="non-scaling-stroke"
							:class="SERIES_TONES[p.tone].stroke"
						/>
					</template>
				</svg>
				<p
					v-if="empty"
					class="absolute inset-0 grid place-items-center text-xs text-ink-faint"
				>
					{{ messages.noData }}
				</p>
				<template v-if="marker">
					<span
						aria-hidden="true"
						class="absolute inset-y-0 w-px -translate-x-1/2 bg-line-strong"
						:style="{ left: `${marker.left}%` }"
					/>
					<span
						v-for="(d, i) in marker.dots"
						:key="i"
						aria-hidden="true"
						:class="cn('absolute size-2 -translate-1/2 rounded-pill ring-2 ring-surface', SERIES_TONES[d.tone].bg)"
						:style="{ left: `${marker.left}%`, top: `${d.top}%` }"
					/>
				</template>
			</div>

			<span />
			<div
				aria-hidden="true"
				class="relative h-4 au-metric text-2xs text-ink-faint"
			>
				<span
					v-for="x in xLabels"
					:key="x.t"
					:class="cn(
						'absolute top-0 whitespace-nowrap',
						x.align === 'center' && '-translate-x-1/2',
						x.align === 'end' && '-translate-x-full',
					)"
					:style="{ left: `${x.left}%` }"
				>{{ x.text }}</span>
			</div>
		</div>
	</figure>
</template>
