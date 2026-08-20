// A still is fresh while it is newer than every input that composes it. An
// output older than any of its inputs is stale, and stale counts as absent —
// the alternative is publishing an image of a previous drop. Both render
// frames and composite stills read their freshness here, so the two routes
// cannot disagree about what is current.
import { existsSync, statSync } from 'node:fs'

export type Freshness = {
	readonly absent: readonly string[]
	readonly stale: readonly string[]
}

export const fresh = (inputs: readonly string[], outputs: readonly string[]): Freshness => {
	const newest = inputs.filter((path) => existsSync(path)).reduce((at, path) => Math.max(at, statSync(path).mtimeMs), 0)
	return {
		absent: outputs.filter((out) => !existsSync(out)),
		stale: outputs.filter((out) => existsSync(out) && statSync(out).mtimeMs < newest),
	}
}
