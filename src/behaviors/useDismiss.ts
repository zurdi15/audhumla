import { toValue, type MaybeRefOrGetter, type Ref } from 'vue'

import { inBrowser, listen } from './internal'
import { useLayerStack, type LayerState } from './useLayerStack'

export type DismissReason = 'escape' | 'outside'

export interface UseDismissOptions {
	open: Readonly<Ref<boolean>>
	/** What counts as inside: the panel, and usually the trigger that toggles it. */
	inside: MaybeRefOrGetter<readonly (Element | null | undefined)[]>
	onDismiss: (reason: DismissReason) => void
	/** Default true. */
	escape?: MaybeRefOrGetter<boolean>
	/** Default true. */
	outside?: MaybeRefOrGetter<boolean>
}

// One event closes one layer. The stack drops a layer as soon as it closes, so a
// later listener for the same event would otherwise find itself on top and close too.
const handled = new WeakSet<Event>()

/**
 * Marks an event as used, so no layer closes on it: a tooltip takes an Escape
 * for itself before the dialog it sits in sees it.
 */
export function claimDismissEvent(event: Event): void {
	handled.add(event)
}

/**
 * Presses on an element with this attribute, or inside one, never count as
 * outside: the toast region sits over open dialogs without belonging to them.
 */
export const IGNORE_OUTSIDE_ATTRIBUTE = 'data-au-ignore-outside'

/**
 * Closes a layer on Escape or on a press outside it, but only when it is the
 * topmost open layer: a picker open inside a sheet takes the first Escape alone.
 */
export function useDismiss(options: UseDismissOptions): LayerState {
	const layer = useLayerStack(options.open)
	const document = inBrowser ? window.document : null

	const active = (event: Event) => options.open.value && layer.isTop.value && !handled.has(event)

	function dismiss(event: Event, reason: DismissReason) {
		handled.add(event)
		options.onDismiss(reason)
	}

	listen(document, 'keydown', (event) => {
		if (event.key !== 'Escape' || event.isComposing || toValue(options.escape) === false) return
		if (!active(event)) return
		// A handled Escape is not also a close request for an enclosing <dialog>.
		event.preventDefault()
		dismiss(event, 'escape')
	})

	// pointerdown, not click: a press that starts outside and ends inside (selecting
	// text) still dismisses, and the layer is gone before the click lands elsewhere.
	listen(
		document,
		'pointerdown',
		(event) => {
			if (toValue(options.outside) === false || !active(event)) return
			const path = event.composedPath()
			const inside = toValue(options.inside).some((element) => element && path.includes(element))
			const ignored = path.some((node) => node instanceof Element && node.hasAttribute(IGNORE_OUTSIDE_ATTRIBUTE))
			if (!inside && !ignored) dismiss(event, 'outside')
		},
		{ capture: true },
	)

	return layer
}
