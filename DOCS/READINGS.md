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
