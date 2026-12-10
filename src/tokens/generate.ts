import { COLOR_KEYS, SCHEME_EFFECT_KEYS, type Scheme, type SchemeTokens, type ThemeDefinition } from './contract'
import { core } from './core'

/** Prefix of every variable the library defines. */
export const PREFIX = 'au'

/**
 * Where the variables are declared.
 *
 * - `root` (apps): on `:root`. The default scheme is the base block; the other
 *   scheme applies when `<html data-scheme>` asks for it, or, with no explicit
 *   choice, when the OS prefers it. "System" therefore needs no JavaScript.
 * - a selector (the catalogue): every theme is scoped to `[data-au-theme=…]`
 *   so they can live side by side; the scheme is always explicit.
 */
export type Scope = { kind: 'root' } | { kind: 'scoped'; selector: string }

const ROOT: Scope = { kind: 'root' }

type Declarations = Array<[name: string, value: string]>

function block(selector: string, declarations: Declarations, indent = ''): string {
	const body = declarations.map(([name, value]) => `${indent}\t${name}: ${value};`).join('\n')
	return `${indent}${selector} {\n${body}\n${indent}}`
}

function otherScheme(scheme: Scheme): Scheme {
	return scheme === 'dark' ? 'light' : 'dark'
}

/**
 * The blocks for a set of variables that may change with the scheme. Shared by
 * themes and by the domain tokens an app generates with `audhumla tokens build`.
 */
export function schemeBlocks(options: {
	scope: Scope
	defaultScheme: Scheme
	/** Declarations that don't depend on the scheme. */
	shared: Declarations
	/** Declarations per scheme. A scheme left out is not emitted. */
	perScheme: Partial<Record<Scheme, Declarations>>
	/** Whether to pin `color-scheme`, so native controls and scrollbars follow. */
	colorScheme: boolean
}): string {
	const { scope, defaultScheme, shared, perScheme, colorScheme } = options
	const base = scope.kind === 'root' ? ':root' : scope.selector
	const withColorScheme = (scheme: Scheme, declarations: Declarations): Declarations =>
		colorScheme ? [['color-scheme', scheme], ...declarations] : declarations

	const blocks = [block(base, [...withColorScheme(defaultScheme, perScheme[defaultScheme] ?? []), ...shared])]

	const alternate = otherScheme(defaultScheme)
	const alternateDeclarations = perScheme[alternate]
	if (alternateDeclarations) {
		const declarations = withColorScheme(alternate, alternateDeclarations)
		blocks.push(block(`${base}[data-scheme="${alternate}"]`, declarations))
		if (scope.kind === 'root') {
			blocks.push(
				`@media (prefers-color-scheme: ${alternate}) {\n${block(':root:not([data-scheme])', declarations, '\t')}\n}`,
			)
		}
	}

	return blocks.join('\n\n')
}

function coreDeclarations(): Declarations {
	return [
		[`--${PREFIX}-font-body`, core.font.body],
		[`--${PREFIX}-font-mono`, core.font.mono],
		...Object.entries(core.dur).map(([key, value]): [string, string] => [`--${PREFIX}-dur-${key}`, value]),
		...Object.entries(core.ease).map(([key, value]): [string, string] => [`--${PREFIX}-ease-${key}`, value]),
		[`--${PREFIX}-stagger-step`, core.stagger.step],
		...Object.entries(core.z).map(([key, value]): [string, string] => [`--${PREFIX}-z-${key}`, value]),
		[`--${PREFIX}-radius-pill`, core.radius.pill],
		[`--${PREFIX}-sheen`, core.sheen],
	]
}

function identityDeclarations(theme: ThemeDefinition): Declarations {
	const declarations: Declarations = [
		[`--${PREFIX}-font-display`, theme.fontDisplay],
		[`--${PREFIX}-radius-ctl`, theme.radius.ctl],
		[`--${PREFIX}-radius-card`, theme.radius.card],
		[`--${PREFIX}-radius-sheet`, theme.radius.sheet],
		[`--${PREFIX}-shadow-glow`, `0 0 24px var(--${PREFIX}-accent-glow)`],
	]

	// The second accent is optional: without one, it follows the accent in every scheme.
	const schemes = Object.values(theme.schemes)
	if (!schemes.some((tokens) => tokens['accent-2'])) {
		declarations.push(
			[`--${PREFIX}-accent-2`, `var(--${PREFIX}-accent)`],
			[`--${PREFIX}-accent-2-subtle`, `var(--${PREFIX}-accent-subtle)`],
		)
	}
	return declarations
}

function schemeDeclarations(tokens: SchemeTokens): Declarations {
	const declarations: Declarations = []
	for (const key of COLOR_KEYS) {
		const value = tokens[key]
		if (value !== undefined) declarations.push([`--${PREFIX}-${key}`, value])
	}
	for (const key of SCHEME_EFFECT_KEYS) {
		const value = key === 'noise' ? (tokens.noise ?? '0') : tokens[key]
		declarations.push([`--${PREFIX}-${key}`, value])
	}
	return declarations
}

export interface GeneratedTheme {
	/** `@import` lines; they must open the final stylesheet. */
	imports: string[]
	/** The variable blocks. */
	css: string
}

export function generateTheme(theme: ThemeDefinition, scope: Scope = ROOT): GeneratedTheme {
	const perScheme: Partial<Record<Scheme, Declarations>> = {}
	for (const [scheme, tokens] of Object.entries(theme.schemes) as Array<[Scheme, SchemeTokens]>) {
		perScheme[scheme] = schemeDeclarations(tokens)
	}

	return {
		imports: theme.fontImports.map((specifier) => `@import "${specifier}";`),
		css: schemeBlocks({
			scope,
			defaultScheme: theme.defaultScheme,
			shared: [...coreDeclarations(), ...identityDeclarations(theme)],
			perScheme,
			colorScheme: true,
		}),
	}
}

export const GENERATED_HEADER = '/* Generated by audhumla. Do not edit: change the TypeScript source and rebuild. */'

/** A complete stylesheet for one theme, as an app imports it. */
export function themeStylesheet(theme: ThemeDefinition): string {
	const { imports, css } = generateTheme(theme)
	return [GENERATED_HEADER, ...imports, '', css, ''].join('\n')
}
