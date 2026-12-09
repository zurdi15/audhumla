import { nextTick, onScopeDispose, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

import { tabbables } from './focus'
import { listen } from './internal'

export interface UseFocusTrapOptions {
	/** Where focus goes on activation. Default: the first tabbable element, else the container. */
	initialFocus?: () => HTMLElement | null | undefined
	/** Give focus back to what had it before. Default true. */
	restoreFocus?: MaybeRefOrGetter<boolean>
}

/**
 * Keeps Tab inside `container` while `active`, for panels that are not modal
 * `<dialog>`s (a modal dialog already makes the rest of the page inert). The
 * container should carry `tabindex="-1"` so it can hold focus when it has no
 * controls.
 */
export function useFocusTrap(
	container: Readonly<Ref<HTMLElement | null | undefined>>,
	active: Readonly<Ref<boolean>>,
	options: UseFocusTrapOptions = {},
): void {
	let previous: HTMLElement | null = null

	async function activate() {
		previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
		await nextTick()
		const root = container.value
		if (!root || root.contains(document.activeElement)) return
		const target = options.initialFocus?.() ?? tabbables(root)[0] ?? root
		target.focus({ preventScroll: true })
	}

	function deactivate() {
		const target = previous
		previous = null
		if (toValue(options.restoreFocus) === false || !target?.isConnected) return
		// Only if focus is still inside the panel or lost to <body>: a click that
		// closed the panel by focusing something else keeps that focus.
		const current = document.activeElement
		if (!current || current === document.body || container.value?.contains(current)) {
			target.focus({ preventScroll: true })
		}
	}

	watch(active, (isActive, wasActive) => {
		if (isActive) void activate()
		else if (wasActive) deactivate()
	}, { immediate: true })

	onScopeDispose(() => {
		if (active.value) deactivate()
	})

	listen(container, 'keydown', (event) => {
		// A menu takes Tab to close itself; the trap leaves a handled Tab alone.
		if (event.key !== 'Tab' || event.defaultPrevented || !active.value || !container.value) return
		const items = tabbables(container.value)
		const first = items[0]
		const last = items.at(-1)
		if (!first || !last) {
			event.preventDefault()
			container.value.focus()
			return
		}
		const current = document.activeElement
		if (event.shiftKey && (current === first || current === container.value)) {
			event.preventDefault()
			last.focus()
		} else if (!event.shiftKey && current === last) {
			event.preventDefault()
			first.focus()
		}
	})
}
