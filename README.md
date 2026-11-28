# Portfolio handover

**Run:** open `index.html`, or `python3 -m http.server` and visit localhost:8000. No build step.

**Edit:** all page strings and project data are in `CONFIG` at the top of `script.js`.
The title and meta tags, the `<noscript>` line, contact copy and section headings are in
`index.html`.

**Swap a project:** edit its entry in `CONFIG.projects` (3 to 5 works well).
**Swap an image:** put a 640x440 file in `assets/` and point `image` at it.
The current images are drawn diagrams, not screenshots. `assets/og.png` is the share image.

## Design system
- Colour: #0B0B0C near-black (hero, about, row hover), #F4F1E8 bone (work), #F03A16 vermillion (all accents, contact). Three CSS variables at the top of `styles.css`.
- Type: Poppins 500/600 display, DM Sans 400/500 body
- Layout: full-colour sections, left-set headings, offset columns, oversized name and email
- Detail: square corners, thick underlines, light grain
- Motion: particle shockwave and scroll break-apart, colour-flood rows, sideways statement, dodging letters

## Waiting on you
1. Confirm your role on the three projects ("Engineering" / "Architecture" are my wording).
2. AI Browser Agent: the resume gives targets only. Replace with measured results when you have them.
   Also check the "753 billion parameter" line on the resume.
3. After deploying: make `og:image` absolute and add `og:url`.
4. Optional: X handle in `CONFIG.links`.

## Left out on purpose
Blog posts, phone number, card rows, logo strip, testimonials, pricing and badges.
