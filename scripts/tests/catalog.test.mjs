import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertCatalog,
  buildCatalog,
  buildEntry,
  buildStaleEntry,
  countHangul,
  detectDocker,
  detectKoreanDocs,
  hasKoreanReadmeFile,
  isCommercialLicense,
  isConditionalLicense,
  isNonCommercialLicense,
  isRecent,
  monthsAgo,
  sanitizeTags,
} from '../lib/catalog.mjs';

const curated = {
  repo: 'toss/es-toolkit',
  vendor: '토스',
  category: 'frontend',
  summary: 'lodash 대체 유틸리티',
  tags: ['TypeScript'],
};

const now = new Date('2026-11-26T00:00:00Z');

const repoJson = {
  name: 'es-toolkit',
  owner: { login: 'toss' },
  description: 'A modern JavaScript utility library',
  stargazers_count: 11399,
  forks_count: 320,
  open_issues_count: 68,
  language: 'TypeScript',
  license: { spdx_id: 'MIT', name: 'MIT License' },
  homepage: 'https://es-toolkit.dev',
  pushed_at: '2026-11-14T10:26:04Z',
  updated_at: '2026-11-20T00:00:00Z',
  created_at: '2024-03-01T00:00:00Z',
  archived: false,
  default_branch: 'main',
  topics: ['typescript', 'lodash'],
};

test('isCommercialLicense: 허용 목록만 true', () => {
  assert.equal(isCommercialLicense('MIT'), true);
  assert.equal(isCommercialLicense('Apache-2.0'), true);
  assert.equal(isCommercialLicense('BSD-3-Clause'), true);
  assert.equal(isCommercialLicense('GPL-3.0'), false);
  assert.equal(isCommercialLicense('AGPL-3.0'), false);
  assert.equal(isCommercialLicense('NOASSERTION'), false);
  assert.equal(isCommercialLicense(null), false);
  assert.equal(isCommercialLicense(undefined), false);
});

test('isConditionalLicense: AGPL·GPL은 상업 무료가 아니라 소스 공개 조건', () => {
  assert.equal(isConditionalLicense('AGPL-3.0'), true);
  assert.equal(isConditionalLicense('GPL-3.0'), true);
  assert.equal(isConditionalLicense('MIT'), false);
  assert.equal(isConditionalLicense('NOASSERTION'), false);
  assert.equal(isConditionalLicense(null), false);
  const entry = buildEntry({
    curated: { ...curated, repo: 'JinHo-von-Choi/iron-laws', category: 'tool' },
    repo: { ...repoJson, name: 'iron-laws', license: { spdx_id: 'AGPL-3.0', name: 'GNU Affero General Public License v3.0' } },
    readmeText: '한국어 문서',
    rootNames: ['LICENSE'],
    now,
  });
  assert.equal(entry.commercialUse, false);
  assert.equal(entry.conditionalLicense, true);
});

test('isConditionalLicense: CC-BY-SA와 혼합 카피레프트도 소스 공개 조건', () => {
  // 2026-12-25 별표 누락 감사 C3 카피레프트 168개 — AGPL·GPL·LGPL 외에
  // CC-BY-SA-4.0(출처 표시·동일 조건)과 LICENSE 원문으로 확인한 혼합 카피레프트도 조건부다.
  for (const license of [
    'GPL-2.0',
    'LGPL-2.1',
    'LGPL-3.0',
    'CC-BY-SA-4.0',
    'AGPL-3.0 + MIT',
    'AGPL-3.0 + MPL-2.0',
    'GPL-3.0 + MIT',
    'BSD + GPL-3.0 + CC-BY-SA-4.0',
    'GPL-2.0 / LGPL-2.1 / MPL-1.1',
  ]) {
    assert.equal(isConditionalLicense(license), true, license);
    assert.equal(isCommercialLicense(license), false, license);
  }
  // 상업 무료 라이선스는 조건부로 분류하지 않는다.
  for (const license of ['MIT', 'Apache-2.0', 'MPL-2.0', 'CC-BY-4.0']) {
    assert.equal(isConditionalLicense(license), false, license);
  }
  const entry = buildEntry({
    curated: { ...curated, repo: 'jwasham/coding-interview-university', category: 'learn' },
    repo: { ...repoJson, name: 'coding-interview-university', license: { spdx_id: 'CC-BY-SA-4.0', name: 'Creative Commons Attribution Share Alike 4.0 International' } },
    readmeText: 'english',
    rootNames: ['README.md'],
    now,
  });
  assert.equal(entry.commercialUse, false);
  assert.equal(entry.conditionalLicense, true);
});

