# QA and release sign-off

The [Milestone 4.5 report](MILESTONE_4_5.md) records the latest release-candidate evidence and the physical iPhone checklist. The matrix below preserves the earlier acceptance baseline.

Use PASS / FAIL / NOT RUN. A test in mobile emulation is not real iPhone verification. Do not update to PASS without evidence.

| Test | Current evidence | Release action |
|---|---|---|
| Full game script syntax / build | PASS | Repeat after every change |
| Ten chapters, no-teleport accelerated traversal | PASS Chromium; 153s active, no dialogue | Repeat after each mechanic change, include no-assist path |
| Desktop keyboard move/jump/pause | PASS Chromium | Real PC and Firefox/WebKit |
| Simulated hold direction + jump, portrait, landscape, small mobile | PASS Chromium | Real iPhone Safari; include rotation, background, touchcancel |
| Audio context starts after tap | PASS Chromium | Confirm track playback and volume changes on real Safari; interruption/resume |
| Rendering all chapter scenes / credits | PASS Chromium after new art and expressions | Screenshot after every visual change |
| Every secret independently and 10-secret reward | NOT RUN comprehensive | Test discovery, save, retry, end tally |
| Damage 0 and high, actual conditional lines/discount | NOT RUN comprehensive | Verify every prop and repeated interaction cannot double count |
| Race finish and optional win | NOT RUN comprehensive | Add test for losing gracefully and winning reward |
| Dance wrong action, perfect completion, checkpoint | NOT RUN comprehensive | No softlock, correct animation, repeat cue |
| Football ball stuck / respawn | NOT RUN comprehensive | Push, bark, goal, edge cases |
| Boss phase logic, telegraphs and recovery | Route PASS only | Test each phase, hits and fails separately |
| Save, resume, restart and checkpoint | Partial prior tests | Test reload at each level, corrupted saves, localStorage denied |
| Frame pacing 60/30 FPS | NOT RUN physical hardware | Measure median/p95 frame time; compare progress at 30/60/120 Hz; no speed changes |
| WebKit/Firefox | NOT RUN | Browser test suite and visual review |
| Real iPhone 16 Pro Max / smaller phone | NOT RUN | User tests through actual Safari URL |
| Real PC / gamepad hardware / vibration | NOT RUN hardware | PC smoke test; controller optional |
| PWA install, updates, offline/access policy | Staging only | Test real HTTPS, install, cache update; disable offline for restricted share unless approved |
| Normal 8–12 min playthrough | M3 OWNER RUN COMPLETE; M4 PENDING | About eight minutes on iPhone in M3. Time M4 with dialogue and optional routes. |
| User art and narrative approval | Concept approved | User reviews final rendered game and likenesses |
| Privacy scan | Staging allowlist | Ensure dist only, no source/raw photographs, no actual addresses/plates, restricted access |

Record test command, version, browser, OS, viewport, actual hardware or emulated, pass/fail and artifact path. Preserve regressions as automated tests. Use a clean baseline and do not overwrite previous reports with claims about unrun tests.
