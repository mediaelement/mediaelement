const { test, expect, devices } = require('@playwright/test');

async function waitForPlayers(page) {
  await page.waitForFunction(() => {
    const containers = [
      '#player1-container .mejs__container',
      '#player-dash-container .mejs__container',
      '#player2-container .mejs__container'
    ];

    return containers.every((selector) => {
      const container = document.querySelector(selector);
      return container &&
        window.mejs &&
        window.mejs.players &&
        window.mejs.players[container.id];
    });
  });
}

async function openDemo(page, query = '') {
  await page.goto(query);
  await waitForPlayers(page);
}

test('detects iPhone user agents', async ({ browser, browserName }, testInfo) => {
  test.skip(browserName !== 'chromium', 'iPhone device emulation is Chromium-only');

  const context = await browser.newContext({
    ...devices['iPhone 13'],
    baseURL: testInfo.project.use.baseURL
  });
  const page = await context.newPage();

  try {
    await openDemo(page);

    const result = await page.evaluate(() => ({
      userAgent: navigator.userAgent,
      isiPhone: window.mejs.Features.isiPhone,
      isiOS: window.mejs.Features.isiOS
    }));

    expect(result.userAgent).toMatch(/iPhone/i);
    expect(result.isiPhone).toBe(true);
    expect(result.isiOS).toBe(true);
  } finally {
    await context.close();
  }
});

async function getPlayers(page) {
  return page.evaluate(() => {
    const getPlayer = (selector) => {
      const container = document.querySelector(selector);
      return window.mejs.players[container.id];
    };

    window.e2eVideo = getPlayer('#player1-container .mejs__container');
    window.e2eDash = getPlayer('#player-dash-container .mejs__container');
    window.e2eAudio = getPlayer('#player2-container .mejs__container');
  });
}

test.beforeEach(async ({ page }) => {
  await openDemo(page);
  await getPlayers(page);
});

test('initializes video, DASH, and audio players with controls', async ({ page }) => {
  await expect(page.locator('#player1-container .mejs__container')).toBeVisible();
  await expect(page.locator('#player-dash-container .mejs__container')).toBeVisible();
  await expect(page.locator('#player2-container .mejs__container')).toBeVisible();

  await expect(page.locator('#player1-container .mejs__playpause-button')).toBeVisible();
  await expect(page.locator('#player1-container .mejs__volume-button')).toBeVisible();
  await expect(page.locator('#player1-container .mejs__time-slider')).toBeVisible();
  await expect(page.locator('#player1-container .mejs__fullscreen-button')).toBeVisible();
  await expect(page.locator('#player1-container .mejs__captions-button')).toBeVisible();
  await expect(page.locator('#player1-container .mejs__chapters-button')).toBeVisible();
  await expect(page.locator('#player1-container .mejs__playpause-button .mejs__icon-play use')).toHaveAttribute(
  	'xlink:href',
  	/(?:^|\/)mejs-controls\.svg#icon-play$/
  );
  await expect(page.locator('#player1-container .mejs__playpause-button .mejs__icon-play')).toBeVisible();

  await expect(page.locator('#player2-container .mejs__playpause-button')).toBeVisible();
  await expect(page.locator('#player2-container .mejs__volume-button')).toBeVisible();
});

test('vertically aligns control-bar icons, time text, and slider', async ({ page }) => {
  const spread = await page.evaluate(() => {
    const root = document.querySelector('#player1-container');
    const elements = [
      root.querySelector('.mejs__time-rail'),
      root.querySelector('.mejs__time-total'),
      root.querySelector('.mejs__currenttime'),
      root.querySelector('.mejs__duration'),
      root.querySelector('.mejs__chapters-button use'),
      root.querySelector('.mejs__captions-button use'),
      root.querySelector('.mejs__volume-button use'),
      root.querySelector('.mejs__fullscreen-button use'),
      ...root.querySelectorAll('.mejs__button svg')
    ].filter((element) => {
      if (!element || !element.getClientRects().length) {
        return false;
      }
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });

    const visibleElements = elements.filter((element) => getComputedStyle(element).display !== 'none');
    const centers = visibleElements.map((element) => {
      const rect = element.getBoundingClientRect();
      return rect.top + (rect.height / 2);
    });

    return Math.max(...centers) - Math.min(...centers);
  });

  expect(spread).toBeLessThanOrEqual(1);
});

