/**
 * GitHub API 클라이언트.
 * sync_repos.mjs(토큰 사용)와 seed_from_gh.mjs(gh CLI 사용)가 같은 인터페이스를 공유한다.
 * 일괄 메타데이터는 GraphQL로 받는다. Actions 토큰은 시간당 1,000회 한도라
 * 저장소 1,300개를 REST로 하나씩 받으면 한도를 넘긴다.
 */

const API_ROOT = 'https://api.github.com';

export function createGithubClient({ token, fetchImpl = globalThis.fetch, userAgent = 'k-oss-directory' } = {}) {
  const baseHeaders = {
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': userAgent,
  };
  if (token) baseHeaders.Authorization = `Bearer ${token}`;

  async function request(path, { accept = 'application/vnd.github+json' } = {}) {
    const response = await fetchImpl(`${API_ROOT}${path}`, {
      headers: { ...baseHeaders, Accept: accept },
    });

    if (response.status === 404) return null;

    if (!response.ok) {
      const remaining = response.headers?.get?.('x-ratelimit-remaining');
      const suffix = remaining === '0' ? ' (API 호출 한도 소진)' : '';
      throw new Error(`GitHub ${response.status} ${path}${suffix}`);
    }
    return response;
  }

  return {
    async getRepo(fullName) {
      const response = await request(`/repos/${fullName}`);
      return response ? response.json() : null;
    },

    /**
     * 저장소 메타데이터를 GraphQL로 100개씩 일괄 조회한다.
     * 반환: Map<fullName, REST 모양 객체|null> (없는 저장소는 null)
     */
    async getReposBatch(fullNames) {
      const out = new Map();
      for (let i = 0; i < fullNames.length; i += 100) {
        const chunk = fullNames.slice(i, i + 100);
        const fields = chunk
          .map((fullName, index) => {
            const [owner, name] = fullName.split('/');
            return `r${index}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${REPO_FIELDS} }`;
          })
          .join('\n');
        const response = await fetchImpl(`${API_ROOT}/graphql`, {
          method: 'POST',
          headers: { ...baseHeaders, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: `query { ${fields} }` }),
        });
        if (!response.ok) {
          const remaining = response.headers?.get?.('x-ratelimit-remaining');
          const suffix = remaining === '0' ? ' (API 호출 한도 소진)' : '';
          throw new Error(`GitHub GraphQL ${response.status}${suffix}`);
        }
        const payload = await response.json();
        // 없는 저장소는 errors에 실리고 해당 alias만 null이 된다. 전체 실패로 보지 않는다.
        const data = payload.data ?? {};
        if (!payload.data && payload.errors?.length) {
          throw new Error(`GitHub GraphQL 오류: ${payload.errors[0].message}`);
        }
        chunk.forEach((fullName, index) => {
          out.set(fullName, mapGraphqlRepo(data[`r${index}`] ?? null));
        });
      }
      return out;
    },

    /** README 원문(한국어 판정용). 없으면 null */
    async getReadme(fullName) {
      const response = await request(`/repos/${fullName}/readme`, { accept: 'application/vnd.github.raw' });
      if (!response) return null;
      const text = await response.text();
      return text.length > 400_000 ? text.slice(0, 400_000) : text;
    },

    /** 루트 파일 이름 목록(Dockerfile·README.ko.md 판정용). 실패는 빈 배열로 처리 */
    async getRootNames(fullName) {
      const response = await request(`/repos/${fullName}/contents`);
      if (!response) return [];
      const items = await response.json();
      return Array.isArray(items) ? items.map((item) => item.name) : [];
    },
  };
}

const REPO_FIELDS = `
  name
  owner { login }
  description
  stargazerCount
  forkCount
  issues(states: OPEN) { totalCount }
  primaryLanguage { name }
  licenseInfo { spdxId name }
  homepageUrl
  pushedAt
  updatedAt
  createdAt
  isArchived
  defaultBranchRef { name }
`;

/** GraphQL 저장소 노드 → REST 응답 모양(buildEntry가 읽는 형태). 토픽은 이전 값을 재사용한다. */
export function mapGraphqlRepo(node) {
  if (!node) return null;
  return {
    name: node.name,
    owner: { login: node.owner?.login },
    description: node.description ?? '',
    stargazers_count: node.stargazerCount,
    forks_count: node.forkCount,
    open_issues_count: node.issues?.totalCount,
    language: node.primaryLanguage?.name ?? null,
    license: node.licenseInfo
      ? { spdx_id: node.licenseInfo.spdxId, name: node.licenseInfo.name }
      : null,
    homepage: node.homepageUrl ?? null,
    pushed_at: node.pushedAt,
    updated_at: node.updatedAt,
    created_at: node.createdAt,
    archived: Boolean(node.isArchived),
    default_branch: node.defaultBranchRef?.name ?? null,
  };
}
