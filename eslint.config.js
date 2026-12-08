import js from '@eslint/js'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import betterTailwindcss from 'eslint-plugin-better-tailwindcss'
import pluginVue from 'eslint-plugin-vue'

export default defineConfigWithVueTs(
	{
		ignores: ['dist/**', 'generated/**', 'storybook-static/**', 'node_modules/**'],
	},
	js.configs.recommended,
	pluginVue.configs['flat/recommended'],
	vueTsConfigs.recommended,
	{
		rules: {
			quotes: ['error', 'single', { avoidEscape: true }],
			'comma-dangle': ['error', 'always-multiline'],
			semi: ['error', 'never'],
			indent: ['error', 'tab', { SwitchCase: 1 }],

			'vue/html-indent': ['error', 'tab'],
			'vue/component-api-style': ['error', ['script-setup']],
			'vue/block-lang': ['error', { script: { lang: 'ts' } }],
			'vue/define-macros-order': 'error',
			'vue/custom-event-name-casing': ['error', 'camelCase'],
			'vue/component-name-in-template-casing': ['error', 'PascalCase'],
			'vue/padding-line-between-blocks': 'error',
			'vue/no-ref-object-reactivity-loss': 'error',
			'vue/no-setup-props-reactivity-loss': 'error',
			// Catalogue pages are single-word by nature (VisualLanguage is two, components are Au*).
			'vue/multi-word-component-names': 'off',

			'@typescript-eslint/no-unused-vars': [
				'error',
				{ caughtErrors: 'all', caughtErrorsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
			],
		},
	},
	{
		...betterTailwindcss.configs.recommended,
		files: ['src/**/*.vue', 'src/**/*.ts'],
		settings: {
			'better-tailwindcss': {
				entryPoint: '.storybook/preview.css',
			},
		},
		rules: {
			...betterTailwindcss.configs.recommended.rules,
			'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
			// Colours only come from tokens: no palette escapes like bg-[#fff] or text-[oklch(...)].
			'better-tailwindcss/no-restricted-classes': [
				'error',
				{
					restrict: [
						{
							pattern: '^.*\\[(#|rgb|hsl|oklch|oklab|lab|lch|color-mix).*\\]$',
							message: 'Arbitrary colours skip the design system: use a token.',
						},
					],
				},
			],
		},
	},
	{
		// Tests mount small harness components next to each other and read refs in render functions.
		files: ['**/*.spec.ts'],
		rules: {
			'vue/one-component-per-file': 'off',
			'vue/no-ref-object-reactivity-loss': 'off',
		},
	},
)
