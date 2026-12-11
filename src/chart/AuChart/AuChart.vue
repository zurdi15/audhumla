<script setup lang="ts">
import 'uplot/dist/uPlot.min.css'

import uPlot from 'uplot'
import { onBeforeUnmount, onMounted, ref, watch, type HTMLAttributes } from 'vue'

import { COLOR_SCHEME_CHANGE } from '../../behaviors/useColorScheme'
import { cn } from '../../utils/cn'
import { cssVariable, resolveSeriesStroke, type ChartColor } from '../colors'
import { tweenFrame } from '../tween'

/**
 * A line chart of one series over time, drawn on a canvas by uPlot. The axes and grid are there
 * from the first frame, pinned to the extremes of all the points, and only the series is revealed.
 * Touching near a dot opens a tooltip with that exact value. It paints again when the colour scheme
 * changes. The reveal plays once on mount; remount it with a `:key` to replay it.
 */
const props = withDefaults(
	defineProps<{
		points: { date: string; value: number }[]
		color?: ChartColor
		/** Appended to the values on the y axis and in the tooltip, such as ` kg`. */
		suffix?: string
		height?: number
		/** How long the reveal takes, in milliseconds. */
		duration?: number
		class?: HTMLAttributes['class']
	}>(),
	{ color: 'accent', suffix: '', height: 220, duration: 900, class: undefined },
)

interface Tip {
	left: number
	top: number
	below: boolean
	date: string
	value: string
}

const host = ref<HTMLElement | null>(null)
const wrap = ref<HTMLElement | null>(null)
const tooltip = ref<Tip | null>(null)
let chart: uPlot | null = null
let observer: ResizeObserver | null = null
let frame = 0

const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
const requestFrame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame.bind(globalThis) : null
const cancelFrame = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame.bind(globalThis) : () => undefined
const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

function onCursor(u: uPlot) {
	const index = u.cursor.idx
	const point = index == null ? undefined : props.points[index]
	const x = index == null ? undefined : (u.data[0]?.[index] as number | undefined)
	const y = index == null ? undefined : (u.data[1]?.[index] as number | null | undefined)
	if (!wrap.value || point === undefined || x === undefined || y == null) {
		tooltip.value = null
		return
	}
	const over = u.over.getBoundingClientRect()
	const box = wrap.value.getBoundingClientRect()
	const left = over.left - box.left + u.valToPos(x, 'x')
	const top = over.top - box.top + u.valToPos(y, 'y')
	tooltip.value = {
		left: Math.min(Math.max(left, 48), box.width - 48),
		top,
		below: top < 48,
		date: dateFormat.format(new Date(point.date)),
		value: `${point.value}${props.suffix}`,
	}
}

function pinned(values: number[]): [number, number] | undefined {
	if (values.length < 2) return undefined
	const min = Math.min(...values)
	const max = Math.max(...values)
	return min === max ? undefined : [min, max]
}

/** Sized to the longest label as the canvas really draws it, so a suffix never clips the first digit. */
function yAxisSize(self: uPlot, values: string[] | null, axisIndex: number, cycle: number): number {
	const axis = self.axes[axisIndex] as unknown as { _size?: number; font?: string | string[]; ticks?: { size?: number }; gap?: number }
	if (cycle > 1) return axis._size ?? 40
	let size = (axis.ticks?.size ?? 0) + (axis.gap ?? 0)
	const longest = (values ?? []).reduce((acc, value) => (value != null && value.length > acc.length ? value : acc), '')
	if (longest) {
		self.ctx.font = Array.isArray(axis.font) ? axis.font[0]! : axis.font || '12px sans-serif'
		size += self.ctx.measureText(longest).width / (uPlot.pxRatio || 1)
	}
	return Math.ceil(size)
}

function build(animate: boolean) {
	if (!host.value) return
	cancelFrame(frame)
	chart?.destroy()
	tooltip.value = null
	const xs = props.points.map((p) => new Date(p.date).getTime() / 1000)
	const ys = props.points.map((p) => p.value)
	const xRange = pinned(xs)
	const yRange = pinned(ys)
	const muted = cssVariable('--au-ink-faint')
	const grid = { stroke: cssVariable('--au-line') }
	const options: uPlot.Options = {
		width: host.value.clientWidth,
		height: props.height,
		tzDate: (ts: number) => uPlot.tzDate(new Date(ts * 1000), 'UTC'),
		scales: { ...(xRange ? { x: { range: xRange } } : {}), ...(yRange ? { y: { range: yRange } } : {}) },
		axes: [
			{ stroke: muted, grid },
			{
				stroke: muted,
				grid,
				values: props.suffix ? (_u, values) => values.map((v) => v + props.suffix) : undefined,
				size: yAxisSize,
			},
		],
		series: [{}, { stroke: resolveSeriesStroke(props.color), width: 2, points: { show: true, size: 6 } }],
		legend: { show: false },
		cursor: { drag: { x: false, y: false }, x: false, y: false, points: { size: 9 } },
		hooks: { setCursor: [onCursor] },
	}

	if (!animate || reducedMotion || !requestFrame || xs.length < 2) {
		chart = new uPlot(options, [xs, ys], host.value)
		return
	}
	chart = new uPlot(options, [[], []], host.value)
	const first = xs[0]!
	const last = xs[xs.length - 1]!
	const start = performance.now()
	const step = (now: number) => {
		const t = Math.min(1, (now - start) / props.duration)
		if (t < 1) {
			chart?.setData(tweenFrame(xs, ys, first + t * (last - first)))
			frame = requestFrame(step)
		} else {
			chart?.setData([xs, ys])
		}
	}
	frame = requestFrame(step)
}

const repaint = () => build(false)

onMounted(() => {
	build(true)
	observer = new ResizeObserver(() => host.value && chart?.setSize({ width: host.value.clientWidth, height: props.height }))
	if (host.value) observer.observe(host.value)
	window.addEventListener(COLOR_SCHEME_CHANGE, repaint)
})
watch(() => [props.points, props.color, props.suffix, props.height], repaint, { deep: true })
onBeforeUnmount(() => {
	cancelFrame(frame)
	observer?.disconnect()
	chart?.destroy()
	window.removeEventListener(COLOR_SCHEME_CHANGE, repaint)
})
</script>

<template>
	<div
		ref="wrap"
		:class="cn('relative', props.class)"
	>
		<div
			ref="host"
			class="font-mono text-sm"
		/>
		<div
			v-if="tooltip"
			data-testid="chart-tooltip"
			:class="cn(
				'pointer-events-none absolute z-10 -translate-x-1/2 rounded-ctl border border-line bg-surface-raised px-2 py-1 text-center whitespace-nowrap shadow-raised',
				tooltip.below ? 'translate-y-2' : '-mt-2 -translate-y-full',
			)"
			:style="{ left: `${tooltip.left}px`, top: `${tooltip.top}px` }"
		>
			<p class="text-xs text-ink-faint">
				{{ tooltip.date }}
			</p>
			<p class="font-mono text-xs text-ink">
				{{ tooltip.value }}
			</p>
		</div>
	</div>
</template>
