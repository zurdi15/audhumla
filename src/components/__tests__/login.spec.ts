import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AuLoginScreen from '../AuLoginScreen/AuLoginScreen.vue'

describe('AuLoginScreen', () => {
	it('heads the page with the app and holds its ways in', () => {
		const wrapper = mount(AuLoginScreen, {
			props: { title: 'Muninn', description: 'Tu memoria personal', logo: '/icon.png' },
			slots: { default: '<a href="/login">SSO</a>' },
		})

		expect(wrapper.get('h1').text()).toBe('Muninn')
		expect(wrapper.text()).toContain('Tu memoria personal')
		expect(wrapper.get('img').attributes('alt')).toBe('')
		expect(wrapper.get('a').attributes('href')).toBe('/login')
	})

	it('leaves out what it is not given', () => {
		const wrapper = mount(AuLoginScreen, { props: { title: 'Muninn' } })

		expect(wrapper.find('img').exists()).toBe(false)
		expect(wrapper.find('p').exists()).toBe(false)
	})
})
