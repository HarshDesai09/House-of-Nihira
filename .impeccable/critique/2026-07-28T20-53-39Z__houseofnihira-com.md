---
target: homepage (/)
total_score: 30
p0_count: 0
p1_count: 3
timestamp: 2026-07-28T20-53-39Z
slug: houseofnihira-com
---
# Critique — houseofnihira.com homepage

## Design Health Score: 30/40 (Good)

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Live gold ticker, cart badge, toasts good; few loading states |
| 2 | Match System / Real World | 4 | Fluent Indian fine-jewellery language (karat, rashi, mangalsutra, atelier) |
| 3 | User Control and Freedom | 3 | Cookie banner persists over content until dismissed |
| 4 | Consistency and Standards | 3 | Cohesive tokens; many card variants dilute slightly |
| 5 | Error Prevention | 3 | Little error surface on homepage |
| 6 | Recognition Rather Than Recall | 3 | Icon-only header (no text labels) |
| 7 | Flexibility and Efficiency | 3 | Quick view, currency, tools, search |
| 8 | Aesthetic and Minimalist Design | 2 | 16 sections / 11.4k px contradicts the brand's own restraint thesis |
| 9 | Error Recovery | 3 | n/a mostly |
| 10 | Help and Documentation | 3 | Chat, WhatsApp, tools, footer FAQ |

## Anti-Patterns Verdict
LLM: Not AI-generated at the component level — bespoke, distinctive, real photography, committed palette. Two page-level tells: eyebrow-above-every-section cadence, and the Discover Tools 5 identical icon+heading+text cards. Detector: clean ([], exit 0) — CLI catches markup tells (gradient text, side-stripes) which are absent; the tells here are compositional, which the detector can't see.

## Overall Impression
A beautifully crafted maison that undercuts its own thesis. PRODUCT.md's north star is "The Ivory Atelier," restraint as the governing instinct, "remove when in doubt." The homepage does the opposite: 16 sections. Biggest opportunity: cut to a confident, curated sequence. Restraint IS the luxury.

## What's Working
1. The hero — "Made to be inherited" over the necklace on black. Editorial, emotionally precise, on-thesis.
2. Domain fluency + trust — live gold-rate ticker, IGI/GIA, karat, rashi/birthstone. Deeply credible.
3. Cohesive material system — emerald/gold/ivory + Playfair, applied consistently; dark/light rhythm.

## Priority Issues
- [P1] Section sprawl contradicts the brand thesis. 16 sections / 11,417px; redundant trust (TrustRibbon + WhyNihira + TrustCards) and multiple banners (Festival + Bridal + Newsletter + Visit). Dilutes the hero, buries the appointment CTA. Fix: cut to ~7-8 sections; merge trust; drop a banner. -> /impeccable distill
- [P1] Appointment goal under-served. Primary outcome is store visits/appointments, but VisitStore is 2nd-to-last and the consultation path isn't reinforced. Fix: elevate the appointment invitation as a recurring thread. -> /impeccable shape
- [P1] Eyebrow-on-every-section cadence. Gold uppercase kicker above most sections; the AI-grammar tell, and DESIGN.md sanctions it only "sparse." Fix: keep on <=2 signature sections. -> /impeccable typeset
- [P2] Identical card grid in Discover Tools. 5 same-size icon+heading+text cards (banned pattern; 5 > 4 working-memory). Fix: 3 top tools or editorial list. -> /impeccable layout
- [P2] Placeholder product names. "Pendant 1", "Pendant 2" in Best Sellers read unfinished; undermines premium credibility. Fix: real names. -> /impeccable clarify
- [P2] Cookie banner persists over content, covering ~8% of every screen and the chat button until dismissed. Fix: dismissible corner toast. -> /impeccable harden

## Persona Red Flags
- Casey (mobile): appointment/Visit info ~90% down a 31k px scroll; cookie banner eats thumb zone. Touch targets now fixed.
- Jordan (first-timer): icon-only header (no labels); 16 sections = unclear where to start; "Pendant 1" confuses.
- Priya (bride-to-be, project persona): wants to book a bridal consultation; The Bridal Edit exists but booking requires hunting to the bottom; no "book a bridal consultation" invitation near bridal content.

## Minor Observations
- Cookie banner + chat button = bottom clutter.
- Flagship PDPs are WhatsApp-inquiry only while Quick View has add-to-bag (inconsistent).
- Live gold-rate ticker is a lovely, credible touch.

## Questions to Consider
- What if the homepage were 7 sections, not 16?
- Does every trust section earn its place, or would one do the work of three?
- What would the "quiet" version of this page look like?
