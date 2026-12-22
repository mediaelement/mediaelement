'use strict';

import {describe, expect, it, vi} from 'vitest';
import MediaElementPlayer from '../../src/js/player';
import '../../src/js/features/tracks';
import {stubNativeMedia} from './api/helpers';

describe('Tracks', () => {
	it('initializes a track without srclang', () => {
		stubNativeMedia();
		const node = document.createElement('video');
		node.src = 'http://localhost/media.mp4';
		const track = document.createElement('track');
		track.setAttribute('kind', 'chapters');
		track.setAttribute('label', 'Chapters');
		track.setAttribute('src', '/chapters.vtt');
		node.appendChild(track);
		document.body.appendChild(node);

		const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
		try {
			const player = new MediaElementPlayer(node, {
				features: ['tracks'],
				renderers: ['html5'],
				enableKeyboard: false
			});

			expect(errorSpy).not.toHaveBeenCalled();
			expect(player.tracks).toHaveLength(1);
			expect(player.tracks[0].srclang).toBe('');
			expect(player.chaptersButton).toBeTruthy();
		} finally {
			errorSpy.mockRestore();
		}
	});
});
