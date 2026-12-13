# The Library Arcade · 0.1.0 · 13 December 2026

The web front door. Served at `/` by `server/server.cjs`. The old districts page moved to `/join`.

## Files
- `wings.json`: curation. Which slugs go in which wing, plaques, courses, book excerpts, buy link.
- `catalogue.json`: generated. Never edit by hand. Run `python3 _build/build-gallery.py`.
- `index.html`, `gallery.css`, `gallery.js`: the page. Absolute `/apps/...` paths, so it runs only from the server, not inside the Present Palm shell.
- `apps/fracture-city-game/gallery-link.js`: `/city/?college` opens Free College once the city is ready.

## Adding a cabinet
1. Add the slug to a wing in `wings.json`.
2. Add the slug to the `/apps/` allowlist regex in `server/server.cjs`. The build script warns when you forget.
3. Rerun the build script.

## Open items
- `book.buy_url` is empty. The buy button stays hidden until the Gumroad link goes in.
- The full book is still public at `/apps/works/data/book.json`, because the city's Common Ground library reads it there. Excerpts in the Stacks mean nothing while that stays open.
- The School lists four courses as in preparation. Building them needs the course registry described in `HANDOFF-2026-11-13.md`.
- `server/main-beta.test.cjs` has one failing check (403 where 200 is expected). It fails the same way without this change.
