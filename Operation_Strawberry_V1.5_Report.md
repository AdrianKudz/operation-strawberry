# Version 1.5 · Narrative Edition

Built from Version 1.4 at `7af6db2`. Release source commit `e396afa`.

## What changed

- Rewrote the opening, ten chapters, optional encounters, boss, family reunion, results and credits. Jake’s thoughts and the King’s squawks are labelled separately from family speech.
- Set each voice against the established family notes, read the scenes for rhythm and repetition, then checked their delivery against the game state. Paul’s missing keys, Brendan’s session fee, and Dave and Ian’s bridge carry conversations between chapters.
- Added different dialogue for Josh’s wins and losses, Adrian’s damage assessment, a recovered performance cue, a skilled football goal and Brendan’s keyboard and vocal takes. The four optional Ian conversations still count by their existing punchlines.
- Kept the level definitions, artwork and save format. Skipping the reunion now leads to the separately skippable sleeping cinematic.

## Verification

- Ran 100 existing regression checks. One expected immediate results after skipping the reunion. Updated it to account for the separate sleeping scene, then reran it successfully.

- Two trusted keyboard routes read 151 and 138 dialogue pages and completed all ten chapters with zero application errors. The first route found ten secrets. The second finished with a £0 bill. Together they unlocked 24 of 26 trophies. Every Last Crumb and Platinum were exercised separately by regression tests.
- Four narrative checks passed. They covered portrait and landscape dialogue wrapping, existing portraits, both race outcomes, conditional studio and performance responses, skip behaviour and reloading the epilogue.
- A backup exported from the actual Version 1.4 build restored the workshop’s powered relay checkpoint, a collected treat and an earned trophy. Touch input completed the bridge in 1.5.
- Reviewed rendered screenshots of the flat, Ian’s optional joke, the race, the King, the reunion and the sleeping scene. The preview was opened in desktop, mobile portrait and mobile landscape browser viewports.
- The extracted source rebuilt the standalone HTML, website files and readable script byte for byte. The offline HTML opened in Firefox with networking disabled. Movement, Continue, image decoding and the 26-entry Trophy Cabinet passed with zero network requests or JavaScript errors. Web Audio unlock and output were verified separately in Chromium browser regressions.

## Remaining checks

Mobile verification used browser emulation. A physical iPhone Safari run and first-time human reading pace remain unmeasured for this edition. The headless Firefox offline run did not verify audible playback. The Linux test environment exercised the Python phone launcher. The Windows PowerShell launcher was checked for the updated filename.
