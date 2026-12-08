import { toValue, type MaybeRefOrGetter, type Ref } from 'vue'

export type RovingOrientation = 'horizontal' | 'vertical' | 'both'

export interface UseRovingFocusOptions {
	/** Matches the items inside the container. Default `[data-au-roving]`. */
	selector?: string
	orientation?: MaybeRefOrGetter<RovingOrientation>
	/** Past the last item, go back to the first. Default true. */
	loop?: MaybeRefOrGetter<boolean>
	/** Called with the item that received focus, e.g. to select it in a radio group. */
	onMove?: (item: HTMLElement, index: number) => void
}

/**
 * Arrow-key focus for a group that is one Tab stop (segmented controls, toolbars,
 * tab lists). The component gives `tabindex="0"` to the current item and `-1` to
 * the rest; this moves focus between them and mirrors left and right in RTL.
 */
export function useRovingFocus(
	container: Readonly<Ref<HTMLElement | null | undefined>>,
	options: UseRovingFocusOptions = {},
): { onKeydown: (event: KeyboardEvent) => void } {
	const selector = options.selector ?? '[data-au-roving]'

	function items(): HTMLElement[] {
		const root = container.value
		if (!root) return []
		return [...root.querySelectorAll<HTMLElement>(selector)].filter(
			(item) => !item.matches(':disabled') && item.getAttribute('aria-disabled') !== 'true',
		)
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey) return
		const list = items()
		const current = list.findIndex((item) => item === document.activeElement || item.contains(document.activeElement))
		if (current === -1) return

		const orientation = toValue(options.orientation) ?? 'horizontal'
		const rtl = container.value ? getComputedStyle(container.value).direction === 'rtl' : false
		const horizontal = orientation !== 'vertical'
		const vertical = orientation !== 'horizontal'

		let step: number | 'first' | 'last' | undefined
		switch (event.key) {
			case 'ArrowRight':
				if (horizontal) step = rtl ? -1 : 1
				break
			case 'ArrowLeft':
				if (horizontal) step = rtl ? 1 : -1
				break
			case 'ArrowDown':
				if (vertical) step = 1
				break
			case 'ArrowUp':
				if (vertical) step = -1
				break
			case 'Home':
				step = 'first'
				break
			case 'End':
				step = 'last'
				break
		}
		if (step === undefined) return
		event.preventDefault()

		let next: number
		if (step === 'first') next = 0
		else if (step === 'last') next = list.length - 1
		else if (toValue(options.loop) === false) next = Math.min(list.length - 1, Math.max(0, current + step))
		else next = (current + step + list.length) % list.length

		const target = list[next]
		if (!target || next === current) return
		target.focus()
		options.onMove?.(target, next)
	}

	return { onKeydown }
}
