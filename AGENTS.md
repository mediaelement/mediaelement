# PROJECT KNOWLEDGE BASE

## OVERVIEW

MediaElement.js is a JavaScript audio/video player library with renderer abstraction (HTML5, HLS, DASH, YouTube, Vimeo, etc.) and a jQuery-compatible player UI. The active build is Vite-based, while legacy Grunt-era files and notes may remain in the repository.

Source code is in `src/js/`, styles are in `src/css/`, demos are in `demo/`, and unit and browser tests are in `test/`.

## STRUCTURE

```
mediaelement/
├── src/js/           # All editable source
│   ├── core/         # MediaElement engine, renderer registry, i18n, mejs namespace
│   ├── features/     # Player UI controls (buttons, progress bar, etc.)
│   ├── renderers/    # Media format backends (html5, hls, dash, youtube, vimeo…)
│   ├── utils/        # Shared DOM, constants, generate, media, time, polyfill
│   ├── player/       # jQuery plugin wrapper and DefaultPlayer sub-modules
│   ├── languages/    # i18n translation files
│   ├── player.js     # MediaElementPlayer class, main UI orchestrator
│   └── header.js     # License banner prepended to every built file
├── src/css/          # CSS source + mejs-controls.svg sprite
├── build/            # Generated artifacts — do not edit
├── test/unit/        # Vitest unit tests
├── test/e2e/         # Playwright browser tests
├── demo/             # Demo pages for manual and browser testing
├── docs/             # Contributor guidelines, API docs, migration guide
└── vite.config.js    # Vite configuration
```

## WHERE TO LOOK

| Task | Location | Notes |
|------|----------|-------|
| Core MediaElement API | `src/js/core/mediaelement.js` | Class-based, ES6 |
| Renderer abstraction | `src/js/core/renderer.js` | `renderer.add()` / `renderer.select()` |
| Player config defaults | `src/js/player.js` | Features augment this with `Object.assign(config, …)` |
| Adding a new control feature | `src/js/features/` | Use `build[featureName]` on `MediaElementPlayer.prototype` |
| Adding a renderer | `src/js/renderers/` | Follow the existing renderer modules |
| i18n strings | `src/js/core/i18n.js` + `src/js/languages/` | Key format: `'mejs.[id]'` |
| SVG icon sprite | `src/css/mejs-controls.svg` | Symbols referenced via `<use xlink:href="…#icon-name">` |
| Demo bootstrap | `demo/mediaelement.js` | Entry used by the demo |

## CONVENTIONS

- Keep changes focused and follow existing JavaScript, CSS, and module conventions.
- Edit source in `src/`; do not modify generated `build/` output unless the task explicitly requires it.
- **Tab size: 8** for JavaScript indentation.
- **CSS properties: alphabetical order** (stylelint enforced).
- Features extend `MediaElementPlayer.prototype` and `config` directly via `Object.assign`; do not introduce class inheritance.
- Feature build method naming: `build[featureName](player, controls, layers, media)` — exact prefix required.
- Renderer naming: `name` property must be a unique string; file should correspond to `src/js/renderers/[name].js`.
- Avoid `for…of` loops in renderers when it would regress bundle size.
- JSDoc public functions/classes should document purpose, not merely restate the implementation.
- CSS uses single quotes, 4-space indentation, no trailing zeros, and shorthand hex values such as `#abc` instead of `#aabbcc`.
- Never add `.mejs__active` for toggle state. Use state classes such as `.mejs__play`/`.mejs__pause`, `.mejs__mute`/`.mejs__unmute`, and `.mejs__fullscreen`/`.mejs__unfullscreen`.
- The `no-console` and `no-undef` ESLint rules are intentionally relaxed for host globals and legacy build behavior.

## ICON / SVG SYSTEM

Icons are SVG symbols in `src/css/mejs-controls.svg`. Each button renders all icons for that group simultaneously; CSS visibility is driven by the container's state class.

```css
.mejs__playpause-button svg { display: none; }
.mejs__play svg.mejs__icon-play   { display: block; }
.mejs__pause svg.mejs__icon-pause { display: block; }
```

To add an icon: add the `<symbol id="icon-[name]">` to the sprite, add `'icon-[name]'` to the relevant feature's icons array, and add CSS rules using the existing state class.

## DEVELOPMENT

- Start the demo server with `npm run dev`.
- The Vite root redirects to `/demo/index.html`.
- Build with `npm run build`.
- Run JavaScript lint with `npm run lint`.
- Run style lint with `npm run stylelint`.
- Run all lint checks with `npm run lint:all`.

## TESTING

Documentation-only, AI skill, and AI skill-template changes do not require running tests.

After JavaScript or CSS source, build configuration, test configuration, or test file changes, run the complete validation command before completing the task:

```powershell
npm run test:all
```

This runs JavaScript and CSS linting, the complete Vitest unit suite, the Vite production build, and the complete Playwright Chromium suite. Do not finish or report success after only one suite or a focused test.

- All browser testing must use the project's existing demo setup. Start it through the Vite/Playwright configuration and test `/demo/index.html`; do not create a separate HTML fixture or substitute an unrelated page.
- For Playwright, use `npm run test:e2e` or the existing Playwright configuration. For manual browser testing, start `npm run dev` and open `/demo/index.html`.

After every change, also maintain the pull-request CI setup in [.github/workflows/pull-request.yml](.github/workflows/pull-request.yml):

- If test setup changes, update the workflow to run any additional tests.
- If tests require artifacts or media downloads, add the downloads or artifact setup steps to the Playwright job.
- If lint or unit setup changes, update the appropriate lint or Vitest job.
- Update TESTING.md when setup or CI commands change.

- Vitest is the unit test suite. It must pass completely.
- Playwright is the browser test suite. It must pass completely against `/demo/index.html`.
- If functionality covered by the demo or player behavior changes, add focused Vitest cases and update `test/e2e/player.spec.js` as needed.
- Keep test media local and outside version control. The Playwright suite requires `media/big_buck_bunny.mp4` and `media/AirReview-Landmarks-02-ChasingCorporate.mp3`. See `media/README` for setup instructions.
- Use Playwright for real browser behavior and Vitest for units, helpers, APIs, events, configuration, properties, and renderer logic.
- Keep selectors scoped to the relevant player container.
- Wait for player initialization and asynchronous media state instead of relying on fixed delays.
- Keep Playwright specs independent and avoid duplicate HTML fixtures when an existing demo page can exercise the behavior.
- Add or update test documentation in `TESTING.md` when test setup or commands change.
