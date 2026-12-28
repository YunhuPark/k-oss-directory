---
name: k-oss-finder
description: 내 프로젝트의 실제 코드·구조를 읽어 부족한 기능 축 2~4개로 나누고, K-OSS Directory(실무 큐레이션 1,692개)에서 라이선스·최근 활성도·언어 일치까지 검증해 "어느 파일에 붙일지"까지 추천한다. "내 프로젝트에 맞는 오픈소스 찾아줘", "이 프로젝트에 쓸 라이브러리 골라줘", "상업 무료 오픈소스 추천해줘", "라이선스 확인하고 오픈소스 찾아줘", "RAG/MCP 라이브러리 뭐 쓸까", "find open source for this project", "recommend open-source libraries for my project", "commercial-use-friendly open source", "what OSS should I use for this stack" 같은 요청에서 쓴다. 새 기능을 만들거나 의존성을 추가하기 전에 한국어 문서·상업 무료 라이선스·최근 3개월 푸시·언어 일치 같은 기준으로 후보를 좁힐 때 사용.
---

# K-OSS Finder — 프로젝트를 읽고, 축으로 나눠, 맞는 오픈소스를 찾는다

K-OSS Directory(https://k-oss-directory.pages.dev)의 카탈로그 1,692개를 **프로젝트를 먼저 읽고** 검색해, 딱 맞는 3~5개를 근거와 함께 고른다.
검색은 사이트와 같은 **한·영 유의어 확장 + BM25** 규칙이고, 결과의 모든 수치(별표·라이선스·최근 푸시·링크)는 카탈로그 값 그대로다.

이 스킬 폴더 구조:

```
skills/k-oss-finder/
  SKILL.md                  ← 이 문서 (5단계 워크플로)
  scripts/find.mjs          ← 의존성 없는 Node 20+ ESM CLI (이 파일 하나로 동작)
  scripts/find.test.mjs     ← 단위·통합 테스트 (node --test)
```

스킬을 설치한 위치를 `<스킬 폴더>`라고 부른다. Claude Code 전역 설치면 보통 `~/.claude/skills/k-oss-finder`, 프로젝트 설치면 `.claude/skills/k-oss-finder`다. 아래 명령의 경로를 그대로 바꿔 쓴다. Node 20 이상만 있으면 되고 `npm install`할 것은 없다. 카탈로그는 라이브 주소에서 받아 OS 임시 폴더에 6시간 캐시한다(인터넷이 없으면 `--catalog <path>`로 로컬 `catalog.json`을 쓴다).

## 역할 분리 — 에이전트가 '판단', `find.mjs`가 '검증'

| 역할 | 하는 일 | 하지 않는 일 |
|---|---|---|
| **에이전트 (Claude Code)** | 실제 **코드·폴더 구조·설정 파일**을 읽어 *"무엇을 만들며, 이미 있는 건 뭐고, 부족·개선할 축이 뭔지"*를 이해하고, 축마다 검색 질의를 설계한다. 마지막에 **어느 파일·기능에 붙일지** 판정한다. | 별표·라이선스·푸시 날짜·URL을 기억이나 추측으로 지어내기 |
| **`find.mjs`** | 설계된 질의를 라이브 K-OSS 카탈로그(1,692개)에서 **정확한 라이선스·별표·최근 푸시·`※` 주의 문구·URL**로 검증해 가져온다. | "이 프로젝트에 무엇이 부족한지" 알기 — 코드를 읽지 않는다. `--project` 분석은 manifest·README 키워드 수준이다 |

> 순서는 항상 **① 에이전트가 코드를 읽어 축을 세운다 → ② `find.mjs`가 축마다 검증한다 → ③ 에이전트가 붙일 위치까지 판정한다.**
> README 문구만 믿거나, `--project .` 결과 하나를 보고 억지로 추천하지 않는다.

## 절대 규칙

1. **기억이나 추측으로 저장소 이름·별표·라이선스·URL을 지어내지 않는다.** 추천에 쓰는 모든 값은 `scripts/find.mjs` 출력에서만 가져온다.
2. **`catalog.json`을 통째로 읽지 않는다**(`cat`·`Read`·`grep` 금지 — 2MB가 넘어 컨텍스트를 낭비한다). 검색은 항상 `find.mjs`로 한다.
3. 스크립트 결과에 없는 오픈소스를 덧붙이고 싶으면 "K-OSS 카탈로그에는 없음"이라고 밝히고, 별도로 웹에서 확인하지 않은 것은 추천 목록에 넣지 않는다.
4. 결과의 `summary` 끝에 `※ ...` 주의 문구가 있으면(조건부 라이선스·출처 표시 조건 등) 추천 문장에 그대로 옮긴다.
5. 사용자 프로젝트 폴더가 분명하지 않으면 한 번만 묻는다. 대화 중인 프로젝트가 있으면 그 폴더를 `--project`로 넘긴다.
6. **1단계(코드·설정 읽기) 없이 README 제목·폴더 이름만으로 추천하지 않는다.** 1단계에서 "이미 구현된 것"으로 확인한 기능과 `alreadyUsed=true` 항목은 **추천 목록에 넣지 않는다**(이미 쓰고 있음 안내만).
7. **저신뢰 경고(`lowConfidence: true` 또는 `⚠️ 의존성·프레임워크가 없는 프로젝트라 스택만으로 정확도가 낮습니다...`)가 뜬 결과를 그대로 추천하지 않는다.** 저신뢰 모드의 결과는 프로젝트 키워드 2개 이상이 우연히 맞은 '참고 후보'일 뿐이다 — 2단계의 축별 `--query`로 반드시 다시 검색한다.

## 워크플로 (5단계)

```
1. 실체 파악  →  2. 축·질의 설계  →  3. find.mjs 다중 실행  →  4. 필터·적합성 판정  →  5. 출력
   (코드·설정)      (축 2~4개)          (축마다 --query)          (체크리스트)            (붙일 위치까지)
```

### 1단계 — 프로젝트 실체 파악 (README 단어만 믿지 마라)

사용자 요구를 추측하기 전에 **프로젝트 실체**를 확인한다. 목표는 "무엇을 만들며, 이미 있는 건 뭐고, 부족·개선할 축이 뭔지"를 코드에서 읽는 것이다. `find.mjs --project`만 돌리고 끝내지 말고, 에이전트가 파일 읽기 도구로 직접 아래를 본다.

**읽을 것**

1. **상위 2단계 디렉터리 구조** — `public/js/…`, `src/…`, `tests/…`처럼 폴더를 한눈에. (`ls`·`find . -maxdepth 2 -not -path './node_modules*'` 등)
2. **설정 파일** — `package.json`, `pyproject.toml`, `requirements*.txt`, `wrangler.toml`, `manifest.json`, `sw.js`, `pubspec.yaml`, `go.mod`, `Cargo.toml`, `Dockerfile`, `tsconfig.json` 등. 의존성·스크립트·배포 대상을 여기서 확인한다.
3. **핵심 코드 파일 2~3개** — 진입점(`main`·`index`·`app`·`server`)과 주요 기능 파일(라우팅·인증·결제·LLM 호출·상태 관리·화면 렌더 등). 파일 이름만 보지 말고 함수·라우트·주요 분기를 훑는다.
4. **가능하면 최근 커밋과 할 일** — `git log -n 10 --oneline`, 그리고 코드·문서에서 `TODO`·`FIXME`·`XXX` 검색. "앞으로 할 일"과 "아직 안 한 일"의 힌트가 된다. (git 저장소가 아니면 건너뛴다.)
5. **README는 가설로만** — README는 로드맵·홍보 문구가 섞여 실제 코드와 다를 수 있다. 반드시 2·3번으로 코드에서 확인한 것만 사실로 적는다.

**내부적으로 4칸 정리** (사용자에게 다 옮겨 쓰지 않아도 되지만, 2단계 질의와 4단계 판정의 근거가 된다)

| 칸 | 적을 내용 | 확인 방법 |
|---|---|---|
| ① 프로젝트 정체성 한 줄 | 누구를 위한, 무엇을 해 주는 앱·서비스인지 | 진입점·README 첫 문단·`description` |
| ② 실제 기술스택 | 언어·프레임워크·런타임·배포·외부 API | 설정 파일, import 문 (`import … from`, `require`) |
| ③ 이미 구현된 것 (재추천 금지) | 현재 있는 기능·의존성·PWA 설정·테스트 | 주요 기능 파일, 의존성 목록, `manifest.json`·`sw.js`, 테스트 |
| ④ 부족하거나 직접 짜기 아까운 축 **2~4개** | 아직 없거나 직접 만들기엔 비싼 기능·품질 축 | `TODO`/`FIXME`, README "알려진 한계", 테스트 공백, 설정에 없는 것, 외부 API 키가 있어야만 도는 기능 |

- **④는 상상이 아니라 "코드·설정에 없다"는 근거가 있어야 한다.** 예: "사진 판독은 `ANTHROPIC_API_KEY`가 있을 때만 동작하고 로컬 OCR 코드가 없다 → 로컬 OCR 폴백", "테스트는 Playwright 동작만 보고 접근성 검사가 없다 → 접근성 자동 검사".
- **③을 ④로 착각하지 않는다.** 이미 구현된 기능(PWA 캐시·복사·번역 등)에 같은 라이브러리를 다시 추천하지 않는다.
- 보조 자료로 `find.mjs --project <dir> --json`을 한 번 돌려 `project`(`languages`·`frameworks`·`dependencies`·`keywords`·`description`·`files`)를 확인한다. 이 출력은 manifest와 README 키워드 수준이라 **코드 독해를 대신하지 못한다**. 의존성이 0개면 `frameworks`가 비고 `lowConfidence: true`가 뜨므로, 그 결과만으로 추천에 들어가지 않는다.

### 2단계 — 탐색 축 → 검색 질의 설계 (2~4개)

1단계 ④에서 고른 축마다 **독립된 `--query` 하나**를 만든다. 질의는 "한 축 = 한 개념"이 원칙이다.

- **사용자 요청이 구체적일 때**("계약서 PDF에서 글자 뽑아줘", "MCP 서버 붙이고 싶어"): 요청을 핵심 한/영 명사 **1~3단어**로 정제한다. 0건이나 잡음에 대비해 유의어·영문·상위 개념 변형 1~2개를 미리 준비해 둔다. 예: `"PDF 텍스트 추출"` → `"PDF 파싱"` → `"pdf"`.
- **사용자 요청이 포괄적일 때**("내 프로젝트에 맞는 오픈소스 찾아줘"): 1단계 ④의 **축 2~4개 각각을 독립 `--query`로** 만든다. 축이 3개면 `find.mjs`를 3번, 4개면 4번 돌린다.
- 두 기능을 `"OCR 번역"`처럼 한 질의에 섞지 않는다. AND 매칭이 너무 좁아지거나 무관한 항목이 걸린다. 축이 4개를 넘으면 1단계 ④에서 영향이 큰 순서로 4개까지만.

**금지 패턴**

- ❌ 문장 통째로 넘기기: `--query "내 프로젝트에 맞는 오픈소스"`, `--query "우리 앱에 필요한 라이브러리 추천해줘"` → 조사·일반어가 토큰을 갈라 AND가 깨진다.
- ❌ `--project .` 결과 하나만 보고 상위 항목을 억지로 추천하기. 그 출력은 스택 힌트이고, 저신뢰 경고가 뜨면 참고 후보(최대 3개)일 뿐이다.
- ❌ `alreadyUsed=true` 항목을 "새로 쓰세요"로 추천하기. 이미 의존성에 있으면 "이미 쓰고 있음 — 새로 고를 필요 없음"으로만 알린다.
- ❌ 1단계를 건너뛰고 README 제목·폴더 이름만으로 축을 정하기.

### 3단계 — 축마다 `find.mjs` 다중 실행

```bash
node <스킬 폴더>/scripts/find.mjs --project <프로젝트 폴더> --query "<축 질의>" --top 5 --json
```

- **`--project`는 빼지 않는다.** 언어 일치·이미 쓰는 의존성(`alreadyUsed`)·스택 신호 보정에 쓰인다.
- `--json`으로 받아 `results[]`의 `repo·url·stars·language·license·commercialUse·conditionalLicense·koreanDocs·recent·pushedAt·summary·alreadyUsed·matchedReason`, 최상위의 `lowConfidence`·`warnings`·`mode`·`candidateCount`·`catalog.*`를 그대로 보관한다.
- 실행 횟수는 축의 개수만큼(2~4회). 축별 결과를 합치기 전에 각 축의 `mode`·`lowConfidence`·`candidateCount`를 확인한다.

**재질의 규칙 (축마다 최대 2회)**

1. 결과가 **0개**이거나, 상위 5개가 **전부 잡음**(목적 불일치·런타임 불일치·문서 번역 저장소 등)이면 1차 재질의: **영문 키워드 또는 상위 개념**으로. (`"PDF 텍스트 추출"` → `"PDF 파싱"`)
2. 그래도 안 되면 2차 재질의: **짧은 1~2단어**로. (`"PDF 파싱"` → `"pdf"`) 필터를 걸었다면 `--korean`·`--category`·`--lang`을 뺀다. `--commercial-only`·`--include-copyleft`·`--include-archived`는 함부로 켜지 않는다 — 조건부 라이선스·보관 저장소를 끌어오면 판정이 오염된다.
3. 2회 재질의 후에도 쓸 만한 항목이 없으면 **억지로 대체하지 않는다.** 그 축은 **"K-OSS 카탈로그에 없음"**으로 기록하고 다음 축으로 넘어간다. 비슷해 보여도 목적이 다른 도구를 끼워 넣지 않는다.
4. `lowConfidence: true`여도 멈추지 않는다. 2단계의 축별 `--query`를 그대로 실행하면 저신뢰 모드는 사라진다.
5. 결과 0개일 때 `find.mjs`는 `카탈로그에 해당 어휘로 일치하는 저장소가 없습니다` 안내와 `프로젝트 스택 참고 제안: --query "..."`을 함께 출력한다. 그 제안은 힌트로만 쓰고, 1단계에서 세운 축과 맞을 때만 채택한다.

### 4단계 — 후보 필터링 & 적합성 판정 (자체 체크리스트)

`find.mjs`는 이미 점수순으로 정렬해 주지만, **점수가 높다 = 이 프로젝트에 맞다**는 아니다. 추천 확정 전에 후보마다 아래 표를 직접 적용한다. (표는 응답에 다 옮기지 않아도 된다 — 내부 판정용.)

| 검사 | 제외·감점 기준 | 출력에서 보는 값 |
|---|---|---|
| 이미 쓰는 것 | `alreadyUsed: true` → **추천 금지**(이미 쓰고 있음 안내만) | `alreadyUsed`, `matchedReason`의 `이미 의존성에 있음·감점` |
| 목적 일치 | 이름·요약이 축의 기능과 **다른 일**을 하면 탈락 (예: PDF *생성* 라이브러리를 PDF *입력 처리*에, 번역 문서 목록을 i18n 라이브러리로) | `summary`·`matchedReason`·`category` |
| 보관됨 | `archived`는 기본 제외. `--include-archived`로만 나오고 `보관됨·감점`이 붙는다 → 추천 금지 | `matchedReason` |
| 방치 | 최근 푸시가 **1년 이상** 지났으면 탈락. 3개월 밖이면 탈락은 아니고 **주의 문구로만** 남긴다 | `pushedAt`·`recent`·`최근 3개월 밖 푸시(YYYY-MM-DD)` |
| 라이선스 | 상업 서비스에 못 쓰는 조건이면 탈락. `nonCommercial: true`(CC-BY-NC·NPOSL·연구 전용 등)는 **반드시 "비상업 전용"과 라이선스명을 명시**하고 상업 서비스 후보로 쓰지 않는다. `conditionalLicense: true`(AGPL·GPL 등)는 **반드시 "소스 공개 조건"과 라이선스명을 명시**하고 "상업 무료"라고 쓰지 않는다. `summary`의 `※ ...` 주의 문구는 그대로 옮긴다 | `commercialUse`·`conditionalLicense`·`nonCommercial`·`license`·`summary`의 `※` |
| 기술 적합 | 프로젝트가 **실제로 돌릴 수 없는 런타임·언어**면 탈락 (브라우저 PWA에 C++ 엔진, Cloudflare Worker에 Python 도구, Node 스케줄러 전용을 브라우저에). `언어 일치`가 있으면 가산, `언어 유사`(TypeScript↔JavaScript 등)는 참고 | `language`·`matchedReason` |

- 각 축에서 **가장 잘 맞는 1~2개만** 남기고, 전체 **3~5개**로 압축한다. 5개보다 적으면 **있는 만큼만** 쓴다 — 채우려고 부적합한 항목을 넣지 않는다.
- **출처 원칙**: 별표(`stars`)·라이선스(`license`·`commercialUse`·`conditionalLicense`)·`※` 주의 문구(`summary`)·최근 푸시(`pushedAt`)·URL(`url`)은 **반드시 `find.mjs` 출력값 그대로**만 인용한다. 별표는 `find.mjs`가 보여 주는 표기(`39k`가 아니라 `38.9k` — `formatStars` 출력)를 쓰고, 카탈로그 동기화 시각(`catalog.generatedAt`)을 밝힌다. 웹에서 최신 별표를 다시 확인해 바꿔 쓰지 않는다.
- **"붙일 위치"는 1단계에서 읽은 실제 파일 이름**으로 쓴다 (예: `public/js/api.js`의 `extractContract()`, `tests/verify.mjs`의 Playwright 단계). 코드를 읽지 않은 파일 이름을 지어내지 않는다.
- 상업 서비스(폐쇄 소스)가 분명하면 `--commercial-only`로 다시 돌려 후보를 좁힌다. 오픈소스·개인 도구라면 기본 필터(상업 무료 우선·조건부 감점)로 둔다.

### 5단계 — 출력 형식 (바로 판단·적용 가능하게)

```markdown
## 이 프로젝트에 맞는 오픈소스 (K-OSS Directory 1,692개 · 2026-12-27 00:55 UTC 동기화 기준)

프로젝트 파악: <정체성 한 줄> — <언어 · 실제 스택>
탐색한 축: ① <축1> ② <축2> ③ <축3>

### ① <축1 이름>
1. **owner/repo** — ★ 38.9k · JavaScript · Apache-2.0 (상업 무료)
   - **붙일 위치**: `<파일 · 함수/기능>` — 무엇을 대체·보강하는지 한 문장
   - **왜 맞나 · 주의점**: <matchedReason 줄임> · <주의점 한 줄: 최근 3개월 밖 푸시(날짜) / ※ 문구 그대로>
   - **링크**: https://github.com/owner/repo

### ② <축2 이름>
1. **owner/repo** — ★ 8.1k · HTML · MPL-2.0 (상업 무료)
   - **붙일 위치**: …
   - **왜 맞나 · 주의점**: …
   - **링크**: …

---
**카탈로그에 없었던 축**: ④ <축4> — <재질의 2회 내용>, 이 프로젝트 런타임에서 쓸 수 있는 항목 없음
**다음 행동**: <지금 바로 붙일 수 있는 것 1개 + 시작 위치 한 줄>
```

- 상단 2줄: **파악한 프로젝트 요약(정체성 + 스택)** + **이번에 탐색한 축 2~4개**. 1단계에서 코드로 확인한 내용만 쓴다.
- 각 추천 항목: `저장소명 · ★ · 언어 · 라이선스(상업 무료 / 주의 문구)` / **붙일 위치** / **추천 이유와 주의점 한 줄** / **링크**. 축별로 묶으면 어느 축이 어떤 추천으로 이어졌는지 보인다.
- 라이선스 표기: `commercialUse=true` → `(상업 무료)`. `nonCommercial=true` → `(비상업 전용: CC-BY-NC-4.0)`처럼 쓰고 "상업 무료"라고 하지 않는다. `conditionalLicense=true` → `(소스 공개 조건: AGPL-3.0)`처럼 쓰고 "상업 무료"라고 하지 않는다. 그 밖 → `(비상업: 라이선스명)`. `※` 주의 문구가 있으면 한 글자도 바꾸지 말고 옮긴다.
- "왜 맞나"는 `matchedReason`을 줄이고, 사용자의 요구·축과 어떻게 이어지는지 한 줄 덧붙인다.
- 추천이 0개인 축은 본문에 억지로 채우지 말고 하단 **"카탈로그에 없었던 축"**으로 옮긴다(없으면 생략).
- 하단 **다음 행동 제안**은 한 줄: 가장 먼저 붙여 볼 1개와 어디서 시작할지(파일·명령).
- `alreadyUsed=true`였던 것은 추천에 넣지 않고, 필요하면 하단에 "이미 의존성에 있음: X"로만 적는다.

## 옵션

| 옵션 | 뜻 |
|---|---|
| `--project <폴더>` | 프로젝트 분석(1단계 보조). `--query` 없이도 스택만으로 찾는다 |
| `--query <문장/핵심어>` | 축 질의. 위치 인자로도 된다. 여러 낱말은 모두 걸리는 항목(AND)을 먼저 찾고, 없으면 절반 이상 걸리는 항목까지 넓힌다 |
| `--top <n>` | 결과 수(기본 5, 1~50). 3단계에서는 `--top 5`를 쓴다 |
| `--category <frontend\|ai\|backend\|tool\|learn>` | 분류 필터 |
| `--lang <언어>` | 저장소 주요 언어 필터(예: `Python`, `TypeScript`, `Go`, `Dart`) |
| `--korean` | 한국어 문서가 있는 저장소만 |
| `--commercial-only` | 상업 무료(`commercialUse=true`)만 — 소스 공개 조건(AGPL·GPL 등)·비상업 전용 제외 |
| `--include-copyleft` | 소스 공개 조건 저장소를 감점 없이 동등하게 후보로 |
| `--include-archived` | 보관된 저장소도 포함(기본 제외, 포함해도 감점) |
| `--refresh` | 카탈로그를 강제로 새로 받음(기본 6시간 캐시) |
| `--catalog <path>` | 로컬 `catalog.json` 사용(오프라인) |
| `--json` | 아래 필드를 담은 JSON을 출력(3단계에서는 항상 붙인다) |

**`--json` 최상위 필드**: `mode`(`query`·`query-partial`·`project`·`browse`) · `project`(`dir`·`languages`·`frameworks`·`dependencies`·`keywords`·`description`·`files`) · `query` · `filters` · `catalog`(`source`·`url`·`fetchedAt`·`generatedAt`·`recentSince`·`count`) · `poolSize` · `candidateCount` · `matchedCount` · `lowConfidence` · `warnings` · `results[]`.

**`results[]` 항목**: `repo`, `name`, `url`, `stars`, `language`, `license`, `commercialUse`, `conditionalLicense`, `koreanDocs`, `recent`, `pushedAt`, `summary`, `category`, `score`, `alreadyUsed`, `matchedReason`.

## 실제 실행 예시 (도구 출력 맛보기)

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

## 실전 Worked Example — 의존성 0개 바닐라 JS 모바일 PWA

> 상황: "이 프로젝트에 맞는 오픈소스 찾아줘"(포괄 요청). 프로젝트는 **의존성 0개 바닐라 JS 모바일 PWA**(다회권 환급 계산기) — `public/` 정적 앱 + `server.mjs` 로컬 서버 + 별도 Cloudflare Worker API.

**1단계 — 실체 파악 (코드에서 확인)**

- 구조: `public/js/{app,api,dom,letters,samples}.js` · `public/sw.js`·`manifest.json` · `server.mjs` · `tests/verify.mjs` · `../worker/src/{index,llm,ratelimit,letter,events}.js`
- 설정: `package.json`에 `dependencies` 없음 · `wrangler.toml`(KV 레이트리밋) · `manifest.json`+`sw.js`(정적 셸만 캐시) · git 저장소 아님 → `git log` 생략
- 핵심 코드: `app.js`(화면·동의 모달·canvas 가리기), `api.js`(`/api/*` fetch 래퍼), `worker/src/index.js`(라우트 7개·Claude API 직접 fetch)
- ③ 이미 구현: canvas 가리기·재인코딩, PWA 셸 캐시, 문구 복사·3개 언어 번역, KV 레이트리밋, 익명 이벤트, Playwright 검증
- ④ 부족·고도화 축 3개: ① 사진 판독이 외부 API 키가 있어야만 동작(로컬 OCR 없음) → **로컬 OCR 폴백** ② 접근성 자동 검사 없음(동작 테스트뿐) → **접근성 자동 검사** ③ 법령·고시 근거 JSON을 수동 대조 → **법령·고시 개정 감시 크롤링**

보조 확인: `--project . --json` → `languages: ["JavaScript"]`, `dependencies: []`, `frameworks: []`, `lowConfidence: true` (저신뢰 경고 → 스택만의 결과는 버리고 축별 `--query`로 간다).

**2~3단계 — 축별 실행** (`--project . --top 5 --json`)

```bash
find.mjs --project . --query "OCR"            # ① → 후보 15개 (일치 15)
find.mjs --project . --query "웹 접근성 검사"  # ② → 후보 1개 (일치 1)
find.mjs --project . --query "웹 크롤링"       # ③ → 후보 83개 (일치 81)
```

**4단계 — 판정 (카탈로그 1,692개 · 2026-12-27 00:55 UTC 동기화 기준)**

- ① 채택 `naptha/tesseract.js` (JavaScript 언어 일치). 탈락: PaddleOCR·EasyOCR(Python, 브라우저 불가), tesseract(C++ 엔진 — 브라우저용 래퍼가 tesseract.js), ddddocr(캡차용·2026-03-10 푸시)
- ② 채택 `dequelabs/axe-core`. 탈락 없음(후보 1개)
- ③ 채택 `apify/crawlee`(TypeScript, Node.js — GitHub Actions 스케줄러에서 실행). 탈락: `NaiboWang/EasySpider`(AGPL-3.0 **소스 공개 조건**, `conditionalLicense=true`), `lorien/awesome-web-scraping`(도구가 아닌 목록, `※ CC-BY-4.0: 출처 표시 시 상업 사용 가능`), `scrapy/scrapy`·`scrapyrt`(Python)

**5단계 — 출력 (축약)**

```markdown
## 이 프로젝트에 맞는 오픈소스 (K-OSS Directory 1,692개 · 2026-12-27 00:55 UTC 동기화 기준)

프로젝트 파악: 다회권 중도 해지 때 기준 환급액·조항 판별·요청 문구 초안을 보여 주는 모바일 퍼스트 PWA — JavaScript(프레임워크 없음, 의존성 0) · Node `server.mjs` · Cloudflare Worker · Claude API
탐색한 축: ① 로컬 OCR 폴백 ② 접근성 자동 검사 ③ 법령·고시 개정 감시 크롤링

### ① 로컬 OCR 폴백
1. **naptha/tesseract.js** — ★ 38.9k · JavaScript · Apache-2.0 (상업 무료)
   - **붙일 위치**: `public/js/app.js`의 `onPhotoButtonClick()`이 준비 중 시트(`openPhotoSoonSheet`)로 빠지는 분기 — AI 키가 없어도 브라우저에서 가린 이미지의 글자를 읽어 금액 계산 시트를 채운다
   - **왜 맞나 · 주의점**: 검색어 'ocr' 일치 · 언어 일치(JavaScript) · **최근 3개월 밖 푸시(2026-05-17)** → 최신 버전·한국어 학습 데이터 크기는 직접 확인 필요
   - **링크**: https://github.com/naptha/tesseract.js

### ② 접근성 자동 검사
1. **dequelabs/axe-core** — ★ 8.1k · HTML · MPL-2.0 (상업 무료)
   - **붙일 위치**: `tests/verify.mjs`의 Playwright 390×844 화면 검증 단계 — 결과 화면·동의 모달을 axe로 검사한다
   - **왜 맞나 · 주의점**: 검색어 '웹'·'접근성'·'검사' 일치 · 최근 3개월 푸시 · 상업 무료 (언어 일치 없음: HTML — 테스트에 주입해 쓰는 도구라 문제없음)
   - **링크**: https://github.com/dequelabs/axe-core

### ③ 법령·고시 개정 감시 크롤링
1. **apify/crawlee** — ★ 26.9k · TypeScript · Apache-2.0 (상업 무료)
   - **붙일 위치**: 새 스케줄 워크플로(`.github/workflows/…`) — `rules/{clinic,skincare}.json`의 `legal_basis` 근거 페이지를 주기적으로 받아 변경을 감지한다 (Worker에는 cron이 없고, Crawlee는 Node.js 전용이라 Actions에서 돌린다)
   - **왜 맞나 · 주의점**: 검색어 '웹'·'크롤링'→crawling · 언어 유사(JavaScript→TypeScript) · 최근 3개월 푸시 · 상업 무료
   - **링크**: https://github.com/apify/crawlee

**다음 행동**: ② axe-core부터 — 이미 있는 `tests/verify.mjs` Playwright 단계에 검사 한 줄을 붙이는 것부터 시작한다.
```

## 문제 해결

| 증상 | 대처 |
|---|---|
| `--project`가 아무것도 못 찾음 | 매니페스트(`package.json` 등)나 README가 없는 폴더다. 1단계는 직접 코드를 읽고, `--query`만으로 검색하라고 안내한다 |
| `⚠️ 의존성·프레임워크가 없는 프로젝트라...` 저신뢰 경고 | 의존성·프레임워크 신호가 0개다. 결과를 그대로 추천하지 말고 2단계의 축별 `--query`를 반드시 실행한다 |
| 결과 0개 | `카탈로그에 해당 어휘로 일치하는 저장소가 없습니다` 안내를 따져 영문 키워드·상위 개념·짧은 1~2단어로 최대 2회 재질의한다. 그래도 없으면 그 축은 "K-OSS 카탈로그에 없음"으로 기록한다 |
| 상위 5개가 전부 잡음 | 목적·런타임이 안 맞는 항목이 섞인 것이다. 4단계 체크리스트로 탈락시키고, 필요하면 재질의한다. 억지로 대체 추천하지 않는다 |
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
- 배율: 언어 일치 ×1.20(유사 ×1.10), 최근 3개월 푸시 ×1.10, 상업 무료 ×1.15, 소스 공개 조건 ×0.80(`--include-copyleft`면 없음), 비상업 전용 ×0.80(항상), 보관됨 ×0.50, 이미 의존성에 있는 라이브러리 ×0.50.
