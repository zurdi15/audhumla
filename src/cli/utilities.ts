import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { listFiles } from './guard'

/**
 * Tailwind 4 drops any utility it doesn't recognise without a word: a mistyped
 * `bg-ink-subtle` compiles and only shows up as a missing colour on screen. This
 * check collects every utility from a family the bridge redefines (colours,
 * radii, shadows, type, motion, z-index) used in the sources and makes sure the
 * build really emitted CSS for it: `rounded-sm` or `shadow-lg` from before the
 * bridge wiped those scales fail here. The built CSS is the only source of truth
 * for what Tailwind recognised.
 *
 * An arbitrary variable (`z-(--app-z-nav)`, `var(--app-dur)` in an inline style)
 * compiles whether or not the variable exists, so each one must be declared in
 * the built CSS or set from the sources.
 *
 * A plain class with no rule behind it (an old `.app-card` from a deleted
 * stylesheet) looks like any other class name: no build check can tell.
 */

const CANDIDATE =
	/(?:^|[\s'"`{])((?:[a-z-]+:)*-?(?:bg|text|border|ring|fill|stroke|divide|outline|decoration|shadow|inset-shadow|drop-shadow|accent|caret|placeholder|rounded|font|ease|duration|animate|z)-[a-z0-9][a-z0-9-]*(?:\/\d+)?)(?=[\s'"`}\],)]|$)/gm

/** `-(--name)` shorthands and `var(--name)` anywhere in a template or script. */
const VARIABLE_REFERENCE = /(?:-\(|var\()(--[a-zA-Z0-9_-]+)/g

/** `--name:` in CSS or an arbitrary property; `'--name'` as a style key or in setProperty(). */
const VARIABLE_DECLARATION = /(--[a-zA-Z0-9_-]+)(?:\s*:|['"]\s*[:,])/g

/** SVG presentation attributes and the like: they share a prefix with colour utilities but are not classes. */
export const DEFAULT_ALLOWED = [
	'stroke-linecap',
	'stroke-linejoin',
	'stroke-width',
	'stroke-dasharray',
	'stroke-dashoffset',
	'stroke-miterlimit',
	'text-anchor',
	'text-rendering',
	'shadow-root',
	'font-family',
	'font-size',
	'font-weight',
	'font-style',
	'font-variant-numeric',
	'z-index',
] as const

/** Only template and script: a `<style>` block holds CSS properties, not classes. */
function withoutStyleBlocks(content: string): string {
	return content.replace(/<style[\s\S]*?<\/style>/g, '')
}

export function extractUtilities(content: string): Set<string> {
	const found = new Set<string>()
	for (const match of withoutStyleBlocks(content).matchAll(CANDIDATE)) {
		const utility = match[1]!.replace(/^(?:[a-z-]+:)+/, '').replace(/^-/, '').replace(/\/\d+$/, '')
		found.add(utility)
	}
	return found
}

export function extractVariableReferences(content: string): Set<string> {
	return new Set([...withoutStyleBlocks(content).matchAll(VARIABLE_REFERENCE)].map((match) => match[1]!))
}

export function extractVariableDeclarations(content: string): Set<string> {
	return new Set([...content.matchAll(VARIABLE_DECLARATION)].map((match) => match[1]!))
}

export interface UtilitiesReport {
	checked: number
	/** Utilities that produced no CSS. */
	missing: string[]
	/** Custom properties the sources read and nothing declares. */
	undeclared: string[]
}

export function checkUtilities(options: { src: string; dist: string; allow: string[]; cwd: string }): UtilitiesReport {
	const sources = listFiles(join(options.cwd, options.src), (path) => /\.(?:vue|ts|tsx|js|jsx)$/.test(path) && !/\.(?:spec|test|stories)\./.test(path))
	const utilities = new Set<string>()
	const references = new Set<string>()
	const declared = new Set<string>()
	for (const file of sources) {
		const content = readFileSync(file, 'utf8')
		for (const utility of extractUtilities(content)) utilities.add(utility)
		for (const name of extractVariableReferences(content)) references.add(name)
		for (const name of extractVariableDeclarations(content)) declared.add(name)
	}

	const distDir = join(options.cwd, options.dist)
	const stylesheets = existsSync(distDir) ? listFiles(distDir, (path) => path.endsWith('.css')) : []
	if (stylesheets.length === 0) {
		throw new Error(`No CSS found under ${options.dist}: build the app first.`)
	}
	const css = stylesheets.map((file) => readFileSync(file, 'utf8')).join('\n')

	for (const name of extractVariableDeclarations(css)) declared.add(name)

	const allowed = new Set<string>([...DEFAULT_ALLOWED, ...options.allow])
	const missing = [...utilities].filter((utility) => !allowed.has(utility) && !css.includes(utility)).sort()
	const undeclared = [...references].filter((name) => !allowed.has(name) && !declared.has(name)).sort()
	return { checked: utilities.size + references.size, missing, undeclared }
}
