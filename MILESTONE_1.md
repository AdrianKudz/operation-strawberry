# Milestone 1 — Technical foundation

The full Canvas build now serves desktop and phone. The previous compact builds are archived and the original full version is recoverable from commit `3599ca5`. The imported source rebuilt byte-for-byte to the handoff HTML. The private repository tracks the source, art, soundtrack, tests and design documents. Raw reference photographs, generated builds, test reports and gameplay screenshots are excluded from new commits.

## Implementation

- Fixed 60 Hz simulation, interpolated player and camera movement, automatic 60/30 FPS rendering and a manual 30 FPS option.
- Faster ground acceleration and braking, variable jump height, coyote time, buffered jumps, platform carry and improved wall and landing collision.
- Safe floor checkpoints, persistent chapter state and a chapter-entry restart. Retry retains collectibles, objectives and delivered dialogue. Existing V3 chapter saves are supported.
- Pointer-based multitouch, keyboard controls, controller input handling, focus and orientation resets, accessible dialogue controls and a safe-area layout.
- Audio unlock handling, independent persistent music and effects levels, mute and reduced shake. Pause freezes simulation and quiets scheduled audio.
- Existing character art, backgrounds, chapters, dialogue and score are retained. Later production changes are tracked in the approved specification and narrative staging documents.

## Verification

**PASS** — `python tests/milestone1.py` reported 9 passed in 30.7 seconds, on Linux with Chromium 156.0.8078.79.

| Check | Result |
|---|---|
| Complete route | All ten chapters and credits reached on desktop and portrait. Both independent runs took 153.18 seconds of simulated play with dialogue skipped, with matching outcomes and no teleporting or assistance. |
| Input and layout | Keyboard, concurrent touch direction and jump, touch cancellation, rotation, pause and focus reset passed. Captured and reviewed title, dialogue, play and pause at 1280×800, 320×568, 390×844, 430×932 and 844×390. Captured and reviewed gameplay in every chapter. |
| Movement and frame timing | Held and tapped jump heights, coyote time, buffered jump, wall contact, one-way and moving platforms passed. Simulated 30/60/120 Hz callbacks produced the same two seconds of simulation and position. A sustained slow cadence triggered the automatic 30 FPS mode. |
| Frame measurements | Two 2.1-second samples of the House 44 scene in headless Chromium at 844×390. Auto averaged 60.0 FPS (16.7 ms median, 16.9 ms p95). Fixed 30 averaged 30.0 FPS (33.3 ms median, 33.6 ms p95). |
| Saves and dialogue | Checkpoint retry, intro and boss dialogue suppression, browser reload, chapter restart, legacy and malformed save data, and blocked storage passed. |
| Settings and challenges | Audio unlock, persistent volume/mute/shake settings, forced 30 FPS, pause on visibility loss, all ten secrets and bonus, both invoice branches, race win and loss, dance mistakes and completion, football and all boss hits passed. |
| Build and privacy | JS syntax, Python compilation, private HTTP preview response and staging allowlist passed. The playable preview has no test hooks, and no service worker is registered during normal play. |

The older baseline browser script timed out while waiting for a boss phase. The new suite covers the boss through both the no-teleport route and independent save, phase and retry checks. Automated route time measures simulation with dialogue skipped. First-playthrough duration still needs a human test.

## Remaining work by priority

1. Play the owner-only preview in physical iPhone Safari and a desktop browser. Check jump timing, rotation, resume after interruption and frame pacing on real hardware.
2. Verify Firefox and WebKit when their browser dependencies are available. The Cloud environment blocked Playwright's browser-download domains. Physical controller hardware and Windows LAN scripts also remain unverified.
3. Continue with the approved foreground art and animation work in Milestone 2. The remaining set pieces and dialogue choreography, first-playthrough duration, and private release and installable web app verification belong to their later milestones.
