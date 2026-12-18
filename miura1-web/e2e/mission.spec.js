import { test, expect } from '@playwright/test';

test('shared time, playback, pause and backward seeking', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#t=15');
  const time = page.getByRole('slider', { name: 'Tiempo de misión' });
  const play = page.getByRole('button', { name: 'Reproducir misión' });
  await expect(play).toBeEnabled();
  await expect(time).toHaveValue('15');
  await play.click();
  await expect.poll(async () => Number(await time.inputValue())).toBeGreaterThan(15);
  await page.getByRole('button', { name: 'Pausar misión' }).click();
  await expect(play).toBeVisible();
  const paused = Number(await time.inputValue());
  await time.press('ArrowLeft');
  await expect.poll(async () => Number(await time.inputValue())).toBeLessThan(paused);
  await expect(page.locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});
