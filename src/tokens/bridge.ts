import { COLOR_KEYS } from './contract'
import { core, typeScale } from './core'
import { GENERATED_HEADER, PREFIX } from './generate'

const v = (name: string) => `var(--${PREFIX}-${name})`

/**
 * The Tailwind v4 bridge (`audhumla/tailwind.css`), rendered from the contract
 * so a new token gets its utility without anyone keeping two lists in sync.
 *
 * It wipes Tailwind's default palette and scales: with the bridge imported, a
 * utility can only use a contract token (`bg-surface`, `text-ink-muted`,
 * `rounded-card`), never a raw palette step.
 *
 * @param componentSources where the compiled components and charts live, relative to the
 *   emitted file, so Tailwind generates the utilities they use.
 */
export function tailwindBridge(...componentSources: string[]): string {
	const lines: string[] = [
		GENERATED_HEADER,
		'/*',
		' * Import right after Tailwind:',
		' *   @import "tailwindcss";',
		' *   @import "audhumla/tailwind.css";',
		' */',
		'',
		...componentSources.map((path) => `@source "${path}";`),
		'',
		'@theme {',
		'\t--color-*: initial;',
		'\t--font-*: initial;',
		'\t--text-*: initial;',
		'\t--radius-*: initial;',
		'\t--shadow-*: initial;',
		'\t--inset-shadow-*: initial;',
		'\t--drop-shadow-*: initial;',
		'\t--text-shadow-*: initial;',
		'\t--ease-*: initial;',
		'\t--animate-*: initial;',
		'',
		'\t/* Entrances. The keyframes live in motion.css, next to the reduced-motion guard. */',
		`\t--animate-fade-in: au-fade-in ${v('dur-base')} ${v('ease-out')} both;`,
		`\t--animate-rise-in: au-rise-in ${v('dur-slow')} ${v('ease-out')} both;`,
		`\t--animate-pop-in: au-pop-in ${v('dur-base')} ${v('ease-out')} both;`,
		`\t--animate-letter-in: au-letter-in ${v('dur-base')} ${v('ease-out')} both;`,
		`\t--animate-sheet-in: au-sheet-in ${v('dur-sheet')} ${v('ease-sheet')} both;`,
		`\t--animate-drawer-in: au-drawer-in ${v('dur-sheet')} ${v('ease-sheet')} both;`,
		`\t--animate-grow-in: au-grow-in ${v('dur-slow')} ${v('ease-out')} both;`,
		'',
		'\t/* Overlay exits: shorter than the entrances, out of the way quickly. */',
		`\t--animate-fade-out: au-fade-out ${v('dur-fast')} ${v('ease-in-out')} both;`,
		`\t--animate-pop-out: au-pop-out ${v('dur-fast')} ${v('ease-in-out')} both;`,
		`\t--animate-sheet-out: au-sheet-out ${v('dur-base')} ${v('ease-in-out')} both;`,
		`\t--animate-drawer-out: au-drawer-out ${v('dur-base')} ${v('ease-in-out')} both;`,
		'',
		'\t/* The loops: work going on (spin, pulse, indeterminate, sheen) and a line too long for its box (marquee); never decoration. */',
		'\t--animate-spin: au-spin 800ms linear infinite;',
		`\t--animate-pulse: au-pulse 1.6s ${v('ease-in-out')} infinite;`,
		`\t--animate-indeterminate: au-indeterminate 1.4s ${v('ease-in-out')} infinite;`,
		// The duration is a fallback: AuMarquee sets it from the length of what scrolls.
		'\t--animate-marquee: au-marquee 12s linear infinite;',
		`\t--animate-sheen: au-sheen 2s ${v('ease-in-out')} infinite;`,
		'}',
		'',
		// static: Tailwind only emits theme variables it sees used, and a size read
		// from JS or an inline style (var(--text-xs)) would silently vanish.
		'/* Shared type scale: md is the touch body size, base the fine-pointer one. */',
		'@theme static {',
		...Object.entries(typeScale).flatMap(([name, [size, lineHeight]]) => [
			`\t--text-${name}: ${size};`,
			`\t--text-${name}--line-height: ${lineHeight};`,
		]),
		'}',
		'',
		'@theme inline {',
		...COLOR_KEYS.map((key) => `\t--color-${key}: ${v(key)};`),
		'',
		`\t--font-display: ${v('font-display')};`,
		`\t--font-body: ${v('font-body')};`,
		`\t--font-mono: ${v('font-mono')};`,
		`\t--default-font-family: ${v('font-body')};`,
		`\t--default-mono-font-family: ${v('font-mono')};`,
		'',
		...['ctl', 'card', 'sheet', 'pill'].map((name) => `\t--radius-${name}: ${v(`radius-${name}`)};`),
		// Nested or tiny controls (checkbox, keycap, segment) inside a ctl-sized shape.
		`\t--radius-inner: calc(${v('radius-ctl')} / 2);`,
		'',
		...['raised', 'overlay', 'glow'].map((name) => `\t--shadow-${name}: ${v(`shadow-${name}`)};`),
		'',
		...Object.keys(core.ease).map((name) => `\t--ease-${name}: ${v(`ease-${name}`)};`),
		'}',
		'',
		...Object.keys(core.dur).flatMap((name) => [
			`@utility duration-${name} {`,
			`\ttransition-duration: ${v(`dur-${name}`)};`,
			'}',
			'',
			// A change that happens in two beats (a line fills, then the next step lights up).
			`@utility delay-${name} {`,
			`\ttransition-delay: ${v(`dur-${name}`)};`,
			'}',
			'',
		]),
		...Object.keys(core.z).flatMap((name) => [`@utility z-${name} {`, `\tz-index: ${v(`z-${name}`)};`, '}', '']),
	]
	return lines.join('\n')
}
