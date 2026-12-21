// 흑백 리디자인 정적 사이트 빌드: public/ 의 이미지 등을 build/ 로 복사하고 site/index.html 을 첫 화면으로 둔다.
// 예전 React 사이트는 `npm run build:react` 로 빌드할 수 있고, 원본은 legacy/react-site 브랜치에 그대로 있다.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const out = path.join(root, 'build');

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, {
  recursive: true,
  // public/index.html 은 React 앱 템플릿이라 복사하지 않는다
  filter: (src) => path.relative(path.join(root, 'public'), src) !== 'index.html',
});
fs.copyFileSync(path.join(root, 'site', 'index.html'), path.join(out, 'index.html'));
console.log('build/ 준비 완료');
