# Copilot Instructions

## Required validation

Every code, configuration, documentation, or test change must be followed by the complete project validation command:

```powershell
npm run test:all
```

Do not complete a change based only on lint, unit tests, a build, or a focused test. `test:all` runs:

1. JavaScript and CSS linting
2. The complete Vitest unit suite
3. The Vite production build
4. The complete Playwright Chromium suite

If `test:all` fails, fix the issue or report the exact failing command and result. Do not state that all tests pass unless the command completed successfully.

For GitHub pull requests, update `.github/workflows/pull-request.yml` whenever test, build, lint, or media setup changes. CI must continue to run linting, Vitest, the build, and Playwright.
