import { absent } from './inputs.ts'
import { audit } from './audit.ts'
import { shoot, type Page } from './measure.ts'
import { VIEWPORT } from './scale.ts'
import { meshOf, ROOT, roll, held as heldOf } from '../lib/roll.ts'
import { on } from '../agent/data.ts'

const WIDTHS = [VIEWPORT.min, 600, 900, 1200, VIEWPORT.max] as const

const pages = (): readonly Page[] => {
	const entries = roll()
	const held = heldOf(entries, on())
	const six: Page[] = [{ surface: 'one', path: '/' }]
	if (held !== undefined) {
		const colourway = held.drop.colourways[0]
		if (colourway !== undefined) {
			six.push(
				{ surface: 'drop', path: `/${held.drop.id}` },
				{ surface: 'product', path: `/${held.drop.id}/${colourway}` },
			)
		}
	}
	six.push({ surface: 'seasons', path: '/seasons' })
	six.push({ surface: 'artifacts', path: '/artifacts' })
	six.push({ surface: 'cart', path: '/cart' })
	return six
}

const report = async (port: number, base: string): Promise<number> => {
	const surfaces = pages()
	const held = heldOf(roll(), on())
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