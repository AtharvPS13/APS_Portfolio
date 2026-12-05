# Atharv Sonje · Portfolio

A static Vite portfolio using self-hosted Bricolage Grotesque and one shared content file. The home page provides navigation, project disclosures, and portfolio search. Quick View presents the same projects, skills, rankings, and contact details in a single column without JavaScript.

## Run locally

Extract the source download into `F:\A` to create `F:\A\portfolio`. In that folder, use Node.js 22 and run:

```powershell
npm ci
npm run dev
```

Run `npm test` to verify the content and internal links, `npm run build` for production, and `npm run preview` to serve the production build locally.

## Edit content

- Edit `src/content/portfolio.json` to update projects, skills, ratings, and contact information.
- Replace `public/Atharv_Sonje.pdf` to update the résumé.
- `scripts/content.mjs` renders shared content for the homepage and `quick/`.
- `src/style.css` defines the visual theme. The Bricolage Grotesque license is in `public/fonts/bricolage-OFL.txt`.
- `src/main.ts` handles portfolio search and section highlighting. `public/favourites.js` saves starred projects in the browser.

## Publish and download

The live repository publishes from `gh-pages`. On pushes to `main`, the Pages workflow tests, builds, generates Windows downloads, and updates the publishing branch. The public site exposes both files at `downloads/`.

After building, run `node scripts/standalone.mjs dist/Atharv-Sonje-Portfolio.html` to generate a single HTML file with both views and the embedded résumé. Run `python scripts/package_downloads.py` from a Git checkout to recreate the published download directory from the current commit.

The original game portfolio is archived in the six `phase-*` Git tags.
