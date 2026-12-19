'use strict';

import {beforeEach, describe, expect, it, vi} from 'vitest';
import mejs from '../../../src/js/core/mejs';
import MediaElementPlayer from '../../../src/js/player';
import MediaElement from '../../../src/js/core/mediaelement';
import {createMedia, setupMockRenderer, stubNativeMedia} from './helpers';

describe('Properties', () => {
	let mockRenderer;

	beforeEach(() => {
		mockRenderer = setupMockRenderer();
	});

	it('defines every documented HTML5 media property', () => {
		const properties = [
			'autoplay', 'buffered', 'controls', 'currentSrc', 'currentTime', 'defaultPlaybackRate',
			'duration', 'ended', 'error', 'loop', 'muted', 'networkState', 'paused', 'playbackRate',
			'played', 'preload', 'readyState', 'seekable', 'seeking', 'src', 'volume',
			'bufferedBytes', 'bufferedTime', 'initialTime', 'startOffsetTime'
		];
		for (const property of properties) {
			expect(mejs.html5media.properties).toContain(property);
		}
	});

	it('gets and sets every documented writable wrapper property', () => {
		stubNativeMedia();
		const node = document.createElement('video');
		node.src = 'http://localhost/media.mp4';
		document.body.appendChild(node);
		const media = new MediaElement(node, {renderers: ['html5']}, [
			{src: 'http://localhost/media.mp4', type: 'video/mp4'}
		]);
		const writableValues = {
			autoplay: true,
			controls: true,
			currentTime: 31,
			defaultPlaybackRate: 1.5,
			loop: true,
			muted: true,
			playbackRate: 1.25,
			preload: 'metadata',
			volume: 0.35
		};
		for (const [property, value] of Object.entries(writableValues)) {
			media[property] = value;
			expect(media[property]).toBe(value);
		}
	});

	it('gets every documented read-only wrapper property', () => {
		const media = createMedia(mockRenderer);
		const readValues = {
			buffered: null,
			currentSrc: null,
			duration: 120,
			ended: false,
			error: null,
			networkState: null,
			paused: true,
			played: null,
			readyState: 4,
			seekable: null,
			seeking: null,
			bufferedBytes: null,
			bufferedTime: null,
			initialTime: null,
			startOffsetTime: null
		};
		for (const [property, value] of Object.entries(readValues)) {
			expect(media[property]).toBe(value);
		}
	});

	it('delegates documented player properties through player.proxy', () => {
		const proxy = {
			paused: true,
			muted: false,
			ended: false,
			readyState: 4,
			currentTime: 10,
			duration: 60,
			volume: 0.8,
			src: 'http://localhost/a.mp4',
			setMuted: vi.fn(),
			setSrc: vi.fn(),
			getVolume: vi.fn(() => 0.8),
			getSrc: vi.fn(() => 'http://localhost/a.mp4')
		};
		const player = Object.create(MediaElementPlayer.prototype);
		player.proxy = proxy;

		expect(player.paused).toBe(true);
		expect(player.muted).toBe(false);
		expect(player.ended).toBe(false);
		expect(player.readyState).toBe(4);
		expect(player.currentTime).toBe(10);
		expect(player.duration).toBe(60);
		expect(player.volume).toBe(0.8);
		expect(player.src).toBe('http://localhost/a.mp4');

		player.muted = false;
		expect(proxy.setMuted).toHaveBeenCalledWith(false);
		player.src = 'http://localhost/b.mp4';
		expect(proxy.setSrc).toHaveBeenCalledWith('http://localhost/b.mp4');
	});

	it('records seekUserInteraction for player currentTime setters', () => {
		const proxy = {setCurrentTime: vi.fn(), currentTime: 10};
		const player = Object.create(MediaElementPlayer.prototype);
		player.proxy = proxy;

		player.setCurrentTime(25, true);
		expect(player.seekUserInteraction).toBe(true);
		expect(proxy.setCurrentTime).toHaveBeenCalledWith(25);
	});

	it('records playUserInteraction and pauseUserInteraction for playback methods', () => {
		const proxy = {
			play: vi.fn(() => Promise.resolve()),
			pause: vi.fn()
		};
		const player = Object.create(MediaElementPlayer.prototype);
		player.proxy = proxy;

		player.play(true);
		expect(player.playUserInteraction).toBe(true);
		expect(proxy.play).toHaveBeenCalledTimes(1);

		player.pause(true);
		expect(player.pauseUserInteraction).toBe(true);
		expect(proxy.pause).toHaveBeenCalledTimes(1);

		player.play();
		expect(player.playUserInteraction).toBe(false);
		player.pause();
		expect(player.pauseUserInteraction).toBe(false);
	});
});
