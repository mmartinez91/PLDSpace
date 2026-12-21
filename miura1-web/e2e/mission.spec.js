import { readdirSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test('shared time, playback, pause and backward seeking', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./#t=15');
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

test('map loads on demand and returning to cinematic preserves time and canvas size', async ({ page }) => {
  const errors = [];
  const maps = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', request => {
    if (request.url().includes('/RegionalMap-')) maps.push(request.url());
  });
  await page.goto('./#t=170');
  await expect(page.getByRole('button', { name: 'Reproducir misión' })).toBeEnabled();
  expect(maps).toHaveLength(0);
  await page.getByRole('button', { name: 'Trayectoria', exact: true }).click();
  await expect(page.locator('.map-vehicle-label')).toBeVisible();
  await expect(page.locator(".ground-reading")).toHaveText(/Fondo ≈ -[0-9]+ m/);
  expect(maps).toHaveLength(1);
  await page.getByRole('button', { name: /Seguir MIURA/ }).click();
  await expect(page.locator('.map-vehicle-label')).toBeHidden();
  await page.getByRole('button', { name: 'España', exact: true }).click();
  await page.getByRole('button', { name: 'Volver al mapa' }).click();
  await expect(page.locator('.map-vehicle-label')).toBeVisible();
  await page.getByRole('button', { name: 'Seguimiento' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('canvas')).toHaveAttribute('width', '390');
  await expect(page.getByRole('slider')).toHaveValue('170');
  expect(errors).toEqual([]);
});

test('the production site ships without third-party STL files', () => {
  const files = readdirSync(new URL('../dist/', import.meta.url), { recursive: true });
  expect(files.filter(path => /\.stl$/i.test(path))).toEqual([]);
});

test('without WebGL the 2D flight still plays and a retry preserves the selected time', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('retry')) return;
    sessionStorage.setItem('retry', '1');
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args);
    };
  });
  await page.goto('./#t=15');
  await expect(page.getByText(/WebGL 2 no disponible/)).toBeVisible();
  await expect(page.locator('.flight-profile')).toBeVisible();
  await page.getByRole('button', { name: 'Reproducir misión' }).click();
  const slider = page.getByRole('slider');
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(15);
  await page.getByRole('button', { name: 'Pausar misión' }).click();
  const paused = Number(await slider.inputValue());
  await page.getByRole('button', { name: 'Reintentar 3D' }).click();
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reproducir misión' })).toBeEnabled();
  expect(Number(await slider.inputValue())).toBeCloseTo(paused, 1);
});

test('missing 3D module leaves a playable flight profile', async ({ page }) => {
  await page.route('**/Scene-*.js', route => route.abort());
  await page.goto('./#t=170');
  await expect(page.locator('.flight-profile')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reproducir misión' })).toBeEnabled();
});

test('3D starts without multisampling if the first context request fails', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, options) {
      if (type === 'webgl2' && options?.antialias) return null;
      return original.call(this, type, options);
    };
  });
  await page.goto('./#t=75');
  await expect(page.getByRole('button', { name: 'Reproducir misión' })).toBeEnabled();
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.locator('.flight-profile')).toHaveCount(0);
});

test('MIURA 1 cinema shares one clock and one canvas across cuts and seeks', async ({page}) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  await page.setViewportSize({width:360,height:800});
  await page.goto('./#t=10&cam=cine');
  const button = name => page.getByRole('button',{name,exact:true});
  await expect(button('Cine')).toHaveAttribute('aria-pressed','true');
  await button('Reproducir misión').click();
  await expect(page.locator('.sn1-shot')).toContainText('Popa');
  await button('Pausar misión').click();
  await page.locator('.chapter-nav').getByText('Paracaídas').click();
  await expect(page.locator('.sn1-preview')).toContainText('Paracaídas');
  await page.locator('.chapter-nav').getByText('Apogeo').click();
  await expect(page.locator('.sn1-shot')).toContainText('Apogeo');
  await expect(page.locator('canvas')).toHaveCount(1);
  await button('Seguimiento').click();
  await expect(page.locator('.sn1-preview')).toHaveCount(0);
  await button('Cine').click();
  await expect(page.getByRole('slider')).toHaveValue('170');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('El Arenosillo restores the pad, hoses and smoke after ignition and rewind', async ({page}) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  await page.setViewportSize({width:390,height:840});
  await page.goto('./#t=-10&cam=cine');
  await expect(page.getByRole('button',{name:'Revivir el lanzamiento'})).toBeEnabled();
  const canvas = page.locator('canvas');
  const before = await canvas.screenshot();
  await page.locator('.chapter-nav').getByText('Despegue').click();
  await expect.poll(async()=>before.equals(await canvas.screenshot())).toBe(false);
  await page.getByRole('button',{name:'Volver al inicio'}).click();
  await expect.poll(async()=>before.equals(await canvas.screenshot())).toBe(true);
  expect(errors).toEqual([]);
});

test('MIURA 1 splashdown follows contact and clears on rewind', async ({page})=>{
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  page.on('console', m=>{if(m.type()==='error') errors.push(m.text());});
  await page.setViewportSize({width:390,height:840});
  await page.goto('./#t=305&cam=cine');
  await expect(page.locator('.altitude strong')).toHaveText(/^[1-9]\d*m$/);
  await page.getByRole('button',{name:'Reproducir misión'}).click();
  await expect(page.getByRole('slider')).toHaveValue('306');
  await expect(page.locator('.altitude strong')).toHaveText('0m');
  await expect(page.locator('.sn1-preview')).toHaveAttribute('data-impact','true');
  await expect(page.getByText('Amerizaje en el Atlántico.')).toBeVisible();
  await expect(page.getByRole('button',{name:'Pausar hundimiento'})).toBeVisible();
  await page.locator('.chapter-nav').getByText('Descenso').click();
  await expect(page.locator('.sn1-preview')).toHaveAttribute('data-impact','false');
  await expect(page.locator('.sn1-shot')).toContainText('Aerofrenos');
  await page.locator('.chapter-nav').getByText('Atlántico').click();
  await expect(page.getByRole('slider')).toHaveValue('306');
  expect(errors).toEqual([]);
});

test('El epílogo de MIURA 1 es independiente de los 306 segundos de vuelo', async ({page}) => {
  await page.setViewportSize({width:390,height:840});
  await page.goto('./#t=306&cam=cine');
  const button = name => page.getByRole('button',{name,exact:true});
  await button('Ver hundimiento').click();
  await page.waitForTimeout(500);
  await button('Pausar hundimiento').click();
  await button('Continuar hundimiento').click();
  await expect(page.getByRole('slider')).toHaveValue('306');
  await page.locator('.chapter-nav').getByText('Descenso').click();
  await expect(page.locator('.sinking-controls')).toHaveCount(0);
  await page.locator('.chapter-nav').getByText('Atlántico').click();
  await expect(button('Ver hundimiento')).toBeVisible();
});
