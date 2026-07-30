# Readings

Source · mechanism-level takeaway · spec impact. No opinion enters a spec without an entry here.
Scholar sessions append. Entries are dated because this domain moves.

---

### R1 — Agentic Commerce Protocol (ACP)
2026-07-29 · [Stripe newsroom](https://stripe.com/newsroom/news/stripe-openai-instant-checkout) · [spec](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol) · [Stripe blog](https://stripe.com/blog/developing-an-open-standard-for-agentic-commerce)

**Mechanism.** An open standard from Stripe, OpenAI and Meta defining how agents carry a buyer through cart, fulfillment options and payment. Adoptable without Stripe as processor. Cyber Week 2025: retailers with agent integration saw roughly 7x the sales growth of those without.

**Spec impact.** Agent reachability is a distribution channel, not a feature. Justifies D5 over a hand-rolled Payment Links path.

---

### R2 — Shopify Agentic Storefronts, and the redirect turn
2026-07-29 · [Modern Retail](https://www.modernretail.co/technology/shopify-says-purchases-are-coming-inside-chatgpt-through-agentic-storefronts-as-openai-retreats-on-instant-checkout/) · [Roborhythms](https://www.roborhythms.com/shopify-agentic-storefronts-chatgpt/) · [Craftshift](https://craftshift.com/shopify-chatgpt-agentic-storefronts/)

**Mechanism.** Activated **opt-out** on 2026-03-24 across ~5.6M stores, surfacing products inside ChatGPT, Copilot, Google AI Mode and Gemini. OpenAI dropped the 4% Instant Checkout model; agents now **redirect the buyer to the merchant's own storefront** to complete the purchase. Rollout proceeds in waves with geographic limits, and Catalog inclusion may require shipping to US/CA.

**Spec impact.** The storefront is the conversion surface for agent-sourced traffic, so design quality and agent legibility are the same investment. Geographic caveat is recorded as Q1.

---

### R3 — Ecommerce MCP as a production category
2026-07-29 · [Charle](https://www.charleagency.com/articles/shopify-mcp-explained/) · [YNS](https://yournextstore.com/blog/mcp-servers-for-ecommerce) · [Stellagent](https://stellagent.ai/insights/mcp-server-ecommerce-shopify-commercetools)

**Mechanism.** Shopify ships five official MCP servers — Storefront, Dev, Catalog, Customer Account, Checkout. Storefront MCP is built into every store with a per-store endpoint exposing product search, cart, policy Q&A and checkout initiation. Stripe and PayPal run their own.

**Spec impact.** The storefront half of agent access is inherited, not built. The studio MCP server therefore covers **authoring** — `drop.create`, `drop.render`, `drop.gate`, `drop.publish` — and never reimplements shopping. Grounds D8.

---

### R4 — Shopify development stores
2026-07-29 · [Froonze](https://www.froonze.com/blog/shopify-development-store) · [BlackBelt](https://www.blackbeltcommerce.com/development-shopify-store/) · [AdsX](https://www.adsx.com/blog/shopify-storefront-api-guide)

**Mechanism.** Partners create unlimited free stores with Advanced-plan feature access, full Storefront API, no request-count rate limit, unlimited test orders. Permanently password-protected; custom domains do not resolve until the store moves to a paid plan.

**Spec impact.** The entire store is buildable and gate-provable at zero cost. The paid clock starts at first real pre-order, not before. Grounds D13.

---

### R5 — CLO3D as the garment authoring tool
2026-07-29 · [CLO plans](https://www.clo3d.com/en/plans) · [SpotSaaS](https://www.spotsaas.com/product/clo-3d-fashion/pricing) · [Wearview](https://www.wearview.co/blog/clo3d-vs-marvelous-designer)

**Mechanism.** Garment CAD, not 3D art: 2D pattern drafting with cloth simulation on a parametric body. Exports **DXF-AAMA and DXF-ASTM** — the pattern formats a manufacturer cuts from — alongside mesh formats. $50/month, ~$225–450/year, 30-day free trial. Marvelous Designer is the same simulation engine aimed at CG rather than production.

**Spec impact.** One tool produces both the factory pattern and the render mesh, so sampling and photography collapse into one artifact. Grounds D7 and the free-trial position of the spending sequence.

---

### R6 — CC0 asset sources for pipeline fixtures
2026-07-29 · [Meshy](https://www.meshy.ai/tags/tshirt) · [ambientCG](https://ambientcg.com/) · [3dtextures.me](https://3dtextures.me/tag/clothes/)

**Mechanism.** CC0 garment meshes in GLB, 2000+ PBR materials and HDRIs, seamless fabric maps. Royalty-free, commercial use, no attribution.

**Spec impact.** `drop → render → PDP` is provable before a CLO garment exists. Fixtures only — a stock mesh on a live product page fails the design law.

---

### R7 — The reference class gates the store at the door
2026-07-29 · [slawnmade.com](https://slawnmade.com/) · [crtz.xyz](https://crtz.xyz/) · [olaoluslawn.com](https://www.olaoluslawn.com/)

**Mechanism.** Both artist-run stores in this exact register serve a password wall, not a catalog. Slawn's store is a separate domain behind "ENTER STORE PASSWORD" with a signup offering "early access, exclusive products, codes"; Corteiz serves a login modal with no product index reachable at all. The artist site and the store are decoupled: `olaoluslawn.com` carries the work and links out to `slawnmade.com` for the goods. Neither site explains itself — navigation is four words, the palette is black on white, and no manifesto surface exists on either.

**Spec impact.** Scarcity in this class is architectural, not a banner: the store is unreachable between windows, so the drop window is a routing state rather than a countdown component. That is the same shape as the Shopify development store in R4, which stays password-protected while remaining fully provable — so the free build path and the shipped behaviour are the same mechanism, not a compromise. It is also direct evidence for D16: the two closest comparables carry no about page, and the one that has a homepage uses it for work, not for prose.

---

### R8 — The merch licence splits image sourcing into three problems
2026-07-30 · [Unsplash help](https://help.unsplash.com/en/articles/2612317-can-i-use-unsplash-images-as-part-of-a-product-to-sell) · [Unsplash+ terms](https://unsplash.com/plus/terms) · [Pexels](https://help.pexels.com/hc/en-us/articles/360042790573-Can-I-sell-photos-or-videos-from-Pexels) · [Shutterstock licence](https://www.shutterstock.com/license) · [Adobe Stock terms](https://stock.adobe.com/license-terms) · [Rijksmuseum/CC case study](https://creativecommons.org/2014/07/30/rijksmuseum-case-study-sharing-free-high-quality-images-without-restrictions-makes-good-things-happen/) · [Met Open Access](https://www.metmuseum.org/art/collection) · [Fontshare FFL](https://www.fontshare.com/licenses/itf-ffl) · [Stocksy](https://www.stocksy.com/) · [Death to Stock pricing](https://www.deathtothestockphoto.com/pricing)

**Mechanism.** Stock licences price on **where the image sits in the product**, not on image quality, and every mainstream licence draws the same line: an image whose presence is the reason the item sells is a separate, more expensive grant. Unsplash's free licence offers **no** merchandise grant at all, and Unsplash+ caps apparel resale at 2,000 units. Pexels forbids selling its files on physical goods unmodified, and forbids commercial merchandise use outright where a photo shows a trademark. Shutterstock Standard bars products for resale "where the main value of the product is the image" and routes that use to Enhanced; Adobe Stock Standard does the same and routes it to Extended, with a 500,000-reproduction cap that does not apply to web display. Museum open access is the one path with no ceiling: Rijksstudio and the Met release public-domain works under **CC0**, which permits commercial and merchandise use with no cap, no fee and no attribution — subject to the underlying work itself being out of copyright, since CC0 covers the museum's reproduction only. Typography is a fourth licence regime again: Fontshare's ITF Free Font License covers commercial use including products sold, free, across ~100 families, forbidding only resale of the font files.

**Spec impact.** `art/` is not one sourcing decision but three, and they resolve to three different sources:
- `art/<drop>` — the print on the garment. This is the merch-licence case, so the free and cheap photo libraries are all refused by their own terms. **CC0 museum archives are the only zero-cost, uncapped, merch-clean source**, and they are also the register the reference class in R7 already draws from.
- `art/loading` — a display-only brand still. Print-run caps do not reach web display, so the free tier is licence-clean here; Stocksy or Death to Stock ($20/mo) buy curation, not permission, and are therefore a Money Law ledger decision rather than a blocker.
- `art/wordmark` — never an image-sourcing problem. It is a typeface decision, and Fontshare clears commercial and product use at zero cost, which removes the licence half of the parked wordmark question.

Confirms the Money Law sequence: the drop print costs nothing and waits on no purchase, so the parked art decisions are unblocked by choosing a source, not by starting a paid clock.
