# Portfolio

React + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui. The original static site
(`index.html` / `script.js` / `hero.js` / `styles.css`) has been ported into this app.

**Run:** `npm install` then `npm run dev`. Build with `npm run build`, preview with `npm run preview`.

**Edit:** all page strings and project data are in `src/data/config.ts`.
The title and meta tags live in `index.html`.

## Structure
- `src/App.tsx` - page composition (loader, header, main sections, shader demo, cursors)
- `src/components/` - Header, Hero, About, Work, Contact
- `src/components/ui/` - shadcn/ui components, including `shader-lines.tsx`
- `src/lib/hero.ts` - WebGL hero (ink-tank shader behind the name)
- `src/lib/site.ts` - GSAP + Lenis scroll choreography, cursor, preloader
- `src/pages/demo.tsx` - standalone demo of the shader-lines component (not routed)
- `src/index.css` - Tailwind entry plus the portfolio design system
- `public/assets/` - favicon, OG image and project diagrams
- `components.json` - shadcn config (`@/components/ui` is the UI folder)

## Design system
- Colour: #0B0B0C near-black (hero, about, row hover), #F4F1E8 bone (work), #F03A16 vermillion (all accents, contact). Three CSS variables at the top of the design system block in `src/index.css`.
- Type: Poppins 500/600 display, DM Sans 400/500 body
- Layout: full-colour sections, left-set headings, offset columns, oversized name and email
- Detail: square corners, thick underlines, light grain
- Motion: particle shockwave and scroll break-apart, colour-flood rows, sideways statement, dodging letters

## Notes
- The shader-lines animation is the background of the About section (statement, bio, stack, GitHub projects): a viewport-sized sticky layer behind the content.
- `assets/` at the repo root is the original media source; Vite serves the copies in `public/assets/`.
- The shader-lines component loads Three.js from a CDN at runtime (as provided); the hero uses the `three` npm package.
