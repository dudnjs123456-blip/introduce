// 자동 생성: node scripts/build-code-highlights.mjs (손으로 고치지 말고 스크립트의 SPEC 을 고친다)
// 코드 미리보기는 각 저장소의 고정 커밋에서 복사한 것이다 (실시간으로 불러오지 않음)
/* eslint-disable no-template-curly-in-string */ // 코드 속 ${...} 는 템플릿이 아니라 복사한 원문
export const CODE_HIGHLIGHTS = {
  "drone": [
    {
      "title": "3D A* 경로 탐색",
      "file": "src/sim/pathfinding/astar.ts",
      "why": "비용을 거리 대신 \"비행 시간\"으로 둬서, 건물 위로 넘을지 옆으로 돌지를 상승 속도·순항 속도에 맞춰 고르게 했습니다.",
      "url": "https://github.com/dudnjs123456-blip/drone-delivery-sim/blob/bcab002a16ccf7ab47e92201b4b69f78fd70db82/src/sim/pathfinding/astar.ts#L80-L130",
      "lines": "L80-L130",
      "sha": "bcab002",
      "preview": [
        {
          "start": 23,
          "code": "export function travelTime(dh: number, dz: number, p: TimeCostParams): number {\n  const th = dh / p.horizSpeed;\n  const tv = dz >= 0 ? dz / p.climbRate : -dz / p.descentRate;\n  return th > tv ? th : tv;\n}"
        },
        {
          "start": 112,
          "code": "    for (const [di, dj, dk] of NEIGHBORS) {\n      const i = ci + di;\n      const j = cj + dj;\n      const k = ck + dk;\n      if (!grid.inBounds(i, j, k)) continue;\n      const n = grid.index(i, j, k);\n      if (closed[n] || grid.blocked[n]) continue;\n      // 대각 이동이 막힌 셀의 모서리를 자르지 않도록, 수평 대각선은 양옆 셀도 비어 있어야 한다\n      if (di && dj && (grid.blocked[grid.index(ci + di, cj, ck)] || grid.blocked[grid.index(ci, cj + dj, ck)])) continue;\n      const ng = g[cur] + travelTime(Math.hypot(di, dj) * cell, dk * layerH, p);\n      if (ng < g[n]) {\n        g[n] = ng;\n        came[n] = cur;\n        heap.push(n, ng + h(i, j, k));\n      }"
        }
      ]
    },
    {
      "title": "시간-공간 예약 테이블",
      "file": "src/sim/traffic/reservationTable.ts",
      "why": "하늘을 15m 칸 × 1초로 나눠, 같은 시간 칸에서 이웃 칸까지 비어 있어야 예약되게 해 \"서로 15m 이상\"을 계산으로 보장했습니다.",
      "url": "https://github.com/dudnjs123456-blip/drone-delivery-sim/blob/bcab002a16ccf7ab47e92201b4b69f78fd70db82/src/sim/traffic/reservationTable.ts#L1-L53",
      "lines": "L1-L53",
      "sha": "bcab002",
      "preview": [
        {
          "start": 1,
          "code": "/**\n * 시간-공간 예약 테이블.\n * 공간을 최소 이격 거리 크기(c)의 정육면체 셀로, 시간을 slotSec 칸으로 나눈다.\n * 각 드론은 시간 칸마다 \"그 칸 동안 지나가는 모든 셀\"을 예약한다.\n * 새 궤적은 같은 시간 칸에서 자기 셀의 26 이웃(+자기 자신)에 다른 드론의 예약이 없어야 한다.\n * → 두 드론의 셀이 서로 이웃이 아니면 어느 축으로든 한 칸(c) 이상 떨어져 있으므로 거리 ≥ c 가 보장된다.\n */"
        },
        {
          "start": 43,
          "code": "  /** baseSlot 부터 footprint 를 놓을 수 있는지 (다른 드론 예약과 이웃하지 않는지) */\n  isFree(droneId: string, baseSlot: number, fp: Footprint): boolean {\n    for (let s = 0; s < fp.length; s++) {\n      const taken = this.slots.get(baseSlot + s);\n      if (!taken || fp[s].length === 0) continue;\n      for (const key of fp[s]) {\n        if (this.neighborTaken(taken, key, droneId)) return false;\n      }\n    }\n    return true;\n  }"
        }
      ]
    },
    {
      "title": "엔진과 예측이 같은 비행 함수를 쓴다",
      "file": "src/sim/traffic/predict.ts",
      "why": "출발 전에 예약할 궤적을 실제 엔진과 똑같은 stepMission 으로 끝까지 돌려 만듭니다. 예측과 실제 비행이 어긋날 틈을 없앴습니다.",
      "url": "https://github.com/dudnjs123456-blip/drone-delivery-sim/blob/bcab002a16ccf7ab47e92201b4b69f78fd70db82/src/sim/traffic/predict.ts#L130-L180",
      "lines": "L130-L180",
      "sha": "bcab002",
      "preview": [
        {
          "start": 1,
          "code": "/**\n * 임무 궤적 예측: 엔진과 같은 stepMission 을 출발 스텝 0 부터 끝까지 돌려\n * 비행 중(지상 제외) 위치를 시간 칸별 셀 목록(footprint)으로 만든다."
        },
        {
          "start": 140,
          "code": "  const m: MissionLegs = { ...legs, departStep: 0 };\n  const pr = newProgress();\n  const kin = { position: { ...start }, velocity: { x: 0, y: 0, z: 0 } };\n  const fp: Set<number>[] = [];\n  let landedStep = -1;\n  let returnStartStep = -1;\n  let outDescendStep = -1;\n  let backDescendStep = -1;\n  let airborneSteps = 0;\n\n  for (let step = 0; step < MAX_STEPS; step++) {\n    const ev = stepMission(m, pr, kin, step, lim, dt, windAt);\n    if (ev === 'LANDED') landedStep = step;\n    if (ev === 'RETURN_START') returnStartStep = step;"
        }
      ]
    }
  ],
  "ai-law": [
    {
      "title": "법령별 판정 규칙",
      "file": "scan.mjs",
      "why": "AI가 그때그때 판단하지 않고 미리 정한 규칙으로 판정해, 같은 코드면 늘 같은 결과와 근거 줄이 나오게 했습니다.",
      "url": "https://github.com/dudnjs123456-blip/ai-law-scanner/blob/20b525984955a07667128c946b361d258e689d33/scan.mjs#L252-L283",
      "lines": "L252-L283",
      "sha": "20b5259",
      "preview": [
        {
          "start": 263,
          "code": "  // AI 기본법\n  const L = LAWS[0];\n  if (!live.length) f(L, '제31조 제1항', 'AI 이용 사실 사전 고지', 'lo', '서비스 실행 중에 생성형 AI를 부르는 코드가 없어요.');\n  else if (!exposed.length) f(L, '제31조 제1항', 'AI 이용 사실 사전 고지', 'mid', `생성형 AI 호출 ${live.length}곳이 이용자 화면에 닿는지 코드로 추적하지 못했어요.`, [], live.map(at));\n  else if (missing.length && !ev.globalDisclosure) f(L, '제31조 제1항', 'AI 이용 사실 사전 고지', 'hi', `생성형 AI 결과가 이용자 화면으로 나가는데, 화면 어디에서도 AI 안내 문구를 찾지 못했어요.`,\n    ['AI 기능을 처음 쓰기 전에 \"AI가 만든 콘텐츠\"라는 안내를 띄우기', '이용약관이나 서비스 소개에 AI 사용 사실 적기'], exposed.map(at));\n  else f(L, '제31조 제1항', 'AI 이용 사실 사전 고지', 'ok', '이용자 화면에서 AI 안내 문구를 찾았어요. 첫 이용 전에 보이는지 확인하세요.', [], [ev.globalDisclosure, ...exposed.flatMap((s) => s.disclosure)]);\n\n  if (!live.length) f(L, '제31조 제2항', '생성형 AI 결과물 표시', 'lo', '실행 중에 결과물을 생성하는 AI가 없어요.');\n  else if (missing.length) f(L, '제31조 제2항', '생성형 AI 결과물 표시', 'hi', `AI 결과물이 보이는 화면에 \"AI가 만들었다\"는 표시가 없어요.`,\n    ['결과물 옆에 \"AI 생성\" 표시 넣기', '이미지·음성이면 워터마크와 안내창을 함께 쓰기'], missing.flatMap((s) => s.ui.map((u) => ({ file: u, line: 0, code: `${s.endpoint ?? s.file} 결과를 보여주는 화면` }))));\n  else if (exposed.length) f(L, '제31조 제2항', '생성형 AI 결과물 표시', 'ok', '결과물이 보이는 화면에서 표시를 찾았어요.', [], exposed.flatMap((s) => s.disclosure));\n  else f(L, '제31조 제2항', '생성형 AI 결과물 표시', 'mid', '결과물이 어느 화면에 보이는지 확인이 필요해요.', [], live.map(at));"
        }
      ]
    },
    {
      "title": "AI 호출 경로를 화면 파일까지 따라가기",
      "file": "scan.mjs",
      "why": "서버의 AI 호출 경로(예: /api/npc-chat)를 부르는 화면 파일을 찾아, 그 화면에 AI 표시 문구가 있는지 확인합니다.",
      "url": "https://github.com/dudnjs123456-blip/ai-law-scanner/blob/20b525984955a07667128c946b361d258e689d33/scan.mjs#L174-L197",
      "lines": "L174-L197",
      "sha": "20b5259",
      "preview": [
        {
          "start": 176,
          "code": "  for (const s of live) {\n    aiContext.add(s.file);\n    for (const i of importsOf(byRel.get(s.file))) aiContext.add(i);\n    let callers = [];\n    if (s.endpoint) {\n      const r = new RegExp(`['\"\\`]${esc(s.endpoint)}(?:['\"\\`?/])`);\n      callers = appSrc.filter((g) => g.rel !== s.file && r.test(g.code)).map((g) => g.rel);\n    } else if (/\\.(tsx|jsx|vue|svelte|html)$/.test(s.file)) callers = [s.file];\n    const ui = new Set(callers);\n    for (const c of callers) for (const i of importersOf(c)) ui.add(i);\n    s.ui = [...ui].filter((u) => /\\.(tsx|jsx|vue|svelte|html)$/.test(u));\n    s.exposed = callers.length > 0;\n    s.disclosure = [];\n    for (const u of s.ui) {\n      const g = byRel.get(u);\n      const m = DISCLOSE.exec(g.code) || (s.kind !== 'text' && WATERMARK.exec(g.code));\n      if (m) { const ln = lineOf(g.code, m.index); s.disclosure.push({ file: u, line: ln, code: lineText(g.raw, ln) }); }\n    }"
        }
      ]
    },
    {
      "title": "남의 코드를 안전하게 풀기",
      "file": "lib/fetch-repo.mjs",
      "why": "받은 압축은 크기 제한을 넘으면 중단하고, 심볼릭 링크 같은 특수 항목은 풀지 않으며, 저장소 밖을 가리키는 경로는 버립니다.",
      "url": "https://github.com/dudnjs123456-blip/ai-law-scanner/blob/20b525984955a07667128c946b361d258e689d33/lib/fetch-repo.mjs#L14-L52",
      "lines": "L14-L52",
      "sha": "20b5259",
      "preview": [
        {
          "start": 19,
          "code": "  let bytes = 0;\n  for await (const chunk of dl.body) {\n    bytes += chunk.length;\n    if (bytes > maxDownload) throw new Error('too_big');\n    parts.push(chunk);"
        },
        {
          "start": 33,
          "code": "      filter: (p, entry) => {\n        if (entry.type === 'Directory') return true;\n        if (entry.type !== 'File' || ++files > maxFiles) return false;\n        const rel = p.split('/').slice(1).join('/'); // 맨 앞 폴더(저장소-커밋)를 뺀 경로\n        if (needsContent(rel)) return true;\n        nameOnly.push(rel);\n        return false;\n      },"
        },
        {
          "start": 43,
          "code": "  // 이름만 남길 파일은 빈 파일로 만든다. 저장소 밖으로 나가는 경로는 무시한다\n  const base = path.resolve(dir);\n  for (const rel of nameOnly) {\n    const target = path.resolve(base, rel);\n    if (!rel || !target.startsWith(base + path.sep)) continue;\n    fs.mkdirSync(path.dirname(target), { recursive: true });\n    fs.writeFileSync(target, '');"
        }
      ]
    }
  ],
  "suspect": [
    {
      "title": "플레이어마다 보여도 되는 정보만",
      "file": "server/src/game.ts",
      "why": "서버가 사람마다 화면 정보를 따로 만듭니다. 다른 방에 있는 사람의 위치와 남이 찾은 증거 내용은 아예 보내지 않습니다.",
      "url": "https://github.com/dudnjs123456-blip/tonight-suspect/blob/4ca048b37fa95fef791a24ac3fb81ba03b3fad56/server/src/game.ts#L440-L478",
      "lines": "L440-L478",
      "sha": "4ca048b",
      "preview": [
        {
          "start": 454,
          "code": "        const visible =\n          owner.id === p.id ||\n          this.phase === 'end' ||\n          (this.phase !== 'role' && zoneAt(d.map, owner.x, owner.y)?.id === myZone?.id);\n        if (visible) tokens.push({ characterId: c.id, x: owner.x, y: owner.y, isNpc: false });\n      }\n    }\n\n    const markers: EvidenceMarker[] = [];\n    if (inGame && this.phase !== 'role') {\n      for (const e of d.evidence) {\n        if (!this.evidenceOnMap(e)) continue;\n        const f = this.found.get(e.id);\n        const status = !f ? 'unknown' : f.revealed ? 'revealed' : f.finderId === p.id ? 'mine' : 'taken';\n        const showName = status === 'mine' || status === 'revealed' || this.phase === 'end';\n        markers.push({ id: e.id, x: e.pos[0], y: e.pos[1], status, name: showName ? (f?.name ?? e.name) : null });"
        }
      ]
    },
    {
      "title": "서버의 의도 검사",
      "file": "server/src/game.ts",
      "why": "휴대폰은 \"이 증거 조사\" 같은 의도만 보내고, 서버가 단계·존재 여부·이미 조사됨·거리를 차례로 검사한 뒤에만 상태를 바꿉니다.",
      "url": "https://github.com/dudnjs123456-blip/tonight-suspect/blob/4ca048b37fa95fef791a24ac3fb81ba03b3fad56/server/src/game.ts#L247-L298",
      "lines": "L247-L298",
      "sha": "4ca048b",
      "preview": [
        {
          "start": 261,
          "code": "  investigate(p: Player, evidenceId: string): { error?: string; card?: EvidenceCard } {\n    if (!this.isSearch) return { error: '수사 시간에만 조사할 수 있어요.' };\n    const e = this.evidence(evidenceId);\n    if (!e || !this.evidenceOnMap(e)) return { error: '그런 단서는 없어요.' };\n    if (this.found.has(e.id)) return { error: '누군가 이미 조사해 갔어요.' };\n    if (!isNear(this.data.map, p.x, p.y, e.pos[0], e.pos[1])) return { error: '더 가까이 가야 해요.' };\n    const swapped = this.replaced.has(e.id);\n    const f: Found = {\n      finderId: p.id,\n      name: swapped ? (e.altName ?? e.name) : e.name,\n      text: swapped ? (e.altText ?? e.text) : e.text,\n      revealed: false,\n    };\n    this.found.set(e.id, f);\n    return { card: this.card(e.id, f) };\n  }"
        }
      ]
    },
    {
      "title": "AI 증인 프롬프트와 대체 답변",
      "file": "server/src/witness.ts",
      "why": "증인은 목록에 있는 것만 사실로 말하고 범인을 단정하지 않게 했고, API 키가 없거나 실패하면 키워드 답변으로 넘어가 게임이 멈추지 않습니다.",
      "url": "https://github.com/dudnjs123456-blip/tonight-suspect/blob/4ca048b37fa95fef791a24ac3fb81ba03b3fad56/server/src/witness.ts#L19-L80",
      "lines": "L19-L80",
      "sha": "4ca048b",
      "preview": [
        {
          "start": 28,
          "code": "    '- 위 목록에 있는 것만 사실로 말한다. 목록에 없는 건 모른다고 얼버무린다. 새로운 목격담이나 세부 사항을 지어내지 않는다.',\n    '- 누가 범인인지 단정하거나 추측해 주지 않는다. 물으면 그건 탐정님들이 판단할 일이라고 한다.',"
        },
        {
          "start": 66,
          "code": "      const msg = await stream.finalMessage();\n      if (streamed && msg.stop_reason !== 'refusal') return;\n      if (streamed) return; // 일부라도 답했으면 그대로 둔다\n      console.warn(`[witness] 빈 응답 또는 거절 (stop_reason=${msg.stop_reason}), fallback 사용`);\n    } catch (err) {\n      if (err instanceof Anthropic.APIError) console.warn(`[witness] API 오류 ${err.status}: ${err.message}`);\n      else console.warn('[witness] 호출 실패:', err);\n      if (streamed) {\n        onDelta('…');\n        return;\n      }\n    }\n  }\n  await streamFallback(fallbackAnswer(w, question), onDelta);"
        }
      ]
    }
  ],
  "ironfist": [
    {
      "title": "같은 입력 → 같은 결과인 격투 엔진",
      "file": "src/game/core/match.ts",
      "why": "한 판의 상태를 화면과 분리된 순수 로직으로 두고, 한 번 부를 때마다 정확히 1/60초씩 진행합니다. 리플레이가 입력만 다시 넣어 재생됩니다.",
      "url": "https://github.com/dudnjs123456-blip/ONE/blob/244105bd52bea5e927ebdba901434f837687845d/src/game/core/match.ts#L56-L140",
      "lines": "L56-L140",
      "sha": "244105b",
      "preview": [
        {
          "start": 57,
          "code": " * 한 판의 전체 게임 상태. 순수 로직이라 렌더러/DOM 과 무관하며,\n * 같은 입력이면 항상 같은 결과가 나온다 (리플레이 / 롤백 넷코드의 전제).\n */"
        },
        {
          "start": 115,
          "code": "  step() {\n    this.frame++;\n    this.phaseFrame++;\n    const [a, b] = this.fighters;\n    a.snapshot();\n    b.snapshot();\n    updateCameraAxis(this, a, b);\n\n    const acceptInput = this.phase === 'fight' || (this.mode === 'training' && this.phase !== 'intro');\n    for (const i of [0, 1] as const) {\n      const self = this.fighters[i];\n      const opponent = this.fighters[1 - i];\n      const input = acceptInput\n        ? this.controllers[i].read({ self, opponent, forwardIsRight: forwardIsRight(this, self, opponent), frame: this.frame })\n        : NEUTRAL_INPUT;\n      self.feed(input);\n    }"
        }
      ]
    },
    {
      "title": "고정 간격 루프",
      "file": "src/components/GameView.tsx",
      "why": "화면 프레임이 들쭉날쭉해도 쌓인 시간만큼 1/60초 단계를 돌리고, 남은 비율로 그림만 보간합니다. 느린 기기에서도 판정이 같습니다.",
      "url": "https://github.com/dudnjs123456-blip/ONE/blob/244105bd52bea5e927ebdba901434f837687845d/src/components/GameView.tsx#L313-L327",
      "lines": "L313-L327",
      "sha": "244105b",
      "preview": [
        {
          "start": 313,
          "code": "    const loop = (now: number) => {\n      raf = requestAnimationFrame(loop);\n      // 리플레이는 속도 조절 (느리게 보면 애니메이션도 같이 느려진다)\n      const dt = (Math.min(now - last, 250) / 1000) * (cur !== match ? replaySpeedRef.current : 1);\n      acc += dt * 1000;\n      last = now;\n      let steps = 0;\n      while (acc >= FRAME_MS && steps < 5) {\n        if (!pausedRef.current) cur.step();\n        acc -= FRAME_MS;\n        steps++;\n      }\n      if (steps === 5) acc = 0;\n\n      renderer.sync(cur, hitboxRef.current, makeClock(cur.frame, acc / FRAME_MS, cur.hitstop > 0, dt));"
        }
      ]
    },
    {
      "title": "차원 몬스터 계산 이어받기",
      "file": "src/game/core/field.ts",
      "why": "접속 중인 사람 중 가장 먼저 들어온 사람이 몬스터를 계산합니다. 그 사람이 나가면 다음 사람이 받아 둔 장면에서 이어서 계산합니다.",
      "url": "https://github.com/dudnjs123456-blip/ONE/blob/244105bd52bea5e927ebdba901434f837687845d/src/game/core/field.ts#L655-L667",
      "lines": "L655-L667",
      "sha": "244105b",
      "preview": [
        {
          "start": 655,
          "code": "  get hostId(): string {\n    let best = { id: this.myId, at: this.joinedAt };\n    if (!this.netId) return best.id;\n    for (const h of this.hunters.values()) {\n      if (!this.fresh(h)) continue;\n      if (h.joinedAt < best.at || (h.joinedAt === best.at && h.id < best.id)) best = { id: h.id, at: h.joinedAt };\n    }\n    return best.id;\n  }\n\n  get isHost(): boolean {\n    return this.netReady && this.hostId === this.myId;\n  }"
        }
      ]
    }
  ]
};
