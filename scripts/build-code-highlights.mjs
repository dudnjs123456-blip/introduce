// "핵심 코드" 슬라이드 데이터 만들기: node scripts/build-code-highlights.mjs
// 각 저장소의 커밋 SHA 로 고정된 파일을 GitHub 에서 받아, 지정한 줄을 그대로 잘라 src/data/codeHighlights.js 로 쓴다.
// - 링크는 /blob/<sha>/path#Lx-Ly 형식 (main 링크는 줄이 바뀌므로 쓰지 않는다)
// - expect: 그 줄 범위에 꼭 있어야 하는 글자. 없으면 실패한다 (줄 번호가 어긋난 링크를 막는다)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OWNER = 'dudnjs123456-blip';
const REPOS = {
  drone: { repo: 'drone-delivery-sim', sha: 'bcab002a16ccf7ab47e92201b4b69f78fd70db82' },
  'ai-law': { repo: 'ai-law-scanner', sha: '20b525984955a07667128c946b361d258e689d33' },
  suspect: { repo: 'tonight-suspect', sha: '4ca048b37fa95fef791a24ac3fb81ba03b3fad56' },
  ironfist: { repo: 'ONE', sha: '244105bd52bea5e927ebdba901434f837687845d' },
};

// link: 링크가 가리키는 줄, preview: 미리보기로 보여 줄 줄 (여러 조각이면 사이에 ⋯)
const SPEC = {
  drone: [
    {
      file: 'src/sim/pathfinding/astar.ts',
      title: '3D A* 경로 탐색',
      why: '비용을 거리 대신 "비행 시간"으로 둬서, 건물 위로 넘을지 옆으로 돌지를 상승 속도·순항 속도에 맞춰 고르게 했습니다.',
      link: [80, 130],
      preview: [[23, 27], [112, 126]],
      expect: ['travelTime', 'grid.blocked'],
    },
    {
      file: 'src/sim/traffic/reservationTable.ts',
      title: '시간-공간 예약 테이블',
      why: '하늘을 15m 칸 × 1초로 나눠, 같은 시간 칸에서 이웃 칸까지 비어 있어야 예약되게 해 "서로 15m 이상"을 계산으로 보장했습니다.',
      link: [1, 53],
      preview: [[1, 7], [43, 53]],
      expect: ['이웃', 'isFree'],
    },
    {
      file: 'src/sim/traffic/predict.ts',
      title: '엔진과 예측이 같은 비행 함수를 쓴다',
      why: '출발 전에 예약할 궤적을 실제 엔진과 똑같은 stepMission 으로 끝까지 돌려 만듭니다. 예측과 실제 비행이 어긋날 틈을 없앴습니다.',
      link: [130, 180],
      preview: [[1, 3], [140, 153]],
      expect: ['stepMission'],
    },
  ],
  'ai-law': [
    {
      file: 'scan.mjs',
      title: '법령별 판정 규칙',
      why: 'AI가 그때그때 판단하지 않고 미리 정한 규칙으로 판정해, 같은 코드면 늘 같은 결과와 근거 줄이 나오게 했습니다.',
      link: [252, 283],
      preview: [[263, 275]],
      expect: ['제31조 제1항'],
    },
    {
      file: 'scan.mjs',
      title: 'AI 호출 경로를 화면 파일까지 따라가기',
      why: '서버의 AI 호출 경로(예: /api/npc-chat)를 부르는 화면 파일을 찾아, 그 화면에 AI 표시 문구가 있는지 확인합니다.',
      link: [174, 197],
      preview: [[176, 193]],
      expect: ['endpoint', 'DISCLOSE'],
    },
    {
      file: 'lib/fetch-repo.mjs',
      title: '남의 코드를 안전하게 풀기',
      why: '받은 압축은 크기 제한을 넘으면 중단하고, 심볼릭 링크 같은 특수 항목은 풀지 않으며, 저장소 밖을 가리키는 경로는 버립니다.',
      link: [14, 52],
      preview: [[19, 23], [33, 40], [43, 49]],
      expect: ["entry.type !== 'File'", 'startsWith(base'],
    },
  ],
  suspect: [
    {
      file: 'server/src/game.ts',
      title: '플레이어마다 보여도 되는 정보만',
      why: '서버가 사람마다 화면 정보를 따로 만듭니다. 다른 방에 있는 사람의 위치와 남이 찾은 증거 내용은 아예 보내지 않습니다.',
      link: [440, 478],
      preview: [[454, 469]],
      expect: ['visible', 'showName'],
    },
    {
      file: 'server/src/game.ts',
      title: '서버의 의도 검사',
      why: '휴대폰은 "이 증거 조사" 같은 의도만 보내고, 서버가 단계·존재 여부·이미 조사됨·거리를 차례로 검사한 뒤에만 상태를 바꿉니다.',
      link: [247, 298],
      preview: [[261, 276]],
      expect: ['isNear', '수사 시간에만'],
    },
    {
      file: 'server/src/witness.ts',
      title: 'AI 증인 프롬프트와 대체 답변',
      why: '증인은 목록에 있는 것만 사실로 말하고 범인을 단정하지 않게 했고, API 키가 없거나 실패하면 키워드 답변으로 넘어가 게임이 멈추지 않습니다.',
      link: [19, 80],
      preview: [[28, 29], [66, 79]],
      expect: ['단정', 'streamFallback'],
    },
  ],
  ironfist: [
    {
      file: 'src/game/core/match.ts',
      title: '같은 입력 → 같은 결과인 격투 엔진',
      why: '한 판의 상태를 화면과 분리된 순수 로직으로 두고, 한 번 부를 때마다 정확히 1/60초씩 진행합니다. 리플레이가 입력만 다시 넣어 재생됩니다.',
      link: [56, 140],
      preview: [[57, 59], [115, 131]],
      expect: ['같은 입력이면', 'step()'],
    },
    {
      file: 'src/components/GameView.tsx',
      title: '고정 간격 루프',
      why: '화면 프레임이 들쭉날쭉해도 쌓인 시간만큼 1/60초 단계를 돌리고, 남은 비율로 그림만 보간합니다. 느린 기기에서도 판정이 같습니다.',
      link: [313, 327],
      preview: [[313, 327]],
      expect: ['FRAME_MS', 'cur.step()'],
    },
    {
      file: 'src/game/core/field.ts',
      title: '차원 몬스터 계산 이어받기',
      why: '접속 중인 사람 중 가장 먼저 들어온 사람이 몬스터를 계산합니다. 그 사람이 나가면 다음 사람이 받아 둔 장면에서 이어서 계산합니다.',
      link: [655, 667],
      preview: [[655, 667]],
      expect: ['joinedAt', 'isHost'],
    },
  ],
};

