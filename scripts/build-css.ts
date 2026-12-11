/**
 * Renders the TypeScript sources into the stylesheets.
 *
 *   tsx scripts/build-css.ts          → generated/ (catalogue, tests, local work)
 *   tsx scripts/build-css.ts --dist   → dist/ (what the package ships)
 *
 * Deterministic: the same sources always give the same bytes.
 */
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { themes } from '../src/themes'
import { tailwindBridge } from '../src/tokens/bridge'
import { GENERATED_HEADER, generateTheme, themeStylesheet } from '../src/tokens/generate'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const toDist = process.argv.includes('--dist')
const out = join(root, toDist ? 'dist' : 'generated')

function write(path: string, content: string) {
	const file = join(out, path)
	mkdirSync(dirname(file), { recursive: true })
	writeFileSync(file, content)
}

// The bridge points Tailwind at the compiled components: dist/components when
// shipped, src/components when working in this repo.
write('css/tailwind.css', tailwindBridge(...(toDist ? ['../components', '../chart'] : ['../../src/components', '../../src/chart'])))

for (const theme of themes) {
	write(`themes/${theme.name}.css`, themeStylesheet(theme))
}

if (toDist) {
	for (const file of ['base.css', 'motion.css', 'fonts.css']) {
		copyFileSync(join(root, 'src/css', file), join(out, 'css', file))
	}
} else {
	// The catalogue shows every theme side by side, each scoped to
	// [data-au-theme=<name>] with an explicit [data-scheme].
	const generated = themes.map((theme) =>
		generateTheme(theme, { kind: 'scoped', selector: `[data-au-theme="${theme.name}"]` }),
	)
	const imports = [...new Set(generated.flatMap((theme) => theme.imports))]
	write('catalogue.css', [GENERATED_HEADER, ...imports, '', ...generated.map((theme) => theme.css), ''].join('\n\n'))
}

console.log(`audhumla: ${themes.length} themes → ${out}`)
