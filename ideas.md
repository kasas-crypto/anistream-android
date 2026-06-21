# AniStream — Design Brainstorm

## Three Stylistic Approaches

### Approach A — Neon Noir
Dark, cyberpunk-inspired aesthetic with neon accents on deep black backgrounds. Evokes late-night anime binge culture.
**Probability:** 0.04

### Approach B — Ink & Fire ✅ CHOSEN
Traditional Japanese ink-wash (sumi-e) textures fused with vivid crimson and ember-orange energy. Feels like the opening frames of a shonen epic — raw, powerful, deeply cultural.
**Probability:** 0.07

### Approach C — Pastel Dreamscape
Soft lavender and mint tones inspired by slice-of-life anime. Gentle, approachable, feminine.
**Probability:** 0.02

---

## Chosen Approach: Ink & Fire

### Design Movement
Neo-Sumi-e — Japanese ink wash aesthetics fused with modern digital fire energy. References Demon Slayer's flame motifs and Jujutsu Kaisen's dark ink splatter.

### Core Principles
1. **Depth through darkness** — near-black backgrounds with ink-wash texture overlays
2. **Fire as accent** — crimson → ember orange gradient as the signature energy color
3. **Asymmetric tension** — layouts that feel like dynamic manga panels, not grids
4. **Typographic drama** — large, bold display text contrasted with fine detail text

### Color Philosophy
- **Background:** `#0a0a0f` (near-black with blue undertone — like spilled ink)
- **Surface:** `#12121a` (card backgrounds)
- **Signature Brand Color:** `#e63946` (crimson fire — unmistakably AniStream)
- **Accent gradient:** `#e63946` → `#f4a261` (fire gradient — used on CTAs, progress, highlights)
- **Muted text:** `#8888aa` (cool gray-violet)
- **White text:** `#f0f0f8` (slightly cool white)

### Layout Paradigm
Asymmetric panel-based layout inspired by manga composition. Hero section uses a diagonal split. Browse uses a masonry-style card grid. Player page is full-bleed with floating controls.

### Signature Elements
1. **Fire gradient** — applied to buttons, progress bars, episode count badges, and hover states
2. **Ink splatter** — subtle SVG ink-wash texture overlaid on section backgrounds
3. **Diagonal cuts** — sections separated by angled clip-path dividers instead of straight lines

### Interaction Philosophy
Every interaction should feel like turning a manga page — snappy, intentional, with a slight "whoosh." Hover states reveal content with a slide-up motion. Buttons pulse with fire energy on press.

### Animation
- Page transitions: 200ms fade + 8px vertical slide
- Card hover: scale(1.03) + fire-glow box-shadow, 180ms ease-out
- Episode play button: radial pulse animation in crimson
- Ad countdown: circular progress ring in fire gradient
- Entrance animations: staggered 50ms per card

### Typography System
- **Display / Headings:** `Bebas Neue` — tall, condensed, dramatic. Used for titles, hero text.
- **UI / Body:** `Nunito` — rounded, friendly, readable. Used for descriptions, labels, nav.
- **Hierarchy:** 72px hero → 36px section title → 20px card title → 14px metadata

### Brand Essence
AniStream is the free, no-compromise anime home for fans who live the culture — not just watch it.
**Personality:** Raw · Passionate · Authentic

### Brand Voice
Headlines are punchy and declarative. CTAs feel like battle cries, not corporate prompts.
- Example headline: *"Every Arc. Every Episode. Zero Cost."*
- Example CTA: *"Start Watching Now"* / *"Continue Your Journey"*

### Wordmark & Logo
A stylized flame-within-circle mark (no text) — the flame shaped like a play button. Used as favicon and header icon.

### Signature Brand Color
`#e63946` — Crimson Fire. Appears on all interactive elements, progress indicators, and brand marks.
