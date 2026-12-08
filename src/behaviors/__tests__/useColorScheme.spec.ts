import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
	COLOR_SCHEME_CHANGE,
	applyColorScheme,
	colorSchemeScript,
	resetColorSchemeForTests,
	useColorScheme,
} from '../useColorScheme'

const root = document.documentElement

beforeEach(() => {
	resetColorSchemeForTests()
	localStorage.clear()
	delete root.dataset.scheme
	root.removeAttribute('style')
	document.head.innerHTML = '<meta name="theme-color" content="#000000">'
})

afterEach(() => {
	vi.restoreAllMocks()
})

describe('useColorScheme', () => {
	it('starts on "system" and leaves the scheme to the theme\'s media query', () => {
		const { preference } = useColorScheme()
		expect(preference.value).toBe('system')
		expect(root.dataset.scheme).toBeUndefined()
	})

	it('restores a stored explicit choice', () => {
		localStorage.setItem('au:color-scheme', 'light')
		const { preference, scheme } = useColorScheme()
		expect(preference.value).toBe('light')
		expect(root.dataset.scheme).toBe('light')
		expect(scheme.value).toBe('light')
	})

	it('ignores garbage in storage', () => {
		localStorage.setItem('au:color-scheme', 'sepia')
		expect(useColorScheme().preference.value).toBe('system')
	})

	it('persists and applies a new preference; "system" removes the attribute', () => {
		const { setPreference } = useColorScheme()
		setPreference('dark')
		expect(localStorage.getItem('au:color-scheme')).toBe('dark')
		expect(root.dataset.scheme).toBe('dark')
		setPreference('system')
		expect(root.dataset.scheme).toBeUndefined()
	})

	it('uses the app\'s own storage key, or none', () => {
		useColorScheme({ storageKey: 'berserk:theme' }).setPreference('light')
		expect(localStorage.getItem('berserk:theme')).toBe('light')

		resetColorSchemeForTests()
		localStorage.clear()
		useColorScheme({ storageKey: null }).setPreference('dark')
		expect(localStorage.length).toBe(0)
	})

	it('shares one state across calls', () => {
		const first = useColorScheme()
		const second = useColorScheme({ storageKey: 'ignored' })
		first.setPreference('light')
		expect(second.preference.value).toBe('light')
	})
})

describe('applyColorScheme', () => {
	it('copies the canvas token into theme-color', () => {
		root.style.setProperty('--au-canvas', '#0A0C0F')
		applyColorScheme('dark')
		expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content).toBe('#0A0C0F')
	})

	it('tells canvas renderers to repaint', () => {
		const listener = vi.fn()
		window.addEventListener(COLOR_SCHEME_CHANGE, listener)
		applyColorScheme('light')
		window.removeEventListener(COLOR_SCHEME_CHANGE, listener)
		expect(listener).toHaveBeenCalledOnce()
		expect((listener.mock.calls[0]![0] as CustomEvent).detail).toEqual({ scheme: 'light', preference: 'light' })
	})
})

describe('colorSchemeScript', () => {
	it('applies a stored explicit choice before the first paint', () => {
		localStorage.setItem('tt-theme', 'dark')
		new Function(colorSchemeScript('tt-theme'))()
		expect(root.dataset.scheme).toBe('dark')
	})

	it('does nothing for "system" or when storage throws', () => {
		localStorage.setItem('au:color-scheme', 'system')
		new Function(colorSchemeScript())()
		expect(root.dataset.scheme).toBeUndefined()

		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked')
		})
		expect(() => new Function(colorSchemeScript())()).not.toThrow()
	})
})