const out = {};
for (const [project, items] of Object.entries(SPEC)) {
  const { repo, sha } = REPOS[project];
  out[project] = [];
  for (const it of items) {
    const raw = `https://raw.githubusercontent.com/${OWNER}/${repo}/${sha}/${it.file}`;
    const res = await fetch(raw);
    if (!res.ok) throw new Error(`${raw} → ${res.status}`);
    const lines = (await res.text()).split('\n');
    const linked = lines.slice(it.link[0] - 1, it.link[1]).join('\n');
    for (const e of it.expect) if (!linked.includes(e)) throw new Error(`${it.file}#L${it.link[0]}-L${it.link[1]} 에 "${e}" 가 없습니다`);
    const preview = it.preview.map(([a, b]) => ({ start: a, code: lines.slice(a - 1, b).join('\n') }));
    const previewLines = it.preview.reduce((n, [a, b]) => n + b - a + 1, 0);
    out[project].push({
      title: it.title,
      file: it.file,
      why: it.why,
      url: `https://github.com/${OWNER}/${repo}/blob/${sha}/${it.file}#L${it.link[0]}-L${it.link[1]}`,
      lines: `L${it.link[0]}-L${it.link[1]}`,
      sha: sha.slice(0, 7),
      preview,
    });
    console.log(`${project}  ${it.file}#L${it.link[0]}-L${it.link[1]}  미리보기 ${previewLines}줄`);
  }
}

const here = path.dirname(fileURLToPath(import.meta.url));
const target = path.join(here, '..', 'src', 'data', 'codeHighlights.js');
fs.writeFileSync(
  target,
  `// 자동 생성: node scripts/build-code-highlights.mjs (손으로 고치지 말고 스크립트의 SPEC 을 고친다)\n` +
    `// 코드 미리보기는 각 저장소의 고정 커밋에서 복사한 것이다 (실시간으로 불러오지 않음)\n` +
    '/* eslint-disable no-template-curly-in-string */ // 코드 속 ${...} 는 템플릿이 아니라 복사한 원문\n' +
    `export const CODE_HIGHLIGHTS = ${JSON.stringify(out, null, 2)};\n`,
);
console.log('→', target);

// 첫 화면에는 어느 프로젝트에 핵심 코드가 있는지만 필요하다 (본문 데이터는 슬라이드를 열 때 따로 받는다)
const indexFile = path.join(here, '..', 'src', 'data', 'codeHighlightsIndex.js');
fs.writeFileSync(indexFile, `// 자동 생성: node scripts/build-code-highlights.mjs\nexport const CODE_PROJECTS = ${JSON.stringify(Object.keys(out))};\n`);
console.log('→', indexFile);
