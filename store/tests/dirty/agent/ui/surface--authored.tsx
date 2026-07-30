// A surface authoring its own structured data. Nothing here reads a drop, so
// these values can disagree with the page around them the moment a price moves
// — a second source of truth, which is the defect the source gate refuses.
export const Product = () => (
	<script
		type="application/ld+json"
		dangerouslySetInnerHTML={{
			__html: '{"@context":"https://schema.org","@type":"Product","name":"boxytee"}',
		}}
	/>
)
