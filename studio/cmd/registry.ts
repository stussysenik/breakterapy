// The six commands. Each composes functions that already exist — the parse
// boundary, the garment resolver, the job resolver — so a command adds a name
// and an effect, never a second copy of a rule.
//
// Every command that writes goes through `write`, and every command that acts
// on a drop runs the gates first. There is no argument and no environment read
// that reaches an effect with a gate unrun.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { z } from 'zod'

import { canon, canonical } from '../schema/canon.ts'
import type { Garment } from '../schema/garment.ts'
import { resolveGarment } from '../schema/garment.ts'
import { parseDrop } from '../schema/parse.ts'
import { canonJob, hashJob, renderJobOrRefuse } from '../render/job.ts'
import { compose } from '../mockup/compose.ts'
import { canonComposite, resolveComposite, runHash } from '../mockup/job.ts'
import { route } from '../mockup/route.ts'
import { type Command, define, failed, no, ok, passed } from './command.ts'
import {
	QUOTES,
	QuoteShape,
	dropPath,
	framesDir,
	garmentsDir,
	jobPath,
	quotes,
	resolveDrop,
	runGates,
} from './gates.ts'
import { write } from './write.ts'

/** A drop id as the closed type spells it, so a command cannot address a file the schema would refuse. */
const id = z.string().regex(/^[a-z0-9]+-[a-z0-9]+$/)

/** Blender's entry, as the carve-out declares it. Absent Blender, this is the refusal. */
const blender = (job: string, root: string): string | undefined => {
	try {
		execFileSync(
			'blender',
			['--background', '--factory-startup', '--python', 'studio/render/frame.py', '--', job],
			{ cwd: root, stdio: 'pipe' },
		)
		return undefined
	} catch (error) {
		return error instanceof Error && 'code' in error && error.code === 'ENOENT'
			? 'blender absent'
			: `blender exited non-zero: ${String(error)}`
	}
}

