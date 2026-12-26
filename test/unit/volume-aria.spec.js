'use strict';

import {describe, expect, it} from 'vitest';
import MediaElementPlayer from '../../src/js/player';
import {createEvent} from '../../src/js/utils/general';
import {stubNativeMedia} from './api/helpers';
import '../../src/js/features/volume';

describe('Volume', () => {
	it.each(['vertical', 'horizontal'])('announces the %s slider as 0 while the player is muted', (videoVolume) => {
		stubNativeMedia();
		document.body.innerHTML = '';
		const node = document.createElement('video');
		node.src = 'http://localhost/media.mp4';
		document.body.appendChild(node);

		const player = new MediaElementPlayer(node, {
			features: ['volume'],
			renderers: ['html5'],
			enableKeyboard: false,
			videoVolume
		});
		const container = player.getElement(player.container);
		const slider = container.querySelector('[role="slider"]');
		const status = container.querySelector('.mejs__volume-status');
		const muteButton = container.querySelector('.mejs__volume-button button');

		player.media.setVolume(0.35);
		player.media.dispatchEvent(createEvent('volumechange', player.media));
		expect(slider.getAttribute('aria-valuenow')).toBe('35');

		muteButton.click();
		expect(slider.getAttribute('aria-valuenow')).toBe('0');
		expect(slider.getAttribute('aria-valuetext')).toBe('0%');
		expect(status.textContent).toBe('Volume 0%');

		muteButton.click();
		expect(slider.getAttribute('aria-valuenow')).toBe('35');
		expect(slider.getAttribute('aria-valuetext')).toBe('35%');
		expect(status.textContent).toBe('Volume 35%');
	});
});
