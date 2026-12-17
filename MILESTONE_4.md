# Milestone 4 · Gameplay quality and presentation

Milestone 4 builds on `fb3fe68`. The owner completed Milestone 3 on an iPhone in about eight minutes, including about six minutes of active play. This milestone uses the new 8–12 minute target and focuses on the quality of that short adventure. The opening, chapter stories and minigames, three-phase boss, interactive reunion and credits carry forward.

## Dialogue, movement and animation

- The 58 CSS pixel dialogue strip uses the space reserved below the canvas for touch controls. Its size stays fixed as the text changes. Tap the strip or use **›** to continue. Long lines paginate at the current width and retain the current reading position when the screen rotates. The approved portraits remain the source for the expressive thumbnails.
- The strip is about 25% of the canvas height at 430 × 932 portrait and 19% at 844 × 390 landscape. At 390 × 844 it is 27%, and in the smallest tested frames it is 29–33%. These percentages use the canvas alone as the denominator. The strip sits fully outside it at every tested size. Portrait controls retain a 55-pixel minimum height, and dialogue buttons retain at least 44 × 44 pixels.
- Faster initial acceleration and braking improve short adjustments. The camera shows more of the route ahead and is slightly steadier in the air. Landings use speed-scaled squash and dust. Water and dry falls have distinct sound and recovery feedback. A small fall consumes one heart and returns Jake to a nearby safe bank where available. The last heart still triggers checkpoint recovery. Falls add no invoice damage.
- Emma, Grandma, Katie, Sandie, Adrian, George and Dev use native-resolution arm poses on the approved 128 × 128 standing cels. Each action uses a stable foot anchor and a character-specific prop or gesture. The canvas uses a capped device-pixel backing buffer and snaps art to backing pixels with smoothing disabled. The optional follow-up specifies hand-drawn full-body poses that could improve prop contact and weight shifts. [Targeted asset specification](qa/milestone4/ACTION_CELS.md)

## Chapter audit

| Chapter | What the player now does |
|---|---|
| 1. House 44 | Jump the garden drain after escaping the vacuum. A crate offers a midway landing before the Transit. |
| 2. Home Sweet Chaos | Use the low step and furniture route across the lounge spill, or clear it with one held jump. The patio and driveway interactions still follow. |
| 3. Josh | Jump the stunt-course channel using the rim, tyre or ramp approach. The optional high stunt now requires an airborne Zoomies move. A normal race finish requires neither the stunt nor a win. |
| 4. Brendan | Cross the cable pit using the low roadcase and monitor platforms, including the moving monitor. The recorded bass, bark and squeak still build Jake’s track. |
| 5. Dave | Use the deployed brick bridge and its elevated steps across a real opening. The lift, trolley and loose-brick puzzle still lead to deployment. |
| 6. Dev | Clear the gym drain using the exercise ball or low weight landing. The treadmill sequence still precedes the crossing. |
| 7. George | Cross the orchestra pit on the moving and stationary roadcases after the rehearsal. The dance remains independent of the perfect-performance secret. |
| 8. Mali | Follow the under-bed route as before, then cross the laundry recess near the exit using the basket as a midway landing. |
| 9. Football | Jump an early water crossing during the park approach and another after football. Logs provide short stepping routes; Ralph and the goal challenge stay in place. |
| 10. Bob | Jump the storage recess, take the binoculars route out to the coast and cross the water before the existing Seagull King reveal. |

Bright rims mark the lip of each crossing. Water ripples and indoor recess treatments distinguish the hazard beneath, and treats mark useful platform surfaces. [Gameplay screenshot gallery](qa/milestone4/GALLERY.md)

## Verification and private playtest

Chromium 156 ran 34 regression tests. The full suite passed 33. While another browser run was active, the cadence test measured 50.1 FPS in Auto and 26.2 FPS in the 30 FPS mode, below its fallback threshold. The cadence test passed when rerun on its own at 54.6 FPS in Auto and 28.6 FPS in the 30 FPS mode, with 95th-percentile frame intervals of 23.0 and 41.8 ms. The separate fixed-step and automatic fallback tests passed. [Raw measurements](qa/milestone4/MEASUREMENTS.json)

The automated route reached the ending from the opening in desktop and portrait layouts. It cleared all ten chapters and 44 required stops in 223.77 simulated seconds in each layout, with 32 dialogue skips, assistance off and zero optional secrets. The route verifies reachability. A human run with dialogue is needed to measure the new duration. First-interaction audio produced a measurable signal on touch, mouse and keyboard, including a click-only unlock with music muted so the first effect could be measured in isolation.

To repeat the verification, run `python -m unittest discover -s tests -p 'milestone*.py' -v`. Run the cadence check without another browser suite running for comparable frame measurements.

The Cloud release was served from `dist/` on port 3000. Chromium loaded the release over HTTP, entered the opening and paused on desktop and both phone orientations. The release response matched the staged build and contained no test hooks. The Cloud network proxy returned HTTP 403 on the outbound tunnel to the owner URL, so the owner's authenticated route could not be independently exercised from this Cloud session. Open the port 3000 preview in the signed-in ChatGPT conversation, as in the previous iPhone playtest. A standalone Safari sign-in check remains open.

WebKit and a physical iPhone were unavailable for Milestone 4. The responsive screenshots and touch checks use Chromium simulation. Next, replay the opening on the iPhone in both orientations, listen for the first cue, deliberately miss the first garden crossing, and time a normal run with dialogue.
