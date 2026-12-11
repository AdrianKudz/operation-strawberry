# Operation Strawberry — Milestone 3 playtest build

This build expands all ten chapters of the Canvas game on the Milestone 2.6 artwork baseline at `9482dd5`. It preserves the portraits, opening comic, chapter art, sound settings, touch controls, checkpoint saves and 4.5-second credits.

## Core mechanics

Jake has three visible hearts. Vacuum, roaming obstacles and boss attacks can remove hearts with a short knockback and immunity window. A checkpoint restores health and allows unlimited retries. After three failures in the same chapter, Pause offers optional help with higher jumps and longer boss openings. Health and Adrian’s property invoice have independent rules. Props now require an impact, bark or Zoomies for damage. The invoice shows actual costs, a 100% discount and £0 due. Coyote time, buffered jumping and variable-height jumps carry forward. Ramp collision follows the surface used by the renderer.

## Chapter-by-chapter

| Chapter | Playable expansion | Scripted active time |
|---|---|---|
| House 44 | Bounce on the cushion, check the toolbox and uncover the keys in the hall. Bark on the ironing board for the optional nap. Outrun or stall the vacuum, clear the garden obstacles and board the Transit for a street cutaway. | 18.00s |
| Home Sweet Chaos | Take the furniture or floor route, bark for the fan lift, check the patio and follow the driveway clue. Destruction is optional. Three barks show the TV’s basketball gag. The exit dialogue reacts to the actual repair total. | 19.15s |
| Josh | Bark to start the race and use ramps and boost stretches to compete against a rider with an independent pace. The winner gets a bonus. Either outcome opens the exit. The high stunt secret remains separate from finishing. | 23.32s |
| Brendan | Use two barks to get Brendan’s attention, bounce the bass speaker, bark into the mic and record the squeak at the window. Each sample adds a sound layer. The collected motif returns on stage and in the boss music. | 20.43s |
| Dave | Ride the moving lift, activate and follow the toy trolley, then knock the loose brick free with Zoomies. The bridge unfolds into the route. The separate garden camera shot leads to Dev, and the miniature Jake remains optional. | 18.00s |
| Dev | Ride moving belts, bounce off an exercise ball and dash through foam weights. Time four jumps over rolling foam on the second treadmill. Missed jumps are harmless. The mirror is optional and the gull takes the sweets in an outdoor cutaway. | 26.78s |
| George | Try the rehearsal jump before the longer dance. Follow the spotlight and 16 action cues. Wrong actions can be retried immediately at the same cue. An error-free dance earns the secret. | 29.65s |
| Mali | Follow the lower route under the bed, find the optional sock and sniff the laundry for the feather. A bark from above can drop Jake through the bed route. Mum steps back as before, and the last look cues the existing doorway joke. | 16.47s |
| Football park | Greet Ralph, sprint with him and use the ball on the pitch. A straightforward nose or bark shot works. A longer Zoomies shot lofts the ball, with a crossbar rebound and optional signing reward. The existing celebration and Australia exchange follow. | 19.55s |
| Bob and the coast | Search the old television box, clutter and scarf before using the binoculars. The lens view shows stolen belongings. Follow the promenade to the crowned King. The remote is optional. | 30.93s |
| Epilogue | Recover the plush with a player action, move freely along the beach, and use Bark to return up to three optional belongings before showing Sandie the toy. The original reunion, invoice and ironing callback lead into the credits. | Included in final chapter |

## Final boss

The first phase marks a swoop lane and the King makes two passes before landing. The second phase marks five sweet drop zones at staggered times. The third phase moves the King along the beach with the toy. Use Zoomies to close the gap and bark during the late flight or landing. Earned phases survive retries and reloads. The final drop slows simulation briefly and the motif cuts for the two toy squeaks. Jake carries the toy after catching or picking it up.

## QA and timing

`python -m unittest discover -s tests -p 'milestone*.py' -v` passed **30 tests** in 132.0 seconds on chromium 156.0.8078.79. The browser suite covers saves and legacy records, heart and invoice separation, invulnerability, checkpoint healing, all secrets, the TV reaction, race win and loss, dance retries, treadmill jumps, audio, muted boss play, controller simulation and the desktop and mobile layouts. It verifies boss phase persistence across retries and reloads, including an unclaimed plush.

- The scripted desktop and emulated portrait routes each took **222.28 simulated active seconds**, up from 153.5, with 44 chapter objectives, 32 skipped dialogue sequences and zero teleports.
- Emulated landscape measured 59.1 FPS in Auto and 30.1 FPS fixed. The respective p95 frame times were 18.4 and 34.3 ms. Chromium keyboard-to-render latency was 8.1 ms median and 45.1 ms p95 in 18 samples.
- The owner-only Cloud preview on port 3000 returned HTTP 200 and no console or request errors in desktop, phone portrait and phone landscape. Native Safari authentication was outside the Cloud smoke test.

## Remaining verification and production work

The first-playthrough target remains 18–25 minutes. The ending now reports active time and adventure time including dialogue separately, with time spent paused excluded. A gamer and a less-experienced family player still need timed first runs. The scripted route skips reading, optional exploration and learning time. Physical iPhone Safari, WebKit, Firefox and a physical controller remain unverified.

The current chapter interactions use approved sprites and contextual props. Some planned choreography remains simplified, including the shot of Paul pocketing both tape measures, bespoke vacuum and dance animation, the fully animated park flag drop and post-credit vignette. Those differences are still open in the [chapter plan](MILESTONE_3_PLAN.md). The included build remains suitable for private playtest while those items and pacing are reviewed.

[Gameplay screenshots](qa/milestone3/GALLERY.md) · [Regression measurements](qa/milestone3/MEASUREMENTS.json)
