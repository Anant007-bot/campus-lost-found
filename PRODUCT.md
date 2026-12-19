# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- Students and staff on one college campus who just lost something (anxious, often on a phone, minutes after noticing) or just found something (helpful, low patience, want to post and move on). *(Inferred from the code and copy.)*
- A campus admin (front desk / student office) who reviews ownership claims and approves handovers.

## Product Purpose
A lost-and-found board for one campus. Anyone posts a lost or found report once; the backend scores every new report against open reports of the opposite kind and surfaces likely matches. An owner proves ownership by answering a private detail the finder recorded, and an admin approves the handover. Success: an item goes back to its owner.

## Positioning
Not a noticeboard you scroll hoping to spot your item: the matcher pairs lost and found reports by category, colour, brand, place and time and gives each pair a percentage. Verification uses a private detail that is never shown publicly.

## Operating Context
- Public views: Browse (lost and found side by side, search and filters), Report (lost or found form), My matches (reports posted from this browser via localStorage, or looked up by number).
- Admin view: pending claims, with the claimant's answer next to the finder's private detail; approve or reject.
- Fixed vocabularies: 9 categories, 9 campus places (Library, Study Hall 2, Cafeteria, Main Block, Auditorium, Sports Ground, Hostel, Parking, Other).
- Statuses: Searching, Possible match, Claim under review, Returned.

## Capabilities and Constraints
- Stack: React 18 + Vite frontend; FastAPI + SQLAlchemy backend (SQLite by default, MySQL optional).
- Hosting: Render free tier as one service; SQLite data resets on restart/redeploy, which the user accepted.
- Admin is protected by a single shared password (env var). No user accounts.
- No photos of items; reports are text-only.

## Brand Commitments
- Name: "Campus Lost & Found". Generic, no specific college. User asked for it to stop looking AI-generated.

## Evidence on Hand
No real reports, users or statistics. Any sample data is demonstration only and must not be presented as real.

## Product Principles
1. Posting takes under a minute on a phone.
2. Lost and found are always visually distinct at a glance.
3. Private details never appear on public screens.
4. The match score is explained by what matched, not just a number.
