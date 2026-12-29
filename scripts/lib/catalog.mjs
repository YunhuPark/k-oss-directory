import { safeHttpUrl } from '../../public/lib/links.mjs';

/**
 * 순수 함수 모음: GitHub API 응답 + 큐레이션 정보 → catalog.json 항목.
 * 네트워크·파일 접근은 여기에 없다(sync_repos.mjs / seed_from_gh.mjs 담당).
 */

/** 카테고리 키 → 화면에 보이는 이름 */
export const CATEGORIES = {
  frontend: '프론트엔드',
  ai: 'AI·데이터',
  backend: '백엔드·인프라',
  tool: '개발 도구',
  learn: '학습·자료',
};

/**
 * 상업 사용이 가능하다고 판단한 라이선스(SPDX 표준 + LICENSE 원문 확인 비표준).
 * OFL-1.1은 글꼴을 앱·웹에 임베드해 배포해도 되는 라이선스라 폰트 저장소에 한해 허용한다
 * (OFL은 폰트 자체를 유료로 재판매하는 것만 막는다).
 * CC-BY-4.0은 상업 사용까지 허용하지만 저작자·출처 표시(저작자 이름·라이선스 링크) 조건이
 * 붙으므로, 이 라이선스를 쓰는 저장소는 요약에 출처 표시 조건을 적는다. 같은 CC라도
 * ShareAlike(CC-BY-SA)처럼 이어 쓰는 작업물에 같은 조건을 요구하는 라이선스는 넣지 않는다.
 *
 * 아래는 GitHub API가 라이선스를 읽지 못해(licenseSource: curated) 원문을 사람이 확인한
 * 조건부·자체·모델 라이선스다. 상업 사용 자체는 가능하지만 규모·용도·브랜딩 조건이 붙으므로,
 * 해당 저장소 요약 끝에 ※ 주의 문구로 제한을 적는다.
 * - 'MIT + Commons Clause 1.0': 상업 앱 사용 가능, 부품 자체 판매·재배포만 금지.
 * - 'GreenSock Standard "No Charge" License': 일반 상업 사용 무료, 경쟁 시각 빌더 제작 등 제한.
 * - 'Sustainable Use License 1.0': 내부 업무·비상업만 허용(타인 배포는 무료 비상업만). n8n·oh-my-openagent.
 * - 'MIT + Polyform Shield 1.0.0': 코어 MIT, autogpt_platform/ 폴더만 경쟁 금지(Polyform Shield).
 * - 'Modified Apache-2.0 (Dify)': 상업 사용 가능, 멀티테넌트 SaaS 운영·프론트엔드 로고 제거 제한.
 * - 'Open WebUI License': BSD-3식, 'Open WebUI' 브랜딩 유지 의무(사용자 50명 이하 예외).
 * - 'MinerU Open Source License': Apache-2.0 + MAU 1억/월매출 $20M 초과 시 별도 계약, 온라인 서비스 출처 표시.
 * - 'Remotion License': 개인·3인 이하 기업 상업 무료, 그 이상 Company License 필요.
 * - 'Elastic License 2.0': 호스팅 서비스 제공·라이선스 키 우회 금지.
 * - 'Modified Apache-2.0 (Hypit)': 자사 내부 사용만 무료, 멀티테넌트·상업 재판매 제한.
 * - 'Mixed License (MIT + CC-BY-NC 4.0 + CC-BY 4.0)': 코드 MIT, 문서·프롬프트 CC-BY-NC 4.0, 이미지 CC-BY 4.0.
 * - 'Modified Apache-1.1 (Impacket)': 수정 Apache 1.1, 상업 사용 가능·재배포 시 고지·이름 사용 제한.
 * - 'OpenRoots Agent License 2.3': 연매출 $20M 이하·개인 무료, 초과 시 로열티·AI 학습은 별도 라이선스.
 * - 'Transitions.dev License': 개인·상업 무제한, 경쟁 전환 라이브러리 재배포만 금지(도구 부분 MIT).
 * - 'FSL-1.1-ALv2': 경쟁 제품 금지, 2년 뒤 Apache-2.0 전환.
 * - 'WTFPL': 사실상 제한 없는 퍼미시브.
 * - 'PostgreSQL License': 퍼미시브, 상업 사용 무료·저작권 고지 유지.
 * README에만 라이선스를 표기한 저장소(루트 LICENSE 파일 없음)의 표기 그대로의 값:
 * - 'BSD': 버전을 적지 않고 BSD로만 표기 — BSD 2·3-Clause 계열 모두 상업 무료.
 * - 'Public Domain': README 배지의 퍼블릭 도메인 표기 — 사실상 제한 없음.
 * - 'MIT + CC-BY-3.0': 코드 MIT, 내용 CC-BY-3.0(출처 표시 조건).
 * 모델 라이선스(가중치·모델 사용 조건):
 * - 'OpenMDW-1.1': 상업 포함 허용, 재배포 시 라이선스·고지 유지.
 * - 'SAM License'·'DINOv3 License': 상업 사용 가능, 군사·제재 대상 사용 금지·동일 조건 재배포.
 * - 'Modified MIT License (Kimi K2)'·'(Kimi K2.5)': MAU 1억/월매출 $20M 초과 상업 서비스에 모델명 표시.
 * - 'Kimi K3 License': 위 표시 조건 + 연매출 $20M 초과 모델 서비스 사업자는 별도 계약.
 * - 'Llama Community License': 상업 사용 가능, 월 MAU 7억 초과 시 별도 허가·"Built with Llama" 표시.
 * - 'Stability AI Community License': 연매출 $1M 미만 상업 무료, 초과 시 별도 계약·"Powered by Stability AI" 표시.
 */
