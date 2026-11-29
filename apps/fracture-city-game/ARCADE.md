# The arcade · 0.115

Twelve cabinets in the Newsman Ned arcade beside Common Ground. Each game is its own app in `apps/<slug>/`; the city hosts it in a frame.

## Cabinets (arcade-cabinet.js)

- The game has keyboard focus the moment it loads. Before, keys went to the city until you clicked the game.
- The city stops drawing behind an open cabinet and hides its filtered canvas. Before, the city rendered at full rate under every game, and Bad Weather fell to about 2 fps in a software compositor.
- Esc twice leaves from inside a game. The first Esc still reaches the game (Coherence and Wrong Floor pause on it).
- Palm Radio fades out while you play (city-media.js) and returns after.
- "Open in Present Palm" only shows in the desktop shell, where it works.

## Game fixes

- **Oh No Ned.** Unplayable before: every shot set `body.type`, which Matter.js reads to decide what it is adding, so no shot ever entered the world and throws froze at the sling. Shots now use `.ammo`. All six levels verified winnable by a shot search.
- **Breaking Ned.** Moving towers (after score 18) were drawn moving but collided at their resting height. Drawing and collision now share one position. Held Space no longer skips the front page. P pauses; losing focus pauses.
- **Toilet Heads.** Arrow keys no longer stick after focus loss. P pauses; losing focus pauses.
- **Fractured Mirror.** P pauses; losing focus pauses.
- **Coherence.** The whole game stepped once per screen refresh: double speed on 120 Hz screens. Now paced to sixty steps a second. The half-minute opening cutscene can be skipped with Enter or Space. The stage list scrolls.
- **Bad Weather.** Difficulty curve fixed: the last levels were among the easiest (random towns passed 81 to 96%). Budgets tightened on levels 5, 10, 11 and 12; level 12 gets more lava. Every level still passable, every level three-starrable.
- **Outgrow, Wrong Floor, Still Human, Coherence.** Main-menu buttons were off-screen and unreachable on short screens (phone landscape). Menus scroll now.
- **Oh No Ned, Bad Weather.** No crash when the cabinet frame is zero-sized for a moment while it opens.

## Verification

`_test/arcade-cabinet.test.cjs` opens all twelve cabinets with E and checks focus, keys, city render off, Esc Esc, about 60 fps.
New per-game tests drive each game with a scripted player: `breaking-ned`, `toilet-heads`, `oh-no-ned`, `fractured-mirror`, `bad-weather`, `still-human`, `coherence-game`, `light-bearer`. Existing tests still pass: `chainfire`, `outgrow`, `palm-drive`, `wrong-floor`.

## Not done

No new content. Oh No Ned still has six levels and The Light Bearer is one chapter. Timing measured headless; not yet checked on the M1.
