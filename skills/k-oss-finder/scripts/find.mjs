#!/usr/bin/env node
/**
 * k-oss-finder — "내 프로젝트에 맞는 오픈소스"를 K-OSS Directory 카탈로그에서 찾아 주는 CLI.
 *
 * - Node 20+ · 의존성 0 · ESM 단일 파일. `skills/k-oss-finder/` 폴더만 복사해도 그대로 돈다.
 * - 카탈로그: https://k-oss-directory.pages.dev/data/catalog.json (OS 임시 폴더에 6시간 캐시)
 * - 검색 규칙은 사이트의 public/lib/filter.mjs(한·영 유의어 확장 + BM25)와 같은 토큰화·가중치를 쓴다.
 *   이 파일은 스킬 폴더만으로 설치되므로 검색 코어를 안에 복제해 두었고,
 *   레포 테스트(skills/k-oss-finder/scripts/find.test.mjs)가 filter.mjs와의 일치(유의어 사전·토큰화·점수)를 검사한다.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_CATALOG_URL = 'https://k-oss-directory.pages.dev/data/catalog.json';
export const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6시간
export const CATEGORY_KEYS = ['frontend', 'ai', 'backend', 'tool', 'learn'];
const CATEGORY_LABELS = {
  frontend: '프론트엔드',
  ai: 'AI·데이터',
  backend: '백엔드·인프라',
  tool: '개발 도구',
  learn: '학습·자료',
};

/* ════════════════════════════════════════════════════════════════════
 * 1. 검색 코어 — public/lib/filter.mjs 와 같은 규칙(복제본)
 *    한·영 유의어 확장(queryTokens·SYNONYM_GROUPS·expandTokens)과 BM25(SEARCH_FIELDS·scoreRepo).
 * ════════════════════════════════════════════════════════════════════ */

export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 검색어 토큰: 하이픈·밑줄·슬래시·공백은 모두 구분자로 본다.
 * 'k-ui-ux' → ['k','ui','ux'] 이므로 'k-style-ui-ux'가 바로 걸린다.
 */
export function queryTokens(query) {
  return normalize(query)
    .split(/[\s\-_/]+/)
    .filter(Boolean);
}

export const SYNONYM_GROUPS = [
  ['화면', 'screen', 'ui', 'ux', '인터페이스', 'interface', '레이아웃', 'layout', '컴포넌트', 'component', '프론트엔드', 'frontend'],
  ['디자인', 'design', '피그마', 'figma', '스타일', 'style', '테마', 'theme', '디자인시스템', 'css'],
  ['크롤링', 'crawling', 'crawler', 'scraping', 'scraper', 'spider', '스크래핑', '파싱', 'parsing', '봇', 'bot'],
  ['문서', 'docs', 'document', 'documentation', 'pdf', 'hwp', '마크다운', 'markdown', '위키', 'wiki'],
  ['그림', 'image', '이미지', 'canvas', '캔버스', '다이어그램', 'diagram', '차트', 'chart', 'svg', '그래픽', 'graphics'],
  ['ai', 'llm', '에이전트', 'agent', 'rag', 'mcp', '임베딩', 'embedding', '인공지능', 'gpt', '모델', 'model'],
  ['배포', 'deploy', 'deployment', '도커', 'docker', '컨테이너', 'container', 'ci', 'cd', '인프라', 'infra', '클라우드', 'cloud'],
  ['db', 'database', '데이터베이스', 'sql', 'orm', '백엔드', 'backend', 'postgres', 'postgresql', 'mysql', 'sqlite', 'nosql'],
  ['서버', 'server', 'api', 'rest', 'graphql', 'http', '웹서버', 'was'],
  ['웹', 'web', '브라우저', 'browser', 'react', 'vue', 'svelte', 'spa', 'html'],
  ['성능', 'performance', '최적화', 'optimization', 'benchmark', '벤치마크', '속도', 'fast', '빠른', 'speed'],
  ['보안', 'security', '암호화', 'encryption', '취약점', 'vulnerability', '인증', 'auth', 'authentication', 'oauth', 'jwt', '비밀번호', 'password'],
  ['테스트', 'test', 'testing', 'qa', 'mock', 'e2e', '유닛', 'unit', 'jest', 'vitest', 'pytest'],
  ['자동화', 'automation', '자동화', 'script', '스크립트', '터미널', 'terminal', '커맨드', 'command'],
  ['번역', 'translation', 'translate', '번역', 'i18n', '다국어', 'localization', '로컬라이제이션'],
  ['음성', 'voice', 'speech', 'tts', 'stt', '음성', '오디오', 'audio', '사운드', 'sound'],
  ['영상', 'video', '비디오', '영상', 'ffmpeg', '스트리밍', 'streaming', 'media', '미디어'],
  ['이미지생성', 'diffusion', 'stable-diffusion', 'image-generation', 'text-to-image', '그림생성', '생성ai'],
  ['채팅', 'chat', '채팅', 'chatbot', '챗봇', '메신저', 'messenger', 'slack', 'discord'],
  ['데이터', 'data', '데이터', 'dataset', 'csv', 'parquet', 'etl', '파이프라인', 'pipeline', '분석', 'analytics'],
  ['시각화', 'visualization', '시각화', 'chart', '차트', 'graph', '그래프', '대시보드', 'dashboard', 'plot'],
  ['모니터링', 'monitoring', '모니터링', 'observability', '로그', 'log', 'logging', 'metrics', '메트릭', 'tracing', '추적'],
  ['검색', 'search', '검색', 'indexing', '인덱스', 'elasticsearch', 'retrieval', '랭킹', 'ranking'],
  ['파일', 'file', '파일', 'storage', '스토리지', '업로드', 'upload', 's3', '드라이브', 'drive'],
  ['메일', 'email', 'mail', '메일', 'smtp', '뉴스레터', 'newsletter', '이메일', 'gmail'],
  ['캘린더', 'calendar', '캘린더', '일정', 'schedule', '스케줄', 'ics'],
  ['노트', 'note', '노트', '메모', 'memo', 'obsidian', 'notion', '메모장'],
  ['게임', 'game', '게임', 'gamedev', '엔진', 'engine', '유니티', 'unity', '픽셀', 'pixel'],
  ['모바일', 'mobile', '모바일', 'android', '안드로이드', 'ios', '아이폰', '앱', 'app', 'flutter', 'react-native'],
  ['데스크톱', 'desktop', '데스크톱', 'electron', 'tauri', 'gui', '윈도우', 'windows', 'macos'],
  ['학습', 'learn', '학습', '강의', '튜토리얼', 'tutorial', '교육', 'course', '책', 'book', '로드맵', 'roadmap'],
  ['면접', 'interview', '면접', '취업', '채용', '알고리즘', 'algorithm', '코딩테스트'],
  ['오픈소스', 'open-source', 'opensource', '오픈소스', 'oss', 'awesome', '큐레이션', '리스트', 'list', '모음', 'collection'],
  ['라이선스', 'license', '라이선스', 'mit', 'apache', 'gpl'],
  ['쿠버네티스', 'kubernetes', 'k8s', 'helm', '클러스터', 'cluster', '오케스트레이션', 'orchestration'],
  ['서버리스', 'serverless', '서버리스', 'lambda', 'edge', 'workers', 'faas'],
  ['상태관리', 'state', '상태관리', 'redux', 'zustand', 'store', '스토어'],
  ['폼', 'form', '폼', '입력', 'input', 'validation', '유효성검사', '스키마', 'schema', 'zod'],
  ['애니메이션', 'animation', '애니메이션', 'motion', '모션', 'transition', 'lottie', 'gsap'],
  ['캐시', 'cache', '캐시', 'redis', '레디스', 'memoization', '큐', 'queue', 'kafka', '메시지큐'],
  ['로그인', 'login', '로그인', 'signup', '회원가입', '세션', 'session', 'sso'],
  ['결제', 'payment', '결제', 'billing', 'stripe', 'checkout', '커머스', 'commerce'],
  ['지도', 'map', '지도', 'geospatial', 'gis', '위치', 'location', 'gps', '좌표', '지리'],
  ['날씨', 'weather', '날씨', '기후', 'climate', 'forecast', '예보'],
  ['금융', 'finance', '금융', '주식', 'stock', 'trading', '트레이딩', '투자', 'crypto', '크립토', 'bitcoin'],
  ['의료', 'medical', '의료', 'health', '헬스', 'healthcare', '병원', '바이오', 'bio'],
  ['사진', 'photo', '사진', 'image-editing', '편집', 'editor', '에디터', '필터', 'filter'],
  ['터미널', 'shell', '쉘', 'tui', 'cli', '명령줄', '커맨드라인'],
  ['유틸리티', 'utility', '유틸', '유틸리티', 'tool', '도구', 'helper', 'toolkit'],
  ['파이썬', 'python', '파이썬'],
  ['자바스크립트', 'javascript', 'js', '타입스크립트', 'typescript', 'ts', 'node', 'nodejs'],
  ['자바', 'java', '자바', 'kotlin', '코틀린', 'spring', '스프링'],
  ['러스트', 'rust', '러스트'],
  ['고랭', 'go', 'golang', '고랭'],
  ['자동번역', 'transcribe', '자막', 'subtitle', 'caption'],
  ['프롬프트', 'prompt', '프롬프트', 'instruction', '지시문'],
  ['파인튜닝', 'finetune', 'fine-tuning', '파인튜닝', '학습시키기', 'train', 'training'],
  ['벡터', 'vector', '벡터', 'embedding', '임베딩', 'similarity', '유사도'],
];

/**
 * find.mjs 전용 확장 유의어 — 사이트 검색(public/lib/filter.mjs)은 건드리지 않는다.
 * SYNONYM_GROUPS는 filter.mjs와 똑같아야 정합성 테스트가 통과하므로 여기 따로 둔다.
 * - 레이트리밋/속도 제한: 한국어 개발 외래어로 자주 묻지만 사이트 사전에 없어 0건이 났다
 * - 웹훅/webhook, 캐싱/caching, 로깅/logging: 사이트 사전에 빠진 흔한 한국어 개발 외래어
 *   (인증/auth는 SYNONYM_GROUPS의 '보안' 묶음에 이미 있어 넣지 않는다)
 */
export const EXTRA_SYNONYM_GROUPS = [
  ['레이트리밋', 'rate-limit', 'rate limit', 'ratelimit', 'rate-limiting', 'rate limiting', 'throttle', 'throttling', 'throttler', '속도제한', '속도 제한'],
  ['웹훅', 'webhook', 'webhooks'],
  ['캐싱', 'caching', 'cache'],
  ['로깅', 'logging'],
];

/** 낱말 → 같은 묶음의 다른 낱말 목록 */
const SYNONYM_INDEX = new Map();
for (const group of [...SYNONYM_GROUPS, ...EXTRA_SYNONYM_GROUPS]) {
  for (const term of group) {
    const key = normalize(term);
    const bucket = SYNONYM_INDEX.get(key) ?? new Set();
    for (const other of group) if (normalize(other) !== key) bucket.add(normalize(other));
    SYNONYM_INDEX.set(key, bucket);
  }
}

/** 유의어 조회: 없으면 빈 배열 */
export function synonymsOf(token) {
  return [...(SYNONYM_INDEX.get(normalize(token)) ?? [])];
}

/** 유의어 일치에 주는 가중치(정확 일치 1.0) */
export const SYNONYM_WEIGHT = 0.5;

/**
 * 검색어 하나를 [{ term, weight }]로 확장한다.
 * 정확 일치 1.0, 유의어 0.5. 한 글자 영문('k')은 유의어를 붙이지 않는다.
 */
export function expandTokens(query) {
  const expansions = [];
  const seen = new Set();
  for (const token of queryTokens(query)) {
    if (!seen.has(token)) {
      seen.add(token);
      expansions.push({ term: token, weight: 1 });
    }
    if (token.length < 2) continue;
    for (const synonym of synonymsOf(token)) {
      const key = `syn:${synonym}`;
      if (seen.has(key)) continue;
      seen.add(key);
      expansions.push({ term: synonym, weight: SYNONYM_WEIGHT });
    }
  }
  return expansions;
}

/* ── BM25 채점 ──────────────────────────────────────────────────── */

/** 필드별 가중치: 이름·저장소 경로 > 태그·분류 > 요약 > 원문 설명 */
export const SEARCH_FIELDS = [
  { key: 'name', weight: 10, get: (repo) => repo.name },
  { key: 'repo', weight: 8, get: (repo) => repo.repo },
  { key: 'tags', weight: 5, get: (repo) => (repo.tags ?? []).join(' ') },
  { key: 'category', weight: 4, get: (repo) => `${repo.category ?? ''} ${CATEGORY_LABELS[repo.category] ?? ''}` },
  { key: 'topics', weight: 3, get: (repo) => (repo.topics ?? []).join(' ') },
  { key: 'vendor', weight: 3, get: (repo) => `${repo.vendor ?? ''} ${repo.owner ?? ''}` },
  { key: 'summary', weight: 3, get: (repo) => repo.summary },
  { key: 'description', weight: 2, get: (repo) => repo.description },
  { key: 'language', weight: 1.5, get: (repo) => repo.language },
];

