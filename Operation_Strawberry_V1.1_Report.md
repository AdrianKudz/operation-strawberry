# Jake the Dog: Operation Strawberry
## Version 1.1 — Family & Trophies Update

The release is built from source `817f0bb33245e905afd263536749873aa82cab22`, on `codex/family-trophies-1-1`, based on the verified Definitive Edition commit `2163ca15aee9429f06a622abfa83e03b80165abf`. The technical release tag is `v1.1.0`.

[Private release](https://github.com/AdrianKudz/operation-strawberry/releases/tag/v1.1.0) · [Development branch](https://github.com/AdrianKudz/operation-strawberry/tree/codex/family-trophies-1-1) · [Draft PR #3](https://github.com/AdrianKudz/operation-strawberry/pull/3) · [Definitive Edition](https://github.com/AdrianKudz/operation-strawberry/releases/tag/v1.0.1)

Open the private Cloud preview while signed into its owner account. For a desktop copy, download and open the standalone HTML in a browser. The website ZIP contains five static files for authenticated hosting. The Source ZIP includes the runtime artwork, original audio and reproducible build scripts. The Complete ZIP includes these files alongside the launcher, guide, gallery and checksums.

[Private preview](https://766b395fbd808191a3bd04320dbee973--3000--preview.chatgpt.site/) · [Player guide](Operation_Strawberry_V1.1_Guide.txt) · [Offline gallery](Operation_Strawberry_V1.1_Gallery.html)

### Ian and his family

Ian is the 21st character. Six individual 218×252 illustrated portraits use the far-left reference for his silver hair, rectangular glasses, smile and facial structure. He wears the navy striped polo from the brief. His body and his contextual action cels are hand-authored at 256×256. Gameplay uses a consistent foot anchor, a taller silhouette and a set of grounded step poses. The cast also gains Ian’s stationary breathing and blink cels, reaction and speaking cels, and hand-held instructions, controller and brick poses. The photograph and its metadata are outside the repository and all archives.

Dave and Ian’s Brick Kingdom retains the lift, toy trolley, three distinct pieces, platform route, bridge and garden camera. Ian joins Dave at the workbench, reacts to the pieces and physically helps place the bricks. The build settles before the bridge trophy records. The optional jokes start with a bark near Ian and record a distinct joke when the punchline is displayed. Four jokes are playable, and three different punchlines earn the trophy. Katie remains with George in the theatre and retains her reading animation. Ian stands with their family in the beach tableau, speaks to George and appears once in the credits. The invoice, ironing scene and post-credit gull retain their staged callbacks.

The gallery includes matched workshop screenshots, native sprite crops, the six portraits, motion captures, the theatre scene and the full 21-character reunion.

### Trophy Cabinet and persistence

The 25 original badges use 96×96 source artwork and distinct Bronze, Silver, Gold and Platinum silhouettes. The cabinet opens from the title screen, Pause and results. Players can filter by All, Earned or Locked, examine a larger illustration, see progress or an unlock date, and choose whether to reveal hidden requirements. The animated queue defers notifications during dialogue, dance cues, the boss and strawberry recovery. Each tier has an original synthesized cue on the Effects bus. The optional Platinum presentation can be replayed from the cabinet or on the title screen.

Adventure and trophy profile data use separate browser keys. New Game and Restart Chapter preserve the profile. Save backups now include it, and restoring a backup unions supported trophy evidence with the current collection. Locked trophies cannot be created by an imported unknown ID, repeated token, malformed award date or incomplete Platinum record. Older backups still load. Recognised historical equivalents and distinct secret discoveries migrate with an unknown earn date when the old data supplies no date. Historical records that lack evidence for a specific condition leave that trophy available to earn. When browser storage is blocked, the in-memory collection can still be exported.

### Trophy conditions

| # | Trophy | Tier | Earn by |
| ---: | --- | --- | --- |
| 1 | The Adventure Begins | Bronze | Complete the opening and take control of Jake. |
| 2 | Key Investigator | Bronze | Find and collect Paul’s missing van keys. |
| 3 | All Aboard | Bronze | Successfully board Paul’s Transit. |
| 4 | Two Wheels Good | Bronze | Complete Josh’s motorcycle section. |
| 5 | Barking Mad | Bronze | Record all three sounds in Brendan’s studio. |
| 6 | Meet the Master Builder | Bronze | Meet Ian and David in the workshop. |
| 7 | Brick by Brick | Bronze | Help Ian and David complete the bridge. |
| 8 | No Pain, No Treats | Bronze | Complete four treadmill jumps in Dev’s gym challenge. |
| 9 | Paws and Applause | Bronze | Complete George’s theatre performance. |
| 10 | Literally Nobody Asked | Bronze | Bark three times near Mali at the entrance to her room. |
| 11 | Sock Thief | Bronze | Discover the hidden sock under Mali’s bed. |
| 12 | Play Up Pompey | Bronze | Score a valid goal in the football section. |
| 13 | Eagle Eyes | Bronze | Locate the Seagull King through Bob’s binoculars. |
| 14 | Beach Day | Bronze | Reach the playable beach finale. |
| 15 | Financial Liability | Silver | Cause at least £500 of property damage in one adventure. |
| 16 | Model Citizen | Silver | Complete the flat section without causing additional property damage. |
| 17 | Born to Be Wild | Silver | Finish Josh’s race before Josh. |
| 18 | Dad Joke Survivor | Silver | Hear three different optional jokes from Ian. |
| 19 | Strictly Come Barking | Silver | Complete George’s dance routine without an incorrect input. |
| 20 | Man’s Best Friend | Silver | Bark near Ralph after scoring and share a greeting on the path beyond the stream. |
| 21 | Get Off My Strawberry | Gold | Defeat the Seagull King. |
| 22 | Flawless Fur | Gold | Defeat the Seagull King without taking damage during a full boss attempt. |
| 23 | A Very Good Boy | Gold | Complete the adventure and reunite with the family. |
| 24 | Super Sniffer | Gold | Discover all ten different chapter secrets across your adventures. |
| 25 | Operation Complete | Platinum | Unlock all other 24 trophies. |

### Verification

- **Chromium 156.0.8078.79**. All 66 existing regressions and 18 new Family & Trophies tests passed at `4db3f43`. The final narrow-landscape CSS adjustment at `817f0bb` passed all three targeted responsive regressions and the full 14-viewport audit. The audit included safe areas, active-input rotation, four simultaneous touches, pause settings, and desktop keyboard input.
- **Two complete trusted-input playthroughs**. The damage run used 805 trusted Chromium keydowns, completed all 44 required objectives, caused £725 of damage and earned 23/25. The careful run used 751 trusted keydowns on the same profile, completed all 44 objectives and incurred £0 of damage. It brought the cabinet to 25/25 and opened the Platinum celebration from the results screen. Both runs reached the ending and credits without JavaScript or console errors. Tested game time was 228.42 s and 223.88 s of active simulation respectively. These automated timings exclude human reading, exploration and decision time.
- **Award accuracy**. Negative tests cover early keys, opening the van without boarding, losing Josh’s race, only two recordings, bridge assembly before usable, a missed gym rep, a wrong dance cue, barks outside Mali’s area, a kick above the goal, Ralph outside greeting range, and an interrupted or damaged boss attempt. The cabinet tests exercise spoiler reveal, filters, dates, pause focus and progress. The separate trophy audio test measured nonzero output for each tier and checked zero output with Effects at zero and with mute enabled.
- **Browser delivery**. Firefox ESR 153.8.0 opened the exact standalone and the 50-entry gallery via `file://` with browser-level offline emulation. Runtime art decoded, keyboard movement worked, Continue and the earned opening trophy survived reload, and the cabinet opened. There were zero external requests and zero JavaScript errors. Chromium verified audio activation, movement, Continue and the cabinet from the standalone and the extracted static website in a nested folder.
- **Archives and preview**. The extracted Source ZIP rebuilt byte-identical desktop HTML and all five website files. The Python LAN launcher selected the Version 1.1 HTML and served the game alone on its test listener. The private port 3000 server returned the packaged Web index with an identical SHA-256 hash from both the Cloud loopback and non-loopback interfaces. The environment’s outbound proxy returned HTTP 403 for the public-side tunnel, so this check verifies the private service from inside Cloud.

### Rendering and performance

The simulation runs at 60 updates per second in a 480×270 logical world. The adaptive backing renderer and the forced 30 FPS mode carry forward from the Definitive Edition. The full-size sprites, assets and audio are packaged locally.

| Viewport and scene | Auto FPS | Auto p95 interval | Forced 30 FPS | 30 FPS p95 interval |
| --- | ---: | ---: | ---: | ---: |
| Desktop · opening | 56.9 | 18.2 ms | 28.2 | 39.3 ms |
| Desktop · studio | 53.7 | 17.1 ms | 28.7 | 35.6 ms |
| Desktop · workshop | 57.3 | 25.4 ms | 29.6 | 39.9 ms |
| Desktop · boss | 53.7 | 18.8 ms | 29.1 | 35.5 ms |
| Desktop · reunion | 59.6 | 17.0 ms | 30.0 | 34.6 ms |

Desktop backing measured 1920×1080 in Auto and 960×540 at 30 FPS (DPR 1). Initial local navigation took 2204 ms and the remaining full art decode took 557 ms in this sample. This is local Cloud browser timing.

| Viewport and scene | Auto FPS | Auto p95 interval | Forced 30 FPS | 30 FPS p95 interval |
| --- | ---: | ---: | ---: | ---: |
| Portrait · opening | 60.0 | 17.1 ms | 30.0 | 33.8 ms |
| Portrait · studio | 60.0 | 16.9 ms | 30.0 | 34.9 ms |
| Portrait · workshop | 59.5 | 17.3 ms | 30.0 | 33.8 ms |
| Portrait · boss | 60.0 | 17.0 ms | 30.0 | 33.8 ms |
| Portrait · reunion | 59.1 | 17.0 ms | 30.0 | 35.2 ms |

Portrait backing measured 1440×810 in Auto and 960×540 at 30 FPS (DPR 3). Initial local navigation took 1458 ms and the remaining full art decode took 506 ms in this sample. This is local Cloud browser timing.


Chromium 156.0.8078.79 ran short samples at 1920×1080 desktop and 440×956 portrait. The gallery captures come from the game renderer in those simulated viewports. All 475 embedded artwork assets would occupy about 90.5 MiB if fully decoded as RGBA at once. GPU and browser process memory were not measured. Frame pacing varied by scene. The desktop studio and boss samples had the lowest Auto averages at 53.7 FPS. These samples describe the Cloud environment.

### Remaining limitations

Physical iPhone Safari, its external preview sign-in, on-device memory and a human first-playthrough duration remain unverified. The viewport matrix uses Chromium emulation, including the 440×956 iPhone 16 Pro Max-sized portrait viewport and 956×440 landscape. Firefox’s headless audio remained suspended during the offline check. The native Windows PowerShell launcher was reviewed in source, and the tested LAN launcher used Python on Linux.
