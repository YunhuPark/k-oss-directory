import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_CATALOG_URL,
  SCORE_BONUS,
  SYNONYM_GROUPS,
  SYNONYM_WEIGHT,
  USAGE,
  analyzeProject,
  canonicalLanguage,
  expandTokens,
  findRepos,
  formatText,
  loadCatalog,
  matchesQuery,
  normalize,
  parseArgs,
  parseRequirementLine,
  projectSignals,
  queryTokens,
  run,
  scoreRepo,
  synonymsOf,
  validateCatalog,
} from './find.mjs';

const SCRIPT_PATH = fileURLToPath(new URL('./find.mjs', import.meta.url));
const FILTER_URL = new URL('../../../public/lib/filter.mjs', import.meta.url);
const HAS_FILTER = existsSync(fileURLToPath(FILTER_URL));

/* ── 표본 카탈로그(실제 catalog.json과 같은 필드 모양) ─────────────── */

const BASE_REPO = {
  repo: 'ex/base',
  name: 'base',
  owner: 'ex',
  vendor: 'Ex',
  category: 'tool',
  summary: '기본 항목',
  description: '',
  tags: [],
  topics: [],
  language: null,
  stars: 10,
  license: 'MIT',
  licenseName: 'MIT License',
  licenseSource: 'github',
  commercialUse: true,
  conditionalLicense: false,
  homepage: null,
  pushedAt: '2026-12-01T00:00:00Z',
  archived: false,
  koreanDocs: false,
  docker: false,
  recent: true,
  stale: false,
};

function repo(overrides) {
  return { ...BASE_REPO, ...overrides, url: `https://github.com/${overrides.repo}` };
}

const REACT_KIT = repo({
  repo: 'toss/react-kit',
  name: 'react-kit',
  vendor: '토스',
  category: 'frontend',
  summary: 'React UI 컴포넌트 모음집. 접근성 좋은 모달과 테이블을 제공한다.',
  description: 'React UI component kit',
  tags: ['React', 'UI', '컴포넌트'],
  topics: ['design-system'],
  language: 'TypeScript',
  stars: 5200,
  pushedAt: '2026-12-20T00:00:00Z',
});

const VUE_KIT = repo({
  repo: 'ex/vue-kit',
  name: 'vue-kit',
  category: 'frontend',
  summary: 'Vue UI 컴포넌트 모음',
  description: 'Vue UI component collection',
  tags: ['Vue', 'UI', '컴포넌트'],
  language: 'JavaScript',
  stars: 200,
  recent: false,
  pushedAt: '2026-03-01T00:00:00Z',
});

const MCP_SERVER = repo({
  repo: 'ex/py-mcp-server',
  name: 'py-mcp-server',
  category: 'ai',
  summary: '파이썬으로 MCP 서버를 만드는 라이브러리',
  description: 'Build an MCP server in Python',
  tags: ['Python', 'MCP', '서버', 'RAG'],
  language: 'Python',
  stars: 900,
});

const AGPL_TOOL = repo({
  repo: 'ex/agpl-mcp',
  name: 'agpl-mcp',
  category: 'tool',
  summary: 'MCP 서버를 묶는 도구 (AGPL)',
  description: 'MCP server toolbox',
  tags: ['MCP', '서버'],
  language: 'Python',
  license: 'AGPL-3.0',
  commercialUse: false,
  conditionalLicense: true,
  stars: 700,
});

const ARCHIVED_UI = repo({
  repo: 'ex/archived-ui',
  name: 'archived-ui',
  category: 'frontend',
  summary: '예전 UI 컴포넌트 라이브러리',
  description: 'Old UI component library',
  tags: ['UI', '컴포넌트'],
  language: 'TypeScript',
  archived: true,
  stars: 4000,
  recent: false,
  pushedAt: '2024-01-01T00:00:00Z',
});

const KOREAN_UI = repo({
  repo: 'ex/korean-ui',
  name: 'korean-ui',
  category: 'frontend',
  summary: '한국어 문서가 있는 UI 컴포넌트',
  description: 'UI component with Korean docs',
  tags: ['UI', '컴포넌트'],
  language: 'Dart',
  koreanDocs: true,
  stars: 30,
});

/** 점수 비교용 쌍둥이: 내용은 같고 한 필드만 다르다 */
const TWIN_COMMERCIAL = repo({ repo: 'ex/twin-a', name: 'twin-a', summary: 'mcp 서버 툴', tags: ['MCP'], stars: 100 });
const TWIN_COPYLEFT = repo({
  repo: 'ex/twin-b',
  name: 'twin-b',
  summary: 'mcp 서버 툴',
  tags: ['MCP'],
  stars: 100,
  license: 'GPL-3.0',
  commercialUse: false,
  conditionalLicense: true,
});
const TWIN_TS = repo({ repo: 'ex/twin-ts', name: 'twin-ts', summary: 'mcp 서버 툴', tags: ['MCP'], language: 'TypeScript', stars: 100 });
const TWIN_PY = repo({ repo: 'ex/twin-py', name: 'twin-py', summary: 'mcp 서버 툴', tags: ['MCP'], language: 'Python', stars: 100 });
const TWIN_JS = repo({ repo: 'ex/twin-js', name: 'twin-js', summary: 'mcp 서버 툴', tags: ['MCP'], language: 'JavaScript', stars: 100 });
const TWIN_RECENT = repo({ repo: 'ex/twin-recent', name: 'twin-recent', summary: 'mcp 서버 툴', tags: ['MCP'], stars: 100, recent: true, pushedAt: '2026-12-20T00:00:00Z' });
const TWIN_STALE = repo({ repo: 'ex/twin-stale', name: 'twin-stale', summary: 'mcp 서버 툴', tags: ['MCP'], stars: 100, recent: false, pushedAt: '2026-01-05T00:00:00Z' });
/** 3글자 이하 검색어 보정 확인용: 설명 속 글자(storage⊃rag)는 걸리지 않아야 한다 */
const STORAGE_TOOL = repo({ repo: 'ex/storage-tool', name: 'storage-tool', summary: '대용량 파일 storage 관리 도구', tags: ['storage'], description: 'file storage manager' });
const RAG_TOOL = repo({ repo: 'ex/rag-tool', name: 'rag-tool', summary: '문서 RAG 검색 도구', tags: ['RAG'], description: 'retrieval augmented generation' });