export const REGISTRY: readonly Command[] = [
	define({
		name: 'drop.create',
		about: 'Draft a drop from a candidate file, refusing on parse.',
		args: z.strictObject({ file: z.string().min(1) }),
		gates: ['args', 'parse', 'garment'],
		run: (args, ctx) => {
			if (!existsSync(args.file)) return no([failed('parse', `${args.file} does not exist`)])

			let input: unknown
			try {
				input = JSON.parse(readFileSync(args.file, 'utf8'))
			} catch {
				return no([failed('parse', `${args.file} is not JSON`)])
			}

			const parsed = parseDrop(input, { garments: garmentsDir(ctx), root: ctx.root })
			if (!parsed.ok) {
				return no(parsed.refusals.map((r) => failed('parse', `${r.path} ${r.rule}: ${r.detail}`)))
			}

			const written = write(ctx.root, `drops/${parsed.value.id}.json`, `${canon(parsed.value)}\n`)
			if (!written.ok) return no([failed('parse', written.detail)])

			return ok(`${parsed.value.id} drafted`, [written.path], [
				passed('parse', `${parsed.value.id} parses`),
				passed('garment', `${parsed.value.garment} resolves`),
			])
		},
	}),

	define({
		name: 'garment.add',
		about: 'Register a CLO export, refusing on an incomplete artifact set.',
		args: z.strictObject({ garment: z.string().regex(/^[a-z0-9]+$/) }),
		gates: ['args', 'garment'],
		run: (args, ctx) => {
			const resolved = resolveGarment(garmentsDir(ctx), args.garment)
			if (!resolved.ok) {
				return no(resolved.refusals.map((r) => failed('garment', r.detail)))
			}
			// The directory is the registry. Recording a second index here would be
			// a fact stated twice, and the two would disagree.
			return ok(
				`${args.garment} registered: ${resolved.value.run.length} sizes, ${resolved.value.materials.length} materials`,
				[],
				[passed('garment', `${args.garment} resolves`)],
			)
		},
	}),

	define({
		name: 'drop.render',
		about: 'Image a drop along its route: composite stills for a blank, frames for a pattern.',
		args: z.strictObject({ drop: id }),
		gates: ['args', 'parse', 'garment'],
		run: async (args, ctx) => {
			const resolved = await resolveDrop(ctx, args.drop)
			if (!resolved.ok) return no(resolved.report)

			if (route(resolved.garment) === 'composite') {
				const jobs = await resolveComposite(
					resolved.drop,
					resolved.garment as Extract<Garment, { make: 'blank' }>,
					{ root: ctx.root, out: framesDir(ctx) },
				)
				if (!jobs.ok) {
					return no([...resolved.report, ...jobs.refusals.map((r) => failed('frames', `${r.path} ${r.rule}: ${r.detail}`))])
				}

				const written = write(ctx.root, `bin/render/${args.drop}/job.json`, `${canonComposite(jobs.value)}\n`)
				if (!written.ok) return no([...resolved.report, failed('frames', written.detail)])

				try {
					for (const job of jobs.value) await compose(job)
				} catch (error) {
					// A plate already read its pixels; the unguarded read is the
					// artwork. Refuse naming the fault, never crash the command.
					return no([
						...resolved.report,
						failed('frames', `composition failed: ${error instanceof Error ? error.message : String(error)}`),
					])
				}

				return ok(
					`${jobs.value.length} stills at ${runHash(jobs.value.map((j) => j.out)).slice(0, 12)}`,
					[written.path, ...jobs.value.map((j) => j.out)],
					[...resolved.report, passed('frames', `${jobs.value.length} stills composed`)],
				)
			}

			const job = renderJobOrRefuse(resolved.drop, resolved.garment, {
				root: ctx.root,
				out: framesDir(ctx),
			})
			if (!job.ok) return no([...resolved.report, failed('frames', job.reason)])

			const written = write(ctx.root, `bin/render/${args.drop}/job.json`, `${canonJob(job.job)}\n`)
			if (!written.ok) return no([...resolved.report, failed('frames', written.detail)])

			const fault = blender(jobPath(ctx, args.drop), ctx.root)
			if (fault) return no([...resolved.report, failed('frames', fault)])

			return ok(
				`${job.job.frames.length} frames at ${hashJob(job.job).slice(0, 12)}`,
				[written.path, ...job.job.frames.map((f) => `bin/render/${args.drop}/${f.name}.png`)],
				[...resolved.report, passed('frames', `${job.job.frames.length} frames rendered`)],
			)
		},
	}),

	define({
		name: 'drop.gate',
		about: 'Run every gate for one drop and report each.',
		args: z.strictObject({ drop: id }),
		gates: ['args', 'parse', 'garment', 'quote', 'frames'],
		run: async (args, ctx) => {
			const report = await runGates(ctx, args.drop)
			const bad = report.filter((r) => !r.ok)
			// Reporting is the effect. A gate run that found faults still ran, so it
			// returns them as its result rather than as a refusal.
			return ok(
				bad.length === 0 ? `${report.length} gates pass` : `${bad.length} of ${report.length} gates fail`,
				[],
				report,
			)
		},
	}),

	define({
		name: 'drop.publish',
		about: 'Publish a drop, refusing while any gate fails.',
		args: z.strictObject({ drop: id }),
		gates: ['args', 'parse', 'garment', 'quote', 'frames'],
		run: async (args, ctx) => {
			const report = await runGates(ctx, args.drop)
			if (report.some((r) => !r.ok)) return no(report)

			const drop = JSON.parse(readFileSync(dropPath(ctx, args.drop), 'utf8')) as unknown
			// The bytes a handoff carries. Pushing them to a vendor is the commerce
			// backend's, and is unbuilt; producing them is this command's.
			const written = write(ctx.root, `bin/publish/${args.drop}.json`, `${canonical(drop)}\n`)
			if (!written.ok) return no([...report, failed('frames', written.detail)])

			return ok(`${args.drop} published`, [written.path], report)
		},
	}),

	define({
		name: 'maker.quote',
		about: 'Record a maker’s terms as data a drop is validated against.',
		args: QuoteShape,
		gates: ['args'],
		run: (args, ctx) => {
			// Recording, not selecting: the quote is stored under the maker it came
			// from, and no field marks one as chosen.
			const kept = quotes(ctx).filter((q) => q.maker !== args.maker)
			const next = [...kept, args].sort((a, b) => a.maker.localeCompare(b.maker))

			const written = write(ctx.root, QUOTES, `${canonical(next)}\n`)
			if (!written.ok) return no([failed('args', written.detail)])

			return ok(
				`${args.maker} quoted ${args.unitCost} at ${args.moq} in ${args.leadDays} days`,
				[written.path],
				[passed('args', `${next.length} quotes recorded`)],
			)
		},
	}),
]

export const byName = new Map(REGISTRY.map((c) => [c.name, c]))
