#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import vm from "node:vm";

function makeClassList() {
  const s = new Set();
  return {
    add: (...a) => a.forEach((x) => s.add(x)),
    remove: (...a) => a.forEach((x) => s.delete(x)),
    contains: (x) => s.has(x)
  };
}

function makeEl(tag = "div") {
  let _innerHTML = "";
  const el = {
    tagName: tag.toUpperCase(),
    className: "",
    classList: makeClassList(),
    dataset: {},
    style: { _writes: 0, _h: "" },
    children: [],
    hidden: false,
    offsetHeight: 0,
    isConnected: true,
    set innerHTML(v) {
      _innerHTML = String(v);
      el.children = [];
      if (_innerHTML.includes('class="vlist')) {
        const vlist = makeEl("div");
        vlist.className = "vlist";
        const top = makeEl("div");
        const win = makeEl("div");
        const bot = makeEl("div");
        vlist.children = [top, win, bot];
        el.children = [vlist];
      }
    },
    get innerHTML() { return _innerHTML; },
    querySelector(sel) {
      if (sel === ".vlist") return el.children[0] || null;
      return makeEl("div");
    },
    getBoundingClientRect() { return { top: 200 - el._win.scrollY }; },
    append(...nodes) {
      for (const n of nodes) {
        if (n && n._frag) el.children.push(...n.children);
        else el.children.push(n);
      }
    },
    prepend(...nodes) {
      const add = [];
      for (const n of nodes) {
        if (n && n._frag) add.push(...n.children);
        else add.push(n);
      }
      el.children.unshift(...add);
    },
    remove() {},
    replaceWith() {},
    addEventListener() {},
    setAttribute() {},
    removeAttribute() {},
    closest() { return null; }
  };
  Object.defineProperty(el.style, "height", {
    get() { return el.style._h; },
    set(v) { el.style._h = v; el.style._writes++; }
  });
  return el;
}

function loadApp() {
  const raw = readFileSync(new URL("../assets/app.js", import.meta.url), "utf8");
  const stripped = raw
    .replace(/^import \* as viz from "\.\/viz\.js";\n/, "")
    .replace(
      /fetch\("data\/manifest\.json"[\s\S]*?\}\)\(\);\s*$/,
      "globalThis.__VLIST__ = { L, state, ROWS, setModel, bitAdd, offsetOf, buildBit, findSlot, measure, update, setSpacers, setFields: (f) => { FIELDS = f; }, setManifest: (m) => { M = m; } };\n})();\n"
    );

  const listeners = new Map();
  const scrollDeltas = [];
  const timers = new Map();
  let nextTimerId = 1;
  let now = 0;

  const win = {
    scrollY: 0,
    innerWidth: 1200,
    innerHeight: 900,
    scrollBy(dx, dy) { win.scrollY += dy; scrollDeltas.push(dy); },
    scrollTo(x, y) { win.scrollY = y; },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type) {
      for (const fn of listeners.get(type) || []) fn();
    }
  };

  const els = new Map();
  const getEl = (sel) => {
    if (!els.has(sel)) { const e = makeEl("div"); e._win = win; els.set(sel, e); }
    return els.get(sel);
  };

  const doc = {
    title: "",
    activeElement: null,
    querySelector: getEl,
    querySelectorAll: () => [],
    addEventListener() {},
    createElement(tag) { const e = makeEl(tag); e._win = win; return e; },
    createDocumentFragment() {
      const f = { _frag: true, children: [], append(...nodes) { f.children.push(...nodes); } };
      return f;
    }
  };

  const ctx = {
    window: win,
    document: doc,
    location: { hash: "" },
    history: { scrollRestoration: "auto" },
    localStorage: { getItem: () => null, setItem() {} },
    navigator: {},
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve([]) }),
    viz: { mount() {}, unmountAll() {} },
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    Float32Array,
    Float64Array,
    Int32Array,
    Promise,
    Error,
    setTimeout(fn, ms) {
      const id = nextTimerId++;
      timers.set(id, { fn, at: now + (ms || 0) });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    requestAnimationFrame(fn) { return ctx.setTimeout(fn, 16); }
  };

  vm.runInNewContext(stripped, ctx, { filename: "assets/app.js" });
  const api = ctx.__VLIST__;
  api.setFields([
    { id: "game-direction", ko: "게임연출", en: "Game Direction" },
    { id: "game-design", ko: "게임디자인", en: "Game Design" },
    { id: "frontend-ux", ko: "프론트엔드 UI/UX", en: "Frontend UI/UX" },
    { id: "game-ux", ko: "게임 UI/UX", en: "Game UI/UX" },
    { id: "backend", ko: "백엔드", en: "Backend" },
    { id: "misc", ko: "자유주제", en: "Misc" }
  ]);
  api.setManifest({ chunk: 100, total: 50000 });
  api.state.view = "list";
  api.L.w = win.innerWidth;

  function advanceTime(ms) {
    const target = now + ms;
    while (true) {
      let nextId = null, nextAt = Infinity;
      for (const [id, t] of timers) {
        if (t.at <= target && t.at < nextAt) { nextAt = t.at; nextId = id; }
      }
      if (nextId === null) break;
      const t = timers.get(nextId);
      timers.delete(nextId);
      now = t.at;
      t.fn();
    }
    now = target;
  }

  return { api, win, scrollDeltas, advanceTime, timers };
}

