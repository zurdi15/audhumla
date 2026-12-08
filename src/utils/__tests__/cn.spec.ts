import { describe, expect, it } from 'vitest'

import { cn } from '../cn'

describe('cn', () => {
	it.each([
		[['text-sm', 'text-2xs'], 'text-2xs'],
		[['text-base', 'text-md'], 'text-md'],
		[['rounded-ctl', 'rounded-card'], 'rounded-card'],
		[['rounded-card', 'rounded-inner'], 'rounded-inner'],
		[['shadow-raised', 'shadow-glow'], 'shadow-glow'],
		[['duration-fast', 'duration-base'], 'duration-base'],
		[['ease-out', 'ease-spring'], 'ease-spring'],
		[['animate-spin', 'animate-pulse'], 'animate-pulse'],
		[['z-sticky', 'z-nav'], 'z-nav'],
		[['bg-surface', 'bg-accent'], 'bg-accent'],
	])('lets the later of %j win', (classes, expected) => {
		expect(cn(...classes)).toBe(expected)
	})

	it('keeps a size and a colour that share the text- prefix', () => {
		expect(cn('text-md text-ink', 'text-2xs')).toBe('text-ink text-2xs')
		expect(cn('text-ink', 'text-on-accent')).toBe('text-on-accent')
	})

	it('accepts the clsx forms', () => {
		const off = false as boolean
		expect(cn('p-2', off && 'm-2', { 'gap-2': true, 'gap-4': false }, ['grid'])).toBe('p-2 gap-2 grid')
	})
})
