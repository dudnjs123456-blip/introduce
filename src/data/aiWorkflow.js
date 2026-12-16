// "AI를 이렇게 씁니다" 섹션 자료. 숫자·링크는 각 저장소의 고정 커밋에서 확인한 것만 쓴다.
const GH = 'https://github.com/dudnjs123456-blip';
const DRONE = `${GH}/drone-delivery-sim`;
const LAW = `${GH}/ai-law-scanner`;
const ONE = `${GH}/ONE`;
const DRONE_SHA = 'bcab002a16ccf7ab47e92201b4b69f78fd70db82';
const LAW_SHA = '20b525984955a07667128c946b361d258e689d33';
const ONE_SHA = '244105bd52bea5e927ebdba901434f837687845d';

// 드론 시뮬레이터 첫 지시문 원문 일부 (2026-11-23, Claude Code 에 직접 써서 보낸 기획 문서. 저장소에는 따로 올리지 않음)
export const DRONE_PLAN_EXCERPT = `# 프로젝트: 드론 배송 3D 시뮬레이터 (1차 MVP)

## 목표
도심 아파트 단지에서 드론 여러 대가 장애물과 바람을 피해 음식을 배송하는 과정을
웹 브라우저에서 3D로 시뮬레이션한다. 배송 전체 시간(가게 → 옥상 도크 → 비행 →
단지 스테이션 → 문 앞 인계)을 구간별로 측정하는 것이 핵심이다.

## 설계 원칙
- 시뮬레이션 로직(src/sim)과 렌더링(src/components)을 완전히 분리한다.
  나중에 시뮬레이션 엔진을 PX4 SITL + Gazebo로 교체할 수 있도록
  \`SimEngine\` 인터페이스를 두고, 1차는 자체 단순 물리 엔진으로 구현한다.
- 고정 타임스텝(예: 50ms)으로 시뮬레이션을 돌리고, 배속(1x, 5x, 20x) 조절이 가능해야 한다.
- 모든 수치(최고 속도, 가속도, 배터리 용량, 고도 제한 등)는 src/sim/config.ts 한 곳에서 관리한다.

## 기본 파라미터 (config.ts)
- 드론 순항 속도: 40km/h, 최대 가속도 2m/s², 상승/하강 속도 3m/s
- 비행 고도: 60m 순항, 최대 150m (한국 기본 고도 제한)
- 운항 중단 기준: 평균 풍속 10m/s 이상 또는 돌풍 15m/s 이상

## 구현 마일스톤 (하나씩 완료하고, 끝날 때마다 실행 방법과 결과를 보고한 뒤 멈춰서 내 확인을 받을 것)
### M1. 3D 장면과 단지 모델
### M2. 드론 1대 비행
### M3. 3D 경로 탐색
- 경로 탐색 로직에 Vitest 단위 테스트 작성
### M4. 다중 드론과 충돌 회피
- 시간-공간 예약 테이블 방식으로 서로 경로가 겹치지 않게 배정
- 드론 간 최소 이격 거리(예: 15m) 위반 시 경고 표시
### M5. 바람
### M6. 양 끝단과 대시보드

## 이번 범위에서 하지 않는 것
- PX4/ArduPilot 연동, 실제 지도 API 연동, 로그인, 서버 DB
  (단, SimEngine 인터페이스와 map.json 구조는 나중에 교체하기 쉽게 설계)

## 시작 방법
1. 먼저 폴더 구조와 핵심 타입(Drone, Order, Building, WindField, SimEngine)을 제안하고 내 승인을 받는다.
2. 승인 후 M1부터 구현한다.
3. 각 마일스톤마다 \`npm run dev\`로 확인할 수 있는 상태를 유지하고, 테스트가 통과하는지 확인한다.`;

