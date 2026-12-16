# Prakash Animation Studio

A standalone browser-based 2D cartoon animation studio featuring an original vector-drawn character and an editable SVG portrait reference. Workflow inspiration: [ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase). No upstream character artwork or code is included.

## Run locally
No build step or dependencies are required. Clone this repository, then open `index.html` in a modern browser. For best compatibility, run `python3 -m http.server 8000` and visit http://localhost:8000.

## Features
- 31 expression presets.
- Live canvas preview and six motion presets: idle, bounce, shake, float, pop, walk.
- Multi-scene storyboard: add, duplicate, rename, select and delete scenes, with each scene retaining its own settings and duration.
- Export PNG or record a short WebM for the currently selected scene.
- Character scale, playback speed, captions and background controls.
- Landscape, portrait and square stage aspect ratios.
- PNG still export and six-second WebM recording with browser MediaRecorder.
- Shortcuts: Space toggles play/pause; P downloads a PNG.
- Editable character portrait reference under `assets/`.

## Export notes
PNG export captures the current canvas. WebM recording uses browser canvas capture and MediaRecorder; support and alpha handling vary. Use chroma green if your editor does not preserve transparent WebM. This release does not encode MP4 directly.

## AI workflow
This release is a local editor, not an AI service. It does not send prompts to a remote model and requires no API key. Use expression, motion, caption and stage controls to compose an animation.

## Files
- `index.html`: app UI and renderer.
- `assets/prakash-character.svg`: editable character portrait reference.
- `ANIMATION_GUIDE.md`: customization guide.

## License
Original app code is MIT licensed. The generated reference image is included as a design reference. Upstream ClaudeAnimationBase code and artwork are not included.

## Publish as a live website
The repository includes a manual GitHub Pages workflow. To enable a public website, open **Settings → Pages** and set the build source to **GitHub Actions**. Then open **Actions**, select **Deploy Prakash Animation Studio to GitHub Pages**, choose **Run workflow**, and start it. GitHub will display the published website URL in the successful deployment run.
