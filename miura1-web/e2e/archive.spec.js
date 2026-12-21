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

test('MIURA 5 permite recorrer el ensayo y consultar avances por sistema sin WebGL', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#miura-5');
  await page.getByRole('link',{name:/Ver ensayos/}).click();
  await expect(page).toHaveURL(/#ensayos-5$/);
  await expect(page.getByText('Ver vídeo oficial')).toHaveAttribute('href',sources.hotFire.url);
  await page.getByText('Reproducir ensayo').click();
  const clock = page.locator('.bench-panel output');
  await expect(clock).not.toHaveText('0 / 120 s');
  await page.getByText('Pausar ensayo').click();
  const range = page.getByRole('slider');
  await range.press('End');
  await expect(clock).toHaveText('120 / 120 s');
  await page.getByText('Repetir ensayo').click();
  await expect(clock).not.toHaveText('120 / 120 s');
  await range.press('Home');
  await page.getByRole('button',{name:'Propulsión'}).click();
  await expect(page.locator('.campaign-list article')).toHaveCount(4);
  await page.getByRole('button',{name:'Recuperación'}).click();
  await expect(page.locator('.campaign-list article')).toHaveCount(1);
  await expect(page.locator('.campaign-list a')).toHaveAttribute('href',sources.drop.url);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expect(page.locator('canvas')).toHaveCount(0);
});
