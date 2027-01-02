# K-OSS Directory

**🔗 라이브 사이트 — [k-oss-directory.pages.dev](https://k-oss-directory.pages.dev)**

**실무에 붙는 오픈소스, 글로벌과 한국을 한 화면에서.**

GitHub Explore는 트렌딩만 보여주고, 쓸 만한 프로젝트는 언어 장벽·라이선스 불안·실행 장벽·관리 중단 때문에 매번 검색에서 걸러집니다.
K-OSS Directory는 **해외 인디 개발자·소규모 팀의 프로젝트와 한국 팀·개인 개발자의 저장소**를 같은 기준으로 모아, 실무에 바로 붙일 수 있는지 다섯 가지 기준으로 판정해 카드 한 장에 보여줍니다.

## 이렇게 판정합니다

- 🌍 **글로벌 + 한국** — 해외 개인·소규모 팀이 만든 실무 오픈소스와 한국 팀·기업·개인 개발자 저장소를 함께, 사람이 검수해 넣습니다.
- 📘 **한국어 문서** — `README.ko.md` 같은 번역본 존재 여부와 README 한글 비중으로 자동 판정합니다.
- ⚖️ **상업 무료 라이선스** — MIT·Apache-2.0·BSD·ISC·MPL-2.0·OFL-1.1·CC-BY-4.0(출처 표시 시) 등 SPDX 허용 목록과 대조합니다. AGPL·GPL·LGPL처럼 상업 사용은 되지만 수정본 배포·네트워크 서비스 제공 시 소스 공개 의무가 붙는 라이선스와 CC-BY-SA-4.0(출처 표시·동일 조건 변경허락), LICENSE 원문으로 확인한 혼합 카피레프트는 `소스 공개 조건` 배지로 따로 표시해 넣습니다. SPDX 표준은 아니지만 LICENSE 원문을 확인해 상업 사용이 가능하다고 판정한 조건부·자체·모델 라이선스(MIT + Commons Clause 1.0, Sustainable Use License 1.0, Open WebUI License, Remotion License, Kimi K3 License 등)는 정확한 이름을 `curated` 값으로 넣고 핵심 제한을 요약의 `※` 문구에 적습니다. 루트에 LICENSE 파일이 없고 README에만 자유 라이선스를 표기한 저장소(CC0-1.0·MIT·CC-BY-4.0·ISC·BSD 등)도 README 표기를 `curated` 값으로 넣고 `※ 루트 LICENSE 파일 없음` 주의 문구를 붙입니다. README 배지에만 CC-BY-SA-4.0을 표기한 저장소(`OlivierLaflamme/Cheatsheet-God`)는 `소스 공개 조건`으로 넣습니다. 비영리·연구 전용 라이선스(CC-BY-NC·NPOSL-3.0·Qwen Research License·MiniMax Non-Commercial·커스텀 비상업 라이선스)는 `상업 무료`로도 `소스 공개 조건`으로도 넣지 않고, `{라이선스} · 비상업 전용` 배지와 `※ 비상업 전용` 주의 문구로 따로 수록합니다(2026-12-28 사용자 승인). SSPL처럼 서비스 제공 자체를 제한하는 라이선스는 넣지 않습니다.
- 🐳 **Docker 실행** — 루트 `Dockerfile`·공식 이미지 여부를 확인하고, `최근 3개월` 푸시 필터를 함께 제공합니다.
- 🧩 **MCP · 스킬** — MCP 서버·클라이언트(`mcp`·`mcp-server`·`model-context-protocol` 토픽, 이름이 `-mcp`로 끝나는 저장소)와 코딩 에이전트용 스킬·플러그인(`agent-skills`·`claude-code-plugin` 같은 토픽, 소개·설명의 'Claude Code 플러그인')을 한 칩으로 골라 봅니다. 플러그인 구조를 쓰는 일반 프레임워크(oh-my-zsh·eslint·stackflow)와 MCP를 설치 수단으로만 언급하는 도구는 넣지 않습니다.

화면에서는 이 다섯 가지를 카드 한 장에 담고, 검색·카테고리·필터·정렬이 즉시 반영됩니다. 목록은 **24개씩 먼저 보여 주고 `더 보기 (N개 남음)` 버튼으로 이어서 펼칩니다**. 검색은 한·영 유의어 사전과 BM25 관련도 점수로 돌아갑니다. `화면`이라고만 쳐도 `ui`·`ux`·`컴포넌트`·`프론트엔드` 항목이 관련도 순으로 올라오고, `-`·`_`·`/`·공백을 모두 구분자로 봐서 `k-ui-ux`를 쳐도 `k-style-ui-ux`가 바로 나옵니다. 카드마다 `git clone` 명령을 복사할 수 있고, 라이트/다크 모드 선택은 `localStorage`에 남습니다. 모바일 360px에서도 상세 모달은 헤더·하단 버튼이 고정되고 본문만 스크롤되어 `GitHub 열기`가 가려지지 않습니다. 본문 글꼴은 Pretendard이고, 본문 대비는 라이트·다크 모두 4.5:1 이상입니다.

https://github.com/user-attachments/assets/16a8df87-aa09-4ad4-adfe-f3b13acfa962

<p align="center"><sub>1/3 검색(<code>화면</code>) → 2/3 카드의 상업 무료·라이선스 판정 → 3/3 <code>MCP · 스킬</code> 필터 (실제 사이트 화면 28초, 30fps)</sub></p>

<details>
<summary>모바일 화면 보기 (360px)</summary>
<p>
  <img src="docs/screenshots/home-360.png" alt="모바일 탐색 화면 — 아바타와 MCP · 스킬 필터" width="230">
  <img src="docs/screenshots/sort-360.png" alt="모바일 정렬 드롭다운" width="230">
  <img src="docs/screenshots/detail-360.png" alt="모바일 상세 모달 — OPEN ISSUES 쉼표·MCP · 스킬 배지·하단 버튼 고정" width="230">
</p>
</details>

## 수록 현황

**1,732개 저장소** — 상업 무료 1,546개(조건부·자체·모델 라이선스 32개와 README에만 자유 라이선스를 표기한 24개 포함, 요약에 `※` 주의 문구) · 소스 공개 조건 177개(AGPL·GPL·LGPL·CC-BY-SA-4.0·혼합 카피레프트, 전부 요약에 `※` 주의 문구) · 비상업 전용 9개(CC-BY-NC·NPOSL-3.0·Qwen Research License·MiniMax Non-Commercial·DrissionPage Non-Commercial·커스텀 비상업 라이선스, 요약에 `※` 주의 문구)입니다. 한국어 문서 118 · Docker 289 · 최근 3개월 푸시 1,165 · MCP·스킬 276 · 보관됨 8 (2026-12-25 별표 누락 감사 C3 카피레프트 168개 추가, 2026-12-26 마무리 정비로 404 `techinz/browsers-benchmark` 제거·`OlivierLaflamme/Cheatsheet-God` 소스 공개 조건 수록, 2026-12-26 이슈 #14·#15·#16 제보 3건 수록, 2026-12-26 `legalize-kr` 3종 수록, 2026-12-27 `niivue/niivue` → `niivue/mono` 교체와 지도·음성·SwiftUI 5개 수록, 2026-12-28 GitHub Trending 10개(`lusor-ai/lusor`·`immich-app/immich` 포함)와 비영리·연구 전용 9개 수록, 2026-12-29 GitHub Trending 2개(`thisnick/agent-wechat`·`Gamer92000/echo-dot-assist`) 수록, 2026-12-30 GitHub Trending 2개(`infiniflow/ragflow`·`shinyobjectz/raea`) 수록, 2026-12-31 GitHub Trending 3개(`cursor/plugins`·`OpenBMB/VoxCPM`·`physicsdolphin/nv-uefi-unlocker`) 수록, 2027-01-01 GitHub Trending 5개(`bytedance/deer-flow`·`OpenBMB/MiniCPM-o`·`soxoj/maigret`·`ccch1mneyyy/dsh-Go`·`KeygraphHQ/shannon`) 수록, 2027-01-02 GitHub Trending 4개(`t8y2/motty`·`AlexsJones/llmfit`·`google/osv-scanner`·`huggingface/speech-to-speech`) 수록, 메타데이터는 2027-01-02 동기화 기준).

| 분류 | 프론트엔드 | AI·데이터 | 백엔드·인프라 | 개발 도구 | 학습·자료 | 합계 |
|---|---|---|---|---|---|---|
| 저장소 | 150 | 358 | 161 | 949 | 114 | 1,732 |

### 어디서 모았나

| 출처 | 후보 | 검증 통과 | 실제 수록 | 기준 |
|---|---|---|---|---|
| 기존 큐레이션(한국 팀·글로벌 인디) | — | — | 521 | 사람이 직접 검수 |
| GitHub 별표 `YunhuPark` | 1,255 | 1,083 | 1,083 | 보관 아님 + 상업 무료 라이선스 또는 소스 공개 조건 (2026-12-25 전수 감사에서 NOASSERTION 원문을 다시 읽어 표준 허용 라이선스인데 빠져 있던 54개, 조건부·자체 무료 32개 중 별표 31개, README에만 자유 라이선스를 표기한 24개, 카피레프트 168개 중 별표 165개를 수록했고, 2026-12-26 마무리 정비에서 README 배지 CC-BY-SA-4.0인 `OlivierLaflamme/Cheatsheet-God`를 소스 공개 조건으로 수록, 2026-12-28 비영리·연구 전용 9개를 비상업 전용 표시로 수록. 상업 무료·비보관인데 안 실린 별표는 0개) |
| Hacker News Show HN | Algolia API 글 3,500여 건에서 GitHub URL 1,023개 | 578 | 336 | `gh api repos/{owner}/{repo}`로 존재·비보관·상업 무료 확인 후, **스타 100+ & 최근 3년 푸시**인 인디·메이커 프로젝트 |
| Lobsters (show/hottest) | 50 | 9 | 6 | 위와 같은 기준 |
| GitHub Trending (daily·weekly·한국어) | 159 | 45 | 45 | 2026-12-25 19개에 이어 2026-12-28 10개(`Thysrael/Horizon`·`google/or-tools`·`HeyPuter/everything`·`google-gemini/demolab`·`agegr/pi-web`·`0x0funky/agent-sprite-forge`·`sergebulaev/linkedin-skills`·`yushui2022/Moltskin-Browser`·`lusor-ai/lusor`·`immich-app/immich`)와 2026-12-29 2개(`thisnick/agent-wechat`·`Gamer92000/echo-dot-assist`), 2026-12-30 2개(`infiniflow/ragflow`·`shinyobjectz/raea`), 2026-12-31 3개(`cursor/plugins`·`OpenBMB/VoxCPM`·`physicsdolphin/nv-uefi-unlocker`), 2027-01-01 5개(`bytedance/deer-flow`·`OpenBMB/MiniCPM-o`·`soxoj/maigret`·`ccch1mneyyy/dsh-Go`·`KeygraphHQ/shannon`), 2027-01-02 4개(`t8y2/motty`·`AlexsJones/llmfit`·`google/osv-scanner`·`huggingface/speech-to-speech`)를 수록 — `hacksider/Deep-Live-Cam`은 딥페이크 성격으로 제외 |
| 인스타 릴스 `homepaetion_` 'GitHub 19' | 19 | 14 | 14 | 이미 수록 5개를 뺀 추천 14개를 `gh api`로 라이선스·비보관·최근 푸시 재확인 후 수록 (2026-12-25) — 19개 모두 수록 |
| GeekNews RSS | 최근 20건 | 0 | 0 | 이미 수록·검증된 저장소뿐이라 추가 없음 |
| Reddit (`r/opensource` 등) | — | — | 0 | 네트워크에서 403(You've been blocked by network security)으로 접근 불가 — 다음에 다시 시도 |

별표에서 뺀 것(2026-12-25 전수 감사 기준, C3 수록 후·2026-12-26 마무리 정비·2026-12-28 비영리 9개 수록 반영): 별표 1,255개 중 사이트에 실린 것은 1,083개(별표 경로 1,047개 + 다른 경로로 먼저 실린 36개)이고, 안 실린 172개는 카피레프트 0개(별표 카피레프트 165개는 전부 수록), 비표준·사용 제한 라이선스 0개, 라이선스 없음 115개, 보관됨 51개, 비영리·지역 제한·전용 등 6개입니다. 상업 무료·비보관인데 안 실린 별표는 없습니다.
2026-12-25 별표 누락 감사에서 GitHub API가 `NOASSERTION`으로 읽은 LICENSE 원문을 다시 읽어 표준 허용 라이선스로 확인된 54개를 수록했습니다(모두 `licenseSource: curated`). 이 중 일부 폴더에 별도 라이선스가 있는 7개(`Stirling-Tools/Stirling-PDF`·`chatwoot/chatwoot`·`langfuse/langfuse`·`mastra-ai/mastra`·`sinaptik-ai/pandas-ai`·`termux/termux-packages`·`NVIDIA/TensorRT-LLM`)는 기존 `fastrepl/anarlog`처럼 요약 끝에 `※` 주의 문구를 붙였습니다. `meta/muse-gadget-sdk`는 GitHub API가 읽은 `Apache-2.0`을 그대로 썼고, `modelcontextprotocol/servers`·`f/prompts.chat`·`python-trio/trio`·`kando-menu/kando`처럼 코드·데이터에 다른 라이선스가 섞인 항목은 요약에 그 사실을 적었습니다.
2026-12-25 같은 감사에서 조건부·자체 무료 C2 32개를 모두 수록했습니다. 31개는 별표 경로, `Jakubantalik/transitions.dev`는 Trending 경로입니다. GitHub API가 `NOASSERTION`으로 읽은 27개는 LICENSE 원문을 확인해 `licenseSource: curated`와 정확한 라이선스 이름을 넣었고, API가 읽은 CC-BY-4.0 3개(`microsoft/OmniParser`·`EdOverflow/can-i-take-over-xyz`·`bugcrowd/bugcrowd_university`)와 WTFPL 2개(`ThoughtfulDev/EagleEye`·`51x/WHP`)는 `github` 감지 값을 그대로 썼습니다. 32개 모두 요약 끝에 `※` 주의 문구를 달았고, `open-webui/open-webui`와 `code-yeongyu/oh-my-openagent`는 루트 `README.ko.md`가 있어 한국어 문서로 자동 판정됐습니다. 모델 라이선스 8개(`NVIDIA/cosmos` OpenMDW-1.1, `facebookresearch/sam3` SAM License, `facebookresearch/dinov3` DINOv3 License, `MoonshotAI/Kimi-K2`·`Kimi-K2.5` Modified MIT, `MoonshotAI/Kimi-K3` Kimi K3 License, `meta-llama/llama-models` Llama Community License, `Stability-AI/stable-fast-3d` Stability AI Community License)는 각 원문의 사용 조건을 요약했습니다.
2026-12-25 같은 감사 C4(라이선스 칸이 비어 있던 141개)에서는 README에만 자유 라이선스를 표기한 25개를 검토해 24개를 수록했습니다(모두 `licenseSource: curated`, 요약 끝에 `※` 주의 문구). `codecrafters-io/build-your-own-x`(CC0 1.0)·`alex/what-happens-when`(CC0)·`webpro/awesome-dotfiles`(CC0)·`multica-ai/andrej-karpathy-skills`·`vercel-labs/agent-skills`·`cellebrite-labs/ghidra-rpc`·`k4m4/dcipher-cli`·`TeamHG-Memex/autopager`·`psychosomat/ShiUI`(ISC) 등은 README·패키지 표기를 그대로 적었고, `trustedsec/social-engineer-toolkit`은 루트가 아닌 `readme/LICENSE`의 BSD-3-Clause를 확인했습니다. `MoonshotAI/Kimi-Audio`는 Qwen 파생 코드 Apache-2.0·나머지 MIT, `jofpin/trape`는 코드 MIT·내용 CC-BY-3.0으로 적었습니다. `OlivierLaflamme/Cheatsheet-God`는 README 배지의 CC-BY-SA-4.0(동일 조건 재배포)이라 그때는 제외했고, `soxoj/tiktok-scraper`는 `drawrowfly/tiktok-scraper`의 포크라 요약에 그 사실을 적었습니다. 이어서 C3에서 CC-BY-SA-4.0을 `소스 공개 조건`으로 정식 분류한 뒤, 2026-12-26 마무리 정비에서 `OlivierLaflamme/Cheatsheet-God`도 `소스 공개 조건`(`licenseSource: curated`, 요약 끝 `※ 루트 LICENSE 파일 없음, README 배지에 CC-BY-SA-4.0 표기(출처 표시·동일 조건 변경허락 의무).`)으로 수록했습니다. 같은 정비에서 `techinz/browsers-benchmark`는 GitHub 조회가 404(계정 삭제·비공개 전환)라 `data/repos.json`에서 제거했습니다.
2026-12-25 같은 감사 C3(카피레프트 168개)를 전부 수록했습니다. AGPL-3.0 33개(API 감지 27 · 원문 확인 6), GPL-3.0·GPL-2.0 116개(API 107 · 원문 9), LGPL 10개(API 8 · 원문 2), CC-BY-SA-4.0 7개(API 4 · 원문 3), 혼합 카피레프트 2개(원문 확인)(`sensepost/mana` BSD + GPL-3.0 + CC-BY-SA-4.0, `barseghyanartur/tld` GPL-2.0 / LGPL-2.1 / MPL-1.1 중 선택)입니다. 모두 `commercialUse: false`·`conditionalLicense: true`로 넣어 `상업 무료`(당시 1,515개)에는 한 개도 섞이지 않았고, 카드에는 `AGPL-3.0 · 소스 공개 조건` 같은 조건 배지가 붙습니다. GitHub API가 `NOASSERTION`으로 읽은 22개는 LICENSE 원문을 확인해 `licenseSource: curated`로 정확한 라이선스 값(`AGPL-3.0 + MIT`(Cap), `GPL-3.0 + MIT`(serena), `AGPL-3.0 + MPL-2.0`(HeadlessX), `LGPL-2.1`(FFmpeg·python-nameparser), `GPL-2.0`(blender·pyinstaller) 등)을 넣었고, API가 읽은 146개는 `github` 감지 값을 그대로 썼습니다. 168개 모두 요약 끝에 라이선스별 `※` 주의 문구(AGPL·GPL·LGPL·CC-BY-SA·혼합)를 달았습니다. 165개는 별표 경로, `Ray-lea/Argus`·`horizon-rust/horizon`·`openhackai/OpenHack` 3개는 Trending 후보(2026-12-23) 경로입니다. `Ray-lea/Argus`는 루트가 아니라 `readme/README.ko.md`에 한국어 문서가 있어 `koreanDocs: true`(curated)로 반영했습니다.
2026-12-28 GitHub Trending 후보 10개를 수록했습니다. `Thysrael/Horizon`(MIT·AI 뉴스 레이더)·`google/or-tools`(Apache-2.0·조합 최적화)·`HeyPuter/everything`(MIT·웹 앱 재구현 모노레포)·`google-gemini/demolab`(Apache-2.0·Gemini 에이전트 스킬)·`agegr/pi-web`(MIT·pi 웹 UI)·`0x0funky/agent-sprite-forge`(MIT·2D 게임 아트 스킬)·`sergebulaev/linkedin-skills`(MIT·LinkedIn 스킬 12종)·`yushui2022/Moltskin-Browser`(MIT·안티디텍트 브라우저)·`lusor-ai/lusor`(혼합)·`immich-app/immich`(AGPL-3.0)입니다. `hacksider/Deep-Live-Cam`은 딥페이크 성격으로 제외했습니다. `lusor-ai/lusor`는 `AGPL-3.0 + MIT` 혼합(`apps/android-engine`·`apps/android-app`은 AGPL-3.0-only, 루트·packages·crates는 MIT, `apps/ios-wda`는 BSD-3-Clause)으로 `licenseSource: curated`·`소스 공개 조건`이고, `immich-app/immich`는 AGPL-3.0 `소스 공개 조건`입니다. 한국어 문서로 `0x0funky/agent-sprite-forge`(루트 `README.ko.md`)·`lusor-ai/lusor`(루트 `README.ko.md`)·`immich-app/immich`(`readme_i18n/README_ko_KR.md`) 3개를 curated로 확인했고, 선택적 외부 솔버 래퍼(`google/or-tools`)·하위 앱 별도 라이선스 가능성(`HeyPuter/everything`)·모델 약관(`0x0funky/agent-sprite-forge`)·유료 Claude 플랜(`sergebulaev/linkedin-skills`)·상표 정책(`yushui2022/Moltskin-Browser`)은 요약 끝에 주의를 적었습니다.
2026-12-28 같은 날 사용자 승인으로 별표 누락 감사 C5 비영리·연구 전용 9개를 `비상업 전용` 주의 표시로 수록했습니다. `NirDiamant/RAG_Techniques`·`NirDiamant/agents-towards-production`(커스텀 비상업 전용), `realpython/python-guide`(CC-BY-NC-SA-3.0), `g1879/DrissionPage`(개인·비영리만 허용), `facebookresearch/co-tracker`(CC-BY-NC-4.0), `QwenLM/Qwen-Image-2.1`(Qwen Research License), `darklow/django-suit`(CC-BY-NC-3.0), `scrapfly/Antibot-Detector`(NPOSL-3.0), `MiniMax-AI/MiniMax-M2.7`(Non-Commercial License)입니다. 모두 `commercialUse: false`·`conditionalLicense: false`·`nonCommercial: true`(LICENSE 원문 확인 `curated`)로 넣어 `상업 무료`·`소스 공개 조건`과 따로 분류했고(카드에는 `{라이선스} · 비상업 전용` 배지), 요약 끝에 `※ 비상업 전용` 문구를 달았습니다. `scrapfly/Antibot-Detector`는 루트가 아닌 `docs/README.ko.md`에 한국어 문서가 있어 `koreanDocs: true`(curated)로 반영했습니다. `Tencent-Hunyuan/Hunyuan3D-2`·`Tencent-Hunyuan/HunyuanVideo`·`hacksider/Deep-Live-Cam`은 수록하지 않았습니다.
2026-12-29 GitHub Trending 후보 2개를 수록했습니다. `thisnick/agent-wechat`(MIT·Rust·위챗 비공식 데스크톱·CLI·API 클라이언트)과 `Gamer92000/echo-dot-assist`(MIT·C·아마존 에코를 홈어시스턴트 로컬 음성 위성으로 바꾸는 `hassmic` 데몬)입니다. `thisnick/agent-wechat`은 비공식 클라이언트라 위챗 약관상 계정이 제한될 수 있고, `Gamer92000/echo-dot-assist`는 부트로더 언락·벽돌 위험, AI가 쓴 미감사 코드, `freeaptx`(LGPL-2.1) 정적 링크를 요약 끝 `※` 주의 문구로 적었습니다. 두 저장소 모두 한국어 문서·Docker는 없습니다.
2026-12-30 GitHub Trending 후보 2개를 수록했습니다. `infiniflow/ragflow`(Apache-2.0·Go·심층 문서 이해 기반 RAG 엔진이자 에이전트 네이티브 데이터베이스)와 `shinyobjectz/raea`(FSL-1.1-ALv2·TypeScript·Rust/Bevy로 TSX 영상·모션 그래픽·3D·게임을 내 GPU에서 렌더하는 엔진)입니다. `infiniflow/ragflow`는 공개 코드가 Apache-2.0이지만 엔터프라이즈 에디션(EE)·클라우드(cloud.ragflow.io)는 별도 유료라는 점을, `shinyobjectz/raea`는 앱·엔진은 무료이고 Pro/Team 클라우드 기능은 별도 유료이며 라이선스가 FSL-1.1-ALv2(경쟁 제품 금지, 각 버전 2년 뒤 Apache-2.0 전환)라는 점을 요약 끝 `※` 주의 문구로 적었습니다. `infiniflow/ragflow`는 루트 `README_ko.md`로 한국어 문서, 루트 `Dockerfile`로 Docker 판정을 curated로 확인했고, `shinyobjectz/raea`는 한국어 문서·Docker가 없습니다.
2026-12-31 GitHub Trending 후보 3개를 수록했습니다. `cursor/plugins`(MIT·TypeScript·Cursor 공식 플러그인 규격·마켓플레이스 저장소, 최상위 17개 + `third_party/` 601개 = 618개 플러그인)와 `OpenBMB/VoxCPM`(Apache-2.0·Python·토크나이저 없이 연속 음성 표현을 확산 자기회귀로 생성하는 TTS VoxCPM2, 2B·한국어 포함 30개 언어·음성 디자인·음성 복제·48kHz·Docker), `physicsdolphin/nv-uefi-unlocker`(GPL-2.0·Rust·UEFI 드라이버 로드 전 단계에서 NVIDIA RTX 20/30/40·GTX 16 반속 텐서 경로를 푸는 도구)입니다. `cursor/plugins`는 루트 `LICENSE` 파일이 없어 README의 `## License: MIT` 표기와 트리 내 플러그인별 LICENSE 619개 원문을 직접 확인해 `licenseSource: curated`로 넣었고, 루트 LICENSE 없음·외부 MCP 커넥터 로그인 필요를 요약 끝 `※` 주의 문구로 적었습니다. `OpenBMB/VoxCPM`은 코드·가중치 모두 Apache-2.0이고 음성 복제 악용(사칭·사기·허위정보) 금지 명시를, `physicsdolphin/nv-uefi-unlocker`는 GPL-2.0 `소스 공개 조건`과 NVIDIA 비공식 개조(보증·안정성·Secure Boot·전력/온도·내장 디스크 설치 시 잔류) 주의를 요약 끝 `※` 문구로 적었습니다. `OpenBMB/VoxCPM`은 루트가 아닌 `docker/Dockerfile`·`docker/docker-compose.yml`이 있어 Docker를 curated로 확인했고, 세 저장소 모두 한국어 문서는 없습니다. `anhao/ai-pose-gallery-zh`는 사용자 선택으로, `hacksider/Deep-Live-Cam`·`togg53192-cmd/jailbreaks`는 제외했습니다.
2027-01-01 GitHub Trending 후보 5개를 수록했습니다. `bytedance/deer-flow`(MIT·Python·서브에이전트·메모리·샌드박스·스킬로 조사·코딩·제작 같은 장기 작업을 처리하는 슈퍼에이전트 하네스 DeerFlow 2.0, 한국어 README `README_ko.md`·Docker), `OpenBMB/MiniCPM-o`(Apache-2.0·Python·보고·듣고·말하면서 생각하고 행동하는 옴니모달 모델 MiniCPM-o 5.5, 35B-A3B MoE·vLLM·vLLM-Omni·SGLang-Omni·llama.cpp 지원), `soxoj/maigret`(MIT·Python·3만 개 이상 사이트에서 사용자명으로 계정 흔적을 찾는 OSINT CLI·웹 UI, Docker), `ccch1mneyyy/dsh-Go`(AGPL-3.0·Dart·DeepSeek Harness와 Claude Code·Codex·Antigravity·Gemini CLI 등을 모바일·데스크톱에서 쓰는 Flutter 커뮤니티 클라이언트, 한국어 README `README.ko.md`), `KeygraphHQ/shannon`(AGPL-3.0·TypeScript·소스 코드를 분석해 실제 익스플로이트로 취약점을 증명하는 자율 AI 모의침투 테스트 도구, Docker)입니다. `ccch1mneyyy/dsh-Go`는 비공식 커뮤니티 클라이언트이고 코어 AGPL-3.0에 `sdk/`·`examples/` MIT가 섞여 있으며 이름·로고·마스코트는 AGPL에서 제외(수정 배포 시 별도 에셋 필요)·저장소 약 1.4GB라는 점을, `KeygraphHQ/shannon`은 같은 엔진 기반의 유료 Keygraph Pro($50/개발자·월)·Enterprise 상용 에디션이 별도 존재하고 소유하거나 서면 승인받은 대상에만 실행해야 한다는 점을 요약 끝 `※` 주의 문구로 적었습니다. `soxoj/maigret`은 OSINT 개인 식별 정보 수집 용도(교육·합법 목적만, 이용자 책임)·사이트별 조회 유지보수 필요·유료 사설 DB·API 별도를, `OpenBMB/MiniCPM-o`는 코드·가중치 모두 Apache-2.0과 컴퓨터 조작(CUA)이 아직 단독 미지원이라는 점을 요약에 적었습니다. `bytedance/deer-flow`는 루트 `README_ko.md`, `ccch1mneyyy/dsh-Go`는 루트 `README.ko.md`로 한국어 문서를 확인했고, `bytedance/deer-flow`는 루트가 아닌 `docker/docker-compose-*.yaml`이 있어 Docker를 curated로, `soxoj/maigret`·`KeygraphHQ/shannon`은 루트 `Dockerfile`로 Docker를 감지했습니다(`OpenBMB/MiniCPM-o`는 데모용 `web_demos/`의 Dockerfile만 있어 Docker 아님으로 판정). `anhao/ai-pose-gallery-zh`·`hacksider/Deep-Live-Cam`·`togg53192-cmd/jailbreaks`는 제외했습니다.
2027-01-02 GitHub Trending 후보 4개를 수록했습니다. `t8y2/motty`(Apache-2.0·Go·SSH 터미널·SFTP·포트 포워딩·VNC/RDP·AI 어시스턴트·MCP를 한 창에 모은 Go 네이티브 SSH 클라이언트, 브라우저 빌드는 Docker 이미지로 실행), `AlexsJones/llmfit`(MIT·Rust·PC의 CPU·RAM·GPU·VRAM을 감지해 잘 돌아가는 오픈소스 LLM과 양자화 방식을 추천하는 TUI·CLI, Docker), `google/osv-scanner`(Apache-2.0·Go·OSV.dev 기반 의존성·OS 패키지·컨테이너 이미지 취약점 스캐너, 라이선스 점검·Guided Remediation·GitHub Action·Docker 이미지), `huggingface/speech-to-speech`(Apache-2.0·Python·API 키 없이 로컬에서 도는 음성 에이전트 파이프라인, OpenAI Realtime 프로토콜 호환·Docker Compose)입니다. `t8y2/motty`는 Apache-2.0이지만 Motty 이름·로고는 라이선스에서 제외(수정 배포 시 별도 에셋 필요)되고 RDP 코어가 MIT `gopher-rdp` 수정본·서드파티 아이콘은 각자 라이선스라는 점을, `huggingface/speech-to-speech`는 저장소 코드는 Apache-2.0이나 선택 TTS 백엔드 일부 가중치(OmniVoice, Pocket TTS 페르시아어, Phonon 40M)가 비상업(CC-BY-NC)이고 기본 파이프라인(Silero VAD MIT, Parakeet TDT v3 CC-BY-4.0, Qwen3.5-4B/Qwen3-TTS Apache-2.0)은 상업 가능하다는 점을 요약 끝 `※` 주의 문구로 적었습니다. `t8y2/motty`는 GitHub 토픽 `docker`, `AlexsJones/llmfit`·`huggingface/speech-to-speech`는 루트 `Dockerfile`로 Docker를 자동 감지했고, `google/osv-scanner`는 루트에 Dockerfile이 없지만 `ghcr.io/google/osv-scanner` 컨테이너 이미지를 배포하고 GitHub Action용 `action.dockerfile`이 있어 Docker를 curated로 확인했습니다. 네 저장소 모두 한국어 문서는 없고, `AlexsJones/llmfit`은 GitHub 토픽 `skill`과 `skills/llmfit-advisor/SKILL.md`가 있어 `MCP · 스킬`로 자동 판별됩니다. `anhao/ai-pose-gallery-zh`·`hacksider/Deep-Live-Cam`·`togg53192-cmd/jailbreaks`는 제외했습니다.
2026-12-23 GitHub Trending 추가분 중 `fastrepl/anarlog`은 저장소 루트가 MIT이지만 `enterprise/` 폴더는 별도 상용 라이선스(오픈소스 아님)라 요약에 주의를 표기했습니다.
2026-12-25 인스타 릴스 'GitHub 19' 19개를 모두 수록했습니다. 처음 허용 목록 밖이라 제외했던 `heydamir/unslop`(CC-BY-4.0, 출처 표시 시 상업 사용 가능)은 허용 목록에 추가했고, `DavidHDev/canvas-ui`(MIT + Commons Clause 1.0, 상업 앱 사용 가능·부품 자체 판매·재배포 금지)와 `greensock/GSAP`(GreenSock Standard "No Charge" License, 상업 사용 무료·경쟁 빌더 사용 제한)는 라이선스 원문을 확인한 `curated` 값으로 정확한 이름과 주의 문구를 달아 수록했습니다.
2026-11-30에 인스타 트렌딩·클로드 스킬 게시물에서 확인한 13개 중 `multica-ai/andrej-karpathy-skills`·`anthropics/skills`는 LICENSE 파일이 없어 제외했습니다(별표는 유지). `Tencent/LoopForge`는 GitHub가 NOASSERTION으로 읽지만 LICENSE 원문이 MIT라 큐레이션 값으로 넣었습니다.
커뮤니티에서 뺀 것: 존재하지 않음 15개, 보관 21개, 비상업 라이선스 283개, 확인 실패 95개, 스타 100 미만 또는 3년 이상 방치 245개.
별점·최근 푸시 같은 수치는 `public/data/catalog.json`이 매일 갱신하므로, 최신 값은 사이트에서 보는 편이 정확합니다.

<details>
<summary>스타 상위 25개 (2026-11-26 기준)</summary>

| 저장소 | 만든 곳 | 분류 | ★ | 라이선스 | 한국어 문서 |
|---|---|---|---|---|---|
| [sindresorhus/awesome](https://github.com/sindresorhus/awesome) | Sindre Sorhus | 학습·자료 | 543k | CC0-1.0 |   |
| [morluto/rea](https://github.com/morluto/rea) | morluto | 개발 도구 | 478.7k | MIT |   |
| [openclaw/openclaw](https://github.com/openclaw/openclaw) | openclaw | AI·데이터 | 395.2k | MIT |   |
| [mattpocock/skills](https://github.com/mattpocock/skills) | mattpocock | 개발 도구 | 333k | MIT |   |
| [obra/superpowers](https://github.com/obra/superpowers) | obra | 개발 도구 | 326.8k | MIT |   |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) | affaan-m | 개발 도구 | 310.8k | MIT |   |
| [practical-tutorials/project-based-learning](https://github.com/practical-tutorials/project-based-learning) | practical-tutorials | 학습·자료 | 290.5k | MIT |   |
| [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) | 딥시크 | 개발 도구 | 287.2k | MIT |   |
| [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | NousResearch | AI·데이터 | 266.2k | MIT |   |
| [trimstray/the-book-of-secret-knowledge](https://github.com/trimstray/the-book-of-secret-knowledge) | trimstray | 학습·자료 | 261.4k | MIT |   |
| [TheAlgorithms/Python](https://github.com/TheAlgorithms/Python) | TheAlgorithms | 학습·자료 | 226.5k | MIT |   |
| [ossu/computer-science](https://github.com/ossu/computer-science) | OSSU | 학습·자료 | 211.6k | MIT |   |
| [yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp) | yt-dlp | 개발 도구 | 210.8k | Unlicense |   |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | DietrichGebert | 개발 도구 | 198.8k | MIT |   |
| [microsoft/markitdown](https://github.com/microsoft/markitdown) | Microsoft | AI·데이터 | 198.5k | MIT |   |
| [trekhleb/javascript-algorithms](https://github.com/trekhleb/javascript-algorithms) | Oleksii Trekhleb | 학습·자료 | 196.8k | MIT | ✅ |
| [avelino/awesome-go](https://github.com/avelino/awesome-go) | avelino | 학습·자료 | 196k | MIT |   |
| [ohmyzsh/ohmyzsh](https://github.com/ohmyzsh/ohmyzsh) | ohmyzsh | 개발 도구 | 190.9k | MIT |   |
| [ollama/ollama](https://github.com/ollama/ollama) | Ollama | AI·데이터 | 188.2k | MIT |   |
| [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) | msitarzewski | AI·데이터 | 170.3k | MIT |   |
| [huggingface/transformers](https://github.com/huggingface/transformers) | Hugging Face | AI·데이터 | 169.3k | Apache-2.0 |   |
| [langflow-ai/langflow](https://github.com/langflow-ai/langflow) | langflow-ai | AI·데이터 | 157k | MIT |   |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | nextlevelbuilder | 개발 도구 | 154.3k | MIT | ✅ |
| [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | Graphify-Labs | 개발 도구 | 153.5k | Apache-2.0 |   |
| [github/spec-kit](https://github.com/github/spec-kit) | github | 개발 도구 | 151.4k | MIT | ✅ |

</details>

## 저장소 구조

```
data/repos.json              # 사람이 관리하는 큐레이션 원본 (무엇을 넣을지·분류·한 줄 소개)
public/                      # 배포되는 정적 사이트 (빌드 없음)
  index.html · styles.css · app.js
  lib/filter.mjs             # 유의어 사전·BM25 검색·필터·정렬·페이지 나누기 (브라우저와 테스트가 함께 사용)
  data/catalog.json          # 스크립트가 만드는 생성물 (스타·라이선스·최근 푸시·판정)
scripts/
  sync_repos.mjs             # GITHUB_TOKEN으로 catalog.json 생성 (CI)
  seed_from_gh.mjs           # gh CLI로 catalog.json 생성 (로컬, 토큰 불필요)
  serve.mjs                  # 로컬 미리보기 서버
  ui_check.mjs               # 360/1280 헤드리스 브라우저 검증 + 스크린샷
  tests/                     # node --test 단위 테스트
skills/k-oss-finder/         # AI 에이전트 스킬 — 프로젝트를 읽고 맞는 오픈소스를 찾는 CLI (SKILL.md · scripts/find.mjs · find.test.mjs)
docs/workflows/sync.yml      # 일일 동기화 워크플로 (.github/workflows로 옮기면 활성화)
.github/ISSUE_TEMPLATE/submit-repo.yml   # 저장소 제보 폼
PRD.md                       # 기획서 (화면·데이터 모델·아키텍처·로드맵)
```

**운영비 0원** — 서버도 DB도 없습니다. 정적 파일 + GitHub Actions(하루 1회) + Cloudflare Pages 무료 플랜.

## 로컬에서 실행

Node 22 이상이면 됩니다. 설치할 패키지는 없습니다.

```bash
node scripts/serve.mjs                  # → http://localhost:4173
node --test scripts/tests/*.test.mjs    # 단위 테스트
```

`public/data/catalog.json`이 저장소에 포함되어 있어 바로 뜹니다. 데이터를 새로 받고 싶다면 (`gh` 로그인 상태에서):

```bash
node scripts/seed_from_gh.mjs
```

## AI 에이전트에서 쓰기 · k-oss-finder 스킬

Claude Code 같은 코딩 에이전트에게 "내 프로젝트에 맞는 오픈소스 찾아줘"라고 하면, 현재 프로젝트(`package.json`·`pyproject.toml`·`requirements.txt`·`Cargo.toml`·`go.mod`·`pubspec.yaml`·`README.md`)를 먼저 읽고 이 카탈로그(1,732개)에서 상업 무료·최근 3개월 푸시·언어 일치까지 따져 상위 3~5개를 근거와 함께 골라 주는 스킬입니다(`skills/k-oss-finder/`). Node 20 이상이면 되고 설치할 패키지는 없습니다.

**스킬로 설치 — `npx skills add`**

```bash
npx skills add YunhuPark/k-oss-directory
```

**직접 설치 — `~/.claude/skills/k-oss-finder` (Claude Code 전역)**

```bash
git clone --depth 1 https://github.com/YunhuPark/k-oss-directory.git /tmp/k-oss-directory
mkdir -p ~/.claude/skills
cp -r /tmp/k-oss-directory/skills/k-oss-finder ~/.claude/skills/k-oss-finder
```

Windows PowerShell:

```powershell
git clone --depth 1 https://github.com/YunhuPark/k-oss-directory.git "$env:TEMP\k-oss-directory"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse -Force "$env:TEMP\k-oss-directory\skills\k-oss-finder" "$env:USERPROFILE\.claude\skills\k-oss-finder"
```

**설치 없이 바로 실행**

```bash
node skills/k-oss-finder/scripts/find.mjs --project . --query "MCP 서버" --top 5
node skills/k-oss-finder/scripts/find.mjs --project . --top 5 --json
```

카탈로그는 `https://k-oss-directory.pages.dev/data/catalog.json`을 OS 임시 폴더에 6시간 캐시합니다(`--refresh`로 강제 갱신, `--catalog <path>`로 로컬 파일 사용). 옵션 전체와 추천 형식은 [`skills/k-oss-finder/SKILL.md`](skills/k-oss-finder/SKILL.md)에 있습니다.

## 저장소 추가·수정

1. `data/repos.json`의 `repos` 배열에 항목을 추가합니다.

   ```jsonc
   {
     "repo": "owner/name",          // 필수
     "vendor": "만든 곳",            // 표시용 (조직·개인·제품 이름)
     "category": "frontend",        // frontend | ai | backend | tool | learn
     "summary": "한 줄 소개",         // 한국어로 직접 씁니다
     "tags": ["React", "모달"],
     "homepage": "https://example.dev/ko/", // 선택: 직접 확인한 공식 사이트로 덮어쓸 때만
     "koreanDocs": true,            // 선택: 자동 판정을 덮어쓸 때만
     "docker": true,                // 선택: Dockerfile/이미지를 직접 확인했을 때만
     "mcpSkill": false,             // 선택: MCP·스킬 자동 판별을 뒤집어야 할 때만
     "addedAt": "2026-11-26"
   }
   ```

2. `node scripts/seed_from_gh.mjs`로 `catalog.json`을 갱신합니다(또는 Actions 실행).
3. PR을 올리면 검토 후 반영됩니다. 저장소를 직접 고치기 어렵다면 [제보 이슈](../../issues/new?template=submit-repo.yml)로 알려 주세요.

**수록 기준** — ① 해외 인디 개발자·소규모 팀 또는 한국 팀·기업·개인 개발자가 만든 공개 저장소 ② 지금 실무에 쓸 수 있는 것(보관(archived) 상태이거나 3년 이상 방치 + 대체재가 있으면 제외) ③ 상업 사용이 무료인 라이선스가 명시된 것(AGPL·GPL·LGPL·CC-BY-SA-4.0 같은 카피레프트는 소스 공개 조건 배지를 붙여 예외 수록, 출처 표시·재판매 제한처럼 조건이 붙는 비표준 라이선스는 정확한 이름과 `※` 주의 문구를 요약에 표기, 비영리·연구 전용 라이선스는 `소스 공개 조건`과 섞지 않고 `비상업 전용` 배지로만 수록).

## 판정 규칙 상세

| 판정 | 방법 |
|---|---|
| 상업 무료 | SPDX가 MIT·Apache-2.0·BSD-2/3-Clause·ISC·MPL-2.0·CC0-1.0·CC-BY-4.0(출처 표시 시)·Unlicense·0BSD·OFL-1.1 중 하나. GitHub이 라이선스를 못 읽는 저장소는 `license`에 사람이 확인한 값을 적는다(`licenseSource: curated`). 상업 사용이 가능하지만 조건이 붙는 `MIT + Commons Clause 1.0`·`Sustainable Use License 1.0`·`Modified Apache-2.0 (Dify)`·`Open WebUI License`·`Remotion License`·`Kimi K3 License` 같은 원문 확인 라이선스도 `curated` 값으로 넣고, 규모·용도·브랜딩·경쟁 제한은 요약의 `※` 문구에 적는다. README에만 자유 라이선스를 표기한 저장소에서 버전 없이 `BSD`로만 적혔거나(`scrapy/scrapely`), `Public Domain` 배지(`stamparm/DSSS`), 코드 MIT + 내용 CC-BY-3.0(`jofpin/trape`)처럼 표기가 특수하면 그 표기 그대로 `curated` 값으로 넣고 `※ 루트 LICENSE 파일 없음` 문구를 붙인다. GitHub API가 읽은 `CC-BY-4.0`·`WTFPL`은 `github` 감지 값을 쓴다 |
| 소스 공개 조건 | AGPL·GPL·LGPL · CC-BY-SA-4.0 · 혼합 카피레프트. 상업 사용 자체는 가능하지만 수정본을 배포하거나 네트워크 서비스로 제공하면 소스를 같은 라이선스로 공개해야 한다(CC-BY-SA-4.0은 출처 표시·동일 조건 변경허락, `AGPL-3.0 + MIT`·`BSD + GPL-3.0 + CC-BY-SA-4.0` 같은 혼합은 LICENSE 원문 기준 `curated` 값). `상업 무료` 필터에서는 빠지고 `소스 공개 조건` 필터로 모아 보며, 카드·상세에 조건 배지가 붙는다 |
| 비상업 전용 | CC-BY-NC-3.0·CC-BY-NC-4.0·CC-BY-NC-SA-3.0·NPOSL-3.0·Qwen Research License·MiniMax Non-Commercial·DrissionPage Non-Commercial·Custom NC License. `commercialUse: false`·`conditionalLicense: false`·`nonCommercial: true`로 넣어 `상업 무료`·`소스 공개 조건`과 따로 분류하고 `비상업 전용` 필터로 모아 본다. 카드에는 `{라이선스} · 비상업 전용` 배지가, 요약 끝에는 `※ 비상업 전용` 주의 문구가 붙는다(2026-12-28 사용자 승인으로 9개 수록) |
| 공식 사이트 | `homepage` 수동 값 → GitHub 저장소에 등록된 홈페이지 |
| 한국어 문서 | `koreanDocs` 수동 값 → `README.ko.md`류 파일 → README 한글 100자 이상 순서로 판정 |
| Docker | `docker` 수동 값 → 루트 `Dockerfile` → topics에 `docker` |
| MCP · 스킬 | 태그·토픽을 낱말 단위로 본다: `mcp`·`mcp-server`·`mcp-client`·`model-context-protocol`, `-mcp`로 끝나는 이름, `agent-skills`·`claude-skill`·`claude-code-plugin`(플러그인은 claude·codex·skill과 붙어 있을 때만), 소개·원문 설명의 `에이전트 스킬`·`Claude Code 플러그인` 같은 표현. 데이터에 `mcpSkill` 값을 직접 적으면 그 값이 우선한다 |
| 최근 3개월 | `pushed_at`이 동기화 시점 −90일 이후 |

## 검색 규칙

서버·API 없이 브라우저에서만 돕니다. `public/lib/filter.mjs` 하나를 사이트와 테스트가 함께 씁니다.

1. **한·영 유의어 확장** — 58묶음·468낱말 사전으로 검색어를 넓힙니다. `화면` → `ui`·`ux`·`screen`·`레이아웃`·`컴포넌트`·`프론트엔드`, `크롤링` → `스크래핑`·`파싱`·`봇`, `문서` → `pdf`·`hwp`·`마크다운`, `ai` → `llm`·`에이전트`·`rag`·`mcp`, `배포` → `도커`·`컨테이너`·`ci`·`클라우드` 같이 이어집니다.
2. **BM25 채점** — 정확 일치 1.0, 유의어 0.5 가중치에 IDF·문서 길이 정규화(k1=1.2, b=0.75)를 적용합니다. 필드 가중치는 `이름` 10 > `저장소 경로` 8 > `태그` 5 > `분류` 4 > `토픽·만든 곳·소개` 3 > `원문 설명` 2 > `언어` 1.5 순입니다.
3. **정렬** — 검색어가 있으면 관련도 순(같으면 스타 많은 순), 지우면 스타순으로 돌아갑니다. 이름순·업데이트순을 직접 고르면 그 기준을 지킵니다.

| 입력 | 동작 |
|---|---|
| `화면` | 유의어로 `ui`·`ux`·`컴포넌트`·`프론트엔드` 항목까지 관련도 순으로 |
| `크롤링` | `scrapy`처럼 `scraping`·`crawler`만 쓰는 저장소도 찾는다 |
| `k-ui-ux` | `-`·`_`·`/`·공백을 구분자로 나눠 `k`·`ui`·`ux`를 모두 포함하는 항목 → `k-style-ui-ux`가 바로 나온다 |
| `react 쿼리` | 두 토큰을 모두 포함(AND). 각 토큰은 유의어로 걸려도 된다 |
| `차트` | 한글은 조사가 붙어도 찾는다(`차트가`, `차트를` 모두 매칭) |
| `k` · `ui` (1~2자 영문) | 낱말 경계에서만 맞춘다. `unsloth` 속 글자에 걸리지 않는다 |
| 대상 | 저장소 경로·이름·만든 곳·소개·원문 설명·태그·분류·토픽·언어 |

## 페이지 나누기

- 처음에는 **24개**만 그립니다(`PAGE_SIZE`).
- 남은 항목이 있으면 목록 아래에 `더 보기 (N개 남음)` 버튼이 붙고, 누를 때마다 24개씩 이어서 그립니다.
- 검색어·카테고리·필터·정렬이 바뀌면 다시 24개부터 보여 줍니다(URL 해시도 함께 갱신).

## 카드 아바타

- 카드마다 만든 곳의 GitHub 프로필 그림(`https://github.com/{owner}.png?size=64`)을 32px 타일에 얹고, 그림이 오기 전·실패 시에는 이니셜(S·M·O)을 보여 줍니다.
- 그림은 화면 근처(±400px)에 온 타일만 받고, 한 번 받은 뒤에는 그대로 둡니다. 요청은 한 번에 6장까지만 보냅니다 — 1,732개 카드가 한꺼번에 요청해 브라우저가 자원 고갈(`ERR_INSUFFICIENT_RESOURCES`)로 터지는 것을 막습니다.

## 검증

- **단위 테스트 127개** (`scripts/tests/` 86개 + `skills/k-oss-finder/scripts/find.test.mjs` 41개 — k-oss-finder: filter.mjs 정합성(유의어 사전·토큰화·확장·BM25 점수·AND 매칭), 프로젝트 분석(package.json·pyproject.toml·requirements.txt·Cargo.toml·go.mod·pubspec.yaml·README), 검색어 AND·부분 일치 확대, 3글자 이하 영문 경계 보정, 보관됨 제외/감점, 상업 무료 우선·비상업 전용 감점·`--commercial-only`·`--include-copyleft`, 언어 일치·유사 가산, 최근 푸시 가산, 이미 의존성에 있는 라이브러리 감점, 카탈로그 라이브/6시간 캐시/`--refresh`/오래된 캐시 폴백, CLI 종료 코드 0·1·2, 실제 프로세스 실행) — 기존 73개: 라이선스 판정(OFL-1.1·CC-BY-4.0·조건부·자체·모델 라이선스, CC-BY-SA-4.0·혼합 카피레프트 소스 공개 조건 포함), 한국어/Docker 판정, 말일 보정, 실패 시 직전 값 유지, 스키마 검증, **유의어 검색(`화면` → UI·프론트엔드)**, **BM25 필드 가중치·관련도 정렬**, 토큰 검색(`k-ui-ux` → `k-style-ui-ux`), 24개 페이지 나누기, 검색·필터·정렬, **`소스 공개 조건` 필터(conditionalLicense만 통과·복수 필터·빈 결과)**, **MCP·스킬 판별(토픽·이름·소개 문구, 일반 플러그인 프레임워크 제외, `mcpSkill` 수동 값 우선)**, **수록 데이터 불변식(1,300개 이상·중복 0·상업 무료 또는 조건 표시·비상업 전용·별표 1,047개 포함)**, **보관됨 이름 목록(알던 보관됨 7개는 그대로 보관 상태인지 실패로 확인하고, 목록에 없는 새 보관 항목은 실패 대신 경고 목록으로 알림)**
- **헤드리스 브라우저 196개 항목** — 360px·1280px, 라이트·다크에서 첫 화면 구성(제목 → 검색 → 정렬·필터 → 카테고리 → 카드), **첫 화면 24개 렌더 · `더 보기` 1회 48개 · 끝까지 눌러 전체 1,732개 · 버튼 숨김**, **첫 화면·스크롤한 카드의 GitHub 아바타 실제 로드(`img.complete && naturalWidth > 0`)**, **1,732개를 펼쳐도 이미지 요청 실패 0**, **`화면` 검색이 UI·프론트엔드 항목을 관련도 순으로 표시**, **`k-ui-ux` 검색이 `k-style-ui-ux`를 표시**, **`MCP · 스킬` 칩(276개 중 24개·카드 배지·`#f=mcp` 해시 복원·`한국어 문서`와 AND)**, **`비상업 전용` 칩(9개·`#f=noncommercial`·`{라이선스} · 비상업 전용` 배지 한 줄·상세 판정 칩)**, **`소스 공개 조건` 칩(177개·`#f=conditional`·`{라이선스} · 소스 공개 조건` 배지 한 줄·상세 판정 칩·`한국어 문서`와 AND 5개·`비상업 전용`과 0개 빈 상태·360px 3줄/1280px 1줄)**, **정렬 커스텀 드롭다운(열기·선택·화살표/Escape/바깥 클릭·해시 복원)**, **글자에 맞춘 칩 폭과 카드 높이 균일**, **상세 모달(README 한 줄·OPEN ISSUES 천 단위 쉼표·`MCP · 스킬` 배지·공식 사이트/README 버튼·모바일에서 `GitHub 열기` 고정)**, 푸터 수록 현황 한 줄, 세부 필터 접힘/펼침, 카테고리 필 칩, 가로 넘침 0, 검색·필터 AND·정렬, 테마 토글·저장, 대비 4.5:1, 해시 복원, 키보드 조작, 콘솔 오류 0, 접근성 이름·터치 타깃

```bash
node --test scripts/tests/*.test.mjs
PUPPETEER_PATH=/path/to/puppeteer node scripts/ui_check.mjs --out downloads/k-oss-mvp
```

## 배포 (Cloudflare Pages)

Pages 프로젝트 `k-oss-directory`는 Git 연결이 아닌 **직접 업로드** 방식입니다. GitHub 커밋만으로는 사이트가 바뀌지 않으므로, 아래 자동 동기화 워크플로가 동기화 뒤 `public/`을 Pages로 직접 배포합니다.

## 자동 동기화

`.github/workflows/sync.yml`이 매일 06:17 KST(21:17 UTC, 정각 혼잡 회피)에 실행됩니다. `data/repos.json`·`public/`·`scripts/` 변경 푸시와 Actions 탭 수동 실행(*Run workflow*)으로도 돕니다.

- 메타데이터는 GraphQL로 100개씩 일괄 조회합니다(Actions 토큰 시간당 1,000회 한도 대응). 한국어 문서·Docker 판정과 토픽은 이전 값을 재사용하고, 신규 저장소만 README·루트 목록을 받아 새로 판정합니다.
- 배포에는 저장소 secret `CLOUDFLARE_API_TOKEN`(Cloudflare Pages Edit 권한)과 `CLOUDFLARE_ACCOUNT_ID`가 필요합니다.
- 한 저장소가 실패해도 나머지는 갱신하고, 실패한 항목은 **직전 값 유지**
- 조회 실패가 5%를 넘으면 기존 `catalog.json`을 **덮어쓰지 않고** 워크플로만 실패 (사이트는 계속 동작)
- 파일을 쓰기 전에 스키마를 검증 (`assertCatalog`)

## 로드맵

- [x] 시드 40개로 확장 (국내 19개 + OFL 폰트 2개 + 별표 저장소 4개, 2026-11-26)
- [x] 93개로 대량 확장 (국내 기업·팀 15곳 38개 + 개인·커뮤니티 15개, 2026-11-26)
- [x] 260개로 확장 + 24개 `더 보기` + 토큰 검색 (글로벌 인디·실무 133개, 국내 인디·개인 34개, 2026-11-26)
- [x] 별표 1,211개 + 커뮤니티(Show HN·Lobsters) 확장으로 260개 → 1,321개, 한·영 유의어 + BM25 검색 (2026-11-26)
- [x] Claude Code 스킬 `danielwh2/sprite-stacking`(MIT) 수록 → 1,322개, `MCP · 스킬` 179개 (2026-11-28)
- [x] 별표한 요구사항 인터뷰 스킬 `Sorbh/interview-me`(MIT) 수록 → 1,323개, `MCP · 스킬` 180개 (2026-11-29)
- [x] 인스타 11개 게시물 + GitHub 3종에서 모은 30개 저장소 수록 → 1,353개, `MCP · 스킬` 202개 (2026-11-29)
- [x] 인스타 트렌딩 TOP 5·클로드 스킬 8개에서 고른 3개(`NVIDIA/SkillEvaluator`·`google-labs-code/stitch-skills`·`Tencent/LoopForge`) 수록 → 1,356개, `MCP · 스킬` 205개 (2026-11-30)
- [x] 요청받은 에이전트 스킬 저장소 5개 별표·검증 후 수록(`DojoCodingLabs/remotion-superpowers`·`Owl-Listener/designer-skills`·`LobzyJay/motion-design-with-claude-and-codex`·`neonwatty/logo-designer-skill`·`op7418/logo-generator-skill`) → 1,361개, `MCP · 스킬` 210개 (2026-11-30)
- [x] 이슈 #9로 제보받은 `cooldk/comfyui-kunavo-video-quote`(MIT·ComfyUI 비용 계산 노드) 검증 후 수록 → 1,362개 (2026-12-14)
- [x] 요청 3개(`saadkamal/opensky` MIT, `JinHo-von-Choi/iron-laws`·`Dr-Beck/minimax-studio-lite` AGPL 소스 공개 조건 표시) + 별표 전수 재대조 신규 6개(`darkroomengineering/lenis`·`tesseract-ocr/tesseract`·`Seokwoooo/promptfilm`·`Seokwoooo/lucian-uxui-prompt`·`silascutler/lnkfile`·`daijro/camoucat`) 수록, 이름변경 2개 반영 → 1,371개 (2026-12-18)
- [x] 이슈 #10으로 제보받은 `ztxtech/dstz`(MIT·Dempster–Shafer 증거 이론 Python 라이브러리, 한국어 페이지·문서 제공) 검증 후 수록 → 1,372개 (2026-12-21)
- [x] 이슈 #11로 제보받은 `lsszz2100/kshorts-studio`(MIT·한국어 AI 쇼츠 제작 Windows 데스크톱 앱, README.ko.md) 검증 후 수록 → 1,373개 (2026-12-23)
- [x] 이슈 #12로 제보받은 `anriku-ventures/webgpu-storm-clouds`(MIT·WebGPU/WGSL 구름·번개 배경 렌더러, npm 공개) 검증 후 수록 → 1,374개 (2026-12-23)
- [x] GitHub Trending(daily·weekly·한국어) 추천 18개 검증 후 수록 → 1,392개, `fastrepl/anarlog`은 `enterprise/` 별도 상용 라이선스 주의 표기 (2026-12-23)
- [x] 이슈 #13으로 제보받은 `lsszz2100/skilltrigger`(MIT·Agent Skill 트리거율 평가 CLI, docs/README.ko.md) 검증 후 수록 → 1,394개 (2026-12-25)
- [x] 인스타 릴스 'GitHub 19' 19개 모두 수록(기존 5개 + 신규 14개: CC-BY-4.0 허용 후 `heydamir/unslop`, `DavidHDev/canvas-ui`(MIT + Commons Clause 1.0), `greensock/GSAP`(GreenSock Standard License)까지) → 1,408개, `MCP · 스킬` 235개 (2026-12-25)
- [x] 별표 누락 전수 감사 C1(표준 라이선스 누락 54개: `f/prompts.chat`·`Stirling-Tools/Stirling-PDF`·`modelcontextprotocol/servers`·`langfuse/langfuse`·`mastra-ai/mastra`·`rapid7/metasploit-framework`·`lucide-icons/lucide`·`NVIDIA/TensorRT-LLM` 등) 수록 → 1,462개, `MCP · 스킬` 241개, `※` 주의 문구 7개 (2026-12-25)
- [x] 별표 누락 전수 감사 C2(조건부·자체 무료 32개: `open-webui/open-webui`·`n8n-io/n8n`·`Significant-Gravitas/AutoGPT`·`langgenius/dify`·`opendatalab/MinerU`·`remotion-dev/remotion`·`NVIDIA/cosmos`·`MoonshotAI/Kimi-K3` 등) 수록 → 1,494개, 한국어 문서 103, Docker 238, `MCP · 스킬` 251개, `※` 주의 문구 32개 (2026-12-25)
- [x] 별표 누락 전수 감사 C4(README에만 자유 라이선스 표기 25개 검토): `codecrafters-io/build-your-own-x`·`vercel-labs/agent-skills`·`gentilkiwi/mimikatz`·`alex/what-happens-when`·`enaqx/awesome-pentest`·`MoonshotAI/Kimi-Audio`·`trustedsec/social-engineer-toolkit`·`psychosomat/ShiUI` 등 24개 수록(CC-BY-SA-4.0 `OlivierLaflamme/Cheatsheet-God` 1개 제외) → 1,518개, 한국어 문서 103, Docker 241, `MCP · 스킬` 255개, `※` 주의 문구 24개 (2026-12-25)
- [x] 별표 누락 전수 감사 C3(카피레프트 168개: `firecrawl/firecrawl`·`Comfy-Org/ComfyUI`·`jwasham/coding-interview-university`·`ultralytics/ultralytics`·`blender/blender`·`FFmpeg/FFmpeg`·`CapSoftware/Cap`·`rustdesk/rustdesk`·`AFLplusplus/AFLplusplus`·`s0md3v/Arjun` 등) 전부 수록 → 1,686개(상업 무료 1,515 유지 · 소스 공개 조건 3 → 171), 한국어 문서 104, Docker 276, `MCP · 스킬` 261개, `※` 주의 문구 235개 (2026-12-25)
- [x] 마무리 정비: GitHub 조회 404가 된 `techinz/browsers-benchmark` 제거(별표 목록에서도 사라짐) · `OlivierLaflamme/Cheatsheet-God`(README 배지 CC-BY-SA-4.0)를 `소스 공개 조건`으로 수록 · 보관됨 검증을 숫자 상한(`<= 7`)에서 이름 목록(7개) 기반으로 개편(상류에서 새로 보관된 항목은 실패 대신 경고로 알림) → 1,686개(상업 무료 1,514 · 소스 공개 조건 172), 한국어 문서 104, Docker 276, 최근 3개월 푸시 1,131, `MCP · 스킬` 261개, 보관됨 7 (2026-12-26)
- [x] 이슈 #14·#15·#16 제보 3건 검증 후 수록: `lsszz2100/grok-builders-kit`(MIT·한국어 README·stdio MCP 서버, AI·데이터) · `lsszz2100/barohae`(MIT·한국어 README·Windows 데스크톱 AI 위젯, AI·데이터) · `healthvietnam/healthvietnam.com`(CC-BY-4.0·한국어 포함 15개 언어 건강 디렉터리·5개 SKILL.md·Remote MCP 12개 도구, 학습·자료) → 1,689개(상업 무료 1,514 → 1,517 · 소스 공개 조건 172), 한국어 문서 104 → 107, Docker 276, 최근 3개월 푸시 1,131 → 1,134, `MCP · 스킬` 261 → 263개, 보관됨 7 (2026-12-26)
- [x] 사용자 승인한 `legalize-kr` 3종 검증 후 수록: `legalize-kr/legalize-kr`(대한민국 법령 Markdown·공포일자별 Git 이력, ★1,651, README에 원문 공공저작물·구조 MIT 표기 → `curated`, 학습·자료) · `legalize-kr/admrule-kr`(행정규칙 Markdown·발령일자별 Git 이력, ★78, 같은 라이선스 표기 → `curated`, 학습·자료) · `legalize-kr/cli-tools`(법령·판례·행정규칙·자치법규 조회 Python CLI·MCP 서버 `legalize-mcp`, ★16, LICENSE-MIT·LICENSE-APACHE 듀얼(README는 MIT, pyproject는 MIT OR Apache-2.0) → `curated`, 개발 도구) → 1,716개(상업 무료 1,517 → 1,520 · 소스 공개 조건 172), 한국어 문서 107 → 110, Docker 276, 최근 3개월 푸시 1,134 → 1,137, `MCP · 스킬` 263 → 264개, 보관됨 7 (2026-12-26)
- [x] 내 프로젝트 전수 대조(2026-12-27)에서 비어 있던 분야 보강: `fleaflet/flutter_map`·`note11g/flutter_naver_map`(플러터 지도) · `snakers4/silero-vad`(음성 구간 감지) · `pyannote/pyannote-audio`(화자 분리) · `EmergeTools/Pow`(SwiftUI 효과). 라이선스는 각 LICENSE 원문 확인, 별표 등 수치는 다음 동기화가 채움
- [x] 2026-12-28 GitHub Trending 10개 수록(`Thysrael/Horizon`·`google/or-tools`·`HeyPuter/everything`·`google-gemini/demolab`·`agegr/pi-web`·`0x0funky/agent-sprite-forge`·`sergebulaev/linkedin-skills`·`yushui2022/Moltskin-Browser`·`lusor-ai/lusor`·`immich-app/immich`, `hacksider/Deep-Live-Cam` 제외) → 1,697 → 1,707개(상업 무료 1,525 → 1,533 · 소스 공개 조건 172 → 174), 한국어 문서 111 → 114, Docker 276 → 279, `MCP · 스킬` 264 → 269
- [x] 2026-12-28 비영리·연구 전용 9개 비상업 전용 표시로 수록(`NirDiamant/RAG_Techniques`·`realpython/python-guide`·`NirDiamant/agents-towards-production`·`g1879/DrissionPage`·`facebookresearch/co-tracker`·`QwenLM/Qwen-Image-2.1`·`darklow/django-suit`·`scrapfly/Antibot-Detector`·`MiniMax-AI/MiniMax-M2.7`) → 1,707 → 1,716개(상업 무료 1,533 유지 · 소스 공개 조건 174 → 183, 그중 비상업 전용 9), 한국어 문서 114 → 115, Docker 279 → 280, `MCP · 스킬` 269 → 270. 이어서 비상업 전용 9개를 `conditionalLicense`에서 분리해 `비상업 전용` 배지·필터로 따로 표시(상업 무료 1,533 · 소스 공개 조건 174 · 비상업 전용 9)
- [x] 2026-12-29 GitHub Trending 2개 수록(`thisnick/agent-wechat`·`Gamer92000/echo-dot-assist`) → 1,716 → 1,718개(상업 무료 1,533 → 1,535 · 소스 공개 조건 174 유지 · 비상업 전용 9 유지), 한국어 문서 115, Docker 280, `MCP · 스킬` 270 → 271, 보관됨 7
- [x] 2026-12-30 GitHub Trending 2개 수록(`infiniflow/ragflow`·`shinyobjectz/raea`) → 1,718 → 1,720개(상업 무료 1,535 → 1,537 · 소스 공개 조건 174 유지 · 비상업 전용 9 유지), 한국어 문서 115 → 116, Docker 280 → 281, `MCP · 스킬` 271 → 273, 보관됨 7
- [x] 2026-12-31 GitHub Trending 3개 수록(`cursor/plugins`·`OpenBMB/VoxCPM`·`physicsdolphin/nv-uefi-unlocker`) → 1,720 → 1,723개(상업 무료 1,537 → 1,539 · 소스 공개 조건 174 → 175 · 비상업 전용 9 유지), 한국어 문서 116 유지, Docker 281 → 282, `MCP · 스킬` 273 → 274, 보관됨 7
- [x] 2027-01-01 GitHub Trending 5개 수록(`bytedance/deer-flow`·`OpenBMB/MiniCPM-o`·`soxoj/maigret`·`ccch1mneyyy/dsh-Go`·`KeygraphHQ/shannon`) → 1,723 → 1,728개(상업 무료 1,539 → 1,542 · 소스 공개 조건 175 → 177 · 비상업 전용 9 유지), 한국어 문서 116 → 118, Docker 282 → 285, `MCP · 스킬` 274 → 275, 보관됨 8(상류에서 `codeforequity-at/botium-speech-processing` 새로 보관)
- [x] 2027-01-02 GitHub Trending 4개 수록(`t8y2/motty`·`AlexsJones/llmfit`·`google/osv-scanner`·`huggingface/speech-to-speech`) → 1,728 → 1,732개(상업 무료 1,542 → 1,546 · 소스 공개 조건 177 유지 · 비상업 전용 9 유지), 한국어 문서 118 유지, Docker 285 → 289, `MCP · 스킬` 275 → 276(`AlexsJones/llmfit`), 보관됨 8 유지
- [x] 2026-12-29 `소스 공개 조건` 필터 칩 추가 — 세부 필터에 `소스 공개 조건`(conditionalLicense 174개) 칩을 `상업 무료`·`비상업 전용`과 같은 스타일·반응형 규칙으로 추가(360px 3줄 자연 줄바꿈·1280px 1줄). 상업 무료/비상업 전용과 배타(복수 선택 시 0개 빈 상태), `소스 공개 조건 ∩ 한국어 문서` 4개, `#f=conditional` 해시 복원. `npm test` 127/127 · `ui_check` 196/196. 데이터(`data/repos.json`·`catalog.json`)·`k-oss-finder` 스킬 변경 없음
- [ ] 태그 클릭 탐색, 상세 정적 페이지(`/r/{owner}/{repo}`), OG 이미지
- [ ] 주간 인기순 (스타 증가량 스냅샷)

## 라이선스

**아직 정하지 않았습니다.** 공개 저장소로 운영하려면 라이선스(예: MIT)를 정해 `LICENSE` 파일을 추가해야 합니다. `public/`의 코드와 `data/repos.json`의 큐레이션 목록은 별도로 정할 수 있습니다.
