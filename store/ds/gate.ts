import { absent } from './inputs.ts'
import { audit } from './audit.ts'
import { shoot, type Page } from './measure.ts'
import { VIEWPORT } from './scale.ts'
import { meshOf, ROOT, roll } from '../lib/roll.ts'

const WIDTHS = [VIEWPORT.min, 600, 900, 1200, VIEWPORT.max] as const

const pages = (): readonly Page[] => {
	const held = roll()[0]
	const three: Page[] = [{ surface: 'one', path: '/' }]
	if (held !== undefined) {
		const colourway = held.drop.colourways[0]
		if (colourway !== undefined) {
			three.push({ surface: 'product', path: `/${held.drop.id}/${colourway}` })
		}
	}
	three.push({ surface: 'cart', path: '/cart' })
	return three
}

const report = async (port: number, base: string): Promise<number> => {
	const surfaces = pages()
	const held = roll()[0]
	const shots = await shoot(port, base, surfaces, WIDTHS)
	const faults = audit(shots, { mesh: held === undefined ? undefined : meshOf(held) })

	for (const fault of faults) {
		console.error(`${fault.surface} ${fault.width}px ${fault.check} ${fault.detail}`)
	}

	const missing = absent(ROOT)
	for (const input of missing) {
		console.error(`${input.name} absent at ${input.path} — see DOCS/DECISIONS.md ${input.decision}`)
	}

	if (faults.length > 0 || missing.length > 0) return 1

	console.log(
		`${surfaces.length} surfaces measured at ${WIDTHS.length} widths, ${shots.length} shots clean`,
	)
	return 0
}

if (process.argv[1] !== undefined && process.argv[1].endsWith('gate.ts')) {
	const port = Number(process.argv[2] ?? 0)
	const base = process.argv[3] ?? ''
	process.exitCode = await report(port, base)
}