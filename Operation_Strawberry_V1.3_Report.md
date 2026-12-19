# Operation Strawberry 1.3 — Playtest Polish

Built from Version 1.2 at `31411aa`. The ten chapter route, reunion, credits sequence and 25 trophies are preserved.

| Area | Corrections |
|---|---|
| Controls and presentation | Space or E barks and interacts. W or Up jumps. New Game opens the illustrated, skippable How to Play screen. Main Menu and Pause offer the same guide. Continue resumes directly. The current approved Jake appears on the title, guide and results screens as well as during play. |
| Flat, race and studio | The fan has clear floor space beside the rug. The race gantries and grid share the road plane with the riders, and the optional cone sits on a raised surface. Brendan asks for a second vocal take. The mic, meter and playback respond to the recorded bark. |
| Workshop, gym and theatre | Ian and George use illustrated poses. The stalled toy was removed while the bridge and working trolley remain. Dev’s phone marks the timing for four foam roller jumps. The gym wall photo is gone. Theatre flight cases have original unnumbered artwork. |
| Bedroom, park and cast | Precious is the displayed name, with family forms of address retained. The lowered bed has short feet and Jake can investigate at its edge. The sock is a real pickup after discovery. Ralph, Amaya and Louisa use revised illustrated poses. The Portsmouth flag shows its blue-and-white crescent and star. A small glint marks physical pickups, and nearby action cues distinguish objects Jake can use. |
| Finale and saves | Bob’s binoculars are required before the coast gate opens. Once the King appears, the encounter stays active inside the beach boundaries. Older saves restore to a safe point before the binoculars, during combat, after victory or after strawberry recovery. |

The visual review covers every chapter on desktop, emulated phone portrait and emulated phone landscape. It also shows the 21 gameplay characters at their regular render scale.

## Verification

- Chromium regressions passed after focused reruns. Two complete trusted-input routes reached the ending, found all ten secrets across the runs and earned all 25 trophies, including Platinum. One route retained a £0 invoice.
- The Chromium touch and viewport matrix covers simultaneous controls, pointer cancellation, rotation and safe-area layouts. Browser-measured cadence was 59.5 FPS in Auto and 30.2 FPS at the 30 FPS setting in the test environment.
- The standalone HTML launched as a local file in Firefox with networking disabled, decoded the artwork, accepted movement input and recovered Continue after reload. Firefox’s headless session reported suspended audio. First-interaction audio and the studio playback cue were verified in Chromium.
- The web package, clean source rebuild and extracted complete ZIP were checked. The Python phone launcher served the game over local HTTP. The Windows launcher and physical iPhone Safari were unavailable for this verification.

Use the private Cloud preview to play in the browser. Extract the Complete ZIP and open the standalone HTML for offline desktop play. The player guide explains how to retain trophies when switching copies through Save backup.
