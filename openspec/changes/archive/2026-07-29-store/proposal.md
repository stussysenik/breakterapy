## Why

This is the surface that has to carry the brand without saying anything. It is also, since agents began redirecting buyers rather than checking out inside the assistant, the conversion surface for agent-sourced traffic — so its quality is commercial rather than presentational.

It needs specifying because "storefront" is where scope leaks. Left unspecified it acquires an About page, a blog, a newsletter modal, and a hero paragraph explaining the premise. Every one of those is refused here by construction rather than by taste.

## What Changes

- Four surfaces and no more: index, drop, product, cart. Each declares its named regions.
- Structure derives from the drop schema — a region exists because a field exists. A surface may not invent a section with no field behind it.
- Static generation from `drops/`, revalidated when a drop changes. No request-time authoring.
- A 3D garment viewer on the product surface, serving fit confidence and pre-order believability, consuming the same mesh the renders were produced from.
- Installable as a PWA with an offline lookbook, because a drop is often opened somewhere with no signal.
- Deployment as one command to Vercel, with a performance budget measured rather than asserted.

## Capabilities

### New Capabilities
- `storefront`: the four surfaces, their region declarations, schema-derived structure, static generation, the garment viewer, PWA installability, and the deployment path.

### Modified Capabilities

None.

## Impact

- Creates `store/app/` and `store/components/`.
- Depends on `face-system` for every value, `drop-schema` for structure, `commerce-adapter` for cart and checkout, `render-pipeline` for imagery.
- Cannot be implemented before the Parked wordmark exists, because the face gates it inherits refuse to run against a substitute.
