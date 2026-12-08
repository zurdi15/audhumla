import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref, type PropType } from 'vue'

import { en, es, provideAudhumlaLocale, useAudhumlaMessages, type AudhumlaLocale, type AudhumlaMessages } from '..'

const Reader = defineComponent({
	setup() {
		const messages = useAudhumlaMessages()
		return () => h('p', `${messages.value.loading} · ${messages.value.removeNamed('Urgent')}`)
	},
})

const Provider = defineComponent({
	props: { locale: { type: [String, Object] as PropType<AudhumlaLocale | AudhumlaMessages>, required: true } },
	setup(props) {
		provideAudhumlaLocale(() => props.locale)
		return () => h(Reader)
	},
})

describe('messages', () => {
	it('are English when nothing is provided', () => {
		expect(mount(Reader).text()).toBe('Loading · Remove Urgent')
	})

	it('follow the provided locale, also when it changes', async () => {
		const wrapper = mount(Provider, { props: { locale: 'es' } })
		expect(wrapper.text()).toBe('Cargando · Quitar Urgent')
		await wrapper.setProps({ locale: 'en' })
		expect(wrapper.text()).toBe('Loading · Remove Urgent')
	})

	it('accept a whole message set', () => {
		const pirate = { ...en, loading: 'Hoisting' }
		expect(mount(Provider, { props: { locale: pirate } }).text()).toBe('Hoisting · Remove Urgent')
	})

	it('take a ref', async () => {
		const locale = ref<AudhumlaLocale>('en')
		const wrapper = mount(
			defineComponent({
				setup() {
					provideAudhumlaLocale(locale)
					return () => h(Reader)
				},
			}),
		)
		locale.value = 'es'
		await nextTick()
		expect(wrapper.text()).toContain('Cargando')
	})

	it('cover the same keys in every language', () => {
		expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort())
	})
})
