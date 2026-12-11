import { toValue, watchEffect, type MaybeRefOrGetter } from 'vue'

/**
 * Names the browser tab "Page | App", or just "App" while there is no page name.
 */
export function useDocumentTitle(page: MaybeRefOrGetter<string | null | undefined>, app: string): void {
	watchEffect(() => {
		const name = toValue(page)
		document.title = name ? `${name} | ${app}` : app
	})
}
