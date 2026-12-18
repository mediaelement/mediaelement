'use strict';

import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

describe('Control SVG assets', () => {
	const spritePath = resolve(process.cwd(), 'src/css/mejs-controls.svg');
	const sprite = readFileSync(spritePath, 'utf8');

	it('keeps all control symbols and uses a 20 by 20 viewBox', () => {
		const document = new DOMParser().parseFromString(sprite, 'image/svg+xml');
		const symbols = [...document.querySelectorAll('symbol')];
		const symbolIds = symbols.map(symbol => symbol.getAttribute('id'));
		const expectedIds = [
			'icon-captions-active',
			'icon-captions',
			'icon-chapters',
			'icon-fullscreen',
			'icon-unfullscreen',
			'icon-mute',
			'icon-unmute',
			'icon-play',
			'icon-pause',
			'icon-replay',
			'icon-overlay-play',
			'icon-loading-spinner'
		];

		expect(symbolIds).toEqual(expectedIds);
		symbols.forEach(symbol => {
			expect(symbol.getAttribute('viewBox')).toBe('0 0 20 20');
		});
	});

	it('does not introduce replacement IDs for existing controls', () => {
		expect(sprite).not.toContain('icon-captions-1');
		expect(sprite).not.toContain('icon-overlay-play-2');
	});

	it('keeps the inactive and active captions rendering distinct', () => {
		const document = new DOMParser().parseFromString(sprite, 'image/svg+xml');
		const activeCaptions = document.querySelector('#icon-captions-active');
		const captions = document.querySelector('#icon-captions');

		expect(activeCaptions).not.toBeNull();
		expect(captions).not.toBeNull();

		const activeBorder = activeCaptions && activeCaptions.querySelector('path[d="M1 17.5h18"]');
		const inactiveBorder = captions && captions.querySelector('path[d="M1 17.5h18"]');

		expect(activeBorder).not.toBeNull();
		expect(activeBorder && activeBorder.getAttribute('stroke')).toBe('#fff');
		expect(activeBorder && activeBorder.getAttribute('stroke-width')).toBe('1.5');
		expect(inactiveBorder).toBeNull();
	});

	it('shares the control-bar vertical offsets in both CSS variants', () => {
		['mediaelementplayer.css', 'mediaelementplayer-legacy.css'].forEach(fileName => {
			const css = readFileSync(resolve(process.cwd(), `src/css/${fileName}`), 'utf8');

			expect(css).toMatch(/padding:\s*0\.9375rem\s+0\.375rem\s+0;/);
			expect(css).toMatch(/captions-button svg\s*\{[^}]*padding-top:\s*0;/);
		});
	});

	it('centers the chapter artwork inside its 20 by 20 symbol', () => {
		const document = new DOMParser().parseFromString(sprite, 'image/svg+xml');
		const chapters = document.querySelector('#icon-chapters');
		const path = chapters && chapters.querySelector('path');

		expect(path).not.toBeNull();
		expect(path && path.getAttribute('transform')).toBe('translate(1.7 3.5)');
	});

	it('centers captions, mute, and fullscreen artwork in 20 by 20 symbols', () => {
		const document = new DOMParser().parseFromString(sprite, 'image/svg+xml');
		const captions = document.querySelector('#icon-captions');
		const activeCaptions = document.querySelector('#icon-captions-active');
		const mute = document.querySelector('#icon-mute');
		const fullscreen = document.querySelector('#icon-fullscreen');

		expect(captions.querySelector('g').getAttribute('transform')).toBe('translate(1 3)');
		expect(activeCaptions.querySelector('g').getAttribute('transform')).toBe('translate(.5 1.25)');
		expect(mute.querySelector('g').getAttribute('transform')).toBe('translate(1.396 1.073)');
		expect(fullscreen.querySelector('path').getAttribute('transform')).toBe('translate(1.1 1.1)');
	});

	it('shares the control-bar vertical offsets in both CSS variants', () => {
		['mediaelementplayer.css', 'mediaelementplayer-legacy.css'].forEach(fileName => {
			const css = readFileSync(resolve(process.cwd(), `src/css/${fileName}`), 'utf8');

			expect(css).toMatch(/padding:\s*0\.9375rem\s+0\.375rem\s+0;/);
			expect(css).toMatch(/captions-button svg\s*\{[^}]*padding-top:\s*0;/);
		});
	});
});
