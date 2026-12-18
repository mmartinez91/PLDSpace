import test from 'node:test';
import assert from 'node:assert/strict';
import { projects, sources, milestones } from '../src/data/projects.js';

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
