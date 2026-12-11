# Milestone 2.6 — Playtest corrections and artwork handoff status

The private development branch starts from Milestone 2.5 commit `d63680a`. The definitive handoff attachment exceeds the 32 MiB transfer limit. Its documentation, manifest and artwork are pending transfer. The current build uses the approved artwork already in the repository, including the 20 character portraits and Milestone 2.5 expression assets.

## Playtest corrections

- Audio unlock is attempted synchronously on trusted mouse, touch and keyboard interactions, including native button activation. The opening line waits for a suspended audio context before playing its cue, and abandons the cue if the player has already advanced. Both Test sound buttons remain available.
- Dialogue has a fixed size and scrolls internally if a line exceeds its text area. Mobile keeps the canvas in the same position when switching between dialogue and gameplay. Checkpoint notices sit near the bottom of the scene and are hidden during dialogue. Existing touch input and gesture recovery remain in place.
- The skippable House 44 opening stages the morning, Grandma at the ironing, Sandie’s arrival and the strawberry theft. It cuts outdoors for the gull’s landing and flight, then displays the title. It uses the existing house and street paintings, game sprites and sound effects. The new comic art remains pending.
- Indoor gameplay uses feather clues. Outdoor chapter exits use route markers instead of freestanding doors. Supporting NPCs turn toward the current speaker or Jake while retaining their existing grounded poses. Jake uses his established idle and running frames. Katie carries books in Dave’s chapter and mentions marking her page. Emma has Coke in the opening and credits.
- The 4.5-second credit timing, default disabled screen shake, saves, checkpoints and existing chapter mechanics carry forward.

[Chapter screenshots, current expressions and opening preview](qa/milestone26/GALLERY.md)

## Remaining artwork and gameplay

The new full-size expressions, standing and action sprites, final crowned and red-caped Seagull King, comic panels, enemies, platform and vehicle sheets, and extended backgrounds require the definitive package. The existing collision map and boss art remain in use. Some chapters still have visible transitions between the detailed backgrounds and their extensions. The outdoor exit markers identify the existing routes. A staged coast transition, three combat phases, health with invulnerability and checkpoint recovery, unique chapter mechanics and the 18–25 minute story remain on the [Milestone 3 plan](MILESTONE_3_PLAN.md).

## Verification and private preview

Use the owner-only port 3000 preview in the ChatGPT conversation. Choose **New game** for the opening and use **Next** or **Skip**. Cloud can verify the listening service locally. Its outbound proxy rejects a connection to the hosted preview, so standalone authentication is unverified. The embedded preview in the signed-in conversation was the route that worked in the earlier iPhone playtest.

| Verification | Result |
|---|---|
| Regression suite | All 22 cases passed on Chromium 156.0.8078.79. |
| First interaction | Post-mix output on the first mouse click, emulated phone tap and keyboard start without using Test sound. A separate test disabled music and simulated click-only audio activation. The probe measured audio output from the opening effect. |
| Desktop and emulated mobile | Stable dialogue and canvas geometry through every opening line on desktop, two portrait sizes and landscape. Checkpoints, save and continue, touch controls and credits passed. The release served HTTP 200 with zero page, console or request errors at desktop, portrait and landscape sizes. |
| Full route | All ten chapters and the ending in 153.5 simulated seconds each on desktop and emulated portrait with dialogue skipped. This is a regression route. The 18–25 minute normal playthrough remains a Milestone 3 target. |
| Frame cadence | Headless emulated landscape measured 59.5 FPS in Auto and 30.0 FPS fixed, with p95 frame times of 17.6 and 34.0 milliseconds respectively. |
| Art and choreography | Reviewed all ten chapter captures and the opening at game scale. Render checks confirm Jake changes from idle to run, existing NPC frames stay grounded while turning, Katie carries books, and indoor gameplay uses no gull sprite. |

Physical iPhone Safari and WebKit remain unverified in this build. [Measurements](qa/milestone26/MEASUREMENTS.json)
