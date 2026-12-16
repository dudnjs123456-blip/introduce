// raw/<id>.webm + raw/<id>.json(잘라 낼 구간) → public/demos/<id>.mp4 · <id>.webm · <id>-poster.jpg
// 소리 없음, 가로 960px, 24fps. 목표는 파일당 1.5MB 이하라 넘으면 화질을 낮춰 다시 만든다.
// 실행: node encode.mjs <id> [<id> ...]   (인자가 없으면 raw/*.json 전부)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { HERE, RAW } from './lib.mjs';

const OUT = path.join(HERE, '..', '..', 'public', 'demos');
const LIMIT = 1.5 * 1024 * 1024;
fs.mkdirSync(OUT, { recursive: true });

const ids = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs.readdirSync(RAW).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));

function run(args) {
  const r = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
}

for (const id of ids) {
  const meta = JSON.parse(fs.readFileSync(path.join(RAW, `${id}.json`), 'utf8'));
  // Playwright 원본엔 길이 정보가 없어 탐색이 안 된다 → 먼저 그대로 다시 담아(mkv) 길이를 기록한다
  const src = path.join(RAW, `${id}-fixed.mkv`);
  run(['-i', path.join(RAW, `${id}.webm`), '-c', 'copy', src]);
  // 세로 화면(용의자)은 세로 기준으로 줄인다
  const portrait = meta.height > meta.width;
  const scale = portrait ? 'scale=-2:844' : 'scale=960:-2';
  const vf = `${meta.crop ? `crop=${meta.crop},` : ''}fps=24,${scale}:flags=lanczos,format=yuv420p`;
  // 끝에서 tail 초 앞이 클립 시작. 영상이 실제 시간보다 짧으면 같은 비율로 줄인다 (skip: 앞을 더 건너뛰기)
  const probe = spawnSync(ffmpeg, ['-hide_banner', '-i', src], { encoding: 'utf8' }).stderr;
  const [, hh, mm, ss] = probe.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const videoLen = +hh * 3600 + +mm * 60 + +ss;
  const ratio = Math.min(1, videoLen / meta.wall);
  // 여러 구간을 이어 붙일 수도 있다 (segments: 기다리는 시간을 잘라 낸 데모)
  const segments = meta.segments ?? [{ tail: meta.tail - (meta.skip ?? 0) / ratio, len: meta.duration }];
  const inputs = segments.flatMap((s) => ['-sseof', String(-(s.tail * ratio)), '-t', String(s.len), '-i', src]);
  const graph =
    segments.map((_, i) => `[${i}:v]${vf}[v${i}]`).join(';') +
    `;${segments.map((_, i) => `[v${i}]`).join('')}concat=n=${segments.length}:v=1:a=0[out]`;
  const from = -(segments[0].tail * ratio);
  console.log(`${id}: 원본 ${videoLen.toFixed(1)}s / 실제 ${meta.wall.toFixed(1)}s, 구간 ${segments.map((s) => `끝-${(s.tail * ratio).toFixed(1)}s부터 ${s.len}s`).join(' + ')}`);
  const common = [...inputs, '-filter_complex', graph, '-map', '[out]', '-an', '-t', String(meta.duration)];

  for (const crf of [24, 27, 30, 33, 36]) {
    run([...common, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-movflags', '+faststart', path.join(OUT, `${id}.mp4`)]);
    if (fs.statSync(path.join(OUT, `${id}.mp4`)).size <= LIMIT) break;
  }
  for (const crf of [34, 38, 42, 46]) {
    run([...common, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(crf), '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', path.join(OUT, `${id}.webm`)]);
    if (fs.statSync(path.join(OUT, `${id}.webm`)).size <= LIMIT) break;
  }
  // 포스터: 영상 첫 프레임
  run(['-sseof', String(from), '-i', src, '-frames:v', '1', '-vf', vf.replace(',format=yuv420p', ''), '-q:v', '4', path.join(OUT, `${id}-poster.jpg`)]);

  const kb = (f) => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0) + 'KB';
  console.log(`${id}: mp4 ${kb(`${id}.mp4`)} · webm ${kb(`${id}.webm`)} · poster ${kb(`${id}-poster.jpg`)} · ${meta.duration}s`);
}
