import { computed, inject, provide, shallowRef, type ComputedRef, type InjectionKey, type Ref } from 'vue'

const PORTAL_KEY: InjectionKey<Readonly<Ref<HTMLElement | null>>> = Symbol('audhumla-portal')

/**
 * Overlays opened from inside `target` render inside it. A modal `<dialog>`
 * makes everything outside it inert, a popover in the top layer included, so a
 * select opened in a dialog has to live in that dialog to take clicks.
 */
export function providePortal(target: Readonly<Ref<HTMLElement | null>>): void {
	provide(PORTAL_KEY, target)
}

/** Where an overlay renders: the enclosing dialog, else the end of `<body>`, clear of inherited styles. */
export function usePortalTarget(): ComputedRef<HTMLElement | 'body'> {
	const target = inject(PORTAL_KEY, null)
	return computed(() => target?.value ?? 'body')
}

/** The open modal dialogs, oldest first. Toasts move into the top one to stay usable. */
export const openModals = shallowRef<readonly HTMLElement[]>([])
