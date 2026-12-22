import { cva, type VariantProps } from 'class-variance-authority'

/**
 * `variant` is the weight (how loud the button is), `tone` the meaning. A
 * destructive confirmation is primary + danger; a "Delete" in a toolbar is
 * ghost + danger. `link` is an action inside or under text: no box, so it takes
 * only the room of its words.
 */
export const buttonVariants = cva(
	[
		`
			relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-ctl font-medium
			whitespace-nowrap select-none
		`,
		// Pressed, it gives a little under the finger. Not while busy: nothing would happen.
		'transition duration-fast ease-out not-aria-disabled:active:scale-97',
		'disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-60',
	],
	{
		variants: {
			variant: {
				primary: '',
				secondary: 'border bg-surface',
				ghost: '',
				link: 'underline decoration-dotted underline-offset-4 hover:decoration-solid',
			},
			tone: {
				default: '',
				danger: '',
			},
			size: {
				sm: 'h-8 px-2.5 text-sm',
				md: 'h-9 px-3.5 text-base pointer-coarse:h-10 pointer-coarse:text-md',
				lg: 'h-11 px-5 text-lg',
			},
			block: {
				true: 'w-full',
			},
		},
		compoundVariants: [
			{ variant: 'primary', tone: 'default', class: 'bg-accent text-on-accent hover:bg-accent-hover' },
			// A hover tint would cost the label its tested contrast: a halo instead.
			{ variant: 'primary', tone: 'danger', class: 'bg-danger text-on-state hover:ring-3 hover:ring-danger/25' },
			{ variant: 'secondary', tone: 'default', class: 'border-line-strong text-ink hover:bg-surface-sunken' },
			{ variant: 'secondary', tone: 'danger', class: 'border-danger/40 text-danger hover:bg-danger-subtle' },
			{ variant: 'ghost', tone: 'default', class: 'text-ink-muted hover:bg-surface-sunken hover:text-ink' },
			{ variant: 'ghost', tone: 'danger', class: 'text-danger hover:bg-danger-subtle' },
			{ variant: 'link', tone: 'default', class: 'text-accent' },
			{ variant: 'link', tone: 'danger', class: 'text-danger' },
			{ variant: 'link', class: 'h-auto gap-1 px-0 pointer-coarse:h-auto' },
		],
		defaultVariants: {
			variant: 'secondary',
			tone: 'default',
			size: 'md',
		},
	},
)

export const iconButtonSizes = {
	sm: 'size-8 px-0',
	md: 'size-9 px-0 pointer-coarse:size-10',
	lg: 'size-11 px-0',
} as const

export type ButtonVariants = VariantProps<typeof buttonVariants>
export type ButtonVariant = NonNullable<ButtonVariants['variant']>
export type ButtonTone = NonNullable<ButtonVariants['tone']>
export type ButtonSize = NonNullable<ButtonVariants['size']>
