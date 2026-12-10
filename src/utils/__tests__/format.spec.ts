import { describe, expect, it } from 'vitest'

import { formatBytes, formatDuration, formatRate } from '../format'

describe('formatBytes', () => {
	it('counts in powers of 1000 with a decimal while it says something', () => {
		expect(formatBytes(4_800_000, 'es')).toBe('4,8 MB')
		expect(formatBytes(12_340_000, 'en')).toBe('12.3 MB')
		expect(formatBytes(153_400_000, 'en')).toBe('153 MB')
		expect(formatBytes(2_500_000_000, 'es')).toBe('2,5 GB')
		expect(formatBytes(512, 'es')).toBe('512 B')
		expect(formatBytes(-1)).toBe('—')
		expect(formatBytes(Number.NaN)).toBe('—')
	})
})

describe('formatRate', () => {
	it('writes bytes per second in the unit that fits', () => {
		expect(formatRate(12_340_000, 'es')).toBe('12,3 MB/s')
		expect(formatRate(850_000, 'en')).toBe('850 kB/s')
		expect(formatRate(Number.POSITIVE_INFINITY)).toBe('—')
	})
})

describe('formatDuration', () => {
	it('is as precise as it is worth reading', () => {
		expect(formatDuration(40.4, 'es')).toBe('40 s')
		expect(formatDuration(59.7, 'es')).toBe('1 min')
		expect(formatDuration(185, 'es')).toBe('3 min')
		expect(formatDuration(3900, 'es')).toBe('1 h 5 min')
		expect(formatDuration(7200, 'es')).toBe('2 h')
		expect(formatDuration(-3)).toBe('—')
	})

	it('steps an estimate under a minute by 5 s', () => {
		expect(formatDuration(41, 'es', { estimate: true })).toBe('45 s')
		expect(formatDuration(0.4, 'es', { estimate: true })).toBe('5 s')
		expect(formatDuration(57, 'en', { estimate: true })).toBe('1 min')
		expect(formatDuration(185, 'es', { estimate: true })).toBe('3 min')
	})
})
