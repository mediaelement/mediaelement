'use strict';

import {describe, expect, it} from 'vitest';
import MediaElementPlayer from '../../src/js/player';
import {createEvent} from '../../src/js/utils/general';
import {stubNativeMedia} from './api/helpers';
import '../../src/js/features/progress';

describe('Progress', () => {
	it('updates aria-valuemax when the duration becomes known after the controls are built', () => {
		stubNativeMedia();
		const node = document.createElement('video');
		node.src = 'http://localhost/media.mp4';
		document.body.appendChild(node);
		let duration = NaN;
		Object.defineProperty(node, 'duration', {configurable: true, get: () => duration});

		const player = new MediaElementPlayer(node, {
			features: ['progress'],
			renderers: ['html5'],
			enableKeyboard: false
		});
		const slider = player.slider;

		expect(slider).toBeTruthy();
		duration = 120;
		player.media.dispatchEvent(createEvent('durationchange', player.media));

		expect(slider.getAttribute('aria-valuemax')).toBe('120');
	});
});