test('plays and pauses the video and audio players', async ({ page }) => {
  const videoButton = page.locator('#player1-container .mejs__playpause-button button');
  await videoButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.paused)).toBe(false);
  await expect.poll(() => page.evaluate(() => window.e2eVideo.playUserInteraction)).toBe(true);
  await expect(page.locator('#player1-container .mejs__playpause-button')).toHaveClass(/mejs__pause/);

  await videoButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.paused)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.e2eVideo.pauseUserInteraction)).toBe(true);
  await expect(page.locator('#player1-container .mejs__playpause-button')).toHaveClass(/mejs__play/);

  const audioButton = page.locator('#player2-container .mejs__playpause-button button');
  await audioButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eAudio.paused)).toBe(false);
  await expect.poll(() => page.evaluate(() => window.e2eAudio.playUserInteraction)).toBe(true);
  await audioButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eAudio.paused)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.e2eAudio.pauseUserInteraction)).toBe(true);

  await page.evaluate(() => window.e2eVideo.play());
  await expect.poll(() => page.evaluate(() => window.e2eVideo.playUserInteraction)).toBe(false);
  await page.evaluate(() => window.e2eVideo.pause());
  await expect.poll(() => page.evaluate(() => window.e2eVideo.pauseUserInteraction)).toBe(false);
});

test('plays and pauses with Space from the video player container', async ({ page }) => {
  const container = page.locator('#player1-container .mejs__container');
  await container.focus();

  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => window.e2eVideo.paused)).toBe(false);
  await expect.poll(() => page.evaluate(() => window.e2eVideo.playUserInteraction)).toBe(true);

  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => window.e2eVideo.paused)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.e2eVideo.pauseUserInteraction)).toBe(true);
});

test('keeps controls visible while hovered and hides them after the pointer leaves', async ({ page }) => {
  const controls = page.locator('#player1-container .mejs__controls');
  const playButton = page.locator('#player1-container .mejs__playpause-button button');

  await page.evaluate(() => {
    window.e2eVideo.options.controlsTimeoutMouseEnter = 500;
    window.e2eVideo.options.controlsTimeoutMouseLeave = 500;
  });

  await controls.hover();
  await playButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.paused)).toBe(false);

  await page.waitForTimeout(900);
  await expect.poll(() => page.evaluate(() => window.e2eVideo.controlsAreVisible)).toBe(true);
  await expect(controls).not.toHaveClass(/mejs__offscreen/);

  await page.mouse.move(0, 0);
  await expect.poll(() => page.evaluate(() => window.e2eVideo.controlsAreVisible)).toBe(false);
  await expect(controls).toHaveClass(/mejs__offscreen/);
});

test('changes mute and volume state', async ({ page }) => {
  const muteButton = page.locator('#player1-container .mejs__mute button');
  const describedBy = await muteButton.getAttribute('aria-describedby');
  expect(describedBy).toBeTruthy();
  await expect(page.locator(`#${describedBy}`)).toHaveCount(1);

  await muteButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.muted)).toBe(true);
  await expect(page.locator('#player1-container .mejs__unmute button')).toBeVisible();

  await page.locator('#player1-container .mejs__unmute button').click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.muted)).toBe(false);

  await page.evaluate(() => window.e2eVideo.setVolume(0.35));
  await expect.poll(() => page.evaluate(() => window.e2eVideo.volume)).toBe(0.35);
  await expect(page.locator('#player1-container .mejs__volume-status')).toHaveText('Volume 35%');

  const audioMuteButton = page.locator('#player2-container .mejs__mute button');
  const audioDescribedBy = await audioMuteButton.getAttribute('aria-describedby');
  expect(audioDescribedBy).toBeTruthy();
  expect(audioDescribedBy).not.toBe(describedBy);
  await expect(page.locator(`#${audioDescribedBy}`)).toHaveCount(1);
  await expect(page.locator('#player2-container .mejs__volume-status')).toHaveAttribute('role', 'status');
});

test('changes current time programmatically', async ({ page }) => {
  await page.evaluate(() => {
    window.e2eVideo.setSrc('/media/big_buck_bunny.mp4');
    window.e2eVideo.load();
  });
  await expect.poll(() => page.evaluate(() => window.e2eVideo.media.readyState)).toBeGreaterThanOrEqual(1);

  await page.evaluate(() => window.e2eVideo.setCurrentTime(5));
  await expect.poll(() => page.evaluate(() => window.e2eVideo.currentTime)).toBeGreaterThanOrEqual(5);
  await expect(page.locator('#player1-container .mejs__time-slider')).toHaveAttribute('aria-valuetext', '5 seconds');

  const duration = await page.evaluate(() => window.e2eVideo.duration);
  expect(duration).toBeGreaterThan(5);
});

