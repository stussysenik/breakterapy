// Compile-time half of the gate. Nothing here runs; `tsc --noEmit` is the
// assertion, and an @ts-expect-error that stops erroring fails the build.
import type { AnyKeys } from '../../studio/tests/types.negative.ts'
import { shape } from '../../studio/tests/types.negative.ts'

import type { Commerce } from '../lib/commerce/adapter.ts'
import { productOf } from '../lib/commerce/catalog.ts'
import type { CartId, Handoff, Product } from '../lib/commerce/types.ts'

// The catalog is reachable only from a drop that cleared the parse boundary.
// @ts-expect-error productOf accepts only a parsed Drop
productOf(shape)

// @ts-expect-error a cart id is minted by the backend, never written by a client
const _forgedId: CartId = 'cart-1'

// @ts-expect-error a handoff is a destination; there is no field for a card
const _handoff = { url: 'https://checkout.invalid/', cardNumber: '4242' } satisfies Handoff

// @ts-expect-error a product's variants are projected, not appended to
const _appended: Product = { ...productOf, variants: [] }

// The seam holds no `any`: a vendor type entering it would arrive as one.
const _noAny: AnyKeys<Commerce> extends never ? true : never = true

export { _forgedId, _handoff, _appended, _noAny }
