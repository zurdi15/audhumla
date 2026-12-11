import { cva } from 'class-variance-authority'
import { computed, inject, provide, type ComputedRef, type InjectionKey } from 'vue'

export interface FieldContext {
	id: string
	/** The field's label text, for controls that also need it as a title (a select's sheet). */
	label: ComputedRef<string>
	describedBy: ComputedRef<string | undefined>
	invalid: ComputedRef<boolean>
	required: ComputedRef<boolean>
	/** Set when the label sits inside the control as its placeholder. */
	placeholder?: ComputedRef<string | undefined>
}

const FIELD_KEY: InjectionKey<FieldContext> = Symbol('AuField')

export function provideField(context: FieldContext): void {
	provide(FIELD_KEY, context)
}

/** Controls pick up their id, description and state from an enclosing AuField. */
export function useFieldContext(): FieldContext | null {
	return inject(FIELD_KEY, null)
}

/**
 * The attributes a control takes from its field, letting its own attributes win:
 * an `id` or `aria-describedby` set on the control is kept.
 */
export function useFieldAttrs(attrs: Record<string, unknown>, invalid: () => boolean) {
	const field = useFieldContext()
	return computed(() => ({
		id: (attrs.id as string | undefined) ?? field?.id,
		'aria-describedby': (attrs['aria-describedby'] as string | undefined) ?? field?.describedBy.value,
		'aria-invalid': invalid() || field?.invalid.value ? (true as const) : undefined,
		required: (attrs.required as boolean | undefined) ?? (field?.required.value || undefined),
		placeholder: (attrs.placeholder as string | undefined) ?? field?.placeholder?.value,
	}))
}

/**
 * The box shared by inputs and, from 0.3, select and combobox triggers. The ring
 * follows the global focus style; 16px text on touch keeps iOS from zooming in.
 */
export const fieldBoxVariants = cva(
	[
		'flex w-full items-center gap-2 rounded-ctl border bg-surface text-ink transition-colors duration-fast ease-out',
		'focus-within:outline-2 focus-within:outline-offset-2 has-disabled:cursor-not-allowed has-disabled:opacity-60',
	],
	{
		variants: {
			size: {
				sm: 'h-8 px-2 text-sm',
				md: 'h-9 px-2.5 text-base pointer-coarse:h-11 pointer-coarse:text-lg',
			},
			invalid: {
				true: 'border-danger focus-within:outline-danger',
				false: 'border-line-strong focus-within:outline-focus',
			},
		},
		defaultVariants: { size: 'md', invalid: false },
	},
)
