import { onScopeDispose, readonly, ref, type Ref } from 'vue'

import { inBrowser, shared } from './internal'

/** Whether a media query matches, kept up to date. Always false outside a browser. */
export function useMediaQuery(query: string): Readonly<Ref<boolean>> {
	const matches = ref(false)
	if (!inBrowser || typeof window.matchMedia !== 'function') return readonly(matches)

	const list = window.matchMedia(query)
	const update = () => (matches.value = list.matches)
	update()
	if (typeof list.addEventListener === 'function') {
		list.addEventListener('change', update)
		onScopeDispose(() => list.removeEventListener('change', update), true)
	} else {
		list.addListener?.(update)
		onScopeDispose(() => list.removeListener?.(update), true)
	}
	return readonly(matches)
}

/**
 * The layout switches, at the same widths as Tailwind's `md` and `lg` so that
 * script and CSS change layout together.
 */
export const useBreakpoints = shared(() => ({
	isMd: useMediaQuery('(min-width: 48rem)'),
	isLg: useMediaQuery('(min-width: 64rem)'),
	/** A mouse or trackpad that can hover; touch screens get sheets and larger targets. */
	hasFinePointer: useMediaQuery('(pointer: fine)'),
}))

/** For motion that CSS can't stop on its own: scroll animations, JS-driven tweens. */
export const useReducedMotion = shared(() => useMediaQuery('(prefers-reduced-motion: reduce)'))