test('changes current time by clicking the time rail', async ({ page }) => {
  await page.evaluate(() => {
    window.e2eVideo.setSrc('/media/big_buck_bunny.mp4');
    window.e2eVideo.load();
  });
  await expect.poll(() => page.evaluate(() => window.e2eVideo.media.readyState)).toBeGreaterThanOrEqual(1);

  const slider = page.locator('#player1-container .mejs__time-slider');
  const box = await slider.boundingBox();
  expect(box).not.toBeNull();

  await slider.click({
    position: {
      x: box.width * 0.5,
      y: box.height * 0.5
    }
  });

  await expect.poll(() => page.evaluate(() => window.e2eVideo.currentTime)).toBeGreaterThan(5);
  await expect(slider).toHaveAttribute('aria-valuenow', /^(?!0(?:\.0*)?$)/);
});

test('rewinds after the pause event following ended', async ({ page }) => {
  await page.evaluate(() => {
    window.e2eVideo.setSrc('/media/big_buck_bunny.mp4');
    window.e2eVideo.load();
  });
  await expect.poll(() => page.evaluate(() => window.e2eVideo.media.readyState)).toBeGreaterThanOrEqual(1);

  const callsAfterDispatch = await page.evaluate(() => {
    window.e2eRewindCalls = [];
    const setCurrentTime = window.e2eVideo.setCurrentTime.bind(window.e2eVideo);
    window.e2eVideo.setCurrentTime = (time, userInteraction) => {
      window.e2eRewindCalls.push({time, userInteraction});
      return setCurrentTime(time, userInteraction);
    };
    Object.defineProperty(window.e2eVideo.proxy, 'paused', {
      configurable: true,
      get: () => false
    });
    window.e2eVideo.pause = () => {};
    window.e2eVideo.media.dispatchEvent(new Event('ended'));
    const callsAfterEnded = window.e2eRewindCalls.length;
    window.e2eVideo.media.dispatchEvent(new Event('pause'));
    return callsAfterEnded;
  });

  expect(callsAfterDispatch).toBe(0);
  await expect.poll(() => page.evaluate(() => window.e2eRewindCalls.length)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => window.e2eRewindCalls.some(call => call.time === 0))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.e2eVideo.currentTime)).toBeLessThan(1);
});

test('seeks with the keyboard and exposes duration', async ({ page }) => {
  await page.evaluate(() => {
    window.e2eVideo.setSrc('/media/big_buck_bunny.mp4');
    window.e2eVideo.load();
  });
  await expect.poll(() => page.evaluate(() => window.e2eVideo.media.readyState)).toBeGreaterThanOrEqual(1);

  await page.evaluate(() => window.e2eVideo.setCurrentTime(5));
  await expect.poll(() => page.evaluate(() => window.e2eVideo.currentTime)).toBeGreaterThanOrEqual(5);

  await page.locator('#player1-container .mejs__container').press('ArrowRight');
  await expect.poll(() => page.evaluate(() => window.e2eVideo.currentTime)).toBeGreaterThanOrEqual(10);
});

