import { describe, expect, it } from 'vitest'

import { channelSpread, color, contrast, flatten } from '../../../test/contrast'
import { themes } from '../../themes'
import { COLOR_KEYS, OPTIONAL_COLOR_KEYS, type ColorKey, type Scheme, type SchemeTokens } from '../contract'

// Thresholds every theme must clear, in every scheme it ships. They encode the
// rules the apps had each written down (and some had each broken) on their own.
const TEXT = 4.5 // WCAG AA, normal text
const BODY = 7 // body text gets AAA headroom
const NON_TEXT = 3 // WCAG 1.4.11: focus rings, chart marks, faint hints

const SURFACES = ['canvas', 'surface', 'surface-raised'] as const

type Rule = { foreground: ColorKey; backgrounds: readonly ColorKey[]; min: number; why: string }

const RULES: Rule[] = [
	{ foreground: 'ink', backgrounds: SURFACES, min: BODY, why: 'body text' },
	{ foreground: 'ink-strong', backgrounds: SURFACES, min: BODY, why: 'headings' },
	{ foreground: 'ink-muted', backgrounds: SURFACES, min: TEXT, why: 'secondary text' },
	{ foreground: 'ink-faint', backgrounds: ['canvas', 'surface'], min: NON_TEXT, why: 'hints and placeholders' },
	{ foreground: 'accent', backgrounds: SURFACES, min: TEXT, why: 'the accent is used as text' },
	{ foreground: 'accent', backgrounds: ['accent-subtle'], min: TEXT, why: 'selected item text on its tint' },
	{ foreground: 'accent-2', backgrounds: ['canvas', 'surface'], min: TEXT, why: 'the second accent is used as text' },
	{ foreground: 'accent-2', backgrounds: ['accent-2-subtle'], min: TEXT, why: 'chip text on its tint' },
	{ foreground: 'on-accent', backgrounds: ['accent', 'accent-hover'], min: TEXT, why: 'label on a primary button' },
	{ foreground: 'success', backgrounds: ['surface', 'success-subtle'], min: TEXT, why: 'state text, also inside its alert' },
	{ foreground: 'warning', backgrounds: ['surface', 'warning-subtle'], min: TEXT, why: 'state text, also inside its alert' },
	{ foreground: 'danger', backgrounds: ['surface', 'danger-subtle'], min: TEXT, why: 'state text, also inside its alert' },
	{ foreground: 'info', backgrounds: ['surface', 'info-subtle'], min: TEXT, why: 'state text, also inside its alert' },
	{ foreground: 'on-state', backgrounds: ['danger'], min: TEXT, why: 'label on a destructive button' },
	{ foreground: 'focus', backgrounds: ['canvas', 'surface'], min: NON_TEXT, why: 'focus ring' },
	...(['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6', 'chart-7', 'chart-8'] as const).map(
		(key): Rule => ({ foreground: key, backgrounds: ['surface'], min: NON_TEXT, why: 'chart series' }),
	),
]

const GREYS = [
	'canvas',
	'surface',
	'surface-raised',
	'surface-sunken',
	'line',
	'line-strong',
	'ink-strong',
	'ink',
	'ink-muted',
	'ink-faint',
] as const

for (const theme of themes) {
	describe(`theme: ${theme.name}`, () => {
		const schemes = Object.entries(theme.schemes) as Array<[Scheme, SchemeTokens]>

		it('ships its default scheme', () => {
			expect(theme.schemes[theme.defaultScheme]).toBeDefined()
		})

		it('defines the second accent pair in every scheme or in none', () => {
			const states = schemes.flatMap(([, tokens]) => OPTIONAL_COLOR_KEYS.map((key) => tokens[key] !== undefined))
			expect(new Set(states).size).toBe(1)
		})

		for (const [scheme, tokens] of schemes) {
			describe(`${scheme} scheme`, () => {
				it('gives every colour a literal value (no var(), no color-mix())', () => {
					for (const key of COLOR_KEYS) {
						const value = tokens[key]
						if (value === undefined) {
							expect(OPTIONAL_COLOR_KEYS as readonly string[], `${key} is required`).toContain(key)
							continue
						}
						expect(() => color(value), `${key}: ${value}`).not.toThrow()
					}
				})

				for (const rule of RULES) {
					const foreground = tokens[rule.foreground]
					if (foreground === undefined) continue
					for (const backgroundKey of rule.backgrounds) {
						it(`${rule.foreground} on ${backgroundKey} clears ${rule.min}:1 (${rule.why})`, () => {
							// A translucent background (a subtle tint) renders over the surface.
							const background = flatten(tokens[backgroundKey]!, tokens.surface)
							expect(contrast(foreground, background)).toBeGreaterThanOrEqual(rule.min)
						})
					}
				}

				if (theme.checks?.neutralGreys) {
					it('keeps every grey neutral (channel spread of 6 at most)', () => {
						for (const key of GREYS) {
							expect(channelSpread(tokens[key]), `${key}: ${tokens[key]}`).toBeLessThanOrEqual(6)
						}
					})
				}
			})
		}
	})
}
