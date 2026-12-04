# Atharv’s Computing Lab

A top-down, two-map portfolio for Atharv Sonje. The courtyard and instrument lab use original pixel artwork and a fixed-step Canvas 2D engine. Quick View is a prebuilt HTML portfolio with the same projects and achievements.

## Run on Windows

Extract the source package into `F:\A` to create `F:\A\portfolio`. Open PowerShell in the portfolio folder. Use Node.js 22 with npm.

```powershell
npm ci
npm run dev
```

Open the local address printed by Vite. To check the maps, build production files, and preview that build:

```powershell
npm test
npm run build
npm run preview
```

For a single file you can double-click, run `node scripts/standalone.mjs` after building. Open `dist/Atharv-Computing-Lab.html`. It includes both views, both maps, original audio cues, and the résumé. The online build downloads the PDF only when requested. Repository and social links open their websites.

## Explore

Click or tab to the map. Move with the arrows or WASD. Press E or Enter to inspect the tile ahead and M to open the menu. Arrow keys move through menu entries. Escape goes back. A touch D-pad and an Interact button appear on phones. Quick View and the résumé can be opened immediately.

The analyser beside the arrival point opens Prism. The west workbench covers skills. The east pavilion holds contest rankings and honours. Walk north into the lab to inspect all three project consoles. The porter beside the path explains the layout. The south-east terminal opens contact links.

## Edit content and artwork

- Edit projects, profile data, links and résumé ratings in `src/content/portfolio.json`. Replace `public/Atharv_Sonje.pdf` when updating the résumé.
- `scripts/content.mjs` builds the static project entries and Quick View from this data. The Vite configuration renders both routes.
- `public/maps/*.tmj` are finite orthogonal Tiled JSON maps. They contain a 16px ground layer, collision layer and named object events. `src/world/maps.ts` caches a pre-rendered tile layer for each visited map.
- To regenerate the maps from the original paintings, run `python art/draw.py` and `python scripts/export_maps.py` with Pillow installed. This overwrites generated maps. The exporter is the source of the shipped collision layout and warp coordinates.
- The heading font, instrument icons, and contest pins have editable sources in `art/make_interface.py`. See the two provenance files in `art/` for the asset details.
- `src/game/` owns the clock, movement, input, camera drawing and sound. `src/ui/` owns accessible panels, dialogue and menu history. `src/main.ts` connects the four interaction states to map events.

## GitHub Pages

The live repository publishes from the root of the `gh-pages` branch. The **Publish campus to GitHub Pages** workflow tests and builds on each push to `main`, prepares both Windows downloads, updates the publishing branch, and requests a Pages build. Relative paths support project repositories. The scannable portfolio is at `quick/`, and both downloadable editions are at `downloads/`.

For a new repository, transfer the six Git tags as well as the source and built branches. Select **Settings → Pages → Deploy from a branch → gh-pages → /(root)**. To rebuild the Windows downloads locally from a Git checkout containing the phase tags, run `python scripts/package_downloads.py` after `npm run build`.

## Checkpoints

The source download includes earlier self-contained projects under `checkpoints/`. Each directory has its own package manifest and lockfile. Run `npm ci` and `npm run dev` inside the checkpoint you want. The top-level portfolio folder is Phase 6.

1. Engine and fixed-step keyboard movement.
2. Walkable prototype courtyard, tile collision and camera.
3. NPC dialogue with reveal, advance and dismiss.
4. Nested menus, project data and Quick View.
5. Complete two-map campus, touch input and portfolio content.
6. Sound, transition and badge polish, navigation refinements, tests and Pages workflow.
