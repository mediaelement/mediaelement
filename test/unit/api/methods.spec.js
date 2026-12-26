'use strict';

import {beforeEach, describe, expect, it, vi} from 'vitest';
import mejs from '../../../src/js/core/mejs';
import MediaElementPlayer from '../../../src/js/player';
import '../../../src/js/features/fullscreen';
import '../../../src/js/features/tracks';
import '../../../src/js/features/volume';
import MediaElement from '../../../src/js/core/mediaelement';
import {createEvent} from '../../../src/js/utils/general';
import {setupMockRenderer, stubNativeMedia} from './helpers';

describe('Methods', () => {
	beforeEach(() => {
		document.body.innerHTML = '';
		document.body.removeAttribute('style');
	});

	it('defines every documented wrapper method', () => {
		for (const method of ['load', 'play', 'pause', 'canPlayType']) {
			expect(mejs.html5media.methods).toContain(method);
		}
	});

	it('delegates playback, volume, seek, source, and MIME methods', () => {
		stubNativeMedia();
		const node = document.createElement('video');
		node.src = 'http://localhost/media.mp4';
		node.canPlayType = vi.fn(() => 'probably');
		document.body.appendChild(node);
		const media = new MediaElement(node, {renderers: ['html5']}, [
			{src: 'http://localhost/media.mp4', type: 'video/mp4'}
		]);

		expect(media.canPlayType('video/mp4')).toBe('probably');
		expect(media.getSrc()).toBe('http://localhost/media.mp4');
		expect(media.load()).toBeUndefined();
		expect(media.play()).toBeInstanceOf(Promise);
		expect(media.pause()).toBeUndefined();
		expect(media.setMuted(true)).toBeUndefined();
		expect(media.muted).toBe(true);
		expect(media.setCurrentTime(44)).toBeUndefined();
		expect(media.currentTime).toBe(44);
		expect(media.getCurrentTime()).toBe(44);
		expect(media.setVolume(0.6)).toBeUndefined();
		expect(media.volume).toBe(0.6);
		expect(media.getVolume()).toBe(0.6);
	});

	it('sets src from a URL, source object, or source array', () => {
		stubNativeMedia();
		const node = document.createElement('video');
		document.body.appendChild(node);
		const media = new MediaElement(node, {renderers: ['html5']}, [
			{src: 'http://localhost/media.mp4', type: 'video/mp4'}
		]);

		media.setSrc('http://localhost/media.mp4');
		expect(media.getSrc()).toBe('http://localhost/media.mp4');
		media.setSrc({src: '/second.mp4', type: 'video/mp4'});
		expect(media.getSrc()).toBe('http://localhost/second.mp4');
		media.setSrc([
			{src: '/unsupported.api', type: 'video/unsupported'},
			{src: '/third.mp4', type: 'video/mp4'}
		]);
		expect(media.getSrc()).toBe('http://localhost/third.mp4');
		expect(node.src).toBe('http://localhost/third.mp4');
	});

	it('destroys the standalone wrapper and restores a clone', () => {
		stubNativeMedia();
		const host = document.createElement('div');
		const node = document.createElement('video');
		node.id = 'api-video';
		node.src = 'http://localhost/media.mp4';
		host.appendChild(node);
		document.body.appendChild(host);
		const media = new MediaElement(node, {renderers: ['html5']}, [
			{src: 'http://localhost/media.mp4', type: 'video/mp4'}
		]);

		media.destroy();
		const restored = host.querySelector('video');
		expect(restored).toBeTruthy();
		expect(restored).not.toBe(node);
		expect(restored.src).toBe('http://localhost/media.mp4');
		expect(host.querySelector('div')).toBeNull();
	});

	it('delegates documented player proxy methods', () => {
		const proxy = {
			play: vi.fn(() => Promise.resolve()),
			pause: vi.fn(),
			load: vi.fn(),
			currentTime: 10,
			setCurrentTime: vi.fn(),
			getCurrentTime: vi.fn(() => 10),
			duration: 60,
			getDuration: vi.fn(() => 60),
			setVolume: vi.fn(),
			getVolume: vi.fn(() => 0.8),
			setMuted: vi.fn(),
			setSrc: vi.fn(),
			getSrc: vi.fn(() => 'http://localhost/a.mp4'),
			canPlayType: vi.fn(() => 'probably')
		};
		const player = Object.create(MediaElementPlayer.prototype);
		player.proxy = proxy;

		expect(player.play()).toBeInstanceOf(Promise);
		expect(player.pause()).toBeUndefined();
		expect(player.load()).toBeUndefined();
		player.setCurrentTime(25);
		expect(player.getCurrentTime()).toBe(10);
		expect(player.getDuration()).toBe(60);
		player.setVolume(0.3);
		expect(player.getVolume()).toBe(0.8);
		player.setMuted(true);
		expect(proxy.setMuted).toHaveBeenCalledWith(true);
		player.setSrc('http://localhost/b.mp4');
		expect(proxy.setSrc).toHaveBeenCalledWith('http://localhost/b.mp4');
		expect(player.getSrc()).toBe('http://localhost/a.mp4');
		expect(player.canPlayType('video/mp4')).toBe('probably');
	});

	it('controls and pauses players that are built without custom controls', () => {
		stubNativeMedia();
		const createPlayer = (tagName, options) => {
			const node = document.createElement(tagName);
			node.src = 'http://localhost/media.mp4';
			document.body.appendChild(node);
			let paused = true;
			Object.defineProperty(node, 'paused', {configurable: true, get: () => paused});
			node.play = vi.fn(() => {
				paused = false;
				return Promise.resolve();
			});
			node.pause = vi.fn(() => {
				paused = true;
			});
			return new MediaElementPlayer(node, Object.assign({renderers: ['html5'], enableKeyboard: false}, options));
		};
		const bareAudio = createPlayer('audio', {features: []});
		const firstVideo = createPlayer('video', {features: []});
		const secondVideo = createPlayer('video', {features: []});

		bareAudio.play();
		expect(bareAudio.paused).toBe(false);
		firstVideo.play();
		secondVideo.media.dispatchEvent(createEvent('play', secondVideo.media));

		expect(bareAudio.paused).toBe(true);
		expect(firstVideo.paused).toBe(true);
	});

	it('ignores players that wait for their renderer when it pauses other players', () => {
		const mockRenderer = setupMockRenderer();
		const createRenderer = mockRenderer.create;
		mockRenderer.create = (mediaElement) => {
			mediaElement.promises.push(new Promise(() => {}));
			return createRenderer(mediaElement);
		};
		stubNativeMedia();
		const createPlayer = (renderer) => {
			const node = document.createElement('video');
			node.src = 'http://localhost/media.mp4';
			document.body.appendChild(node);
			return new MediaElementPlayer(node, {features: [], renderers: [renderer], enableKeyboard: false});
		};
		const waiting = createPlayer(mockRenderer.name);
		const other = createPlayer('html5');
		const playing = createPlayer('html5');
		other.proxy = {paused: false, ended: false, pause: vi.fn()};

		expect(waiting.proxy).toBe(null);
		playing.media.dispatchEvent(createEvent('play', playing.media));

		expect(other.proxy.pause).toHaveBeenCalledOnce();
	});

	it('shows, hides, enables, disables, and changes player controls', () => {
		const player = Object.create(MediaElementPlayer.prototype);
		player.options = {classPrefix: 'mejs__', stretching: 'none', setDimensions: false, alwaysShowControls: false};
		player.controlsAreVisible = false;
		player.controlsEnabled = true;
		player.isVideo = true;
		player.container = document.createElement('div');
		player.controls = document.createElement('div');
		player.controls.className = 'mejs__controls';
		player.container.appendChild(player.controls);
		player.container.className = 'mejs__container';
		player.getElement = (element) => element;
		player.setControlsSize = vi.fn();
		document.body.appendChild(player.container);

		player.showControls(false);
		expect(player.controlsAreVisible).toBe(true);
		player.hideControls(false, true);
		expect(player.controlsAreVisible).toBe(false);
		player.enableControls();
		expect(player.controlsEnabled).toBe(true);
		player.disableControls();
		expect(player.controlsEnabled).toBe(false);
	});

	it('keeps controls visible while the controls are hovered', () => {
		const player = Object.create(MediaElementPlayer.prototype);
		player.options = {
			classPrefix: 'mejs__',
			alwaysShowControls: false,
			hideVideoControlsOnLoad: false,
			hideVideoControlsOnPause: false
		};
		player.controlsAreVisible = true;
		player.controlsEnabled = true;
		player.isVideo = true;
		Object.defineProperties(player, {
			paused: {value: false, configurable: true},
			readyState: {value: 4, configurable: true},
			currentTime: {value: 5, configurable: true},
			ended: {value: false, configurable: true}
		});
		player.container = document.createElement('div');
		player.controls = document.createElement('div');
		player.controls.className = 'mejs__controls';
		player.controls.matches = vi.fn(() => true);
		player.container.appendChild(player.controls);
		player.getElement = (element) => element;
		player.setControlsSize = vi.fn();

		player.hideControls(false);

		expect(player.controls.matches).toHaveBeenCalledWith(':hover');
		expect(player.controlsAreVisible).toBe(true);
	});

	it('sets posters, changes skins, and resets player dimensions', () => {
		vi.useFakeTimers();
		const player = Object.create(MediaElementPlayer.prototype);
		player.options = {classPrefix: 'mejs__', setDimensions: true, stretching: 'none'};
		player.width = 480;
		player.height = 270;
		player.isVideo = true;
		player.isFullScreen = false;
		player.container = document.createElement('div');
		player.controls = document.createElement('div');
		player.layers = document.createElement('div');
		player.container.appendChild(player.controls);
		player.container.appendChild(player.layers);
		player.getElement = (element) => element;
		player.setDimensions = vi.fn();
		player.setControlsSize = vi.fn();

		player.setPoster('http://localhost/poster.jpg');
		const poster = player.container.querySelector('.mejs__poster');
		expect(poster.querySelector('img').getAttribute('src')).toBe('http://localhost/poster.jpg');
		player.setPoster('');
		expect(poster.style.backgroundImage).toBe('none');

		player.changeSkin('custom-skin');
		expect(player.container.className).toBe('mejs__container custom-skin');
		player.setPlayerSize(640, 360);
		player.resetSize();
		vi.advanceTimersByTime(50);
		expect(player.setDimensions).toHaveBeenCalledWith(640, 360);
		expect(player.setControlsSize).toHaveBeenCalled();
		vi.useRealTimers();
	});

	it('uses the aspect-ratio height when a 100% responsive player has no parent height', () => {
		document.body.style.width = '640px';
		document.body.style.height = '0';

		const container = document.createElement('div');
		const inner = document.createElement('div');
		const layers = document.createElement('div');
		const node = document.createElement('video');
		inner.className = 'mejs__inner';
		container.className = 'mejs__container';
		container.appendChild(inner);
		container.appendChild(layers);
		document.body.appendChild(container);

		Object.defineProperty(node, 'videoWidth', {configurable: true, value: 640});
		Object.defineProperty(node, 'videoHeight', {configurable: true, value: 360});

		const player = Object.create(MediaElementPlayer.prototype);
		player.options = {
			classPrefix: 'mejs__',
			enableAutosize: true,
			defaultVideoWidth: 480,
			defaultVideoHeight: 270
		};
		player.width = '100%';
		player.height = '100%';
		player.initialAspectRatio = 640 / 360;
		player.isVideo = true;
		player.container = container;
		player.layers = layers;
		player.node = node;
		player.media = {setSize: vi.fn()};
		player.getElement = (element) => element;

		player.setResponsiveMode();

		expect(container.style.width).toBe('640px');
		expect(container.style.height).toBe('360px');
		expect(player.media.setSize).toHaveBeenCalledWith(640, 360);
	});

	it('enters and exits fullscreen', () => {
		const container = document.createElement('div');
		const layers = document.createElement('div');
		layers.appendChild(document.createElement('div'));
		container.appendChild(layers);
		document.body.appendChild(container);
		const player = Object.create(MediaElementPlayer.prototype);
		player.options = {classPrefix: 'mejs__', setDimensions: false, useFakeFullscreen: false};
		player.isVideo = true;
		player.isFullScreen = false;
		player.fullscreenMode = 'fake';
		player.normalWidth = 640;
		player.normalHeight = 360;
		player.width = 640;
		player.height = 360;
		player.container = container;
		player.layers = layers;
		player.controls = document.createElement('div');
		player.fullscreenBtn = null;
		player.media = {rendererName: 'html5', setSize: vi.fn()};
		player.node = document.createElement('video');
		player.getElement = (element) => element;
		player.setControlsSize = vi.fn();
		player.setPlayerSize = vi.fn();

		player.enterFullScreen();
		expect(player.isFullScreen).toBe(true);
		player.exitFullScreen();
		expect(player.isFullScreen).toBe(false);
	});

	it('selects tracks, chapters, and subtitles', () => {
		const player = Object.create(MediaElementPlayer.prototype);
		player.tracks = [
			{trackId: 'en', kind: 'subtitles', label: 'English', srclang: 'en'},
			{trackId: 'chapters', kind: 'chapters', label: 'Chapter 1'},
			{trackId: 'cc', kind: 'captions', label: 'CC'}
		];
		expect(player.getTrackById('en')).toEqual(player.tracks[0]);
		expect(player.getTrackById('missing')).toBeUndefined();
		expect(player.getChapters()).toEqual([player.tracks[1]]);
		expect(player.getSubtitles()).toEqual([player.tracks[0], player.tracks[2]]);
	});

	it('defers track UI updates until the captions button is built', () => {
		const player = Object.create(MediaElementPlayer.prototype);
		const track = document.createElement('track');
		track.setAttribute('id', 'en');
		track.setAttribute('srclang', 'en');
		track.setAttribute('kind', 'subtitles');

		player.node = {textTracks: []};
		player.options = {classPrefix: 'mejs__', defaultTrackLine: null};
		player.tracks = [{trackId: 'en', kind: 'subtitles', srclang: 'en', isLoaded: false}];
		player.captionsButton = null;
		player.checkAllCaptionsLoadedOrError = vi.fn();

		expect(() => player.handleCaptionsLoaded(track)).not.toThrow();
		expect(player.tracks[0].isLoaded).toBe(true);
		expect(player.checkAllCaptionsLoadedOrError).toHaveBeenCalledOnce();
	});

	it('ignores track UI actions before their controls are built', () => {
		const player = Object.create(MediaElementPlayer.prototype);
		player.captionsButton = null;
		player.chaptersButton = null;
		player.options = {
			classPrefix: 'mejs__',
			autoplayCaptionLanguage: null,
			chaptersLanguage: null,
			toggleCaptionsButtonWhenOnlyOne: false
		};
		player.getSubtitles = vi.fn(() => [{trackId: 'en', srclang: 'en', isError: false, isLoaded: true}]);
		player.getChapters = vi.fn(() => [{trackId: 'chapters', srclang: 'en', isError: false, isLoaded: true}]);

		expect(() => player.enableTrackButton(player.getSubtitles()[0])).not.toThrow();
		expect(() => player.checkForAutoPlay()).not.toThrow();
		expect(() => player.removeTrackButton(player.getSubtitles()[0])).not.toThrow();
		expect(() => player.checkAllChaptersLoadedOrError()).not.toThrow();
	});

	it('renders the default and active captions icons and toggles the active state', () => {
		const player = Object.create(MediaElementPlayer.prototype);
		const controls = document.createElement('div');
		player.id = 'captions-player';
		player.trackFiles = [];
		player.node = document.createElement('video');
		player.media = {
			options: {iconSprite: '/build/mejs-controls.svg'},
			dispatchEvent: vi.fn()
		};
		player.options = {
			classPrefix: 'mejs__',
			tracksText: 'Captions',
			chaptersText: 'Chapters',
			toggleCaptionsButtonWhenOnlyOne: false,
			hideCaptionsButtonWhenEmpty: true
		};
		player.hideAllTracks = vi.fn();
		player.clearTrackHtml = vi.fn();
		player.addControlElement = vi.fn((element) => controls.appendChild(element));
		player.getSubtitles = vi.fn(() => player.tracks);
		player.getChapters = vi.fn(() => []);
		player.checkAllCaptionsLoadedOrError = vi.fn();
		player.checkAllChaptersLoadedOrError = vi.fn();
		player.activateVideoTrack = vi.fn();
		player.deactivateVideoTracks = vi.fn();

		player.buildtracks(player, controls);

		const icons = player.captionsButton.querySelectorAll('svg');
		expect(icons).toHaveLength(2);
		expect(icons[0].classList.contains('mejs__icon-captions')).toBe(true);
		expect(icons[1].classList.contains('mejs__icon-captions-active')).toBe(true);
		expect(icons[1].querySelector('use').getAttribute('xlink:href'))
			.toBe('/build/mejs-controls.svg#icon-captions-active');

		player.tracks = [{trackId: 'en', kind: 'subtitles', srclang: 'en'}];
		player.captionsButton.querySelector('ul').insertAdjacentHTML('beforeend',
			'<li><input type="radio" value="en"><label class="mejs__captions-selector-label">English</label></li>');

		player.setTrack('en');
		expect(player.captionsButton.classList.contains('mejs__captions-enabled')).toBe(true);
		player.setTrack('none');
		expect(player.captionsButton.classList.contains('mejs__captions-enabled')).toBe(false);
	});

	it('removes the player and restores the original node', () => {
		const host = document.createElement('div');
		const node = document.createElement('video');
		node.id = 'api-video';
		host.appendChild(node);
		document.body.appendChild(host);
		const container = document.createElement('div');
		host.appendChild(container);
		const player = Object.create(MediaElementPlayer.prototype);
		player.options = {features: [], classPrefix: 'mejs__', setDimensions: false, stretching: 'none'};
		player.isDynamic = true;
		player.node = node;
		player.media = {rendererName: 'html5', originalNode: node, renderer: null, canPlayType: vi.fn(() => ''), player};
		player.container = container;
		player.getElement = (element) => element;
		player.setPlayerSize = vi.fn();
		player.globalUnbind = vi.fn();

		player.remove();
		expect(host.querySelector('video')).toBe(node);
		expect(host.querySelector('.mejs__container')).toBeNull();
		expect(player.media.player).toBeUndefined();
	});
});
