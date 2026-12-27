---
name: k-oss-finder
description: 내 프로젝트에 맞는 오픈소스를 K-OSS Directory(실무 큐레이션 1,692개)에서 찾아 라이선스·최근 활성도·언어 일치까지 확인해 추천한다. "내 프로젝트에 맞는 오픈소스 찾아줘", "이 프로젝트에 쓸 라이브러리 골라줘", "상업 무료 오픈소스 추천해줘", "라이선스 확인하고 오픈소스 찾아줘", "RAG/MCP 라이브러리 뭐 쓸까", "find open source for this project", "recommend open-source libraries for my project", "commercial-use-friendly open source", "what OSS should I use for this stack" 같은 요청에서 쓴다. 새 기능을 만들거나 의존성을 추가하기 전에 한국어 문서·상업 무료 라이선스·최근 3개월 푸시·언어 일치 같은 기준으로 후보를 좁힐 때 사용.
---

# K-OSS Finder — 내 프로젝트에 맞는 오픈소스 찾기

K-OSS Directory(https://k-oss-directory.pages.dev)의 카탈로그 1,692개를 **프로젝트를 먼저 읽고** 검색해, 딱 맞는 3~5개를 근거와 함께 고른다.
검색은 사이트와 같은 **한·영 유의어 확장 + BM25** 규칙이고, 결과의 모든 수치(별표·라이선스·최근 푸시·링크)는 카탈로그 값 그대로다.

이 스킬 폴더 구조:

```
skills/k-oss-finder/
  SKILL.md                  ← 이 문서
  scripts/find.mjs          ← 의존성 없는 Node 20+ ESM CLI (이 파일 하나로 동작)
  scripts/find.test.mjs     ← 단위·통합 테스트 (node --test)
```

스킬을 설치한 위치를 `<스킬 폴더>`라고 부른다. Claude Code 전역 설치면 보통 `~/.claude/skills/k-oss-finder`, 프로젝트 설치면 `.claude/skills/k-oss-finder`다. 아래 명령의 경로를 그대로 바꿔 쓴다. Node 20 이상만 있으면 되고 `npm install`할 것은 없다. 카탈로그는 라이브 주소에서 받아 OS 임시 폴더에 6시간 캐시한다(인터넷이 없으면 `--catalog <path>`로 로컬 `catalog.json`을 쓴다).

## 절대 규칙

1. **기억이나 추측으로 저장소 이름·별표·라이선스·URL을 지어내지 않는다.** 추천에 쓰는 모든 값은 `scripts/find.mjs` 출력에서만 가져온다.
2. **`catalog.json`을 통째로 읽지 않는다**(`cat`·`Read`·`grep` 금지 — 2MB가 넘어 컨텍스트를 낭비한다). 검색은 항상 `find.mjs`로 한다.
3. 스크립트 결과에 없는 오픈소스를 덧붙이고 싶으면 "K-OSS 카탈로그에는 없음"이라고 밝히고, 별도로 웹에서 확인하지 않은 것은 추천 목록에 넣지 않는다.
4. 결과의 `summary` 끝에 `※ ...` 주의 문구가 있으면(조건부 라이선스·출처 표시 조건 등) 추천 문장에 그대로 옮긴다.
5. 사용자 프로젝트 폴더가 분명하지 않으면 한 번만 묻는다. 대화 중인 프로젝트가 있으면 그 폴더를 `--project`로 넘긴다.
6. **의존성이 거의 없거나 출력에 저신뢰 경고(`⚠️ 의존성·프레임워크가 없는 프로젝트라 스택만으로 정확도가 낮습니다...`)가 뜨면, 그 결과를 그대로 추천하지 말고 반드시 사용자 목적을 반영한 `--query`로 다시 검색한다.** 저신뢰 모드의 결과는 프로젝트 키워드 2개 이상이 우연히 맞은 '참고 후보'일 뿐이다.

## 워크플로 (4단계)

### 1단계 — 프로젝트 스택·목적 먼저 확인

사용자 요구를 추측하기 전에 프로젝트 폴더를 읽게 한다. `--project`는 `package.json`, `pyproject.toml`, `requirements*.txt`, `Cargo.toml`, `go.mod`, `pubspec.yaml`, `README.md`(앞부분)와 파일 확장자를 보고 언어·프레임워크·의존성·키워드를 뽑는다.

```bash
node ~/.claude/skills/k-oss-finder/scripts/find.mjs --project . --top 5
```

출력 맨 위의 `📦 프로젝트:`(언어 · 프레임워크·라이브러리 · 의존성 · 키워드 · 설명)가 감지 결과다. 사용자에게 이 요약을 한두 줄로 보여 주고 이어 간다.

키워드는 README 산문에서만 뽑는다 — 코드 블록·인라인 코드·표·URL·경로·`owner/repo`·파일 이름·접힌 `<details>`·라이선스 메모/수록 현황 섹션은 걷어내고, `package.json`의 `description`에서 나온 키워드를 먼저 둔다. 그래도 README 문장에서 나온 일반 낱말이 섞일 수 있으므로, `⚠️ 의존성·프레임워크가 없는 프로젝트라...` 경고가 보이면 그 프로젝트는 프레임워크·의존성 신호가 없다는 뜻이다 — 스택만의 결과는 믿지 말고 2단계에서 사용자 목적을 `--query`에 꼭 넣는다.

### 2단계 — 사용자 요구와 결합해 검색

사용자가 말한 목적·기능을 짧은 핵심어(한국어·영어 아무거나)로 `--query`에 넣어 1단계 프로젝트와 함께 돌린다.

```bash
node ~/.claude/skills/k-oss-finder/scripts/find.mjs --project . --query "문서 RAG 검색" --top 5
```

| 옵션 | 뜻 |
|---|---|
| `--project <폴더>` | 프로젝트 분석(위 1단계). `--query` 없이도 스택만으로 찾는다 |
| `--query <문장/핵심어>` | 사용자 요구. 위치 인자로도 된다. 여러 낱말은 모두 걸리는 항목(AND)을 먼저 찾고, 없으면 절반 이상 걸리는 항목까지 넓힌다 |
| `--top <n>` | 결과 수(기본 5, 1~50) |
| `--category <frontend\|ai\|backend\|tool\|learn>` | 분류 필터 |
| `--lang <언어>` | 저장소 주요 언어 필터(예: `Python`, `TypeScript`, `Go`, `Dart`) |
| `--korean` | 한국어 문서가 있는 저장소만 |
| `--commercial-only` | 상업 무료(`commercialUse=true`)만 — 소스 공개 조건(AGPL·GPL 등) 제외 |
| `--include-copyleft` | 소스 공개 조건 저장소를 감점 없이 동등하게 후보로 |
| `--include-archived` | 보관된 저장소도 포함(기본 제외, 포함해도 감점) |
| `--refresh` | 카탈로그를 강제로 새로 받음(기본 6시간 캐시) |
| `--catalog <path>` | 로컬 `catalog.json` 사용(오프라인) |
| `--json` | 아래 필드를 담은 JSON을 출력(결과를 기계적으로 다시 다룰 때) |

`--json` 결과의 최상위에는 `lowConfidence`(저신뢰 경고 대상이면 `true`)와 `warnings`가 있다. 각 항목: `repo`, `name`, `url`, `stars`, `language`, `license`, `commercialUse`, `conditionalLicense`, `koreanDocs`, `recent`, `pushedAt`, `summary`, `category`, `score`, `alreadyUsed`, `matchedReason`.

결과가 0개이면: `카탈로그에 해당 어휘로 일치하는 저장소가 없습니다 — 영문 키워드나 상위 개념으로 --query를 바꿔 보세요` 안내와 `프로젝트 스택 참고 제안: --query "..."`을 그대로 보여 주고, 제안된 키워드나 영문 표기로 다시 검색한다. 그래도 비거나 부족하면 `--korean`·`--category`·`--lang` 필터를 빼고, `--include-copyleft`를 붙이고, `--query`를 더 짧게 바꿔 다시 돌린다. 그래도 없으면 카탈로그에 없다고 솔직히 말한다.

### 3단계 — 추천 전에 확인

`find.mjs`는 이미 감점·필터를 적용해 정렬하지만, 추천 문장을 쓰기 전에 각 결과의 `matchedReason`과 아래 값을 확인한다.

- **상업 무료 우선** — `commercialUse=true`가 기본 가산(×1.15). `conditionalLicense=true`는 "소스 공개 조건(AGPL-3.0 등)"으로 따로 표기하고 "상업 무료"라고 쓰지 않는다(`commercialUse=false`). 사용자가 폐쇄 소스·상업 서비스라면 `--commercial-only`로 다시 돌린다.
- **비보관** — `archived`는 기본 제외. `--include-archived`를 쓰면 `matchedReason`에 `보관됨·감점`이 붙는다.
- **최근 활성도** — `recent=true`(최근 3개월 푸시)면 가산. 아니면 `matchedReason`에 `최근 3개월 밖 푸시(YYYY-MM-DD)`가 찍혀 표시된다.
- **언어 일치** — 프로젝트 언어와 저장소 `language`가 같으면 `matchedReason`에 `언어 일치(...)`, 비슷한 언어(TypeScript↔JavaScript, Python↔Jupyter)면 `언어 유사(...)`가 붙는다.
- **이미 쓰는 라이브러리** — `alreadyUsed=true`면 프로젝트 의존성에 이미 있는 것이다. "이미 쓰고 있음 — 새로 고를 필요 없음"으로 알려 준다.
- **요약의 `※` 주의 문구** — 라이선스 제한·출처 표시 조건이 적혀 있으면 그대로 전달한다.

`matchedReason` 예: `검색어 일치: 'mcp'·'서버' · 프로젝트 신호: mcp(이름), python(태그) · 언어 일치(Python) · 최근 3개월 푸시 · 상업 무료`

### 4단계 — 상위 3~5개를 근거와 함께 추천

결과에서 상위 3~5개만 골라(5개보다 적으면 있는 만큼만, 억지로 채우지 않는다) 아래 형식으로 쓴다. 별표·라이선스·푸시 날짜·URL은 출력값을 그대로 옮긴다.

```markdown
## 이 프로젝트에 맞는 오픈소스 (K-OSS Directory 1,692개 · 2026-12-27 UTC 동기화 기준)

프로젝트 요약: Python · FastAPI, LangChain, Chroma / 키워드 rag, mcp, 챗봇, 검색

1. **PrefectHQ/fastmcp** — ★ 29.1k · Python · Apache-2.0 (상업 무료)
   - **왜 맞나**: 검색어 'mcp'·'서버' 일치 · 프로젝트 신호 mcp(이름) · Python 언어 일치 · 최근 3개월 푸시
   - **라이선스**: commercialUse=true · conditionalLicense=false (요약에 ※가 있으면 그 제한을 그대로 적기)
   - **별표·최근 푸시**: ★ 29.1k · 2026-12-27 (recent=true)
   - **링크**: https://github.com/PrefectHQ/fastmcp
```

- "왜 맞나"는 `matchedReason`을 줄여 쓰고, 사용자의 요구(`--query`)와 어떻게 이어지는지 한 줄 덧붙인다.
- 소스 공개 조건 저장소는 `**AGPL-3.0 — 소스 공개 조건(네트워크 서비스로 제공 시 소스 공개)**`처럼 정확한 라이선스명과 조건을 적는다.
- 결과가 0개이면 "K-OSS Directory에서 조건에 맞는 것을 찾지 못했다"고 말하고, 출력의 어휘 불일치 안내·프로젝트 스택 참고 제안·필터 완화 방법을 그대로 전한다.
- 저신뢰 경고가 뜬 결과를 굳이 보여 줄 때는 "의존성·프레임워크 신호가 없어 키워드만으로 고른 참고 후보"라고 밝히고 최대 3개만 다룬다. 그런데도 사용자 목적과 맞아 보이면 `--query`로 다시 검색해 확인한다.

## 실제 실행 예시

```text
$ node ~/.claude/skills/k-oss-finder/scripts/find.mjs --project ./doc-bot --query "MCP 서버" --top 3

🧰 K-OSS Finder — 내 프로젝트에 맞는 오픈소스

📦 프로젝트: /home/me/doc-bot (requirements.txt, README.md)
   언어: Python · 프레임워크·라이브러리: FastAPI, LangChain, Chroma, Sentence Transformers, MCP, pypdf
   의존성: fastapi, uvicorn, pydantic, langchain, chromadb, sentence-transformers, mcp, pypdf
   키워드: rag, mcp, pdf, 챗봇, 검색, 문서
   설명: 사내 문서를 임베딩해서 근거와 함께 답하는 RAG 챗봇 백엔드

🔎 검색어: "MCP 서버"
⚙️ 조건: 상업 무료 우선 · 보관됨 제외 · 상위 3개
📚 카탈로그: 1,692개 · 2026-12-27 00:55 UTC 동기화 · 라이브
   조건 통과 1685개 · 후보 157개 중 3개 표시

1. apify/apify-mcp-server — ★ 22.6k · TypeScript · MIT · 상업 무료
   요약: Apify 액터로 SNS·검색·지도·쇼핑 데이터를 뽑는 MCP 서버.
   왜: 검색어 일치: 'mcp'·'서버' · 프로젝트 신호: mcp(이름), api(이름), rag(태그·유의어 'ai') · 최근 3개월 푸시 · 상업 무료
   최근 푸시: 2026-12-26 (recent=true) · commercialUse=true · conditionalLicense=false
   https://github.com/apify/apify-mcp-server
...
```

## 문제 해결

| 증상 | 대처 |
|---|---|
| `--project`가 아무것도 못 찾음 | 매니페스트(`package.json` 등)나 README가 없는 폴더다. `--query`만으로 검색하라고 안내한다 |
| `⚠️ 의존성·프레임워크가 없는 프로젝트라...` 저신뢰 경고 | 의존성·프레임워크 신호가 0개다. 결과를 그대로 추천하지 말고 사용자 목적을 `--query`에 넣어 반드시 다시 검색한다 |
| 결과 0개 | 출력의 "카탈로그에 해당 어휘로 일치하는 저장소가 없습니다" 안내를 따져, `프로젝트 스택 참고 제안`의 키워드·영문 키워드·상위 개념으로 `--query`를 바꾼다. 그래도 없으면 필터(`--korean`·`--category`·`--lang`)를 빼고, `--include-copyleft`·`--include-archived`, 더 짧은 `--query`로 재시도 |
| 라이브 카탈로그 실패 | 6시간 캐시나 오래된 캐시로 계속 동작한다(경고가 stderr에 찍힘). 캐시도 없으면 `--catalog`로 로컬 `catalog.json` 경로를 준다 |
| Node가 없다 | Node 20 이상이 필요하다고 알려 준다. `find.mjs`는 다른 패키지를 쓰지 않는다 |

## 검색 규칙 메모

- `public/lib/filter.mjs`(사이트 검색)와 같은 유의어 사전(58묶음)·토큰화(하이픈·밑줄·슬래시·공백 분리)·BM25 필드 가중치(이름 10 > 저장소 8 > 태그 5 > 분류 4 > 토픽·만든 곳·소개 3 > 원문 설명 2 > 언어 1.5)를 쓴다.
- `find.mjs`만의 보정:
  - **확장 유의어(`EXTRA_SYNONYM_GROUPS`)** — 사이트 사전은 그대로 두고 find.mjs에만 4묶음을 더한다: `레이트리밋`↔`rate limit`·`ratelimit`·`rate-limit`·`throttle`·`속도 제한`, `웹훅`↔`webhook`, `캐싱`↔`cache`, `로깅`↔`logging`. (`인증`↔`auth`는 사이트 사전에 이미 있다.)
  - 영문 3글자 이하 낱말(`rag`·`mcp`·`pdf`·`map` 등)은 이름·저장소 경로에서만 부분 일치를 보고(`fastmcp`⊃`mcp`), 요약·설명·태그에서는 낱말 경계에서만 맞춘다(`rag`⊃`storage` 방지).
  - **README 키워드 정제** — 코드 블록·인라인 코드·표·URL·경로·`owner/repo`·파일 이름·`<details>`·라이선스 메모/수록 현황/판정 기준/검증/로드맵 섹션을 걷어낸 산문에서만 키워드를 뽑고, `description`·폴더 이름 키워드를 먼저 둔다. `결제 금액`·`문서 길이` 같은 명사구도 키워드로 세지 않는다.
  - 프로젝트 키워드 신호는 유의어로 넓히지 않는다(`image`→`canvas`, `scraper`→`봇` 같은 번짐 방지). 검색어(`--query`)와 프레임워크·의존성 신호만 유의어 확장을 쓴다.
  - **저신뢰 모드** — `--query` 없이 프레임워크·의존성 신호가 0개면 경고를 내고, 서로 다른 키워드 신호 2개 이상을 맞힌 항목만 최대 3개까지 참고 후보로 표시한다.
- 배율: 언어 일치 ×1.20(유사 ×1.10), 최근 3개월 푸시 ×1.10, 상업 무료 ×1.15, 소스 공개 조건 ×0.80(`--include-copyleft`면 없음), 보관됨 ×0.50, 이미 의존성에 있는 라이브러리 ×0.50.