const FIELD_LABELS = {
  name: '이름',
  repo: '저장소',
  tags: '태그',
  category: '분류',
  topics: '토픽',
  vendor: '만든 곳',
  summary: '소개',
  description: '설명',
  language: '언어',
};

const BM25_K1 = 1.2;
const BM25_B = 0.75;
const MAX_TF = 4;

const WORD_SPLIT = /[^\p{L}\p{N}]+/u;

/** 저장소 하나의 필드별 정규화 텍스트·낱말 목록(한 번만 만든다) */
const FIELD_CACHE = new WeakMap();

function fieldsOf(repo) {
  let cached = FIELD_CACHE.get(repo);
  if (cached) return cached;
  const fields = new Map();
  for (const field of SEARCH_FIELDS) {
    const text = normalize(field.get(repo));
    const words = text.split(WORD_SPLIT).filter(Boolean);
    fields.set(field.key, { text, words });
  }
  FIELD_CACHE.set(repo, fields);
  return fields;
}

const isShortAscii = (term) => /^[a-z0-9]+$/.test(term) && term.length < 3;

/**
 * find.mjs만의 작은 보정: 영문 3글자 이하 낱말(rag·mcp·pdf·dio·map …)은
 * 이름·저장소 경로에서는 그 낱말로 시작·끝나는 부분만 보고(fastmcp⊃mcp, rag-tool),
 * 요약·설명·태그 등에서는 낱말 경계에서만 맞춘다.
 * 사이트처럼 모두 부분 일치를 쓰면 'rag'가 storage·paragraph에, 'dio'가 audio·studio에 걸려 소음이 커진다.
 * (2글자 이하 규칙은 filter.mjs와 같고, 3글자도 같은 경계 규칙으로 넓힌 것만 다르다)
 */
const isTinyAscii = (term) => /^[a-z0-9]+$/.test(term) && term.length <= 3;

/** 필드 안에서 term이 몇 번 나오는지(0~MAX_TF) */
function termFrequency(field, term) {
  if (!field || !term) return 0;
  if (isShortAscii(term)) {
    let count = 0;
    for (const word of field.words) if (word === term) count += 1;
    return Math.min(count, MAX_TF);
  }
  // 한글은 조사가 붙어도 찾도록 부분 일치, 긴 영문은 낱말 경계와 무관하게 부분 일치
  let count = 0;
  let from = 0;
  for (;;) {
    const at = field.text.indexOf(term, from);
    if (at === -1) break;
    count += 1;
    if (count >= MAX_TF) return MAX_TF;
    from = at + term.length;
  }
  return count;
}

/**
 * 코퍼스 지표(IDF·평균 길이)를 저장소 배열마다 한 번 계산해 둔다.
 * 배열이 바뀌면 새로 만든다(WeakMap 키가 배열이라 가비지 컬렉션도 된다).
 */
const INDEX_CACHE = new WeakMap();

function indexOf(repos) {
  let index = INDEX_CACHE.get(repos);
  if (index) return index;

  const avgLen = new Map();
  for (const field of SEARCH_FIELDS) {
    let total = 0;
    for (const repo of repos) total += fieldsOf(repo).get(field.key).words.length;
    avgLen.set(field.key, repos.length ? total / repos.length : 1);
  }

  const df = new Map();
  index = {
    n: repos.length,
    avgLen,
    idf(term) {
      if (df.has(term)) return df.get(term);
      let docs = 0;
      for (const repo of repos) {
        const fields = fieldsOf(repo);
        for (const field of SEARCH_FIELDS) {
          if (termFrequency(fields.get(field.key), term) > 0) {
            docs += 1;
            break;
          }
        }
      }
      const value = Math.log(1 + (repos.length - docs + 0.5) / (docs + 0.5));
      df.set(term, value);
      return value;
    },
  };
  INDEX_CACHE.set(repos, index);
  return index;
}

/** 확장된 검색어 하나가 저장소에서 갖는 점수 */
function termScore(fields, index, term) {
  const idf = index.idf(term);
  if (idf <= 0) return 0;
  let score = 0;
  for (const field of SEARCH_FIELDS) {
    const bucket = fields.get(field.key);
    const tf = termFrequency(bucket, term);
    if (tf === 0) continue;
    const len = bucket.words.length || 1;
    const avg = index.avgLen.get(field.key) || 1;
    const saturated = (tf * (BM25_K1 + 1)) / (tf + BM25_K1 * (1 - BM25_B + BM25_B * (len / avg)));
    score += field.weight * idf * saturated;
  }
  return score;
}

/** 검색어와 저장소의 관련도(BM25 + 필드 가중치). index를 주지 않으면 이 저장소 하나로 IDF를 매긴다. */
export function scoreRepo(repo, expanded, index) {
  const scorer = index ?? indexOf([repo]);
  const fields = fieldsOf(repo);
  let score = 0;
  for (const { term, weight } of expanded) score += weight * termScore(fields, scorer, term);
  return score;
}

function fieldsHave(fields, term) {
  for (const field of SEARCH_FIELDS) {
    if (termFrequency(fields.get(field.key), term) > 0) return true;
  }
  return false;
}

/** 검색어 토큰이 모두 걸리는지(AND). 각 토큰은 정확 일치 또는 유의어로 걸리면 된다. */
export function matchesQuery(repo, query) {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return true;
  const fields = fieldsOf(repo);
  return tokens.every(
    (token) => fieldsHave(fields, token) || synonymsOf(token).some((synonym) => fieldsHave(fields, synonym)),
  );
}

/** 3글자 이하 영문: 낱말 전체가 같을 때만 센다(0~MAX_TF) */
function wordFrequency(field, term) {
  if (!field || !term) return 0;
  let count = 0;
  for (const word of field.words) if (word === term) count += 1;
  return Math.min(count, MAX_TF);
}

/**
 * 3글자 이하 영문의 빈도.
 * - 이름·저장소 경로: 낱말이 그 조각으로 시작하거나 끝날 때만 센다(fastmcp⊃mcp, rag-tool, mcp-server).
 *   'storage' 속 'rag'처럼 가운데 글자는 걸리지 않는다.
 * - 그 밖의 필드(태그·소개·설명·토픽 등): 낱말 전체가 같을 때만 센다('rag'⊃storage, 'dio'⊃audio 방지).
 */
const TINY_AFFIX_FIELDS = new Set(['name', 'repo']);
function tinyFieldFrequency(fieldKey, field, term) {
  if (!field || !term) return 0;
  if (!TINY_AFFIX_FIELDS.has(fieldKey)) return wordFrequency(field, term);
  let count = 0;
  for (const word of field.words) {
    if (word === term || word.startsWith(term) || word.endsWith(term)) count += 1;
  }
  return Math.min(count, MAX_TF);
}

/** 3글자 이하 영문이 어느 필드든 걸리는지 */
function tinyFieldsHave(fields, term) {
  return SEARCH_FIELDS.some((field) => tinyFieldFrequency(field.key, fields.get(field.key), term) > 0);
}

/** 3글자 이하 영문의 IDF: tinyFieldFrequency로 센 문서 수로 계산 */
function tinyIdfOf(repos, cache, term) {
  if (cache.has(term)) return cache.get(term);
  let docs = 0;
  for (const repo of repos) {
    const fields = fieldsOf(repo);
    for (const field of SEARCH_FIELDS) {
      if (tinyFieldFrequency(field.key, fields.get(field.key), term) > 0) {
        docs += 1;
        break;
      }
    }
  }
  const value = Math.log(1 + (repos.length - docs + 0.5) / (docs + 0.5));
  cache.set(term, value);
  return value;
}

/** 3글자 이하 영문의 점수: termScore와 같은 BM25 식에 tinyFieldFrequency를 쓴다 */
function tinyTermScore(fields, index, term, idf) {
  if (idf <= 0) return 0;
  let score = 0;
  for (const field of SEARCH_FIELDS) {
    const bucket = fields.get(field.key);
    const tf = tinyFieldFrequency(field.key, bucket, term);
    if (tf === 0) continue;
    const len = bucket.words.length || 1;
    const avg = index.avgLen.get(field.key) || 1;
    const saturated = (tf * (BM25_K1 + 1)) / (tf + BM25_K1 * (1 - BM25_B + BM25_B * (len / avg)));
    score += field.weight * idf * saturated;
  }
  return score;
}

/** 저장소가 그 토큰과 걸리는지(정확 일치 또는 유의어) */
function tokenHitsRepo(repo, token) {
  const fields = fieldsOf(repo);
  if (isTinyAscii(token)) {
    if (tinyFieldsHave(fields, token)) return true;
    return synonymsOf(token).some((synonym) =>
      isTinyAscii(synonym) ? tinyFieldsHave(fields, synonym) : fieldsHave(fields, synonym),
    );
  }
  if (fieldsHave(fields, token)) return true;
  return synonymsOf(token).some((synonym) => fieldsHave(fields, synonym));
}

/** 토큰이 걸린 가장 높은 가중치 필드(없으면 null). matchedReason용 */
function bestFieldOf(repo, term) {
  const fields = fieldsOf(repo);
  for (const field of SEARCH_FIELDS) {
    const tf = isTinyAscii(term)
      ? tinyFieldFrequency(field.key, fields.get(field.key), term)
      : termFrequency(fields.get(field.key), term);
    if (tf > 0) return field.key;
  }
  return null;
}

/** 신호 term 또는 그 유의어가 걸린 필드 이름(한국어 라벨) */
function bestFieldLabel(repo, term) {
  const direct = bestFieldOf(repo, term);
  if (direct) return FIELD_LABELS[direct];
  for (const synonym of synonymsOf(term)) {
    const via = bestFieldOf(repo, synonym);
    if (via) return `${FIELD_LABELS[via]}·유의어 '${synonym}'`;
  }
  return null;
}

/**
 * 후보 저장소 전체에 대해 확장 검색어들의 점수를 미리 계산해 둔다(term → Float64Array).
 * scoreRepo와 같은 termScore를 쓰므로 결과가 같고, 신호가 많아도 한 번씩만 계산한다.
 */
function buildTermMatrix(pool, index, terms) {
  const matrix = new Map();
  const strictIdfCache = new Map();
  for (const term of terms) {
    if (matrix.has(term)) continue;
    const scores = new Float64Array(pool.length);
    if (isTinyAscii(term)) {
      const idf = tinyIdfOf(pool, strictIdfCache, term);
      for (let i = 0; i < pool.length; i += 1) scores[i] = tinyTermScore(fieldsOf(pool[i]), index, term, idf);
    } else if (index.idf(term) > 0) {
      for (let i = 0; i < pool.length; i += 1) scores[i] = termScore(fieldsOf(pool[i]), index, term);
    }
    matrix.set(term, scores);
  }
  return matrix;
}

/* ════════════════════════════════════════════════════════════════════
 * 2. 카탈로그 불러오기 (라이브 → OS 임시 폴더 6시간 캐시 → --catalog 파일)
 * ════════════════════════════════════════════════════════════════════ */

function defaultCacheDir() {
  return process.env.KOSS_FINDER_CACHE_DIR || path.join(os.tmpdir(), 'k-oss-finder');
}

function defaultCacheTtlMs() {
  const fromEnv = Number(process.env.KOSS_FINDER_CACHE_TTL_MS);
  return Number.isFinite(fromEnv) && fromEnv >= 0 ? fromEnv : CACHE_TTL_MS;
}

/** catalog.json 모양 검사: 깨진 데이터로 결과를 지어내지 않는다. */
export function validateCatalog(catalog, label = 'catalog.json') {
  if (!catalog || typeof catalog !== 'object' || !Array.isArray(catalog.repos) || catalog.repos.length === 0) {
    throw new Error(`${label}: repos 배열이 없습니다`);
  }
  for (const entry of catalog.repos) {
    if (!entry || typeof entry !== 'object' || typeof entry.repo !== 'string' || typeof entry.summary !== 'string') {
      throw new Error(`${label}: 항목 형식이 올바르지 않습니다`);
    }
  }
  return catalog;
}

