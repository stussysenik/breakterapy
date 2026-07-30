import { resolve } from 'node:path'
import type { NextConfig } from 'next'

// The project root is the repository, not `store/`: surfaces import the drop
// schema and the render job from `studio/`, and one derivation cannot be reached
// from two roots.
const config: NextConfig = {
	// Each gate builds into its own directory. The face gate and the store gate
	// both build this app, and `verify.sh` runs them back to back — sharing one
	// output directory made the second build fail on the first one's lock, which
	// is a red board that means nothing.
	distDir: process.env['DIST'] ?? '.next',
	turbopack: { root: resolve(import.meta.dirname, '..') },
	outputFileTracingRoot: resolve(import.meta.dirname, '..'),
	// Frames and meshes are build output; a surface reads them by path.
	poweredByHeader: false,
	reactStrictMode: true,
	// The repo is on TypeScript 7, whose compiler API the bundler cannot call.
	// The CLI is the same check by a different door.
	experimental: { useTypeScriptCli: true },
}

export default config
