// The primitives every surface is built from. Each one exists because a gate
// reads it: a region carries its declared name, a text element carries its
// rank, and a control carries both. Nothing renders text or takes up space
// outside one of these, so the measurement has no unmarked element to find.
import Link from 'next/link'
import type { ReactNode } from 'react'

import { FOLD, RANKS, space, type RankName } from '../ds/scale.ts'
import { position, type SectionName } from '../ds/sections.ts'

const rankOf = (name: RankName): number => RANKS.findIndex((rank) => rank.name === name)

export type SectionProps = {
	readonly name: SectionName
	/**
	 * Full bleed. The section opens and closes at zero — the only boundary the
	 * scale holds besides the fold, and a state rather than an omission.
	 */
	readonly flush?: boolean
	readonly className?: string | undefined
	readonly children: ReactNode
}

/**
 * A top-level block of a surface. It carries the fold it declares and the fold
 * it resolved: the layout gate reads the attribute and the computed padding, so
 * a section whose class never applied is a fault rather than a flush section.
 */
export const Section = ({ name, flush = false, className, children }: SectionProps) => (
	<div
		data-section={name}
		data-position={position(name)}
		data-fold={flush ? 0 : space(FOLD)}
		className={['entry', flush ? undefined : 'fold', className].filter((held) => held !== undefined).join(' ')}
	>
		{children}
	</div>
)

export type RegionProps = {
	readonly name: string
	readonly className?: string | undefined
	/** Digest of the mesh this region shows. Read by the mesh identity gate. */
	readonly mesh?: string | undefined
	/** The state this region resolved, where it declares more than one. */
	readonly state?: string | undefined
	readonly children: ReactNode
}

/** A named region. Declared in `ds/regions.ts`; measured by the layout gate. */
export const Region = ({ name, className, mesh, state, children }: RegionProps) => (
	<section data-region={name} data-mesh={mesh} data-state={state} className={className}>
		{children}
	</section>
)

export type TextProps = {
	readonly rank: RankName
	readonly as?: 'h1' | 'h2' | 'p' | 'span' | 'div' | 'dt' | 'dd'
	readonly className?: string
	readonly children: ReactNode
}

/**
 * Text at a declared rank. The rank index travels with the element so the gate
 * compares hierarchy as authored against size as computed.
 */
export const Text = ({ rank, as: Tag = 'span', className, children }: TextProps) => (
	<Tag data-rank={rankOf(rank)} className={`t-${rank}${className === undefined ? '' : ` ${className}`}`}>
		{children}
	</Tag>
)

export type ValueProps = { readonly label: string; readonly value: string }

/**
 * A chrome pair: a noun and what is true now. One row, one hairline, the two
 * ranks the working agreement names for a label and its value.
 */
export const Value = ({ label, value }: ValueProps) => (
	<div className="row between h-3 bd-b">
		<Text rank="micro" className="c-dim up">
			{label}
		</Text>
		<Text rank="meta" className="num">
			{value}
		</Text>
	</div>
)

export type ChoiceProps = { readonly href: string; readonly label: string }

/** A command that navigates. Same rank and same box as a control, because it is one. */
export const Choice = ({ href, label }: ChoiceProps) => (
	<Link href={href} data-rank={rankOf('meta')} className="t-meta h-3 px-2 r-2 bd up row">
		{label}
	</Link>
)

export type CommandProps = {
	readonly label: string
	readonly on?: boolean
	readonly disabled?: boolean
	readonly onClick?: () => void
}

/** A control. The label is an imperative of two words or fewer, or a value. */
export const Command = ({ label, on = false, disabled = false, onClick }: CommandProps) => (
	<button
		type="button"
		data-rank={rankOf('meta')}
		aria-pressed={on}
		disabled={disabled}
		onClick={onClick}
		className={`t-meta h-3 px-2 r-2 bd up ${on ? 'bg-fg c-bg' : 'c-fg'}`}
	>
		{label}
	</button>
)