test('loads captions and chapters', async ({ page }) => {
  await expect(page.locator('#player1-container .mejs__captions-button')).toBeVisible();
  await expect(page.locator('#player1-container .mejs__chapters-button')).toBeVisible();

  await page.evaluate(() => {
    window.e2eVideo.setSrc('/media/big_buck_bunny.mp4');
    window.e2eVideo.load();
  });
  await expect.poll(() => page.evaluate(() => window.e2eVideo.media.readyState)).toBeGreaterThanOrEqual(1);

  await page.locator('#player1-container .mejs__captions-button button').click();
  const trackInput = page.locator(
    '#player1-container .mejs__captions-selector .mejs__captions-selector-input:not([value="none"]):enabled'
  ).first();
  await trackInput.evaluate((input) => {
    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(trackInput).toBeChecked();

  await page.locator('#player1-container .mejs__chapters-button button').click();
  await expect(page.locator('#player1-container .mejs__chapters-selector')).toBeVisible();
});

test('keeps the captions and chapters menus visible during keyboard navigation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.endsWith('-build'), 'The files in build/ are only updated for a release.');

  for (const name of ['captions', 'chapters']) {
    const button = page.locator(`#player1-container .mejs__${name}-button`);
    const menu = button.locator(`.mejs__${name}-selector`);
    const options = menu.locator('input[type="radio"]:enabled');
    await expect(options).not.toHaveCount(0);

    await button.locator('button').focus();
    await expect(menu).not.toHaveClass(/mejs__offscreen/);

    await page.keyboard.press('Tab');
    await expect(menu.locator('input:focus')).toHaveCount(1);
    // The menu is hidden in a timeout, so let that run before checking
    await page.waitForTimeout(100);
    await expect(menu).not.toHaveClass(/mejs__offscreen/);
    await expect(menu.locator('input:focus + label')).toHaveCSS('text-decoration-line', 'underline');

    await page.locator('#player1-container .mejs__container').focus();
    await expect(menu).toHaveClass(/mejs__offscreen/);
  }
});

test('enters and exits fullscreen or fake fullscreen', async ({ page }) => {
  const pageErrors = [];
  const trackErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /error building tracks|Cannot read properties of undefined \(reading 'querySelector'\)/.test(message.text())) {
      trackErrors.push(message.text());
    }
  });

  await openDemo(page, '?fakefullscreen=true');

  const fullscreenButton = page.locator('#player1-container .mejs__fullscreen-button button');
  for (let i = 0; i < 3; i++) {
    await fullscreenButton.click();
    await expect(page.locator('#player1-container .mejs__container')).toHaveClass(/mejs__container-fullscreen/);
    await expect(page.locator('#player1-container .mejs__captions-button')).toBeVisible();

    await fullscreenButton.click();
    await expect(page.locator('#player1-container .mejs__container')).not.toHaveClass(/mejs__container-fullscreen/);
    await expect(page.locator('#player1-container .mejs__captions-button')).toBeVisible();
  }

  expect(await page.evaluate(() => {
    const container = document.querySelector('#player1-container .mejs__container');
    const player = window.mejs.players[container.id];
    return Boolean(player && typeof player.enterFullScreen === 'function' &&
      typeof player.exitFullScreen === 'function');
  })).toBe(true);
  expect(pageErrors).toEqual([]);
  expect(trackErrors).toEqual([]);
});

test('keeps a fake-fullscreen video centered after rotating the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDemo(page, '?fakefullscreen=true');

  await page.locator('#player1-container .mejs__fullscreen-button button').click();
  await expect(page.locator('#player1-container .mejs__container')).toHaveClass(/mejs__container-fullscreen/);

  const getVideoLayout = () => page.evaluate(() => {
    const video = document.querySelector('#player1-container video');
    const rect = video.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight
    };
  });

  await expect.poll(async () => {
    const layout = await getVideoLayout();
    return Math.abs(layout.width - layout.viewportWidth) < 2 &&
      Math.abs(layout.height - layout.viewportHeight) < 2;
  }).toBe(true);

  await page.locator('#player1-container .mejs__fullscreen-button button').click();
  await expect(page.locator('#player1-container .mejs__container')).not.toHaveClass(/mejs__container-fullscreen/);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator('#player1-container .mejs__fullscreen-button button').click();
  await expect(page.locator('#player1-container .mejs__container')).toHaveClass(/mejs__container-fullscreen/);

  await expect.poll(async () => {
    const layout = await getVideoLayout();
    return Math.abs(layout.width - layout.viewportWidth) < 2 &&
      Math.abs(layout.height - layout.viewportHeight) < 2 &&
      Math.abs(layout.centerX - layout.viewportWidth / 2) < 2 &&
      Math.abs(layout.centerY - layout.viewportHeight / 2) < 2;
  }).toBe(true);
});

test('exits native Firefox fullscreen without cancelFullscreen errors', async ({ page, browserName }) => {
  test.skip(browserName !== 'firefox', 'Native fullscreen behavior is Firefox-specific');

  await openDemo(page);

  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error));

  const fullscreenButton = page.locator('#player1-container .mejs__fullscreen-button button');
  await fullscreenButton.click();

  await expect.poll(() => page.evaluate(() => document.mozFullScreen)).toBe(true);
  await page.keyboard.press('Escape');

  await expect.poll(() => page.evaluate(() => document.mozFullScreen)).toBe(false);
  await expect(page.locator('#player1-container .mejs__container')).not.toHaveClass(/mejs__container-fullscreen/);
  expect(pageErrors).toEqual([]);
});