function refBuild(S, h, heads, est, hEst) {
  const e = est || 220;
  const off = new Float64Array(S + 1);
  for (let i = 0, y = 0; i < S; i++) {
    off[i] = y;
    y += h[i] || (heads.has(i) ? hEst : e);
    off[i + 1] = y;
  }
  return off;
}

function refFindSlot(off, S, y) {
  if (S <= 1) return 0;
  let lo = 0, hi = S - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (off[m] <= y) lo = m;
    else hi = m - 1;
  }
  return lo;
}

function makeGroups(totalSlots, numGroups) {
  if (totalSlots === 0) return [];
  if (numGroups === 0) return [{ f: null, n: totalSlots, at: (k) => k }];
  const gCount = Math.min(numGroups, Math.max(1, Math.floor(totalSlots / 2)));
  const terms = totalSlots - gCount;
  const base = Math.floor(terms / gCount);
  let rem = terms % gCount;
  const fields = ["game-direction", "game-design", "frontend-ux", "game-ux", "backend", "misc"];
  const groups = [];
  let ord = 0;
  for (let g = 0; g < gCount; g++) {
    const n = base + (rem > 0 ? 1 : 0);
    if (rem > 0) rem--;
    const start = ord;
    ord += n;
    groups.push({ f: { id: fields[g % fields.length] }, n, at: (k) => start + k });
  }
  return groups;
}

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function testEdgeCases() {
  const { api } = loadApp();
  const { L, setModel, offsetOf, findSlot } = api;

  setModel([]);
  assert.equal(L.S, 0);
  assert.equal(offsetOf(0), 0);
  assert.equal(findSlot(-10), 0);
  assert.equal(findSlot(0), 0);
  assert.equal(findSlot(500), 0);

  for (const size of [1, 2, 3, 4, 5, 7, 8, 9, 16, 17]) {
    setModel(makeGroups(size, size >= 4 ? 2 : 0));
    assert.equal(L.S, size);
    const ref = refBuild(L.S, L.h, L.heads, L.est, L.hEst);
    assert.equal(L.total, ref[L.S]);
    for (let i = 0; i <= L.S; i++) assert.equal(offsetOf(i), ref[i]);
    const ys = [-50, -1, 0, 1, ref[L.S] - 1, ref[L.S], ref[L.S] + 500];
    for (let i = 0; i < L.S; i++) ys.push(ref[i] - 1, ref[i], ref[i] + 1);
    for (const y of ys) {
      assert.equal(findSlot(y), refFindSlot(ref, L.S, y), `edge size=${size} y=${y}`);
    }
  }
}