test('isNonCommercialLicense: 비영리·연구 전용 라이선스는 상업 무료가 아니라 상업 이용 불가로 분류', () => {
  // 2026-12-28 사용자 승인으로 수록한 9개의 비영리·연구 전용 라이선스.
  for (const license of [
    'CC-BY-NC-4.0',
    'CC-BY-NC-SA-3.0',
    'CC-BY-NC-3.0',
    'NPOSL-3.0',
    'Qwen Research License',
    'MiniMax Non-Commercial',
    'DrissionPage Non-Commercial',
    'Custom NC License',
  ]) {
    assert.equal(isNonCommercialLicense(license), true, license);
    assert.equal(isCommercialLicense(license), false, license);
    assert.equal(isConditionalLicense(license), false, license);
  }
  for (const license of ['MIT', 'Apache-2.0', 'CC-BY-4.0', 'AGPL-3.0', 'CC-BY-SA-4.0']) {
    assert.equal(isNonCommercialLicense(license), false, license);
  }
  const entry = buildEntry({
    curated: {
      ...curated,
      repo: 'facebookresearch/co-tracker',
      category: 'ai',
      license: 'CC-BY-NC-4.0',
      licenseName: 'Creative Commons Attribution-NonCommercial 4.0 International',
    },
    repo: { ...repoJson, name: 'co-tracker', license: { spdx_id: 'NOASSERTION', name: 'Other' } },
    readmeText: 'English readme',
    rootNames: ['LICENSE.md'],
    now,
  });
  assert.equal(entry.commercialUse, false);
  // 비상업 전용은 소스 공개 조건(conditionalLicense)과 따로 분류한다.
  assert.equal(entry.conditionalLicense, false);
  assert.equal(entry.nonCommercial, true);
  // 일반 항목에는 nonCommercial 필드가 붙지 않는다.
  const normal = buildEntry({ curated, repo: repoJson, readmeText: 'English readme', rootNames: ['LICENSE'], now });
  assert.equal('nonCommercial' in normal, false);
  assert.equal(normal.nonCommercial, undefined);
});

test('isCommercialLicense: OFL-1.1 폰트, CC-BY-4.0, 조건부·자체·모델 라이선스도 상업 무료', () => {
  // Pretendard·D2 Coding처럼 앱·웹에 임베드해 배포해도 되는 글꼴 라이선스
  assert.equal(isCommercialLicense('OFL-1.1'), true);
  // CC-BY-4.0은 저작자·출처 표시를 붙이면 상업 사용까지 허용한다(heydamir/unslop)
  assert.equal(isCommercialLicense('CC-BY-4.0'), true);
  // ShareAlike(동일 조건 재배포)가 붙은 CC는 허용 목록에 넣지 않는다
  assert.equal(isCommercialLicense('CC-BY-SA-4.0'), false);
  // SPDX 표준은 아니지만 LICENSE 원문을 확인한 조건부·자체·모델 라이선스(조건은 요약의 ※ 문구로 안내)
  for (const license of [
    'MIT + Commons Clause 1.0',
    'GreenSock Standard "No Charge" License',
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
  ]) {
    assert.equal(isCommercialLicense(license), true, license);
  }
  assert.equal(isCommercialLicense('SSPL-1.0'), false);
  const entry = buildEntry({
    curated: { ...curated, repo: 'heydamir/unslop', category: 'tool' },
    repo: {
      ...repoJson,
      name: 'unslop',
      owner: { login: 'heydamir' },
      license: { spdx_id: 'CC-BY-4.0', name: 'Creative Commons Attribution 4.0 International' },
    },
    readmeText: 'English readme',
    rootNames: ['LICENSE'],
    now,
  });
  assert.equal(entry.license, 'CC-BY-4.0');
  assert.equal(entry.commercialUse, true);
  const curatedCanvas = buildEntry({
    curated: {
      ...curated,
      repo: 'DavidHDev/canvas-ui',
      category: 'frontend',
      license: 'MIT + Commons Clause 1.0',
      licenseName: 'MIT + Commons Clause License Condition v1.0',
    },
    repo: { ...repoJson, name: 'canvas-ui', license: { spdx_id: 'NOASSERTION', name: 'Other' } },
    readmeText: null,
    rootNames: ['LICENSE.md'],
    now,
  });
  assert.equal(curatedCanvas.license, 'MIT + Commons Clause 1.0');
  assert.equal(curatedCanvas.licenseSource, 'curated');
  assert.equal(curatedCanvas.commercialUse, true);
});

