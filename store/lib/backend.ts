// The one backend the surfaces reach, published from the roll on first use.
//
// It is the fixture implementation, and that is a money-law consequence rather
// than a shortcut: D5 puts Shopify behind this same seam, and no gate here may
// require an account. Swapping it is one line, because nothing above this file
// names a vendor.
import type { Commerce } from './commerce/adapter.ts'
import { fixtureCommerce } from './commerce/fixture.ts'
import { productOf } from './commerce/catalog.ts'
import { roll } from './roll.ts'

let opened: { readonly backend: Commerce; readonly ready: Promise<unknown> } | undefined

/** The published backend. The catalog is the roll, overwritten one way. */
export const commerce = async (): Promise<Commerce> => {
	if (opened === undefined) {
		const backend = fixtureCommerce()
		opened = { backend, ready: backend.publish(roll().map((entry) => productOf(entry.drop))) }
	}
	await opened.ready
	return opened.backend
}
