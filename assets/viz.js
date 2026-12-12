(function () {
  "use strict";

  const BASE = document.currentScript ? document.currentScript.src : location.href;
  let mod3d = null;
  const load3d = () => mod3d || (mod3d = import(new URL("viz3d.js", BASE).href));

  const NS = "http://www.w3.org/2000/svg";
  const LOOP = 5200, IDLE = 600, PLAY = 3800;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const lerp = (a, b, x) => a + (b - a) * x;
  const on = (el, v) => { el.style.opacity = v ? "" : "0"; };
  const fade = (el, v) => { el.style.opacity = String(clamp(v)); };
  const mv = (el, x, y) => el.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")");
  const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
  const cls = (el, c) => { if (el.getAttribute("class") !== c) el.setAttribute("class", c); };

  function Draw(root) { this.root = root; }
  Draw.prototype.mk = function (tag, attrs) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    this.root.appendChild(el);
    return el;
  };
  Draw.prototype.g = function (c) { const g = this.mk("g", { class: c }); const d = new Draw(g); d.el = g; return d; };
  Draw.prototype.rect = function (x, y, w, h, c, r) { return this.mk("rect", { x, y, width: w, height: h, rx: r, class: c == null ? "ln" : c }); };
  Draw.prototype.line = function (x1, y1, x2, y2, c) { return this.mk("line", { x1, y1, x2, y2, class: c == null ? "ln" : c }); };
  Draw.prototype.circle = function (cx, cy, r, c) { return this.mk("circle", { cx, cy, r, class: c == null ? "ln" : c }); };
  Draw.prototype.path = function (d, c) { return this.mk("path", { d, class: c == null ? "ln" : c }); };
  Draw.prototype.text = function (x, y, s, c, anchor) {
    const el = this.mk("text", { x, y, class: c, "text-anchor": anchor || "start" });
    el.textContent = s == null ? "" : s;
    return el;
  };
  Draw.prototype.check = function (x, y, c) {
    const g = this.g(c || "acc"); g.path("M-4 0 L-1 3 L4 -3", ""); mv(g.el, x, y); return g.el;
  };
  Draw.prototype.cross = function (x, y, c) {
    const g = this.g(c || "ink"); g.path("M-3 -3 L3 3 M3 -3 L-3 3", ""); mv(g.el, x, y); return g.el;
  };
  Draw.prototype.cursor = function () {
    const g = this.g("cur"); g.path("M0 0 L0 11 L3 8 L5.5 12.5 L7.5 11.6 L5.2 7.2 L9 7.2 Z", "curp"); return g.el;
  };
  Draw.prototype.ring = function (c) { return this.circle(0, 0, 7, c || "acc"); };

  const AX = (t) => 14 + 172 * t;

  const P = {};

  P.jump = (d, p) => {
    const grace = p.grace || 0, v = 190, edge = 0.05 + (92 - 18) / v, press = p.press || 0.52;
    const gEnd = edge + grace * 0.016, ok = grace > 0 && press <= gEnd;
    d.line(10, 80, 92, 80, "ink"); d.line(134, 80, 192, 80, "ink");
    d.line(14, 102, 186, 102, "ln");
    if (grace) d.rect(AX(edge), 99, AX(gEnd) - AX(edge), 6, "accf soft");
    d.line(AX(edge), 98, AX(edge), 106, "ink");
    d.text(AX(edge) - 2, 115, "발판 끝", "t", "end");
    const pm = d.line(AX(press), 98, AX(press), 106, "acc");
    const pl = d.text(AX(press) + 2, 115, "점프", "t");
    const head = d.line(0, 98, 0, 106, "ln");
    const hero = d.rect(-5, -10, 10, 10, ok ? "accf" : "fill");
    const ring = d.ring();
    const res = d.text(100, 22, "", "ti", "middle");
    return (t) => {
      const run = (tt) => 18 + v * (Math.max(tt, 0.05) - 0.05);
      let x = run(t), y = 80;
      if (t > edge) {
        if (ok) {
          if (t < press) y = 80;
          else {
            const xp = run(press), land = 160, dur = (land - xp) / v, u = clamp((t - press) / dur);
            x = lerp(xp, land, u); y = 80 - 4 * 30 * u * (1 - u);
          }
        } else {
          y = 80 + 1500 * Math.pow(t - edge, 2);
        }
      }
      mv(hero, x, y);
      mv(head, AX(t), 0);
      on(pm, t >= press); on(pl, t >= press);
      const pr = seg(t, press, press + 0.08);
      ring.setAttribute("r", String(4 + 10 * pr)); fade(ring, t >= press ? 1 - pr : 0);
      ring.setAttribute("cx", String(run(Math.min(t, press)))); ring.setAttribute("cy", String(ok ? 75 : 75 + (t > edge ? 1500 * Math.pow(Math.min(t, press) - edge, 2) : 0)));
      txt(res, t > 0.82 ? (ok ? "착지" : "추락") : t >= press && !ok ? "입력 무시" : "");
    };
  };

  P.buffer = (d, p) => {
    const N = p.frames || 20, lock = p.lock || 12, press = p.press || 8, buf = p.buffer || 0, again = p.retry || 17;
    const w = 172 / N, y = 72, buffered = buf > 0 && lock - press <= buf, fire = buffered ? lock : again;
    for (let i = 0; i < N; i++) d.rect(14 + i * w, y, w, 12, i < lock ? "hatch" : "ln");
    d.text(14, y - 5, "경직", "t");
    d.text(14 + lock * w + 2, y - 5, "입력 가능", "t");
    const ph = d.line(0, y - 2, 0, y + 14, "ink");
    const pDot = d.circle(14 + (press + 0.5) * w, y + 6, 3, buffered ? "accf" : "fill");
    const pX = d.cross(14 + (press + 0.5) * w, y + 22, "ink");
    const hold = d.line(14 + (press + 0.5) * w, y + 6, 14 + (press + 0.5) * w, y + 6, "acc");
    const r2 = d.circle(14 + (again + 0.5) * w, y + 6, 3, "fill");
    const hero = d.rect(40, 30, 12, 16, "fill");
    const slash = d.path("M54 34 Q76 30 88 42", buffered ? "acc w2" : "ink w2");
    slash.style.strokeDasharray = "60";
    const res = d.text(186, 38, "", "ti", "end");
    const fl = d.text(186, 50, "", "t", "end");
    return (t) => {
      const f = t * N;
      mv(ph, 14 + f * w, 0);
      on(pDot, f >= press);
      on(pX, !buffered && f >= press + 1.2);
      if (buffered) {
        hold.setAttribute("x2", String(14 + (Math.min(Math.max(f, press), lock) + 0.5) * w));
        on(hold, f >= press);
      } else on(hold, false);
      on(r2, !buffered && f >= again);
      const s = seg(f, fire, fire + 1.5);
      on(slash, f >= fire); slash.style.strokeDashoffset = String(60 * (1 - s));
      txt(res, f >= fire ? "공격" : f >= press && !buffered ? "입력 버려짐" : "");
      txt(fl, f >= fire ? fire + "프레임에 나감" : "");
    };
  };

  P.impact = (d, p) => {
    const hits = p.hits || 1;
    const fl = p.flash ? d.rect(0, 0, 200, 120, "flashbg") : null;
    const rays = p.flash ? d.g("flashln") : null;
    if (rays) for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7 + 0.2, r1 = 22 + (k % 3) * 6; rays.line(138 + r1 * Math.cos(a), 62 + r1 * Math.sin(a), 138 + 140 * Math.cos(a), 62 + 140 * Math.sin(a), ""); }
    const world = d.g();
    world.line(14, 78, 186, 78, "ln");
    const A = world.rect(0, -26, 16, 26, "fill");
    const B = world.rect(0, -26, 16, 26, "ink");
    const spark = world.path("M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z", "accf");
    const res = d.text(186, 20, "", "ti", "end");
    if (hits === 1) {
      const wind = p.windup ? 1 : 0, stop = (p.hitstop || 0) * 0.02, fx = p.fx || 0, sfx = p.sfx || 0;
      const c = 0.46, t2 = c + stop;
      d.line(14, 102, 186, 102, "ln");
      if (stop) { d.rect(AX(c), 99, AX(t2) - AX(c), 6, "accf"); d.text(AX(t2) + 3, 115, "정지 " + p.hitstop + "f", "ta"); }
      if (wind) { d.rect(AX(0.12), 99, AX(0.36) - AX(0.12), 6, "hatch"); d.text(AX(0.12), 115, "예비 동작", "t"); }
      const mk = [];
      if (p.marks) {
        [["판정", 0], ["이펙트", fx], ["소리", sfx]].forEach(([label, off], i) => {
          const x = AX(c + off);
          mk.push([d.line(x, 96, x, 108, off ? "ink" : "acc"), d.text(x, 92 - i * 0, "", "t", "middle"), c + off, label, i]);
        });
      }
      const head = d.line(0, 96, 0, 108, "ln");
      return (t) => {
        let ax = 40, bx = 130, bf = false;
        if (wind) {
          if (t < 0.12) ax = 40;
          else if (t < 0.36) ax = 40 - 14 * ease(seg(t, 0.12, 0.36));
          else if (t < c) ax = lerp(26, 116, ease(seg(t, 0.36, c)));
          else ax = 116;
        } else {
          ax = t < c - 0.03 ? 40 : t < c ? lerp(40, 116, seg(t, c - 0.03, c)) : 116;
        }
        if (t >= c && t < t2) bf = true;
        if (t >= t2) {
          bx = 130 + 22 * ease(seg(t, t2, t2 + 0.1));
          ax = lerp(116, 40, ease(seg(t, t2 + 0.12, t2 + 0.38)));
        }
        mv(A, ax - 2, 78); mv(B, bx, 78);
        cls(B, bf || (t >= c && t < c + 0.03) ? "fill" : "ink");
        const sx = c + fx;
        mv(spark, 131, 62);
        fade(spark, t >= sx && t < Math.max(sx, t2) + 0.08 ? 1 : 0);
        if (fl) {
          const fe = c + p.flash * 0.022, on1 = t >= c && t < fe, half = t < (c + fe) / 2;
          cls(fl, on1 ? (half ? "flashbg is-w" : "flashbg is-a") : "flashbg");
          fade(rays.el, on1 ? 1 : 0);
          cls(A, on1 ? "sil" : "fill"); cls(B, on1 ? "sil" : bf ? "fill" : "ink"); cls(spark, on1 ? "sil" : "accf");
        }
        mv(head, AX(t), 0);
        mk.forEach(([ln, lb, at, label, i]) => {
          txt(lb, label); lb.setAttribute("y", String(94 - 10 * i - 4)); on(ln, t >= at); on(lb, t >= at);
          lb.setAttribute("x", String(AX(at)));
        });
        txt(res, t >= t2 + 0.05 ? (p.result || "") : "");
      };
    }
    const power = p.power || Array(hits).fill(0.3), decay = p.decay || 1.1, trauma = p.shake === "trauma";
    const at = Array.from({ length: hits }, (_, i) => 0.14 + i * (0.6 / (hits - 1)));
    d.text(14, 104, trauma ? "trauma" : "세기", "t");
    d.rect(50, 98, 136, 8, "ln");
    const mfill = d.rect(50, 98, 0, 8, trauma ? "accf" : "fill");
    const level = (t) => {
      let tr = 0, last = 0;
      at.forEach((h, i) => { if (h <= t) { tr = Math.max(0, tr - decay * (h - last)); tr = Math.min(1, tr + power[i]); last = h; } });
      return Math.max(0, tr - decay * (t - last));
    };
    return (t) => {
      let jab = 0, flash = false, big = false, amp = 0;
      at.forEach((h, i) => {
        const u = t - h;
        if (u >= 0 && u < 0.05) { jab = 6; flash = true; big = power[i] >= 0.5; }
        if (!trauma && u >= 0 && u < 0.1) amp = 5;
      });
      const tr = level(t);
      if (trauma) amp = 16 * tr * tr;
      const sh = amp * Math.sin(t * 900), sv = amp * Math.cos(t * 730) * 0.5;
      mv(world.el, sh, sv);
      mv(A, 112 + jab, 78); mv(B, 130 + (flash ? (big ? 5 : 2) : 0), 78);
      cls(B, flash ? "fill" : "ink");
      mv(spark, 130, 70); fade(spark, flash ? 1 : 0); spark.setAttribute("transform", "translate(130 62) scale(" + (big ? 1.5 : 0.8) + ")");
      mfill.setAttribute("width", String(136 * (trauma ? tr : amp / 10)));
      txt(res, t > 0.82 ? (p.result || "") : "");
    };
  };

  P.latency = (d, p) => {
    const mode = p.mode || "wait", rtt = p.rtt || 0.4, fail = !!p.fail, off = !!p.offline;
    const c = 0.16, out = c + rtt / 2, back = c + rtt, online = 0.62;
    d.rect(10, 22, 92, 70, "box", 3);
    const cb = d.rect(20, 34, 10, 10, "ink", 1);
    d.line(36, 39, 88, 39, "ln"); d.rect(20, 52, 10, 10, "ln", 1); d.line(36, 57, 80, 57, "ln");
    const ck = d.check(25, 39, "acc w2");
    const status = d.text(20, 86, "", "t");
    d.rect(150, 34, 40, 34, "box", 3); d.text(170, 55, "서버", "t", "middle");
    const wire = d.line(102, 51, 150, 51, off ? "ln dash" : "ln");
    const wl = d.text(126, 45, off ? "오프라인" : "", "t", "middle");
    const pk = d.circle(0, 51, 3, "fill");
    const pX = d.cross(126, 51, "ink");
    const srv = d.text(170, 82, "", "t", "middle");
    let local = null, lpk = null;
    if (mode === "local") { local = d.rect(66, 60, 28, 12, "ln", 2); d.text(80, 69, "로컬", "t", "middle"); lpk = d.circle(0, 0, 2.5, "accf"); }
    const spin = d.path("M0 -6 A6 6 0 0 1 6 0", "ink");
    const cur = d.cursor();
    const ring = d.ring("ink");
    return (t) => {
      const cx = lerp(150, 25, ease(seg(t, 0.02, c - 0.02))), cy = lerp(110, 41, ease(seg(t, 0.02, c - 0.02)));
      mv(cur, cx, cy);
      const clicks = [c]; if (mode === "wait" && !off) clicks.push(c + rtt * 0.55);
      let rr = 0, ro = 0;
      clicks.forEach((k) => { const u = seg(t, k, k + 0.08); if (t >= k && u < 1) { rr = 4 + 8 * u; ro = 1 - u; } });
      ring.setAttribute("r", String(rr || 4)); mv(ring, 25, 39); fade(ring, ro);
      let checked = false, st = "", pkx = -20, pkOn = false, sv = "";
      if (mode === "local") {
        checked = t >= c;
        if (t >= c && t < c + 0.08) { mv(lpk, lerp(25, 80, seg(t, c, c + 0.08)), lerp(39, 66, seg(t, c, c + 0.08))); on(lpk, true); } else on(lpk, false);
        st = t >= c ? (t < online ? "로컬에 저장됨" : t < 0.82 ? "동기화 중" : "동기화 끝") : "";
        cls(wire, t >= online ? "ln" : "ln dash"); txt(wl, t >= online ? "온라인" : "오프라인");
        if (t >= online && t < 0.8) { pkOn = true; pkx = lerp(102, 150, seg(t, online, 0.8)); }
        sv = t >= 0.8 ? "반영" : "";
        on(pX, false);
      } else if (off) {
        if (t >= c && t < c + 0.14) { pkOn = true; pkx = lerp(102, 126, seg(t, c, c + 0.14)); }
        on(pX, t >= c + 0.14);
        st = t >= c ? (t < c + 0.2 ? "보내는 중" : "저장 안 됨") : "";
      } else {
        on(pX, false);
        if (t >= c && t < out) { pkOn = true; pkx = lerp(102, 150, seg(t, c, out)); }
        if (t >= out && t < back) { pkOn = true; pkx = lerp(150, 102, seg(t, out, back)); }
        sv = t >= out ? (fail ? "거절" : "OK") : "";
        if (mode === "optimistic") {
          checked = t >= c && !(fail && t >= back);
          st = t < c ? "" : t < back ? "반영됨" : fail ? "저장 실패 · 되돌림" : "저장됨";
        } else {
          checked = t >= back;
          st = t < c ? "" : t < back ? (mode === "spinner" ? "저장 중" : t > c + rtt * 0.55 ? "또 누름" : "…") : "저장됨";
        }
      }
      on(spin, mode === "spinner" && t >= c && t < back);
      mv(spin, 92, 39); spin.setAttribute("transform", "translate(92 39) rotate(" + ((t * 2000) % 360) + ")");
      on(ck, checked); on(pk, pkOn); mv(pk, pkx - 0, 0); pk.setAttribute("cx", "0");
      txt(status, st); txt(srv, sv);
    };
  };

  P.queue = (d, p) => {
    const policy = p.policy || "grow", cap = p.cap || 6, rate = p.rate || 14, outRate = p.out || 6, count = p.count || 40;
    const QX = 46, SW = 13, QY = 46;
    d.circle(22, 52, 8, "ink"); d.text(22, 72, "생산", "t", "middle");
    d.rect(QX - 2, QY - 2, cap * SW + 2, 16, "ln");
    const cons = d.rect(160, 42, 20, 20, "ink", 2); d.text(170, 72, "소비", "t", "middle");
    const items = [];
    for (let i = 0; i < count; i++) { const r = d.rect(0, 0, 10, 10, "fill"); r.style.opacity = "0"; items.push(r); }
    const marks = d.g();
    const res = d.text(186, 20, "", "ti", "end");
    const sub = d.text(186, 112, "", "t", "end");
    let mem = null, memF = null, back = null, backL = null;
    if (policy === "grow") { d.text(14, 104, "메모리", "t"); mem = d.rect(46, 98, 140, 8, "ln"); memF = d.rect(46, 98, 0, 8, "fill"); }
    if (policy === "block") { back = d.path("M168 38 Q100 8 26 40", "acc dash"); backL = d.text(98, 18, "속도를 낮춰", "ta", "middle"); }
    const doneMarks = [];
    function sim(t) {
      const q = [], done = [], drop = [];
      let next = 0.05, srv = null, n = 0, blocked = false;
      const stall = policy === "stall";
      for (let guard = 0; guard < 400; guard++) {
        const tA = n < count && next <= 0.86 ? next : Infinity;
        const tS = srv != null ? srv : Infinity;
        const te = Math.min(tA, tS);
        if (te > t || te === Infinity) break;
        if (tS <= tA) {
          const id = q.shift();
          done.push({ id, at: tS, ok: policy !== "settle" || id % 3 !== 1 });
          srv = q.length ? tS + 1 / outRate : null;
        } else {
          if (policy === "block" && q.length >= cap) { blocked = true; next = (srv != null ? srv : next) + 0.001; continue; }
          if (policy === "drop" && q.length >= cap) drop.push({ id: q.shift(), at: tA });
          q.push(n++);
          if (srv == null && !stall) srv = tA + 1 / outRate;
          next = tA + 1 / rate;
        }
      }
      return { q, done, drop, blocked: blocked && q.length >= cap - 1 };
    }
    return (t) => {
      const s = sim(t);
      items.forEach((r) => (r.style.opacity = "0"));
      s.q.forEach((id, k) => {
        const r = items[id]; r.style.opacity = "1";
        const row = Math.floor(k / cap), col = k % cap;
        mv(r, QX + col * SW, QY - row * 13);
        cls(r, row > 0 ? "ink" : "fill");
      });
      s.done.forEach((o) => {
        const u = seg(t, o.at, o.at + 0.06);
        if (u < 1) { const r = items[o.id]; r.style.opacity = String(1 - u); mv(r, lerp(QX, 165, u), QY); }
      });
      s.drop.forEach((o) => {
        const u = seg(t, o.at, o.at + 0.1);
        if (u < 1) { const r = items[o.id]; r.style.opacity = String(1 - u); mv(r, QX - 6, QY + 30 * u); }
      });
      if (memF) {
        const used = clamp(s.q.length / (cap * 3));
        memF.setAttribute("width", String(140 * used));
        txt(res, used >= 1 ? "메모리 부족" : "");
      }
      if (back) { on(back, s.blocked); on(backL, s.blocked); txt(res, ""); }
      if (policy === "stall") {
        txt(res, t > 0.4 ? "계속 대기" : "");
        txt(sub, t > 0.6 ? "끝나지도, 실패하지도 않음" : "");
        cls(cons, "ln dash");
      }
      if (policy === "settle") {
        while (doneMarks.length < s.done.length) {
          const i = doneMarks.length, o = s.done[i];
          const x = 146 + (i % 5) * 10, y = 88;
          doneMarks.push(o.ok ? marks.check(x, y, "acc") : marks.cross(x, y, "ink"));
        }
        while (doneMarks.length > s.done.length) doneMarks.pop().remove();
        const ok = s.done.filter((o) => o.ok).length;
        txt(sub, s.done.length ? "완료 " + ok + " · 실패 " + (s.done.length - ok) : "");
      }
      if (policy === "block") txt(sub, s.blocked ? "생산자 대기" : "");
      if (policy === "drop") txt(sub, s.drop.length ? "오래된 것 " + s.drop.length + "개 버림" : "");
    };
  };

  P.retry = (d, p) => {
    const key = !!p.key;
    d.rect(10, 38, 34, 24, "box", 3); d.text(27, 53, "앱", "t", "middle");
    d.rect(156, 38, 34, 24, "box", 3); d.text(173, 53, "서버", "t", "middle");
    d.line(44, 50, 156, 50, "ln");
    const pk = d.g(); pk.circle(0, 0, 3, "fill"); const chip = pk.text(0, -6, key ? "key a1f" : "", "ta", "middle");
    const lost = d.cross(100, 50, "ink");
    const to = d.text(27, 30, "", "t", "middle");
    const row1 = d.text(188, 78, "청구 ₩9,900", "t", "end");
    const row2 = d.text(188, 90, "청구 ₩9,900", "ti", "end");
    const same = d.text(188, 90, "같은 키: 저장된 응답", "ta", "end");
    const res = d.text(14, 112, "", "ti");
    void chip;
    return (t) => {
      let x = null;
      if (t >= 0.05 && t < 0.22) x = lerp(44, 156, seg(t, 0.05, 0.22));
      else if (t >= 0.26 && t < 0.35) x = lerp(156, 100, seg(t, 0.26, 0.35));
      else if (t >= 0.5 && t < 0.65) x = lerp(44, 156, seg(t, 0.5, 0.65));
      else if (t >= 0.68 && t < 0.83) x = lerp(156, 44, seg(t, 0.68, 0.83));
      on(pk.el, x != null); if (x != null) mv(pk.el, x, 50);
      on(lost, t >= 0.35 && t < 0.6);
      txt(to, t >= 0.42 && t < 0.5 ? "시간 초과" : t >= 0.5 && t < 0.6 ? "재시도" : t >= 0.83 ? "받음" : "");
      on(row1, t >= 0.23);
      on(row2, !key && t >= 0.66); on(same, key && t >= 0.66);
      txt(res, t >= 0.86 ? (key ? "청구 1번" : "청구 2번") : "");
    };
  };

  P.lock = (d, p) => {
    const crossed = p.order === "crossed";
    const pos = { A: [36, 34], B: [36, 86], R1: [150, 34], R2: [150, 86] };
    const edge = {};
    ["A-R1", "A-R2", "B-R1", "B-R2"].forEach((k) => {
      const [w, r] = k.split("-");
      edge[k] = d.line(pos[w][0] + 9, pos[w][1], pos[r][0] - 11, pos[r][1], "ink");
    });
    d.circle(36, 34, 9, "ink"); d.text(36, 37, "A", "ti", "middle");
    d.circle(36, 86, 9, "ink"); d.text(36, 89, "B", "ti", "middle");
    d.rect(139, 24, 22, 20, "box", 2); d.text(150, 37, "R1", "ti", "middle");
    d.rect(139, 76, 22, 20, "box", 2); d.text(150, 89, "R2", "ti", "middle");
    const la = d.text(36, 18, "", "t", "middle"), lb = d.text(36, 110, "", "t", "middle");
    const res = d.text(186, 62, "", "ti", "end");
    const plan = crossed
      ? [[0.12, "A-R1", "hold"], [0.2, "B-R2", "hold"], [0.36, "A-R2", "wait"], [0.44, "B-R1", "wait"]]
      : [[0.12, "A-R1", "hold"], [0.2, "B-R1", "wait"], [0.34, "A-R2", "hold"], [0.52, "A-R1", "off"], [0.52, "A-R2", "off"], [0.56, "B-R1", "hold"], [0.66, "B-R2", "hold"], [0.82, "B-R1", "off"], [0.82, "B-R2", "off"]];
    return (t) => {
      const st = {};
      plan.forEach(([at, k, s]) => { if (t >= at) st[k] = s; });
      Object.keys(edge).forEach((k) => {
        const s = st[k];
        on(edge[k], s === "hold" || s === "wait");
        cls(edge[k], s === "wait" ? "ink dash" : crossed ? "ink" : "acc");
      });
      if (crossed) {
        txt(la, t >= 0.36 ? "R2 기다림" : ""); txt(lb, t >= 0.44 ? "R1 기다림" : "");
        txt(res, t >= 0.55 ? "둘 다 멈춤" : "");
      } else {
        txt(la, t >= 0.52 ? "끝" : t >= 0.12 ? "R1 → R2" : "");
        txt(lb, t >= 0.82 ? "끝" : t >= 0.56 ? "R1 → R2" : t >= 0.2 ? "R1 기다림" : "");
        txt(res, t >= 0.85 ? "둘 다 끝남" : "");
      }
    };
  };

  P["layout-shift"] = (d, p) => {
    const reserve = !!p.reserve, H = 30, adT = 0.46;
    d.rect(40, 6, 120, 108, "box", 3);
    d.line(52, 18, 120, 18, "ink");
    const slot = reserve ? d.rect(52, 26, 96, H - 4, "ln dash") : null;
    const ad = d.g(); ad.rect(52, 26, 96, H - 4, "fill soft2"); ad.text(100, 42, "광고", "t", "middle");
    const body = d.g();
    body.rect(52, 30, 48, 14, "acc", 2); body.text(76, 40, "구매", "ta", "middle");
    body.line(52, 54, 148, 54, "ln"); body.line(52, 62, 140, 62, "ln"); body.line(52, 70, 146, 70, "ln");
    const cur = d.cursor();
    const ring = d.ring("ink");
    const res = d.text(100, 108, "", "ti", "middle");
    return (t) => {
      const adU = ease(seg(t, adT, adT + 0.05));
      const off = reserve ? H : H * adU;
      mv(body.el, 0, off);
      fade(ad.el, seg(t, adT, adT + 0.04));
      if (slot) fade(slot, 1 - seg(t, adT, adT + 0.04));
      const target = reserve ? 37 + H : 37;
      mv(cur, lerp(178, 76, ease(seg(t, 0.08, 0.5))), lerp(110, target, ease(seg(t, 0.08, 0.5))));
      const u = seg(t, 0.6, 0.68); ring.setAttribute("r", String(4 + 8 * u)); mv(ring, 76, target); fade(ring, t >= 0.6 ? 1 - u : 0);
      txt(res, t >= 0.64 ? (reserve ? "구매 눌림" : "광고 눌림") : "");
    };
  };

  P.reveal = (d, p) => {
    const step = p.mode === "step";
    d.rect(14, 8, 172, 104, "box", 3);
    const cur = d.cursor();
    const res = d.text(178, 106, "", "ti", "end");
    if (!step) {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
        d.line(22 + c * 41, 20 + r * 12, 38 + c * 41, 20 + r * 12, "ln");
        d.rect(40 + c * 41, 16 + r * 12, 16, 7, "ln", 1);
      }
      const pts = [[60, 30], [140, 70], [100, 46], [170, 90], [60, 82], [120, 22], [90, 60]];
      return (t) => {
        const k = t * (pts.length - 1), i = Math.min(Math.floor(k), pts.length - 2), u = ease(k - i);
        mv(cur, lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u));
        txt(res, t > 0.75 ? "어디부터?" : "");
      };
    }
    const fills = [];
    ["이름", "이메일", "플랜"].forEach((label, i) => {
      d.text(24, 28 + i * 20, label, "t");
      d.rect(70, 20 + i * 20, 100, 12, "ink", 2);
      fills.push(d.line(74, 26 + i * 20, 74, 26 + i * 20, "acc w2"));
    });
    d.text(24, 92, "고급 설정 ▸", "t");
    const btn = d.rect(130, 82, 40, 14, "acc", 2); d.text(150, 92, "저장", "ta", "middle");
    void btn;
    const way = [[178, 112], [120, 26], [120, 46], [120, 66], [150, 89]];
    return (t) => {
      const k = clamp(t / 0.8) * (way.length - 1), i = Math.min(Math.floor(k), way.length - 2), u = ease(k - i);
      mv(cur, lerp(way[i][0], way[i + 1][0], u), lerp(way[i][1], way[i + 1][1], u));
      fills.forEach((ln, j) => ln.setAttribute("x2", String(74 + 60 * seg(t, 0.2 + j * 0.2, 0.3 + j * 0.2))));
      txt(res, t > 0.82 ? "" : "");
    };
  };

  P.scent = (d, p) => {
    const labels = p.labels || ["여기", "더 보기", "자세히"], target = p.target != null ? p.target : -1;
    d.rect(14, 8, 172, 104, "box", 3);
    const rows = labels.map((l, i) => {
      const g = d.g();
      g.text(26, 32 + i * 24, l, target === i ? "ti" : "t");
      g.text(172, 32 + i * 24, "→", "t", "end");
      const u = g.line(26, 36 + i * 24, 26 + l.length * 8, 36 + i * 24, "acc");
      return u;
    });
    const cur = d.cursor();
    const res = d.text(178, 106, "", "ti", "end");
    const way = target < 0 ? [[178, 112], [40, 30], [40, 54], [40, 78], [196, 70]] : [[178, 112], [60, 30], [60, 30]];
    return (t) => {
      const k = clamp(t / 0.8) * (way.length - 1), i = Math.min(Math.floor(k), way.length - 2), u = ease(k - i);
      mv(cur, lerp(way[i][0], way[i + 1][0], u), lerp(way[i][1], way[i + 1][1], u));
      rows.forEach((ln, j) => on(ln, target === j && t > 0.42));
      txt(res, t > 0.82 ? (target < 0 ? "그냥 나감" : "한 번에 찾음") : "");
    };
  };

  P.degrade = (d, p) => {
    const iso = !!p.isolate, failT = 0.4;
    const page = d.g();
    page.rect(20, 8, 160, 6, "ln", 1);
    const mods = [["검색", 20, 12], ["추천", 36, 22], ["결제", 62, 14]].map(([n, y, h]) => {
      const g = page.g(); const r = g.rect(20, y, 160, h, "ink", 2); const l = g.text(28, y + h / 2 + 3, n, "t"); return { g, r, l, y, h };
    });
    const rec = mods[1], pay = mods[2];
    const rx = d.cross(166, rec.y + 11, "ink"); const rl = d.text(158, rec.y + 14, "", "t", "end");
    const big = d.text(100, 54, "500", "big", "middle");
    const res = d.text(186, 112, "", "ti", "end");
    let bolt = null, metric = null, clock = null;
    if (p.inject) { bolt = d.g(); bolt.path("M0 -6 L-3 1 L1 1 L-2 8 L5 -1 L1 -1 L3 -6 Z", "accf"); bolt.text(6, -8, p.inject, "ta"); }
    if (p.guard) { d.line(20, 88, 180, 88, "ln dash"); d.text(20, 86, "중단선", "t"); metric = d.path("", "ink"); }
    if (p.clock) clock = d.text(180, 8, p.clock, "ta", "end");
    return (t) => {
      const f = t >= failT;
      on(rx, f); txt(rl, f ? "타임아웃" : "");
      if (bolt) { mv(bolt.el, lerp(4, 16, seg(t, 0.25, failT)), rec.y + 11); fade(bolt.el, t >= 0.25 ? 1 : 0); }
      if (clock) on(clock, t >= failT - 0.05);
      if (!iso) {
        const u = seg(t, 0.5, 0.58);
        fade(page.el, 1 - 0.85 * u); fade(big, u); on(rx, f && u < 1); txt(rl, f && u < 1 ? "타임아웃" : "");
        txt(res, t > 0.6 ? "전부 멈춤" : "");
      } else {
        const u = seg(t, 0.5, 0.58);
        fade(rec.g.el, 1 - 0.8 * u); on(rx, f && u < 0.5); txt(rl, f && u < 0.5 ? "타임아웃" : "");
        cls(pay.r, t >= 0.58 ? "acc" : "ink"); cls(pay.l, t >= 0.58 ? "ta" : "t");
        fade(big, 0);
        txt(res, t > 0.62 ? "추천만 빠짐" : "");
      }
      if (metric) {
        let s = "";
        for (let x = 0; x <= clamp(t) * 160; x += 4) {
          const y = 98 - 2 * Math.sin(x * 0.2) - (x > 64 ? 3 : 0);
          s += (s ? " L" : "M") + (20 + x).toFixed(1) + " " + y.toFixed(1);
        }
        metric.setAttribute("d", s);
      }
    };
  };

  P.rollout = (d, p) => {
    const all = !p.killswitch, n = 48, pick = all ? n : Math.max(1, Math.round(n * (p.percent || 0.02)));
    const dots = [];
    for (let i = 0; i < n; i++) {
      const x = 30 + (i % 12) * 12, y = 34 + Math.floor(i / 12) * 14;
      const g = d.g(); const c = g.circle(x, y, 3.2, "ink"); const xx = g.g("ink"); xx.path("M" + (x - 2.5) + " " + (y - 2.5) + " L" + (x + 2.5) + " " + (y + 2.5) + " M" + (x + 2.5) + " " + (y - 2.5) + " L" + (x - 2.5) + " " + (y + 2.5), "");
      dots.push({ c, x: xx.el });
    }
    const sw = d.rect(156, 8, 26, 12, all ? "ln" : "ink", 6); const knob = d.circle(0, 14, 4, all ? "fill" : "accf");
    d.text(150, 17, all ? "" : "플래그", "t", "end");
    const bar = d.rect(30, 96, 0, 4, "fill"); const barL = d.text(30, 112, "", "t");
    const res = d.text(186, 112, "", "ti", "end");
    void sw;
    return (t) => {
      const dep = t >= 0.2, bug = t >= 0.42, kill = !all && t >= 0.52, rb = all ? seg(t, 0.5, 0.92) : 0;
      dots.forEach((o, i) => {
        const live = dep && i < pick && !kill && !(all && rb >= 1);
        cls(o.c, live ? (all ? "fill" : "accf") : "ink");
        on(o.x, live && bug);
      });
      mv(knob, kill ? 162 : 176, 0); if (all) on(knob, false);
      bar.setAttribute("width", String(144 * rb)); on(bar, all && t >= 0.5);
      txt(barL, all && t >= 0.5 && rb < 1 ? "롤백 배포 중" : "");
      txt(res, all ? (t >= 0.42 && rb < 1 ? "전원 영향" : t >= 0.92 ? "복구" : "") : t >= 0.52 ? "끔 · 영향 " + pick + "명" : "");
    };
  };

  P.branch = (d, p) => {
    const br = !!p.branches, xs = [40, 100, 160];
    d.line(14, 20, 186, 20, "ink"); d.text(14, 14, "main", "t");
    const prs = xs.map((x, i) => { d.circle(x, 100, 6, "ink"); d.text(x, 116, "PR" + (i + 1), "t", "middle"); return x; });
    const res = d.text(186, 14, "", "ti", "end");
    if (!br) {
      d.rect(76, 46, 48, 20, "box", 2); d.text(100, 59, "staging", "t", "middle");
      const ls = prs.map((x) => d.line(x, 94, 100, 66, "ln"));
      const xMark = d.cross(132, 56, "ink");
      const bad = [d.cross(52, 82, "ink"), d.cross(148, 82, "ink")];
      return (t) => {
        cls(ls[1], t >= 0.3 ? "acc" : "ln");
        on(xMark, t >= 0.45); bad.forEach((b) => on(b, t >= 0.58));
        cls(ls[0], t >= 0.58 ? "ln dash" : "ln"); cls(ls[2], t >= 0.58 ? "ln dash" : "ln");
        txt(res, t >= 0.6 ? "다 같이 깨짐" : t >= 0.3 ? "PR2 마이그레이션" : "");
      };
    }
    const forks = xs.map((x) => { const l = d.path("M" + (x - 16) + " 20 Q" + x + " 20 " + x + " 46", "ln"); const b = d.rect(x - 24, 46, 48, 18, "box", 2); d.line(x, 64, x, 94, "ln"); return { l, b }; });
    const lb = xs.map((x) => d.text(x, 58, "브랜치", "t", "middle"));
        return (t) => {
      forks.forEach((f, i) => { const u = seg(t, 0.08 + i * 0.06, 0.2 + i * 0.06); fade(f.l, u); fade(f.b, u); fade(lb[i], u); });
      cls(forks[1].b, t >= 0.36 ? "acc" : "box"); cls(lb[1], t >= 0.36 ? "ta" : "t"); txt(lb[1], t >= 0.36 ? "스키마 변경" : "브랜치");
      txt(res, t >= 0.62 ? "main 그대로" : "");
    };
  };

  P.edge = (d, p) => {
    const e = !!p.edge, ys = [26, 60, 94];
    ys.forEach((y) => d.circle(18, y, 5, "ink"));
    d.rect(166, 48, 24, 24, "box", 2); d.text(178, 84, "오리진", "t", "middle");
    if (e) ys.forEach((y) => d.path("M56 " + (y - 6) + " L62 " + y + " L56 " + (y + 6) + " L50 " + y + " Z", "acc"));
    if (e) d.text(56, 12, "엣지", "ta", "middle");
    const pks = ys.map(() => d.circle(0, 0, 2.5, e ? "accf" : "fill"));
    const ms = ys.map((y) => d.text(28, y - 8, "", "t"));
    const plan = e
      ? [{ far: 56, go: 0.1, dur: 0.12, ms: "12ms" }, { far: 56, go: 0.18, dur: 0.12, ms: "14ms" }, { far: 166, go: 0.26, dur: 0.5, ms: "미스 190ms" }]
      : [{ far: 166, go: 0.08, dur: 0.5, ms: "180ms" }, { far: 166, go: 0.16, dur: 0.5, ms: "175ms" }, { far: 166, go: 0.24, dur: 0.5, ms: "190ms" }];
    return (t) => {
      plan.forEach((o, i) => {
        const u = seg(t, o.go, o.go + o.dur), y0 = ys[i];
        const x = u < 0.5 ? lerp(23, o.far, u * 2) : lerp(o.far, 23, (u - 0.5) * 2);
        const y = u < 0.5 ? lerp(y0, o.far > 100 ? 60 : y0, u * 2) : lerp(o.far > 100 ? 60 : y0, y0, (u - 0.5) * 2);
        mv(pks[i], x, y); pks[i].setAttribute("cx", "0"); on(pks[i], t >= o.go && u < 1);
        txt(ms[i], u >= 1 ? o.ms : "");
      });
    };
  };

  P.signal = (d, p) => {
    const det = !!p.detect;
    d.line(14, 96, 186, 96, "ln");
    const yAt = (x) => 74 + 3 * Math.sin(x * 41) + 2 * Math.sin(x * 97) - 12 * Math.exp(-Math.pow((x - 0.35) / 0.025, 2)) - 34 * Math.exp(-Math.pow((x - 0.72) / 0.03, 2)) - 6 * x;
    if (det) {
      d.rect(AX(0.3), 20, AX(0.4) - AX(0.3), 76, "soft2"); d.text(AX(0.3), 106, "배포 +10분", "t");
      d.line(14, 56, 186, 56, "ln dash"); d.text(186, 52, "기준선", "t", "end");
    }
    const line = d.path("", "ink");
    const dot = d.circle(AX(0.72), yAt(0.72), 4, "acc");
    const res = d.text(186, 18, "", "ti", "end");
    return (t) => {
      let s = "";
      for (let x = 0; x <= t + 1e-6; x += 0.01) s += (s ? " L" : "M") + AX(x).toFixed(1) + " " + yAt(x).toFixed(1);
      line.setAttribute("d", s);
      on(dot, det && t >= 0.72);
      txt(res, det ? (t >= 0.72 ? "알림 1건" : "") : t >= 0.85 ? "알림 0건" : "");
    };
  };

  P.trace = (d, p) => {
    const spans = p.spans ? (p.spanList || [["auth", 0, 0.04], ["db", 0.04, 0.14], ["card-api", 0.14, 0.93, 1], ["render", 0.93, 1]]) : null;
    d.text(14, 14, p.title || "POST /pay  1.8s", "ti");
    const bar = d.rect(14, 22, 0, 10, "fill");
    const res = d.text(186, 112, "", "ti", "end");
    if (!spans) {
      const q = d.text(100, 70, "?", "big", "middle");
      return (t) => { bar.setAttribute("width", String(172 * seg(t, 0, 0.6))); fade(q, seg(t, 0.6, 0.7)); txt(res, t > 0.7 ? "어디가 느린지 모름" : ""); };
    }
    const rows = spans.map(([n, a, b, hot], i) => {
      const r = d.rect(AX(a), 42 + i * 16, Math.max(2, AX(b) - AX(a)), 8, hot ? "accf" : "ink");
      const right = AX(b) + 3 + n.length * 5.2 > 196;
      const l = d.text(hot ? AX(a) + 3 : right ? AX(a) - 3 : AX(b) + 3, hot ? 40 + i * 16 : 49 + i * 16, n, hot ? "ta" : "t", !hot && right ? "end" : "start");
      return { r, l, at: 0.08 + i * 0.14 };
    });
    return (t) => {
      bar.setAttribute("width", String(172 * seg(t, 0, 0.5)));
      rows.forEach((o) => { fade(o.r, seg(t, o.at, o.at + 0.06)); fade(o.l, seg(t, o.at, o.at + 0.06)); });
      txt(res, t > 0.7 ? "병목: card-api" : "");
    };
  };

  P.ledger = (d, p) => {
    const mode = p.mode || "overwrite";
    const res = d.text(186, 112, "", "ti", "end");
    if (mode === "overwrite" || mode === "audit") {
      d.rect(14, 12, 172, 20, "box", 2); d.text(22, 25, "plan", "t");
      const v = d.text(178, 25, "Pro", "ti", "end");
      const q = d.text(100, 70, "누가? 언제?", "t", "middle");
      const logs = [];
      if (mode === "audit") {
        d.text(14, 46, "log", "t");
        logs.push(d.text(14, 60, "11-02 lee   Free → Pro", "t"));
        logs.push(d.text(14, 74, "12-04 kim   Pro → Free", "ta"));
      }
      return (t) => {
        txt(v, t >= 0.36 ? "Free" : "Pro"); cls(v, t >= 0.36 && t < 0.42 ? "ta" : "ti");
        on(q, mode === "overwrite" && t >= 0.62);
        if (logs[1]) fade(logs[1], seg(t, 0.38, 0.46));
        txt(res, mode === "audit" && t >= 0.6 ? "kim, 14:02" : "");
      };
    }
    const evs = p.events || [["+50,000", "입금", 50000], ["−20,000", "결제", -20000], ["+15,000", "환불", 15000]];
    d.rect(126, 12, 60, 22, "box", 2); d.text(132, 26, "잔액", "t");
    const bal = d.text(180, 26, "0", "ti", "end");
    if (mode === "overwrite-events") {
      const q = d.text(100, 70, "왜 이 금액?", "t", "middle");
      return (t) => {
        let s = 0; evs.forEach((e, i) => { if (t >= 0.15 + i * 0.2) s += e[2]; });
        txt(bal, s.toLocaleString("en-US")); on(q, t >= 0.75);
      };
    }
    const rows = evs.map((e, i) => { const g = d.g(); g.text(14, 26 + i * 16, String(i + 1), "t"); g.text(26, 26 + i * 16, e[0] + " " + e[1], "ti"); return g.el; });
    const cur = d.rect(10, 0, 106, 14, "acc", 2);
    const arrow = d.text(120, 26, "→", "t");
    return (t) => {
      let s = 0, upto = evs.length;
      if (t >= 0.72) upto = 2;
      rows.forEach((r, i) => fade(r, seg(t, 0.12 + i * 0.16, 0.18 + i * 0.16)));
      evs.forEach((e, i) => { if (t >= 0.12 + i * 0.16 && i < upto) s += e[2]; });
      txt(bal, s.toLocaleString("en-US"));
      on(cur, t >= 0.72); mv(cur, 0, 16 + (upto - 1) * 16);
      on(arrow, t >= 0.12);
      txt(res, t >= 0.72 ? "2번 시점으로 재생" : "");
    };
  };

  P.filter = (d, p) => {
    const items = p.items || [{ t: "GET /me" }, { t: "a@b.com", s: 1 }, { t: "Bearer eyJ", s: 1 }, { t: "200 OK" }];
    const f = !!p.filter, drop = p.action === "drop", sink = p.sink || "로그";
    d.rect(118, 10, 70, 92, "box", 3); d.text(153, 113, sink, "t", "middle");
    if (f) { d.line(104, 10, 104, 102, "acc dash"); d.text(104, 113, p.gate || "필터", "ta", "middle"); }
    const els = items.map((it, i) => {
      const g = d.g(); const label = g.text(0, 0, it.t, it.s ? "ti" : "t"); return { g: g.el, label, it, y: 24 + i * 22, at: 0.08 + i * 0.16 };
    });
    const res = d.text(14, 113, "", "ti");
    return (t) => {
      let leaked = 0;
      els.forEach((o) => {
        const u = ease(seg(t, o.at, o.at + 0.16));
        const x = lerp(14, 124, u);
        mv(o.g, x, o.y);
        const passed = f && x > 104;
        if (o.it.s && passed) {
          if (drop) { fade(o.g, 1 - seg(x, 104, 118)); }
          else { txt(o.label, "▒▒▒▒▒"); cls(o.label, "ta"); }
        } else { fade(o.g, 1); txt(o.label, o.it.t); cls(o.label, o.it.s ? "ti" : "t"); }
        if (o.it.s && u >= 1 && !f) leaked++;
      });
      txt(res, f ? (t > 0.8 ? p.done || (drop ? "비밀은 빠짐" : "가린 채 남음") : "") : leaked ? (p.left || "그대로 남음") + " " + leaked + "건" : "");
    };
  };

  P.gate = (d, p) => {
    const z = !!p.authz;
    d.line(62, 16, 62, 104, "ink"); d.text(62, 12, "로그인", "t", "middle");
    d.rect(146, 18, 42, 22, "box", 2); d.text(167, 32, "내 문서", "t", "middle");
    const other = d.rect(146, 80, 42, 22, "box", 2); d.text(167, 94, "남의 청구서", "t", "middle");
    if (z) { d.line(136, 14, 136, 44, "acc"); d.line(136, 76, 136, 106, "acc"); d.text(130, 62, "권한", "ta", "end"); }
    const u = d.circle(0, 0, 6, "fill");
    const ok1 = d.check(62, 60 - 14, "acc");
    const bad = d.cross(136, 104, "ink");
    const res = d.text(14, 113, "", "ti");
    return (t) => {
      let x, y;
      if (t < 0.3) { x = lerp(16, 56, ease(seg(t, 0.05, 0.3))); y = 60; }
      else if (t < 0.6) { const k = ease(seg(t, 0.35, 0.6)); x = lerp(56, z ? 128 : 139, k); y = lerp(60, 91, k); }
      else if (z) { const k = ease(seg(t, 0.68, 0.9)); x = lerp(128, 139, k); y = lerp(91, 29, k); }
      else { x = 139; y = 91; }
      mv(u, x, y);
      on(ok1, t >= 0.3);
      on(bad, z && t >= 0.6);
      cls(other, !z && t >= 0.6 ? "acc" : "box");
      txt(res, z ? (t >= 0.9 ? "내 문서만 열림" : t >= 0.6 ? "권한 없음" : "") : t >= 0.62 ? "남의 것도 열림" : "");
    };
  };

  P.pity = (d, p) => {
    const soft = p.soft || 0, hard = p.hard || 0, N = 90, cells = 45, w = 172 / cells;
    const hitAt = hard ? (p.hit || hard) : 0;
    const cs = [];
    for (let i = 0; i < cells; i++) cs.push(d.rect(14 + i * w + 0.5, 30, w - 1, 22, "ln"));
    d.line(14, 96, 186, 96, "ln"); d.text(14, 66, "확률", "t");
    const px = (n) => 14 + 172 * n / N;
    d.path(hard ? "M14 92 L" + px(soft) + " 92 L" + px(hard) + " 72" : "M14 92 L186 92", hard ? "acc" : "ink");
    if (hard) d.text(px(hard), 68, "확정", "ta", "end");
    const res = d.text(186, 20, "", "ti", "end");
    return (t) => {
      const n = Math.floor(t * N);
      cs.forEach((c, i) => {
        const first = i * 2 + 1;
        const hit = hitAt && first <= hitAt && hitAt <= first + 1 && n >= hitAt;
        cls(c, hit ? "accf" : n >= first ? "fill dim" : "ln");
      });
      txt(res, n + "회 · " + (hitAt && n >= hitAt ? "1개" : "0개"));
    };
  };

  P.paths = (d, p) => {
    const ev = p.ev || { safe: 10, risky: 6 }, risky = p.choose === "risky";
    const S = [14, 60], E = [186, 60], top = [100, 14], bot = [100, 106];
    const q = (a, c, b, u) => [lerp(lerp(a[0], c[0], u), lerp(c[0], b[0], u), u), lerp(lerp(a[1], c[1], u), lerp(c[1], b[1], u), u)];
    d.path("M14 60 Q100 14 186 60", risky ? "ln" : "ink"); d.path("M14 60 Q100 106 186 60", risky ? "acc" : "ln dash");
    d.circle(14, 60, 4, "ink"); d.circle(186, 60, 4, "ink");
    d.rect(94, 77, 12, 12, risky ? "acc" : "ln", 1);
    d.text(100, 30, "안전 · 기대 " + ev.safe, "t", "middle"); d.text(100, 104, "엘리트 · 기대 " + ev.risky, risky ? "ta" : "t", "middle");
    if (p.fallback) { d.path("M106 86 Q150 96 180 66", "ln dash"); d.text(186, 112, "져도 런 유지", "t", "end"); }
    const tok = d.circle(0, 0, 4, risky ? "accf" : "fill");
    const res = d.text(186, 14, "", "ti", "end");
    return (t) => {
      const u = ease(seg(t, 0.1, 0.85));
      const [x, y] = q(S, risky ? bot : top, E, u);
      mv(tok, x, y); tok.setAttribute("cx", "0");
      txt(res, t >= 0.86 ? (risky ? "도전이 이득" : "늘 안전한 길") : "");
    };
  };

  P.vacuous = (d, p) => {
    const g = !!p.guard;
    d.text(14, 22, "tasks = []", "ti");
    d.text(14, 38, "all(t < 1s for t in tasks)", "t");
    if (g) d.text(14, 54, "assert len(tasks) > 0", "ta");
    d.rect(14, 66, 172, 6, "ln");
    const bar = d.rect(14, 66, 0, 6, "fill");
    const big = d.text(100, 98, "", "big2", "middle");
    const sub = d.text(100, 112, "", "t", "middle");
    return (t) => {
      bar.setAttribute("width", String(172 * seg(t, 0.1, 0.4)));
      txt(big, t >= 0.45 ? (g ? "실패" : "통과") : "");
      cls(big, g ? "big2 ta" : "big2");
      txt(sub, t >= 0.5 ? (g ? "검사할 대상이 0건" : "검사한 것은 0건") : "");
    };
  };

  P.timebox = (d, p) => {
    const segs = p.segs || [["버튼 모서리", 48], ["데이터 모델", 4], ["기타", 8]];
    const X = (m) => 14 + 172 * m / 60;
    d.rect(14, 40, 172, 16, "ln"); d.text(14, 32, "회의 60분", "t"); const clock = d.text(186, 32, "", "ti", "end");
    if (p.box) { d.rect(X(0) - 1, 37, X(p.box) - X(0) + 2, 22, "acc dash"); }
    let m0 = 0;
    const els = segs.map(([n, m, hot], i) => {
      const r = d.rect(X(m0), 40, 0, 16, hot ? "accf" : i === 0 ? "fill dim" : "ink");
      const late = m0 > 30;
      const l = d.text(late ? 186 : X(m0), 72 + (i % 2) * 14, n + " " + m + "분", hot ? "ta" : "t", late ? "end" : "start");
      const o = { r, l, a: m0, b: m0 + m }; m0 += m; return o;
    });
    return (t) => {
      const mm = t * 60;
      els.forEach((o) => { o.r.setAttribute("width", String(Math.max(0, X(Math.min(mm, o.b)) - X(o.a)))); on(o.l, mm >= o.a + 0.5); });
      txt(clock, Math.floor(mm) + "분");
    };
  };

  P.fence = (d, p) => {
    const ins = !!p.inspect;
    d.line(14, 74, 186, 74, "ln");
    const fence = d.g("ink"); fence.line(64, 54, 64, 74, ""); fence.line(82, 54, 82, 74, ""); fence.line(58, 60, 88, 60, ""); fence.line(58, 68, 88, 68, "");
    const date = d.text(186, 20, "", "ti", "end");
    const lens = ins ? d.g("acc") : null;
    if (lens) { lens.circle(0, 0, 9, ""); lens.line(6, 6, 12, 12, ""); }
    const note = ins ? d.text(73, 44, "윤년 이중 청구 막음", "ta", "middle") : null;
    const charge = d.text(100, 100, "", "ti", "middle");
    const dates = ["2/26", "2/27", "2/28", "2/29", "3/1"];
    return (t) => {
      const di = Math.min(dates.length - 1, Math.max(0, Math.floor((t - 0.45) / 0.1)));
      txt(date, t >= 0.45 ? dates[di] : "2/25");
      if (!ins) {
        fade(fence.el, 1 - seg(t, 0.22, 0.32));
        txt(charge, t >= 0.75 ? "₩ 청구 2번" : "");
      } else {
        mv(lens.el, lerp(140, 73, ease(seg(t, 0.12, 0.3))), 64); fade(lens.el, t < 0.5 ? 1 : 1 - seg(t, 0.5, 0.6));
        fade(note, seg(t, 0.32, 0.4));
        txt(charge, t >= 0.75 ? "₩ 청구 1번" : "");
      }
    };
  };

  P.signature = (d, p) => {
    const ty = !!p.typed;
    d.rect(10, 36, 90, 34, "box", 3); d.text(16, 50, p.fn || "fetchUser(id)", "ti");
    d.text(16, 63, ty ? "Effect<User, E>" : ": User", ty ? "ta" : "t");
    const res = d.text(186, 112, "", "ti", "end");
    if (!ty) {
      d.line(100, 53, 150, 53, "ink"); d.rect(150, 44, 36, 18, "box", 2); d.text(168, 56, "호출부", "t", "middle");
      const burst = d.g("ink"); [[0, 14], [-10, 10], [10, 10]].forEach(([dx, dy]) => burst.line(53, 72, 53 + dx, 72 + dy, ""));
      const bl = d.text(53, 98, "throw ?", "ti", "middle");
      const x = d.cross(168, 72, "ink");
      return (t) => { fade(burst.el, seg(t, 0.42, 0.46)); fade(bl, seg(t, 0.42, 0.46)); on(x, t >= 0.6); txt(res, t >= 0.62 ? "어디서 터질지 모름" : ""); };
    }
    const outs = [["User", 20, "화면에 표시"], ["NetErr", 52, "3번 재시도"], ["ParseErr", 84, "기본값 사용"]];
    const pk = outs.map(([n, y, h]) => {
      d.path("M100 53 Q114 " + y + " 128 " + y, "ln"); d.text(131, y + 1, n, "t"); d.text(131, y + 11, h, "ta");
      return d.circle(0, 0, 2.5, "accf");
    });
    return (t) => {
      outs.forEach(([, y], i) => { const a = 0.15 + i * 0.2, u = seg(t, a, a + 0.15); mv(pk[i], lerp(100, 128, u), lerp(53, y, u)); on(pk[i], t >= a && u < 1); });
      txt(res, "");
    };
  };

  P.hud = (d, p) => {
    const dg = !!p.diegetic;
    d.rect(8, 8, 184, 104, "ln", 3); d.line(8, 90, 192, 90, "ln");
    d.rect(88, 66, 12, 24, "fill"); d.rect(148, 72, 14, 18, "ink");
    const res = d.text(186, 106, "", "ti", "end");
    if (!dg) {
      d.rect(12, 12, 58, 14, "ln dash"); d.text(16, 22, "HP", "t");
      const hp = d.rect(30, 16, 36, 6, "fill");
      const gaze = d.line(94, 62, 40, 28, "ln dash");
      return (t) => { hp.setAttribute("width", String(t >= 0.55 ? 14 : 36)); fade(gaze, seg(t, 0.6, 0.66)); txt(res, t >= 0.7 ? "눈이 모서리로" : ""); };
    }
    d.rect(82, 68, 4, 20, "ln");
    const g = d.rect(82, 68, 4, 20, "accf");
    const ring = d.circle(94, 78, 16, "acc");
    return (t) => {
      const h = t >= 0.55 ? 8 : 20; g.setAttribute("y", String(88 - h)); g.setAttribute("height", String(h));
      const u = (t * 8) % 1; fade(ring, t >= 0.58 ? 1 - u * 0.6 : 0); ring.setAttribute("r", String(16 + u * 4));
      txt(res, t >= 0.6 ? "캐릭터만 보면 됨" : "");
    };
  };

  P.affordance = (d, p) => {
    const cue = !!p.cues;
    const cur = d.cursor();
    const res = d.text(186, 112, "", "ti", "end");
    if (!cue) {
      ["이름", "국가", "저장"].forEach((n, i) => { d.rect(30, 18 + i * 28, 140, 18, "ln"); d.text(38, 30 + i * 28, n, "t"); });
      const way = [[178, 112], [90, 28], [140, 56], [60, 84], [120, 56]];
      d.root.appendChild(cur);
      return (t) => {
        const k = clamp(t / 0.8) * (way.length - 1), i = Math.min(Math.floor(k), way.length - 2), u = ease(k - i);
        mv(cur, lerp(way[i][0], way[i + 1][0], u), lerp(way[i][1], way[i + 1][1], u));
        txt(res, t > 0.8 ? "어디가 눌리지?" : "");
      };
    }
    d.text(30, 16, "이름", "t"); d.rect(30, 20, 140, 16, "ink", 2);
    d.text(30, 50, "국가", "t"); const dd = d.rect(30, 54, 140, 16, "ink", 2); d.text(162, 66, "▾", "ti", "end");
    const list = d.g(); ["한국", "일본", "미국"].forEach((n, i) => { list.rect(30, 70 + i * 12, 140, 12, "box"); list.text(38, 79 + i * 12, n, i === 0 ? "ta" : "t"); });
    const btn = d.g(); btn.line(132, 108, 172, 108, "ink"); btn.line(172, 94, 172, 108, "ink"); btn.rect(130, 92, 40, 14, "acc", 2); btn.text(150, 102, "저장", "ta", "middle");
    const pick = d.text(38, 66, "", "ti");
    d.root.appendChild(cur);
    void dd;
    return (t) => {
      const way = t < 0.4 ? [lerp(178, 150, ease(seg(t, 0.05, 0.3))), lerp(112, 62, ease(seg(t, 0.05, 0.3)))] : t < 0.7 ? [lerp(150, 70, ease(seg(t, 0.45, 0.58))), lerp(62, 76, ease(seg(t, 0.45, 0.58)))] : [lerp(70, 150, ease(seg(t, 0.7, 0.85))), lerp(76, 100, ease(seg(t, 0.7, 0.85)))];
      mv(cur, way[0], way[1]);
      fade(list.el, t >= 0.35 && t < 0.62 ? 1 : 0);
      txt(pick, t >= 0.62 ? "한국" : "");
      txt(res, t > 0.88 ? "" : "");
    };
  };

  P.race = (d, p) => {
    const s = !!p.serial, ys = [26, 60, 94];
    ys.forEach((y, i) => { d.circle(16, y, 5, "ink"); d.text(26, y - 8, "+1", "t"); void i; });
    d.rect(150, 46, 36, 28, "box", 2); d.text(168, 40, "count", "t", "middle");
    const v = d.text(168, 64, "0", "big3", "middle");
    const pks = ys.map(() => d.circle(0, 0, 3, s ? "accf" : "fill"));
    const lbl = ys.map((y) => d.text(60, y + 3, "", "t"));
    const res = d.text(14, 113, "", "ti");
    if (!s) {
      return (t) => {
        ys.forEach((y, i) => {
          const u = seg(t, 0.08 + i * 0.02, 0.3 + i * 0.02), w = seg(t, 0.46 + i * 0.03, 0.62 + i * 0.03);
          const x = t < 0.46 ? lerp(21, 150, u) : lerp(21, 150, w);
          mv(pks[i], x, lerp(y, 60, t < 0.46 ? u : w)); on(pks[i], (u > 0 && u < 1) || (w > 0 && w < 1));
          txt(lbl[i], t >= 0.3 ? (t >= 0.62 ? "1 씀" : "0 읽음") : "");
        });
        txt(v, t >= 0.6 ? "1" : "0");
        txt(res, t >= 0.7 ? "세 번 더했는데 1" : "");
      };
    }
    d.rect(86, 46, 34, 28, "acc", 2); d.text(103, 40, "room", "ta", "middle");
    return (t) => {
      let c = 0;
      ys.forEach((y, i) => {
        const u = seg(t, 0.08 + i * 0.04, 0.26 + i * 0.04), done = 0.4 + i * 0.16;
        const inQ = t >= 0.26 + i * 0.04 && t < done;
        mv(pks[i], inQ ? 92 + 8 * i : lerp(21, 92 + 8 * i, u), inQ ? 60 + (i - 1) * 6 : lerp(y, 60, u)); on(pks[i], u > 0 && t < done);
        if (t >= done) c++;
        txt(lbl[i], t >= done ? "→ " + (i + 1) : "");
      });
      txt(v, String(c));
      txt(res, t >= 0.8 ? "한 줄로 처리해서 3" : "");
    };
  };

  P.stale = (d, p) => {
    const L = !!p.leader;
    d.circle(16, 60, 6, "ink"); d.text(16, 80, "앱", "t", "middle");
    d.rect(126, 18, 54, 24, "box", 2); const a = d.text(153, 34, "A  x=1", "ti", "middle");
    d.rect(126, 78, 54, 24, "box", 2); const b = d.text(153, 94, "B  x=1", "ti", "middle");
    d.line(153, 42, 153, 78, "ln dash");
    const pk = d.g(); pk.circle(0, 0, 3, "fill"); const pl = pk.text(0, -6, "", "t", "middle");
    const rep = d.circle(153, 0, 2.5, "ink");
    const res = d.text(14, 113, "", "ti");
    return (t) => {
      let pos = null, lab = "";
      if (t >= 0.08 && t < 0.24) { pos = [lerp(22, 126, seg(t, 0.08, 0.24)), lerp(60, 30, seg(t, 0.08, 0.24))]; lab = "x=2"; }
      else if (t >= 0.26 && t < 0.38) { pos = [lerp(126, 22, seg(t, 0.26, 0.38)), lerp(30, 60, seg(t, 0.26, 0.38))]; lab = "완료"; }
      else if (t >= 0.46 && t < 0.58) { const ty = L ? 30 : 90; pos = [lerp(22, 126, seg(t, 0.46, 0.58)), lerp(60, ty, seg(t, 0.46, 0.58))]; lab = "읽기"; }
      else if (t >= 0.6 && t < 0.72) { const ty = L ? 30 : 90; pos = [lerp(126, 22, seg(t, 0.6, 0.72)), lerp(ty, 60, seg(t, 0.6, 0.72))]; lab = L ? "x=2" : "x=1"; }
      on(pk.el, !!pos); if (pos) mv(pk.el, pos[0], pos[1]); txt(pl, lab);
      txt(a, t >= 0.24 ? "A  x=2" : "A  x=1");
      const repT = L ? 0.3 : 0.8;
      on(rep, t >= repT && t < repT + 0.1); rep.setAttribute("cy", String(lerp(42, 78, seg(t, repT, repT + 0.1))));
      txt(b, t >= repT + 0.1 ? "B  x=2" : "B  x=1");
      txt(res, t >= 0.72 ? (L ? "방금 쓴 2를 읽음" : "방금 썼는데 1을 읽음") : "");
    };
  };

  P.window = (d, p) => {
    const band = p.band, act = p.act == null ? 0.3 : p.act, hit = p.hit == null ? 0.5 : p.hit;
    const safe = !!band && hit >= band[0] && hit <= band[1];
    const hx = (t) => 46 + 44 * ease(seg(t, act, act + 0.35));
    d.line(14, 70, 186, 70, "ln");
    d.rect(160, 50, 12, 20, "ink");
    d.line(14, 96, 186, 96, "ln");
    if (band) {
      d.rect(AX(band[0]), 93, AX(band[1]) - AX(band[0]), 6, "accf soft");
      d.text((AX(band[0]) + AX(band[1])) / 2, 88, p.bandLabel || "무적", "ta", "middle");
    }
    d.line(AX(act), 92, AX(act), 100, "ink"); d.text(AX(act), 112, p.actLabel || "구르기", "t", "middle");
    d.line(AX(hit), 92, AX(hit), 100, "ink"); d.text(AX(hit), 112, "공격", "t", "middle");
    const head = d.line(0, 92, 0, 100, "ln");
    const hero = d.g("");
    const body = hero.rect(-6, -12, 12, 12, "fill");
    const shot = d.circle(0, 62, 3, "ink");
    const ring = d.ring();
    const res = d.text(186, 22, "", "ti", "end");
    return (t) => {
      const x = hx(t), rolling = t >= act && t <= act + 0.35;
      hero.el.setAttribute("transform", "translate(" + x.toFixed(2) + " 70) rotate(" + (rolling ? 360 * seg(t, act, act + 0.35) : 0).toFixed(1) + " 0 -6)");
      cls(body, band && t >= band[0] && t <= band[1] ? "accf" : "fill");
      const fx = lerp(156, hx(hit), seg(t, hit - 0.2, hit));
      mv(shot, safe && t > hit ? lerp(hx(hit), 14, seg(t, hit, hit + 0.2)) : fx, 0);
      on(shot, t >= hit - 0.2 && (safe ? t < hit + 0.2 : t < hit));
      const r = seg(t, hit, hit + 0.1);
      ring.setAttribute("cx", String(hx(hit))); ring.setAttribute("cy", "62");
      ring.setAttribute("r", String(4 + 10 * r)); fade(ring, t >= hit && !safe ? 1 - r : 0);
      mv(head, AX(t), 0);
      txt(res, t >= hit ? (safe ? "피해 0" : "피격") : "");
    };
  };

  P.deadzone = (d, p) => {
    const zone = p.zone || 0, rest = p.rest || 0.15, R = 30, cx = 46, cy = 56, K = 150;
    const stick = (t) => {
      const push = ease(seg(t, 0.55, 0.65)) * (1 - ease(seg(t, 0.82, 0.9)));
      const m = lerp(rest, 0.6, push);
      return [m + 0.03 * Math.sin(t * 90) * (1 - push), 0.03 * Math.cos(t * 70) * (1 - push) - 0.08 * (1 - push)];
    };
    const out = (v) => { const m = Math.hypot(v[0], v[1]); return m <= zone ? 0 : v[0] / m * (m - zone) / (1 - zone); };
    d.circle(cx, cy, R, "ln");
    d.line(cx - 4, cy, cx + 4, cy, "ln"); d.line(cx, cy - 4, cx, cy + 4, "ln");
    if (zone) { d.circle(cx, cy, R * zone, "acc dash"); d.text(cx, 112, "데드존 " + zone, "ta", "middle"); }
    d.text(cx, 100, "스틱", "t", "middle");
    d.line(98, 80, 190, 80, "ink");
    const dot = d.circle(0, 0, 3, "fill");
    const hero = d.rect(-5, -10, 10, 10, zone ? "accf" : "fill");
    const res = d.text(186, 22, "", "ti", "end");
    return (t) => {
      const v = stick(t);
      mv(dot, cx + v[0] * R, cy + v[1] * R);
      let x = 0; const n = Math.max(1, Math.ceil(t * 80));
      for (let i = 0; i < n; i++) x += out(stick((i + 0.5) * t / n)) * t / n;
      mv(hero, 110 + K * x, 80);
      const moving = Math.abs(out(v)) > 0.001;
      txt(res, t < 0.1 ? "" : t >= 0.57 && t < 0.86 ? "밀기 · 이동" : moving ? "손 뗌 · 미끄러짐" : "손 뗌 · 정지");
    };
  };

  P.offscreen = (d, p) => {
    const ind = !!p.indicator, L = 44, R = 156, T = 18, B = 96, px = 100, py = 70;
    d.rect(40, 14, 120, 86, "ln", 2); d.text(46, 26, "화면", "t");
    const en = (t) => { const u = ease(seg(t, 0.1, 0.78)); return [lerp(194, ind ? 102 : 106, u), lerp(24, 64, u)]; };
    const dodge = (t) => (ind ? -26 * ease(seg(t, 0.5, 0.62)) : 0);
    const hero = d.rect(-6, -12, 12, 12, "fill");
    const foe = d.rect(-5, -5, 10, 10, "ink");
    const arrow = d.g("");
    arrow.path("M6 0 L-4 -5 L-4 5 Z", "accf");
    const ring = d.ring();
    const res = d.text(186, 112, "", "ti", "end");
    return (t) => {
      const [ex, ey] = en(t), hx = px + dodge(t);
      mv(hero, hx, py + 6); mv(foe, ex, ey);
      const out = ex > 160;
      cls(foe, out ? "ink dim" : "ink");
      const dx = ex - hx, dy = ey - py;
      const s = Math.min(dx > 0 ? (R - hx) / dx : dx < 0 ? (L - hx) / dx : 9, dy < 0 ? (T - py) / dy : dy > 0 ? (B - py) / dy : 9);
      arrow.el.setAttribute("transform", "translate(" + (hx + dx * s).toFixed(2) + " " + (py + dy * s).toFixed(2) + ") rotate(" + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1) + ")");
      fade(arrow.el, ind && out && t >= 0.15 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 24)) : 0);
      const hit = !ind && t >= 0.78, r = seg(t, 0.78, 0.9);
      ring.setAttribute("cx", String(px)); ring.setAttribute("cy", String(py));
      ring.setAttribute("r", String(5 + 12 * r)); fade(ring, hit ? 1 - r : 0);
      txt(res, t >= 0.8 ? (ind ? "미리 비켜섬" : "갑자기 맞음") : out && t >= 0.15 ? (ind ? "오른쪽 위에 적" : "") : "");
    };
  };

  P.catchup = (d, p) => {
    const k = 7 * (p.band || 0), dv = 0.36, ys = [40, 78];
    d.line(14, 60, 186, 60, "ln dash"); d.line(182, 26, 182, 94, "ink");
    d.text(14, 24, "선두", "t"); d.text(14, 104, "추격", "t");
    const gap = (u) => (k ? dv / k * (1 - Math.exp(-k * u)) : dv * u);
    const lead = d.rect(-6, -6, 12, 12, "fill");
    const tail = d.rect(-6, -6, 12, 12, "fill");
    const trail = d.line(0, 0, 0, 0, "acc");
    const br = d.line(0, 60, 0, 60, k ? "acc" : "ink");
    const gl = d.text(0, 56, "", k ? "ta" : "t", "middle");
    const res = d.text(186, 116, "", "ti", "end");
    return (t) => {
      const u = seg(t, 0.06, 0.88), lx = 20 + 150 * u, g = gap(u) * 150, tx = lx - g;
      mv(lead, lx, ys[0]); mv(tail, tx, ys[1]);
      const boost = k && g > 4 && u > 0 && u < 1;
      cls(tail, boost ? "accf" : "fill");
      trail.setAttribute("x1", String(tx - 18)); trail.setAttribute("x2", String(tx - 9));
      trail.setAttribute("y1", String(ys[1])); trail.setAttribute("y2", String(ys[1])); fade(trail, boost ? 1 : 0);
      br.setAttribute("x1", String(tx)); br.setAttribute("x2", String(lx));
      const wide = g > 40; gl.setAttribute("x", String(wide ? (tx + lx) / 2 : tx - 10)); gl.setAttribute("text-anchor", wide ? "middle" : "end");
      txt(gl, g > 3 ? "격차 " + Math.round(g) : "");
      txt(res, t >= 0.88 ? (k ? "끝까지 접전" : "격차가 계속 벌어짐") : "");
    };
  };

  P.lead = (d, p) => {
    const first = !!p.first, k = first ? 0 : 5, read = 3, wd = [112, 96, 104, 70, 100, 88];
    const ys = wd.map((_, i) => 22 + i * 13);
    d.rect(40, 12, 130, 84, "box", 3);
    ys.forEach((y, i) => d.line(50, y, 50 + wd[i], y, i === k ? "acc w2" : "ln"));
    d.text(36, ys[k] + 3, p.key || "결론", "ta", "end");
    const bar = d.rect(44, -5, 122, 10, "hatch", 1);
    const stop = d.line(40, ys[read - 1] + 7, 170, ys[read - 1] + 7, "ink dash");
    const stopL = d.text(36, ys[read - 1] + 10, "멈춤", "t", "end");
    const ok = d.check(178, ys[k], "acc");
    const res = d.text(186, 114, "", "ti", "end");
    return (t) => {
      const i = Math.min(Math.floor(seg(t, 0.08, 0.7) * read), read - 1);
      mv(bar, 0, ys[i]); fade(bar, t >= 0.08 && t < 0.74 ? 1 : 0);
      on(stop, t >= 0.74); on(stopL, t >= 0.74);
      on(ok, k < read && t >= 0.08 + (0.62 / read) * k + 0.04);
      txt(res, t >= 0.76 ? (first ? "첫 줄에서 요점 파악" : "결론까지 못 읽음") : "");
    };
  };

  P.safearea = (d, p) => {
    const ins = !!p.inset, X0 = 14, Y0 = 10, W = 172, H = 88, M = 13;
    d.rect(X0, Y0, W, H, "ln", 2);
    if (ins) { d.rect(X0 + 18, Y0 + 16, W - 36, H - 32, "ln dash"); d.text(X0 + W - 22, Y0 + 26, "세이프 영역", "t", "end"); }
    d.rect(94, 58, 12, 16, "fill");
    const ux = ins ? X0 + 22 : X0 + 4, top = ins ? Y0 + 26 : Y0 + 10, bot = ins ? Y0 + H - 22 : Y0 + H - 6;
    const ui = d.g("");
    ui.text(ux, top, "점수 1200", "ta");
    ui.rect(ux, bot - 4, 36, 4, "accf");
    const bands = [0, 1, 2, 3].map(() => d.rect(0, 0, 0, 0, "hatch"));
    const set = (el, x, y, w, h) => { el.setAttribute("x", x); el.setAttribute("y", y); el.setAttribute("width", Math.max(w, 0)); el.setAttribute("height", Math.max(h, 0)); };
    const res = d.text(186, 114, "", "ti", "end");
    return (t) => {
      const m = M * ease(seg(t, 0.15, 0.6));
      set(bands[0], X0, Y0, W, m); set(bands[1], X0, Y0 + H - m, W, m);
      set(bands[2], X0, Y0 + m, m, H - 2 * m); set(bands[3], X0 + W - m, Y0 + m, m, H - 2 * m);
      fade(ui.el, !ins && m > 6 ? 0.3 : 1);
      txt(res, t >= 0.66 ? (ins ? "UI가 모두 보임" : "점수와 체력이 잘림") : "");
    };
  };

  P.squash = (d, p) => {
    const sq = !!p.squash, G = 96, r = 7, H = 66;
    d.line(14, G, 186, G, "ln");
    const ball = d.circle(0, 0, r, sq ? "accf" : "fill");
    const tag = d.text(14, 22, "", "ta");
    const res = d.text(186, 114, "", "ti", "end");
    const h = (u) => Math.exp(-1.1 * u) * Math.abs(Math.cos(Math.PI * 2.5 * u));
    let hold = -1;
    return (t) => {
      const u = seg(t, 0.05, 0.85), y = h(u), x = lerp(30, 170, u);
      const v = Math.abs(h(Math.min(u + 0.005, 1)) - h(Math.max(u - 0.005, 0))) / 0.01;
      let b = y * H, sy = 1;
      if (sq) {
        b -= u < 1 ? 8 * Math.exp(-1.1 * u) : 6 * (1 - seg(t, 0.85, 0.93));
        sy = b < 0 ? Math.max(0.6, 1 + b / (2 * r)) : 1 + Math.min(0.35, v * 0.045) * clamp(b / 4);
      }
      const cy = b < 0 ? G - r * sy : G - r * sy - b;
      ball.setAttribute("transform", "translate(" + x.toFixed(2) + " " + cy.toFixed(2) + ") scale(" + (1 / sy).toFixed(3) + " " + sy.toFixed(3) + ")");
      if (sq && sy < 0.9) hold = t;
      txt(tag, !sq || t >= 0.93 ? "" : hold >= 0 && t - hold < 0.06 && t >= hold ? "찌그러짐" : sy > 1.15 ? "늘어남" : "");
      txt(res, t >= 0.92 ? (sq ? "무게와 탄력이 보임" : "모양이 그대로라 딱딱함") : "");
    };
  };

  P.partition = (d, p) => {
    const parts = p.parts || [], X = (u) => 14 + 172 * u, BY = 90, show = (i) => 0.08 + 0.17 * i;
    d.text(14, 18, p.whole || "전체", "t");
    d.rect(14, BY, 172, 8, "ln");
    const lanes = parts.map((q, i) => {
      const g = d.g("");
      g.rect(X(q[1]), 26 + i * 18, X(q[2]) - X(q[1]), 12, "box", 1);
      g.text(X(q[1]) + 4, 35 + i * 18, q[0], "t");
      return g.el;
    });
    const cov = parts.map((q) => d.rect(X(q[1]), BY, X(q[2]) - X(q[1]), 8, "fill dim"));
    const cuts = [0, 1, ...parts.flatMap((q) => [q[1], q[2]])].sort((a, b) => a - b);
    const over = [], gaps = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2;
      if (b - a < 1e-6) continue;
      const n = parts.filter((q) => q[1] <= m && m <= q[2]).length;
      if (n > 1) over.push([a, b]); else if (n === 0) gaps.push([a, b]);
    }
    const marks = [
      ...over.map((r) => { const g = d.g(""); g.rect(X(r[0]), BY, X(r[1]) - X(r[0]), 8, "accf"); g.text((X(r[0]) + X(r[1])) / 2, 110, "겹침", "ta", "middle"); return g.el; }),
      ...gaps.map((r) => { const g = d.g(""); g.rect(X(r[0]), BY, X(r[1]) - X(r[0]), 8, "acc dash"); g.text((X(r[0]) + X(r[1])) / 2, 110, "빠짐", "ta", "middle"); return g.el; }),
    ];
    const res = d.text(186, 18, "", "ti", "end");
    const end = show(parts.length) + 0.04;
    return (t) => {
      lanes.forEach((el, i) => { const u = seg(t, show(i), show(i) + 0.1); fade(el, u); mv(el, -10 * (1 - u), 0); });
      cov.forEach((el, i) => on(el, t >= show(i) + 0.1));
      marks.forEach((el) => on(el, t >= end));
      txt(res, t >= end ? "겹침 " + over.length + " · 빠짐 " + gaps.length : "");
    };
  };

  P.stack = (d, p) => {
    const per = p.per || 0.15, n = p.n || 8, dr = !!p.dr, X = (i) => 36 + 144 * i / n, Y = (v) => 96 - 70 * v;
    const val = (i) => (dr ? 1 - Math.pow(1 - per, i) : per * i);
    d.line(36, 96, 186, 96, "ln"); d.line(36, 26, 186, 26, "ln dash");
    d.text(32, 29, "100%", "t", "end"); d.text(32, 99, "0", "t", "end");
    d.text(36, 110, "쌓은 개수", "t");
    const line = d.path("M" + X(0) + " " + Y(0), dr ? "acc" : "ink");
    const dots = [];
    for (let i = 1; i <= n; i++) dots.push(d.circle(X(i), Y(val(i)), 2, dr ? "accf" : "fill"));
    const inc = d.text(0, 0, "", dr ? "ta" : "t", "end");
    const res = d.text(186, 114, "", "ti", "end");
    return (t) => {
      const k = Math.min(n, Math.floor(seg(t, 0.05, 0.8) * (n + 1)));
      let s = "M" + X(0) + " " + Y(0);
      for (let i = 1; i <= k; i++) s += " L" + X(i).toFixed(1) + " " + Y(val(i)).toFixed(1);
      line.setAttribute("d", s);
      dots.forEach((c, i) => on(c, i < k));
      inc.setAttribute("x", String(X(k) - 5)); inc.setAttribute("y", String(Y(val(k)) - 4));
      txt(inc, k ? "+" + Math.round((val(k) - val(k - 1)) * 100) + "%" : "");
      txt(res, t >= 0.82 ? n + "개 · " + (p.stat || "효과") + " " + Math.round(val(n) * 100) + "%" : "");
    };
  };

  P.assist = (d, p) => {
    const as = !!p.assist, ty = 52, fire = 0.72, R = 20;
    const tx = (t) => 104 + 36 * Math.sin(Math.min(t, fire) * Math.PI * 1.6);
    const raw = (t) => {
      const u = Math.min(t, fire), w = seg(u, 0.3, 1);
      return [lerp(26, tx(u), ease(seg(u, 0.05, 0.55))) + 30 * Math.sin(u * 19) * w, lerp(96, ty, ease(seg(u, 0.05, 0.55))) + 6 * Math.cos(u * 13) * w];
    };
    const aim = (t) => {
      const r = raw(t), k = as ? 0.86 * ease(seg(Math.min(t, fire), 0.32, 0.48)) : 0;
      return [lerp(r[0], tx(t), k), lerp(r[1], ty, k)];
    };
    const hitOk = (() => { const a = aim(fire); return Math.hypot(a[0] - tx(fire), a[1] - ty) <= 8; })();
    const trail = d.path("", "ln dash");
    const tg = d.g("");
    if (as) tg.circle(0, 0, R, "acc dash");
    const body = tg.circle(0, 0, 8, "ink");
    tg.circle(0, 0, 1.5, "fill");
    const ret = d.g("");
    ret.circle(0, 0, 5, "ln"); ret.line(-8, 0, -3, 0, "ink"); ret.line(3, 0, 8, 0, "ink"); ret.line(0, -8, 0, -3, "ink"); ret.line(0, 3, 0, 8, "ink");
    const ring = d.ring();
    const miss = d.cross(0, 0, "ink");
    const res = d.text(186, 18, "", "ti", "end");
    return (t) => {
      const x = tx(t), a = aim(t);
      mv(tg.el, x, ty); mv(ret.el, a[0], a[1]);
      let s = "";
      for (let i = 0; i <= 24; i++) { const q = aim(Math.max(0, Math.min(t, fire) - 0.3 + 0.3 * i / 24)); s += (i ? " L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }
      trail.setAttribute("d", s);
      cls(body, as && hitOk && t >= fire ? "accf" : "ink");
      const r = seg(t, fire, fire + 0.12);
      ring.setAttribute("cx", String(a[0])); ring.setAttribute("cy", String(a[1]));
      ring.setAttribute("r", String(4 + 10 * r)); fade(ring, t >= fire && hitOk ? 1 - r : 0);
      mv(miss, a[0], a[1]); on(miss, t >= fire && !hitOk);
      txt(res, t >= fire ? (hitOk ? "명중" : "빗나감") : "");
    };
  };

  P.telegraph = (d, p) => {
    const warn = p.warn, hit = p.hit == null ? 0.62 : p.hit, G = 76, zx = 82, zw = 44, has = warn != null;
    const dodge = has ? Math.min(warn + 0.16, hit - 0.14) : 2, safe = dodge < hit;
    d.line(14, G, 186, G, "ln");
    const zone = has ? d.rect(zx, G - 3, zw, 6, "accf soft") : null;
    const slam = d.rect(zx, 0, zw, 10, "ink");
    const hero = d.rect(-5, G - 14, 10, 14, "fill");
    d.line(14, 100, 186, 100, "ln");
    if (has) { d.rect(AX(warn), 97, AX(hit) - AX(warn), 6, "accf soft"); d.text((AX(warn) + AX(hit)) / 2, 93, "예고", "ta", "middle"); }
    d.line(AX(hit), 96, AX(hit), 104, "ink"); d.text(AX(hit), 114, "공격", "t", "middle");
    const head = d.line(0, 96, 0, 104, "ln");
    const ring = d.ring();
    const res = d.text(186, 18, "", "ti", "end");
    return (t) => {
      if (zone) fade(zone, t >= warn ? 1 : 0);
      const x = lerp(104, 46, ease(seg(t, dodge, dodge + 0.12)));
      mv(hero, x, 0);
      mv(slam, 0, lerp(4, G - 10, seg(t, hit - 0.07, hit)));
      fade(slam, t >= hit - 0.07 ? 1 - seg(t, hit + 0.14, hit + 0.24) : 0);
      const r = seg(t, hit, hit + 0.12);
      ring.setAttribute("cx", String(x)); ring.setAttribute("cy", String(G - 7));
      ring.setAttribute("r", String(4 + 10 * r)); fade(ring, t >= hit && !safe ? 1 - r : 0);
      mv(head, AX(t), 0);
      txt(res, t >= hit ? (safe ? "보고 피함" : "피격") : "");
    };
  };

  P.follow = (d, p) => {
    const fo = !!p.follow, G = 92, stop = 0.5, N = 400;
    const bx = (t) => lerp(34, 132, ease(seg(t, 0.08, stop)));
    const off = new Float32Array(N + 1);
    if (fo) {
      let o = 0, v = 0; const h = 1 / N;
      for (let i = 1; i <= N; i++) {
        const t = i * h, a = (bx(t + h) - 2 * bx(t) + bx(t - h)) / (h * h);
        v += (-650 * o - 7 * v - 1.3 * a) * h; o += v * h; off[i] = clamp(o, -24, 24) * (1 - seg(t, 0.88, 1));
      }
    }
    d.line(14, G, 186, G, "ln");
    d.line(132, G + 4, 132, G + 10, "ink"); d.text(132, G + 20, "정지", "t", "middle");
    const body = d.rect(0, G - 32, 16, 32, "fill");
    const cape = d.path("", fo ? "acc w2" : "ink w2");
    const res = d.text(186, 18, "", "ti", "end");
    return (t) => {
      const x = bx(t), o = -8 + off[Math.round(clamp(t) * N)], ax = x - 8, ay = G - 30;
      mv(body, x - 8, 0);
      cape.setAttribute("d", "M" + ax.toFixed(1) + " " + ay + " Q" + (ax + o * 0.3).toFixed(1) + " " + (ay + 14) + " " + (ax + o).toFixed(1) + " " + (G - 4));
      txt(res, t >= 0.86 ? (fo ? "망토가 늦게 가라앉음" : "몸과 망토가 같이 멈춤") : "");
    };
  };

  P.premortem = (d, p) => {
    const pre = !!p.pre, cs = p.causes || ["일정", "의존", "연동"], Y = 72, xs = [68, 104, 140];
    const t0 = pre ? 0.44 : 0.08, t1 = pre ? 0.86 : 0.8, mx = (t) => lerp(24, 176, seg(t, t0, t1));
    d.line(24, Y, 176, Y, "ln");
    d.line(24, Y - 4, 24, Y + 4, "ink"); d.text(24, Y + 18, "시작", "t", "middle");
    d.line(176, Y - 4, 176, Y + 4, "ink"); d.text(176, Y + 18, "출시", "t", "middle");
    const arc = pre ? d.path("M176 " + (Y - 8) + " Q100 " + (Y - 56) + " 24 " + (Y - 8), "acc dash") : null;
    const arcL = pre ? d.text(100, 32, "실패했다고 가정", "ta", "middle") : null;
    const items = xs.map((x, i) => {
      const g = d.g("");
      g.rect(x - 4, Y - 4, 8, 8, pre ? "acc" : "hatch");
      g.text(x, Y - 10, cs[i], pre ? "ta" : "t", "middle");
      const mark = pre ? d.check(x, Y + 12, "acc") : d.cross(x, Y + 12, "ink");
      return { g: g.el, mark, at: pre ? 0.24 + 0.06 * i : t0 + (t1 - t0) * (x - 24) / 152 };
    });
    const dot = d.circle(0, Y, 3, "fill");
    const res = d.text(186, 114, "", "ti", "end");
    return (t) => {
      if (arc) { fade(arc, seg(t, 0.04, 0.16)); fade(arcL, seg(t, 0.04, 0.16)); }
      const x = mx(t);
      mv(dot, x, 0);
      items.forEach((it, i) => { on(it.g, t >= it.at); on(it.mark, x >= xs[i]); });
      txt(res, t >= t1 + 0.02 ? (pre ? "원인 3개를 미리 막음" : "가는 길에 원인 3개가 터짐") : "");
    };
  };

  P.hold = (d, p) => {
    const hold = p.hold || 0, act = p.act || "판매", bx = 132, by = 50, C = 2 * Math.PI * 16;
    const taps = hold ? [[0.14, 0.22], [0.4, 0.44 + hold]] : [[0.14, 0.22]], fire = hold ? 0.4 + hold : 0.14;
    const item = d.g("");
    item.rect(22, 36, 48, 28, "box", 2);
    item.text(46, 54, p.item || "전설 검", "t", "middle");
    const sold = d.text(46, 80, act + "됨", "ta", "middle");
    d.circle(bx, by, 11, "ln");
    const press = d.circle(bx, by, 9, "fill dim");
    d.text(bx, by + 30, act, "t", "middle");
    const arc = d.circle(bx, by, 16, "acc w2");
    arc.setAttribute("transform", "rotate(-90 " + bx + " " + by + ")");
    arc.style.fill = "none";
    const ring = d.ring();
    ring.setAttribute("cx", String(bx)); ring.setAttribute("cy", String(by));
    d.line(14, 102, 186, 102, "ln");
    const bars = taps.map((q) => d.rect(AX(q[0]), 99, 0, 6, "fill dim"));
    const head = d.line(0, 98, 0, 106, "ln");
    const res = d.text(186, 18, "", "ti", "end");
    const k = (t) => Math.max(0, ...taps.map((q) => {
      if (!hold || t < q[0]) return 0;
      const u = clamp((Math.min(t, q[1]) - q[0]) / hold);
      if (u >= 1) return t < fire + 0.06 ? 1 : 0;
      return t < q[1] ? u : Math.max(0, u - (t - q[1]) / 0.08);
    }));
    return (t) => {
      const down = taps.some((q) => t >= q[0] && t < q[1]), fired = t >= fire;
      on(press, down);
      arc.style.strokeDasharray = (C * k(t)).toFixed(1) + " " + C.toFixed(1);
      bars.forEach((b, i) => b.setAttribute("width", String(Math.max(0, AX(Math.min(t, taps[i][1])) - AX(taps[i][0])))));
      fade(item.el, fired ? 0.3 : 1); on(sold, fired);
      const r = seg(t, fire, fire + 0.12);
      ring.setAttribute("r", String(10 + 10 * r)); fade(ring, fired ? 1 - r : 0);
      mv(head, AX(t), 0);
      txt(res, fired ? (hold ? "끝까지 눌러야 " + act : "스친 한 번에 " + act) : hold && t >= 0.22 && t < 0.4 ? "떼서 취소" : "");
    };
  };

  P.debounce = (d, p) => {
    const keys = p.keys || [0.1, 0.17, 0.24, 0.31, 0.38], wait = p.wait || 0, word = p.text || "sword";
    const X = (t) => 44 + 142 * t, IY = 58, RY = 90;
    const fires = wait ? keys.filter((k, i) => i === keys.length - 1 || keys[i + 1] - k >= wait).map((k) => k + wait) : keys.slice();
    d.rect(14, 10, 92, 18, "box", 2);
    const typed = d.text(20, 22, "", "t");
    d.text(14, IY + 3, "입력", "t"); d.text(14, RY + 3, "요청", "t");
    d.line(44, IY, 186, IY, "ln"); d.line(44, RY, 186, RY, "ln");
    const ks = keys.map((k) => d.line(X(k), IY - 5, X(k), IY + 5, "ink"));
    const pend = wait ? d.rect(0, IY + 7, 0, 3, "accf soft") : null;
    const rq = fires.map((f) => { const g = d.g(""); g.line(X(f), IY + 6, X(f), RY - 5, "ln dash"); g.rect(X(f) - 3, RY - 3, 6, 6, wait ? "accf" : "fill"); return g.el; });
    const head = d.line(44, IY - 10, 44, RY + 8, "ln");
    const res = d.text(186, 22, "", "ti", "end");
    return (t) => {
      const n = keys.filter((k) => t >= k).length;
      txt(typed, word.slice(0, n));
      ks.forEach((el, i) => on(el, t >= keys[i]));
      rq.forEach((el, i) => on(el, t >= fires[i]));
      if (pend) {
        const last = n ? keys[n - 1] : -1, w = n ? Math.min(t, last + wait) - last : 0;
        pend.setAttribute("x", String(X(Math.max(last, 0)))); pend.setAttribute("width", String(Math.max(0, X(last + w) - X(last))));
        on(pend, n > 0 && t < last + wait);
      }
      mv(head, X(t) - 44, 0);
      const c = fires.filter((f) => t >= f).length;
      txt(res, c ? "요청 " + c + "번" : "");
    };
  };

  P.smear = (d, p) => {
    const sm = !!p.smear, fr = p.frames || 3, cx = 100, cy = 96, s0 = 0.3, F = 0.08, A0 = -170, A1 = -10;
    const rad = (a) => (a * Math.PI) / 180, pt = (a, r) => (cx + r * Math.cos(rad(a))).toFixed(1) + " " + (cy + r * Math.sin(rad(a))).toFixed(1);
    const ang = (k) => (k < 0 ? A0 : k >= fr ? A1 : lerp(A0, A1, ease((k + 1) / fr)));
    d.line(14, cy + 4, 186, cy + 4, "ln");
    const wedge = sm ? d.path("", "accf soft") : null;
    const edge = sm ? d.path("", "acc") : null;
    const ghost = sm ? null : d.line(0, 0, 0, 0, "ln dash");
    const blade = d.line(0, 0, 0, 0, "ink w2");
    d.circle(cx, cy, 3, "fill");
    const fl = d.text(14, 18, "", "t");
    const res = d.text(186, 18, "", "ti", "end");
    return (t) => {
      const k = Math.min(fr, Math.floor((t - s0) / F)), a = ang(k), b = ang(k - 1);
      const p1 = pt(a, 14).split(" "), p2 = pt(a, 64).split(" ");
      blade.setAttribute("x1", p1[0]); blade.setAttribute("y1", p1[1]); blade.setAttribute("x2", p2[0]); blade.setAttribute("y2", p2[1]);
      const show = sm && k >= 0 && k < fr;
      if (ghost) {
        const g1 = pt(b, 14).split(" "), g2 = pt(b, 64).split(" ");
        ghost.setAttribute("x1", g1[0]); ghost.setAttribute("y1", g1[1]); ghost.setAttribute("x2", g2[0]); ghost.setAttribute("y2", g2[1]);
        on(ghost, k >= 0 && k < fr);
      }
      if (sm) {
        on(wedge, show); on(edge, show);
        if (show) {
          wedge.setAttribute("d", "M" + pt(b, 20) + " L" + pt(b, 64) + " A64 64 0 0 1 " + pt(a, 64) + " L" + pt(a, 20) + " A20 20 0 0 0 " + pt(b, 20) + " Z");
          edge.setAttribute("d", "M" + pt(b, 64) + " A64 64 0 0 1 " + pt(a, 64));
        }
      }
      txt(fl, k >= 0 && k < fr ? "프레임 " + (k + 1) + "/" + fr : "");
      txt(res, k >= fr ? (sm ? "궤적이 이어져 보임" : "중간이 비어 끊겨 보임") : "");
    };
  };

  P.nudge = (d, p) => {
    const ok = (p.nudge || 0) >= 2, x0 = 93, x1 = 95, th = 0.12 + 0.38 * (1 - Math.sqrt(1 - 38 / 82));
    const up = (t) => 100 - 82 * (1 - Math.pow(1 - seg(t, 0.12, 0.5), 2));
    d.line(14, 100, 186, 100, "ink");
    d.rect(14, 40, 76, 12, "hatch"); d.rect(110, 40, 76, 12, "hatch");
    d.line(90, 52, 90, 100, "ln dash");
    d.text(86, 64, "모서리 2px", "t", "end");
    const hero = d.rect(-5, -10, 10, 10, ok ? "accf" : "fill");
    const tip = ok ? d.text(104, 66, "옆으로 2px", "ta") : null;
    const ring = d.ring();
    ring.setAttribute("cx", "90"); ring.setAttribute("cy", "52");
    const res = d.text(186, 22, "", "ti", "end");
    return (t) => {
      let x = x0, y = up(t);
      if (!ok && t >= th) y = Math.min(100, 62 + 1500 * Math.pow(t - th, 2));
      if (ok) {
        x = lerp(x0, x1, seg(t, th - 0.03, th));
        if (t > 0.5) { const u = seg(t, 0.5, 0.8); x = lerp(x1, 140, u); y = 18 + 22 * u * u; }
        on(tip, t >= th - 0.03 && t < th + 0.14);
      }
      mv(hero, x, y);
      const r = seg(t, th, th + 0.08);
      ring.setAttribute("r", String(3 + 9 * r)); fade(ring, !ok && t >= th ? 1 - r : 0);
      txt(res, ok ? (t >= 0.8 ? "모서리를 비켜 올라섬" : "") : t >= th ? "머리가 걸려 떨어짐" : "");
    };
  };

  P.hitmarker = (d, p) => {
    const mk = !!p.marker, shots = p.shots || [0.2, 0.42, 0.64], n = shots.length, cx = 100, cy = 54, X = (t) => 40 + 146 * t;
    const last = shots[n - 1];
    const tg = d.g("");
    tg.circle(cx, 38, 5, "ln"); tg.rect(cx - 7, 45, 14, 24, "ln", 2);
    const ch = d.g("ink");
    ch.line(cx - 12, cy, cx - 5, cy, ""); ch.line(cx + 5, cy, cx + 12, cy, ""); ch.line(cx, cy - 12, cx, cy - 5, ""); ch.line(cx, cy + 5, cx, cy + 12, "");
    const xm = (a, b) => { const g = d.g("acc w2"); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([i, j]) => g.line(cx + i * a, cy + j * a, cx + i * b, cy + j * b, "")); return g.el; };
    const hit = mk ? xm(5, 9) : null, kill = mk ? xm(7, 13) : null;
    const ring = d.ring();
    ring.setAttribute("cx", String(cx)); ring.setAttribute("cy", String(cy));
    d.text(14, 105, "발사", "t");
    d.line(40, 102, 186, 102, "ln");
    const ticks = shots.map((s) => d.line(X(s), 98, X(s), 106, "ink"));
    const head = d.line(0, 96, 0, 108, "ln");
    const res = d.text(186, 18, "", "ti", "end");
    return (t) => {
      const c = shots.filter((s) => t >= s).length, s = c ? shots[c - 1] : -1;
      const r = seg(t, s, s + 0.06);
      ring.setAttribute("r", String(2 + 5 * r)); fade(ring, c && t < s + 0.06 ? 1 - r : 0);
      ticks.forEach((el, i) => on(el, t >= shots[i]));
      if (mk) { on(hit, c && c < n && t < s + 0.1); on(kill, c === n); }
      fade(tg.el, t >= last + 0.04 ? 0.3 : 1);
      mv(head, X(t), 0);
      txt(res, mk ? (c === n ? "명중 " + n + "/" + n + " · 처치" : c ? "명중 " + c + "/" + n : "") : c === n ? "쓰러지고서야 앎" : c ? "맞았는지 모름" : "");
    };
  };

  P.xy = (d, p) => {
    const ask = !!p.ask, out = (p.src || "photo.jpeg") + " → " + (ask ? p.good || ".jpeg" : p.bad || "jpe");
    const xb = d.rect(14, 18, 84, 22, "hatch", 2);
    d.text(14, 12, "목표 X", "t");
    const xt = d.text(56, 32, p.x || "확장자 얻기", "t", "middle");
    d.rect(14, 72, 84, 22, "box", 2);
    d.text(14, 66, "질문 Y", "t");
    d.text(56, 86, p.y || "끝 3글자 자르기", "ti", "middle");
    d.rect(120, 45, 66, 22, "box", 2);
    d.text(120, 39, "답", "t");
    const at = d.text(153, 59, ask ? p.fix || "extname()" : p.ans || "slice(-3)", "ti", "middle");
    const why = ask ? d.line(56, 72, 56, 40, "acc dash") : null;
    const whyL = ask ? d.text(62, 59, "왜?", "ta") : null;
    const arr = ask ? d.path("M98 29 Q114 29 120 50", "acc") : d.path("M98 83 Q114 83 120 62", "ln");
    const o = d.text(186, 86, out, ask ? "ta" : "t", "end");
    const res = d.text(186, 112, "", "ti", "end");
    const ta = ask ? 0.45 : 0.2;
    return (t) => {
      if (ask) {
        fade(why, seg(t, 0.12, 0.3)); fade(whyL, seg(t, 0.12, 0.3));
        cls(xb, t >= 0.32 ? "acc" : "hatch"); cls(xt, t >= 0.32 ? "ta" : "t");
      }
      fade(arr, seg(t, ta, ta + 0.12));
      on(at, t >= ta + 0.14);
      on(o, t >= ta + 0.3);
      txt(res, t >= ta + 0.4 ? (ask ? "목표를 바로 풂" : "질문엔 맞고 목표엔 틀림") : "");
    };
  };

  P.ease = (d, p) => {
    const e = !!p.ease, N = 9, x0 = 30, x1 = 170, y = 60;
    const f = (u) => (e ? ease(u) : u);
    d.line(14, y, 186, y, "ln");
    d.text(14, 104, p.label || "같은 시간마다 찍은 위치", "t");
    const ticks = [];
    for (let i = 0; i < N; i++) { const x = lerp(x0, x1, f(i / (N - 1))); ticks.push(d.line(x, 80, x, 90, e ? "acc" : "ink")); }
    const box = d.rect(-8, -16, 16, 16, e ? "accf" : "fill", 1);
    const ring = d.ring();
    ring.setAttribute("cx", String(x1 + 8)); ring.setAttribute("cy", String(y - 8));
    const res = d.text(186, 22, "", "ti", "end");
    return (t) => {
      const u = seg(t, 0.08, 0.78);
      mv(box, lerp(x0, x1, f(u)), y);
      ticks.forEach((el, i) => on(el, t >= 0.08 && u >= i / (N - 1) - 1e-6));
      const r = seg(t, 0.78, 0.86);
      ring.setAttribute("r", String(3 + 8 * r)); fade(ring, !e && t >= 0.78 ? 1 - r : 0);
      txt(res, t >= 0.8 ? (e ? "천천히 떠나 천천히 섬" : "같은 속도로 가다 뚝 섬") : "");
    };
  };

  P.empty = (d, p) => {
    const st = !!p.state;
    d.rect(14, 8, 172, 104, "box", 3);
    d.line(14, 24, 186, 24, "ln");
    d.text(22, 19, p.title || "프로젝트", "t");
    const res = d.text(178, 19, "", "ti", "end");
    const cur = d.cursor();
    if (!st) {
      const pts = [[170, 104], [70, 60], [140, 44], [100, 92], [60, 40], [120, 70]];
      return (t) => {
        const k = t * (pts.length - 1), i = Math.min(Math.floor(k), pts.length - 2), u = ease(k - i);
        mv(cur, lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u));
        txt(res, t > 0.55 ? "고장인가?" : "");
      };
    }
    const es = d.g("");
    es.rect(88, 34, 24, 18, "ln", 2); es.line(88, 40, 112, 40, "ln");
    es.text(100, 66, p.msg || "아직 프로젝트가 없다", "t", "middle");
    es.rect(66, 76, 68, 16, "acc", 2); es.text(100, 87, p.cta || "새로 만들기", "ta", "middle");
    const row = d.g("");
    row.rect(22, 32, 156, 14, "accf soft", 1); row.text(30, 42, p.item || "새 프로젝트", "t");
    const ring = d.ring();
    ring.setAttribute("cx", "100"); ring.setAttribute("cy", "84");
    return (t) => {
      const u = ease(seg(t, 0.1, 0.45));
      mv(cur, lerp(170, 100, u), lerp(104, 84, u));
      const r = seg(t, 0.48, 0.58);
      ring.setAttribute("r", String(3 + 8 * r)); fade(ring, t >= 0.48 && t < 0.58 ? 1 - r : 0);
      on(es.el, t < 0.6); on(row.el, t >= 0.6);
      txt(res, t >= 0.62 ? "첫 항목이 생김" : "");
    };
  };

  P.softlock = (d, p) => {
    const fix = !!p.reset, G = 96, pitL = 84, pitR = 108;
    d.line(14, G, pitL, G, "ink"); d.line(pitR, G, 186, G, "ink");
    d.path("M" + pitL + " " + G + " L" + pitL + " 112 L" + pitR + " 112 L" + pitR + " " + G, "ln");
    d.rect(172, 58, 8, 38, "hatch");
    d.text(176, 52, "문", "t", "middle");
    d.line(140, G - 1, 160, G - 1, "ink"); d.text(150, 108, "스위치", "t", "middle");
    const box = d.rect(0, -12, 12, 12, fix ? "accf" : "fill", 1);
    const hero = d.rect(0, -10, 10, 10, "ink");
    const ring = d.ring();
    ring.setAttribute("cx", "38"); ring.setAttribute("cy", String(G - 6));
    const res = d.text(186, 22, "", "ti", "end");
    return (t) => {
      const push = ease(seg(t, 0.08, 0.32));
      let bx = lerp(32, 90, push), by = G;
      if (t >= 0.32) by = lerp(G, 112, seg(t, 0.32, 0.38));
      let hx = lerp(20, 72, push);
      if (fix) {
        if (t >= 0.44) { bx = 32; by = G; }
        fade(box, t >= 0.38 && t < 0.44 ? 1 - seg(t, 0.38, 0.44) : t >= 0.44 ? seg(t, 0.44, 0.5) : 1);
        if (t >= 0.5) hx = lerp(72, 18, ease(seg(t, 0.5, 0.72)));
        const r = seg(t, 0.44, 0.54);
        ring.setAttribute("r", String(3 + 8 * r)); fade(ring, t >= 0.44 && t < 0.54 ? 1 - r : 0);
      } else {
        fade(ring, 0); fade(box, 1);
        if (t >= 0.45) hx = 72 - 14 * Math.abs(Math.sin((t - 0.45) * 9));
      }
      mv(box, bx, by); mv(hero, hx, G);
      txt(res, t >= 0.55 ? (fix ? "상자가 제자리로 돌아옴" : "문을 열 방법이 사라짐") : "");
    };
  };

  P.gradient = (d, p) => {
    const gr = !!p.grad, G = 86, xs = [44, 76, 108, 140, 172], tiers = gr ? [1, 2, 3, 4, 5] : [2, 2, 2, 2, 2], tg = gr ? 4 : 0;
    [92, 124, 156].forEach((x) => d.rect(x, 26, 186 - x, G - 26, "soft2"));
    d.text(186, 22, "위험", "t", "end");
    d.line(14, G, 186, G, "ln");
    d.rect(14, G - 16, 8, 16, "hatch");
    d.text(14, 102, p.from || "출구", "t");
    d.text(186, 102, p.to || "보스 방", "t", "end");
    const bars = xs.map((x, i) => { d.rect(x - 6, G - 8, 12, 8, "box", 1); return d.rect(x - 3, G - 11 - tiers[i] * 8, 6, tiers[i] * 8, "fill dim"); });
    const hero = d.rect(-4, -10, 8, 10, "ink");
    const ring = d.ring();
    ring.setAttribute("cx", String(xs[tg])); ring.setAttribute("cy", String(G - 4));
    const res = d.text(14, 18, "", "ti");
    return (t) => {
      const go = ease(seg(t, 0.06, 0.42)), back = ease(seg(t, 0.56, 0.9));
      mv(hero, t < 0.56 ? lerp(26, xs[tg], go) : lerp(xs[tg], 26, back), G);
      const got = t >= 0.44;
      bars.forEach((b, i) => cls(b, i === tg && got ? "accf" : "fill dim"));
      const r = seg(t, 0.44, 0.54);
      ring.setAttribute("r", String(3 + 8 * r)); fade(ring, got && t < 0.54 ? 1 - r : 0);
      txt(res, t >= 0.9 ? (gr ? "깊이 들어가 전설 획득" : "가까운 상자만 열고 탈출") : got ? (gr ? "전설 1개" : "일반 1개") : "");
    };
  };

  P.ratio = (d, p) => {
    const vr = !!p.vary, n = 30, X = (i) => 20 + 164 * i / (n - 1);
    const hits = vr ? p.hits || [1, 8, 10, 17, 25, 28] : [4, 9, 14, 19, 24, 29];
    d.text(14, 104, "행동 30번", "t");
    d.line(14, 82, 186, 82, "ln");
    const ticks = [], gems = [];
    for (let i = 0; i < n; i++) ticks.push(d.line(X(i), 78, X(i), 86, "ink"));
    hits.forEach((i) => gems.push(d.circle(X(i), 64, 3, "accf")));
    const nx = d.text(14, 22, "", "ti");
    const res = d.text(186, 104, "", "ti", "end");
    return (t) => {
      const k = Math.min(n, Math.floor(seg(t, 0.05, 0.85) * (n + 1)));
      ticks.forEach((el, i) => fade(el, i < k ? 1 : 0.2));
      gems.forEach((el, j) => on(el, hits[j] < k));
      const nxt = hits.find((i) => i >= k);
      txt(nx, k >= n ? "" : "다음 보상까지 " + (vr ? "?" : nxt - k + 1 + "번"));
      const got = hits.filter((i) => i < k).length;
      txt(res, k >= n ? "보상 " + got + "개 · 평균 5번에 1개" : "보상 " + got + "개");
    };
  };

  P.sink = (d, p) => {
    const sk = !!p.sink, L = 22, B = 98, H = B - L, base = 0.4;
    d.rect(70, L, 60, H, "box", 2);
    const lv = d.rect(71, B - 1, 58, 0, "fill dim");
    d.line(100, 6, 100, L, "ln");
    d.text(92, 12, p.in || "사냥·퀘스트", "t", "end");
    const drops = [0, 1, 2].map(() => d.circle(100, 0, 1.6, "fill"));
    d.text(14, 44, p.item || "물약 값", "t");
    const pr = d.text(14, 58, "", "ti");
    const outs = [];
    if (sk) {
      d.line(130, 90, 170, 90, "acc");
      d.text(186, 106, p.out || "수리비·수수료", "ta", "end");
      for (let i = 0; i < 3; i++) outs.push(d.circle(0, 90, 1.6, "accf"));
    }
    const res = d.text(14, 112, "", "ti");
    return (t) => {
      const lvl = sk ? base + 0.012 * Math.sin(t * 18) * seg(t, 0.05, 0.2) : lerp(base, 0.95, seg(t, 0.05, 0.85));
      const h = H * lvl - 2, top = B - 1 - h;
      lv.setAttribute("y", top.toFixed(1)); lv.setAttribute("height", h.toFixed(1));
      drops.forEach((c, i) => { const u = (t * 6 + i / 3) % 1; c.setAttribute("cy", lerp(8, top, u).toFixed(1)); });
      outs.forEach((c, i) => { const u = (t * 6 + i / 3) % 1; c.setAttribute("cx", lerp(132, 168, u).toFixed(1)); });
      txt(pr, Math.round(50 * Math.pow(lvl / base, 2) / 10) * 10 + "G");
      txt(res, t >= 0.86 ? (sk ? "들어온 만큼 빠져나감" : "골드가 넘쳐 물가 상승") : "");
    };
  };

  P.burden = (d, p) => {
    const cap = p.cap || 0, G = 84, xs = [50, 80, 110, 140, 170], per = 0.2, v0 = 240, slow = p.slow || 0.5;
    d.text(14, 17, "무게", "t");
    d.rect(40, 10, 146, 8, "ln");
    const bar = d.rect(40, 10, 0, 8, "fill dim");
    if (cap) { d.line(40 + 146 * cap, 6, 40 + 146 * cap, 22, "acc"); d.text(40 + 146 * cap, 32, "한도", "ta", "middle"); }
    d.line(14, G, 186, G, "ln");
    const items = xs.map((x) => d.rect(x - 3, G - 6, 6, 6, "fill dim"));
    const capN = cap ? xs.findIndex((_, i) => (i + 1) * per > cap + 1e-9) : -1, sx = capN >= 0 ? xs[capN] : 999;
    const ts = 0.05 + (sx - 18) / v0;
    const X = (t) => {
      if (t < 0.05) return 18;
      const x = 18 + v0 * (t - 0.05);
      return Math.min(186, x <= sx ? x : sx + v0 * slow * (t - ts));
    };
    const steps = [];
    for (let i = 1; i <= 20; i++) { const q = 0.05 * i; steps.push([q, d.line(X(q), G + 6, X(q), G + 10, "ink")]); }
    d.text(14, 110, "같은 시간마다 찍은 위치", "t");
    const hero = d.rect(-4, -12, 8, 12, "ink");
    const res = d.text(186, 46, "", "ti", "end");
    return (t) => {
      const x = X(t), k = xs.filter((ix) => x >= ix).length, w = k * per, over = cap && w > cap + 1e-9;
      mv(hero, x, G); cls(hero, over ? "accf" : "ink");
      items.forEach((el, i) => on(el, i >= k));
      bar.setAttribute("width", String(146 * Math.min(1, w))); cls(bar, over ? "accf" : "fill dim");
      steps.forEach(([q, el]) => on(el, t >= q && X(q) < 186));
      txt(res, t >= 0.8 ? (cap ? "한도 초과 · 속도 " + Math.round(slow * 100) + "%" : "5개를 들어도 같은 속도") : "");
    };
  };

  P.oneshot = (d, p) => {
    const keep = !!p.protect, dmg = p.dmg || 130, G = 88, hx = 44;
    d.text(14, 20, "HP", "t");
    d.rect(30, 13, 100, 8, "ln");
    const hp = d.rect(30, 13, 100, 8, "fill");
    const sl = d.rect(30, 13, 2, 8, "accf");
    const num = d.text(136, 20, "", "ti");
    d.line(14, G, 186, G, "ln");
    const hero = d.rect(hx - 7, G - 26, 14, 26, "ink", 2);
    d.rect(156, G - 32, 20, 32, "box", 2);
    const shot = d.circle(0, G - 14, 4, "fill");
    const hit = d.text(hx, G - 34, "-" + dmg, "ti", "middle");
    const dead = d.cross(hx, G - 13, "ink");
    const ring = d.ring();
    ring.setAttribute("cx", String(hx)); ring.setAttribute("cy", String(G - 13));
    const res = d.text(186, 108, "", "ti", "end");
    return (t) => {
      const u = seg(t, 0.15, 0.35), hitT = t >= 0.35;
      mv(shot, lerp(152, hx + 8, u), 0); on(shot, t >= 0.15 && !hitT);
      const left = keep ? 1 : 0, cur = lerp(100, left, seg(t, 0.36, 0.44));
      hp.setAttribute("width", String(Math.max(0, cur)));
      on(sl, keep && t >= 0.44);
      txt(num, Math.round(cur) + " / 100");
      fade(hit, hitT ? 1 - seg(t, 0.5, 0.62) : 0);
      fade(hero, !keep && t >= 0.44 ? 0.3 : 1); on(dead, !keep && t >= 0.44);
      const r = seg(t, 0.44, 0.56);
      ring.setAttribute("r", String(10 + 10 * r)); fade(ring, keep && t >= 0.44 && t < 0.56 ? 1 - r : 0);
      txt(res, t >= 0.5 ? (keep ? "풀피라서 1 남고 버팀" : "풀피에서 한 방에 사망") : "");
    };
  };

  P.occlusion = (d, p) => {
    const occ = !!p.occlusion, LX = 164, LY = 92, WX = 100, WB = 74;
    d.rect(96, 12, 8, WB - 12, "hatch");
    d.text(WX, WB + 10, "벽", "t", "middle");
    d.circle(LX, LY, 5, "ink");
    d.text(LX, LY + 16, "귀", "t", "middle");
    d.rect(116, 12, 70, 36, "box", 2);
    d.text(151, 58, "들리는 소리", "t", "middle");
    const ray = d.line(0, 0, LX, LY, "ln dash");
    const src = d.circle(0, 0, 4, "fill");
    const srcL = d.text(0, 0, "소리", "t", "end");
    const wave = d.path("", "acc w2");
    const res = d.text(14, 18, "", "ti");
    return (t) => {
      const sy = lerp(100, 30, ease(seg(t, 0.12, 0.5))), sx = 34;
      src.setAttribute("cx", String(sx)); src.setAttribute("cy", sy.toFixed(1));
      srcL.setAttribute("x", String(sx - 8)); srcL.setAttribute("y", (sy + 3).toFixed(1));
      ray.setAttribute("x1", String(sx)); ray.setAttribute("y1", sy.toFixed(1));
      const yw = sy + (LY - sy) * (WX - sx) / (LX - sx), o = clamp((WB - yw) / 12), k = occ ? o : 0;
      const A = 13 * (1 - 0.62 * k), hi = 1 - k;
      let s = "";
      for (let i = 0; i <= 64; i++) {
        const u = i / 64, x = 120 + 62 * u;
        const y = 30 - A * (0.62 * Math.sin(2 * Math.PI * (u * 3 + t * 4)) + 0.38 * hi * Math.sin(2 * Math.PI * (u * 14 + t * 9)));
        s += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      wave.setAttribute("d", s);
      txt(res, o > 0.9 ? (occ ? "작고 먹먹해짐" : "벽 뒤인데 그대로") : "");
    };
  };

  P.voices = (d, p) => {
    const pri = !!p.priority, SX = [16, 62, 108, 154], SW = 30, SY = 64;
    const ev = p.events || [[0.08, "바람", 1], [0.18, "발소리", 2], [0.28, "탄피", 1], [0.38, "발소리", 2], [0.56, "대사", 5]];
    d.text(14, 18, "동시 재생 4개", "t");
    SX.forEach((x) => d.rect(x, SY, SW, 20, "box", 2));
    const chips = ev.map((e, i) => {
      const g = d.g(""), key = e[2] >= 5;
      g.rect(-SW / 2, -10, SW, 20, key ? "accf soft" : "soft2", 2);
      g.text(0, 3, e[1], key ? "ta" : "t", "middle");
      const pr = pri ? g.text(0, 20, "P" + e[2], "t", "middle") : null;
      return { el: g.el, at: e[0], key, slot: i < 4 ? i : pri ? 0 : -1, pr };
    });
    const x = d.cross(124, 34, "ink");
    const res = d.text(186, 112, "", "ti", "end");
    return (t) => {
      chips.forEach((c) => {
        const u = ease(seg(t, c.at, c.at + 0.07));
        if (t < c.at) { fade(c.el, 0); return; }
        if (c.slot < 0) { mv(c.el, 100, 34); fade(c.el, t < c.at + 0.12 ? 1 : 0.5); return; }
        const tx = SX[c.slot] + SW / 2;
        mv(c.el, c.key ? lerp(100, tx, u) : tx, lerp(34, SY + 10, u));
        const stolen = !c.key && pri && c.slot === 0 && t >= 0.56;
        fade(c.el, stolen ? 1 - seg(t, 0.56, 0.6) : 1);
      });
      on(x, !pri && t >= 0.6);
      txt(res, t >= 0.64 ? (pri ? "바람을 끊고 대사 재생" : "자리가 없어 대사 누락") : "");
    };
  };

  P.duck = (d, p) => {
    const dk = !!p.duck, X = (t) => 40 + 146 * t, lines = [[0.22, 0.46], [0.6, 0.82]], HI = 64, LO = 84, G = 96;
    d.text(14, 40, "대사", "t"); d.text(14, 80, "음악", "t");
    d.line(40, 48, 186, 48, "ln"); d.line(40, G, 186, G, "ln");
    const blocks = lines.map((q) => d.rect(X(q[0]), 30, X(q[1]) - X(q[0]), 16, "accf soft"));
    const lvl = (t) => {
      if (!dk) return HI;
      let k = 0;
      lines.forEach((q) => { k = Math.max(k, Math.min(seg(t, q[0] - 0.03, q[0]), 1 - seg(t, q[1], q[1] + 0.06))); });
      return lerp(HI, LO, k);
    };
    const vol = d.path("", "ink w2");
    const head = d.line(0, 24, 0, G + 4, "ln");
    const res = d.text(186, 16, "", "ti", "end");
    return (t) => {
      let s = "";
      const n = Math.max(1, Math.round(t * 80));
      for (let i = 0; i <= n; i++) { const u = (i / n) * t; s += (i ? " L" : "M") + X(u).toFixed(1) + " " + lvl(u).toFixed(1); }
      vol.setAttribute("d", s);
      blocks.forEach((b, i) => { const q = lines[i]; b.setAttribute("width", String(Math.max(0, X(clamp(t, q[0], q[1])) - X(q[0])))); });
      mv(head, X(t), 0);
      const talk = lines.some((q) => t >= q[0] && t < q[1]);
      txt(res, talk ? (dk ? "음악이 내려가 대사가 들림" : "음악에 대사가 묻힘") : "");
    };
  };

  P.silhouette = (d, p) => {
    const rd = !!p.readable, names = p.names || ["탱커", "정찰", "저격"];
    const same = (cx) => [["c", cx, 52, 7], ["r", cx - 9, 60, 18, 36]];
    const shapes = rd
      ? [
          [["c", 50, 50, 7], ["r", 36, 58, 28, 38], ["r", 26, 60, 8, 26]],
          [["p", "M92 46 L100 32 L108 46 Z"], ["c", 100, 50, 5], ["r", 97, 56, 6, 40]],
          [["p", "M144 58 L150 40 L156 58 Z"], ["r", 144, 58, 12, 38], ["r", 138, 68, 46, 3]]
        ]
      : [same(50), same(100), same(150)];
    const marks = [
      (g, cx) => g.circle(cx, 74, 4, "ink"),
      (g, cx) => g.path("M" + (cx - 4) + " 78 L" + cx + " 70 L" + (cx + 4) + " 78 Z", "ink"),
      (g, cx) => g.rect(cx - 4, 70, 8, 8, "ink")
    ];
    const put = (g, list, c) => list.forEach((s) => {
      if (s[0] === "c") g.circle(s[1], s[2], s[3], c);
      else if (s[0] === "r") g.rect(s[1], s[2], s[3], s[4], c);
      else g.path(s[1], c);
    });
    d.line(14, 97, 186, 97, "ln");
    const line = d.g(""), sil = d.g("");
    shapes.forEach((s, i) => { put(line, s, "ink"); marks[i](line, [50, 100, 150][i]); put(sil, s, "fill"); });
    const tags = [50, 100, 150].map((x, i) => d.text(x, 110, rd ? names[i] : "?", rd ? "ta" : "t", "middle"));
    const res = d.text(100, 18, "", "ti", "middle");
    return (t) => {
      const u = seg(t, 0.2, 0.36);
      fade(line.el, 1 - u); fade(sil.el, u);
      tags.forEach((g, i) => on(g, t >= 0.44 + 0.08 * i));
      txt(res, t < 0.2 ? "세부 묘사로 구분" : t >= 0.66 ? (rd ? "실루엣만으로 구분됨" : "실루엣이 셋 다 같음") : "");
    };
  };

  P.weight = (d, p) => {
    const wt = !!p.weight, G = 96, LF = 90, RF0 = 110, RF1 = 140;
    d.line(14, G, 186, G, "ln");
    const base = d.rect(0, G + 2, 0, 4, "accf soft");
    const plumb = d.line(0, 64, 0, G, "ink dash");
    const fig = d.g("");
    const legL = fig.line(0, 0, 0, 0, "ink w2"), legR = fig.line(0, 0, 0, 0, "ink w2");
    const torso = fig.line(0, 0, 0, 0, "ink w2"), head = fig.circle(0, 0, 7, "ink");
    const footL = fig.rect(LF - 5, G - 3, 10, 3, "fill"), footR = fig.rect(0, G - 3, 10, 3, "fill");
    const com = d.circle(0, 64, 2.6, "accf");
    const res = d.text(186, 18, "", "ti", "end");
    const lift = wt ? [0.3, 0.56] : [0.2, 0.5];
    const hipX = (t) => wt
      ? (t < 0.3 ? lerp(100, LF, ease(seg(t, 0.08, 0.28))) : t < 0.56 ? LF : lerp(LF, (LF + RF1) / 2, ease(seg(t, 0.56, 0.78))))
      : lerp(100, (LF + RF1) / 2, seg(t, 0.2, 0.6));
    return (t) => {
      const hx = hipX(t), dip = wt ? 3 * Math.sin(Math.PI * seg(t, 0.08, 0.28)) + 3 * Math.sin(Math.PI * seg(t, 0.56, 0.78)) : 0, hy = 64 + dip;
      const u = seg(t, lift[0], lift[1]), air = t > lift[0] && t < lift[1];
      const rx = lerp(RF0, RF1, ease(u)), ry = G - 10 * Math.sin(Math.PI * u);
      legL.setAttribute("x1", hx.toFixed(1)); legL.setAttribute("y1", hy.toFixed(1)); legL.setAttribute("x2", String(LF)); legL.setAttribute("y2", String(G - 3));
      legR.setAttribute("x1", hx.toFixed(1)); legR.setAttribute("y1", hy.toFixed(1)); legR.setAttribute("x2", rx.toFixed(1)); legR.setAttribute("y2", (ry - 3).toFixed(1));
      torso.setAttribute("x1", hx.toFixed(1)); torso.setAttribute("y1", hy.toFixed(1)); torso.setAttribute("x2", hx.toFixed(1)); torso.setAttribute("y2", (hy - 24).toFixed(1));
      head.setAttribute("cx", hx.toFixed(1)); head.setAttribute("cy", (hy - 31).toFixed(1));
      footR.setAttribute("x", (rx - 5).toFixed(1)); footR.setAttribute("y", (ry - 3).toFixed(1));
      const l = air ? LF - 5 : Math.min(LF, rx) - 5, r = air ? LF + 5 : Math.max(LF, rx) + 5;
      base.setAttribute("x", String(l)); base.setAttribute("width", String(r - l));
      mv(com, hx, dip); mv(plumb, hx, 0);
      const out = air && (hx < l || hx > r);
      txt(res, out ? "디딘 발 밖에 무게가 있음" : t >= 0.8 ? (wt ? "무게를 먼저 옮기고 딛음" : "발만 옮겨 미끄러짐") : "");
    };
  };

  P.ragdoll = (d, p) => {
    const act = !!p.active, hit = 0.3;
    const S = (dx) => [[100, 34], [100, 42], [100, 68], [96, 82], [92, 95], [104, 82], [108, 95], [90, 62], [110, 62]].map((q) => [q[0] + dx, q[1]]);
    const keys = act
      ? [[0, S(0)], [hit, S(0)], [0.4, [[112, 38], [110, 46], [105, 70], [98, 83], [92, 95], [114, 82], [122, 95], [98, 44], [124, 40]]], [0.5, [[114, 37], [113, 45], [110, 69], [103, 82], [96, 95], [118, 82], [122, 95], [128, 50], [102, 52]]], [0.72, S(12)], [1, S(12)]]
      : [[0, S(0)], [hit, S(0)], [0.42, [[118, 46], [114, 52], [104, 72], [99, 84], [92, 95], [108, 84], [108, 95], [122, 70], [128, 62]]], [0.56, [[146, 90], [138, 91], [116, 92], [104, 88], [94, 95], [110, 95], [100, 95], [146, 95], [136, 95]]], [1, [[146, 90], [138, 91], [116, 92], [104, 88], [94, 95], [110, 95], [100, 95], [146, 95], [136, 95]]]];
    const pose = (t) => {
      let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
      const a = keys[i], b = keys[i + 1], u = ease(seg(t, a[0], b[0]));
      return a[1].map((q, j) => [lerp(q[0], b[1][j][0], u), lerp(q[1], b[1][j][1], u)]);
    };
    const bones = [[1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [1, 7], [1, 8]];
    d.line(14, 96, 186, 96, "ln");
    if (act) {
      const gh = d.g(""), sp = S(12);
      bones.forEach((b) => gh.line(sp[b[0]][0], sp[b[0]][1], sp[b[1]][0], sp[b[1]][1], "ln dash"));
      gh.circle(sp[0][0], sp[0][1], 6, "ln dash");
      d.text(122, 28, "목표 자세", "t");
    }
    const ls = bones.map(() => d.line(0, 0, 0, 0, "ink w2"));
    const hd = d.circle(0, 0, 6, "ink");
    const ball = d.circle(0, 50, 3, "accf");
    const res = d.text(14, 18, "", "ti");
    return (t) => {
      const q = pose(t);
      bones.forEach((b, i) => {
        const el = ls[i];
        el.setAttribute("x1", q[b[0]][0].toFixed(1)); el.setAttribute("y1", q[b[0]][1].toFixed(1));
        el.setAttribute("x2", q[b[1]][0].toFixed(1)); el.setAttribute("y2", q[b[1]][1].toFixed(1));
      });
      hd.setAttribute("cx", q[0][0].toFixed(1)); hd.setAttribute("cy", q[0][1].toFixed(1));
      const bx = t < hit ? lerp(20, 96, seg(t, 0.16, hit)) : lerp(96, 60, seg(t, hit, hit + 0.12));
      mv(ball, bx, 0); fade(ball, t < 0.16 ? 0 : t < hit ? 1 : 1 - seg(t, hit, hit + 0.12));
      txt(res, t >= 0.74 ? (act ? "비틀거리다 자세를 되찾음" : "힘이 빠져 그대로 쓰러짐") : "");
    };
  };

  P.forty = (d, p) => {
    const pois = p.pois || [0.98], sec = p.sec || 160;
    const pt = (u) => [24 + 152 * u, 62 + 14 * Math.sin(u * Math.PI * 2.4)];
    let s = "";
    for (let i = 0; i <= 48; i++) { const q = pt(i / 48); s += (i ? " L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }
    d.rect(14, 10, 172, 80, "box", 3);
    d.path(s, "ln dash");
    const ms = pois.map((u) => { const q = pt(u); const r = d.rect(q[0] - 4, q[1] - 18, 8, 8, "ln", 1); d.line(q[0], q[1] - 10, q[0], q[1] - 4, "ln"); return [u, r, q[0], q[1] - 14]; });
    d.line(24, 100, 176, 100, "ln");
    pois.forEach((u) => d.line(lerp(24, 176, u), 96, lerp(24, 176, u), 104, "ink"));
    d.text(14, 115, "0초", "t");
    d.text(186, 115, sec + "초", "t", "end");
    const head = d.line(0, 95, 0, 105, "acc");
    const hero = d.circle(0, 0, 3, "accf");
    const ring = d.ring();
    const gap = d.text(20, 21, "", "ti");
    const res = d.text(180, 21, "", "ti", "end");
    return (t) => {
      const u = seg(t, 0.05, 0.9), q = pt(u);
      mv(hero, q[0], q[1]); mv(head, lerp(24, 176, u), 0);
      let lastU = 0, lastM = null, mx = 0;
      ms.forEach((m) => { const hit = u >= m[0]; cls(m[1], hit ? "accf" : "ln"); if (hit) { mx = Math.max(mx, m[0] - lastU); lastU = m[0]; lastM = m; } });
      mx = Math.max(mx, u - lastU);
      txt(gap, "가장 긴 빈 길 " + Math.round(mx * sec) + "초");
      const r = lastM ? seg(u, lastM[0], lastM[0] + 0.06) : 1;
      ring.setAttribute("cx", String(lastM ? lastM[2] : 0)); ring.setAttribute("cy", String(lastM ? lastM[3] : 0));
      ring.setAttribute("r", String(3 + 9 * r)); fade(ring, lastM && r < 1 ? 1 - r : 0);
      const n = ms.filter((m) => u >= m[0]).length;
      txt(res, t >= 0.9 ? "볼거리 " + n + "곳" : "");
    };
  };

  P.weenie = (d, p) => {
    const w = !!p.weenie, hz = 42, vx = 100;
    d.line(14, hz, 186, hz, "ln");
    [-3, -1.5, 0, 1.5, 3].forEach((k) => d.line(vx + k * 6, hz, vx + k * 40, 118, "ln dim"));
    d.path("M14 42 Q34 32 58 42", "ln"); d.path("M64 42 Q80 36 96 42", "ln");
    if (w) {
      d.path("M143 42 L143 12 L155 12 L155 42", "acc");
      d.path("M141 12 L149 3 L157 12", "acc");
      d.circle(149, 18, 2, "accf");
    } else d.path("M120 42 Q150 32 186 42", "ln");
    const pts = w ? [[96, 110], [110, 92], [124, 74], [136, 58], [144, 48]] : [[96, 110], [74, 94], [104, 80], [72, 68], [98, 60], [84, 84], [110, 96]];
    const trail = d.path("", w ? "acc" : "ink dash");
    const hero = d.path("M0 -6 L4.5 4 L-4.5 4 Z", w ? "accf" : "fill");
    const q = d.text(0, 0, "?", "ti", "middle");
    const res = d.text(14, 22, "", "ti");
    return (t) => {
      const u = seg(t, 0.06, 0.86), k = u * (pts.length - 1), i = Math.min(Math.floor(k), pts.length - 2), f = ease(k - i);
      const x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
      let s = "M" + pts[0][0] + " " + pts[0][1];
      for (let j = 1; j <= i; j++) s += " L" + pts[j][0] + " " + pts[j][1];
      s += " L" + x.toFixed(1) + " " + y.toFixed(1);
      trail.setAttribute("d", s);
      const sc = lerp(1, 0.55, clamp((110 - y) / 62));
      hero.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ") scale(" + sc.toFixed(3) + ")");
      q.setAttribute("x", String(x + 9)); q.setAttribute("y", String(y - 6));
      on(q, !w && t > 0.2 && t < 0.95 && (k - i) > 0.85);
      txt(res, t >= 0.88 ? (w ? "탑을 보고 곧장 감" : "어디로 갈지 헤맴") : "");
    };
  };

  P.sightline = (d, p) => {
    const open = !!p.open, x0 = 30, y0 = 88, gx = 172, gy = 28, wx = 100;
    const a0 = Math.atan2(gy - y0, gx - x0), hy = y0 + (wx - x0) * Math.tan(a0);
    d.rect(14, 12, 172, 88, "box", 3);
    if (open) { d.line(wx, 12, wx, hy - 9, "ink"); d.line(wx, hy + 9, wx, 100, "ink"); }
    else d.line(wx, 12, wx, 100, "ink");
    d.line(138, 62, 186, 62, "ink");
    const goal = d.rect(gx - 5, gy - 5, 10, 10, "ln", 1);
    d.text(gx, 50, "출구", "t", "middle");
    const eye = d.line(x0, y0, x0, y0, "acc");
    const hero = d.rect(-4, -4, 8, 8, "fill", 1);
    const res = d.text(186, 114, "", "ti", "end");
    return (t) => {
      const sw = Math.sin(seg(t, 0.06, 0.9) * Math.PI * 3);
      let a = a0 - 0.15 + 0.5 * sw;
      if (open) a = lerp(a, a0, ease(seg(t, 0.3, 0.36)));
      const c = Math.cos(a), s = Math.sin(a);
      const lw = (wx - x0) / c, lt = s < 0 ? (12 - y0) / s : (100 - y0) / s;
      const see = open && Math.abs(a - a0) < 0.02;
      const len = see ? Math.hypot(gx - x0, gy - y0) : Math.min(lw, lt);
      const m = open ? 0.88 * ease(seg(t, 0.48, 0.84)) : 0;
      const hx = lerp(x0, gx, m), hy2 = lerp(y0, gy, m);
      mv(hero, hx, hy2);
      eye.setAttribute("x1", String(hx)); eye.setAttribute("y1", String(hy2));
      eye.setAttribute("x2", (x0 + c * len).toFixed(1)); eye.setAttribute("y2", (y0 + s * len).toFixed(1));
      fade(eye, t >= 0.06 ? 1 : 0);
      cls(goal, see ? "accf" : "ln");
      txt(res, open ? (t >= 0.84 ? "곧장 출구로" : see ? "틈 너머 출구가 보임" : "") : t >= 0.5 ? "출구가 안 보임" : "");
    };
  };

  P.systemic = (d, p) => {
    const sys = !!p.sys, G = 90, x0 = 52, ex = 164;
    d.line(14, G, 186, G, "ink");
    const xs = [];
    for (let x = 44; x <= 150; x += 9) xs.push(x);
    xs.forEach((x) => d.path("M" + (x - 2) + " " + G + " L" + (x - 3) + " " + (G - 7) + " M" + (x + 2) + " " + G + " L" + (x + 3) + " " + (G - 7), "ln"));
    const fl = xs.map((x) => d.path("M-3.5 0 Q-2 -7 0 -12 Q2 -7 3.5 0 Z", "accf"));
    d.rect(16, G - 16, 8, 16, "fill", 1);
    const foe = d.rect(ex - 6, G - 20, 12, 20, "ink", 1);
    const arrow = d.line(0, 0, 0, 0, "acc w2");
    const ring = d.ring();
    ring.setAttribute("cx", String(x0)); ring.setAttribute("cy", String(G - 4));
    d.text(14, 20, sys ? "불은 마른 풀로 번진다" : "불화살은 맞은 것만 태운다", sys ? "ta" : "t");
    const res = d.text(186, 112, "", "ti", "end");
    return (t) => {
      const a = seg(t, 0.06, 0.26), ax = lerp(26, x0, a), ay = G - 14 - 26 * Math.sin(a * Math.PI) + 10 * a;
      const dx = x0 - 26, dy = -26 * Math.PI * Math.cos(a * Math.PI) + 10;
      const n = Math.hypot(dx, dy) || 1;
      arrow.setAttribute("x1", (ax - 8 * dx / n).toFixed(1)); arrow.setAttribute("y1", (ay - 8 * dy / n).toFixed(1));
      arrow.setAttribute("x2", ax.toFixed(1)); arrow.setAttribute("y2", ay.toFixed(1));
      fade(arrow, t >= 0.06 ? 1 : 0);
      const r = seg(t, 0.26, 0.34);
      ring.setAttribute("r", String(3 + 8 * r)); fade(ring, t >= 0.26 && r < 1 ? 1 - r : 0);
      const front = sys ? seg(t, 0.28, 0.72) * (ex - x0) : 0;
      fl.forEach((el, i) => {
        const x = xs[i], dist = Math.abs(x - x0);
        let v = 0;
        if (sys) v = t >= 0.28 && dist <= front ? 1 : 0;
        else v = dist < 6 ? 1 - seg(t, 0.3, 0.46) : 0;
        if (t < 0.26) v = 0;
        const fl2 = 0.8 + 0.2 * Math.sin(t * 60 + i * 1.7);
        el.setAttribute("transform", "translate(" + x + " " + G + ") scale(1 " + (v * fl2).toFixed(3) + ")");
        fade(el, v);
      });
      const burn = sys && front >= ex - x0 - 8;
      cls(foe, burn ? "accf" : "ink");
      txt(res, t >= 0.74 ? (sys ? "번진 불이 적을 태움" : "화살만 꽂히고 끝") : "");
    };
  };

  P.invisible = (d, p) => {
    const lv = !!p.level, G = 90, pa = 126, pb = 150;
    d.line(14, G, pa, G, "ink"); d.line(pb, G, 186, G, "ink");
    d.path("M" + pa + " " + G + " L" + pa + " 112 L" + pb + " 112 L" + pb + " " + G, "ln");
    if (lv) { d.rect(64, G - 8, 12, 8, "acc", 1); d.text(70, G + 12, "낮은 턱", "ta", "middle"); }
    const hero = d.rect(-4, -10, 8, 10, "fill", 1);
    const ring = d.ring();
    ring.setAttribute("cx", "70"); ring.setAttribute("cy", String(G - 12));
    const pop = lv ? null : d.g("");
    if (pop) {
      pop.rect(0, 0, 200, 120, "soft2");
      pop.rect(34, 40, 132, 40, "box", 3);
      pop.text(100, 57, p.msg || "A 버튼으로 점프한다", "ti", "middle");
      pop.rect(84, 64, 32, 11, "ln", 2); pop.text(100, 72.5, "확인", "t", "middle");
    }
    d.line(14, 30, 186, 30, "ln");
    if (!lv) { d.rect(AX(0.06), 27, AX(0.44) - AX(0.06), 6, "hatch"); d.text(AX(0.25), 23, "멈춤", "t", "middle"); }
    const head = d.line(0, 26, 0, 34, "acc");
    const jumps = lv ? [[54, 86, 16], [pa - 6, pb + 6, 20]] : [[pa - 6, pb + 6, 20]];
    const res = d.text(186, 18, "", "ti", "end");
    return (t) => {
      const st = lv ? 0.06 : 0.46, u = seg(t, st, 0.92), x = lerp(22, 176, u);
      let y = G;
      jumps.forEach((j) => { if (x > j[0] && x < j[1]) { const v = (x - j[0]) / (j[1] - j[0]); y = G - j[2] * 4 * v * (1 - v); } });
      mv(hero, x, y); mv(head, AX(t), 0);
      if (pop) on(pop.el, t >= 0.06 && t < 0.44);
      const r = lv ? seg(x, 60, 80) : 1;
      ring.setAttribute("r", String(3 + 8 * r)); fade(ring, lv && x >= 60 && r < 1 ? 1 - r : 0);
      txt(res, lv ? (x > pb + 6 ? "턱에서 익힌 점프로 건넘" : "") : t >= 0.06 && t < 0.46 ? "게임 멈춤" : x > pb + 6 ? "읽고서야 출발" : "");
    };
  };

  P.director = (d, p) => {
    const dir = !!p.director, X = (u) => 24 + 160 * u, Y = (v) => 92 - 60 * v, lim = 0.85;
    const cyc = (u) => { const q = (u % 0.5) / 0.5; return q < 0.6 ? 0.15 + 0.7 * q / 0.6 : q < 0.7 ? lim : lim - 0.7 * (q - 0.7) / 0.3; };
    const f = dir ? cyc : (u) => Math.min(1, 1.12 * (1 - Math.exp(-2.6 * u)) + 0.05);
    if (dir) [0.35, 0.85].forEach((a) => { d.rect(X(a), 26, X(a + 0.15) - X(a), 66, "soft2"); d.text(X(a + 0.075), 34, "휴식", "t", "middle"); });
    d.line(24, 92, 184, 92, "ln"); d.line(24, 24, 24, 92, "ln");
    d.line(24, Y(lim), 184, Y(lim), "ln dash");
    d.text(28, Y(lim) - 3, "한계", "t");
    d.text(26, 18, "긴장도", "t");
    const sp = [];
    for (let u = 0.02; u < 1; u += 0.05) if (!dir || (u % 0.5) / 0.5 < 0.6) sp.push(u);
    d.text(24, 115, "적 출현", "t");
    const ticks = sp.map((u) => d.line(X(u), 98, X(u), 106, dir ? "acc" : "ink"));
    const curve = d.path("", dir ? "acc w2" : "ink w2");
    const dot = d.circle(0, 0, 2.5, dir ? "accf" : "fill");
    const res = d.text(184, 18, "", "ti", "end");
    return (t) => {
      const u = seg(t, 0.04, 0.92);
      let s = "";
      const N = Math.max(1, Math.round(u * 80));
      for (let i = 0; i <= N; i++) { const v = u * i / N; s += (i ? " L" : "M") + X(v).toFixed(1) + " " + Y(f(v)).toFixed(1); }
      curve.setAttribute("d", s);
      dot.setAttribute("cx", X(u).toFixed(1)); dot.setAttribute("cy", Y(f(u)).toFixed(1));
      ticks.forEach((el, i) => on(el, u >= sp[i]));
      txt(res, t >= 0.92 ? (dir ? "몰아친 뒤 쉬어 감" : "쉴 틈 없이 한계") : "");
    };
  };

  P.favor = (d, p) => {
    const fav = !!p.favor, tf = 0.3, ts = 0.7, G = 72, wx = 138;
    const X = (t) => lerp(30, 150, seg(t, 0.05, 0.8)), ax = X(tf);
    d.line(14, G, 186, G, "ln");
    d.rect(10, 54, 8, 18, "fill");
    d.text(10, 48, "쏜 쪽", "t");
    const ghost = d.rect(ax - 6, G - 20, 12, 20, "acc dash");
    const gl = d.text(ax, G - 25, "되감은 위치", "ta", "middle");
    d.rect(wx, 34, 24, 38, "hatch");
    const tg = d.rect(-6, -20, 12, 20, "ink");
    d.text(wx + 12, 29, "엄폐물", "t", "middle");
    const shot = d.line(18, 62, ax, 62, "acc");
    const ring = d.ring();
    ring.setAttribute("cx", String(ax)); ring.setAttribute("cy", "62");
    const miss = d.cross(ax, 62, "ink");
    d.line(14, 96, 186, 96, "ln");
    d.rect(AX(tf), 94, AX(ts) - AX(tf), 4, "hatch");
    d.text((AX(tf) + AX(ts)) / 2, 90, "지연", "t", "middle");
    d.line(AX(tf), 92, AX(tf), 100, "ink"); d.text(AX(tf), 110, "발사", "t", "middle");
    d.line(AX(ts), 92, AX(ts), 100, "ink"); d.text(AX(ts), 110, "서버 판정", "t", "middle");
    const head = d.line(0, 90, 0, 102, "ln");
    const res = d.text(186, 16, "", "ti", "end");
    return (t) => {
      const judged = t >= ts, r = seg(t, ts, ts + 0.1);
      mv(tg, X(t), G);
      fade(shot, t >= tf && t < tf + 0.08 ? 1 : 0);
      on(ghost, fav && judged); on(gl, fav && judged);
      ring.setAttribute("r", String(4 + 10 * r)); fade(ring, fav && judged ? 1 - r : 0);
      on(miss, !fav && judged);
      cls(tg, (fav && judged ? "accf" : "ink") + (X(t) > wx - 4 ? " dim" : ""));
      mv(head, AX(t), 0);
      txt(res, judged ? (fav ? "엄폐 뒤에서 맞음" : "빗나감 판정") : t >= tf ? "쏜 화면에선 명중" : "");
    };
  };

  P.magnet = (d, p) => {
    const mg = !!p.magnet, shots = [0.16, 0.4, 0.64], fly = 0.1, tx = 118, ty = 44, rx = 98, ry = 50;
    const q = (u) => (mg
      ? [lerp(lerp(100, 99, u), lerp(99, tx, u), u), lerp(lerp(114, 70, u), lerp(70, ty, u), u)]
      : [lerp(100, 97, u), lerp(114, 18, u)]);
    let pd = "";
    for (let i = 0; i <= 20; i++) { const a = q(i / 20); pd += (i ? " L" : "M") + a[0].toFixed(1) + " " + a[1].toFixed(1); }
    if (mg) d.circle(tx, ty, 22, "acc dash");
    const tg = d.circle(tx, ty, 8, "ink");
    d.circle(tx, ty, 1.5, "fill");
    const trail = d.path(pd, "ln dash");
    const ret = d.g("ink");
    ret.line(rx - 8, ry, rx - 3, ry, ""); ret.line(rx + 3, ry, rx + 8, ry, ""); ret.line(rx, ry - 8, rx, ry - 3, ""); ret.line(rx, ry + 3, rx, ry + 8, "");
    d.text(rx - 11, ry + 3, "조준점", "t", "end");
    d.rect(95, 108, 10, 12, "fill");
    const bul = d.circle(0, 0, 2, "accf");
    const ring = d.ring();
    ring.setAttribute("cx", String(tx)); ring.setAttribute("cy", String(ty));
    const res = d.text(186, 16, "", "ti", "end");
    return (t) => {
      const c = shots.filter((s) => t >= s).length, s = c ? shots[c - 1] : -1, u = seg(t, s, s + fly);
      const a = q(u);
      mv(bul, a[0], a[1]); on(bul, c && u < 1);
      fade(trail, c ? 1 : 0);
      const done = shots.filter((x) => t >= x + fly).length, r = seg(t, s + fly, s + fly + 0.06);
      ring.setAttribute("r", String(8 + 8 * r)); fade(ring, mg && c && u >= 1 && r < 1 ? 1 - r : 0);
      cls(tg, mg && c && u >= 1 && r < 1 ? "accf" : "ink");
      txt(res, done ? (mg ? "명중 " + done + "/3" : "빗나감 " + done + "/3") : "");
    };
  };

  P.confirm = (d, p) => {
    const cf = !!p.confirm, shots = [0.2, 0.45, 0.7], cx = 56, cy = 54, rows = [["소리", 34], ["표시", 56], ["반응", 78]];
    const X = (t) => 132 + 54 * t;
    const tg = d.g("");
    tg.circle(cx, 36, 5, "ln"); tg.rect(cx - 7, 43, 14, 24, "ln", 2);
    const tgf = tg.rect(cx - 7, 43, 14, 24, "accf soft", 2);
    d.rect(cx - 16, 76, 32, 4, "ln");
    const hp = d.rect(cx - 16, 76, 32, 4, "fill");
    const ch = d.g("ink");
    ch.line(cx - 12, cy, cx - 6, cy, ""); ch.line(cx + 6, cy, cx + 12, cy, ""); ch.line(cx, cy - 12, cx, cy - 6, ""); ch.line(cx, cy + 6, cx, cy + 12, "");
    const xm = d.g("acc w2");
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([i, j]) => xm.line(cx + i * 4, cy + j * 4, cx + i * 8, cy + j * 8, ""));
    const snd = d.g("acc");
    snd.path("M78 44 Q84 54 78 64", ""); snd.path("M84 40 Q92 54 84 68", "");
    const dmg = d.text(cx + 14, 30, "-25", "ta");
    const ticks = [];
    rows.forEach(([l, y]) => {
      d.text(108, y + 3, l, "t");
      d.line(132, y, 186, y, "ln dash");
      if (cf) shots.forEach((s) => ticks.push([d.line(X(s), y - 5, X(s), y + 5, "acc"), s]));
    });
    const head = d.line(0, 26, 0, 86, "ln");
    const res = d.text(186, 108, "", "ti", "end");
    return (t) => {
      const c = shots.filter((s) => t >= s).length, s = c ? shots[c - 1] : -1, k = c ? 1 - seg(t, s, s + 0.1) : 0;
      hp.setAttribute("width", String(32 * (1 - 0.3 * c)));
      ticks.forEach(([el, x]) => on(el, t >= x));
      mv(head, X(t), 0);
      if (cf) {
        mv(tg.el, 3 * k, 0); fade(tgf, k);
        fade(xm.el, k); fade(snd.el, k);
        fade(dmg, k); mv(dmg, 0, -8 * (1 - k));
      } else { fade(tgf, 0); fade(xm.el, 0); fade(snd.el, 0); fade(dmg, 0); }
      txt(res, c ? (cf ? "명중 " + c + "/3 · 바로 앎" : "맞았는지 모름") : "");
    };
  };

  P.strafe = (d, p) => {
    const st = !!p.strafe, v0 = p.v0 || 320, v1 = p.v1 || 400;
    d.rect(54, 12, 132, 100, "soft2");
    d.rect(14, 64, 40, 48, "box", 2); d.text(34, 108, "출발", "t", "middle");
    d.rect(136, 12, 50, 34, "box", 2); d.text(161, 24, "착지점", "t", "middle");
    const pt = (u) => {
      if (!st) return [lerp(30, 170, u), 88];
      const a = 1 - u;
      return [a * a * a * 30 + 3 * a * a * u * 80 + 3 * a * u * u * 120 + u * u * u * 156, a * a * a * 88 + 3 * a * a * u * 88 + 3 * a * u * u * 70 + u * u * u * 32];
    };
    const trail = d.path("", "ln dash");
    const hero = d.circle(0, 0, 4, st ? "accf" : "fill");
    const ring = d.ring();
    const spd = d.text(14, 20, "", "t");
    const key = d.text(186, 100, "", st ? "ta" : "t", "end");
    const res = d.text(186, 112, "", "ti", "end");
    return (t) => {
      const u = seg(t, 0.08, 0.75), a = pt(u), air = a[0] > 54 && u < 1;
      let s = "";
      for (let i = 0; i <= 24; i++) { const b = pt(u * i / 24); s += (i ? " L" : "M") + b[0].toFixed(1) + " " + b[1].toFixed(1); }
      trail.setAttribute("d", s);
      mv(hero, a[0], a[1]);
      const fall = st ? 0 : seg(t, 0.75, 0.85);
      hero.setAttribute("r", String(4 * (1 - fall)));
      const r = seg(t, 0.75, 0.85);
      ring.setAttribute("cx", String(a[0])); ring.setAttribute("cy", String(a[1]));
      ring.setAttribute("r", String(st ? 4 + 8 * r : 8 - 6 * r)); fade(ring, t >= 0.75 ? 1 - r : 0);
      const v = st ? Math.round(lerp(v0, v1, seg(a[0], 54, 156))) : v0;
      txt(spd, "속도 " + v);
      txt(key, air ? (st ? "A + 마우스 ←" : "공중 입력 무시") : "");
      txt(res, t >= 0.78 ? (st ? "착지 · 속도 " + v1 : "추락") : "");
    };
  };

  P.momentum = (d, p) => {
    const keep = !!p.keep, G = 60, N = 200, marks = [0.3, 0.5, 0.7], b = 1.25;
    const vel = (u) => {
      if (keep) return u < 0.3 ? 1 : b;
      let v = 1;
      marks.forEach((m) => { if (u >= m) v = 0.25 + 0.75 * seg(u, m, m + 0.14); });
      return v;
    };
    const K = 156 / (0.3 + 0.7 * b), xs = [0];
    for (let i = 1; i <= N; i++) xs.push(xs[i - 1] + vel((i - 0.5) / N) / N);
    const pos = (u) => 20 + K * xs[Math.round(u * N)];
    d.line(14, G, 186, G, "ln");
    d.line(180, G - 30, 180, G, "ink"); d.path("M180 30 L190 34 L180 38", "ink");
    const VY = (v) => 112 - 18 * v;
    d.line(14, 112, 186, 112, "ln");
    d.text(14, 82, "속도", "t");
    [["슬라이드", 0.3], ["점프", 0.5], ["착지", 0.7]].forEach(([l, m]) => { d.line(AX(m), 86, AX(m), 112, "ln dash"); d.text(AX(m) + 2, 84, l, "t"); });
    const graph = d.path("", keep ? "acc" : "ink");
    const hero = d.rect(0, 0, 10, 14, keep ? "accf" : "fill");
    const res = d.text(14, 18, "", "ti");
    return (t) => {
      const u = seg(t, 0.05, 0.9), x = pos(u);
      let h = 14, w = 10, y = G;
      if (u >= 0.3 && u < 0.5) { h = 6; w = 14; }
      if (u >= 0.5 && u < 0.7) { const k = seg(u, 0.5, 0.7); y = G - 4 * 24 * k * (1 - k); }
      hero.setAttribute("width", String(w)); hero.setAttribute("height", String(h));
      mv(hero, x - w / 2, y - h);
      let s = "";
      const n = Math.max(1, Math.round(u * 60));
      for (let i = 0; i <= n; i++) { const uu = u * i / n; s += (i ? " L" : "M") + AX(uu).toFixed(1) + " " + VY(vel(uu)).toFixed(1); }
      graph.setAttribute("d", s);
      txt(res, t >= 0.9 ? (keep ? "속도를 이어 목표 도착" : "끊길 때마다 다시 가속") : "");
    };
  };

  P.drift = (d, p) => {
    const fg = !!p.forgive, lim = fg ? 55 : 30, peak = fg ? 38 : 48;
    const cx = 68, cy = 64, R = 34, L1 = 48, L2 = Math.PI / 2 * R, L3 = 118, TOT = L1 + L2 + L3;
    const at = (s) => {
      if (s < L1) return [34, 112 - s, -90];
      s -= L1;
      if (s < L2) { const a = Math.PI + s / R; return [cx + R * Math.cos(a), cy + R * Math.sin(a), a * 180 / Math.PI - 270]; }
      s -= L2;
      return [68 + s, 30, 0];
    };
    const slip = (s) => peak * ease(seg(s, L1 - 8, L1 + L2 * 0.55)) * (1 - seg(s, L1 + L2, L1 + L2 + 34));
    const sAt = (t) => TOT * seg(t, 0.05, 0.9);
    let tsp = 2;
    if (!fg) for (let i = 0; i <= 400; i++) { if (slip(sAt(i / 400)) > lim) { tsp = i / 400; break; } }
    d.line(24, 112, 24, 64, "ink"); d.line(44, 112, 44, 64, "ink");
    d.path("M24 64 A44 44 0 0 1 68 20", "ink"); d.path("M44 64 A24 24 0 0 1 68 40", "ink");
    d.line(68, 20, 186, 20, "ink"); d.line(68, 40, 186, 40, "ink");
    const gx = 150, gy = 102, gr = 16;
    const gp = (th, r) => [gx + r * Math.cos(Math.PI + th * Math.PI / 90), gy + r * Math.sin(Math.PI + th * Math.PI / 90)];
    d.path("M" + (gx - gr) + " " + gy + " A" + gr + " " + gr + " 0 0 1 " + (gx + gr) + " " + gy, "ln");
    const be = gp(lim, gr);
    d.path("M" + (gx - gr) + " " + gy + " A" + gr + " " + gr + " 0 0 1 " + be[0].toFixed(1) + " " + be[1].toFixed(1), fg ? "acc w2" : "ink w2");
    const bl = gp(lim, gr + 7);
    d.text(bl[0], bl[1], lim + "°", fg ? "ta" : "t", "middle");
    d.text(gx, 114, "미끄럼각", "t", "middle");
    const needle = d.line(gx, gy, gx, gy, "ink");
    const car = d.g("");
    car.rect(-6, -3.5, 12, 7, "fill", 1); car.line(4, -3.5, 4, 3.5, "ink");
    const assist = d.text(186, 66, "", "ta", "end");
    const res = d.text(186, 54, "", "ti", "end");
    return (t) => {
      let x, y, rot, sl;
      if (t < tsp) {
        const a = at(sAt(t)); sl = slip(sAt(t)); x = a[0]; y = a[1]; rot = a[2] + sl;
      } else {
        const a = at(sAt(tsp)), h = a[2] * Math.PI / 180, k = 1 - Math.exp(-6 * (t - tsp)), sp = ease(seg(t, tsp, tsp + 0.35));
        x = a[0] + 36 * k * Math.cos(h); y = a[1] + 36 * k * Math.sin(h);
        rot = a[2] + lim + 540 * sp; sl = 90;
      }
      car.el.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ") rotate(" + rot.toFixed(1) + ")");
      const n = gp(Math.min(sl, 90), gr - 3);
      needle.setAttribute("x2", n[0].toFixed(2)); needle.setAttribute("y2", n[1].toFixed(2));
      txt(assist, fg && sl > 26 ? "자동 역조향" : "");
      txt(res, t >= tsp ? "스핀 · 코스 이탈" : fg && t >= 0.8 ? "코너 탈출" : "");
    };
  };

  const STATUS = ["대기", "재생 중", "완료"];
  const live = new Set();
  let raf = 0;
  const reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function tick(now) {
    raf = 0;
    live.forEach((c) => c.frame(now));
    if (live.size) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && live.size) raf = requestAnimationFrame(tick); }

  const MAXLIVE = 8, seen = new Map();
  let pick = 0;
  function rebalance() {
    pick = 0;
    const top = new Set([...seen].sort((a, b) => b[1] - a[1]).slice(0, MAXLIVE).map((x) => x[0]));
    seen.forEach((r, c) => c.visible(top.has(c)));
  }
  const schedule = () => { if (!pick) pick = requestAnimationFrame(rebalance); };
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const c = e.target.__viz;
      if (!c) return;
      if (e.isIntersecting) seen.set(c, e.intersectionRatio); else { seen.delete(c); c.visible(false, true); }
    });
    schedule();
  }, { rootMargin: "80px", threshold: [0, 0.25, 0.5, 0.75, 1] }) : null;

  function buildPane(side, n, label, caption, is3d) {
    const fig = document.createElement("figure");
    fig.className = "pane pane-" + side;
    fig.innerHTML =
      '<figcaption class="pane-head"><span class="pane-n">' + n + '</span><span class="pane-l">' + label +
      '</span><span class="pane-st" data-st="0">대기</span></figcaption>' +
      (is3d ? '<canvas aria-hidden="true"></canvas>' : '<svg viewBox="0 0 200 120" aria-hidden="true" focusable="false"></svg>') +
      (caption ? '<p class="pane-cap"></p>' : "");
    if (caption) fig.querySelector(".pane-cap").textContent = caption;
    return fig;
  }

  function mount(host, anim, opts) {
    opts = opts || {};
    if (!anim || !anim.preset) { host.hidden = true; return null; }
    const is3d = !P[anim.preset];
    const base = anim.params || {};
    host.classList.add("viz");
    host.dataset.preset = anim.preset;
    host.innerHTML = "";
    const sides = [["without", "01", "없을 때"], ["with", "02", "있을 때"]];
    const panes = sides.map(([side, n, label]) => {
      const p = Object.assign({}, base, anim[side] || {});
      const fig = buildPane(side, n, label, opts.captions ? p.caption : "", is3d);
      host.appendChild(fig);
      const pane = { fig, st: fig.querySelector(".pane-st"), update: null };
      if (!is3d) { pane.update = P[anim.preset](new Draw(fig.querySelector("svg")), p, side); return pane; }
      let draw = null, last = 0;
      pane.update = (t) => { last = t; if (draw) draw(t); };
      load3d().then((m) => {
        if (!m.P3[anim.preset]) throw new Error("preset");
        draw = m.make(fig.querySelector("canvas"), anim.preset, p, side);
        draw(last);
      }).catch(() => { host.hidden = true; });
      return pane;
    });
    let start = 0, mode = "", once = false, phase = -1;
    const ctrl = {
      frame(now) {
        if (!start) start = now;
        let e = now - start;
        if (once && e >= LOOP) { once = false; live.delete(ctrl); e = LOOP - 1; }
        e %= LOOP;
        let t = 0, ph = 0;
        if (e < IDLE) { t = 0; ph = 0; } else if (e < IDLE + PLAY) { t = (e - IDLE) / PLAY; ph = 1; } else { t = 1; ph = 2; }
        render(t, ph);
      },
      visible(v, off) {
        const m = v ? "run" : off ? "off" : "still";
        if (reduce.matches || m === mode) return;
        mode = m;
        if (v) { start = 0; live.add(ctrl); wake(); } else { live.delete(ctrl); if (!off) render(1, 2); }
      },
      play() { start = 0; once = reduce.matches; live.add(ctrl); wake(); },
      seek(t) { live.delete(ctrl); render(t, t >= 1 ? 2 : t > 0 ? 1 : 0); },
      destroy() { live.delete(ctrl); if (io) io.unobserve(host); if (seen.delete(ctrl)) schedule(); }
    };
    function render(t, ph) {
      panes.forEach((pn) => pn.update(t));
      if (ph !== phase) {
        phase = ph;
        host.dataset.phase = String(ph);
        panes.forEach((pn) => { pn.st.textContent = STATUS[ph]; pn.st.dataset.st = String(ph); });
      }
    }
    render(reduce.matches ? 1 : 0, reduce.matches ? 2 : 0);
    host.__viz = ctrl;
    if (reduce.matches) {
      host.classList.add("viz-still");
      host.addEventListener("click", (ev) => { if (!ev.target.closest("a,button")) ctrl.play(); });
    } else if (io) io.observe(host);
    else { live.add(ctrl); wake(); }
    return ctrl;
  }

  function unmountAll(root) {
    (root || document).querySelectorAll(".viz").forEach((el) => { if (el.__viz) el.__viz.destroy(); el.__viz = null; });
  }

  window.WTFViz = { mount, unmountAll, presets: Object.keys(P) };
})();
