import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AuBarChart from '../AuBarChart/AuBarChart.vue'
import AuDonutChart from '../AuDonutChart/AuDonutChart.vue'
import { CIRCUMFERENCE, donutArcs } from '../AuDonutChart/geometry'
import AuGauge from '../AuGauge/AuGauge.vue'
import AuProgress from '../AuProgress/AuProgress.vue'
import AuSparkline from '../AuSparkline/AuSparkline.vue'
import AuTimeSeries from '../AuTimeSeries/AuTimeSeries.vue'
import { bandPath, extent, linePath, nearestIndex, niceTicks, project } from '../AuTimeSeries/geometry'

describe('chart geometry', () => {
	it('picks round ticks that cover the range', () => {
		expect(niceTicks(0, 100)).toEqual([0, 50, 100])
		expect(niceTicks(3, 97)).toEqual([0, 50, 100])
		expect(niceTicks(0.1, 0.9)).toEqual([0, 0.5, 1])
		expect(niceTicks(0, 7)).toEqual([0, 2.5, 5, 7.5])
		// The scale always reaches the data: 49 needs a tick at 60, not a scale ending at 40.
		expect(niceTicks(0, 49)).toEqual([0, 20, 40, 60])
		expect(niceTicks(0, 9.5e6).at(-1)).toBeGreaterThanOrEqual(9.5e6)
		const flat = niceTicks(5, 5)
		expect(flat[0]).toBeLessThan(5)
		expect(flat[flat.length - 1]).toBeGreaterThan(5)
	})

	it('projects a flat range to the middle instead of dividing by zero', () => {
		expect(project(3, { lo: 3, hi: 3 })).toBe(500)
	})

	it('breaks the line where a value is missing', () => {
		const path = linePath([0, 1, 2, 3], [1, null, 2, 3], { lo: 0, hi: 3 }, { lo: 0, hi: 3 })
		expect(path.match(/M/g)).toHaveLength(2)
		expect(path.startsWith('M0 666.7')).toBe(true)
	})

	it('closes one band per run without gaps', () => {
		const band = bandPath([0, 1, 2, 3, 4], [2, 2, null, 3, 3], [1, 1, null, 2, 2], { lo: 0, hi: 4 }, { lo: 0, hi: 4 })
		expect(band.match(/Z/g)).toHaveLength(2)
	})

	it('finds the nearest moment and the extent of every series', () => {
		expect(nearestIndex([0, 10, 20, 30], 14)).toBe(1)
		expect(nearestIndex([0, 10, 20, 30], 16)).toBe(2)
		expect(nearestIndex([], 5)).toBe(-1)
		expect(extent([{ values: [null, 4], min: [1, 2], max: [6, 5] }])).toEqual({ lo: 1, hi: 6 })
		expect(extent([{ values: [null] }])).toBeNull()
	})
})

describe('AuTimeSeries', () => {
	const times = [0, 60_000, 120_000, 180_000]

	it('draws a line per series and reads the newest values in the legend', () => {
		const chart = mount(AuTimeSeries, {
			props: {
				label: 'CPU',
				times,
				unit: '%',
				series: [
					{ label: 'CPU', values: [10, 20, 30, 40] },
					{ label: 'Memory', values: [50, 55, null, 60], tone: 'warning' },
				],
			},
		})
		const lines = chart.findAll('path[fill="none"]')
		expect(lines).toHaveLength(2)
		expect(lines[1]!.classes()).toContain('stroke-warning')
		expect(chart.text()).toContain('40%')
		expect(chart.text()).toContain('60%')
		expect(chart.get('figure').attributes('aria-label')).toBe('CPU')
	})

	it('reads an earlier moment with the arrow keys', async () => {
		const chart = mount(AuTimeSeries, {
			props: { label: 'Load', times, series: [{ label: 'Load', values: [1, 2, 3, 4] }] },
		})
		const plot = chart.get('[role="img"]')
		await plot.trigger('keydown', { key: 'ArrowLeft' })
		expect(chart.get('figcaption').text()).toContain('3')
		expect(chart.findAll('span.size-2.rounded-pill.absolute')).toHaveLength(1)
		await plot.trigger('keydown', { key: 'Escape' })
		expect(chart.findAll('span.size-2.rounded-pill.absolute')).toHaveLength(0)
	})

	it('says so when there is nothing to draw', () => {
		const chart = mount(AuTimeSeries, { props: { label: 'Disk', times: [], series: [{ label: 'Disk', values: [] }] } })
		expect(chart.text()).toContain('No data yet')
		expect(chart.get('[role="img"]').attributes('tabindex')).toBe('-1')
	})
})

describe('AuSparkline', () => {
	it('is decorative without a label and draws nothing under two points', () => {
		const line = mount(AuSparkline, { props: { values: [1] } })
		expect(line.attributes('aria-hidden')).toBe('true')
		expect(line.findAll('path')).toHaveLength(0)
	})

	it('draws the line and its area in the tone', () => {
		const line = mount(AuSparkline, { props: { values: [1, 3, 2], tone: 'chart-3', label: 'Network' } })
		expect(line.attributes('role')).toBe('img')
		const [area, stroke] = line.findAll('path')
		expect(area!.attributes('d')).toMatch(/Z$/)
		expect(stroke!.classes()).toContain('stroke-chart-3')
	})
})

describe('AuGauge', () => {
	it('is a meter that turns warning and danger past its marks', async () => {
		const gauge = mount(AuGauge, { props: { value: 50, label: 'CPU', warnAt: 75, dangerAt: 90 } })
		expect(gauge.attributes()).toMatchObject({ role: 'meter', 'aria-valuenow': '50', 'aria-label': 'CPU' })
		expect(gauge.findAll('line')).toHaveLength(2)
		const arc = () => gauge.findAll('circle')[1]!
		expect(arc().classes()).toContain('stroke-accent')
		await gauge.setProps({ value: 80 })
		expect(arc().classes()).toContain('stroke-warning')
		await gauge.setProps({ value: 95 })
		expect(arc().classes()).toContain('stroke-danger')
		expect(gauge.text()).toContain('95%')
	})
})

