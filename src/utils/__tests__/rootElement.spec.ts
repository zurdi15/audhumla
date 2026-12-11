import { describe, expect, it } from 'vitest'
import { defineComponent, h, Teleport, type ComponentPublicInstance } from 'vue'
import { mount } from '@vue/test-utils'

import { rootElement } from '../rootElement'

const Single = defineComponent({ render: () => h('button', 'one') })
const Several = defineComponent({
	render: () => [h('button', 'many'), h(Teleport, { to: 'body' }, h('div', 'panel'))],
})

describe('rootElement', () => {
	it('is the element of a single-root component', () => {
		const wrapper = mount(Single)
		expect(rootElement(wrapper.vm as ComponentPublicInstance)?.tagName).toBe('BUTTON')
	})

	it('skips the text node a several-root component starts with', () => {
		const wrapper = mount(Several, { attachTo: document.body })
		expect(rootElement(wrapper.vm as ComponentPublicInstance)?.tagName).toBe('BUTTON')
		wrapper.unmount()
	})

	it('is null when there is nothing', () => {
		expect(rootElement(null)).toBeNull()
	})
})
