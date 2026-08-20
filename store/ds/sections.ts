export const SECTIONS = ['loading', 'mark', 'held'] as const
export type SectionName = (typeof SECTIONS)[number]

export const position = (name: SectionName): number => SECTIONS.indexOf(name)

/** The pages the rail navigates, in order. Read by the rail and by the gate. */
export const NAV = ['drop', 'seasons', 'artifacts'] as const
export type PageName = (typeof NAV)[number]

export const pageOf = (name: PageName): number => NAV.indexOf(name)
