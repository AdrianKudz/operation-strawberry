# Operation Strawberry art follow-up

The game uses the supplied detailed Jake sprites, personalised portraits and room paintings. The Milestone 2 characters keep the approved portrait pixels and existing outfits. Their full-body cels can still use a dedicated animation pass. Use the repository guides to preserve the exact pose, likeness, wardrobe and visible scale. Refer to user-labelled artwork privately if available.

## Format and pivots

Use transparent RGBA PNGs with no shadow baked against a solid background. Use consistent cell dimensions within each sheet, an opaque or transparent pixel grid with clean silhouettes and no text, labels, layout guides or neighbouring cel pixels. Align feet, wheel contact points or usable surfaces to the same row. Supply the surface coordinates for platforms and the mouth or beak anchor for held items. Draw side or gentle three-quarter views consistent with the approved game, with warm light from above left. Keep clothing and characteristic proportions from the existing personalised assets. Prefer additional native pixel detail to smooth filters.

## Character and companion sheets

| Name and filename | Canvas and frames | States and purpose | Reference |
|---|---|---|---|
| Jake, `jake_extra_poses.png` | 384×192, 48×48 cells, 27 used | Walk 6, tail wag 4, head tilt 3, skid 3, sniff 4, dance 4, celebration 3. Align standing feet to row 43 and the body centre to column 24. Right-facing side view. | `design/approved_jake_concept.png` and the runtime `idle0`, `run0`, `sniff`, `sit`, `toy` sprites. |
| Sandie, Grandma, Paul, Emma and Adrian, `npc_{sandie,grandma,paul,emma,adrian}_animation.png` | Each 384×128, 64×64 cells, up to 12 used | Idle 3, reaction 3, action 6. Sandie strokes Jake, Grandma irons, Paul searches pockets and holds van keys, Emma tidies, Adrian checks a calculator and reacts. Top-left shared key light, lightly side-facing with feet at row 59. | Existing same-name `portrait_`, `npc_` and `pose_` assets. |
| Brendan, Dave, Katie, Dev and George, `npc_{brendan,dave,katie,dev,george}_animation.png` | Each 384×128, 64×64 cells, up to 12 used | Idle 3, reaction 3, action 6. Record at a microphone, operate a controller, applaud, pose with sweets and dance respectively. Use the same foot anchor. | Existing same-name portrait, body and signature-prop artwork. |
| Mali, Mum, Louisa, Adam, Amaya, Franklin and Bob, `npc_{mali,mum,louisa,adam,amaya,franklin,bob}_animation.png` | Each 384×128, 64×64 cells, up to 12 used | Idle 3, reaction 3, action 6. Phone glance, wary gesture at a safe distance, walk, cheer, wave, kick and rummage respectively. Preserve child heights and blue football shirts. | Existing same-name portrait and body artwork and approved cast descriptions. |
| Josh and Yamaha, `josh_yamaha_side_animation.png` | 576×192, 96×96 cells, 10 used | Roll 4, wheelie 4, braking and settle 2. Helmet and all-black gear, right-facing dark grey Yamaha, shared rear-wheel contact at row 91. | `assets/prop_yamaha.png`, `assets/portrait_josh.png` and the approved Yamaha notes. |
| Ralph, `ralph_companion_animation.png` | 384×96, 48×48 cells, 16 used | Idle 4, run 6, sniff 3, celebrate 3. Right-facing brown Cockapoo with distinct curls and floppy ears, paws at row 43. | Existing `ralph_idle0.png`, `ralph_run0.png` and approved Ralph description. |
| Seagull and Seagull King, `gull_flight_animation.png` and `gull_king_animation.png` | Gull 576×128, 64×64 cells, 13 used. King 768×192, 96×96 cells, 16 used | Gull flight 6, land 3, perch 2, squeak 2. King hover 4, dive 4, rest 3, recover 2, defeat or depart 3. Side view with a consistent beak anchor for the strawberry. | Approved title painting and five supplied King poses. The standard gull should have the same feather detail, with its distinct uncrowned silhouette. |

## Environment and object commissions

