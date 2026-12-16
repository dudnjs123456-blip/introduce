// 드론 3D 시뮬레이터 (선택): 돌발 탭의 원클릭 시나리오 "지도에 없는 크레인" → 드론이 센서로 알아채고 회피
// 실행: node drone-crane.mjs → node encode.mjs drone-crane
import { startRecording, sleep } from './lib.mjs';

const URL = 'https://drone-delivery-sim-tau.vercel.app';
const rec = await startRecording('drone-crane');
const { page } = rec;

await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.getByRole('button', { name: '▶ 시작' }).waitFor({ timeout: 60000 });
await sleep(3000);
await page.getByRole('button', { name: /돌발/ }).first().click();
await sleep(800);
await page.getByRole('button', { name: /지도에 없는 크레인/ }).click();
await page.getByRole('button', { name: '5x', exact: true }).click();
// 이륙·상승(약 20초, 5배속이면 4초)은 짧게 잘라 내고 순항 → 크레인 발견 → 회피를 담는다
await sleep(Number(process.env.LAUNCH_MS ?? 2500));
rec.mark();
await sleep(Number(process.env.CLIP_MS ?? 12000));
await rec.finish(9, { skip: 3 }); // 앞 3초(아직 상승 중)는 버린다
