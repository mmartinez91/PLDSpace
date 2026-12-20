import { test, expect } from '@playwright/test';
import { projects, sources } from '../src/data/projects.js';

test('archive opens without WebGL and shows the technical stages with sources', async ({ page }) => {
  const sceneRequests = [];
  page.on('request', request => {
    if (/\/(Scene|three-webgl)-/.test(request.url())) sceneRequests.push(request.url());
  });
  await page.goto('./');
  await expect(page.locator('h1')).toHaveText('MIURA 5');
  await page.getByLabel('Proyecto anterior').click();
  await expect(page.locator('h1')).toHaveText('SPARK');
  await page.getByLabel('Proyecto siguiente').click();
  await page.getByText('Explorar proyecto').click();
  await page.getByRole('button', { name: 'Segunda etapa' }).click();
  await expect(page.getByRole('heading', { name: 'TEPREL-C Vacuum' })).toBeVisible();
  await page.getByRole('button', { name: 'Carga útil' }).click();
  await expect(page.getByRole('heading', { name: 'Destino orbital' })).toBeVisible();
  await page.getByRole('link', { name: 'Cronología' }).click();
  await page.getByText(/explica la transición/).click();
  await expect(page.locator('h1')).toHaveText('MIURA 9');
  await page.getByRole('link', { name: 'Fuentes', exact: true }).click();
  await expect(page.locator('.bibliography a')).toHaveCount(Object.keys(sources).length);
  expect(sceneRequests).toEqual([]);
});

test('project routes, filters and compact layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#proyectos');
  await expect(page.locator('.project-card')).toHaveCount(projects.length);
  await page.getByRole('button', { name: 'Cápsulas' }).click();
  await expect(page.locator('.project-card')).toHaveCount(1);
  await page.locator('.project-card').click();
  await expect(page.locator('h1')).toHaveText('LINCE');
  for (const project of projects) {
    await page.goto('./#' + project.id);
    await expect(page.locator('h1')).toHaveText(project.name);
    await expect(page.locator('.bibliography a')).toHaveCount(project.sources.length);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test('the flight simulator can be reopened from the archive and via shared links', async ({ page }) => {
  await page.goto('./');
  await page.getByText('Revivir MIURA 1').click();
  await expect(page.getByRole('slider')).toHaveValue('-10');
  await page.getByLabel('Volver a PLD Space en foco').click();
  await expect(page.locator('h1')).toHaveText('MIURA 5');
  await page.goto('./#t=220');
  await expect(page.getByRole('slider')).toHaveValue('220');
  await expect(page.getByRole('button', { name: 'Reproducir misión' })).toBeEnabled();
});
