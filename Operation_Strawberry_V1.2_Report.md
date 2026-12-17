# Operation Strawberry 1.2

Artwork and gameplay reconstruction for private family play. Based on the verified Version 1.1 source at `817f0bb33245e905afd263536749873aa82cab22`. The release source is `31411aa` on `codex/artwork-gameplay-1-2`, with Draft PR #4 based on the Version 1.1 branch. The previous release remains available.

## Artwork and presentation

The cast returns to the approved, registered gameplay cels. Jake uses the definitive handoff illustrations for his standing, airborne and reaction poses, with matching authored sleeping and toy poses. Ralph uses the original Cockapoo frames. Ian retains his native authored poses, and Josh retains the existing motorcycle and seated rider. Approved dialogue portraits remain the visual references. The cast comparison uses illustrations from the game and shows all 21 characters alongside earlier builds.

The opening uses one illustrated ironing board. Grandma stands with the cast while she delivers the ironing joke. Jake sleeps on folded jumpers and towels with the strawberry visible by his paws. Sandie faces him in a crouching greeting while he bounds over to her. Paul’s keys appear as a physical pickup and follow their owner through retrieval and the handover. The unused decorative feather by the opening sofa was removed. The ten named secrets still govern the secret trophy. Katie reads from a complete, illustrated pose, and Emma’s Coke is staged on the dresser.

The dialogue panel sits above the scene. Portraits are larger and the parchment panel has a fixed presentation throughout a conversation. Short landscape windows adapt the panel, and portrait play uses a taller crop of the scene while retaining the artwork’s proportions. The full framed scene is shown during portrait dialogues. The screenshot gallery contains all 18 gameplay sections, all ten chapters in phone portrait, opening and landscape examples, and the reunion.

## Environments and gameplay

Platform footprints now come from the proportions and visible contact surfaces of the illustrated objects. The generic furniture stilts are gone. Sofas retain planted feet while the upholstery compresses. The toolbox animation still opens. Foreground floors are opaque and begin at the collision line, with different materials for each room and outdoor area. Several backgrounds were rebuilt at higher native detail with space for the interactive props. The remaining illustrated plates were retained where still suitable.

| Chapter | Changes |
| --- | --- |
| House 44 | Grounded living room furniture, hall storage and garden planters. The pond has a shallow bank and stepping stone. The vacuum, keys and Transit sequence are retained. |
| The flat | Rebuilt interior and a single outdoor Lexus. Books and furniture have more credible scale. The carpet spill slows Jake with no heart or invoice penalty. A bark starts the fan and lifts Jake to the high bookshelf, which lies above an ordinary jump from floor level. |
| Josh | One checkered starting grid, audible countdown, matching finish and two native course plates. Grounded tyres and clearer ramp landings. Josh’s pace is about 17% lower. Race completion and winning are tracked independently. |
| Brendan | Uncluttered live room, illustrated X-frame keyboards, floor-standing equipment, and sample indicators. The three-sample mix still gates playback. |
| Dave and Ian | The trolley has clear travel space and the built bridge spans the excavation in three aligned pieces. The workshop scene and dad jokes remain. |
| Dev | Rebuilt gym plate with the interactive treadmills and balls in the foreground. Exercise and cardio mechanics remain. |
| George and Katie | Grounded stage equipment, real curtain staging and Katie’s reading pose. The rhythm routine and its trophy conditions remain. |
| Mali | New bedroom artwork behind a separately layered bed with visible clearance. The under-bed trail and physical laundry pickup remain. |
| Football and Ralph | Grounded park benches and logs, distinct stream banks and natural route markers. The optional greeting, football challenge and Australia farewell remain. |
| Bob and the coast | Native trail and existing beach art layered with rocks, driftwood and a coastal path. Binoculars, the three-phase boss, strawberry recovery, all 21 cast members in the reunion, the invoice, the ironing callback and the approved credits pacing remain. |

Small checkpoint signs are visual cues. A physical obstruction remains only at specific obstacles, such as the foam barrier, stage curtain, pitch gate, Transit boarding and boss breakwater. Directions and contextual cues identify outstanding objectives without adding freestanding barriers. Missing a required crossing can cost a heart and return Jake to the near side. The family trophy collection and prior save backup format are preserved.

## Verification

- All 84 existing Chromium regressions and four new acceptance tests passed after focused reruns. The full 70-test milestone run found two issues. An older assertion expected the portrait viewport to stay at 16:9. Its replacement verifies a 3:2 crop, unchanged world geometry and undistorted art. The frame-rate test passed in isolation after a concurrent run fell below the fallback threshold. The 18 trophy regressions passed in the full trophy run.
- Two trusted keyboard playthroughs reached the ending without JavaScript or console errors. The first used 879 trusted keydowns, read 166 dialogue pages, found ten secrets and recorded a £700 invoice. The careful route used 827 trusted keydowns, read 151 pages and finished with £0 damage. The persistent collection reached 25 of 25 and opened the Platinum celebration. Active gameplay time was 230.10 and 224.62 seconds respectively. A separate landscape regression deliberately missed three landings before finishing.
- All 14 Chromium viewport cases passed. They used trusted keyboard events or emulated touchscreen contacts, including simultaneous direction, jump, Bark and Zoomies. The cases cover rotation, safe-area insets, mobile toolbar changes, pause settings and desktop controls.
- Isolated headless Chromium landscape rendering measured 59.1 FPS in Auto mode and 29.5 FPS in the 30 FPS mode. The 95th percentile was 17.6 ms and 34.0 ms respectively. The concurrent run measured 33.6 and 24.3 FPS under contention. These are cloud browser measurements.
- Firefox ESR 153.8.0 opened the standalone file offline, decoded the artwork, moved Jake with arrow keys, and restored Continue after reload. It made zero HTTP requests and reported zero JavaScript errors. Audio remained suspended in that Firefox headless session. First-interaction sound was verified in Chromium.
- Rebuilt and checked the standalone, Web and Source packages from tracked files. The Python phone launcher served the exact standalone file and returned 404 for the source ZIP. The Complete ZIP includes the packages, phone launchers, checksums, visual comparisons and the review gallery.

## Remaining verification

Physical iPhone hardware and direct authenticated Safari access were outside this run. The configured owner-only port 3000 URL points to the service, and the service was verified against the exact packaged website bytes inside the cloud. The environment’s outbound proxy rejected a request to the preview hostname before authentication. The direct Safari sign-in flow remains unverified. For family play, the supplied offline HTML and the trusted local-network phone launcher provide alternatives. Safari on physical hardware and WebKit emulation were unavailable in this environment.

The automated route is an optimised input run. Its time does not establish the preferred 8–12 minute first human playthrough. The browser evidence includes purposeful walking and jumping checks, emulated touch layouts and both frame-rate modes. Some preserved background plates have lower native resolution than the six newly illustrated panels. The original cast has a mix of full pose sets and stationary artwork. Sandie greets Jake with a grounded crouch and reaction, using her knees for support.

Open the guide for offline desktop play, family phone play on a trusted network, and transferring a previous save from the title screen.