export const AI_WORK_CARDS = [
  {
    no: '01',
    title: '기획 문서로 시작한다',
    body: '코드를 부탁하기 전에 목표·설계 원칙·기본 수치·마일스톤·하지 않을 것·진행 규칙을 문서로 써서 줍니다. AI가 만든 결과가 맞는지는 제 기분이 아니라 이 문서를 기준으로 판단합니다.',
    plan: true,
    sources: [{ label: '원문: 드론 시뮬레이터 첫 지시 (2026-11-23, Claude Code 대화 기록)', note: '저장소에는 따로 올리지 않은 문서라 아래에 일부를 그대로 옮겼습니다.' }],
  },
  {
    no: '02',
    title: '멈춰서 직접 확인한다',
    body: '마일스톤이 끝날 때마다 AI를 멈추고 직접 실행해 봅니다. 써 보며 느낀 불편은 다음 요구사항이 됩니다.',
    cases: [
      { from: '"장애물을 넣어도 반응이 없다"', to: '원클릭 시나리오 + 버린 경로·새 경로 표시', url: `${DRONE}/commit/61253a728813e0065921d7cdba6a5569703bb69e`, ref: '61253a7' },
      { from: '"보고 싶은 곳을 못 본다"', to: '자유 비행 카메라', url: `${DRONE}/commit/123abdb8dd66bb9e1896afd9984281f2635a0dd3`, ref: '123abdb' },
      { from: '"30분 중 비행은 2분도 안 된다"(측정)', to: '가게 옥상 전속 드론 "드론 스루"', url: `${DRONE}/commit/94ac845d02ae378319d73e801abaea81ce6172c2`, ref: '94ac845' },
    ],
  },
  {
    no: '03',
    title: '검증 기준을 먼저 정한다',
    body: '"잘 된다"는 말 대신 숫자로 확인할 기준을 먼저 정하고, AI가 고친 뒤에도 그 기준을 다시 돌립니다.',
    evidence: [
      { value: '142개', label: '드론 Vitest 테스트 (16개 파일, 전부 통과)', url: `${DRONE}/tree/${DRONE_SHA}/src/sim`, ref: 'src/sim · bcab002' },
      { value: '27묶음', label: 'Together 화면 없이 도는 검증 스크립트 (잽 가드 +1·히트 +8 프레임 등)', url: `${ONE}/blob/${ONE_SHA}/scripts/test-all.mjs#L1-L20`, ref: 'scripts/test-all.mjs' },
      { value: '24개', label: '법령 진단 회귀 테스트 (오탐을 고칠 때마다 같은 상황을 추가)', url: `${LAW}/blob/${LAW_SHA}/tests/run.mjs#L51-L56`, ref: 'tests/run.mjs' },
    ],
  },
  {
    no: '04',
    title: '틀린 걸 버린다',
    body: 'AI가 낸 결과라도 근거가 약하면 되돌리고 다시 잽니다. 좋은 숫자보다 맞는 숫자가 중요합니다.',
    cases: [
      {
        from: '드론: 측정을 "남은 주문이 끝날 때까지"로 늘리자 짧게 잴 땐 안 보이던 바람 속 추락이 나옴',
        to: '앞선 결과 대신 새로 재고 고침 (4·6·8m/s 추락 7.0·9.0·9.3 → 0.2·2.5·6.3회)',
        url: `${DRONE}/commit/ceeb7989adac2d0d2e6c2f30a543348aaf9107ef`,
        ref: 'c0c2070 → ceeb798',
      },
      {
        from: '법령: 약국 NPC 인사말·"괄호 지문"·소개글 속 도구 이름이 위반 단서로 잡힌 오탐 3건',
        to: '판정 규칙을 좁히고 같은 상황을 테스트로 고정',
        url: `${LAW}/blob/${LAW_SHA}/scan.mjs#L206-L223`,
        ref: 'scan.mjs · 00e9345',
      },
      { from: '창업 아이템: 리뷰 답글·자소서 도우미', to: '조사해 보니 이미 포화 → 접고 AI 기본법 코드 진단으로', ref: '시장 조사 (2026-11-17)' },
    ],
  },
];

export const AI_FLOW = ['기획 문서', 'AI 구현', '직접 실행 · 측정', '피드백을 요구사항으로', '다음 마일스톤'];
