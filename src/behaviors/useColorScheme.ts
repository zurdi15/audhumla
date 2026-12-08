import { readonly, ref } from 'vue'

export type ColorScheme = 'light' | 'dark'
export type ColorSchemePreference = ColorScheme | 'system'

/** Fired on `window` whenever the applied scheme may have changed. Canvas charts listen to repaint. */
export const COLOR_SCHEME_CHANGE = 'au:color-scheme-change'

export interface ColorSchemeChangeDetail {
	scheme: ColorScheme
	preference: ColorSchemePreference
}

export const DEFAULT_COLOR_SCHEME_KEY = 'au:color-scheme'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function isPreference(value: unknown): value is ColorSchemePreference {
	return value === 'light' || value === 'dark' || value === 'system'
}

function systemScheme(): ColorScheme {
	return typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

/**
 * The scheme the page actually renders in. The theme pins `color-scheme`, so
 * that is the truth: a dark-only theme stays dark whatever was asked for.
 */
function appliedScheme(): ColorScheme {
	const root = document.documentElement
	const declared = getComputedStyle(root).colorScheme
	if (declared === 'light' || declared === 'dark') return declared
	const explicit = root.dataset.scheme
	return explicit === 'light' || explicit === 'dark' ? explicit : systemScheme()
}

/**
 * Applies a preference to the document: `<html data-scheme>` for an explicit
 * choice, nothing for "system" (the theme's media query takes over). Then syncs
 * the browser chrome (`theme-color`) with the canvas token and tells canvas
 * renderers to repaint.
 */
export function applyColorScheme(preference: ColorSchemePreference): ColorScheme {
	const root = document.documentElement
	if (preference === 'system') delete root.dataset.scheme
	else root.dataset.scheme = preference

	// Read the token back instead of hardcoding a colour: the cascade has
	// already been recomputed for the new attribute.
	const canvas = getComputedStyle(root).getPropertyValue('--au-canvas').trim()
	if (canvas) {
		for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
			meta.content = canvas
		}
	}

	const scheme = appliedScheme()
	window.dispatchEvent(
		new CustomEvent<ColorSchemeChangeDetail>(COLOR_SCHEME_CHANGE, { detail: { scheme, preference } }),
	)
	return scheme
}

export interface UseColorSchemeOptions {
	/**
	 * localStorage key for the preference, or `null` when the app persists it
	 * elsewhere (a user setting in its database) and calls `setPreference`
	 * itself. Use the same key as `colorSchemeScript()`.
	 */
	storageKey?: string | null
}

const preference = ref<ColorSchemePreference>('system')
const scheme = ref<ColorScheme>('dark')
let storageKey: string | null = DEFAULT_COLOR_SCHEME_KEY
let started = false

function readStored(): ColorSchemePreference {
	if (!storageKey) return 'system'
	try {
		const stored = localStorage.getItem(storageKey)
		return isPreference(stored) ? stored : 'system'
	} catch {
		return 'system'
	}
}

function setPreference(next: ColorSchemePreference) {
	preference.value = next
	if (storageKey) {
		try {
			localStorage.setItem(storageKey, next)
		} catch {
			// Storage blocked: the choice still applies for this visit.
		}
	}
	scheme.value = applyColorScheme(next)
}

function start(options: UseColorSchemeOptions) {
	started = true
	storageKey = options.storageKey === undefined ? DEFAULT_COLOR_SCHEME_KEY : options.storageKey
	preference.value = readStored()
	scheme.value = applyColorScheme(preference.value)

	if (typeof window.matchMedia === 'function') {
		window.matchMedia(DARK_QUERY).addEventListener('change', () => {
			if (preference.value === 'system') scheme.value = applyColorScheme('system')
		})
	}
}

/**
 * The user's light/dark/system preference, shared by the whole app. The first
 * call starts it (its options win); later calls get the same state.
 */
export function useColorScheme(options: UseColorSchemeOptions = {}) {
	if (!started) start(options)
	return {
		/** What the user asked for. */
		preference: readonly(preference),
		/** What the page renders in. */
		scheme: readonly(scheme),
		setPreference,
	}
}

/**
 * A tiny script for `<head>`, before any stylesheet: it applies a stored
 * explicit choice before the first paint, so the page never flashes the wrong
 * scheme. "System" needs nothing; the theme's media query handles it.
 */
export function colorSchemeScript(key: string = DEFAULT_COLOR_SCHEME_KEY): string {
	return `(function(){try{var p=localStorage.getItem(${JSON.stringify(key)});if(p==='light'||p==='dark')document.documentElement.dataset.scheme=p}catch(e){}})()`
}

/** Test-only: forget the shared state. */
export function resetColorSchemeForTests() {
	started = false
	preference.value = 'system'
	scheme.value = 'dark'
	storageKey = DEFAULT_COLOR_SCHEME_KEY
}
