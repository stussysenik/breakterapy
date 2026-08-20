// The CLI surface. Every verb is derived from the registry — this file names no
// command, declares no argument and implements no effect, so a verb cannot
// exist here that the MCP server does not also have.
//
// A terminal hands over strings. The one thing this file decides is how a
// string becomes the type a command's schema declares, and it reads that type
// out of the same JSON Schema the MCP surface publishes rather than from a
// second table that would drift.
import { join } from 'node:path'
import { z } from 'zod'

import { REGISTRY, byName } from './registry.ts'
import type { Command, CommandName, Ctx } from './command.ts'
import { text } from './report.ts'

export type Verb = {
	readonly name: string
	readonly about: string
	/** The published argument contract, in the form both surfaces state it. */
	readonly args: Record<string, unknown>
}

export const verbs = (): readonly Verb[] =>
	REGISTRY.map((command) => ({
		name: command.name,
		about: command.about,
		args: z.toJSONSchema(command.args) as Record<string, unknown>,
	}))

/** Declared JSON Schema type per argument, which is the only coercion rule. */
const kinds = (command: Command): ReadonlyMap<string, string> => {
	const schema = z.toJSONSchema(command.args) as {
		readonly properties?: Record<string, { readonly type?: string }>
	}
	return new Map(
		Object.entries(schema.properties ?? {}).map(([key, shape]) => [key, shape.type ?? 'string']),
	)
}

const value = (kind: string | undefined, raw: string): unknown => {
	if (kind === 'integer' || kind === 'number') return Number(raw)
	if (kind === 'boolean') return raw === 'true'
	return raw
}

export type Flags =
	| { readonly ok: true; readonly args: Record<string, unknown> }
	| { readonly ok: false; readonly detail: string }

/**
 * `--key value` pairs into the object the command's schema will parse. An
 * undeclared key is carried through unchanged so the schema refuses it by name;
 * deciding here what is unknown would be a second validation.
 */
export const flags = (command: Command, argv: readonly string[]): Flags => {
	const kind = kinds(command)
	const args: Record<string, unknown> = {}

	for (let at = 0; at < argv.length; at += 2) {
		const flag = argv[at]
		if (flag === undefined || !flag.startsWith('--')) {
			return { ok: false, detail: `${String(flag)} is not a --flag` }
		}
		const key = flag.slice(2)
		const raw = argv[at + 1]
		if (raw === undefined) return { ok: false, detail: `--${key} takes a value` }
		args[key] = value(kind.get(key), raw)
	}

	return { ok: true, args }
}

export const usage = (): string =>
	['verbs', ...REGISTRY.map((command) => `  ${command.name.padEnd(13)} ${command.about}`)].join('\n')

export type Exit = { readonly code: number; readonly out: string }

export const run = async (argv: readonly string[], ctx: Ctx): Promise<Exit> => {
	const [verb, ...rest] = argv
	if (verb === undefined) return { code: 2, out: usage() }

	const command = byName.get(verb as CommandName)
	if (!command) return { code: 2, out: `no verb ${verb}\n${usage()}` }

	const parsed = flags(command, rest)
	if (!parsed.ok) return { code: 2, out: parsed.detail }

	const result = await command.run(parsed.args, ctx)
	return { code: result.ok ? 0 : 1, out: text(result) }
}

if (process.argv[1] === import.meta.filename) {
	const exit = await run(process.argv.slice(2), { root: join(import.meta.dirname, '../..') })
	process.stdout.write(`${exit.out}\n`)
	process.exit(exit.code)
}
