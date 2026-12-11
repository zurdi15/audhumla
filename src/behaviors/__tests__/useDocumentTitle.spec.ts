import { describe, expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { useDocumentTitle } from '../useDocumentTitle'

describe('useDocumentTitle', () => {
	it('joins the page and the app, and follows the page', async () => {
		const page = ref<string | null>('Home')
		const scope = effectScope()
		scope.run(() => useDocumentTitle(page, 'Muninn'))
		expect(document.title).toBe('Home | Muninn')

		page.value = null
		await nextTick()
		expect(document.title).toBe('Muninn')
		scope.stop()
	})
})