export const COMMERCIAL_LICENSES = new Set([
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'MPL-2.0',
  'CC0-1.0',
  'CC-BY-4.0',
  'Unlicense',
  '0BSD',
  'OFL-1.1',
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
]);

/** "최근"의 기준: 3개월 */
export const RECENT_MONTHS = 3;

/** 한국어 README로 인정하는 최소 한글 글자 수 */
export const KOREAN_README_MIN_HANGUL = 100;

const KOREAN_README_FILE = /^readme[-_.]?(ko|kr)([-_.][a-z]{2,4})?\.md$/i;

export function isCommercialLicense(spdx) {
  if (!spdx || typeof spdx !== 'string') return false;
  return COMMERCIAL_LICENSES.has(spdx);
}

/**
 * 상업 사용 자체는 되지만, 수정본을 배포하거나 네트워크 서비스로 제공하면
 * 소스 공개 의무가 붙는 카피레프트 라이선스. 상업 무료(조건 거의 없음)와
 * 섞어 보이지 않게 카드에 '소스 공개 조건'으로 따로 표시한다.
 * - AGPL·GPL·LGPL: 수정본 배포·네트워크 제공 시 같은 라이선스로 소스 공개.
 * - CC-BY-SA-4.0: 출처 표시 + 동일 조건(ShareAlike) 변경허락 의무.
 * - 2026-12-25 별표 누락 감사 C3에서 LICENSE 원문으로 확인한 혼합 카피레프트:
 *   `AGPL-3.0 + MIT`(Cap·HeadlessX 일부 MIT·MPL), `GPL-3.0 + MIT`(serena SolidLSP),
 *   `BSD + GPL-3.0 + CC-BY-SA-4.0`(sensepost/mana), `GPL-2.0 / LGPL-2.1 / MPL-1.1`(tld 셋 중 선택).
 */
export const CONDITIONAL_LICENSES = new Set([
  'AGPL-3.0',
  'GPL-2.0',
  'GPL-3.0',
  'LGPL-2.1',
  'LGPL-3.0',
  'CC-BY-SA-4.0',
  'AGPL-3.0 + MIT',
  'AGPL-3.0 + MPL-2.0',
  'GPL-3.0 + MIT',
  'BSD + GPL-3.0 + CC-BY-SA-4.0',
  'GPL-2.0 / LGPL-2.1 / MPL-1.1',
]);

