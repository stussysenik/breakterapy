// The utility engine is handed the emitted vocabulary and nothing else. There
// is no preset, no arbitrary-value syntax and no theme: a class either names a
// rule that exists in the generated set, or it does not resolve.
import { defineConfig } from 'unocss'

import { faces } from './ds/emit.ts'
import { RULES, TOKENS } from './ds/rules.ts'

const custom = Object.entries(TOKENS)
	.map(([name, value]) => `\t${name}: ${value};`)
	.join('\n')

// The whole vocabulary ships, rather than the subset a scanner happened to
// find. A rank arrives at a component as data and composes its class at render
// time, which static extraction cannot see; the set is closed and small, so
// emitting all of it is both correct and cheaper than the alternative being
// right by accident.
export default defineConfig({
	rules: Object.entries(RULES).map(([name, decls]) => [name, decls as Record<string, string>]),
	preflights: [{ getCSS: () => `${faces()}\n:root {\n${custom}\n}` }],
	safelist: Object.keys(RULES),
	content: { filesystem: [] },
})
