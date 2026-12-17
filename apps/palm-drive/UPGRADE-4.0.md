# Palm Drive 4.0

All of it lives in `palm4.js`, loaded after the engine. The engine files are untouched except two lines:
`index.html` loads `palm4.js` and no longer loads `shared/touch-controls.js`; `race-upgrade.js` paints the player car with `window.PD_PAINT`.

- Menus: condensed sans, real words instead of letter-spaced labels, larger type throughout. Track lists are cards with laps, description and record or ghost time.
- Time Trial: no rivals, no traffic. Every lap is sampled ten times a second; a lap that beats the stored one becomes the ghost (`localStorage palmdrive_ghost_v1:<track>`). The ghost drives as a translucent car.
- Garage: credits from every race (by place, scaled by difficulty tier, plus records) buy ten paints. Paint only. No performance upgrades, so the rival calibration in NOTES.txt still holds.
- Oredor Pass: fifth circuit, snow sky and snowfall overlay. The championship is now five rounds; Ned's briefings already read the round count from TRACKS.
- Phones: own touch layer. Big steer buttons bottom left, drift, brake and nitro bottom right, pause and an auto-gas switch in the left margin. Auto-gas is on by default. Portrait shows a turn-sideways card.

Not done: the in-canvas HUD still uses Courier at its old sizes. Rivals have no pace bias for Oredor Pass yet (`rivals.js` bias table), so they run neutral there.
The shared touch layer used to add an Arcade back button inside the cabinet; the gallery's cabinet bar and the city's Esc already cover leaving.
