import { test, expect, url } from './pages-emulation';

// GH-69 AC-4 (WCAG 2.2.2 Pause, Stop, Hide): the landing hero terminal reveals lines on a loop,
// so it has a visible, keyboard-operable Pause/Play control, and a paused terminal reveals no new
// lines. The animation only runs without reduced motion, so this spec forces that preference.
test.use({ reducedMotion: 'no-preference' });

test.describe('hero terminal pause', () => {
  test('/: the hero terminal has a keyboard-operable Pause/Play control, and a paused terminal adds no lines', async ({
    page,
  }) => {
    await page.goto(url('/'));
    await page.waitForLoadState('networkidle');

    const hero = page.locator('.hero-preview');
    await expect(hero).toBeVisible();
    // Stable across both states: the name may switch from Pause to Play, or stay Pause with
    // aria-pressed.
    const toggle = hero.getByRole('button', { name: /^(pause|play)\b/i });
    await expect(hero.getByRole('button', { name: /pause/i }), 'a Pause button').toBeVisible();
    await expect(toggle).toHaveCount(1);

    let reached = false;
    for (let i = 0; i < 60 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = await toggle.evaluate((el) => el === document.activeElement);
    }
    expect(reached, 'Tab reaches the Pause control').toBe(true);

    await page.keyboard.press('Enter');
    await expect
      .poll(
        async () =>
          (await toggle.getAttribute('aria-pressed')) === 'true' ||
          /^play\b/i.test((await toggle.textContent())?.trim() ?? '') ||
          /^play\b/i.test((await toggle.getAttribute('aria-label')) ?? ''),
        { message: 'the control shows the paused state (aria-pressed="true" or named Play)' }
      )
      .toBe(true);

    const transcript = () => hero.locator('.code-rows').evaluate((el) => el.textContent ?? '');
    const lines = () => hero.locator('.code-rows p').count();
    const pausedText = await transcript();
    const pausedLines = await lines();
    // One reveal is 0.8–1 s and the hold before the next flow is 5 s; 3 s covers several reveals.
    await page.waitForTimeout(3000);
    expect(await lines(), 'no new line while paused').toBe(pausedLines);
    expect(await transcript(), 'the transcript does not change while paused').toBe(pausedText);

    // Play resumes the run, so the control is not a dead switch.
    await toggle.focus();
    await page.keyboard.press('Space');
    await expect
      .poll(transcript, { timeout: 8000, message: 'the transcript moves again after Play' })
      .not.toBe(pausedText);
  });
});
