// Dirty fixture. A storefront surface reaching for a vendor type: it would
// compile, and it would make the vendor the architecture. Excluded from tsc,
// because the unresolved import is the specimen.
import type { Product } from '@shopify/hydrogen-react/storefront-api-types'

export const title = (product: Product): string => product.title
