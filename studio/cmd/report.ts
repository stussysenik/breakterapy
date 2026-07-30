// One rendering of a result, used by both surfaces. An agent and a terminal
// read the same lines, so a command's effect cannot appear to differ by the
// door it was called through.
import type { Result } from './command.ts'

export const lines = (result: Result): readonly string[] => [
	...(result.ok ? [result.note] : []),
	...result.report.map((r) => `${r.ok ? 'pass' : 'FAIL'}  ${r.gate}  ${r.detail}`),
	...(result.ok && result.wrote.length > 0 ? [`wrote ${result.wrote.join(', ')}`] : []),
]

export const text = (result: Result): string => lines(result).join('\n')
