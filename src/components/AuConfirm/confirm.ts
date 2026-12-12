import { shallowRef, type Component } from 'vue'

export interface ConfirmOptions {
	title: string
	description?: string
	/** Name the action ("Delete trip"), not "OK". */
	confirmLabel: string
	cancelLabel?: string
	tone?: 'default' | 'danger'
	/** Drawn above the question, tinted by the tone. */
	icon?: Component
}

interface PendingConfirm extends ConfirmOptions {
	resolve: (confirmed: boolean) => void
}

/** The question on screen, rendered by `<AuConfirmHost />`. One at a time. */
export const pendingConfirm = shallowRef<PendingConfirm | null>(null)

/**
 * Asks before an action that can't be undone; resolves false when dismissed.
 * Needs one `<AuConfirmHost />` in the app's root component.
 *
 *   if (await confirm({ title: 'Delete this trip?', confirmLabel: 'Delete', tone: 'danger' })) …
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
	pendingConfirm.value?.resolve(false)
	return new Promise((resolve) => {
		pendingConfirm.value = { ...options, resolve }
	})
}

export function settleConfirm(confirmed: boolean): void {
	const pending = pendingConfirm.value
	pendingConfirm.value = null
	pending?.resolve(confirmed)
}
