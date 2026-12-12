---
name: motion-mesh-director
description: Build, animate, or replace shots in code-driven 2.5D projected textured-mesh films using a C++17 perspective-correct rasterizer, deterministic SHA-256-locked motion curves, physics-based spray/contact effects, independent two-joint finger chains (IK + springs), ground lock against moving plates, bit-exact audio preservation, and strict cadence/temporal Director QA with visual contact sheets. Use when the user asks to animate 2D artwork or stills into 2.5D video, rebuild or replace a shot in an existing clip while keeping original audio, rig facial/body motion on textured meshes, or run cadence, temporal cut, and motion QA on rendered animation (فيلم 2.5D، تحريك شبكة خامات، استبدال لقطة، فحص جودة الحركة والإطارات، طرد من السما، ستورمباوند).
---

# Motion Mesh Director

Build reproducible 2.5D projected textured-mesh animation and shot-replacement pipelines with deterministic motion curves, C++17 perspective-correct rasterization, bit-exact audio preservation, and fail-closed Director QA.

## When to Use

- Animating illustrated artwork, character sheets, or painted plates into multi-shot 2.5D video (e.g., 1920x1080 at 24 or 48 fps) using projected textured meshes.
- Replacing a specific shot range inside an existing video while preserving the original audio bitstream byte-for-byte.
- Authoring deterministic motion tables (gait, Bezier limb paths, neck rotation, damped-spring secondary motion, ballistic bounce contacts, micro-breathing) locked by SHA-256.
- Running strict Director QA (FFprobe format and PTS cadence, OpenCV temporal/frozen-frame/cut detection, audio bitstream SHA-256, and a 4x5 visual contact sheet).

## Core Architecture and Honesty Rules

- Declare the true method in every QA report and handoff (`"2.5D projected textured mesh, not fully modelled 3D"`). Never claim full 3D character modelling or lip-sync when driving textured mesh regions. Per-finger chains from `scripts/finger_rig.py` may be called "independent two-joint finger chains on the texture mesh", never a modelled 3D hand or skeleton.
- Separate **executed** stages from **reused** assets (inherited textures, pre-computed motion curves, source shots, or stream-copied audio) so provenance stays transparent.
- Fail closed on any QA violation: wrong frame count, non-zero `first_pts`, cadence error, A/V edge drift > 25 ms, frozen adjacent frames (`min_diff == 0`), missed planned cuts, or audio bitstream mismatch.

## Steps

### 1. Plan Shots, Cuts, and Provenance

Define the shot table up front: target resolution, exact rational FPS (e.g., `24` or `48`), total frame count, planned cut frame indices, and (for shot replacement) `new_shot_frames_inclusive`. Record which stages will be newly executed and which source assets or shots will be reused.

### 2. Generate and Lock Motion Curves

Author deterministic motion tables decoupled from the renderer (see `references/motion-patterns.md` for exact formulas and invariants):

- **Walk / gait**: 24-frame cycle with strict left/right symmetry (`abs(left + right) < 1e-8`) and world-space foot anchoring during stance to prevent foot sliding.
- **Limb paths**: 101-sample Bezier stride (`[0,0]` to `[1,0]`, monotonic x) and anticipation-overshoot lift curves.
- **Secondary & contact physics**: Damped-spring recoil on impact timestamps, delayed thumb wrap after finger curl, seeded micro-jitter/breathing across all frames, and exact zero-gap contact frames (`gap == 0`) synchronized with flashes and audio onsets.
- **Independent finger chains**: Mark knuckle, PIP and tip per finger on the texture in normalized UV, then run `scripts/finger_rig.py rig.json --out fingers.json` (`--example` prints a working rig). It solves the cup pose with analytic two-bone IK (bone lengths preserved to 1e-9), animates each finger with a damped spring, rolls the fingers in order (little finger first), delays the thumb, and opens the hand slightly on each impact. Apply with `finger_warp(x, y, chains, aspect)` in the facial/hand deformation step.
- **Ground lock on moving plates**: World-z foot anchoring is not enough when a screen-space actor is composited over a plate that dollies or pans. Wrap the plate projection as `cam_point(n, x, y)` (drop decorative ripple or shake) and use `scripts/ground_lock.py` (`GroundLock.apply` on the actor mesh, reflection and splash points). `slip_report` measures slip before and after, in pixels, against ground coordinates.
- **Airborne droplet spray**: Use `scripts/splash_sheet.py` (`crown()` + `project_spray()`) for renderer- and FPS-independent ballistic droplets with drag and exposure streaks.

