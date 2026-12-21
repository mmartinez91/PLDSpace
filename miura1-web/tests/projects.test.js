import test from 'node:test';
import assert from 'node:assert/strict';
import { projects, sources, milestones, testCampaigns } from '../src/data/projects.js';

test('each project and milestone has traceable sources and a unique project route', () => {
  const routes = new Set(projects.map(p => p.id));
  assert.equal(routes.size, projects.length);
  const links = Object.values(sources).map(source => source.url);
  assert.equal(new Set(links).size, links.length);
  for (const url of links) assert.equal(new URL(url).protocol, 'https:');
  for (const project of projects) {
    for (const key of project.sources) assert.ok(sources[key], key);
    for (const [, , key] of project.sections) assert.ok(project.sources.includes(key), key);
  }
  for (const [, , source, route] of milestones) {
    assert.ok(sources[source], source);
    assert.ok(routes.has(route), route);
  }
});

test('Las fichas de ensayo remiten a fuentes de MIURA 5 y distinguen la variante de vacío', () => {
  const project = projects.find(p=>p.id==='miura-5');
  for(const [,date,status,title,body,id] of testCampaigns){
    assert.ok(date && status && title && body);
    assert.ok(project.sources.includes(id));
  }
  assert.equal(testCampaigns.filter(row=>row[5]==='hotFire').length,1);
  assert.equal(testCampaigns.find(row=>row[3].includes('Vac'))[2],'Campaña iniciada');
});
