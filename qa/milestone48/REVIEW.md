# Milestone 4.8 environmental and interaction pass

Baseline `7177c29`. The pass keeps the approved route, characters, score, story and ending. It replaces the 44 local movement caps and ten chapter gate caps with visible barriers driven by the same world coordinates. The beach combat limits use a separate pair of harbour barriers. Doors swing, curtains slide aside, shutters lift, foam moves on impact, and the bridge deploys over the existing crossing. The established floors, supports and gaps remain in use.

## Chapter review

| Chapter and gameplay sections | Changes in the running game |
| --- | --- |
| 1. House 44, hall, and garden | The cushion and toolbox direct Jake to the hall laundry. The toolbox lid opens to show the spare. The black-fob van keys spill out of the laundry beside the cushion and wait for Jake to collect them. Paul takes the key clue at the back door. The vacuum is left in the garden route, and Paul opens the parked Transit. Jake walks to the side step and boards before the street journey. |
| 2. Flat and driveway | The furniture routes lead past breakables and a fan that speeds up when Jake barks. Breakables charge for physical contact from a dash or hard landing. Barking at a TV or car contributes no damage on its own. The patio leads to the grounded driveway Lexus and an outdoor strawberry-carrying gull, followed by a feather on the ground. |
| 3. Stunt course and tabletop section | Josh waits on his seated motorcycle at the start. The course uses marshal gates, painted checkpoints, a visible foam stack, existing ramps and a signposted road exit. Race timing, wheelie, boost and optional stunt remain playable. |
| 4. Studio and recording booth | Curtains reveal the route. Bass, voice and squeak are staged at a speaker, a floor mic and a booth meter with independent sounds and colours. Jake plays back the mix at the console. Cabling, supported platforms and Brendan’s exit instruction stay in the studio. |
| 5. Workshop and workbench | The blue piece rides on the existing lift, the red piece travels on Dave’s trolley and the yellow piece sits where a Zoomies hit can reach it. The pieces appear at the bridge control and travel toward the gap during deployment. The bridge occupies the actual cut in the floor. The garden camera has its own prop. |
| 6. Dev’s gym | Ground markings lead to supported treadmills and the exercise ball. Zoomies scatter soft foam at contact. The cardio rollers and safe misses remain in place. The sweet bag sits on a small table before the existing outdoor theft. |
| 7. George’s theatre | Rehearsal and bow use visible pads. Curtain and rig doors belong to the performance route. The dance inputs and forgiving timing remain playable. |
| 8. Mali’s bedroom | The under-bed platform is now a supported mattress with space for Jake below. The hidden sock and laundry feather have separate visuals and rewards. Mali directs Jake toward the landing door. |
| 9. Football park | Lane marks and park gates connect the walks to the pitch. The ball responds to a nose push or Bark, and the lofted skilled shot remains available. Bob’s flag drops by the bench. Ralph and Louisa stage the goodbye at the park path. |
| 10. Bob’s storage, seafront and beach | The remote case, clutter and scarf lead to the binoculars, which land on the actual case rather than inside it. Bob uses them at the seafront passage. The path is signposted and the arena limits have physical barriers. The three boss phases, strawberry recovery, single departure and interactive 20-character reunion remain available. |

## Captures and demonstrations

- [Before and after at equivalent positions](before-after.webp)
- [All 18 gameplay sections, including the coast](chapters.webp)
- [Portrait and landscape captures](mobile.webp)
- [Toolbox and key reveal](toolbox-and-keys.webp)
- [Transit unlock, boarding and journey](transit-boarding.webp)
- [Brick bridge deployment and approach](brick-bridge.webp)
- [Zoomies and the foam stack](zoomies-foam.webp)
- [Complete inventory of 44 local objectives, ten chapter gates and ten secrets](ROUTE_INVENTORY.md)
- [Per-test results and release smoke measurements](REGRESSION.md)

The short clips are silent captures from the running Canvas game. The recorded objective reactions and sound are verified separately in Chromium. The new key, treat, scarf, remote, camera, flag and sock pixel sprites were drawn at native resolution for this pass. Existing character, environment and vehicle art remains in use.

## Remaining playtest checks

Port 3000 served the release on desktop and emulated portrait and landscape with no page errors. The Cloud proxy rejected the connection used to check the hosted URL. The preview remains owner-only and tied to the current Cloud environment.

Standalone Safari sign-in and real iPhone tap/hold, rotation, audio and frame cadence require physical testing. Time a normal first playthrough with dialogue, retries and optional distractions to verify the 8–12 minute target. Automated active simulation times exclude reading, hesitation and real-world input.
