import { isAppleDevice } from '../../behaviors/platform'

const APPLE_KEYS: Record<string, string> = {
	mod: '⌘',
	meta: '⌘',
	control: '⌃',
	ctrl: '⌃',
	alt: '⌥',
	shift: '⇧',
}

const OTHER_KEYS: Record<string, string> = {
	mod: 'Ctrl',
	meta: 'Win',
	control: 'Ctrl',
	ctrl: 'Ctrl',
	alt: 'Alt',
	shift: 'Shift',
}

const COMMON_KEYS: Record<string, string> = {
	enter: '⏎',
	escape: 'Esc',
	backspace: '⌫',
	delete: 'Del',
	tab: 'Tab',
	arrowup: '↑',
	arrowdown: '↓',
	arrowleft: '←',
	arrowright: '→',
	space: '␣',
	slash: '/',
	period: '.',
	comma: ',',
	backslash: '\\',
}

/**
 * The keycaps of one chord, "Mod+Shift+K" or "KeyK", with the platform's
 * modifiers: Mod is ⌘ on Apple devices and Ctrl elsewhere.
 */
export function shortcutToKeycaps(shortcut: string, apple = isAppleDevice()): string[] {
	const modifiers = apple ? APPLE_KEYS : OTHER_KEYS
	return shortcut
		.split('+')
		.filter(Boolean)
		.map((part) => {
			const lower = part.toLowerCase()
			const named = modifiers[lower] ?? COMMON_KEYS[lower]
			if (named) return named
			// KeyboardEvent.code names: KeyK → K, Digit1 → 1.
			return part
				.replace(/^Key(?=[A-Z]$)/, '')
				.replace(/^Digit(?=\d$)/, '')
				.toUpperCase()
		})
}

/** A sequence like "KeyG KeyO" (G, then O): one keycap list per step. */
export function shortcutToSteps(shortcut: string, apple = isAppleDevice()): string[][] {
	return shortcut
		.split(' ')
		.filter(Boolean)
		.map((step) => shortcutToKeycaps(step, apple))
}
