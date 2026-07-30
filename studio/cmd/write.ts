// The only writer. Commands author releases and build output; specs, records,
// gates and the working agreement are written by people and by derivations that
// are not commands.
//
// The bound is enforced on the resolved path, so `../` escapes are caught with
// the same check as a plainly-outside path. The boundary scan proves no command
// imports a write call directly, which is the half a runtime check cannot make.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'

/** Directories a command may write. `bin/` is build output; the other two are authored data. */
export const BOUNDS = ['drops', 'garments', 'bin'] as const

export type Written =
	| { readonly ok: true; readonly path: string }
	| { readonly ok: false; readonly detail: string }

const within = (target: string, dir: string): boolean =>
	target === dir || target.startsWith(`${dir}${sep}`)

/** Write repository-relative `rel`, or refuse naming the path and the bound it left. */
export const write = (root: string, rel: string, bytes: string): Written => {
	const target = resolve(root, rel)
	const allowed = BOUNDS.some((bound) => within(target, resolve(root, bound)))
	if (!allowed) {
		return { ok: false, detail: `${rel} is outside ${BOUNDS.map((b) => `${b}/`).join(', ')}` }
	}

	mkdirSync(dirname(target), { recursive: true })
	writeFileSync(target, bytes)
	return { ok: true, path: relative(root, target).split(sep).join('/') }
}