function readCatalogFile(filePath) {
  let text;
  try {
    text = readFileSync(filePath, 'utf8');
  } catch (error) {
    throw new Error(`카탈로그 파일을 읽지 못했습니다 (${filePath}): ${error.message}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new Error(`카탈로그 JSON이 깨져 있습니다 (${filePath}): ${error.message}`);
  }
  return validateCatalog(parsed, filePath);
}

async function fetchCatalog(url, fetchImpl) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('fetch를 쓸 수 없습니다. Node 20 이상이 필요합니다.');
  }
  const signal = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(30_000) : undefined;
  let response;
  try {
    response = await fetchImpl(url, {
      headers: { accept: 'application/json', 'user-agent': 'k-oss-finder/1.0' },
      signal,
    });
  } catch (error) {
    throw new Error(`요청 실패: ${error?.message ?? error}`);
  }
  if (!response || !response.ok) {
    throw new Error(`HTTP ${response?.status ?? '응답 없음'}`);
  }
  let data;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error(`JSON 해석 실패: ${error?.message ?? error}`);
  }
  return validateCatalog(data, url);
}

/**
 * 카탈로그를 준비한다.
 * 우선순위: --catalog 파일 → (캐시가 6시간 이내면) 캐시 → 라이브 fetch.
 * 라이브가 실패하면 오래된 캐시라도 쓰고 경고를 남긴다. 캐시도 없으면 던진다.
 */
export async function loadCatalog({
  catalogPath = null,
  refresh = false,
  url = process.env.KOSS_FINDER_CATALOG_URL || DEFAULT_CATALOG_URL,
  cacheDir = defaultCacheDir(),
  ttlMs = defaultCacheTtlMs(),
  fetchImpl = globalThis.fetch,
  now = Date.now,
} = {}) {
  if (catalogPath) {
    const resolved = path.resolve(catalogPath);
    const catalog = readCatalogFile(resolved);
    return { catalog, source: 'file', path: resolved, url: null, fetchedAt: null, warnings: [] };
  }

  const cachePath = path.join(cacheDir, 'catalog.json');
  const warnings = [];
  let cached = null;
  let cacheMtime = null;
  if (existsSync(cachePath)) {
    try {
      cacheMtime = statSync(cachePath).mtimeMs;
      cached = readCatalogFile(cachePath);
    } catch (error) {
      cached = null;
      cacheMtime = null;
      warnings.push(`캐시 파일을 무시합니다: ${error.message}`);
    }
  }
  const cacheFresh = cached !== null && cacheMtime !== null && ttlMs > 0 && now() - cacheMtime < ttlMs; // 파일 시각이 now()보다 조금 앞설 수 있어 TTL 0을 따로 본다

  if (!refresh && cacheFresh) {
    return { catalog: cached, source: 'cache', path: cachePath, url, fetchedAt: new Date(cacheMtime).toISOString(), warnings };
  }

  try {
    const fetched = await fetchCatalog(url, fetchImpl);
    try {
      mkdirSync(cacheDir, { recursive: true });
      const tempPath = `${cachePath}.${process.pid}.tmp`;
      writeFileSync(tempPath, JSON.stringify(fetched));
      renameSync(tempPath, cachePath);
    } catch (error) {
      warnings.push(`캐시를 저장하지 못했습니다: ${error.message}`);
    }
    return { catalog: fetched, source: 'live', path: cachePath, url, fetchedAt: new Date(now()).toISOString(), warnings };
  } catch (error) {
    if (cached) {
      return {
        catalog: cached,
        source: 'cache-stale',
        path: cachePath,
        url,
        fetchedAt: cacheTimeIso(cacheMtime),
        warnings: [...warnings, `라이브 카탈로그를 받지 못해 캐시(${cacheTimeIso(cacheMtime)})를 사용합니다: ${error.message}`],
      };
    }
    throw new Error(`카탈로그를 불러오지 못했습니다 (${url}): ${error.message}`);
  }
}

function cacheTimeIso(mtimeMs) {
  return mtimeMs === null || mtimeMs === undefined ? null : new Date(mtimeMs).toISOString();
}

/* ════════════════════════════════════════════════════════════════════
 * 3. 프로젝트 분석 (--project): 언어·프레임워크·의존성·키워드 추출
 * ════════════════════════════════════════════════════════════════════ */

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.hg', '.svn', 'dist', 'build', 'out', 'coverage', '.next', '.nuxt', '.svelte-kit',
  '.astro', '.output', '.turbo', '.cache', '.parcel-cache', '.venv', 'venv', 'env', '__pycache__',
  '.pytest_cache', '.mypy_cache', '.ruff_cache', 'target', 'vendor', '.idea', '.vscode', '.expo',
  '.dart_tool', '.gradle', '.terraform', 'tmp', 'temp', '.wrangler',
]);

const LANGUAGE_BY_EXT = {
  '.ts': 'TypeScript', '.tsx': 'TypeScript', '.mts': 'TypeScript', '.cts': 'TypeScript',
  '.js': 'JavaScript', '.jsx': 'JavaScript', '.mjs': 'JavaScript', '.cjs': 'JavaScript',
  '.py': 'Python', '.pyi': 'Python',
  '.rs': 'Rust',
  '.go': 'Go',
  '.dart': 'Dart',
  '.java': 'Java', '.kt': 'Kotlin', '.kts': 'Kotlin',
  '.swift': 'Swift',
  '.cs': 'C#', '.c': 'C', '.h': 'C', '.cpp': 'C++', '.cc': 'C++', '.cxx': 'C++', '.hpp': 'C++',
  '.rb': 'Ruby', '.php': 'PHP',
  '.html': 'HTML', '.htm': 'HTML', '.css': 'CSS', '.scss': 'CSS', '.sass': 'CSS',
  '.sh': 'Shell', '.bash': 'Shell', '.ps1': 'PowerShell',
  '.ipynb': 'Jupyter Notebook',
  '.mdx': 'MDX',
  '.scala': 'Scala',
  '.ex': 'Elixir', '.exs': 'Elixir',
  '.lua': 'Lua', '.zig': 'Zig', '.r': 'R', '.sql': 'SQL', '.vue': 'Vue',
};

/** --lang / 언어 일치 비교용 별칭 */
const LANGUAGE_ALIASES = {
  ts: 'TypeScript', typescript: 'TypeScript',
  js: 'JavaScript', javascript: 'JavaScript', node: 'JavaScript', nodejs: 'JavaScript',
  py: 'Python', python: 'Python',
  rs: 'Rust', rust: 'Rust',
  go: 'Go', golang: 'Go',
  java: 'Java',
  kt: 'Kotlin', kotlin: 'Kotlin',
  swift: 'Swift',
  dart: 'Dart', flutter: 'Dart',
  'c++': 'C++', cpp: 'C++', cxx: 'C++',
  c: 'C',
  'c#': 'C#', csharp: 'C#', 'cs': 'C#',
  ruby: 'Ruby', php: 'PHP',
  shell: 'Shell', bash: 'Shell', powershell: 'PowerShell',
  html: 'HTML', css: 'CSS',
  jupyter: 'Jupyter Notebook', 'jupyter notebook': 'Jupyter Notebook', notebook: 'Jupyter Notebook',
  mdx: 'MDX', scala: 'Scala', elixir: 'Elixir', lua: 'Lua', zig: 'Zig', r: 'R',
};

/** 언어 이름을 카탈로그 표기(TypeScript·Python…)에 맞춘다 */
export function canonicalLanguage(name) {
  const key = String(name ?? '').trim().toLowerCase();
  if (!key) return '';
  if (LANGUAGE_ALIASES[key]) return LANGUAGE_ALIASES[key];
  return key.charAt(0).toUpperCase() + key.slice(1);
}

/** 같은 언어로 보는 짝(언어 가산점은 낮게) */
const RELATED_LANGUAGES = new Map([
  ['TypeScript', new Set(['JavaScript'])],
  ['JavaScript', new Set(['TypeScript'])],
  ['Jupyter Notebook', new Set(['Python'])],
  ['Python', new Set(['Jupyter Notebook'])],
]);

/* ── 의존성 이름 → 표시 이름·검색 신호 ───────────────────────────────
 * 값이 문자열이면 이름만, 배열이면 [표시 이름, ...검색에 쓸 낱말].
 */
const JS_FRAMEWORKS = {
  next: 'Next.js', react: 'React', 'react-dom': ['React', 'react'], vue: 'Vue', nuxt: 'Nuxt', svelte: 'Svelte',
  '@sveltejs/kit': ['SvelteKit', 'sveltekit', 'svelte'], astro: 'Astro', '@angular/core': ['Angular', 'angular'],
  'solid-js': 'SolidJS', preact: 'Preact', '@remix-run/react': ['Remix', 'remix'], remix: 'Remix',
  'react-router': 'React Router', 'react-router-dom': 'React Router', 'vue-router': 'Vue Router',
  tailwindcss: 'Tailwind CSS', sass: 'Sass', 'styled-components': 'styled-components', '@emotion/react': 'Emotion',
  bootstrap: 'Bootstrap', antd: 'Ant Design', '@mui/material': ['MUI', 'mui', 'material-ui'],
  'framer-motion': 'Framer Motion', motion: 'Motion', three: 'Three.js', gsap: 'GSAP',
  express: 'Express', fastify: 'Fastify', '@nestjs/core': ['NestJS', 'nestjs'], hono: 'Hono', koa: 'Koa',
  'socket.io': 'Socket.IO', graphql: 'GraphQL', '@apollo/server': ['Apollo Server', 'apollo'], '@trpc/server': ['tRPC', 'trpc'],
  prisma: 'Prisma', '@prisma/client': 'Prisma', 'drizzle-orm': 'Drizzle ORM', typeorm: 'TypeORM', sequelize: 'Sequelize',
  mongoose: 'Mongoose', 'better-sqlite3': 'SQLite', redis: 'Redis', ioredis: 'Redis',
  '@supabase/supabase-js': ['Supabase', 'supabase'], firebase: 'Firebase', 'firebase-admin': 'Firebase',
  '@aws-sdk/client-s3': ['AWS SDK', 'aws-sdk'], 'aws-sdk': 'AWS SDK',
  electron: 'Electron', '@tauri-apps/api': ['Tauri', 'tauri'], '@tauri-apps/cli': ['Tauri', 'tauri'],
  expo: 'Expo', 'expo-router': 'Expo Router', 'react-native': 'React Native',
  typescript: 'TypeScript', vite: 'Vite', webpack: 'Webpack', esbuild: 'esbuild', turbo: 'Turborepo', nx: 'Nx',
  vitest: 'Vitest', jest: 'Jest', '@playwright/test': ['Playwright', 'playwright'], playwright: 'Playwright', cypress: 'Cypress',
  zod: 'Zod', 'react-hook-form': 'React Hook Form', axios: 'Axios',
  '@modelcontextprotocol/sdk': ['MCP', 'mcp', 'modelcontextprotocol'],
  ai: 'Vercel AI SDK', '@ai-sdk/react': ['Vercel AI SDK', 'ai-sdk'], openai: 'OpenAI SDK',
  '@anthropic-ai/sdk': ['Anthropic SDK', 'anthropic'], langchain: 'LangChain', '@langchain/core': ['LangChain', 'langchain'],
  '@langchain/openai': ['LangChain', 'langchain'], '@langchain/langgraph': ['LangGraph', 'langgraph'],
  zustand: 'Zustand', redux: 'Redux', '@reduxjs/toolkit': ['Redux Toolkit', 'redux'], jotai: 'Jotai',
  storybook: 'Storybook', '@storybook/react': 'Storybook', 'chart.js': 'Chart.js', recharts: 'Recharts', echarts: 'ECharts', d3: 'D3',
  i18next: 'i18next', 'react-i18next': 'i18next', 'next-intl': 'next-intl',
  'discord.js': 'discord.js', telegraf: 'Telegraf', 'grammy': 'grammy',
  '@line/bot-sdk': 'LINE Bot SDK', 'slack-bolt': ['Slack Bolt', 'slack'],
  'pdfjs-dist': 'PDF.js', pdfjs: 'PDF.js', mammoth: 'Mammoth', tesseract: 'Tesseract', 'tesseract.js': 'Tesseract',
  'playwright-core': 'Playwright',
};

const PY_FRAMEWORKS = {
  fastapi: 'FastAPI', flask: 'Flask', django: 'Django', djangorestframework: ['Django REST Framework', 'django-rest-framework'],
  starlette: 'Starlette', tornado: 'Tornado', aiohttp: 'aiohttp', sanic: 'Sanic', litestar: 'Litestar',
  streamlit: 'Streamlit', gradio: 'Gradio', nicegui: 'NiceGUI', dash: 'Dash', reflex: 'Reflex',
  langchain: 'LangChain', 'langchain-core': ['LangChain', 'langchain'], 'langchain-community': ['LangChain', 'langchain'],
  'langchain-openai': ['LangChain', 'langchain'], langgraph: ['LangGraph', 'langgraph'],
  'llama-index': ['LlamaIndex', 'llama-index'], 'llama-index-core': ['LlamaIndex', 'llama-index'],
  'llama-cpp-python': ['llama.cpp', 'llama-cpp'], vllm: 'vLLM', 'huggingface-hub': ['Hugging Face', 'huggingface'],
  transformers: 'Transformers', datasets: 'Datasets', peft: 'PEFT', accelerate: 'Accelerate',
  'sentence-transformers': ['Sentence Transformers', 'sentence-transformers'], torch: 'PyTorch', tensorflow: 'TensorFlow', jax: 'JAX',
  openai: 'OpenAI SDK', anthropic: 'Anthropic SDK', 'google-generativeai': ['Gemini SDK', 'google-generativeai'],
  'google-genai': ['Gemini SDK', 'google-genai'], mcp: 'MCP', fastmcp: 'FastMCP', crewai: 'CrewAI', autogen: 'AutoGen',
  chromadb: 'Chroma', 'faiss-cpu': 'FAISS', 'faiss-gpu': 'FAISS', 'qdrant-client': 'Qdrant', pymilvus: 'Milvus',
  'weaviate-client': 'Weaviate', 'pinecone-client': 'Pinecone', pgvector: 'pgvector', docling: 'Docling',
  unstructured: 'Unstructured', pypdf: 'pypdf', pymupdf: 'PyMuPDF', pdfplumber: 'pdfplumber', pytesseract: 'Tesseract', easyocr: 'EasyOCR',
  paddleocr: 'PaddleOCR', 'python-docx': ['python-docx', 'docx'], openpyxl: 'openpyxl', pandas: 'pandas', numpy: 'NumPy',
  polars: 'Polars', scipy: 'SciPy', matplotlib: 'Matplotlib', plotly: 'Plotly', 'scikit-learn': 'scikit-learn',
  sqlalchemy: 'SQLAlchemy', alembic: 'Alembic', 'psycopg2-binary': ['PostgreSQL', 'psycopg2'], psycopg2: ['PostgreSQL', 'psycopg2'],
  psycopg: 'PostgreSQL', asyncpg: 'PostgreSQL', pymongo: 'MongoDB', motor: 'MongoDB', redis: 'Redis', celery: 'Celery',
  rq: 'RQ', dramatiq: 'Dramatiq', 'confluent-kafka': 'Kafka', kafka: 'Kafka', pydantic: 'Pydantic', pytest: 'pytest',
  ruff: 'Ruff', coverage: 'coverage', selenium: 'Selenium', playwright: 'Playwright', scrapy: 'Scrapy',
  beautifulsoup4: ['Beautiful Soup', 'beautifulsoup'], requests: 'requests', httpx: 'httpx',
  'python-telegram-bot': ['python-telegram-bot', 'telegram'], aiogram: 'aiogram', 'discord-py': ['discord.py', 'discord'],
  'slack-sdk': ['Slack SDK', 'slack'], 'google-api-python-client': ['Google API', 'google-api-python-client'],
  pygithub: 'PyGithub', uvicorn: 'Uvicorn', gunicorn: 'Gunicorn', 'pytest-asyncio': 'pytest',
  boto3: 'boto3', 'github-copilot-sdk': 'copilot', ollama: 'Ollama', instructor: 'Instructor', dspy: 'DSPy', 'dspy-ai': 'DSPy',
};

const RUST_FRAMEWORKS = {
  axum: 'Axum', 'actix-web': 'Actix Web', rocket: 'Rocket', warp: 'Warp', poem: 'Poem', tide: 'Tide', tokio: 'Tokio',
  tauri: 'Tauri', 'tauri-build': ['Tauri', 'tauri'], 'wasm-bindgen': ['WebAssembly', 'wasm-bindgen'], yew: 'Yew',
  leptos: 'Leptos', dioxus: 'Dioxus', bevy: 'Bevy', wgpu: 'wgpu', clap: 'Clap', serde: 'Serde', 'sea-orm': 'SeaORM',
  sqlx: 'SQLx', diesel: 'Diesel', reqwest: 'reqwest', tonic: 'Tonic', egui: 'egui', iced: 'iced', ratatui: 'Ratatui',
  'candle-core': ['Candle', 'candle-core'], ort: 'ONNX Runtime', rig: 'Rig', teloxide: 'Teloxide', serenity: 'Serenity',
  'async-openai': 'OpenAI SDK', rmcp: 'MCP', 'mcp-sdk': 'MCP', linfa: 'linfa', polars: 'Polars',
};

const GO_FRAMEWORKS = [
  ['github.com/gin-gonic/gin', 'Gin'], ['github.com/labstack/echo', 'Echo'], ['github.com/gofiber/fiber', 'Fiber'],
  ['github.com/go-chi/chi', 'Chi'], ['github.com/gorilla/mux', 'Gorilla Mux'], ['github.com/spf13/cobra', 'Cobra'],
  ['github.com/spf13/viper', 'Viper'], ['gorm.io/gorm', 'GORM'], ['entgo.io/ent', 'Ent'],
  ['github.com/charmbracelet/bubbletea', 'Bubble Tea'], ['github.com/charmbracelet/lipgloss', 'Lip Gloss'],
  ['github.com/tmc/langchaingo', 'LangChainGo'], ['github.com/mark3labs/mcp-go', ['MCP Go', 'mcp-go']],
  ['github.com/modelcontextprotocol/go-sdk', ['MCP Go', 'mcp']], ['google.golang.org/grpc', 'gRPC'],
  ['github.com/redis/go-redis', 'Redis'], ['github.com/jackc/pgx', 'pgx'], ['github.com/aws/aws-sdk-go', 'AWS SDK'],
  ['github.com/ollama/ollama', 'Ollama'], ['github.com/gorilla/websocket', 'WebSocket'],
  ['github.com/go-telegram-bot-api', ['Telegram Bot API', 'telegram']], ['github.com/slack-go/slack', ['Slack Go', 'slack']],
  ['github.com/urfave/cli', 'cli'], ['github.com/cloudflare/cloudflared', 'cloudflared'], ['github.com/wailsapp/wails', 'Wails'],
];

const DART_FRAMEWORKS = {
  flutter: 'Flutter', provider: 'Provider', riverpod: 'Riverpod', flutter_riverpod: ['Riverpod', 'riverpod'],
  hooks_riverpod: ['Riverpod', 'riverpod'], bloc: 'Bloc', flutter_bloc: ['Bloc', 'bloc'], dio: 'Dio', go_router: ['GoRouter', 'gorouter'],
  get: 'GetX', sqflite: 'sqflite', hive: 'Hive', isar: 'Isar', drift: 'Drift', firebase_core: 'Firebase',
  supabase_flutter: ['Supabase', 'supabase'], geolocator: 'Geolocator', camera: 'Camera', image_picker: 'Image Picker',
  mobile_scanner: 'Mobile Scanner', flutter_localizations: ['Flutter Localizations', 'flutter', 'localization'],
  google_maps_flutter: ['Google Maps', 'google-maps'],
  permission_handler: ['Permission Handler', 'permission'], shared_preferences: ['Shared Preferences', 'shared-preferences'],
  just_audio: 'just_audio', video_player: 'Video Player', fl_chart: 'fl_chart', freezed: 'Freezed',
  json_serializable: 'json_serializable', flutter_hooks: 'Flutter Hooks', get_it: 'GetIt',
};

/** 표시·검색에 쓸모없는 개발 도구 의존성(모든 저장소에 흔해 소음만 된다) */
const NOISE_DEPS = new Set([
  'eslint', 'prettier', 'husky', 'lint-staged', 'rimraf', 'cross-env', 'nodemon', 'typescript', 'tslib', 'ts-node',
  'postcss', 'autoprefixer', 'browserslist', '@eslint/js', 'eslint-config-next', 'eslint-config-prettier',
  'dotenv', 'python-dotenv', 'flutter_test', 'flutter_lints',
]);

function frameworkEntry(value, fallbackTerm) {
  if (!value) return null;
  if (Array.isArray(value)) return { name: value[0], terms: value.slice(1) };
  return { name: value, terms: [fallbackTerm] };
}

/** Python 패키지 이름 정규화(PEP 503: 소문자, `_`·`.` → `-`) */
function normalizePyName(name) {
  return String(name).toLowerCase().replace(/[_.]+/g, '-');
}

function readTextIfFile(filePath) {
  try {
    if (!existsSync(filePath)) return null;
    const stats = statSync(filePath);
    if (!stats.isFile()) return null;
    return readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

function clip(text, max = 200) {
  const flat = String(text ?? '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

/** requirements.txt 한 줄 → 패키지 이름(버전·환경표식·주석 제거) */
export function parseRequirementLine(line) {
  let text = String(line ?? '').trim();
  if (!text || text.startsWith('#')) return null;
  const egg = text.match(/#egg=([A-Za-z0-9._-]+)/);
  if (egg) return egg[1];
  if (text.startsWith('-')) return null;
  text = text.replace(/\s+#.*$/, '');
  const match = text.match(/^([A-Za-z0-9][A-Za-z0-9._-]*)/);
  return match ? match[1] : null;
}

/** pyproject.toml의 dependencies 배열들(naive TOML 파서) */
function parseTomlDependencyArrays(text) {
  const deps = [];
  let section = '';
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#')) continue;
    const sectionMatch = line.match(/^\[+([^\]]+)\]+$/);
    if (sectionMatch) {
      section = sectionMatch[1].trim();
      continue;
    }
    const start = line.match(/^([A-Za-z0-9_.-]+)\s*=\s*\[(.*)$/);
    if (!start) continue;
    const key = start[1];
    const isDeps =
      (section === 'project' && key === 'dependencies') ||
      section === 'project.optional-dependencies' ||
      section === 'dependency-groups' ||
      /^tool\.poetry\.group\.[^.]+\.dependencies$/.test(section);
    if (!isDeps) continue;
    let body = start[2];
    let j = i;
    while (!body.includes(']') && j + 1 < lines.length) {
      j += 1;
      body += ` ${lines[j].trim()}`;
    }
    i = j;
    const inner = body.includes(']') ? body.slice(0, body.indexOf(']')) : body;
    for (const quoted of inner.matchAll(/"([^"]+)"|'([^']+)'/g)) {
      const name = parseRequirementLine(quoted[1] ?? quoted[2]);
      if (name) deps.push(name);
    }
  }
  return deps;
}

function parsePoetryTables(text) {
  const deps = [];
  let section = '';
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const sectionMatch = line.match(/^\[+([^\]]+)\]+$/);
    if (sectionMatch) {
      section = sectionMatch[1].trim();
      continue;
    }
    if (section === 'tool.poetry.dependencies' || section === 'tool.poetry.dev-dependencies' || /^tool\.poetry\.group\.[^.]+\.dependencies$/.test(section)) {
      const kv = line.match(/^([A-Za-z0-9_.-]+)\s*=/);
      if (kv && kv[1].toLowerCase() !== 'python') deps.push(kv[1]);
    }
  }
  return deps;
}

/** Cargo.toml의 [dependencies] 계열 키들 */
function parseCargoDeps(text) {
  const deps = [];
  let section = '';
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const sectionMatch = line.match(/^\[+([^\]]+)\]+$/);
    if (sectionMatch) {
      const name = sectionMatch[1].trim();
      const nested = name.match(/^(?:workspace\.)?(?:dev-|build-)?dependencies\.([A-Za-z0-9_-]+)$/);
      if (nested) deps.push(nested[1]);
      section = name;
      continue;
    }
    if (['dependencies', 'dev-dependencies', 'build-dependencies', 'workspace.dependencies'].includes(section)) {
      const kv = line.match(/^([A-Za-z0-9_-]+)\s*=/);
      if (kv) deps.push(kv[1]);
    }
  }
  return deps;
}

/** go.mod의 require 모듈 경로들 */
function parseGoMod(text) {
  const modules = [];
  let inRequire = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\/\/.*$/, '').trim();
    if (!line) continue;
    if (/^require\s*\($/.test(line)) {
      inRequire = true;
      continue;
    }
    if (inRequire && line === ')') {
      inRequire = false;
      continue;
    }
    if (inRequire) {
      const mod = line.split(/\s+/)[0];
      if (mod) modules.push(mod);
      continue;
    }
    const single = line.match(/^require\s+(\S+)\s+v\S+/);
    if (single) modules.push(single[1]);
  }
  return modules;
}

function goShortName(modulePath) {
  const parts = modulePath.split('/');
  let last = parts[parts.length - 1] ?? modulePath;
  if (/^v\d+$/.test(last) && parts.length > 1) last = parts[parts.length - 2];
  return last.replace(/\.v\d+$/, '');
}

/** pubspec.yaml dependencies/dev_dependencies 키들 + flutter 사용 여부 */
function parsePubspec(text) {
  const deps = [];
  let section = '';
  let topLevel = '';
  let usesFlutter = false;
  let description = null;
  for (const raw of text.split(/\r?\n/)) {
    const withoutComment = raw.replace(/\s+#.*$/, '');
    const trimmed = withoutComment.trim();
    if (!trimmed) continue;
    const indent = withoutComment.length - withoutComment.trimStart().length;
    if (indent === 0) {
      const top = trimmed.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
      if (top) {
        topLevel = top[1];
        section = top[2] === '' ? top[1] : '';
        if (top[1] === 'description' && top[2]) description = top[2].replace(/^['"]|['"]$/g, '');
      }
      continue;
    }
    if (/sdk:\s*flutter/.test(trimmed)) usesFlutter = true;
    if (topLevel === 'dependencies' || topLevel === 'dev_dependencies' || section === 'dependencies' || section === 'dev_dependencies') {
      const kv = trimmed.match(/^([a-z0-9_]+):/i);
      if (kv) {
        const name = kv[1];
        if (name === 'sdk') continue;
        deps.push(name);
        if (name === 'flutter') usesFlutter = true;
      }
    }
  }
  return { deps, usesFlutter, description };
}

/** 폴더를 깊이 2까지 훑어 확장자별 언어 파일 수를 센다(제한된 수만). */
function scanExtensions(dir) {
  const counts = new Map();
  const queue = [{ dir, depth: 0 }];
  let visited = 0;
  while (queue.length > 0 && visited < 1500) {
    const { dir: current, depth } = queue.shift();
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      visited += 1;
      if (visited > 1500) break;
      if (entry.isDirectory()) {
        if (depth < 2 && !entry.name.startsWith('.') && !SKIP_DIRS.has(entry.name)) {
          queue.push({ dir: path.join(current, entry.name), depth: depth + 1 });
        }
        continue;
      }
      if (!entry.isFile()) continue;
      const lang = LANGUAGE_BY_EXT[path.extname(entry.name).toLowerCase()];
      if (lang) counts.set(lang, (counts.get(lang) ?? 0) + 1);
    }
  }
  return counts;
}

function readReadme(dir) {
  const candidates = ['README.md', 'README.ko.md', 'README.ko-KR.md', 'Readme.md', 'readme.md', 'README.MD', 'README.txt', 'README'];
  for (const name of candidates) {
    // 앞부분 12,000자만 읽으면 라이선스 메모 같은 노이즈 섹션이 예산을 다 써 버리므로 40,000자까지 읽고,
    // 키워드 추출 때 정제한 산문을 다시 12,000자로 자른다.
    const text = readTextIfFile(path.join(dir, name));
    if (text !== null) return { name, text: text.slice(0, 40_000) };
  }
  return null;
}

/** README 첫 설명 문단(제목·배지·이미지·코드 블록 제외) */
function extractReadmeLead(text) {
  const withoutBlocks = String(text).replace(/```[\s\S]*?```/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  for (const raw of withoutBlocks.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) continue;
    if (line.startsWith('![') || line.startsWith('[![') || line.includes('shields.io') || line.includes('badge')) continue;
    if (line.startsWith('---') || line.startsWith('===')) continue;
    if (line.startsWith('<')) continue;
    if (line.startsWith('|') || line.startsWith('- ') || line.startsWith('* ')) continue;
    const clean = line.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_>#]/g, '').trim();
    if (clean.length >= 12) return clip(clean, 180);
  }
  return null;
}

/** README에서 키워드를 뽑기 전에 걷어내는 노이즈 구간 제목(라이선스 메모·수록 현황·판정 기준·검증 목록·로드맵 등) */
const NOISE_SECTION_RE = /(라이선스|license|수록|판정|검증|어디서\s*모았나|모은\s*곳|로드맵|roadmap|changelog|변경\s*이력|릴리스|release\s*note|감사|제외\s*목록|뺀\s*것|기여자|contributors|sponsor|후원)/i;

/** 키워드로 세지 않을 흔한 문구 — 낱말 하나가 문맥과 상관없이 기능으로 잡히는 것을 막는다 */
const KEYWORD_NOISE_PHRASES = [
  /결제\s*금액/g, // '결제 금액'은 돈을 낸 금액이라는 뜻의 명사구 — PG 기능이 아니다
  /결제액/g,
  /한\s*줄\s*요약/g, // 화면 UI 문구
  /요약\s*(?:칩|카드|표)/g,
  /요약에\s*(?:표기|적)/g, // '요약에 표기' 같은 안내 문구
  /문서\s*길이/g, // BM25 설명의 '문서 길이'
  /한국어\s*문서/g, // 카탈로그가 판정하는 항목 이름
  /docker\s*판정/gi, // 카탈로그 판정 항목 설명
  /로그인\s*상태/g, // 'gh 로그인 상태에서' 같은 명령 안내
  /run\s+workflow/gi, // Actions UI 버튼 이름
];

/**
 * README 원문에서 키워드 추출에 쓸 산문만 남긴다.
 * 코드 블록·인라인 코드·표·URL·경로·저장소명(owner/repo)·파일 이름·접힌 <details>·
 * 라이선스 메모/수록 현황 같은 노이즈 섹션을 걷어내, 남의 저장소 이름이나 명령어가
 * 이 프로젝트의 기능 키워드로 되지 않게 한다.
 */
export function sanitizeReadmeForKeywords(text) {
  if (!text) return '';
  let cleaned = String(text).replace(/\r\n?/g, '\n');
  // 접힌 <details>…</details> 덩어리(스크린샷 표·수록 목록 등)는 통째로 버린다
  cleaned = cleaned.replace(/<details\b[\s\S]*?<\/details>/gi, ' ');
  cleaned = cleaned.replace(/<details\b[\s\S]*$/i, ' ');

  const lines = cleaned.split('\n');
  const out = [];
  let fence = null; // { marker, size } — ``` 또는 ~~~
  let skipping = null; // { level } — 노이즈 섹션 제목의 # 개수
  for (const line of lines) {
    if (fence) {
      const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === fence.marker && close[1].length >= fence.size) fence = null;
      continue;
    }
    const open = line.match(/^\s*(`{3,}|~{3,})/);
    if (open) {
      fence = { marker: open[1][0], size: open[1].length };
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      if (skipping && level <= skipping.level) skipping = null;
      if (!skipping && NOISE_SECTION_RE.test(heading[2])) {
        skipping = { level };
        continue;
      }
    }
    if (skipping) continue;
    out.push(line);
  }
  cleaned = out.join('\n');

  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, ' '); // HTML 주석
  cleaned = cleaned.replace(/<[^>]+>/g, ' '); // 남은 HTML 태그
  cleaned = cleaned.replace(/^\s*\|.*\|\s*$/gm, ' '); // 마크다운 표 라인
  cleaned = cleaned.replace(/(`+)([^`\n]*?)\1/g, ' '); // 인라인 코드
  cleaned = cleaned.replace(/!\[[^\]]*\]\([^)]*\)/g, ' '); // 이미지
  cleaned = cleaned.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'); // 링크 → 글자만
  cleaned = cleaned.replace(/\bhttps?:\/\/[^\s)\]}>"'`]+/gi, ' '); // URL
  // 경로·저장소명: 슬래시로 이어진 ASCII 조각(/api/health, ./foo, soxoj/tiktok-scraper, docs/screenshots/x.png)
  cleaned = cleaned.replace(/(?:[A-Za-z0-9._-]+\/)+[A-Za-z0-9._-]+/g, ' ');
  // 확장자가 붙은 파일 이름(API-SPEC-FOR-FRONTEND.md, wrangler.toml …)
  cleaned = cleaned.replace(/\b[A-Za-z0-9][A-Za-z0-9._-]*\.(?:mjs|cjs|js|jsx|ts|tsx|json|jsonc|md|mdx|toml|ya?ml|py|rs|go|sh|bash|ps1|txt|html?|css|scss|png|jpe?g|gif|svg|webp|ico|sql|lock|log|env|xml|ipynb)\b/gi, ' ');
  for (const phrase of KEYWORD_NOISE_PHRASES) cleaned = cleaned.replace(phrase, ' ');
  return cleaned.replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();
}

/** README·설명에서 프로젝트 목적 낱말을 뽑는다(정해진 낱말 사전에 나오는 것만) */
const KEYWORD_VOCAB = {
  en: [
    'rag', 'mcp', 'llm', 'agent', 'chatbot', 'embedding', 'vector', 'crawler', 'crawling', 'scraping', 'scraper',
    'pdf', 'ocr', 'hwp', 'excel', 'csv', 'markdown', 'calendar', 'schedule', 'payment', 'billing', 'map', 'geocoding',
    'location', 'notification', 'realtime', 'websocket', 'auth', 'oauth', 'login', 'dashboard', 'admin', 'chart',
    'visualization', 'mobile', 'android', 'ios', 'desktop', 'cli', 'terminal', 'tts', 'stt', 'voice', 'video', 'audio',
    'image', 'photo', 'translation', 'i18n', 'search', 'database', 'sql', 'redis', 'queue', 'docker', 'kubernetes',
    'serverless', 'cloudflare', 'supabase', 'firebase', 'accessibility', 'health', 'medical', 'resume', 'portfolio',
    'blog', 'ecommerce', 'commerce', 'booking', 'reservation', 'weather', 'finance', 'stock', 'trading', 'game',
    'animation', 'email', 'mail', 'slack', 'discord', 'notion', 'github', 'figma', 'korean', 'prompt', 'finetuning',
    'transcribe', 'subtitle', 'testing', 'automation', 'browser', 'screenshot', 'monitoring', 'logging', 'analytics',
    'static', 'docs', 'documentation', 'api', 'bot', 'workflow', 'frontend', 'backend', 'pokemon',
  ],
  ko: [
    '크롤링', '챗봇', '요약', '번역', '음성', '자막', '지도', '결제', '일정', '알림', '검색', '문서', '엑셀', '한글',
    '인증', '로그인', '대시보드', '차트', '모바일', '데스크톱', '자동화', '의료', '건강', '예약', '날씨', '금융',
    '주식', '게임', '애니메이션', '메일', '슬랙', '노션', '피그마', '접근성', '정적', '블로그', '커머스', '쇼핑',
    '이미지', '영상', '사진', '프롬프트', '파인튜닝', '테스트', '배포', '서버리스', '도커', '마크다운', '위키', '노트', '캘린더',
  ],
};

function keywordsInText(text) {
  const lower = String(text ?? '').toLowerCase();
  if (!lower.trim()) return [];
  const found = [];
  for (const word of KEYWORD_VOCAB.en) {
    const re = new RegExp(`(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`);
    if (re.test(lower)) found.push(word);
  }
  for (const word of KEYWORD_VOCAB.ko) {
    if (lower.includes(word)) found.push(word);
  }
  return found;
}

/**
 * 설명(package.json description 등)에서 뽑은 키워드를 먼저, README 산문에서 뽑은 키워드를 뒤에 채운다.
 * 믿을 수 있는 출처(설명)를 우선하고, 최대 12개로 자른다.
 */
function extractKeywords(text, priorityText = '') {
  const found = [...keywordsInText(priorityText), ...keywordsInText(text)];
  return [...new Set(found)].slice(0, 12);
}

/**
 * 프로젝트 폴더를 읽어 스택을 정리한다.
 * 반환: { dir, languages, frameworks, frameworkTerms, dependencies, keywords, description, files }
 */
export function analyzeProject(projectDir) {
  const dir = path.resolve(projectDir);
  let stats;
  try {
    stats = statSync(dir);
  } catch {
    throw new Error(`프로젝트 폴더를 찾을 수 없습니다: ${dir}`);
  }
  if (!stats.isDirectory()) throw new Error(`폴더가 아닙니다: ${dir}`);

  const languagePoints = new Map();
  const frameworkNames = [];
  const frameworkTerms = [];
  const frameworkDeps = new Set();
  const dependencySet = new Set();
  const files = [];
  let description = null;
  const readmeTexts = [];

  const addLanguage = (name, points) => {
    languagePoints.set(name, (languagePoints.get(name) ?? 0) + points);
  };
  /** 프레임워크로 판별된 의존성: 의존성 원래 이름은 따로 신호로 쓰지 않는다('react-dom'의 'dom' 같은 소음 방지) */
  const addFramework = (entry, depKey = null) => {
    if (!entry) return;
    if (!frameworkNames.includes(entry.name)) frameworkNames.push(entry.name);
    for (const term of entry.terms) {
      const clean = normalize(term);
      if (clean && !frameworkTerms.includes(clean)) frameworkTerms.push(clean);
    }
    if (depKey) frameworkDeps.add(depKey);
  };
  const addDependency = (rawName) => {
    const clean = String(rawName ?? '').trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    if (lower.startsWith('@types/')) return;
    dependencySet.add(clean);
  };

  /* package.json ─────────────────────────────────────────────── */
  const pkgText = readTextIfFile(path.join(dir, 'package.json'));
  if (pkgText !== null) {
    files.push('package.json');
    let pkg = null;
    try {
      pkg = JSON.parse(pkgText);
    } catch {
      pkg = null;
    }
    if (pkg && typeof pkg === 'object') {
      if (!description && typeof pkg.description === 'string' && pkg.description.trim()) description = pkg.description.trim();
      const deps = {
        ...(pkg.peerDependencies ?? {}),
        ...(pkg.optionalDependencies ?? {}),
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {}),
      };
      let hasTypeScriptDep = false;
      for (const raw of Object.keys(deps)) {
        addDependency(raw);
        const lower = raw.toLowerCase();
        if (lower === 'typescript') hasTypeScriptDep = true;
        if (NOISE_DEPS.has(lower) || lower.startsWith('@types/') || lower.startsWith('eslint')) continue;
        const entry = frameworkEntry(JS_FRAMEWORKS[lower], lower);
        if (entry) addFramework(entry, lower);
      }
      const tsconfig = existsSync(path.join(dir, 'tsconfig.json'));
      const tsFiles = scanExtensions(dir).get('TypeScript') ?? 0;
      if (hasTypeScriptDep || tsconfig || tsFiles > 0) {
        addLanguage('TypeScript', 8);
        addLanguage('JavaScript', 3);
      } else {
        addLanguage('JavaScript', 8);
      }
    }
  }

  /* pyproject.toml ───────────────────────────────────────────── */
  const pyprojectText = readTextIfFile(path.join(dir, 'pyproject.toml'));
  if (pyprojectText !== null) {
    files.push('pyproject.toml');
    addLanguage('Python', 8);
    if (!description) {
      const descMatch = pyprojectText.match(/^\s*description\s*=\s*"([^"]+)"/m);
      if (descMatch) description = descMatch[1].trim();
    }
    const rawDeps = [...parseTomlDependencyArrays(pyprojectText), ...parsePoetryTables(pyprojectText)];
    for (const raw of rawDeps) {
      addDependency(raw);
      const key = normalizePyName(raw);
      if (NOISE_DEPS.has(key)) continue;
      const entry = frameworkEntry(PY_FRAMEWORKS[key], key);
      if (entry) addFramework(entry, key);
    }
  }

  /* requirements*.txt ────────────────────────────────────────── */
  let requirementFiles = [];
  try {
    requirementFiles = readdirSync(dir).filter((name) => /^requirements.*\.txt$/i.test(name));
  } catch {
    requirementFiles = [];
  }
  for (const name of requirementFiles.slice(0, 5)) {
    const text = readTextIfFile(path.join(dir, name));
    if (text === null) continue;
    files.push(name);
    addLanguage('Python', 6);
    for (const line of text.split(/\r?\n/)) {
      const raw = parseRequirementLine(line);
      if (!raw) continue;
      addDependency(raw);
      const key = normalizePyName(raw);
      const entry = frameworkEntry(PY_FRAMEWORKS[key], key);
      if (entry) addFramework(entry, key);
    }
  }

  /* Cargo.toml ───────────────────────────────────────────────── */
  const cargoText = readTextIfFile(path.join(dir, 'Cargo.toml'));
  if (cargoText !== null) {
    files.push('Cargo.toml');
    addLanguage('Rust', 8);
    if (!description) {
      const descMatch = cargoText.match(/^\s*description\s*=\s*"([^"]+)"/m);
      if (descMatch) description = descMatch[1].trim();
    }
    for (const raw of parseCargoDeps(cargoText)) {
      addDependency(raw);
      const key = raw.toLowerCase();
      const entry = frameworkEntry(RUST_FRAMEWORKS[key], key);
      if (entry) addFramework(entry, key);
    }
  }

  /* go.mod ───────────────────────────────────────────────────── */
  const goModText = readTextIfFile(path.join(dir, 'go.mod'));
  if (goModText !== null) {
    files.push('go.mod');
    addLanguage('Go', 8);
    for (const mod of parseGoMod(goModText)) {
      const short = goShortName(mod);
      addDependency(short);
      for (const [needle, value] of GO_FRAMEWORKS) {
        if (mod.includes(needle)) addFramework(frameworkEntry(value, short), short);
      }
    }
  }

  /* pubspec.yaml ─────────────────────────────────────────────── */
  const pubspecText = readTextIfFile(path.join(dir, 'pubspec.yaml'));
  if (pubspecText !== null) {
    files.push('pubspec.yaml');
    addLanguage('Dart', 8);
    const pub = parsePubspec(pubspecText);
    if (pub.usesFlutter) addFramework({ name: 'Flutter', terms: ['flutter'] });
    if (!description && pub.description) description = pub.description.trim();
    for (const raw of pub.deps) {
      addDependency(raw);
      const key = raw.toLowerCase();
      const entry = frameworkEntry(DART_FRAMEWORKS[key], key);
      if (entry) addFramework(entry, key);
    }
  }

  /* 확장자 기반 언어 보강 ─────────────────────────────────────── */
  const extCounts = scanExtensions(dir);
  for (const [lang, count] of extCounts) {
    if (count >= 2 || languagePoints.size === 0) addLanguage(lang, Math.min(5, count * 0.4));
  }

  /* README ──────────────────────────────────────────────────── */
  const readme = readReadme(dir);
  if (readme) {
    files.push(readme.name);
    readmeTexts.push(readme.text);
    if (!description) description = extractReadmeLead(readme.text);
  }

  const keywords = extractKeywords(
    [description ?? '', ...readmeTexts.map((text) => sanitizeReadmeForKeywords(text).slice(0, 12_000))].join('\n'),
    [description ?? '', path.basename(dir)].join('\n'),
  );

  const languages = [...languagePoints.entries()]
    .filter(([, points]) => points >= 1.5)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([name]) => name);

  return {
    dir,
    languages,
    frameworks: frameworkNames,
    frameworkTerms,
    frameworkDeps: [...frameworkDeps],
    dependencies: [...dependencySet].slice(0, 60),
    keywords,
    description: description ? clip(description, 200) : null,
    files,
  };
}