function testScale(targetSlots) {
  const { api, win, scrollDeltas } = loadApp();
  const { L, ROWS, setModel, offsetOf, findSlot, measure } = api;
  const rng = makeRng(targetSlots * 31 + 7);

  L.est = 0;
  const groups = makeGroups(targetSlots, 6);
  setModel(groups);
  assert.equal(L.S, targetSlots);

  const checkAgainstRef = (label) => {
    const ref = refBuild(L.S, L.h, L.heads, L.est, L.hEst);
    assert.equal(L.total, ref[L.S], `${label}: total mismatch`);
    assert.equal(offsetOf(0), 0);
    assert.equal(offsetOf(L.S), ref[L.S]);
    const step = Math.max(1, Math.floor(L.S / 200));
    for (let i = 0; i <= L.S; i += step) {
      assert.equal(offsetOf(i), ref[i], `${label}: offsetOf(${i}) mismatch`);
    }
    for (let t = 0; t < 100; t++) {
      const idx = Math.floor(rng() * L.S);
      assert.equal(offsetOf(idx), ref[idx], `${label}: random offsetOf(${idx})`);
      for (const dy of [-1, 0, 1]) {
        const y = ref[idx] + dy;
        assert.equal(findSlot(y), refFindSlot(ref, L.S, y), `${label}: findSlot(${y})`);
      }
    }
    assert.equal(findSlot(-100), 0);
    assert.equal(findSlot(0), 0);
    assert.equal(findSlot(ref[L.S]), L.S - 1);
    assert.equal(findSlot(ref[L.S] + 10000), L.S - 1);
    return ref;
  };

  checkAgainstRef(`init-${targetSlots}`);

  for (let round = 0; round < 12; round++) {
    const refBefore = refBuild(L.S, L.h, L.heads, L.est, L.hEst);
    const start = Math.floor(rng() * Math.max(1, L.S - 20));
    const count = Math.min(20, L.S - start);
    L.a = start;
    L.b = start + count;
    L.nodes = [];
    for (let j = 0; j < count; j++) {
      const i = start + j;
      const isHead = L.heads.has(i);
      const h = isHead ? (80 + Math.floor(rng() * 30)) : (180 + Math.floor(rng() * 140));
      L.nodes.push({
        classList: { contains: () => false },
        dataset: {},
        offsetHeight: h,
        remove() {}
      });
    }
    const y = round === 0 ? 0 : Math.floor(refBefore[start] + 300);
    const expectedAnchor = refFindSlot(refBefore, L.S, Math.max(0, y));
    const expectedBefore = refBefore[expectedAnchor];

    scrollDeltas.length = 0;
    const prevEst = L.est;
    const changed = measure(y);
    assert.equal(changed, true);

    const refAfter = checkAgainstRef(`round-${round}-${targetSlots}`);
    const expectedDelta = refAfter[expectedAnchor] - expectedBefore;
    if (expectedDelta !== 0 && y > 0) {
      assert.equal(scrollDeltas.length, 1, `expected scrollBy once at round ${round}`);
      assert.equal(scrollDeltas[0], expectedDelta, `anchor delta mismatch at round ${round}`);
    } else {
      assert.equal(scrollDeltas.length, 0, `expected no scrollBy at round ${round}`);
    }
    if (round === 0) {
      assert.equal(prevEst, 0);
      assert.ok(L.est > 0, "L.est should be initialized after first measure");
    }
    assert.equal(L.top.style.height, refAfter[L.a] + "px");
    assert.equal(L.bot.style.height, (refAfter[L.S] - refAfter[L.b]) + "px");
  }
}

