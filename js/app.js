/* AZIT 9 — app */
(function () {
  'use strict';
  const KEY = 'azit9.v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const pad = (n) => (n < 10 ? '0' + n : '' + n);
  const WD = ['일', '월', '화', '수', '목', '금', '토'];

  function dkey(d = new Date()) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function dayLabel(k) { const d = parseKey(k); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WD[d.getDay()] + ')'; }
  function timeLabel(iso) { const d = new Date(iso); const h = d.getHours(); return (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + pad(d.getMinutes()); }
  function pick(arr, seed = 0) { return arr[Math.abs(seed) % arr.length]; }

  const needed = () => ({
    v: 1, profile: null, attendance: [], stampsExtra: 0, points: 0,
    goals: [], works: [], notes: {}, hearts: [], chat: [], flips: [],
    breaths: [], groundings: [], letters: [], labels: [], diary: [], music: [], storyLikes: [], storyNotes: {},
    days: {}, fortune: null, reportMeta: { org: '', memo: '' },
    games: { wait: { plays: 0, wins: 0, best: 0 }, focus: { plays: 0, bestAcc: 0, bestScore: 0 } }
  });

  let state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? Object.assign(needed(), JSON.parse(raw)) : needed();
  } catch (e) { state = needed(); }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage may be full */ }
  }
  function day(k = dkey()) {
    if (!state.days[k]) state.days[k] = { mood: 0, positives: 0, impulses: [] };
    const d = state.days[k];
    if (!Array.isArray(d.impulses)) d.impulses = [];
    return d;
  }
  function totalStamps() { return state.attendance.length + (state.stampsExtra || 0); }

  /* ---------- crew rank ---------- */
  const RANKS = [
    { name: '뉴비 크루', need: 0 },
    { name: '메이커 크루', need: 3 },
    { name: '아지트 키퍼', need: 8 },
    { name: '크루 캡틴', need: 15 },
    { name: '아지트 레전드', need: 30 }
  ];
  function rankOf(n) {
    const s = n == null ? totalStamps() : n;
    let idx = 0;
    RANKS.forEach((r, i) => { if (s >= r.need) idx = i; });
    return { lv: idx + 1, rank: RANKS[idx], next: RANKS[idx + 1] || null, left: RANKS[idx + 1] ? RANKS[idx + 1].need - s : 0 };
  }
  function renderRank() {
    const r = rankOf();
    const side = $('#sideRank'), nextEl = $('#sideRankNext');
    if (side) side.textContent = 'Lv.' + r.lv + ' ' + r.rank.name;
    if (nextEl) nextEl.textContent = r.next ? '다음 랭크까지 ' + r.left + '개' : '아지트의 전설이야';
    const line = $('#rankLine');
    if (line) line.innerHTML = '<b>Lv.' + r.lv + ' ' + r.rank.name + '</b><i></i><span>' + (r.next ? '다음 랭크까지 ' + r.left + '개' : '아지트의 전설이야') + '</span>';
  }

  /* ---------- toast & confetti ---------- */
  function toast(msg, icon = 'spark') {
    const wrap = $('#toasts');
    while (wrap.children.length >= 3) wrap.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<svg><use href="#i-' + icon + '"/></svg><span>' + msg + '</span>';
    wrap.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 2800);
  }
  const CONF = ['#E9A94F', '#C8714D', '#93A78D', '#F4C57C', '#E8D9C2'];
  function confetti(n = 26) {
    const box = $('#confetti');
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.left = (5 + Math.random() * 90) + '%';
      p.style.top = '-10px';
      p.style.background = CONF[i % CONF.length];
      p.style.animationDelay = (Math.random() * .4) + 's';
      p.style.animationDuration = (1.8 + Math.random() * 1.2) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      box.appendChild(p);
      setTimeout(() => p.remove(), 3200);
    }
  }
  function reward(pts, stamps, msg, icon) {
    state.points += pts;
    if (stamps) state.stampsExtra = (state.stampsExtra || 0) + stamps;
    save(); renderCounters();
    if (msg) toast(msg, icon || 'spark');
  }

  /* ---------- counters / profile ---------- */
  function renderCounters() {
    $('#sideStamps').textContent = totalStamps();
    $('#sidePoints').textContent = state.points;
    $('#topStamps').textContent = totalStamps();
    $('#topPoints').textContent = state.points;
    if (state.profile) {
      const initial = state.profile.nick.slice(0, 1);
      $('#avatarInitial').textContent = initial;
      $('#meAvatar').textContent = initial;
      $('#meName').textContent = state.profile.nick;
    }
    renderRank();
  }

  function roleOf(id) { return AZIT.roles.find((r) => r.id === id) || AZIT.roles[0]; }

  function memberCardHTML(p) {
    if (!p) return '';
    const role = roleOf(p.role);
    const tags = (p.tags || []).map((t) => '<span>' + esc(t) + '</span>').join('');
    const since = (p.joinedAt || new Date().toISOString()).slice(0, 7).replace('-', '.');
    return '<div class="mc-top"><div class="mc-brand">AZIT 9 · CREW MEMBER<b>비밀 크루 아지트</b></div><div class="mc-no">NO. ' + esc(p.no) + '</div></div>' +
      '<div class="mc-mid"><div class="mc-name">' + esc(p.nick) + '</div><div class="mc-role">' + role.emo + ' ' + esc(role.name) + '</div></div>' +
      '<div class="mc-bottom"><div class="mc-tags">' + tags + '</div><div class="mc-since">SINCE ' + since + '</div></div>';
  }
  function renderMember() {
    if (!state.profile) return;
    $('#memberCard').innerHTML = memberCardHTML(state.profile);
    $('#memberSince').textContent = 'SINCE ' + (state.profile.joinedAt || '').slice(0, 7).replace('-', '.');
    $('#meLine').textContent = '“‘' + roleOf(state.profile.role).line + '’로 살아보는 중.”';
    renderCounters();
  }

  /* ---------- daily card ---------- */
  function fortuneIndex() {
    const seed = ((state.profile && state.profile.no) || '0') + dkey();
    let h = 7;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 100000;
    return h % AZIT.fortunes.length;
  }
  function renderFortune() {
    const card = $('#todayCard');
    if (!card) return;
    const open = state.fortune && state.fortune.date === dkey();
    card.classList.toggle('open', !!open);
    $('#fortuneReveal').hidden = !open;
    if (open) {
      const line = AZIT.fortunes[state.fortune.idx % AZIT.fortunes.length];
      $('#fortuneText').textContent = line;
      $('#fortuneMeta').textContent = 'AZIT 9 · ' + dayLabel(state.fortune.date) + '의 카드';
      $('#todayTease').textContent = '오늘의 카드는 이미 열렸어. 마음이 바뀌면 다시 읽어봐.';
      $('#fortuneBtn').innerHTML = '<svg><use href="#i-spark"/></svg> 오늘의 카드 다시 보기';
    } else {
      $('#todayTease').textContent = '카드를 열면 오늘의 한 줄이 나와. 하루에 한 번이면 충분해.';
      $('#fortuneBtn').innerHTML = '<svg><use href="#i-spark"/></svg> 오늘의 카드 열기';
    }
  }
  function openFortune() {
    if (state.fortune && state.fortune.date === dkey()) { toast('오늘의 카드는 이미 열렸어. 내일 또 열려.', 'spark'); return; }
    state.fortune = { date: dkey(), idx: fortuneIndex() };
    save(); renderFortune(); confetti(12);
    toast('오늘의 카드가 열렸어.', 'spark');
  }

  /* ---------- crew code & certificate ---------- */
  const CERT_NEED = 12;
  function certScore() {
    const done = state.goals.filter((g) => g.done).length;
    return state.attendance.length * 2 + done * 2 + state.works.length * 3 + Object.keys(state.notes).length + Object.keys(state.storyNotes || {}).length + state.letters.length * 2 + state.diary.length + state.music.length;
  }
  function renderCrew() {
    if (!state.profile) return;
    const code = (state.profile.crewCode || '').trim();
    const tag = $('#crewCodeTag');
    if (tag) tag.textContent = code || 'FREE CREW';
    const inp = $('#crewCodeInput');
    if (inp) inp.value = code;
    renderCertBlock();
  }
  function renderCertBlock() {
    const el = $('#certBlock');
    if (!el) return;
    const score = certScore();
    const pct = Math.min(100, Math.round((score / CERT_NEED) * 100));
    const att = state.attendance.length, done = state.goals.filter((g) => g.done).length, works = state.works.length;
    if (score >= CERT_NEED) {
      el.innerHTML = '<div class="cert-top"><b>활동 인증 카드가 열렸어</b><span>' + score + ' / ' + CERT_NEED + '점</span></div>' +
        '<div class="cert-progress"><i style="width:100%"></i></div>' +
        '<div class="cert-ready"><p>출석 <b>' + att + '일</b> · 목표 <b>' + done + '개</b> · 작품 <b>' + works + '개</b><br>지금 바로 1080×1080 카드로 만들 수 있어.</p><button class="btn btn-primary" id="certOpen">인증 카드 만들기 <svg><use href="#i-spark"/></svg></button></div>';
    } else {
      el.innerHTML = '<div class="cert-top"><b>크루 활동 인증 카드</b><span>' + score + ' / ' + CERT_NEED + '점</span></div>' +
        '<div class="cert-progress"><i style="width:' + pct + '%"></i></div>' +
        '<p class="cert-note">출석·목표·작품 활동을 조금 더 채우면 열려. 인증까지 <b style="color:var(--amber)">' + (CERT_NEED - score) + '점</b>.</p>';
    }
    const btn = $('#certOpen');
    if (btn) btn.onclick = openCert;
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function drawCert() {
    const c = $('#certCanvas'), ctx = c.getContext('2d'), W = 1080;
    const p = state.profile || { nick: '크루', no: '000', crewCode: '' };
    const role = roleOf(p.role);
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = '#14100D'; ctx.fillRect(0, 0, W, W);
    let g = ctx.createRadialGradient(880, 120, 20, 880, 120, 620);
    g.addColorStop(0, 'rgba(233,169,79,.30)'); g.addColorStop(1, 'rgba(233,169,79,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
    g = ctx.createRadialGradient(120, 980, 20, 120, 980, 560);
    g.addColorStop(0, 'rgba(200,113,77,.26)'); g.addColorStop(1, 'rgba(200,113,77,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
    ctx.strokeStyle = 'rgba(233,169,79,.45)'; ctx.lineWidth = 2;
    roundRect(ctx, 38, 38, W - 76, W - 76, 26); ctx.stroke();
    ctx.strokeStyle = 'rgba(243,233,218,.08)'; ctx.lineWidth = 1;
    roundRect(ctx, 54, 54, W - 108, W - 108, 20); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#F3E9DA'; ctx.font = '800 44px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText('AZIT', 84, 140);
    ctx.fillStyle = '#E9A94F'; ctx.font = '700 50px "Noto Serif KR", "Noto Serif CJK KR", serif';
    ctx.fillText('9', 196, 140);
    ctx.fillStyle = 'rgba(243,233,218,.55)'; ctx.font = '500 18px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText('CREW ACTIVITY', 84, 172);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(243,233,218,.45)'; ctx.font = '500 17px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText('AZIT 9 · ' + new Date().getFullYear(), W - 84, 140);
    const rk = rankOf();
    ctx.fillStyle = '#E9A94F'; ctx.font = '600 18px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText('Lv.' + rk.lv + ' ' + rk.rank.name, W - 84, 172);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E9A94F'; ctx.font = '600 30px "Noto Serif KR", "Noto Serif CJK KR", serif';
    ctx.fillText('크루 활동 인증 카드', W / 2, 300);
    ctx.fillStyle = 'rgba(243,233,218,.5)'; ctx.font = '400 20px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText('이곳에서 만든 시간을 기록해', W / 2, 342);
    ctx.fillStyle = '#F3E9DA'; const nSize = p.nick.length > 8 ? 56 : p.nick.length > 6 ? 66 : 82;
    ctx.font = '600 ' + nSize + 'px "Noto Serif KR", "Noto Serif CJK KR", serif';
    ctx.fillText(p.nick, W / 2, 456);
    ctx.fillStyle = '#F4C57C'; ctx.font = '500 26px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText(role.name, W / 2, 505);
    const done = state.goals.filter((x) => x.done).length;
    const stats = [[state.attendance.length, '출석'], [done, '작은 목표'], [state.works.length, '만든 메뉴']];
    stats.forEach((st, i) => {
      const x = 246 + i * 294;
      ctx.fillStyle = '#E9A94F'; ctx.font = '600 62px "Noto Serif KR", "Noto Serif CJK KR", serif';
      ctx.fillText(String(st[0]), x, 630);
      ctx.fillStyle = 'rgba(243,233,218,.6)'; ctx.font = '500 20px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
      ctx.fillText(st[1], x, 668);
    });
    ctx.strokeStyle = 'rgba(243,233,218,.14)'; ctx.beginPath(); ctx.moveTo(100, 726); ctx.lineTo(W - 100, 726); ctx.stroke();
    ctx.fillStyle = 'rgba(243,233,218,.8)'; ctx.font = '600 22px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    const code = (p.crewCode || '').trim();
    ctx.fillText(code ? 'CREW CODE  ·  ' + code : 'FREE CREW  ·  AZIT 9', W / 2, 782);
    ctx.fillStyle = 'rgba(243,233,218,.42)'; ctx.font = '400 18px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText('NO. ' + p.no + '   ·   ' + new Date().toLocaleDateString('ko-KR'), W / 2, 820);
    // seal
    ctx.beginPath(); ctx.arc(862, 900, 78, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(233,169,79,.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(862, 900, 66, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(233,169,79,.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E9A94F'; ctx.font = '600 17px "Noto Sans KR", "Noto Sans CJK KR", sans-serif'; ctx.fillText('AZIT', 862, 884);
    ctx.font = '700 42px "Noto Serif KR", "Noto Serif CJK KR", serif'; ctx.fillText('9', 862, 926);
    ctx.font = '600 12px "Noto Sans KR", "Noto Sans CJK KR", sans-serif'; ctx.fillStyle = 'rgba(243,233,218,.55)'; ctx.fillText('CREW', 862, 948);
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(243,233,218,.4)'; ctx.font = '400 16px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText('이 카드는 AZIT 9에서 직접 발급했어요.', 84, 900);
    ctx.fillStyle = 'rgba(243,233,218,.3)'; ctx.font = '400 14px "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
    ctx.fillText('함께한 날들만큼, 네 자리는 단단해졌어.', 84, 930);
  }
  function openCert() {
    drawCert();
    $('#certWrap').hidden = false;
    document.body.style.overflow = 'hidden';
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!$('#certWrap').hidden) drawCert(); });
    toast('인증 카드를 만들었어. PNG로 저장해둬.', 'spark');
  }
  function closeCert() {
    $('#certWrap').hidden = true;
    document.body.style.overflow = '';
  }
  function downloadCert() {
    const c = $('#certCanvas');
    c.toBlob(function (blob) {
      if (!blob) { toast('이미지를 만들지 못했어. 다시 해볼래?', 'spark'); return; }
      const a = document.createElement('a');
      const name = (state.profile ? state.profile.nick : 'crew').replace(/[^\w가-힣-]/g, '');
      a.href = URL.createObjectURL(blob);
      a.download = 'azit9-crew-card-' + name + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 6000);
      toast('이 기기에 PNG로 저장됐어.', 'spark');
    }, 'image/png');
  }

  /* ---------- attendance ---------- */
  let stampRange = 7;
  function renderStampBoard(popKey) {
    const n = stampRange;
    let html = '';
    for (let i = n - 1; i >= 0; i--) {
      const d = addDays(new Date(), -i);
      const k = dkey(d);
      const filled = state.attendance.includes(k);
      const today = i === 0;
      html += '<div class="stamp-cell' + (filled ? ' filled' : '') + (today ? ' today' : '') + (popKey === k && filled ? ' pop' : '') + '" title="' + dayLabel(k) + '">' +
        (filled ? '<svg><use href="#i-stamp"/></svg>' : '<span style="font-size:9px;opacity:.55">' + (today ? '오늘' : '') + '</span>') +
        (n === 7 ? '<span class="d">' + WD[d.getDay()] + '</span>' : '') + '</div>';
    }
    const board = $('#stampBoard');
    board.className = 'stamp-board' + (n === 30 ? ' thirty' : '');
    board.innerHTML = html;
    const stamped = state.attendance.includes(dkey());
    $('#stampBtn').disabled = stamped;
    $('#stampBtn').innerHTML = stamped ? '<svg><use href="#i-check"/></svg> 오늘 도장 완료' : '<svg><use href="#i-stamp"/></svg> 오늘 도장 찍기';
    $('#heroStampBtn').disabled = stamped;
    $('#heroStampBtn').innerHTML = stamped ? '<svg><use href="#i-check"/></svg> 오늘 도장 완료' : '<svg><use href="#i-stamp"/></svg> 오늘의 도장 찍기';
  }

  function stampToday() {
    const k = dkey();
    if (state.attendance.includes(k)) { toast('오늘은 이미 찍었어. 내일 또 만나.', 'stamp'); renderStampBoard(); return; }
    state.attendance.push(k);
    state.points += 30;
    save(); renderCounters(); renderStampBoard(k);
    const p = state.profile || { nick: '크루' };
    const msg = pick(AZIT.stampsPraise, state.attendance.length).replace(/\{n\}/g, esc(p.nick));
    $('#attendMsg').textContent = msg;
    $('#attendMsg').classList.add('good');
    confetti(20);
    toast('출석 도장 +1 · +30P', 'stamp');
  }

  /* ---------- goals ---------- */
  function todayGoals() {
    return state.goals.filter((g) => !g.done || g.doneAt === dkey());
  }
  function goalItemHTML(g, opts) {
    return '<div class="goal-item' + (g.done ? ' done' : '') + '" data-gid="' + g.id + '">' +
      '<button class="goal-check" data-toggle="' + g.id + '" aria-label="완료 표시"><svg><use href="#i-check"/></svg></button>' +
      '<span class="txt">' + esc(g.text) + '</span>' +
      (opts && opts.del ? '<button class="del" data-del="' + g.id + '" aria-label="지우기">×</button>' : '') + '</div>';
  }
  function renderGoals() {
    const list = todayGoals();
    $('#homeGoalList').innerHTML = list.length ? list.map((g) => goalItemHTML(g)).join('') : '<p class="empty">아직 비어 있어. 아주 작은 거 하나면 충분해.</p>';
    const done = list.filter((g) => g.done).length;
    $('#goalCounter').textContent = done + ' / ' + list.length;
    $('#meGoalList').innerHTML = state.goals.length ? state.goals.map((g) => goalItemHTML(g, { del: true })).join('') : '<p class="empty">아직 목표가 없어. 오늘 안에 끝낼 수 있는 것부터.</p>';
    const allDone = state.goals.filter((g) => g.done).length;
    $('#goalRate').textContent = state.goals.length ? Math.round((allDone / state.goals.length) * 100) + '%' : '0%';
  }
  function addGoal(text) {
    const t = (text || '').trim();
    if (!t) { toast('한 글자라도 적어줘.', 'plus'); return; }
    if (state.goals.length >= 40) { toast('목표가 꽤 많아. 하나씩 가자.', 'leaf'); return; }
    state.goals.unshift({ id: uid(), text: t, done: false, date: dkey(), doneAt: null, rewarded: false });
    save(); renderGoals();
    toast('작은 목표가 생겼어.', 'check');
  }
  function toggleGoal(id) {
    const g = state.goals.find((x) => x.id === id);
    if (!g) return;
    g.done = !g.done;
    if (g.done) {
      g.doneAt = dkey();
      day().goalsDone = (day().goalsDone || 0) + 1;
      if (!g.rewarded) { g.rewarded = true; reward(15, 1, '작은 목표 하나 완료 · +15P', 'check'); confetti(14); }
    } else {
      g.doneAt = null;
    }
    save(); renderGoals(); renderBadges(); renderReport();
  }
  function delGoal(id) {
    state.goals = state.goals.filter((g) => g.id !== id);
    save(); renderGoals();
  }

  /* ---------- badges ---------- */
  function earned() { return AZIT.badges.filter((b) => { try { return b.need(state); } catch (e) { return false; } }); }
  function renderBadges() {
    const got = earned();
    const shelf = $('#badgeShelf');
    shelf.innerHTML = AZIT.badges.map((b) => {
      const on = got.some((x) => x.id === b.id);
      return '<div class="badge' + (on ? '' : ' locked') + '"><svg><use href="#i-' + b.icon + '"/></svg>' + b.name + '</div>';
    }).join('');
    const rr = rankOf();
    $('#meBadges').innerHTML = '<span>Lv.' + rr.lv + ' ' + rr.rank.name + '</span>' + got.slice(0, 3).map((b) => '<span>' + b.name + '</span>').join('');
  }

  /* ---------- workshop ---------- */
  const W = {
    bread: {
      label: '따뜻한 빵', emo: '🍞', verb: '굽기',
      bases: [
        { id: 'whole', name: '통밀 반죽', note: '고소하고 묵직하게', color: '#9B6A43' },
        { id: 'milk', name: '밀가루 반죽', note: '쫄깃하고 담백하게', color: '#C9945E' },
        { id: 'rye', name: '호밀 반죽', note: '깊고 구수하게', color: '#7C5638' },
        { id: 'croissant', name: '크루아상 반죽', note: '결이 살아있게', color: '#D9A45F' }
      ],
      ingredients: [
        { id: 'fig', name: '무화과', note: '달콤한 씨앗', color: '#7C3B4A' },
        { id: 'choco', name: '다크초콜릿', note: '쌉싸름한 조각', color: '#43291E' },
        { id: 'cheese', name: '체다 치즈', note: '짭조름한 결', color: '#D8A23E' },
        { id: 'rosemary', name: '로즈메리', note: '숲 같은 향', color: '#5F7353' },
        { id: 'nut', name: '구운 견과', note: '바삭한 소리', color: '#A9793F' },
        { id: 'cinnamon', name: '시나몬', note: '따뜻한 향', color: '#A65A32' }
      ],
      toppings: [
        { id: 'salt', name: '소금 꽃', color: '#EFE6D5' },
        { id: 'honey', name: '흐르는 꿀', color: '#D79A32' },
        { id: 'powder', name: '슈가 파우더', color: '#F3EADA' },
        { id: 'orange', name: '오렌지 필', color: '#D97B3A' },
        { id: 'herb', name: '허브 잎', color: '#7E9271' },
        { id: 'none', name: '아무것도 안 올리기', color: '#B9A58C' }
      ],
      plating: ['도자기 접시', '나무 트레이', '린넨 위'],
      timingName: '오븐',
      timingHint: '오븐 불빛이 가장 좋은 순간에 멈춰줘',
      timingUnit: '180°C'
    },
    drink: {
      label: '시그니처 음료', emo: '☕', verb: '추출',
      bases: [
        { id: 'espresso', name: '에스프레소', note: '진하고 짧게', color: '#4A2A1C' },
        { id: 'coldbrew', name: '콜드브루', note: '차갑고 맑게', color: '#3B2216' },
        { id: 'chamomile', name: '캐모마일 티', note: '꽃향 가득', color: '#C9A24B' },
        { id: 'matcha', name: '말차', note: '쌉싸름하게', color: '#6F7F4A' }
      ],
      ingredients: [
        { id: 'vanilla', name: '바닐라 시럽', note: '부드러운 단맛', color: '#D8B77A' },
        { id: 'hazel', name: '헤이즐넛', note: '고소한 향', color: '#9A6A3C' },
        { id: 'honey', name: '꿀', note: '은은한 달콤함', color: '#D79A32' },
        { id: 'grapefruit', name: '자몽', note: '상큼한 산미', color: '#D9705A' },
        { id: 'coconut', name: '코코넛', note: '둥근 향', color: '#E4D6BC' },
        { id: 'cinnamon', name: '시나몬', note: '따뜻한 향', color: '#A65A32' }
      ],
      toppings: [
        { id: 'foam', name: '우유 거품', color: '#F1E6D2' },
        { id: 'cocoa', name: '코코아 파우더', color: '#4A2E22' },
        { id: 'orange', name: '오렌지 슬라이스', color: '#D97B3A' },
        { id: 'cinnamon', name: '시나몬', color: '#A65A32' },
        { id: 'mint', name: '민트', color: '#7E9271' },
        { id: 'none', name: '아무것도 안 올리기', color: '#B9A58C' }
      ],
      plating: ['유리잔', '도자기 머그', '손잡이 없는 컵'],
      timingName: '추출',
      timingHint: '추출이 가장 좋은 지점에서 멈춰줘',
      timingUnit: '25초'
    }
  };
  let wiz = null;
  function newWiz() { return { step: 0, type: null, base: null, ing: null, timing: null, timingText: '', topping: null, plating: null, name: '', done: false }; }

  function renderStepper() {
    const names = ['종류', '베이스', '재료', '타이밍', '플레이팅', '이름'];
    $('#stepper').innerHTML = names.map((n, i) => '<span class="' + (wiz.step === i ? 'is-on' : (wiz.step > i ? 'is-done' : '')) + '">' + (wiz.step > i ? '✓ ' : '') + n + '</span>').join('');
  }
  function wizActions(back = true, nextLabel = '다음', nextId = 'wizNext', nextDisabled = false) {
    return '<div class="wiz-actions">' + (back ? '<button class="wiz-back" data-wback><svg><use href="#i-arrow"/></svg> 이전</button>' : '<span></span>') +
      '<button class="btn btn-primary" id="' + nextId + '"' + (nextDisabled ? ' disabled' : '') + '>' + nextLabel + ' <svg><use href="#i-arrow"/></svg></button></div>';
  }
  function renderWizard() {
    renderStepper();
    const body = $('#wizardBody');
    if (wiz.done) { body.innerHTML = wizResultHTML(); bindWizardResult(); return; }
    if (wiz.step === 0) {
      body.innerHTML = '<h2 class="wiz-title">오늘은 뭘 만들어볼까?</h2><p class="wiz-sub">빵이든 음료든, 손으로 만드는 건 언제나 네 편이야.</p>' +
        '<div class="pick-grid two">' +
        '<button class="pick-card wide" data-type="bread"><span class="emo">🍞</span><span><b>따뜻한 빵</b><small>반죽을 빚고, 오븐 앞에서 기다리는 시간</small></span></button>' +
        '<button class="pick-card wide" data-type="drink"><span class="emo">☕</span><span><b>시그니처 음료</b><small>원두와 티를 고르고, 향을 쌓는 시간</small></span></button>' +
        '</div>';
      $$('[data-type]', body).forEach((b) => b.onclick = () => { wiz.type = b.dataset.type; wiz.step = 1; renderWizard(); });
      return;
    }
    const T = W[wiz.type];
    if (wiz.step === 1) {
      body.innerHTML = '<h2 class="wiz-title">' + T.emo + ' 어떤 ' + (wiz.type === 'bread' ? '반죽' : '베이스') + '으로 시작할까?</h2><p class="wiz-sub">' + T.label + '의 첫 결을 골라줘.</p><div class="pick-grid">' +
        T.bases.map((b) => '<button class="pick-card' + (wiz.base === b.id ? ' is-on' : '') + '" data-base="' + b.id + '"><b>' + b.name + '</b><small>' + b.note + '</small></button>').join('') +
        '</div>' + wizActions(true, '이걸로', 'wizNext', !wiz.base);
      $$('[data-base]', body).forEach((b) => b.onclick = () => { wiz.base = b.dataset.base; renderWizard(); });
    } else if (wiz.step === 2) {
      body.innerHTML = '<h2 class="wiz-title">안에 뭘 넣어볼까?</h2><p class="wiz-sub">하나만 골라도 충분해. 오늘의 기분에 가까운 걸로.</p><div class="pick-grid">' +
        T.ingredients.map((b) => '<button class="pick-card' + (wiz.ing === b.id ? ' is-on' : '') + '" data-ing="' + b.id + '"><b>' + b.name + '</b><small>' + b.note + '</small></button>').join('') +
        '</div>' + wizActions(true, '다음', 'wizNext', !wiz.ing);
      $$('[data-ing]', body).forEach((b) => b.onclick = () => { wiz.ing = b.dataset.ing; renderWizard(); });
    } else if (wiz.step === 3) {
      const done = wiz.timingText;
      body.innerHTML = '<h2 class="wiz-title">' + (wiz.type === 'bread' ? '오븐 앞에서' : '추출대 앞에서') + '</h2><p class="wiz-sub">' + T.timingHint + '. 움직이는 선이 가운데 금색 구간에 올 때 멈춰봐.</p>' +
        '<div class="timing-wrap"><div class="timing-meta"><span>' + T.timingName + ' 시작</span><span>' + T.timingUnit + '</span></div>' +
        '<div class="timing-track"><div class="timing-zone"></div><div class="timing-marker" id="timingMarker"></div></div>' +
        '<p class="timing-result ' + (done ? (done.cls) : '') + '" id="timingResult">' + (done ? done.text : '아직 기회는 남아 있어.') + '</p></div>' +
        (done ? '<div class="wiz-actions"><button class="wiz-back" data-wretry>한 번 더 잡기</button><button class="btn btn-primary" id="wizNext">다음 <svg><use href="#i-arrow"/></svg></button></div>' :
          '<div class="wiz-actions"><button class="wiz-back" data-wback><svg><use href="#i-arrow"/></svg> 이전</button><button class="btn btn-primary" id="timingStop">여기서 멈추기 <svg><use href="#i-spark"/></svg></button></div>');
      if (!done) startTimingMeter(); else stopTimingMeter();
    } else if (wiz.step === 4) {
      body.innerHTML = '<h2 class="wiz-title">마지막 손길</h2><p class="wiz-sub">위에 올릴 것과 담을 그릇을 골라줘.</p>' +
        '<div class="pick-grid" style="margin-bottom:18px">' + T.toppings.map((b) => '<button class="pick-card' + (wiz.topping === b.id ? ' is-on' : '') + '" data-top="' + b.id + '"><b>' + b.name + '</b></button>').join('') + '</div>' +
        '<div class="pick-grid">' + T.plating.map((p, i) => '<button class="pick-card' + (wiz.plating === i ? ' is-on' : '') + '" data-plate="' + i + '"><b>' + p + '</b></button>').join('') + '</div>' +
        wizActions(true, '다음', 'wizNext', !wiz.topping || wiz.plating === null);
      $$('[data-top]', body).forEach((b) => b.onclick = () => { wiz.topping = b.dataset.top; renderWizard(); });
      $$('[data-plate]', body).forEach((b) => b.onclick = () => { wiz.plating = +b.dataset.plate; renderWizard(); });
    } else if (wiz.step === 5) {
      body.innerHTML = '<h2 class="wiz-title">이 메뉴의 이름은?</h2><p class="wiz-sub">네가 지어줘. 엉뚱해도, 그냥 예뻐도 돼.</p>' +
        '<label class="field"><span class="field-label">메뉴 이름</span><input id="workName" type="text" maxlength="24" placeholder="예: 새벽 다섯 시의 식빵" value="' + esc(wiz.name) + '"></label>' +
        '<div class="chips"><button class="chip" id="nameIdea">이름 추천 받기</button></div>' +
        '<div class="wiz-actions"><button class="wiz-back" data-wback><svg><use href="#i-arrow"/></svg> 이전</button><button class="btn btn-primary" id="wizFinish"' + (wiz.name.trim() ? '' : ' disabled') + '>완성하기 <svg><use href="#i-spark"/></svg></button></div>';
      const inp = $('#workName', body);
      inp.oninput = () => { wiz.name = inp.value; $('#wizFinish').disabled = !wiz.name.trim(); };
      $('#nameIdea').onclick = () => {
        const adj = ['새벽 다섯 시의', '햇살 머금은', '조용한 오후의', '네가 온 뒤의', '식지 않는', '천천히 구운'];
        const T2 = W[wiz.type];
        const base = T2.bases.find((b) => b.id === wiz.base);
        const ing = T2.ingredients.find((b) => b.id === wiz.ing);
        wiz.name = pick(adj, wiz.name.length + Date.now() % 7) + ' ' + (ing ? ing.name : '') + ' ' + (wiz.type === 'bread' ? '빵' : '라떼');
        inp.value = wiz.name; $('#wizFinish').disabled = false; inp.focus();
      };
      $('#wizFinish').onclick = finishWork;
    }
    $$('[data-wback]', body).forEach((b) => b.onclick = () => { wiz.step = Math.max(0, wiz.step - 1); renderWizard(); });
    const nx = $('#wizNext', body);
    if (nx) nx.onclick = () => { wiz.step = Math.min(5, wiz.step + 1); renderWizard(); };
    const rt = $('[data-wretry]', body); if (rt) rt.onclick = () => { wiz.timingText = ''; wiz.timing = null; renderWizard(); };
    if (wiz.step === 1 && !wiz.base) { /* noop */ }
  }

  /* timing meter */
  let meterRAF = null, meterStart = 0, meterPos = 0, meterStopped = false;
  function startTimingMeter() {
    stopTimingMeter();
    meterStopped = false;
    meterStart = performance.now();
    const marker = $('#timingMarker');
    const period = 2400;
    const tick = (t) => {
      if (meterStopped || !marker) return;
      const ph = ((t - meterStart) % period) / period;
      meterPos = ph < .5 ? ph * 2 * 100 : (1 - (ph - .5) * 2) * 100;
      marker.style.left = 'calc(' + meterPos + '% - 1.5px)';
      meterRAF = requestAnimationFrame(tick);
    };
    meterRAF = requestAnimationFrame(tick);
  }
  function stopTimingMeter() { if (meterRAF) cancelAnimationFrame(meterRAF); meterRAF = null; }
  function stopTiming() {
    if (meterStopped) return;
    meterStopped = true; stopTimingMeter();
    const d = Math.abs(meterPos - 50);
    let cls, text;
    if (d <= 6) { cls = 'perfect'; text = '완벽한 타이밍이야. 이 순간은 네가 잡은 거야.'; }
    else if (d <= 15) { cls = 'good'; text = '좋은 타이밍이었어. 조금만 더 기다려도 괜찮아.'; }
    else { cls = 'ok'; text = '조금 아쉬웠지만 괜찮아. 굽는 동안 마음이 급했던 거겠지.'; }
    wiz.timingText = { cls, text }; wiz.timing = Math.round(100 - d);
    const r = $('#timingResult');
    if (r) { r.className = 'timing-result ' + cls; r.textContent = text; }
    const stop = $('#timingStop');
    if (stop) {
      const wrap = stop.parentElement;
      wrap.innerHTML = '<button class="wiz-back" data-wretry>한 번 더 잡기</button><button class="btn btn-primary" id="wizNext">다음 <svg><use href="#i-arrow"/></svg></button>';
      $('[data-wretry]', wrap).onclick = () => { wiz.timingText = ''; wiz.timing = null; renderWizard(); };
      $('#wizNext', wrap).onclick = () => { wiz.step = 4; renderWizard(); };
    }
  }

  function wizResultHTML() {
    const T = W[wiz.type];
    const base = T.bases.find((b) => b.id === wiz.base) || T.bases[0];
    const ing = T.ingredients.find((b) => b.id === wiz.ing) || T.ingredients[0];
    const top = T.toppings.find((b) => b.id === wiz.topping) || T.toppings[0];
    return '<div class="result-wrap" style="text-align:center">' +
      '<p class="eyebrow">FRESHLY MADE BY YOU</p>' +
      '<div class="result-art" style="max-width:420px;margin:0 auto 14px;border-radius:18px;overflow:hidden;border:1px solid rgba(233,169,79,.24);background:radial-gradient(circle at 50% 40%,#30251C,#191410)">' + menuArtSVG({ type: wiz.type, base: wiz.base, ing: wiz.ing, topping: wiz.topping }, true) + '</div>' +
      '<h2 class="wiz-title" style="font-size:27px">' + esc(wiz.name) + '</h2>' +
      '<p class="wiz-sub">' + base.name + ' · ' + ing.name + ' · ' + top.name + ' · ' + T.plating[wiz.plating] + '</p>' +
      '<p class="game-msg good" style="font-size:13px">' + (wiz.timing && wiz.timing > 85 ? '타이밍도 완벽했어. 오늘 이 메뉴는 진짜 네 거야.' : '끝까지 만들어냈어. 그게 제일 중요해.') + '</p>' +
      '<div class="wiz-actions" style="justify-content:center"><button class="btn btn-ghost" data-again>하나 더 만들기</button><button class="btn btn-primary" data-see>크루 메뉴판 보기 <svg><use href="#i-arrow"/></svg></button></div></div>';
  }
  function bindWizardResult() {
    $('[data-again]').onclick = () => { wiz = newWiz(); renderWizard(); };
    $('[data-see]').onclick = () => { wiz = newWiz(); renderWizard(); renderMenu(); $('#menuBoard').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  }
  function finishWork() {
    if (!wiz.name.trim()) return;
    state.works.unshift({ id: uid(), type: wiz.type, base: wiz.base, ing: wiz.ing, topping: wiz.topping, plating: wiz.plating, name: wiz.name.trim(), at: new Date().toISOString(), by: state.profile ? state.profile.nick : '크루' });
    save();
    wiz.done = true;
    reward(40, 1, '메뉴 완성 · +40P', 'whisk');
    confetti(34);
    renderMenu(); renderBadges(); renderWizard();
  }

  function menuArtSVG(w, big) {
    const T = W[w.type] || W.bread;
    const base = T.bases.find((b) => b.id === w.base) || T.bases[0];
    const ing = T.ingredients.find((b) => b.id === w.ing) || T.ingredients[0];
    const top = T.toppings.find((b) => b.id === w.topping) || T.toppings[0];
    const id = 'g' + Math.random().toString(36).slice(2, 7);
    let art = '';
    if (w.type === 'bread') {
      art = '<ellipse cx="200" cy="238" rx="108" ry="15" fill="#000" opacity=".28"/>' +
        '<ellipse cx="200" cy="230" rx="118" ry="20" fill="#3A2C21"/>' +
        '<ellipse cx="200" cy="227" rx="108" ry="16" fill="#4A3829"/>' +
        '<path d="M112 196c0-52 39-86 88-86s88 34 88 86c0 24-20 36-44 36h-88c-24 0-44-12-44-36z" fill="url(#' + id + 'b)"/>' +
        '<path d="M126 184c8-30 36-52 74-52 30 0 56 14 70 38" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="7" stroke-linecap="round"/>' +
        '<g stroke="#5A3B25" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" fill="none"><path d="M158 146c8 14 8 30 2 44"/><path d="M196 138c8 16 8 34 2 50"/><path d="M234 146c8 14 8 28 2 42"/></g>';
      if (w.ing === 'fig') art += '<g fill="#7C3B4A">' +
        '<path d="M0-5c5 0 8 3 8 7 0 3-3 5-8 5s-8-2-8-5c0-4 3-7 8-7z" transform="translate(166 181) rotate(-24) scale(.8)"/>' +
        '<path d="M0-4c4 0 6 3 6 6 0 2-2 3-6 3s-6-1-6-3c0-3 2-6 6-6z" transform="translate(192 192) rotate(14) scale(.7)"/>' +
        '<path d="M0-4c4 0 6 3 6 6 0 2-2 3-6 3s-6-1-6-3c0-3 2-6 6-6z" transform="translate(215 171) rotate(-8) scale(.65)"/>' +
        '<path d="M0-4c4 0 6 3 6 6 0 2-2 3-6 3s-6-1-6-3c0-3 2-6 6-6z" transform="translate(233 190) rotate(22) scale(.6)"/>' +
        '</g><g fill="#E9C9A6" opacity=".5"><circle cx="166" cy="183" r="1"/><circle cx="215" cy="173" r=".9"/><circle cx="233" cy="192" r=".9"/></g>';
      else if (w.ing === 'cheese') art += '<g fill="' + ing.color + '"><rect x="196" y="168" width="26" height="12" rx="3" transform="rotate(-12 196 168)"/><rect x="222" y="182" width="18" height="9" rx="2" transform="rotate(8 222 182)"/></g>';
      else if (w.ing === 'choco') art += '<g fill="' + ing.color + '"><rect x="158" y="170" width="16" height="12" rx="2" transform="rotate(16 158 170)"/><rect x="214" y="162" width="14" height="10" rx="2" transform="rotate(-10 214 162)"/><rect x="196" y="190" width="12" height="9" rx="2"/></g>';
      else if (w.ing === 'rosemary') art += '<g stroke="' + ing.color + '" stroke-width="3" stroke-linecap="round"><path d="M212 196c10-16 20-24 34-28"/><path d="M220 186l-6-8M228 180l-5-8M236 174l-4-8M226 190l8 2M234 183l8 2"/></g>';
      else if (w.ing === 'nut') art += '<g fill="' + ing.color + '"><ellipse cx="176" cy="186" rx="8" ry="5" transform="rotate(20 176 186)"/><ellipse cx="222" cy="190" rx="8" ry="5" transform="rotate(-15 222 190)"/><ellipse cx="200" cy="198" rx="7" ry="4"/></g>';
      else if (w.ing === 'cinnamon') art += '<g stroke="' + ing.color + '" stroke-width="3" opacity=".8"><path d="M170 190h22M214 176h20"/></g>';
      if (w.topping === 'honey') art += '<g stroke="' + top.color + '" fill="none" stroke-linecap="round" opacity=".9"><path d="M214 148c1 10-3 14-3 24" stroke-width="5"/><path d="M232 152c0 8-3 11-3 18" stroke-width="4"/></g><ellipse cx="212" cy="178" rx="6" ry="3" fill="' + top.color + '" opacity=".75"/>' +
        '<g fill="#F3EADA" opacity=".5"><circle cx="160" cy="140" r="1.3"/><circle cx="188" cy="132" r="1.1"/><circle cx="244" cy="140" r="1.2"/><circle cx="256" cy="160" r="1"/></g>';
      else if (w.topping === 'salt' || w.topping === 'powder') art += '<g fill="' + top.color + '" opacity=".9"><circle cx="170" cy="140" r="1.8"/><circle cx="194" cy="132" r="1.6"/><circle cx="218" cy="144" r="1.7"/><circle cx="206" cy="156" r="1.5"/><circle cx="182" cy="154" r="1.4"/><circle cx="232" cy="160" r="1.6"/></g>';
      else if (w.topping === 'orange') art += '<g><circle cx="228" cy="142" r="10" fill="' + top.color + '"/><circle cx="228" cy="142" r="6" fill="#F0B56E"/><path d="M228 136v12M222 142h12" stroke="#D97B3A" stroke-width="1.2"/></g>';
      else if (w.topping === 'herb') art += '<g stroke="' + top.color + '" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M160 150c-8-8-8-16 0-20 8 4 8 12 0 20z" fill="' + top.color + '" fill-opacity=".7"/><path d="M170 156c-6-6-6-12 0-15 6 3 6 9 0 15z" fill="' + top.color + '" fill-opacity=".6"/></g>';
    } else {
      const isCold = w.base === 'coldbrew';
      art = '<ellipse cx="200" cy="246" rx="82" ry="12" fill="#000" opacity=".3"/>' +
        '<path d="M132 120h136l-10 112c-1 12-11 20-23 20h-70c-12 0-22-8-23-20z" fill="url(#' + id + 'g)" stroke="rgba(255,255,255,.18)" stroke-width="2"/>' +
        '<path d="M136 158h128l-7 72c-1 11-10 17-20 17h-74c-10 0-19-6-20-17z" fill="' + base.color + '"/>' +
        '<ellipse cx="200" cy="158" rx="64" ry="10" fill="#fff" opacity=".92"/>' +
        '<ellipse cx="200" cy="158" rx="56" ry="7" fill="' + base.color + '" opacity=".45"/>';
      if (w.base === 'matcha') art += '<path d="M140 168h120l-6 62c-1 10-9 16-18 16h-72c-9 0-17-6-18-16z" fill="#6F7F4A" opacity=".55"/>';
      if (w.ing === 'grapefruit') art += '<g><circle cx="168" cy="196" r="9" fill="#D9705A"/><circle cx="232" cy="206" r="7" fill="#E08A72"/></g>';
      else if (w.ing === 'honey' || w.ing === 'vanilla') art += '<path d="M150 190c14 8 20 24 16 40M250 186c-12 10-16 26-12 44" fill="none" stroke="#E5B86A" stroke-width="3" opacity=".6"/>';
      else if (w.ing === 'cinnamon') art += '<g stroke="#A65A32" stroke-width="2.5" opacity=".8" fill="none"><path d="M152 186c8 10 8 20 2 30M248 186c-8 10-8 20-2 30"/></g>';
      else if (w.ing === 'coconut') art += '<g fill="#E4D6BC" opacity=".9"><ellipse cx="176" cy="190" rx="8" ry="3.5" transform="rotate(-12 176 190)"/><ellipse cx="214" cy="200" rx="7" ry="3"/></g>';
      if (w.topping === 'foam' || w.topping === 'cocoa') {
        art += '<ellipse cx="200" cy="150" rx="58" ry="12" fill="' + top.color + '"/>';
        if (w.topping === 'cocoa') art += '<ellipse cx="200" cy="149" rx="58" ry="12" fill="#4A2E22" opacity=".9"/><g fill="#3A2118" opacity=".7"><circle cx="180" cy="147" r="1.6"/><circle cx="196" cy="152" r="1.3"/><circle cx="214" cy="146" r="1.5"/><circle cx="226" cy="151" r="1.2"/></g>';
      } else if (w.topping === 'orange') art += '<g><circle cx="220" cy="140" r="12" fill="#D97B3A"/><circle cx="220" cy="140" r="7" fill="#F0B56E"/><path d="M220 132v16M212 140h16" stroke="#C56A2E" stroke-width="1.3"/></g>';
      else if (w.topping === 'cinnamon') art += '<g stroke="#A65A32" stroke-width="2" opacity=".8"><path d="M178 150h44M184 156h32"/></g>';
      else if (w.topping === 'mint') art += '<g fill="#7E9271"><path d="M206 146c-8-10 0-18 8-20 4 10 0 16-8 20z"/><path d="M196 150c-6-8 0-14 6-15 3 8 0 12-6 15z"/></g>';
      if (isCold) art += '<path d="M236 96l-16 62" stroke="#D8B77A" stroke-width="7" stroke-linecap="round" opacity=".85"/>';
      else art += '<g stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"><path d="M180 118c-6-12 6-16 0-28"/><path d="M204 116c-6-12 6-16 0-28"/><path d="M228 118c-6-12 6-16 0-28"/></g>';
    }
    return '<svg viewBox="0 0 400 300" role="img" aria-label="완성된 메뉴 일러스트"><defs>' +
      '<radialGradient id="' + id + 'b" cx="40%" cy="30%"><stop offset="0%" stop-color="' + shade(base.color, 26) + '"/><stop offset="100%" stop-color="' + base.color + '"/></radialGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F6EFE3" stop-opacity=".9"/><stop offset="100%" stop-color="#CBBBA4" stop-opacity=".7"/></linearGradient>' +
      '</defs><circle cx="200" cy="150" r="118" fill="#E9A94F" opacity=".05"/>' + art + '</svg>';
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, ((n >> 16) & 255) + amt), g = Math.min(255, ((n >> 8) & 255) + amt), b = Math.min(255, (n & 255) + amt);
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
  function renderMenu() {
    const board = $('#menuBoard');
    $('#menuCount').textContent = state.works.length + '개';
    if (!state.works.length) { board.innerHTML = '<div class="menu-empty">아직 메뉴판이 비어 있어.<br>첫 번째 메뉴를 네 이름으로 걸어봐.</div>'; return; }
    board.innerHTML = state.works.map((w) => {
      const T = W[w.type];
      const base = T.bases.find((b) => b.id === w.base) || T.bases[0];
      return '<article class="work-card"><div class="work-art">' + menuArtSVG(w) + '</div><div class="work-info"><b>' + esc(w.name) + '</b><small>' + esc(base.name) + ' · by ' + esc(w.by) + '</small><span class="work-tag">' + (w.type === 'bread' ? 'BAKED' : 'BREWED') + '</span></div></article>';
    }).join('');
  }

  /* ---------- games ---------- */
  const wait = { running: false, t0: 0, raf: null, timer: null };
  function renderWaitStats() {
    $('#waitBest').textContent = state.games.wait.best ? state.games.wait.best.toFixed(1) + '초' : '아직';
    $('#waitWins').textContent = state.games.wait.wins;
    $('#waitPlays').textContent = state.games.wait.plays;
  }
  function waitReset(label) {
    wait.running = false;
    if (wait.raf) cancelAnimationFrame(wait.raf);
    if (wait.timer) clearTimeout(wait.timer);
    const ring = $('#waitRing');
    ring.classList.remove('waiting');
    $('#waitStage').classList.remove('waiting');
    $('#waitTime').textContent = '5.0';
    $('#waitRingFg').style.strokeDashoffset = 540.35;
    $('#temptBtn').textContent = label || '5초 도전 시작';
    $('#temptBtn').disabled = false;
  }
  function startWait() {
    wait.running = true; wait.t0 = performance.now();
    $('#waitStage').classList.add('waiting');
    $('#waitRing').classList.add('waiting');
    $('#temptBtn').textContent = '지금 바로 +10';
    $('#waitMsg').textContent = '버튼이 흔들리고 있어. 5초를 버티면 +50.';
    $('#waitMsg').classList.remove('good');
    const tick = () => {
      if (!wait.running) return;
      const el = (performance.now() - wait.t0) / 1000;
      const left = Math.max(0, 5 - el);
      $('#waitTime').textContent = left.toFixed(1);
      $('#waitRingFg').style.strokeDashoffset = 540.35 * (1 - Math.min(1, el / 5));
      if (el >= 5) { waitWin(); return; }
      wait.raf = requestAnimationFrame(tick);
    };
    wait.raf = requestAnimationFrame(tick);
  }
  function waitWin() {
    if (!wait.running) return;
    wait.running = false;
    if (wait.raf) cancelAnimationFrame(wait.raf);
    state.games.wait.plays++; state.games.wait.wins++;
    state.games.wait.best = Math.max(state.games.wait.best || 0, 5);
    state.points += 50;
    save(); renderWaitStats(); renderCounters();
    $('#temptBtn').disabled = true;
    $('#temptBtn').textContent = '받았어 · +50';
    $('#waitStage').classList.remove('waiting');
    $('#waitRing').classList.remove('waiting');
    $('#waitTime').textContent = '5.0';
    const msg = pick(['5초를 끝까지 기다렸네. 그 사이에 아무것도 안 한 게 아니라, 네가 선택한 거야.', '기다림이 이렇게 멋질 수가. +50은 네가 참아서 얻은 거야.', '버튼이 그렇게 흔들렸는데도 잘 버텼어. 오늘의 인내 한 스푼.'], state.games.wait.wins);
    $('#waitMsg').textContent = msg + ' +50P';
    $('#waitMsg').classList.add('good');
    confetti(18);
    toast('5초 성공 · +50P', 'spark');
    wait.timer = setTimeout(() => waitReset('한 번 더 하기'), 1800);
  }
  function waitPress() {
    if (!wait.running) { startWait(); return; }
    wait.running = false;
    if (wait.raf) cancelAnimationFrame(wait.raf);
    const el = (performance.now() - wait.t0) / 1000;
    state.games.wait.plays++;
    state.points += 10;
    save(); renderWaitStats(); renderCounters();
    $('#temptBtn').disabled = true;
    $('#temptBtn').textContent = '지금 눌렀어 · +10';
    $('#waitStage').classList.remove('waiting');
    $('#waitRing').classList.remove('waiting');
    $('#waitMsg').textContent = pick(['지금 당긴 것도 네 선택이야. +10. 급할 땐 급한 대로 가면 돼.', '바로 누르는 손도 나쁘지 않아. +10. 다음엔 5초를 한번 믿어볼까?', '지금이 좋았구나. +10. 언제든 다시 해볼 수 있어.'], state.games.wait.plays) + ' +10P';
    $('#waitMsg').classList.add('good');
    toast('바로 누르기 · +10P', 'play');
    wait.timer = setTimeout(() => waitReset('한 번 더 하기'), 1800);
  }

  const focus = { running: false, seq: [], idx: 0, score: 0, combo: 0, maxCombo: 0, green: 0, greenHit: 0, red: 0, redAvoid: 0, mistakes: 0, miss: 0, timer: null, showTimer: null, token: 0 };
  function focusStart() {
    focus.running = true; focus.idx = 0; focus.score = 0; focus.combo = 0; focus.maxCombo = 0;
    focus.green = 0; focus.greenHit = 0; focus.red = 0; focus.redAvoid = 0; focus.mistakes = 0; focus.miss = 0;
    focus.token++;
    $('#signalIdle').hidden = true;
    $('#focusReport').hidden = true;
    $('#focusHud').hidden = false;
    $('#focusMsg').textContent = '초록불이면 탭, 빨간불이면 참기.';
    focus.seq = Array.from({ length: 20 }, (_, i) => (Math.random() < .68 ? 'green' : 'red'));
    // avoid more than 3 reds in a row at start
    if (focus.seq.slice(0, 3).every((x) => x === 'red')) focus.seq[0] = 'green';
    nextSignal();
  }
  function nextSignal() {
    if (!focus.running) return;
    if (focus.idx >= focus.seq.length) { focusEnd(); return; }
    const kind = focus.seq[focus.idx++];
    const el = $('#signal');
    el.hidden = false;
    el.className = 'signal ' + kind;
    el.textContent = kind === 'green' ? '✓' : '!';
    el.dataset.kind = kind;
    el.style.left = (16 + Math.random() * 68) + '%';
    el.style.top = (18 + Math.random() * 64) + '%';
    el.onclick = (ev) => { ev.stopPropagation(); focusTap(kind); };
    requestAnimationFrame(() => el.classList.add('show'));
    $('#focusLeft').textContent = Math.max(0, 20 - focus.idx);
    $('#focusScore').textContent = focus.score;
    $('#focusCombo').textContent = focus.combo;
    const myToken = focus.token;
    focus.showTimer = setTimeout(() => {
      if (myToken !== focus.token || !focus.running) return;
      el.classList.remove('show');
      if (kind === 'green') focus.miss++;
      else focus.redAvoid++;
      focus.timer = setTimeout(nextSignal, 240);
    }, kind === 'green' ? 680 : 620);
  }
  function focusTap(kind) {
    if (!focus.running) return;
    const el = $('#signal');
    el.onclick = null;
    el.classList.remove('show');
    clearTimeout(focus.showTimer);
    focus.timer = setTimeout(nextSignal, 200);
    if (kind === 'green') {
      focus.green++; focus.greenHit++; focus.score += 10; focus.combo++;
      focus.maxCombo = Math.max(focus.maxCombo, focus.combo);
      $('#focusMsg').textContent = pick(['좋아, 정확해.', '그 손놀림 좋아.', '초록불은 놓치지 않네.', '지금 리듬 좋아.'], focus.greenHit);
    } else {
      focus.red++; focus.mistakes++; focus.score = Math.max(0, focus.score - 5); focus.combo = 0;
      $('#focusMsg').textContent = pick(['빨간불은 함정이야. 다음엔 그냥 흘려보내.', '괜찮아, 한 번 걸렸을 뿐이야.', '빨간불은 탭하지 않기. 그것만 기억하면 돼.'], focus.mistakes);
    }
    $('#focusScore').textContent = focus.score;
    $('#focusCombo').textContent = focus.combo;
  }
  function focusEnd() {
    focus.running = false;
    clearTimeout(focus.timer); clearTimeout(focus.showTimer);
    $('#signal').classList.remove('show');
    $('#signal').hidden = true;
    $('#focusHud').hidden = true;
    if (focus.green === 0) focus.green = 1;
    const acc = Math.round((focus.greenHit / focus.green) * 100);
    const restraint = focus.red ? Math.round((focus.redAvoid / focus.red) * 100) : 100;
    state.games.focus.plays++;
    if (acc >= (state.games.focus.bestAcc || 0)) { state.games.focus.bestAcc = acc; state.games.focus.bestScore = focus.score; }
    state.points += Math.max(0, Math.round(focus.score / 4));
    save(); renderCounters(); renderReport();
    const report = $('#focusReport');
    report.hidden = false;
    report.innerHTML = '<div class="fr-grid"><div><span>초록불 정확도</span><b>' + acc + '%</b></div><div><span>참아낸 빨간불</span><b>' + focus.redAvoid + ' / ' + focus.red + '</b></div><div><span>최장 콤보</span><b>' + focus.maxCombo + '</b></div></div>' +
      '<p>' + (acc >= 80 ? '초록불을 거의 다 잡았어. 집중력이 오늘 꽤 또렷했네.' : acc >= 55 ? '절반 넘게 잡았어. 빨간불을 참아낸 것도 쉽지 않은 일이야.' : '천천히 해도 돼. 이 게임은 빠른 손보다, 잠깐 멈추는 연습에 가까워.') + ' 점수 ' + focus.score + '점도 남겨뒀어.</p>' +
      '<div style="text-align:center;margin-top:12px"><button class="btn btn-ghost" id="focusAgain">한 번 더</button></div>';
    $('#focusAgain').onclick = () => { report.hidden = true; focusStart(); };
    toast('초록불 챌린지 완료', 'play');
  }

  /* ---------- gallery ---------- */
  function renderGallery() {
    const grid = $('#galleryGrid');
    grid.innerHTML = AZIT.arts.map((a, i) => {
      const note = state.notes[a.id];
      const heart = state.hearts.includes(a.id);
      return '<article class="art-card" data-art="' + a.id + '">' +
        '<figure class="art-figure"><img src="' + a.img + '" alt="' + esc(a.title) + '" width="1200" height="1500" loading="eager"><span class="art-no">NO. ' + pad(i + 1) + '</span>' +
        '<button class="art-heart' + (heart ? ' is-on' : '') + '" data-heart="' + a.id + '" aria-label="마음에 담기" aria-pressed="' + heart + '"><svg><use href="#i-heart"/></svg></button></figure>' +
        '<div class="art-body"><h2>' + esc(a.title) + '</h2><div class="art-meta">' + esc(a.medium) + '</div><p class="art-desc">' + esc(a.desc) + '</p>' +
        '<div class="art-note">' + (note ?
          '<div class="saved-note"><b>MY NOTE · ' + dayLabel(note.at.slice(0, 10)) + '</b><p>' + esc(note.text) + '</p></div><div class="curator-reply"><b>큐레이터 윤서</b> · ' + esc(note.reply) + '</div>' :
          '<label for="note-' + a.id + '">감상평 남기기</label><div class="note-row"><textarea id="note-' + a.id + '" maxlength="300" placeholder="이 작품 앞에서 든 생각…"></textarea><button class="icon-btn" data-save-note="' + a.id + '" aria-label="감상평 저장"><svg><use href="#i-send"/></svg></button></div>') +
        '</div></div></article>';
    }).join('');
    $$('[data-heart]', grid).forEach((b) => b.onclick = () => {
      const id = b.dataset.heart;
      if (state.hearts.includes(id)) state.hearts = state.hearts.filter((x) => x !== id);
      else { state.hearts.push(id); state.points += 2; }
      save(); renderCounters(); renderGallery();
    });
    $$('[data-save-note]', grid).forEach((b) => b.onclick = () => {
      const id = b.dataset.saveNote;
      const ta = $('#note-' + id);
      const text = (ta.value || '').trim();
      if (!text) { toast('한 줄만 적어도 충분해.', 'spark'); ta.focus(); return; }
      state.notes[id] = { text: text, reply: pick(AZIT.curatorNotes, text.length), at: new Date().toISOString() };
      reward(10, 0, '감상평을 남겼어 · +10P', 'heart');
      renderGallery(); renderBadges(); renderReport();
    });
  }

  /* ---------- story lounge ---------- */
  let storyTab = 'webtoon';
  let readerId = null;
  function renderStory() {
    $$('#storyTabs [data-stab]').forEach((b) => b.classList.toggle('is-on', b.dataset.stab === storyTab));
    $('#storyWebtoon').hidden = storyTab !== 'webtoon';
    $('#storyNovels').hidden = storyTab !== 'novel';
    renderWebtoon();
    renderNovels();
  }
  function renderWebtoon() {
    const w = AZIT.webtoon;
    $('#toonTitle').textContent = w.title;
    $('#toonLine').textContent = w.logline;
    $('#toonMeta').textContent = w.meta;
    $('#toonEnding').textContent = w.ending;
    $('#webtoonCuts').innerHTML = w.cuts.map((c, i) => '<figure class="cut"><img src="' + c.img + '" alt="' + esc(w.title) + ' ' + (i + 1) + '컷" width="853" height="1844" loading="eager"><figcaption><span class="cut-no">CUT ' + String(i + 1).padStart(2, '0') + '</span><p>' + esc(c.cap) + '</p>' + (c.quote ? '<p class="cut-quote">' + esc(c.quote) + '</p>' : '') + '</figcaption></figure>').join('');
  }
  function renderNovels() {
    const grid = $('#novelGrid');
    if (!grid) return;
    grid.innerHTML = AZIT.novels.map((n) => {
      const liked = state.storyLikes.includes(n.id);
      const note = state.storyNotes[n.id];
      return '<article class="novel-card"><div class="novel-cover"><span class="novel-genre">' + esc(n.genre) + '</span><img src="' + n.cover + '" alt="' + esc(n.title) + ' 표지" width="760" height="1140" loading="eager"></div>' +
        '<div class="novel-body"><h2>' + esc(n.title) + '</h2><p class="novel-teaser">' + esc(n.teaser) + '</p>' +
        (note ? '<div class="novel-note">“' + esc(note.text.length > 70 ? note.text.slice(0, 70) + '…' : note.text) + '”</div>' : '') +
        '<div class="novel-meta"><small>' + esc(n.time) + ' 읽기 · ' + (note ? '감상 남김' : '첫 독자 기다리는 중') + '</small><div class="novel-actions">' +
        '<button class="story-like' + (liked ? ' is-on' : '') + '" data-like="' + n.id + '" aria-label="좋아요"><svg><use href="#i-heart"/></svg> ' + (liked ? '좋아요' : '좋아요') + '</button>' +
        '<button class="btn btn-primary" data-read="' + n.id + '">읽기 <svg><use href="#i-arrow"/></svg></button></div></div></div></article>';
    }).join('');
    $$('[data-read]', grid).forEach((b) => b.onclick = () => openReader(b.dataset.read));
    $$('[data-like]', grid).forEach((b) => b.onclick = () => toggleStoryLike(b.dataset.like));
  }
  function toggleStoryLike(id) {
    if (state.storyLikes.includes(id)) state.storyLikes = state.storyLikes.filter((x) => x !== id);
    else state.storyLikes.push(id);
    save(); renderNovels(); syncReaderLike();
  }
  function syncReaderLike() {
    if (!readerId) return;
    const b = $('#readerLike');
    if (!b) return;
    const on = state.storyLikes.includes(readerId);
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.innerHTML = '<svg><use href="#i-heart"/></svg> ' + (on ? '좋아요 했어' : '좋아요');
  }
  function openReader(id) {
    const n = AZIT.novels.find((x) => x.id === id);
    if (!n) return;
    readerId = id;
    document.body.style.overflow = 'hidden';
    $('#storyReader').hidden = false;
    $('#readerTitle').textContent = n.title;
    $('#readerBody').innerHTML = readerHTML(n);
    const sc = $('#readerScroll');
    sc.scrollTop = 0;
    $('#readerPct').textContent = '0%';
    $('#readerProgress').style.width = '0%';
    const like = $('#readerLike');
    if (like) like.onclick = () => toggleStoryLike(n.id);
    const saveBtn = $('#readerSave');
    if (saveBtn) saveBtn.onclick = () => saveStoryNote(n.id);
    syncReaderLike();
  }
  function closeReader() {
    $('#storyReader').hidden = true;
    document.body.style.overflow = '';
    readerId = null;
    renderNovels();
  }
  function readerHTML(n) {
    const body = n.body.map((b) => {
      if (b.t === 'p') return '<p>' + esc(b.v) + '</p>';
      if (b.t === 'quote') return '<p class="reader-quote">' + esc(b.v) + '</p>';
      if (b.t === 'divider') return '<div class="reader-divider"></div>';
      if (b.t === 'draft') return '<div class="reader-draft"><span>' + esc(b.label) + '</span><p>' + esc(b.v) + '</p></div>';
      if (b.t === 'chat') return '<div class="reader-chat ' + (b.side === 'me' ? 'me' : '') + '"><span class="who">' + esc(b.who) + '</span><div class="bubble">' + esc(b.v) + '</div></div>';
      return '';
    }).join('');
    const note = state.storyNotes[n.id];
    const liked = state.storyLikes.includes(n.id);
    return '<p class="reader-kicker">AZIT STORY · SHORT NOVEL</p><h1 class="reader-h1">' + esc(n.title) + '</h1>' +
      '<div class="reader-meta"><span>' + esc(n.genre) + '</span><span>·</span><span>' + esc(n.time) + '</span><span>·</span><span>AZIT 9 스토리 라운지</span></div>' +
      body +
      '<div class="reader-end"><div class="like-row"><div><b>이 이야기, 어땠어?</b><small>좋아요는 가벼운 인사 정도로.</small></div>' +
      '<button class="story-like' + (liked ? ' is-on' : '') + '" id="readerLike"><svg><use href="#i-heart"/></svg> ' + (liked ? '좋아요 했어' : '좋아요') + '</button></div>' +
      '<div class="reader-note"><textarea id="readerNote" maxlength="200" placeholder="한 줄 감상평을 남겨볼까">' + esc(note ? note.text : '') + '</textarea>' +
      '<div class="row"><span>남기면 스탬프 +1 · 한 줄이면 충분해</span><button class="btn btn-primary" id="readerSave">감상 남기기</button></div>' +
      (note ? '<div class="reader-saved">남겨둔 한 줄 · ' + esc(note.text) + '</div>' : '') + '</div></div>';
  }
  function saveStoryNote(id) {
    const ta = $('#readerNote');
    const text = (ta.value || '').trim();
    if (!text) { toast('한 줄이면 충분해.', 'book'); ta.focus(); return; }
    const first = !state.storyNotes[id];
    state.storyNotes[id] = { text: text, at: new Date().toISOString() };
    save();
    const saved = $('#readerSaved');
    if (saved) saved.textContent = '남겨둔 한 줄 · ' + text;
    if (first) { reward(10, 1, '한 줄 감상 · +10P', 'book'); confetti(12); }
    else toast('감상을 고쳐서 남겼어.', 'book');
    renderNovels();
  }

  /* ---------- mentor chat ---------- */
  let chatBusy = false;
  function categorize(text) {
    if (/가족|엄마|아빠|부모|집안|형|누나|동생/.test(text)) return 'family';
    if (/친구|서운|연락|약속/.test(text)) return 'friend';
    if (/욱|화|짜증|열받|분노|때리고/.test(text)) return 'anger';
    if (/앞|막막|미래|진로|공부|취업|대학|어른/.test(text)) return 'future';
    if (/나는|난|못|실패|포기|부족|한심|쓸모/.test(text)) return 'self';
    return 'default';
  }
  function renderChat() {
    const log = $('#chatLog');
    if (!state.chat.length) state.chat.push({ role: 'coach', text: AZIT.coachOpen, at: new Date().toISOString() });
    log.innerHTML = state.chat.slice(-40).map((m) => '<div class="msg ' + m.role + '">' + (m.role === 'coach' ? '<span class="who">서준 코치</span>' : '') + '<div class="bubble">' + esc(m.text) + '</div></div>').join('');
    log.scrollTop = log.scrollHeight;
  }
  function coachReplyFor(text) {
    const cat = categorize(text);
    const arr = AZIT.coachReplies[cat] || AZIT.coachReplies.default;
    return pick(arr, state.chat.length + text.length);
  }
  function sendChat(text) {
    if (chatBusy) return;
    const t = (text || '').trim();
    if (!t) return;
    state.chat.push({ role: 'me', text: t, at: new Date().toISOString() });
    save(); renderChat(); $('#chatInput').value = '';
    chatBusy = true;
    const log = $('#chatLog');
    const typ = document.createElement('div');
    typ.className = 'msg coach';
    typ.innerHTML = '<span class="who">서준 코치</span><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div>';
    log.appendChild(typ); log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      typ.remove();
      state.chat.push({ role: 'coach', text: coachReplyFor(t), at: new Date().toISOString() });
      save(); renderChat(); chatBusy = false;
    }, 700);
  }

  /* ---------- flip ---------- */
  let flip = { step: 1, from: '', belief: 70, evidence: '', to: '' };
  function renderFlip() {
    $('#flipCount').textContent = state.flips.length;
    $('#flipList').innerHTML = state.flips.length ? state.flips.slice(0, 8).map((f) => '<div class="flip-item"><div class="from">' + esc(f.from) + '</div><div class="to">→ ' + esc(f.to) + '</div><div class="when">' + dayLabel(f.at.slice(0, 10)) + ' · ' + timeLabel(f.at) + '</div></div>').join('') : '<p class="empty">아직 바꿔본 생각이 없어. 하나 골라서 천천히 시작해봐.</p>';
    const steps = $('#flipSteps');
    if (steps) steps.innerHTML = ['1 · 그 생각', '2 · 한 걸음 옆에서', '3 · 새로 고르기'].map((s, i) => '<span class="' + (flip.step === i + 1 ? 'is-on' : '') + '">' + s + '</span>').join('');
    const body = $('#flipBody');
    if (flip.step === 1) {
      body.innerHTML = '<h2 class="flip-title">요즘 자주 드는 생각 하나</h2><p class="flip-sub">그 생각을 고르거나, 네 말로 적어줘. 틀린 생각이어도 괜찮아.</p>' +
        '<div class="chips">' + AZIT.thoughts.map((t) => '<button class="chip' + (flip.from === t ? ' is-on' : '') + '" data-thought="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
        '<textarea class="flip-input" id="flipFrom" maxlength="200" placeholder="예: 나는 왜 이렇게밖에 못 하지">' + esc(flip.from) + '</textarea>' +
        '<div class="flip-next"><button class="btn btn-primary" id="flipNext1">한 걸음 옆에서 보기 <svg><use href="#i-arrow"/></svg></button></div>';
      $$('[data-thought]', body).forEach((b) => b.onclick = () => { flip.from = b.dataset.thought; renderFlip(); });
      $('#flipFrom').oninput = (e) => { flip.from = e.target.value; };
      $('#flipNext1').onclick = () => {
        if (!flip.from.trim()) { toast('생각을 하나 골라줘.', 'spark'); return; }
        flip.step = 2; renderFlip();
      };
    } else if (flip.step === 2) {
      body.innerHTML = '<h2 class="flip-title">그 생각, 지금 얼마나 사실처럼 느껴져?</h2><p class="flip-sub">“' + esc(flip.from) + '”</p>' +
        '<div class="range-top"><span>전혀 아니야</span><span class="range-value" id="beliefVal">' + flip.belief + '</span><span>완전 그래</span></div>' +
        '<div class="range-wrap"><input type="range" id="beliefRange" min="0" max="100" value="' + flip.belief + '"></div>' +
        '<p class="flip-sub" style="margin-top:14px">이번엔 반대편에서 한 번만 물어볼까? 그 생각이 꼭 사실은 아닐 수도 있어.</p>' +
        '<div class="chips">' + AZIT.evidence.map((t) => '<button class="chip' + (flip.evidence === t ? ' is-on' : '') + '" data-ev="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
        '<textarea class="flip-input" id="flipEv" maxlength="300" placeholder="사실인 부분도, 아닌 부분도 적어봐">' + esc(flip.evidence) + '</textarea>' +
        '<div class="flip-next"><button class="btn btn-ghost" id="flipBack">이전</button><button class="btn btn-primary" id="flipNext2" style="margin-left:8px">새로 고르기 <svg><use href="#i-arrow"/></svg></button></div>';
      const range = $('#beliefRange');
      range.oninput = () => { flip.belief = +range.value; $('#beliefVal').textContent = flip.belief; };
      $$('[data-ev]', body).forEach((b) => b.onclick = () => { flip.evidence = b.dataset.ev; renderFlip(); });
      $('#flipEv').oninput = (e) => { flip.evidence = e.target.value; };
      $('#flipBack').onclick = () => { flip.step = 1; renderFlip(); };
      $('#flipNext2').onclick = () => { flip.step = 3; renderFlip(); };
    } else {
      body.innerHTML = '<h2 class="flip-title">그럼, 이런 생각은 어때?</h2><p class="flip-sub">완벽하게 믿지 않아도 돼. 조금 더 나은 쪽을 골라보는 것뿐이야.</p>' +
        '<div class="chips">' + AZIT.balanced.map((t) => '<button class="chip' + (flip.to === t ? ' is-on' : '') + '" data-bal="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
        '<textarea class="flip-input" id="flipTo" maxlength="300" placeholder="내 말로 바꿔도 좋아">' + esc(flip.to) + '</textarea>' +
        '<div class="flip-preview"><b>BEFORE → AFTER</b><div class="old">' + esc(flip.from) + '</div><div style="margin-top:4px">' + esc(flip.to || '아직 고르는 중…') + '</div></div>' +
        '<div class="flip-next"><button class="btn btn-ghost" id="flipBack2">이전</button><button class="btn btn-primary" id="flipSave" style="margin-left:8px">이 생각으로 해볼게 <svg><use href="#i-spark"/></svg></button></div>';
      $$('[data-bal]', body).forEach((b) => b.onclick = () => { flip.to = b.dataset.bal; renderFlip(); });
      $('#flipTo').oninput = (e) => { flip.to = e.target.value; };
      $('#flipBack2').onclick = () => { flip.step = 2; renderFlip(); };
      $('#flipSave').onclick = () => {
        if (!flip.to.trim()) { toast('새 생각을 하나 골라줘.', 'spark'); return; }
        state.flips.unshift({ id: uid(), from: flip.from.trim(), to: flip.to.trim(), belief: flip.belief, at: new Date().toISOString() });
        save();
        reward(15, 1, '생각을 하나 바꿔봤어 · +15P', 'spark');
        const from = flip.from, to = flip.to;
        flip = { step: 1, from: '', belief: 70, evidence: '', to: '' };
        renderFlip(); renderBadges();
        toast('새 생각을 저장했어. ' + (from ? '' : ''), 'spark');
      };
    }
  }

  /* ---------- breathing ---------- */
  const breath = { running: false, timers: [], round: 0, phase: 0, left: 0, done: 0 };
  const PHASES = [['inhale', '들이쉬기', 4], ['hold', '참기', 7], ['exhale', '내쉬기', 8]];
  function clearBreath() { breath.timers.forEach((t) => clearTimeout(t)); breath.timers = []; }
  function breathStart() {
    clearBreath();
    breath.running = true; breath.round = 0; breath.phase = 0; breath.left = 4; breath.done = 0;
    $('#breathStart').disabled = true;
    $('#breathStop').hidden = false;
    stepBreath();
  }
  function stepBreath() {
    if (!breath.running) return;
    if (breath.round >= 3) { breathFinish(true); return; }
    const [cls, label, dur] = PHASES[breath.phase];
    const circle = $('#breathCircle');
    circle.className = 'breath-circle ' + cls;
    $('#breathPhase').textContent = label;
    $('#breathRounds').textContent = (breath.round + 1) + ' / 3 라운드 · ' + (breath.phase + 1) + ' / 3';
    let left = dur;
    $('#breathCount').textContent = left;
    const tick = () => {
      if (!breath.running) return;
      left--;
      if (left > 0) {
        $('#breathCount').textContent = left;
        breath.timers.push(setTimeout(tick, 1000));
      } else {
        breath.phase++;
        if (breath.phase >= 3) { breath.phase = 0; breath.round++; }
        if (breath.round >= 3) breathFinish(true);
        else breath.timers.push(setTimeout(stepBreath, 250));
      }
    };
    breath.timers.push(setTimeout(tick, 1000));
  }
  function breathFinish(complete) {
    if (!breath.running && !complete) return;
    breath.running = false;
    clearBreath();
    $('#breathStart').disabled = false;
    $('#breathStop').hidden = true;
    $('#breathCircle').className = 'breath-circle';
    $('#breathCount').textContent = '✓';
    $('#breathPhase').textContent = complete ? '다 했어. 파도가 조금 낮아졌길.' : '여기서 멈춰도 충분해.';
    $('#breathRounds').textContent = complete ? '3 라운드 완료' : '잠깐의 숨';
    state.breaths.push({ rounds: complete ? 3 : breath.round, at: new Date().toISOString() });
    if (complete) { reward(10, 0, '숨을 세 번 골랐어 · +10P', 'leaf'); }
    save(); renderReport();
  }
  function breathStop() { if (breath.running) breathFinish(false); }

  /* ---------- letters ---------- */
  let letterTo = '그때의 나';
  function renderLetters() {
    $('#letterList').innerHTML = state.letters.length ? state.letters.slice(0, 6).map((l) => '<div class="letter"><div class="l-top"><span>TO. ' + esc(l.to) + '</span><span>' + dayLabel(l.at.slice(0, 10)) + '</span></div><p>' + esc(l.text) + '</p><div class="reply"><b>서준 코치의 답장</b><p>' + esc(l.reply) + '</p></div></div>').join('') : '<p class="empty">아직 보낸 편지가 없어. 첫 통을 기다리고 있을게.</p>';
    const chips = $('#letterToChips');
    chips.innerHTML = ['그때의 나', '열다섯의 나', '어린 나', '그날의 나'].map((t) => '<button class="chip' + (letterTo === t ? ' is-on' : '') + '" data-lto="' + t + '">' + t + '</button>').join('');
    $$('[data-lto]', chips).forEach((b) => b.onclick = () => { letterTo = b.dataset.lto; renderLetters(); });
  }
  function saveLetter() {
    const ta = $('#letterText');
    const text = (ta.value || '').trim();
    if (!text) { toast('한 문장이라도 괜찮아. 그때의 너에게.', 'letter'); ta.focus(); return; }
    const replies = [
      '편지 잘 읽었어. 네가 그때의 너에게 먼저 말을 걸어준 것, 그게 이 방에서 가장 따뜻한 일이야.\n그때의 너는 네가 지금 여기 있다는 걸 알면, 조금 덜 무서웠을 거야.',
      '“' + text.slice(0, 24) + (text.length > 24 ? '…' : '') + '” 이 문장에서 한참 멈췄어.\n네가 그때 받지 못한 말을, 지금의 네가 대신 해주고 있네. 고마워.',
      '그때의 너에게 보내는 이 편지, 여기 잘 두었어.\n언제든 다시 꺼내 읽어도 돼. 네가 쓴 문장은 네 편이니까.'
    ];
    state.letters.unshift({ id: uid(), to: letterTo, text: text, reply: pick(replies, text.length + state.letters.length), at: new Date().toISOString() });
    save(); ta.value = '';
    reward(20, 1, '편지를 보냈어 · +20P', 'letter');
    confetti(22); renderLetters(); renderBadges(); renderReport();
    toast('서준 코치의 답장이 도착했어.', 'letter');
  }

  /* ---------- labels ---------- */
  let lab = { old: '', next: false, newTag: '' };
  function renderLabels() {
    const chips = $('#labelChips');
    chips.innerHTML = AZIT.labels.map((t) => '<button class="chip' + (lab.old === t ? ' is-on' : '') + '" data-lab="' + esc(t) + '">' + esc(t) + '</button>').join('');
    $$('[data-lab]', chips).forEach((b) => b.onclick = () => {
      lab.old = b.dataset.lab; lab.next = false;
      $('#labelInput').value = '';
      $('#labelSticker').hidden = false; $('#labelStickerText').textContent = lab.old;
      $('#labelSticker').classList.remove('tear');
      $('#labelTear').disabled = false;
      $('#labelTear').hidden = false;
      $('#labelNext').hidden = true;
      $('#labelHint').textContent = '이 꼬리표, 정말 네 이름이야?';
      renderLabelChips();
    });
    const tt = $('#trueTagChips');
    tt.innerHTML = AZIT.trueTags.map((t) => '<button class="chip' + (lab.newTag === t ? ' is-on' : '') + '" data-ttag="' + esc(t) + '">' + esc(t) + '</button>').join('');
    $$('[data-ttag]', tt).forEach((b) => b.onclick = () => { lab.newTag = b.dataset.ttag; $('#trueTagInput').value = ''; renderLabels(); });
    $('#applyWrap') && ($('#applyWrap').hidden = !lab.next);
    $('#labelHistory').innerHTML = state.labels.length ? state.labels.slice(0, 5).map((l) => '<div class="label-hist"><span class="old">' + esc(l.old) + '</span><svg><use href="#i-arrow"/></svg><b>' + esc(l.newName) + '</b><span style="margin-left:auto">' + dayLabel(l.at.slice(0, 10)) + '</span></div>').join('') : '';
  }
  function renderLabelChips() { /* chips handled in renderLabels */ }

  /* ---------- diary & music ---------- */
  function renderDiary() {
    $('#diaryCount').textContent = state.diary.length;
    $('#diaryList').innerHTML = state.diary.length ? state.diary.slice(0, 8).map((d) => '<div class="diary-entry"><div class="d-date">' + dayLabel(d.at.slice(0, 10)) + ' · ' + timeLabel(d.at) + '</div><p>' + esc(d.text) + '</p><div class="comment"><b>크루</b>' + esc(d.comment) + '</div></div>').join('') : '<p class="empty">아직 오늘의 일기가 없어. 한 줄이면 충분해.</p>';
  }
  function diaryComment(text) {
    const n = state.profile ? state.profile.nick : '너';
    let tone = 'neutral';
    if (/힘들|슬프|우울|무서|짜증|외롭|지치|아프|불안|눈물/.test(text)) tone = 'hard';
    else if (/좋|행복|웃|즐|신나|기뻐|감사|따뜻|성공|해냈/.test(text)) tone = 'good';
    return pick(AZIT.diaryComments[tone], text.length + state.diary.length).replace(/\{n\}/g, n);
  }
  function saveDiary() {
    const ta = $('#diaryText');
    const text = (ta.value || '').trim();
    if (!text) { toast('한 줄이면 충분해.', 'leaf'); ta.focus(); return; }
    state.diary.unshift({ id: uid(), text: text, comment: diaryComment(text), at: new Date().toISOString() });
    save(); ta.value = '';
    reward(10, 0, '오늘을 남겼어 · +10P', 'leaf');
    renderDiary(); renderBadges(); renderReport();
    toast('크루가 방금 답장을 남겼어.', 'chat');
  }
  function renderPlaylist() {
    $('#playlist').innerHTML = state.music.length ? state.music.slice(0, 8).map((m) => '<div class="track"><div class="track-disc"><svg><use href="#i-music"/></svg></div><div class="track-body"><b>' + esc(m.title) + '</b><span class="artist">' + esc(m.artist) + '</span>' + (m.reason ? '<div class="reason">“' + esc(m.reason) + '”</div>' : '') +
      '<div class="track-react">' + (m.reactions || []).map((r) => '<span>' + esc(r[0]) + ' · ' + esc(r[1]) + '</span>').join('') + '</div></div></div>').join('') : '<p class="empty">아직 조용한 플레이리스트야. 첫 곡을 올려줄래?</p>';
  }
  function addMusic() {
    const title = $('#musicTitle').value.trim(), artist = $('#musicArtist').value.trim(), reason = $('#musicReason').value.trim();
    if (!title || !artist) { toast('곡 제목과 아티스트를 적어줘.', 'music'); return; }
    const r = [];
    const used = {};
    while (r.length < 2) {
      const i = Math.floor(Math.random() * AZIT.musicReactions.length);
      if (!used[i]) { used[i] = 1; r.push(AZIT.musicReactions[i]); }
    }
    state.music.unshift({ id: uid(), title, artist, reason, reactions: r, at: new Date().toISOString() });
    save();
    $('#musicTitle').value = ''; $('#musicArtist').value = ''; $('#musicReason').value = '';
    reward(5, 0, '플레이리스트에 한 곡 · +5P', 'music');
    renderPlaylist();
  }

  /* ---------- report ---------- */
  function renderReport() {
    const moods = [1, 2, 3, 4, 5];
    const mp = $('#moodPicker');
    const cur = (state.days[dkey()] || {}).mood || 0;
    mp.innerHTML = moods.map((m) => '<button class="' + (cur === m ? 'is-on' : '') + '" data-mood="' + m + '" title="' + ['아주 가라앉음', '가라앉음', '보통', '괜찮음', '좋음'][m - 1] + '"><span>' + m + '</span></button>').join('');
    if (!$('.mood-scale', mp.parentElement)) {
      const sc = document.createElement('div');
      sc.className = 'mood-scale';
      sc.innerHTML = '<span>아주 가라앉음</span><span>보통</span><span>좋음</span>';
      mp.insertAdjacentElement('afterend', sc);
    }
    $$('[data-mood]', mp).forEach((b) => b.onclick = () => {
      day().mood = +b.dataset.mood; save(); renderReport(); renderCounters();
      const msgs = { 1: '오늘은 많이 가라앉았구나. 그런 날도 있어. 여기 앉아 있는 것만으로 충분해.', 2: '조금 무거운 하루였구나. 내일의 너에게 잠깐 맡겨둬도 돼.', 3: '보통의 하루. 그게 제일 오래 가는 거야.', 4: '괜찮은 하루였네. 그 느낌, 몸에 남겨둬.', 5: '오늘 좋은 하루였구나. 이 기분, 오래 기억해줘.' };
      $('#moodMsg').textContent = msgs[b.dataset.mood];
      toast('오늘의 기분을 남겼어.', 'leaf');
    });
    renderImpulses();
    const d = state.days[dkey()] || { positives: 0 };
    $('#plusToday').textContent = d.positives || 0;
    let weekPlus = 0;
    last7().forEach((x) => { weekPlus += (state.days[x.key] || {}).positives || 0; });
    $('#plusWeek').textContent = weekPlus;
    drawMoodChart(); drawPlusChart(); drawGoalRing(); drawWeekDots();
    const week = last7();
    const att = week.filter((x) => state.attendance.includes(x.key)).length;
    const done = state.goals.filter((g) => g.done).length;
    const imps = week.reduce((a, x) => a + ((state.days[x.key] || {}).impulses || []).length, 0);
    const notes = Object.keys(state.notes).length;
    $('#reportRange').textContent = week[0].label + ' – ' + week[6].label;
    const lines = [
      '이번 주 <b>' + att + '일</b> 이 방에 왔고, 작은 목표 <b>' + done + '개</b>를 끝냈어. 긍정 행동은 <b>' + weekPlus + '번</b>, 파도를 기록한 건 <b>' + imps + '번</b>.',
      notes ? '전시관에 감상평을 <b>' + notes + '점</b> 남겼어. 네가 본 것들이 이 방에 쌓이고 있어.' : '전시관에 아직 감상평이 없어. 한 점만 봐도 좋아.',
      done === 0 ? '목표가 아직 0개야. 괜찮아, 내일 아주 작은 것 하나면 충분해.' : '완료한 목표는 사라지지 않아. 네가 해낸 기록으로 남아 있어.'
    ];
    $('#reportSummary').innerHTML = lines.map((l) => '<p>' + l + '</p>').join('');
  }
  /* ---------- growth report ---------- */
  function mdd(k) { const p = k.split('-'); return (+p[1]) + '.' + pad(+p[2]); }
  function printMoodSVG() {
    const week = last7(), w = 360, h = 108, pl = 20, pr = 8, pt = 8, pb = 20;
    const vals = week.map((x) => (state.days[x.key] || {}).mood || 0);
    const x = (i) => pl + (i * (w - pl - pr)) / 6;
    const y = (v) => pt + (h - pt - pb) * (1 - (v - 1) / 4);
    let grid = '';
    for (let v = 1; v <= 5; v++) grid += '<line x1="' + pl + '" x2="' + (w - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E7DCCB"/>';
    const seg = [];
    vals.forEach((v, i) => { if (v > 0) seg.push([x(i), y(v)]); });
    const path = seg.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const dots = seg.map((p) => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="#B5762B"/>').join('');
    const labels = week.map((x2, i) => '<text x="' + x(i) + '" y="' + (h - 5) + '" text-anchor="middle" font-size="8" fill="#8A7A66">' + x2.label + '</text>').join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '">' + grid +
      (seg.length > 1 ? '<path d="' + path + '" fill="none" stroke="#B5762B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
      dots + labels + (seg.length ? '' : '<text x="' + (w / 2) + '" y="' + (h / 2) + '" text-anchor="middle" font-size="9" fill="#8A7A66">아직 기록이 없어</text>') + '</svg>';
  }
  function printReportHTML() {
    const p = state.profile || { nick: '크루', no: '000', crewCode: '' };
    const role = roleOf(p.role);
    const week = last7();
    const attTotal = state.attendance.length;
    const attWeek = week.filter((x) => state.attendance.includes(x.key)).length;
    const plusWeek = week.reduce((a, x) => a + ((state.days[x.key] || {}).positives || 0), 0);
    const done = state.goals.filter((g) => g.done).length, totalGoals = state.goals.length;
    const rate = totalGoals ? Math.round((done / totalGoals) * 100) : 0;
    const notes = Object.keys(state.notes).length;
    const activityCount = state.works.length + notes + Object.keys(state.storyNotes || {}).length + state.letters.length + state.labels.length + state.diary.length + state.music.length + state.flips.length;
    const moods = week.map((x) => (state.days[x.key] || {}).mood || 0).filter((v) => v > 0);
    const moodAvg = moods.length ? (moods.reduce((a, b) => a + b, 0) / moods.length).toFixed(1) : '—';
    let impCount = 0, impSum = 0;
    Object.keys(state.days).forEach((k) => (state.days[k].impulses || []).forEach((im) => { impCount++; impSum += im.level; }));
    const impAvg = impCount ? (impSum / impCount).toFixed(1) : '—';
    const works = state.works.slice(0, 3).map((w) => w.name);
    const code = (p.crewCode || '').trim();
    const memo = (state.reportMeta && state.reportMeta.memo || '').trim();
    const org = (state.reportMeta && state.reportMeta.org || '').trim();
    const list = [
      ['출석', attTotal + '일 · 최근 7일 ' + attWeek + '일'],
      ['작은 목표', '완료 ' + done + ' / ' + totalGoals + '개'],
      ['만든 메뉴', state.works.length + '개' + (works.length ? ' · ' + works.join(', ') : '')],
      ['전시 감상', notes + '점'],
      ['스토리 감상', Object.keys(state.storyNotes || {}).length + '편'],
      ['편지 · 이름표', state.letters.length + '통 · ' + state.labels.length + '개'],
      ['일기 · 음악', state.diary.length + '편 · ' + state.music.length + '곡'],
      ['5초의 버튼', state.games.wait.plays + '번 도전 · ' + state.games.wait.wins + '번 기다림'],
      ['초록불만', '최고 정확도 ' + (state.games.focus.bestAcc || 0) + '%']
    ];
    return '<div class="print-head"><div><div class="print-brand">AZIT<b>9</b></div><div style="font-size:9px;color:#8A7A66;letter-spacing:.14em;margin-top:4px">비밀 크루 아지트</div></div>' +
      '<div class="print-head-right">GROWTH REPORT<br>' + (org ? esc(org) + '<br>' : '') + '발급일 ' + dayLabel(dkey()) + '</div></div>' +
      '<h1 class="print-title">성장 리포트</h1>' +
      '<p class="print-sub"><b>' + esc(p.nick) + '</b> · ' + esc(role.name) + (code ? ' · CREW CODE ' + esc(code) : '') + '<br>최근 7일 · ' + mdd(week[0].key) + ' – ' + mdd(week[6].key) + ' · 함께한 지 ' + Math.max(1, Math.round((Date.now() - new Date(p.joinedAt || Date.now()).getTime()) / 86400000)) + '일</p>' +
      '<div class="print-stats">' +
      '<div class="print-stat"><span>출석</span><b>' + attTotal + '일</b><small>최근 7일 ' + attWeek + '일</small></div>' +
      '<div class="print-stat"><span>긍정 행동</span><b>' + plusWeek + '회</b><small>최근 7일</small></div>' +
      '<div class="print-stat"><span>목표 달성률</span><b>' + rate + '%</b><small>' + done + ' / ' + totalGoals + '개 완료</small></div>' +
      '<div class="print-stat"><span>크루 활동</span><b>' + activityCount + '회</b><small>만들기 · 감상 · 기록</small></div></div>' +
      '<div class="print-grid"><div class="print-section"><h3>마음과 파도의 흐름</h3><div class="print-chart">' + printMoodSVG() + '</div>' +
      '<p style="margin-top:8px">기분 기록 <b>' + moods.length + '일</b> · 평균 <b>' + moodAvg + '</b> / 5</p>' +
      '<p>파도가 온 순간 <b>' + impCount + '번</b> · 평균 강도 <b>' + impAvg + '</b> / 5</p>' +
      '<p style="color:#6B5C4B">마음이 올라온 순간을 알아차리고, 넘긴 기록이 쌓였어.</p></div>' +
      '<div class="print-section"><h3>크루 활동 내역</h3><ul class="print-list">' + list.map((l) => '<li><span>' + esc(l[0]) + '</span><b>' + esc(l[1]) + '</b></li>').join('') + '</ul></div></div>' +
      '<div class="print-memo"><span>담당 선생님 · 멘토 메모</span><p>' + (memo ? esc(memo) : ' ') + '</p></div>' +
      '<div class="print-foot"><div><b>이 리포트는 ' + esc(p.nick) + ' 님이 직접 발급했어요.</b>내가 원할 때만 만들어지고, 이 기기 밖으로 저절로 나가지 않아.<br>AZIT 9 · NO. ' + esc(p.no) + '</div><div class="print-sign">함께한 시간을 확인했습니다<i></i></div></div>';
  }
  function saveReportMeta() {
    const org = $('#reportOrg'), memo = $('#reportMemo');
    if (!org || !memo) return;
    state.reportMeta = { org: org.value.trim(), memo: memo.value.trim() };
    save();
  }
  function openPrint(doPrint) {
    saveReportMeta();
    $('#printPaper').innerHTML = printReportHTML();
    $('#printWrap').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#reportMsg').textContent = '리포트를 만들었어. 인쇄 창에서 ‘PDF로 저장’을 고를 수 있어.';
    if (doPrint) setTimeout(() => { window.print(); }, 260);
  }
  function closePrint() {
    $('#printWrap').hidden = true;
    document.body.style.overflow = '';
  }

  function last7() {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(new Date(), -i);
      out.push({ key: dkey(d), label: WD[d.getDay()], date: d });
    }
    return out;
  }
  function drawMoodChart() {
    const w = 320, h = 132, pl = 22, pr = 8, pt = 10, pb = 22;
    const week = last7();
    const vals = week.map((x) => (state.days[x.key] || {}).mood || 0);
    const has = vals.some((v) => v > 0);
    const x = (i) => pl + (i * (w - pl - pr)) / 6;
    const y = (v) => pt + (h - pt - pb) * (1 - (v - 1) / 4);
    let grid = '';
    for (let v = 1; v <= 5; v++) {
      grid += '<line x1="' + pl + '" x2="' + (w - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(243,233,218,.07)" stroke-width="1"/>';
      grid += '<text x="' + (pl - 7) + '" y="' + (y(v) + 3) + '" text-anchor="end" font-size="7" fill="#8F7F6B">' + v + '</text>';
    }
    let path = '', dots = '', area = '';
    const seg = [];
    vals.forEach((v, i) => { if (v > 0) seg.push([x(i), y(v), v]); });
    if (seg.length) {
      path = seg.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      if (seg.length > 1) area = 'M' + seg[0][0] + ' ' + (h - pb) + ' ' + seg.map((p) => 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + ' L' + seg[seg.length - 1][0] + ' ' + (h - pb) + ' Z';
      dots = seg.map((p) => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.6" fill="#E9A94F" stroke="#1A1511" stroke-width="1.6"/>').join('');
    }
    const labels = week.map((x2, i) => '<text x="' + x(i) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="8" fill="#8F7F6B">' + x2.label + '</text>').join('');
    $('#moodChart').innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '">' + grid +
      (area ? '<path d="' + area + '" fill="url(#moodFill)"/>' : '') +
      '<defs><linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E9A94F" stop-opacity=".28"/><stop offset="100%" stop-color="#E9A94F" stop-opacity="0"/></linearGradient></defs>' +
      (path ? '<path d="' + path + '" fill="none" stroke="#E9A94F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' : '') + dots + labels +
      (has ? '' : '<text x="' + (w / 2) + '" y="' + (h / 2 + 6) + '" text-anchor="middle" font-size="9" fill="#8F7F6B">오늘 기분을 골라봐</text>') + '</svg>';
  }
  function drawPlusChart() {
    const w = 320, h = 132, pl = 22, pr = 8, pt = 10, pb = 22;
    const week = last7();
    const vals = week.map((x) => (state.days[x.key] || {}).positives || 0);
    const max = Math.max(4, ...vals);
    const bw = (w - pl - pr) / 7 * .52;
    const x = (i) => pl + (i + .5) * ((w - pl - pr) / 7);
    const y = (v) => pt + (h - pt - pb) * (1 - v / max);
    let grid = '';
    for (let g = 0; g <= 2; g++) {
      const v = (max / 2) * g;
      grid += '<line x1="' + pl + '" x2="' + (w - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(243,233,218,.07)"/>';
    }
    let bars = '';
    vals.forEach((v, i) => {
      const bh = Math.max(v ? 3 : 1.5, (h - pt - pb) * (v / max));
      bars += '<rect x="' + (x(i) - bw / 2).toFixed(1) + '" y="' + (h - pb - bh).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + (v ? 'url(#plusFill)' : 'rgba(243,233,218,.07)') + '"/>';
      if (v) bars += '<text x="' + x(i).toFixed(1) + '" y="' + (h - pb - bh - 4).toFixed(1) + '" text-anchor="middle" font-size="7.5" fill="#E9A94F">' + v + '</text>';
    });
    const labels = week.map((x2, i) => '<text x="' + x(i) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="8" fill="#8F7F6B">' + x2.label + '</text>').join('');
    $('#plusChart').innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '"><defs><linearGradient id="plusFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#93A78D"/><stop offset="100%" stop-color="#5E7059"/></linearGradient></defs>' + grid + bars + labels + '</svg>';
  }
  function drawGoalRing() {
    const total = state.goals.length, done = state.goals.filter((g) => g.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const r = 48, c = 2 * Math.PI * r;
    $('#goalRing').innerHTML = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="rgba(243,233,218,.08)" stroke-width="9"/>' +
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#E9A94F" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - pct / 100)) + '" transform="rotate(-90 60 60)" style="filter:drop-shadow(0 0 6px rgba(233,169,79,.4))"/>' +
      '<text x="60" y="58" text-anchor="middle" font-size="21" fill="#F3E9DA" font-family="Noto Serif KR,serif">' + pct + '%</text>' +
      '<text x="60" y="74" text-anchor="middle" font-size="7.5" fill="#8F7F6B">' + done + ' / ' + total + '</text></svg>';
  }
  function drawWeekDots() {
    const week = last7();
    let streak = 0;
    for (let i = 0; ; i++) {
      const d = addDays(new Date(), -i);
      if (state.attendance.includes(dkey(d))) streak++;
      else if (i === 0) continue;
      else break;
      if (i > 400) break;
    }
    $('#streak').textContent = streak;
    $('#weekDots').innerHTML = week.map((x) => '<div><i class="' + (state.attendance.includes(x.key) ? 'on' : '') + '"></i>' + x.label + '</div>').join('');
  }
  function renderImpulses() {
    const list = [];
    Object.keys(state.days).forEach((k) => (state.days[k].impulses || []).forEach((im) => list.push(Object.assign({ date: k }, im))));
    list.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    $('#impulseList').innerHTML = list.length ? list.slice(0, 4).map((im) => '<div class="impulse-item"><span><b>' + esc(im.help || '그냥 지나감') + '</b> · ' + dayLabel(im.date) + '</span><span class="lvl">강도 ' + im.level + '</span></div>').join('') : '<p class="empty" style="font-size:11.5px">아직 기록이 없어. 파도가 왔을 때 하나 남겨봐.</p>';
  }

  /* ---------- sheet ---------- */
  function openImpulse() {
    $('#sheetTitle').textContent = '파도가 온 순간';
    const helps = ['숨 고르기', '음악 듣기', '짧게 산책', '잠깐 멈추기', '누군가에게 말하기', '물 마시기'];
    $('#sheetBody').innerHTML = '<p class="game-desc">얼마나 올라왔는지, 어떻게 넘겼는지 적어두면 나중에 네 파도의 모양이 보여.</p>' +
      '<label class="field"><span class="field-label">강도 <b id="impLevelVal" style="color:var(--amber)">3</b> / 5</span><input type="range" id="impLevel" min="1" max="5" value="3" style="padding:0;background:none;border:0"></label>' +
      '<div class="field"><span class="field-label">어떻게 넘겼어?</span><div class="chips" id="impHelp">' + helps.map((h) => '<button class="chip' + (h === '숨 고르기' ? ' is-on' : '') + '" data-help="' + h + '">' + h + '</button>').join('') + '</div></div>' +
      '<button class="btn btn-primary" id="impSave">기록 남기기</button>';
    let help = '숨 고르기';
    $('#impLevel').oninput = (e) => { $('#impLevelVal').textContent = e.target.value; };
    $$('[data-help]').forEach((b) => b.onclick = () => {
      help = b.dataset.help;
      $$('[data-help]').forEach((x) => x.classList.toggle('is-on', x === b));
    });
    $('#impSave').onclick = () => {
      const level = +$('#impLevel').value;
      day().impulses.push({ level: level, help: help, at: new Date().toISOString() });
      save();
      reward(5, 0, '파도를 기록했어 · +5P', 'leaf');
      closeSheet(); renderReport();
      toast('파도 하나를 지나보냈구나. 잘했어.', 'leaf');
    };
    $('#sheet').hidden = false;
  }
  function closeSheet() { $('#sheet').hidden = true; }

  /* ---------- views ---------- */
  const views = ['home', 'workshop', 'play', 'gallery', 'story', 'mentor', 'me'];
  let current = 'home';
  function showView(name, opts) {
    if (!views.includes(name)) name = 'home';
    current = name;
    views.forEach((v) => { $('#view-' + v).hidden = v !== name; });
    $$('[data-nav]').forEach((b) => b.classList.toggle('is-active', b.dataset.nav === name));
    if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
    if (opts && opts.keepScroll !== true) window.scrollTo({ top: 0, behavior: 'auto' });
    if (name !== 'workshop') stopTimingMeter();
    if (name !== 'play' && focus.running) focusEnd();
    if (name === 'workshop') { if (!wiz) { wiz = newWiz(); renderWizard(); } renderMenu(); }
    if (name === 'play') renderWaitStats();
    if (name === 'gallery') renderGallery();
    if (name === 'story') renderStory();
    if (name === 'mentor') { renderChat(); renderFlip(); }
    if (name === 'me') { renderGoals(); renderBadges(); renderLetters(); renderLabels(); renderDiary(); renderPlaylist(); renderReport(); }
    if (name === 'home') { renderMember(); renderStampBoard(); renderGoals(); renderFortune(); }
    if (name === 'me') { renderCrew(); }
  }

  /* ---------- onboarding ---------- */
  let onbStep = 0;
  let onbData = { nick: '', role: '', tags: [], crewCode: '' };
  function showOnbStep(n) {
    onbStep = n;
    $$('.onb-slide').forEach((s) => s.classList.toggle('is-active', +s.dataset.step === n));
    $('#onbStepNo').textContent = n === 4 ? 'WELCOME' : '0' + (n + 1) + ' / 04';
    $('#onbDots').innerHTML = [0, 1, 2, 3, 4].map((i) => '<i class="' + (i === n ? 'on' : '') + '"></i>').join('');
    if (n === 4) {
      const p = { nick: onbData.nick, role: onbData.role, tags: onbData.tags, crewCode: onbData.crewCode, joinedAt: new Date().toISOString(), no: String(Math.floor(Math.random() * 900) + 100) };
      $('#issuedCard').innerHTML = '<div class="member-card">' + memberCardHTML(p) + '</div>';
      issuedProfile = p;
    }
    const panel = $('#onbPanel'); if (panel) panel.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  let issuedProfile = null;
  function buildOnb() {
    $('#onbRoles').innerHTML = AZIT.roles.map((r) => '<button class="role-card" data-role="' + r.id + '"><span class="emo">' + r.emo + '</span><b>' + r.name + '</b><small>' + r.line + '</small></button>').join('');
    $$('#onbRoles [data-role]').forEach((b) => b.onclick = () => {
      onbData.role = b.dataset.role;
      $$('#onbRoles [data-role]').forEach((x) => x.classList.toggle('is-on', x === b));
    });
    $('#onbTags').innerHTML = AZIT.tags.map((t) => '<button class="chip" data-tag="' + t + '">' + t + '</button>').join('');
    $$('#onbTags [data-tag]').forEach((b) => b.onclick = () => {
      const t = b.dataset.tag;
      if (onbData.tags.includes(t)) { onbData.tags = onbData.tags.filter((x) => x !== t); b.classList.remove('is-on'); }
      else if (onbData.tags.length < 4) { onbData.tags.push(t); b.classList.add('is-on'); }
      else toast('네 개까지만 고를 수 있어.', 'spark');
    });
    $('#onbNickChips').innerHTML = AZIT.nickIdeas.map((n) => '<button class="chip" data-nick="' + n + '">' + n + '</button>').join('');
    $$('#onbNickChips [data-nick]').forEach((b) => b.onclick = () => { $('#onbNick').value = b.dataset.nick; onbData.nick = b.dataset.nick; });
    $('#onbNick').oninput = (e) => { onbData.nick = e.target.value.trim().slice(0, 12); $('#onbNickErr').hidden = true; };
    $('#onbCrew').oninput = (e) => { onbData.crewCode = e.target.value.trim().slice(0, 20); };
    $('#onbStart').onclick = () => showOnbStep(1);
    $('#onbNickNext').onclick = () => {
      if (!onbData.nick.trim()) { $('#onbNickErr').hidden = false; $('#onbNick').focus(); return; }
      showOnbStep(2);
    };
    $('#onbRoleNext').onclick = () => {
      if (!onbData.role) { toast('마음에 드는 역할을 하나 골라줘.', 'user'); return; }
      showOnbStep(3);
    };
    $('#onbFinish').onclick = () => showOnbStep(4);
    $$('[data-onb-back]').forEach((b) => b.onclick = () => showOnbStep(Math.max(0, onbStep - 1)));
    $('#onbEnter').onclick = () => {
      state.profile = issuedProfile || { nick: onbData.nick, role: onbData.role || 'maker', tags: onbData.tags, crewCode: onbData.crewCode, joinedAt: new Date().toISOString(), no: String(Math.floor(Math.random() * 900) + 100) };
      save();
      $('#onboarding').hidden = true;
      $('#app').hidden = false;
      buildApp();
      showView('home');
      confetti(40);
      setTimeout(() => toast('어서 와, ' + esc(state.profile.nick) + '. 여기가 네 자리야.', 'spark'), 400);
    };
    showOnbStep(0);
  }

  /* ---------- wiring ---------- */
  function buildApp() {
    renderMember(); renderCounters(); renderStampBoard(); renderGoals(); renderBadges(); renderFortune(); renderCrew();
    renderMenu(); renderWaitStats(); renderGallery(); renderChat(); renderFlip(); renderLetters(); renderLabels(); renderDiary(); renderPlaylist(); renderReport();
    if (state.reportMeta) { $('#reportOrg').value = state.reportMeta.org || ''; $('#reportMemo').value = state.reportMeta.memo || ''; }
    $('#fortuneBtn').onclick = openFortune;
    $$('#storyTabs [data-stab]').forEach((b) => b.onclick = () => {
      storyTab = b.dataset.stab; renderStory(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    $('#readerClose').onclick = closeReader;
    $('#readerScroll').onscroll = () => {
      const el = $('#readerScroll');
      const max = el.scrollHeight - el.clientHeight;
      const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((el.scrollTop / max) * 100))) : 100;
      $('#readerPct').textContent = pct + '%';
      $('#readerProgress').style.width = pct + '%';
    };
    $('#crewCodeSave').onclick = () => {
      const v = $('#crewCodeInput').value.trim().slice(0, 20);
      state.profile.crewCode = v; save(); renderCrew(); renderMember();
      toast(v ? '크루 코드를 저장했어.' : '크루 코드를 비웠어. 언제든 다시 넣을 수 있어.', 'user');
    };
    $('#reportPreview').onclick = () => openPrint(false);
    $('#reportPrint').onclick = () => openPrint(true);
    $('#reportOrg').oninput = saveReportMeta; $('#reportMemo').oninput = saveReportMeta;
    $('#printClose').onclick = closePrint;
    $('#printNow').onclick = () => window.print();
    $('#certClose').onclick = closeCert;
    $('#certDownload').onclick = downloadCert;
    $('#certWrap').onclick = (e) => { if (e.target.id === 'certWrap') closeCert(); };

    $('#heroStampBtn').onclick = stampToday;
    $('#stampBtn').onclick = stampToday;
    $('#stampRange').onclick = (e) => {
      const b = e.target.closest('button[data-range]'); if (!b) return;
      stampRange = +b.dataset.range;
      $$('#stampRange button').forEach((x) => x.classList.toggle('is-on', x === b));
      renderStampBoard();
    };
    $$('[data-nav]').forEach((b) => b.onclick = () => showView(b.dataset.nav));
    $$('[data-go]').forEach((b) => b.onclick = () => showView(b.dataset.go));
    $('#avatarBtn').onclick = () => showView('me');
    $('#editCardBtn').onclick = () => { showView('me'); switchMe('identity'); };

    $('#homeGoalForm').onsubmit = (e) => { e.preventDefault(); addGoal($('#homeGoalInput').value); $('#homeGoalInput').value = ''; };
    $('#meGoalForm').onsubmit = (e) => { e.preventDefault(); addGoal($('#meGoalInput').value); $('#meGoalInput').value = ''; };
    $('#homeGoalChips').innerHTML = AZIT.goalChips.slice(0, 4).map((g) => '<button class="chip" data-goalchip="' + esc(g) + '">' + esc(g) + '</button>').join('');
    $('#meGoalChips').innerHTML = AZIT.goalChips.map((g) => '<button class="chip" data-goalchip2="' + esc(g) + '">' + esc(g) + '</button>').join('');
    $$('[data-goalchip]').forEach((b) => b.onclick = () => addGoal(b.dataset.goalchip));
    $$('[data-goalchip2]').forEach((b) => b.onclick = () => addGoal(b.dataset.goalchip2));
    $('#homeGoalList').onclick = goalClicks; $('#meGoalList').onclick = goalClicks;
    function goalClicks(e) {
      const t = e.target.closest('[data-toggle]'); if (t) { toggleGoal(t.dataset.toggle); return; }
      const d = e.target.closest('[data-del]'); if (d) delGoal(d.dataset.del);
    }

    $('#rolePicker').innerHTML = AZIT.roles.map((r) => '<button class="role-card' + (state.profile.role === r.id ? ' is-on' : '') + '" data-rolep="' + r.id + '"><span class="emo">' + r.emo + '</span><b>' + r.name + '</b><small>' + r.line + '</small></button>').join('');
    $$('#rolePicker [data-rolep]').forEach((b) => b.onclick = () => {
      state.profile.role = b.dataset.rolep; save();
      $('#roleMsg').textContent = '이제 ' + roleOf(b.dataset.rolep).name + '으로 불러볼게. 잘 어울려.';
      $$('#rolePicker [data-rolep]').forEach((x) => x.classList.toggle('is-on', x === b));
      renderMember(); renderCounters();
      toast('크루 역할을 바꿨어.', 'user');
    });

    // workshop
    $('#wizardBody').addEventListener('click', (e) => {
      if (e.target.closest('#timingStop')) { stopTiming(); }
    });

    // play
    $('#temptBtn').onclick = waitPress;
    $('#focusStart').onclick = focusStart;

    // mentor tabs
    $$('#mentorTabs [data-mtab]').forEach((b) => b.onclick = () => {
      $$('#mentorTabs [data-mtab]').forEach((x) => x.classList.toggle('is-on', x === b));
      $$('.mentor-panel').forEach((p) => p.hidden = p.id !== 'panel-' + b.dataset.mtab);
      if (b.dataset.mtab === 'talk') renderChat();
      if (b.dataset.mtab === 'flip') renderFlip();
    });
    $('#concernChips').innerHTML = AZIT.concerns.map((c) => '<button class="chip" data-concern="' + esc(c) + '">' + esc(c) + '</button>').join('');
    $$('#concernChips [data-concern]').forEach((b) => b.onclick = () => sendChat(b.dataset.concern));
    $('#chatForm').onsubmit = (e) => { e.preventDefault(); sendChat($('#chatInput').value); };
    $('#breathStart').onclick = breathStart;
    $('#breathStop').onclick = breathStop;
    $('#groundSave').onclick = () => {
      const see = $('#groundSee').value.trim(), hear = $('#groundHear').value.trim(), touch = $('#groundTouch').value.trim();
      if (!see && !hear && !touch) { $('#groundMsg').textContent = '세 개 중 하나만 적어도 충분해.'; return; }
      state.groundings.push({ see, hear, touch, at: new Date().toISOString() });
      save(); reward(5, 0, '지금 여기로 돌아왔어 · +5P', 'leaf');
      $('#groundMsg').textContent = '잘했어. 지금 이 방, 이 의자, 이 숨이 네 편이야.';
      $('#groundSee').value = ''; $('#groundHear').value = ''; $('#groundTouch').value = '';
    };

    // me tabs
    $$('#meTabs [data-metab]').forEach((b) => b.onclick = () => switchMe(b.dataset.metab));
    $('#letterSave').onclick = saveLetter;
    $('#labelInput').oninput = (e) => {
      const v = e.target.value.trim();
      if (!v) return;
      lab.old = v; lab.next = false;
      $('#labelSticker').hidden = false; $('#labelStickerText').textContent = v;
      $('#labelSticker').classList.remove('tear');
      $('#labelTear').disabled = false;
      $('#labelTear').hidden = false;
      $('#labelNext').hidden = true;
      $('#labelHint').textContent = '이 꼬리표, 정말 네 이름이야?';
    };
    $('#labelTear').onclick = () => {
      if (!lab.old) { toast('꼬리표를 하나 골라줘.', 'spark'); return; }
      const st = $('#labelSticker');
      st.classList.add('tear');
      $('#labelTear').disabled = true;
      $('#labelHint').textContent = '떼어내는 중…';
      setTimeout(() => {
        st.hidden = true;
        lab.next = true;
        $('#labelNext').hidden = false;
        $('#labelHint').textContent = '이제 네가 고른 이름표를 달아줘.';
        renderLabels();
      }, 720);
    };
    $('#labelApply').onclick = () => {
      const custom = $('#trueTagInput').value.trim();
      const tag = custom || lab.newTag;
      if (!tag) { toast('새 이름표를 하나 골라줘.', 'spark'); return; }
      state.labels.unshift({ id: uid(), old: lab.old, newName: tag, at: new Date().toISOString() });
      save();
      reward(20, 1, '새 이름표를 달았어 · +20P', 'spark');
      confetti(26);
      const comment = pick(AZIT.labelAfter, state.labels.length);
      $('#labelMsg').textContent = comment;
      $('#labelNext').hidden = true;
      $('#labelSticker').hidden = false;
      $('#labelStickerText').textContent = tag;
      $('#labelSticker').classList.remove('tear');
      $('#labelSticker').style.background = 'linear-gradient(160deg,#F4D9A0,#D9A45F)';
      $('#labelHint').textContent = '이제 이게 네 이름이야.';
      $('#labelInput').value = ''; $('#trueTagInput').value = '';
      $('#labelTear').hidden = true;
      lab = { old: '', next: false, newTag: '' };
      renderLabels(); renderBadges();
      $('#labelMsg').textContent = comment;
      toast('꼬리표를 떼고, 네 이름을 달았어.', 'spark');
    };
    $('#diarySave').onclick = saveDiary;
    $('#musicAdd').onclick = addMusic;
    $('#plusBtn').onclick = () => {
      const d = day(); d.positives = (d.positives || 0) + 1;
      save(); state.points += 2; save(); renderCounters(); renderReport();
      toast('하나 해냈어 · +2P', 'plus');
    };
    $('#impulseBtn').onclick = openImpulse;
    $('#sheetClose').onclick = closeSheet;
    $('#sheet').onclick = (e) => { if (e.target.id === 'sheet') closeSheet(); };
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!$('#storyReader').hidden) closeReader();
      else if (!$('#sheet').hidden) closeSheet();
      else if (!$('#certWrap').hidden) closeCert();
      else if (!$('#printWrap').hidden) closePrint();
    });

    // greeting
    const h = new Date().getHours();
    const p = state.profile;
    const greet = h < 5 ? '아직 깨어 있었네' : h < 11 ? '좋은 아침이야' : h < 17 ? '오후도 잘 지나가고 있지' : h < 22 ? '오늘도 수고 많았어' : '늦은 밤에도 와줬네';
    $('#heroSub').textContent = greet + ', ' + p.nick + '. 여기선 네가 만들고 싶은 대로 해봐. 오늘은 그냥 앉아 있어도 돼.';
    $('#todayLine').textContent = dayLabel(dkey()) + ' · CREW ONLY';
  }

  function switchMe(tab) {
    $$('#meTabs [data-metab]').forEach((x) => x.classList.toggle('is-on', x.dataset.metab === tab));
    $$('.me-panel').forEach((p) => { p.hidden = p.id !== 'panel-' + tab; });
    if (tab === 'report') renderReport();
    if (tab === 'keepsake') { renderLetters(); renderLabels(); }
    if (tab === 'daily') { renderDiary(); renderPlaylist(); }
  }

  /* ---------- boot ---------- */
  function boot() {
    if (state.profile) {
      $('#onboarding').hidden = true;
      $('#app').hidden = false;
      buildApp();
      const hash = location.hash.replace('#', '');
      showView(views.includes(hash) ? hash : 'home');
    } else {
      $('#onboarding').hidden = false;
      $('#app').hidden = true;
      buildOnb();
    }
  }
  window.addEventListener('hashchange', () => {
    const h = location.hash.replace('#', '');
    if (state.profile && views.includes(h) && h !== current) showView(h);
  });
  boot();
})();
