'use strict';

import {vi} from 'vitest';
import mejs from '../../../src/js/core/mejs';
import MediaElement from '../../../src/js/core/mediaelement';
import {renderer} from '../../../src/js/core/renderer';
import '../../../src/js/renderers/html5';

export function stubNativeMedia() {
	Object.defineProperty(HTMLMediaElement.prototype, 'canPlayType', {
		configurable: true,
		value: vi.fn((type) => type === 'video/mp4' || type === 'video/api-test' ? 'probably' : '')
	});
	Object.defineProperty(HTMLMediaElement.prototype, 'load', {
		configurable: true,
		value: vi.fn()
	});
	Object.defineProperty(HTMLMediaElement.prototype, 'play', {
		configurable: true,
		value: vi.fn(() => Promise.resolve())
	});
	Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
		configurable: true,
		value: vi.fn()
	});
}

export function createMockRenderer() {
	return {
		name: 'api_mock',
		options: {prefix: 'api_mock'},
		canPlayType: (type) => type === 'video/api-test' || type === 'video/mp4' ? 'probably' : '',
		create: (mediaElement) => {
			const node = mediaElement.originalNode;
			const values = {
				src: 'http://localhost/media.api',
				currentTime: 12,
				duration: 120,
				volume: 0.5,
				muted: false,
				paused: true,
				ended: false,
				readyState: 4
			};

			for (const prop of mejs.html5media.properties) {
				node[`get${prop.substring(0, 1).toUpperCase()}${prop.substring(1)}`] = () =>
					Object.prototype.hasOwnProperty.call(values, prop) ? values[prop] : null;
				node[`set${prop.substring(0, 1).toUpperCase()}${prop.substring(1)}`] = (value) => {
					values[prop] = value;
				};
			}
			node.getSrc = () => values.src;
			node.setSrc = (value) => {
				values.src = typeof value === 'string' ? value : value.src;
			};
			for (const method of mejs.html5media.methods) {
				node[method] = vi.fn(() => method === 'canPlayType' ? 'probably' : undefined);
			}
			node.setSize = vi.fn();
			node.destroy = vi.fn();
			node.hide = vi.fn();
			node.show = vi.fn();
			node.pause = vi.fn();
			return node;
		}
	};
}

export function setupMockRenderer() {
	document.body.innerHTML = '';
	const mockRenderer = createMockRenderer();
	renderer.renderers[mockRenderer.name] = mockRenderer;
	if (!renderer.order.includes(mockRenderer.name)) {
		renderer.order = renderer.order.concat(mockRenderer.name);
	}
	return mockRenderer;
}

export function createMedia(mockRenderer, sources) {
	const node = document.createElement('video');
	document.body.appendChild(node);
	return new MediaElement(node, {renderers: [mockRenderer.name]}, sources || [
		{src: 'http://localhost/media.api', type: 'video/api-test'}
	]);
}
