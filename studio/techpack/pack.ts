// One bundle, end to end: read the record, parse the drop, compose, trace, and
// write. The gate calls this, and a command would call the same function — the
// command set is closed by studio-authoring, so today the gate is its only
// caller.
//
// The digest is written beside the bundle in shasum format, over the bundle
// bytes exactly. A maker who was resent a pack can check it without this repo.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { parseDrop } from '../schema/parse.ts'
import { quotes } from '../cmd/gates.ts'
import { write } from '../cmd/write.ts'
import { type Bundle, type Fault, canonBundle, hashBundle, resolveBundle } from './bundle.ts'
import { trace } from './trace.ts'
import { orders } from './order.ts'

export type Packing =
	| {
			readonly ok: true
			readonly bundle: Bundle
			readonly hash: string
			readonly wrote: readonly string[]
	  }
	| { readonly ok: false; readonly faults: readonly Fault[] }

const fault = (field: string, detail: string): Fault => ({ field, rule: 'artifact', detail })

/** Compose, trace and emit a bundle for one drop under `root`. */
export const pack = (root: string, id: string): Packing => {
	const path = join(root, 'drops', `${id}.json`)
	if (!existsSync(path)) return { ok: false, faults: [fault('drop', `drops/${id}.json does not exist`)] }

	let input: unknown
	try {
		input = JSON.parse(readFileSync(path, 'utf8'))
	} catch {
		return { ok: false, faults: [fault('drop', `drops/${id}.json is not JSON`)] }
	}

	const parsed = parseDrop(input, { garments: join(root, 'garments'), root })
	if (!parsed.ok) {
		return {
			ok: false,
			faults: parsed.refusals.map((r) => fault('drop', `${r.path} ${r.rule}: ${r.detail}`)),
		}
	}
	const drop = parsed.value

	const record = orders(root)
	const quote = quotes({ root }).find((q) => q.maker === drop.make.maker)

	const packed = resolveBundle(root, drop, record, quote)
	if (!packed.ok) return { ok: false, faults: packed.faults }

	// Provenance runs before the bytes leave. A bundle that failed to trace is
	// not written, because the failure mode is a value a maker would cut against.
	const faults = trace(packed.value, packed.sources)
	if (faults.length > 0) return { ok: false, faults }

	const bytes = canonBundle(packed.value)
	const hash = hashBundle(packed.value)

	const bundle = write(root, `bin/pack/${id}/bundle.json`, bytes)
	if (!bundle.ok) return { ok: false, faults: [fault('bundle', bundle.detail)] }

	const sum = write(root, `bin/pack/${id}/bundle.sha256`, `${hash}  bundle.json\n`)
	if (!sum.ok) return { ok: false, faults: [fault('bundle', sum.detail)] }

	return { ok: true, bundle: packed.value, hash, wrote: [bundle.path, sum.path] }
}

/** What the pack proved, as one line of values. */
export const note = (bundle: Bundle, hash: string): string => {
	const units = bundle.quantities.reduce((n, q) => n + q.value, 0)
	const fields = Object.keys(bundle).length
	return `${units} units across ${bundle.quantities.length} sizes, ${fields} fields traced, bundle ${hash.slice(0, 12)}`
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const [root, id] = process.argv.slice(2)
	if (root === undefined || id === undefined) {
		process.stderr.write('usage: pack.ts <root> <drop>\n')
		process.exit(2)
	}

	const result = pack(root, id)
	if (!result.ok) {
		for (const f of result.faults) process.stderr.write(`${f.rule}: ${f.detail}\n`)
		process.exit(1)
	}
	process.stdout.write(`${note(result.bundle, result.hash)}\n`)
}
