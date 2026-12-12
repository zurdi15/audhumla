import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'

import AuConfirmHost from '../AuConfirm/AuConfirmHost.vue'
import { confirm, pendingConfirm } from '../AuConfirm/confirm'
import AuToaster from '../AuToast/AuToaster.vue'
import { dismissToast, pauseToast, resumeToast, toast, toasts } from '../AuToast/toast'

const mounted: VueWrapper[] = []

// Vue ignores an event stamped (by AuButton's capture handler) no later than the
// moment its listener was attached: a click in the same millisecond as the render
// is dropped. People can't click that fast; tests wait out the millisecond.
const rendered = async () => {
	await nextTick()
	await new Promise((resolve) => setTimeout(resolve, 2))
}

afterEach(() => {
	mounted.splice(0).forEach((wrapper) => wrapper.unmount())
	toasts.value.forEach((item) => dismissToast(item.id))
	document.body.innerHTML = ''
	vi.useRealTimers()
})

describe('toast', () => {
	beforeEach(() => vi.useFakeTimers())

	it('goes away on its own; an error stays twice as long', () => {
		toast('Saved')
		toast.danger('Sync failed')
		vi.advanceTimersByTime(4000)
		expect(toasts.value.map((item) => item.title)).toEqual(['Sync failed'])
		vi.advanceTimersByTime(4000)
		expect(toasts.value).toEqual([])
	})

	it('renews the same message instead of stacking copies', () => {
		const first = toast.danger('Offline')
		vi.advanceTimersByTime(6000)
		const second = toast.danger('Offline')
		expect(second).toBe(first)
		expect(toasts.value).toHaveLength(1)
		vi.advanceTimersByTime(6000)
		expect(toasts.value).toHaveLength(1)
	})

	it('keeps the three newest', () => {
		;['One', 'Two', 'Three', 'Four'].forEach((title) => toast(title))
		expect(toasts.value.map((item) => item.title)).toEqual(['Two', 'Three', 'Four'])
	})

	it('waits while paused, and stays until dismissed with an infinite duration', () => {
		const id = toast('Uploading', { duration: Infinity })
		const other = toast.success('Done')
		pauseToast(other)
		vi.advanceTimersByTime(10_000)
		expect(toasts.value).toHaveLength(2)
		resumeToast(other)
		vi.advanceTimersByTime(4000)
		expect(toasts.value.map((item) => item.id)).toEqual([id])
		toast.dismiss(id)
		expect(toasts.value).toEqual([])
	})
})

describe('AuToaster', () => {
	function mountToaster() {
		const wrapper = mount(AuToaster, { attachTo: document.body })
		mounted.push(wrapper)
		return () => document.querySelector('section')!
	}

	it('renders toasts in a named live region that presses never count as outside', async () => {
		const region = mountToaster()
		toast.success('Backup finished', { description: '2,184 photos copied.' })
		await nextTick()
		expect(region().getAttribute('aria-label')).toBe('Notifications')
		expect(region().hasAttribute('data-au-ignore-outside')).toBe(true)
		expect(region().querySelector('[aria-live="polite"]')).not.toBeNull()
		expect(region().textContent).toContain('Backup finished')
		expect(region().textContent).toContain('2,184 photos copied.')
	})

	it('runs the action and dismisses the toast', async () => {
		const region = mountToaster()
		const onClick = vi.fn()
		toast('Trip archived', { action: { label: 'Undo', onClick } })
		await rendered()
		const undo = [...region().querySelectorAll('button')].find((button) => button.textContent?.includes('Undo'))!
		undo.click()
		expect(onClick).toHaveBeenCalledOnce()
		expect(toasts.value).toEqual([])
	})

	it('dismisses from its close button', async () => {
		const region = mountToaster()
		toast('Saved')
		await rendered()
		region().querySelector<HTMLElement>('[aria-label="Dismiss"]')!.click()
		expect(toasts.value).toEqual([])
	})
})

describe('confirm', () => {
	function mountHost() {
		const wrapper = mount(AuConfirmHost, { attachTo: document.body })
		mounted.push(wrapper)
	}

	const button = (text: string) =>
		[...document.querySelectorAll<HTMLElement>('dialog button')].find((element) => element.textContent?.includes(text))!

	it('draws the icon it is given, tinted by the tone', async () => {
		mountHost()
		void confirm({ title: 'Delete?', confirmLabel: 'Delete', tone: 'danger', icon: defineComponent({ render: () => h('svg', { id: 'glyph' }) }) })
		await rendered()
		expect(document.querySelector('dialog svg#glyph')).not.toBeNull()
		expect(document.querySelector('dialog .text-danger')).not.toBeNull()
	})

	it('resolves true when confirmed and false when cancelled', async () => {
		mountHost()
		const yes = confirm({ title: 'Archive this trip?', confirmLabel: 'Archive' })
		await rendered()
		expect(document.querySelector('dialog h2')?.textContent).toContain('Archive this trip?')
		button('Archive').click()
		await expect(yes).resolves.toBe(true)

		const no = confirm({ title: 'Archive this trip?', confirmLabel: 'Archive' })
		await rendered()
		button('Cancel').click()
		await expect(no).resolves.toBe(false)
	})

	it('settles an unanswered question as false when another one comes', async () => {
		const first = confirm({ title: 'First?', confirmLabel: 'Yes' })
		const second = confirm({ title: 'Second?', confirmLabel: 'Yes' })
		await expect(first).resolves.toBe(false)
		expect(pendingConfirm.value?.title).toBe('Second?')
		pendingConfirm.value?.resolve(false)
		pendingConfirm.value = null
		await expect(second).resolves.toBe(false)
	})

	it('starts a destructive question on Cancel', async () => {
		mountHost()
		void confirm({ title: 'Delete this trip?', confirmLabel: 'Delete', tone: 'danger' })
		await vi.waitFor(() => expect(document.activeElement?.textContent).toContain('Cancel'))
		expect(button('Delete').className).toContain('bg-danger')
	})
})
