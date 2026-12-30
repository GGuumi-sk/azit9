/* AZIT 9 — 리얼 존 로직 (현실 서바이벌 · 오늘의 미션 · SOS 교환소) */
(function () {
  'use strict';
  const B = window.AZITBridge;
  const D = (typeof AZIT !== 'undefined' && AZIT.lifeData) || null;
  if (!B || !D) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = B.esc;
  const ga = B.ga;
  const uid = B.uid;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- state ---------- */
  function L() {
    const st = B.state;
    if (!st.life || typeof st.life !== 'object') st.life = {};
    const l = st.life;
    if (!l.survival || typeof l.survival !== 'object') l.survival = {};
    if (!l.pattern || typeof l.pattern !== 'object') l.pattern = {};
    if (!l.quest || typeof l.quest !== 'object') l.quest = { date: null, size: 'normal', items: [] };
    if (!Array.isArray(l.quest.items)) l.quest.items = [];
    if (!Array.isArray(l.questLog)) l.questLog = [];
    if (!Array.isArray(l.questPending)) l.questPending = [];
    if (typeof l.questDone !== 'number') l.questDone = 0;
    if (!l.limit || typeof l.limit !== 'object') l.limit = { date: null, level: 0, passes: 0, line: '' };
    if (!l.coop || typeof l.coop !== 'object') l.coop = { plays: 0, clears: 0, lastRole: null, covers: 0 };
    if (!l.sos || typeof l.sos !== 'object') l.sos = { dilemmas: {}, peers: {}, builds: 0 };
    if (!l.sos.dilemmas) l.sos.dilemmas = {};
    if (!l.sos.peers) l.sos.peers = {};
    if (typeof l.tempoCount !== 'number') l.tempoCount = 0;
    if (typeof l.challengeStamps !== 'number') l.challengeStamps = 0;
    if (!Array.isArray(l.challengeSeen)) l.challengeSeen = [];
    if (!l.challenge || typeof l.challenge !== 'object') l.challenge = { date: null, id: null, done: false };
    return l;
  }
  function persist() { B.save(); }
  function today() { return B.dkey(); }
  function fxMoney(v) { return v < 0 ? '-₩' + Math.abs(v).toLocaleString('ko-KR') : '₩' + v.toLocaleString('ko-KR'); }
  function fmtStat(key, v) { return key === 'money' ? fxMoney(v) : String(v); }
  function fxChips(fx) {
    if (!fx) return '';
    return D.stats.filter((s) => fx[s.key]).map((s) => {
      const v = fx[s.key];
      const sign = v > 0 ? '+' : '-';
      const txt = s.key === 'money' ? sign + '₩' + Math.abs(v).toLocaleString('ko-KR') : s.name + ' ' + sign + Math.abs(v);
      return '<span class="lv-fx ' + (v > 0 ? 'up' : 'down') + '">' + txt + '</span>';
    }).join('');
  }

  /* =========================================================
     현실 서바이벌
     ========================================================= */
  const EPS = D.episodes;
  const epOf = (id) => EPS.find((e) => e.id === id);
  let S = null; // 진행 중인 판 (메모리)

  /* ---------- 10초 템포 브레이크 ---------- */
  let tempo = null;
  function tempoEls() { return { wrap: $('#tempoWrap'), ring: $('#tempoRing'), count: $('#tempoCount'), phase: $('#tempoPhase'), note: $('#tempoNote') }; }
  function startTempo(where) {
    const T = D.tempo;
    const e = tempoEls();
    if (!e.wrap) return;
    if (tempo) closeTempo(true);
    tempo = { where: where, started: Date.now(), timer: null, finished: false, lastPhase: '' };
    e.wrap.hidden = false;
    document.body.style.overflow = 'hidden';
    e.count.textContent = '10';
    e.phase.textContent = T.phases[0].label;
    e.ring.className = 'tempo-ring inhale';
    e.note.textContent = T.note;
    tempo.timer = setInterval(tempoTick, 100);
    ga('tempo_break', { where: where, stage: 'start' });
  }
  function tempoTick() {
    if (!tempo || tempo.finished) return;
    const T = D.tempo;
    const sec = (Date.now() - tempo.started) / 1000;
    const left = Math.max(0, 10 - sec);
    const e = tempoEls();
    if (e.count) e.count.textContent = String(Math.ceil(left));
    const ph = T.phases.find((x) => sec >= x.from && sec < x.to) || T.phases[T.phases.length - 1];
    if (ph.key !== tempo.lastPhase) {
      tempo.lastPhase = ph.key;
      e.ring.className = 'tempo-ring ' + ph.key;
      e.phase.textContent = ph.label;
    }
    if (left <= 0) tempoFinish();
  }
  function tempoFinish() {
    if (!tempo || tempo.finished) return;
    tempo.finished = true;
    clearInterval(tempo.timer);
    const where = tempo.where;
    const T = D.tempo;
    const e = tempoEls();
    e.phase.textContent = T.done;
    e.count.textContent = '✓';
    ga('tempo_break', { where: where, stage: 'done' });
    if (where === 'survival' && S && !S.ended) {
      S.stats.mental = Math.min(100, (S.stats.mental || 0) + 6);
      B.toast('10초 벌었다 · 멘탈 +6', 'heart');
      setTimeout(() => { closeTempo(true); renderSurvival(); }, 500);
    } else {
      const l = L();
      l.tempoCount = (l.tempoCount || 0) + 1;
      persist();
      B.toast(T.done, 'heart');
      setTimeout(() => { closeTempo(true); renderQuest(); }, 500);
    }
  }
  function closeTempo(silent) {
    if (tempo && tempo.timer) clearInterval(tempo.timer);
    const e = tempoEls();
    if (e.wrap) e.wrap.hidden = true;
    document.body.style.overflow = '';
    if (!silent && tempo && !tempo.finished) ga('tempo_break', { where: tempo.where, stage: 'quit' });
    tempo = null;
  }
  function tempoRowHTML(where, hint) {
    return '<div class="lv-tempo-row"><span>' + esc(hint) + '</span>' +
      '<button class="btn btn-ghost lv-tempo-btn" type="button" data-tempo="' + where + '"><svg><use href="#i-heart"/></svg> 10초 템포 브레이크</button></div>';
  }

  function recOf(id) {
    const l = L();
    if (!l.survival[id] || typeof l.survival[id] !== 'object') l.survival[id] = { ends: [], compared: false, rewinds: 0 };
    const r = l.survival[id];
    if (!Array.isArray(r.ends)) r.ends = [];
    if (typeof r.rewinds !== 'number') r.rewinds = 0;
    return r;
  }

  function startEp(id) {
    const ep = epOf(id);
    if (!ep) return;
    S = {
      epId: id, node: ep.startNode, stats: Object.assign({}, ep.start),
      hist: [], endLog: [], ended: false, endingId: null, pending: null,
      povOpen: {}, rewindOpen: false
    };
    ga('survival_start', { episode: id });
    renderSurvival();
  }

  function applyFx(stats, fx) {
    if (!fx) return;
    Object.keys(fx).forEach((k) => { stats[k] = (stats[k] || 0) + fx[k]; });
  }

  function pickChoice(cid) {
    if (!S || S.ended || S.pending) return;
    const ep = epOf(S.epId);
    const node = ep.nodes[S.node];
    if (!node || !node.choices) return;
    const ch = node.choices.find((c) => c.id === cid);
    if (!ch) return;
    S.hist.push({ node: S.node, cid: ch.id, label: ch.t, snap: Object.assign({}, S.stats) });
    applyFx(S.stats, ch.fx);
    ga('survival_choice', { episode: ep.id, choice: ch.id, step: S.hist.length });
    if (ch.chk) { S.pending = { to: ch.to }; renderSurvival(); return; }
    gotoNode(ch.to);
  }

  function gotoNode(to) {
    if (!S) return;
    S.pending = null;
    S.node = to;
    const ep = epOf(S.epId);
    const node = ep.nodes[to];
    if (node && node.end) finishEnd(node.end, to);
    else renderSurvival();
  }

  function pickCheck(id) {
    if (!S || !S.pending) return;
    const l = L();
    l.pattern[id] = (l.pattern[id] || 0) + 1;
    persist();
    ga('self_check_pick', { mood: id });
    gotoNode(S.pending.to);
  }

  function finishEnd(end, nodeId) {
    const ep = epOf(S.epId);
    const rec = recOf(ep.id);
    S.ended = true; S.endingId = nodeId; S.pending = null; S.rewindOpen = false;
    const firstTime = !rec.ends.includes(nodeId);
    if (firstTime) {
      rec.ends.push(nodeId);
      let coins = 8;
      let msg = '결말 하나를 봤어';
      if (rec.ends.length >= 2) { coins += 4; msg = '새 결말을 봤어'; }
      B.grantCoins(coins);
      persist();
      B.toast(msg + ' · +' + coins + '코인', 'bolt');
    }
    if (!S.endLog.length || S.endLog[S.endLog.length - 1].endingId !== nodeId) {
      S.endLog.push({ endingId: nodeId, stats: Object.assign({}, S.stats) });
    }
    const prev = S.endLog.filter((x) => x.endingId !== nodeId).slice(-1)[0] || null;
    if (prev && !rec.compared) {
      rec.compared = true;
      persist();
      B.grantCoins(5);
      B.confetti(16);
      B.toast('두 결말을 나란히 봤어 · 단서 해금 · +5코인', 'eye');
    }
    ga('survival_complete', { episode: ep.id, ending: nodeId, grade: end.grade, first: firstTime ? 'yes' : 'no' });
    renderSurvival();
  }

  function rewindTo(i) {
    if (!S || !S.ended) return;
    const h = S.hist[i];
    if (!h) return;
    S.stats = Object.assign({}, h.snap);
    S.node = h.node;
    S.hist = S.hist.slice(0, i);
    S.ended = false; S.endingId = null; S.pending = null; S.rewindOpen = false;
    const rec = recOf(S.epId);
    rec.rewinds = (rec.rewinds || 0) + 1;
    persist();
    ga('survival_rewind', { episode: S.epId, step: i + 1 });
    B.toast('그 순간으로 되감았어. 이번엔 뭘 골라볼래?', 'rewind');
    renderSurvival();
  }

  function togglePov(nodeId) {
    if (!S) return;
    const ep = epOf(S.epId);
    const node = ep.nodes[nodeId];
    if (!node || !node.pov) return;
    S.povOpen[nodeId] = !S.povOpen[nodeId];
    if (S.povOpen[nodeId]) ga('pov_flip', { episode: ep.id, node: nodeId });
    renderSurvival();
  }

  function gaugePct(ep, stats, key) {
    if (key === 'money') return clamp((stats.money / (ep.start.money || 1)) * 100, 0, 100);
    return clamp(stats[key], 0, 100);
  }
  function gaugesHTML(ep, stats) {
    return '<div class="lv-gauges">' + D.stats.map((s) => {
      const v = stats[s.key];
      const pct = gaugePct(ep, stats, s.key);
      const low = pct < 30;
      return '<div class="lv-g' + (low ? ' low' : '') + '" data-k="' + s.key + '">' +
        '<div class="lv-g-top"><span>' + s.name + '</span><b>' + fmtStat(s.key, v) + '</b></div>' +
        '<div class="lv-g-bar"><i style="width:' + Math.round(pct) + '%"></i></div></div>';
    }).join('') + '</div>';
  }

  function patternSummaryHTML() {
    const p = L().pattern;
    const rows = D.selfCheck.map((c) => ({ label: c.label, n: p[c.id] || 0 })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
    if (!rows.length) return '';
    return '<div class="lv-pattern"><span>요즘 내가 먼저 보는 것</span>' +
      rows.map((r) => '<em>' + esc(r.label) + ' <b>' + r.n + '</b></em>').join('') + '</div>';
  }

  function epCardHTML(ep) {
    const rec = recOf(ep.id);
    const ends = rec.ends.length;
    const meta = ends === 0
      ? '<i>아직 안 해봤어</i><i>' + esc(ep.time) + '</i>'
      : '<i>결말 ' + ends + '개 봄</i><i>단서 ' + (rec.compared ? ep.clues.length : 0) + '/' + ep.clues.length + '</i>' + (rec.rewinds ? '<i>되감기 ' + rec.rewinds + '</i>' : '');
    return '<button class="lv-ep" data-ep="' + ep.id + '">' +
      '<span class="lv-ep-emo" aria-hidden="true">' + ep.emo + '</span>' +
      '<span class="lv-ep-body"><b>' + esc(ep.title) + '</b><small>' + esc(ep.tagline) + '</small>' +
      '<span class="lv-ep-meta">' + meta + '</span></span>' +
      '<svg class="quick-arrow"><use href="#i-arrow"/></svg></button>';
  }

  function renderSurvivalList() {
    const box = $('#life-panel-survival');
    if (!box) return;
    box.innerHTML = '<div class="lv-wrap">' +
      patternSummaryHTML() +
      '<p class="lv-lead">5편의 짧은 이야기. 골라서 눌러보고, 마음에 안 들면 결말에서 그 순간으로 되감으면 돼.</p>' +
      '<div class="lv-eps">' + EPS.map(epCardHTML).join('') + '</div>' +
      '</div>';
  }

  function sceneHTML(ep, node, nodeId) {
    let html = '<div class="card lv-scene">' +
      '<div class="lv-scene-head"><span class="lv-time">' + esc(node.time || '') + '</span>' +
      '<span class="lv-scene-tag">' + ep.emo + ' ' + esc(ep.title) + '</span></div>' +
      '<div class="lv-msgs">';
    (node.msgs || []).forEach((m) => {
      if (m.s === 'them') html += '<div class="msg coach lv-msg"><span class="who">' + esc(m.who || '') + '</span><div class="bubble">' + esc(m.t) + '</div></div>';
      else if (m.s === 'me') html += '<div class="msg me lv-msg"><span class="who">나</span><div class="bubble">' + esc(m.t) + '</div></div>';
      else if (m.s === 'sys') html += '<div class="lv-sys"><b>' + esc(m.who || '알림') + '</b><span>' + esc(m.t) + '</span></div>';
      else html += '<p class="lv-narr">' + esc(m.t) + '</p>';
    });
    html += '</div>';

    if (node.pov) {
      const open = !!(S && S.povOpen[nodeId]);
      html += '<button class="lv-pov-btn' + (open ? ' is-on' : '') + '" type="button" data-pov="' + nodeId + '">' +
        '<svg><use href="#i-eye"/></svg> ' + (open ? '속마음 접기' : '속마음 뒤집어 보기') + '</button>';
      if (open) {
        html += '<div class="lv-pov"><span class="lv-pov-tag">' + esc(node.pov.title || '속마음') + '</span>' +
          '<b>' + esc(node.pov.who || '') + '</b><p>' + esc(node.pov.text) + '</p></div>';
      }
    }

    if (S && S.pending) {
      html += '<div class="lv-check"><p class="lv-check-q">' + esc(D.selfCheckQ) + '</p><div class="chips">' +
        D.selfCheck.map((c) => '<button class="chip" type="button" data-check="' + c.id + '">' + esc(c.label) + '</button>').join('') +
        '</div><button class="lv-skip" type="button" data-check-skip>그냥 넘어가기</button></div>';
    } else if (node.choices) {
      html += '<div class="lv-choices"><p class="lv-choices-q">어떻게 할래?</p>' +
        node.choices.map((c, i) => '<button class="lv-choice" type="button" data-choice="' + c.id + '">' +
          '<span class="lv-idx">' + 'ABC'[i] + '</span><span>' + esc(c.t) + '</span></button>').join('') + '</div>';
    }
    html += '</div>';
    return html;
  }

  function endingHTML(ep, end) {
    const rec = recOf(ep.id);
    const step = S.hist.length;
    let html = '<div class="card lv-ending lv-grade-' + end.grade + '">' +
      '<p class="eyebrow">ENDING · ' + esc(D.gradeLabel[end.grade] || end.grade) + '</p>' +
      '<h2 class="lv-end-title serif">' + esc(end.title) + '</h2>' +
      '<p class="lv-end-sub">' + esc(end.sub) + '</p>' +
      '<div class="lv-timeline">';
    (end.timeline || []).forEach((st) => {
      html += '<div class="lv-tl" data-k="' + esc(st.k || 'note') + '"><span class="lv-tl-dot"></span><div class="lv-tl-body">' +
        '<div class="lv-tl-head"><b>' + esc(st.w) + '</b><em>' + esc(st.who || '') + '</em>' + fxChips(st.fx) + '</div>' +
        '<p>' + esc(st.t) + '</p></div></div>';
    });
    html += '</div>';
    if (end.line) html += '<p class="lv-end-line">“' + esc(end.line) + '”</p>';

    const deltas = D.stats.map((s) => ({ key: s.key, name: s.name, d: (S.stats[s.key] || 0) - (ep.start[s.key] || 0) })).filter((x) => x.d !== 0);
    if (deltas.length) {
      html += '<div class="lv-end-deltas"><span>이번 판에서 바뀐 것</span><div>' + deltas.map((x) => {
        const sign = x.d > 0 ? '+' : '-';
        const txt = x.key === 'money' ? sign + '₩' + Math.abs(x.d).toLocaleString('ko-KR') : x.name + ' ' + sign + Math.abs(x.d);
        return '<em class="' + (x.d > 0 ? 'up' : 'down') + '">' + txt + '</em>';
      }).join('') + '</div></div>';
    }

    html += '<div class="lv-end-actions">' +
      '<button class="btn btn-primary" type="button" data-rewind-open><svg><use href="#i-rewind"/></svg> 그 순간으로 되감기</button>' +
      '<button class="btn btn-ghost" type="button" data-retry>처음부터 다시</button>' +
      '<button class="btn btn-ghost" type="button" data-ep-list>다른 편 보기</button>' +
      '</div>';

    if (S.rewindOpen && S.hist.length) {
      html += '<div class="lv-rewind"><p class="lv-rewind-q">어느 갈림길로 돌아갈까? 그 뒤는 다시 골라야 해.</p>' +
        S.hist.map((h, i) => '<button class="lv-rewind-item" type="button" data-rewind="' + i + '">' +
          '<span>' + (i + 1) + '번째 갈림길 · ' + esc((ep.nodes[h.node] && ep.nodes[h.node].time) || '') + '</span>' +
          '<b>“' + esc(h.label) + '”</b><em>여기로 되감기</em></button>').join('') + '</div>';
    }

    /* 결말 A ↔ B 나란히 비교 */
    const prev = S.endLog.filter((x) => x.endingId !== S.endingId).slice(-1)[0] || null;
    if (prev) {
      const pe = ep.nodes[prev.endingId].end;
      const cur = S.endLog[S.endLog.length - 1];
      html += '<div class="lv-compare"><p class="eyebrow">END A ↔ END B</p>' +
        '<h3 class="serif">같은 밤, 다른 결말</h3>' +
        '<div class="lv-cmp-grid">' +
        '<div class="lv-cmp-col is-a"><span>ENDING A</span><b>' + esc(pe.title) + '</b><small>' + esc(D.gradeLabel[pe.grade]) + '</small></div>' +
        '<div class="lv-cmp-col is-b"><span>ENDING B</span><b>' + esc(end.title) + '</b><small>' + esc(D.gradeLabel[end.grade]) + '</small></div>' +
        '</div><div class="lv-cmp-rows">' + D.stats.map((s) => {
          const a = prev.stats[s.key] || 0, b = cur.stats[s.key] || 0, d = b - a;
          const dtxt = s.key === 'money' ? (d > 0 ? '+' : d < 0 ? '-' : '') + '₩' + Math.abs(d).toLocaleString('ko-KR') : (d > 0 ? '+' : '') + d;
          return '<div class="lv-cmp-row"><span class="lv-cmp-k">' + s.name + '</span>' +
            '<span class="lv-cmp-a">' + fmtStat(s.key, a) + '</span>' +
            '<span class="lv-cmp-arrow"><svg><use href="#i-arrow"/></svg></span>' +
            '<span class="lv-cmp-b">' + fmtStat(s.key, b) + '</span>' +
            '<b class="lv-cmp-d ' + (d > 0 ? 'up' : d < 0 ? 'down' : '') + '">' + dtxt + '</b></div>';
        }).join('') + '</div>' +
        '<p class="lv-cmp-note">' + esc(ep.compare) + '</p>';

      if (rec.compared) {
        html += '<div class="lv-clues"><span>해금된 단서</span>' + ep.clues.map((c, i) => '<p><b>단서 ' + (i + 1) + '</b>' + esc(c) + '</p>').join('') + '</div>';
      }
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function renderSurvival() {
    const box = $('#life-panel-survival');
    if (!box) return;
    if (!S) return renderSurvivalList();
    const ep = epOf(S.epId);
    const node = ep.nodes[S.node];
    let html = '<div class="lv-wrap lv-play">' +
      '<div class="lv-play-top">' +
      '<button class="wiz-back" type="button" data-ep-list><svg><use href="#i-arrow"/></svg> 편 목록</button>' +
      '<span class="lv-play-title">' + ep.emo + ' ' + esc(ep.title) + '</span>' +
      '<span class="lv-step">' + (S.ended ? 'END' : S.hist.length + ' / ?') + '</span>' +
      '</div>' + gaugesHTML(ep, S.stats);
    if (!S.ended) {
      const dipped = S.stats.mental < ep.start.mental || S.stats.mental <= 45;
      if (dipped) html += tempoRowHTML('survival', '숨이 급해지면 — 급할수록 딱 10초만 벌어두기');
    }
    if (S.ended) html += endingHTML(ep, node.end);
    else html += sceneHTML(ep, node, S.node);
    html += '</div>';
    box.innerHTML = html;
  }

  /* =========================================================
     오늘의 미션 · 한계 패스 · 크루 공동 주문
     ========================================================= */
  let qSize = null;
  let qPick = [];
  let qAdjReason = '';
  let coop = null;
  function sizeObj(id) { return D.quest.sizes.find((s) => s.id === id) || D.quest.sizes[1]; }
  function missionOf(id) { return D.quest.missions.find((m) => m.id === id); }

  function rollover() {
    const l = L();
    const q = l.quest;
    const t = today();
    if (!q.date) q.date = t;
    if (q.date !== t) {
      if (q.items.length) {
        const done = q.items.filter((i) => i.done).length;
        l.questLog.unshift({ date: q.date, size: q.size, total: q.items.length, done: done });
        if (l.questLog.length > 14) l.questLog.length = 14;
        q.items.filter((i) => !i.done).forEach((i) => { if (l.questPending.length < 5) l.questPending.push({ mid: i.mid, size: i.size, label: i.label, date: q.date }); });
      }
      q.date = t; q.items = []; q.size = 'normal';
      qAdjReason = '';
    }
    l.questPending = l.questPending.filter((p) => {
      if (!p.date) return false;
      const t0 = new Date(p.date + 'T00:00:00').getTime();
      return (Date.now() - t0) < 7 * 86400000;
    });
  }

  function questAccept() {
    const l = L();
    if (!qPick.length) return;
    const sz = sizeObj(qSize || l.quest.size || 'normal');
    l.quest.date = today();
    l.quest.size = sz.id;
    l.quest.items = qPick.slice(0, 3).map((mid) => {
      const m = missionOf(mid);
      return { id: uid(), mid: mid, size: sz.id, label: m.v[sz.id], done: false, coins: sz.coins };
    });
    qPick = [];
    persist();
    ga('quest_accept', { size: sz.id, count: l.quest.items.length });
    B.toast('오늘의 미션이 ' + l.quest.items.length + '개 생겼어. 하나씩 해보자.', 'flag');
    renderQuest();
  }

  function questDone(itemId) {
    const l = L();
    const it = l.quest.items.find((x) => x.id === itemId);
    if (!it || it.done) return;
    it.done = true;
    it.doneAt = new Date().toISOString();
    l.questDone = (l.questDone || 0) + 1;
    persist();
    B.grantCoins(it.coins || 3);
    B.confetti(12);
    B.toast('해냈어 · +' + (it.coins || 3) + '코인', 'check');
    renderQuest();
  }

  function questAdjust(action) {
    const l = L();
    const p = l.questPending[0];
    if (!p) return;
    const reason = qAdjReason || 'none';
    const order = ['light', 'normal', 'hard'];
    const szIdx = Math.max(0, order.indexOf(p.size));
    let msg = '';
    if (action === 'down') {
      const ns = order[Math.max(0, szIdx - 1)];
      const m = missionOf(p.mid) || D.quest.missions[0];
      l.questPending.shift();
      if (l.quest.items.length < 3) {
        l.quest.items.push({ id: uid(), mid: m.id, size: ns, label: m.v[ns], done: false, coins: sizeObj(ns).coins });
        msg = '한 단계 가볍게 바꿨어. ' + sizeObj(ns).label + ' · “' + m.v[ns] + '”';
      } else msg = '오늘 미션은 이미 가득 찼어. 이 미션은 내려놓아도 돼.';
    } else if (action === 'same') {
      const m = missionOf(p.mid) || D.quest.missions[0];
      l.questPending.shift();
      if (l.quest.items.length < 3) {
        l.quest.items.push({ id: uid(), mid: m.id, size: p.size, label: m.v[p.size] || p.label, done: false, coins: sizeObj(p.size).coins });
        msg = '같은 크기로 오늘 다시 한 번. 그대로 가도 돼.';
      } else msg = '오늘 미션은 이미 가득 찼어. 이 미션은 내려놓아도 돼.';
    } else if (action === 'swap') {
      const m = missionOf(p.mid);
      const pool = D.quest.missions.filter((x) => !m || x.id !== m.id);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const ns = order[Math.max(0, szIdx - 1)];
      l.questPending.shift();
      if (l.quest.items.length < 3) {
        l.quest.items.push({ id: uid(), mid: pick.id, size: ns, label: pick.v[ns], done: false, coins: sizeObj(ns).coins });
        msg = '다른 미션으로 바꿨어. ' + pick.emo + ' “' + pick.v[ns] + '”';
      } else msg = '오늘 미션은 이미 가득 찼어. 이 미션은 내려놓아도 돼.';
    } else {
      l.questPending.shift();
      msg = '오늘은 그냥 쉬어. 못 한 미션은 여기서 내려놓자.';
    }
    qAdjReason = '';
    persist();
    ga('quest_adjust', { reason: reason, action: action });
    B.toast(msg, 'leaf');
    renderQuest();
  }

  function setBattery(lv) {
    const l = L();
    const t = today();
    if (l.limit.date !== t) { l.limit.date = t; l.limit.level = 0; l.limit.pass = false; l.limit.line = ''; }
    l.limit.level = lv;
    persist();
    renderQuest();
  }

  function useLimitPass() {
    const l = L();
    const t = today();
    if (l.limit.date !== t) { l.limit.date = t; l.limit.level = 0; l.limit.line = ''; }
    if (l.limit.pass) return;
    if (!l.limit.level) { B.toast('먼저 지금 배터리를 한 칸 눌러봐.', 'heart'); return; }
    l.limit.pass = true;
    l.limit.passes = (l.limit.passes || 0) + 1;
    l.limit.line = D.quest.limitLines[(l.limit.passes - 1) % D.quest.limitLines.length];
    persist();
    ga('limit_pass_use', { level: String(l.limit.level) });
    B.confetti(14);
    B.toast('오늘은 여기까지 · 페이스메이커 배지 획득', 'heart');
    renderQuest();
  }

  /* ----- 크루 공동 주문 ----- */
  function coopStart(roleId) {
    coop = {
      role: roleId, turn: 1,
      stats: { mat: D.coop.start, time: D.coop.start, budget: D.coop.start },
      log: [], covers: 0, done: false, result: null
    };
    renderQuest();
  }
  function coopLowest() {
    let k = 'mat', v = 999;
    D.coop.goals.forEach((g) => { if (coop.stats[g.id] < v) { v = coop.stats[g.id]; k = g.id; } });
    return k;
  }
  function coopAct(kind) {
    if (!coop || coop.done) return;
    const c = D.coop;
    const role = c.roles.find((r) => r.id === coop.role);
    if (kind === 'all') {
      c.goals.forEach((g) => { coop.stats[g.id] = Math.min(100, coop.stats[g.id] + c.all); });
      coop.log.unshift({ who: '나 · ' + role.name, t: c.allAct, tag: 'all' });
    } else {
      coop.stats[kind] = Math.min(100, coop.stats[kind] + c.bonus);
      coop.log.unshift({ who: '나 · ' + role.name, t: role.acts[kind], tag: kind });
    }
    const wk = coopLowest();
    const cv = c.cover[wk];
    const line = cv.by === coop.role ? cv.alt : cv.line;
    coop.stats[wk] = Math.min(100, coop.stats[wk] + c.coverAmt);
    coop.covers++;
    coop.log.unshift({ who: '크루', t: line, tag: 'cover', k: wk });
    coop.turn++;
    if (coop.turn > c.turns) {
      coop.done = true;
      const ok = c.goals.every((g) => coop.stats[g.id] >= c.target);
      coop.result = ok ? 'clear' : 'almost';
      const l = L();
      l.coop.plays = (l.coop.plays || 0) + 1;
      l.coop.covers = (l.coop.covers || 0) + coop.covers;
      l.coop.lastRole = coop.role;
      if (ok) l.coop.clears = (l.coop.clears || 0) + 1;
      persist();
      const coins = ok ? 12 : 5;
      B.grantCoins(coins);
      if (ok) B.confetti(24);
      B.toast((ok ? '공동 주문 성공' : '아슬아슬하게 끝났어') + ' · +' + coins + '코인', 'check');
      ga('coop_complete', { role: coop.role, result: coop.result, turns: c.turns });
    }
    renderQuest();
  }

  function renderQuest() {
    const box = $('#life-panel-quest');
    if (!box) return;
    rollover();
    const l = L();
    const t = today();
    const q = l.quest;
    if (qSize == null) qSize = q.size || 'normal';
    if (q.date !== t) q.date = t;
    const sz = sizeObj(qSize);
    let html = '<div class="lv-wrap lv-quest">';

    /* --- 어제 못 한 미션: 1탭 복기 & 일정 조정 --- */
    if (l.questPending.length) {
      const p = l.questPending[0];
      html += '<div class="card lv-qcard lv-adjust">' +
        '<p class="eyebrow">CARRY OVER</p>' +
        '<h2 class="card-title serif">어제 남은 미션 하나</h2>' +
        '<p class="lv-lead">“' + esc(p.label) + '” <small>· ' + esc(sizeObj(p.size).label) + '</small></p>';
      if (!qAdjReason) {
        html += '<p class="lv-ask">오늘 안 된 이유 1개만 골라볼까? 그 이유로 오늘 크기를 바꿔보자.</p>' +
          '<div class="chips">' + D.quest.reasons.map((r) => '<button class="chip" type="button" data-qreason="' + r.id + '">' + esc(r.label) + '</button>').join('') + '</div>';
      } else {
        const rl = (D.quest.reasons.find((r) => r.id === qAdjReason) || {}).label || '';
        html += '<p class="lv-ask">이유: <b>' + esc(rl) + '</b> — 그럼 오늘은 어떻게 할까?</p>' +
          '<div class="lv-adjust-btns">' + D.quest.adjusts.map((a) => '<button class="lv-choice" type="button" data-qadjust="' + a.id + '"><span>' + esc(a.label) + '</span></button>').join('') + '</div>';
      }
      html += '</div>';
    }

    /* --- 오늘의 미션 --- */
    html += '<div class="card lv-qcard">' +
      '<div class="card-head"><div><p class="eyebrow">TODAY\'S PICK</p><h2 class="card-title serif">내가 고르는 오늘의 미션</h2></div>' +
      '<span class="counter">' + (q.items.length ? q.items.filter((i) => i.done).length + ' / ' + q.items.length + ' 완료' : '최대 3개') + '</span></div>';

    if (!q.items.length) {
      html += '<p class="game-desc">오늘 할 만큼만 골라봐. 하나도 안 골라도 돼. 크기는 네가 정해.</p>' +
        '<div class="lv-size-row"><div class="seg" id="qSizeSeg">' +
        D.quest.sizes.map((s) => '<button type="button" data-qsize="' + s.id + '" class="' + (s.id === sz.id ? 'is-on' : '') + '">' + esc(s.label) + '</button>').join('') +
        '</div><span class="lv-size-hint">' + esc(sz.label) + ' · ' + esc(sz.min) + ' · 완료 +' + sz.coins + '코인</span></div>' +
        '<div class="lv-missions">' + D.quest.missions.map((m) => {
          const on = qPick.includes(m.id);
          const dis = !on && qPick.length >= 3;
          return '<button class="lv-mission' + (on ? ' is-on' : '') + '" type="button" data-qm="' + m.id + '"' + (dis ? ' aria-disabled="true"' : '') + '>' +
            '<span class="lv-m-emo">' + m.emo + '</span><b>' + esc(m.name) + '</b><small>' + esc(m.v[sz.id]) + '</small>' +
            (on ? '<i class="lv-m-tick">✓</i>' : '') + '</button>';
        }).join('') + '</div>' +
        '<div class="lv-accept-row"><button class="btn btn-primary" type="button" data-qaccept' + (qPick.length ? '' : ' disabled') + '><svg><use href="#i-flag"/></svg> 오늘 이걸로 시작</button>' +
        '<span class="lv-pick-count">' + qPick.length + ' / 3 골랐어</span></div>';
    } else {
      html += '<div class="lv-quest-list">' + q.items.map((it) => {
        const m = missionOf(it.mid) || { emo: '⭐' };
        const s = sizeObj(it.size);
        return '<div class="lv-qi' + (it.done ? ' done' : '') + '">' +
          '<button class="goal-check" type="button" data-qdone="' + it.id + '" aria-label="완료 표시"><svg><use href="#i-check"/></svg></button>' +
          '<span class="lv-qi-emo" aria-hidden="true">' + m.emo + '</span>' +
          '<span class="lv-qi-txt"><b>' + esc(it.label) + '</b><small>' + esc(s.label) + ' · +' + (it.coins || 3) + '코인</small></span>' +
          (it.done ? '<span class="lv-qi-done">해냄</span>' : '') +
          '</div>';
      }).join('') + '</div>' +
        '<div class="lv-accept-row"><button class="text-btn" type="button" data-qreset>오늘 미션 다시 고르기 <svg><use href="#i-arrow"/></svg></button></div>';
    }
    if (l.questLog.length) {
      const h = l.questLog[0];
      html += '<p class="lv-qhist">' + esc(h.date.slice(5).replace('-', '/')) + ' · 미션 ' + h.total + '개 중 ' + h.done + '개 완료' + (l.questDone ? ' · 지금까지 ' + l.questDone + '개 해냄' : '') + '</p>';
    }
    html += '</div>';

    /* --- 오늘의 첫 도전 룰렛 --- */
    const ch = chToday();
    const chItem = ch.id ? D.challenges.find((x) => x.id === ch.id) : null;
    html += '<div class="card lv-qcard lv-dare">' +
      '<div class="card-head"><div><p class="eyebrow">FIRST TRY · ROULETTE</p><h2 class="card-title serif">오늘의 첫 도전 룰렛</h2></div>' +
      '<span class="counter">첫 도전 스탬프 ' + (l.challengeStamps || 0) + '</span></div>' +
      '<p class="game-desc">오늘 한 번도 안 해본 걸, 아주 작게 하나. 뽑아서 해봤으면 도장 찍어.</p>';
    if (!chItem) {
      html += '<button class="btn btn-primary lv-dare-btn" type="button" data-ch-draw><svg><use href="#i-spark"/></svg> 도전 뽑기</button>';
    } else if (!ch.done) {
      html += '<div class="lv-dare-card" data-ch-card="' + chItem.id + '"><span class="lv-dare-emo" aria-hidden="true">' + chItem.emo + '</span><p>' + esc(chItem.t) + '</p></div>' +
        '<div class="lv-accept-row"><button class="btn btn-primary" type="button" data-ch-done><svg><use href="#i-stamp"/></svg> 해봤어!</button>' +
        '<button class="text-btn" type="button" data-ch-draw>다시 뽑기 <svg><use href="#i-arrow"/></svg></button></div>';
    } else {
      html += '<div class="lv-dare-card is-done" data-ch-card="' + chItem.id + '"><span class="lv-dare-emo" aria-hidden="true">' + chItem.emo + '</span><p>' + esc(chItem.t) + '</p><em class="lv-dare-stamp">첫 도전 스탬프 ✓</em></div>' +
        '<div class="lv-accept-row"><button class="text-btn" type="button" data-ch-draw>하나 더 뽑기 <svg><use href="#i-arrow"/></svg></button></div>';
    }
    html += '</div>';

    /* --- 배터리 체크 & 오늘은 여기까지 패스 --- */
    const lim = l.limit.date === t ? l.limit : { date: t, level: 0, pass: false, line: '' };
    const battLabel = (D.quest.battery.find((b) => b.lv === lim.level) || {}).label || '';
    html += '<div class="card lv-qcard lv-limit">' +
      '<div class="card-head"><div><p class="eyebrow">BATTERY CHECK</p><h2 class="card-title serif">지금 배터리, 몇 칸이야?</h2></div>' +
      '<span class="tag-soft">정직하게</span></div>' +
      '<p class="game-desc">지금 남은 힘만큼만 눌러. 오늘은 거기까지가 정답이야.</p>' +
      '<div class="lv-batt-row">' +
      [1, 2, 3, 4, 5].map((lv) => '<button class="lv-batt' + (lim.level >= lv ? ' is-on' : '') + '" type="button" data-batt="' + lv + '" aria-label="배터리 ' + lv + '칸"><i></i></button>').join('') +
      '</div>' +
      '<p class="lv-batt-label">' + (lim.level ? '배터리 ' + lim.level + ' / 5 · ' + esc(battLabel) : '위 칸을 눌러봐') + '</p>' +
      tempoRowHTML('quest', '급할수록 딱 10초만 벌어두기');
    if (lim.pass) {
      html += '<div class="lv-normalize"><span class="lv-pace-badge"><svg><use href="#i-heart"/></svg> 오늘의 페이스메이커</span><p>' + esc(lim.line) + '</p></div>';
    } else {
      html += '<div class="lv-accept-row"><button class="btn btn-primary" type="button" data-limit-pass' + (lim.level ? '' : ' disabled') + '><svg><use href="#i-heart"/></svg> 오늘은 이게 내 한계야</button>' +
        '<span class="lv-pass-hint">코인은 그대로 · 페이스메이커 배지</span></div>';
    }
    html += '</div>';

    /* --- 크루 공동 주문 --- */
    const c = D.coop;
    html += '<div class="card lv-qcard lv-coop"><div class="card-head"><div><p class="eyebrow">CREW ORDER · TOGETHER</p><h2 class="card-title serif">크루 공동 주문</h2></div>' +
      '<span class="counter">' + (l.coop.clears ? '성공 ' + l.coop.clears + '번' : '5턴') + '</span></div>';
    if (!coop) {
      html += '<p class="game-desc">' + esc(c.intro) + '</p><div class="lv-roles">' +
        c.roles.map((r) => '<button class="lv-role" type="button" data-coop-role="' + r.id + '"><span class="emo">' + r.emo + '</span><b>' + esc(r.name) + '</b><small>' + esc(r.job) + '</small></button>').join('') +
        '</div>';
    } else if (!coop.done) {
      const role = c.roles.find((r) => r.id === coop.role);
      const wk = coopLowest();
      const sit = (coop.stats[wk] < c.target ? c.low[wk] : c.fine);
      html += '<div class="lv-coop-top"><span class="lv-coop-role">나 · ' + role.emo + ' ' + esc(role.name) + ' <small>' + esc(role.job) + '</small></span>' +
        '<span class="lv-coop-turn">턴 ' + coop.turn + ' / ' + c.turns + '</span></div>' +
        '<div class="lv-coop-bars">' + c.goals.map((g) => {
          const v = coop.stats[g.id];
          const ok = v >= c.target;
          return '<div class="lv-cg' + (ok ? ' ok' : '') + '"><div class="lv-g-top"><span>' + g.emo + ' ' + g.name + '</span><b>' + v + '</b></div>' +
            '<div class="lv-g-bar"><i style="width:' + v + '%"></i><u style="left:' + c.target + '%"></u></div></div>';
        }).join('') + '</div>' +
        '<p class="lv-coop-sit">' + esc(sit) + '</p>' +
        '<div class="lv-coop-acts">' +
        c.goals.map((g) => '<button class="lv-choice" type="button" data-coop-act="' + g.id + '"><span class="lv-idx">' + g.emo + '</span><span>' + esc(role.acts[g.id]) + '</span></button>').join('') +
        '<button class="lv-choice is-all" type="button" data-coop-act="all"><span class="lv-idx">✦</span><span>' + esc(c.allAct) + '</span></button>' +
        '</div>' +
        '<div class="lv-coop-log">' + coop.log.slice(0, 4).map((x) => '<p class="' + (x.tag === 'cover' ? 'is-cover' : '') + '"><b>' + esc(x.who) + '</b> ' + esc(x.t) + '</p>').join('') + '</div>';
    } else {
      const ok = coop.result === 'clear';
      const role = c.roles.find((r) => r.id === coop.role);
      html += '<div class="lv-coop-result' + (ok ? ' is-clear' : '') + '">' +
        '<p class="eyebrow">' + (ok ? 'ORDER COMPLETE' : 'ALMOST THERE') + '</p>' +
        '<h3 class="serif">' + (ok ? '12명 몫, 시간 안에 나왔다' : '절반은 나왔다 — 다음엔 된다') + '</h3>' +
        '<p>' + esc(ok ? c.clearLine : c.almostLine) + '</p>' +
        '<div class="lv-coop-bars">' + c.goals.map((g) => {
          const v = coop.stats[g.id];
          return '<div class="lv-cg' + (v >= c.target ? ' ok' : '') + '"><div class="lv-g-top"><span>' + g.emo + ' ' + g.name + '</span><b>' + v + '</b></div>' +
            '<div class="lv-g-bar"><i style="width:' + v + '%"></i><u style="left:' + c.target + '%"></u></div></div>';
        }).join('') + '</div>' +
        '<p class="lv-coop-cover">내 자리: ' + role.emo + ' ' + esc(role.name) + ' (' + esc(role.job) + ') · 크루가 서로 메운 횟수 <b>' + coop.covers + '</b>번</p>' +
        '<div class="lv-coop-log">' + coop.log.slice().reverse().filter((x) => x.tag === 'cover').map((x) => '<p class="is-cover"><b>' + esc(x.who) + '</b> ' + esc(x.t) + '</p>').join('') + '</div>' +
        '<div class="lv-accept-row"><button class="btn btn-primary" type="button" data-coop-again><svg><use href="#i-flag"/></svg> 다른 자리로 한 번 더</button></div>' +
        '</div>';
    }
    html += '</div>';

    /* --- 내 플레이 메모 (요즘 내 선택 패턴) --- */
    html += memoHTML();
    html += '</div>';
    box.innerHTML = html;
  }

  /* ---------- 오늘의 첫 도전 룰렛 ---------- */
  function chToday() {
    const l = L();
    const t = today();
    if (!l.challenge || l.challenge.date !== t) l.challenge = { date: t, id: null, done: false };
    return l.challenge;
  }
  function chDraw() {
    const l = L();
    const c = chToday();
    const fresh = D.challenges.filter((x) => !l.challengeSeen.includes(x.id));
    const pool = fresh.length ? fresh : D.challenges.filter((x) => x.id !== c.id);
    const pickOne = pool[Math.floor(Math.random() * pool.length)];
    c.id = pickOne.id; c.done = false;
    persist();
    ga('challenge_draw', { challenge: pickOne.id });
    renderQuest();
  }
  function chDone() {
    const l = L();
    const c = chToday();
    if (!c.id || c.done) return;
    c.done = true;
    l.challengeStamps = (l.challengeStamps || 0) + 1;
    if (!l.challengeSeen.includes(c.id)) l.challengeSeen.push(c.id);
    persist();
    B.grantCoins(5);
    B.confetti(14);
    ga('challenge_done', { challenge: c.id, total: String(Math.min(l.challengeStamps, 50)) });
    B.toast('첫 도전 스탬프 · +5코인', 'spark');
    renderQuest();
  }

  function memoHTML() {
    const l = L();
    const pat = D.selfCheck.map((c) => ({ label: c.label, n: l.pattern[c.id] || 0 })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
    const surv = Object.keys(l.survival).map((k) => l.survival[k] || {});
    const ends = surv.reduce((s, r) => s + ((r.ends && r.ends.length) || 0), 0);
    const rewinds = surv.reduce((s, r) => s + (r.rewinds || 0), 0);
    const compares = surv.filter((r) => r && r.compared).length;
    const stamps = l.challengeStamps || 0;
    const passes = (l.limit && l.limit.passes) || 0;
    const questDone = l.questDone || 0;
    const tempoN = l.tempoCount || 0;
    const cells = [
      ['첫 도전', stamps], ['한계 패스', passes], ['결말 본 것', ends], ['되감기', rewinds],
      ['결말 비교', compares], ['템포 브레이크', tempoN], ['해낸 미션', questDone]
    ];
    const any = pat.length > 0 || cells.some((c) => c[1] > 0);
    let line;
    if (pat.length && stamps) line = '요즘 나는 ‘' + esc(pat[0].label) + '’를 제일 많이 눌렀고, 첫 도전 ' + stamps + '번 찍었어.';
    else if (pat.length) line = '요즘 나는 ‘' + esc(pat[0].label) + '’를 제일 많이 눌렀어.';
    else if (stamps) line = '첫 도전 스탬프 ' + stamps + '개를 모았어.';
    else line = '한 판만 눌러보면, 여기에 요즘 네 선택이 쌓여.';
    let html = '<div class="card lv-qcard lv-memo"><div class="card-head"><div><p class="eyebrow">MY PLAY NOTES</p><h2 class="card-title serif">내 플레이 메모</h2></div>' +
      '<span class="tag-soft">이 기기에만</span></div>' +
      '<p class="lv-memo-line">' + line + '</p>';
    if (pat.length) html += '<div class="lv-memo-pats">' + pat.slice(0, 3).map((x) => '<em>' + esc(x.label) + ' <b>' + x.n + '</b></em>').join('') + '</div>';
    html += '<div class="lv-memo-grid">' + cells.map((c) => '<div><span>' + c[0] + '</span><b>' + c[1] + '</b></div>').join('') + '</div>' +
      (any ? '' : '<p class="lv-memo-hint">현실 서바이벌 · 첫 도전 · 배터리 체크를 한 번씩만 눌러 봐.</p>') +
      '</div>';
    return html;
  }

  /* =========================================================
     SOS 교환소
     ========================================================= */
  let sosSel = { sit: '', urg: '', to: '' };
  let sosOut = '';
  let sosCopied = false;

  async function copyText(t) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(t); return true; } } catch (e) { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  function sosBuild() {
    const b = D.sos.build;
    if (!sosSel.sit || !sosSel.urg || !sosSel.to) return;
    sosOut = b.openers[sosSel.to][sosSel.sit] + ' ' + b.tails[sosSel.to][sosSel.urg];
    sosCopied = false;
    const l = L();
    l.sos.builds = (l.sos.builds || 0) + 1;
    persist();
    ga('sos_build', { situation: sosSel.sit, urgency: sosSel.urg, to: sosSel.to });
    renderSos();
  }

  function renderSos() {
    const box = $('#life-panel-sos');
    if (!box) return;
    const l = L();
    const b = D.sos.build;
    let html = '<div class="lv-wrap lv-sos">';

    /* --- SOS 한 줄 카드 보내기 --- */
    html += '<div class="card lv-sos-card"><div class="card-head"><div><p class="eyebrow">SOS · ONE LINE</p><h2 class="card-title serif">SOS 한 줄 카드 보내기</h2></div><span class="tag-soft">아무에게도 자동으로 안 보내</span></div>' +
      '<p class="game-desc">막혔을 때 그냥 “도와줘”가 어려우니까, 상황·급한 정도·보낼 사람만 눌러서 한 문장으로 만들어봐.</p>' +
      '<div class="lv-sos-group"><span class="lv-sos-label">1 · 지금 어떤 상황이야?</span><div class="chips">' +
      b.situations.map((s) => '<button class="chip' + (sosSel.sit === s.id ? ' is-on' : '') + '" type="button" data-sos-sit="' + s.id + '">' + esc(s.label) + '</button>').join('') + '</div></div>' +
      '<div class="lv-sos-group"><span class="lv-sos-label">2 · 얼마나 급해?</span><div class="chips">' +
      b.urgencies.map((s) => '<button class="chip' + (sosSel.urg === s.id ? ' is-on' : '') + '" type="button" data-sos-urg="' + s.id + '">' + esc(s.label) + '</button>').join('') + '</div></div>' +
      '<div class="lv-sos-group"><span class="lv-sos-label">3 · 누구에게?</span><div class="chips">' +
      b.targets.map((s) => '<button class="chip' + (sosSel.to === s.id ? ' is-on' : '') + '" type="button" data-sos-to="' + s.id + '">' + esc(s.label) + '</button>').join('') + '</div></div>' +
      '<div class="lv-accept-row"><button class="btn btn-primary" type="button" data-sos-build' + (sosSel.sit && sosSel.urg && sosSel.to ? '' : ' disabled') + '><svg><use href="#i-send"/></svg> 한 줄 만들기</button></div>';

    if (sosOut) {
      html += '<div class="lv-sos-result"><p class="eyebrow">YOUR LINE</p><p class="lv-sos-line" id="sosLine">' + esc(sosOut) + '</p>' +
        '<div class="lv-sos-result-foot"><button class="btn btn-primary" type="button" data-sos-copy>' + (sosCopied ? '복사됨 ✓' : '복사하기') + '</button>' +
        '<button class="text-btn" type="button" data-sos-reset>다시 고르기 <svg><use href="#i-arrow"/></svg></button></div>';
      if (sosSel.to === 'line') {
        html += '<div class="lv-sos-links"><a class="safety-link" href="tel:1388" data-sos-tel="1388"><b>1388</b><span>청소년전화<br>24시간 전화·문자</span><svg><use href="#i-arrow"/></svg></a>' +
          '<a class="safety-link" href="tel:109" data-sos-tel="109"><b>109</b><span>마음건강 상담<br>전화로 이야기하기</span><svg><use href="#i-arrow"/></svg></a></div>';
      }
      html += '<p class="lv-sos-note">이 문장은 이 기기에서만 만들어져. 복사해서 네가 직접 보내면 돼.</p></div>';
    }
    html += '</div>';

    /* --- 크루 고민에 한 줄 건네기 --- */
    html += '<div class="card lv-sos-card"><div class="card-head"><div><p class="eyebrow">CREW REPLIES</p><h2 class="card-title serif">크루 고민에 한 줄 건네기</h2></div><span class="counter">' + Object.keys(l.sos.peers).length + ' / ' + D.sos.peers.length + '</span></div>' +
      '<p class="game-desc">크루가 고민을 꺼냈어. 어떤 말을 건네볼래? 정답은 없고, 반응이 바로 돌아와.</p>';
    D.sos.peers.forEach((p) => {
      const chosen = l.sos.peers[p.id] || '';
      html += '<div class="lv-peer" data-peer="' + p.id + '">' +
        '<div class="lv-peer-quote"><span class="lv-peer-emo" aria-hidden="true">' + p.emo + '</span><div><b>' + esc(p.name) + '</b><p>“' + esc(p.quote) + '”</p></div></div>' +
        '<div class="lv-peer-styles">' + D.sos.styles.map((st) => '<button class="lv-pstyle' + (chosen === st.id ? ' is-on' : '') + '" type="button" data-pstyle="' + p.id + '|' + st.id + '" title="' + esc(st.hint) + '">' + esc(st.label) + '</button>').join('') + '</div>';
      if (chosen && p.res[chosen]) {
        const r = p.res[chosen];
        html += '<div class="lv-peer-res"><span class="lv-peer-say"><b>내가 건넨 한 줄</b>' + esc(r.say) + '</span>' +
          '<span class="lv-peer-react"><b>' + esc(p.name) + '</b>' + esc(r.react) + '</span></div>';
      }
      html += '</div>';
    });
    html += '</div>';

    /* --- 아무도 안 보는 순간 --- */
    const doneN = Object.keys(l.sos.dilemmas).length;
    html += '<div class="card lv-sos-card"><div class="card-head"><div><p class="eyebrow">NOBODY IS WATCHING</p><h2 class="card-title serif">아무도 안 보는 순간</h2></div><span class="counter">' + doneN + ' / ' + D.sos.dilemmas.length + '</span></div>' +
      '<p class="game-desc">아무도 안 볼 때, 한 번 더 멀리서 본 거야. 정답은 없어.</p>';
    D.sos.dilemmas.forEach((d) => {
      const chosen = l.sos.dilemmas[d.id] || '';
      html += '<div class="lv-dilemma" data-dilemma="' + d.id + '">' +
        '<div class="lv-dilemma-head"><span class="lv-d-emo" aria-hidden="true">' + d.emo + '</span><b>' + esc(d.title) + '</b></div>' +
        '<p class="lv-d-scene">' + esc(d.scene) + '</p>' +
        '<div class="lv-d-choices">' + d.choices.map((c) => '<button class="lv-dchoice' + (chosen === c.id ? ' is-on' : '') + '" type="button" data-dchoice="' + d.id + '|' + c.id + '">' + esc(c.label) + '</button>').join('') + '</div>';
      if (chosen) {
        const c = d.choices.find((x) => x.id === chosen);
        if (c) {
          html += '<div class="lv-ripple"><p class="lv-ripple-tag">고른 뒤, 세 갈래로 번지는 것</p>' +
            '<div class="lv-rip-row" data-r="me"><b>나에게</b><p>' + esc(c.ripple.me) + '</p></div>' +
            '<div class="lv-rip-row" data-r="them"><b>상대에게</b><p>' + esc(c.ripple.them) + '</p></div>' +
            '<div class="lv-rip-row" data-r="town"><b>우리 동네·크루에</b><p>' + esc(c.ripple.town) + '</p></div>' +
            '<p class="lv-ripple-note">다른 선택도 눌러서 나란히 봐도 좋아.</p></div>';
        }
      }
      html += '</div>';
    });
    html += '</div></div>';

    box.innerHTML = html;
  }

  /* =========================================================
     화면 전환 · 이벤트 위임
     ========================================================= */
  let curTab = 'survival';

  function showTab(t) {
    if (!['survival', 'quest', 'sos'].includes(t)) t = 'survival';
    if (tempo) closeTempo(true);
    curTab = t;
    $$('#lifeTabs [data-ltab]').forEach((b) => b.classList.toggle('is-on', b.dataset.ltab === t));
    ['survival', 'quest', 'sos'].forEach((k) => { const p = $('#life-panel-' + k); if (p) p.hidden = k !== t; });
    if (t === 'survival') renderSurvival();
    else if (t === 'quest') renderQuest();
    else renderSos();
    window.__azitLifeTab = null;
  }
  function render() { showTab(curTab); }

  function bindPanels() {
    const sp = $('#life-panel-survival');
    if (sp) sp.addEventListener('click', (e) => {
      const t = e.target.closest('[data-ep],[data-choice],[data-check],[data-check-skip],[data-pov],[data-rewind-open],[data-rewind],[data-retry],[data-ep-list],[data-tempo]');
      if (!t) return;
      if (t.dataset.tempo) { startTempo(t.dataset.tempo); return; }
      if (t.dataset.ep) { startEp(t.dataset.ep); return; }
      if (t.dataset.choice) { pickChoice(t.dataset.choice); return; }
      if (t.dataset.check) { pickCheck(t.dataset.check); return; }
      if (t.hasAttribute('data-check-skip')) { if (S && S.pending) gotoNode(S.pending.to); return; }
      if (t.dataset.pov) { togglePov(t.dataset.pov); return; }
      if (t.hasAttribute('data-rewind-open')) { if (S) { S.rewindOpen = !S.rewindOpen; renderSurvival(); } return; }
      if (t.hasAttribute('data-rewind')) { rewindTo(Number(t.dataset.rewind)); return; }
      if (t.hasAttribute('data-retry')) { if (S) startEp(S.epId); return; }
      if (t.hasAttribute('data-ep-list')) { S = null; renderSurvival(); return; }
    });

    const qp = $('#life-panel-quest');
    if (qp) qp.addEventListener('click', (e) => {
      const t = e.target.closest('[data-qsize],[data-qm],[data-qaccept],[data-qdone],[data-qreset],[data-qreason],[data-qadjust],[data-batt],[data-limit-pass],[data-coop-role],[data-coop-act],[data-coop-again],[data-ch-draw],[data-ch-done],[data-tempo]');
      if (!t) return;
      if (t.dataset.qsize) { qSize = t.dataset.qsize; renderQuest(); return; }
      if (t.dataset.qm) {
        const mid = t.dataset.qm;
        if (qPick.includes(mid)) qPick = qPick.filter((x) => x !== mid);
        else if (qPick.length < 3) qPick.push(mid);
        else { B.toast('오늘은 세 개까지. 다 해낸 것만으로 충분해.', 'flag'); return; }
        renderQuest(); return;
      }
      if (t.hasAttribute('data-qaccept')) { questAccept(); return; }
      if (t.dataset.qdone) { questDone(t.dataset.qdone); return; }
      if (t.hasAttribute('data-qreset')) { const l = L(); l.quest.items = []; qPick = []; persist(); renderQuest(); return; }
      if (t.dataset.qreason) { qAdjReason = t.dataset.qreason; renderQuest(); return; }
      if (t.dataset.qadjust) { questAdjust(t.dataset.qadjust); return; }
      if (t.dataset.batt) { setBattery(Number(t.dataset.batt)); return; }
      if (t.hasAttribute('data-limit-pass')) { useLimitPass(); return; }
      if (t.dataset.coopRole) { coopStart(t.dataset.coopRole); return; }
      if (t.dataset.coopAct) { coopAct(t.dataset.coopAct); return; }
      if (t.hasAttribute('data-coop-again')) { coop = null; renderQuest(); return; }
      if (t.hasAttribute('data-ch-draw')) { chDraw(); return; }
      if (t.hasAttribute('data-ch-done')) { chDone(); return; }
      if (t.dataset.tempo) { startTempo(t.dataset.tempo); return; }
    });

    const tp = $('#life-panel-sos');
    if (tp) tp.addEventListener('click', (e) => {
      const t = e.target.closest('[data-sos-sit],[data-sos-urg],[data-sos-to],[data-sos-build],[data-sos-copy],[data-sos-reset],[data-pstyle],[data-dchoice]');
      if (!t) return;
      if (t.dataset.sosSit) { sosSel.sit = t.dataset.sosSit; renderSos(); return; }
      if (t.dataset.sosUrg) { sosSel.urg = t.dataset.sosUrg; renderSos(); return; }
      if (t.dataset.sosTo) { sosSel.to = t.dataset.sosTo; renderSos(); return; }
      if (t.hasAttribute('data-sos-build')) { sosBuild(); return; }
      if (t.hasAttribute('data-sos-copy')) {
        if (!sosOut) return;
        copyText(sosOut).then((ok) => {
          sosCopied = !!ok;
          B.toast(ok ? '복사했어. 붙여넣어서 보내면 돼.' : '복사가 안 됐어. 문장을 길게 눌러 직접 복사해줘.', 'send');
          renderSos();
        });
        return;
      }
      if (t.hasAttribute('data-sos-reset')) { sosOut = ''; sosCopied = false; renderSos(); return; }
      if (t.dataset.pstyle) {
        const parts = t.dataset.pstyle.split('|');
        const l = L();
        l.sos.peers[parts[0]] = parts[1];
        persist();
        ga('sos_peer_help', { peer: parts[0], style: parts[1] });
        renderSos(); return;
      }
      if (t.dataset.dchoice) {
        const parts = t.dataset.dchoice.split('|');
        const l = L();
        l.sos.dilemmas[parts[0]] = parts[1];
        persist();
        ga('dilemma_select', { dilemma: parts[0], choice: parts[1] });
        renderSos(); return;
      }
    });
  }

  function bindTabs() {
    $$('#lifeTabs [data-ltab]').forEach((b) => {
      b.addEventListener('click', () => showTab(b.dataset.ltab));
    });
    $$('[data-life-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        const t = b.dataset.lifeTab;
        B.showView('life');
        showTab(t);
        ga('hook_click', { target: t, where: 'life_entry' });
      });
    });
  }

  /* ---------- init ---------- */
  const pending = window.__azitLifeTab;
  bindPanels();
  bindTabs();
  const tempoCloseBtn = $('#tempoClose');
  if (tempoCloseBtn) tempoCloseBtn.addEventListener('click', () => closeTempo());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tempo) closeTempo(); });
  if (pending) showTab(pending);
  else if ($('#view-life') && !$('#view-life').hidden) showTab(curTab);

  window.AZITLife = { render: render, showTab: showTab };
})();