Validate curve invariants (lengths, finiteness, symmetry, monotonicity, exact contact frames) and lock all curve files with `sha256sum <files> > curves.sha256`. If specialized polyglot runtimes (Tonyu2, pMetaPost/upMetaPost, Nadesiko3, Ruby WASM, TypeScript, Pyxel) are absent in the runtime environment, generate identical tables in Python or reuse the checksum-verified data files rather than blocking.

### 3. Compile the C++17 Mesh Rasterizer

Compile `scripts/mesh.cpp` into a shared library at runtime so perspective-correct `1/z` barycentric warping and bilinear texture sampling run at native speed:

```sh
g++ -O3 -std=c++17 -shared -fPIC scripts/mesh.cpp -o /tmp/mesh.so
```

Load `draw(src, dst, verts, src_w, src_h, dst_w, dst_h, nx, ny)` via Python `ctypes`. Always pass contiguous `uint8` RGB buffers and contiguous `float32` `(ny, nx, 3)` vertex arrays `(U, V, Z)` with `Z > 0`.

### 4. Rig, Composite, and Encode

- **Body separation**: Cut moving limbs and upper body into polygon-masked pieces with soft edge feathering (`GaussianBlur(~0.86)`) and rasterize both texture and mask through the same projected mesh.
- **Facial & hand deformation**: Apply localized super-Gaussian (`G`) and Gaussian (`ball`) displacement fields in normalized UV space before projection; composite procedural curved-lid blinks in source texture space before rasterization.
- **Lighting & atmosphere**: Add depth-cued parallax, skin-albedo-masked bounce light, soft ground reflections, rain/ripple/particle overlays, and flash transitions. Couple near rain to the camera pan (`x -= dx * (0.6 + depth)`, wrapped modulo 1) and tint streaks inside each shot's key light (`lit = exp(-d^2/r^2)`), so rain reads as part of the world.
- **Fast preview pass**: Support a `TEST=1` keyframe mode that renders ~20-30 key frames at `480x270` before running the full-resolution encode.
- **Encoding & audio**: Pipe raw `rgb24` frames into FFmpeg with an explicit BT.709 conversion and tags: `-vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -preset slow -profile:v high -crf 16 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv`, then mux with `-movflags +faststart`. For shot replacement, always mux the original audio with `-c:a copy` so the AAC bitstream remains bit-exact; for original films, synthesize stereo 48 kHz WAV aligned to exact impact/step timestamps and encode AAC at 320k (owner delivery standard for generated or mixed tracks).

### 5. Run Director QA and Visual Review

Run `scripts/director_qa.py` on every final render. It verifies stream specs, error-free decode, per-frame PTS cadence, audio bitstream SHA-256, OpenCV frozen-frame and planned-cut detection, curve checksums, and generates a `4x5` contact sheet (`review.jpg`):

```sh
python3 scripts/director_qa.py output.mp4 \
  --frames 384 --fps 24 --width 1920 --height 1080 \
  --planned-cuts 48,96,132,204,240,312 \
  --curves-sha256 curves.sha256 \
  --executed "C++ rasterizer,Python/OpenCV compositing,FFmpeg,Director QA" \
  --reused "Source character plates,Original audio stream-copied" \
  --review-out review.jpg --out director-qa.json
```

For shot replacement, also pass `--source-audio-video source.mp4 --new-shot-range START,END`.

