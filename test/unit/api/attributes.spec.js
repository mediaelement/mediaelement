'use strict';

import {beforeEach, describe, expect, it} from 'vitest';
import MediaElement from '../../../src/js/core/mediaelement';
import {setupMockRenderer} from './helpers';

describe('Attributes', () => {
	let mockRenderer;

	beforeEach(() => {
		mockRenderer = setupMockRenderer();
	});

	it('preserves all documented media attributes on the original node', () => {
		const node = document.createElement('video');
		node.id = 'all-attributes';
		node.className = 'player';
		node.autoplay = true;
		node.controls = true;
		node.crossOrigin = 'anonymous';
		node.height = 360;
		node.loop = true;
		node.muted = true;
		node.playsInline = true;
		node.poster = '/poster.jpg';
		node.preload = 'metadata';
		node.src = 'http://localhost/media.api-test';
		node.style.maxWidth = '100%';
		node.tabIndex = -1;
		node.title = 'MediaElement';
		node.width = 640;
		document.body.appendChild(node);

		const media = new MediaElement(node, {renderers: [mockRenderer.name]}, [
			{src: 'http://localhost/media.api-test', type: 'video/api-test'}
		]);

		expect(media.originalNode.className).toBe('player');
		expect(media.originalNode.autoplay).toBe(true);
		expect(media.originalNode.controls).toBe(true);
		expect(media.originalNode.crossOrigin).toBe('anonymous');
		expect(media.originalNode.height).toBe(360);
		expect(media.originalNode.loop).toBe(true);
		expect(media.originalNode.muted).toBe(true);
		expect(media.originalNode.playsInline).toBe(true);
		expect(media.originalNode.poster).toBe('http://localhost/poster.jpg');
		expect(media.originalNode.preload).toBe('metadata');
		expect(media.originalNode.style.maxWidth).toBe('100%');
		expect(media.originalNode.tabIndex).toBe(-1);
		expect(media.originalNode.title).toBe('MediaElement');
		expect(media.originalNode.width).toBe(640);
	});

	it('creates an id when the original node has none', () => {
		const node = document.createElement('video');
		document.body.appendChild(node);

		new MediaElement(node, {renderers: [mockRenderer.name]}, [
			{src: 'http://localhost/media.api', type: 'video/api-test'}
		]);

		expect(node.id).toMatch(/^mejs_/);
	});

	it('applies preload=none to native video and audio elements when omitted', () => {
		for (const tagName of ['video', 'audio']) {
			const node = document.createElement(tagName);
			document.body.appendChild(node);
			new MediaElement(node, {renderers: [mockRenderer.name]}, [
				{src: 'http://localhost/media.api', type: 'video/api-test'}
			]);
			expect(node.getAttribute('preload')).toBe('none');
		}
	});
});
