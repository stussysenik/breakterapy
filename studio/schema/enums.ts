// Closed sets. Every constrained field on a drop resolves to one of these.
// Extension is additive: appending a member widens acceptance and changes no
// other field, type or projection signature.

export const ACTIVITIES = ['breaking'] as const
export const SIZES = ['s', 'm', 'l', 'xl'] as const
export const COLOURWAYS = ['bone', 'ink'] as const
export const CURRENCIES = ['eur', 'czk'] as const

/**
 * Season codes, chronological within a year — spring/summer, then
 * autumn/winter. Index is order, so sorting by it descending is newest first.
 * Not a field: the code is the first segment of a drop id, and `season.ts`
 * owns how that segment is read.
 */
export const SEASONS = ['ss', 'aw'] as const

/** How a garment is obtained: bought as a blank, or cut from a pattern. */
export const MAKES = ['blank', 'pattern'] as const
/** Which measurements a garment's fit rows carry. */
export const SILHOUETTES = ['top', 'bottom'] as const

/** Camera views for plates, matching the two cameras D20 already declares. */
export const VIEWS = ['front', 'back'] as const
/** Print resolution floor, dpi at the placement width. Q3 may correct it. */
export const DPI_FLOOR = 300

export type Activity = (typeof ACTIVITIES)[number]
export type Size = (typeof SIZES)[number]
export type Colourway = (typeof COLOURWAYS)[number]
export type Currency = (typeof CURRENCIES)[number]
export type SeasonCode = (typeof SEASONS)[number]
export type Make = (typeof MAKES)[number]
export type Silhouette = (typeof SILHOUETTES)[number]
export type View = (typeof VIEWS)[number]
