// 흑백 리디자인 정적 사이트 빌드: public/ 의 이미지 등을 build/ 로 복사하고 site/ 의 페이지를 올린다.
// - site/index.html 의 <!--SUPABASE--> 자리에 방명록·코드 리뷰용 Supabase 주소와 공개(anon) 키를 넣는다.
//   값은 예전 React 빌드와 같은 환경변수(REACT_APP_SUPABASE_URL · REACT_APP_SUPABASE_ANON_KEY)에서 읽는다.
//   없으면 방명록은 이 브라우저에만 저장되고 코드 리뷰는 "연결되지 않았어요"로 보인다.
// 예전 React 사이트는 `npm run build:react` 로 빌드할 수 있고, 원본은 legacy/react-site 브랜치에 그대로 있다.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const out = path.join(root, 'build');

// 로컬에서는 .env.local / .env 값도 읽는다 (Vercel 에서는 환경변수가 이미 들어와 있다)
for (const name of ['.env.local', '.env']) {
  const file = path.join(root, name);
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, {
  recursive: true,
  // public/index.html 은 React 앱 템플릿이라 복사하지 않는다
  filter: (src) => path.relative(path.join(root, 'public'), src) !== 'index.html',
});
for (const f of ['live.js', 'live.css']) fs.copyFileSync(path.join(root, 'site', f), path.join(out, f));

const supabase = {
  url: process.env.REACT_APP_SUPABASE_URL || '',
  key: process.env.REACT_APP_SUPABASE_ANON_KEY || '',
};
const html = fs
  .readFileSync(path.join(root, 'site', 'index.html'), 'utf8')
  .replace('<!--SUPABASE-->', () => `<script>window.__SUPABASE=${JSON.stringify(supabase).replace(/</g, '\\u003c')}</script>`);
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log(`build/ 준비 완료 (Supabase ${supabase.url && supabase.key ? '연결' : '없음'})`);