// 카피레프트 계열은 버전 표기가 조금씩 달라도(AGPL-3.0-only, GPL-3.0-or-later 등) 조건부로 본다.
const COPYLEFT_PART = /^(A?GPL|LGPL|CC-BY-SA)(-|$)/;

export function isConditionalLicense(spdx) {
  if (!spdx || typeof spdx !== 'string') return false;
  if (CONDITIONAL_LICENSES.has(spdx)) return true;
  // '+', '/', ',' 또는 AND·OR로 이은 혼합 표기도 한쪽에 카피레프트가 있으면 조건부로 본다.
  return spdx
    .split(/\s*(?:\+|\/|,|\bAND\b|\bOR\b)\s*/i)
    .some((part) => COPYLEFT_PART.test(part.trim()));
}

/**
 * 비영리·연구 전용(상업 사용 금지) 라이선스. 2026-12-28 사용자 승인으로 수록하되
 * 상업 무료(commercialUse)로도, 소스 공개 조건(conditionalLicense)으로도 분류하지 않는다.
 * 화면에는 `{license} · 비상업 전용` 배지로 따로 표시하고, 요약 끝에 '※ 비상업 전용' 주의 문구를 적는다.
 * - CC-BY-NC-4.0·CC-BY-NC-SA-3.0·CC-BY-NC-3.0: 출처 표시·비상업 조건, 상업 이용 금지.
 * - NPOSL-3.0: 비영리 오픈소스 라이선스(비영리 목적만 허용).
 * - Qwen Research License: 연구·평가 목적만 무료, 상업 사용은 별도 라이선스.
 * - MiniMax Non-Commercial: 비상업 무료, 상업 사용은 사전 서면 허락.
 * - DrissionPage Non-Commercial: 개인·비영리 학습 목적만 허용.
 * - Custom NC License: 비상업 목적만 허용.
 */
export const NON_COMMERCIAL_LICENSES = new Set([
  'CC-BY-NC-4.0',
  'CC-BY-NC-SA-3.0',
  'CC-BY-NC-3.0',
  'NPOSL-3.0',
  'Qwen Research License',
  'MiniMax Non-Commercial',
  'DrissionPage Non-Commercial',
  'Custom NC License',
]);

export function isNonCommercialLicense(spdx) {
  if (!spdx || typeof spdx !== 'string') return false;
  return NON_COMMERCIAL_LICENSES.has(spdx);
}

export function countHangul(text) {
  if (!text) return 0;
  const matches = String(text).match(/[\uAC00-\uD7A3]/g);
  return matches ? matches.length : 0;
}

export function hasKoreanReadmeFile(rootNames = []) {
  return rootNames.some((name) => KOREAN_README_FILE.test(name));
}

/**
 * 한국어 문서 지원 판정.
 * 1) 큐레이션 값이 있으면 그것을 쓴다(source: curated)
 * 2) 없으면 README 한글 비중 또는 README.ko.md 계열 파일 존재로 판정(source: readme)
 */
export function detectKoreanDocs({ curated, readmeText, rootNames = [] }) {
  if (typeof curated === 'boolean') {
    return { value: curated, source: 'curated' };
  }
  if (hasKoreanReadmeFile(rootNames)) {
    return { value: true, source: 'readme' };
  }
  if (countHangul(readmeText) >= KOREAN_README_MIN_HANGUL) {
    return { value: true, source: 'readme' };
  }
  return { value: false, source: 'readme' };
}

/** Docker 판정: 큐레이션 값 → 루트 Dockerfile → topics */
export function detectDocker({ curated, rootNames = [], topics = [] }) {
  if (typeof curated === 'boolean') {
    return { value: curated, source: 'curated' };
  }
  if (rootNames.includes('Dockerfile')) {
    return { value: true, source: 'detected' };
  }
  if (topics.some((topic) => String(topic).toLowerCase() === 'docker')) {
    return { value: true, source: 'detected' };
  }
  return { value: false, source: 'none' };
}

export function monthsAgo(now, months) {
  const d = new Date(now.getTime());
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - months);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d;
}

export function isRecent(pushedAt, now, months = RECENT_MONTHS) {
  const pushed = Date.parse(pushedAt);
  if (Number.isNaN(pushed)) return false;
  return pushed >= monthsAgo(now, months).getTime();
}

