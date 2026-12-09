import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const components = readdirSync(root, { recursive: true, encoding: 'utf8' })
	.filter((file) => file.endsWith('.vue'))
	.map((file) => ({ file, source: readFileSync(join(root, file), 'utf8') }))

describe('components', () => {
	it.each(components)('$file renders a single root element', ({ source }) => {
		// A root-level comment survives in dev builds and turns the component into a
		// fragment: the parent's class and aria-* attributes then go nowhere.
		const template = source.slice(source.indexOf('<template>') + '<template>'.length).trimStart()
		expect(template.startsWith('<!--')).toBe(false)
	})

	it('are all exported from the package', () => {
		const index = readFileSync(join(root, 'index.ts'), 'utf8')
		for (const { file } of components) {
			// Glyphs and the overlay plumbing are building blocks, not part of the API.
			if (file.startsWith('icons') || file.startsWith('internal')) continue
			expect(index, file).toContain(`'./${file}'`)
		}
	})
})