/**
 * 프로젝트 분석 결과를 검색 신호 [{ term, weight, kind }]로 바꾼다.
 * 프레임워크(1.0) > 의존성(0.55) > 키워드(0.45) > 언어(0.5) 순의 가중치이며, 같은 낱말은 높은 가중치 하나만 남긴다.
 */
export function projectSignals(project) {
  if (!project) return [];
  const signals = new Map();
  const add = (term, weight, kind) => {
    const clean = normalize(term).replace(/^@/, '');
    if (!clean) return;
    const prev = signals.get(clean);
    if (prev && prev.weight >= weight) return;
    signals.set(clean, { term: clean, weight, kind });
  };
  for (const term of project.frameworkTerms ?? []) {
    // 3글자 이하 프레임워크 이름은 흔한 영문 조각과 겹치면 소음이 커서(dio⊃audio·gradio, get⊃get started)
    // 뜻이 분명한 것만 신호로 쓴다.
    const clean = normalize(term);
    if (isTinyAscii(clean) && !SHORT_FRAMEWORK_TERMS.has(clean)) continue;
    add(term, 1.0, 'framework');
  }
  for (const name of project.frameworks ?? []) {
    const clean = normalize(name);
    if (isTinyAscii(clean) && !SHORT_FRAMEWORK_TERMS.has(clean)) continue;
    add(name, 0.7, 'framework');
  }
  const frameworkDeps = new Set(project.frameworkDeps ?? []);
  for (const dep of project.dependencies ?? []) {
    const lower = String(dep).toLowerCase();
    if (lower.startsWith('@types/')) continue;
    if (frameworkDeps.has(lower)) continue; // 이미 프레임워크 신호로 넣었다
    const base = lower.includes('/') ? lower.split('/').pop() : lower;
    // 두세 글자 의존성 이름(dio·get·rq 등)은 'audio'·'budget' 속 글자까지 걸려 소음만 되므로 뺀다
    if (NOISE_DEPS.has(lower) || NOISE_DEPS.has(base) || base.length < 4) continue;
    add(base, 0.55, 'dependency');
  }
  for (const keyword of project.keywords ?? []) add(keyword, 0.45, 'keyword');
  for (const lang of (project.languages ?? []).slice(0, 2)) add(lang, 0.5, 'language');
  return [...signals.values()];
}

