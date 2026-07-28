---
name: House of Nihira
description: The Ivory Atelier — a quiet, light-filled maison for fine jewellery
colors:
  deep-emerald: "#1B4332"
  champagne-gold: "#AE8A4E"
  light-champagne: "#C6A972"
  gold-soft: "#EFE4CB"
  warm-ivory: "#FAF8F3"
  diamond-white: "#F7F5F0"
  cream: "#F2EDE4"
  rich-ink: "#141414"
  stone: "#6B6358"
  warm-sand: "#E5DDD0"
  deep-charcoal: "#151515"
  matte-black: "#0A0A0A"
  card-white: "#FFFFFF"
  destructive: "#B91C1C"
typography:
  display:
    fontFamily: "Playfair Display, Cormorant Garamond, serif"
    fontSize: "clamp(2.75rem, 6vw, 5rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Playfair Display, serif"
    fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Playfair Display, serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  subhead:
    fontFamily: "Cormorant Garamond, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.975rem"
    fontWeight: 400
    lineHeight: 1.7
    fontFeature: "'ss01', 'cv11'"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.65rem"
    fontWeight: 500
    letterSpacing: "0.38em"
rounded:
  base: "2px"
  xl: "6px"
spacing:
  section: "clamp(3.5rem, 9vw, 9rem)"
  section-lg: "clamp(4.5rem, 12vw, 12rem)"
components:
  button-primary:
    backgroundColor: "{colors.rich-ink}"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.base}"
    padding: "16px 40px"
  button-primary-hover:
    backgroundColor: "{colors.deep-charcoal}"
    textColor: "{colors.warm-ivory}"
  button-emerald:
    backgroundColor: "{colors.deep-emerald}"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.base}"
    padding: "16px 40px"
  input-field:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.rich-ink}"
    rounded: "{rounded.base}"
    padding: "12px 14px"
---

# Design System: House of Nihira

## 1. Overview

**Creative North Star: "The Ivory Atelier"**

This is a quiet, light-filled maison workroom rendered as an interface. The room is warm ivory; the jewel is what catches the light. Every surface exists to let a diamond, an emerald, a strand of gold photograph beautifully and sit undisturbed. Chrome recedes, type is editorial and unhurried, and the eye is guided to the object, then to a single next action, never to a wall of competing offers.

Restraint is the governing instinct. When the system must choose, it removes rather than adds: whitespace and material carry the sense of value, not density or decoration. Heritage is present in the emerald-and-gold palette and the Playfair serif, but it is spoken with the calm confidence of a fashion editorial, not the volume of a bazaar. Warmth lives in the ivory ground and the champagne accents; drama is held in reserve for the occasional matte-black feature section, where gold reads brightest.

This system explicitly rejects mass-market jewellery retail (busy promo banners, discount stickers, dense competing grids), flashy discount energy (neon sale colour, countdown timers, urgency), and the interchangeable Shopify-template look. It also refuses cold, culture-less startup minimalism: the restraint here is warm and rooted, never sterile.

**Key Characteristics:**
- Ivory ground, jewel-tone accents, near-sharp corners (2px)
- Editorial serif display over clean sans body; generous leading
- Flat at rest, a soft warm lift on interaction, no bounce
- Gold and emerald used sparingly, as punctuation not paint

## 2. Colors

A warm-ivory field punctuated by two jewel accents, emerald and champagne gold, with matte-black held in reserve for feature moments.

### Primary
- **Deep Emerald** (`#1B4332`): The House of Nihira signature. Used for the primary brand mark, key emphasis, focus rings, and text selection. It is an identity colour, not a utility fill; a little goes far.

### Secondary
- **Champagne Gold** (`#AE8A4E`): The soft, de-brassed gold. Reserved for large accents, eyebrow labels, hairline dividers, and underline reveals. Not brassy, not loud.
- **Light Champagne** (`#C6A972`): A brighter champagne for accents on dark surfaces (matte-black feature sections), where the standard gold would sit too heavy.
- **Gold Soft** (`#EFE4CB`): A pale gold wash for subtle tinted backgrounds and highlights.

