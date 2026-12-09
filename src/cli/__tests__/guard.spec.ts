import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { GENERATED_HEADER } from '../../tokens/generate'
import { guard, scanContent } from '../guard'
import { checkUtilities, extractUtilities } from '../utilities'

const rules = (content: string) => scanContent('file.vue', content).map((violation) => violation.rule)

describe('guard rules', () => {
	it('catch raw hex, raw easings, arbitrary lengths and dark: variants', () => {
		expect(rules('<div style="color: #fff">')).toEqual(['hex'])
		expect(rules('transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1);')).toEqual(['bezier'])
		expect(rules('<p class="text-[13px]">')).toEqual(['arbitrary-length'])
		expect(rules('<p class="bg-surface dark:bg-canvas">')).toEqual(['dark-variant'])
	})

	it('let tokens and the scale through', () => {
		expect(rules('<p class="bg-surface text-ink-muted rounded-card duration-base ease-out">')).toEqual([])
		expect(rules('const themes = { dark: { canvas: x } }')).toEqual([])
		expect(rules('<a href="#main">')).toEqual([])
	})

	it('skip a line that says why, and generated stylesheets', () => {
		expect(rules('fill: #000; /* audhumla-guard-ignore: print-only black */')).toEqual([])
		expect(scanContent('tokens.css', `${GENERATED_HEADER}\n:root { --tt-x: #fff; }`)).toEqual([])
	})
})

describe('guard and guard:utilities on a project', () => {
	let cwd: string
	const write = (path: string, content: string) => {
		mkdirSync(dirname(join(cwd, path)), { recursive: true })
		writeFileSync(join(cwd, path), content)
	}

	beforeEach(() => {
		cwd = mkdtempSync(join(tmpdir(), 'audhumla-guard-'))
	})
	afterEach(() => {
		rmSync(cwd, { recursive: true, force: true })
	})

	it('reports file and line, skips tests, stories and excluded paths', () => {
		write('src/App.vue', '<template>\n  <p class="text-[#f00]">\n</template>')
		write('src/App.spec.ts', 'expect(color).toBe("#ffffff")')
		write('src/Card.stories.ts', 'background: "#000"')
		write('src/legacy/Old.vue', '<p style="color:#123456">')
		const violations = guard({ src: 'src', exclude: ['src/legacy'], cwd })
		expect(violations.map(({ file, line, rule }) => ({ file, line, rule }))).toEqual([
			{ file: 'src/App.vue', line: 2, rule: 'hex' },
		])
	})

	it('finds utilities that produced no CSS', () => {
		write('src/App.vue', '<template><p class="bg-surface text-ink-subtle hover:bg-accent/50"></p></template>')
		write('dist/assets/index.css', '.bg-surface{}.hover\\:bg-accent\\/50:hover{}')
		expect(checkUtilities({ src: 'src', dist: 'dist', allow: [], cwd })).toEqual({
			checked: 3,
			missing: ['text-ink-subtle'],
			undeclared: [],
		})
		expect(checkUtilities({ src: 'src', dist: 'dist', allow: ['text-ink-subtle'], cwd }).missing).toEqual([])
	})

	it('finds scales the bridge wiped and variables nothing declares', () => {
		write('src/Card.vue', `<template>
	<div class="rounded-sm shadow-lg z-(--app-z-nav) rounded-card" :style="{ '--i': index, transition: 'opacity var(--app-dur)' }">
		<span class="[--from:1] translate-x-(--from) opacity-(--i)" />
	</div>
</template>`)
		write('dist/app.css', '.rounded-card{border-radius:var(--au-radius-card)}.z-\\(--app-z-nav\\){z-index:var(--app-z-nav)}.\\[--from\\:1\\]{--from:1}')
		const report = checkUtilities({ src: 'src', dist: 'dist', allow: [], cwd })
		expect(report.missing).toEqual(['rounded-sm', 'shadow-lg'])
		expect(report.undeclared).toEqual(['--app-dur', '--app-z-nav'])
	})

	it('needs a build to compare against', () => {
		write('src/App.vue', '<p class="bg-surface">')
		expect(() => checkUtilities({ src: 'src', dist: 'dist', allow: [], cwd })).toThrow(/build the app first/)
	})
})

describe('utility extraction', () => {
	it('ignores CSS properties, attributes and <style> blocks', () => {
		const found = extractUtilities(`
			<template><svg stroke-width="2" class="stroke-accent"/></template>
			<style>.x { border-color: red; text-align: left; }</style>
			const css = 'outline-offset: 2px'
		`)
		expect([...found]).toEqual(['stroke-accent'])
	})

	it('reads radius, type, motion and z utilities, with variants and negatives', () => {
		const found = extractUtilities('<div class="md:rounded-ctl hover:font-display -z-10 ease-out duration-fast animate-pop-in" />')
		expect([...found].sort()).toEqual(['animate-pop-in', 'duration-fast', 'ease-out', 'font-display', 'rounded-ctl', 'z-10'])
	})
})