/* ════════════════════════════════════════════════════════════════════
 * 4. 순위 매기기
 * ════════════════════════════════════════════════════════════════════ */

/** 3글자 이하라도 프레임워크 이름으로 쓸 만한 낱말 */
const SHORT_FRAMEWORK_TERMS = new Set(['vue', 'koa', 'zod', 'd3', 'gin', 'yew', 'jax', 'mcp', 'ent']);

/** 가산·감점 배율(곱셈) */
export const SCORE_BONUS = {
  languageExact: 0.2, // 프로젝트 언어와 저장소 언어 일치 ×1.20
  languageRelated: 0.1, // TypeScript↔JavaScript, Python↔Jupyter ×1.10
  recent: 0.1, // 최근 3개월 푸시(recent=true) ×1.10
  commercial: 0.15, // 상업 무료(commercialUse=true) ×1.15
  copyleftPenalty: 0.2, // 소스 공개 조건(conditionalLicense) ×0.80 (--include-copyleft면 없음)
  nonCommercialPenalty: 0.2, // 비상업 전용(nonCommercial) ×0.80 — 상업 이용 금지라 항상 감점
  archivedPenalty: 0.5, // 보관됨(--include-archived로 포함했을 때만) ×0.50
  alreadyUsedPenalty: 0.5, // 이미 package.json·requirements.txt 등에 있는 라이브러리 ×0.50
};

