// Blender is the one executable this repo does not install and does not ship.
// L9 applies to a tool as it applies to an artifact: it is declared once,
// resolved from disk, and named by the gate when absent — never assumed on
// PATH. A `.app` bundle is the ordinary macOS shape and puts nothing on PATH,
// so a PATH-only check reported the absence of a Blender that was installed.
//
// This list is preference order, not fallback: the first that exists on disk
// is the one that renders. No substitute is invented when none does.
import { existsSync } from 'node:fs'

export const CANDIDATES = [
	'/Applications/Blender.app/Contents/MacOS/Blender',
	'/opt/homebrew/bin/blender',
	'/usr/local/bin/blender',
	'/usr/bin/blender',
] as const

/** The Blender on this machine, or undefined. The caller names the absence. */
export const blender = (): string | undefined => CANDIDATES.find(existsSync)

/**
 * Arguments that put Blender in the only mode this repo runs it in: no UI, no
 * user preferences, no add-ons — the entry script and one job file.
 */
export const argv = (entry: string, job: string): readonly string[] => [
	'--background',
	'--factory-startup',
	'--python',
	entry,
	'--',
	job,
]
