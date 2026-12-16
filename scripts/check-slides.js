// 슬라이드 점검: 본문 500자 초과 · 번호 중복 · 번호 순서를 센다.
// 실행: node scripts/check-slides.js
// 글자 수 = 슬라이드 본문(content)과 갤러리 설명(items[].text)에서 HTML 태그를 뺀 글자 수 (공백 포함).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'src/App.js'), 'utf8');
const planSrc = fs.readFileSync(path.join(root, 'src/data/droneBusinessPlan.js'), 'utf8').replace(/export /g, '');

const start = app.indexOf('const projectsData = [');
const end = app.indexOf('const handleProjectClick');
const arraySrc = app.slice(start, end).replace('const projectsData =', 'return');

// eslint-disable-next-line no-new-func
const projects = new Function(`${planSrc}
  const DRONE_PLAN_SLIDES = droneBusinessPlanSlides(13);
  const DRONE_TAIL_NO = 13 + DRONE_PLAN_SLIDES.filter((s) => s.type !== 'title').length;
  ${arraySrc}`)();

const LIMIT = 500;
const plain = (t) => String(t || '').replace(/<[^>]+>/g, '');
let over = 0;
let dup = 0;
let gap = 0;

for (const p of projects) {
  const seen = new Map();
  let prev = 0;
  for (const s of p.slides) {
    const body = plain(s.content) + (s.items || []).map((i) => plain(i.text)).join('');
    const m = /^(\d+(?:-\d+)*)\./.exec(s.title || '');
    if (body.length > LIMIT) {
      over += 1;
      console.log(`[500자 초과] ${p.id} · ${s.title} · ${body.length}자`);
    }
    if (m) {
      const no = m[1];
      if (seen.has(no)) {
        dup += 1;
        console.log(`[번호 중복] ${p.id} · ${no} · "${seen.get(no)}" / "${s.title}"`);
      }
      seen.set(no, s.title);
      const n = Number(no);
      if (!no.includes('-') && n !== prev + 1) {
        gap += 1;
        console.log(`[번호 순서] ${p.id} · ${prev} 다음이 ${n}`);
      }
      if (!no.includes('-')) prev = n;
    }
  }
}

console.log(`\n500자 초과 ${over}개 · 번호 중복 ${dup}개 · 번호 건너뜀 ${gap}개`);
process.exitCode = over || dup || gap ? 1 : 0;
