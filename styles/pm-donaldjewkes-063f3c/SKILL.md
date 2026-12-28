---
name: pm-donaldjewkes-063f3c
description: A 2 min 21 s pop music video in a risograph print look on cream paper (orange, pink, navy, mustard, teal): a petal-haired heroine with a headset mic sings and dances with flower-headed characters through sunbursts, giant lyric words, charts and counters, with a small lyric strip bottom-left and a date stamp advancing from 2019 to 2026. Use to make a new video in this look (Charts); address it by ID pm-donaldjewkes-063f3c.
---

# KOSIF TOOL — Claude Pop: a mixed-workflow music video / فيديو كليب بوب بطباعة ريزوغراف لشخصية ذكاء اصطناعي

## Primary motion reference (المرجع)
- Page: https://www.promptsmotion.com/donaldjewkes-063f3c
- Video: https://www.promptsmotion.com/__l5e/assets-v1/9b3d9102-2319-4ce4-9034-dc3575222938/video.mp4
- Credit: unknown (https://x.com/donaldjewkes/status/2102801274173587569)
- Source type: Prompt · Origin: PromptsMotion
- Published on source: 2026-09-23 · credited model: Opus 5.5 · effort: Max
- Reference aspect: 16:9 (1280×720)
- Creator's public prompt length: about 1732 words (not reproduced here)
- Popularity rank on source library: #84

Observe this exact reference before implementing when browser or video tools permit. Analyze sampled frames, scale, easing, transitions, framing, camera, acting, palette and typography. If you cannot watch it, say so; this guide alone does not prove visual similarity.

## Creative brief (الملف الإبداعي)
فيديو كليب بوب مدته نحو دقيقتين و21 ثانية بأسلوب طباعة ريزوغراف على ورق كريمي (برتقالي ووردي وكحلي وأصفر خردلي وفيروزي): بطلة بشعر برتقالي على شكل بتلات وسماعة رأس تغني وترقص مع فرقة شخصيات زهرية، بين أشعة شمس ملونة وكلمات عملاقة ومخططات ولوحات أرقام ومشاهد رمزية، مع شريط كلمات أغنية صغير أسفل اليسار وختم تاريخ يتقدم من 2019 إلى 2026 أعلى اليمين.

A 2 min 21 s pop music video in a risograph print look on cream paper (orange, pink, navy, mustard, teal): a petal-haired heroine with a headset mic sings and dances with flower-headed characters through sunbursts, giant lyric words, charts and counters, with a small lyric strip bottom-left and a date stamp advancing from 2019 to 2026.

Read the full original brief in [BRIEF.md](BRIEF.md): proposed scenes, motion rules (ar/en), stack (Remotion, React, SVG, HTML Canvas, Web Audio), suggested duration (142 s), aspect 16:9, difficulty 5/5.

## Categories and playbooks (التصنيفات والدلائل)
Categories: Charts / رسوم بيانية, Diagrams / مخططات, Kinetic type / تايبوغرافي متحرك, Shapes / أشكال, Particles / جسيمات, Characters / شخصيات, Photos / صور, Music / موسيقى, Code / كود.
- [playbooks/charts.md](../../playbooks/charts.md)
- [playbooks/diagrams.md](../../playbooks/diagrams.md)
- [playbooks/kinetic-type.md](../../playbooks/kinetic-type.md)
- [playbooks/shapes.md](../../playbooks/shapes.md)
- [playbooks/particles.md](../../playbooks/particles.md)
- [playbooks/characters.md](../../playbooks/characters.md)
- [playbooks/photos.md](../../playbooks/photos.md)
- [playbooks/music.md](../../playbooks/music.md)
- [playbooks/code.md](../../playbooks/code.md)

Category tactics:
* Use truthful data; animate counters, bars, lines and chart morphs whose labels stay accurate; keep axes and legends readable; reveal one insight at a time.
* Reveal nodes in causal order; draw SVG edges with dash offsets; move the camera between relationships deliberately.
* Animate readable words in timed beats; sync emphasis to spoken words; preserve Arabic shaping and RTL; never split joined letters.
* Build a geometric system; morph only compatible paths; animate scale, squash and stretch, rotation and easing with controlled geometry.
* Use deterministic seeded particles with explicit emitters, fields, attraction and decay that carry story meaning, not decoration.
* Use consistent model sheets and rigs, key poses, anticipation and follow-through, readable expressions and walk cycles.
* Use original or licensed photos in layered camera rigs with planar parallax, dynamic masks and depth-aware transitions.
* Cut and accent on measured beats; keep narration intelligible; duck music under voice; deliver at -14 LUFS.
* Write genuine time-varying vector, Canvas, React or WebGL motion; seed all randomness; never a slideshow of stills.

## Original creative direction (التوجيه الإبداعي)
Produce a NEW video from the user's own concept, voice or footage, inspired by this reference.
* Start from a consistent geometry system and original design tokens; document measured versus estimated colors, type, line weights, easing and camera in STYLE.md.
* Give every scene an audio interval and a visual action. Plan creation order, camera movement, transition and sound cue at sentence or phrase granularity in PLAN.md.
* Everything animates: paths draw in sequence, rigs move, information is revealed causally. Static slideshow transitions are not acceptable.
* Build editable, deterministic animation with Remotion/React, SVG/Canvas (see starters/html-canvas) or Three.js for true spatial scenes; render with tools/render_html.cjs or Remotion. Never imply integrations that are not installed.
* Default 9:16, 1080×1920, 30 fps, H.264 MP4 with AAC audio. Respect the user's aspect ratio, duration, branding and timeline.
* Existing AUDIO is master time: keep the voice untouched, transcribe, align words and animate to verified timestamps; aim for ≤ 100 ms on key words and check it.
* For source VIDEO, preserve the authorized material and align the treatment to real cuts, actions and phrases. For TEXT, write short narration and a timestamped scene plan.
* Arabic needs RTL shaping and phone-safe typography; never split joined letters to animate them (see playbooks/arabic-typography.md).
* Entrances 250–600 ms, accents 120–300 ms, transitions 300–800 ms as first estimates; refine after inspecting the reference.
* Preserve legibility, hierarchy, emotional pacing and performance.

## Claude production runbook (خطوات الإنتاج)
1. Read CLAUDE.md, AGENTS.md, this skill, STYLE.json, BRIEF.md (if present) and the playbooks above.
2. Open the source page and inspect the video where possible; never copy it into this repository.
3. Gather the user's assets; ask at most one batch of necessary questions.
4. `python3 tools/kosif.py scaffold pm-donaldjewkes-063f3c <project-dir>` creates STYLE.md, PLAN.md, TEST_REPORT.md, words.json and a starter; fill STYLE.md (observed vs assumed) and PLAN.md (scene by scene).
5. Create original assets and editable code. Use music/SFX only when requested, provided or licensed.
6. Preview: `node tools/render_html.cjs --in <page> --out preview.mp4 --preview` gives a contact sheet; compare several timestamps against the reference and fix motion mechanics and timing.
7. Show the preview before the final render unless the user pre-authorized rendering.
8. Render, then verify duration, fps, frame count and audio stream (fill TEST_REPORT.md); deliver the MP4 with the editable sources.

## Attribution
Reference and creator are linked above. Third-party videos, prompts, assets and music are never redistributed or claimed as KOSIF-owned. Source terms: https://www.promptsmotion.com/terms
