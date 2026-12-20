import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { onBeforeUnmount, ref } from 'vue'

import { AuGauge, AuProgress, AuSparkline, AuTimeSeries } from '../components'

const meta = {
	title: 'Components/Charts',
	component: AuTimeSeries,
} satisfies Meta<typeof AuTimeSeries>

export default meta

const page = 'grid max-w-xl gap-6 p-8'
const HOUR = 3_600_000
const start = Date.UTC(2026, 11, 20, 8)
const times = Array.from({ length: 60 }, (_, i) => start + i * 60_000)
const wave = (phase: number, base: number, swing: number) =>
	times.map((_, i) => Math.round((base + swing * Math.sin(i / 6 + phase)) * 10) / 10)

/** Drag across the plot (or focus it and use the arrow keys) to read a moment. */
export const TimeSeries: StoryObj = {
	render: () => ({
		components: { AuTimeSeries },
		setup: () => {
			const cpu = wave(0, 35, 20)
			const mem = wave(2, 62, 4).map((v, i) => (i > 20 && i < 26 ? null : v))
			const band = {
				min: cpu.map((v) => v - 8),
				max: cpu.map((v) => v + 8),
			}
			return { times, cpu, mem, band, end: start + HOUR }
		},
		template: `
			<div class="${page}">
				<AuTimeSeries label="CPU and memory" unit="%" :min="0" :max="100" :times="times" :end="end"
					:series="[{ label: 'CPU', values: cpu, ...band }, { label: 'Memory', values: mem, tone: 'chart-2' }]" />
				<AuTimeSeries label="Empty" :times="[]" :series="[{ label: 'Disk', values: [] }]" plot-class="h-24" />
			</div>
		`,
	}),
}

export const Sparklines: StoryObj = {
	render: () => ({
		components: { AuSparkline },
		setup: () => ({ a: wave(0, 30, 20), b: wave(1, 70, 10), c: wave(2, 10, 8) }),
		template: `
			<div class="${page}">
				<div class="flex items-center gap-3 text-sm text-ink"><AuSparkline :values="a" :min="0" :max="100" /> CPU</div>
				<div class="flex items-center gap-3 text-sm text-ink"><AuSparkline :values="b" tone="chart-2" /> Memory</div>
				<div class="flex items-center gap-3 text-sm text-ink"><AuSparkline :values="c" tone="chart-3" :area="false" /> Network</div>
			</div>
		`,
	}),
}

/** A live reading: the arc travels to each new value and changes tone past its marks. */
export const Gauges: StoryObj = {
	render: () => ({
		components: { AuGauge, AuProgress },
		setup: () => {
			const value = ref(42)
			const timer = setInterval(() => (value.value = Math.round(Math.random() * 100)), 1600)
			onBeforeUnmount(() => clearInterval(timer))
			return { value }
		},
		template: `
			<div class="${page}">
				<div class="flex gap-4">
					<AuGauge label="CPU" :value="value" :warn-at="75" :dangerAt="90" />
					<AuGauge label="Memory" :value="68" tone="info" />
					<AuGauge label="Temp" :value="54" unit="°" :max="100" class="size-20" />
				</div>
				<AuProgress label="Disk" size="md" :value="value" :thresholds="{ warning: 0.8, danger: 0.92 }" />
			</div>
		`,
	}),
}
