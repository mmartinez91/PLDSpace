import { test, expect } from '@playwright/test';

test('inspect the orbital flight in both directions', async ({page})=>{
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  await page.goto('./#miura-5');
  await page.getByText('Simular vuelo 3D').click();
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>300);
  await page.getByText('Separación',{exact:true}).click();
  await expect(page.locator('output')).toHaveText('T+02:37');
  await page.getByRole('button',{name:/Reproducir/}).click();
  await expect(page.locator('output')).not.toHaveText('T+02:37');
  await page.getByText('Pausar').click();
  await page.getByRole('button',{name:'Inserción'}).click();
  await expect(page.locator('aside')).toContainText('500.0 km');
  await page.getByRole('button',{name:'Cofia'}).click();
  await expect(page.locator('output')).toHaveText('T+03:12');
  await page.getByRole('button',{name:'Órbita'}).click();
  await expect(page.locator('svg')).toBeVisible();
  expect(errors).toEqual([]);
});

test('mobile coast link without WebGL',async ({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.addInitScript(()=>{
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      return type==='webgl2'?null:get.call(this,type,...args);
    };
  });
  await page.goto('./#vuelo-5?t=600');
  await expect(page.getByText(/Vista 2D/)).toBeVisible();
  await expect(page.getByLabel('Perfil de MIURA 5')).toBeVisible();
  await page.getByRole('button',{name:'Órbita'}).click();
  await expect(page.getByLabel('Trayectoria en el plano orbital')).toBeVisible();
  await page.getByRole('button',{name:/Vista 2D/}).click();
  await expect(page.locator('output')).toHaveText('T+10:00');
  await expect(page.locator('aside')).toContainText('7.617 km/s');
  await page.getByRole('button',{name:'Despegue'}).click();
  await expect(page.locator('output')).toHaveText('T+00:00');
  expect(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
});

test('dragging the orbital camera changes the Earth behind the vehicle', async ({page})=>{
  const errors = [];
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  await page.setViewportSize({width:960,height:680});
  await page.goto('./#vuelo-5?t=540');
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>300);
  const clip = {x:100,y:415,width:135,height:60};
  const before = await page.screenshot({clip});
  await page.mouse.move(260,300);
  await page.mouse.down();
  await page.mouse.move(710,300);
  await page.mouse.up();
  await expect.poll(async()=>before.equals(await page.screenshot({clip}))).toBe(false);
  await expect(page.locator('output')).toHaveText('T+09:00');
  expect(errors).toEqual([]);
});

test('satellite imagery loads from Pages and keeps the selected time',async ({page})=>{
  const assets = new Set();
  page.on('response',response=>{
    if(response.ok() && response.url().includes('/textures/miura5/')) assets.add(response.url());
  });
  await page.goto('./#vuelo-5?t=540');
  await page.getByRole('button',{name:'Satélite'}).click();
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>300);
  expect(assets.size).toBe(10);
  expect([...assets].some(url=>url.endsWith('kourou-20261007.jpg'))).toBe(true);
  await expect(page.getByLabel('Posición simulada en superficie')).toBeVisible();
  await expect(page.locator('output')).toHaveText('T+09:00');
  await page.getByText('Fuentes y método',{exact:false}).click();
  await expect(page.getByRole('link',{name:'NASA Earth Observatory'})).toBeVisible();
  await expect(page.getByText('CC BY 4.0')).toBeVisible();
});

test('the 2016 local mosaic backs up the new Sentinel image',async ({page})=>{
  const backup = new Set();
  await page.route('**/kourou-20261007.jpg',route=>route.abort());
  page.on('response',response=>{
    if(response.ok() && response.url().includes('/sat-14-')) backup.add(response.url());
  });
  await page.goto('./#vuelo-5');
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>300);
  expect(backup.size).toBe(6);
  await page.getByRole('button',{name:'Satélite'}).click();
  await expect(page.getByLabel('Posición simulada en superficie')).toBeVisible();
});

test('Kourou restores the support and exhaust after a backward seek',async ({page})=>{
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  await page.setViewportSize({width:960,height:680});
  await page.goto('./#vuelo-5');
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>300);
  const canvas = page.locator('canvas');
  const start = await canvas.screenshot();
  const timeline = page.getByLabel('Tiempo de vuelo');
  await timeline.press('PageUp');
  await expect.poll(async()=>start.equals(await canvas.screenshot())).toBe(false);
  await timeline.press('Home');
  await expect.poll(async()=>start.equals(await canvas.screenshot())).toBe(true);
  await page.getByText('Fuentes y método',{exact:false}).click();
  await expect(page.getByRole('link',{name:/vídeo de PLD Space/})).toBeVisible();
  expect(errors).toEqual([]);
});

