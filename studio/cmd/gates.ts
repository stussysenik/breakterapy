// The gates a command runs. Each is the same check a hand edit would trigger —
// these functions call the parse boundary and the job resolver rather than
// restating what either already decides.
//
// A gate returns a Report instead of throwing, because `drop.gate` must run all
// of them and `drop.publish` must name every one that failed. A gate that threw
// would report only the first.
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { z } from 'zod'

import type { Drop } from '../schema/drop.ts'
import type { Garment } from '../schema/garment.ts'
import { garmentOf, parseDrop } from '../schema/parse.ts'
import { fresh } from '../mockup/fresh.ts'
import { resolveComposite } from '../mockup/job.ts'
import { route } from '../mockup/route.ts'
import { renderJobOrRefuse } from '../render/job.ts'
import { type Ctx, type Report, failed, passed } from './command.ts'

/**
 * Maker terms, recorded by `maker.quote`. They are not fields of a drop: a drop
 * states what it costs to make, and a quote is the maker's claim the drop is
 * validated against. Kept in one file because the set is small and read whole.
 */
export const QUOTES = 'drops/makers.json'

export const QuoteShape = z.strictObject({
	maker: z.string().min(1),
	unitCost: z.int().positive(),
	moq: z.int().positive(),
	leadDays: z.int().positive(),
})

export type Quote = z.infer<typeof QuoteShape>

const QuotesShape = z.array(QuoteShape)

export const dropsDir = (ctx: Ctx): string => join(ctx.root, 'drops')
export const garmentsDir = (ctx: Ctx): string => join(ctx.root, 'garments')
export const framesDir = (ctx: Ctx): string => join(ctx.root, 'bin/render')

export const dropPath = (ctx: Ctx, id: string): string => join(dropsDir(ctx), `${id}.json`)

/** Recorded quotes, or an empty set. An unreadable file is no quotes, and the gate says so. */
export const quotes = (ctx: Ctx): readonly Quote[] => {
	const path = join(ctx.root, QUOTES)
	if (!existsSync(path)) return []
	const parsed = QuotesShape.safeParse(JSON.parse(readFileSync(path, 'utf8')) as unknown)
	return parsed.success ? parsed.data : []
}

// --- Gates -----------------------------------------------------------------

/** The drop file parses into a Drop, or the refusals that stopped it. */
export const parseGate = (ctx: Ctx, id: string): { report: Report; drop?: Drop } => {
	const path = dropPath(ctx, id)
	if (!existsSync(path)) return { report: failed('parse', `drops/${id}.json does not exist`) }

	let input: unknown
	try {
		input = JSON.parse(readFileSync(path, 'utf8'))
	} catch {
		return { report: failed('parse', `drops/${id}.json is not JSON`) }
	}

	const parsed = parseDrop(input, { garments: garmentsDir(ctx), root: ctx.root })
	if (!parsed.ok) {
		return {
			report: failed('parse', parsed.refusals.map((r) => `${r.path} ${r.rule}`).join(', ')),
		}
	}
	return { report: passed('parse', `${id} parses`), drop: parsed.value }
}

/** The garment the drop names is a complete CLO export. */
export const garmentGate = (ctx: Ctx, drop: Drop): { report: Report; garment?: Garment } => {
	const resolved = garmentOf(drop, { garments: garmentsDir(ctx), root: ctx.root })
	if (!resolved.ok) {
		return { report: failed('garment', resolved.refusals.map((r) => r.detail).join(', ')) }
	}
	return { report: passed('garment', `${drop.garment} resolves`), garment: resolved.value }
}