const CORPUS = [REACT_KIT, VUE_KIT, MCP_SERVER, AGPL_TOOL, ARCHIVED_UI, KOREAN_UI, STORAGE_TOOL, RAG_TOOL];

function makeCatalog(repos = CORPUS) {
  return {
    generatedAt: '2026-12-27T00:55:18.155Z',
    recentSince: '2026-09-27T00:55:18.155Z',
    source: 'github-api',
    count: repos.length,
    repos,
  };
}

/** 가짜 stdout/stderr로 run()을 돌린다 */
async function execCli(argv, { cwd, fetchImpl } = {}) {
  let out = '';
  let err = '';
  const stdout = { write: (chunk) => { out += chunk; return true; } };
  const stderr = { write: (chunk) => { err += chunk; return true; } };
  const code = await run(argv, { stdout, stderr, cwd, fetchImpl });
  return { code, out, err };
}

function tempDir(t, prefix = 'koss-finder-test-') {
  const dir = mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function writeFixture(dir, files) {
  for (const [name, content] of Object.entries(files)) {
    const filePath = path.join(dir, name);
    mkdirSync(path.dirname(filePath), { recursive: true });
    writeFileSync(filePath, content);
  }
}

/* ════════════════════════════════════════════════════════════════════
 * 1. 검색 코어 — 사이트(public/lib/filter.mjs)와의 정합성
 * ════════════════════════════════════════════════════════════════════ */

test('유의어 사전: 58묶음 이상, 한·영 낱말이 섞여 있고 화면·AI·크롤링이 이어진다', () => {
  assert.ok(SYNONYM_GROUPS.length >= 58, `묶음 ${SYNONYM_GROUPS.length}개`);
  for (const term of ['ui', 'ux', 'screen', '프론트엔드']) assert.ok(synonymsOf('화면').includes(term), `화면 → ${term}`);
  assert.ok(synonymsOf('AI').includes('llm'));
  assert.ok(synonymsOf('크롤링').includes('scraping'));
  assert.deepEqual(synonymsOf('없는낱말'), []);
});

test('토큰화·검색어 확장: k-ui-ux 분리, 정확 일치 1.0 · 유의어 0.5, 한 글자 영문은 확장 안 함', () => {
  assert.deepEqual(queryTokens('k-ui-ux'), ['k', 'ui', 'ux']);
  assert.deepEqual(queryTokens('  React_Next/JS  '), ['react', 'next', 'js']);
  assert.equal(normalize('  A   B '), 'a b');
  const expanded = expandTokens('화면');
  assert.equal(expanded.find((item) => item.term === '화면').weight, 1);
  assert.equal(expanded.find((item) => item.term === 'ui').weight, SYNONYM_WEIGHT);
  assert.deepEqual(expandTokens('k').map((item) => item.term), ['k']);
});

test('filter.mjs와 검색 코어 정합성 (유의어 사전·토큰화·확장·BM25 점수·AND 매칭)', { skip: HAS_FILTER ? false : 'public/lib/filter.mjs 없음(스킬 단독 설치)' }, async () => {
  const site = await import(FILTER_URL.href);
  assert.deepEqual(SYNONYM_GROUPS, site.SYNONYM_GROUPS, '유의어 사전이 filter.mjs와 같아야 한다');
  for (const query of ['화면', '크롤링', 'k-ui-ux', 'react 쿼리', '문서 pdf', '챗봇', 'RAG MCP 서버']) {
    assert.deepEqual(queryTokens(query), site.queryTokens(query), `queryTokens(${query})`);
    assert.deepEqual(expandTokens(query), site.expandTokens(query), `expandTokens(${query})`);
  }
  for (const query of ['UI 컴포넌트', 'mcp 서버', '없는낱말']) {
    for (const item of CORPUS) {
      assert.equal(matchesQuery(item, query), site.matchesQuery(item, query), `matchesQuery(${item.repo}, ${query})`);
    }
  }
  for (const item of [REACT_KIT, MCP_SERVER, VUE_KIT]) {
    for (const query of ['컴포넌트', '서버', '챗봇']) {
      const ours = scoreRepo(item, expandTokens(query));
      const theirs = site.scoreRepo(item, expandTokens(query));
      assert.ok(Math.abs(ours - theirs) < 1e-9, `${item.repo} scoreRepo(${query}): ${ours} vs ${theirs}`);
    }
  }
});

/* ════════════════════════════════════════════════════════════════════
 * 2. 프로젝트 분석 (--project)
 * ════════════════════════════════════════════════════════════════════ */

test('parseRequirementLine: 버전·환경표식·주석·옵션을 걷어내고 패키지 이름만 남긴다', () => {
  assert.equal(parseRequirementLine('fastapi==0.115.0'), 'fastapi');
  assert.equal(parseRequirementLine('uvicorn[standard]>=0.30  # 서버'), 'uvicorn');
  assert.equal(parseRequirementLine('pydantic >= 2.7 ; python_version >= "3.10"'), 'pydantic');
  assert.equal(parseRequirementLine('# 주석'), null);
  assert.equal(parseRequirementLine('-r requirements-dev.txt'), null);
  assert.equal(parseRequirementLine('-e git+https://example.com/x.git#egg=my-pkg'), 'my-pkg');
});

test('analyzeProject: package.json(React·Next.js·TypeScript)에서 언어·프레임워크·의존성·키워드를 뽑는다', (t) => {
  const dir = tempDir(t);
  writeFixture(dir, {
    'package.json': JSON.stringify({
      name: 'admin-dashboard',
      description: '운영자를 위한 관리자 대시보드 프론트엔드',
      dependencies: { next: '15.1.0', react: '19.0.0', 'react-dom': '19.0.0', zustand: '^5.0.0', tailwindcss: '^3.4.0' },
      devDependencies: { typescript: '^5.6.0', '@types/react': '^19.0.0', '@types/node': '^22.0.0', eslint: '^9.0.0' },
    }),
    'README.md': '# Admin Dashboard\n\nNext.js와 React로 만든 관리자 대시보드 UI입니다. 차트와 접근성을 지원합니다.\n',
  });
  const project = analyzeProject(dir);
  assert.ok(project.languages.includes('TypeScript'));
  assert.ok(project.languages.includes('JavaScript'));
  for (const fw of ['Next.js', 'React', 'Zustand', 'Tailwind CSS']) assert.ok(project.frameworks.includes(fw), fw);
  assert.ok(project.dependencies.includes('next'));
  assert.ok(project.dependencies.includes('react-dom'));
  assert.ok(!project.dependencies.includes('@types/react'), '@types/*는 의존성 목록에서 뺀다');
  assert.ok(project.keywords.includes('dashboard') || project.keywords.includes('대시보드'));
  assert.match(project.description, /관리자 대시보드/);
  assert.deepEqual(project.files.sort(), ['README.md', 'package.json']);
  // react-dom은 React 프레임워크 신호로만 쓰고 'dom' 같은 조각은 따로 신호로 만들지 않는다
  assert.ok(project.frameworkTerms.includes('react'));
  assert.ok(!project.frameworkTerms.includes('react-dom'));
  assert.ok(project.frameworkDeps.includes('react-dom'));
});

test('analyzeProject: requirements.txt + README(FastAPI·LangChain·MCP RAG 챗봇)', (t) => {
  const dir = tempDir(t);
  writeFixture(dir, {
    'requirements.txt': [
      'fastapi==0.115.0',
      'uvicorn[standard]>=0.30',
      'pydantic>=2.7',
      'langchain>=0.3',
      'langchain-openai',
      'chromadb',
      'sentence-transformers',
      'mcp',
      'pypdf',
      'tenacity==8.2.3',
      'python-dotenv',
    ].join('\n'),
    'README.md': '# DocQ — 사내 문서 RAG 챗봇 MCP 서버\n\n사내 위키와 PDF 문서를 임베딩해서 검색하고 근거와 함께 답하는 RAG 챗봇 백엔드입니다.\n',
  });
  const project = analyzeProject(dir);
  assert.deepEqual(project.languages, ['Python']);
  for (const fw of ['FastAPI', 'LangChain', 'Chroma', 'MCP', 'pypdf']) assert.ok(project.frameworks.includes(fw), fw);
  for (const kw of ['rag', 'mcp', 'pdf', '챗봇', '검색']) assert.ok(project.keywords.includes(kw), kw);
  assert.match(project.description, /RAG 챗봇/);
  const signals = projectSignals(project);
  const frameworkSignal = signals.find((signal) => signal.term === 'fastapi');
  assert.equal(frameworkSignal.kind, 'framework');
  assert.equal(frameworkSignal.weight, 1.0);
  assert.ok(signals.some((signal) => signal.term === 'tenacity' && signal.kind === 'dependency' && signal.weight === 0.55));
  const chromaSignals = signals.filter((signal) => signal.term === 'chromadb');
  assert.equal(chromaSignals.length, 1, 'Chroma 프레임워크로 판별된 의존성은 따로 중복 신호를 만들지 않는다');
  assert.equal(chromaSignals[0].kind, 'framework');
  assert.ok(!signals.some((signal) => signal.term === 'python-dotenv'), 'dotenv는 신호에서 뺀다');
  assert.ok(!signals.some((signal) => signal.term === 'langchain-openai'), '프레임워크로 판별된 의존성은 원래 이름을 신호로 쓰지 않는다');
});

test('analyzeProject: pyproject.toml(PEP 621 배열 + poetry 표)을 읽는다', (t) => {
  const dir = tempDir(t);
  writeFixture(dir, {
    'pyproject.toml': `[project]
name = "doc-bot"
description = "사내 문서 RAG 봇"
requires-python = ">=3.11"
dependencies = [
  "fastapi>=0.115",
  "chromadb>=0.5; python_version >= '3.10'",
  "python-docx",
]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff"]

[tool.poetry.dependencies]
python = "^3.11"
streamlit = "^1.40"
httpx = "^0.27"
`,
  });
  const project = analyzeProject(dir);
  assert.deepEqual(project.languages, ['Python']);
  for (const dep of ['fastapi', 'chromadb', 'python-docx', 'pytest', 'streamlit', 'httpx']) {
    assert.ok(project.dependencies.includes(dep), `의존성 ${dep}`);
  }
  assert.ok(project.frameworks.includes('FastAPI'));
  assert.ok(project.frameworks.includes('Chroma'));
  assert.ok(project.frameworks.includes('Streamlit'));
  assert.equal(project.description, '사내 문서 RAG 봇');
});

test('analyzeProject: Cargo.toml·go.mod·pubspec.yaml을 읽는다', (t) => {
  const rustDir = tempDir(t);
  writeFixture(rustDir, {
    'Cargo.toml': `[package]
name = "fast-api-server"
description = "Rust API 서버"

[dependencies]
axum = "0.7"
serde = { version = "1", features = ["derive"] }
tokio = { version = "1", features = ["full"] }

[dependencies.sqlx]
version = "0.8"
`,
  });
  const rust = analyzeProject(rustDir);
  assert.deepEqual(rust.languages, ['Rust']);
  assert.ok(rust.frameworks.includes('Axum'));
  assert.ok(rust.frameworks.includes('Tokio'));
  assert.ok(rust.dependencies.includes('sqlx'));
  assert.equal(rust.description, 'Rust API 서버');

  const goDir = tempDir(t);
  writeFixture(goDir, {
    'go.mod': `module github.com/example/bot

go 1.22

require (
	github.com/gin-gonic/gin v1.10.0
	github.com/spf13/cobra v1.8.0
	github.com/mark3labs/mcp-go v0.20.0
)
`,
  });
  const go = analyzeProject(goDir);
  assert.deepEqual(go.languages, ['Go']);
  for (const fw of ['Gin', 'Cobra', 'MCP Go']) assert.ok(go.frameworks.includes(fw), fw);
  assert.ok(go.dependencies.includes('gin'));
  assert.ok(go.dependencies.includes('mcp-go'));

  const dartDir = tempDir(t);
  writeFixture(dartDir, {
    'pubspec.yaml': `name: busan_mate
description: 부산 여행 일정과 지도를 보여 주는 모바일 앱

dependencies:
  flutter:
    sdk: flutter
  flutter_riverpod: ^2.5.1
  dio: ^5.4.0
  go_router: ^14.0.0
  geolocator: ^12.0.0

dev_dependencies:
  flutter_test:
    sdk: flutter
`,
    'README.md': '# Busan Mate\n\nFlutter로 만든 위치 기반 여행 일정·지도 앱입니다. 예약과 날씨를 보여 줍니다.\n',
  });
  const dart = analyzeProject(dartDir);
  assert.deepEqual(dart.languages, ['Dart']);
  for (const fw of ['Flutter', 'Riverpod', 'GoRouter', 'Geolocator']) assert.ok(dart.frameworks.includes(fw), fw);
  assert.ok(dart.keywords.includes('지도'));
  assert.ok(dart.keywords.includes('모바일'));
  // 3글자 이하 소음 프레임워크(dio·get)는 신호로 쓰지 않는다
  const dartSignals = projectSignals(dart);
  assert.ok(!dartSignals.some((signal) => signal.term === 'dio'));
});

test('analyzeProject: 빈 폴더는 언어·신호가 없고, 없는 폴더는 오류를 낸다', (t) => {
  const empty = tempDir(t);
  const project = analyzeProject(empty);
  assert.deepEqual(project.languages, []);
  assert.deepEqual(projectSignals(project), []);
  assert.throws(() => analyzeProject(path.join(empty, 'nope')), /찾을 수 없습니다/);
});

test('projectSignals: 프레임워크 > 의존성 > 키워드 가중치, 같은 낱말은 높은 가중치 하나만', () => {
  const signals = projectSignals({
    languages: ['Python'],
    frameworks: ['FastAPI'],
    frameworkTerms: ['fastapi'],
    frameworkDeps: ['fastapi'],
    dependencies: ['fastapi', 'chromadb'],
    keywords: ['rag', 'mcp'],
  });
  const byTerm = new Map(signals.map((signal) => [signal.term, signal]));
  assert.equal(byTerm.get('fastapi').weight, 1.0);
  assert.equal(byTerm.get('fastapi').kind, 'framework');
  assert.equal(byTerm.get('chromadb').weight, 0.55);
  assert.equal(byTerm.get('rag').weight, 0.45);
  assert.equal(byTerm.get('python').weight, 0.5);
  assert.equal(signals.filter((signal) => signal.term === 'fastapi').length, 1);
});

/* ════════════════════════════════════════════════════════════════════
 * 3. 순위 매기기 (findRepos)
 * ════════════════════════════════════════════════════════════════════ */

test('검색어 AND: "UI 컴포넌트"는 두 토큰이 모두 걸리는 항목만 관련도 순으로 돌려준다', () => {
  const found = findRepos(CORPUS, { query: 'UI 컴포넌트', top: 10 });
  assert.equal(found.mode, 'query');
  const repos = found.results.map((r) => r.repo);
  assert.ok(repos.includes('toss/react-kit'));
  assert.ok(repos.includes('ex/vue-kit'));
  assert.ok(repos.includes('ex/korean-ui'));
  assert.ok(!repos.includes('ex/py-mcp-server'));
  assert.equal(repos[0], 'ex/korean-ui', '이름에 UI가 직접 걸리는 항목이 1등');
  assert.ok(repos.includes('toss/react-kit') && repos.includes('ex/vue-kit'));
  assert.ok(!repos.includes('ex/archived-ui'), '보관된 저장소는 기본 제외');
  const react = found.results.find((r) => r.repo === 'toss/react-kit');
  const vue = found.results.find((r) => r.repo === 'ex/vue-kit');
  assert.match(react.matchedReason, /최근 3개월 푸시/);
  assert.match(vue.matchedReason, /최근 3개월 밖 푸시\(2026-03-01\)/);
});

test('검색어 일부 일치 확대: 모든 토큰이 걸리는 항목이 없으면 절반 이상 걸리는 항목까지 넓힌다', () => {
  const found = findRepos(CORPUS, { query: 'UI 없는낱말', top: 5 });
  assert.equal(found.mode, 'query-partial');
  assert.ok(found.results.length > 0);
  assert.ok(found.results.every((r) => r.matchedReason.includes('검색어 일부 일치')));
  assert.ok(found.results.every((r) => r.matchedReason.includes("누락 '없는낱말'")));
});

test('3글자 이하 영문 보정: "rag"는 storage의 글자에 걸리지 않고 낱말 RAG가 있는 항목만 찾는다', () => {
  const found = findRepos([STORAGE_TOOL, RAG_TOOL], { query: 'rag', top: 5 });
  assert.deepEqual(found.results.map((r) => r.repo), ['ex/rag-tool']);
});

test('복합 규칙: --include-archived면 보관됨이 후보에 들어오되 감점·표시된다', () => {
  const found = findRepos(CORPUS, { query: 'UI 컴포넌트', top: 10, includeArchived: true });
  const archived = found.results.find((r) => r.repo === 'ex/archived-ui');
  assert.ok(archived, '보관됨 항목이 포함된다');
  assert.match(archived.matchedReason, /보관됨·감점/);
  const without = findRepos(CORPUS, { query: 'UI 컴포넌트', top: 10 });
  assert.ok(!without.results.some((r) => r.repo === 'ex/archived-ui'));
});

test('상업 무료 우선: 같은 내용이면 commercialUse=true가 conditionalLicense보다 앞선다', () => {
  const found = findRepos([TWIN_COMMERCIAL, TWIN_COPYLEFT], { query: 'mcp 서버', top: 5 });
  assert.deepEqual(found.results.map((r) => r.repo), ['ex/twin-a', 'ex/twin-b']);
  assert.match(found.results[1].matchedReason, /소스 공개 조건\(GPL-3\.0\)·감점/);
  assert.equal(found.results[1].commercialUse, false);
  assert.equal(found.results[1].conditionalLicense, true);
});

test('--commercial-only는 소스 공개 조건 항목을 엄격히 뺀다', () => {
  const found = findRepos([TWIN_COMMERCIAL, TWIN_COPYLEFT], { query: 'mcp 서버', top: 5, commercialOnly: true });
  assert.deepEqual(found.results.map((r) => r.repo), ['ex/twin-a']);
  const strict = findRepos(CORPUS, { query: 'MCP 서버', top: 10, commercialOnly: true });
  assert.ok(strict.results.length > 0);
  assert.ok(strict.results.every((r) => r.commercialUse === true));
  assert.ok(!strict.results.some((r) => r.repo === 'ex/agpl-mcp'));
});

test('--include-copyleft는 소스 공개 조건 감점을 없앤다(동점이면 스타·이름 순)', () => {
  const found = findRepos([TWIN_COMMERCIAL, TWIN_COPYLEFT], { query: 'mcp 서버', top: 5, includeCopyleft: true });
  assert.deepEqual(found.results.map((r) => r.repo), ['ex/twin-a', 'ex/twin-b']);
  const [first, second] = found.results;
  // 상업 무료 가산(+15%)만 남으면 커머셜이 앞서고, 카피레프트 감점은 사라진다
  assert.ok(first.score > second.score);
  assert.match(second.matchedReason, /소스 공개 조건\(GPL-3\.0\)/);
  assert.ok(!second.matchedReason.includes('감점'));
  assert.ok(Math.abs(second.score / first.score - 1 / (1 + SCORE_BONUS.commercial)) < 0.01);
});

test('언어 일치 가산: 프로젝트가 TypeScript면 TypeScript 저장소가 Python 저장소보다 앞선다', () => {
  const project = { languages: ['TypeScript'], frameworks: [], frameworkTerms: [], frameworkDeps: [], dependencies: [], keywords: [] };
  const found = findRepos([TWIN_PY, TWIN_TS], { query: 'mcp 서버', project, top: 5 });
  assert.deepEqual(found.results.map((r) => r.repo), ['ex/twin-ts', 'ex/twin-py']);
  assert.match(found.results[0].matchedReason, /언어 일치\(TypeScript\)/);
  assert.ok(!found.results[1].matchedReason.includes('언어 일치'));
});

test('언어 유사 가산: TypeScript 프로젝트에는 JavaScript 저장소도 약하게 가산된다', () => {
  const project = { languages: ['TypeScript'], frameworks: [], frameworkTerms: [], frameworkDeps: [], dependencies: [], keywords: [] };
  const found = findRepos([TWIN_PY, TWIN_JS], { query: 'mcp 서버', project, top: 5 });
  assert.deepEqual(found.results.map((r) => r.repo), ['ex/twin-js', 'ex/twin-py']);
  assert.match(found.results[0].matchedReason, /언어 유사\(TypeScript→JavaScript\)/);
});

test('최근 3개월 푸시 가산: 같은 내용이면 recent=true가 앞서고, 아니면 푸시 날짜를 밝힌다', () => {
  const found = findRepos([TWIN_STALE, TWIN_RECENT], { query: 'mcp 서버', top: 5 });
  assert.deepEqual(found.results.map((r) => r.repo), ['ex/twin-recent', 'ex/twin-stale']);
  assert.match(found.results[0].matchedReason, /최근 3개월 푸시/);
  assert.match(found.results[1].matchedReason, /최근 3개월 밖 푸시\(2026-01-05\)/);
  assert.equal(found.results[1].recent, false);
  assert.equal(found.results[1].pushedAt, '2026-01-05T00:00:00Z');
});

test('이미 의존성에 있는 라이브러리: alreadyUsed=true로 표시하고 감점한다', () => {
  const already = repo({ repo: 'tailwindlabs/tailwindcss', name: 'tailwindcss', category: 'frontend', summary: 'CSS 유틸리티 도구', tags: ['CSS'], language: 'TypeScript', stars: 100 });
  const fresh = repo({ repo: 'ex/tailwind-helper', name: 'tailwind-helper', category: 'frontend', summary: 'CSS 유틸리티 helper', tags: ['CSS'], language: 'TypeScript', stars: 100 });
  const project = {
    languages: ['TypeScript'],
    frameworks: ['Tailwind CSS'],
    frameworkTerms: ['tailwindcss'],
    frameworkDeps: ['tailwindcss'],
    dependencies: ['tailwindcss'],
    keywords: [],
  };
  const found = findRepos([already, fresh], { query: 'CSS 유틸리티', project, top: 5 });
  const used = found.results.find((r) => r.repo === 'tailwindlabs/tailwindcss');
  assert.equal(used.alreadyUsed, true);
  assert.match(used.matchedReason, /이미 의존성에 있음·감점/);
  assert.equal(found.results.find((r) => r.repo === 'ex/tailwind-helper').alreadyUsed, false);
  assert.equal(found.results[0].repo, 'ex/tailwind-helper', '감점으로 이미 쓰는 저장소가 새 후보 뒤로 밀린다');
});

test('필터: --category·--lang·--korean와 --top 개수를 지킨다', () => {
  const ai = findRepos(CORPUS, { query: 'MCP 서버', top: 10, category: 'ai' });
  assert.ok(ai.results.length > 0);
  assert.ok(ai.results.every((r) => r.category === 'ai'));
  const python = findRepos(CORPUS, { query: 'MCP 서버', top: 10, lang: 'py' });
  assert.ok(python.results.length > 0);
  assert.ok(python.results.every((r) => r.language === 'Python'));
  const korean = findRepos(CORPUS, { query: 'UI 컴포넌트', top: 10, korean: true });
  assert.deepEqual(korean.results.map((r) => r.repo), ['ex/korean-ui']);
  assert.equal(korean.results[0].koreanDocs, true);
  const limited = findRepos(CORPUS, { query: 'UI 컴포넌트', top: 1 });
  assert.equal(limited.results.length, 1);
  assert.ok(limited.matchedCount > 1);
});

test('프로젝트만으로 찾기: --project 신호로 관련도 순 결과를 내고 reason에 근거를 적는다', () => {
  const project = analyzeProjectObject();
  const found = findRepos(CORPUS, { project, top: 5 });
  assert.equal(found.mode, 'project');
  assert.ok(found.results.length > 0);
  const top = found.results[0];
  assert.ok(top.summary.length > 0);
  assert.match(top.matchedReason, /프로젝트 신호:/);
  assert.match(top.matchedReason, /상업 무료/);
  assert.ok(top.repo === 'ex/py-mcp-server' || top.repo === 'ex/agpl-mcp', `top=${top.repo}`);
});

test('결과 항목은 정해진 필드를 모두 갖고, 수치·URL은 카탈로그 값 그대로다', () => {
  const found = findRepos(CORPUS, { query: 'UI 컴포넌트', top: 5 });
  for (const r of found.results) {
    for (const key of ['repo', 'name', 'url', 'stars', 'language', 'license', 'commercialUse', 'conditionalLicense', 'koreanDocs', 'recent', 'pushedAt', 'summary', 'category', 'score', 'alreadyUsed', 'matchedReason']) {
      assert.ok(Object.hasOwn(r, key), `${r.repo}에 ${key}가 없다`);
    }
    const source = CORPUS.find((item) => item.repo === r.repo);
    assert.equal(r.url, `https://github.com/${r.repo}`);
    assert.equal(r.stars, source.stars);
    assert.equal(r.license, source.license);
    assert.equal(r.pushedAt, source.pushedAt);
    assert.equal(r.summary, source.summary);
    assert.equal(r.commercialUse, source.commercialUse);
    assert.equal(r.conditionalLicense, source.conditionalLicense);
  }
});

test('검색어도 프로젝트 신호도 없으면 스타 순(browse)으로 돌려준다', () => {
  const found = findRepos(CORPUS, { top: 3 });
  assert.equal(found.mode, 'browse');
  assert.deepEqual(found.results.map((r) => r.repo), ['toss/react-kit', 'ex/py-mcp-server', 'ex/agpl-mcp']);
});

test('조건에 맞는 항목이 없으면 빈 결과를 돌려주고 거짓 항목을 만들지 않는다', () => {
  const found = findRepos(CORPUS, { query: 'UI 컴포넌트', top: 5, lang: 'Fortran' });
  assert.deepEqual(found.results, []);
  assert.equal(found.poolSize, 0);
});

function analyzeProjectObject() {
  return {
    dir: '/virtual/doc-bot',
    languages: ['Python'],
    frameworks: ['FastAPI', 'LangChain', 'Chroma', 'MCP'],
    frameworkTerms: ['fastapi', 'langchain', 'chromadb', 'mcp'],
    frameworkDeps: ['fastapi', 'langchain', 'chromadb', 'mcp'],
    dependencies: ['fastapi', 'langchain', 'chromadb', 'mcp'],
    keywords: ['rag', 'mcp', '챗봇'],
    description: '사내 문서 RAG 챗봇',
    files: ['requirements.txt'],
  };
}

/* ════════════════════════════════════════════════════════════════════
 * 4. 카탈로그 불러오기·캐시 (loadCatalog)
 * ════════════════════════════════════════════════════════════════════ */

async function withCatalogServer(t, handler) {
  const requests = [];
  const server = createServer((req, res) => {
    requests.push(req.url);
    handler(req, res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const { port } = server.address();
  return { url: `http://127.0.0.1:${port}/data/catalog.json`, requests };
}

test('loadCatalog: 라이브 → 캐시(6시간) → --refresh 강제 갱신, OS 임시 폴더에 저장', async (t) => {
  const cacheDir = tempDir(t, 'koss-cache-');
  const payload = JSON.stringify(makeCatalog());
  const { url, requests } = await withCatalogServer(t, (req, res) => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(payload);
  });

  const first = await loadCatalog({ url, cacheDir });
  assert.equal(first.source, 'live');
  assert.equal(first.catalog.repos.length, CORPUS.length);
  assert.equal(requests.length, 1);
  assert.ok(existsSync(path.join(cacheDir, 'catalog.json')), '캐시 파일이 생긴다');

  const second = await loadCatalog({ url, cacheDir });
  assert.equal(second.source, 'cache');
  assert.equal(requests.length, 1, '캐시가 유효하면 다시 받지 않는다');
  assert.equal(second.catalog.repos[0].repo, CORPUS[0].repo);

  const refreshed = await loadCatalog({ url, cacheDir, refresh: true });
  assert.equal(refreshed.source, 'live');
  assert.equal(requests.length, 2, '--refresh는 강제로 다시 받는다');

  const expired = await loadCatalog({ url, cacheDir, ttlMs: 0 });
  assert.equal(expired.source, 'live');
  assert.equal(requests.length, 3, 'TTL이 지나면 다시 받는다');
});

test('loadCatalog: 라이브 실패 시 오래된 캐시로 계속 가고 경고를 남긴다(캐시도 없으면 오류)', async (t) => {
  const cacheDir = tempDir(t, 'koss-cache-');
  const good = await withCatalogServer(t, (req, res) => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(makeCatalog()));
  });
  const prime = await loadCatalog({ url: good.url, cacheDir });
  assert.equal(prime.source, 'live');

  // 500을 주는 서버로 바꿔 --refresh → 오래된 캐시 사용
  const broken = await withCatalogServer(t, (req, res) => {
    res.writeHead(500);
    res.end('boom');
  });
  const stale = await loadCatalog({ url: broken.url, cacheDir, refresh: true });
  assert.equal(stale.source, 'cache-stale');
  assert.equal(stale.catalog.repos.length, CORPUS.length);
  assert.ok(stale.warnings.some((warning) => warning.includes('캐시')), stale.warnings.join('|'));

  const emptyCache = tempDir(t, 'koss-cache-');
  await assert.rejects(() => loadCatalog({ url: broken.url, cacheDir: emptyCache }), /카탈로그를 불러오지 못했습니다/);
});

test('loadCatalog: --catalog 로컬 파일은 네트워크를 타지 않고, 깨진 JSON·빈 repos는 거부한다', async (t) => {
  const dir = tempDir(t);
  const catalogPath = path.join(dir, 'catalog.json');
  writeFileSync(catalogPath, JSON.stringify(makeCatalog()));
  const loaded = await loadCatalog({
    catalogPath,
    cacheDir: path.join(dir, 'cache'),
    fetchImpl: async () => {
      throw new Error('네트워크를 부르면 안 된다');
    },
  });
  assert.equal(loaded.source, 'file');
  assert.equal(loaded.catalog.count, CORPUS.length);

  const brokenPath = path.join(dir, 'broken.json');
  writeFileSync(brokenPath, '{ not json');
  await assert.rejects(() => loadCatalog({ catalogPath: brokenPath }), /깨져 있습니다/);

  const emptyPath = path.join(dir, 'empty.json');
  writeFileSync(emptyPath, JSON.stringify({ repos: [] }));
  await assert.rejects(() => loadCatalog({ catalogPath: emptyPath }), /repos 배열이 없습니다/);

  assert.throws(() => validateCatalog({ repos: [{ repo: 'x/y' }] }), /항목 형식/);
  assert.equal(DEFAULT_CATALOG_URL, 'https://k-oss-directory.pages.dev/data/catalog.json');
});

/* ════════════════════════════════════════════════════════════════════
 * 5. CLI (parseArgs·run·실제 프로세스 실행)
 * ════════════════════════════════════════════════════════════════════ */

test('parseArgs: 옵션·위치 인자·=형식·기본값을 해석하고 잘못된 값은 오류로 모은다', () => {
  const parsed = parseArgs(['--project', '.', '--query', 'UI', '컴포넌트', '--top=7', '--category', 'frontend', '--korean', '--commercial-only', '--json']);
  assert.equal(parsed.project, '.');
  assert.equal(parsed.query, 'UI 컴포넌트');
  assert.equal(parsed.top, 7);
  assert.equal(parsed.category, 'frontend');
  assert.equal(parsed.korean, true);
  assert.equal(parsed.commercialOnly, true);
  assert.equal(parsed.json, true);
  assert.deepEqual(parsed.errors, []);

  const defaults = parseArgs(['MCP 서버']);
  assert.equal(defaults.query, 'MCP 서버');
  assert.equal(defaults.top, 5);
  assert.equal(defaults.category, null);

  assert.match(parseArgs(['--category', 'nope']).errors[0], /--category는/);
  assert.match(parseArgs(['--top', '0']).errors[0], /--top은/);
  assert.match(parseArgs(['--top', 'abc']).errors[0], /--top은/);
  assert.match(parseArgs(['--bogus']).errors[0], /알 수 없는 옵션/);
  assert.match(parseArgs(['--query']).errors[0], /값이 필요합니다/);
  assert.equal(parseArgs(['-h']).help, true);
});

test('run(): --catalog와 프로젝트 폴더로 사람이 읽는 결과를 출력한다(exit 0)', async (t) => {
  const dir = tempDir(t);
  const catalogPath = path.join(dir, 'catalog.json');
  writeFileSync(catalogPath, JSON.stringify(makeCatalog()));
  const projectDir = path.join(dir, 'doc-bot');
  writeFixture(projectDir, {
    'requirements.txt': 'fastapi\nlangchain\nchromadb\nmcp\n',
    'README.md': '# DocQ\n\n사내 문서 RAG 챗봇 MCP 서버\n',
  });
  const { code, out, err } = await execCli(['--project', projectDir, '--query', 'MCP 서버', '--catalog', catalogPath, '--top', '3']);
  assert.equal(code, 0, err);
  assert.equal(err, '');
  assert.match(out, /K-OSS Finder/);
  assert.match(out, /📦 프로젝트:/);
  assert.match(out, /언어: Python/);
  assert.match(out, /프레임워크·라이브러리: FastAPI/);
  assert.match(out, /카탈로그: 8개/);
  assert.equal((out.match(/^\d+\. /gm) ?? []).length, 2, '조건에 맞는 2개(상업 무료 우선으로 py-mcp-server가 먼저)');
  assert.match(out, /1\. ex\/py-mcp-server/);
  assert.match(out, /https:\/\/github\.com\/ex\/py-mcp-server/);
});

test('run(): --json은 순수 JSON만 stdout에 쓰고 결과 필드를 모두 담는다', async (t) => {
  const dir = tempDir(t);
  const catalogPath = path.join(dir, 'catalog.json');
  writeFileSync(catalogPath, JSON.stringify(makeCatalog()));
  const { code, out, err } = await execCli(['--query', 'UI 컴포넌트', '--catalog', catalogPath, '--json', '--top', '3']);
  assert.equal(code, 0, err);
  const payload = JSON.parse(out);
  assert.equal(payload.mode, 'query');
  assert.equal(payload.catalog.source, 'file');
  assert.equal(payload.catalog.count, 8);
  assert.equal(payload.query, 'UI 컴포넌트');
  assert.equal(payload.filters.top, 3);
  assert.equal(payload.results.length, 3);
  assert.equal(payload.results[0].repo, 'ex/korean-ui');
  assert.deepEqual(new Set(payload.results.map((r) => r.repo)), new Set(['ex/korean-ui', 'ex/vue-kit', 'toss/react-kit']));
  for (const key of ['repo', 'stars', 'language', 'license', 'commercialUse', 'conditionalLicense', 'koreanDocs', 'recent', 'pushedAt', 'summary', 'url', 'matchedReason']) {
    assert.ok(key in payload.results[0], key);
  }
});

test('run(): 사용법 오류는 exit 2, 런타임 오류는 exit 1로 stderr에 알린다', async (t) => {
  const dir = tempDir(t);
  const catalogPath = path.join(dir, 'catalog.json');
  writeFileSync(catalogPath, JSON.stringify(makeCatalog()));

  const none = await execCli(['--catalog', catalogPath]);
  assert.equal(none.code, 2);
  assert.match(none.err, /--query/);

  const badOption = await execCli(['--bogus']);
  assert.equal(badOption.code, 2);
  assert.match(badOption.err, /알 수 없는 옵션/);

  const missingProject = await execCli(['--project', path.join(dir, 'nope'), '--catalog', catalogPath]);
  assert.equal(missingProject.code, 2);
  assert.match(missingProject.err, /찾을 수 없습니다/);

  const emptyProject = tempDir(t, 'koss-empty-');
  const noSignals = await execCli(['--project', emptyProject, '--catalog', catalogPath]);
  assert.equal(noSignals.code, 2);
  assert.match(noSignals.err, /스택 신호를 찾지 못했습니다/);

  const missingCatalog = await execCli(['--query', 'UI', '--catalog', path.join(dir, 'missing.json')]);
  assert.equal(missingCatalog.code, 1);
  assert.match(missingCatalog.err, /오류: 카탈로그 파일을 읽지 못했습니다/);

  const help = await execCli(['--help']);
  assert.equal(help.code, 0);
  assert.equal(help.out, USAGE);
});

test('formatText: 결과 0개면 완화 옵션을 안내한다', () => {
  const text = formatText({
    mode: 'query',
    project: null,
    query: '없는것',
    filters: { top: 5, category: null, lang: null, korean: true, commercialOnly: false, includeCopyleft: false, includeArchived: false },
    catalog: { source: 'cache', url: null, generatedAt: null, count: 8 },
    poolSize: 3,
    candidateCount: 0,
    matchedCount: 0,
    results: [],
  });
  assert.match(text, /결과가 없습니다/);
  assert.match(text, /--include-copyleft/);
  assert.match(text, /캐시/);
});

test('실제 프로세스 실행: JSON 출력은 stdout만으로 파싱되고, 도움말·오류의 종료 코드가 맞다', (t) => {
  const dir = tempDir(t);
  const catalogPath = path.join(dir, 'catalog.json');
  writeFileSync(catalogPath, JSON.stringify(makeCatalog()));

  const ok = spawnSync(process.execPath, [SCRIPT_PATH, '--catalog', catalogPath, '--query', 'MCP 서버', '--json', '--top', '2'], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stderr);
  const payload = JSON.parse(ok.stdout);
  assert.equal(payload.results.length, 2);
  assert.ok(payload.results.some((r) => r.repo === 'ex/py-mcp-server'));

  const help = spawnSync(process.execPath, [SCRIPT_PATH, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /사용법:/);

  const bad = spawnSync(process.execPath, [SCRIPT_PATH], { encoding: 'utf8' });
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /오류:/);
});

test('canonicalLanguage: 별칭(ts·py·golang·flutter…)을 카탈로그 언어 표기로 맞춘다', () => {
  assert.equal(canonicalLanguage('ts'), 'TypeScript');
  assert.equal(canonicalLanguage('py'), 'Python');
  assert.equal(canonicalLanguage('golang'), 'Go');
  assert.equal(canonicalLanguage('flutter'), 'Dart');
  assert.equal(canonicalLanguage('cpp'), 'C++');
  assert.equal(canonicalLanguage('c#'), 'C#');
  assert.equal(canonicalLanguage('TypeScript'), 'TypeScript');
});
