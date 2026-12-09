import { nextTick, onBeforeUnmount, onMounted, ref, watch, type MaybeRefOrGetter, type Ref } from 'vue'

import { useDismiss } from '../../behaviors/useDismiss'
import { openModals } from './portal'

export interface ModalDialog {
	dialog: Ref<HTMLDialogElement | null>
	panel: Ref<HTMLElement | null>
	/** Drives the content's transitions: false as soon as closing starts. */
	shown: Ref<boolean>
	/** For the panel's `<Transition>`: the `<dialog>` closes once the exit animation is over. */
	onAfterLeave: () => void
	/** For the `<dialog>`'s close event: the browser can close it on its own. */
	onNativeClose: () => void
}

function release(element: HTMLDialogElement | null) {
	openModals.value = openModals.value.filter((entry) => entry !== element)
}

/**
 * The lifecycle of a modal `<dialog>` with animated content. `showModal()` gives
 * the top layer, an inert page and Escape for free; what it lacks is an exit
 * animation, so the content leaves first and the dialog closes after it.
 */
export function useModalDialog(open: Ref<boolean>, options: { dismissible: MaybeRefOrGetter<boolean> }): ModalDialog {
	const dialog = ref<HTMLDialogElement | null>(null)
	const panel = ref<HTMLElement | null>(null)
	const shown = ref(false)
	let previous: HTMLElement | null = null

	function show() {
		const element = dialog.value
		if (!element) return
		if (!element.open) {
			previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
			element.showModal()
			openModals.value = [...openModals.value, element]
		}
		shown.value = true
		// The content mounts after showModal(), so the browser found nothing to focus.
		// Content marked autofocus (a search box) takes it; otherwise the panel, so a
		// screen reader starts at the title and a phone keeps its keyboard down.
		void nextTick(() => {
			const root = panel.value
			if (!root || root.contains(document.activeElement)) return
			const target = root.querySelector<HTMLElement>('[autofocus], [data-autofocus]') ?? root
			target.focus({ preventScroll: true })
		})
	}

	function hide() {
		shown.value = false
		// The phone keyboard follows the focus: dropping it now lets the keyboard slide
		// away with the sheet instead of after it, resizing the page a second time.
		const focused = document.activeElement
		if (focused instanceof HTMLElement && dialog.value?.contains(focused)) focused.blur()
	}

	function finish() {
		const element = dialog.value
		release(element)
		if (element?.open) element.close()
		const target = previous
		previous = null
		const current = document.activeElement
		if (target?.isConnected && (!current || current === document.body)) target.focus({ preventScroll: true })
	}

	watch(open, (isOpen) => (isOpen ? show() : hide()))
	onMounted(() => {
		if (open.value) show()
	})
	onBeforeUnmount(() => {
		release(dialog.value)
		if (dialog.value?.open) dialog.value.close()
	})

	useDismiss({
		open,
		inside: () => [panel.value],
		onDismiss: () => (open.value = false),
		escape: options.dismissible,
		outside: options.dismissible,
	})

	return {
		dialog,
		panel,
		shown,
		onAfterLeave: () => {
			if (!open.value) finish()
		},
		onNativeClose: () => {
			if (open.value) open.value = false
			else if (!shown.value) finish()
		},
	}
}