### Neutral
- **Warm Ivory** (`#FAF8F3`): The body ground. The room itself. Also the text colour on dark surfaces.
- **Diamond White** (`#F7F5F0`): A cooler off-white for feature contrast and dark-mode foreground.
- **Cream** (`#F2EDE4`): Secondary surface, muted fills, subtle section banding.
- **Card White** (`#FFFFFF`): Pure white for lifted cards and input fields, so product photography reads true.
- **Rich Ink** (`#141414`): Primary body and heading text. Also the signature dark CTA fill.
- **Stone** (`#6B6358`): Muted secondary text (captions, meta, labels). The lightest text tone permitted for reading.
- **Warm Sand** (`#E5DDD0`): Borders, dividers, hairlines.
- **Deep Charcoal** (`#151515`) / **Matte Black** (`#0A0A0A`): Dark feature sections and the dark-mode ground, where gold reads brightest.

### Named Rules
**The Gold Is Not For Reading Rule.** Champagne Gold (`#AE8A4E`) fails 4.5:1 on ivory. It is forbidden for body text, form labels, and any run of prose. Gold is for display-size accents, eyebrows, hairlines, and icons only. For readable secondary text, use Stone (`#6B6358`), never gold, never a lighter gray.

**The Two-Jewel Rule.** Emerald and gold are punctuation. On any given screen their combined footprint stays small; the ivory ground dominates. If a screen reads as "green and gold", it has tipped from maison into mass-market.

## 3. Typography

**Display Font:** Playfair Display (with Cormorant Garamond, Times New Roman, serif)
**Body Font:** Inter (with system-ui, sans-serif)
**Subhead Font:** Cormorant Garamond (high-contrast serif, for quiet subheadings and quotes)

**Character:** A high-contrast editorial serif for everything expressive, paired with a clean, quiet sans for everything functional. The pairing sits on a true contrast axis (serif display + geometric-humanist sans), never two similar sans competing. Headings tighten as they grow for a magazine feel; body runs long and generous.

### Hierarchy
- **Display** (Playfair, 400, `clamp(2.75rem, 6vw, 5rem)`, lh 1.08, tracking -0.025em): Hero and page-opening statements only. Set with `text-wrap: balance`.
- **Headline** (Playfair, 400, `clamp(1.75rem, 3.5vw, 2.75rem)`, lh 1.12, tracking -0.02em): Section titles.
- **Title** (Playfair, 400, ~1.375rem, lh 1.2): Card and product names.
- **Subhead** (Cormorant Garamond, 400, ~1.25rem, lh 1.4): Quiet supporting subheadings, pull quotes.
- **Body** (Inter, 400, 0.975rem, lh 1.7, `ss01`/`cv11`): Paragraph text. Cap measure at 65–75ch.
- **Label / Eyebrow** (Inter, 500, 0.65rem, tracking 0.38em, uppercase): Short labels and the `.eyebrow` kicker. Max ~4 words.

### Named Rules
**The Serif-Speaks Rule.** Everything expressive is Playfair or Cormorant; everything operational is Inter. Never set a heading in the sans or a form label in the serif.

**The Generous-Leading Rule.** Body line-height is 1.7 and headings breathe at 1.08–1.2. Tight, cramped text reads as budget. Air is the luxury.

## 4. Elevation

Flat by default, with warm, neutral shadows used only as a response to interaction, never as ambient decoration. Depth is carried mostly by the ivory-to-white tonal step (surfaces lift by getting lighter and cleaner) rather than by heavy drop shadows. Shadows are deliberately warm-neutral (`rgba(20,20,20,…)`), never green-cast, so cards feel like light resting on ivory.

### Shadow Vocabulary
- **Soft** (`box-shadow: 0 12px 44px -14px rgba(20,20,20,0.12)`): Gentle resting elevation for the occasional raised surface.
- **Luxe** (`box-shadow: 0 30px 80px -24px rgba(20,20,20,0.22)`): The hover-lift shadow for product cards, paired with a -6px rise.
- **Gold** (`box-shadow: 0 0 34px rgba(174,138,78,0.16)`): A soft champagne glow, reserved for special accent moments only.

