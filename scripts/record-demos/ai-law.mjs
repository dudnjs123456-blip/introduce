// AI 법령 코드 진단: 저장소 주소 입력 → 진단하기 → 결과 카드 → 근거 줄과 "AI에게 고쳐 달라고 하기" 펼치기
// 진단을 기다리는 몇 초는 영상에서 잘라 낸다 (구간 2개를 이어 붙임)
// 실행: node ai-law.mjs → node encode.mjs ai-law
import { startRecording, sleep } from './lib.mjs';

const URL = 'https://ai-law-scanner.vercel.app';
const REPO = 'https://github.com/dudnjs123456-blip/tonight-suspect';
const rec = await startRecording('ai-law');
const { page } = rec;

await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
const input = page.getByPlaceholder('https://github.com/회사/저장소');
await input.waitFor({ timeout: 60000 });
await sleep(5000); // 첫 화면 예시 진단이 끝나 화면이 조용해질 때까지

rec.mark('type');
await sleep(400);
await input.click();
await input.pressSequentially(REPO, { delay: 22 });
await sleep(300);
await page.getByRole('button', { name: '진단하기' }).click();
await sleep(1600);

// 결과가 뜰 때까지 (이 구간은 잘라 낸다)
await page.locator('#report').getByText('dudnjs123456-blip/tonight-suspect').first().waitFor({ timeout: 90000 });
await sleep(200);
rec.mark('result');
await sleep(1500);

// 위반 가능성 높음/검토 필요 첫 카드로 내려가 근거 줄을 보여 주고, 고치는 프롬프트를 펼친다
const row = page.locator('#report .row').filter({ has: page.locator('.pill.hi, .pill.mid') }).first();
await row.evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
await sleep(1800);
const summary = row.locator('details.prompt summary').first();
if (await summary.count()) await summary.click();
await sleep(2700);
await rec.finish(9.5, { segments: [{ from: 'type', len: 3.5 }, { from: 'result', len: 6 }] });
