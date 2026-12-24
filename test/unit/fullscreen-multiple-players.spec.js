'use strict';

import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {stubNativeMedia} from './api/helpers';

// The fullscreen support is detected on import, so the stubs must be in place before the player is loaded
vi.hoisted(() => {
	HTMLElement.prototype.webkitRequestFullScreen = () => {
		document.webkitIsFullScreen = true;
	};
	document.webkitCancelFullScreen = () => {
		document.webkitIsFullScreen = false;
	};
	document.webkitIsFullScreen = false;
});

import MediaElementPlayer from '../../src/js/player';
import '../../src/js/features/fullscreen';

function createPlayer(width, height) {
	const node = document.createElement('video');
	node.src = 'http://localhost/media.mp4';
	node.setAttribute('width', width);
	node.setAttribute('height', height);
	document.body.appendChild(node);

	const player = new MediaElementPlayer(node, {
		features: ['fullscreen'],
		renderers: ['html5'],
		stretching: 'none'
	});
	player.setPlayerSize(width, height);
	return player;
}

function getSize(player) {
	const {width, height} = player.getElement(player.container).style;
	return [width, height];
}

describe('Fullscreen with multiple players', () => {
	let active, other;

	beforeEach(() => {
		stubNativeMedia();
		vi.stubGlobal('screen', {width: 1600, height: 1000});
		document.body.innerHTML = '';
		active = createPlayer(640, 360);
		other = createPlayer(320, 180);
	});

	afterEach(() => {
		document.webkitIsFullScreen = false;
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('only resizes the player that is in fullscreen', () => {
		active.enterFullScreen();
		expect(document.webkitIsFullScreen).toBe(true);
		active.globalResizeCallback();
		other.globalResizeCallback();

		expect(getSize(active)).toEqual(['1600px', '1000px']);
		expect(getSize(other)).toEqual(['320px', '180px']);

		active.exitFullScreen();
		other.globalResizeCallback();

		expect(getSize(other)).toEqual(['320px', '180px']);
	});

	it('only exits fullscreen on the active player when pressing Escape', () => {
		active.enterFullScreen();
		// Browsers leave fullscreen asynchronously, so it is still on when the other player gets the event
		vi.spyOn(document, 'webkitCancelFullScreen').mockImplementation(() => {});
		active.exitFullscreenCallback({keyCode: 27});
		other.exitFullscreenCallback({keyCode: 27});

		expect(active.isFullScreen).toBe(false);
		expect(getSize(other)).toEqual(['320px', '180px']);
	});
});