test('buildEntry: GitHub이 라이선스를 못 읽으면 직접 확인한 OFL-1.1을 쓴다', () => {
  const entry = buildEntry({
    curated: { ...curated, repo: 'orioncactus/pretendard', category: 'frontend', license: 'OFL-1.1' },
    repo: { ...repoJson, name: 'pretendard', license: { spdx_id: 'NOASSERTION', name: 'Other' } },
    readmeText: null,
    rootNames: ['LICENSE'],
    now,
  });

  assert.equal(entry.license, 'OFL-1.1');
  assert.equal(entry.licenseSource, 'curated');
  assert.equal(entry.commercialUse, true);
});

test('buildEntry: 사람이 적은 mcpSkill만 카탈로그에 남긴다', () => {
  const plain = buildEntry({ curated, repo: repoJson, readmeText: '', rootNames: [], now });
  assert.equal('mcpSkill' in plain, false); // 적지 않았으면 자동 판별에 맡긴다

  const forced = buildEntry({
    curated: { ...curated, mcpSkill: false },
    repo: repoJson,
    readmeText: '',
    rootNames: [],
    now,
  });
  assert.equal(forced.mcpSkill, false);
});

test('buildEntry: 라이선스 출처를 github·none으로 남긴다', () => {
  const fromApi = buildEntry({ curated, repo: repoJson, readmeText: '', rootNames: [], now });
  assert.equal(fromApi.licenseSource, 'github');

  const none = buildEntry({ curated, repo: { ...repoJson, license: null }, readmeText: '', rootNames: [], now });
  assert.equal(none.license, null);
  assert.equal(none.licenseSource, 'none');
  assert.equal(none.commercialUse, false);
});

test('countHangul: 한글 글자만 센다', () => {
  assert.equal(countHangul('카카오 한글 Analyzer'), 5);
  assert.equal(countHangul('no korean here'), 0);
  assert.equal(countHangul(''), 0);
  assert.equal(countHangul(null), 0);
});

test('hasKoreanReadmeFile: 한국어 README 파일 이름 변형', () => {
  assert.equal(hasKoreanReadmeFile(['README.md', 'README-ko_kr.md']), true);
  assert.equal(hasKoreanReadmeFile(['README.ko.md']), true);
  assert.equal(hasKoreanReadmeFile(['readme_kr.md']), true);
  assert.equal(hasKoreanReadmeFile(['README.md', 'README-ja_jp.md']), false);
  assert.equal(hasKoreanReadmeFile([]), false);
});

test('detectKoreanDocs: 큐레이션 값 > 파일 > 본문 한글 수', () => {
  assert.deepEqual(detectKoreanDocs({ curated: false, readmeText: '한'.repeat(500) }), {
    value: false,
    source: 'curated',
  });
  assert.deepEqual(detectKoreanDocs({ curated: undefined, rootNames: ['README.ko.md'] }), {
    value: true,
    source: 'readme',
  });
  assert.deepEqual(detectKoreanDocs({ curated: undefined, readmeText: '한'.repeat(120) }), {
    value: true,
    source: 'readme',
  });
  assert.deepEqual(detectKoreanDocs({ curated: undefined, readmeText: '한'.repeat(99) }), {
    value: false,
    source: 'readme',
  });
  // 영어 README 기여자 이름에 한글이 몇 자 섞인 경우는 한국어 문서로 보지 않는다
  assert.equal(detectKoreanDocs({ readmeText: 'Thanks 김철수' }).value, false);
});

test('detectDocker: 큐레이션 > 루트 Dockerfile > topics', () => {
  assert.deepEqual(detectDocker({ curated: true }), { value: true, source: 'curated' });
  assert.deepEqual(detectDocker({ rootNames: ['Dockerfile', 'package.json'] }), {
    value: true,
    source: 'detected',
  });
  assert.deepEqual(detectDocker({ topics: ['docker', 'nlp'] }), { value: true, source: 'detected' });
  assert.deepEqual(detectDocker({ rootNames: ['package.json'], topics: ['react'] }), {
    value: false,
    source: 'none',
  });
});