function testResizeDebounceAndHiddenView() {
  const { api, win, advanceTime } = loadApp();
  const { L, state, setModel, offsetOf } = api;

  L.est = 0;
  setModel(makeGroups(500, 6));
  L.h[10] = 350;
  L.est = 250;
  api.buildBit();
  const beforeTotal = L.total;

  win.innerWidth = 1000;
  win.dispatch("resize");
  advanceTime(60);
  assert.equal(L.est, 250, "resize should not fire before 120ms");

  win.innerWidth = 900;
  win.dispatch("resize");
  advanceTime(60);
  assert.equal(L.est, 250, "resize debounce timer should reset on new event");

  advanceTime(60);
  assert.equal(L.est, 0, "resize should fire after 120ms quiet period");
  assert.equal(L.h[10], 0, "L.h should be cleared on resize");
  assert.equal(L.w, 900);
  assert.notEqual(L.total, beforeTotal);

  L.h[10] = 340;
  L.est = 240;
  api.buildBit();
  state.view = "term";
  const prevNodesLen = L.nodes.length;
  win.innerWidth = 800;
  win.dispatch("resize");
  advanceTime(120);
  assert.equal(L.h[10], 0, "resize while hidden should still clear L.h");
  assert.equal(L.est, 0, "resize while hidden should still reset L.est");
  assert.equal(L.w, 800);
  assert.equal(L.nodes.length, prevNodesLen, "update() should return early while hidden");
  assert.equal(offsetOf(L.S), L.total);
}

function benchmark50k() {
  const { api } = loadApp();
  const { L, setModel, buildBit, measure } = api;

  L.est = 0;
  setModel(makeGroups(50000, 6));

  const buildSamples = [];
  for (let r = 0; r < 20; r++) {
    const t0 = performance.now();
    buildBit();
    buildSamples.push(performance.now() - t0);
  }
  buildSamples.sort((a, b) => a - b);
  const medianBuild = buildSamples[Math.floor(buildSamples.length / 2)];

  L.est = 225;
  buildBit();

  const rng = makeRng(42);
  const nodes = Array.from({ length: 24 }, () => ({
    classList: { contains: () => false },
    dataset: {},
    offsetHeight: 230,
    remove() {}
  }));
  L.nodes = nodes;

  for (let w = 0; w < 50; w++) {
    L.a = (w * 24) % 49900;
    L.b = L.a + 24;
    for (let j = 0; j < 24; j++) nodes[j].offsetHeight = 190 + ((w + j) % 80);
    measure(L.a * 225);
  }

  const fourPassSamples = [];
  for (let iter = 0; iter < 200; iter++) {
    const t0 = performance.now();
    for (let pass = 0; pass < 4; pass++) {
      L.a = Math.floor(rng() * 49900);
      L.b = L.a + 24;
      for (let j = 0; j < 24; j++) nodes[j].offsetHeight = 180 + Math.floor(rng() * 120);
      measure(L.a * 225);
    }
    fourPassSamples.push(performance.now() - t0);
  }
  fourPassSamples.sort((a, b) => a - b);
  const median4Pass = fourPassSamples[Math.floor(fourPassSamples.length / 2)];
  const avg4Pass = fourPassSamples.reduce((a, b) => a + b, 0) / fourPassSamples.length;

  console.log(`50,000-slot buildBit() median: ${medianBuild.toFixed(4)} ms`);
  console.log(`50,000-slot 4-pass incremental measure() median: ${median4Pass.toFixed(4)} ms, avg: ${avg4Pass.toFixed(4)} ms (baseline: 3.5764 ms, speedup: ${(3.5764 / median4Pass).toFixed(1)}x)`);
  assert.ok(median4Pass < 0.5, `expected 4-pass incremental update < 0.5 ms, got ${median4Pass.toFixed(4)} ms`);
}

testEdgeCases();
for (const n of [138, 1000, 10000, 50000]) testScale(n);
testResizeDebounceAndHiddenView();
benchmark50k();
console.log("All virtual list Fenwick tree tests passed.");
