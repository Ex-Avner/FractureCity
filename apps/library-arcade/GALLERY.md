# The Library Arcade · 0.2.0 · 16 December 2026

The web front door. Served at `/` by `server/server.cjs`. The old districts page moved to `/join`.

## Files
- `wings.json`: curation. Which slugs go in which wing, plaques, courses, book excerpts, buy link.
- `catalogue.json`: generated. Never edit by hand. Run `python3 _build/build-gallery.py`.
- `index.html`, `gallery.css`, `gallery.js`: the page. Absolute `/apps/...` paths, so it runs only from the server, not inside the Present Palm shell.
- `apps/fracture-city-game/gallery-link.js`: `/city/?college` opens Free College once the city is ready.

## The Library (0.2.0)
- Tab `#library`. Search `#library/search/<terms>`, reader `#library/book/<id>/<chapter>`.
- Uses the city's existing Gutenberg pipeline: `/api/classics/search`, `/api/classics/book/<id>`, and the bundled starter shelf at `/city/classics/shelf.json`.
- Genre, retelling and open shelves are search queries in `wings.json`, filled lazily as they scroll into view. Edit a shelf by changing its `q`.
- Reading position per book is kept in localStorage and shown as "Keep reading" in the Lobby.
- The first search on a cold server waits for Gutenberg's catalogue file (tens of MB). Later searches are instant.

## Adding a cabinet
1. Add the slug to a wing in `wings.json`.
2. Add the slug to the `/apps/` allowlist regex in `server/server.cjs`. The build script warns when you forget.
3. Rerun the build script.

## Open items
- Fan fiction is "New Hands, Old Worlds": public-domain retellings only. A community shelf for residents' own fiction is not built; it needs moderation.
- Open Shelf holds only CC works Gutenberg itself carries (Doctorow). Other CC novels (Watts' Blindsight, BY-NC-SA) are not hosted.
- `book.buy_url` is empty. The buy button stays hidden until the Gumroad link goes in.
- The full book is still public at `/apps/works/data/book.json`, because the city's Common Ground library reads it there. Excerpts in the Stacks mean nothing while that stays open.
- The School lists four courses as in preparation. Building them needs the course registry described in `HANDOFF-2026-11-13.md`.
- `server/main-beta.test.cjs` has one failing check (403 where 200 is expected). It fails the same way without this change.

## 0.3.0 · Newsroom, Good News, style pass
- `server/news-feed.cjs` gained five sources with a `kind`: BBC World, NPR News, NPR Science (`wire`), Good News Network, Positive News (`good`). Headline and link only.
- `/api/news` without `?scope=all` still returns only the original four sources, so residents in the city do not quote hard world news. The gallery asks for `?scope=all`.
- Newsroom is a broadsheet: dateline, ticker, lead story, four seconds, topic columns. FCN cabinets moved to the back studio.
- `#goodnews` tab reads only `kind: good`.
- Tabs are a sticky bar with icons. Rooms fade in. Motion stops under reduced-motion settings.
- Feed URLs were checked against public feed directories, not fetched; a dead feed shows as missing, nothing breaks.

## 0.4.0 · Christmas and The Light Sleigh
- `apps/light-sleigh/`: The Light Sleigh 2.0. One-button Christmas arcade. First cabinet in the Arcade.
- Fixed from the original upload: Google Fonts removed (blocked by the server CSP), roundRect fallback for iOS under 16, neon signs cached per state instead of glowing per letter per frame, Space no longer double-starts a run, pause hides input properly.
- Added: five districts with their own skies and a bonus per district, a sack that fills from presents and empties down chimneys, star shield, hot cocoa slow time, milk and cookies extra life, three random missions per run, local top five.
- `wings.json` `seasonal` block: from `12-01` to `01-06` the site gets snowfall, tab lights, a greeting and a Holiday cabinet at the top of the Lobby and Arcade. Outside those dates nothing shows. `?season=xmas` forces it, `?season=off` hides it. Visitors can switch snow off; the choice is saved on the device.

## 0.5.0 · The Theater and Merch
- `#theater`: premiere screen with curtains and house lights. Config is the `premiere` block of the theater wing in `wings.json` (title, kicker, credits, logline, runtime, src, poster, aspect ratio).
- `theater/still.mp4`: STILL, letterbox bars cropped (1920x816), H.264 two-pass at about 2 Mb/s, faststart. 93 MB from a 403 MB master. Under GitHub's 100 MB file limit, so a future film this long must be encoded the same way or hosted elsewhere.
- `server/server.cjs` now serves `.mp4` under `/apps/` with byte-range requests (Safari and phones need them). Range parsing covers `a-b`, `a-` and `-n`; bad ranges get 416.
- Merch tab in the nav links to https://ex-avner-shop.fourthwall.com/ in a new tab.
