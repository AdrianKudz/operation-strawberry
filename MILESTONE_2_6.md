# Milestone 2.6 — Definitive artwork integration and playtest corrections

This pass builds on the playtest fixes at commit `6daa6f9` on the existing private development branch. All four archives are together in the Cloud scratch staging directory. It contains 491 files, including the package index. All 490 indexed files matched their byte counts and SHA-256 hashes. Image dimensions and decoding matched for the available entries in the older asset manifest. That manifest also describes 28 files omitted from this edition. The package index determined availability.

The release uses the existing game and approved dialogue. Handoff documents and prototypes guided asset selection and staging. The current Milestone 2.6 request determines what ships. The review HTML, raw sheets and private references stay outside the release.

## Integrated artwork

| Area | Implementation |
|---|---|
| Dialogue | All 20 canonical masters match the handoff byte for byte. The 80 new full-size candidates provide calm, concerned, laughing and surprised portraits at native resolution (209–210 pixels wide). Existing line-by-line directions use these expression families where appropriate. Unmapped moods, including sleepy, fall back to the master. The 4:5 portrait window sits within the fixed dialogue box. |
| Characters | All 17 standing human characters use grounded idle frames, with Amaya in her seated pose. Dialogue actors face their scene partner. Sandie walks into the opening, Adrian’s mum steps away when Jake approaches, Amaya crawls in the reunion and Franklin uses the kick pose. Jake and Ralph keep the established idle, run and action frames. Emma’s Coke, Katie’s books, Dev’s sweets and other signature props appear in context. |
| Environments | All 20 supplied environment plates appear across gameplay and cinematics. Each chapter uses its own base plate. Authored thresholds lead to the hallway and garden, driveway, course extension, recording booth, workbench, promenade and arena. Art pans within a plate at a uniform scale. Doorways remain indoors and the seafront uses a route marker. |
| Platforms and objects | Integrated sofas, ironing board, wooden ledges, crates, tyres, cones, music equipment, building bricks and bridges, treadmills, stage cases, logs, coastal ledges, a fan and football assets. Art sits on the existing walkable surfaces. The physical ramp contour and a few older fitted assets remain where they match the collision geometry better. |
| Enemies and vehicles | The scout uses the coherent gull family outdoors. Interior scenes retain feather clues. Eight individual frames from the final artwork give the Seagull King the same crown and red cape in idle, taunt, hover, glide, dive, hit, recovery and defeat. The plush is a separate sprite. The Transit and Lexus use extracted side views and Josh keeps the established helmeted rider with the selected Yamaha art. Exact vehicle models are provisional. |
| Cinematics | The skippable sequence opens on Grandma’s ironing and Sandie’s arrival, moves to animated garden staging, then shows three cropped comic panels around the outdoor theft and title. The final comic panel is omitted to keep the boss reveal for the beach. House 44 has a street cutaway, and Bob’s chapter adds a binocular view, promenade and crowned King reveal. The existing ending dialogue has staged coast reunion and ironing visuals. |

[Gameplay screenshots from all ten chapters, all 20 characters, dialogue and cinematic preview](qa/definitive/GALLERY.md) · [Runtime artwork sources](assets/definitive/sources.json)

## Playtest behaviour

The original audio, volume and Test sound controls carry forward. The first valid mouse, touch or keyboard action unlocks audio. Mobile dialogue holds the canvas in place and checkpoint notices stay clear of the objectives and dialogue. Saves, checkpoints, menus, touch cancellation, default-off screen shake and 4.5-second credit cards carry forward.

| Verification | Result |
|---|---|
| Chromium suite | 25 passed in 96.9 seconds. Covers the full route, checkpoints, saves and credits, multiline dialogue geometry, long-hold and multitouch cancellation, audio and curated runtime art. |
| First-interaction audio | Mouse, emulated phone tap and keyboard produced nonzero mixed output without the diagnostic. A separate click-only activation test measured the opening cue with music disabled. |
| Traversal | All ten chapters and the ending completed on desktop and emulated portrait in 153.5 simulated seconds with dialogue skipped. Loading artwork left gameplay timings and the recorded route totals intact. |
| Frame cadence | Headless landscape measured 58.1 FPS in Auto and 30.1 FPS fixed. Their 95th percentile frame times were 18.4 and 33.8 milliseconds. |
| Release on port 3000 | HTTP 200, successful first interaction and opening skip, and no console or resource errors on desktop, phone portrait and phone landscape. Cloud’s outbound proxy blocks direct verification of the hosted preview login. |
| Visual review | Inspected the ten chapter views, extension thresholds, props and vehicles, 20 actors, native expressions, comic panels, boss poses and ending staging in the running game. The tests also verify that Jake lands at the collision height on the new brick platform. |

[Raw measurements](qa/definitive/MEASUREMENTS.json)

## Private preview and remaining work

Use the owner-only port 3000 preview from the ChatGPT conversation. Choose **New game** to see the opening, or **Continue** to use a saved run. If standalone sign-in fails in Safari, use the signed-in embedded preview that worked in the earlier iPhone playtest.

The handoff includes a limited number of action frames and environment plates. Some supporting character actions use staging and separate props. Bespoke action loops, a reference-verified seated Yamaha rider and bespoke room extensions for the gym, theatre, bedroom, park and Bob’s storage remain art production items. The scene transition, boss reveal and reunion visuals are in place. The three-heart system, damaging hazards, distinct three-phase boss behaviour, playable reunion and 18–25-minute authored adventure remain in the [Milestone 3 plan](MILESTONE_3_PLAN.md). Physical iPhone Safari and WebKit remain unverified in this build.
