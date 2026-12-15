# Milestone 4.8 regression results

Chromium 156.0.8078.79 on the Cloud Linux executor. The full suite passed 49 of 49 tests. The nine foundation tests passed again after final barrier and Transit door alignment. The three final release-integrity, complete-route and Transit checks passed after changing the journey backdrop.

```sh
python -m unittest discover -s tests -p 'milestone*.py' -v
```

## Complete route results

| Run | Chapters | Objectives | Result |
| --- | --- | --- | --- |
| Desktop and emulated portrait, quick route | 10 each | 44 each | Ending and credits reached on both layouts. |
| Emulated portrait, full dialogue | 10 | 44 | 155 pages, all ten secrets and the ending. |
| Emulated landscape, deliberate misses | 10 | 44 | 3 falls and recovery, ending reached. |

## Port 3000 release smoke

| Viewport | HTTP and input | Auto FPS (p95 interval) | 30 FPS mode (p95 interval) |
| --- | --- | --- | --- |
| Desktop | 200, ArrowRight | 59.4 (17.9 ms) | 30.0 (34.4 ms) |
| Portrait | 200, touch hold/release | 55.4 (20.7 ms) | 30.0 (36.7 ms) |
| Landscape | 200, touch hold/release | 59.7 (17.0 ms) | 30.0 (34.0 ms) |

The smoke checks used the served release with no test hooks. Its audio context was running after New game. Each frame sample ran for 3.25 seconds after warmup in the studio with audio muted. A separate busy-executor landscape repeat measured 57.5 FPS in Auto and 27.6 FPS in 30 FPS mode, with p95 intervals of 17.5 ms and 53.4 ms. There were no JavaScript page errors in the port smoke runs. Hosted Safari sign-in, physical iPhone performance and first-playthrough pacing remain unverified.

## Per-test results

| Check | Full suite | Foundation repeat | Final focused repeat |
| --- | --- | --- | --- |
| `test_all_scenes_and_release_integrity` | PASS | PASS | PASS |
| `test_checkpoints_intro_gate_boss_and_restart` | PASS | PASS | — |
| `test_controls_dialogue_pause_and_audio_settings` | PASS | PASS | — |
| `test_full_route_without_assistance` | PASS | PASS | PASS |
| `test_legacy_and_corrupt_saves_and_unavailable_storage` | PASS | PASS | — |
| `test_measured_render_cadence` | PASS | PASS | — |
| `test_optional_secrets_challenges_and_invoice` | PASS | PASS | — |
| `test_physics_motion_and_30_fps_fallback` | PASS | PASS | — |
| `test_viewports_multitouch_and_screenshots` | PASS | PASS | — |
| `test_m25_capture_gameplay_cast` | PASS | — | — |
| `test_m25_cast_and_expressions` | PASS | — | — |
| `test_m25_credits_preferences_and_coast` | PASS | — | — |
| `test_m25_extended_touch_hold_and_native_gesture_recovery` | PASS | — | — |
| `test_art_cinematic_and_crowned_boss` | PASS | — | — |
| `test_art_gameplay_scale_extensions_and_collision` | PASS | — | — |
| `test_art_release_uses_curated_runtime_assets` | PASS | — | — |
| `test_m26_first_cue_with_click_only_unlock` | PASS | — | — |
| `test_m26_first_touch_mouse_and_keyboard_unlock` | PASS | — | — |
| `test_m26_fixed_dialogue_and_notifications` | PASS | — | — |
| `test_m26_opening_cast_and_exterior_captures` | PASS | — | — |
| `test_m2_art_at_gameplay_scale` | PASS | — | — |
| `test_m2_audio_output_and_interruption` | PASS | — | — |
| `test_m2_keyboard_and_default_motion` | PASS | — | — |
| `test_m2_native_input_to_render_latency` | PASS | — | — |
| `test_m2_touch_actions_together` | PASS | — | — |
| `test_m3_boss_all_phases_retry_reload_and_toy` | PASS | — | — |
| `test_m3_cardio_has_four_playable_reps_and_safe_misses` | PASS | — | — |
| `test_m3_hearts_separate_from_invoice_and_assist_opt_in` | PASS | — | — |
| `test_m3_simulated_controller_movement_jump_and_pause` | PASS | — | — |
| `test_m3_studio_samples_and_dave_trolley` | PASS | — | — |
| `test_m4_compact_dialogue_in_sized_embeds_and_full_views` | PASS | — | — |
| `test_m4_native_action_frames_and_gap_captures` | PASS | — | — |
| `test_m4_tap_to_paginate_and_keep_story_on_rotation` | PASS | — | — |
| `test_m4_true_fall_loses_one_heart_and_returns_to_the_near_bank` | PASS | — | — |
| `test_m45_complete_routes_with_secrets_and_retries` | PASS | — | — |
| `test_m45_invoice_and_animated_gag_preserve_credits_timing` | PASS | — | — |
| `test_m45_recovery_avoids_active_moving_hazard` | PASS | — | — |
| `test_m45_visibility_interrupt_releases_control_and_keeps_save` | PASS | — | — |
| `test_polish_full_reunion_cast_persists_through_dialogue` | PASS | — | — |
| `test_polish_king_departs_once_after_catch_and_stays_gone_on_continue` | PASS | — | — |
| `test_polish_king_reveal_has_one_continuous_approach` | PASS | — | — |
| `test_polish_runtime_rider_and_ralph_cels` | PASS | — | — |
| `test_grounding_desktop_dock_does_not_resize_the_canvas` | PASS | — | — |
| `test_grounding_hazard_stops_and_ralph_hops_at_crossings` | PASS | — | — |
| `test_grounding_sections_and_carriage_contact` | PASS | — | — |
| `test_m48_all_obstructions_share_renderer_and_physics` | PASS | — | — |
| `test_m48_barking_does_not_break_furniture_and_contact_only_counts_once` | PASS | — | — |
| `test_m48_keys_do_not_exist_until_revealed_and_boarding_survives_continue` | PASS | — | PASS |
| `test_m48_reveals_land_on_actual_support_and_bridge_deploys` | PASS | — | — |
