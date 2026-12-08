import type { Scheme, ThemeDefinition } from './contract'
import { GENERATED_HEADER, schemeBlocks } from './generate'

/** Typed identity helper for a theme definition. */
export function defineTheme<const T extends ThemeDefinition>(theme: T): T {
	return theme
}

/**
 * Domain tokens: the values only one app needs (turtletrips' lodging violet,
 * bifrost's metric colours, berserk's rune tints). They live in the app, under
 * the app's own prefix, and are generated with `audhumla tokens build` so they
 * follow the same scheme switching as the theme.
 */
export interface DomainTokens {
	/** Variable prefix, without dashes: `tt` gives `--tt-*`. */
	prefix: string
	/** Must match the app theme's default scheme. */
	defaultScheme: Scheme
	/** Values that don't change with the scheme. */
	shared?: Record<string, string>
	/** Values per scheme. Every scheme must define the same keys. */
	schemes?: Partial<Record<Scheme, Record<string, string>>>
}

export function defineTokens<const T extends DomainTokens>(tokens: T): T {
	return tokens
}

const PREFIX_PATTERN = /^[a-z][a-z0-9]*$/
const KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Validates a domain token set and renders it as a stylesheet. */
export function tokensStylesheet(tokens: DomainTokens): string {
	const { prefix, defaultScheme, shared = {}, schemes = {} } = tokens
	if (!PREFIX_PATTERN.test(prefix)) {
		throw new Error(`Invalid prefix "${prefix}": use lowercase letters and digits, without dashes.`)
	}
	if (prefix === 'au') {
		throw new Error('The "au" prefix belongs to the library; pick the app\'s own prefix.')
	}

	const keySets = Object.entries(schemes).map(([scheme, values]) => [scheme, Object.keys(values).sort()] as const)
	for (const [scheme, keys] of keySets) {
		const [firstScheme, firstKeys] = keySets[0]!
		if (keys.join() !== firstKeys.join()) {
			throw new Error(
				`Schemes "${firstScheme}" and "${scheme}" define different keys; a key missing from one scheme would stay stuck on the other scheme's value.`,
			)
		}
	}

	for (const key of [...Object.keys(shared), ...keySets.flatMap(([, keys]) => keys)]) {
		if (!KEY_PATTERN.test(key)) throw new Error(`Invalid token name "${key}": use kebab-case.`)
	}

	const toDeclarations = (values: Record<string, string>): Array<[string, string]> =>
		Object.entries(values).map(([key, value]) => [`--${prefix}-${key}`, value])

	const css = schemeBlocks({
		scope: { kind: 'root' },
		defaultScheme,
		shared: toDeclarations(shared),
		perScheme: Object.fromEntries(
			Object.entries(schemes).map(([scheme, values]) => [scheme, toDeclarations(values)]),
		),
		// The theme already pins color-scheme; domain tokens only add variables.
		colorScheme: false,
	})

	return [GENERATED_HEADER, '', css, ''].join('\n')
}
