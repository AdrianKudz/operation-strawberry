# Milestone 4.5 · Release candidate QA

This pass starts at `67d432b`. The target is an enjoyable 8–12 minute adventure. Chapter objectives, retry rules, approved dialogue and the 4.5-second credit cards are the basis of the review.

## Chapter and scene review

| Scene | Changes and checks |
|---|---|
| 1. House 44 | Grandma irons across a foreground board and Jake starts on folded laundry. Paul checks his pockets, Emma lifts and lowers her can, and Sandie approaches Jake with clear space around them. The chase shows dust behind the active vacuum. Tested the cushion, toolbox, keys, chase, garden crossing and ride. |
| 2. Home Sweet Chaos | The spill lip signals an approach from either direction. Tested the furniture route, patio, fan, outdoor Lexus and TV secret. Verified careful and high-damage invoice outcomes. |
| 3. Wheelie Bad Decisions | Josh's motorcycle rotates around its rear contact point and carries the rider with the seat. Tested the track crossing, ramp, boosts, optional high stunt, and finishing with either race outcome. |
| 4. Bark to the Beat | Tested the moving monitor and cable pit at gameplay scale. Verified the bass, bark and squeak inputs, remix, and extra microphone barks for the optional secret. |
| 5. Dave’s Brick Kingdom | Made the turning page on Katie's open book more distinct. Checked the lift, moving trolley, loose brick, raised bridge, garden camera and optional miniature. |
| 6. Dev’s Cheat Day | Dev lifts a sweet, eats it, and flexes using separate arm poses. Tested the exercise ball, drain, four-rep treadmill and mirror secret. |
| 7. Dancing with Jake | Tested the dance with the cue panel and spotlight, a missed cue, and a perfect performance. Checked the roadcase crossing and Katie's page-turn loop. |
| 8. Who Let the Dog In? | Checked character spacing, the under-bed route, hidden sock, and the laundry recess in both the floor and upper routes where applicable. |
| 9. Walkies & Play Up Pompey | Scoring now shows a goal callout and sends Ralph into a short celebration. Tested the two water crossings, Ralph's following behaviour, a normal goal and the harder shot. |
| 10. Bob’s Lost Kingdom | The King can leave the visible area while the health bar and valid drop warnings stay visible. Active sweets brighten their landing marks. The defeated King stays down as the toy arcs away with a ground shadow. Tested the storage and coastal crossings, binoculars, every phase, failed attempts, checkpoint recovery and the catch. |
| Reunion and credits | The objective directs Jake to Sandie after recovering the toy. Verified the optional belonging returns and the interactive trigger. Adrian presents an in-scene invoice with the real amounts and discount, and the final screen shows the full itemised bill. Jake falls asleep on the ironing. The post-credit gag shows the ordinary gull land and flee when Jake growls. |

The crossing rim and jump cue work on either approach. A nearby point occupied by an active hazard is excluded from fall recovery. Subtle footfalls distinguish firm interiors from outdoor surfaces. Dialogue and the game scene are inspected separately so the mobile strip can stay readable beside the gameplay.

The renderer scales the visible part of the current room plate, draws the floor only where the plate leaves it visible, and skips offscreen particles. The 30 FPS mode caps the backing surface at 1.5 device pixels per CSS pixel. It keeps the same canvas size, pixel sampling and 60 Hz gameplay simulation. The first audio cue follows the audio context's transition to running. An advanced or closed dialogue clears the cue's eligibility.

[Before-and-after screenshots, chapter views, and animation previews](qa/milestone45/GALLERY.md)

## Verification

The visual audit reviewed all twelve crossings, all ten intros, the opening comic and title sequence, minigames, the three boss stages and their attack states, and the ending and post-credit scene at gameplay scale. Automated geometry checks exercised 144 static dialogue lines at 390 × 420 and 568 × 268, including the finale and boss reveal. Additional tests exercised portrait and landscape sizes, small iframe viewports, reflow while reading, sustained touch and interruption recovery. Safe-area CSS is in use. Physical device insets and embedded Safari browser chrome need a separate check.

The end-to-end routes use movement, jumping, barking and Zoomies through the real chapter logic. The portrait run advanced 155 dialogue pages and earned all ten secrets. The muted landscape run deliberately fell three times at the first park crossing, recovered and finished with zero secrets. The standard desktop and portrait routes covered all 44 required stops with assistance off. Focused fixtures cover different invoices, touch cancellation, simulated controller input, save/quit/continue, boss checkpoints and audio interruption. Route clocks count simulated active play.

