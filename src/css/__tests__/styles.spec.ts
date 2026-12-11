import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { tailwindBridge } from '../../tokens/bridge'

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')

describe('motion.css', () => {
	const css = read('../motion.css')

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

	it('animates entrances, and only overlays animate out', () => {
		const exits = [...css.matchAll(/@keyframes ([\w-]+-out)\b/g)].map((match) => match[1])
		expect(exits.sort()).toEqual(['au-drawer-out', 'au-fade-out', 'au-pop-out', 'au-sheet-out'])
	})

	it('lets exits leave from wherever the overlay is (a half-dragged sheet)', () => {
		for (const block of css.split('@keyframes').slice(1).filter((entry) => /^ [\w-]+-out\b/.test(entry))) {
			const body = block.slice(0, block.indexOf('\n}'))
			expect(body).not.toMatch(/^\s*(from|0%)\s*\{/m)
		}
	})

	it('uses token variables, never raw easings or colours', () => {
		expect(css).not.toContain('cubic-bezier(')
		expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i)
	})

	it('caps the stagger so long lists do not crawl in', () => {
		expect(css).toContain('min(var(--i, 0), 8)')
	})

	it('defines the keyframes of every animate-* utility in the bridge', () => {
		const names = [...tailwindBridge('../components').matchAll(/--animate-[\w-]+: (au-[\w-]+) /g)].map((match) => match[1])
		expect(names).toContain('au-spin')
		for (const name of names) expect(css).toContain(`@keyframes ${name} {`)
	})

	it('keeps the spinner turning under reduced motion', () => {
		const guard = css.slice(css.indexOf('@media (prefers-reduced-motion'))
		expect(guard).toContain('[data-au-motion="essential"]')
	})
})
