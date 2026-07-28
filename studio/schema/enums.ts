// Closed sets. Every constrained field on a drop resolves to one of these.
// Extension is additive: appending a member widens acceptance and changes no
// other field, type or projection signature.

export const ACTIVITIES = ['breaking'] as const
export const SIZES = ['s', 'm', 'l', 'xl'] as const
export const COLOURWAYS = ['bone', 'ink'] as const
export const CURRENCIES = ['eur', 'czk'] as const

export type Activity = (typeof ACTIVITIES)[number]
export type Size = (typeof SIZES)[number]
export type Colourway = (typeof COLOURWAYS)[number]
export type Currency = (typeof CURRENCIES)[number]