| Asset and filename | Dimensions and cels | Use and reference |
|---|---|---|
| 2006 Lexus IS250, `lexus_is250_2006_side.png` | 384×96, three 128×96 cels for intact, scratched and glint | True side profile in dark grey with blank plates; wheels on row 90. The current hand-drawn side profile is an interpretation. Use the car description in the approved spec and local reference if available. |
| Transit cab and travel, `paul_transit_travel.png` | 576×128, four 144×128 cels for parked, door ajar, closed and moving | White high-roof side profile with no plate or business text, wheel anchor row 122. Use the supplied `prop_transit.png`. |
| Furniture set, `house_platform_objects.png` and `lounge_platform_objects.png` | Each 768×256, eight 128×128 cels laid out in two rows | House laundry basket, folded towels, toolbox open and shut, cushion rest and compressed, cabinet, safe ironing board. Lounge round table, dining chair, sofa in two poses, bookcase, curved blank TV, slatted cabinet and plant. Relative dimensions and prior furniture artwork take precedence over matching the old platform boxes. |
| Studio, bricks, gym and stage devices, `{studio,brick,gym,stage}_interactive_props.png` | Each 768×256, twelve 128×128 cels. Up to 4 states per object | Speaker cone quiver, sample pads, bridge stowed/half/extended with top-surface markers, moving treadmill belt, weights, sweets and theatre followspot. Use supplied foreground sprites and room artwork. |
| Bedroom, park and Bob’s objects, `{teen,park,bob}_interactive_props.png` | Each 768×256, twelve 128×128 cels | Bedstead and drawers, sock and pillows; football goal, branch, puddle and celebration props; collapsed/standing clutter, recorded belongings and nest. Keep sports references from the approved story. |
| Extra room sections, `{house,lounge,bike,studio,brick,gym,stage,teen,park,beach}_room_02.png` | Each 768×270, one opaque plate. Optional transparent foreground overlay of equal size | Unique structural sections and object dressing for each chapter to bring the new room extensions closer to the original rendered detail. Include floor horizon at y=219, no baked gameplay items, text, UI, duplicated room or mirrored staircases. Use `design/background_atlas_v3.png` for colours and the supplied level images for scale. |

The next level-design milestone should define the exact duration, triggers and camera staging for the van ride, longer dance, character-specific actions, multi-part boss recovery and reunion before ordering final animation frames. The current sprite assets and related effects serve the existing playable beats.

## Milestone 2.5 priorities

The QC archive supersedes the old character references for identity. It supplies masters, expression tiles and selected grounded poses. Animation commissions below should use those approved masters. Keep the supply of approved portrait pixels and body silhouettes through Milestone 3.

| Needed | Delivery shape | Art and gameplay notes |
|---|---|---|
| `josh_yamaha_rider.png` | Four transparent 144×112 side-facing cels; rear wheel centre and contact marked in a separate manifest | Match approved Josh at rest; dark helmet and black riding gear on the Yamaha. Seated roll, anticipation, wheelie and landing, centred around the rear wheel. Current race keeps the established helmeted rider. |
| `brendan_side_walk.png` and other actor walk cycles | Six transparent 128×128 cels per character, row 118 baseline | Two similar supplied strides do not make a full loop. Match the new slim proportions, dark striped overshirt, light stubble and chain. Prioritise action cels for Grandma ironing, Sandie kneeling and Paul boarding over unused walks. |
| `lounge_driveway_side.png` and `lexus_2006_side.png` | 768×270 backdrop and two transparent 192×96 car cels | Patio, threshold and outdoor drive in one perspective, stitching anchor at floor y=226. The Lexus needs the approved dark-grey 2006 IS250 profile, neutral plates, with intact and scratched variants. |
| `studio_control_room.png` and `studio_console_layers.png` | 768×270 authored room plus 192×96 transparent console regions and four 48×48 meter/speaker cels | Unified dark studio, keyboard, genuine blank meter and desk surfaces, room-scale monitors, bay for curtains and mic. Layer cues for three samples and one remix. |
| `bob_binoculars_nest.png`, `bob_coastal_doorway.png`, `gull_escape_cycle.png` | 480×270 binocular view, 768×270 two-stage background with transparent door overlay, six transparent 96×96 flight cels | Nest contains toy, sweets, tape measure, socks and spare binoculars. Keep Bob’s interior and the outdoor coast distinct. Mark the door threshold and the gull’s beak anchor. |
| `lounge_tv_platform.png`, `indoor_exit_frames.png` | Two 160×128 TV/cabinet cels and three transparent 96×112 doorway cels | Match the approved TV and cabinet once at room scale. Separate break and glow overlays, with the actual platform edge marked in a manifest. Human-scale openings with side-view perspectives, no duplicated background furniture or labels. |
