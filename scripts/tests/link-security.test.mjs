import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEntry } from '../lib/catalog.mjs';
import { safeHttpUrl } from '../../public/lib/links.mjs';

const build = (homepage, curatedHomepage) => buildEntry({
  curated: {
    repo: 'example/project', vendor: 'Fixture', category: 'tool', summary: 'Fixture',
    ...(curatedHomepage !== undefined ? { homepage: curatedHomepage } : {}),
  },
  repo: { homepage }, readmeText: '', rootNames: [], now: new Date('2026-11-30T00:00:00Z'),
});

test('repository metadata cannot introduce executable or non-web homepage links', () => {
  for (const homepage of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java\tscript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'file:///fixture', '//example.test', '/relative', 'https:example.test/path', 'https:/example.test/path']) {
    assert.equal(build(homepage).homepage, null, 'Unsafe link must not become a catalog action');
  }
});

test('ordinary absolute web links retain their existing representation', () => {
  for (const homepage of ['https://example.test', 'http://example.test/docs?q=one#section']) {
    assert.equal(build('  ' + homepage + '  ').homepage, homepage);
  }
});

test('curated homepage overrides repository metadata only when it is a safe web link', () => {
  assert.equal(build('https://repo.example', 'https://curated.example/ko/').homepage, 'https://curated.example/ko/');
  assert.equal(build('https://repo.example', 'javascript:alert(1)').homepage, 'https://repo.example');
  assert.equal(build(null, 'https://curated.example/ko/').homepage, 'https://curated.example/ko/');
});

test('render-time validation also handles cached data types and credential URLs', () => {
  for (const value of [null, undefined, 42, {}, '', 'https://user:password@example.test', 'https://example.test/\npath']) {
    assert.equal(safeHttpUrl(value), null);
  }
  assert.equal(safeHttpUrl('https://example.test/path?q=%26#part'), 'https://example.test/path?q=%26#part');
});
