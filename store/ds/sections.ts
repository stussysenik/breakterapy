export const SECTIONS = ['loading', 'mark', 'drop', 'roll', 'artifacts'] as const
export type SectionName = (typeof SECTIONS)[number]

export const position = (name: SectionName): number => SECTIONS.indexOf(name)
