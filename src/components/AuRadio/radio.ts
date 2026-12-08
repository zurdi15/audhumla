import { inject, provide, type ComputedRef, type InjectionKey } from 'vue'

export type RadioValue = string | number

export interface RadioGroupContext {
	name: ComputedRef<string>
	value: ComputedRef<RadioValue | null | undefined>
	disabled: ComputedRef<boolean>
	describedBy: ComputedRef<string | undefined>
	select: (value: RadioValue) => void
}

const RADIO_GROUP_KEY: InjectionKey<RadioGroupContext> = Symbol('AuRadioGroup')

export function provideRadioGroup(context: RadioGroupContext): void {
	provide(RADIO_GROUP_KEY, context)
}

export function useRadioGroup(): RadioGroupContext {
	const group = inject(RADIO_GROUP_KEY, null)
	if (!group) throw new Error('AuRadio must be used inside an AuRadioGroup.')
	return group
}
