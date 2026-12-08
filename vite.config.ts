import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Library build. Every module keeps its own file (preserveModules) so apps only
// ship what they import, and the CSS-producing parts are handled by
// scripts/build-css.ts, not by Vite.
export default defineConfig({
	plugins: [vue()],
	build: {
		target: 'es2023',
		minify: false,
		emptyOutDir: false,
		lib: {
			entry: {
				index: 'src/index.ts',
				'tokens/index': 'src/tokens/index.ts',
				'themes/index': 'src/themes/index.ts',
				'cli/audhumla': 'src/cli/audhumla.ts',
			},
			formats: ['es'],
		},
		rolldownOptions: {
			external: [/^vue($|\/)/, /^node:/, /^@fontsource/],
			output: {
				preserveModules: true,
				preserveModulesRoot: 'src',
				entryFileNames: '[name].js',
				banner: (chunk) => (chunk.fileName === 'cli/audhumla.js' ? '#!/usr/bin/env node' : ''),
			},
		},
	},
})
