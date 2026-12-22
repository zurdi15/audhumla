import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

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
