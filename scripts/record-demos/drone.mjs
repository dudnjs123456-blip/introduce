// 드론 3D 시뮬레이터: 운항 관제 탭에서 피크 주문을 켜면 드론 여러 대가 경로선을 따라 이륙·비행
// 실행: node drone.mjs → raw/drone.webm, 이어서 node encode.mjs drone
import { startRecording, sleep, readKpi } from './lib.mjs';

const URL = 'https://drone-delivery-sim-tau.vercel.app';
const MIN_FLYING = Number(process.env.MIN_FLYING ?? 5);
const rec = await startRecording('drone');
const { page } = rec;

await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.getByRole('button', { name: '▶ 시작' }).waitFor({ timeout: 60000 });
await sleep(3000);

// 단지 가운데로 조금 다가간다 (휠 = 확대)
await page.mouse.move(560, 400);
for (let i = 0; i < 3; i++) {
  await page.mouse.wheel(0, -200);
  await sleep(150);
}

// 피크 주문 분당 12건으로 켜고 20배속으로 앞부분(조리·포장)을 빨리 지나간다
await page.locator('input[type=number]').first().fill('12');
await page.getByRole('button', { name: '▶ 시작' }).click();
await page.getByRole('button', { name: '20x', exact: true }).click();

// "비행 중" 드론이 여러 대가 될 때까지 기다린다 (최대 3분)
for (let t = 0; t < 180; t++) {
  const flying = await readKpi(page, '비행 중');
  if (t % 10 === 0) console.log(`  ${t}s 비행 중 ${flying}`);
  if (flying >= MIN_FLYING) break;
  await sleep(1000);
}

// 5배속으로 낮춰 이륙·비행 장면을 담는다
await page.getByRole('button', { name: '5x', exact: true }).click();
await sleep(300);
rec.mark();
await sleep(10000);
await rec.finish(9);
