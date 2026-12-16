# 데모 영상 녹화

포트폴리오 카드와 상세 슬라이드 첫 장에 들어가는 5~10초 영상을 **배포된 실제 사이트를 자동으로 조작하며** 찍는 스크립트입니다. 클릭·입력 순서가 코드로 남아 있어서, 화면이 바뀌면 다시 돌리기만 하면 됩니다.

```bash
cd scripts/record-demos
npm install                      # playwright-core, ffmpeg-static (사이트 빌드와 무관)
npx playwright-core install ffmpeg   # Playwright 녹화용 작은 ffmpeg (처음 한 번)

node drone.mjs         # 드론: 피크 주문 → 여러 대 이륙·비행 (1280×720)
node drone-crane.mjs   # 드론: 원클릭 "지도에 없는 크레인" → 회피
node ai-law.mjs        # 법령 진단: 주소 입력 → 진단 → 결과 카드·근거 줄
node suspect.mjs       # 용의자: 휴대폰(390×844) 수사 이동 → 조사 → 회의 시간 되감기
node encode.mjs        # raw/*.webm → ../../public/demos/<id>.mp4 · .webm · -poster.jpg
```

- 브라우저는 내려받지 않고 PC에 설치된 **Microsoft Edge**(`channel: 'msedge'`)를 씁니다.
- 3D(WebGL)는 **헤드리스 + 실제 GPU(`--use-angle=d3d11`)** 로 돌립니다. 이 PC에서 드론 시뮬레이터가 44.7fps로 그려졌습니다. SwiftShader(`--use-angle=swiftshader`)는 1.7fps, 창을 띄우는 headed 모드는 1fps라 쓰지 않습니다. GPU가 없는 PC는 `SWIFTSHADER=1`.
- 변환: H.264(mp4) + VP9(webm), 소리 없음, 가로 960px(세로 화면은 높이 844px), 24fps. 1.5MB를 넘으면 화질을 낮춰 다시 만듭니다. 첫 프레임은 포스터 JPG. GIF는 쓰지 않습니다.
- Playwright 원본 영상은 길이 정보가 없고 부하가 크면 시간축이 짧아져서, `encode.mjs`는 "녹화 끝에서 거꾸로" 구간을 잡고 실제 시간 대비 비율로 보정합니다. 진단·회의를 기다리는 시간은 `segments`로 잘라 내고 구간을 이어 붙입니다.
- `raw/`(원본)와 `node_modules/`는 저장소에 올리지 않습니다.

## 직접 녹화가 필요한 것 (OBS)

| 프로젝트 | 이유 | 찍을 구간 | 길이 |
|---|---|---|---|
| Together (`ironfist`) | 로그인해야 들어갈 수 있음 (자동 녹화용 계정을 만들지 않음) | ① 프롤로그: 그림자 추격 컷신이 끝나고 Shift로 달려 도망치는 장면, 또는 ② 1:1 대전(VS CPU)에서 띄우기 콤보가 들어가는 장면 | 6~8초 |
| EYWA (`eywa`) | 배포본이 없고 팀 저장소를 로컬 Docker Supabase로 띄워야 함 | 학부모 화면 탑승 장소 변경 → 저장 → 직원 화면 변경 내역에 뜨는 순간. **테스트 계정·가짜 원생 이름만** 보이게 | 8~10초 |

OBS로 찍은 파일은 `raw/<id>.webm`(또는 mp4를 webm으로 이름만 맞춰도 됨)으로 두고 `raw/<id>.json`에 `{ "id": "<id>", "tail": <끝에서 몇 초 앞부터>, "wall": <원본 길이>, "duration": <초>, "width": 1280, "height": 720 }`를 적은 뒤 `node encode.mjs <id>` 하면 같은 규격으로 변환됩니다. 그다음 `src/data/demos.js`에 한 줄 추가하면 카드와 첫 슬라이드에 나옵니다.
