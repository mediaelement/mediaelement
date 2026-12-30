'use strict';

import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import MediaElementPlayer from '../../src/js/player';
import '../../src/js/features/tracks';
import {stubNativeMedia} from './api/helpers';

describe('Tracks menus', () => {
	let player;

	beforeEach(() => {
		stubNativeMedia();
		vi.useFakeTimers();
		const node = document.createElement('video');
		node.src = 'http://localhost/media.mp4';
		for (const kind of ['subtitles', 'chapters']) {
			const track = document.createElement('track');
			track.setAttribute('kind', kind);
			track.setAttribute('srclang', 'en');
			track.setAttribute('src', `/${kind}.vtt`);
			node.appendChild(track);
		}
		document.body.appendChild(node);
		player = new MediaElementPlayer(node, {
			features: ['tracks'],
			renderers: ['html5'],
			enableKeyboard: false
		});
		// Chapters are drawn from loaded cues, which jsdom does not provide
		player.chaptersButton.querySelector('ul').innerHTML = '<li><input type="radio"></li>';
		player.captionsButton.querySelectorAll('input').forEach((input) => {
			input.disabled = false;
		});
	});

	afterEach(() => {
		vi.useRealTimers();
		document.body.innerHTML = '';
	});

	for (const name of ['captions', 'chapters']) {
		it(`keeps the ${name} menu open until focus leaves it`, () => {
			const container = player[`${name}Button`];
			const menu = container.querySelector(`.mejs__${name}-selector`);
			const isHidden = () => {
				vi.runAllTimers();
				return menu.classList.contains('mejs__offscreen');
			};

			container.querySelector('button').focus();
			expect(isHidden()).toBe(false);

			container.querySelector('input').focus();
			expect(isHidden()).toBe(false);

			container.querySelector('input').blur();
			expect(isHidden()).toBe(true);
		});

		it(`hides the ${name} menu when the mouse leaves it`, () => {
			const container = player[`${name}Button`];
			const menu = container.querySelector(`.mejs__${name}-selector`);

			container.dispatchEvent(new MouseEvent('mouseenter'));
			expect(menu.classList.contains('mejs__offscreen')).toBe(false);

			container.dispatchEvent(new MouseEvent('mouseleave'));
			vi.runAllTimers();
			expect(menu.classList.contains('mejs__offscreen')).toBe(true);
		});
	}
});