### Named Rules
**The Flat-At-Rest Rule.** Surfaces are flat until touched. The Luxe shadow and the -6px lift appear together on hover (`.lift`), on a slow ease (`cubic-bezier(0.22,1,0.36,1)`, 0.6s), with no bounce. Motion out is exponential ease-out; elastic and spring overshoot are forbidden.

## 5. Components

### Buttons
- **Shape:** Near-sharp corners (2px, `--radius` = 0.125rem). Editorial, not rounded. Pills are forbidden.
- **Primary (signature):** Rich Ink fill (`#141414`), Warm Ivory text, uppercase label with wide tracking, 16px/40px padding. This dark CTA ("Explore the Collection", "Add to Bag") is the house default over the emerald fill.
- **Emerald:** Deep Emerald fill (`#1B4332`) with ivory text, for brand-forward moments.
- **Hover / Focus:** Colour settles toward Deep Charcoal on hover (`transition-colors`); focus shows a 1px emerald ring (`--ring`). No transform on buttons.
- **Ghost / Link:** Text-only with the champagne `.underline-gold` or `.link-underline` reveal, a hairline sliding in from the left on hover (0.5s).

### Cards / Containers
- **Corner Style:** 2px (near-sharp).
- **Background:** Card White (`#FFFFFF`) or Cream (`#F2EDE4`) on the ivory ground.
- **Shadow Strategy:** Flat at rest; the `.lift` pattern (Luxe shadow + -6px rise) on hover. See Elevation.
- **Border:** Optional Warm Sand (`#E5DDD0`) hairline.
- **Nesting:** Nested cards are forbidden.

### Inputs / Fields
- **Style:** Card White or transparent fill, 1px Warm Sand / `--input` border, 2px corners.
- **Focus:** 1px emerald ring (`--ring`), border shift; no glow.
- **Placeholder:** Stone (`#6B6358`) at full 4.5:1, never a lighter gray.

### Navigation
- **Style:** Serif wordmark centred, sans nav links, transparent over the hero and solid ivory on scroll. Links use the champagne underline reveal on hover. Dropdowns settle in with `.animate-dropdown` (fade + 8px, 0.45s, no bounce). Mobile: full-screen ivory overlay (`.animate-menu-in`), never a translucent sheet.

### Signature Details
- **Hairline Gold** (`.hairline-gold`): A centred champagne gradient rule, transparent at both ends, the house divider.
- **Eyebrow** (`.eyebrow` / `.eyebrow-gold`): The one sanctioned kicker, wide-tracked uppercase micro-label. Used deliberately, not above every section.

## 6. Do's and Don'ts

### Do:
- **Do** keep the ivory ground dominant and let the product photography be the loudest thing on screen.
- **Do** use Stone (`#6B6358`) for secondary text; it is the lightest tone that stays readable on ivory.
- **Do** reserve gold for display accents, eyebrows, and hairlines; reserve emerald for identity and emphasis.
- **Do** keep corners near-sharp (2px), leading generous (body 1.7), and motion slow and exponential (no bounce).
- **Do** give every animation a `prefers-reduced-motion` fallback that resolves to the visible end-state.

### Don't:
- **Don't** set body text, labels, or prose in Champagne Gold; it fails 4.5:1 on ivory. Gold is never for reading.
- **Don't** drift into **mass-market loud**: no busy promo banners, discount stickers, or dense competing grids.
- **Don't** use **flashy, discount-driven** devices: no neon sale colour, countdown timers, or "only 2 left" urgency.
- **Don't** ship the **generic Shopify-template** look: interchangeable stock hero plus identical card grid.
- **Don't** fall into **cold Western minimalism**: the restraint here is warm and rooted, never sterile grey.
- **Don't** round corners into pills, add bounce/elastic motion, nest cards, or use a colored `border-left` stripe as an accent.
