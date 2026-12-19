---
version: 1
slug: "frontend-src-app-jsx"
primary_target: "frontend/src/App.jsx"
related_targets: ["frontend/src/pages/Browse.jsx","frontend/src/pages/Report.jsx","frontend/src/pages/Matches.jsx","frontend/src/pages/Admin.jsx"]
---

# Surface: Campus Lost & Found app (Board, Report, My matches, Admin)

Mode: operate. Audience: students and staff on one campus, mostly on phones; one admin at a desk.
Job: post a lost/found report in under a minute, scan both sides, see matches and claim, admin approves handover.

## Direction contract

THESIS: Every report is issued like a college ID card: fixed fields under a solid colour band that says LOST (coral) or FOUND (green) at arm's length. Refuses the category default of white soft cards with pill badges on a grey dashboard.

OWN-WORLD: Ultramarine #2335A8 lanyard strap as the app bar with the name woven as repeating condensed caps along its lower edge; laminate off-white cards #F6F7F2 on a tinted ground #ECEEE6; coral #E2462C lost band, green #0C8A62 found band; ink #13161B. One family, Archivo, rank by weight and width (condensed caps for labels), 1px hairlines. Flat colour, no gradients, no grain. States are stamps: an outlined caps mark on the band; rejected/returned stay visible.

STORY: Visitor sees both sides at once, searches, recognises their item by band colour and fields, posts their own if missing, then sees a match pair with what matched and claims it. Admin compares answer against private detail and stamps approve or reject.

FIRST VIEWPORT: Strap bar (76px) with brand left, nav right; H1 + one-line explanation; filter row (search 2fr, category, place, Both/Lost/Found segment); two columns Lost | Found of ID cards, band on top with "LOST · NO. 0005" and status stamp, title, then PLACE / WHEN / TYPE fields. Primary action "Report an item" in the strap nav.

FORM: College ID card, candidate 7 of my grounded list (roll-assigned). seed:34bfdb168ba5326a. Signature move: the woven lanyard strap and the colour-band card header; match view clips a lost and found card onto one clip with the score and per-attribute ticks between them.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
