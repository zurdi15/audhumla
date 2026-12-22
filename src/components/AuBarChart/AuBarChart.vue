<script lang="ts">
import type { AuSeriesTone } from '../AuTimeSeries/geometry'

export interface AuBarSeries {
	/** Names the series in the legend; a lone series can go without. */
	label?: string
	/** One value per category, aligned with `labels`. */
	values: number[]
	tone?: AuSeriesTone
	/** A CSS colour for the whole series, over `tone`: data an app owns, such as a category's. */
	color?: string
	/** A CSS colour per bar, over `color`: each category its own. */
	colors?: (string | null | undefined)[]
}
</script>

<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { toCssColor } from '../../utils/color'
import { niceTicks } from '../AuTimeSeries/geometry'
import { SERIES_ORDER, SERIES_TONES } from '../AuTimeSeries/tones'

/**
 * Values per category as bars, one or more series side by side or stacked. Drawn in HTML with the
 * theme's chart colours (or the app's own, per series or per bar), so it follows the colour
 * scheme with no repaint. Hovering a category, touching it or moving to it with the arrow keys
 * reads its values in the legend. The bars rise from the baseline on mount, one category after
 * another.
 */
const props = withDefaults(
	defineProps<{
		/** The categories, in order along the axis. */
		labels: readonly string[]
		series: readonly AuBarSeries[]
		/** Names the chart for assistive tech. */
		label: string
		/** One bar per category with the series on top of each other, instead of side by side. */
		stacked?: boolean
		/** Formats a value in the legend, and on the axis unless `tickFormat` does. */
		format?: (value: number) => string
		/** Formats the axis alone: round ticks can go without the decimals a reading needs. */
		tickFormat?: (value: number) => string
		/** Height of the plot; size it with `h-*`. */
		plotClass?: HTMLAttributes['class']
		class?: HTMLAttributes['class']
	}>(),
	{ stacked: false, format: undefined, tickFormat: undefined, plotClass: undefined, class: undefined },
)

const messages = useAudhumlaMessages()
const numberFormat = computed(() => new Intl.NumberFormat(messages.value.locale, { maximumFractionDigits: 1 }))
function formatValue(value: number): string {
	return props.format ? props.format(value) : numberFormat.value.format(value)
}

const painted = computed(() =>
	props.series.map((s, i) => ({
		...s,
		tone: s.tone ?? SERIES_ORDER[i % SERIES_ORDER.length]!,
		css: toCssColor(s.color),
	})),
)

/** The class and style that paint one bar: its own colour, its series', or the series' tone. */
function paint(seriesIndex: number, category: number): { class?: string; style?: Record<string, string> } {
	const s = painted.value[seriesIndex]!
	const own = toCssColor(s.colors?.[category]) ?? s.css
	return own ? { style: { backgroundColor: own } } : { class: SERIES_TONES[s.tone].bg }
}

const value = (s: AuBarSeries, i: number) => Math.max(0, s.values[i] ?? 0)

const top = computed(() => {
	let max = 0
	props.labels.forEach((_, i) => {
		const heights = props.series.map((s) => value(s, i))
		max = Math.max(max, props.stacked ? heights.reduce((a, b) => a + b, 0) : Math.max(0, ...heights))
	})
	return max
})
const empty = computed(() => props.labels.length === 0 || top.value === 0)
/** Counts (every value whole) get whole ticks: no 0.5 trips. */
const whole = computed(() => props.series.every((s) => s.values.every((v) => Number.isInteger(v))))
const ticks = computed(() => {
	const nice = niceTicks(0, top.value || 1)
	if (!whole.value || (nice[1] ?? 1) >= 1) return nice
	return Array.from({ length: Math.ceil(top.value || 1) + 1 }, (_, i) => i)
})
const scaleTop = computed(() => ticks.value[ticks.value.length - 1]!)
const pct = (v: number) => `${(v / scaleTop.value) * 100}%`

const yLabels = computed(() => ticks.value.map((tick) => ({ tick, text: props.tickFormat ? props.tickFormat(tick) : formatValue(tick), top: 100 - (tick / scaleTop.value) * 100 })))
const widestY = computed(() => yLabels.value.reduce((a, b) => (b.text.length > a.length ? b.text : a), ''))

/** Past a dozen categories the names thin out to about eight, the first and the last kept. */
const labelEvery = computed(() => (props.labels.length > 12 ? Math.ceil(props.labels.length / 8) : 1))
const showLabel = (i: number) => i % labelEvery.value === 0 || i === props.labels.length - 1

// ── reading a category ────────────────────────────────────────────────────
const index = ref<number | null>(null)
const plot = ref<HTMLElement | null>(null)

