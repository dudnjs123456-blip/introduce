// 새 사이트의 살아 있는 기능: 업데이트 기록 · 방문 현황 · 방명록 · 코드 리뷰
// 예전 React 사이트(src/components/UpdateLog·StatsCard·Guestbook·CodeReview)를 그대로 옮긴 것.
// Supabase 주소와 공개(anon) 키는 빌드 때 window.__SUPABASE 로 들어온다 (scripts/build-static.mjs).
(function () {
  'use strict';

  const SB = window.__SUPABASE || {};
  const SB_URL = (SB.url || '').replace(/\/$/, '');
  const SB_KEY = SB.key || '';
  const SB_ON = Boolean(SB_URL && SB_KEY);
  const sbHeaders = (extra) => Object.assign({ apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }, extra || {});

  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* 저장소를 못 쓰면 기억하지 않는다 */ } },
  };
  const fmt = (v) => (v === null || v === undefined ? '–' : Number(v).toLocaleString('ko-KR'));

  // ───────────── GitHub 커밋 기록 ─────────────
  const OWNER = 'dudnjs123456-blip';
  const TRACKED = [
    { repo: 'introduce', label: '포트폴리오' },
    { repo: 'ONE', label: 'Together' },
    { repo: 'Albartoon', label: '알바툰' },
    { repo: 'ai-law-scanner', label: 'AI 법령 진단' },
    { repo: 'drone-delivery-sim', label: '드론 시뮬레이터' },
    { repo: 'tonight-suspect', label: '오늘 밤의 용의자' },
  ];
  const GH_CACHE = 'yyw-github-activity-v17';
  const GH_CACHE_MS = 10 * 60 * 1000;
  const SKIP = [
    /^(초기 )?커밋 메시지$/, /^변경 내용에 대한 간결한 설명$/, /추가로 수정한 내용 커밋/, /^추가 수정사항 적용$/, /^테스트$/, /^one day$/i,
    /^add gitignore$/i, /^모바일 화면 크기 조정$/, /^모바일 버튼·네브바·본문 글자 크기 조정$/, /^후기 이모지와 연락처 제목 제거$/,
    /^포트폴리오 소개글 프로젝트 경험 중심으로 보완$/, /^기술 소개 이모지 제거 및 핵심 문구 밑줄 유지$/,
    /기술 스택 강조 문구의 별 장식 제거 및 업데이트 기록 한글 표기 보완/, /^merge /i,
    /lfs|node_modules|remove_large_files|\.git directory|history clean|yallist/i,
  ];
  const TYPES = { feat: '기능', fix: '수정', style: '디자인', docs: '문서', refactor: '개선', perf: '성능', chore: '정리', test: '테스트' };
  const TRANSLATE = {
    'polish portfolio and add eywa screenshots': '포트폴리오를 다듬고 EYWA 화면 이미지 추가',
    'add new feature related to project review section': '프로젝트 후기 섹션 기능 추가',
    'isolate character skills from park work': '캐릭터 기술과 공원 기능 분리',
    'all current project files including a-tag fixes and gitignore': '링크 수정과 Git 제외 설정을 포함한 프로젝트 파일 반영',
    'add schdulesearch.js': '일정 검색 기능 추가',
    'add albal_toon.git directory': '알바툰 저장소 파일 추가',
    'add small silver girl city skills': '은발 소녀의 도시 생활 기술 추가',
    'add small silver-haired girl character': '작은 은발 소녀 캐릭터 추가',
    'app.js useeffect ref cleanup eslint error (final apply)': '화면 요소 감지 기능의 정리 오류 수정',
    'app.js a 태그 관련 최종 수정': '링크 태그 최종 수정',
    'introduce 프로젝트 오늘 수정한 내용 반영': '포트폴리오 당일 수정 사항 반영',
    'eslint error in app.js and add missing babel plugin': '코드 검사 오류 수정 및 Babel 플러그인 추가',
    'improve tornado kick leap animation': '토네이도 킥 도약 동작 개선',
    'apply leap height to vrm characters': 'VRM 캐릭터에 도약 높이 적용',
    'add small silver back-turn kick': '은발 소녀 전용 뒤돌려차기 추가',
    'add airborne spin to back-turn kick': '뒤돌려차기에 공중 회전 동작 추가',
    'improve back-turn kick side strike': '뒤돌려차기 옆 타격 동작 개선',
  };

  function readGhCache(stale) {
    try {
      const p = JSON.parse(store.get(GH_CACHE));
      if (!p) return null;
      if (!stale && Date.now() - p.savedAt > GH_CACHE_MS) return null;
      return p.commits;
    } catch { return null; }
  }
  function toEntry(item, info) {
    const first = (item.commit.message || '').split('\n')[0].trim()
      .replace(/^local[- ](test|setup):\s*/i, '')
      .replace(/\s*\(\d{4}-\d{2}-\d{2}[^)]*\)$/, '');
    if (/(코디\s*(?:템|소품)|비키니|수영복|outfit\s*items?|cosmetic\s*items?)/i.test(first)) return null;
    if (!first || SKIP.some((p) => p.test(first))) return null;
    let type = 'update';
    let text = first;
    const m = first.match(/^(\w+)(\([^)]*\))?!?:\s*(.+)$/);
    if (m && TYPES[m[1].toLowerCase()]) { type = m[1].toLowerCase(); text = m[3]; }
    if (/^initial commit/i.test(first)) { type = 'start'; text = '프로젝트 시작'; }
    text = TRANSLATE[text.trim().toLowerCase()] || text;
    return {
      sha: item.sha,
      date: (item.commit.author && item.commit.author.date) || (item.commit.committer && item.commit.committer.date),
      text, type,
      typeLabel: type === 'start' ? '시작' : TYPES[type] || '업데이트',
      repoLabel: info.label,
      url: item.html_url || null,
    };
  }
  let ghPending = null;
  function loadGithub() {
    const cached = readGhCache(false);
    if (cached) return Promise.resolve(cached);
    if (ghPending) return ghPending;
    ghPending = Promise.all(TRACKED.map((info) =>
      fetch('https://api.github.com/repos/' + OWNER + '/' + info.repo + '/commits?per_page=100')
        .then((r) => (r.ok ? r.json() : []))
        .then((items) => items.map((it) => toEntry(it, info)).filter(Boolean))
        .catch(() => [])
    )).then((lists) => {
      const commits = lists.flat().sort((a, b) => new Date(b.date) - new Date(a.date));
      if (commits.length) { store.set(GH_CACHE, JSON.stringify({ savedAt: Date.now(), commits })); return commits; }
      return readGhCache(true) || [];
    });
    return ghPending;
  }
  const dayKey = (d) => { d = new Date(d); const p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  function dayLabel(key) {
    const [y, m, d] = key.split('-').map(Number);
    const w = ['일', '월', '화', '수', '목', '금', '토'][new Date(y, m - 1, d).getDay()];
    return y + '.' + String(m).padStart(2, '0') + '.' + String(d).padStart(2, '0') + ' (' + w + ')';
  }
  function relDay(d) {
    const s = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
    const diff = Math.round((s(new Date()) - s(new Date(d))) / 86400000);
    return diff <= 0 ? '오늘' : diff === 1 ? '어제' : diff + '일 전';
  }

  // ───────────── 방문자 수 (Abacus 카운터 · 하루 한 번 · 한국 시간) ─────────────
  const COUNTER = 'https://abacus.jasoncameron.dev';
  const NS = 'dudnjs-introduce';
  const IS_LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const krDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date()).replace(/-/g, '');
  function isOwner() {
    const f = new URLSearchParams(location.search).get('owner');
    if (f === '1') store.set('yyw-owner', '1');
    if (f === '0') store.set('yyw-owner', null);
    return store.get('yyw-owner') === '1';
  }
  async function counter(action, key) {
    try {
      const r = await fetch(COUNTER + '/' + action + '/' + NS + '/' + key);
      if (r.status === 404) return 0;
      if (!r.ok) return null;
      const j = await r.json();
      return j.value == null ? 0 : j.value;
    } catch { return null; }
  }
  async function hashedIp() {
    try {
      const r = await fetch('https://api.ipify.org?format=json');
      if (!r.ok) return null;
      const { ip } = await r.json();
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('yyw-portfolio-visitor:' + ip));
      return Array.from(new Uint8Array(b).slice(0, 8), (x) => x.toString(16).padStart(2, '0')).join('');
    } catch { return null; }
  }
  async function shouldCount(today) {
    if (IS_LOCAL || isOwner()) return false;
    if (store.get('yyw-visited-day') === today) return false;
    const h = await hashedIp();
    if (h) {
      const k = 'ip-' + h + '-' + today;
      const seen = await counter('get', k);
      if (seen === null || seen > 0) return false;
      await counter('hit', k);
    }
    return true;
  }
  async function loadVisitors() {
    const today = krDay();
    const count = await shouldCount(today);
    const a = count ? 'hit' : 'get';
    const [t, total] = await Promise.all([counter(a, 'day-' + today), counter(a, 'total')]);
    if (count && t !== null) store.set('yyw-visited-day', today);
    return { today: t, total };
  }

  // ───────────── 방명록 (Supabase guestbook) ─────────────
  const GB_LOCAL = 'yyw-guestbook-local';
  const readLocalGb = () => { try { return JSON.parse(store.get(GB_LOCAL)) || []; } catch { return []; } };
  async function loadComments() {
    if (!SB_ON) return readLocalGb();
    const r = await fetch(SB_URL + '/rest/v1/guestbook?select=id,name,message,created_at&order=created_at.desc&limit=50', { headers: sbHeaders() });
    if (!r.ok) throw new Error('guestbook ' + r.status);
    return r.json();
  }
  function cooldownLeft() {
    const last = Number(store.get('yyw-guestbook-last')) || 0;
    return Math.max(0, Math.ceil((last + 30000 - Date.now()) / 1000));
  }
  async function addComment(rawName, rawMsg) {
    const name = rawName.trim().slice(0, 20);
    const message = rawMsg.trim().slice(0, 200);
    let saved;
    if (SB_ON) {
      const r = await fetch(SB_URL + '/rest/v1/guestbook', { method: 'POST', headers: sbHeaders({ Prefer: 'return=representation' }), body: JSON.stringify({ name, message }) });
      if (!r.ok) throw new Error('guestbook ' + r.status);
      saved = (await r.json())[0];
    } else {
      saved = { id: 'local-' + Date.now(), name, message, created_at: new Date().toISOString() };
      store.set(GB_LOCAL, JSON.stringify([saved].concat(readLocalGb()).slice(0, 50)));
    }
    store.set('yyw-guestbook-last', String(Date.now()));
    return saved;
  }
  function timeAgo(iso) {
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return '방금';
    if (s < 3600) return Math.floor(s / 60) + '분 전';
    if (s < 86400) return Math.floor(s / 3600) + '시간 전';
    if (s < 604800) return Math.floor(s / 86400) + '일 전';
    const d = new Date(iso);
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  // ───────────── 떠 있는 버튼과 패널 ─────────────
  const dock = document.createElement('div');
  dock.innerHTML =
    '<button type="button" class="lv-pill lv-left" id="lv-log-btn" aria-expanded="false"><span class="lv-dot"></span>업데이트 기록</button>' +
    '<button type="button" class="lv-pill lv-right" id="lv-stat-btn" aria-expanded="false"><span class="lv-dot live"></span><span id="lv-pill-today">오늘 –명</span></button>' +
    '<div class="lv-back" id="lv-back" hidden></div>' +
    '<aside class="lv-panel lv-p-left" id="lv-log" aria-label="업데이트 기록" hidden>' +
      '<div class="lv-head"><div><p class="lv-eye">GITHUB 커밋 기준</p><h2>업데이트 기록</h2></div><button type="button" class="lv-x" data-close aria-label="닫기">✕</button></div>' +
      '<div class="lv-body" id="lv-log-body"><p class="lv-empty">기록을 불러오는 중…</p></div>' +
    '</aside>' +
    '<aside class="lv-panel lv-p-right" id="lv-stat" aria-label="방문 현황" hidden>' +
      '<div class="lv-head"><div><p class="lv-eye"><span class="lv-dot live"></span>LIVE</p><h2>방문 현황</h2></div><button type="button" class="lv-x" data-close aria-label="닫기">✕</button></div>' +
      '<div class="lv-body">' +
        '<dl class="lv-grid">' +
          '<div class="lv-main"><dt>오늘 방문자</dt><dd><span id="lv-today">–</span><small>명</small></dd></div>' +
          '<div><dt>전체 방문자</dt><dd><span id="lv-total">–</span><small>명</small></dd></div>' +
          '<div><dt>30일 커밋</dt><dd><span id="lv-recent">–</span><small>개</small></dd></div>' +
          '<div><dt>마지막 업데이트</dt><dd class="lv-txt" id="lv-last">–</dd></div>' +
        '</dl>' +
        '<div class="lv-gb">' +
          '<h3>방명록 <span id="lv-gb-count"></span></h3>' +
          '<form id="lv-gb-form" autocomplete="off">' +
            '<input id="lv-gb-name" maxlength="20" placeholder="이름" aria-label="이름" autocomplete="nickname">' +
            '<textarea id="lv-gb-msg" maxlength="200" rows="3" placeholder="남기고 싶은 말을 적어 주세요" aria-label="코멘트 내용"></textarea>' +
            '<input id="lv-gb-trap" class="lv-trap" tabindex="-1" aria-hidden="true">' +
            '<div class="lv-gb-foot"><span id="lv-gb-len">0/200</span><button type="submit" id="lv-gb-submit">남기기</button></div>' +
            '<p class="lv-gb-status" id="lv-gb-status" role="status"></p>' +
            (SB_ON ? '' : '<p class="lv-note">공용 저장소 연결 전이라 지금은 이 브라우저에만 저장돼요.</p>') +
          '</form>' +
          '<ul class="lv-gb-list" id="lv-gb-list"><li class="lv-empty">불러오는 중…</li></ul>' +
        '</div>' +
      '</div>' +
    '</aside>';
  document.body.appendChild(dock);

  const back = $('#lv-back');
  const panels = { log: [$('#lv-log'), $('#lv-log-btn')], stat: [$('#lv-stat'), $('#lv-stat-btn')] };
  function openPanel(name) {
    Object.keys(panels).forEach((k) => {
      const on = k === name;
      panels[k][0].hidden = !on;
      panels[k][1].setAttribute('aria-expanded', String(on));
      panels[k][1].classList.toggle('is-hidden', on);
    });
    back.hidden = !name;
  }
  panels.log[1].addEventListener('click', () => openPanel('log'));
  panels.stat[1].addEventListener('click', () => openPanel('stat'));
  back.addEventListener('click', () => openPanel(null));
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => openPanel(null)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openPanel(null); });

  // 업데이트 기록 채우기
  let showAll = false;
  function renderLog(commits) {
    const body = $('#lv-log-body');
    if (!commits.length) {
      body.innerHTML = '<p class="lv-empty">기록을 불러오지 못했어요. <a href="https://github.com/' + OWNER + '" target="_blank" rel="noopener">GitHub에서 보기</a></p>';
      return;
    }
    const map = new Map();
    commits.forEach((c) => { const k = dayKey(c.date); if (!map.has(k)) map.set(k, []); map.get(k).push(c); });
    const days = Array.from(map.entries());
    const shown = showAll ? days : days.slice(0, 6);
    const today = dayKey(new Date());
    body.innerHTML = shown.map(([k, items]) =>
      '<div class="lv-day"><h3>' + dayLabel(k) + (k === today ? '<span class="lv-today">오늘</span>' : '') + '</h3><ul>' +
      items.map((it) => '<li><div class="lv-meta"><span class="lv-repo">' + esc(it.repoLabel) + '</span><span class="lv-type">' + esc(it.typeLabel) + '</span></div>' +
        (it.url ? '<a href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.text) + '</a>' : '<span>' + esc(it.text) + '</span>') + '</li>').join('') +
      '</ul></div>').join('') +
      (days.length > 6 ? '<button type="button" class="lv-more" id="lv-more">' + (showAll ? '접기' : '이전 기록 ' + (days.length - 6) + '일 더 보기') + '</button>' : '');
    const more = $('#lv-more');
    if (more) more.addEventListener('click', () => { showAll = !showAll; renderLog(commits); });
  }
  loadGithub().then((commits) => {
    renderLog(commits);
    const monthAgo = Date.now() - 30 * 86400000;
    $('#lv-recent').textContent = commits.filter((c) => new Date(c.date) >= monthAgo).length;
    $('#lv-last').textContent = commits[0] ? relDay(commits[0].date) : '–';
  }).catch(() => renderLog([]));

  loadVisitors().then((v) => {
    $('#lv-today').textContent = fmt(v.today);
    $('#lv-total').textContent = fmt(v.total);
    $('#lv-pill-today').textContent = '오늘 ' + fmt(v.today) + '명';
  });

  // 방명록
  const gbName = $('#lv-gb-name');
  const gbMsg = $('#lv-gb-msg');
  const gbStatus = $('#lv-gb-status');
  gbName.value = store.get('yyw-guestbook-name') || '';
  gbMsg.addEventListener('input', () => { $('#lv-gb-len').textContent = gbMsg.value.length + '/200'; });
  let comments = [];
  function renderComments() {
    $('#lv-gb-count').textContent = comments.length ? comments.length : '';
    $('#lv-gb-list').innerHTML = comments.length
      ? comments.map((c) => '<li><div class="lv-gb-meta"><b>' + esc(c.name) + '</b><time>' + timeAgo(c.created_at) + '</time></div><p>' + esc(c.message) + '</p></li>').join('')
      : '<li class="lv-empty">첫 코멘트를 남겨 주세요</li>';
  }
  loadComments().then((list) => { comments = list; renderComments(); })
    .catch(() => { $('#lv-gb-list').innerHTML = '<li class="lv-empty">코멘트를 불러오지 못했어요.</li>'; });
  $('#lv-gb-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#lv-gb-submit');
    if (btn.disabled) return;
    const say = (t, kind) => { gbStatus.textContent = t; gbStatus.className = 'lv-gb-status is-' + kind; };
    if (!gbName.value.trim() || !gbMsg.value.trim()) return say('이름과 코멘트를 모두 적어 주세요.', 'error');
    if ($('#lv-gb-trap').value) return;
    const wait = cooldownLeft();
    if (wait > 0) return say(wait + '초 뒤에 다시 남길 수 있어요.', 'error');
    btn.disabled = true; btn.textContent = '저장 중…';
    try {
      const saved = await addComment(gbName.value, gbMsg.value);
      comments = [saved].concat(comments);
      renderComments();
      gbMsg.value = ''; $('#lv-gb-len').textContent = '0/200';
      store.set('yyw-guestbook-name', gbName.value.trim());
      say('코멘트를 남겼어요. 감사합니다', 'done');
    } catch {
      say('저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.', 'error');
    } finally {
      btn.disabled = false; btn.textContent = '남기기';
    }
  });

  // ───────────── 발표 보기 모달 (details.deck) ─────────────
  // CSS 만으로도 열고 닫히지만, 여기서 이전·다음 버튼 · ← → 키 · 장 번호 · 닫힐 때 사라지는 효과를 붙인다.
  document.documentElement.classList.add('js');
  document.querySelectorAll('details.deck').forEach((deck) => {
    const track = deck.querySelector('.track');
    const count = deck.querySelector('.dk-count');
    const prev = deck.querySelector('.dk-prev');
    const next = deck.querySelector('.dk-next');
    const total = track.children.length;
    const index = () => Math.round(track.scrollLeft / (track.clientWidth + 20));
    const update = () => {
      const i = index();
      count.textContent = i + 1 + ' / ' + total;
      prev.disabled = i <= 0;
      next.disabled = i >= total - 1;
    };
    const go = (d) => track.scrollTo({ left: (index() + d) * (track.clientWidth + 20), behavior: 'smooth' });
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', update, { passive: true });
    deck.addEventListener('toggle', () => {
      if (deck.open) {
        document.querySelectorAll('details.deck[open]').forEach((d) => { if (d !== deck) d.open = false; });
        track.scrollLeft = 0;
        update();
      }
    });
    // 닫을 때 바로 사라지지 않고 서서히 사라지게
    deck.querySelector('summary').addEventListener('click', (e) => {
      if (!deck.open) return;
      e.preventDefault();
      deck.classList.add('closing');
      setTimeout(() => { deck.open = false; deck.classList.remove('closing'); }, 220);
    });
    deck.querySelector('.dk-modal').addEventListener('click', (e) => {
      if (e.target.classList.contains('dk-modal')) deck.querySelector('summary').click();
    });
  });
  document.addEventListener('keydown', (e) => {
    const deck = document.querySelector('details.deck[open]');
    if (!deck) return;
    if (e.key === 'Escape') { e.preventDefault(); deck.querySelector('summary').click(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); deck.querySelector('.dk-next').click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); deck.querySelector('.dk-prev').click(); }
  });

  // ───────────── 노트북 화면 데모 영상 (.lv) ─────────────
  // 처음엔 포스터만 보이고 영상 파일은 받지 않는다(preload="none", src 는 data-src 에 둔다).
  // 카드가 화면에 들어오면 그때 불러와 재생하고 벗어나면 멈춘다.
  // "동작 줄이기"를 켠 사용자는 자동 재생하지 않고, 재생 버튼을 눌렀을 때만 튼다.
  // 영상을 못 불러오면 .err 가 붙고 포스터가 그대로 남는다(영상은 실제로 재생될 때만 보인다).
  (function demoVideos() {
    const boxes = Array.from(document.querySelectorAll('.lv'));
    if (!boxes.length) return;
    const rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

    boxes.forEach((box) => {
      const video = box.querySelector('video');
      const btn = box.querySelector('.lv-btn');
      const sources = Array.from(video.querySelectorAll('source'));
      // userPaused: 사용자가 멈춤을 눌렀다 → 다시 화면에 들어와도 저절로 틀지 않는다
      // userPlay: 사용자가 재생을 눌렀다 → 동작 줄이기여도 화면에 있으면 튼다
      const st = { loaded: false, visible: false, userPaused: false, userPlay: false, failed: false };

      const setBtn = (playing) => {
        btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
        btn.setAttribute('aria-label', playing ? '데모 영상 멈추기' : '데모 영상 재생');
      };
      const fail = () => {
        if (st.failed) return;
        st.failed = true;
        box.classList.remove('on');
        box.classList.add('err');
        try { video.pause(); } catch { /* 이미 멈춤 */ }
        setBtn(false);
      };
      const load = () => {
        if (st.loaded) return;
        st.loaded = true;
        sources.forEach((s) => { s.src = s.dataset.src; });
        // 마지막 source 까지 실패하면 그 source 에서 error 가 난다
        if (sources.length) sources[sources.length - 1].addEventListener('error', fail);
        video.addEventListener('error', fail);
        video.load();
      };
      const play = () => {
        if (st.failed) return;
        load();
        const p = video.play();
        // 자동 재생이 막히면 포스터와 재생 버튼만 남긴다
        if (p && p.catch) p.catch(() => { if (!video.paused) return; box.classList.remove('on'); setBtn(false); });
      };
      const pause = () => { if (st.loaded) video.pause(); };
      const wants = () => st.visible && !st.userPaused && (st.userPlay || !rm.matches);

      video.addEventListener('playing', () => { box.classList.add('on'); setBtn(true); });
      video.addEventListener('pause', () => setBtn(false));

      btn.addEventListener('click', () => {
        if (st.failed) return;
        if (!video.paused && st.loaded) { st.userPaused = true; st.userPlay = false; pause(); }
        else { st.userPaused = false; st.userPlay = true; play(); }
      });

      box._lv = {
        show(v) { st.visible = v; if (wants()) play(); else if (!v) pause(); },
        motion() { if (rm.matches && !st.userPlay) pause(); else if (wants()) play(); },
      };
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => e.target._lv.show(e.isIntersecting));
      }, { threshold: 0.35 });
      boxes.forEach((b) => io.observe(b));
    } else {
      // 오래된 브라우저: 자동 재생 없이 버튼으로만
      boxes.forEach((b) => { b._lv.show = () => {}; });
    }
    const onMotion = () => boxes.forEach((b) => b._lv.motion());
    if (rm.addEventListener) rm.addEventListener('change', onMotion);
    else if (rm.addListener) rm.addListener(onMotion);
  })();

  // ───────────── 코드 리뷰 (Supabase code_review_posts) ─────────────
  const CR = $('#cr');
  if (!CR) return;
  const REPO_LABELS = {
    'dudnjs123456-blip/ONE': 'Together', 'dudnjs123456-blip/introduce': '포트폴리오', 'dudnjs123456-blip/Albartoon': '알바툰',
    'dudnjs123456-blip/ai-law-scanner': 'AI 법령 진단', 'dudnjs123456-blip/drone-delivery-sim': '드론 시뮬레이터',
    'dudnjs123456-blip/tonight-suspect': '오늘 밤의 용의자', 'dudnjs123456-blip/eywa-test': 'EYWA 테스트', 'chrismathone/eywa': 'EYWA',
  };
  const repoLabel = (r) => REPO_LABELS[r] || String(r).split('/').pop();
  const SEV = { critical: ['수정 필요', 0], warning: ['주의', 1], info: ['참고', 2], good: ['잘한 점', 3] };
  const sevOf = (s) => (SEV[s] ? s : 'info');
  const PAGE = 5;
  let posts = [];
  let repo = 'all';
  let page = 1;
  const openIds = new Set();
  const dateLabel = (d) => new Date(d + 'T00:00:00').toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

  function postHtml(p) {
    const findings = (p.findings || []).slice().sort((a, b) => SEV[sevOf(a.severity)][1] - SEV[sevOf(b.severity)][1]);
    const counts = {};
    findings.forEach((f) => { const s = sevOf(f.severity); counts[s] = (counts[s] || 0) + 1; });
    const open = openIds.has(p.id);
    const commits = p.commits || [];
    return '<article class="crp rv' + (open ? ' is-open' : '') + '">' +
      '<button type="button" class="crp-head" data-post="' + esc(p.id) + '" aria-expanded="' + open + '">' +
        '<div class="crp-meta"><span class="crp-repo">' + esc(repoLabel(p.repo)) + '</span><time>' + esc(dateLabel(p.review_date)) + '</time><span>커밋 ' + commits.length + '개</span></div>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<div class="crp-counts">' + Object.keys(SEV).filter((s) => counts[s]).map((s) => '<span class="crb crb-' + s + '">' + SEV[s][0] + ' ' + counts[s] + '</span>').join('') +
        '<span class="crp-tog">' + (open ? '접기 ▲' : '자세히 ▼') + '</span></div>' +
      '</button>' +
      (open ? '<div class="crp-body">' +
        (p.summary ? '<p class="crp-sum">' + esc(p.summary) + '</p>' : '') +
        findings.map((f) => {
          const s = sevOf(f.severity);
          return '<div class="crf crf-' + s + '"><div class="crf-head"><span class="crb crb-' + s + '">' + SEV[s][0] + '</span>' +
            (f.category ? '<span class="crf-cat">' + esc(f.category) + '</span>' : '') + '<strong>' + esc(f.title) + '</strong></div>' +
            (f.file ? '<div class="crf-file">' + esc(f.file) + '</div>' : '') +
            (f.code ? '<pre><code>' + esc(f.code) + '</code></pre>' : '') +
            (f.comment ? '<p>' + esc(f.comment) + '</p>' : '') +
            (f.suggestion ? '<p class="crf-sug"><span>제안</span>' + esc(f.suggestion) + '</p>' : '') + '</div>';
        }).join('') +
        (commits.length ? '<details class="crp-commits"><summary>리뷰한 커밋 ' + commits.length + '개</summary><ul>' +
          commits.map((c) => '<li><a href="' + esc(c.url || 'https://github.com/' + p.repo + '/commit/' + c.sha) + '" target="_blank" rel="noopener"><code>' + esc(String(c.sha).slice(0, 7)) + '</code></a> ' + esc(c.message) + '</li>').join('') +
          '</ul></details>' : '') +
      '</div>' : '') +
    '</article>';
  }
  function renderCR(scroll) {
    const repos = Array.from(new Set(posts.map((p) => p.repo)));
    const list = repo === 'all' ? posts : posts.filter((p) => p.repo === repo);
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    page = Math.min(page, pages);
    const shown = list.slice((page - 1) * PAGE, page * PAGE);
    let h = '';
    if (repos.length > 1) {
      h += '<div class="cr-chips" role="tablist" aria-label="저장소">' + ['all'].concat(repos).map((r) =>
        '<button type="button" role="tab" class="cr-chip' + (r === repo ? ' is-on' : '') + '" aria-selected="' + (r === repo) + '" data-repo="' + esc(r) + '">' + (r === 'all' ? '전체' : esc(repoLabel(r))) + '</button>').join('') + '</div>';
    }
    h += list.length ? '<div class="cr-list">' + shown.map(postHtml).join('') + '</div>' : '<p class="cr-empty">아직 올라온 리뷰가 없어요. 매일 밤 그날 커밋을 리뷰해서 올려요.</p>';
    if (pages > 1) {
      h += '<nav class="cr-pager" aria-label="리뷰 페이지"><button type="button" data-page="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="이전 페이지">‹</button>';
      for (let n = 1; n <= pages; n++) h += '<button type="button" data-page="' + n + '"' + (n === page ? ' class="is-on" aria-current="page"' : '') + '>' + n + '</button>';
      h += '<button type="button" data-page="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="다음 페이지">›</button></nav>';
    }
    CR.innerHTML = h;
    if (scroll) CR.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  CR.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !CR.contains(t)) return;
    if (t.dataset.repo) { repo = t.dataset.repo; page = 1; renderCR(false); }
    else if (t.dataset.page) { page = Number(t.dataset.page); renderCR(true); }
    else if (t.dataset.post) {
      const id = isNaN(Number(t.dataset.post)) ? t.dataset.post : Number(t.dataset.post);
      if (openIds.has(id)) openIds.delete(id); else openIds.add(id);
      renderCR(false);
    }
  });
  if (!SB_ON) { CR.innerHTML = '<p class="cr-empty">리뷰 기능이 아직 연결되지 않았어요.</p>'; return; }
  CR.innerHTML = '<p class="cr-empty">리뷰를 불러오는 중…</p>';
  fetch(SB_URL + '/rest/v1/code_review_posts?select=id,review_date,repo,title,summary,findings,commits&order=review_date.desc,repo.asc&limit=300', { headers: sbHeaders() })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => { posts = data; if (posts[0]) openIds.add(posts[0].id); renderCR(false); })
    .catch(() => { CR.innerHTML = '<p class="cr-empty">리뷰를 불러오지 못했어요.</p>'; });
})();
