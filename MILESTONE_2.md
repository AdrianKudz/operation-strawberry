# Milestone 2 — Art, animation and technical corrections

Milestone 2 stays on the private development branch and Draft PR #1. Milestone 1 is recoverable at `97551a0`. The story, cast, score, original art and existing save keys remain in the repository. All ten chapters use the Canvas build.

## Changes

- Added a title built around the supplied title painting, keyboard reference on title and pause, and contextual movement, jump, bark and Zoomies prompts in House 44. Arrow and Space handling accepts both semantic keys and physical codes. Gameplay can reclaim focus from a click on the canvas. Touch targets accept multiple contacts and clear on cancel, blur and rotation.
- Retained jump and movement tuning. Visible platform surfaces now account for ramp slopes and the narrow support of round props. The simulation remains at 60 Hz with separate 60 and 30 FPS render modes.
- Replaced mirrored room tiles with authored room sections, material-specific flooring, light and shadow. The indoor scenes have wood, carpet, studio vinyl, or rubber floors. Outdoor routes have tarmac, grass, or sand. The coast painting settles into the arena while the foreground keeps scrolling.
- Rebuilt foreground drawing around proportional sprites and authored support points. House 44 uses recognisable cushions, the ironing board, laundry, toolbox and Transit. Lounge uses the sofa, cabinet, chair, props and dark-grey saloon, with a separately drawn early-IS250 side-profile interpretation. Other routes use race ramps and tyres, recording equipment, brick platforms and deployable bridge, gym equipment and mirror joke, theatre cases and lights, bedroom clutter, park and goal, and beach arena.
- Kept Jake's approved sprite frames and gave them a common feet anchor, a slightly larger scale and state-specific run, short step, take-off, airborne, land, skid, sniff, sleep and strawberry states. Added a three-frame gull, animated arrival and escape during the theft, cleaned the King poses and staged the strawberry catch. Body sprites use the original personalised portrait pixels with clean masks. Signature-prop poses are used for nine characters. Ralph has pixel-aligned movement and ground shadow.
- Added device-aware integer scale for the Canvas backing store, avoiding smoothing. Audio can retry activation after a trusted gesture. **Test sound** plays a strawberry squeak from title or pause. Screen shake starts disabled for new players. Existing stored preferences and checkpoint saves continue to work.
- Added an actual post-mix Web Audio signal test and native keyboard response timing. Staging keeps screenshots, photos, test hooks and source-only design files outside the playable build.

## Findings from the playtest report

Both supplied screenshots show the hard seam in a mirrored stairwell, grass across an interior, a squeezed sofa, placeholder platforms and the blocky first gull. The closest reproducible before views came from the Milestone 1 source. Both comparisons use game-only captures, without the desktop stream or browser overlays. [Visual review](qa/milestone2/GALLERY.md)

The earlier input path relied on `KeyboardEvent.code`. A synthetic event with a valid arrow key and `code: Unidentified` yields no movement in Milestone 1 and does move Jake in the current build. Normal Chromium arrow and Space events were also tested. The original streamed session's specific event loss has not been reproduced, so its cause is still open.

Milestone 1 can produce a non-silent digital mix in a local Chromium run. The new build verifies that mix across the requested score and effect cases and provides an audible test control and repeatable browser gesture activation. The instrumentation samples the audio graph after gain, mute and compression at the system-destination connection. The streamed desktop and the user's output device remain separate from this measurement.

## Test results

**PASS** — 14 tests passed in 47.8 seconds on Linux with Chromium 156.0.8078.79. Run `python -m unittest discover -s tests -p 'milestone*.py' -v` to reproduce. [Recorded measurements](qa/milestone2/MEASUREMENTS.json)

| Area | Actual result |
|---|---|
| Input | A/D, arrow keys, W, Up, Space, E, Shift, Escape and Enter passed. Simulated phone contacts held direction, jump, bark and dash together. Rotation, touch cancellation and focus changes cleared input. |
| Layout and art | Captured and reviewed actual gameplay in all ten chapters. Layout checks passed at 1280×800, 320×568, 390×844, 430×932 and 844×390. The image decoder found zero missing runtime images. |
| Progression | Desktop and portrait each reached the ending and credits in 153.5 simulated seconds with dialogue skipped. Both routes used ordinary movement and actions with assistance off. Checkpoints, Restart Chapter, reload and Continue, dialogue, secrets, damage, race, dance, football and the boss passed. |
| Frame pacing | Auto averaged 60.0 FPS with median 16.7 ms and p95 17.5 ms. Fixed fallback averaged 30.0 FPS with median 33.3 ms and p95 33.7 ms. Each sample covered 2.1 seconds of live headless landscape rendering. |
| Input response | In 18 Chromium samples, a delivered keyboard event reached the first visible movement in median 11.6 ms and p95 28.0 ms. This measurement starts inside the browser. |
| Audio | All menu and chapter arrangements and the boss arrangement produced non-silent output. Bark, jump, land, dash, treats, break, dialogue, squeak, goal, crowd, boss and remix cues also produced non-silent output. Muting, zeroed buses and pause reached a quiet level below 0.0001 RMS. Unmute and resume restored the output. |
| Source and staging | JavaScript syntax and Python compilation passed. The playable build returned HTTP 200 on port 3000 at three viewport sizes, with zero console errors or failed resource requests. The shipping build has no test hooks and normal play registered no service worker. |
| Other browsers | Firefox and WebKit were unavailable. Both official Playwright browser downloads returned a network-policy 403. Phone layouts are simulated. |

## Private browser playtest

The running static build responds on Cloud port 3000. The current environment lists SSH access only. In the Codex chat, open **Edit Environment → HTTP Previews**, add port **3000**, and select **Apply to this chat**. Open the owner-only link when Codex displays it. This is the route to desktop and iPhone Safari play without installing development software.

Start a new run, use **Test sound**, try both A/D and arrows, then skip or advance dialogue with Enter. On iPhone, keep one thumb on a direction and use Jump, Bark or Zoomies with the other. Rotate after the intro, reload and select **Continue**.

## Outstanding work in order

1. Verify native owner-only desktop and real iPhone Safari play, especially audibility, touch latency, rotation, interruption, refresh and Continue. Cloud policy denied Playwright downloads for Firefox and WebKit, so those browser runs remain open.
2. Commission dedicated body and companion animation sheets, finish the vehicle reference match and add richer alternate rooms to the existing art. The new scenery extensions and supporting body sprites remain simpler than the approved hero-room art. See [the precise asset specifications](ART_FOLLOWUP.md).
3. Move to the authored gameplay and level-design milestone. Priorities are the complete approved set pieces, character-specific actions, narrative choreography, extended boss and reunion, and a genuine 18–25 minute human first playthrough. Time the game with reading and interaction before adding length. Real controller hardware, native-browser audio transport, PWA install and offline behaviour also remain unverified.