function onPointer(event: PointerEvent) {
	const box = plot.value?.getBoundingClientRect()
	if (empty.value || !box || box.width === 0) return
	const fraction = Math.min(0.999, Math.max(0, (event.clientX - box.left) / box.width))
	index.value = Math.floor(fraction * props.labels.length)
}
function clear() {
	index.value = null
}
function onKey(event: KeyboardEvent) {
	if (empty.value) return
	const last = props.labels.length - 1
	if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
		event.preventDefault()
		const step = event.key === 'ArrowLeft' ? -1 : 1
		index.value = Math.min(last, Math.max(0, (index.value ?? (step > 0 ? -1 : last + 1)) + step))
	} else if (event.key === 'Home' || event.key === 'End') {
		event.preventDefault()
		index.value = event.key === 'Home' ? 0 : last
	} else if (event.key === 'Escape') {
		clear()
	}
}

const legend = computed(() => painted.value.filter((s) => s.label))
const readout = computed(() => {
	const i = index.value
	if (i === null) return null
	return {
		label: props.labels[i] ?? '',
		values: painted.value.map((s, n) => ({ key: n, label: s.label, text: formatValue(value(s, i)), paint: paint(n, i) })),
	}
})
</script>

<template>
	<figure
		:aria-label="label"
		:class="cn('m-0 grid min-w-0 gap-2', props.class)"
	>
		<figcaption class="flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
			<template v-if="readout">
				<span class="font-medium text-ink">{{ readout.label }}</span>
				<span
					v-for="r in readout.values"
					:key="r.key"
					class="inline-flex items-center gap-1.5"
				>
					<span
						aria-hidden="true"
						:class="cn('inline-block size-2 rounded-pill', r.paint.class)"
						:style="r.paint.style"
					/>
					<span v-if="r.label">{{ r.label }}</span>
					<span class="au-metric text-ink">{{ r.text }}</span>
				</span>
			</template>
			<template v-else>
				<span
					v-for="(s, i) in legend"
					:key="i"
					class="inline-flex items-center gap-1.5"
				>
					<span
						aria-hidden="true"
						:class="cn('inline-block size-2 rounded-pill', !s.css && SERIES_TONES[s.tone].bg)"
						:style="s.css ? { backgroundColor: s.css } : undefined"
					/>
					<span>{{ s.label }}</span>
				</span>
			</template>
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
				<span
					v-for="y in yLabels"
					:key="y.tick"
					aria-hidden="true"
					class="absolute inset-x-0 h-px bg-chart-grid"
					:style="{ top: `${y.top}%` }"
				/>
				<p
					v-if="empty"
					class="absolute inset-0 grid place-items-center text-xs text-ink-faint"
				>
					{{ messages.noData }}
				</p>
				<div
					v-else
					aria-hidden="true"
					class="absolute inset-0 flex"
				>
					<div
						v-for="(category, i) in labels"
						:key="`${i}-${category}`"
						data-testid="bar-group"
						:class="cn(
							'relative flex h-full min-w-0 flex-1 items-end justify-center gap-px px-[12%] transition-colors',
							index === i && 'bg-surface-sunken',
							stacked && 'flex-col-reverse items-center justify-start',
						)"
					>
						<template v-if="stacked">
							<span
								v-for="(s, n) in painted"
								v-show="value(s, i) > 0"
								:key="n"
								data-testid="bar"
								:class="cn('block w-full max-w-16 origin-bottom animate-grow-in', n === painted.length - 1 && 'rounded-t-inner', paint(n, i).class)"
								:style="{ ...paint(n, i).style, height: pct(value(s, i)), animationDelay: `${Math.min(i, 12) * 30}ms` }"
							/>
						</template>
						<template v-else>
							<span
								v-for="(s, n) in painted"
								:key="n"
								data-testid="bar"
								:class="cn('block max-w-16 min-w-0 flex-1 origin-bottom animate-grow-in rounded-t-inner', paint(n, i).class)"
								:style="{ ...paint(n, i).style, height: pct(value(s, i)), animationDelay: `${Math.min(i, 12) * 30}ms` }"
							/>
						</template>
					</div>
				</div>
			</div>

			<span />
			<div
				aria-hidden="true"
				class="flex h-4 text-2xs text-ink-faint"
			>
				<span
					v-for="(category, i) in labels"
					:key="`${i}-${category}`"
					class="min-w-0 flex-1 truncate px-0.5 text-center"
				>{{ showLabel(i) ? category : '' }}</span>
			</div>
		</div>
	</figure>
</template>
