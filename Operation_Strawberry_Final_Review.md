# Jake the Dog: Operation Strawberry 1.0

Final source revision `72f229221e73d75d289aa30e7e0e969444e3fa2f`. The release uses the existing private development branch and Draft PR #1. The last Milestone 4.8 build remains recoverable at `421477e`.

## Play and keep the game

Keep the complete ZIP and a copy of the standalone HTML. Open the HTML with a desktop browser to play offline. The website ZIP contains the static site for future private hosting. The source ZIP contains the artwork, original audio, tests and build instructions. The text guide explains Windows, Mac, iPhone, trusted network play and save backup.

## Changes by chapter

| Chapter | Version 1.0 work |
| --- | --- |
| 1 · House 44 | The theft uses subtle comic camera moves. The hall basket rustles as the keys emerge, and Jake gets a contextual hint if he stays at a blocked passage. Paul’s toolbox and Transit sequence remain physically staged. |
| 2 · Flat and driveway | The feather can be collected on contact. Jake reacts to the trail, with the Lexus and gull kept outdoors. Property costs still come from physical contact and appear on the invoice. |
| 3 · Josh | The approved rider keeps contact with the rear axle in a wheelie. Josh’s grip and lean follow the chassis, and wheel and landing details read at the game’s scale. |
| 4 · Brendan | The studio’s music layers use the original synthesized bark and squeak. Brendan’s headphones and cue lines now match the recording sequence, and the mix carries into later scenes. |
| 5 · Dave | All supports inside the wide trench now depend on the deployed bridge. The collected pieces and the final working path remain visible to the player. |
| 6 · Dev | Dev holds visible hand weights in his action pose. The sweets flight continues across dialogue advances, and the treadmill and foam challenges keep their existing windows. |
| 7 · George | Moving stage light accents and the studio’s musical samples carry into the routine. The feather is collected on its actual stage case. |
| 8 · Mali | The walk to the landing triggers the farewell. The under-bed sock and the laundry feather retain separate hiding places and discovery feedback. |
| 9 · Football park | Ralph faces his actual movement. The football rolls, can be nudged in either direction and responds to loft and the crossbar. A new pixel-art squirrel uses grounded motion cels. The Australia farewell plays once. |
| 10 · Bob and the coast | Bob lifts the binoculars through native sprite poses. The lens view shows the King’s nest on the headland. Surf highlights, clearer attack warnings and the single saved approach preserve the coastal finale. |
| Epilogue | The full beach cast remains staged as speakers change. Listener reactions and surf movement frame the reunion. Jake carries his recovered toy. The itemised invoice, full discount, ironing callback, credits speed and animated gull gag remain in the ending. |

New native Jake frames cover standing, breathing, blinking, alertness, walking and skidding. Current portrait identities and the original seated rider stay in use. Guarded New game and replay protect progress. Completed games reopen on the results screen, and the title menu can export and restore a portable JSON backup.

## Screenshots and short recording

[Before the final pass](evidence/before.webp) · [All 18 updated gameplay sections](evidence/chapters.webp) · [Opening and finale](evidence/opening-and-ending.webp) · [20-character review](evidence/cast.webp) · [Portrait play](evidence/iphone-16-pro-max-emulation.png) · [320 px save confirmation](evidence/narrow-save-dialog.png) · [Short keyboard play recording](evidence/keyboard-play.webp)

![Gameplay across the ten chapters](evidence/chapters.webp)

The short WebP recording uses trusted browser keyboard input and the game’s fixed-step clock. Mobile captures are browser emulation.

## Verification

