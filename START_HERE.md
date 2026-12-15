# Play Operation Strawberry

## Browser controls

- **Keyboard** — Arrow keys or A/D to move, Space or W to jump, E to bark or interact, and Shift or X for Zoomies. Hold Jump for more height. Escape pauses and Enter advances dialogue.
- **Phone** — Hold a direction and press Jump, Bark or Zoomies with your other thumb. Sideways gives the world more room. Portrait works with the dialogue and gameplay controls below the game view.
- **Dialogue** — Tap the strip or choose **›** to read the next page. **Skip** moves past the conversation. On a keyboard, **S** skips the current conversation. Credits have their own skip button.

Choose **Continue** to return to the most recent safe checkpoint in the same browser. The game saves at chapter entry, after completed dialogue and objectives, at checkpoints and when leaving active play. Ordinary retries preserve collected items and cleared objectives. **Restart chapter** resets that chapter's progress to its entry state. A completed chapter intro is skipped on a restart. **New game** starts a fresh run.

Open **Pause** to change music and effects independently, mute all sound, enable screen shake or select 30 FPS. Screen shake shows On or Off and starts off. **Test sound** plays the strawberry squeak on the title or pause screen. **Auto** aims for 60 FPS and can fall back to 30. Both modes simulate the game at 60 Hz. Browser storage keeps these settings separately from the saved game. If storage is unavailable, Continue is available until the page closes.

## Development and private preview

- Run `python build.py` to create the self-contained `index.html`. The HTML uses the approved runtime assets, authored chapters and original synthesised soundtrack.
- Run `python preview.py` in the Cloud checkout to build and start or refresh the private preview on port 3000. It reuses a listener serving this build and starts a detached listener if the port is free. `python preview.py --status` checks the served file. If Cloud has stopped, resume the environment and run the same command again. Open the owner's authenticated HTTP preview from the ChatGPT conversation. The preview serves only `dist/`.
- For private LAN play after building, the included Windows `PLAY_ON_PHONE.cmd` and Python `phone_server.py` launchers serve the game on a trusted local network. Keep the computer and launcher running during LAN play.
- Run `python -m unittest discover -s tests -p 'milestone*.py' -v` with Python Playwright and Chromium available. Set `STRAWBERRY_TEST_OUTPUT` to choose where screenshots and frame measurements go. `STRAWBERRY_TEST_BROWSER` selects the browser and `STRAWBERRY_BROWSER_PATH` can specify a binary.

The source for all screen sizes is `index.template.html`, `game.js`, `levels.js`, `audio.js`, `audio_score.json` and `assets/`. `scenery.js` and `visuals.js` contain the room art and foreground anchors. Regenerate the prepared sprites with `python art_pipeline.py` and Pillow when editing their originals. The soundtrack MP3 is tracked as a separate listening copy. See the [Milestone 4 report](MILESTONE_4.md) for results and open work.