test('monthsAgo: 말일 보정', () => {
  assert.equal(monthsAgo(new Date('2026-05-31T00:00:00Z'), 3).toISOString().slice(0, 10), '2026-02-28');
  assert.equal(monthsAgo(new Date('2026-11-26T00:00:00Z'), 3).toISOString().slice(0, 10), '2026-08-26');
  assert.equal(monthsAgo(new Date('2026-01-15T00:00:00Z'), 3).toISOString().slice(0, 10), '2025-10-15');
});

test('isRecent: 90일 경계', () => {
  assert.equal(isRecent('2026-08-26T00:00:00Z', now), true);
  assert.equal(isRecent('2026-08-25T23:59:59Z', now), false);
  assert.equal(isRecent(null, now), false);
  assert.equal(isRecent('이상한 값', now), false);
});

test('buildEntry: 실제 API 응답을 카탈로그 항목으로', () => {
  const entry = buildEntry({
    curated,
    repo: repoJson,
    readmeText: '한국어 문서입니다 '.repeat(20),
    rootNames: ['README.md', 'README-ko_kr.md'],
    now,
  });

  assert.equal(entry.repo, 'toss/es-toolkit');
  assert.equal(entry.name, 'es-toolkit');
  assert.equal(entry.owner, 'toss');
  assert.equal(entry.stars, 11399);
  assert.equal(entry.license, 'MIT');
  assert.equal(entry.commercialUse, true);
  assert.equal(entry.koreanDocs, true);
  assert.equal(entry.koreanDocsSource, 'readme');
  assert.equal(entry.docker, false);
  assert.equal(entry.recent, true);
  assert.equal(entry.archived, false);
  assert.equal(entry.url, 'https://github.com/toss/es-toolkit');
  assert.equal(entry.stale, false);
});

test('buildEntry: 라이선스 없음·보관됨·오래된 푸시', () => {
  const entry = buildEntry({
    curated: { ...curated, repo: 'someone/old-tool', docker: true },
    repo: { ...repoJson, license: null, archived: true, pushed_at: '2022-03-23T05:55:06Z', homepage: '  ' },
    readmeText: 'english only',
    rootNames: ['Dockerfile'],
    now,
  });

  assert.equal(entry.license, null);
  assert.equal(entry.commercialUse, false);
  assert.equal(entry.docker, true);
  assert.equal(entry.dockerSource, 'curated');
  assert.equal(entry.archived, true);
  assert.equal(entry.recent, false);
  assert.equal(entry.homepage, null);
});

test('buildStaleEntry: 조회 실패해도 큐레이션 정보는 남는다', () => {
  const entry = buildStaleEntry(curated, now);
  assert.equal(entry.stars, null);
  assert.equal(entry.stale, true);
  assert.equal(entry.summary, curated.summary);
  assert.equal(entry.category, 'frontend');
  assert.equal(entry.license, null);
  assert.equal(entry.licenseSource, 'none');
});

test('buildStaleEntry: 직접 확인한 라이선스는 실패해도 유지된다', () => {
  const entry = buildStaleEntry({ ...curated, license: 'OFL-1.1' }, now);
  assert.equal(entry.license, 'OFL-1.1');
  assert.equal(entry.licenseSource, 'curated');
  assert.equal(entry.commercialUse, true);
});

function fakeClient(responses) {
  return {
    async getRepo(fullName) {
      const value = responses[fullName];
      if (value instanceof Error) throw value;
      return value ?? null;
    },
    async getReadme() {
      return 'english readme';
    },
    async getRootNames() {
      return ['README.md'];
    },
  };
}

test('buildCatalog: 성공 항목을 모두 담는다', async () => {
  const { catalog, errors } = await buildCatalog({
    curatedList: [curated, { ...curated, repo: 'naver/billboard.js', category: 'frontend' }],
    client: fakeClient({
      'toss/es-toolkit': repoJson,
      'naver/billboard.js': { ...repoJson, name: 'billboard.js', stargazers_count: 6026 },
    }),
    now,
  });

  assert.equal(catalog.count, 2);
  assert.equal(errors.length, 0);
  assert.equal(catalog.recentSince, '2026-08-26T00:00:00.000Z');
  assert.equal(catalog.generatedAt, now.toISOString());
  assert.equal(assertCatalog(catalog), true);
});

