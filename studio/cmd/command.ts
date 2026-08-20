// One command, defined once. The MCP tool set and the CLI verb set are both
// derived from this type, so a command cannot exist on one surface only and
// cannot carry different arguments on each.
//
// Argument validation lives in `define`, not in either surface. That is what
// makes "identical arguments and identical effect" true by construction rather
// than by two implementations agreeing for now.
import { z } from 'zod'

/** The closed command set. Both surfaces enumerate this and nothing else. */
export const COMMANDS = [
	'drop.create',
	'garment.add',
	'drop.render',
	'drop.gate',
	'drop.publish',
	'maker.quote',
] as const

export type CommandName = (typeof COMMANDS)[number]

/**
 * Every refusal path a command can take. `args` fires before any effect; the
 * rest are the drop gates, and `drop.publish` names each one that failed.
 */
export const GATES = ['args', 'parse', 'garment', 'quote', 'frames'] as const

export type Gate = (typeof GATES)[number]

export type Report = {
	readonly gate: Gate
	readonly ok: boolean
	readonly detail: string
}

/**
 * A command that refused wrote nothing — the absent `wrote` on the failing
 * branch is the type stating it, not a convention to remember.
 */
export type Result =
	| { readonly ok: true; readonly note: string; readonly wrote: readonly string[]; readonly report: readonly Report[] }
	| { readonly ok: false; readonly report: readonly Report[] }

/** The repository the command acts on. Every path a command touches derives from this. */
export type Ctx = {
	readonly root: string
}

export type Command = {
	readonly name: CommandName
	readonly about: string
	readonly args: z.ZodObject
	readonly gates: readonly Gate[]
	/** Unknown input, because both surfaces hand over what they received. */
	readonly run: (args: unknown, ctx: Ctx) => Result | Promise<Result>
}

export const ok = (note: string, wrote: readonly string[], report: readonly Report[]): Result => ({
	ok: true,
	note,
	wrote,
	report,
})

export const no = (report: readonly Report[]): Result => ({ ok: false, report })

export const passed = (gate: Gate, detail: string): Report => ({ gate, ok: true, detail })
export const failed = (gate: Gate, detail: string): Report => ({ gate, ok: false, detail })

/**
 * Narrow the argument type for one command's body while erasing it in the
 * registry. The parse happens here, so neither surface can skip it.
 */
export const define = <A extends z.ZodObject>(spec: {
	readonly name: CommandName
	readonly about: string
	readonly args: A
	readonly gates: readonly Gate[]
	readonly run: (args: z.infer<A>, ctx: Ctx) => Result | Promise<Result>
}): Command => ({
	name: spec.name,
	about: spec.about,
	args: spec.args,
	gates: spec.gates,
	run: (raw, ctx) => {
		const parsed = spec.args.safeParse(raw)
		if (!parsed.success) {
			return no(
				parsed.error.issues.map((issue) =>
					failed('args', `${issue.path.join('.') || '(root)'}: ${issue.message}`),
				),
			)
		}
		return spec.run(parsed.data, ctx)
	},
})