test('changes the demo language and reloads with the selection', async ({ page }) => {
  await page.locator('select[name="lang"]').selectOption('de');
  await page.waitForURL(/lang=de/);
  await waitForPlayers(page);

  await expect(page.locator('select[name="lang"]')).toHaveValue('de');
  await expect.poll(() => page.evaluate(() => window.mejs.i18n.language())).toBe('de');
});

test('changes stretching mode and reloads the player configuration', async ({ page }) => {
  await page.locator('select[name="stretching"]').selectOption('responsive');
  await page.waitForURL(/stretching=responsive/);
  await waitForPlayers(page);

  await expect(page.locator('select[name="stretching"]')).toHaveValue('responsive');
  await expect.poll(() => page.evaluate(() => {
    const container = document.querySelector('#player1-container .mejs__container');
    return window.mejs.players[container.id].options.stretching;
  })).toBe('responsive');
});

test('changes fake fullscreen configuration', async ({ page }) => {
  await page.locator('select[name="fakefullscreen"]').selectOption('true');
  await page.waitForURL(/fakefullscreen=true/);
  await waitForPlayers(page);

  await expect(page.locator('select[name="fakefullscreen"]')).toHaveValue('true');
  await expect.poll(() => page.evaluate(() => {
    const container = document.querySelector('#player1-container .mejs__container');
    return window.mejs.players[container.id].options.fakeFullscreen;
  })).toBe('true');
});

test('switches the video source to the local MP4 and updates player information', async ({ page }) => {
  const videoSelect = page.locator('#player1-container select[name="sources"]');
  await videoSelect.selectOption('/media/big_buck_bunny.mp4');

  await expect.poll(() => page.evaluate(() => {
    const container = document.querySelector('#player1-container .mejs__container');
    return window.mejs.players[container.id].getSrc();
  })).toContain('/media/big_buck_bunny.mp4');

  await expect(page.locator('#player1-rendername .src')).toContainText('/media/big_buck_bunny.mp4');
  await expect(page.locator('#player1-rendername .renderer')).not.toBeEmpty();
});

test('switches the video source to YouTube and initializes the iframe renderer', async ({ page }) => {
  const youtubeSource = 'https://www.youtube.com/watch?v=twYp6W6vt2U';
  const videoSelect = page.locator('#player1-container select[name="sources"]');
  await videoSelect.selectOption(youtubeSource);

  await expect.poll(() => page.evaluate(() => {
    const container = document.querySelector('#player1-container .mejs__container');
    const player = window.mejs.players[container.id];
    return {
      src: player.getSrc(),
      renderer: player.media.rendererName
    };
  })).toEqual({
    src: youtubeSource,
    renderer: 'youtube_iframe'
  });

  await expect(page.locator('#player1-rendername .renderer')).toHaveText('youtube_iframe');
  await expect(page.locator('#player1-container iframe')).toBeVisible();
});

