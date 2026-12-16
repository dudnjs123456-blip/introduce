// 리디자인(A안) 첫 화면과 프로젝트 카드에 쓰는 요약 데이터.
// 숫자는 모두 projects.js 슬라이드에 근거가 있는 것만 쓴다.

export const heroStats = [
  { value: '4개', label: '지금 바로 써 볼 수 있는 배포 서비스' },
  { value: '142개', label: '드론 시뮬레이터 자동 테스트' },
  { value: '50→7.5초', label: '법령 코드 진단 시간 단축' },
  { value: '24→46건', label: '같은 30분, 드론 배송 완료 수' },
];

// 대표 프로젝트 (순서대로 보여 줌)
export const featured = [
  {
    id: 'drone',
    tag: '3D 시뮬레이션',
    tint: 'mint',
    metric: '24→46건',
    metricLabel: '같은 30분, 배송 완료 수',
    title: '드론 배송 3D 시뮬레이터',
    image: '/drone-ops.jpg',
    imageAlt: '드론 배송 시뮬레이터 운항 관제 화면',
    problem: '드론 16대가 바람 속에서 부딪히지 않고, 배송 시간을 실제로 줄일 수 있는가',
    solution: '3D A* 경로 탐색과 시간-공간 예약표, 가게 전속 드론과 발코니 도크',
    result: '무풍 피크 운항 이격 위반 0건, 30분 완료 24 → 46건',
    tags: ['Next.js', 'React Three Fiber', 'TypeScript', 'Vitest 142'],
    demoLabel: '직접 실행',
  },
  {
    id: 'ai-law',
    tag: '정적 분석',
    tint: 'blue',
    metric: '50→7.5초',
    metricLabel: '저장소 하나 진단 시간',
    title: 'AI 법령 코드 진단',
    image: '/ai-law-scan.jpg',
    imageAlt: 'AI 법령 코드 진단 결과 화면',
    imagePosition: 'top',
    problem: 'AI 기본법 시행, 중소기업은 "우리도 대상인가"부터 판단하기 어렵다',
    solution: '깃 주소만 넣으면 코드를 읽어 법령 25개별로 근거 줄과 고치는 방법을 제시',
    result: '진단 50초 → 7.5초, 실제 게임에서 고칠 문제 3건 발견',
    tags: ['Next.js', 'Node.js', '정적 분석', 'GitHub API'],
    demoLabel: '직접 진단',
  },
  {
    id: 'suspect',
    tag: '실시간 멀티플레이',
    tint: 'warm',
    metric: '3~4명',
    metricLabel: '휴대폰으로 바로 같이 플레이',
    title: '오늘 밤의 용의자',
    image: '/suspect-play-4-search.jpg',
    imageAlt: '오늘 밤의 용의자 휴대폰 수사 화면',
    phone: true,
    problem: '말 잘하는 사람이 아니라 증거를 모은 사람이 이기는 추리 게임, 정보가 새면 끝',
    solution: '서버만 진행하고 플레이어마다 볼 수 있는 정보만 따로 전송, Claude AI 증인',
    result: '휴대폰 3~4명이 바로 플레이, 질문으로 속여도 정답이 새지 않는 증인',
    tags: ['React', 'Socket.IO', 'Claude API'],
    demoLabel: '플레이',
  },
];

// 그 밖의 작업
export const others = [
  {
    id: 'eywa',
    kicker: '실무 · 팀 프로젝트',
    title: 'EYWA 학원 관리 시스템',
    image: '/eywa-parent-rides.png',
    imageAlt: 'EYWA 학부모 등하원 화면',
    portrait: true,
    text: '학부모 셔틀 변경을 DB 저장 · 변경 이력 · 직원용 관리 화면까지 연결했습니다.',
    stack: 'Next.js · TypeScript · Supabase',
  },
  {
    id: 'ironfist',
    kicker: '개인 · 진행 중',
    title: 'Together 웹 3D RPG',
    image: '/ironfist-versus.jpg',
    imageAlt: 'Together 1:1 대전 화면',
    text: '브라우저 3D 격투, 서울 생활 모드, 실시간 멀티플레이, Claude로 대화하는 NPC.',
    stack: 'Three.js · Supabase Realtime · Claude API',
  },
  {
    id: 'albartoon',
    kicker: '처음 혼자 만든 풀스택',
    title: '알바툰',
    image: '/메인페이지.jpg',
    imageAlt: '알바툰 메인 화면',
    imagePosition: 'top',
    text: '출근부 · 일정표 · 실시간 채팅 · 근무일지를 갖춘 알바 근무 관리 플랫폼.',
    stack: 'React · Node.js · MySQL · Socket.IO',
  },
];

export const aiPrinciples = [
  { title: '기획 문서로 시작', text: '목표 · 설계 원칙 · 기본 수치 · 하지 않을 것을 먼저 정해, AI 결과가 맞는지 문서로 판단합니다.' },
  { title: '멈춰서 직접 확인', text: '"넣어도 반응이 없다"는 불편이 원클릭 시나리오로, "보는 위치가 제한된다"가 자유 비행 카메라로 바뀌었습니다.' },
  { title: '검증 기준을 먼저', text: '드론 테스트 142개, 법령 진단은 오탐을 고칠 때마다 같은 상황의 테스트를 추가했습니다.' },
  { title: '틀린 결과는 버린다', text: '버그로 잘못 잰 결과는 버리고 다시 측정했고, 이미 무료로 있는 창업 아이템은 조사 뒤 접었습니다.' },
];

export const aiFlow = ['기획 문서', 'AI 구현', '직접 실행 · 측정', '피드백을 요구사항으로', '다음 마일스톤'];

export const lessons = [
  { title: '문서가 기준이 된다', text: '드론 시뮬레이터에서 목표와 범위를 문서로 먼저 정해 두니, AI가 만든 결과가 방향에 맞는지 그 문서로 판단할 수 있었습니다.' },
  { title: '오탐은 실제 코드로 돌려야 보인다', text: '법령 진단 규칙은 깔끔해 보여도, 실제 저장소에 돌리자 NPC 대사가 의료 AI로 잡히는 식의 오류가 나왔습니다.' },
  { title: '한계를 숫자로 드러낸다', text: '바람 8m/s에서 이격 기준을 못 지키는 순간을 숨기지 않고, 운항 대수를 줄여야 한다는 결론으로 정리했습니다.' },
  { title: '혼자 만들어 보며 협업을 배웠다', text: '알바툰을 처음부터 혼자 만들며 서비스 하나에 얼마나 많은 일이 필요한지 알았고, EYWA 팀 작업으로 이어졌습니다.' },
];
