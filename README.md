# ![MediaElementJS](https://cloud.githubusercontent.com/assets/910829/22357262/e6cf32b4-e404-11e6-876b-59afa009f65c.png)

One file. Any browser. Same UI.

* Author: John Dyer [http://j.hn/](http://j.hn/)
* Website: [http://mediaelementjs.com/](http://mediaelementjs.com/)
* License: [MIT](http://mediaelement.mit-license.org/)
* Meaning: Use everywhere, keep copyright, it'd be swell if you'd link back here.
* Thanks: my employer, [Dallas Theological Seminary](http://www.dts.edu/)
* Contributors: [all contributors](https://github.com/mediaelement/mediaelement/graphs/contributors)

[![GitHub Version](https://img.shields.io/npm/v/mediaelement.svg)](https://github.com/mediaelement/mediaelement)
[![Build Status](https://img.shields.io/travis/mediaelement/mediaelement.svg)](https://travis-ci.org/mediaelement/mediaelement)
[![Coverage Status](https://img.shields.io/coveralls/mediaelement/mediaelement.svg)](https://coveralls.io/github/mediaelement/mediaelement)
[![MIT License](https://img.shields.io/npm/l/mediaelement.svg)](https://mediaelement.mit-license.org/)
[![CDNJS](https://img.shields.io/cdnjs/v/mediaelement.svg)](https://cdnjs.com/libraries/mediaelement)
[![jsDelivr Hits](https://data.jsdelivr.com/v1/package/npm/mediaelement/badge?style=rounded)](https://www.jsdelivr.com/package/npm/mediaelement)

# Table of Contents

* [Introduction](#intro)
* [Installation and Usage](#installation)
* [API and Configuration](#api)
* [Guidelines for Contributors](#guidelines)
* [Migration](#migration)
* [Change Log](#changelog)
* [TODO list](#todo)

<a id="intro"></a>
## Introduction

_MediaElementPlayer: HTML5 `<video>` and `<audio>` player_

A complete HTML/CSS audio/video player built on top `MediaElement.js`.

In general, `MediaElement.js` targets **Chrome 61+, Firefox 60+, Safari 11+, and Edge 16+**, as configured by the Vite build.

**It is strongly recommended to read the entire documentation and check the `demo` folder to get the most out of this package**. Visit [here](docs) to start.

<a id="installation"></a>
## Installation and Usage

The full documentation on how to install `MediaElement.js` is available at [Installation](docs/installation.md).

A brief guide on how to create and use instances of `MediaElement` available at [Usage](docs/usage.md).

### Quick Start with Vite

```bash
# Clone the repository
git clone https://github.com/mediaelement/mediaelement.git

# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build
```

### Example

After running `npm run build`, the `build/` folder contains a complete player bundle in `mediaelement.js`. Include the stylesheet and player script, then add a media element:

```html
<!doctype html>
<html>
<head>
	<link rel="stylesheet" href="build/mediaelementplayer.css">
</head>
<body>
	<video id="player" width="640" height="360" controls>
		<source src="video.mp4" type="video/mp4">
	</video>

	<script src="build/mediaelement.js"></script>
	<script>
		new MediaElementPlayer('player');
	</script>
</body>
</html>
```

Optional renderers can be loaded separately from `build/renderers/` when needed:

```html
<script src="build/mediaelement.js"></script>
<script src="build/renderers/vimeo.js"></script>
<script src="build/renderers/youtube.js"></script>
```

Place `mediaelement.js` before any optional renderer scripts. The icon sprite should remain available as `build/mejs-controls.svg`, or set `iconSprite` to the correct sprite URL in the player options.

### Build Commands

- `npm run build` - Production build with minification
- `npm run build:debug` - Development build (unminified)
- `npm run dev` - Start development server with hot reload
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run stylelint` - Run Stylelint
- `npm run lint:all` - Run all linters
- `npm run test` - Run tests with Vitest
- `npm run test:all` - Run linting, Vitest, the production build, and Playwright
- `npm run test:e2e` - Run Playwright browser tests
- `npm run test:e2e:ui` - Open the Playwright test UI

See [Testing](TESTING.md) for unit and browser test setup, including local media fixtures.

Additional features can be found at https://github.com/mediaelement/mediaelement-plugins.

<a id="api"></a>
## API and Configuration

`MediaElement.js` has many options that you can take advantage from. Visit [API and Configuration](docs/api.md) for more details.

Also, a `Utilities/Features` guide is available for development. Visit [Utilities/Features](docs/utils.md) for more details.

<a id="guidelines"></a>
## Guidelines for Contributors

If you want to contribute to improve this package, please read [Guidelines](docs/guidelines.md).

<a id="sources"></a>
## Useful resources

A compilation of useful articles can be found [here](docs/resources.md).

<a id="changelog"></a>
## Change Log

Changes available at [Change Log](changelog.md).

<a id="migration"></a>
## Migration

For migrating mediaelement see [Migration guide](MIGRATION.md).

<a id="todo"></a>
## TODO list

**IMPORTANT:** Before posting an issue, it is strongly encouraged to read the whole documentation since it covers the majority of scenarios exposed in prior issues.

New features and pending bugs can be found at [TODO list](TODO.md).
