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

test('카탈로그: 모든 항목이 상업 무료·소스 공개 조건·비상업 전용 중 하나로 표시되고 서로 섞이지 않는다', () => {
  const bad = catalog.repos.filter(
    (repo) => !COMMERCIAL.has(repo.license) && repo.conditionalLicense !== true && repo.nonCommercial !== true,
  );
  assert.deepEqual(bad.map((repo) => repo.repo), []);
  const conditional = catalog.repos.filter((repo) => repo.conditionalLicense);
  assert.ok(conditional.length > 0, '조건부 항목 없음');
  // 2026-12-25 C3 카피레프트 168개: AGPL·GPL·LGPL 외에 CC-BY-SA-4.0(출처 표시·동일 조건)과
  // 혼합 카피레프트(`BSD + GPL-3.0 + CC-BY-SA-4.0` 등)도 소스 공개 조건으로 표시한다.
  // 2026-12-26 OlivierLaflamme/Cheatsheet-God(README 배지 CC-BY-SA-4.0)도 소스 공개 조건으로 들어왔다.
  const COPYLEFT = /^(A?GPL|LGPL|CC-BY-SA)-|^BSD \+/;
  // 2026-12-28 사용자 승인으로 수록한 비영리·연구 전용 9개. 소스 공개 의무가 아니라
  // 상업 이용 자체가 금지라 commercialUse: false·conditionalLicense: false·nonCommercial: true로 따로 표시한다.
  const NON_COMMERCIAL = /^(CC-BY-NC|NPOSL)-|^(Qwen Research License|MiniMax Non-Commercial|DrissionPage Non-Commercial|Custom NC License)$/;
  for (const repo of conditional) {
    assert.equal(repo.commercialUse, false, `${repo.repo} 조건부인데 상업 무료로 표시`);
    assert.notEqual(repo.nonCommercial, true, `${repo.repo} 조건부인데 비상업 전용으로 표시`);
    assert.match(repo.license, COPYLEFT, `${repo.repo} 조건부 라이선스 ${repo.license}`);
  }
  for (const repo of catalog.repos.filter((item) => item.nonCommercial === true)) {
    assert.equal(repo.commercialUse, false, `${repo.repo} 비상업 전용인데 상업 무료로 표시`);
    assert.equal(repo.conditionalLicense, false, `${repo.repo} 비상업 전용인데 소스 공개 조건으로 표시`);
    assert.match(repo.license, NON_COMMERCIAL, `${repo.repo} 비상업 전용 라이선스 ${repo.license}`);
    assert.match(repo.summary, /※ 비상업 전용/, `${repo.repo} 비상업 전용 주의 문구 없음`);
  }
  const commercial = catalog.repos.filter((repo) => repo.commercialUse).length;
  const nonCommercial = catalog.repos.filter((repo) => repo.nonCommercial === true).length;
  assert.equal(commercial + conditional.length + nonCommercial, catalog.count, '상업 무료·소스 공개 조건·비상업 전용 합계');
});

test('카탈로그: 비영리·연구 전용 9개는 비상업 전용으로 표시하고 상업 무료에서 뺀다', () => {
  const expected = [
    'NirDiamant/RAG_Techniques',
    'realpython/python-guide',
    'NirDiamant/agents-towards-production',
    'g1879/DrissionPage',
    'facebookresearch/co-tracker',
    'QwenLM/Qwen-Image-2.1',
    'darklow/django-suit',
    'scrapfly/Antibot-Detector',
    'MiniMax-AI/MiniMax-M2.7',
  ];
  const byRepo = new Map(catalog.repos.map((repo) => [repo.repo.toLowerCase(), repo]));
  for (const name of expected) {
    const repo = byRepo.get(name.toLowerCase());
    assert.ok(repo, `${name} 없음`);
    assert.equal(repo.commercialUse, false, `${name} 상업 무료로 표시`);
    assert.equal(repo.conditionalLicense, false, `${name} 소스 공개 조건으로 표시`);
    assert.equal(repo.nonCommercial, true, `${name} nonCommercial 아님`);
    assert.equal(repo.licenseSource, 'curated', `${name} 라이선스 출처`);
    assert.match(repo.summary, /※ 비상업 전용/, `${name} 비상업 전용 주의 문구 없음`);
  }
  assert.equal(catalog.repos.filter((repo) => repo.nonCommercial === true).length, expected.length);
});

