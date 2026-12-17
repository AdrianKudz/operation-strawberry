# Grounding and mobile polish

This pass starts from `317bea5` and keeps the authored route, dialogue, cast and ending. The comparisons use the same gameplay camera and approved scene artwork.

| Playtest issue | Finding and result |
| --- | --- |
| Unclear floor and floating props | Reproduced. All 18 gameplay sections now draw a material-specific lane at foot height. The existing plates remain visible around it. Boxes have a base, raised ledges have legs or brackets, and moving platforms travel on tracks. |
| Unclear landing surfaces and falls | Reproduced in crossing captures. The 12 crossings use the collision bounds to draw their banks. Raised routes mark their landing spans, and ramps follow the slope Jake actually walks on. Falls now show feedback at the point of impact. Jake returns to the near bank if he has a heart left. Losing the final heart still sends him to the checkpoint. |
| Hazards and companion over empty space | The vacuum could follow Jake straight across a cut. Ground hazards now stop at the bank, and Ralph hops across without a floating shadow. |
| Oversized dialogue on iPhone portrait | The baseline compact dock already avoided canvas overlap in narrow Chromium layouts. At 320 px the text now has more horizontal space with the same 44 px buttons. Tap-to-advance is preserved. The empty keyboard dock sits outside the desktop frame so the canvas stays in the same place when dialogue opens. |
| Emma’s Coke animation | Reproduced a stiff, hard-to-read lift. Emma now raises and tilts a red can to her lips with separately drawn native 128 × 128 frames. Her face, glasses, clothes and feet use the approved sprite. |
| Josh, Ralph, the King and the beach reunion | Already fixed in `317bea5`. Reverified Josh’s seated rider and Ralph’s approved idle, walk and run frames. The King’s approach survives fast dialogue advance and rotation. The King departs once after the catch and stays gone on Continue. All 20 cast members stay visible through the beach group dialogue before the House 44 scene. |

## Visual comparisons

- [Before and after at the same camera positions](ground-comparison.webp)
- [All ten chapters](chapter-surfaces.webp)
- [Mobile portrait dialogue and play controls](mobile.webp)
- [Emma, Josh, Ralph and the reunion](cast.webp)

## Implementation

- `scenery.js` draws cached floor textures over the existing scene plates and distinguishes carpet, timber, road, driveway, paving, grass and sand.
- `visuals.js` aligns ramps, feet, platform markers and supports to the authored collision surfaces. `terrain.js` renders the bank edges and fall feedback. `game.js` limits hazards at the edge and lets Ralph hop crossings.
- `index.template.html` keeps the dialogue dock compact. `actor-actions.js` draws Emma’s updated action cels.
- `tests/milestone45_grounding.py` covers all section materials, moving-platform contact, hazards and Ralph at crossings, and desktop canvas stability.

## Browser results

Chromium 156 passed all 45 regression tests. Full routes reached the ending on desktop and emulated iPhone-sized portrait and landscape screens. The portrait route advanced 155 dialogue pages and found all ten secrets. The landscape route recovered from three deliberate falls. All routes completed 44 chapter objectives. The suite also checked first-interaction music and sound, simultaneous touch input, long holds and cancellations, checkpoint retries, Continue, and the complete King and reunion sequences.

The dialogue strip measured 58 CSS pixels with zero canvas overlap at 320 × 568, 390 × 420 and 568 × 268. Advancing or skipping dialogue kept the canvas position stable across the tested embeds and desktop.

| Headless Chromium studio scene | Auto FPS | 30 FPS mode | 95th percentile frame interval, Auto / 30 FPS |
| --- | --- | --- | --- |
| Desktop, 1280 × 800 | 59.74 | 30.00 | 17.20 ms / 33.93 ms |
| Emulated portrait, 390 × 844 | 59.74 | 30.00 | 17.87 ms / 38.32 ms |

Each mode was sampled for 3.8 seconds after warmup. The baseline reached 59.74 FPS on desktop and 59.73 FPS on portrait in Auto. These short Chromium samples measure the live renderer with audio muted. The regression suite verified audio separately.

## Physical iPhone check

The release build served on port 3000 and passed desktop, portrait and landscape Chromium smoke checks with no page errors. The environment lists an owner-only HTTPS preview. The outbound proxy rejected the connection used to check the hosted URL, so opening it in a signed-in Safari tab still needs an owner check.

Open the private port 3000 preview while signed into the ChatGPT account that owns the environment. Play the opening with sound enabled, page through dialogue in portrait, hold a direction and jump together, deliberately miss a crossing, then continue to the ending. A timed first playthrough will check the 8–12 minute target. The automated routes measure simulation time.
