'use strict';

import {afterEach, describe, expect, it, vi} from 'vitest';

describe('iOS detection', () => {
	const macSafari = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15';

	function detect(userAgent, platform, maxTouchPoints) {
		vi.stubGlobal('navigator', {userAgent, platform, maxTouchPoints});
		vi.stubGlobal('mejs', {});
		return vi.importActual('../../src/js/utils/constants');
	}

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.resetModules();
	});

	it('recognizes desktop Safari on iPad', async () => {
		const flags = await detect(macSafari, 'MacIntel', 5);

		expect(flags.IS_IPAD).toBe(true);
		expect(flags.IS_IOS).toBe(true);
		expect(window.mejs.Features.isiPad).toBe(true);
		expect(window.mejs.Features.isiOS).toBe(true);
	});

	it.each([
		[macSafari, 'MacIntel', 0],
		[macSafari, 'MacIntel', 1],
		[macSafari, 'Win32', 10],
		['Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Safari/537.36', 'Linux armv8l', 5],
		['Mozilla/5.0 (Macintosh; Android 14) Safari/537.36', 'MacIntel', 5],
		['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0 Safari/537.36', 'MacIntel', 5]
	])('rejects %s on %s with %i touch points', async (ua, platform, points) => {
		const flags = await detect(ua, platform, points);

		expect(flags.IS_IPAD).toBe(false);
		expect(flags.IS_IOS).toBe(false);
	});

	it.each(['iPad', 'iPhone', 'iPod'])('preserves %s user agents', async (device) => {
		const flags = await detect(`Mozilla/5.0 (${device}; CPU OS like Mac OS X)`, device, 0);

		expect(flags.IS_IPAD).toBe(device === 'iPad');
		expect(flags.IS_IPHONE).toBe(device === 'iPhone');
		expect(flags.IS_IPOD).toBe(device === 'iPod');
		expect(flags.IS_IOS).toBe(true);
		expect(window.mejs.Features.isiOS).toBe(device !== 'iPod');
	});

	it('keeps the MSStream exclusion for desktop-style user agents', async () => {
		vi.stubGlobal('MSStream', {});
		const flags = await detect(macSafari, 'MacIntel', 5);

		expect(flags.IS_IPAD).toBe(false);
		expect(flags.IS_IOS).toBe(false);
	});
});