describe('AuProgress thresholds', () => {
	it('moves the warning and danger points when given fractions', () => {
		const bar = mount(AuProgress, { props: { value: 85, thresholds: { warning: 0.8, danger: 0.92 } } })
		expect(bar.html()).toContain('bg-warning')
		const full = mount(AuProgress, { props: { value: 93, thresholds: { warning: 0.8, danger: 0.92 } } })
		expect(full.html()).toContain('bg-danger')
	})
})

describe('AuTimeSeries area', () => {
	it('fills a series with area down to the axis', () => {
		const wrapper = mount(AuTimeSeries, {
			props: { label: 'Spent', times: [0, 1000, 2000], series: [{ label: 'Total', values: [1, 3, 6], area: true }] },
		})
		const band = wrapper.findAll('path').find((p) => p.classes().includes('opacity-15'))
		expect(band?.attributes('d')).toBeTruthy()
		expect(band?.attributes('style') ?? '').not.toContain('display: none')
	})
})

describe('AuBarChart', () => {
	const labels = ['Food', 'Hotel', 'Metro']

	it('draws a bar per category scaled to the top tick, in the colour given', () => {
		const wrapper = mount(AuBarChart, {
			props: { label: 'By category', labels, series: [{ values: [25, 100, 0], colors: ['#ff0000', undefined, undefined] }] },
		})
		const bars = wrapper.findAll('[data-testid="bar"]')
		expect(bars).toHaveLength(3)
		expect(bars[1]!.attributes('style')).toContain('height: 100%')
		expect(bars[0]!.attributes('style')).toContain('height: 25%')
		expect(bars[0]!.attributes('style')).toContain('background-color')
		expect(bars[1]!.classes()).toContain('bg-chart-1')
	})

	it('stacks series in one column whose height is their sum', () => {
		const wrapper = mount(AuBarChart, {
			props: { label: 'Countries', labels: ['2025'], stacked: true, series: [{ label: 'New', values: [3] }, { label: 'Again', values: [2] }] },
		})
		const group = wrapper.find('[data-testid="bar-group"]')
		expect(group.classes()).toContain('flex-col-reverse')
		const heights = group.findAll('[data-testid="bar"]').map((b) => b.attributes('style'))
		expect(heights[0]).toContain('height: 50%')
		expect(heights[1]).toContain('height: 33.')
		expect(wrapper.find('figcaption').text()).toContain('New')
	})

	it('reads a category in the legend from the keyboard', async () => {
		const wrapper = mount(AuBarChart, {
			props: { label: 'By category', labels, series: [{ values: [25, 100, 7] }], format: (v: number) => `${v} €` },
		})
		await wrapper.find('[role="img"]').trigger('keydown', { key: 'End' })
		expect(wrapper.find('figcaption').text()).toContain('Metro')
		expect(wrapper.find('figcaption').text()).toContain('7 €')
	})

	it('keeps counts on whole ticks and formats the axis on its own', () => {
		const counts = mount(AuBarChart, { props: { label: 'Trips', labels: ['2025'], series: [{ values: [1] }] } })
		expect(counts.findAll('.au-metric span:not(.invisible)').map((t) => t.text())).toEqual(['0', '1'])
		const money = mount(AuBarChart, {
			props: { label: 'Spent', labels: ['A'], series: [{ values: [480] }], format: (v: number) => `${v}.00 €`, tickFormat: (v: number) => `${v} €` },
		})
		expect(money.find('.au-metric').text()).toContain('600 €')
		expect(money.find('.au-metric').text()).not.toContain('.00')
	})

	it('says there is nothing to draw when every value is zero', () => {
		const wrapper = mount(AuBarChart, { props: { label: 'Empty', labels, series: [{ values: [0, 0, 0] }] } })
		expect(wrapper.find('[data-testid="bar"]').exists()).toBe(false)
		expect(wrapper.text()).toContain('No data yet')
	})
})

describe('AuDonutChart', () => {
	it('splits the ring by share, with gaps only between drawn slices', () => {
		const arcs = donutArcs([3, 1, 0], 2)
		expect(arcs[0]!.share).toBe(0.75)
		expect(arcs[0]!.length).toBeCloseTo(0.75 * CIRCUMFERENCE - 2)
		expect(arcs[1]!.start).toBeCloseTo(0.75 * CIRCUMFERENCE + 1)
		expect(arcs[2]!.length).toBe(0)
		expect(donutArcs([5], 2)[0]!.length).toBeCloseTo(CIRCUMFERENCE)
	})

	it('shows the total, and a part with its share while one is pointed at', async () => {
		const wrapper = mount(AuDonutChart, {
			props: {
				label: 'Spent',
				items: [{ label: 'Hotel', value: 300, color: 'oklch(0.6 0.2 300)' }, { label: 'Food', value: 100 }],
				format: (v: number) => `${v} €`,
				totalLabel: 'total',
			},
		})
		expect(wrapper.find('[data-testid="donut-value"]').text()).toBe('400 €')
		expect(wrapper.findAll('[data-testid="donut-slice"]')).toHaveLength(2)
		await wrapper.findAll('li')[0]!.trigger('focus')
		expect(wrapper.find('[data-testid="donut-value"]').text()).toBe('300 €')
		expect(wrapper.text()).toContain('Hotel · 75%')
		expect(wrapper.findAll('[data-testid="donut-slice"]')[1]!.classes()).toContain('opacity-30')
	})
})
