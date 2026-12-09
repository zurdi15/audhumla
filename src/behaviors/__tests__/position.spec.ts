import { describe, expect, it } from 'vitest'

import { computePosition, type PositionInput } from '../useAnchoredPosition'

const base: PositionInput = {
	anchor: { top: 100, left: 100, width: 80, height: 32 },
	floating: { width: 200, height: 150 },
	viewport: { width: 1000, height: 800 },
	side: 'bottom',
	align: 'start',
	offset: 6,
	padding: 8,
	rtl: false,
}

describe('computePosition', () => {
	it('sits under the anchor, aligned to its start', () => {
		const position = computePosition(base)
		expect(position).toMatchObject({ top: 138, left: 100, side: 'bottom', transformOrigin: 'left top' })
		expect(position.maxHeight).toBe(800 - 132 - 6 - 8)
	})

	it('aligns to the end and the centre', () => {
		const anchor = { ...base.anchor, left: 400 }
		expect(computePosition({ ...base, anchor, align: 'end' }).left).toBe(480 - 200)
		expect(computePosition({ ...base, anchor, align: 'center' }).left).toBe(340)
	})

	it('flips up when it fits better above', () => {
		const position = computePosition({ ...base, anchor: { ...base.anchor, top: 700 } })
		expect(position.side).toBe('top')
		expect(position.top).toBe(700 - 6 - 150)
		expect(position.transformOrigin).toBe('left bottom')
	})

	it('stays on its side when the other has even less room', () => {
		const position = computePosition({ ...base, anchor: { ...base.anchor, top: 300 }, floating: { width: 200, height: 700 } })
		expect(position.side).toBe('bottom')
		expect(position.maxHeight).toBe(800 - 332 - 6 - 8)
	})

	it('shifts back inside the viewport', () => {
		expect(computePosition({ ...base, anchor: { ...base.anchor, left: 950 } }).left).toBe(1000 - 200 - 8)
		expect(computePosition({ ...base, align: 'end', anchor: { ...base.anchor, left: 0 } }).left).toBe(8)
	})

	it('mirrors start and end in right-to-left text', () => {
		const position = computePosition({ ...base, anchor: { ...base.anchor, left: 400 }, rtl: true })
		expect(position.left).toBe(480 - 200)
		expect(position.transformOrigin).toBe('right top')
	})

	it('places beside the anchor on the left and right sides', () => {
		expect(computePosition({ ...base, side: 'right' })).toMatchObject({ left: 186, top: 100, side: 'right' })
		const left = computePosition({ ...base, side: 'left', anchor: { ...base.anchor, left: 500 } })
		expect(left).toMatchObject({ left: 500 - 6 - 200, side: 'left' })
	})
})
