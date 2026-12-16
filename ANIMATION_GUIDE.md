# Animation Guide

## Character design
The Prakash character is drawn procedurally with the Canvas 2D API: wavy dark hair, warm brown skin, a short beard, and a dark outfit. An editable vector portrait reference is supplied in `assets/prakash-character.svg`.

## Expression presets
Neutral, Happy, Excited, Laugh, Love, Shy, Proud, Smug, Relieved, Sad, Cry, Angry, Furious, Scared, Surprised, Confused, Thinking, Idea, Determined, Sleepy, Bored, Nervous, Suspicious, Disgusted, Dizzy, Cool, Starstruck, KO, Playful, Mischief, and Hopeful.

The presets change eye shape, eyebrows, mouth, and optional accent marks. Modify the expression configuration in `index.html` to adjust or add expressions.

## Motion presets
- Idle: subtle breathing motion.
- Happy bounce: repeated vertical bounce.
- Angry shake: fast side-to-side rotation.
- Sleepy float: slow vertical drift.
- Surprise pop: pulsing scale.
- Walk cycle: alternating arm swing and bounce.

## Storyboard scenes
Create separate named scenes with **Add scene**, duplicate a selected scene, rename it, or delete it. Each scene stores its own expression, movement, caption, background, size, stage format and duration. Select a scene card to edit it. PNG export captures the selected scene. The studio can also record the selected scene or the complete storyboard as one WebM video. Save and restore projects with the JSON project buttons.

## Suggested workflow
1. Pick an expression.
2. Select a motion and playback speed.
3. Adjust character scale and stage aspect ratio.
4. Set a background and optional caption.
5. Preview the result.
6. Download a PNG still, record the selected scene as WebM, or record the complete storyboard as one WebM clip.
7. Save a project JSON backup and reopen it later from the studio.

## Extending the renderer
The app is dependency-free. The expression list, renderer, motion selector, and animation loop are in `index.html`. Future extensions could add keyframe editing, layered scenes, character rigging, and an AI prompt-to-scene service.

## Current limitations
This is a lightweight character animation studio, not a full nonlinear video editor. It does not currently include skeletal rigging, keyframe curve editing, multi-layer compositing, MP4 encoding, or an integrated AI model. WebM behavior depends on browser support.
