import * as viz from "./viz.js";

(function () {
  "use strict";

  let FIELDS = [];
  const fieldMeta = (id) => FIELDS.find((f) => f.id === id) || { id, en: id, ko: id };

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const termHtml = (text, lang = "en") => '<span lang="' + esc(lang) + '">' + esc(text) + "</span>";
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };

  const KEY = "wtfw:v1";
  const store = (() => {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
    s.cards = Object.assign({ known: [], again: [], kf: {}, field: "all", dir: "term", onlyNew: true }, s.cards);
    s.quiz = Object.assign({ field: "all", kind: "mix", played: 0, answered: 0, correct: 0, best: 0, miss: {} }, s.quiz);
    if (typeof s.shortcuts !== "boolean") s.shortcuts = true;
    return s;
  })();
  const known = new Set(store.cards.known), again = new Set(store.cards.again);
  function save() {
    store.cards.known = [...known]; store.cards.again = [...again];
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }
  function syncShortcuts() {
    const btn = $("#shortcutsToggle");
    if (btn) btn.setAttribute("aria-pressed", String(store.shortcuts));
    document.documentElement.dataset.shortcuts = store.shortcuts ? "on" : "off";
  }
  syncShortcuts();

  const INTERACTIVE = 'a,button,input,textarea,select,summary,[contenteditable],[role="button"],[role="link"],[role="checkbox"],[role="tab"],.viz-controls';
  const isInteractive = (el) => Boolean(el && el.closest(INTERACTIVE));
  function focusEl(el, opts) {
    if (!el || !el.isConnected) return false;
    if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
    el.focus(opts || { preventScroll: false });
    return document.activeElement === el;
  }
  function focusViewHeading(viewEl, preventScroll = false) {
    const h1 = viewEl && $("h1", viewEl);
    if (h1) focusEl(h1, { preventScroll });
  }
  function focusSelectorOf(el, root) {
    if (!el || !root || !root.contains(el)) return null;
    if (el.classList.contains("face-flip")) return el.closest(".face-back") ? ".face-back .face-flip" : ".face-front .face-flip";
    for (const attr of ["data-cf", "data-dir", "data-qf", "data-kind", "data-pick", "data-act"]) {
      if (el.hasAttribute(attr)) {
        const val = el.getAttribute(attr);
        const sel = "[" + attr + '="' + val + '"]';
        if (el.closest(".study-bar")) return ".study-bar " + sel;
        if (el.closest(".actions")) return ".actions " + sel;
        if (el.closest(".feedback")) return ".feedback " + sel;
        if (el.closest(".done")) return ".done " + sel;
        return sel;
      }
    }
    if (el.tagName === "H1") return "h1";
    if (el.tagName === "A" && el.getAttribute("href")) return 'a[href="' + el.getAttribute("href") + '"]';
    return null;
  }
  function restoreFocus(root, targets) {
    const list = Array.isArray(targets) ? targets : [targets];
    for (const sel of list) {
      if (!sel) continue;
      const el = $(sel, root);
      if (el && !el.disabled && !el.closest("[inert]") && focusEl(el, { preventScroll: false })) return true;
    }
    return false;
  }

  const animToggleEl = $("#animToggle");
  const ANIM_PAUSE_ICON = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><rect x="2" y="1.5" width="3" height="9" rx="0.6" fill="currentColor"/><rect x="7" y="1.5" width="3" height="9" rx="0.6" fill="currentColor"/></svg>';
  const ANIM_PLAY_ICON = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M2.5 1.5L10.5 6L2.5 10.5Z" fill="currentColor"/></svg>';
  function syncAnimToggle(paused = viz.isPaused()) {
    if (!animToggleEl) return;
    viz.setTogglePressed(animToggleEl, paused);
    const icon = $(".anim-toggle-icon", animToggleEl);
    if (icon) icon.innerHTML = paused ? ANIM_PLAY_ICON : ANIM_PAUSE_ICON;
  }
  if (typeof store.animPaused === "boolean") viz.setPaused(store.animPaused);
  viz.onPausedChange(syncAnimToggle);
  syncAnimToggle();
  if (animToggleEl) {
    animToggleEl.addEventListener("click", () => {
      const next = !viz.isPaused();
      store.animPaused = next;
      save();
      viz.setPaused(next);
    });
  }

  let M = null;
  const state = { field: "all", sort: "field", q: "", listY: 0, view: "" };
  const cache = new Map(), ROWS = new Map(), BYID = new Map(), DET = new Map();
  function getJSON(path) {
    const url = "data/" + path + "?v=" + M.v;
    if (!cache.has(url)) {
      const p = fetch(url).then((r) => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
      p.catch(() => cache.delete(url));
      cache.set(url, p);
      if (cache.size > 600) cache.delete(cache.keys().next().value);
    }
    return cache.get(url);
  }
  function addRow(o, a) {
    const t = { o, id: a[0], term: a[1], ko: a[2], field: FIELDS[a[3]].id, added: a[4], summary: a[5], anim: a[6] };
    ROWS.set(o, t); BYID.set(t.id, t);
    return t;
  }
  const chunks = new Map();
  function loadChunk(k) {
    if (!chunks.has(k)) {
      const p = getJSON("r/" + k + ".json").then((arr) => { arr.forEach((a, i) => { if (!ROWS.has(k * M.chunk + i)) addRow(k * M.chunk + i, a); }); });
      p.catch(() => chunks.delete(k));
      chunks.set(k, p);
    }
    return chunks.get(k);
  }
  async function rowsOf(ords) {
    const ks = new Set(ords.filter((o) => !ROWS.has(o)).map((o) => Math.floor(o / M.chunk)));
    await Promise.all([...ks].map(loadChunk));
    return ords.map((o) => ROWS.get(o));
  }
  const fieldRanges = (id) => (id === "all" ? M.fields : M.fields.filter((f) => f.id === id));
  async function loadTerm(id) {
    if (DET.has(id)) return DET.get(id);
    const shard = await getJSON("d/" + (fnv(id) & (M.dshards - 1)).toString(16).padStart(2, "0") + ".json");
    const rec = Object.prototype.hasOwnProperty.call(shard, id) ? shard[id] : null;
    if (rec) DET.set(id, rec);
    return rec;
  }
  const nameOf = (id) => BYID.get(id) || DET.get(id);

  let DT = null, dtP = null;
  function loadDates() {
    return dtP || (dtP = getJSON("dates.json").then((flat) => {
      const runs = [];
      for (let i = 0, s = 0; i < flat.length; i += 3) { runs.push({ f: flat[i], day: flat[i + 1], n: flat[i + 2], s }); s += flat[i + 2]; }
      const byNew = runs.slice().sort((a, b) => b.day - a.day || b.f - a.f);
      byNew.reduce((p, r) => { r.p = p; return p + r.n; }, 0);
      DT = { runs, byNew };
    }).catch((e) => { dtP = null; throw e; }));
  }
  function bsearch(arr, x, key) { let lo = 0, hi = arr.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (key(arr[m]) <= x) lo = m; else hi = m - 1; } return arr[lo]; }
  const newOrd = (p) => { const r = bsearch(DT.byNew, p, (r) => r.p); return r.s + r.n - 1 - (p - r.p); };
  const dayOf = (o) => bsearch(DT.runs, o, (r) => r.s).day;

  const decode = (d) => { const out = new Array(d.length); for (let i = 0, x = 0; i < d.length; i++) { x += d[i]; out[i] = x; } return out; };
  function union(lists) {
    if (lists.length < 2) return lists[0] || [];
    const all = Int32Array.from(lists.flat()).sort(), out = [];
    for (let i = 0; i < all.length; i++) if (!i || all[i] !== all[i - 1]) out.push(all[i]);
    return out;
  }
  function intersect(a, b) { const out = []; for (let i = 0, j = 0; i < a.length && j < b.length;) { if (a[i] === b[j]) { out.push(a[i]); i++; j++; } else if (a[i] < b[j]) i++; else j++; } return out; }
  const exact = (shard, tok) => getJSON("s/" + shard + ".json").then((s) => (Object.prototype.hasOwnProperty.call(s, tok) ? decode(s[tok]) : []));
  async function search(q) {
    q = q.toLowerCase();
    const jobs = [];
    for (const w of q.match(/[a-z0-9]+/g) || []) {
      if (w.length === 1) jobs.push(exact("c" + fnv(w) % M.cb, w));
      else jobs.push(getJSON("s/a" + fnv(w.slice(0, 2)) % M.lb + ".json").then((s) => union(Object.keys(s).filter((k) => k.startsWith(w)).map((k) => decode(s[k])))));
    }
    for (const r of q.match(/[가-힣]+/g) || []) {
      if (r.length === 1) jobs.push(exact("c" + fnv(r) % M.cb, r));
      else for (let i = 0; i + 1 < r.length; i++) jobs.push(exact("h" + fnv(r.slice(i, i + 2)) % M.hb, r.slice(i, i + 2)));
    }
    if (!jobs.length) return [];
    const lists = (await Promise.all(jobs)).sort((a, b) => a.length - b.length);
    return lists.reduce((acc, l) => intersect(acc, l));
  }

  const listEl = $("#list"), qEl = $("#q");
  const liveStatus = $("#live-status"), liveAlert = $("#live-alert");
  const liveRaf = { polite: 0, assertive: 0 };
  let searchAnnounceTimer = 0;
  function announce(message, politeness = "polite") {
    const mode = politeness === "assertive" ? "assertive" : "polite";
    const el = mode === "assertive" ? liveAlert : liveStatus;
    if (!el) return;
    if (liveRaf[mode]) cancelAnimationFrame(liveRaf[mode]);
    el.textContent = "";
    const text = String(message || "").trim();
    if (!text) return;
    liveRaf[mode] = requestAnimationFrame(() => {
      liveRaf[mode] = 0;
      el.textContent = text;
    });
  }
  const OVER = 700, MAXROWS = 80;
  const L = { groups: [], heads: new Set(), S: 0, h: null, off: null, est: 0, hEst: 90, a: 0, b: 0, nodes: [], seq: 0, top: null, bot: null, win: null, w: 0, lt: 0, raf: 0 };

  function cardHtml(t) {
    const f = fieldMeta(t.field);
    return '<a class="entry" href="#' + esc(t.id) + '">' +
      '<div class="e-text"><h3 class="e-term">' + termHtml(t.term) + "</h3>" +
      (t.ko ? '<p class="e-ko">' + esc(t.ko) + "</p>" : "") +
      '<p class="e-sum">' + esc(t.summary) + "</p>" +
      '<p class="e-meta">' + esc(f.ko) + ", " + esc(t.added) + " 추가</p></div>" +
      '<div class="e-viz"></div></a>';
  }
  async function buildModel(announceMode = "") {
    const seq = ++L.seq, fs = fieldRanges(state.field), q = state.q.trim();
    let groups;
    try {
      if (q) {
        let ords = await search(q);
        if (state.field !== "all") ords = ords.filter((o) => o >= fs[0].s && o < fs[0].s + fs[0].n);
        if (state.sort === "new") {
          await loadDates();
          ords = ords.slice().sort((a, b) => dayOf(b) - dayOf(a) || b - a);
          groups = [{ f: null, n: ords.length, at: (k) => ords[k] }];
        } else groups = fs.map((f) => { const sub = ords.filter((o) => o >= f.s && o < f.s + f.n); return { f, n: sub.length, at: (k) => sub[k] }; });
      } else if (state.sort === "new") {
        if (state.field === "all") { await loadDates(); groups = [{ f: null, n: M.total, at: newOrd }]; }
        else groups = [{ f: null, n: fs[0].n, at: (k) => fs[0].s + fs[0].n - 1 - k }];
      } else groups = fs.map((f) => ({ f, n: f.n, at: (k) => f.s + k }));
    } catch (e) {
      console.error(e);
      if (seq === L.seq) {
        clearTimeout(searchAnnounceTimer);
        clearList();
        listEl.innerHTML = '<p class="empty">목록을 불러오지 못했어요. 잠시 뒤에 다시 해 보세요.</p>';
        announce("목록을 불러오지 못했어요. 잠시 뒤에 다시 해 보세요.", "assertive");
      }
      return;
    }
    if (seq !== L.seq) return;
    setModel(groups.filter((g) => g.n), announceMode);
  }
  function clearList() { L.nodes.forEach((n) => viz.unmountAll(n)); L.nodes = []; L.S = 0; listEl.innerHTML = ""; }
  function announceListResult(total, announceMode) {
    if (!announceMode) return;
    clearTimeout(searchAnnounceTimer);
    let msg;
    if (!total) msg = "검색 결과가 없어요.";
    else if (state.q.trim()) msg = "검색 결과 " + total.toLocaleString("ko-KR") + "개";
    else {
      const scope = state.field === "all" ? "전체" : fieldMeta(state.field).ko;
      const sortLabel = state.sort === "new" ? "최신순" : "분야별";
      msg = scope + " " + sortLabel + ", 용어 " + total.toLocaleString("ko-KR") + "개";
    }
    if (announceMode === "search") {
      searchAnnounceTimer = setTimeout(() => { searchAnnounceTimer = 0; if (state.view === "list") announce(msg); }, 180);
    } else announce(msg);
  }
  function setModel(groups, announceMode = "") {
    clearList();
    if (!groups.length) {
      listEl.innerHTML = '<p class="empty">검색 결과가 없어요. 검색어를 줄이거나 분야를 ‘전체’로 바꿔 보세요.</p>';
      announceListResult(0, announceMode);
      return;
    }
    let S = 0, total = 0;
    groups.forEach((g) => { g.slot = S; S += g.n + (g.f ? 1 : 0); total += g.n; });
    Object.assign(L, { groups, S, h: new Float32Array(S), off: new Float64Array(S + 1), a: 0, b: 0, heads: new Set(groups.filter((g) => g.f).map((g) => g.slot)) });
    listEl.innerHTML = '<div class="vlist' + (groups[0].f ? "" : " list-flat") + '"><div class="vsp"></div><div class="vwin"></div><div class="vsp"></div></div>';
    [L.top, L.win, L.bot] = listEl.querySelector(".vlist").children;
    layout(); update(true);
    announceListResult(total, announceMode);
  }
  function slotAt(i) {
    let g = L.groups[0];
    for (const x of L.groups) { if (x.slot <= i) g = x; else break; }
    const k = i - g.slot - (g.f ? 1 : 0);
    return k < 0 ? { g, head: true } : { g, o: g.at(k) };
  }
  function layout() {
    const est = L.est || 220;
    for (let i = 0, y = 0; i < L.S; i++) { L.off[i] = y; y += L.h[i] || (L.heads.has(i) ? L.hEst : est); L.off[i + 1] = y; }
    L.top.style.height = L.off[L.a] + "px";
    L.bot.style.height = (L.off[L.S] - L.off[L.b]) + "px";
  }
  function findSlot(y) { let lo = 0, hi = L.S - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (L.off[m] <= y) lo = m; else hi = m - 1; } return lo; }
  function makeNode(i) {
    const el = document.createElement("div");
    el.className = "vrow";
    const s = slotAt(i);
    if (s.head) {
      el.innerHTML = '<div class="group-h"><h2>' + esc(fieldMeta(s.g.f.id).ko) + '</h2><span class="n">' + s.g.n + "개</span></div>";
    } else {
      const t = ROWS.get(s.o);
      if (!t) { el.classList.add("vph"); el.style.height = (L.h[i] || L.est || 220) + "px"; el.dataset.o = s.o; return el; }
      el.innerHTML = cardHtml(t);
      viz.mount(el.querySelector(".e-viz"), t.anim);
    }
    return el;
  }
  const drop = (el) => { viz.unmountAll(el); el.remove(); };
  function update(immediate) {
    if (state.view !== "list" || !L.S) return;
    for (let pass = 0; pass < 4; pass++) {
      const base = listEl.getBoundingClientRect().top + window.scrollY;
      const y = window.scrollY - base;
      let a = findSlot(Math.max(0, y - OVER)), b = Math.min(L.S, findSlot(y + window.innerHeight + OVER) + 1);
      if (b - a > MAXROWS) b = a + MAXROWS;
      if (a >= L.b || b <= L.a) { L.nodes.forEach(drop); L.nodes = []; L.a = L.b = a; }
      while (L.a < a) { drop(L.nodes.shift()); L.a++; }
      while (L.b > b) { drop(L.nodes.pop()); L.b--; }
      while (L.a > a) { const n = makeNode(--L.a); L.win.prepend(n); L.nodes.unshift(n); }
      while (L.b < b) { const n = makeNode(L.b++); L.win.append(n); L.nodes.push(n); }
      L.top.style.height = L.off[L.a] + "px";
      L.bot.style.height = (L.off[L.S] - L.off[L.b]) + "px";
      if (!measure(y)) break;
    }
    if (immediate) { clearTimeout(L.lt); L.lt = 0; loadVisible(); }
    else if (!L.lt) L.lt = setTimeout(() => { L.lt = 0; loadVisible(); }, 80);
  }
  function measure(y) {
    let changed = false, sum = 0, cnt = 0;
    L.nodes.forEach((n, j) => {
      if (n.classList.contains("vph")) return;
      const i = L.a + j, h = n.offsetHeight;
      if (!L.heads.has(i)) { sum += h; cnt++; }
      if (h && Math.abs(L.h[i] - h) > 0.5) { L.h[i] = h; changed = true; }
    });
    if (!L.est && cnt) { L.est = Math.round(sum / cnt); changed = true; }
    if (!changed) return false;
    const anchor = findSlot(Math.max(0, y)), before = L.off[anchor];
    layout();
    const d = L.off[anchor] - before;
    if (d && y > 0) window.scrollBy(0, d);
    return true;
  }
  function loadVisible() {
    const need = new Set();
    L.nodes.forEach((n) => { if (n.dataset.o) need.add(Math.floor(Number(n.dataset.o) / M.chunk)); });
    if (!need.size) return;
    const seq = L.seq;
    Promise.all([...need].map(loadChunk)).then(() => {
      if (seq !== L.seq) return;
      L.nodes.forEach((n, j) => { if (n.dataset.o && ROWS.has(Number(n.dataset.o))) { const m = makeNode(L.a + j); n.replaceWith(m); L.nodes[j] = m; } });
      update();
    }).catch((e) => console.error(e));
  }
  window.addEventListener("scroll", () => { if (!L.raf) L.raf = requestAnimationFrame(() => { L.raf = 0; update(); }); }, { passive: true });
  window.addEventListener("resize", () => {
    if (!L.S || window.innerWidth === L.w) return;
    L.w = window.innerWidth; L.h.fill(0); L.est = 0; layout(); update();
  });

  function fieldChips(el, current, attr) {
    const counts = { all: M.total };
    M.fields.forEach((f) => { counts[f.id] = f.n; });
    el.innerHTML = [{ id: "all", ko: "전체" }].concat(FIELDS).map((f) =>
      '<button type="button" class="chip" ' + attr + '="' + f.id + '" aria-pressed="' + (f.id === current) + '">' + esc(f.ko) + '<span class="n">' + (counts[f.id] || 0) + "</span></button>").join("");
  }
  function syncListControls() {
    document.querySelectorAll("[data-lf]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lf === state.field)));
    document.querySelectorAll("[data-sort]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sort === state.sort)));
  }

  function renderFeature(t) {
    const el = $("#feature");
    viz.unmountAll(el);
    if (!t) { el.hidden = true; el.innerHTML = ""; return; }
    el.hidden = false;
    el.innerHTML = '<div class="feature-text"><p class="feature-k">최근 추가된 용어</p>' +
      '<h2><a href="#' + esc(t.id) + '">' + termHtml(t.term) + "</a></h2>" + (t.ko ? '<p class="feature-ko">' + esc(t.ko) + "</p>" : "") +
      '<p class="feature-sum">' + esc(t.summary) + '</p><p class="feature-cta"><a class="btn primary" href="#' + esc(t.id) + '">자세히 보기</a><a class="btn" href="#/cards">플래시카드</a><a class="btn" href="#/quiz">퀴즈</a></p></div>' +
      '<div class="feature-viz"></div>';
    viz.mount($(".feature-viz", el), t.anim, { controls: true });
  }

  const termEl = $("#view-term");
  let CUR = null;
  function linked(text, links) {
    let h = "", i = 0;
    (links || []).forEach(([s, l, id]) => { h += esc(text.slice(i, s)) + '<a class="xref" href="#' + esc(id) + '">' + esc(text.substr(s, l)) + "</a>"; i = s + l; });
    return h + esc(text.slice(i));
  }
  function clipFigure({ title, youtube, channel, start = 0 }) {
    return '<figure class="clip"><button type="button" data-video="' + esc(youtube) + '" data-start="' + start + '" aria-label="' + esc(title) + ' 재생">' +
      '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + esc(youtube) + '/hqdefault.jpg"></button>' +
      '<figcaption><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + esc(youtube) + '&amp;t=' + start + 's">' + esc(title) + '</a> · ' + esc(channel) + '</figcaption></figure>';
  }
  termEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-video]");
    if (!button) return;
    const frame = document.createElement("iframe");
    frame.title = button.getAttribute("aria-label");
    frame.loading = "lazy";
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;
    frame.src = "https://www.youtube-nocookie.com/embed/" + button.dataset.video + "?start=" + button.dataset.start + "&autoplay=1";
    button.replaceWith(frame);
    frame.focus();
  });
  function renderTerm(t) {
    viz.unmountAll(termEl);
    const f = fieldMeta(t.field), [prev, next] = t.nav, L2 = t.links || {};
    CUR = t;
    termEl.innerHTML =
      '<div class="term-band"><div class="term-band-in">' +
      '<a class="back" href="#/">← 용어집</a>' +
      '<p class="term-kicker">' + esc(f.ko) + "</p>" +
      "<h1>" + termHtml(t.term) + "</h1>" +
      (t.ko ? '<p class="term-ko">' + esc(t.ko) + "</p>" : "") +
      '<p class="term-sum">' + linked(t.summary, L2.summary) + "</p>" +
      '<div class="term-viz"><div class="term-viz-host"></div></div></div></div>' +
      '<article class="term">' +
      '<div class="compare"><div class="without"><h2>없을 때</h2><p>' + linked(t.without, L2.without) + '</p></div><div class="with"><h2>있을 때</h2><p>' + linked(t.with, L2.with) + "</p></div></div>" +
      '<section class="prompt"><div class="prompt-top"><h2 class="block-h">예시 프롬프트</h2><button type="button" class="copy" data-copy="' + esc(t.id) + '">복사</button></div>' +
      '<p class="prompt-text">' + esc(t.prompt) + "</p></section>" +
      (t.clips?.length ? '<section class="clips"><h2 class="block-h">작품 속 예시</h2>' + t.clips.map(clipFigure).join("") + "</section>" : "") +
      (t.rel.length ? '<section class="related"><h2 class="block-h">관련 용어</h2><div class="chips">' + t.rel.map(([id, term]) => '<a class="chip" href="#' + esc(id) + '">' + termHtml(term) + "</a>").join("") + "</div></section>" : "") +
      '<p class="meta">출처 ' + esc(t.source) + " · " + esc(t.added) + " 추가</p>" +
      '<nav class="pager" aria-label="이전·다음 용어"><a href="#' + esc(prev[0]) + '"><small>← 이전</small>' + termHtml(prev[1]) + '</a><a class="next" href="#' + esc(next[0]) + '"><small>다음 →</small>' + termHtml(next[1]) + "</a></nav>" +
      "</article>";
    viz.mount($(".term-viz-host", termEl), t.anim, { controls: true });
    document.title = t.term + " · WTF Words";
  }

  const cardsEl = $("#view-cards");
  const fc = { order: null, p: 0, list: [], tail: [], i: 0, flipped: false, total: 0, seq: 0, busy: false };
  const fcAt = (i) => (!fc.order ? undefined : i < fc.list.length ? fc.list[i] : fc.p >= fc.order.length ? fc.tail[i - fc.list.length] : undefined);
  async function fcEnsure(k) {
    const seq = fc.seq;
    while (seq === fc.seq && fc.list.length <= k && fc.p < fc.order.length) {
      const batch = Array.from(fc.order.subarray(fc.p, fc.p + 6));
      const rs = await rowsOf(batch);
      if (seq !== fc.seq) return;
      fc.p += batch.length;
      rs.forEach((t) => { if (t && !(store.cards.onlyNew && known.has(t.id))) fc.list.push(t.id); });
    }
    if (fc.p >= fc.order.length) fc.total = fc.list.length + fc.tail.length;
  }
  async function resolveKnownFields() {
    const miss = [...known].filter((id) => !store.cards.kf[id]);
    if (!miss.length) return;
    const recs = await Promise.all(miss.map((id) => loadTerm(id).catch(() => undefined)));
    recs.forEach((r, i) => { if (r) store.cards.kf[miss[i]] = r.field; else if (r === null) known.delete(miss[i]); });
    save();
  }
  async function cardsStart(reason = "", focusTargets) {
    const c = store.cards, seq = ++fc.seq;
    cardsEl.innerHTML = '<div class="study"><h1>플래시카드</h1><p class="lead">카드를 섞는 중…</p></div>';
    announce("카드를 섞는 중…");
    await resolveKnownFields();
    if (seq !== fc.seq) return;
    const fs = fieldRanges(c.field), n = fs.reduce((s, f) => s + f.n, 0), order = new Int32Array(n);
    let j = 0;
    fs.forEach((f) => { for (let o = f.s; o < f.s + f.n; o++) order[j++] = o; });
    for (let i = n - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); const x = order[i]; order[i] = order[r]; order[r] = x; }
    let kn = 0;
    if (c.onlyNew) known.forEach((id) => { if (c.field === "all" || c.kf[id] === c.field) kn++; });
    Object.assign(fc, { order, p: 0, list: [], tail: [], i: 0, flipped: false, total: Math.max(0, n - kn) });
    await fcEnsure(1);
    if (seq === fc.seq) {
      renderCards(focusTargets);
      if (state.view === "cards") {
        if (!fc.total) announce("남은 카드가 없어요.");
        else if (reason === "reset") announce("기록을 지우고 카드를 다시 섞었어요. " + fc.total + "장");
        else if (reason === "restart") announce("카드를 다시 섞었어요. " + fc.total + "장");
        else announce("플래시카드 " + fc.total + "장을 준비했어요.");
      }
    }
  }
  function mask(text, t) {
    let out = text;
    const names = [t.term, t.ko].concat(t.term.split(/[^A-Za-z]+/).filter((w) => w.length >= 3 && !/^(vs|the|and|time)$/i.test(w)));
    names.filter(Boolean).sort((a, b) => b.length - a.length).forEach((n) => {
      out = out.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "\u0000");
    });
    return esc(out).replace(/\u0000/g, '<span class="blank"><span class="sr-only">빈칸</span></span>');
  }
  function renderCards(focusTargets) {
    const c = store.cards;
    const prev = focusTargets === undefined ? focusSelectorOf(document.activeElement, cardsEl) : null;
    viz.unmountAll(cardsEl);
    const total = fc.total, cur = fcAt(fc.i), t = cur && BYID.get(cur);
    const knownN = known.size;
    let stage;
    if (!total) {
      stage = '<div class="done"><h2>남은 카드가 없어요</h2><p>이 분야 카드를 전부 ‘알아요’로 표시했어요. ‘모르는 것만’을 끄거나 기록을 지우면 다시 나와요.</p></div>';
    } else if (fc.i >= total || !t) {
      stage = '<div class="done"><h2>한 회차 완료</h2><p>지금까지 ‘알아요’ ' + knownN + "개 / 전체 " + M.total + '개</p><div class="cta"><button type="button" class="btn primary" data-act="restart">다시 섞어서 시작</button><a class="btn" href="#/quiz">퀴즈로 확인하기</a></div></div>';
    } else {
      const f = fieldMeta(t.field);
      const termSide = '<p class="k">' + esc(f.ko) + '</p><p class="big">' + termHtml(t.term) + (t.ko ? "<small>" + esc(t.ko) + "</small>" : "") + "</p>";
      const defSide = '<p class="k">' + esc(f.ko) + ' · 뜻</p><p class="def">' + mask(t.summary, t) + "</p>";
      const front = c.dir === "term" ? termSide + '<p class="hint">눌러서 뒤집기 · Space</p>' : defSide + '<p class="hint">어떤 용어일까요? 눌러서 뒤집기 · Space</p>';
      const backHead = c.dir === "term"
        ? '<p class="k">' + termHtml(t.term) + (t.ko ? " · " + esc(t.ko) : "") + '</p><p class="def">' + esc(t.summary) + "</p>"
        : '<p class="k">' + esc(f.ko) + '</p><p class="big back-term">' + termHtml(t.term) + (t.ko ? "<small>" + esc(t.ko) + "</small>" : "") + "</p>";
      const flipped = String(fc.flipped);
      stage =
        '<div class="flash"><div class="flash-card' + (fc.flipped ? " is-flipped" : "") + '">' +
        '<div class="face face-front"' + (fc.flipped ? " inert" : "") + '><button type="button" class="face-pad face-flip" data-act="flip" aria-pressed="' + flipped + '">' + front + "</button></div>" +
        '<div class="face face-back"' + (fc.flipped ? "" : " inert") + '><button type="button" class="face-pad face-flip" data-act="flip" aria-pressed="' + flipped + '">' + backHead + '</button><p class="more"><a href="#' + esc(t.id) + '">자세히 보기 →</a></p><div class="card-viz"></div></div>' +
        "</div></div>" +
        '<div class="actions"><button type="button" class="btn" data-act="again">← 다시</button><button type="button" class="btn" data-act="flip" aria-pressed="' + flipped + '">뒤집기</button><button type="button" class="btn known" data-act="known">알아요 →</button></div>';
    }
    const doneCount = Math.min(fc.i, total);
    const pct = total ? Math.round(100 * doneCount / total) : 0;
    cardsEl.innerHTML =
      '<div class="study"><h1>플래시카드</h1><p class="lead">앞면을 보고 답을 떠올린 다음 카드를 뒤집어 보세요. ‘알아요’로 표시한 카드는 다음 회차부터 빠져요.</p>' +
      '<div class="study-bar"><div class="chips" id="cardChips"></div>' +
      '<div class="seg" role="group" aria-label="앞면"><button type="button" data-dir="term" aria-pressed="' + (c.dir === "term") + '">용어 → 뜻</button><button type="button" data-dir="def" aria-pressed="' + (c.dir === "def") + '">뜻 → 용어</button></div>' +
      '<label class="toggle"><input type="checkbox" data-act="onlynew"' + (c.onlyNew ? " checked" : "") + "> 모르는 것만</label>" +
      '<button type="button" class="linkbtn" data-act="restart">섞기</button>' +
      '<button type="button" class="linkbtn" data-act="reset">기록 지우기</button></div>' +
      '<div class="progress"><span>' + Math.min(fc.i + (total && fc.i < total ? 1 : 0), total) + " / " + total + '</span><span class="bar" role="progressbar" aria-label="플래시카드 진행률" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + doneCount + '"><i style="width:' + pct + '%"></i></span><span>알아요 ' + knownN + "</span></div>" +
      stage + "</div>";
    fieldChips($("#cardChips"), c.field, "data-cf");
    const host = $(".card-viz", cardsEl);
    if (host && t) viz.mount(host, t.anim, { controls: true });
    if (focusTargets) restoreFocus(cardsEl, focusTargets);
    else if (prev) restoreFocus(cardsEl, prev);
  }
  async function cardsAct(act, focusTargets) {
    const c = store.cards, id = fcAt(fc.i);
    if (act === "flip" && id) {
      fc.flipped = !fc.flipped;
      const el = $(".flash-card", cardsEl);
      if (el) {
        el.classList.toggle("is-flipped", fc.flipped);
        const frontFace = $(".face-front", el);
        const backFace = $(".face-back", el);
        const hiding = fc.flipped ? frontFace : backFace;
        const showing = fc.flipped ? backFace : frontFace;
        const moveFocus = hiding && hiding.contains(document.activeElement);
        if (frontFace) frontFace.inert = fc.flipped;
        if (backFace) backFace.inert = !fc.flipped;
        cardsEl.querySelectorAll('[data-act="flip"]').forEach((b) => b.setAttribute("aria-pressed", String(fc.flipped)));
        if (moveFocus) {
          const nextBtn = showing && $('[data-act="flip"]', showing);
          if (nextBtn) nextBtn.focus();
        }
      }
      const t = BYID.get(id);
      if (fc.flipped) {
        announce(t ? "뒷면. " + (c.dir === "term" ? t.summary : t.term + (t.ko ? ", " + t.ko : "")) : "카드를 뒤집었어요. 뒷면");
      } else {
        announce(t ? "앞면. " + (c.dir === "term" ? t.term : "뜻 보기") : "카드를 뒤집었어요. 앞면");
      }
      return;
    }
    if ((act === "known" || act === "again") && id && !fc.busy) {
      known.delete(id); again.delete(id);
      if (act === "known") { known.add(id); c.kf[id] = BYID.get(id).field; }
      else {
        again.add(id);
        if (fc.tail.indexOf(id, Math.max(0, fc.i + 1 - fc.list.length)) < 0) { fc.tail.push(id); fc.total += 1; }
      }
      save(); fc.i += 1; fc.flipped = false;
      fc.busy = true;
      try { await fcEnsure(fc.i + 1); } finally { fc.busy = false; }
      renderCards([".face-front .face-flip", '.done [data-act="restart"]', ".done h2", "h1"]);
      const prefix = act === "known" ? "알아요로 표시했어요." : "다시 보기에 넣었어요.";
      const nextId = fcAt(fc.i);
      if (fc.i >= fc.total || !nextId) {
        announce(prefix + " 한 회차 완료. 지금까지 알아요 " + known.size + "개, 전체 " + M.total + "개.");
      } else {
        const next = BYID.get(nextId);
        announce(prefix + " 다음 카드 " + (fc.i + 1) + " / " + fc.total + (next && c.dir === "term" ? ", " + next.term : ""));
      }
      return;
    }
    if (act === "restart") { cardsStart("restart", focusTargets || [".face-front .face-flip", '.study-bar [data-act="restart"]', "h1"]); return; }
    if (act === "reset") { known.clear(); again.clear(); c.kf = {}; save(); cardsStart("reset", focusTargets || '[data-act="reset"]'); }
  }

  const quizEl = $("#view-quiz");
  const qz = { qs: [], i: 0, score: 0, picked: -1, wrong: [], running: false, starting: false };
  async function quizStart() {
    if (qz.starting) return;
    qz.starting = true;
    try {
      const z = store.quiz, fs = fieldRanges(z.field), n = fs.reduce((s, f) => s + f.n, 0);
      const at = (k) => { for (const f of fs) { if (k < f.n) return f.s + k; k -= f.n; } return -1; };
      const picked = new Set();
      while (picked.size < Math.min(10, n)) picked.add(at(Math.floor(Math.random() * n)));
      const ans = await rowsOf([...picked]);
      const ks = new Set([...picked].map((o) => Math.floor(o / M.chunk)));
      const last = Math.floor((M.total - 1) / M.chunk);
      if (M.total > 4) for (const k of [...ks]) { const lo = k * M.chunk, hi = Math.min(M.total, lo + M.chunk); if (hi - lo < 8) { if (k > 0) ks.add(k - 1); if (k < last) ks.add(k + 1); } }
      await Promise.all([...ks].map(loadChunk));
      const pool = [];
      ks.forEach((k) => { for (let o = k * M.chunk; o < Math.min(M.total, (k + 1) * M.chunk); o++) if (ROWS.has(o)) pool.push(ROWS.get(o)); });
      qz.qs = shuffle(ans).map((t) => {
        const kind = z.kind === "mix" ? (Math.random() < 0.5 ? "def" : "demo") : z.kind;
        const ok = (x) => x.id !== t.id && !(kind === "demo" && x.anim && t.anim && x.anim.preset === t.anim.preset);
        const same = shuffle(pool.filter((x) => ok(x) && x.field === t.field));
        const other = shuffle(pool.filter((x) => ok(x) && x.field !== t.field));
        const opts = shuffle([t].concat(same.concat(other).slice(0, 3)));
        return { id: t.id, kind, opts: opts.map((o) => o.id) };
      });
      Object.assign(qz, { i: 0, score: 0, picked: -1, wrong: [], running: true });
      z.played += 1; save();
      if (state.view === "quiz") renderQuiz(['.opt[data-pick="0"]', "h1"]);
    } catch (e) { console.error(e); announce("퀴즈를 불러오지 못했어요. 잠시 뒤에 다시 해 보세요.", "assertive"); } finally { qz.starting = false; }
  }
  const missTried = new Set();
  function quizSetup() {
    const z = store.quiz, acc = z.answered ? Math.round(100 * z.correct / z.answered) : 0;
    const top = Object.entries(z.miss).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const lack = top.map(([id]) => id).filter((id) => !nameOf(id) && !missTried.has(id));
    if (lack.length) {
      lack.forEach((id) => missTried.add(id));
      Promise.all(lack.map((id) => loadTerm(id).catch(() => null))).then(() => { if (state.view === "quiz" && !qz.running) renderQuiz(); });
    }
    const misses = top.map(([id, n]) => nameOf(id) && '<li><a href="#' + esc(id) + '">' + termHtml(nameOf(id).term) + '</a><p class="kbd">' + n + "번 틀림</p></li>").filter(Boolean).join("");
    return '<div class="study-bar"><div class="chips" id="quizChips"></div>' +
      '<div class="seg" role="group" aria-label="문제 종류">' +
      [["mix", "섞어서"], ["def", "뜻 보고"], ["demo", "그림 보고"]].map(([k, l]) => '<button type="button" data-kind="' + k + '" aria-pressed="' + (z.kind === k) + '">' + l + "</button>").join("") +
      "</div></div>" +
      '<div class="cta"><button type="button" class="btn primary" data-act="qstart">10문제 시작 <kbd>Enter</kbd></button></div>' +
      '<div class="quiz-stats"><div><b>' + z.played + "</b><span>푼 판</span></div><div><b>" + acc + "%</b><span>누적 정답률</span></div><div><b>" + z.best + "%</b><span>최고 점수</span></div></div>" +
      (misses ? '<h2 class="block-h" style="margin-top:32px">자주 틀린 용어</h2><ul class="review">' + misses + "</ul>" : "");
  }
  function renderQuiz(focusTargets) {
    const prev = focusTargets === undefined ? focusSelectorOf(document.activeElement, quizEl) : null;
    viz.unmountAll(quizEl);
    let body, demo = null;
    if (!qz.running) body = quizSetup();
    else if (qz.i >= qz.qs.length) {
      const n = qz.qs.length, pct = Math.round(100 * qz.score / n);
      body = '<div class="done"><h2>' + qz.score + " / " + n + "</h2><p>" + (pct === 100 ? "전부 맞혔어요." : "틀린 용어는 아래에서 다시 볼 수 있어요.") + " 최고 점수 " + store.quiz.best + "%</p>" +
        (qz.wrong.length ? '<ul class="review">' + qz.wrong.map((id) => '<li><a href="#' + esc(id) + '">' + termHtml(BYID.get(id).term) + "</a><p>" + esc(BYID.get(id).summary) + "</p></li>").join("") + "</ul>" : "") +
        '<div class="cta" style="margin-top:28px"><button type="button" class="btn primary" data-act="qstart">한 판 더 <kbd>Enter</kbd></button><button type="button" class="btn" data-act="qhome">설정으로</button></div></div>';
      announce("퀴즈 완료. " + n + "문제 중 " + qz.score + "개 맞혔어요. " + pct + "%, 최고 점수 " + store.quiz.best + "%");
    } else {
      const q = qz.qs[qz.i], t = BYID.get(q.id);
      if (q.kind !== "def") demo = t;
      const ask = q.kind === "def"
        ? '<div class="face-pad"><p class="ask">이 뜻에 맞는 용어는 뭘까요?</p><p class="def">' + mask(t.summary, t) + "</p></div>"
        : '<div class="face-pad"><p class="ask">이 그림에 맞는 용어는 뭘까요? 01이 적용 전, 02가 적용 후예요.</p></div><div class="quiz-viz"></div>';
      const opts = q.opts.map((id, k) => {
        const o = BYID.get(id);
        return '<button type="button" class="opt" data-pick="' + k + '"><span class="num">' + (k + 1) + '</span><span><span class="nm">' + termHtml(o.term) + "</span>" + (o.ko ? ' <span class="ko">' + esc(o.ko) + "</span>" : "") + "</span></button>";
      }).join("");
      body = '<div class="progress"><span>' + (qz.i + 1) + " / " + qz.qs.length + '</span><span class="bar" role="progressbar" aria-label="퀴즈 진행률" aria-valuemin="0" aria-valuemax="' + qz.qs.length + '" aria-valuenow="' + qz.i + '"><i style="width:' + Math.round(100 * qz.i / qz.qs.length) + '%"></i></span><span class="quiz-score">점수 ' + qz.score + "</span></div>" +
        '<div class="quiz-q">' + ask + "</div>" + '<div class="opts">' + opts + "</div>";
    }
    quizEl.innerHTML = '<div class="study"><h1>퀴즈</h1><p class="lead">뜻이나 그림을 보고 보기 네 개 중에서 맞는 용어를 골라요. 점수와 오답 기록은 이 브라우저에만 저장돼요.</p>' + body + "</div>";
    if (!qz.running) fieldChips($("#quizChips"), store.quiz.field, "data-qf");
    if (demo) viz.mount($(".quiz-viz", quizEl), demo.anim, { controls: true });
    if (focusTargets) restoreFocus(quizEl, focusTargets);
    else if (prev) restoreFocus(quizEl, prev);
  }
  function quizPick(k) {
    if (!qz.running || qz.i >= qz.qs.length || qz.picked >= 0) return;
    const q = qz.qs[qz.i], z = store.quiz, t = BYID.get(q.id);
    const ok = q.opts[k] === q.id;
    qz.picked = k; z.answered += 1;
    if (ok) { qz.score += 1; z.correct += 1; }
    else { qz.wrong.push(q.id); z.miss[q.id] = (z.miss[q.id] || 0) + 1; }
    if (qz.i + 1 === qz.qs.length) z.best = Math.max(z.best, Math.round(100 * qz.score / qz.qs.length));
    save();
    $(".quiz-score", quizEl).textContent = "점수 " + qz.score;
    const opts = $(".opts", quizEl);
    opts.querySelectorAll("[data-pick]").forEach((button, i) => {
      button.disabled = true;
      if (q.opts[i] === q.id) button.classList.add("right");
      else if (i === k) button.classList.add("wrong");
    });
    opts.insertAdjacentHTML("afterend", '<div class="feedback"><p>' + (ok ? "<strong>맞았어요.</strong> " : "<strong>틀렸어요.</strong> 정답은 " + termHtml(t.term) + ". ") + esc(t.summary) + '</p><button type="button" class="btn primary" data-act="qnext">' + (qz.i + 1 < qz.qs.length ? "다음" : "결과 보기") + " <kbd>Enter</kbd></button></div>");
    restoreFocus(quizEl, ['.feedback [data-act="qnext"]', "h1"]);
    announce(ok ? "맞았어요. " + t.summary : "틀렸어요. 정답은 " + t.term + ". " + t.summary);
  }

  const views = { list: $("#view-list"), term: termEl, cards: cardsEl, quiz: quizEl };
  const STICKY_CLEARANCE = 12;
  const topEl = $(".top"), toolbarEl = $(".toolbar");
  function syncStickyOffset() {
    let h = topEl.getBoundingClientRect().height;
    document.documentElement.style.setProperty("--top-height", h + "px");
    if (toolbarEl && !views.list.hidden) h += toolbarEl.getBoundingClientRect().height;
    document.documentElement.style.setProperty("--sticky-offset", Math.ceil(h) + STICKY_CLEARANCE + "px");
  }
  syncStickyOffset();
  if (typeof ResizeObserver === "function") {
    const stickyObserver = new ResizeObserver(syncStickyOffset);
    if (topEl) stickyObserver.observe(topEl);
    if (toolbarEl) stickyObserver.observe(toolbarEl);
  } else {
    window.addEventListener("resize", syncStickyOffset);
  }
  history.scrollRestoration = "manual";
  let routeSeq = 0, listReady = false, recentLoaded = false;
  function loadRecent() {
    if (recentLoaded) return;
    recentLoaded = true;
    getJSON("recent.json").then((recent) => {
      const rows = recent.map((a) => ROWS.get(a[0]) || addRow(a[0], a.slice(1)));
      renderFeature(rows[0]);
      if (state.view === "list") update();
    }).catch((e) => {
      recentLoaded = false;
      renderFeature(null);
      console.error(e);
    });
  }
  function initList() {
    const first = !listReady;
    if (first) {
      listReady = true;
      buildModel();
    }
    loadRecent();
    return first;
  }
  async function route() {
    const seq = ++routeSeq;
    let h = "";
    try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = ""; }
    let name = "list", rec = null;
    if (h === "/cards") name = "cards";
    else if (h === "/quiz") name = "quiz";
    else if (h && h !== "/") {
      rec = await loadTerm(h).catch((e) => { console.error(e); return null; });
      if (seq !== routeSeq) return;
      if (rec) name = "term";
    }
    if (state.view === "list" && name !== "list") state.listY = window.scrollY;
    ["term", "cards", "quiz"].forEach((v) => { if (v !== name) { viz.unmountAll(views[v]); views[v].innerHTML = ""; } });
    Object.keys(views).forEach((v) => { views[v].hidden = v !== name; });
    syncStickyOffset();
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === (name === "term" ? "list" : name)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const was = state.view, isInitial = !was; state.view = name;
    if (name === "list") {
      document.title = "WTF Words";
      if (was && was !== "list") window.scrollTo(0, state.listY);
      if (!isInitial) focusViewHeading(views[name], true);
      if (!initList()) update();
    } else {
      if (name === "term") renderTerm(rec);
      if (name === "cards") { document.title = "플래시카드 · WTF Words"; await cardsStart("", null); if (seq !== routeSeq) return; }
      if (name === "quiz") { document.title = "퀴즈 · WTF Words"; qz.running = false; renderQuiz(null); }
      window.scrollTo(0, 0);
      if (!isInitial) focusViewHeading(views[name]);
    }
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return; }
    const a = document.createElement("textarea"); a.value = text; a.style.position = "fixed"; a.style.left = "-9999px";
    document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove();
    if (!ok) throw new Error("copy failed");
  }
  const skipLink = $(".skip-link");
  if (skipLink) {
    skipLink.addEventListener("click", (e) => {
      const target = $("#main-content");
      if (!target) return;
      e.preventDefault();
      focusEl(target, { preventScroll: false });
    });
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest(".viz-controls")) return;
    const el = e.target.closest("[data-copy],[data-lf],[data-sort],[data-cf],[data-dir],[data-qf],[data-kind],[data-pick],[data-act]");
    const link = e.target.closest("a");
    if (!el || (link && el.contains(link))) return;
    const d = el.dataset;
    if (d.copy) {
      copyText(CUR && CUR.id === d.copy ? CUR.prompt : "")
        .then(() => { el.textContent = "복사했어요"; announce("복사했어요"); })
        .catch(() => { el.textContent = "복사 실패"; announce("복사 실패", "assertive"); })
        .finally(() => setTimeout(() => { if (el.isConnected) el.textContent = "복사"; }, 1400));
    } else if (d.lf) { state.field = d.lf; syncListControls(); buildModel("control"); }
    else if (d.sort) { state.sort = d.sort; syncListControls(); buildModel("control"); }
    else if (d.cf) { store.cards.field = d.cf; save(); cardsStart("", '[data-cf="' + d.cf + '"]'); }
    else if (d.dir) { store.cards.dir = d.dir; save(); fc.flipped = false; renderCards('[data-dir="' + d.dir + '"]'); }
    else if (d.qf) { store.quiz.field = d.qf; save(); renderQuiz('[data-qf="' + d.qf + '"]'); }
    else if (d.kind) { store.quiz.kind = d.kind; save(); renderQuiz('[data-kind="' + d.kind + '"]'); }
    else if (d.pick) quizPick(Number(d.pick));
    else if (d.act === "shortcuts") { store.shortcuts = !store.shortcuts; save(); syncShortcuts(); }
    else if (d.act === "onlynew") { store.cards.onlyNew = el.checked; save(); cardsStart("", '[data-act="onlynew"]'); }
    else if (d.act === "qstart") quizStart();
    else if (d.act === "qnext") { qz.i += 1; qz.picked = -1; renderQuiz(['.opt[data-pick="0"]', '.done [data-act="qstart"]', "h1"]); }
    else if (d.act === "qhome") { qz.running = false; renderQuiz(['[data-act="qstart"]', "h1"]); }
    else if (e.target.closest("a")) return;
    else if (d.act === "restart") cardsAct("restart", el.closest(".study-bar") ? '.study-bar [data-act="restart"]' : [".face-front .face-flip", '.study-bar [data-act="restart"]', "h1"]);
    else cardsAct(d.act);
  });
  let qTimer = 0;
  qEl.addEventListener("input", () => { clearTimeout(qTimer); clearTimeout(searchAnnounceTimer); qTimer = setTimeout(() => { state.q = qEl.value; buildModel("search"); }, 120); });
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const active = document.activeElement;
    const tag = active && active.tagName;
    if (active?.closest(".viz-controls") || /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || active?.isContentEditable) return;
    if (state.view === "list" && e.key === "/" && store.shortcuts) { e.preventDefault(); qEl.focus(); return; }
    if (state.view === "cards") {
      if ((e.key === " " || e.key === "Enter") && !isInteractive(active)) { e.preventDefault(); cardsAct(fc.order && fc.i >= fc.total ? "restart" : "flip"); }
      else if (e.key === "ArrowRight") cardsAct("known");
      else if (e.key === "ArrowLeft") cardsAct("again");
    }
    if (state.view === "quiz") {
      if (/^[1-4]$/.test(e.key) && store.shortcuts) quizPick(Number(e.key) - 1);
      else if (e.key === "Enter" && !isInteractive(active)) {
        e.preventDefault();
        if (!qz.running || qz.i >= qz.qs.length) quizStart();
        else if (qz.picked >= 0) { qz.i += 1; qz.picked = -1; renderQuiz(['.opt[data-pick="0"]', '.done [data-act="qstart"]', "h1"]); }
      }
    }
  });
  window.addEventListener("hashchange", route);

  const manifestReq = window.__manifestPromise || fetch("data/manifest.json", { cache: "no-cache" });
  delete window.__manifestPromise;
  manifestReq.then((r) => { if (!r.ok) throw new Error("manifest " + r.status); return r.json(); }).then((m) => {
    M = m; L.w = window.innerWidth;
    viz.configure(m.scenes);
    FIELDS = m.fields.map(({ id, ko, en }) => ({ id, ko, en }));
    $("#stats").innerHTML = "<div><dt>용어</dt><dd>" + M.total.toLocaleString("ko-KR") + "</dd></div><div><dt>분야</dt><dd>" + FIELDS.length + "</dd></div><div><dt>마지막 추가</dt><dd>" + esc(M.last.slice(5).replace("-", ".")) + "</dd></div>";
    fieldChips($("#fieldChips"), state.field, "data-lf");
    route();
  }).catch((err) => {
    listEl.innerHTML = '<p class="empty">용어 데이터를 불러오지 못했어요. 정적 서버로 열어 주세요. 로컬이라면 먼저 <code>node scripts/build.mjs</code>를 돌려야 해요.</p>';
    announce("용어 데이터를 불러오지 못했어요.", "assertive");
    console.error(err);
  });
})();
