import { computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter } from 'vue'

/**
 * Every string a component writes on its own: accessible names of built-in
 * buttons and status text. Anything an app shows as content comes in through
 * props, in the app's own i18n.
 */
export interface AudhumlaMessages {
	loading: string
	dismiss: string
	remove: string
	removeNamed: (label: string) => string
	/** Between the steps of a key sequence: "G then O". */
	kbdThen: string
	/** The "+3" bubble at the end of an avatar stack. */
	moreCount: (count: number) => string
}

export const en: AudhumlaMessages = {
	loading: 'Loading',
	dismiss: 'Dismiss',
	remove: 'Remove',
	removeNamed: (label) => `Remove ${label}`,
	kbdThen: 'then',
	moreCount: (count) => `${count} more`,
}

export const es: AudhumlaMessages = {
	loading: 'Cargando',
	dismiss: 'Cerrar',
	remove: 'Quitar',
	removeNamed: (label) => `Quitar ${label}`,
	kbdThen: 'y luego',
	moreCount: (count) => `${count} más`,
}

export const locales = { en, es } as const

export type AudhumlaLocale = keyof typeof locales

const MESSAGES_KEY: InjectionKey<ComputedRef<AudhumlaMessages>> = Symbol('audhumla-messages')

/**
 * Sets the language of the components below, usually once in the app's root
 * component. Pass a ref or getter to follow the app's locale as it changes.
 */
export function provideAudhumlaLocale(locale: MaybeRefOrGetter<AudhumlaLocale | AudhumlaMessages>): void {
	provide(
		MESSAGES_KEY,
		computed(() => {
			const value = toValue(locale)
			return typeof value === 'string' ? locales[value] : value
		}),
	)
}

/** The messages for the current component tree; English when nothing was provided. */
export function useAudhumlaMessages(): ComputedRef<AudhumlaMessages> {
	return inject(
		MESSAGES_KEY,
		computed(() => en),
		false,
	)
}