// 보관(archived)된 저장소는 숫자 상한(`보관됨 <= 7`)이 아니라 이름 목록으로 관리한다.
// 예전에는 개수 상한이라서 별표 저장소 하나가 상류에서 새로 보관되기만 해도
// 일일 동기화·배포(단위 테스트 → 동기화 → 배포)가 통째로 막혔다.
// - ARCHIVED_AT_CURATION: 처음부터 보관 상태로 알고 넣은 큐레이션 항목 5개
// - ARCHIVED_UPSTREAM: 별표 경로로 넣을 때는 멀쩡했는데 나중에 상류에서 보관된 2개
//   (2026-12-22 mandiant/commando-vm, 2026-12-24 phishai/idn_generator)
// 알던 7개가 그대로 보관 상태인지는 실패로 확인하고, 목록에 없는 새 보관 항목은
// 실패 대신 경고 목록으로 알려 확인 후 목록에 추가하게 한다.
const ARCHIVED_AT_CURATION = new Set([
  'kakaobrain/pororo',
  'nhn/tui.editor',
  'supertone-oss-archive/supertonic',
  'ridi/react-viewer',
  'devsisters/shardcake',
]);
const ARCHIVED_UPSTREAM = new Set(['mandiant/commando-vm', 'phishai/idn_generator']);
const KNOWN_ARCHIVED = new Set([...ARCHIVED_AT_CURATION, ...ARCHIVED_UPSTREAM]);

test('카탈로그: 보관된 저장소는 이름 목록(7개)으로 관리하고, 상류에서 새로 보관된 항목은 실패 대신 경고로 알린다', (t) => {
  const archived = catalog.repos.filter((repo) => repo.archived);
  const archivedNames = new Set(archived.map((repo) => repo.repo.toLowerCase()));

  // 회귀 검증: 기존에 알던 보관됨 7개는 그대로 보관 상태로 남아 있어야 한다.
  assert.equal(KNOWN_ARCHIVED.size, 7);
  const missingKnown = [...KNOWN_ARCHIVED].filter((name) => !archivedNames.has(name));
  assert.deepEqual(missingKnown, [], `알던 보관됨 저장소가 카탈로그에서 빠졌거나 보관이 풀림: ${missingKnown.join(', ')}`);

  // 목록에 없는 보관 항목은 상류 사정으로 언제든 새로 생길 수 있다(별표 저장소가 보관되거나
  // 제보 저장소가 보관되는 등). 실패로 막지 않고 이름을 경고로 남겨, 살펴본 뒤 위 목록에 추가한다.
  const newlyArchived = archived.filter((repo) => !KNOWN_ARCHIVED.has(repo.repo.toLowerCase()));
  if (newlyArchived.length === 0) {
    t.diagnostic(`보관됨 ${archived.length}개 — 알려진 이름 목록 ${KNOWN_ARCHIVED.size}개와 일치`);
    return;
  }
  const curatedByRepo = new Map(curated.repos.map((repo) => [repo.repo.toLowerCase(), repo]));
  const lines = newlyArchived.map((repo) => {
    const source = curatedByRepo.get(repo.repo.toLowerCase());
    return `${repo.repo}(addedVia: ${source?.addedVia ?? 'curated'})`;
  });
  t.diagnostic(
    `! 알려진 목록에 없는 보관됨 저장소 ${newlyArchived.length}개 — 확인 후 ARCHIVED_UPSTREAM(또는 ARCHIVED_AT_CURATION)에 추가하세요: ${lines.join(', ')}`,
  );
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

test('카탈로그: 태그·토픽에 빈 값이나 앞뒤가 하이픈으로 잘린 값(claude- 등)이 없다', () => {
  // ayghri/i-have-adhd의 원본 GitHub 토픽 'claude-'처럼 잘린 값이 태그·토픽에 남지 않게 한다.
  const malformed = (value) =>
    typeof value !== 'string' || value.trim() !== value || value === '' || value.startsWith('-') || value.endsWith('-');
  const badCatalog = catalog.repos.flatMap((repo) =>
    [...(repo.tags ?? []), ...(repo.topics ?? [])]
      .filter(malformed)
      .map((value) => `${repo.repo}: ${JSON.stringify(value)}`),
  );
  assert.deepEqual(badCatalog, []);
  const badCurated = curated.repos.flatMap((repo) =>
    (repo.tags ?? []).filter(malformed).map((value) => `${repo.repo}: ${JSON.stringify(value)}`),
  );
  assert.deepEqual(badCurated, []);
});

test('카탈로그: 별표 1,047개와 커뮤니티 수집분이 모두 실려 있다', () => {
  const via = (name) => curated.repos.filter((repo) => repo.addedVia === name).length;
  // 2026-12-25 별표 누락 감사 C1(표준 라이선스 54개)을 더해 764 → 818개,
  // 이어서 C2(조건부·자체 무료 32개 중 별표 31개)를 더해 818 → 849개,
  // 이어서 C4(README에만 자유 라이선스 표기 25개 중 24개)를 더해 849 → 873개,
  // 이어서 C3(카피레프트 168개 중 별표 165개, Trending 3개)를 더해 873 → 1,038개,
  // 2026-12-26 마무리 정비: 404 techinz/browsers-benchmark(-1) 제거 · OlivierLaflamme/Cheatsheet-God(+1) 수록 → 1,038개 그대로
  // 2026-12-28 비영리·연구 전용 C5 9개(별표)를 비상업 전용 표시로 수록 → 1,038 → 1,047개
  assert.equal(via('starred'), 1047);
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