- Chromium 156.0.8078.79 passed 58 of 58 regressions in 213.691 seconds. Full routes reached the ending on desktop and emulated portrait and landscape. Coverage includes three intentional falls and recovery, all three hearts, legacy saves, reloads during the key and King sequences, replay, score transport, the invoice, credits and the post-credit gag.
- Independent Chromium keyboard runs used 747 and 764 trusted key presses. Both cleared all ten chapters and 44 objectives, advanced 151 dialogue pages and entered the credits. One finished with zero secrets and the other found all ten. The simulation clock advanced in fixed steps. The route did not teleport Jake or change gate state.
- Fourteen viewport cases passed, covering 320, 375, 390, 430 and 440 px phone widths and their landscape counterparts, two tablet orientations and 1366 × 768 and 1920 × 1080 desktop. The checks included emulated safe areas, browser toolbar-sized resizing, holding direction alongside Jump, Bark and Zoomies, cancellation and rotation.
- Firefox ESR opened the exact standalone HTML over `file://` in browser offline mode with zero external requests. Artwork decoded, keyboard movement worked and Continue worked after reload. Firefox’s headless audio context stayed suspended during this sample. Chromium started audio on the first accepted input and produced measurable output for all ten chapter tracks, the boss, the ending and game effects.
- The extracted website ran at a nested URL. Manifest and icons used relative paths and the packaged site kept service-worker caching off. A clean Source ZIP extraction rebuilt byte-identical standalone HTML and website files. The archives were checked before delivery.

## Render timing

Short isolated Chromium samples in the 1366 × 768 desktop and 440 × 956 portrait viewports. Values show measured FPS and 95th-percentile interval between rendered frames.

| Scene | Desktop Auto | Desktop 30 mode | Portrait Auto | Portrait 30 mode |
| --- | --- | --- | --- | --- |
| Opening | 59.6 FPS (18.7 ms) | 30.0 FPS (33.8 ms) | 57.3 FPS (35.0 ms) | 30.0 FPS (39.3 ms) |
| Studio | 60.0 FPS (18.5 ms) | 30.0 FPS (34.5 ms) | 59.1 FPS (18.1 ms) | 30.0 FPS (38.4 ms) |
| Boss | 56.3 FPS (35.2 ms) | 30.0 FPS (35.0 ms) | 56.4 FPS (17.9 ms) | 30.0 FPS (35.7 ms) |
| Reunion | 57.4 FPS (19.0 ms) | 29.9 FPS (50.4 ms) | 57.3 FPS (32.2 ms) | 30.0 FPS (34.3 ms) |

The final landscape regression measured 58.6 FPS in Auto and 30.0 FPS in 30 mode, with p95 intervals of 17.3 and 33.8 ms. An earlier busy-executor sample measured 48.6 FPS in Auto and 29.8 FPS in 30 mode, with p95 intervals of 52.3 and 55.4 ms. Actual phone cadence is a separate check.

## File integrity

| Download | Bytes | SHA-256 |
| --- | ---: | --- |
| `Operation_Strawberry_V1.0.html` | 14,864,496 | `749b0b385a538524e5020a2008502cf0018c306e0eb303d0e3d058722fcedf9c` |
| `Operation_Strawberry_V1.0_Web.zip` | 11,295,985 | `b826ea365ee736fe746f4d759bbd97ca8160f300c8df8e444dad0687e344ba9d` |
| `Operation_Strawberry_V1.0_Source.zip` | 13,882,633 | `fae93fc97d38fbd2a3bcfdbc538931cc323206b4a8e041d0207ee8589071dc00` |
| `Operation_Strawberry_README.txt` | 5,176 | `8532db4f2f912de8a71894e1da8efdae2e90118a994ccbb0d4da032067bddeca` |

The separately downloadable `SHA256SUMS.txt` records the review and complete-archive checksums. The complete archive includes checksums for the files inside it.

## Remaining physical checks

- Test the owner’s iPhone 16 Pro Max in Safari with portrait and landscape, a held direction plus Jump, first-tap audio, background and resume, and a full ending. The Cloud executor cannot verify the owner’s standalone Safari sign-in.
- Time a normal human playthrough with reading and optional interactions against the 8–12 minute target. The accelerated run times are simulation measurements.
- WebKit automation was unavailable. Firefox audio with real hardware, physical controller input and the trusted local-network route on the owner’s network still need device checks.

[Private source revision](https://github.com/AdrianKudz/operation-strawberry/commit/72f229221e73d75d289aa30e7e0e969444e3fa2f) · [Draft PR #1](https://github.com/AdrianKudz/operation-strawberry/pull/1)