test('buildCatalog: 일부 실패하면 직전 카탈로그 값을 유지하고 나머지는 갱신', async () => {
  const previous = [
    { ...buildStaleEntry({ ...curated, repo: 'prev/repo' }, now), stars: 10000, stale: false },
  ];
  const { catalog, errors } = await buildCatalog({
    curatedList: [curated, { ...curated, repo: 'prev/repo' }, { ...curated, repo: 'gone/repo' }],
    client: fakeClient({
      'toss/es-toolkit': repoJson,
      'prev/repo': new Error('GitHub 502'),
      'gone/repo': null,
    }),
    previousRepos: previous,
    now,
  });

  assert.equal(catalog.count, 3);
  assert.equal(errors.length, 2);
  assert.equal(catalog.repos[0].stars, 11399); // 새로 갱신
  assert.equal(catalog.repos[1].stars, 10000); // 직전 값 유지
  assert.equal(catalog.repos[0].stale, false);
  assert.equal(catalog.repos[1].stale, true);
  assert.equal(previous[0].stale, false); // 입력 카탈로그는 변경하지 않는다
  assert.equal(catalog.repos[2].stale, true); // 직전 값도 없으면 최소 항목
});

test('buildCatalog: 전부 실패하면 던진다(기존 파일 보호)', async () => {
  await assert.rejects(
    () =>
      buildCatalog({
        curatedList: [curated],
        client: fakeClient({ 'toss/es-toolkit': new Error('rate limit') }),
        now,
      }),
    /모든 저장소 조회에 실패/,
  );
});

test('buildCatalog: README 실패는 치명적이지 않다', async () => {
  const client = {
    async getRepo() {
      return repoJson;
    },
    async getReadme() {
      throw new Error('readme timeout');
    },
    async getRootNames() {
      throw new Error('contents timeout');
    },
  };
  const { catalog, errors } = await buildCatalog({ curatedList: [curated], client, now });
  assert.equal(catalog.count, 1);
  assert.equal(errors.length, 1);
  assert.equal(errors[0].stage, 'readme');
  assert.equal(catalog.repos[0].stars, 11399);
});

test('assertCatalog: 깨진 데이터는 거부한다', () => {
  const good = {
    generatedAt: now.toISOString(),
    repos: [
      {
        repo: 'toss/es-toolkit',
        summary: '요약',
        stars: 1,
        category: 'frontend',
        koreanDocs: false,
        docker: false,
        commercialUse: true,
      },
    ],
  };
  assert.equal(assertCatalog(good), true);

  assert.throws(() => assertCatalog({ generatedAt: now.toISOString(), repos: [] }), /비어 있습니다/);
  assert.throws(
    () => assertCatalog({ generatedAt: now.toISOString(), repos: [{ ...good.repos[0], category: 'nope' }] }),
    /알 수 없는 카테고리/,
  );
  assert.throws(
    () => assertCatalog({ generatedAt: now.toISOString(), repos: [{ ...good.repos[0], stars: '1' }] }),
    /stars 형식/,
  );
  assert.throws(() => assertCatalog({ repos: good.repos }), /generatedAt/);
  // 비상업 전용과 소스 공개 조건이 함께 true면 거부한다.
  assert.throws(
    () => assertCatalog({ generatedAt: now.toISOString(), repos: [{ ...good.repos[0], conditionalLicense: true, nonCommercial: true }] }),
    /함께 true/,
  );
  assert.throws(
    () => assertCatalog({ generatedAt: now.toISOString(), repos: [{ ...good.repos[0], nonCommercial: 'yes' }] }),
    /nonCommercial 형식/,
  );
});

import { mapGraphqlRepo } from '../lib/github.mjs';

