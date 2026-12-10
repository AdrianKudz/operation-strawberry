# Play Operation Strawberry

## Browser controls

- **Keyboard** — Arrow keys or A/D to move, Space or W to jump, E to bark or interact, and Shift or X for Zoomies. Hold Jump for more height. Escape pauses.
- **Phone** — Hold a direction and press Jump, Bark or Zoomies with your other thumb. Sideways gives the world more room. Portrait works with the dialogue and gameplay controls below the game view.
- **Dialogue** — Choose **Next** to read one line or **Skip** to move past the conversation. On a keyboard, **S** skips the current conversation. Credits have their own skip button.

Choose **Continue** to return to the most recent safe checkpoint in the same browser. The game saves at chapter entry, after completed dialogue and objectives, at checkpoints and when leaving active play. Ordinary retries preserve collected items and cleared objectives. **Restart chapter** resets that chapter's progress to its entry state. A completed chapter intro is skipped on a restart. **New game** starts a fresh run.

Open **Pause** to change music and effects independently, mute all sound, reduce screen shake or select 30 FPS. **Auto** aims for 60 FPS and can fall back to 30. Both modes simulate the game at 60 Hz. Browser storage keeps these settings separately from the saved game. If storage is unavailable, Continue is available until the page closes.

## Development and private preview

- Run `python build.py` to create the self-contained `index.html`. The HTML uses the approved runtime assets, authored chapters and original synthesised soundtrack.
- Run `python build_web.py` to generate `dist/` for web preview. For a Cloud preview, run `python -m http.server 3000 --bind 0.0.0.0 --directory dist` and use the owner's authenticated port 3000 preview. Only serve `dist/`.
- For private LAN play after building, the included Windows `PLAY_ON_PHONE.cmd` and Python `phone_server.py` launchers serve the game on a trusted local network. Keep the computer and launcher running during LAN play.
- Run `python tests/milestone1.py` with Python Playwright and Chromium available. Set `STRAWBERRY_TEST_OUTPUT` to choose where screenshots and frame measurements go. `STRAWBERRY_TEST_BROWSER` selects the browser and `STRAWBERRY_BROWSER_PATH` can specify a binary.

The source for all screen sizes is `index.template.html`, `game.js`, `levels.js`, `audio.js`, `audio_score.json` and `assets/`. The soundtrack MP3 is tracked as a separate listening copy. See [the milestone report](MILESTONE_1.md) for results and open work.
