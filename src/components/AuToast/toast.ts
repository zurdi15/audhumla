import { shallowRef } from 'vue'

export type ToastTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface ToastAction {
	label: string
	onClick: () => void
}

export interface ToastOptions {
	title: string
	/** Names the toast: showing another with the same id replaces it, and `toast.dismiss(id)` closes it. */
	id?: string
	description?: string
	tone?: ToastTone
	/** In ms. `Infinity` keeps it until dismissed. */
	duration?: number
	action?: ToastAction
}

export interface Toast extends Omit<ToastOptions, 'id'> {
	id: number
	key?: string
	tone: ToastTone
	duration: number
}

// An error has to be read in full: it stays twice as long as a confirmation.
const DURATIONS: Record<ToastTone, number> = { neutral: 4000, info: 4000, success: 4000, warning: 6000, danger: 8000 }
const MAX_VISIBLE = 3

/** The toasts on screen, oldest first. `<AuToaster />` renders them. */
export const toasts = shallowRef<readonly Toast[]>([])

const timers = new Map<number, ReturnType<typeof setTimeout>>()
let nextId = 1

function stopTimer(id: number) {
	clearTimeout(timers.get(id))
	timers.delete(id)
}

function startTimer(item: Toast) {
	stopTimer(item.id)
	if (Number.isFinite(item.duration)) timers.set(item.id, setTimeout(() => dismissToast(item.id), item.duration))
}

export function dismissToast(id: number | string): void {
	const item = typeof id === 'string' ? toasts.value.find((entry) => entry.key === id) : { id }
	if (!item) return
	stopTimer(item.id)
	toasts.value = toasts.value.filter((entry) => entry.id !== item.id)
}

/** While the pointer or the focus is on a toast, it stays. */
export function pauseToast(id: number): void {
	stopTimer(id)
}

export function resumeToast(id: number): void {
	const item = toasts.value.find((entry) => entry.id === id)
	if (item) startTimer(item)
}

function show(input: string | ToastOptions, extra: Omit<ToastOptions, 'title'> = {}): number {
	const { id: key, ...options } = typeof input === 'string' ? { ...extra, title: input } : input
	const tone = options.tone ?? 'neutral'

	const named = key === undefined ? undefined : toasts.value.find((item) => item.key === key)
	if (named) {
		const renewed: Toast = { ...options, id: named.id, key, tone, duration: options.duration ?? DURATIONS[tone] }
		toasts.value = toasts.value.map((item) => (item === named ? renewed : item))
		startTimer(renewed)
		return named.id
	}

	// The same message again (three taps with the server down) renews the toast on
	// screen instead of stacking copies of it.
	const existing = toasts.value.find(
		(item) => item.tone === tone && item.title === options.title && item.description === options.description,
	)
	if (existing) {
		startTimer(existing)
		return existing.id
	}

	const item: Toast = { ...options, id: nextId++, key, tone, duration: options.duration ?? DURATIONS[tone] }
	const kept = toasts.value.slice(-(MAX_VISIBLE - 1))
	for (const old of toasts.value) if (!kept.includes(old)) stopTimer(old.id)
	toasts.value = [...kept, item]
	startTimer(item)
	return item.id
}

type ToneShortcut = (title: string, options?: Omit<ToastOptions, 'title' | 'tone'>) => number

const withTone =
	(tone: ToastTone): ToneShortcut =>
		(title, options) =>
			show({ ...options, title, tone })

/**
 * Shows a short message that goes away on its own; returns its id. Needs one
 * `<AuToaster />` in the app's root component.
 *
 *   toast('Saved')
 *   toast('Trip archived', { action: { label: 'Undo', onClick: restore } })
 *   toast.danger('Sync failed', { description: 'Your changes are kept on this device.' })
 */
export const toast = Object.assign(show, {
	info: withTone('info'),
	success: withTone('success'),
	warning: withTone('warning'),
	danger: withTone('danger'),
	dismiss: dismissToast,
})
