# Jake the Dog: Operation Strawberry
## Version 1.0 — Definitive Edition

The Definitive Edition is a separate private build from the original Version 1.0. The playable source is commit `2163ca15aee9429f06a622abfa83e03b80165abf` on `codex/definitive-1-0`. Its technical release tag is `v1.0.1`. Original Version 1.0 is still available at `72f229221e73d75d289aa30e7e0e969444e3fa2f`.

[Private development branch](https://github.com/AdrianKudz/operation-strawberry/tree/codex/definitive-1-0) · [Draft PR #2](https://github.com/AdrianKudz/operation-strawberry/pull/2) · [Private release](https://github.com/AdrianKudz/operation-strawberry/releases/tag/v1.0.1) · [Private port 3000 preview](https://766b395fbd808191a3bd04320dbee973--3000--preview.chatgpt.site/)

### Play and inspect

Open the private preview while signed into the ChatGPT account that owns the Cloud environment. For an offline desktop copy, extract the Complete ZIP and open the standalone HTML in a desktop browser. The Web ZIP contains a static website for authorized private hosting. The Source ZIP contains the runtime artwork, audio, tests, build scripts and three pixel-art authoring scripts. Open the two gallery HTML pages in a desktop browser to browse the evidence offline. Use the Guide for controls, save transfer and private Wi-Fi play.

[Offline gallery](Operation_Strawberry_V1.0_Definitive_Gallery.html) · [Before-and-after comparison](Operation_Strawberry_V1.0_Definitive_Comparison.html) · [Player guide](Operation_Strawberry_V1.0_Definitive_Guide.txt) · [SHA-256 checksums](SHA256SUMS.txt)

### Art and animation shipped

- Jake has 48 authored cels on a 224×168 canvas, including eight-frame walk, run and strawberry-carry cycles. Expressions and pose changes cover listening, sniffing, bark anticipation and recoil, jump ascent and descent, compression, skidding and injury. The rebuilt silhouette uses dark eyes, cream curls, tan ears and a grounded body mass.
- Ralph has 21 authored cels at 208×194, with separate distance-driven walking and running, play barks, sniffing and sitting. Companion and goal sequences remain in the park.
- The 18 humans have native 256×256 standing and blink cels with character-specific hair, faces, fabric and accessories. The package includes 68 human cels plus a 128×140 rider. Eight signature action families compose on native canvases, including Emma’s Coke, Paul’s tape measure, Katie’s book, Brendan’s headphones and Bob’s binoculars. The common foot anchor and established scale differences remain. The original approved full-size expression portraits are used in dialogue.
- The King has nine red-caped, crowned cels. His source idle is 347×366 and his glide is 527×251, including a new downstroke with the strawberry aligned to his beak. Three scout poses were also redrawn. The three encounter phases remain. In phase two a visible wind-up precedes a grounded gust, and Zoomies holds the line. The gust itself deals no damage. Sandie’s warning sits below the active arena during the fight.
- Retained the approved illustrated plates across 18 sections and built higher-density material layers over them. Added source-aligned window and stage projections, dust motes, grass and sand pawprints, richer ramp and support trim and material-specific gates. Redrew the keys and baked treat. Football rotation now retains the native image detail in 80×80 cels. Existing doors, ramps, props and routes still share their previous collision geometry.
- The title opens on Jake playing with his strawberry. Ten new pixel icons refresh the HUD and touch controls. The interface respects the device’s reduced-motion choice by default. For the measured 320px portrait view, touch targets are at least 46×55 CSS pixels, and the 58 CSS px dialogue panel sits outside the playfield. At 956×440 the title uses a 745×419 CSS px canvas. Saves keep the existing format and can be moved with Save backup.

### Chapter coverage

| Chapter | Verified content and Definitive Edition changes |
| --- | --- |
| 1. Escape from House 44 | Opened the theft cinematic and verified Grandma, Sandie, Emma and Paul at their anchors. New dog and cast art, bright window treatment, new keys, the vacuum chase, garden crossing and Transit journey. |
| 2. Home Sweet Chaos | Verified the lounge, props, fan route, patio escape and driveway. Native Adrian and Sandie, projected patio light, carpet grain and original Lexus scene. |
| 3. Wheelie Bad Decisions | Verified the motorcycle route and features. Native Josh rider, clearer ramps, traction marks and gate materials. |
| 4. Bark to the Beat | Verified the studio and recording booth. Native musician and headphones, warmer stage-style light, preserved samples and remix. |
| 5. Dave’s Brick Kingdom | Verified the workbench puzzle and transformable bridge. Native Dave, clearer workshop grain and support details. |
| 6. Dev’s Cheat Day | Verified the gym and treadmill. Native Dev, paired gym-window and equipment highlights, sweets scene preserved. |
| 7. Dancing with Jake | Verified the rhythm routine, rig and exit. Native George and Amaya, new stage light layers and preserved audio callback. |
| 8. Who Let the Dog In? | Verified the under-bed and bedroom interactions. Native Mali and Adrian’s mum with distinct standing and retreat poses, window beam and fabric grain. |
| 9. Walkies & Play Up Pompey | Verified park exploration, football objective and farewell. Separate Ralph walk and run cels, Franklin’s kick, pitch pawprints and sharper rotating football. |
| 10. Bob’s Lost Kingdom & The Seagull King | Verified storage, promenade, reveal, all three boss phases, recovery, group reunion and credits. Native Bob and gulls, new phase-two gust and coast audio, plus clear warning placement. |

### Render measurements

Logical gameplay stays at **480×270 at 60 simulation updates per second**. Canvas sizing uses integer tiers, device pixel ratio, viewport and render budget. 30 FPS constrains the backing to a 960×540 maximum. Resolution changes take effect between frames. The physical image samples stay distinct at 4×, including for a mirrored cel. Artist-authored source cels and sprite anchors account for visible quality beyond the backing resolution.

| Measured viewport | Device DPR | Version 1.0 Auto backing | Definitive Auto backing | Definitive 30 FPS backing | Definitive canvas in CSS px |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1920×1080 desktop | 1 | 1278×719 | 1920×1080 | 960×540 | 1726×971 |
| 440×956 portrait emulation | 3 | 1290×726 | 1440×810 | 960×540 | 430×242 |

The desktop canvas backs 1.11 pixels per CSS pixel at the measured width. The portrait canvas backs 3.35 pixels per CSS pixel, capped at 1440×810 in that viewport. Jake’s standing source grew from 42×30 to 224×168. His visible desktop footprint grew from about 134×88 backing pixels to 211×144. Ralph’s running source grew from 128×128 to 208×194. His visible desktop footprint grew from about 80×84 to 145×121. Typical standing human sources grew from 128×128 to 256×256, with the new opaque character bounds spanning 58–116 by 74–200 pixels depending on the person. The galleries include the actual frames and nearest-neighbour crops.

Headless Chromium 156.0.8078.79 sampled the opening, studio, boss and reunion at source commit `3e810e8`. The release changes only the final fight warning’s vertical position from this measured snapshot.

| Measured scenes | v1.0 Auto FPS | Definitive Auto FPS | Definitive forced 30 FPS |
| --- | ---: | ---: | ---: |
| Desktop opening, studio, boss, reunion | 51.9 / 56.0 / 59.6 / 60.0 | 49.2 / 58.1 / 56.4 / 56.0 | 30.0 / 30.3 / 30.0 / 29.1 |
| Portrait opening, studio, boss, reunion | 59.1 / 54.6 / 60.1 / 59.6 | 58.6 / 58.2 / 57.8 / 59.5 | 30.0 / 30.0 / 29.5 / 29.5 |

The desktop opening sample had occasional long frames. Median Auto intervals across the measured scenes were about 16.5–17 ms. These are short cloud measurements, and the observed Auto averages vary by scene. The running 30 FPS test also measures the lower surface during play.

| Load and allocation proxy | Version 1.0 | Definitive |
| --- | ---: | ---: |
| Single cold local desktop navigation, then remaining full art decode | 2.04 s + 0.96 s | 2.78 s + 1.31 s |
| Single cold local portrait navigation, then remaining full art decode | 1.19 s + 0.38 s | 1.34 s + 0.46 s |
| All directly embedded images counted | 290 | 411 |
| Estimated RGBA allocation if all embedded images are decoded simultaneously | 52.00 MiB | 81.96 MiB |
| Raw desktop backing for a single RGBA surface | 3.51 MiB | 7.91 MiB, or 1.98 MiB at 30 FPS |

The decoded-image and surface figures describe estimated allocation, and exclude compositing buffers, GPU residency and browser process overhead. JavaScript heap reported about 2.51 MiB on the Definitive desktop sample and 19.15 MiB on the emulated portrait sample at the sample point. The human action cache is capped at 32 cels. Cloud measurements vary with browser caching and shared workload.

#### Actual reunion sprite samples

Measurements derive from transparent source bounds and the game’s draw coordinates at the same 1920×1080 desktop viewport. Jake is carrying the strawberry in this scene. The galleries also include motions and larger crops for inspection.

| Character | Source px before → after | Opaque source px before → after | On-screen CSS px before → after |
| --- | ---: | ---: | ---: |
| Grandma | 128×128 → 256×256 | 42×82 → 84×164 | 58.1×113.4 → 78.2×152.6 |
| Paul | 128×128 → 256×256 | 41×94 → 82×188 | 57.3×131.4 → 77.5×177.6 |
| Brendan | 128×128 → 256×256 | 41×94 → 82×188 | 55.1×126.3 → 74.6×171.0 |
| Dev | 128×128 → 256×256 | 58×100 → 116×200 | 83.8×144.5 → 113.6×195.9 |
| George | 128×128 → 256×256 | 34×87 → 68×174 | 46.2×118.9 → 62.6×160.1 |
| Dave | 128×128 → 256×256 | 37×84 → 74×168 | 49.7×112.9 → 67.3×152.8 |
| Emma | 128×128 → 256×256 | 45×91 → 90×182 | 62.9×127.2 → 85.0×171.9 |
| Josh | 128×128 → 256×256 | 43×96 → 86×192 | 60.1×134.2 → 81.2×181.4 |
| Adrian | 128×128 → 256×256 | 42×94 → 84×188 | 58.7×131.4 → 79.3×177.6 |
| Mum | 128×128 → 256×256 | 40×89 → 80×178 | 55.9×124.4 → 75.6×168.1 |
| Bob | 128×128 → 256×256 | 47×92 → 94×184 | 75.3×147.3 → 101.7×199.0 |
| Katie | 128×128 → 256×256 | 44×89 → 88×178 | 69.8×141.1 → 94.3×190.6 |
| Adam | 128×128 → 256×256 | 53×98 → 106×196 | 86.5×160.0 → 117.3×216.8 |
| Franklin | 128×128 → 256×256 | 31×64 → 62×128 | 51.8×107.0 → 69.9×144.3 |
| Sandie | 128×128 → 256×256 | 43×86 → 86×172 | 74.6×149.8 → 100.9×201.7 |
| Amaya | 128×128 → 256×256 | 29×37 → 58×74 | 46.4×59.2 → 62.7×80.0 |
| Louisa | 128×128 → 256×256 | 39×87 → 78×174 | 65.8×146.8 → 88.7×198.0 |
| Mali | 128×128 → 256×256 | 47×87 → 94×174 | 80.0×148.1 → 108.3×200.4 |
| Jake | 41×27 → 224×168 | 41×27 → 208×149 | 138.0×91.0 → 187.0×133.9 |
| Ralph | 128×128 → 208×194 | 41×41 → 173×159 | 90.6×90.6 → 124.1×114.2 |

### Verification results

- **Chromium regression suite** — 66 of 66 passed in 479.169 seconds, comprising the existing 58 regressions and eight added cases. The final boss-warning placement also passed a targeted browser check at 1920×1080 desktop and 440×956 DPR 3 portrait. The warning drew at logical y=256, below the floor at y=226, with zero browser errors. The first nine tests also ran against a fresh extraction of the exact source commit.
- **Trusted keyboard routes** — Both runs completed all ten chapters, 44 required objectives, 151 advanced dialogue pages, the ending and credits. The zero-secret route sent 752 trusted keydowns and took 224.23 simulated active seconds. The ten-secret route sent 769 and took 222.50 simulated active seconds. The routes use a stepped clock and deliberately omit human reading and decision time.
- **Input and layouts** — All 14 viewport cases passed. They covered portrait widths 320, 375, 390, 430 and 440, all five corresponding landscape sizes, both tablet orientations and 1366×768 and 1920×1080 desktop. The automated touch tests exercised four simultaneous touches, release and cancellation, rotation with active input, simulated safe areas, and return to a clear control state. The separate Chromium latency sample found a median of 4.7 ms and 43.6 ms at the 95th percentile over 18 native-key samples.
- **Saves and recovery** — v1.0 save import, fresh start, manual backup/restore, Continue, restart, checkpoint recovery, three-heart fall and retry behavior, ending persistence and corrupt or unavailable storage were tested. The finale regressions cover the boss interruption and once-only reveal, strawberry and departure.
- **Audio** — Chromium unlocked on the first valid click, key or touch. Post-mix tests recorded nonzero output for the ten chapter tracks, boss score, chapter effects, unmute and visibility resume. The exact standalone and nested Web ZIP entry also passed gesture, audio and Continue checks in Chromium.
- **Offline and archive checks** — Firefox ESR 153.8 opened the exact standalone through `file://` with browser-level offline emulation. All runtime art decoded, real keyboard input moved Jake, and Continue survived reload. The run sent zero external requests and recorded zero uncaught JavaScript errors. Its headless audio context remained suspended, so Firefox sound was not verified. WebKit’s executable was unavailable. The clean Source ZIP rebuilt byte-identical HTML and all five website files. The exact Chromium Web ZIP check served the extracted files from a subfolder with external requests blocked.
- **Preview** — The configured owner-only HTTP preview is on port 3000. The exact packaged Web index returned HTTP 200 with matching SHA-256 on loopback and the Cloud interface. This environment’s outbound proxy rejected the hosted preview tunnel, so the owner’s external login flow was not verified. The desktop HTML in the private release provides the verified no-install alternative.

### Remaining limitations

- Physical iPhone Safari, its external preview sign-in flow, on-device memory and human first-playthrough duration remain unverified. Desktop Firefox verified offline play and Continue. See the verification results for its audio limitation and WebKit availability.
- The game uses the approved illustrated environment plates with new lighting, material and foreground layers. Background-raster detail is bounded by the existing source artwork. Dedicated full-body scratching, shake-off and extended multi-frame toy-play sequences remain absent. Some supporting characters have bespoke contextual actions and stationary cels in place of full locomotion sets. Dialogue portrait art remains the existing approved set.
- Investigating every optional interaction or seeking all secrets takes a person longer than the automated routes. Route timings measure controlled inputs and stepped game time, and offer no estimate of where a first-time family player will finish.
