// 프로젝트별 데모 영상 (public/demos/<id>.mp4 · .webm · -poster.jpg)
// 녹화·변환 스크립트: scripts/record-demos/ (프로젝트별 파일 + encode.mjs)
export const DEMO_VIDEOS = {
  drone: { id: 'drone', label: '피크 주문을 켜면 드론 여러 대가 경로선을 따라 이륙·비행하는 장면' },
  'drone-crane': { id: 'drone-crane', label: '지도에 없는 크레인을 센서로 알아채고 새 경로(초록 선)로 피하는 장면' },
  'ai-law': { id: 'ai-law', label: '저장소 주소를 넣고 진단하면 결과 카드와 근거 줄이 나오는 장면' },
  suspect: { id: 'suspect', label: '휴대폰 화면에서 지도를 걸어가 증거를 조사하고, 회의에서 공개해 9:30 흔적이 나타나는 장면', portrait: true },
};
