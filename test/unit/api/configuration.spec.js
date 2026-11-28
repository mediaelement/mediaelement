'use strict';

import {describe, expect, it, vi} from 'vitest';
import MediaElement from '../../../src/js/core/mediaelement';
import {config} from '../../../src/js/player';
import '../../../src/js/features/fullscreen';
import '../../../src/js/features/tracks';
import '../../../src/js/features/volume';
import '../../../src/js/features/progress';
import '../../../src/js/features/time';
import '../../../src/js/features/playpause';

describe('Configuration', () => {
	describe('Standalone', () => {
		it('exposes standalone defaults and callback options', () => {
			document.body.innerHTML = '';
			const node = document.createElement('video');
			node.id = 'standalone-options';
			document.body.appendChild(node);
			const success = vi.fn();
			const error = vi.fn();

			const media = new MediaElement(node, {
				renderers: [],
				fakeNodeName: 'div',
				iconSprite: 'custom-controls.svg',
				dailymotion: {lang: 'en'},
				dash: {debug: true},
				facebook: {lang: 'en'},
				hls: {path: '/hls.js'},
				youtube: {nocookie: true},
				success,
				error
			}, [{src: 'http://localhost/media.api', type: 'video/api-test'}]);

			expect(media.options.renderers).toEqual([]);
			expect(media.options.fakeNodeName).toBe('div');
			expect(media.options.iconSprite).toBe('custom-controls.svg');
			expect(media.options.dailymotion).toEqual({lang: 'en'});
			expect(media.options.dash).toEqual({debug: true});
			expect(media.options.facebook).toEqual({lang: 'en'});
			expect(media.options.hls).toEqual({path: '/hls.js'});
			expect(media.options.youtube).toEqual({nocookie: true});
			expect(success).toHaveBeenCalledWith(media, node);
		});
	});

	describe('MediaElementPlayer', () => {
		it('exposes documented player defaults', () => {
			expect(config).toMatchObject({
				defaultSeekBackwardInterval: expect.any(Function),
				defaultSeekForwardInterval: expect.any(Function),
				poster: '',
				showPosterWhenEnded: false,
				showPosterWhenPaused: false,
				defaultVideoWidth: 480,
				defaultVideoHeight: 270,
				videoWidth: -1,
				videoHeight: -1,
				defaultAudioWidth: 400,
				defaultAudioHeight: 40,
				setDimensions: true,
				audioWidth: -1,
				audioHeight: -1,
				loop: false,
				autoRewind: true,
				enableAutosize: true,
				timeFormat: '',
				alwaysShowHours: false,
				showTimecodeFrameCount: false,
				framesPerSecond: 25,
				alwaysShowControls: false,
				hideVideoControlsOnLoad: false,
				hideVideoControlsOnPause: false,
				clickToPlayPause: true,
				controlsTimeoutDefault: 1500,
				controlsTimeoutMouseEnter: 2500,
				controlsTimeoutMouseLeave: 1000,
				iPadUseNativeControls: false,
				iPhoneUseNativeControls: false,
				AndroidUseNativeControls: false,
				useDefaultControls: false,
				isVideo: true,
				stretching: 'auto',
				classPrefix: 'mejs__',
				enableKeyboard: true,
				pauseOtherPlayers: true,
				secondsDecimalLength: 0,
				customError: null,
				hideScreenReaderTitle: false,
				hideVolumeOnTouchDevices: true,
				hideCaptionsButtonWhenEmpty: true,
				toggleCaptionsButtonWhenOnlyOne: false,
				defaultTrackLine: -3,
				autoplayCaptionLanguage: null,
				chaptersLanguage: null,
				tracksText: null,
				chaptersText: null,
				muteText: null,
				unmuteText: null,
				allyVolumeControlText: null,
				audioVolume: 'horizontal',
				videoVolume: 'vertical',
				startVolume: 0.8,
				enableProgressTooltip: true,
				useSmoothHover: true,
				forceLive: false,
				duration: 0,
				timeAndDurationSeparator: '<span> | </span>',
				usePluginFullScreen: true,
				useFakeFullscreen: false
			});
		});

		it('calculates seek intervals from media duration', () => {
			const media = {getDuration: () => 200};
			expect(config.defaultSeekBackwardInterval(media)).toBe(10);
			expect(config.defaultSeekForwardInterval(media)).toBe(10);
		});
	});
});
