import { onScopeDispose, readonly, ref, type Ref } from 'vue'

import { inBrowser, shared } from './internal'

/**
 * Height of the on-screen keyboard over the bottom of the layout viewport.
 *
 * Android Chrome resizes the layout viewport itself (with
 * `interactive-widget=resizes-content` in the viewport meta), so this stays 0
 * there; iOS Safari overlays the keyboard, and bottom sheets use this to stay
 * above it.
 */
export const useKeyboardInset = shared((): Readonly<Ref<number>> => {
	const inset = ref(0)
	const viewport = inBrowser ? window.visualViewport : null
	if (!viewport) return readonly(inset)

	const update = () => {
		inset.value = Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))
	}
	viewport.addEventListener('resize', update)
	viewport.addEventListener('scroll', update)
	update()
	onScopeDispose(() => {
		viewport.removeEventListener('resize', update)
		viewport.removeEventListener('scroll', update)
	})
	return readonly(inset)
})
