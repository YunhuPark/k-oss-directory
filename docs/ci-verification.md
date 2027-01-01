# 배포 없이 회귀 검사

기존 PR #28은 병합됐지만 PR 커밋의 CI 체크 기록이 없다. 기존 `sync.yml`은
main·예약·수동 실행에서 메타데이터 수집, 커밋, 배포까지 수행한다.
이번 PR 검증에는 `.github/workflows/test.yml`을 별도로 사용한다.

```sh
npm test
```

Node 24에서 카탈로그·stale 보존/입력 불변성·검색·서버 경계·링크·복사 모달과
k-oss-finder 스킬의 기존 테스트를 함께 실행한다. `ai-modal.test.mjs`는 HTML의
CRLF/CR을 LF로 정규화한 후 문구 전체를 대조한다. 나머지 공백·문구 검사는 유지한다.

테스트 워크플로는 읽기 권한만 사용하고 GitHub/Cloudflare 비밀값을 전달하지 않는다.
동기화·데이터 커밋·배포 단계는 없으며 기존 `sync.yml`은 변경하지 않는다.
원격 CI 통과는 후속 PR 커밋의 검증 근거이며 과거 PR #28 커밋의 체크가 되살아난 것은 아니다.