test('mapGraphqlRepo: GraphQL 노드를 REST 모양으로 바꾼다', () => {
  const mapped = mapGraphqlRepo({
    name: 'es-toolkit',
    owner: { login: 'toss' },
    description: 'desc',
    stargazerCount: 12000,
    forkCount: 300,
    issues: { totalCount: 42 },
    primaryLanguage: { name: 'TypeScript' },
    licenseInfo: { spdxId: 'MIT', name: 'MIT License' },
    homepageUrl: 'https://es-toolkit.dev',
    pushedAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-02T00:00:00Z',
    createdAt: '2024-03-01T00:00:00Z',
    isArchived: false,
    defaultBranchRef: { name: 'main' },
  });
  assert.equal(mapped.stargazers_count, 12000);
  assert.equal(mapped.open_issues_count, 42);
  assert.equal(mapped.license.spdx_id, 'MIT');
  assert.equal(mapped.topics, undefined); // 토픽은 이전 값 재사용
  assert.equal(mapGraphqlRepo(null), null);
});

test('buildCatalog: 이전 항목이 있으면 README를 다시 받지 않고 판정을 재사용한다', async () => {
  const previous = [{
    ...buildEntry({ curated, repo: repoJson, readmeText: '한국어 문서입니다 '.repeat(20), rootNames: ['Dockerfile'], now }),
  }];
  assert.equal(previous[0].koreanDocs, true);
  assert.equal(previous[0].docker, true);
  let readmeCalls = 0;
  const client = {
    getRepo: async () => ({ ...repoJson, stargazers_count: 99999, topics: undefined }),
    getReadme: async () => { readmeCalls += 1; return null; },
    getRootNames: async () => { readmeCalls += 1; return []; },
  };
  const { catalog, errors } = await buildCatalog({
    curatedList: [curated], client, now, previousRepos: previous,
  });
  assert.equal(errors.length, 0);
  assert.equal(readmeCalls, 0);
  assert.equal(catalog.repos[0].stars, 99999);
  assert.equal(catalog.repos[0].koreanDocs, true);
  assert.equal(catalog.repos[0].docker, true);
  assert.deepEqual(catalog.repos[0].topics, previous[0].topics);
});

test('buildEntry: GitHub이 NOASSERTION으로 읽으면 이전 라이선스를 유지한다', () => {
  const previous = { license: 'MIT', licenseName: 'MIT License', licenseSource: 'github', topics: [] };
  const entry = buildEntry({
    curated,
    repo: { ...repoJson, license: { spdx_id: 'NOASSERTION', name: 'Other' } },
    readmeText: undefined,
    rootNames: undefined,
    now,
    previous,
  });
  assert.equal(entry.license, 'MIT');
  assert.equal(entry.commercialUse, true);
});

test('sanitizeTags: 빈 값과 앞뒤가 하이픈으로 잘린 태그·토픽만 빼고 정상 값은 그대로 둔다', () => {
  assert.deepEqual(sanitizeTags(['Python', 'adhd', 'claude-', '-broken', ' ', '', null]), ['Python', 'adhd']);
  // 안쪽 하이픈·기호가 있는 정상 태그는 건드리지 않는다.
  assert.deepEqual(sanitizeTags(['claude-code-plugin', 'c++', '.net', '한국어 태그']), [
    'claude-code-plugin',
    'c++',
    '.net',
    '한국어 태그',
  ]);
  assert.deepEqual(sanitizeTags(undefined), []);
});

test('buildEntry: 원본 GitHub 토픽·큐레이션 태그에 섞인 잘린 값(claude-)은 카탈로그에서 뺀다', () => {
  // ayghri/i-have-adhd의 원본 GitHub 토픽에 'claude-'가 실제로 있어 자동 동기화로 들어온다.
  const entry = buildEntry({
    curated: { ...curated, tags: ['Python', 'adhd', 'claude-', 'claude-code-plugin'] },
    repo: { ...repoJson, topics: ['adhd', 'claude-', 'claude-code-plugin'] },
    readmeText: '',
    rootNames: [],
    now,
  });
  assert.deepEqual(entry.tags, ['Python', 'adhd', 'claude-code-plugin']);
  assert.deepEqual(entry.topics, ['adhd', 'claude-code-plugin']);
});

test('buildEntry: 이전 카탈로그에서 재사용하는 토픽도 잘린 값은 거른다', () => {
  const previous = { license: 'MIT', licenseName: 'MIT License', licenseSource: 'github', topics: ['adhd', 'claude-', 'claude-skills'] };
  const entry = buildEntry({
    curated,
    repo: { ...repoJson, topics: undefined },
    readmeText: undefined,
    rootNames: undefined,
    now,
    previous,
  });
  assert.deepEqual(entry.topics, ['adhd', 'claude-skills']);
});
