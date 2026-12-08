import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { GENERATED_HEADER } from '../tokens/generate'

/**
 * The token guard: fails the build when a raw value skips the design system.
 * The design system is only real if nobody can get around it in silence.
 */

export interface GuardRule {
	id: string
	pattern: RegExp
	message: string
}

export const GUARD_RULES: readonly GuardRule[] = [
	{ id: 'hex', pattern: /#[0-9a-fA-F]{3,8}\b/, message: 'raw hex colour: use a token' },
	{ id: 'bezier', pattern: /cubic-bezier\(/, message: 'raw easing: use var(--au-ease-*) or ease-* utilities' },
	{
		id: 'arbitrary-length',
		pattern: /\[-?[0-9.]+(?:px|rem|em)\]/,
		message: 'arbitrary Tailwind length: use the scale',
	},
	{
		id: 'dark-variant',
		pattern: /(?<![\w-])dark:[\w[-]/,
		message: 'dark: variant: schemes redefine tokens, utilities never change per scheme',
	},
]

/** A line carrying this marker is skipped. Say why next to it. */
export const IGNORE_MARKER = 'audhumla-guard-ignore'

const SCANNED = /\.(?:vue|ts|tsx|js|jsx|mjs|css)$/
const SKIPPED_FILES = /\.(?:spec|test|stories)\.[a-z]+$|\.d\.ts$/
const SKIPPED_DIRS = new Set(['node_modules', 'dist', '__tests__', 'generated'])

export interface Violation {
	file: string
	line: number
	rule: string
	message: string
	text: string
}

export function scanContent(file: string, content: string): Violation[] {
	if (content.startsWith(GENERATED_HEADER)) return []
	const violations: Violation[] = []
	content.split('\n').forEach((text, index) => {
		if (text.includes(IGNORE_MARKER)) return
		for (const rule of GUARD_RULES) {
			if (rule.pattern.test(text)) {
				violations.push({ file, line: index + 1, rule: rule.id, message: rule.message, text: text.trim() })
			}
		}
	})
	return violations
}

export function listFiles(dir: string, filter: (path: string) => boolean): string[] {
	const files: string[] = []
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) {
			if (!SKIPPED_DIRS.has(entry.name)) files.push(...listFiles(path, filter))
		} else if (filter(path)) {
			files.push(path)
		}
	}
	return files.sort()
}

export function guard(options: { src: string; exclude: string[]; cwd: string }): Violation[] {
	const excluded = options.exclude.map((path) => relative(options.cwd, join(options.cwd, path)))
	const isExcluded = (file: string) => {
		const path = relative(options.cwd, file)
		return excluded.some((prefix) => path === prefix || path.startsWith(prefix + sep))
	}
	return listFiles(join(options.cwd, options.src), (path) => SCANNED.test(path) && !SKIPPED_FILES.test(path))
		.filter((file) => !isExcluded(file))
		.flatMap((file) => scanContent(relative(options.cwd, file), readFileSync(file, 'utf8')))
}
