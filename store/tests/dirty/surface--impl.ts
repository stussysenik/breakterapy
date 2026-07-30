// Dirty fixture. A surface naming an implementation instead of the interface:
// it compiles and it runs, and it makes the swap a search rather than one line.
import { fixtureCommerce } from '../../lib/commerce/fixture.ts'

export const cart = async () => (await fixtureCommerce().open()).id
