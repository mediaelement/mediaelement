'use strict';

import {beforeEach, describe, expect, it, vi} from 'vitest';
import mejs from '../../../src/js/core/mejs';
import {createEvent} from '../../../src/js/utils/general';
import {createMedia, setupMockRenderer, stubNativeMedia} from './helpers';
import '../../../src/js/features/tracks';
import MediaElementPlayer from '../../../src/js/player';
import MediaElement from '../../../src/js/core/mediaelement';

describe('Events', () => {
	let mockRenderer;

	beforeEach(() => {
		mockRenderer = setupMockRenderer();
	});

	it('defines every documented media event', () => {
		const events = [
			'loadstart', 'durationchange', 'loadedmetadata', 'loadeddata', 'progress',
			'canplaythrough', 'canplay', 'suspend', 'abort', 'error', 'emptied', 'stalled',
			'timeupdate', 'seeking', 'seeked', 'play', 'playing', 'pause', 'waiting', 'ended',
			'ratechange', 'volumechange'
		];
		for (const event of events) {
			expect(mejs.html5media.events).toContain(event);
		}
		expect(typeof createEvent('captionschange', {})).toBe('object');
	});

	it('registers, dispatches, and removes media event listeners', () => {
		const media = createMedia(mockRenderer);
		const callback = vi.fn();
		const event = createEvent('timeupdate', media);

		media.addEventListener('timeupdate', callback);
		media.dispatchEvent(event);
		expect(callback).toHaveBeenCalledWith(event);
		expect(media.removeEventListener('timeupdate', callback)).toBe(true);
		media.dispatchEvent(event);
		expect(callback).toHaveBeenCalledTimes(1);
	});

	it('dispatches captionschange with the selected track', () => {
		const player = Object.create(MediaElementPlayer.prototype);
		player.options = {classPrefix: 'mejs__', toggleCaptionsButtonWhenOnlyOne: false};
		player.captionsButton = document.createElement('div');
		player.captionsButton.innerHTML =
			'<input type="radio" value="en">' +
			'<span class="mejs__captions-selector-label"></span>' +
			'<input type="radio" value="none">' +
			'<span class="mejs__captions-selector-label"></span>';
		player.tracks = [{trackId: 'en', kind: 'subtitles', srclang: 'en'}];
		player.selectedTrack = null;
		player.node = {textTracks: []};
		player.media = {dispatchEvent: vi.fn()};
		player.activateVideoTrack = vi.fn();
		player.deactivateVideoTracks = vi.fn();

		player.setTrack('en');
		expect(player.media.dispatchEvent).toHaveBeenCalledOnce();
		expect(player.selectedTrack).toEqual(player.tracks[0]);
	});

	it('dispatches control and fullscreen events on the player container', () => {
		const container = document.createElement('div');
		const callback = vi.fn();
		container.addEventListener('controlsshown', callback);
		container.addEventListener('controlshidden', callback);

		const controls = document.createElement('div');
		controls.className = 'mejs__controls';
		container.appendChild(controls);
		const player = Object.create(MediaElementPlayer.prototype);
		player.options = {classPrefix: 'mejs__', alwaysShowControls: false, hideVideoControlsOnLoad: false, hideVideoControlsOnPause: false};
		player.controlsAreVisible = false;
		player.controlsEnabled = true;
		player.isVideo = true;
		player.container = container;
		player.controls = controls;
		player.getElement = (element) => element;
		player.setControlsSize = vi.fn();

		player.showControls(false);
		expect(callback).toHaveBeenCalledOnce();
		player.hideControls(false, true);
		expect(callback).toHaveBeenCalledTimes(2);
	});

	it('exposes rendererready on the original media node', () => {
		stubNativeMedia();
		const node = document.createElement('video');
		const callback = vi.fn();
		node.addEventListener('rendererready', callback);
		document.body.appendChild(node);

		new MediaElement(node, {renderers: ['html5']}, [
			{src: 'http://localhost/media.mp4', type: 'video/mp4'}
		]);

		expect(callback).toHaveBeenCalledOnce();
		expect(callback.mock.calls[0][0].type).toBe('rendererready');
		expect(callback.mock.calls[0][0].detail.target).toBe(node);
	});
});