/** 검색어 점수와 프로젝트 신호 점수를 합치는 비율 */
export const PROJECT_BLEND = 0.65;

/** 프레임워크·의존성 신호가 하나도 없을 때 내는 저신뢰 경고 */
export const LOW_CONFIDENCE_WARNING =
  '⚠️ 의존성·프레임워크가 없는 프로젝트라 스택만으로 정확도가 낮습니다. --query로 원하는 기능을 지정해 주세요';

/** 저신뢰(키워드만 있는) 프로젝트 검색에서 후보로 남기려면 필요한 서로 다른 키워드 신호 개수 */
export const MIN_PROJECT_KEYWORD_HITS = 2;

/** 저신뢰 모드에서 한 번에 보여 주는 최대 결과 수 — 5개를 억지로 채우지 않는다 */
export const LOW_CONFIDENCE_MAX_RESULTS = 3;

function repoLanguageMatches(repoLanguage, wanted) {
  if (!repoLanguage || !wanted) return false;
  return canonicalLanguage(repoLanguage).toLowerCase() === canonicalLanguage(wanted).toLowerCase();
}

function languageAffinity(projectLanguages, repoLanguage) {
  if (!repoLanguage || !projectLanguages || projectLanguages.length === 0) return { kind: 'none' };
  const repo = String(repoLanguage).toLowerCase();
  for (const lang of projectLanguages) {
    const canonical = canonicalLanguage(lang);
    if (canonical.toLowerCase() === repo) return { kind: 'exact', project: canonical };
  }
  for (const lang of projectLanguages) {
    const related = RELATED_LANGUAGES.get(canonicalLanguage(lang));
    if (related && related.has(canonicalLanguage(repoLanguage))) {
      return { kind: 'related', project: canonicalLanguage(lang) };
    }
  }
  return { kind: 'none' };
}

function passesBaseFilters(repo, { category, lang, korean, commercialOnly, includeArchived }) {
  if (repo.archived === true && !includeArchived) return false;
  if (category && category !== 'all' && repo.category !== category) return false;
  if (lang && !repoLanguageMatches(repo.language, lang)) return false;
  if (korean && repo.koreanDocs !== true) return false;
  if (commercialOnly && repo.commercialUse !== true) return false;
  return true;
}

