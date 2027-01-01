import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

/**
 * 'AI로 쓰기' 버튼과 복사 모달(public/index.html)의 약속을 지키는지 확인한다.
 * 복사 문구가 바뀌거나, 모달 접근성 속성·복사 버튼이 빠지거나, 안내 문장이
 * 줄어드는 일을 배포 전에 잡는다.
 */
const root = new URL('../../', import.meta.url);
// HTML 입력의 CRLF/CR은 브라우저에서 LF로 정규화된다. 복사 문구도 같은 기준으로 검사한다.
const html = (await readFile(new URL('public/index.html', root), 'utf8')).replace(/\r\n?/g, '\n');
const app = await readFile(new URL('public/app.js', root), 'utf8');

const decode = (text) =>
  text
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'");

const dialog = html.match(/<dialog id="ai-use"[\s\S]*?<\/dialog>/)?.[0] ?? '';
const stripTags = (text) => decode(text.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const codes = [...dialog.matchAll(/<code>([\s\S]*?)<\/code>/g)].map((match) => decode(match[1]).trim());

test("'AI로 쓰기' 버튼은 검색·정렬·필터 옆에서 모달을 연다", () => {
  const open = html.match(/<button[^>]*id="ai-use-open"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';
  assert.match(open, /type="button"/);
  assert.match(open, /aria-haspopup="dialog"/);
  assert.match(open, /aria-controls="ai-use"/);
  assert.equal(stripTags(open), 'AI로 쓰기');
  assert.ok(html.indexOf('id="ai-use-open"') > html.indexOf('class="search-row"'));
  assert.ok(html.indexOf('id="ai-use-open"') < html.indexOf('aria-label="카테고리"'));
  assert.match(app, /el\.aiUseOpen\.addEventListener\('click'/);
  assert.match(app, /el\.aiModal\.showModal\(\)/);
});

test('모달은 접근성 속성과 닫기 버튼을 갖춘 <dialog>다', () => {
  assert.match(dialog, /<dialog id="ai-use"[^>]*role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="ai-use-title"/);
  assert.match(dialog, /<h2[^>]*id="ai-use-title"[^>]*>AI로 쓰기<\/h2>/);
  assert.match(dialog, /class="detail-close"[^>]*data-close[^>]*aria-label="닫기"/);
  assert.match(app, /el\.aiModal\.addEventListener\('click',[\s\S]*?event\.target === el\.aiModal[\s\S]*?el\.aiModal\.close\(\)/);
});

test('복사할 문구 3개는 안내한 그대로다', () => {
  assert.equal(codes.length, 3);
  assert.equal(
    codes[0],
    [
      '아래 K-OSS Directory 카탈로그를 참고해서 내 프로젝트에 맞는 오픈소스 3~5개를 추천해 줘.',
      '카탈로그: https://k-oss-directory.pages.dev/data/catalog.json',
      '내 프로젝트: [여기에 무엇을 만들고 있는지, 쓰는 기술을 한 줄로 적어 주세요]',
      '조건: 상업 무료 우선, 보관됨 제외, 라이선스·별표·최근 푸시·GitHub 링크는 카탈로그 값 그대로 적어 줘.',
    ].join('\n'),
  );
  assert.equal(codes[1], 'https://github.com/YunhuPark/k-oss-directory 에서 k-oss-finder 스킬 전역 설치해 줘');
  assert.equal(codes[2], 'npx -y skills add YunhuPark/k-oss-directory -g -a claude-code -y');
});

test('3단계 제목·설명·복사 버튼·하단 안내가 들어 있다', () => {
  const titles = [...dialog.matchAll(/<h3 class="ai-step-title"[^>]*>([\s\S]*?)<\/h3>/g)].map((match) => stripTags(match[1]));
  assert.deepEqual(titles, [
    '① 웹·코드창 대화창 설치 없이 바로',
    '② 클로드코드 대화창 터미널 안 열고 설치',
    '③ 개발자 터미널 한 줄 설치',
  ]);
  const descs = [...dialog.matchAll(/<p class="ai-step-desc">([\s\S]*?)<\/p>/g)].map((match) => stripTags(match[1]));
  assert.equal(descs.length, 3);
  assert.match(descs[0], /Claude Code·Cursor·Codex 코드창/);
  assert.match(descs[0], /내 프로젝트/);
  for (const desc of descs.slice(1)) {
    assert.match(desc, /토큰을 아끼며/);
    assert.match(desc, /5단계\(코드 파악→축 분해→재질의→※ 라이선스 검증\)/);
  }
  const copyButtons = [...dialog.matchAll(/<button class="copy-button ai-copy"[^>]*>([\s\S]*?)<\/button>/g)];
  assert.equal(copyButtons.length, 3);
  for (const button of copyButtons) {
    assert.match(button[0], /type="button"/);
    assert.match(button[0], /data-copied-label="복사됨 ✓"/);
    assert.equal(stripTags(button[1]), '복사');
  }
  assert.equal(
    stripTags(dialog.match(/<p class="ai-modal-note">([\s\S]*?)<\/p>/)?.[1] ?? ''),
    '가볍게 1~2번은 1번(URL 복붙), 자주 쓸 땐 2번(스킬 설치)이 빠르고 토큰을 아껴요. 카탈로그는 매일 자동 갱신되며 도입 전 라이선스 주의(※)를 확인하세요.',
  );
});

test('복사 버튼은 클립보드 실패 시 예비 복사로 넘어가고 피드백 글자를 되돌린다', () => {
  assert.match(app, /navigator\.clipboard\?\.writeText/);
  assert.match(app, /document\.execCommand\('copy'\)/);
  assert.match(app, /button\.textContent = copiedLabel/);
  assert.match(app, /setTimeout\([\s\S]*?1600\)/);
});