test('engine camera switches stages without changing playback time on mobile',async ({page})=>{
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  await page.setViewportSize({width:360,height:800});
  await page.goto('./#vuelo-5?t=12');
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>300);
  const engines = page.getByRole('button',{name:'Motores',exact:true});
  await engines.click();
  await expect(page.locator('output')).toHaveText('T+00:12');
  const canvas = page.locator('canvas');
  const first = await canvas.screenshot();
  await page.getByRole('button',{name:'Cofia'}).click();
  await expect(engines).toHaveAttribute('aria-pressed','true');
  await expect.poll(async()=>first.equals(await canvas.screenshot())).toBe(false);
  await page.getByRole('button',{name:'Inserción'}).click();
  await page.getByRole('button',{name:'Vehículo 3D'}).click();
  await expect(page.locator('output')).toHaveText('T+09:00');
  await expect(engines).toHaveAttribute('aria-pressed','false');
  expect(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('replay starts before release and keeps the selected speed',async ({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('./#vuelo-5?t=604');
  await page.getByRole('button',{name:'Órbita'}).click();
  await page.getByLabel('Ritmo').selectOption('0.25');
  await page.getByLabel('Repetir maniobra').selectOption({label:'Liberación del satélite'});
  await page.getByText('Pausar').click();
  await expect(page.getByLabel('Ritmo')).toHaveValue('0.25');
  await expect(page.locator('output')).toHaveText(/T\+09:2[89]/);
  await expect(page.locator('canvas')).toBeVisible();
  expect(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
});

for(const mobile of [false,true]) test('return and orbital views share time '+(mobile?'2D':'3D'),async ({page})=>{
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  if(mobile){
    await page.setViewportSize({width:390,height:800});
    await page.addInitScript(()=>{
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type,...args){
        return type==='webgl2'?null:get.call(this,type,...args);
      };
    });
  }
  await page.goto('./#vuelo-5?view=recovery&t=545');
  await expect(page.locator(mobile?'svg.profile-five':'canvas')).toBeVisible();
  await expect(page.locator('article')).toContainText('Paracaídas principal');
  await page.locator('.track-toggle').click();
  await expect(page.locator('output')).toHaveText('T+09:05');
  await page.locator('.track-toggle').click();
  await page.locator('nav').getByText('Recuperación').click();
  await expect(page.locator('article')).toContainText('grúa');
  await page.locator('nav').getByText('Reentrada').click();
  await expect(page.locator('output')).toHaveText('T+07:08');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('onboard cameras and tracking switch stages at the same instant',async ({page})=>{
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  await page.setViewportSize({width:360,height:800});
  await page.goto('./#vuelo-5?cam=aft&t=157');
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>300);
  const camera = page.getByLabel('Cámara de vuelo');
  await expect(camera).toHaveValue('aft2');
  const upper = await page.locator('canvas').screenshot();
  for(const mode of ['forward1','track2','track1','forward2']){
    await camera.selectOption(mode);
    await expect(camera).toHaveValue(mode);
    await expect(page.locator('output')).toHaveText('T+02:37');
    await expect(page.locator('article')).toContainText(mode.endsWith('1')?'ETAPA 1':'SIMULACIÓN FAN');
    expect(await camera.evaluate(el=>el.getBoundingClientRect().right<=innerWidth)).toBe(true);
  }
  await page.getByText('Cofia',{exact:true}).click();
  await expect(camera).toHaveValue('forward2');
  expect(upper.equals(await page.locator('canvas').screenshot())).toBe(false);
  await page.getByText('Separación',{exact:true}).click();
  await camera.selectOption('aft2');
  await expect.poll(async()=>upper.equals(await page.locator('canvas').screenshot())).toBe(true);
  expect(errors).toEqual([]);
});

test('cinema plays through separation and restores a single view when rewound',async ({page})=>{
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
  await page.setViewportSize({width:360,height:800});
  await page.goto('./#vuelo-5?cam=cine&t=152');
  await page.waitForFunction(()=>document.querySelector('canvas')?.width>300);
  const preview = page.locator('.cine-preview');
  await expect(preview).toHaveCount(0);
  await page.getByLabel('Ritmo').selectOption('5');
  await page.getByRole('button',{name:/Reproducir/}).click();
  await expect(preview).toContainText('E1');
  await expect(preview).toContainText('E2');
  await expect(page.locator('article')).toContainText('E2 · ASCENSO · POPA');
  await page.getByText('Pausar').click();
  await page.getByRole('button',{name:'Despegue'}).click();
  await expect(preview).toHaveCount(0);
  await page.getByRole('button',{name:'Inserción'}).click();
  await expect(preview).toContainText('E1');
  await expect(page.locator('canvas')).toHaveCount(1);
  await page.getByRole('button',{name:'Vehículo 3D'}).click();
  await expect(preview).toHaveCount(0);
  await expect(page.locator('output')).toHaveText('T+09:00');
  expect(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});
