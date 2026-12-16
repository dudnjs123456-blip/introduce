// 오늘 밤의 용의자 (휴대폰 390×844): 수사 중 지도 이동 → 조사하기 → 회의에서 증거 공개 → 시간 되감기 흔적
// 혼자 방을 만들면 나머지 인물은 NPC. 방장이 단계를 넘길 수 있어 150초 수사를 기다리지 않는다.
// 무료 서버(Render)라 잠들어 있으면 첫 접속에 1분쯤 걸린다.
// 실행: node suspect.mjs → node encode.mjs suspect
import { startRecording, sleep } from './lib.mjs';
import path from 'node:path';
import { RAW } from './lib.mjs';

const URL = 'https://tonight-suspect.onrender.com';
const MEMO = [14, 9]; // 라운지 손님 메모 → 회의에 공개하면 9:30 장면이 열린다 (server/cases/cheongun.json)
const rec = await startRecording('suspect', { width: 390, height: 844, mobile: true });
const { page } = rec;
page.on('dialog', (d) => d.accept());
const shot = (name) => (process.env.DEBUG ? page.screenshot({ path: path.join(RAW, `suspect-${name}.png`) }) : null);

await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.getByPlaceholder('예: 셜록').waitFor({ timeout: 180000 });
await page.getByPlaceholder('예: 셜록').fill('탐정');
await page.getByRole('button', { name: '방 만들기' }).click();
await page.getByRole('button', { name: /사건 시작/ }).click();
await page.getByRole('button', { name: '확인했어요, 수사 시작' }).click();
await page.locator('.screen.search').waitFor();
await sleep(1500);
await shot('1-search');

// 메모 왼쪽 칸을 탭해 걸어간다. 지도 svg 의 viewBox 는 (-0.2, -0.2, 16.4, 11.4)
rec.mark('walk');
await sleep(500);
const box = await page.locator('svg.map').first().boundingBox();
const cell = (x, y) => [box.x + ((x + 0.7) / 16.4) * box.width, box.y + ((y + 0.7) / 11.4) * box.height];
await page.mouse.click(...cell(MEMO[0] - 1, MEMO[1]));
// 도착하면 메모(오른쪽 칸)만 잡힌다 (메이드 일지는 벽 너머)
// (지나가는 길에도 버튼이 잠깐씩 떠서, 걷기가 끝날 때까지 기다렸다가 화면 글자로 찾아 누른다)
// 서버의 한 칸 이동 간격이 90ms 라 4초면 지도 끝에서 끝까지 걸어간다
await sleep(4000);
rec.mark('arrive');
let clicked = false;
for (let i = 0; i < 60 && !clicked; i++) {
  await sleep(250);
  clicked = await page.evaluate(() => {
    const b = [...document.querySelectorAll('.controls .actions button')].find((e) => /조사하기/.test(e.textContent) && !/·/.test(e.textContent));
    if (!b) return false;
    b.click();
    return true;
  });
}
if (!clicked) {
  await shot('fail-walk');
  throw new Error('메모 앞에 도착하지 못함');
}
await sleep(1700);
await shot('2-found');
await page.getByRole('button', { name: '수첩에 적기' }).click();

// 방장이 회의로 넘긴다 (이 구간은 잘라 낸다)
await page.locator('button.btn.host').click();
await page.locator('.rewind').waitFor({ timeout: 30000 }); // 수사 화면에도 '내 증거' 탭이 있어서 회의 화면을 먼저 기다린다
await sleep(500);
await page.getByRole('button', { name: /내 증거/ }).waitFor({ timeout: 30000 });
await page.getByRole('button', { name: /내 증거/ }).click();
await sleep(400);
const reveal = page.getByRole('button', { name: '회의에 공개' }).first();
await reveal.scrollIntoViewIfNeeded();
await sleep(500);
await shot('3-meeting');

rec.mark('meeting');
await sleep(700);
await reveal.click();
await sleep(900);
await page.locator('.rewind').evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
await sleep(1300);
await page.getByRole('button', { name: '9:30', exact: true }).click();
await sleep(2600);
await shot('4-rewind');
await rec.finish(10.2, { segments: [{ from: 'walk', len: 3 }, { from: 'arrive', len: 2.2 }, { from: 'meeting', len: 5 }] });
