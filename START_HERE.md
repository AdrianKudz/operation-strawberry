# Jake the Dog: Operation Strawberry — Version 3.0

## Play
- PC/Mac: open `index.html` in a modern browser. The full game is self-contained, including art and synthesized audio.
- iPhone: the compact in-chat edition is designed to work without downloading a file. `mobile_v3.html` is the browser-file copy of that edition. The full game needs a real browser, not iOS Files' document preview.
- Private home Wi-Fi: extract the ZIP on Windows, double-click `PLAY_ON_PHONE.cmd`, then enter the displayed local address in Safari on the same trusted Wi-Fi. Keep the computer and launcher running. Allow private-network firewall access only. The launcher serves only `index.html`. No public deployment or account is required. If needed, `python phone_server.py` is an alternative. Windows-specific launchers have not been run in this Linux environment.

## Controls
Hold left/right, hold jump for height, bark to interact, dash for zoomies. Keyboard: arrows/A/D, Space/W, E, Shift/X; Escape pauses. Compatible gamepad input is implemented in full build (physical hardware not verified). Pause has separate music/effects sliders and reduced screen-shake setting. Dialogue can be skipped. Full game saves at chapter entry where browser storage is available. Secrets are optional. Race finishing is sufficient; dance is untimed. Collect the glowing samples/bricks on the way to their objective, then bark. The goal is on the right. Jump over gull swoops and bark during the resting phase; after victory, approach the group and bark to go home.

## New work
- Approved Jake sprites retained, newly illustrated high-detail environmental atlas integrated into the real game. Human portraits and NPC sprites are the existing personalized pixel-art artwork, not exact copies of photographs.
- Revised narrative, key story beats, reactive dialogue, brief visual cues, callbacks, final reunion and credits. The in-chat edition uses an adapted shorter script; several of the proposed detailed cutscene animations are approximated rather than fully animated.
- Authored platform layouts, acceleration, jump height control, coyote time, jump buffering, camera look-ahead, bounce platforms, moving platforms, collapsing crates, dash feedback, layered studio music, visible motorcycle competitor, dancing, football, collectible gates, optional damage, ten secrets, end-game summary, assistance and sound effects.
- Original synthesized music remains; full game includes separate audio sliders. No recorded voices or real Jake bark supplied.

## Verification and limitations
Fresh V3 results: `V3_ROUTE_TESTS.json`, `V3_UI_TESTS.json`, `V3_PHONE_TESTS.json`. Chromium automated full traversal passed without teleporting (153 seconds of active simulated play, dialogue skipped); compact route also passed (140 seconds). Desktop and simulated touchscreen movement/jump/pause tested. All ten chapters rendered in Chromium and credits UI checked. Actual iPhone Safari, controller hardware, Windows launcher, and normal human runtime have not been verified. The target remains 20 minutes, but current short courses and dialogue could lead to a substantially shorter human playthrough. Further playtesting and handcrafted set pieces are required before calling it a finished 20-minute commercial-quality game. Not all elaborate requested cutscene choreography, animations, secrets, boss phases, optional routes and environmental interactions are fully realized to the original plan; inspect `V3_IMPLEMENTATION.md` for detail.

## Source
`game.js`, `levels.js`, `audio.js`, `audio_score.json`, `assets/`, and `index.template.html` are editable. `python build.py` builds the full HTML. Keep the previous version as a separate fallback. No public hosting or external credits were used; the playable build contains no original family photographs.
