# Copilot Instructions

## Required validation

Documentation-only, AI skill, and AI skill-template changes do not require running tests.

Run the complete project validation command only when JavaScript or CSS source, build configuration, test configuration, or test files are changed:

```powershell
npm run test:all
```

Do not complete a change based only on lint, unit tests, a build, or a focused test. `test:all` runs:

1. JavaScript and CSS linting
2. The complete Vitest unit suite
3. The Vite production build
4. The complete Playwright Chromium suite

All browser testing must use the project's existing demo setup. Start it through the Vite/Playwright configuration and test `/demo/index.html`; do not create a separate HTML fixture or substitute an unrelated page.
For Playwright, use `npm run test:e2e` or the existing Playwright configuration. For manual browser testing, start `npm run dev` and open `/demo/index.html`.

If `test:all` fails, fix the issue or report the exact failing command and result. Do not state that all tests pass unless the command completed successfully.

For GitHub pull requests, update `.github/workflows/pull-request.yml` whenever test, build, lint, or media setup changes. CI must continue to run linting, Vitest, the build, and Playwright.
