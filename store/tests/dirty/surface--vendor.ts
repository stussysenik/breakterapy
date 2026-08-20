// Dirty fixture. A storefront surface reaching for a vendor type: it would
// compile, and it would make the vendor the architecture. Excluded from tsc,
// because the unresolved import is the specimen.
import type Stripe from 'stripe'

export const intentId = (intent: Stripe.PaymentIntent): string => intent.id
