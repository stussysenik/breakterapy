// The visual inputs the system does not author. Both are the user's call, and
// both are resolved from disk rather than defaulted: an absent input is named
// by the gate that needed it, and no substitute is rendered in its place.
//
// This module holds no fallback on purpose. A placeholder mark or a fallback
// typeface would turn a red gate green while the surface still had nothing on
// it, which is the failure the boundary exists to stop.
import { existsSync } from 'node:fs'
import { join } from 'node:path'

export type Input = {
	readonly name: string
	/** Repo-relative path the artifact must occupy. */
	readonly path: string
	/** The ledger entry that parks it. */
	readonly decision: string
}

export const INPUTS = [
	{ name: 'wordmark', path: 'art/wordmark.svg', decision: 'D14' },
	{ name: 'family', path: 'store/face/face.woff2', decision: 'D27' },
	{ name: 'mono', path: 'store/face/mono.woff2', decision: 'D27' },
	{ name: 'loading', path: 'art/loading.avif', decision: 'D26' },
] as const satisfies readonly Input[]

export type InputName = (typeof INPUTS)[number]['name']

/** An input's repo-relative path by name, so a reader is not bound to its index. */
export const pathOf = (name: InputName): string =>
	INPUTS.find((input) => input.name === name)!.path

/** The inputs absent from disk, in declaration order. */
export const absent = (root: string): readonly Input[] =>
	INPUTS.filter((input) => !existsSync(join(root, input.path)))

/** Present inputs only. A surface renders the region empty for the rest. */
export const present = (root: string): readonly Input[] =>
	INPUTS.filter((input) => existsSync(join(root, input.path)))

export const has = (root: string, name: InputName): boolean =>
	present(root).some((input) => input.name === name)