function ownerOf(fullName = '') {
  const [owner = '', name = ''] = String(fullName).split('/');
  return { owner, name };
}

/**
 * 태그·토픽 정리: 빈 값과 앞뒤가 하이픈으로 잘린 값은 버린다.
 * ayghri/i-have-adhd의 원본 GitHub 토픽 'claude-'처럼 토픽을 잘라 붙인 값이 카탈로그
 * 태그·토픽으로 들어와 검색에 찌꺼기로 남지 않게 한다. 'claude-code-plugin'·'c++'처럼
 * 안쪽에 하이픈·기호가 있는 정상 값은 그대로 둔다.
 */
export function sanitizeTags(values) {
  if (!Array.isArray(values)) return [];
  return values
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter((value) => value.length > 0 && !value.startsWith('-') && !value.endsWith('-'));
}

/** 조회에 실패한 저장소: 큐레이션 정보만으로 최소 항목을 만든다(사이트에서 사라지지 않게). */
export function buildStaleEntry(curated, now) {
  const { owner, name } = ownerOf(curated.repo);
  return {
    repo: curated.repo,
    name,
    owner,
    vendor: curated.vendor,
    category: curated.category,
    summary: curated.summary,
    tags: sanitizeTags(curated.tags ?? []),
    description: '',
    stars: null,
    forks: null,
    openIssues: null,
    language: null,
    license: curated.license ?? null,
    licenseName: null,
    licenseSource: curated.license ? 'curated' : 'none',
    commercialUse: isCommercialLicense(curated.license),
    conditionalLicense: isConditionalLicense(curated.license),
    ...(isNonCommercialLicense(curated.license) ? { nonCommercial: true } : {}),
    homepage: safeHttpUrl(curated.homepage),
    pushedAt: null,
    updatedAt: null,
    createdAt: null,
    archived: false,
    defaultBranch: null,
    topics: [],
    koreanDocs: curated.koreanDocs === true,
    koreanDocsSource: curated.koreanDocs === true ? 'curated' : 'none',
    docker: curated.docker === true,
    dockerSource: curated.docker === true ? 'curated' : 'none',
    url: `https://github.com/${curated.repo}`,
    recent: false,
    stale: true,
  };
}

