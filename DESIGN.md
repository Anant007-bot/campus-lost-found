# Design: Campus Lost & Found

World: a college ID card on a woven lanyard. Operate mode: standard web controls; the world lends palette, type, density and one signature move.

## Tokens (frontend/src/styles.css `:root`)

| Role | Token | Value |
|---|---|---|
| App bar (lanyard strap) | `--strap` / `--strap-deep` / `--strap-weave` | #2335A8 / #1C2C92 / #4C5CC4 |
| Selection, private panel, info notice | `--strap-tint` | #DFE3F7 |
| Page ground / card / input | `--ground` / `--card` / `--field` | #ECEEE6 / #F6F7F2 / #FFFFFF |
| Hairlines | `--line` / `--line-soft` | #C9CCC2 / #DCDED5 |
| Text | `--ink` / `--ink-2` | #13161B / #4A505C |
| Lost band (white text 5:1+) | `--lost` / `--lost-tint` | #C93A20 / #F6DDD5 |
| Found band (white text 5:1+) | `--found` / `--found-tint` | #0A7A56 / #D4ECE2 |
| Claim under review | `--review` / `--review-tint` | #8A5200 / #F5E6CC |
| Error | `--err` | #B3261E |
| Radii | `--r-card` / `--r-ctl` | 12px / 8px |
| Easing | `--ease-out` | cubic-bezier(0.23, 1, 0.32, 1) |

Type: Archivo only (variable width + weight). Headings 800 at 80–85% width; labels 600 at 80% width, sentence case; body 16px/1.5; tabular numerals. Light only.

## Components

- **ID card** (`.idcard`): solid colour band (Lost / Found + "No. 0008"), title, status stamp, `dl.fields` (Place, Lost on/Found on, Type, Colour, Brand), description. Text wraps (`overflow-wrap: anywhere`), never truncates.
- **Stamp** (`.stamp`): outlined, sentence case. Searching = ink, Possible match = strap, Claim under review = review, Returned = filled found, Claim rejected = struck error. States stay visible; a new stamp lands with `stamp-in` (260ms).
- **Strap** (`.strap` + `.weave`): app bar with the name woven along its lower edge. Sticky on desktop, scrolls away on phones.
- **Match pair** (`.pair`): lost card, clip (score + what matched, ticks/dashes), found card, joined by a strap-blue bar.
- **Buttons**: solid ink, `ghost`, `lost`, `found`, `strap`; 46px min height; press scales to 0.97; hovers gated behind `(hover: hover) and (pointer: fine)`.
- **Dialog**: native `<dialog>` with `@starting-style` entrance.

## Motion

Press feedback, the stamp landing, dialog entrance, colour transitions on the kind picker. Nothing on scroll or page load. All motion is off under `prefers-reduced-motion`.
