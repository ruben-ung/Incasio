# Incasio — Design

Direction: **Biletul compostat** (seed:3b7aa096bd9c16ae). Every invoice is a ticket; every reminder punches it; payment validates it.
Status: proposal written 2026-12-14 while the user was away (they delegated the choice). The documenter rewrites this file from the finished build.

## Where each decision comes from
| Decision | Source |
|---|---|
| Big confident grotesk headlines, numbered rows with short tags, 1px rules instead of boxes | iverson.inc (rows, rules), identia.com (headline scale, calm ground) |
| Calm light ground, near-black ink, one loud accent | identia.com + user's CLAUDE.md default look |
| Illustration as printed material: punched holes, guilloche, perforated tear lines, magenta overprint with misregistration | todaymade #2 Schweizer Berghilfe (paper-strip, physical cut), #7up (flat + one depth cue = the hole's inner shadow), risograph/print grain |
| Type used as image: the serial number and the amount are the hero graphic | todaymade "type as image" examples (Figma self-assembling slogan → lettering assembles as the ticket prints) |
| Colour shifting with state: ink is black while owed, turns magenta when validated (paid) | todaymade Lacoste colour-shifting logo |

## Type
- **Archivo** (variable, width 62–125, weight 400–900), self-hosted via `next/font`. One family: condensed heavy for display and amounts (ticket print), normal width for UI and body.
- Display: wdth 75–80, wght 850–900, tracking -0.02em, line-height 0.9.
- Body: wdth 100, wght 400–500, 17px mobile / 18px desktop, line-height 1.45.
- Numbers always `font-variant-numeric: tabular-nums`.
- Never under 16px.

## Palette (CSS variables)
```
--ground   #E9EDE6  pale ticket-stock green-grey (page)
--stock    #DCE4D8  ticket card stock (illustration surfaces)
--paper    #F6F8F4  forms, tables, raised work surfaces
--ink      #121411  text, rules, icons
--ink-2    #454D43  secondary text (≥ 7:1 on ground)
--rule     #AEB8AA  hairlines on ground
--accent   #C4006A  magenta franking ink: primary action, "validated/paid", focus
--accent-ink #FFFFFF text on accent
--warn     #8A4B00  overdue amounts text (used sparingly, never as fill)
```
Colour strategy: Restrained in the app, Committed on the landing ticket. Magenta is the only hue; overdue is shown by punches and weight, not red.

## Space & layout
- 4px base; steps 4 8 12 16 24 32 48 72 112.
- Container max 1240px, gutter 16px mobile / 32px desktop.
- Thin 1px `--ink` rules separate rows; no cards-in-cards, no drop-shadow cards. Ticket shapes are the only "objects".
- Radius 4px on controls; tickets have notched corners (SVG), not rounded boxes.
- App: bottom tab bar on phones (5 items, 64px tall, safe-area aware), left rail ≥ 960px.

## Illustration system: "ticket stock"
- Technique: printed ticket card stock drawn as SVG — guilloche line patterns, feTurbulence paper fibre, punched holes with an inner shadow (the single depth cue), perforated tear edges, serial numbers, magenta overprint offset 1–2px (misregistration).
- Line: 1px ink, 0.7px guilloche.
- Texture: SVG grain filter at 6–9% opacity on stock surfaces only.
- Type joins it: amounts and serials are set in Archivo condensed as part of the illustration.

## Motion
One authored sequence per surface, GSAP:
- Landing: scrolling punches the hero ticket's holes 1→5 (one per reminder step, text explains each), then the magenta "ÎNCASAT" overprint lands and the stub tears along the perforation.
- App: sending a reminder punches the next hole; marking paid prints the magenta overprint. Lists fade-shift 8px on entry, 220ms ease-out.
- `prefers-reduced-motion`: final states shown, no punches or tears animated.

## Bans
Inter, Roboto, purple/blue gradients, 3-column icon card grids, glowing icons, blobs, glass, eyebrow labels above headings, filler copy, invented stats/reviews/customers, emoji icons, text < 16px, red-alert colour for debt.