/** 낱말 비교용: 소문자로 만들고 글자·숫자만 남긴다('framer-motion' → 'framermotion') */
function compactName(name) {
  return String(name ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * 이미 프로젝트 의존성에 들어 있는 라이브러리인지(저장소 이름과 의존성 이름이 글자·숫자까지 같음).
 * 예: 의존성 tailwindcss ↔ 저장소 tailwindlabs/tailwindcss, 의존성 fastapi ↔ fastapi/fastapi.
 * 새로 골라 줄 오픈소스가 아니라 이미 쓰는 것이므로 감점하고 이유에 표시한다.
 */
function isAlreadyUsed(repo, project) {
  if (!project) return false;
  const repoNames = new Set([compactName(repo.name), compactName(String(repo.repo ?? '').split('/').pop())]);
  repoNames.delete('');
  for (const dep of project.dependencies ?? []) {
    const lower = String(dep).toLowerCase();
    if (lower.startsWith('@types/')) continue;
    const base = lower.includes('/') ? lower.split('/').pop() : lower;
    // 'framer-motion' → 'framer', 'motion' 처럼 마지막 조각도 같은 이름으로 본다(motiondivision/motion 저장소)
    const lastSegment = base.split(/[-_]/).pop();
    const candidates = [...new Set([compactName(lower), compactName(base), compactName(lastSegment)].filter((name) => name.length >= 4))];
    for (const name of candidates) {
      if (repoNames.has(name)) return true;
      // 'next' ↔ 'nextjs', 'three' ↔ 'threejs' 같은 JS 접미사도 같은 이름으로 본다
      if (repoNames.has(`${name}js`) || repoNames.has(`${name}py`)) return true;
    }
  }
  return false;
}

function buildReason(hit, { qTokens, project, includeCopyleft }) {
  const { repo, signalHits, affinity, alreadyUsed } = hit;
  const parts = [];

  if (qTokens.length > 0) {
    const matched = [];
    const missed = [];
    const fields = fieldsOf(repo);
    for (const token of qTokens) {
      const direct = isTinyAscii(token) ? tinyFieldsHave(fields, token) : fieldsHave(fields, token);
      if (direct) {
        matched.push(`'${token}'`);
      } else {
        const synonym = synonymsOf(token).find((candidate) =>
          isTinyAscii(candidate) ? tinyFieldsHave(fields, candidate) : fieldsHave(fields, candidate),
        );
        if (synonym) matched.push(`'${token}'→${synonym}`);
        else missed.push(`'${token}'`);
      }
    }
    if (matched.length > 0) {
      parts.push(
        missed.length > 0
          ? `검색어 일부 일치: ${matched.join('·')} (누락 ${missed.join('·')})`
          : `검색어 일치: ${matched.join('·')}`,
      );
    }
  }

  const topSignals = [...signalHits].sort((a, b) => b.contribution - a.contribution).slice(0, 3);
  if (topSignals.length > 0) {
    const described = topSignals.map((signal) => {
      const field = bestFieldLabel(repo, signal.term);
      return field ? `${signal.term}(${field})` : signal.term;
    });
    parts.push(`프로젝트 신호: ${described.join(', ')}`);
  }

  if (affinity.kind === 'exact') parts.push(`언어 일치(${repo.language})`);
  else if (affinity.kind === 'related') parts.push(`언어 유사(${affinity.project}→${repo.language})`);

  if (repo.recent === true) parts.push('최근 3개월 푸시');
  else parts.push(`최근 3개월 밖 푸시(${formatDate(repo.pushedAt)})`);

  if (repo.commercialUse === true) parts.push('상업 무료');
  else if (repo.nonCommercial === true) parts.push(`비상업 전용(${repo.license})·감점`);
  else if (repo.conditionalLicense === true) {
    parts.push(includeCopyleft ? `소스 공개 조건(${repo.license})` : `소스 공개 조건(${repo.license})·감점`);
  } else parts.push(`비상업 라이선스(${repo.license ?? '없음'})`);

  if (repo.koreanDocs === true) parts.push('한국어 문서');
  if (alreadyUsed) parts.push('이미 의존성에 있음·감점');
  if (repo.archived === true) parts.push('보관됨·감점');
  return parts.join(' · ');
}

function toResult(hit, context) {
  const repo = hit.repo;
  return {
    repo: repo.repo,
    name: repo.name ?? String(repo.repo).split('/')[1] ?? '',
    url: repo.url || `https://github.com/${repo.repo}`,
    stars: repo.stars ?? null,
    language: repo.language ?? null,
    license: repo.license ?? null,
    commercialUse: Boolean(repo.commercialUse),
    conditionalLicense: Boolean(repo.conditionalLicense),
    nonCommercial: Boolean(repo.nonCommercial),
    koreanDocs: Boolean(repo.koreanDocs),
    recent: Boolean(repo.recent),
    pushedAt: repo.pushedAt ?? null,
    summary: repo.summary,
    category: repo.category ?? null,
    score: Math.round(hit.score * 100) / 100,
    alreadyUsed: Boolean(hit.alreadyUsed),
    matchedReason: buildReason(hit, context),
  };
}

/**
 * 카탈로그 repos에서 프로젝트·검색어에 맞는 상위 N개를 고른다.
 * - 검색어: 사이트와 같은 AND(모든 토큰이 정확 일치 또는 유의어로 걸림)를 먼저 찾고,
 *   하나도 없을 때만 절반 이상 토큰이 걸리는 항목까지 넓힌다.
 * - 프로젝트 신호: 프레임워크·의존성·키워드·언어를 BM25로 더한다.
 * - 배율: 언어 일치·최근 푸시·상업 무료 가산, 소스 공개 조건·보관됨 감점.
 */
export function findRepos(repos, options = {}) {
  const {
    query = '',
    project = null,
    top = 5,
    category = null,
    lang = null,
    korean = false,
    commercialOnly = false,
    includeCopyleft = false,
    includeArchived = false,
  } = options;

  const signals = projectSignals(project);
  const qTokens = queryTokens(query);
  const limit = Math.max(1, Math.min(50, Math.floor(Number(top) || 5)));
  const pool = repos.filter((repo) => passesBaseFilters(repo, { category, lang, korean, commercialOnly, includeArchived }));
  // 프레임워크·의존성 신호가 0개면 언어·README 키워드만으로 순위가 정해져 정확도가 낮다(저신뢰).
  const hasStackSignal = signals.some((signal) => signal.kind === 'framework' || signal.kind === 'dependency');
  const lowConfidence = Boolean(project) && qTokens.length === 0 && signals.length > 0 && !hasStackSignal;
  const base = { poolSize: pool.length, candidateCount: 0, matchedCount: 0, results: [], lowConfidence };
  if (pool.length === 0) return { ...base, lowConfidence: false, mode: qTokens.length > 0 ? 'query' : 'project' };

  // 검색어도 프로젝트 신호도 없으면 스타 순으로 보여 준다(라이브러리 호출용).
  if (qTokens.length === 0 && signals.length === 0) {
    const results = [...pool]
      .sort((a, b) => (b.stars ?? -1) - (a.stars ?? -1) || String(a.name).localeCompare(String(b.name), 'ko'))
      .slice(0, limit)
      .map((repo) => toResult({ repo, score: Math.log10((repo.stars ?? 0) + 10), signalHits: [], affinity: { kind: 'none' } }, { qTokens, project, includeCopyleft }));
    return { mode: 'browse', poolSize: pool.length, candidateCount: pool.length, matchedCount: pool.length, results, lowConfidence: false };
  }

  const index = indexOf(pool);
  const queryExpanded = qTokens.length > 0 ? expandTokens(query) : [];
  // README에서 주운 키워드 신호는 유의어로 넓히지 않는다 — 'image'→'canvas', 'scraper'→'봇'처럼
  // 한 낱말이 유의어로 번져 무관한 저장소를 끌어왔다. 검색어(--query)와 프레임워크·의존성 신호만 유의어 확장을 쓴다.
  const signalExpanded = signals.map((signal) => ({
    ...signal,
    expanded: signal.kind === 'keyword' ? [{ term: normalize(signal.term), weight: 1 }] : expandTokens(signal.term),
  }));

  // 프로젝트 신호는 (신호 가중치 × 확장 가중치)의 최댓값으로 낱말마다 한 번만 센다.
  // flutter_riverpod·flutter_map 처럼 flutter_* 의존성이 여럿이면 'flutter' 유의어가 여러 번 더해져
  // 엉뚱한 모바일 도구가 치솟는 것을 막는다.
  const combined = new Map();
  for (const signal of signalExpanded) {
    for (const item of signal.expanded) {
      const weight = signal.weight * item.weight;
      const prev = combined.get(item.term);
      if (!prev || weight > prev.weight) combined.set(item.term, { weight, signal: signal.term, kind: signal.kind });
    }
  }

  const terms = new Set();
  for (const item of queryExpanded) terms.add(item.term);
  for (const term of combined.keys()) terms.add(term);
  const matrix = buildTermMatrix(pool, index, terms);

  // 1) 검색어 토큰 일치 수로 후보 추리기
  const matchCounts = new Int32Array(pool.length);
  if (qTokens.length > 0) {
    for (let i = 0; i < pool.length; i += 1) {
      let count = 0;
      for (const token of qTokens) if (tokenHitsRepo(pool[i], token)) count += 1;
      matchCounts[i] = count;
    }
  }

  let mode = 'project';
  let candidateIndexes = [];
  if (qTokens.length > 0) {
    const all = [];
    const partial = [];
    const needPartial = Math.max(1, Math.ceil(qTokens.length / 2));
    for (let i = 0; i < pool.length; i += 1) {
      if (matchCounts[i] === qTokens.length) all.push(i);
      else if (matchCounts[i] >= needPartial) partial.push(i);
    }
    if (all.length > 0) {
      candidateIndexes = all;
      mode = 'query';
    } else {
      candidateIndexes = partial;
      mode = 'query-partial';
    }
  } else {
    candidateIndexes = Array.from({ length: pool.length }, (_, i) => i);
    mode = 'project';
  }

  // 2) 점수 계산
  const scored = [];
  const blend = qTokens.length > 0 ? PROJECT_BLEND : 1;
  for (const i of candidateIndexes) {
    const repo = pool[i];
    let queryScore = 0;
    for (const item of queryExpanded) queryScore += item.weight * matrix.get(item.term)[i];

    let projectRaw = 0;
    for (const [term, info] of combined) projectRaw += info.weight * matrix.get(term)[i];

    if (qTokens.length === 0 && projectRaw <= 0) continue;
    if (qTokens.length > 0 && queryScore <= 0 && projectRaw <= 0) continue;

    // 이유 표시용: 어떤 프로젝트 신호가 얼마나 기여했는지(상위 결과에만 쓰므로 가벼운 합산)
    const signalHits = [];
    for (const signal of signalExpanded) {
      let contribution = 0;
      for (const item of signal.expanded) contribution += item.weight * matrix.get(item.term)[i];
      contribution *= signal.weight;
      if (contribution > 0) signalHits.push({ term: signal.term, kind: signal.kind, contribution });
    }

    // 저신뢰 모드: 키워드 하나가 우연히 스친 저장소(image→canvas, scraper→'봇')가 1위로 올라오지 못하게
    // 서로 다른 키워드 신호를 MIN_PROJECT_KEYWORD_HITS개 이상 맞힌 항목만 남긴다.
    if (lowConfidence) {
      const keywordHits = signalHits.filter((hit) => hit.kind === 'keyword').length;
      if (keywordHits < MIN_PROJECT_KEYWORD_HITS) continue;
    }

    const raw = queryScore + blend * projectRaw;
    const affinity = languageAffinity(project?.languages ?? [], repo.language);
    const alreadyUsed = isAlreadyUsed(repo, project);
    let factor = 1;
    if (affinity.kind === 'exact') factor *= 1 + SCORE_BONUS.languageExact;
    else if (affinity.kind === 'related') factor *= 1 + SCORE_BONUS.languageRelated;
    if (repo.recent === true) factor *= 1 + SCORE_BONUS.recent;
    if (repo.commercialUse === true) factor *= 1 + SCORE_BONUS.commercial;
    else if (repo.nonCommercial === true) factor *= 1 - SCORE_BONUS.nonCommercialPenalty;
    else if (repo.conditionalLicense === true && !includeCopyleft) factor *= 1 - SCORE_BONUS.copyleftPenalty;
    if (repo.archived === true) factor *= 1 - SCORE_BONUS.archivedPenalty;
    if (alreadyUsed) factor *= 1 - SCORE_BONUS.alreadyUsedPenalty;

    const score = raw * factor;
    if (!(score > 0)) continue;
    scored.push({ repo, score, signalHits, affinity, alreadyUsed });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      (b.repo.stars ?? -1) - (a.repo.stars ?? -1) ||
      String(a.repo.name).localeCompare(String(b.repo.name), 'ko'),
  );

  const context = { qTokens, project, includeCopyleft };
  const shownLimit = lowConfidence ? Math.min(limit, LOW_CONFIDENCE_MAX_RESULTS) : limit;
  return {
    mode,
    poolSize: pool.length,
    candidateCount: candidateIndexes.length,
    matchedCount: scored.length,
    results: scored.slice(0, shownLimit).map((hit) => toResult(hit, context)),
    lowConfidence,
  };
}

/* ════════════════════════════════════════════════════════════════════
 * 5. 출력
 * ════════════════════════════════════════════════════════════════════ */

export function formatStars(stars) {
  if (stars === null || stars === undefined || Number.isNaN(Number(stars))) return '—';
  const value = Number(stars);
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(value);
}

export function formatDate(iso) {
  const time = Date.parse(iso ?? '');
  if (Number.isNaN(time)) return '정보 없음';
  const d = new Date(time);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function formatDateTime(iso) {
  const time = Date.parse(iso ?? '');
  if (Number.isNaN(time)) return '시각 정보 없음';
  const d = new Date(time);
  return `${formatDate(iso)} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`;
}

function publicProject(project) {
  return {
    dir: project.dir,
    languages: project.languages,
    frameworks: project.frameworks,
    dependencies: project.dependencies,
    keywords: project.keywords,
    description: project.description,
    files: project.files,
  };
}

/** 사람이 읽는 요약 출력(한국어) */
export function formatText(payload) {
  const lines = [];
  lines.push('🧰 K-OSS Finder — 내 프로젝트에 맞는 오픈소스');
  lines.push('');
  if (payload.project) {
    const p = payload.project;
    lines.push(`📦 프로젝트: ${p.dir}${p.files?.length ? ` (${p.files.join(', ')})` : ''}`);
    lines.push(`   언어: ${p.languages.join(', ') || '감지 못 함'}${p.frameworks.length ? ` · 프레임워크·라이브러리: ${p.frameworks.join(', ')}` : ''}`);
    if (p.dependencies.length > 0) {
      const shown = p.dependencies.slice(0, 12).join(', ');
      const rest = p.dependencies.length > 12 ? ` 외 ${p.dependencies.length - 12}개` : '';
      lines.push(`   의존성: ${shown}${rest}`);
    }
    if (p.keywords.length > 0) lines.push(`   키워드: ${p.keywords.join(', ')}`);
    if (p.description) lines.push(`   설명: ${p.description}`);
    lines.push('');
  }
  lines.push(`🔎 검색어: ${payload.query ? `"${payload.query}"` : '(없음 — 프로젝트 스택만으로 찾음)'}`);

  const f = payload.filters;
  const filterParts = [];
  if (f.category) filterParts.push(`카테고리 ${f.category}`);
  if (f.lang) filterParts.push(`언어 ${f.lang}`);
  if (f.korean) filterParts.push('한국어 문서만');
  if (f.commercialOnly) filterParts.push('상업 무료만');
  else if (f.includeCopyleft) filterParts.push('소스 공개 조건 감점 없음');
  else filterParts.push('상업 무료 우선');
  filterParts.push(f.includeArchived ? '보관됨 포함(감점)' : '보관됨 제외');
  filterParts.push(`상위 ${f.top}개`);
  lines.push(`⚙️ 조건: ${filterParts.join(' · ')}`);

  const c = payload.catalog;
  const sourceLabel = { live: '라이브', cache: '캐시', 'cache-stale': '오래된 캐시', file: '로컬 파일' }[c.source] ?? c.source;
  lines.push(`📚 카탈로그: ${Number(c.count).toLocaleString('en-US')}개 · ${c.generatedAt ? `${formatDateTime(c.generatedAt)} 동기화` : '동기화 시각 없음'} · ${sourceLabel}`);
  const modeNote =
    payload.mode === 'query-partial'
      ? ' · 검색어 일부 일치까지 확대'
      : payload.mode === 'project'
        ? ' · 프로젝트 스택 신호로 찾음'
        : payload.mode === 'browse'
          ? ' · 스타 순'
          : '';
  lines.push(`   조건 통과 ${payload.poolSize}개 · 후보 ${payload.candidateCount}개 중 ${payload.results.length}개 표시${modeNote}`);
  if (payload.lowConfidence) {
    lines.push(LOW_CONFIDENCE_WARNING);
    lines.push(
      `   프레임워크·의존성 신호가 없어 프로젝트 키워드 ${MIN_PROJECT_KEYWORD_HITS}개 이상 일치하는 항목만 최대 ${LOW_CONFIDENCE_MAX_RESULTS}개까지 참고 후보로 표시합니다.`,
    );
  }
  lines.push('');

  if (payload.results.length === 0) {
    lines.push('결과가 없습니다.');
    if (payload.poolSize === 0) {
      lines.push('현재 필터 조건에 맞는 저장소가 카탈로그에 없습니다 — --korean·--category·--lang 필터를 빼 보세요.');
    } else if (payload.lowConfidence) {
      lines.push(`카탈로그에 프로젝트 키워드 ${MIN_PROJECT_KEYWORD_HITS}개 이상 일치하는 저장소가 없습니다 — 영문 키워드나 상위 개념으로 --query를 바꿔 보세요.`);
    } else {
      lines.push('카탈로그에 해당 어휘로 일치하는 저장소가 없습니다 — 영문 키워드나 상위 개념으로 --query를 바꿔 보세요.');
    }
    const suggestions = (payload.project?.keywords ?? []).slice(0, 3);
    if (suggestions.length > 0) {
      lines.push(`프로젝트 스택 참고 제안: ${suggestions.map((word) => `--query "${word}"`).join(' · ')}`);
    }
    lines.push('필터 완화: --korean·--category·--lang 빼기 · --include-copyleft · --include-archived · 더 짧은 --query');
    return `${lines.join('\n')}\n`;
  }

  payload.results.forEach((r, index) => {
    const licenseLabel = r.commercialUse
      ? `${r.license ?? '라이선스 미상'} · 상업 무료`
      : r.nonCommercial
        ? `${r.license ?? '라이선스 미상'} · 비상업 전용`
        : r.conditionalLicense
          ? `${r.license ?? '라이선스 미상'} · 소스 공개 조건`
          : `${r.license ?? '라이선스 미상'} · 비상업`;
    lines.push(`${index + 1}. ${r.repo} — ★ ${formatStars(r.stars)} · ${r.language ?? '언어 미상'} · ${licenseLabel}${r.koreanDocs ? ' · 한국어 문서' : ''}`);
    lines.push(`   요약: ${r.summary}`);
    lines.push(`   왜: ${r.matchedReason}`);
    lines.push(`   최근 푸시: ${formatDate(r.pushedAt)} (recent=${r.recent}) · commercialUse=${r.commercialUse} · conditionalLicense=${r.conditionalLicense} · nonCommercial=${r.nonCommercial}`);
    lines.push(`   ${r.url}`);
    if (index < payload.results.length - 1) lines.push('');
  });
  return `${lines.join('\n')}\n`;
}

/* ════════════════════════════════════════════════════════════════════
 * 6. CLI
 * ════════════════════════════════════════════════════════════════════ */

export const USAGE = `k-oss-finder — 내 프로젝트에 맞는 오픈소스를 K-OSS Directory(1,692개)에서 찾아 줍니다.

사용법:
  node find.mjs --project <폴더> [--query "<요구>"] [옵션]
  node find.mjs --query "<검색어>" [옵션]

옵션:
  --project <dir>        프로젝트 폴더 분석 (package.json, pyproject.toml, requirements.txt, Cargo.toml, go.mod, pubspec.yaml, README.md)
  --query <text>         사용자 요구·검색어 (위치 인자로도 가능)
  --top <n>              결과 수 (기본 5, 1~50)
  --category <name>      frontend | ai | backend | tool | learn
  --lang <lang>          저장소 주요 언어 필터 (예: Python, TypeScript, Go)
  --korean               한국어 문서가 있는 저장소만
  --commercial-only      상업 무료(commercialUse=true) 저장소만 (소스 공개 조건·비상업 전용 제외)
  --include-copyleft     소스 공개 조건(AGPL·GPL 등) 저장소를 감점 없이 동등하게 후보로
  --include-archived     보관(archived)된 저장소도 포함 (기본 제외, 포함 시 감점)
  --refresh              라이브 카탈로그를 강제로 새로 받음 (기본 6시간 캐시)
  --catalog <path>       로컬 catalog.json 사용 (오프라인)
  --json                 결과를 JSON으로 출력
  -h, --help             이 도움말
`;

const FLAG_OPTIONS = new Set(['korean', 'commercial-only', 'include-copyleft', 'include-archived', 'refresh', 'json', 'help']);
const VALUE_OPTIONS = new Set(['project', 'query', 'top', 'category', 'lang', 'catalog']);

export function parseArgs(argv = []) {
  const options = {
    help: false,
    project: null,
    query: '',
    top: 5,
    category: null,
    lang: null,
    korean: false,
    commercialOnly: false,
    includeCopyleft: false,
    includeArchived: false,
    refresh: false,
    catalogPath: null,
    json: false,
    errors: [],
  };
  const positional = [];
  const queryParts = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = String(argv[i]);
    if (arg === '-h' || arg === '-help') {
      options.help = true;
      continue;
    }
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const eq = arg.indexOf('=');
    const name = eq === -1 ? arg.slice(2) : arg.slice(2, eq);
    let value = eq === -1 ? undefined : arg.slice(eq + 1);
    if (FLAG_OPTIONS.has(name)) {
      if (value !== undefined) options.errors.push(`--${name} 옵션은 값을 받지 않습니다`);
      if (name === 'help') options.help = true;
      else if (name === 'korean') options.korean = true;
      else if (name === 'commercial-only') options.commercialOnly = true;
      else if (name === 'include-copyleft') options.includeCopyleft = true;
      else if (name === 'include-archived') options.includeArchived = true;
      else if (name === 'refresh') options.refresh = true;
      else if (name === 'json') options.json = true;
      continue;
    }
    if (!VALUE_OPTIONS.has(name)) {
      options.errors.push(`알 수 없는 옵션: --${name}`);
      continue;
    }
    if (value === undefined) {
      const next = argv[i + 1];
      if (next === undefined || String(next).startsWith('--')) {
        options.errors.push(`--${name} 값이 필요합니다`);
        continue;
      }
      value = String(next);
      i += 1;
    }
    if (name === 'project') options.project = value;
    else if (name === 'query') queryParts.push(value);
    else if (name === 'lang') options.lang = value;
    else if (name === 'catalog') options.catalogPath = value;
    else if (name === 'category') {
      const category = value.toLowerCase();
      if (category !== 'all' && !CATEGORY_KEYS.includes(category)) {
        options.errors.push(`--category는 ${CATEGORY_KEYS.join(' | ')} 중 하나여야 합니다 (받은 값: ${value})`);
      } else options.category = category === 'all' ? null : category;
    } else if (name === 'top') {
      const top = Number(value);
      if (!Number.isInteger(top) || top < 1 || top > 50) options.errors.push(`--top은 1~50 사이 정수여야 합니다 (받은 값: ${value})`);
      else options.top = top;
    }
  }
  const query = [...queryParts, ...positional].join(' ').trim();
  options.query = query;
  return options;
}

/**
 * CLI 실행. 프로세스를 종료하지 않고 종료 코드(0 성공, 1 런타임 오류, 2 사용법 오류)를 돌려준다.
 */
export async function run(argv = [], { stdout = process.stdout, stderr = process.stderr, cwd = process.cwd(), fetchImpl = globalThis.fetch } = {}) {
  const options = parseArgs(argv);
  if (options.help) {
    stdout.write(USAGE);
    return 0;
  }
  if (options.errors.length > 0) {
    for (const error of options.errors) stderr.write(`오류: ${error}\n`);
    stderr.write('사용법: node find.mjs --help\n');
    return 2;
  }

  let project = null;
  if (options.project) {
    try {
      project = analyzeProject(path.resolve(cwd, options.project));
    } catch (error) {
      stderr.write(`오류: ${error.message}\n`);
      return 2;
    }
  }
  const signals = projectSignals(project);
  if (!options.query && signals.length === 0) {
    if (project) {
      stderr.write(
        `오류: ${project.dir}에서 프로젝트 스택 신호를 찾지 못했습니다 (package.json·pyproject.toml·requirements.txt·Cargo.toml·go.mod·pubspec.yaml·README.md 없음 또는 내용 없음).\n` +
          `--query "<요구>"로 검색어를 함께 주세요.\n`,
      );
    } else {
      stderr.write('오류: --query "<요구/검색어>" 또는 --project <폴더> 중 하나는 필요합니다.\n사용법: node find.mjs --help\n');
    }
    return 2;
  }

  let loaded;
  try {
    loaded = await loadCatalog({
      catalogPath: options.catalogPath ? path.resolve(cwd, options.catalogPath) : null,
      refresh: options.refresh,
      fetchImpl,
    });
  } catch (error) {
    stderr.write(`오류: ${error.message}\n`);
    return 1;
  }
  for (const warning of loaded.warnings) stderr.write(`주의: ${warning}\n`);

  const found = findRepos(loaded.catalog.repos, {
    query: options.query,
    project,
    top: options.top,
    category: options.category,
    lang: options.lang,
    korean: options.korean,
    commercialOnly: options.commercialOnly,
    includeCopyleft: options.includeCopyleft,
    includeArchived: options.includeArchived,
  });

  const payload = {
    mode: found.mode,
    project: project ? publicProject(project) : null,
    query: options.query || null,
    filters: {
      top: options.top,
      category: options.category,
      lang: options.lang,
      korean: options.korean,
      commercialOnly: options.commercialOnly,
      includeCopyleft: options.includeCopyleft,
      includeArchived: options.includeArchived,
    },
    catalog: {
      source: loaded.source,
      url: loaded.url,
      fetchedAt: loaded.fetchedAt ?? null,
      generatedAt: loaded.catalog.generatedAt ?? null,
      recentSince: loaded.catalog.recentSince ?? null,
      count: loaded.catalog.repos.length,
    },
    poolSize: found.poolSize,
    candidateCount: found.candidateCount,
    matchedCount: found.matchedCount,
    lowConfidence: Boolean(found.lowConfidence),
    warnings: loaded.warnings,
    results: found.results,
  };

  if (options.json) stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  else stdout.write(formatText(payload));
  return 0;
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMainModule()) {
  run(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      process.stderr.write(`예상치 못한 오류: ${error?.stack ?? error}\n`);
      process.exitCode = 1;
    });
}