/** 정상 항목 하나 만들기 */
export function buildEntry({ curated, repo, readmeText, rootNames, now, previous = null }) {
  const { owner, name } = ownerOf(curated.repo);
  // GraphQL 일괄 조회는 토픽을 가져오지 않는다(노드 수 절약). 이전 값이 있으면 재사용한다.
  // 원본 GitHub 토픽에 섞인 잘린 값('claude-' 등)은 어느 경로로 들어오든 거른다.
  const topics = sanitizeTags(Array.isArray(repo.topics) ? repo.topics : (previous?.topics ?? []));
  // 이전 카탈로그가 있으면 한국어 문서·Docker 판정을 재사용한다. README와 루트 목록을
  // 저장소마다 다시 받으면 Actions 토큰 한도(시간당 1,000회)를 넘기기 때문이다.
  // 큐레이션 수동 값이 있으면 그쪽이 우선하고, 신규 저장소는 readmeText로 새로 판정한다.
  const korean =
    typeof curated.koreanDocs !== 'boolean' && previous && readmeText === undefined
      ? { value: Boolean(previous.koreanDocs), source: previous.koreanDocsSource ?? 'readme' }
      : detectKoreanDocs({ curated: curated.koreanDocs, readmeText, rootNames });
  const docker =
    typeof curated.docker !== 'boolean' && previous && rootNames === undefined
      ? { value: Boolean(previous.docker), source: previous.dockerSource ?? 'none' }
      : detectDocker({ curated: curated.docker, rootNames, topics });
  // GitHub이 라이선스를 잘못 읽는 저장소(예: OFL 전문에 저작권 고지가 여러 개 붙은 폰트)는
  // 사람이 LICENSE 원문을 확인한 값(curated.license)을 쓴다. 그 사실을 licenseSource에 남긴다.
  const apiLicense = repo.license?.spdx_id ?? null;
  // LICENSE에 부가 고지가 붙으면 GitHub이 NOASSERTION으로 읽기도 한다(예: hermes-agent).
  // 그때마다 상업 무료 판정이 뒤집히지 않게, 이전에 확인된 라이선스가 있으면 유지한다.
  const license =
    curated.license ??
    (apiLicense && apiLicense !== 'NOASSERTION' ? apiLicense : previous?.license ?? apiLicense);

  return {
    repo: curated.repo,
    name: repo.name ?? name,
    owner: repo.owner?.login ?? owner,
    vendor: curated.vendor,
    category: curated.category,
    summary: curated.summary,
    tags: sanitizeTags(curated.tags ?? []),
    description: repo.description ?? '',
    stars: Number.isFinite(repo.stargazers_count) ? repo.stargazers_count : null,
    forks: Number.isFinite(repo.forks_count) ? repo.forks_count : null,
    openIssues: Number.isFinite(repo.open_issues_count) ? repo.open_issues_count : null,
    language: repo.language ?? null,
    license,
    licenseName: curated.license
      ? curated.licenseName ?? null
      : license !== apiLicense
        ? previous?.licenseName ?? null
        : repo.license?.name ?? null,
    licenseSource: curated.license
      ? 'curated'
      : license !== apiLicense
        ? previous?.licenseSource ?? 'github'
        : apiLicense
          ? 'github'
          : 'none',
    commercialUse: isCommercialLicense(license),
    // 비상업 전용(nonCommercial)은 소스 공개 조건(conditionalLicense)과 섞지 않는다.
    conditionalLicense: isConditionalLicense(license),
    // 비영리·연구 전용 라이선스만 표시한다(상업 무료·소스 공개 조건 판정과 섞이지 않게 별도 표시).
    ...(isNonCommercialLicense(license) ? { nonCommercial: true } : {}),
    // 한국어 프로젝트 페이지처럼 사람이 확인한 공식 사이트가 있으면 GitHub 홈페이지보다 우선한다.
    homepage: safeHttpUrl(curated.homepage) ?? safeHttpUrl(repo.homepage),
    pushedAt: repo.pushed_at ?? null,
    updatedAt: repo.updated_at ?? null,
    createdAt: repo.created_at ?? null,
    archived: Boolean(repo.archived),
    defaultBranch: repo.default_branch ?? null,
    topics,
    koreanDocs: korean.value,
    koreanDocsSource: korean.source,
    docker: docker.value,
    dockerSource: docker.source,
    // 사람이 MCP·스킬 자동 판별을 뒤집어야 할 때만 값이 붙는다(없으면 사이트가 태그·토픽·소개로 판별).
    ...(typeof curated.mcpSkill === 'boolean' ? { mcpSkill: curated.mcpSkill } : {}),
    url: `https://github.com/${curated.repo}`,
    recent: isRecent(repo.pushed_at, now),
    stale: false,
  };
}

/**
 * 전체 카탈로그 생성.
 * client: { getRepo(fullName), getReadme(fullName), getRootNames(fullName) }
 * 한 저장소가 실패해도 나머지를 만들고, 이전 카탈로그 값이 있으면 그 값을 유지한다.
 * concurrency: 동시에 조회할 저장소 수(기본 4). 결과 순서는 입력 순서와 같다.
 */
