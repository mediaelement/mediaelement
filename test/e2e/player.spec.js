const { test, expect } = require('@playwright/test');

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
  await page.goto(`/demo/index.html${query}`);
  await waitForPlayers(page);
}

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

  await expect(page.locator('#player2-container .mejs__playpause-button')).toBeVisible();
  await expect(page.locator('#player2-container .mejs__volume-button')).toBeVisible();
});

test('plays and pauses the video and audio players', async ({ page }) => {
  const videoButton = page.locator('#player1-container .mejs__playpause-button button');
  await videoButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.paused)).toBe(false);
  await expect(page.locator('#player1-container .mejs__playpause-button')).toHaveClass(/mejs__pause/);

  await videoButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.paused)).toBe(true);
  await expect(page.locator('#player1-container .mejs__playpause-button')).toHaveClass(/mejs__play/);

  const audioButton = page.locator('#player2-container .mejs__playpause-button button');
  await audioButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eAudio.paused)).toBe(false);
  await audioButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eAudio.paused)).toBe(true);
});

test('changes mute and volume state', async ({ page }) => {
  const muteButton = page.locator('#player1-container .mejs__mute button');
  await muteButton.click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.muted)).toBe(true);
  await expect(page.locator('#player1-container .mejs__unmute button')).toBeVisible();

  await page.locator('#player1-container .mejs__unmute button').click();
  await expect.poll(() => page.evaluate(() => window.e2eVideo.muted)).toBe(false);

  await page.evaluate(() => window.e2eVideo.setVolume(0.35));
  await expect.poll(() => page.evaluate(() => window.e2eVideo.volume)).toBe(0.35);
});

test('seeks, changes current time, and exposes duration', async ({ page }) => {
  await page.evaluate(() => {
    window.e2eVideo.setSrc('/media/big_buck_bunny.mp4');
    window.e2eVideo.load();
  });
  await expect.poll(() => page.evaluate(() => window.e2eVideo.media.readyState)).toBeGreaterThanOrEqual(1);

  await page.evaluate(() => window.e2eVideo.setCurrentTime(5));
  await expect.poll(() => page.evaluate(() => window.e2eVideo.currentTime)).toBeGreaterThanOrEqual(5);

  const duration = await page.evaluate(() => window.e2eVideo.duration);
  expect(duration).toBeGreaterThan(5);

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

test('enters and exits fullscreen or fake fullscreen', async ({ page }) => {
  await page.goto('/demo/index.html?fakefullscreen=true');
  await waitForPlayers(page);

  const fullscreenButton = page.locator('#player1-container .mejs__fullscreen-button button');
  await fullscreenButton.click();
  await expect(page.locator('#player1-container .mejs__container')).toHaveClass(/mejs__container-fullscreen/);

  await fullscreenButton.click();
  await expect(page.locator('#player1-container .mejs__container')).not.toHaveClass(/mejs__container-fullscreen/);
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

test('switches all video renderer options without leaving stale source information', async ({ page }) => {
  const videoSelect = page.locator('#player1-container select[name="sources"]');
  const sources = [
    'https://bitdash-a.akamaihd.net/content/MI201109210084_1/m3u8s/f08e80da-bf1d-4e3d-8899-f0f6155f6efa.m3u8',
    'https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd',
    'https://www.dailymotion.com/video/x11prnt',
    'https://www.youtube.com/watch?v=twYp6W6vt2U',
    'https://player.vimeo.com/video/108018156?title=0&byline=0&portrait=0&badge=0',
    'https://www.facebook.com/peopleareawesome/videos/1542174665831706/',
    'https://www.twitch.tv/videos/109010497'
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
