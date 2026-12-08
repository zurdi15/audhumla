import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { themes } from '../themes'
import VisualLanguage from './VisualLanguage.vue'

const meta = {
	title: 'Foundations/Visual language',
	component: VisualLanguage,
} satisfies Meta<typeof VisualLanguage>

export default meta

type Story = StoryObj<typeof meta>

/** Every token of the theme and scheme picked in the toolbar. */
export const Tokens: Story = {
	args: { theme: themes[0]!, scheme: 'light' },
	render: (_args, { globals }) => {
		const theme = themes.find((candidate) => candidate.name === globals.theme) ?? themes[0]!
		const scheme = theme.schemes[globals.scheme as 'light' | 'dark'] ? globals.scheme : theme.defaultScheme
		return {
			components: { VisualLanguage },
			setup: () => ({ theme, scheme }),
			template: '<VisualLanguage :theme="theme" :scheme="scheme" />',
		}
	},
}
