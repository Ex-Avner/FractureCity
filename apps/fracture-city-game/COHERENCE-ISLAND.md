# Coherence Island · 0.114

The bounded map of the single-player build, *Fracture City: Coherence*. One island, about 1.3 km north to south and 0.56 km². Common Ground is the hub. The online game is unchanged.

## Turning it on

`?coherence` in the URL, `localStorage['fc-build']='coherence'`, or `window.FC_BUILD='coherence'` set by the Steam shell before the scripts load. Ignored with `?online`.

## Layout

- **North: Mount Oredor.** The existing ascent. Gives Sight.
- **Core: the Church of Omnism** and a new bell tower in the plaza west of the octagon (chunk 2,1, x 50 to 70, z 26 to 46). Gives Hearing.
- **South: the Schools.** Four wings round a courtyard, a 62 m clock tower, a lamp-lit promenade north to the city through a gate in the north wing. Corridors and classrooms repeat every 8 m on purpose. Gives Rewind.
- **Off the hub: the Custody House.** Where getting caught takes you.
- **The edge: the Fracture.** Buildings shear apart over the last 16 m, then a riven stone wall 24 to 60 m high that cannot be mined, then nothing. A curtain of light rings the island so the edge reads from anywhere.

The shape is a fixed signed-distance field (a core disc, a rounded northern box, a southern disc, smooth unions and edge noise). It is not seeded: every player gets the same island.

## Systems

- Chunks fully outside are empty and never run the city generator. Chunks on the edge run it, then the wall is cut in and stray props, cars, lights and colliders are removed. Edits are re-sealed after they load.
- Stand-in meshes for the bell and clock towers show while their chunks are unloaded; light beams mark both. Oredor keeps its own beacon.
- Walking, falling or jumping past the wall returns the player inside with "The city does not go further." God mode and flight are exempt.
- Shift+M opens the island map: outline, hub, the three powers, the Custody House, and the player.
- Blocks 210 to 219. `FCCoherence.debug` has `goto`, `stats`, `info`.

## Not yet

Hearing and Rewind are places, not missions. No layers yet (Sight, Hearing, Rewind views of the same streets). Traffic and pedestrians are not yet checked against the wall. The bell tower and Schools are blockouts.

## Verification

`node _test/coherence-island.test.cjs`: off by default; landmarks inside; wall solid and unmineable with nothing beyond; return from outside; Schools blocks and a physical walk through the gate; bell tower; stand-ins and beams; the island map.
