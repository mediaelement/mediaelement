# Testing

## Unit tests

Run the complete Vitest suite in one-shot mode:

```powershell
npm test -- --run
```

## Browser tests

Playwright tests cover every interactive area in the demo: video, DASH, audio, controls, captions, chapters, fullscreen, global options, source switching, and the audio CSS documentation.

### Setup

Install dependencies and Chromium/Firefox:

```powershell
npm install
npx playwright install chromium firefox
```

Test media is stored in `media/` and ignored by Git. Download https://github.com/johndyer/mediaelement-files and extract its contents into that directory. The player tests require:

- `media/big_buck_bunny.mp4`

See [media/README](media/README) for media setup details.

### Run

Start and run the complete Playwright suite:

```powershell
npm run test:e2e
```

For Playwright's interactive UI:

```powershell
npm run test:e2e:ui
```

The Playwright configuration starts Vite automatically at `http://127.0.0.1:4173` and tests the real page at `/demo/index.html`. The demo's [mediaelement.js](demo/mediaelement.js) bootstrap loads the source player, HTML5 renderer, and control features. Playwright reports, traces, screenshots, and videos are written to `test-results/` and `playwright-report/` only on the relevant test outcome.

## Pull request checks

GitHub Actions runs JavaScript and CSS linting, Vitest, and Playwright Chromium tests for every pull request. The Playwright job downloads the required media fixtures automatically.
