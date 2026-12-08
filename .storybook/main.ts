import type { StorybookConfig } from '@storybook/vue3-vite'

const config: StorybookConfig = {
	stories: ['../src/**/*.stories.ts'],
	addons: ['@storybook/addon-a11y'],
	core: { disableTelemetry: true },
	framework: {
		name: '@storybook/vue3-vite',
		// The root vite.config.ts is the library build; the catalogue has its own.
		options: { builder: { viteConfigPath: '.storybook/vite.config.ts' } },
	},
}

export default config
