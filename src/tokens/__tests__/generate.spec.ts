import { describe, expect, it } from 'vitest'

import { berserk, bifrost, norna, themes } from '../../themes'
import { tailwindBridge } from '../bridge'
import { COLOR_KEYS } from '../contract'
import { defineTokens, tokensStylesheet } from '../define'
import { generateTheme, themeStylesheet } from '../generate'

function blockOf(css: string, selector: string): string {
	const start = css.indexOf(`${selector} {`)
	expect(start, `no block for ${selector}`).toBeGreaterThanOrEqual(0)
	return css.slice(start, css.indexOf('}', start))
}

describe('theme stylesheets', () => {
	it('are deterministic', () => {
		for (const theme of themes) expect(themeStylesheet(theme)).toBe(themeStylesheet(theme))
	})

	it('open with the display font imports', () => {
		const css = themeStylesheet(berserk)
		const firstRule = css.indexOf(':root')
		for (const specifier of berserk.fontImports) {
			expect(css.indexOf(`@import "${specifier}";`)).toBeLessThan(firstRule)
		}
	})

	it('put the default scheme on :root and pin color-scheme', () => {
		const root = blockOf(themeStylesheet(berserk), ':root')
		expect(root).toContain('color-scheme: dark;')
		expect(root).toContain('--au-canvas: #0A0C0F;')
	})

	it('switch to the other scheme on an explicit choice, or on the OS preference when there is none', () => {
		const css = themeStylesheet(norna)
		expect(blockOf(css, ':root[data-scheme="dark"]')).toContain('color-scheme: dark;')
		expect(css).toContain('@media (prefers-color-scheme: dark) {')
		expect(blockOf(css, ':root:not([data-scheme])')).toContain('--au-canvas: oklch(0.163 0.011 258);')
	})

	it('redefine every colour in the alternate scheme, not a subset', () => {
		const alternate = blockOf(themeStylesheet(berserk), ':root[data-scheme="light"]')
		for (const key of COLOR_KEYS) expect(alternate).toContain(`--au-${key}:`)
	})

	it('emit a single block for a one-scheme theme', () => {
		const css = themeStylesheet(bifrost)
		expect(css).not.toContain('data-scheme')
		expect(css).not.toContain('prefers-color-scheme')
	})

	it('alias the second accent to the accent when a theme has none', () => {
		const root = blockOf(themeStylesheet(norna), ':root')
		expect(root).toContain('--au-accent-2: var(--au-accent);')
		expect(blockOf(themeStylesheet(berserk), ':root')).toContain('--au-accent-2: #FF8A3D;')
	})

	it('can be scoped for the catalogue, where the scheme is always explicit', () => {
		const { css } = generateTheme(norna, { kind: 'scoped', selector: '[data-au-theme="norna"]' })
		expect(css).toContain('[data-au-theme="norna"] {')
		expect(css).toContain('[data-au-theme="norna"][data-scheme="dark"] {')
		expect(css).not.toContain(':root')
		expect(css).not.toContain('@media')
	})

	it('never tokenise spacing: Tailwind\'s scale is the spacing system', () => {
		for (const theme of themes) expect(themeStylesheet(theme)).not.toContain('--au-space')
	})
})

describe('the Tailwind bridge', () => {
	const bridge = tailwindBridge('../components')

	it('wipes Tailwind\'s palette and scales', () => {
		for (const namespace of ['color', 'font', 'text', 'radius', 'shadow', 'ease', 'animate']) {
			expect(bridge).toContain(`--${namespace}-*: initial;`)
		}
	})

	it('maps every contract colour to a utility', () => {
		for (const key of COLOR_KEYS) expect(bridge).toContain(`--color-${key}: var(--au-${key});`)
	})

	it('points Tailwind at the compiled components', () => {
		expect(bridge).toContain('@source "../components";')
		expect(tailwindBridge('../components', '../chart')).toContain('@source "../chart";')
	})

	it('only references variables, never raw values (except the shared type scale)', () => {
		expect(bridge).not.toMatch(/cubic-bezier|#[0-9a-f]{3,8}\b/i)
	})
})

describe('domain tokens', () => {
	const tokens = defineTokens({
		prefix: 'tt',
		defaultScheme: 'light',
		shared: { 'stagger-step-dense': '25ms' },
		schemes: {
			light: { lodging: '#7c3aed', 'lodging-tint': '#f5f3ff' },
			dark: { lodging: '#a78bfa', 'lodging-tint': 'rgb(76 29 149 / 0.35)' },
		},
	})

	it('render under the app prefix with the same scheme switching as themes', () => {
		const css = tokensStylesheet(tokens)
		expect(blockOf(css, ':root')).toContain('--tt-lodging: #7c3aed;')
		expect(blockOf(css, ':root')).toContain('--tt-stagger-step-dense: 25ms;')
		expect(blockOf(css, ':root[data-scheme="dark"]')).toContain('--tt-lodging: #a78bfa;')
		expect(css).toContain('@media (prefers-color-scheme: dark)')
		// The theme already pins color-scheme.
		expect(css).not.toMatch(/^\s*color-scheme:/m)
	})

	it('refuse schemes with different keys', () => {
		expect(() =>
			tokensStylesheet({ prefix: 'tt', defaultScheme: 'light', schemes: { light: { a: '1' }, dark: { b: '1' } } }),
		).toThrow(/different keys/)
	})

	it('refuse the library prefix and malformed names', () => {
		expect(() => tokensStylesheet({ prefix: 'au', defaultScheme: 'dark' })).toThrow(/belongs to the library/)
		expect(() => tokensStylesheet({ prefix: 'b-k', defaultScheme: 'dark' })).toThrow(/Invalid prefix/)
		expect(() => tokensStylesheet({ prefix: 'bk', defaultScheme: 'dark', shared: { Bad_Name: '1' } })).toThrow(
			/kebab-case/,
		)
	})
})

describe('the type scale', () => {
	it('is always emitted, so sizes read from JS or inline styles exist', () => {
		const bridge = tailwindBridge('../components')
		const block = bridge.slice(bridge.indexOf('@theme static {'))
		expect(block).toContain('--text-3xs: 0.625rem;')
		expect(block).toContain('--text-md--line-height: 1.4rem;')
	})
})