export async function buildCatalog({ curatedList, client, now = new Date(), previousRepos = [], concurrency = 4 }) {
  const previous = new Map(previousRepos.map((entry) => [entry.repo, entry]));
  const entries = new Array(curatedList.length);
  const errors = [];

  async function buildOne(curated) {
    try {
      const repo = await client.getRepo(curated.repo);
      if (!repo) {
        throw new Error(`저장소를 찾을 수 없음: ${curated.repo}`);
      }
      const prev = previous.get(curated.repo) ?? null;
      let readmeText;
      let rootNames;
      if (!prev) {
        // 신규 저장소만 README·루트 목록을 받아 한국어 문서·Docker를 판정한다.
        readmeText = null;
        rootNames = [];
        try {
          [readmeText, rootNames] = await Promise.all([
            client.getReadme(curated.repo),
            client.getRootNames(curated.repo),
          ]);
        } catch (readmeError) {
          // README/루트 목록 실패는 치명적이지 않다. 큐레이션 값으로 계속 간다.
          errors.push({ repo: curated.repo, stage: 'readme', reason: String(readmeError.message ?? readmeError) });
        }
      }
      return buildEntry({ curated, repo, readmeText, rootNames, now, previous: prev });
    } catch (error) {
      const reason = String(error.message ?? error);
      errors.push({ repo: curated.repo, stage: 'repo', reason });
      const prev = previous.get(curated.repo);
      // Preserve the last known values, but never present a failed refresh as current.
      return prev ? { ...prev, stale: true } : buildStaleEntry(curated, now);
    }
  }

  let next = 0;
  const size = Math.max(1, Math.min(Number(concurrency) || 1, curatedList.length || 1));
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < curatedList.length) {
        const index = next;
        next += 1;
        entries[index] = await buildOne(curatedList[index]);
      }
    }),
  );

  if (curatedList.length > 0 && errors.filter((e) => e.stage === 'repo').length === curatedList.length) {
    throw new Error('모든 저장소 조회에 실패했습니다. 기존 카탈로그를 덮어쓰지 않습니다.');
  }

  return {
    catalog: {
      generatedAt: now.toISOString(),
      recentSince: monthsAgo(now, RECENT_MONTHS).toISOString(),
      source: 'github-api',
      count: entries.length,
      repos: entries,
    },
    errors,
  };
}

/** 파일을 쓰기 전 스키마 검증: 깨진 데이터로 사이트가 비는 것을 막는다. */
export function assertCatalog(catalog) {
  const problems = [];
  if (!catalog || typeof catalog !== 'object') problems.push('catalog가 객체가 아닙니다');
  if (!catalog?.generatedAt || Number.isNaN(Date.parse(catalog.generatedAt))) problems.push('generatedAt이 없습니다');
  if (!Array.isArray(catalog?.repos)) problems.push('repos가 배열이 아닙니다');
  if (problems.length === 0 && catalog.repos.length === 0) problems.push('repos가 비어 있습니다');

  for (const entry of catalog?.repos ?? []) {
    if (!entry.repo || !String(entry.repo).includes('/')) problems.push(`repo 형식 오류: ${JSON.stringify(entry.repo)}`);
    if (typeof entry.summary !== 'string' || entry.summary.length === 0) problems.push(`summary 없음: ${entry.repo}`);
    if (!(entry.stars === null || typeof entry.stars === 'number')) problems.push(`stars 형식 오류: ${entry.repo}`);
    if (!CATEGORIES[entry.category]) problems.push(`알 수 없는 카테고리: ${entry.repo} (${entry.category})`);
    if (typeof entry.koreanDocs !== 'boolean') problems.push(`koreanDocs 형식 오류: ${entry.repo}`);
    if (typeof entry.docker !== 'boolean') problems.push(`docker 형식 오류: ${entry.repo}`);
    if (entry.mcpSkill !== undefined && typeof entry.mcpSkill !== 'boolean') problems.push(`mcpSkill 형식 오류: ${entry.repo}`);
    if (typeof entry.commercialUse !== 'boolean') problems.push(`commercialUse 형식 오류: ${entry.repo}`);
    if (entry.conditionalLicense !== undefined && typeof entry.conditionalLicense !== 'boolean')
      problems.push(`conditionalLicense 형식 오류: ${entry.repo}`);
    if (entry.nonCommercial !== undefined && typeof entry.nonCommercial !== 'boolean')
      problems.push(`nonCommercial 형식 오류: ${entry.repo}`);
    if (entry.nonCommercial === true && entry.conditionalLicense === true)
      problems.push(`nonCommercial과 conditionalLicense가 함께 true: ${entry.repo}`);
  }

  if (problems.length > 0) {
    throw new Error(`카탈로그 검증 실패:\n- ${problems.join('\n- ')}`);
  }
  return true;
}
