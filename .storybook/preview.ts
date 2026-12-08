import type { Preview } from '@storybook/vue3-vite'

import { themes } from '../src/themes'
import './preview.css'

const preview: Preview = {
	globalTypes: {
		theme: {
			description: 'App theme',
			toolbar: {
				title: 'Theme',
				icon: 'paintbrush',
				items: themes.map((theme) => ({ value: theme.name, title: theme.name, right: theme.description })),
				dynamicTitle: true,
			},
		},
		scheme: {
			description: 'Colour scheme',
			toolbar: {
				title: 'Scheme',
				icon: 'contrast',
				items: [
					{ value: 'light', title: 'Light', icon: 'sun' },
					{ value: 'dark', title: 'Dark', icon: 'moon' },
				],
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: {
		theme: 'rime',
		scheme: 'light',
	},
	decorators: [
		(story, context) => {
			const theme = themes.find((candidate) => candidate.name === context.globals.theme) ?? themes[0]!
			const wanted = context.globals.scheme as 'light' | 'dark'
			// A one-scheme theme ignores the toggle, as it does in its app.
			const scheme = theme.schemes[wanted] ? wanted : theme.defaultScheme
			const root = document.documentElement
			root.dataset.auTheme = theme.name
			root.dataset.scheme = scheme
			return story()
		},
	],
	parameters: {
		layout: 'fullscreen',
		backgrounds: { disable: true },
		a11y: { test: 'error' },
	},
}

export default preview
