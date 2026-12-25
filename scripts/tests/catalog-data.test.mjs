import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

/**
 * 실제 수록 데이터(public/data/catalog.json)의 약속을 지키는지 확인한다.
 * 별표·커뮤니티에서 모은 항목이 빠지거나, 라이선스 판정이 흔들리거나,
 * 한 줄 소개가 비는 일을 배포 전에 잡는다.
 */
const root = new URL('../../', import.meta.url);
const catalog = JSON.parse(await readFile(new URL('public/data/catalog.json', root), 'utf8'));
const curated = JSON.parse(await readFile(new URL('data/repos.json', root), 'utf8'));

const COMMERCIAL = new Set([
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'MPL-2.0',
  'CC0-1.0',
  'CC-BY-4.0', // 출처 표시 시 상업 사용 가능
  'Unlicense',
  '0BSD',
  'OFL-1.1',
  // SPDX 표준은 아니지만 상업 사용이 무료인 원문 확인 라이선스(요약에 ※ 주의 문구)
  'MIT + Commons Clause 1.0',
  'GreenSock Standard "No Charge" License',
  // 2026-12-25 별표 누락 감사 C2(조건부·자체·모델 무료 32개)의 원문 확인 라이선스
  'Sustainable Use License 1.0',
  'MIT + Polyform Shield 1.0.0',
  'Modified Apache-2.0 (Dify)',
  'Open WebUI License',
  'MinerU Open Source License',
  'Remotion License',
  'Elastic License 2.0',
  'Modified Apache-2.0 (Hypit)',
  'Mixed License (MIT + CC-BY-NC 4.0 + CC-BY 4.0)',
  'Modified Apache-1.1 (Impacket)',
  'OpenRoots Agent License 2.3',
  'Transitions.dev License',
  'FSL-1.1-ALv2',
  'WTFPL',
  'PostgreSQL License',
  // 2026-12-25 별표 누락 감사 C4(README에만 자유 라이선스 표기 24개)의 표기 그대로의 값
  'BSD',
  'Public Domain',
  'MIT + CC-BY-3.0',
  'OpenMDW-1.1',
  'SAM License',
  'DINOv3 License',
  'Modified MIT License (Kimi K2)',
  'Modified MIT License (Kimi K2.5)',
  'Kimi K3 License',
  'Llama Community License',
  'Stability AI Community License',
]);
const CATEGORIES = new Set(['frontend', 'ai', 'backend', 'tool', 'learn']);

test('카탈로그: 1,300개 이상, 중복 없음', () => {
  assert.ok(catalog.count >= 1300, `수록 ${catalog.count}개`);
  assert.equal(catalog.count, catalog.repos.length);
  const keys = catalog.repos.map((repo) => repo.repo.toLowerCase());
  assert.equal(new Set(keys).size, keys.length);
});