test('hides the Vimeo native UI when selecting the Vimeo source', async ({ page }) => {
  const videoSelect = page.locator('#player1-container select[name="sources"]');
  await videoSelect.selectOption('https://player.vimeo.com/video/108018156?title=0&byline=0&portrait=0&badge=0');

  await expect(page.locator('#player1-container iframe[src*="player.vimeo.com"]')).toHaveAttribute(
    'src',
    /[?&]controls=0(?:[&#]|$)/
  );
});

test('plays the Vimeo source after selecting it in the demo', async ({ page }) => {
  const videoSelect = page.locator('#player1-container select[name="sources"]');
  await videoSelect.selectOption('https://player.vimeo.com/video/108018156?title=0&byline=0&portrait=0&badge=0');

  const iframe = page.locator('#player1-container iframe[src*="player.vimeo.com"]');
  await expect(iframe).toHaveAttribute('src', /[?&]controls=0(?:[&#]|$)/);

  const container = page.locator('#player1-container .mejs__container');
  await expect(container).toBeVisible();

  const playButton = page.locator('#player1-container .mejs__playpause-button button');
  await playButton.click();
  await expect.poll(() => page.evaluate(() => {
    const element = document.querySelector('#player1-container .mejs__container');
    return window.mejs.players[element.id].paused;
  })).toBe(true);

  await playButton.click();

  await expect.poll(() => page.evaluate(() => {
    const element = document.querySelector('#player1-container .mejs__container');
    return window.mejs.players[element.id].paused;
  })).toBe(false);
  await expect(page.locator('#player1-container .mejs__playpause-button')).toHaveClass(/mejs__pause/);
});

test('uses only the Facebook embed UI and restores MediaElement controls when switching back', async ({ page }) => {
  const facebookSource = 'https://www.facebook.com/facebook/videos/10153231379946729/';
  const videoSelect = page.locator('#player1-container select[name="sources"]');
  await videoSelect.selectOption(facebookSource);

  await expect.poll(() => page.evaluate(() => {
    const element = document.querySelector('#player1-container .mejs__container');
    const player = window.mejs.players[element.id];
    return {
      src: player.getSrc(),
      renderer: player.media.rendererName
    };
  })).toEqual({
    src: facebookSource,
    renderer: 'facebook'
  });

  await expect(page.locator('#player1-rendername .src')).toContainText(facebookSource);
  await expect(page.locator('#player1-rendername .renderer')).toHaveText('facebook');

  const player = page.locator('#player1-container .mejs__container');
  const facebookIframe = player.locator('iframe[src*="/plugins/video.php"]');
  await expect(facebookIframe).toBeVisible();
  await expect(player.locator('.mejs__controls')).toBeHidden();
  await expect(player.locator('.mejs__layers')).toBeHidden();
  await facebookIframe.click({ trial: true });

  await videoSelect.selectOption('/media/big_buck_bunny.mp4');
  await expect(facebookIframe).toBeHidden();
  await expect(player.locator('.mejs__playpause-button button')).toBeVisible();
});

test('switches all video renderer options without leaving stale source information', async ({ page }) => {
  const videoSelect = page.locator('#player1-container select[name="sources"]');
  const sources = [
    'https://upload.wikimedia.org/wikipedia/commons/2/22/Volcano_Lava_Sample.webm',
    'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    'https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd',
    'https://www.youtube.com/watch?v=twYp6W6vt2U',
    'https://player.vimeo.com/video/108018156?title=0&byline=0&portrait=0&badge=0',
    'https://www.facebook.com/facebook/videos/10153231379946729/'
  ];

  for (const source of sources) {
    await videoSelect.selectOption(source);
    await expect(page.locator('#player1-rendername .src')).toContainText(source);
  }
});

test('switches the audio source to the local MP3 and plays it', async ({ page }) => {
  const audioSelect = page.locator('#player2-container select[name="sources"]');
  await audioSelect.selectOption('/media/AirReview-Landmarks-02-ChasingCorporate.mp3');

  await expect.poll(() => page.evaluate(() => {
    const container = document.querySelector('#player2-container .mejs__container');
    return window.mejs.players[container.id].getSrc();
  })).toContain('/media/AirReview-Landmarks-02-ChasingCorporate.mp3');

  await expect(page.locator('#player2-rendername .src')).toContainText('/media/AirReview-Landmarks-02-ChasingCorporate.mp3');

  await page.evaluate(() => {
    const container = document.querySelector('#player2-container .mejs__container');
    const player = window.mejs.players[container.id];
    player.load();
  });
  await expect.poll(() => page.evaluate(() => {
    const container = document.querySelector('#player2-container .mejs__container');
    return window.mejs.players[container.id].media.readyState;
  })).toBeGreaterThanOrEqual(1);

  await expect.poll(() => page.evaluate(() => {
    const container = document.querySelector('#player2-container .mejs__container');
    return window.mejs.players[container.id].paused;
  })).toBe(false);

  await page.locator('#player2-container .mejs__playpause-button button').click();
  await expect.poll(() => page.evaluate(() => {
    const container = document.querySelector('#player2-container .mejs__container');
    return window.mejs.players[container.id].paused;
  })).toBe(true);
});

test('expands and collapses the audio CSS documentation', async ({ page }) => {
  const details = page.locator('#player2-container details');
  await expect(details).not.toHaveAttribute('open', '');

  await page.locator('#player2-container details summary').click();
  await expect(details).toHaveAttribute('open', '');

  await page.locator('#player2-container details summary').click();
  await expect(details).not.toHaveAttribute('open', '');
});
