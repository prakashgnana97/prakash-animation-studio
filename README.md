# Prakash Animation Studio

A standalone browser-based cartoon studio for the Prakash character. The project is inspired by the workflow idea behind [ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase), but uses its own code and character design.

## Live studio
https://prakashgnana97.github.io/prakash-animation-studio/

## Run locally
No build step or runtime dependencies are required. Clone this repository and open `index.html` in a current browser. For best compatibility, run:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Studio features
- 31 expression presets and six movement presets.
- Canvas preview with editable caption, background, character scale and animation speed.
- Landscape, portrait and square output formats.
- Multi-scene storyboard: add, duplicate, rename, switch and delete scenes.
- Per-scene duration and saved expression, motion, caption, background, scale, speed and aspect ratio.
- Record the selected scene or the complete storyboard as WebM.
- Export PNG stills and save/import storyboard projects as JSON.
- Keyboard shortcuts: Space toggles play/pause; P downloads a PNG.
- No API key or server-side service is required.

## Browser compatibility
PNG and JSON project export use standard browser APIs. Video export uses `HTMLCanvasElement.captureStream` and `MediaRecorder`. WebM recording requires a browser that supports those APIs and a WebM encoder. The app detects support and reports an error rather than pretending to export when unsupported. It does not encode MP4.

## Automated browser tests
The repository runs an end-to-end Chromium suite on pushes and pull requests. The suite checks:
- Initial render and all 31 expression buttons.
- Motion, size, background and aspect-ratio controls.
- Scene creation, switching, duplication and deletion.
- JSON save/import round trip.
- PNG export, selected-scene WebM and full-storyboard WebM export.
- Keyboard controls and mobile layout.
- Browser page errors, console errors and failed requests.

To run the suite locally, install the development dependency and Chromium:

```bash
npm install
npx playwright install chromium
npm run test:browser
```

The deployment workflow runs the same suite against the live GitHub Pages URL after publishing.

## Files
- `index.html`: the studio app and canvas renderer.
- `assets/prakash-character.svg`: editable vector character portrait reference.
- `ANIMATION_GUIDE.md`: usage and customization guide.
- `tests/browser-smoke.cjs`: automated browser test suite.
- `.github/workflows/test.yml`: continuous browser tests.
- `.github/workflows/deploy.yml`: Pages deployment and live-site verification.

## Current scope
This is a lightweight 2D animation studio, not a full nonlinear animation package. It currently supports preset-driven character animation and multi-scene WebM recording. It does not yet include a full arbitrary keyframe curve editor, skeletal rigging, multi-track compositing, direct MP4 encoding or a connected generative-AI service. The included character renderer is drawn procedurally; the SVG is a separate editable reference asset.
 
## License
Original application code is MIT licensed. The upstream ClaudeAnimationBase source code and Clawd artwork are not included.
