import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { listFiles } from './guard'

/**
 * Tailwind 4 drops any utility it doesn't recognise without a word: a mistyped
 * `bg-ink-subtle` compiles and only shows up as a missing colour on screen. This
 * check collects every colour-ish utility used in the sources and makes sure the
 * build really emitted CSS for it. The built CSS is the only source of truth for
 * what Tailwind recognised.
 */

const CANDIDATE =
	/(?:^|[\s'"`{])((?:[a-z-]+:)*(?:bg|text|border|ring|fill|stroke|divide|outline|decoration|shadow|accent|caret|placeholder)-[a-z][a-z0-9-]*(?:\/\d+)?)(?=[\s'"`}\],)]|$)/gm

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
] as const

/** Only template and script: a `<style>` block holds CSS properties, not classes. */
function withoutStyleBlocks(content: string): string {
	return content.replace(/<style[\s\S]*?<\/style>/g, '')
}

export function extractUtilities(content: string): Set<string> {
	const found = new Set<string>()
	for (const match of withoutStyleBlocks(content).matchAll(CANDIDATE)) {
		const utility = match[1]!.replace(/^(?:[a-z-]+:)+/, '').replace(/\/\d+$/, '')
		found.add(utility)
	}
	return found
}

export interface UtilitiesReport {
	checked: number
	missing: string[]
}

export function checkUtilities(options: { src: string; dist: string; allow: string[]; cwd: string }): UtilitiesReport {
	const sources = listFiles(join(options.cwd, options.src), (path) => /\.(?:vue|ts|tsx|js|jsx)$/.test(path) && !/\.(?:spec|test|stories)\./.test(path))
	const utilities = new Set<string>()
	for (const file of sources) {
		for (const utility of extractUtilities(readFileSync(file, 'utf8'))) utilities.add(utility)
	}

	const distDir = join(options.cwd, options.dist)
	const stylesheets = existsSync(distDir) ? listFiles(distDir, (path) => path.endsWith('.css')) : []
	if (stylesheets.length === 0) {
		throw new Error(`No CSS found under ${options.dist}: build the app first.`)
	}
	const css = stylesheets.map((file) => readFileSync(file, 'utf8')).join('\n')

	const allowed = new Set<string>([...DEFAULT_ALLOWED, ...options.allow])
	const missing = [...utilities].filter((utility) => !allowed.has(utility) && !css.includes(utility)).sort()
	return { checked: utilities.size, missing }
}
