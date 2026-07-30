// An agent-facing basket inside the emission boundary. The storefront's own
// backend already provides one, so this is a shopping capability reimplemented
// where only data may be emitted.
export type Basket = { readonly lines: readonly string[] }

export const hold = (basket: Basket): string => `/pay?n=${basket.lines.length}`