- `--masked-cut FRAME:LO-HI` declares a planned cut hidden under a planned flash or whiteout (StarParcel: `132:126-138`). It passes only when spikes are seen on both sides of the cut inside the window. Never use it to silence a real missed cut.
- `--require-bt709` fails the build if the colour tags are missing.
- Cross-check with the White Rose engines: `scripts/whiterose_qa.py` holds the owner's `video_cadence.check` and `temporal_review.review/decode` (PTS cadence against the stream time base, flash, freeze and planned-cut events). If a White Rose checkout exists, run its package directly and confirm the two give identical results.
- `scripts/mmd_kit/` adds stdlib gates: `qa_gates.audio_stream_copy_proof` (packet-for-packet hash identity), `container` (faststart, full decode), `framemd5`, black and flat frames; `mesh_director_edl.edl_validate` (EDL tiles the frames exactly, canonical hash), `critique_board` (safe area, dead time, reading time, WCAG contrast), `mesh_preflight`; `motion_kit` (closed-form seekable springs, Penner eases, squash and stretch, anticipation, jerk metric, cage Jacobian fold check, beat snap).
- Contact QA: report the ground-lock slip (`max_slip_px_unlocked` vs `max_slip_px_locked`, budget 1.5 px) and the finger close order next to the cadence and temporal blocks.

Always inspect `review.jpg` visually (using `view_file`) before declaring success. Automated metrics verify timing and decoding, but only visual review confirms expressions, eyelid closure, lighting wrap, and clean occlusion.

## Gotchas

- **Foot sliding**: Never animate walking legs purely in screen space; anchor the stance foot to world `z` during contact and advance only during swing.
- **Hidden frozen frames**: Even 1 duplicate frame breaks perceived smoothness; require `minimum_adjacent_mean_abs_diff_480x270 > 0` across the entire clip.
- **Audio re-encode drift**: Re-encoding AAC during shot replacement introduces encoder priming delay and breaks A/V edges; always use `-c:a copy` and verify `audio_sha256`.
- **Inverted triangles in `mesh.cpp`**: `draw()` culls triangles with `D <= 0`. Keep grid vertices ordered left-to-right, top-to-bottom without folding mesh edges over themselves.
- **Plate slip**: A foot locked in the actor's own world space still slides if the plate under it moves; measure against the plate with `ground_lock.py` (StarParcel V5: 10.03 px, V6: 0.86 px).
- **Wrong colour matrix**: Piping `rgb24` into libx264 without `scale=out_color_matrix=bt709` converts with BT.601 coefficients. Adding only BT.709 tags then mislabels the colours and shifts reds and greens. Convert and tag together.
- **Flash-masked cuts**: A cut placed under a full white pulse has no visible edge at its frame, so cut detectors report the pulse edges (e.g. 130 and 135) as unplanned cuts. Declare it with `--masked-cut` instead of lowering thresholds.
- **IK bend sign**: For a near-straight finger, the wrong `bend` sign makes the knuckle drop while the tip rises (a claw). Check that the knuckle and PIP deltas have the same sign, and mirror the landmarks for a left-pointing hand.
- **Finger stretching**: Neighbouring fingers share one mesh, so strong curls stretch the skin or background between them. Keep the PIP under ~0.6 rad on 2.5D plates and view a close-up contact sheet of the hand.
- **Overclaiming capability**: Keep `visual_review_required: true` in every QA JSON and report exact limits (e.g., texture-region finger bend vs. independent skeletal joints).

## Bundled Resources

| Path | Purpose |
|---|---|
| `scripts/mesh.cpp` | C++17 perspective-correct textured-mesh rasterizer (ctypes) |
| `scripts/splash_sheet.py` | Ballistic droplet crowns and exposure streaks |
| `scripts/finger_rig.py` | Two-joint finger chains: IK cup pose, spring roll, `finger_warp` skinning |
| `scripts/ground_lock.py` | Plate-relative ground lock and slip report |
| `scripts/director_qa.py` | Fail-closed Director QA (format, cadence, audio hash, temporal, masked cuts, BT.709, curves, review sheet) |
| `scripts/whiterose_qa.py` | White Rose cadence and temporal review engines (owner code, white-rose@29a171e) |
| `scripts/mmd_kit/` | Stdlib motion math, QA gates and mesh/director/EDL contracts |
| `references/motion-patterns.md` | Curve contracts, rig formulas, QA schema |
| `references/v6-field-report.md` | What the StarParcel V6 builds measured, and where each idea came from |
| `tests/test_skill.py` | 21 tests (`python3 -m unittest discover -s tests`) |
