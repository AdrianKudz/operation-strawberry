# Targeted sprite and ending review

Baseline verified against Draft PR #1 at `b6b40be`. The before-and-after views were captured in Chromium from the running Canvas at the same gameplay scale.

| Playtest report | What the current build showed | Change |
|---|---|---|
| Josh looks weaker than the cast | His standing sprite already used the approved black hoodie and matched the style. The race still used the older helmeted figure, which was hard to read over the Yamaha. | Draws an original seated Josh cel with the same dark hoodie and riding gear. The rider holds the grip and follows the existing rear-wheel pivot. The standing portrait and full-body cel still use the approved art. |
| Ralph looks weaker than the cast | The park still used the dimmer legacy idle and run sprites. | Uses the supplied detailed Cockapoo idle, walk, run and bark cels, aligned at the paw baseline. The new Ralph also appears in the beach reunion. |
| The King repeats his reveal or flight | The approach reset on each of the four dialogue changes. The encounter itself already entered once after completion, and the post-credit guest was a separate ordinary gull. The defeated King disappeared without a clear departure. | The approach uses one scene clock through the dialogue. The King settles in place, then makes one departure after the strawberry catch later in the story. Reloading after the catch does not replay it. The battle can still repeat an attack when Jake misses an opening. |
| The reunion only shows one person at a time | Jake, Sandie and Amaya were present while a single speaker occupied the guest slot. Paul disappeared from that slot when the next line started. | The full cast of 20 shares a staggered beach tableau and stays on screen while the portrait changes. The existing separate House 44 invoice and ironing scene still closes the adventure. |

The cast review used the chapter and reunion views. Josh’s standing art and the approved supporting character art read consistently beside the new assets.

[Josh and Ralph before and after](sprite-comparison.webp) · [Desktop reunion](reunion-desktop.webp) · [Portrait reunion](reunion-portrait.webp)

## Files changed

- `visuals.js` draws the seated rider, detailed Ralph cels, group tableau and single King approach and departure. `game.js` tracks elapsed dialogue-scene time independently of individual lines.
- `assets/definitive/def_josh_rider.png` is the new seated drawing. `assets/definitive/def_ralph_{idle,walk,run,bark}.png` are approved handoff cels. `assets/approved_cast/runtime.json` and `assets/definitive/sources.json` register Ralph’s art. `build.py` excludes the superseded runtime copies from the release.
- `tests/milestone45_ending.py` checks continuous reveal across lines and resize, the single departure and save/continue, the persistent cast, and sprite selection.

## Verification

Chromium 156 passed all 12 selected regressions. Desktop and portrait routes cleared the ten chapters in 223.77 simulated active seconds with dialogue skipped. The portrait all-secrets route advanced 155 dialogue pages, and the landscape route recovered from three intentional falls. The port 3000 release returned HTTP 200 on desktop and portrait, decoded both updated sprites, and passed the opening, touch-controls and pause smoke checks. The Cloud egress proxy refused an independent request to the hosted URL. Its owner sign-in still needs checking from the phone.

## Physical iPhone check

From the signed-in ChatGPT conversation, check Josh’s wheelie and Ralph’s park animation at normal speed. Advance the King reveal quickly, collect the strawberry, and look for a single departure. In the beach reunion, rotate once and confirm the group and dialogue remain readable. Standalone Safari sign-in and human playthrough timing remain open. The earlier 8–12 minute target still applies.
