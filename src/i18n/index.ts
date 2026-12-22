import { computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter } from 'vue'

/**
 * Every string a component writes on its own: accessible names of built-in
 * buttons and status text. Anything an app shows as content comes in through
 * props, in the app's own i18n.
 */
export interface AudhumlaMessages {
	/** BCP 47 tag for the dates a component formats itself. */
	locale: string
	loading: string
	dismiss: string
	remove: string
	removeNamed: (label: string) => string
	/** Between the steps of a key sequence: "G then O". */
	kbdThen: string
	/** The "+3" bubble at the end of an avatar stack. */
	moreCount: (count: number) => string
	/** The close button of dialogs. */
	close: string
	cancel: string
	/** Names the region toasts appear in. */
	notifications: string
	/** Search boxes of pickers. */
	search: string
	noResults: string
	/** The extra option of a picker that can create what was typed. */
	createNamed: (query: string) => string
	/** A select with nothing chosen and no placeholder of its own. */
	choose: string
	/** The button that empties a clearable input. */
	clear: string
	/** Names a step indicator that has no label of its own. */
	steps: string
	/** Names the app's navigation: the sidebar, its drawer, the bottom bar. */
	navigation: string
	/** The link that jumps over the navigation, for the keyboard. */
	skipToContent: string
	/** The way back of a page header. */
	back: string
	/** Names the button that opens the account menu. */
	account: string
	/** Names each box of a one-time code. */
	digitOf: (digit: number, digits: number) => string
	/** Read after a finished step's name. */
	stepDone: string
	/** The month arrows of a calendar. */
	previousMonth: string
	nextMonth: string
	/** The swatch that clears a colour, and the one that opens the system colour picker. */
	noColor: string
	customColor: string
	/** The buttons of a stepper, and the one that turns its value into a field. */
	increase: string
	decrease: string
	editValue: string
	/** The two columns of a time picker. */
	hours: string
	minutes: string
	/** Confirms a picker that stages its choice. */
	apply: string
	/** A date range's two ends. */
	rangeStart: string
	rangeEnd: string
	/** A date or time field with nothing chosen. */
	noDate: string
	noTime: string
	/** What a multiple picker says when more are chosen than fit: "3 selected". */
	selectedCount: (count: number) => string
	/** The eye of a password field. */
	showPassword: string
	hidePassword: string
	/** The pager of a table or a long list. */
	previousPage: string
	nextPage: string
	pageOf: (page: number, pages: number) => string
	rowsPerPage: string
	/** A dropzone between opening the system picker and getting the files. */
	preparingFiles: string
	/** Announced while a pull to refresh waits for its data. */
	refreshing: string
	/** The tools of a log view. */
	wrapLines: string
	copyLog: string
	copied: string
	jumpToEnd: string
	/** Over a log that keeps only its newest lines: "1,204 earlier lines hidden". */
	earlierLines: (count: number) => string
	/** A chart with nothing to draw yet. */
	noData: string
}

export const en: AudhumlaMessages = {
	locale: 'en',
	loading: 'Loading',
	dismiss: 'Dismiss',
	remove: 'Remove',
	removeNamed: (label) => `Remove ${label}`,
	kbdThen: 'then',
	moreCount: (count) => `${count} more`,
	close: 'Close',
	cancel: 'Cancel',
	notifications: 'Notifications',
	search: 'Search',
	noResults: 'No results',
	createNamed: (query) => `Create “${query}”`,
	choose: 'Choose…',
	selectedCount: (count) => `${count} selected`,
	showPassword: 'Show password',
	hidePassword: 'Hide password',
	previousPage: 'Previous page',
	nextPage: 'Next page',
	pageOf: (page, pages) => `${page} / ${pages}`,
	rowsPerPage: 'Rows per page',
	clear: 'Clear',
	steps: 'Steps',
	navigation: 'Navigation',
	skipToContent: 'Skip to content',
	back: 'Back',
	account: 'Account',
	digitOf: (digit, digits) => `Digit ${digit} of ${digits}`,
	stepDone: 'done',
	previousMonth: 'Previous month',
	nextMonth: 'Next month',
	noColor: 'No colour',
	customColor: 'Custom colour',
	preparingFiles: 'Getting the files ready…',
	refreshing: 'Refreshing',
	wrapLines: 'Wrap lines',
	copyLog: 'Copy',
	copied: 'Copied',
	jumpToEnd: 'Jump to the end',
	earlierLines: (count) => `${count.toLocaleString('en')} earlier lines hidden`,
	noData: 'No data yet',
	increase: 'Increase',
	decrease: 'Decrease',
	editValue: 'Edit value',
	hours: 'Hours',
	minutes: 'Minutes',
	apply: 'Apply',
	rangeStart: 'Start',
	rangeEnd: 'End',
	noDate: 'Pick a date',
	noTime: '--:--',
}

export const es: AudhumlaMessages = {
	locale: 'es',
	loading: 'Cargando',
	dismiss: 'Cerrar',
	remove: 'Quitar',
	removeNamed: (label) => `Quitar ${label}`,
	kbdThen: 'y luego',
	moreCount: (count) => `${count} más`,
	close: 'Cerrar',
	cancel: 'Cancelar',
	notifications: 'Notificaciones',
	search: 'Buscar',
	noResults: 'Sin resultados',
	createNamed: (query) => `Crear «${query}»`,
	choose: 'Elegir…',
	selectedCount: (count) => `${count} seleccionados`,
	showPassword: 'Mostrar contraseña',
	hidePassword: 'Ocultar contraseña',
	previousPage: 'Página anterior',
	nextPage: 'Página siguiente',
	pageOf: (page, pages) => `${page} / ${pages}`,
	rowsPerPage: 'Filas por página',
	clear: 'Borrar',
	steps: 'Pasos',
	navigation: 'Navegación',
	skipToContent: 'Saltar al contenido',
	back: 'Volver',
	account: 'Cuenta',
	digitOf: (digit, digits) => `Dígito ${digit} de ${digits}`,
	stepDone: 'hecho',
	previousMonth: 'Mes anterior',
	nextMonth: 'Mes siguiente',
	noColor: 'Sin color',
	customColor: 'Color personalizado',
	preparingFiles: 'Preparando los archivos…',
	refreshing: 'Actualizando',
	wrapLines: 'Ajustar líneas',
	copyLog: 'Copiar',
	copied: 'Copiado',
	jumpToEnd: 'Ir al final',
	earlierLines: (count) => `${count.toLocaleString('es')} líneas anteriores ocultas`,
	noData: 'Aún no hay datos',
	increase: 'Aumentar',
	decrease: 'Disminuir',
	editValue: 'Editar valor',
	hours: 'Horas',
	minutes: 'Minutos',
	apply: 'Aplicar',
	rangeStart: 'Inicio',
	rangeEnd: 'Fin',
	noDate: 'Elige una fecha',
	noTime: '--:--',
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
