(function () {
  "use strict";

  const FIELDS = [
    { id: "game-direction", en: "Game direction", ko: "게임연출" },
    { id: "game-design", en: "Game design", ko: "게임디자인" },
    { id: "frontend-ux", en: "Frontend UI/UX", ko: "프론트엔드 UI/UX" },
    { id: "game-ux", en: "Game UI/UX", ko: "게임 UI/UX" },
    { id: "backend", en: "Backend", ko: "백엔드" },
    { id: "misc", en: "Misc", ko: "자유주제" }
  ];
  const fieldMeta = (id) => FIELDS.find((f) => f.id === id) || { id, en: id, ko: id };

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const viz = window.WTFViz;

  /* 진행 기록: localStorage 한 키에 모은다. */
  const KEY = "wtfw:v1";
  const store = (() => {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
    s.cards = Object.assign({ known: [], again: [], field: "all", dir: "term", onlyNew: true }, s.cards);
    s.quiz = Object.assign({ field: "all", kind: "mix", played: 0, answered: 0, correct: 0, best: 0, miss: {} }, s.quiz);
    return s;
  })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 저장 불가(사파리 개인 모드 등)면 세션 안에서만 기억한다 */ } }

  let TERMS = [], BYID = {}, ALIASES = [];
  const state = { field: "all", sort: "field", q: "", listY: 0, view: "" };

  /* 설명 안의 다른 용어 이름을 그 카드로 잇는다 */
  const isLatin = (c) => /[A-Za-z0-9]/.test(c || "");
  const isHangul = (c) => /[가-힣]/.test(c || "");
  function boundary(text, i, len) {
    const prev = text[i - 1], next = text[i + len], first = text[i], last = text[i + len - 1];
    if (isLatin(prev) && isLatin(first)) return false;
    if (isHangul(prev) && isHangul(first)) return false;
    if (isLatin(last) && isLatin(next)) return false;
    return true;
  }
  function linkify(text, selfId) {
    let html = "", i = 0;
    while (i < text.length) {
      let hit = null;
      for (const a of ALIASES) {
        if (a.id === selfId || i + a.len > text.length) continue;
        const slice = text.slice(i, i + a.len);
        if ((a.fold ? slice.toLowerCase() === a.fold : slice === a.name) && boundary(text, i, a.len)) { hit = a; break; }
      }
      if (hit) { html += '<a class="xref" href="#' + hit.id + '">' + esc(text.slice(i, i + hit.len)) + "</a>"; i += hit.len; }
      else { html += esc(text[i]); i += 1; }
    }
    return html;
  }
  function buildAliases() {
    ALIASES = [];
    TERMS.forEach((t) => [t.term, t.ko].forEach((name) => {
      if (name) ALIASES.push({ name, id: t.id, len: name.length, fold: /[A-Za-z]/.test(name) ? name.toLowerCase() : null });
    }));
    ALIASES.sort((a, b) => b.len - a.len);
  }

  /* ---------- 목록 ---------- */
  const listEl = $("#list"), qEl = $("#q");

  function haystack(t) {
    const f = fieldMeta(t.field);
    return [t.term, t.ko, t.summary, t.without, t.with, t.prompt, t.source, f.ko, f.en].join("\n").toLowerCase();
  }
  function filtered() {
    const q = state.q.trim().toLowerCase();
    return TERMS.filter((t) => (state.field === "all" || t.field === state.field) && (!q || t._hay.includes(q)));
  }
  function cardHtml(t) {
    const f = fieldMeta(t.field);
    return '<a class="entry" href="#' + t.id + '">' +
      '<div class="e-text"><h3 class="e-term">' + esc(t.term) + "</h3>" +
      (t.ko ? '<p class="e-ko">' + esc(t.ko) + "</p>" : "") +
      '<p class="e-sum">' + esc(t.summary) + "</p>" +
      '<p class="e-meta">' + esc(f.ko) + ", " + esc(t.added) + " 추가</p></div>" +
      '<div class="e-viz" data-viz="' + t.id + '"></div></a>';
  }
  function mountVizIn(root, captions) {
    root.querySelectorAll("[data-viz]").forEach((el) => {
      const t = BYID[el.dataset.viz];
      if (t) viz.mount(el, t.anim, { captions });
    });
  }
  function renderList() {
    viz.unmountAll(listEl);
    const rows = filtered();
    if (!rows.length) { listEl.innerHTML = '<p class="empty">검색 결과가 없습니다. 검색어를 줄이거나 분야를 ‘전체’로 바꿔 보세요.</p>'; return; }
    if (state.sort === "new") {
      const sorted = rows.slice().sort((a, b) => (a.added !== b.added ? (a.added < b.added ? 1 : -1) : b._n - a._n));
      listEl.innerHTML = '<div class="entries list-flat">' + sorted.map(cardHtml).join("") + "</div>";
    } else {
      listEl.innerHTML = FIELDS.map((f) => {
        const items = rows.filter((t) => t.field === f.id);
        if (!items.length) return "";
        return '<div class="group-h"><h2>' + esc(f.ko) + '</h2><span class="n">' + items.length + "개</span></div>" +
          '<div class="entries">' + items.map(cardHtml).join("") + "</div>";
      }).join("");
    }
    mountVizIn(listEl, true);
  }
  function fieldChips(el, current, attr) {
    const counts = { all: TERMS.length };
    FIELDS.forEach((f) => { counts[f.id] = TERMS.filter((t) => t.field === f.id).length; });
    el.innerHTML = [{ id: "all", ko: "전체" }].concat(FIELDS).map((f) =>
      '<button type="button" class="chip" ' + attr + '="' + f.id + '" aria-pressed="' + (f.id === current) + '">' + esc(f.ko) + '<span class="n">' + counts[f.id] + "</span></button>").join("");
  }
  function syncListControls() {
    document.querySelectorAll("[data-lf]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lf === state.field)));
    document.querySelectorAll("[data-sort]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sort === state.sort)));
  }

  /* 첫 화면: 가장 최근에 추가한 용어를 크게 돌린다 */
  function renderFeature(t) {
    const el = $("#feature");
    if (!t) { el.hidden = true; return; }
    el.innerHTML = '<div class="feature-text"><p class="feature-k">최근 추가된 용어</p>' +
      '<h2><a href="#' + t.id + '">' + esc(t.term) + "</a></h2>" + (t.ko ? '<p class="feature-ko">' + esc(t.ko) + "</p>" : "") +
      '<p class="feature-sum">' + esc(t.summary) + '</p><p class="feature-cta"><a class="btn primary" href="#' + t.id + '">자세히 보기</a><a class="btn" href="#/cards">플래시카드</a><a class="btn" href="#/quiz">퀴즈</a></p></div>' +
      '<div class="feature-viz" data-viz="' + t.id + '"></div>';
    mountVizIn(el, true);
  }

  /* ---------- 상세 ---------- */
  const termEl = $("#view-term");
  function renderTerm(id) {
    const t = BYID[id], f = fieldMeta(t.field);
    const order = TERMS.slice().sort((a, b) => FIELDS.findIndex((x) => x.id === a.field) - FIELDS.findIndex((x) => x.id === b.field) || a._n - b._n);
    const k = order.indexOf(t), prev = order[(k - 1 + order.length) % order.length], next = order[(k + 1) % order.length];
    const rel = (t.related || []).map((r) => BYID[r]).filter(Boolean);
    termEl.innerHTML =
      '<div class="term-band"><div class="term-band-in">' +
      '<a class="back" href="#/">← 용어집</a>' +
      '<p class="term-kicker">' + esc(f.ko) + "</p>" +
      "<h1>" + esc(t.term) + "</h1>" +
      (t.ko ? '<p class="term-ko">' + esc(t.ko) + "</p>" : "") +
      '<p class="term-sum">' + linkify(t.summary, t.id) + "</p>" +
      '<div class="term-viz"><div data-viz="' + t.id + '"></div></div></div></div>' +
      '<article class="term">' +
      '<div class="compare"><div class="without"><h2>없을 때</h2><p>' + linkify(t.without, t.id) + '</p></div><div class="with"><h2>있을 때</h2><p>' + linkify(t.with, t.id) + "</p></div></div>" +
      '<section class="prompt"><div class="prompt-top"><h2 class="block-h">예시 프롬프트</h2><button type="button" class="copy" data-copy="' + t.id + '">복사</button></div>' +
      '<p class="prompt-text">' + esc(t.prompt) + "</p></section>" +
      (rel.length ? '<section class="related"><h2 class="block-h">관련 용어</h2><div class="chips">' + rel.map((r) => '<a class="chip" href="#' + r.id + '">' + esc(r.term) + "</a>").join("") + "</div></section>" : "") +
      '<p class="meta">출처 ' + esc(t.source) + " · " + esc(t.added) + " 추가</p>" +
      '<nav class="pager" aria-label="이전·다음 용어"><a href="#' + prev.id + '"><small>← 이전</small><span>' + esc(prev.term) + '</span></a><a class="next" href="#' + next.id + '"><small>다음 →</small><span>' + esc(next.term) + "</span></a></nav>" +
      "</article>";
    mountVizIn(termEl, true);
    document.title = t.term + " · WTF Words";
  }

  /* ---------- 플래시카드 ---------- */
  const cardsEl = $("#view-cards");
  const fc = { deck: [], i: 0, flipped: false };
  function cardsPool() {
    const c = store.cards;
    return TERMS.filter((t) => (c.field === "all" || t.field === c.field) && (!c.onlyNew || !c.known.includes(t.id))).map((t) => t.id);
  }
  function cardsStart() { fc.deck = shuffle(cardsPool()); fc.i = 0; fc.flipped = false; renderCards(); }
  function mask(text, t) {
    let out = text;
    const names = [t.term, t.ko].concat(t.term.split(/[^A-Za-z]+/).filter((w) => w.length >= 3 && !/^(vs|the|and|time)$/i.test(w)));
    names.filter(Boolean).sort((a, b) => b.length - a.length).forEach((n) => {
      out = out.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "\u0000");
    });
    return esc(out).replace(/\u0000/g, '<span class="blank" aria-label="빈칸"></span>');
  }
  function renderCards() {
    const c = store.cards;
    viz.unmountAll(cardsEl);
    const total = fc.deck.length, cur = fc.deck[fc.i], t = BYID[cur];
    const knownN = c.known.length;
    let stage;
    if (!total) {
      stage = '<div class="done"><h2>남은 카드가 없습니다</h2><p>이 분야의 카드를 모두 ‘알아요’로 표시했습니다. ‘모르는 것만’을 끄거나 기록을 지우면 다시 표시됩니다.</p></div>';
    } else if (fc.i >= total) {
      stage = '<div class="done"><h2>한 회차 완료</h2><p>지금까지 ‘알아요’ ' + knownN + "개 / 전체 " + TERMS.length + '개</p><div class="cta"><button type="button" class="btn primary" data-act="restart">다시 섞어서 시작</button><a class="btn" href="#/quiz">퀴즈로 확인하기</a></div></div>';
    } else {
      const f = fieldMeta(t.field);
      const termSide = '<p class="k">' + esc(f.ko) + '</p><p class="big">' + esc(t.term) + (t.ko ? "<small>" + esc(t.ko) + "</small>" : "") + "</p>";
      const defSide = '<p class="k">' + esc(f.ko) + ' · 뜻</p><p class="def">' + mask(t.summary, t) + "</p>";
      const front = c.dir === "term" ? termSide + '<p class="hint">눌러서 뒤집기 · Space</p>' : defSide + '<p class="hint">해당하는 용어는? 눌러서 뒤집기 · Space</p>';
      const backHead = c.dir === "term"
        ? '<p class="k">' + esc(t.term) + (t.ko ? " · " + esc(t.ko) : "") + '</p><p class="def">' + esc(t.summary) + "</p>"
        : '<p class="k">' + esc(f.ko) + '</p><p class="big back-term">' + esc(t.term) + (t.ko ? "<small>" + esc(t.ko) + "</small>" : "") + "</p>";
      stage =
        '<div class="flash"><div class="flash-card' + (fc.flipped ? " is-flipped" : "") + '" data-act="flip" role="button" tabindex="0" aria-label="카드 뒤집기">' +
        '<div class="face face-front"><div class="face-pad">' + front + "</div></div>" +
        '<div class="face face-back"><div class="face-pad">' + backHead + '<p class="more"><a href="#' + t.id + '">자세히 보기 →</a></p></div><div data-viz="' + t.id + '"></div></div>' +
        "</div></div>" +
        '<div class="actions"><button type="button" class="btn" data-act="again">← 다시</button><button type="button" class="btn" data-act="flip">뒤집기</button><button type="button" class="btn known" data-act="known">알아요 →</button></div>';
    }
    const pct = total ? Math.round(100 * Math.min(fc.i, total) / total) : 0;
    cardsEl.innerHTML =
      '<div class="study"><h1>플래시카드</h1><p class="lead">앞면을 보고 답을 떠올린 뒤 카드를 뒤집습니다. ‘알아요’로 표시한 카드는 다음 회차부터 제외됩니다.</p>' +
      '<div class="study-bar"><div class="chips" id="cardChips"></div>' +
      '<div class="seg" role="group" aria-label="앞면"><button type="button" data-dir="term" aria-pressed="' + (c.dir === "term") + '">용어 → 뜻</button><button type="button" data-dir="def" aria-pressed="' + (c.dir === "def") + '">뜻 → 용어</button></div>' +
      '<label class="toggle"><input type="checkbox" data-act="onlynew"' + (c.onlyNew ? " checked" : "") + "> 모르는 것만</label>" +
      '<button type="button" class="linkbtn" data-act="restart">섞기</button>' +
      '<button type="button" class="linkbtn" data-act="reset">기록 지우기</button></div>' +
      '<div class="progress"><span>' + Math.min(fc.i + (total && fc.i < total ? 1 : 0), total) + " / " + total + '</span><span class="bar"><i style="width:' + pct + '%"></i></span><span>알아요 ' + knownN + "</span></div>" +
      stage + "</div>";
    fieldChips($("#cardChips"), c.field, "data-cf");
    mountVizIn(cardsEl, true);
  }
  function cardsAct(act) {
    const c = store.cards, id = fc.deck[fc.i];
    if (act === "flip" && id) { fc.flipped = !fc.flipped; const el = $(".flash-card", cardsEl); if (el) el.classList.toggle("is-flipped", fc.flipped); return; }
    if ((act === "known" || act === "again") && id) {
      c.known = c.known.filter((x) => x !== id); c.again = c.again.filter((x) => x !== id);
      if (act === "known") c.known.push(id);
      else { c.again.push(id); if (fc.deck.indexOf(id, fc.i + 1) < 0) fc.deck.push(id); }
      save(); fc.i += 1; fc.flipped = false; renderCards(); return;
    }
    if (act === "restart") { cardsStart(); return; }
    if (act === "reset") { c.known = []; c.again = []; save(); cardsStart(); }
  }

  /* ---------- 퀴즈 ---------- */
  const quizEl = $("#view-quiz");
  const qz = { qs: [], i: 0, score: 0, picked: -1, wrong: [], running: false };
  function quizStart() {
    const z = store.quiz;
    const pool = TERMS.filter((t) => z.field === "all" || t.field === z.field);
    const n = Math.min(10, pool.length);
    qz.qs = shuffle(pool).slice(0, n).map((t) => {
      const kind = z.kind === "mix" ? (Math.random() < 0.5 ? "def" : "demo") : z.kind;
      // 그림 문제에서 같은 프리셋끼리 보기로 나오면 그림만으로 가를 수 없다
      const ok = (x) => x.id !== t.id && !(kind === "demo" && x.anim && t.anim && x.anim.preset === t.anim.preset);
      const same = shuffle(TERMS.filter((x) => ok(x) && x.field === t.field));
      const other = shuffle(TERMS.filter((x) => ok(x) && x.field !== t.field));
      const opts = shuffle([t].concat(same.concat(other).slice(0, 3)));
      return { id: t.id, kind, opts: opts.map((o) => o.id) };
    });
    Object.assign(qz, { i: 0, score: 0, picked: -1, wrong: [], running: true });
    z.played += 1; save();
    renderQuiz();
  }
  function quizSetup() {
    const z = store.quiz, acc = z.answered ? Math.round(100 * z.correct / z.answered) : 0;
    const misses = Object.entries(z.miss).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => BYID[id] && '<li><a href="#' + id + '">' + esc(BYID[id].term) + '</a><p class="kbd">' + n + "번 틀림</p></li>").filter(Boolean).join("");
    return '<div class="study-bar"><div class="chips" id="quizChips"></div>' +
      '<div class="seg" role="group" aria-label="문제 종류">' +
      [["mix", "섞어서"], ["def", "뜻 보고"], ["demo", "그림 보고"]].map(([k, l]) => '<button type="button" data-kind="' + k + '" aria-pressed="' + (z.kind === k) + '">' + l + "</button>").join("") +
      "</div></div>" +
      '<div class="cta"><button type="button" class="btn primary" data-act="qstart">10문제 시작 <kbd>Enter</kbd></button></div>' +
      '<div class="quiz-stats"><div><b>' + z.played + "</b><span>푼 판</span></div><div><b>" + acc + "%</b><span>누적 정답률</span></div><div><b>" + z.best + "%</b><span>최고 점수</span></div></div>" +
      (misses ? '<h2 class="block-h" style="margin-top:32px">자주 틀린 용어</h2><ul class="review">' + misses + "</ul>" : "");
  }
  function renderQuiz() {
    viz.unmountAll(quizEl);
    let body;
    if (!qz.running) body = quizSetup();
    else if (qz.i >= qz.qs.length) {
      const n = qz.qs.length, pct = Math.round(100 * qz.score / n);
      body = '<div class="done"><h2>' + qz.score + " / " + n + "</h2><p>" + (pct === 100 ? "모두 맞혔습니다." : "틀린 용어는 아래에서 다시 확인할 수 있습니다.") + " 최고 점수 " + store.quiz.best + "%</p>" +
        (qz.wrong.length ? '<ul class="review">' + qz.wrong.map((id) => '<li><a href="#' + id + '">' + esc(BYID[id].term) + "</a><p>" + esc(BYID[id].summary) + "</p></li>").join("") + "</ul>" : "") +
        '<div class="cta" style="margin-top:28px"><button type="button" class="btn primary" data-act="qstart">한 판 더 <kbd>Enter</kbd></button><button type="button" class="btn" data-act="qhome">설정으로</button></div></div>';
    } else {
      const q = qz.qs[qz.i], t = BYID[q.id], done = qz.picked >= 0;
      const ask = q.kind === "def"
        ? '<div class="face-pad"><p class="ask">다음 정의에 해당하는 용어는?</p><p class="def">' + mask(t.summary, t) + "</p></div>"
        : '<div class="face-pad"><p class="ask">다음 시각화에 해당하는 용어는? 왼쪽은 적용 전, 오른쪽은 적용 후입니다.</p></div><div data-viz="' + t.id + '"></div>';
      const opts = q.opts.map((id, k) => {
        const o = BYID[id];
        let c = "opt";
        if (done && id === q.id) c += " right"; else if (done && k === qz.picked) c += " wrong";
        return '<button type="button" class="' + c + '" data-pick="' + k + '"' + (done ? " disabled" : "") + '><span class="num">' + (k + 1) + '</span><span><span class="nm">' + esc(o.term) + "</span>" + (o.ko ? ' <span class="ko">' + esc(o.ko) + "</span>" : "") + "</span></button>";
      }).join("");
      const ok = done && q.opts[qz.picked] === q.id;
      const fb = done ? '<div class="feedback"><p>' + (ok ? "<strong>정답.</strong> " : "<strong>오답.</strong> 정답은 " + esc(t.term) + ". ") + esc(t.summary) + '</p><button type="button" class="btn primary" data-act="qnext">' + (qz.i + 1 < qz.qs.length ? "다음" : "결과 보기") + " <kbd>Enter</kbd></button></div>" : "";
      body = '<div class="progress"><span>' + (qz.i + 1) + " / " + qz.qs.length + '</span><span class="bar"><i style="width:' + Math.round(100 * qz.i / qz.qs.length) + '%"></i></span><span>점수 ' + qz.score + "</span></div>" +
        '<div class="quiz-q">' + ask + "</div>" + '<div class="opts">' + opts + "</div>" + fb;
    }
    quizEl.innerHTML = '<div class="study"><h1>퀴즈</h1><p class="lead">정의나 시각화를 보고 보기 네 개 중 해당하는 용어를 고릅니다. 점수와 오답 기록은 이 브라우저에 저장됩니다.</p>' + body + "</div>";
    if (!qz.running) fieldChips($("#quizChips"), store.quiz.field, "data-qf");
    mountVizIn(quizEl, true);
  }
  function quizPick(k) {
    if (!qz.running || qz.i >= qz.qs.length || qz.picked >= 0) return;
    const q = qz.qs[qz.i], z = store.quiz;
    qz.picked = k; z.answered += 1;
    if (q.opts[k] === q.id) { qz.score += 1; z.correct += 1; }
    else { qz.wrong.push(q.id); z.miss[q.id] = (z.miss[q.id] || 0) + 1; }
    if (qz.i + 1 === qz.qs.length) z.best = Math.max(z.best, Math.round(100 * qz.score / qz.qs.length));
    save(); renderQuiz();
  }

  /* ---------- 라우팅 ---------- */
  const views = { list: $("#view-list"), term: termEl, cards: cardsEl, quiz: quizEl };
  history.scrollRestoration = "manual";
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    let name = "list", id = null;
    if (h === "/cards") name = "cards";
    else if (h === "/quiz") name = "quiz";
    else if (h && h !== "/" && BYID[h]) { name = "term"; id = h; }
    if (state.view === "list" && name !== "list") state.listY = window.scrollY;
    ["term", "cards", "quiz"].forEach((v) => { if (v !== name) { viz.unmountAll(views[v]); views[v].innerHTML = ""; } });
    Object.keys(views).forEach((v) => { views[v].hidden = v !== name; });
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === (name === "term" ? "list" : name)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const was = state.view; state.view = name;
    if (name === "list") { document.title = "WTF Words"; if (was && was !== "list") window.scrollTo(0, state.listY); }
    else {
      if (name === "term") renderTerm(id);
      if (name === "cards") { document.title = "플래시카드 · WTF Words"; cardsStart(); }
      if (name === "quiz") { document.title = "퀴즈 · WTF Words"; qz.running = false; renderQuiz(); }
      window.scrollTo(0, 0);
    }
  }

  /* ---------- 이벤트 ---------- */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return; }
    const a = document.createElement("textarea"); a.value = text; a.style.position = "fixed"; a.style.left = "-9999px";
    document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove();
    if (!ok) throw new Error("copy failed");
  }
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-copy],[data-lf],[data-sort],[data-cf],[data-dir],[data-qf],[data-kind],[data-pick],[data-act]");
    const link = e.target.closest("a");
    if (!el || (link && el.contains(link))) return;
    const d = el.dataset;
    if (d.copy) {
      copyText(BYID[d.copy].prompt).then(() => { el.textContent = "복사됨"; }).catch(() => { el.textContent = "복사 실패"; })
        .finally(() => setTimeout(() => { if (el.isConnected) el.textContent = "복사"; }, 1400));
    } else if (d.lf) { state.field = d.lf; syncListControls(); renderList(); }
    else if (d.sort) { state.sort = d.sort; syncListControls(); renderList(); }
    else if (d.cf) { store.cards.field = d.cf; save(); cardsStart(); }
    else if (d.dir) { store.cards.dir = d.dir; save(); fc.flipped = false; renderCards(); }
    else if (d.qf) { store.quiz.field = d.qf; save(); renderQuiz(); }
    else if (d.kind) { store.quiz.kind = d.kind; save(); renderQuiz(); }
    else if (d.pick) quizPick(Number(d.pick));
    else if (d.act === "onlynew") { store.cards.onlyNew = el.checked; save(); cardsStart(); }
    else if (d.act === "qstart") quizStart();
    else if (d.act === "qnext") { qz.i += 1; qz.picked = -1; renderQuiz(); }
    else if (d.act === "qhome") { qz.running = false; renderQuiz(); }
    else if (e.target.closest("a")) return;
    else cardsAct(d.act);
  });
  qEl.addEventListener("input", () => { state.q = qEl.value; renderList(); });
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (state.view === "list" && e.key === "/") { e.preventDefault(); qEl.focus(); return; }
    if (state.view === "cards") {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); cardsAct(fc.i >= fc.deck.length ? "restart" : "flip"); }
      else if (e.key === "ArrowRight") cardsAct("known");
      else if (e.key === "ArrowLeft") cardsAct("again");
    }
    if (state.view === "quiz") {
      if (/^[1-4]$/.test(e.key)) quizPick(Number(e.key) - 1);
      else if (e.key === "Enter") {
        e.preventDefault();
        if (!qz.running || qz.i >= qz.qs.length) quizStart();
        else if (qz.picked >= 0) { qz.i += 1; qz.picked = -1; renderQuiz(); }
      }
    }
  });
  window.addEventListener("hashchange", route);

  /* ---------- 시작 ---------- */
  fetch("terms.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((data) => {
    if (!Array.isArray(data)) throw new Error("terms.json은 배열이어야 한다");
    TERMS = data.map((t, i) => Object.assign({}, t, { _n: i + 1 }));
    TERMS.forEach((t) => { BYID[t.id] = t; t._hay = haystack(t); });
    buildAliases();
    const last = TERMS.reduce((m, t) => (t.added > m ? t.added : m), "");
    $("#stats").innerHTML = "<div><dt>용어</dt><dd>" + TERMS.length + "</dd></div><div><dt>분야</dt><dd>" + FIELDS.length + "</dd></div><div><dt>마지막 추가</dt><dd>" + esc(last.slice(5).replace("-", ".")) + "</dd></div>";
    renderFeature(TERMS.filter((t) => t.added === last).pop());
    fieldChips($("#fieldChips"), state.field, "data-lf");
    renderList();
    route();
  }).catch((err) => {
    listEl.innerHTML = '<p class="empty">terms.json을 불러오지 못했습니다. 파일을 직접 열었다면 정적 서버로 실행해 주세요.</p>';
    console.error(err);
  });
})();