To repeat the two Chromium configurations, run `python -m unittest discover -s tests -p 'milestone*.py' -v` and then `STRAWBERRY_TEST_CPU_RATE=2 python -m unittest discover -s tests -p 'milestone*.py' -v`. The loaded configuration applies Chromium’s DevTools CPU throttling to the live browser tests. Fixed-step scenarios still use explicit simulation ticks. Keep the runs sequential when comparing render cadence.

| Final Chromium 156 run | Result | Auto FPS / 30 mode FPS | Auto / 30 mode p95 frame interval |
|---|---|---|---|
| Complete suite, unthrottled | 38 of 38 passed | 54.8 / 28.5 | 22.6 / 35.7 ms |
| Complete suite, live tests at 2× CPU | 36 of 38 passed. Cadence and the delayed click-only first cue missed. | 58.7 / 18.5 | 20.2 / 98.4 ms |
| Focused rerun at 2× CPU | Both missed tests passed with the same thresholds. | 60.1 / 30.1 | 21.7 / 46.3 ms |

The unthrottled keyboard regression measured 6.5 ms median and 12.7 ms p95 across 18 key presses. The audio suite also verifies post-mix output and interruption recovery. [Per-test results and raw measurements](qa/milestone45/MEASUREMENTS.json)

### Performance sample

The earlier 30 FPS failure was workload-sensitive. The Milestone 4 studio sample reached 30.0 FPS on an isolated browser, and the first Milestone 4.5 full stress run dropped to 24.8 FPS. With the smaller backing buffer, the final studio sample at 844 × 390 and device scale 2 produced the measurements below. Switching FPS modes kept the canvas at 542 CSS pixels wide, with 1,084 backing pixels in Auto and 813 in 30 FPS mode.

| Studio configuration | FPS | p95 frame interval | p95 keyboard-to-render |
|---|---:|---:|---:|
| Isolated, Auto | 56.9 | 21.6 ms | 12.4 ms |
| Isolated, 30 FPS | 29.8 | 47.2 ms | 30.2 ms |
| 2× CPU, Auto | 52.3 | 34.2 ms | 14.0 ms |
| 2× CPU, 30 FPS | 28.9 | 39.4 ms | 29.2 ms |

Frame intervals were sampled over 4.2 seconds per configuration. The latency sample used 24 native Chromium key events per row and ended on the first draw after the simulation moved. Display and touchscreen latency require hardware measurement.

The follow-up House 44 sample at 2× CPU with sound enabled rendered 29.1 FPS in fixed 30 mode. Its p95 draw time in JavaScript was 5.9 ms and its p95 frame interval was 44.8 ms. That gap includes browser scheduling and rendering work outside the measured JavaScript. The short full-suite stall did not repeat in the focused test.

## Private preview recovery

The preview process was absent on an earlier resumed session, and the retained application log contains no shutdown reason. The preview can now be started from a stopped listener or refreshed with `python preview.py` in the Cloud checkout. It builds with the existing Python tools, serves only `dist/`, verifies the served HTML, and leaves the server running when the command exits. Running the same command again reuses a listener already serving this build. `python preview.py --status` checks it. A suspended Cloud environment still has to resume before the command can run.

The staged release returned HTTP 200 on port 3000. Desktop, portrait and landscape Chromium opened the game, displayed dialogue and paused without page errors. A source-file request returned 404. Cloud’s outbound proxy refused the independent request to the owner URL, so the hosted authentication step still needs the signed-in owner session.

## Remaining issues, by priority

1. **Release verification.** A physical iPhone run is still required for touch feel, safe-area insets, background/resume audio and the 8–12 minute human timing target. This pass used Chromium, with real browser input events and emulated phone dimensions. WebKit was unavailable in Cloud.
2. **Load sensitivity.** The two full-suite misses under CPU throttling make sustained fallback pacing and the first sound cue worth checking on the phone. Both checks passed on focused retest.
3. **Access verification.** The Cloud listener can be verified from within the environment. An independent check of standalone authenticated Safari access still needs the owner's browser session.
4. **Presentation.** Several character actions use articulated arms and props on the approved standing cels, with limited whole-body movement. The approved room paintings include baked-in furnishings, which can remain visible behind interactive foreground objects. Further full-body animation and backdrop editing are optional polish.

## Physical iPhone checklist

1. Open the private port 3000 preview in the signed-in ChatGPT conversation and choose **New game**. Listen for the first cue and check that the room and text remain visible together.
2. Hold Right, tap Jump and rotate to landscape during a long dialogue. Finish the line, then confirm movement has cleared. Put Safari in the background briefly and resume. Try the 30 FPS option from Pause in the studio.
3. Miss the garden crossing twice. Check that each fall costs one heart, the nearby bank is safe, and a smart jump carries Jake over the gap.
4. Play normally through the three boss stages and the reunion. Time the whole run with dialogue. Check the itemised invoice and watch the last credits card.
