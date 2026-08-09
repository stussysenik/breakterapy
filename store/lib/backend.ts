// The one backend the surfaces reach, published from the roll on first use.
//
// The picker: Stripe when a secret key is present, the fixture otherwise. The
// fixture is a money-law consequence rather than a shortcut — no gate here may
// require an account — and the swap is one line, because nothing above this
// file names a vendor.
import type { Commerce } from './commerce/adapter.ts'
import { fixtureCommerce } from './commerce/fixture.ts'
import { productOf } from './commerce/catalog.ts'
import { stripeCommerce, type StripeEnv } from './commerce/stripe.ts'
import { roll } from './roll.ts'

let opened: { readonly backend: Commerce; readonly ready: Promise<unknown> } | undefined

/** The picker. The fixture stays the fallback so a gate never needs an account. */
const pick = (env: NodeJS.ProcessEnv): Commerce => {
	const key = env.STRIPE_SECRET_KEY
	if (key === undefined || key === '') return fixtureCommerce()
	return stripeCommerce(env as StripeEnv)
}

/** The published backend. The catalog is the roll, overwritten one way. */
export const commerce = async (): Promise<Commerce> => {
	if (opened === undefined) {
		const backend = pick(process.env)
		opened = { backend, ready: backend.publish(roll().map((entry) => productOf(entry.drop))) }
	}
	await opened.ready
	return opened.backend
}
