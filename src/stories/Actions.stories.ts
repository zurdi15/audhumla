import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { ref } from 'vue'

import { AuButton, AuIconButton, AuKbd, AuSpinner } from '../components'
import { CheckGlyph, ChevronDownGlyph, CloseGlyph, InfoGlyph, PlusGlyph } from '../components/icons'

const meta = {
	title: 'Components/Actions',
	component: AuButton,
	args: { variant: 'secondary', tone: 'default', size: 'md', loading: false, disabled: false },
	argTypes: {
		variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'link'] },
		tone: { control: 'inline-radio', options: ['default', 'danger'] },
		size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
	},
} satisfies Meta<typeof AuButton>

export default meta

type Story = StoryObj<typeof meta>

const page = 'grid max-w-3xl gap-8 p-8'

/** One button with every prop in the controls panel. */
export const Playground: Story = {
	render: (args) => ({
		components: { AuButton },
		setup: () => ({ args, CheckGlyph }),
		template: '<div class="p-8"><AuButton v-bind="args" :icon="CheckGlyph">Save changes</AuButton></div>',
	}),
}

/** Weight × meaning, then sizes and states. */
export const Buttons: Story = {
	render: () => ({
		components: { AuButton },
		setup: () => ({ CheckGlyph, variants: ['primary', 'secondary', 'ghost', 'link'] as const }),
		template: `
			<div class="${page}">
				<div v-for="tone in ['default', 'danger']" :key="tone" class="flex flex-wrap items-center gap-3">
					<AuButton v-for="variant in variants" :key="variant" :variant="variant" :tone="tone">
						{{ tone === 'danger' ? 'Delete' : variant }}
					</AuButton>
				</div>
				<div class="flex flex-wrap items-center gap-3">
					<AuButton size="sm">Small</AuButton>
					<AuButton>Medium</AuButton>
					<AuButton size="lg" variant="primary">Large</AuButton>
				</div>
				<div class="flex flex-wrap items-center gap-3">
					<AuButton variant="primary" :icon="CheckGlyph">With icon</AuButton>
					<AuButton variant="primary" loading>Saving</AuButton>
					<AuButton disabled>Disabled</AuButton>
					<AuButton as="a" href="#" variant="ghost">A link</AuButton>
					<AuButton shortcut="Mod+Enter" variant="primary">Send</AuButton>
				</div>
				<AuButton block variant="primary">Block</AuButton>
			</div>
		`,
	}),
}

/** Press any of them: the spinner takes the icon's place, or sits over the label without changing the width. */
export const Loading: Story = {
	render: () => ({
		components: { AuButton, AuIconButton },
		setup: () => {
			const busy = ref<string | null>(null)
			const run = (name: string) => {
				busy.value = name
				setTimeout(() => (busy.value = null), 1500)
			}
			return { busy, run, PlusGlyph, ChevronDownGlyph }
		},
		template: `
			<div class="${page}">
				<div class="flex flex-wrap items-center gap-3">
					<AuButton :icon="PlusGlyph" :loading="busy === 'icon'" @click="run('icon')">Refresh</AuButton>
					<AuButton variant="primary" :icon-end="ChevronDownGlyph" :loading="busy === 'end'" @click="run('end')">Next</AuButton>
					<AuButton variant="primary" :loading="busy === 'plain'" @click="run('plain')">Save changes</AuButton>
					<AuIconButton :icon="PlusGlyph" label="Refresh" variant="secondary" :loading="busy === 'only'" @click="run('only')" />
				</div>
			</div>
		`,
	}),
}

export const IconButtons: Story = {
	render: () => ({
		components: { AuIconButton },
		setup: () => ({ CheckGlyph, CloseGlyph, InfoGlyph }),
		template: `
			<div class="${page}">
				<div class="flex items-center gap-3">
					<AuIconButton :icon="CheckGlyph" label="Mark done" size="sm" />
					<AuIconButton :icon="InfoGlyph" label="Details" />
					<AuIconButton :icon="CloseGlyph" label="Close" size="lg" />
					<AuIconButton :icon="CheckGlyph" label="Confirm" variant="primary" />
					<AuIconButton :icon="CloseGlyph" label="Delete" tone="danger" variant="secondary" />
					<AuIconButton :icon="CheckGlyph" label="Saving" loading />
				</div>
			</div>
		`,
	}),
}

export const KeysAndSpinners: Story = {
	name: 'Keys and spinners',
	render: () => ({
		components: { AuKbd, AuSpinner },
		template: `
			<div class="${page}">
				<div class="flex flex-wrap items-center gap-4 text-sm text-ink-muted">
					<AuKbd shortcut="Mod+K" />
					<AuKbd shortcut="Shift+Delete" />
					<AuKbd shortcut="KeyG KeyO" />
				</div>
				<div class="flex items-center gap-4 text-accent">
					<AuSpinner />
					<AuSpinner class="size-6" label="Loading results" />
					<span class="flex items-center gap-2 text-sm text-ink-muted"><AuSpinner /> Syncing…</span>
				</div>
			</div>
		`,
	}),
}
