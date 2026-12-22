import { computed, onScopeDispose, readonly, ref, watch, type Ref } from 'vue'

import { inBrowser, listen } from './internal'
import { useKeyboardInset } from './useKeyboardInset'
import { useBreakpoints } from './useMediaQuery'

const NOT_TYPED = new Set(['button', 'checkbox', 'color', 'file', 'image', 'radio', 'range', 'reset', 'submit'])

function takesText(element: EventTarget | null | undefined): boolean {
	if (!(element instanceof HTMLElement)) return false
	if (element instanceof HTMLInputElement) return !NOT_TYPED.has(element.type) && !element.readOnly
	return element instanceof HTMLTextAreaElement || element.closest('[contenteditable="true"]') !== null
}

/**
 * Whether the on-screen keyboard is up. Android does not always report it to the visual
 * viewport, so focus in a text field on a touch screen counts too.
 *
 * It opens at once and closes late: an Android keyboard resizes the page as it slides away,
 * and a bar fixed to the bottom that came back at once would ride that resize, showing up
 * halfway up the screen before dropping into place.
 */
export function useKeyboardOpen(settleMs = 250): Readonly<Ref<boolean>> {
	const { hasFinePointer } = useBreakpoints()
	const inset = useKeyboardInset()
	const typing = ref(inBrowser && takesText(document.activeElement))
	const target = () => (inBrowser ? document : null)
	listen(target, 'focusin', (event) => (typing.value = takesText(event.target)))
	listen(target, 'focusout', (event) => (typing.value = takesText(event.relatedTarget)))

	const up = computed(() => inset.value > 0 || (typing.value && !hasFinePointer.value))
	const open = ref(false)
	let settle: ReturnType<typeof setTimeout> | undefined
	watch(
		up,
		(isUp) => {
			clearTimeout(settle)
			if (isUp) open.value = true
			else if (open.value) settle = setTimeout(() => (open.value = false), settleMs)
		},
		{ immediate: true },
	)
	onScopeDispose(() => clearTimeout(settle))
	return readonly(open)
}
