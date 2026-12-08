import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')

describe('base.css', () => {
	const css = read('../base.css')

	it('has exactly one reduced-motion guard, and it is universal', () => {
		expect(css.match(/prefers-reduced-motion/g)).toHaveLength(1)
		const guard = css.slice(css.indexOf('@media (prefers-reduced-motion'))
		expect(guard).toContain('*::before')
		// Without this, staggered entrances would still cascade at 0.01ms each.
		expect(guard).toContain('animation-delay: 0s !important')
	})

	it('animates transform and opacity only', () => {
		const keyframes = css.split('@keyframes').slice(1)
		expect(keyframes.length).toBeGreaterThan(0)
		for (const block of keyframes) {
			const body = block.slice(0, block.indexOf('\n}'))
			const properties = [...body.matchAll(/^\s*([a-z-]+)\s*:/gm)].map((match) => match[1])
			for (const property of properties) expect(['opacity', 'transform']).toContain(property)
		}
	})

	it('only animates entrances (no *-out keyframes)', () => {
		expect(css).not.toMatch(/@keyframes [\w-]+-out\b/)
	})

	it('uses token variables, never raw easings or colours', () => {
		expect(css).not.toContain('cubic-bezier(')
		expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i)
	})

	it('caps the stagger so long lists do not crawl in', () => {
		expect(css).toContain('min(var(--i, 0), 8)')
	})
})