test('카탈로그: 모든 항목이 상업 무료이거나 소스 공개 조건으로 표시됐고, 새로 넣은 항목은 보관 상태가 아니다', () => {
  const bad = catalog.repos.filter(
    (repo) => !COMMERCIAL.has(repo.license) && repo.conditionalLicense !== true,
  );
  assert.deepEqual(bad.map((repo) => repo.repo), []);
  const conditional = catalog.repos.filter((repo) => repo.conditionalLicense);
  assert.ok(conditional.length > 0, '조건부 항목 없음');
  for (const repo of conditional) {
    assert.equal(repo.commercialUse, false, `${repo.repo} 조건부인데 상업 무료로 표시`);
    // 2026-12-25 C3 카피레프트 168개: AGPL·GPL·LGPL 외에 CC-BY-SA-4.0(출처 표시·동일 조건)과
    // 혼합 카피레프트(`BSD + GPL-3.0 + CC-BY-SA-4.0` 등)도 소스 공개 조건으로 표시한다.
    assert.match(repo.license, /^(A?GPL|LGPL|CC-BY-SA)-|^BSD \+/, `${repo.repo} 조건부 라이선스 ${repo.license}`);
  }
  // 처음부터 큐레이션해 둔 항목 중에는 보관된 저장소도 있다(카드에 '보관됨' 배지로 표시).
  // 2026-12-22 동기화로 mandiant/commando-vm, 2026-12-24 동기화로 phishai/idn_generator가
  // 보관됨으로 바뀌어 7개가 됐다.
  assert.ok(catalog.repos.filter((repo) => repo.archived).length <= 7, `보관됨 ${catalog.repos.filter((repo) => repo.archived).length}개`);
  const added = new Set(
    curated.repos.filter((repo) => repo.addedVia).map((repo) => repo.repo.toLowerCase()),
  );
  // 별표 저장소는 넣을 때 비보관이었어도 상류에서 나중에 보관될 수 있다
  // (2026-12-22 mandiant/commando-vm, 2026-12-24 phishai/idn_generator).
  // 그런 항목은 카드에 '보관됨' 배지로 표시하고, 제보·커뮤니티 수집분은 새로 넣은 뒤 보관되면 안 된다.
  const upstreamArchived = new Set(['mandiant/commando-vm', 'phishai/idn_generator']);
  const archivedAdded = catalog.repos.filter(
    (repo) => added.has(repo.repo.toLowerCase()) && repo.archived && !upstreamArchived.has(repo.repo.toLowerCase()),
  );
  assert.deepEqual(archivedAdded.map((repo) => repo.repo), []);
});

test('카탈로그: 모든 항목에 한국어 한 줄 소개·분류·태그가 있다', () => {
  for (const repo of catalog.repos) {
    assert.ok(repo.summary && repo.summary.length >= 8, `${repo.repo} 소개 없음`);
    assert.match(repo.summary, /[가-힣]/, `${repo.repo} 한국어 아님`);
    assert.ok(CATEGORIES.has(repo.category), `${repo.repo} 분류 ${repo.category}`);
    assert.ok(Array.isArray(repo.tags), `${repo.repo} 태그`);
    assert.ok(typeof repo.koreanDocs === 'boolean', `${repo.repo} koreanDocs`);
    assert.ok(typeof repo.docker === 'boolean', `${repo.repo} docker`);
    assert.ok(repo.url === `https://github.com/${repo.repo}`, `${repo.repo} url`);
  }
});

test('카탈로그: 별표 1,038개와 커뮤니티 수집분이 모두 실려 있다', () => {
  const via = (name) => curated.repos.filter((repo) => repo.addedVia === name).length;
  // 2026-12-25 별표 누락 감사 C1(표준 라이선스 54개)을 더해 764 → 818개,
  // 이어서 C2(조건부·자체 무료 32개 중 별표 31개)를 더해 818 → 849개,
  // 이어서 C4(README에만 자유 라이선스 표기 25개 중 24개)를 더해 849 → 873개,
  // 이어서 C3(카피레프트 168개 중 별표 165개, Trending 3개)를 더해 873 → 1,038개
  assert.equal(via('starred'), 1038);
  assert.ok(via('show_hn') + via('lobsters') >= 300, `커뮤니티 ${via('show_hn') + via('lobsters')}개`);
  const inCatalog = new Set(catalog.repos.map((repo) => repo.repo.toLowerCase()));
  const missing = curated.repos.filter((repo) => !inCatalog.has(repo.repo.toLowerCase()));
  assert.deepEqual(missing.map((repo) => repo.repo), []);
});

test('카탈로그: 수록 현황 집계가 실제와 맞는다', () => {
  const korean = catalog.repos.filter((repo) => repo.koreanDocs).length;
  const docker = catalog.repos.filter((repo) => repo.docker).length;
  const recent = catalog.repos.filter((repo) => repo.recent).length;
  assert.ok(korean > 60, `한국어 문서 ${korean}`);
  assert.ok(docker > 150, `Docker ${docker}`);
  assert.ok(recent > 700, `최근 3개월 ${recent}`);
  assert.ok(Date.parse(catalog.generatedAt) > 0);
});
