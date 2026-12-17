# Milestone 2.5 — Approved cast and iPhone playtest corrections

The Milestone 2 iPhone Safari playtest completed all ten chapters in about five minutes. The player heard music and effects, liked the menus, and observed rotation in the embedded preview. The supplied screenshots show duplicate TVs, a miniature-looking car indoors, a small exit, uneven room scenery and the older shake control. They also show how much empty space the centered portrait layout left above and below the stage.

## Character integration

- The 20 approved master PNGs are byte-for-byte copies from the QC package. The game keeps the approved full scene backgrounds in credits and frames the art in a fixed square dialogue aperture. Dialogue has 76 available expression tiles. The dialogue direction file expressly assigns authored emotional beats by chapter, scene and line. Runtime damage and boss scenes specify moods in their own dialogue records. An unavailable or intentionally unassigned mood uses the approved neutral master.
- The 19 selected gameplay PNGs cover 18 supporting humans plus Franklin’s extra kick. Character scale follows the original manifest’s relative heights on a common canvas scale and row-118 foot anchor. Adam, Dev, Franklin and Amaya retain their relative build/height. Amaya uses the seated pose. Brendan uses the corrected idle pose. Most supplied humans face screen-right in the selected pose, which avoids switching strides or perspective at rest.
- Jake and Ralph retain their previous blended state logic and four-frame locomotion. The archive’s dog cels are single poses. Josh uses the approved hoodie pose during dialogue, and the already working helmeted Yamaha rider during the race, pending an approved seated rider. No private photo, presentation sheet, archive or rejected art enters the game build.
- The showcase isolates each actor in their chapter at the actual renderer’s scale. Normal gameplay shots and dialogue images are supplied separately. [Screenshot gallery](qa/milestone25/GALLERY.md)

## Input and presentation

The old handlers relied on a release returning to the original button. The previous styles also lacked an explicit iOS touch-callout opt-out on the controls. Holding the control area now suppresses selection, drag and callout there. Pointer release, cancellation and capture loss are listened for at window level. Native touch-end/cancel reconciles the active controls, and blur, visibility changes, orientation changes, pause, restart, dialogue and menu entry clear pending input. A new press is needed after the system interrupts a hold.

Portrait keeps the full aspect ratio and positions the touch dock in the lower thumb area. The landscape layout and safe-area padding are preserved. A fixed-aspect scene still leaves some free space in tall portrait windows. The shake setting now shows On/Off, defaults to Off, and migrates the old saved selector by inverting `reduceMotion`. Saved music, effects and progress remain separate.

## Scene and credits corrections

The lounge TV now has one visible cabinet, with damage drawn on it. The driveway has an outdoor backdrop and material boundary, with one room-scale instance of the Lexus approximation. The studio console uses separate equipment and grounded furniture cut from the supplied artwork. Exits have taller frames. Bob’s interior now leads through a named coastal doorway to a shoreline checkpoint and the existing gull introduction. This is a traversable marker and checkpoint, with the binocular nest scene and bespoke final act planned for Milestone 3.

Credits now give each character a 4.5-second card. Jake receives one starring card, the gull coda is separate, and Skip returns focus to Credits. A filmed or animated ending remains planned under Milestones 3–4.

## Preview and testing

The owner-only Cloud preview uses port 3000. The server responded over HTTP inside the environment. The workspace’s outbound proxy rejected the request to the hosted preview address, so owner authentication and the standalone Safari handoff could not be reproduced. The player reported the error during the preview’s sign-in handoff. Its exact cause is unconfirmed. If the direct link shows the same error, reopen the embedded preview from the signed-in ChatGPT conversation. The player verified that path on Milestone 2.

| Check | Result |
|---|---|
| Chromium 156 regression suite | 18 of 18 passed in 59.749 seconds. This covers keyboard input, a sustained touchscreen hold, combined touch actions, interruption and input reset, dialogue, saves/checkpoints, restart, audio and settings, expressions and credits. |
| Full desktop and emulated portrait routes | All 10 chapters and the ending completed without assistance or teleporting in 153.5 simulated seconds each with dialogue skipped. This measures reachability. Normal first-run pacing is still below the approved 18–25 minute target in the human playtest. |
| Landscape renderer | 60.0 FPS in Auto and 30.0 FPS fixed. The respective 95th percentile frame times were 17.1 and 33.5 milliseconds. |
| Native keyboard events in Chromium | 18 samples, 27.2 milliseconds median and 28.6 milliseconds at the 95th percentile from event to first movement render. |
| Audio probe | All 25 tested scene, effects and recovery cases produced nonzero post-mix output. |
| Port 3000 release smoke test | HTTP 200, successful start and dialogue skip, zero console or resource errors on desktop, phone portrait and phone landscape. |
| Artwork and credits | All 115 runtime cast PNGs byte-match approved portrait, expression or sprite files. All 20 cast members render and have one credit card each. The separate gull coda plays after the cast. |

The WebKit download returned HTTP 403. The touch gestures and cadence figures describe Chromium emulation on Cloud. Milestone 2.5 still needs physical iPhone testing for long-press behaviour, audio playback, rotation, Safari sign-in and device performance. [Raw QA measurements](qa/milestone25/MEASUREMENTS.json)

## Next work

- Retest long holds, rotation, app switching and preview authentication on the physical iPhone. The user’s previous run establishes audibility and general progression for Milestone 2. The new controls still need a physical Safari run.
- Complete the [chapter-by-chapter gameplay plan](MILESTONE_3_PLAN.md), starting with Bob’s binocular search, coast reveal, distinct boss phases and interactive reunion.
- The integrated characters still need action cycles and an approved seated rider. Cohesive alternate rooms and hero props also remain, especially the studio mix bay and the matching Lexus and outdoor approach. [Asset requirements](ART_FOLLOWUP.md)