/** The drop's make block agrees with a recorded quote from the maker it names. */
export const quoteGate = (ctx: Ctx, drop: Drop): Report => {
	const quote = quotes(ctx).find((q) => q.maker === drop.make.maker)
	if (!quote) return failed('quote', `no quote recorded for ${drop.make.maker}`)

	const drift = (
		[
			['unitCost', drop.make.unitCost, quote.unitCost],
			['moq', drop.make.moq, quote.moq],
			['leadDays', drop.make.leadDays, quote.leadDays],
		] as const
	)
		.filter(([, stated, quoted]) => stated !== quoted)
		.map(([field, stated, quoted]) => `make.${field} states ${stated}, ${quote.maker} quoted ${quoted}`)

	return drift.length > 0
		? failed('quote', drift.join('; '))
		: passed('quote', `${quote.maker} quote matches`)
}

/**
 * Every still the drop's imaging route names exists and is newer than every
 * input that composes it. A frame older than its artwork or its mesh is stale,
 * and stale counts as absent — the alternative is publishing an image of a
 * previous drop. The route decides which job set to check; this gate never
 * reads `make` to choose one.
 */
export const framesGate = async (ctx: Ctx, drop: Drop, garment: Garment): Promise<Report> => {
	if (route(garment) === 'composite') {
		const jobs = await resolveComposite(
			drop,
			garment as Extract<Garment, { make: 'blank' }>,
			{ root: ctx.root, out: framesDir(ctx) },
		)
		if (!jobs.ok) {
			return failed('frames', `blank stills unresolved: ${jobs.refusals.map((r) => r.detail).join('; ')}`)
		}

		const faults: string[] = []
		for (const job of jobs.value) {
			const name = job.out.split('/').pop() ?? job.out
			const state = fresh([job.plate, job.img], [job.out])
			if (state.absent.length > 0) faults.push(`unimaged: ${name}`)
			if (state.stale.length > 0) faults.push(`stale: ${name}`)
		}
		return faults.length > 0
			? failed('frames', faults.join('; '))
			: passed('frames', `${jobs.value.length} stills fresh`)
	}

	const job = renderJobOrRefuse(drop, garment, { root: ctx.root, out: framesDir(ctx) })
	if (!job.ok) return failed('frames', job.reason)

	const state = fresh([job.job.texture, job.job.mesh], job.job.frames.map((frame) => frame.out))

	const faults = [
		state.absent.length > 0 ? `unrendered: ${state.absent.join(', ')}` : '',
		state.stale.length > 0 ? `stale: ${state.stale.join(', ')}` : '',
	].filter((line) => line !== '')

	return faults.length > 0
		? failed('frames', faults.join('; '))
		: passed('frames', `${job.job.frames.length} frames fresh`)
}

/**
 * Every gate for one drop, in order, stopping the chain only where a later gate
 * has nothing to run against. A parse failure makes the garment gate
 * unanswerable; it is reported as not run rather than as passing.
 */
export const runGates = async (ctx: Ctx, id: string): Promise<readonly Report[]> => {
	const parse = parseGate(ctx, id)
	if (!parse.drop) return [parse.report]

	const garment = garmentGate(ctx, parse.drop)
	const quote = quoteGate(ctx, parse.drop)
	if (!garment.garment) return [parse.report, garment.report, quote]

	return [parse.report, garment.report, quote, await framesGate(ctx, parse.drop, garment.garment)]
}

/** Resolve a drop and its garment for a command that needs both. */
export const resolveDrop = async (
	ctx: Ctx,
	id: string,
): Promise<
	| { readonly ok: true; readonly drop: Drop; readonly garment: Garment; readonly report: readonly Report[] }
	| { readonly ok: false; readonly report: readonly Report[] }
> => {
	const parse = parseGate(ctx, id)
	if (!parse.drop) return { ok: false, report: [parse.report] }

	const garment = garmentGate(ctx, parse.drop)
	if (!garment.garment) return { ok: false, report: [parse.report, garment.report] }

	return { ok: true, drop: parse.drop, garment: garment.garment, report: [parse.report, garment.report] }
}

/** Absolute path a render job is written to. Build output, never authored. */
export const jobPath = (ctx: Ctx, id: string): string => resolve(framesDir(ctx), id, 'job.json')
