import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

import { tokensStylesheet, type DomainTokens } from '../tokens/define'
import { guard } from './guard'
import { checkUtilities } from './utilities'

const HELP = `audhumla <command>

  tokens build <file> [--out <css>]
      Render an app's domain tokens (a module whose default export is
      defineTokens({...})) to CSS. Default output: next to the source, .css.

  guard [--src src] [--exclude <path>]...
      Fail on raw hex colours, raw cubic-bezier(), arbitrary Tailwind lengths
      and dark: variants. A line with "audhumla-guard-ignore" is skipped.

  guard:utilities [--src src] [--dist dist] [--allow <utility>]...
      After a build: fail if a utility from a scale the bridge redefines
      (colour, radius, shadow, type, motion, z-index) produced no CSS, or if
      the sources read a custom property nothing declares.
`

async function buildTokens(file: string, out: string | undefined) {
	const source = resolve(file)
	const module = (await import(pathToFileURL(source).href)) as { default?: DomainTokens }
	if (!module.default) throw new Error(`${file} has no default export: export default defineTokens({...}).`)
	const target = out ? resolve(out) : source.replace(/\.[cm]?[jt]s$/, '.css')
	mkdirSync(dirname(target), { recursive: true })
	writeFileSync(target, tokensStylesheet(module.default))
	console.log(`✓ tokens → ${target}`)
}

async function main(argv: string[]): Promise<number> {
	const { positionals, values } = parseArgs({
		args: argv,
		allowPositionals: true,
		options: {
			out: { type: 'string' },
			src: { type: 'string', default: 'src' },
			dist: { type: 'string', default: 'dist' },
			exclude: { type: 'string', multiple: true, default: [] },
			allow: { type: 'string', multiple: true, default: [] },
			help: { type: 'boolean', short: 'h' },
		},
	})
	const [command, subcommand, file] = positionals
	const cwd = process.cwd()

	if (values.help || !command) {
		console.log(HELP)
		return command ? 0 : 1
	}

	if (command === 'tokens' && subcommand === 'build' && file) {
		await buildTokens(file, values.out)
		return 0
	}

	if (command === 'guard') {
		const violations = guard({ src: values.src, exclude: values.exclude, cwd })
		for (const violation of violations) {
			console.error(`${violation.file}:${violation.line}  ${violation.message}\n    ${violation.text}`)
		}
		if (violations.length > 0) {
			console.error(`✗ guard: ${violations.length} raw value(s) outside the tokens`)
			return 1
		}
		console.log('✓ guard: no raw values outside the tokens')
		return 0
	}

	if (command === 'guard:utilities') {
		const { checked, missing, undeclared } = checkUtilities({ src: values.src, dist: values.dist, allow: values.allow, cwd })
		if (missing.length > 0) {
			console.error('✗ guard:utilities: these utilities produced no CSS (typo, or a token that does not exist):')
			for (const utility of missing) console.error(`    ${utility}`)
		}
		if (undeclared.length > 0) {
			console.error('✗ guard:utilities: these custom properties are read but never declared:')
			for (const name of undeclared) console.error(`    ${name}`)
		}
		if (missing.length > 0 || undeclared.length > 0) return 1
		console.log(`✓ guard:utilities: ${checked} utilities and variables checked against ${values.dist}`)
		return 0
	}

	console.error(HELP)
	return 1
}

main(process.argv.slice(2)).then(
	(code) => process.exit(code),
	(error: unknown) => {
		console.error(`✗ ${error instanceof Error ? error.message : String(error)}`)
		process.exit(1)
	},
)
