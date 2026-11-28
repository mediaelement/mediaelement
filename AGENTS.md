# AGENTS.md

## Project

MediaElement.js is a JavaScript audio/video player library built with Vite. Source code is in `src/js/`, styles are in `src/css/`, demos are in `demo/`, and unit and browser tests are in `test/`.

Keep changes focused and follow the existing JavaScript, CSS, and module conventions. Do not modify generated `build/` output unless the task explicitly requires it.

## Development

- Start the demo server with `npm run dev`.
- The Vite root redirects to `/demo/index.html`.
- The demo bootstrap is `demo/mediaelement.js`.
- Build with `npm run build`.
- Run JavaScript lint with `npm run lint`.
- Run style lint with `npm run stylelint`.
- Run all lint checks with `npm run lint:all`.

## Testing requirements

After every code, configuration, documentation, or test change, run both test suites before completing the task:

```powershell
npm test -- --run
npm run test:e2e
```

- Vitest is the unit test suite. It must pass completely.
- Playwright is the browser test suite. It must pass completely against `/demo/index.html`.
- Do not report a change as complete if either suite fails.

If the change introduces or modifies functionality covered by the demo or player behavior, extend the existing tests. Add focused Vitest cases for unit behavior and update `test/e2e/player.spec.js` for browser-visible behavior.

Keep test media local and outside version control. The Playwright suite requires `media/big_buck_bunny.mp4` and `media/AirReview-Landmarks-02-ChasingCorporate.mp3`. See `media/README` for setup instructions.

## Test conventions

- Use Playwright for real browser behavior, controls, navigation, media playback, and interactions on `demo/index.html`.
- Use Vitest for units, helpers, APIs, events, configuration, properties, and renderer logic.
- Keep selectors scoped to the relevant player container.
- Wait for player initialization and asynchronous media state instead of relying on fixed delays.
- Do not add a duplicate HTML fixture when an existing demo page can exercise the behavior.
- Keep Playwright specs independent and avoid tests that depend on state from another test.
- Add or update test documentation in `TESTING.md` when test setup or commands change.

## Before finishing

Verify the final diff, remove generated test artifacts, and run both required suites. If the Playwright media fixtures are missing, follow `media/README` before testing.
