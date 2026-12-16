// 데모 녹화 공용 도우미
// - 브라우저는 내려받지 않고 PC에 설치된 Microsoft Edge 를 쓴다 (playwright-core + channel: 'msedge')
// - 3D(WebGL): 이 PC에서 측정한 드론 시뮬레이터 프레임 (2026-12-16)
//     헤드리스 + ANGLE d3d11(실제 GPU)  44.7fps  ← 기본값
//     헤드리스 + SwiftShader(--use-angle=swiftshader)  1.7fps
//     창을 띄우는 headed 모드  1.0fps (창이 가려지면 브라우저가 프레임을 줄임)
//   GPU 가 없는 PC 에서는 SWIFTSHADER=1 로 돌린다 (느려서 영상이 끊긴다)
// - 녹화 원본은 raw/<id>.webm, 잘라 낼 구간은 raw/<id>.json 에 남기고 encode.mjs 가 변환한다
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const RAW = path.join(HERE, 'raw');

export async function startRecording(id, { width = 1280, height = 720, mobile = false } = {}) {
  fs.mkdirSync(RAW, { recursive: true });
  const browser = await chromium.launch({
    channel: 'msedge',
    headless: true,
    args:
      process.env.SWIFTSHADER === '1'
        ? ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader']
        : ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'],
  });
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: mobile,
    locale: 'ko-KR',
    recordVideo: { dir: RAW, size: { width, height } },
  });
  const page = await context.newPage();
  // Playwright 원본 영상은 부하가 크면 시간축이 실제보다 짧아진다(프레임 누락).
  // 그래서 "클립 시작 ~ 녹화 끝" 길이(tail)를 재 두고, 변환할 때 영상 끝에서부터 거꾸로 자른다.
  const t0 = Date.now();
  let markAt = null;
  const marks = {};
  return {
    page,
    /** 지금부터 영상에 쓸 구간이 시작된다. name 을 주면 여러 구간을 이어 붙일 때 쓰는 표시가 된다 */
    mark(name) {
      if (name) marks[name] = Date.now();
      else markAt = Date.now();
      console.log(`[${id}] 표시 ${name ?? '클립 시작'}`);
    },
    /**
     * duration: 결과 영상 길이(초)
     * extra.segments: [{ from: '표시 이름', len: 초 }, ...] → 그 구간들만 차례로 이어 붙인다 (기다리는 시간 잘라 내기)
     */
    async finish(duration, extra = {}) {
      const end = Date.now();
      const tail = markAt ? (end - markAt) / 1000 : duration;
      const wall = (end - t0) / 1000;
      if (extra.segments) extra.segments = extra.segments.map((s) => ({ tail: (end - marks[s.from]) / 1000, len: s.len }));
      const video = page.video();
      await context.close();
      await browser.close();
      const src = await video.path();
      const dst = path.join(RAW, `${id}.webm`);
      fs.renameSync(src, dst);
      const meta = { id, tail, wall, duration, width, height, ...extra };
      fs.writeFileSync(path.join(RAW, `${id}.json`), JSON.stringify(meta, null, 2));
      console.log(`[${id}] 원본 저장 ${dst}`, meta);
    },
  };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 화면에 "label" 글자를 가진 칸의 숫자 값 (예: 대시보드의 "비행 중 5") */
export async function readKpi(page, label) {
  return page.evaluate((label) => {
    const el = [...document.querySelectorAll('div, span, p')].find((e) => e.childElementCount === 0 && e.textContent.trim() === label);
    const m = el?.parentElement?.innerText.replace(label, '').match(/\d+/);
    return m ? Number(m[0]) : null;
  }, label);
}
