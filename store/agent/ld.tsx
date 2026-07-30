// The one place structured data reaches a page. The media type is written here
// and nowhere else, so a surface that authored its own graph is found by a scan
// rather than by review.
//
// It renders no text and occupies no space, so it sits outside every region by
// construction — the layout measurement skips script elements for that reason.
import { serialize, type Ld } from './data.ts'

export type DataProps = { readonly ld: Ld }

export const Data = ({ ld }: DataProps) => (
	<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(ld) }} />
)
