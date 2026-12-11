import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AuHeatmap from '../AuHeatmap/AuHeatmap.vue'
import { resolveSeriesStroke } from '../colors'
import { monthBlocksFor } from '../heatmap'
import { tweenFrame } from '../tween'

describe('monthBlocksFor', () => {
	it('lays each month on a Monday-first grid starting at row 0', () => {
		const blocks = monthBlocksFor(2026, [{ date: '2026-12-11', count: 2 }])
		expect(blocks).toHaveLength(12)
		const december = blocks[11]!
		expect(december.cells[0]).toMatchObject({ date: '2026-12-01', row: 0, col: 1 })
		expect(december.cells.find((c) => c.date === '2026-12-11')).toMatchObject({ count: 2, row: 1, col: 4 })
		expect(december.rowCount).toBe(5)
	})

	it('counts the days of a leap February', () => {
		expect(monthBlocksFor(2028, [])[1]!.cells).toHaveLength(29)
	})
})

describe('tweenFrame', () => {
	const xs = [0, 10, 20]
	const ys = [0, 10, 30]

	it('adds an interpolated tip between reached points', () => {
		expect(tweenFrame(xs, ys, 15)).toEqual([[0, 10, 15], [0, 10, 20]])
	})

	it('has no tip exactly on a point, and none across a gap', () => {
		expect(tweenFrame(xs, ys, 10)).toEqual([[0, 10], [0, 10]])
		expect(tweenFrame([0, 10], [null, 5], 5)).toEqual([[0], [null]])
	})
})

describe('resolveSeriesStroke', () => {
	it('reads the variable fresh from the root every time', () => {
		document.documentElement.style.setProperty('--au-accent', 'red')
		expect(resolveSeriesStroke('accent')).toBe('red')
		document.documentElement.style.setProperty('--au-accent', 'blue')
		expect(resolveSeriesStroke('accent')).toBe('blue')
	})
})

describe('AuHeatmap', () => {
	it('draws one cell per day with a brighter level for activity', () => {
		const wrapper = mount(AuHeatmap, { props: { year: 2026, data: [{ date: '2026-01-05', count: 1 }, { date: '2026-01-06', count: 3 }] } })
		expect(wrapper.findAll('[title]')).toHaveLength(365)
		expect(wrapper.find('[title="2026-01-05: 1"]').classes()).toContain('bg-accent/70')
		expect(wrapper.find('[title="2026-01-06: 3"]').classes()).toContain('bg-accent')
		expect(wrapper.find('[title="2026-01-07: 0"]').classes()).toContain('bg-accent/8')
	})
})
