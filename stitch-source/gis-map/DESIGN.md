---
name: Botanical Observatory & Herbarium
colors:
  surface: '#f2fced'
  surface-dim: '#d2ddcf'
  surface-bright: '#f2fced'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#ecf7e8'
  surface-container: '#e6f1e2'
  surface-container-high: '#e1ebdc'
  surface-container-highest: '#dbe6d7'
  on-surface: '#151e15'
  on-surface-variant: '#424843'
  inverse-surface: '#293329'
  inverse-on-surface: '#e9f4e5'
  outline: '#737972'
  outline-variant: '#c2c8c1'
  surface-tint: '#4b6451'
  primary: '#0f2718'
  on-primary: '#ffffff'
  primary-container: '#253d2c'
  on-primary-container: '#8da892'
  inverse-primary: '#b2cdb6'
  secondary: '#914c00'
  on-secondary: '#ffffff'
  secondary-container: '#fea04f'
  on-secondary-container: '#6f3900'
  tertiary: '#002911'
  on-tertiary: '#ffffff'
  tertiary-container: '#00411f'
  on-tertiary-container: '#60b277'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cdead1'
  primary-fixed-dim: '#b2cdb6'
  on-primary-fixed: '#082011'
  on-primary-fixed-variant: '#344c3a'
  secondary-fixed: '#ffdcc3'
  secondary-fixed-dim: '#ffb77e'
  on-secondary-fixed: '#2f1500'
  on-secondary-fixed-variant: '#6e3900'
  tertiary-fixed: '#a1f5b5'
  tertiary-fixed-dim: '#85d89b'
  on-tertiary-fixed: '#00210d'
  on-tertiary-fixed-variant: '#005228'
  background: '#f2fced'
  on-background: '#151e15'
  surface-variant: '#dbe6d7'
typography:
  display-hero:
    fontFamily: EB Garamond
    fontSize: 3.5rem
    fontWeight: '400'
    lineHeight: 4rem
    letterSpacing: -0.015em
  display-hero-mobile:
    fontFamily: EB Garamond
    fontSize: 2.25rem
    fontWeight: '400'
    lineHeight: 2.625rem
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: EB Garamond
    fontSize: 2.5rem
    fontWeight: '400'
    lineHeight: 3rem
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: EB Garamond
    fontSize: 1.875rem
    fontWeight: '400'
    lineHeight: 2.25rem
  headline-md:
    fontFamily: EB Garamond
    fontSize: 1.75rem
    fontWeight: '500'
    lineHeight: 2.125rem
  headline-sm:
    fontFamily: EB Garamond
    fontSize: 1.375rem
    fontWeight: '600'
    lineHeight: 1.75rem
  body-lg:
    fontFamily: Source Sans 3
    fontSize: 1.125rem
    fontWeight: '400'
    lineHeight: 1.75rem
  body-md:
    fontFamily: Source Sans 3
    fontSize: 0.9375rem
    fontWeight: '400'
    lineHeight: 1.5rem
  body-sm:
    fontFamily: Source Sans 3
    fontSize: 0.8125rem
    fontWeight: '400'
    lineHeight: 1.25rem
  label-code:
    fontFamily: Courier Prime
    fontSize: 0.75rem
    fontWeight: '700'
    lineHeight: 1rem
    letterSpacing: 0.08em
  field-annotation:
    fontFamily: Courier Prime
    fontSize: 0.8125rem
    fontWeight: '400'
    lineHeight: 1.125rem
    letterSpacing: 0.02em
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  margin: 2.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system expresses a dual personality: an archival Indian botanical field ledger fused with a precision GIS ecological observatory. It serves conservationists, urban planners, and environmental researchers monitoring invasive floral encroachment across Bengaluru's urban fabric. 

The aesthetic pivots between two deliberate modes:
- **Botanical Editorial (Light):** Evokes mid-century natural history surveys, sun-bleached cotton rag paper, deckle margins, pressed botanical specimen sheets, and scholarly field hand-annotations.
- **GIS Observatory (Dark):** Evokes night-vision cartography, high-density telemetry, remote-sensing overlays, and satellite thermal signatures across forested canopies.

Visual cues rely on crisp 1px hairline rules, tactile metadata stamps, subtle topographical contour motifs, high-acuity documentary photography, and structured technical ledgers rather than corporate SaaS tropes.

## Colors

The palette directly models real-world field specimens and cartographic heat maps:

- **Light Mode ("Botanical Editorial"):**
  - Surfaces: Primary paper `#FDFBD4`, card/inset cream `#F4EFD9`, pure deckle canvas `#FFFDF0`.
  - Content: Primary ink `#172017`, scholarly woodland green `#253D2C`, leaf accent `#2E6F40`.
  - Indicators & Invasives: Saffron warning `#D47E30`, earth soil `#8D5A2B`, dried tannin `#6B604F`, active canopy `#68BA7F`, understory sage `#A8B87A`.

