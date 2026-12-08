import { effectScope, getCurrentScope, onScopeDispose, toValue, watch, type EffectScope, type MaybeRefOrGetter } from 'vue'

export const inBrowser = typeof window !== 'undefined'

/**
 * Adds a listener while the target exists and removes it when the target changes
 * or the calling scope ends.
 */
export function listen<K extends keyof DocumentEventMap>(
	target: MaybeRefOrGetter<EventTarget | null | undefined>,
	type: K,
	handler: (event: DocumentEventMap[K]) => void,
	options?: AddEventListenerOptions,
): () => void {
	let cleanup = () => {}
	const stop = watch(
		() => toValue(target),
		(element) => {
			cleanup()
			if (!element) return
			element.addEventListener(type, handler as EventListener, options)
			cleanup = () => element.removeEventListener(type, handler as EventListener, options)
		},
		{ immediate: true, flush: 'post' },
	)
	const dispose = () => {
		stop()
		cleanup()
	}
	if (getCurrentScope()) onScopeDispose(dispose)
	return dispose
}

/**
 * One instance of a composable for the whole app, created by its first user and
 * disposed of when the last one goes away.
 */
export function shared<T>(factory: () => T): () => T {
	let users = 0
	let state: T | undefined
	let scope: EffectScope | undefined

	return () => {
		users++
		if (!scope) {
			scope = effectScope(true)
			state = scope.run(factory)
		}
		if (getCurrentScope()) {
			onScopeDispose(() => {
				users--
				if (users <= 0 && scope) {
					scope.stop()
					scope = undefined
					state = undefined
				}
			})
		}
		return state as T
	}
}