- **Dark Mode ("GIS Observatory"):**
  - Surfaces: Nocturnal canopy abyss `#0D0F0C`, quadrant panel `#151A14`, active instrument plane `#20271D`.
  - Content: Warm specimen bone `#F3EBDD`, muted telemetry `#9BA094`.
  - Telemetry Accents: Saffron threat hotspot `#D47E30`, radiant bio-amber `#E7A85B`, sensor signal `#68BA7F`.

Use saffron `#D47E30` sparingly for critical spread trajectories, invasive alerts, and high-density geospatial clusters.

## Typography

The typographic hierarchy establishes clear structural duty:
- **EB Garamond** anchors the archival nature of the taxonomy: used for high-impact specimen naming, binomial nomenclature (*Lantana camara*, *Prosopis juliflora*), section headpieces, and editorial narrative.
- **Source Sans 3** delivers pragmatic legibility for field observations, diagnostic criteria, research notes, and dense report bodies.
- **Courier Prime** drives the technical apparatus: spatial coordinates (`12°58'23"N 77°35'45"E`), herbarium accession IDs (`BHV-2024-098`), satellite band markers, timestamps, and ledger grid headers. Set in uppercase with expanded tracking for table indices.

## Layout & Spacing

A structured 12-column grid governs desktop views, adapting to 8 columns on tablet and 4 columns on mobile. 

Layouts simulate open field binders:
- Generous outer margins mirror archival paper margins.
- Vertical layout dividers rely on 1px continuous hairline rules (`rgba(37, 61, 44, 0.15)` in light, `rgba(243, 235, 221, 0.12)` in dark).
- GIS split-views pin the interactive cartographic viewport to a fixed 7-column or 8-column canvas, with a scrollable 4-column or 5-column specimen registry ledger.
- Dense telemetry sidebars collapse cleanly into a bottom floating drawer on mobile devices.

## Elevation & Depth

Spatial stacking discards diffuse SaaS drop shadows in favor of architectural, paper-like layering and razor-thin borders:

- **Surface Tiers (Light Mode):**
  - Base canvas: `#FDFBD4`
  - Inset panels / Specimen plates: `#F4EFD9` framed by a 1px solid `#253D2C` border at 12% opacity.
  - Modals / Flyout inspection cards: `#FFFDF0` with a sharp, disciplined offset shadow: `2px 3px 0px 0px rgba(23, 32, 23, 0.08)` and a 1px border.
- **Surface Tiers (Dark Mode):**
  - Base viewport: `#0D0F0C`
  - Instrument panels: `#151A14` with a 1px hairline border of `#20271D`.
  - Floating controls & tooltips: `#20271D` with a rim glow effect: `0 0 0 1px rgba(104, 186, 127, 0.25)`.
- **Topographical Accents:** Subtle vector elevation contours (0.5px stroke, 6% opacity) are selectively used on panel backdrops to signal terrain-level habitat modeling.

## Shapes

The shape system adopts a strictly sharp (`0`) profile. 

Crisp, unrounded corners evoke glass microscopy slides, specimen index cards, herbarium mounting sheets, and scientific ledger blocks:
- Buttons, inputs, chips, modal trays, and image frames feature clean `0px` border radii.
- Secondary badges and stamps emulate postage marks and museum accession labels, relying on rectangular geometry and inner hairline double borders rather than rounded pills.

## Components

### Buttons
- **Primary:** Solid dark forest (`#253D2C` in light, `#20271D` in dark), warm ivory text, 0px radius, 1px matching border. Hover shifts fill subtly to `#2E6F40`.
- **Secondary / Action:** Transparent background with 1px hairline border in `#253D2C` (light) or `#9BA094` (dark). Text in label mono font.
- **Critical / Hotspot Action:** Deep saffron `#D47E30` fill with dark ink label for immediate spatial intervention alerts.

### Specimen & Threat Chips
- Crisp rectangular tags with uppercase mono text (`label-code`).
- Invasiveness ratings use border indicators: Low (sage `#68BA7F`), Established (amber `#D99045`), Prolific/Aggressive (saffron `#D47E30`). Includes a minimal square colored pip (`6px x 6px`) to the left of the label.

### Herbarium Observation Cards
- Structured like mounting paper with generous internal padding (`space-lg`).
- Top header carries the botanical Latin binomial in italic Garamond, paired with a monospaced catalog number right-aligned.
- 1px hairline horizontal divider segregates visual photographic vouchers from biometric/soil metric fields.

### GIS Overlay Controls & Inputs
- Text inputs and dropdowns use flat, unrounded boxes with bottom-only 1.5px borders in default state, transitioning to a full 1px bounding box on active focus.
- Coordinates, date ranges, and habitat elevation filters feature typewriter labels directly pinned to the top-left boundary of the input box.

### Lists & Observation Tables
- Alternating tabular rows with hairline horizontal separators. No rounded hover bubbles; hover state is denoted by a background wash tint (`#F4EFD9` in light, `#151A14` in dark) and an active left margin indicator line (2px saffron).

### Field Note Annotations
- Dedicated secondary container with an indented left border (2px solid `#D99045`) simulating margin notes scribbled directly on botanical specimen folios.