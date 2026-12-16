import { c, ink, paper, orange, light, muted, panel, grey, clamp, mix, ease, box, oval, path, text, pill, grid, shade } from "../illustrations.js";

export const P = {};

function impastoRng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function impastoHash(x, y, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function impastoNoise(x, y, s) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    fx = x - xi,
    fy = y - yi;
  const u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy);
  const a = impastoHash(xi, yi, s),
    b = impastoHash(xi + 1, yi, s),
    d = impastoHash(xi, yi + 1, s),
    e = impastoHash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
}
function impastoBake(x0, y0, w, h, fn) {
  const cv = document.createElement("canvas");
  cv.width = w * 2;
  cv.height = h * 2;
  const g = cv.getContext("2d");
  const img = g.createImageData(cv.width, cv.height);
  const d = img.data,
    out = [0, 0, 0, 0];
  for (let j = 0; j < cv.height; j++)
    for (let i = 0; i < cv.width; i++) {
      out[3] = 255;
      fn(x0 + (i + 0.5) / 2, y0 + (j + 0.5) / 2, out);
      const k = (j * cv.width + i) * 4;
      d[k] = out[0];
      d[k + 1] = out[1];
      d[k + 2] = out[2];
      d[k + 3] = out[3];
    }
  g.putImageData(img, 0, 0);
  return cv;
}
function impastoBrush(x, y, wet) {
  path([x + 12, y - 12, x + 60, y - 64], "#d8ccb2", 7);
  path([x + 5, y - 5, x + 16, y - 16], orange, 10);
  oval(x, y, 7, 7, ink);
  oval(x, y, 5.5, 5.5, wet);
}

let impastoCache;
function impastoApple(x, y) {
  const dx = (x - 240) / 1.08,
    dy = y - 156;
  const dip = dy < 0 ? 18 * Math.exp(-(dx * dx) / 900) * Math.min(1, -dy / 60) : 0;
  return Math.hypot(dx, dy) - (98 - dip);
}
function impastoScene() {
  if (impastoCache) return impastoCache;
  const rnd = impastoRng(7);
  const strokes = [];
  for (let y = 52; y < 264; y += 9)
    for (let x = 126; x < 356; x += 12) {
      const px = x + (rnd() - 0.5) * 8,
        py = y + (rnd() - 0.5) * 6;
      if (impastoApple(px, py) > -2) continue;
      const a = Math.atan2(py - 156, (px - 240) / 1.08) + Math.PI / 2 + (rnd() - 0.5) * 0.5;
      strokes.push({ x: px, y: py, a, L: 28 + rnd() * 14, w: 15 + rnd() * 5, j: rnd(), p: rnd() * 6, key: py + 0.3 * px + rnd() * 24 });
    }
  strokes.sort((s, q) => s.key - q.key);
  const W = 960,
    H = 600;
  const hgt = new Float32Array(W * H),
    cov = new Float32Array(W * H),
    alb = new Float32Array(W * H * 3);
  for (const s of strokes) {
    const ca = Math.cos(s.a),
      sa = Math.sin(s.a);
    const dx = (s.x - 240) / 1.08,
      dy = s.y - 156;
    const lit = clamp(0.5 + (-dx * 0.55 - dy * 0.75) / 120);
    let r = lit < 0.5 ? 110 + 172 * lit : 196 + 70 * (lit - 0.5);
    let g = lit < 0.5 ? 22 + 46 * lit : 45 + 120 * (lit - 0.5);
    let b = lit < 0.5 ? 28 + 24 * lit : 40 + 50 * (lit - 0.5);
    const j = s.j - 0.5;
    r += j * 30;
    g += j * 26 + (s.j > 0.8 ? 26 : 0);
    b += j * 10;
    const R = (s.L + s.w) / 2 + 2;
    for (let py = Math.max(0, Math.floor((s.y - R) * 2)); py < Math.min(H, (s.y + R) * 2); py++)
      for (let px = Math.max(0, Math.floor((s.x - R) * 2)); px < Math.min(W, (s.x + R) * 2); px++) {
        const lx = px / 2 - s.x,
          ly = py / 2 - s.y;
        const u = lx * ca + ly * sa,
          v = -lx * sa + ly * ca;
        const q = Math.abs(u) / (s.L / 2);
        if (q >= 1) continue;
        const wv = (s.w / 2) * (1 - 0.45 * q ** 4);
        const rr = Math.abs(v) / wv;
        if (rr >= 1) continue;
        const a = clamp((1 - rr) * 5) * clamp((1 - q) * 6);
        const hs =
          0.55 +
          0.13 * Math.sin(v * 1.3 + s.p) +
          0.55 * Math.exp(-(((rr - 0.82) / 0.14) ** 2)) +
          1.1 * Math.exp(-(((u - s.L * 0.38) / 3.2) ** 2));
        const k = py * W + px;
        hgt[k] = hgt[k] * (1 - a) + (hs + 0.35 * hgt[k]) * a;
        cov[k] = Math.max(cov[k], a);
        alb[k * 3] = alb[k * 3] * (1 - a) + r * a;
        alb[k * 3 + 1] = alb[k * 3 + 1] * (1 - a) + g * a;
        alb[k * 3 + 2] = alb[k * 3 + 2] * (1 - a) + b * a;
      }
  }
  const make = (relief) => {
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const g = cv.getContext("2d");
    const img = g.createImageData(W, H),
      d = img.data;
    const lx = -0.55,
      ly = -0.65,
      lz = 0.75,
      ln = Math.hypot(lx, ly, lz);
    const hx = lx / ln,
      hy = ly / ln,
      hz = lz / ln + 1,
      hn = Math.hypot(hx, hy, hz);
    for (let py = 1; py < H - 1; py++)
      for (let px = 1; px < W - 1; px++) {
        const k = py * W + px;
        if (cov[k] <= 0) continue;
        let r = alb[k * 3],
          g2 = alb[k * 3 + 1],
          b = alb[k * 3 + 2];
        if (relief) {
          const gx = (hgt[k + 1] - hgt[k - 1]) * 1.5,
            gy = (hgt[k + W] - hgt[k - W]) * 1.5;
          const nn = Math.hypot(gx, gy, 1);
          const nx = -gx / nn,
            ny = -gy / nn,
            nz = 1 / nn;
          const ndl = (nx * lx + ny * ly + nz * lz) / ln;
          const shadeF = Math.max(0.3, Math.min(1.55, ndl / (lz / ln)));
          const sp = Math.max(0, (nx * hx + ny * hy + nz * hz) / hn) ** 40 * 0.85;
          r = r * shadeF + sp * 255;
          g2 = g2 * shadeF + sp * 238;
          b = b * shadeF + sp * 212;
        }
        const o = k * 4;
        d[o] = r;
        d[o + 1] = g2;
        d[o + 2] = b;
        d[o + 3] = cov[k] * 255;
      }
    g.putImageData(img, 0, 0);
    return cv;
  };
  impastoCache = { strokes, flat: make(false), relief: make(true) };
  return impastoCache;
}
function impastoShape(s, f) {
  const ca = Math.cos(s.a),
    sa = Math.sin(s.a),
    hw = s.w / 2 + 1,
    u0 = -s.L / 2 - 1,
    u1 = u0 + (s.L + 2) * f;
  const pts = [
    [u0, 0],
    [u0 + 4, -hw],
    [u1, -hw],
    [u1, hw],
    [u0 + 4, hw]
  ];
  pts.forEach(([u, v], i) => {
    const x = s.x + u * ca - v * sa,
      y = s.y + u * sa + v * ca;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  });
  c.closePath();
}
P.impasto = [
  4.2,
  (t, on) => {
    grid();
    box(104, 26, 272, 258, "#3a3631", 8);
    const S = impastoScene();
    const N = S.strokes.length;
    const p = clamp((t - 0.4) / 3.3) * N;
    const n = Math.floor(p);
    c.beginPath();
    c.ellipse(240, 157, 104, 97, 0, 0, Math.PI * 2);
    c.strokeStyle = "#8d877a";
    c.lineWidth = 1.5;
    c.stroke();
    c.save();
    c.beginPath();
    for (let i = 0; i < Math.min(n, N); i++) impastoShape(S.strokes[i], 1);
    if (n < N) impastoShape(S.strokes[n], p - n);
    c.clip();
    c.drawImage(on ? S.relief : S.flat, 0, 0, 480, 300);
    c.restore();
    path([238, 66, 242, 44, 250, 34], "#4b3424", 6);
    if (n < N && t > 0.4) {
      const s = S.strokes[n];
      const u = -s.L / 2 + s.L * (p - n);
      impastoBrush(s.x + u * Math.cos(s.a), s.y + u * Math.sin(s.a), "#c0392f");
    }
    if (t < 0.4) return "밑그림";
    if (n < N) return "칠하는 중";
    return on ? "붓 자국이 솟음" : "면이 평평함";
  }
];

let scumblingCache;
function scumblingRidge(x) {
  const peaks = [
    [96, 100],
    [205, 122],
    [298, 80],
    [404, 108]
  ];
  let sum = 0;
  for (const [px, py] of peaks) sum += Math.exp(-(py + Math.abs(x - px) * 0.62) / 9);
  return -9 * Math.log(sum) + 3 * impastoNoise(x / 9, 1, 7);
}
function scumblingFog(x, y) {
  let r = 0;
  for (let i = -2; i <= 2; i++) r += scumblingRidge(x + i * 16) / 5;
  return Math.exp(-(((y - (r + 22)) / 32) ** 2)) * clamp((x - 42) / 34) * clamp((438 - x) / 34) * clamp((218 - y) / 16);
}
function scumblingScene() {
  if (scumblingCache) return scumblingCache;
  const front = (x) => 236 - 24 * Math.abs(Math.sin(x * 0.011 + 0.9)) - 6 * impastoNoise(x / 12, 0, 6);
  const under = impastoBake(40, 30, 400, 240, (x, y, o) => {
    const n = impastoNoise(x / 16, y / 16, 3) * 0.6 + impastoNoise(x / 5, y / 5, 4) * 0.4;
    const top = scumblingRidge(x);
    if (y > front(x)) {
      const k = 0.75 + 0.4 * n;
      o[0] = 44 * k;
      o[1] = 36 * k;
      o[2] = 30 * k;
    } else if (y > top) {
      const d = y - top;
      const k = 0.72 + 0.32 * n + 0.22 * Math.exp(-d / 5) - 0.12 * clamp(d / 120);
      o[0] = 56 * k;
      o[1] = 72 * k;
      o[2] = 104 * k;
    } else {
      const k = (y - 30) / 120;
      o[0] = 12 + 14 * k + 5 * n;
      o[1] = 16 + 16 * k + 5 * n;
      o[2] = 32 + 22 * k + 5 * n;
    }
  });
  const veil = impastoBake(40, 36, 400, 184, (x, y, o) => {
    const fine = impastoNoise(x / 6 + Math.sin(y / 9), y / 6 + Math.cos(x / 9), 8);
    const grain = impastoNoise(x / 1.1, y / 1.1, 9);
    const weave = 0.5 + 0.25 * (Math.sin(x * 2.4) + Math.sin(y * 2.4));
    const body = impastoNoise(x / 34, y / 22, 10);
    const env = scumblingFog(x, y);
    const n = 0.42 * fine + 0.14 * grain + 0.08 * weave + 0.36 * body;
    const a = clamp((n - 0.5 + 0.14 * env) * 4.4) * Math.sqrt(env);
    const k = 0.94 + 0.1 * grain;
    o[0] = 206 * k;
    o[1] = 198 * k;
    o[2] = 186 * k;
    o[3] = a * 245;
  });
  const flat = impastoBake(40, 36, 400, 184, (x, y, o) => {
    o[0] = 204;
    o[1] = 196;
    o[2] = 184;
    o[3] = 0.62 * 255 * scumblingFog(x, y);
  });
  scumblingCache = { under, veil, flat };
  return scumblingCache;
}
function scumblingAt(s) {
  const r = Math.min(1, Math.floor(s * 2)),
    f = s * 2 - r;
  const x = r ? 422 - 364 * f : 58 + 364 * f;
  return [x + 15 * Math.cos(f * 40), scumblingRidge(x) + (r ? 40 : -2) + 13 * Math.sin(f * 40)];
}
P.scumbling = [
  4.1,
  (t, on) => {
    grid();
    const S = scumblingScene();
    c.drawImage(S.under, 40, 30, 400, 240);
    const s = clamp((t - 0.4) / 3.3);
    if (s > 0) {
      c.save();
      if (s < 1) {
        c.beginPath();
        const steps = Math.floor(s * 300);
        for (let i = 0; i <= steps; i++) {
          const [x, y] = scumblingAt(i / 300);
          c.moveTo(x + 30, y);
          c.arc(x, y, 30, 0, Math.PI * 2);
        }
        c.clip();
      }
      c.drawImage(on ? S.veil : S.flat, 40, 36, 400, 184);
      c.restore();
    }
    if (s > 0 && s < 1) {
      const [x, y] = scumblingAt(s);
      impastoBrush(x, y, "#ccc4b8");
    }
    if (t < 0.4) return "어두운 밑층";
    if (s < 1) return "문지르는 중";
    return on ? "밑색이 틈으로 비침" : "뿌연 막이 덮음";
  }
];

let glazingCache;
function glazingValue(x, y) {
  const px = x + 16 * Math.sin(y * 0.02 + x * 0.012);
  const fold = Math.sin(px * 0.072) + 0.45 * Math.sin(px * 0.15 + 1.3);
  const side = 0.12 * (1 - (x - 96) / 288);
  const top = 0.1 * Math.exp(-(y - 60) / 18);
  return Math.max(0.1, Math.min(0.96, 0.5 + 0.28 * fold + side - top));
}
function glazingScene() {
  if (glazingCache) return glazingCache;
  const hem = (x) => 262 + 7 * Math.sin(x * 0.08);
  const bake = (fn) =>
    impastoBake(90, 56, 300, 216, (x, y, o) => {
      if (x < 96 || x > 384 || y < 60 || y > hem(x)) {
        o[3] = 0;
        return;
      }
      fn(glazingValue(x, y), o);
    });
  const gris = (v, o) => {
    o[0] = 14 + 232 * v;
    o[1] = 13 + 225 * v;
    o[2] = 12 + 214 * v;
  };
  const glaze = (k) => (v, o) => {
    gris(v, o);
    o[0] *= 0.96 ** k;
    o[1] *= 0.5 ** k;
    o[2] *= 0.56 ** k;
  };
  const opaque = (k) => (v, o) => {
    let r = 178,
      g = 80,
      b = 86;
    if (k > 1) {
      const f = clamp((v - 0.5) * 2.2);
      r += (238 - r) * f;
      g += (196 - g) * f;
      b += (194 - b) * f;
    }
    if (k > 2) {
      const f = clamp((0.46 - v) * 2.6);
      r += (98 - r) * f;
      g += (74 - g) * f;
      b += (76 - b) * f;
    }
    o[0] = r;
    o[1] = g;
    o[2] = b;
  };
  glazingCache = {
    gris: bake(gris),
    glaze: [1, 2, 3].map((k) => bake(glaze(k))),
    opaque: [1, 2, 3].map((k) => bake(opaque(k)))
  };
  return glazingCache;
}
P.glazing = [
  4.2,
  (t, on) => {
    grid();
    const S = glazingScene();
    const layers = on ? S.glaze : S.opaque;
    const starts = [0.4, 1.55, 2.7];
    let k = 0;
    while (k < 3 && t >= starts[k]) k++;
    const f = k ? clamp((t - starts[k - 1]) / 1.05) : 0;
    c.drawImage(k > 1 ? layers[k - 2] : S.gris, 90, 56, 300, 216);
    let front = 0;
    if (k) {
      front = 90 + 300 * f;
      c.save();
      c.beginPath();
      c.rect(90, 40, front - 90, 240);
      c.clip();
      c.drawImage(layers[k - 1], 90, 56, 300, 216);
      c.restore();
    }
    box(84, 52, 312, 7, "#8a7f6c", 3);
    pill(k ? k + "겹째" : "흑백 밑칠", 52, 26, paper, ink, 15);
    if (k && f < 1) impastoBrush(front, 80 + 170 * (0.5 + 0.5 * Math.sin(t * 15)), on ? "#b8202e" : "#c8848a");
    if (!k) return "밑칠 마름";
    if (f < 1) return k + "겹째 칠하는 중";
    if (k < 3) return "마르는 중";
    return on ? "주름 명암이 비침" : "명암을 덮어 탁함";
  }
];

let drybrushCache;
function drybrushHeight(x, y) {
  const plank = y < 150 ? 0 : 1;
  const top = plank ? 152 : 66,
    bottom = plank ? 234 : 148;
  const gy = y + 10 * Math.sin(x * 0.012 + plank * 2) + 9 * impastoNoise(x / 50, y / 14, 20 + plank);
  const knot = Math.exp(-(((x - (plank ? 320 : 170)) / 26) ** 2 + ((y - (plank ? 196 : 104)) / 12) ** 2));
  const ring = 0.5 + 0.5 * Math.sin(gy * 0.62 + knot * 9);
  const fiber = impastoNoise(x / 30, y * 1.3, 22);
  let h = 0.18 + 0.55 * ring ** 3 + 0.25 * fiber;
  const edge = Math.min(y - top, bottom - y);
  h = edge < 4 ? h * (edge / 4) + 0.85 * (1 - edge / 4) * clamp(edge) : h;
  for (const rx of [62, 418]) {
    const d = Math.hypot(x - rx, y - (top + bottom) / 2);
    if (d < 9) h = 0.3 + 0.62 * Math.sqrt(1 - (d / 9) ** 2) - 0.25 * clamp((x - rx + 3) / 6);
  }
  return clamp(h);
}
function drybrushScene() {
  if (drybrushCache) return drybrushCache;
  const inside = (y) => (y > 66 && y < 148) || (y > 152 && y < 234);
  const base = impastoBake(40, 60, 400, 180, (x, y, o) => {
    if (!inside(y)) {
      o[0] = 16;
      o[1] = 14;
      o[2] = 12;
      return;
    }
    const h = drybrushHeight(x, y),
      hu = drybrushHeight(x, y - 1);
    const k = 0.45 + 0.6 * h + 1.4 * (h - hu);
    o[0] = 70 * k;
    o[1] = 46 * k;
    o[2] = 32 * k;
  });
  const paint = (dry) =>
    impastoBake(40, 60, 400, 180, (x, y, o) => {
      if (!inside(y)) {
        o[3] = 0;
        return;
      }
      const h = drybrushHeight(x, y);
      const streak = 0.6 * impastoNoise(x / 22, y * 0.8, 30) + 0.4 * impastoNoise(x / 5, y * 2.2, 31);
      const k = 0.92 + 0.12 * streak;
      o[0] = 226 * k;
      o[1] = 200 * k;
      o[2] = 152 * k;
      o[3] = 255 * (dry ? clamp((h + 0.3 * streak - 0.78) * 5) : 0.84 + 0.1 * streak);
    });
  drybrushCache = { base, dry: paint(true), wet: paint(false) };
  return drybrushCache;
}
P.drybrush = [
  4.1,
  (t, on) => {
    grid();
    const S = drybrushScene();
    c.drawImage(S.base, 40, 60, 400, 180);
    const a = clamp((t - 0.4) / 1.6),
      b = clamp((t - 2.15) / 1.6);
    const ax = 40 + 400 * a,
      bx = 440 - 400 * b;
    c.save();
    c.beginPath();
    c.rect(40, 60, ax - 40, 90);
    if (b > 0) c.rect(bx, 150, 440 - bx, 90);
    c.clip();
    c.drawImage(on ? S.dry : S.wet, 40, 60, 400, 180);
    c.restore();
    const wiggle = 14 * Math.sin(t * 24);
    if (a > 0 && a < 1) impastoBrush(ax + wiggle, 107, "#e2c896");
    if (b > 0 && b < 1) impastoBrush(bx + wiggle, 193, "#e2c896");
    if (t < 0.4) return "어두운 밑색";
    if (b < 1) return on ? "마른 붓으로 쓸기" : "물감 묻은 붓";
    return on ? "솟은 결만 밝음" : "홈까지 덮임";
  }
];

function sssRand(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function sssLayer(store, w, h) {
  if (!store.canvas) {
    store.canvas = document.createElement("canvas");
    store.canvas.width = w;
    store.canvas.height = h;
    store.ctx = store.canvas.getContext("2d");
    store.img = store.ctx.createImageData(w, h);
  }
  return store;
}
function studyGradient(g, x, y, X, Y, ...colors) {
  const grad = g.createLinearGradient(x, y, X, Y);
  colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v));
  return grad;
}
function studyPaint(g, d, color, width) {
  const p = typeof d === "string" ? new Path2D(d) : d;
  if (width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(p);
  } else {
    g.fillStyle = color;
    g.fill(p);
  }
}
function studyOval(g, x, y, w, h, color, a = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, w, h, a, 0, Math.PI * 2);
  g.fill();
}
function studyGlow(g, x, y, r, ...colors) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v));
  return grad;
}
function studyDraw(layer) {
  c.drawImage(layer, 0, 0, 480, 300);
}

let sssCache;
function sssBuild() {
  const hand = new Path2D(
    "M190 310 Q206 264 186 238 C158 216 149 191 133 171 L104 143 C95 132 106 125 119 129 Q132 131 147 145 Q174 168 176 154 L154 68 C150 47 170 42 177 61 L204 136 Q210 146 212 132 L204 36 C203 16 226 14 229 34 L240 130 Q244 141 248 129 L262 50 C266 31 286 35 285 54 L274 143 Q276 154 283 143 L309 91 C317 76 335 81 330 98 L301 171 C294 203 287 224 267 245 Q256 259 261 310Z"
  );
  const skin = screentoneLayer((g) => {
    g.clip(hand);
    g.fillStyle = studyGradient(g, 152, 44, 250, 286, "#503844", "#372734", "#291e2b", "#462d36");
    g.fillRect(0, 0, 480, 300);
    studyPaint(g, "M133 152 Q212 177 219 261 Q196 236 156 224Z", "#9c62622a");
    for (const d of [
      "M184 167 Q223 190 222 223",
      "M203 161 Q250 173 283 160",
      "M184 184 Q228 200 267 179",
      "M201 247 Q229 256 257 244",
      "M165 99 l16 -4 M211 80 l16 -2 M259 89 l15 3 M302 122 l12 5"
    ])
      studyPaint(g, d, "#1a112348", 1.6);
    studyPaint(g, hand, "#ffc28b88", 2);
  });
  const bands = screentoneLayer((g) => {
    g.clip(hand);
    g.lineJoin = "round";
    for (const [w, color] of [
      [86, "#a81d102f"],
      [56, "#fa251839"],
      [38, "#fa331558"],
      [25, "#ff38166a"],
      [15, "#ff5a2390"],
      [8, "#ff8e3788"],
      [3, "#ffd277ab"]
    ])
      studyPaint(g, hand, color, w);
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = studyGradient(g, 0, 125, 0, 266, "#000", "#0008", "#0000");
    g.fillRect(0, 0, 480, 300);
  });
  const scatter = screentoneLayer((g) => {
    g.clip(hand);
    g.filter = "blur(7px)";
    g.drawImage(bands, 0, 0, 480, 300);
    g.filter = "none";
    g.globalCompositeOperation = "source-atop";
    studyPaint(g, hand, "#ffba6266", 4);
  });
  const sky = screentoneLayer((g) => {
    g.fillStyle = studyGradient(g, 0, 0, 0, 300, "#65667d", "#d09281", "#ffc073", "#fc9560");
    g.fillRect(0, 0, 480, 300);
    for (const [x, y, w] of [
      [34, 110, 89],
      [433, 69, 101],
      [424, 79, 61],
      [58, 37, 55],
      [95, 42, 28],
      [368, 150, 73],
      [72, 190, 139]
    ])
      studyOval(g, x, y, w, 2.6, "#ffe2ae42", -0.035);
    studyPaint(g, "M0 213L54 204 92 213 143 203 240 233 340 202 382 201 444 182 480 190V300H0Z", "#b3645a");
    studyPaint(g, "M0 229 Q64 209 134 232T313 241L409 210 480 211V300H0Z", "#864953");
    studyPaint(g, "M0 246 Q79 238 162 266T382 248L480 233V300H0Z", "#533745");
  });
  return { skin, scatter, sky, light: screentoneLayer(() => {}) };
}
P.sss = [
  3.4,
  (t, on) => {
    const { skin, scatter, sky, light } = (sssCache ??= sssBuild()),
      f = ease(t, 0.25, 3.65),
      x = mix(411, 250, f),
      y = mix(47, 89, f);
    studyDraw(sky);
    box(0, 0, 480, 300, studyGlow(c, x, y, 203, "#ffffde", "#ffcb6c9e", "#ffb05900"));
    oval(x, y, 31, 31, "#fffce1");
    studyDraw(skin);
    if (on) {
      const g = light.getContext("2d");
      g.globalCompositeOperation = "copy";
      g.drawImage(scatter, 0, 0, 480, 300);
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = studyGlow(g, x, y, 188, "#000", "#000e", "#0000");
      g.fillRect(0, 0, 480, 300);
      studyDraw(light);
    }
    return f < 0.3 ? "옆에서 비추는 빛" : f < 0.85 ? "손 뒤로 이동" : "역광";
  }
];

let anisoCache;
function anisoBuild() {
  const rand = sssRand(7),
    hair = new Path2D(
      "M239 21 C157 18 137 81 140 144 Q141 194 123 216 Q135 215 145 205 L139 223 Q161 236 186 232 L184 238 Q224 246 262 240 L268 235 268 241 Q314 238 335 222 L332 211 345 219 Q333 201 338 143 C344 67 311 18 239 21Z"
    );
  const base = screentoneLayer((g) => {
    g.fillStyle = studyGradient(g, 0, 0, 380, 300, "#ffd89e", "#dfac8d", "#ac7f7b");
    g.fillRect(0, 0, 480, 300);
    studyOval(g, 240, 151, 132, 132, "#ffedc275");
    studyPaint(g, "M206 205 H271 L280 258 330 285 H151 L201 258Z", studyGradient(g, 0, 226, 0, 267, "#773b3d", "#f4ac7e"));
    studyPaint(
      g,
      "M78 304 Q88 276 135 268 L178 255 191 239 Q232 258 287 240 L300 256 Q383 270 396 304Z",
      studyGradient(g, 110, 240, 375, 296, "#516963", "#294249", "#162b36")
    );
    studyPaint(g, "M179 254 Q233 282 300 256 M172 260 Q235 292 307 261", "#e9c590", 2);
    studyPaint(g, hair, studyGradient(g, 134, 105, 339, 105, "#231724", "#61323a", "#4a2531", "#2f1e2c", "#181321"));
    g.save();
    g.clip(hair);
    for (let i = 0; i < 74; i++) {
      const a = (i - 37) / 37,
        dx = a * 121,
        x = 238 + dx,
        tx = x + rand() * 12 - 6;
      const d = `M${232 + a * 17} 20 C${238 + dx * 1.03} 34 ${238 + dx * 0.74} 136 ${tx} 250 Q${x - 21 * a} 48 ${232 + a * 17} 20`;
      studyPaint(g, d, i % 3 ? "#d375561e" : "#120f203d");
      studyPaint(
        g,
        `M${232 + a * 17} 20 C${238 + dx * 1.03} 34 ${238 + dx * 0.74} 136 ${tx} 250`,
        i % 4 ? "#f7a27625" : "#1d0f2177",
        0.5 + rand()
      );
    }
    g.fillStyle = studyGradient(g, 0, 36, 0, 242, "#170f1f85", "#e6714408", "#1b11234d", "#160e20ab");
    g.fillRect(0, 0, 480, 300);
    g.restore();
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++)
        studyPaint(
          g,
          `M240 23 C${240 + s * (117 + i * 2)} 20 ${240 + s * (81 + i * 4)} 173 ${240 + s * (120 - i * 6)} ${211 + i * 4}`,
          "#361e2b99",
          0.85
        );
  });
  const band = screentoneLayer((g) => {
    for (let i = -110; i < 110; i++) {
      const x = 238 + i,
        y = 117 - i * i * 0.0024 + 3 * Math.sin(i / 6) + rand() * 6,
        h = 5 + rand() * 12;
      g.globalAlpha = (0.32 + rand() * 0.68) * (1 - (i / 115) ** 4);
      g.fillStyle = studyGradient(g, x, y - 35, x, y + 35, "#ff954500", "#ff9f6b66", "#ffd197", "#fb875446", "#ff954500");
      g.fillRect(x, y - 35, 1.1, 70);
      studyPaint(g, `M${x} ${y - h * 0.65} l1 ${h * 0.65} -1 ${h} -.5 ${-h}Z`, "#ffe4ab");
    }
  });
  return { base, hair, band };
}
P.aniso = [
  2.55,
  (t, on) => {
    const { base, hair, band } = (anisoCache ??= anisoBuild()),
      f = ease(t, 0.35, 4.35),
      y = 66 + 102 * f;
    studyDraw(base);
    c.save();
    c.clip(hair);
    c.globalCompositeOperation = "lighter";
    if (on) c.drawImage(band, 0, y - 117, 480, 300);
    else oval(209, y, 36, 36, studyGlow(c, 209, y, 36, "#fff7db", "#ffce99aa", "#ffb27929", "#ff934200"));
    c.restore();
    for (const y of [176, 187]) {
      path([300, y + 10, 330, y], "#150d20", 6);
      path([300, y + 9, 330, y - 1], "#ffc572", 3);
      oval(301, y + 9, 2.5, 2.5, "#fff2c4");
    }
    return f < 0.2 ? "위에서 비추는 빛" : f < 0.8 ? "빛이 내려오는 중" : "아래에서 비추는 빛";
  }
];
let fresnelCache;
function fresnelBuild() {
  const rand = sssRand(31),
    horizon = 102;
  const sky = screentoneLayer((g) => {
    g.fillStyle = studyGradient(g, 0, 0, 0, horizon, "#747fa4", "#e99883", "#ffcb83", "#ffe3a5");
    g.fillRect(0, 0, 480, horizon);
    for (const [x, y, w] of [
      [62, 32, 99],
      [99, 39, 68],
      [392, 22, 113],
      [285, 16, 60],
      [397, 56, 82],
      [202, 61, 56]
    ])
      studyOval(g, x, y, w, 2, "#ffdeb079");
    studyOval(g, 312, 57, 72, 72, studyGlow(g, 312, 57, 72, "#fff6ae", "#ffdf7200"));
    studyOval(g, 312, 57, 21, 21, "#fff9cd");
    studyPaint(g, "M0 64L71 38 95 51 120 45 188 74 223 64 269 83 334 85 400 58 480 72V102H0Z", "#b36f79");
    studyPaint(g, "M0 51L47 61 90 58 126 76 162 79 191 89 260 95 303 94 380 83 437 60 480 53V102H0Z", "#675069");
    for (let x = 0; x < 492; x += 2) {
      const y = 100 - 33 * (Math.abs(x - 246) / 246) ** 3,
        w = 1 + rand() * 3,
        h = w * (2 + rand() * 4);
      studyPaint(g, `M${x - w} ${y + 2}l${w} ${-h} ${w} ${h}V102h${-2 * w}Z`, "#343545");
    }
  });
  const bed = screentoneLayer((g) => {
    g.fillStyle = studyGradient(g, 0, 0, 0, 300, "#294b56", "#183d49", "#152932");
    g.fillRect(0, 0, 480, 300);
    for (let y = 1; y < 342; y += 1 + y * 0.065) {
      for (let x = -15; x < 535;) {
        const w = (2 + y * 0.087) * (0.55 + rand() * 0.87),
          h = w * (0.31 + rand() * 0.34),
          py = y + rand() * h,
          a = rand() * 0.6 - 0.3;
        const stone = ["#b47e5d", "#76948a", "#64788a", "#ceaa83", "#8d7468", "#658788", "#475460"][Math.floor(rand() * 7)];
        studyOval(g, x + 3, py + 3, w * 1.1, h * 1.04, "#0b2132bf", a);
        studyOval(g, x, py, w, h, studyGlow(g, x - w * 0.3, py - h * 0.82, w * 1.42, stone, stone, "#293947", "#132839"), a);
        studyOval(g, x, py, w, h, studyGradient(g, x, py - h, x, py + h, "#ffeda346", "#233e4414", "#0d2338be"), a);
        if (rand() > 0.52) studyOval(g, x - w * 0.32, py - h * 0.64, w * 0.32, h * 0.095, "#f2efbd66", a - 0.07);
        x += w * (1.3 + rand());
      }
    }
    g.fillStyle = studyGradient(g, 0, 0, 0, 295, "#09506197", "#13465259", "#0d55541f");
    g.fillRect(0, 0, 480, 300);
  });
  const reflection = screentoneLayer((g) => {
    g.fillStyle = studyGradient(g, 0, 95, 0, 300, "#747fa4", "#a390a4", "#8797ac");
    g.fillRect(0, 0, 480, 300);
    g.translate(0, horizon);
    g.scale(1, -1);
    g.drawImage(sky, 0, 0, 480, 300);
  });
  const masks = [false, true].map((on) =>
    screentoneLayer((g) => {
      g.drawImage(reflection, 0, 0, 480, 300);
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = on ? studyGradient(g, 0, 0, 0, 170, "#000", "#000e", "#0006", "#0001", "#0000") : "#0007";
      g.fillRect(0, 0, 480, 300);
    })
  );
  const waves = Array.from({ length: 117 }, () => [rand() * 480, rand() * 335, rand() * 33, rand() * 6]);
  return { sky, bed, masks, waves, horizon };
}
P.fresnel = [
  3.5,
  (t, on) => {
    const { sky, bed, masks, waves, horizon } = (fresnelCache ??= fresnelBuild()),
      f = ease(t, 0.28, 3.46),
      y = Math.round(horizon * f);
    c.drawImage(sky, 0, y - horizon, 480, 300);
    c.drawImage(bed, 0, y, 480, 300);
    for (let j = 0; j < 300 - y; j += 2) {
      const dx = Math.sin(j * 1.5 + t * 3) * Math.sin(j * 0.48 + t) * Math.min(7, j * 0.09);
      c.drawImage(masks[+on], 0, j * 2, 960, 4, dx - 8, j + y, 496, 2);
    }
    for (const [x, v, w, p] of waves) {
      const a = 0.5 + 0.5 * Math.sin(p + t * 3);
      oval(x + 6 * Math.sin(t + p), y + v, w * a, 0.65, "#f6efc339");
      if (v < 100) {
        c.globalAlpha = (on ? 1 - v / 120 : 0.35) * a;
        oval(312 + (x - 240) * 0.175, y + v, w, 0.92, "#fff4ad");
        c.globalAlpha = 1;
      }
    }
    return f < 0.15 ? "내려다봄" : f < 0.91 ? "고개 드는 중" : "비스듬히 봄";
  }
];

let edgewearCache;
function edgewearBuild() {
  const rand = sssRand(91),
    lid = new Path2D("M65 118L108 73Q112 69 119 69H369Q377 69 379 74L411 116V145H65Z"),
    body = new Path2D("M69 144H407V242Q407 250 399 250H77Q69 250 69 242Z");
  const base = screentoneLayer((g) => {
    g.fillStyle = studyGradient(g, 0, 0, 0, 300, "#202e32", "#404c48", "#677063");
    g.fillRect(0, 0, 480, 300);
    g.fillStyle = studyGradient(g, 0, 198, 0, 300, "#808576", "#555c54");
    g.fillRect(0, 198, 480, 102);
    studyOval(g, 257, 249, 202, 18, "#14232366");
    studyOval(g, 241, 249, 171, 8, "#0e1b1c99");
    g.lineJoin = "round";
    for (const [w, color] of [
      [21, "#121d22"],
      [15, "#374248"],
      [10, "#1d252a"]
    ])
      studyPaint(g, "M165 81V43Q165 36 174 36H303Q311 36 311 43V81", color, w);
    for (const x of [165, 311]) {
      g.fillStyle = studyGradient(g, x - 17, 0, x + 17, 0, "#4d5153", "#ddd7bf", "#777d77", "#343d3f");
      g.fillRect(x - 16, 61, 32, 14);
    }
    studyPaint(g, body, studyGradient(g, 0, 144, 0, 250, "#91341f", "#e95820", "#f36b25", "#c03f16"));
    studyPaint(g, lid, studyGradient(g, 0, 69, 0, 145, "#ffcb77", "#ff9940", "#ff7827", "#d64b1d"));
    studyPaint(g, "M65 117H411V145H65Z", studyGradient(g, 0, 117, 0, 145, "#ffa84e", "#f5651c", "#c84617"));
    studyPaint(g, "M65 145H411", "#482220", 5);
    studyPaint(g, "M66 118H410 M78 244H398", "#ffb756", 2);
    for (const x of [86, 172, 309]) {
      const w = x === 172 ? 134 : 81;
      const rib = new Path2D();
      rib.roundRect(x, 165, w, 67, 7);
      studyPaint(g, rib, "#ffad584a", 4);
      studyPaint(g, rib, "#7827165c", 2);
    }
    for (const x of [73, 401]) studyPaint(g, `M${x} 151v89`, x < 100 ? "#ffaf5166" : "#70251477", 4);
  });
  const hardware = screentoneLayer((g) => {
    for (const x of [137, 339]) {
      g.save();
      g.translate(x, 0);
      const chrome = studyGradient(g, -17, 0, 17, 0, "#68716e", "#ffefcd", "#a8aea3", "#727979", "#e1d7bc");
      studyPaint(g, "M-18 122H18V181H-18Z", "#45212578");
      studyPaint(g, "M-17 120H16V176H-17Z", "#2e3335");
      studyPaint(g, "M-15 120H14V139H-15Z M-15 149H14V174H-15Z", chrome);
      studyPaint(g, "M-10 162V131H10V162", "#333b3e", 6);
      studyPaint(g, "M-10 162V131H10V162", "#e0e2cc", 3);
      studyPaint(g, "M-14 151H14V167H-14Z", studyGradient(g, 0, 151, 0, 167, "#fff5da", "#656962", "#323e43", "#b6b7a3"));
      for (const s of [-8, 8]) studyOval(g, s, 125, 2, 2, "#444b4b");
      g.restore();
    }
    studyPaint(g, "M203 181H272V212H203Z", "#812a1e");
    studyPaint(g, "M204 180H271V209H204Z", "#272e2d");
    studyPaint(g, "M220 199l12 -12 8 8 7 -7 10 11H248l-2 -2 -3 3H237l-5 -5 -4 4Z", paper);
    for (const x of [209, 266]) studyOval(g, x, 194, 1.6, 1.6, "#c1baa4");
  });
  const aged = [false, true].map((on) =>
    screentoneLayer((g) => {
      const clip = new Path2D();
      clip.addPath(lid);
      clip.addPath(body);
      g.clip(clip);
      if (on) {
        for (const [x, y, X, Y] of [
          [67, 117, 409, 117],
          [65, 143, 411, 143],
          [69, 248, 406, 248],
          [69, 149, 69, 246],
          [405, 147, 405, 246],
          [66, 117, 112, 70],
          [411, 117, 377, 70],
          [114, 71, 374, 71],
          [67, 118, 67, 144],
          [409, 118, 409, 144]
        ]) {
          g.save();
          g.translate(x, y);
          g.rotate(Math.atan2(Y - y, X - x));
          const len = Math.hypot(X - x, Y - y);
          for (let i = 0; i < len;) {
            const w = Math.min(len - i, rand() * 24 + 3),
              h = (i < 10 || i + w > len - 12 ? 7 : 4) * (0.45 + rand());
            const chip = new Path2D();
            for (let j = 0; j < w; j += 1.5) chip.lineTo(i + j, -h * rand() * 0.62);
            for (let j = w; j >= 0; j -= 1.5) chip.lineTo(i + j, h * (0.2 + rand() * 0.72));
            chip.closePath();
            studyPaint(g, chip, "#662b21", 2);
            studyPaint(g, chip, studyGradient(g, i, -h * 0.5, i, h, "#fffadf", "#b5c4c2", "#54616a"));
            i += w + rand() * 33;
          }
          for (let i = 0; i < len * 0.26; i++)
            studyOval(
              g,
              rand() * len,
              (rand() - 0.5) * 19,
              0.35 + rand() * 2,
              0.35 + rand(),
              rand() > 0.6 ? "#e2e7dc" : "#673723"
            );
          g.restore();
        }
      } else {
        for (let i = 0; i < 148; i++) {
          const x = 65 + rand() * 345,
            y = 65 + rand() * 184,
            r = 3 + rand() * 16;
          studyOval(g, x, y, r, r, studyGlow(g, x, y, r, "#45231a66", "#72392400"));
          for (let j = 0; j < 29; j++)
            studyOval(g, x + (rand() - 0.5) * r * 2, y + (rand() - 0.5) * r * 2, rand() * 2.3, rand() * 1.6, "#4925184d");
        }
      }
    })
  );
  return { base, hardware, aged };
}
P.edgewear = [
  3.9,
  (t, on) => {
    const { base, hardware, aged } = (edgewearCache ??= edgewearBuild()),
      f = ease(t, 0.5, 3.65);
    studyDraw(base);
    c.globalAlpha = f;
    studyDraw(aged[+on]);
    c.globalAlpha = 1;
    studyDraw(hardware);
    return f < 0.1 ? "새 도장" : f < 0.8 ? "쓰는 중" : "오래 씀";
  }
];

function screentoneRng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
function screentoneLayer(draw) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 600;
  const g = canvas.getContext("2d");
  g.scale(2, 2);
  draw(g);
  return canvas;
}
const screentoneBall = [215, 124, 54],
  screentoneFloor = 162,
  screentoneShadow = [266, 178, 60, 11];
function screentoneDark(x, y) {
  const [bx, by, br] = screentoneBall;
  const dx = (x - bx) / br,
    dy = (y - by) / br,
    rr = dx * dx + dy * dy;
  if (rr < 1) {
    const dz = Math.sqrt(1 - rr);
    const lit = Math.max(0, -0.55 * dx - 0.62 * dy + 0.56 * dz);
    const spec = Math.max(0, lit - 0.9) * 6;
    return clamp(0.9 - 0.85 * lit - spec);
  }
  const [sx, sy, sw, sh] = screentoneShadow;
  if (y > screentoneFloor) {
    const s = ((x - sx) / sw) ** 2 + ((y - sy) / sh) ** 2;
    return s < 1 ? 0.78 : 0.32;
  }
  return 0.14 + 0.16 * ((x - 70) / 340);
}
let screentoneCache;
function screentoneBuild() {
  const [bx, by, br] = screentoneBall;
  const gray = screentoneLayer((g) => {
    const img = g.getImageData(140, 68, 680, 420);
    for (let j = 0; j < 420; j++)
      for (let i = 0; i < 680; i++) {
        const v = 244 - 214 * screentoneDark(70 + i / 2, 34 + j / 2);
        const k = (j * 680 + i) * 4;
        img.data[k] = v;
        img.data[k + 1] = v;
        img.data[k + 2] = v - 4;
        img.data[k + 3] = 255;
      }
    g.putImageData(img, 140, 68);
  });
  const tone = screentoneLayer((g) => {
    const rand = screentoneRng(7);
    g.fillStyle = "#f4f1ea";
    g.fillRect(70, 34, 340, 210);
    g.save();
    g.beginPath();
    g.rect(70, 34, 340, screentoneFloor - 34);
    g.clip();
    g.strokeStyle = "#151515";
    g.lineWidth = 0.6;
    for (let k = -260; k < 400; k += 9) {
      g.beginPath();
      g.moveTo(70 + k, 34);
      g.lineTo(70 + k + 130, screentoneFloor);
      g.moveTo(70 + k + 130, 34);
      g.lineTo(70 + k, screentoneFloor);
      g.stroke();
    }
    g.restore();
    g.fillStyle = "#151515";
    for (let n = 0; n < 2600; n++) {
      const x = 70 + rand() * 340,
        y = screentoneFloor + rand() * (244 - screentoneFloor);
      g.fillRect(x, y, 0.6 + rand() * 1.1, 0.6 + rand() * 0.9);
    }
    const dots = (inside) => {
      const s = 4.6,
        a = Math.PI / 4,
        ca = Math.cos(a),
        sa = Math.sin(a);
      for (let u = -80; u < 80; u++)
        for (let v = -80; v < 80; v++) {
          const x = 240 + (u * ca - v * sa) * s,
            y = 140 + (u * sa + v * ca) * s;
          if (x < 66 || x > 414 || y < 30 || y > 248 || !inside(x, y)) continue;
          const d = screentoneDark(x, y);
          const r = s * 0.62 * Math.sqrt(d);
          if (r < 0.25) continue;
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.fill();
        }
    };
    const [sx, sy, sw, sh] = screentoneShadow;
    g.save();
    g.beginPath();
    g.ellipse(sx, sy, sw, sh, 0, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = "#f4f1ea";
    g.fillRect(sx - sw, sy - sh, sw * 2, sh * 2);
    g.fillStyle = "#151515";
    dots(() => true);
    g.restore();
    g.save();
    g.beginPath();
    g.arc(bx, by, br, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = "#f4f1ea";
    g.fillRect(bx - br, by - br, br * 2, br * 2);
    g.fillStyle = "#151515";
    dots(() => true);
    g.restore();
  });
  const lines = screentoneLayer((g) => {
    g.strokeStyle = "#111";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(70, screentoneFloor);
    g.lineTo(410, screentoneFloor);
    g.stroke();
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(bx, by, br, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 4;
    g.strokeRect(70, 34, 340, 210);
  });
  return { gray, tone, lines };
}
P.screentone = [
  4,
  (t, on) => {
    grid();
    screentoneCache ??= screentoneBuild();
    const { gray, tone, lines } = screentoneCache;
    const layer = on ? tone : gray;
    const reveal = 70 + 344 * ease(t, 0.5, 2.6);
    box(70, 34, 340, 210, "#f4f1ea");
    c.save();
    c.beginPath();
    c.rect(66, 30, reveal - 66, 220);
    c.clip();
    c.drawImage(layer, 0, 0, 480, 300);
    c.restore();
    c.drawImage(lines, 0, 0, 480, 300);
    if (t > 0.5 && t < 2.6) {
      box(reveal - 1.5, 26, 3, 226, orange);
      box(reveal - 7, 16, 14, 12, orange, 3);
    }
    const zoom = ease(t, 2.9, 3.5);
    if (zoom > 0) {
      const [lx, ly, lr, sxp, syp, z] = [352, 92, 50, 232, 96, 3];
      const src = lr / z;
      c.save();
      c.globalAlpha = zoom;
      path([sxp, syp, lx, ly], orange, 2);
      c.beginPath();
      c.arc(sxp, syp, src, 0, Math.PI * 2);
      c.strokeStyle = orange;
      c.lineWidth = 2;
      c.stroke();
      c.beginPath();
      c.arc(lx, ly, lr, 0, Math.PI * 2);
      c.fillStyle = "#f4f1ea";
      c.fill();
      c.save();
      c.clip();
      c.drawImage(layer, (sxp - src) * 2, (syp - src) * 2, src * 4, src * 4, lx - lr, ly - lr, lr * 2, lr * 2);
      c.drawImage(lines, (sxp - src) * 2, (syp - src) * 2, src * 4, src * 4, lx - lr, ly - lr, lr * 2, lr * 2);
      c.restore();
      c.beginPath();
      c.arc(lx, ly, lr, 0, Math.PI * 2);
      c.lineWidth = 4;
      c.stroke();
      c.restore();
    }
    text(on ? "망점 · 그물 · 모래 톤" : "회색 그라디언트", 240, 274, 18, muted);
    return t < 0.5 ? "선화" : t < 2.6 ? (on ? "톤 붙이는 중" : "회색 칠하는 중") : t < 2.9 ? "완료" : "확대";
  }
];

const aerialSkyTop = [70, 92, 112],
  aerialSky = [176, 194, 200],
  aerialBase = [44, 58, 46],
  aerialTree = [26, 36, 29],
  aerialRidge = [42, 60, 82, 106, 132];
function aerialRgb(a, f) {
  return "rgb(" + a.map((v, i) => Math.round(v + (aerialSky[i] - v) * f)).join(",") + ")";
}
function aerialHeight(i, x) {
  const k = i * 1.7 + 0.3;
  return aerialRidge[i] + 22 + 18 * Math.sin(x * 0.011 + k) + 9 * Math.sin(x * 0.029 + 2.1 * k) + 4 * Math.sin(x * 0.071 + 3.3 * k);
}
const aerialTrees = [0, 1, 2, 3].map((i) => {
  const rand = screentoneRng(31 + i);
  return Array.from({ length: 46 }, () => [-260 + rand() * 1000, rand()]);
});
P.aerial = [
  2.6,
  (t, on) => {
    box(0, 0, 480, 300, shade(0, 190, "rgb(" + aerialSkyTop + ")", "rgb(" + aerialSky + ")"));
    const cam = -150 * ease(t, 0.3, 4.4);
    const fade = [0.86, 0.7, 0.5, 0.26];
    for (let i = 0; i < 4; i++) {
      const z = [16, 8, 4, 2][i];
      const off = cam / z;
      const f = on ? fade[i] : 0;
      const top = (x) => aerialHeight(i, x - off) + 20 * i;
      const pts = [];
      for (let x = -10; x <= 490; x += 10) pts.push(x, top(x));
      pts.push(490, 300, -10, 300);
      path(pts, aerialRgb(aerialBase.map((v) => v + 8 * i), f));
      const scale = 0.4 + 0.25 * i;
      const keep = on ? [0.12, 0.3, 0.65, 1][i] : 1;
      const tree = aerialRgb(aerialTree, f);
      for (const [wx, r] of aerialTrees[i]) {
        if (r > keep) continue;
        const x = wx + off;
        if (x < -20 || x > 500) continue;
        const y = top(x) + 4 + r * 30 * scale;
        const h = 22 * scale;
        path([x - 6 * scale, y + h * 0.3, x, y - h, x + 6 * scale, y + h * 0.3], tree);
        if (!on || i > 1) path([x - 0.6 * scale, y - h * 0.6, x - 4 * scale, y + h * 0.2], aerialRgb([96, 116, 90], f), Math.max(1, scale));
      }
      if (!on || i > 1)
        for (let x = 0; x < 480; x += 24 * scale + 8) {
          const y = top(x) + 10;
          path([x, y, x + 9 * scale, y + 7 * scale], aerialRgb([22, 30, 24], f), 1.2 * scale + 0.4);
        }
    }
    const rock = cam;
    const rx = 110 + rock;
    path([rx - 140, 300, rx - 60, 236, rx + 10, 222, rx + 70, 240, rx + 150, 300], "#252b26");
    for (let k = 0; k < 6; k++) path([rx - 50 + k * 22, 250 + (k % 2) * 8, rx - 36 + k * 22, 262 + (k % 2) * 8], "#3f4a40", 3);
    oval(rx + 8, 214, 5, 5, orange);
    box(rx + 4, 218, 8, 14, orange, 3);
    return t < 0.3 ? "정지" : t < 4.4 ? "카메라 이동" : "정지";
  }
];

let lostfoundCache;
function lostfoundBuild() {
  const vase = new Path2D(
    "M209 98Q242 90 275 98L274 106Q263 114 267 136C271 150 313 146 312 180Q311 207 283 254L282 262Q241 272 202 262L201 254Q173 208 172 180C171 146 213 150 217 136Q221 114 210 106Z"
  );
  const background = screentoneLayer((g) => {
    g.fillStyle = studyGradient(g, 0, 0, 329, 170, "#546465", "#32434a", "#212e38", "#1a2630");
    g.fillRect(0, 0, 480, 300);
    g.fillStyle = studyGradient(g, 0, 241, 312, 277, "#ae835f", "#665044", "#1a2630");
    g.fillRect(0, 241, 480, 59);
    studyOval(g, 285, 264, 104, 10, "#111d2866");
    studyOval(g, 243, 263, 51, 6, "#101d27");

    for (const d of ["M240 98 Q238 52 181 41", "M250 98 Q261 59 316 38", "M245 98 Q227 54 258 28"])
      studyPaint(g, d, "#b6ad68", 2.3);
    for (const [x, y, a, s] of [
      [225, 69, -2.9, 1],
      [249, 93, -0.41, 1],
      [270, 68, -1.42, 0.8],
      [234, 63, -1.94, 0.79],
      [282, 56, 0.15, 0.87],
      [213, 53, -1.92, 0.58],
      [205, 52, 2.78, 0.62]
    ]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.scale(s, s);
      studyPaint(g, "M0 0Q13 -19 47 -6Q22 11 0 0", studyGradient(g, 0, -9, 0, 5, "#c3bd67", "#587457", "#364a44"));
      studyPaint(g, "M0 0L35 -6", "#b4b666", 0.75);
      g.restore();
    }
    for (const [x, y, r] of [
      [316, 38, 15],
      [255, 31, 18],
      [176, 42, 24]
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(r / 20, r / 20);
      for (let i = 0; i < 10; i++) {
        g.rotate(2.41);
        studyOval(g, 0, -10, 6, 11, studyGradient(g, 0, -21, 0, 0, i % 3 ? "#ffc178" : "#ffe0a3", "#ed7443", "#a13e27"));
      }
      studyOval(g, 0, 0, 6, 6, "#773727");
      studyOval(g, -1, -2, 4, 3, "#ffbf57");
      g.restore();
    }
  });
  const ceramic = screentoneLayer((g) => {
    g.clip(vase);
    g.fillStyle = studyGradient(g, 170, 0, 307, 0, "#a5b7b0", "#fff3cf", "#b9c1a9", "#658584", "#345058", "#1a2630");
    g.fillRect(160, 140, 160, 140);
    g.fillStyle = studyGradient(g, 207, 0, 278, 0, "#748e86", "#fff1ca", "#95a897", "#3b545a", "#1a2630");
    g.fillRect(200, 93, 80, 48);
    studyOval(g, 242, 97, 31, 3.4, "#172229");
    studyPaint(g, "M239 94L240 99 M252 94L250 99 M244 94L245 99", "#b6ad68", 2.3);
    studyPaint(
      g,
      "M208 104Q244 114 275 104 M211 109 Q242 117 272 109 M170 173Q241 192 314 173 M170 179Q241 198 314 179 M191 242Q242 253 293 242",
      "#294c55",
      2.4
    );
    studyPaint(g, "M169 175Q241 195 313 175 M198 250Q235 260 291 250", "#d29451", 2);
    g.fillStyle = studyGlow(g, 207, 153, 53, "#fffbe4", "#fff0cb00");
    g.fillRect(165, 97, 108, 117);
    g.fillStyle = studyGradient(g, 0, 186, 4, 266, "#19263000", "#1a263043", "#192732ee");
    g.fillRect(164, 185, 160, 91);
    studyOval(g, 195, 161, 10, 3, "#ffffeb", -0.42);
    studyOval(g, 223, 120, 2, 9, "#fffbe0");
    studyPaint(g, "M209 98Q242 105 275 98", "#f8d496", 3);
  });
  const base = screentoneLayer((g) => {
    g.drawImage(background, 0, 0, 480, 300);
    g.drawImage(ceramic, 0, 0, 480, 300);
  });
  const soft = screentoneLayer((g) => {
    g.filter = "blur(14px)";
    g.drawImage(ceramic, 0, 0, 480, 300);
    g.filter = "none";
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = studyGradient(g, 221, 155, 270, 228, "#0000", "#000");
    g.fillRect(0, 0, 480, 300);
  });
  const done = screentoneLayer((g) => {
    g.drawImage(ceramic, 0, 0, 480, 300);
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = studyGradient(g, 213, 166, 263, 225, "#000", "#0000");
    g.fillRect(0, 0, 480, 300);
    g.globalCompositeOperation = "destination-over";
    g.drawImage(soft, 0, 0, 480, 300);
    g.drawImage(background, 0, 0, 480, 300);
  });
  return { base, done, vase };
}
P.lostfound = [
  3.6,
  (t, on) => {
    const { base, done, vase } = (lostfoundCache ??= lostfoundBuild()),
      f = ease(t, 0.3, 3.28);
    studyDraw(base);
    c.save();
    if (on) {
      c.globalAlpha = f;
      studyDraw(done);
    } else {
      c.setLineDash([650 * f, 700]);
      c.lineJoin = "round";
      studyPaint(c, vase, "#0a1017", 4);
    }
    c.restore();
    return f < 0.02 ? "밑그림" : f > 0.98 ? "완료" : on ? "그림자 쪽 풀기" : "외곽선 긋기";
  }
];

let macrovarCache;
function macrovarBuild() {
  const rand = screentoneRng(91);
  const tile = document.createElement("canvas");
  tile.width = tile.height = 112;
  const g = tile.getContext("2d");
  g.fillStyle = "#56763a";
  g.fillRect(0, 0, 112, 112);
  const wrap = (draw) => {
    for (const dx of [-112, 0, 112]) for (const dy of [-112, 0, 112]) draw(dx, dy);
  };
  for (let n = 0; n < 700; n++) {
    const x = rand() * 112,
      y = rand() * 112,
      a = rand() * 6.28,
      l = 3 + rand() * 5,
      col = rand() < 0.5 ? "#3f5c2a" : "#7a9a4c";
    wrap((dx, dy) => {
      g.strokeStyle = col;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x + dx, y + dy);
      g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l);
      g.stroke();
    });
  }
  wrap((dx, dy) => {
    g.fillStyle = "#8a7048";
    g.beginPath();
    g.ellipse(34 + dx, 70 + dy, 24, 15, 0.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#a88f62";
    g.beginPath();
    g.ellipse(30 + dx, 66 + dy, 12, 7, 0.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f3ead0";
    for (const [fx, fy] of [[80, 22], [88, 30], [74, 32], [84, 40]]) {
      g.beginPath();
      g.arc(fx + dx, fy + dy, 3.6, 0, Math.PI * 2);
      g.fill();
    }
  });
  const blot = (w, h, seed) => {
    const r = screentoneRng(seed);
    const m = document.createElement("canvas");
    m.width = w;
    m.height = h;
    const mg = m.getContext("2d");
    const tones = ["#808080", "#808080", "#e8cf6a", "#d9b85a", "#38502e", "#2c4426"];
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++) {
        mg.fillStyle = tones[Math.floor(r() * tones.length)];
        mg.fillRect(i, j, 1, 1);
      }
    return m;
  };
  return { tile, coarse: blot(9, 6, 5), fine: blot(23, 15, 6) };
}
P.macrovar = [
  3.8,
  (t, on) => {
    macrovarCache ??= macrovarBuild();
    const { tile, coarse, fine } = macrovarCache;
    const s = 2.6 * (0.62 / 2.6) ** ease(t, 0.5, 3.4);
    const W = 940,
      H = 580;
    const pattern = c.createPattern(tile, "repeat");
    pattern.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 0, 0]));
    c.save();
    c.translate(240, 150);
    c.scale(s, s);
    c.fillStyle = pattern;
    c.fillRect(-W / 2, -H / 2, W, H);
    if (on) {
      c.imageSmoothingEnabled = true;
      c.globalCompositeOperation = "overlay";
      c.globalAlpha = 0.9;
      c.drawImage(coarse, -W / 2, -H / 2, W, H);
      c.globalAlpha = 0.5;
      c.drawImage(fine, -W / 2, -H / 2, W, H);
    }
    c.restore();
    const r = Math.max(2.5, 7 * s);
    oval(240, 150, r, r, orange);
    return t < 0.5 ? "가까이" : t < 3.4 ? "멀어지는 중" : on ? "얼룩이 섞임" : "격자 반복";
  }
];

const linelessSkin = "#f1c7a4",
  linelessShadow = "#b8705c",
  linelessHair = "#3b2a26";
function linelessSoft(x, y, r, sx, sy, color, alpha) {
  if (alpha <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(sx, sy);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color + "00");
  c.globalAlpha = Math.min(1, alpha);
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
function linelessHead(lx, on) {
  box(214, 228, 52, 60, linelessSkin);
  if (on) linelessSoft(240 - 6 * lx, 234, 34, 1.2, 0.5, linelessShadow, 0.7);
  oval(240, 150, 80, 98, linelessHair);
  c.save();
  c.beginPath();
  c.ellipse(240, 160, 74, 90, 0, 0, Math.PI * 2);
  c.clip();
  box(150, 60, 180, 200, linelessSkin);
  if (on) {
    const side = c.createLinearGradient(166, 0, 314, 0);
    const a = Math.abs(lx) * 0.55;
    const dark = linelessShadow + Math.round(a * 255).toString(16).padStart(2, "0");
    side.addColorStop(0, lx > 0 ? dark : linelessShadow + "00");
    side.addColorStop(0.5, linelessShadow + "00");
    side.addColorStop(1, lx < 0 ? dark : linelessShadow + "00");
    c.fillStyle = side;
    c.fillRect(150, 60, 180, 200);
    linelessSoft(240 + 40 * lx, 168, 40, 1, 1, "#fff3e4", 0.35);
    linelessSoft(198, 190, 26, 1.2, 0.8, "#f07c70", 0.45);
    linelessSoft(282, 190, 26, 1.2, 0.8, "#f07c70", 0.45);
    linelessSoft(240 - 12 * lx, 174, 28, 0.34, 1, linelessShadow, 0.55 + 0.45 * Math.abs(lx));
    linelessSoft(240 - 5 * lx, 199, 13, 1.4, 0.45, linelessShadow, 0.85);
    linelessSoft(240 + 3 * lx, 190, 7, 1, 1, "#ffffff", 0.75);
    linelessSoft(240, 216, 13, 1.5, 0.5, "#b8524c", 0.9);
    linelessSoft(240 - 3 * lx, 229, 12, 1.4, 0.4, linelessShadow, 0.6);
  }
  c.restore();
  path([158, 120, 186, 84, 214, 112, 240, 80, 264, 114, 292, 84, 322, 120, 318, 70, 162, 70], linelessHair);
  for (const s of [-1, 1]) {
    path([240 + s * 22, 128, 240 + s * 34, 124, 240 + s * 46, 128], linelessHair, 4);
    oval(240 + s * 34, 152, 9, 13, "#2a1d1a");
    oval(240 + s * 34 - 3, 147, 3, 3.5, paper);
  }
  if (!on) {
    c.lineCap = "round";
    path([246, 166, 236, 192, 248, 194], "#8a4a3c", 3);
    path([224, 214, 240, 219, 256, 214], "#8a4a3c", 3);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) path([240 + s * (36 + i * 9) - 4, 196, 240 + s * (36 + i * 9) + 4, 186], "#d0685c", 2.5);
    c.lineCap = "butt";
  }
}
P.lineless = [
  3.4,
  (t, on) => {
    grid();
    const lx = -1 + 2 * ease(t, 0.4, 4.4);
    path([60, 36, 420, 36], "#ffffff18", 2);
    oval(240 + lx * 180, 36, 10, 10, orange);
    linelessHead(lx, on);
    return lx < -0.3 ? "빛 왼쪽" : lx > 0.3 ? "빛 오른쪽" : "빛 정면";
  }
];

function irisAlmond() {
  c.beginPath();
  c.moveTo(118, 152);
  c.quadraticCurveTo(232, 46, 362, 146);
  c.quadraticCurveTo(250, 236, 118, 152);
  c.closePath();
}
P.iris = [
  3.6,
  (t, on) => {
    grid();
    oval(240, 150, 210, 128, linelessSkin);
    linelessSoft(240, 150, 120, 1.4, 0.7, "#d99a80", 0.5);
    path([126, 74, 230, 40, 340, 70], linelessHair, 9);
    const base = ease(t, 0.3, 1),
      grad = ease(t, 1, 1.9),
      pupil = ease(t, 1.9, 2.5),
      hi = ease(t, 2.5, 3.1);
    c.save();
    irisAlmond();
    c.clip();
    c.fillStyle = shade(90, 200, "#c9c3bd", "#fbf7f2");
    c.fillRect(100, 40, 280, 200);
    const ix = 240,
      iy = 146,
      r = 60;
    c.globalAlpha = base;
    oval(ix, iy, r - 4, r, "#c0662e");
    if (on && grad > 0) {
      c.globalAlpha = grad;
      const g = c.createLinearGradient(0, iy - r, 0, iy + r);
      g.addColorStop(0, "#2e1006");
      g.addColorStop(0.35, "#7a3414");
      g.addColorStop(0.72, "#e98a3a");
      g.addColorStop(1, "#ffd08a");
      oval(ix, iy, r - 4, r, g);
      c.globalAlpha = grad * 0.9;
      c.beginPath();
      c.ellipse(ix, iy + 4, r - 14, r - 12, 0, 0.18 * Math.PI, 0.82 * Math.PI);
      c.strokeStyle = "#ffe2b0";
      c.lineWidth = 5;
      c.lineCap = "round";
      c.stroke();
      c.lineCap = "butt";
    }
    c.globalAlpha = pupil;
    if (on) oval(ix, iy - 4, 17, 25, "#1c0a04");
    else oval(ix, iy, 24, 24, "#111111");
    c.globalAlpha = hi;
    if (on) {
      oval(ix - 20, iy - 22, 15, 11, "#ffffff");
      oval(ix + 22, iy + 24, 5, 5, "#ffffff");
    } else oval(ix + 14, iy - 12, 6, 6, "#ffffff");
    c.globalAlpha = 1;
    c.fillStyle = shade(70, 130, "#00000066", "#00000000");
    c.fillRect(100, 40, 280, 90);
    c.restore();
    c.beginPath();
    c.moveTo(112, 156);
    c.quadraticCurveTo(232, 42, 368, 142);
    c.strokeStyle = "#20140f";
    c.lineWidth = 9;
    c.lineCap = "round";
    c.stroke();
    c.lineCap = "butt";
    path([150, 186, 240, 214, 330, 184], "#b07a66", 2);
    if (t < 0.3) return "흰자";
    if (t < 1) return "바탕색";
    if (t < 1.9) return on ? "그라데이션" : "단색 그대로";
    if (t < 2.5) return "동공";
    if (t < 3.1) return "하이라이트";
    return "완료";
  }
];

let hairclumpCache;
function hairclumpRng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hairclumpLayer(draw) {
  const cv = document.createElement("canvas");
  cv.width = 960;
  cv.height = 600;
  const g = cv.getContext("2d");
  g.scale(2, 2);
  draw(g);
  return cv;
}
function hairclumpSil(src, color) {
  const cv = document.createElement("canvas");
  cv.width = src.width;
  cv.height = src.height;
  const g = cv.getContext("2d");
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, cv.width, cv.height);
  return cv;
}
function hairclumpLock(g, x0, y0, cx, cy, x1, y1, w, hiA = 0.9) {
  const dx = cx - x0,
    dy = cy - y0,
    l = Math.hypot(dx, dy);
  const nx = (-dy / l) * (w / 2),
    ny = (dx / l) * (w / 2);
  g.beginPath();
  g.moveTo(x0 + nx, y0 + ny);
  g.quadraticCurveTo(cx + nx * 0.85, cy + ny * 0.85, x1, y1);
  g.quadraticCurveTo(cx - nx * 0.85, cy - ny * 0.85, x0 - nx, y0 - ny);
  g.closePath();
  const gr = g.createLinearGradient(cx + nx, cy + ny, cx - nx, cy - ny);
  gr.addColorStop(0, "#22160f");
  gr.addColorStop(0.45, "#6e4c3a");
  gr.addColorStop(0.6, "#8a6450");
  gr.addColorStop(1, "#2a1c15");
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = "#160e0a";
  g.lineWidth = 1.4;
  g.stroke();
  const mx = mix(x0, cx, 0.6),
    my = mix(y0, cy, 0.6);
  g.beginPath();
  g.ellipse(mx + nx * 0.15, my + ny * 0.15, w * 0.12, w * 0.32, Math.atan2(dy, dx) + Math.PI / 2, 0, Math.PI * 2);
  g.fillStyle = `rgba(214,170,140,${0.35 * hiA})`;
  g.fill();
}
const hairclumpBack = [150, 118, 140, 210, 154, 262, 176, 232, 198, 256, 240, 240, 282, 256, 304, 232, 326, 262, 340, 210, 330, 118];
const hairclumpFront = [
  [208, 66, 184, 98, 176, 142, 34],
  [230, 60, 218, 100, 212, 134, 34],
  [252, 60, 256, 100, 246, 138, 34],
  [274, 64, 290, 100, 290, 130, 32],
  [292, 74, 314, 104, 320, 146, 28]
];
const hairclumpSide = [
  [172, 92, 150, 160, 162, 236, 30],
  [186, 110, 176, 170, 186, 222, 20],
  [308, 92, 330, 160, 318, 236, 30],
  [294, 110, 304, 170, 294, 222, 20]
];
function hairclumpFace(g) {
  g.fillStyle = linelessSkin;
  g.fillRect(222, 228, 36, 60);
  g.beginPath();
  g.ellipse(240, 170, 62, 76, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#2a1d1a";
  for (const s of [-1, 1]) {
    g.beginPath();
    g.ellipse(240 + s * 24, 182, 7, 10, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#b8524c";
  g.beginPath();
  g.ellipse(240, 214, 7, 2.6, 0, 0, Math.PI * 2);
  g.fill();
}
function hairclumpPoly(g, pts, color) {
  g.beginPath();
  for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
  g.fillStyle = color;
  g.fill();
}
function hairclumpBuild() {
  const out = [];
  for (const on of [0, 1]) {
    const back = hairclumpLayer((g) => {
      hairclumpPoly(g, hairclumpBack, "#2a1c16");
      g.beginPath();
      g.ellipse(240, 118, 88, 72, 0, 0, Math.PI * 2);
      g.fillStyle = "#3b2a22";
      g.fill();
      if (on) {
        for (const [x0, y0, cx, cy, x1, y1, w] of [
          [168, 120, 148, 200, 154, 262, 34],
          [190, 130, 186, 200, 198, 256, 30],
          [290, 130, 294, 200, 282, 256, 30],
          [312, 120, 332, 200, 326, 262, 34]
        ])
          hairclumpLock(g, x0, y0, cx, cy, x1, y1, w, 0.5);
        for (const [x1, y1, w] of [[168, 96, 44], [200, 70, 44], [240, 62, 46], [280, 70, 44], [312, 96, 44]])
          hairclumpLock(g, 240, 46, mix(240, x1, 0.55), mix(46, y1, 0.3), x1, y1 + 20, w, 0.7);
      } else {
        const r = hairclumpRng(11);
        g.lineCap = "round";
        for (let i = 0; i < 320; i++) {
          const a = Math.PI * (0.05 + 0.9 * r());
          const ex = 240 - Math.cos(a) * (88 + 8 * r()),
            ey = 118 + Math.sin(a) * 30 + 60 * r() + (Math.abs(Math.cos(a)) > 0.7 ? 100 * r() : 0);
          g.beginPath();
          g.moveTo(240 + (r() - 0.5) * 20, 48 + r() * 8);
          g.quadraticCurveTo(240 - Math.cos(a) * 96, 80 + r() * 30, ex + (r() - 0.5) * 16, ey);
          g.strokeStyle = r() < 0.5 ? "#6b4a3a99" : "#17100c99";
          g.lineWidth = 0.6 + r() * 0.6;
          g.stroke();
        }
        for (let i = 0; i < 160; i++) {
          const side = r() < 0.5 ? -1 : 1;
          const y = 120 + r() * 140,
            x = 240 + side * (92 + (y > 200 ? 0 : 0) + r() * 4);
          g.beginPath();
          g.moveTo(x - side * 6, y - 10);
          g.quadraticCurveTo(x + side * 4, y, x + side * (2 + r() * 10), y + 6 + r() * 14);
          g.strokeStyle = "#3b2a22cc";
          g.lineWidth = 0.7;
          g.stroke();
        }
      }
    });
    const face = hairclumpLayer(hairclumpFace);
    const front = hairclumpLayer((g) => {
      if (on) {
        for (const l of hairclumpSide) hairclumpLock(g, ...l);
        for (const l of hairclumpFront) hairclumpLock(g, ...l);
      } else {
        hairclumpPoly(g, [170, 100, 166, 140, 186, 128, 214, 134, 240, 128, 268, 134, 296, 126, 314, 140, 310, 100, 240, 56], "#3b2a22");
        hairclumpPoly(g, [160, 96, 148, 170, 160, 232, 186, 226, 184, 120], "#33241c");
        hairclumpPoly(g, [320, 96, 332, 170, 320, 232, 294, 226, 296, 120], "#33241c");
        const r = hairclumpRng(29);
        g.lineCap = "round";
        for (let i = 0; i < 260; i++) {
          const x0 = 182 + r() * 116,
            ex = x0 + (r() - 0.5) * 30,
            ey = 112 + r() * 40;
          g.beginPath();
          g.moveTo(240 + (x0 - 240) * 0.4, 56 + r() * 10);
          g.quadraticCurveTo(x0, 84, ex, ey);
          g.strokeStyle = r() < 0.5 ? "#7a5644aa" : "#140d0aaa";
          g.lineWidth = 0.5 + r() * 0.7;
          g.stroke();
        }
        for (const s of [-1, 1])
          for (let i = 0; i < 120; i++) {
            const x0 = 240 + s * (66 + r() * 26),
              ex = x0 + s * (r() * 18 - 6),
              ey = 170 + r() * 76;
            g.beginPath();
            g.moveTo(240 + s * (60 + r() * 20), 80 + r() * 20);
            g.quadraticCurveTo(x0 + s * 8, 140, ex, ey);
            g.strokeStyle = r() < 0.5 ? "#7a5644aa" : "#140d0aaa";
            g.lineWidth = 0.5 + r() * 0.7;
            g.stroke();
          }
      }
    });
    out.push({ back, face, front, backSil: hairclumpSil(back, paper), faceSil: hairclumpSil(face, grey), frontSil: hairclumpSil(front, paper) });
  }
  return out;
}
P.hairclump = [
  2.8,
  (t, on) => {
    grid();
    hairclumpCache ??= hairclumpBuild();
    const L = hairclumpCache[on ? 1 : 0];
    const reveal = 40 + 240 * ease(t, 0.2, 2.4);
    const sil = ease(t, 3.2, 3.6) - ease(t, 4.5, 4.9);
    const draw = (img, clip) => {
      c.save();
      if (clip) {
        c.beginPath();
        c.rect(0, 0, 480, reveal);
        c.clip();
      }
      c.drawImage(img, 0, 0, 480, 300);
      c.restore();
    };
    for (const [k, clip] of [["back", 1], ["face", 0], ["front", 1]]) {
      c.globalAlpha = 1 - sil;
      draw(L[k], clip);
      if (sil > 0) {
        c.globalAlpha = sil;
        draw(L[k + "Sil"], clip);
      }
    }
    c.globalAlpha = 1;
    if (reveal > 100) box(300, 92, 22, 9, orange, 4);
    return t < 2.4 ? "그리는 중" : sil > 0.5 ? "실루엣" : "완성";
  }
];

function headbodyFigure(x, ground, H, heads, cloth) {
  const h = H / heads,
    top = ground - H,
    crotch = top + H * (0.5 + (6 - heads) * 0.04),
    sw = h * (heads > 5 ? 0.95 : 0.8);
  box(x - sw * 0.55, crotch - 4, sw * 0.45, ground - crotch + 4, "#5d6a72", 4);
  box(x + sw * 0.1, crotch - 4, sw * 0.45, ground - crotch + 4, "#5d6a72", 4);
  box(x - sw - 7, top + h * 1.15, 8, (crotch - top - h) * 0.95, linelessSkin, 4);
  box(x + sw - 1, top + h * 1.15, 8, (crotch - top - h) * 0.95, linelessSkin, 4);
  box(x - sw, top + h * 1.05, sw * 2, crotch - top - h * 1.05 + 6, cloth, 8);
  box(x - h * 0.12, top + h * 0.9, h * 0.24, h * 0.25, linelessSkin);
  oval(x, top + h / 2, h * 0.42, h / 2, linelessSkin);
  c.save();
  c.beginPath();
  c.ellipse(x, top + h / 2, h * 0.46, h * 0.53, 0, Math.PI, 2 * Math.PI);
  c.fillStyle = linelessHair;
  c.fill();
  c.restore();
  for (const s of [-1, 1]) oval(x + s * h * 0.15, top + h * 0.58, Math.max(1.5, h * 0.05), Math.max(2, h * 0.08), "#2a1d1a");
}
function headbodyRuler(x, ground, h, n, shown, color) {
  for (let i = 0; i < n; i++) {
    const a = clamp(shown - i);
    if (a <= 0) break;
    c.globalAlpha = a;
    box(x, ground - (i + 1) * h + 1, 16, h - 2, color, 3);
    path([x + 20, ground - (i + 1) * h, x + 40, ground - (i + 1) * h], "#ffffff30", 1);
  }
  c.globalAlpha = 1;
}
P.headbody = [
  3.6,
  (t, on) => {
    grid();
    const ground = 266;
    box(30, ground, 420, 2, "#8b8f82");
    const AH = 216,
      CH = 132,
      ch = on ? 4 : 6;
    headbodyFigure(150, ground, AH, 6, "#5e7d6a");
    headbodyFigure(320, ground, CH, ch, "#8a6a8e");
    const shown = 6.4 * ease(t, 0.5, 3.1);
    headbodyRuler(196, ground, AH / 6, 6, shown, muted);
    headbodyRuler(362, ground, CH / ch, ch, shown * (ch / 6), orange);
    const done = shown >= 6;
    if (done) {
      text("6등신", 150, 30, 18, paper);
      text(ch + "등신", 330, 30, 18, on ? orange : paper);
    }
    return done ? "어른 6 · 아이 " + ch : "재는 중";
  }
];

function detailhierCanvas(draw) {
  const cv = document.createElement("canvas");
  cv.width = 960;
  cv.height = 600;
  const g = cv.getContext("2d");
  g.scale(2, 2);
  g.lineCap = "round";
  draw(g);
  return cv;
}
function detailhierShapes() {
  const torso = new Path2D();
  torso.moveTo(110, 300);
  torso.lineTo(124, 214);
  torso.quadraticCurveTo(136, 182, 178, 172);
  torso.lineTo(302, 172);
  torso.quadraticCurveTo(344, 182, 356, 214);
  torso.lineTo(370, 300);
  torso.closePath();
  const sleeve = (m) => {
    const X = (x) => (m ? 480 - x : x);
    const p = new Path2D();
    p.moveTo(X(110), 300);
    p.lineTo(X(124), 214);
    p.quadraticCurveTo(X(136), 182, X(178), 172);
    p.quadraticCurveTo(X(156), 216, X(164), 300);
    p.closePath();
    return p;
  };
  const neck = new Path2D();
  neck.rect(222, 120, 36, 58);
  const head = new Path2D();
  head.ellipse(240, 96, 42, 50, 0, 0, Math.PI * 2);
  const hair = new Path2D();
  hair.moveTo(194, 110);
  hair.bezierCurveTo(178, 16, 302, 16, 286, 110);
  hair.lineTo(280, 84);
  hair.lineTo(264, 94);
  hair.lineTo(250, 78);
  hair.lineTo(234, 94);
  hair.lineTo(218, 80);
  hair.lineTo(202, 96);
  hair.closePath();
  const yoke = new Path2D();
  yoke.moveTo(206, 172);
  yoke.lineTo(274, 172);
  yoke.lineTo(266, 210);
  yoke.quadraticCurveTo(240, 238, 214, 210);
  yoke.closePath();
  const strap = new Path2D();
  strap.moveTo(158, 176);
  strap.lineTo(182, 170);
  strap.lineTo(232, 300);
  strap.lineTo(206, 300);
  strap.closePath();
  const all = new Path2D();
  for (const p of [torso, neck, head, hair]) all.addPath(p);
  return { torso, sl: sleeve(false), sr: sleeve(true), neck, head, hair, yoke, strap, all };
}
function detailhierLin(g, x0, y0, x1, y1, a, b) {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  q.addColorStop(0, a);
  q.addColorStop(1, b);
  return q;
}
function detailhierFlower(g, x, y, r, petal, mid) {
  g.fillStyle = petal;
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    g.beginPath();
    g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.7, r * 0.45, a, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = mid;
  g.beginPath();
  g.arc(x, y, r * 0.5, 0, Math.PI * 2);
  g.fill();
}
let detailhierCache;
function detailhierBuild() {
  const S = detailhierShapes();
  const base = detailhierCanvas((g) => {
    g.fillStyle = "#c08e70";
    g.fill(S.neck);
    g.fillStyle = detailhierLin(g, 150, 170, 330, 300, "#a3b59a", "#4c6152");
    g.fill(S.torso);
    g.fillStyle = detailhierLin(g, 110, 190, 170, 300, "#8b9e84", "#3c4e42");
    g.fill(S.sl);
    g.fillStyle = detailhierLin(g, 320, 190, 370, 300, "#7d9077", "#33443a");
    g.fill(S.sr);
    g.fillStyle = detailhierLin(g, 206, 172, 266, 232, "#f1e6ca", "#bba984");
    g.fill(S.yoke);
    g.fillStyle = detailhierLin(g, 160, 170, 230, 300, "#a87452", "#4e3020");
    g.fill(S.strap);
    const rg = g.createRadialGradient(226, 82, 6, 240, 100, 58);
    rg.addColorStop(0, "#f8dcc0");
    rg.addColorStop(1, "#cc9674");
    g.fillStyle = rg;
    g.fill(S.head);
    g.fillStyle = detailhierLin(g, 200, 40, 280, 110, "#5e4332", "#2a1b14");
    g.fill(S.hair);
    g.fillStyle = "#2a1c18";
    for (const x of [225, 255]) {
      g.beginPath();
      g.ellipse(x, 107, 4, 5.5, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "#8a4a3a";
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(240, 121, 5, 0.25 * Math.PI, 0.75 * Math.PI);
    g.stroke();
  });
  const flat = detailhierCanvas((g) => {
    const rnd = impastoRng(41);
    g.save();
    g.clip(S.all);
    g.lineWidth = 1.1;
    for (let i = 0; i < 2600; i++) {
      const x = 106 + rnd() * 268,
        y = 34 + rnd() * 266;
      const a = (rnd() < 0.5 ? 0.75 : -0.75) + (rnd() - 0.5) * 0.5,
        L = 2.5 + rnd() * 4;
      g.strokeStyle = rnd() < 0.55 ? "rgba(24,14,10,0.36)" : "rgba(255,244,220,0.3)";
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
      g.stroke();
    }
    g.setLineDash([3, 3]);
    g.strokeStyle = "rgba(246,232,196,0.7)";
    for (const [a, b, d, e] of [
      [162, 180, 210, 300],
      [178, 175, 228, 300],
      [130, 214, 140, 300],
      [350, 214, 340, 300],
      [150, 190, 160, 300],
      [330, 190, 320, 300],
      [270, 180, 300, 300]
    ]) {
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(d, e);
      g.stroke();
    }
    g.restore();
  });
  const focus = detailhierCanvas((g) => {
    const rnd = impastoRng(43);
    g.save();
    g.clip(S.hair);
    g.lineWidth = 1.2;
    for (let i = 0; i < 34; i++) {
      const ex = 196 + rnd() * 88,
        ey = 84 + rnd() * 22;
      g.strokeStyle = i % 3 ? "rgba(18,10,6,0.55)" : "rgba(176,128,92,0.7)";
      g.beginPath();
      g.moveTo(232 + rnd() * 16, 44);
      g.quadraticCurveTo((ex + 240) / 2 + (ex - 240) * 0.5, 56, ex, ey);
      g.stroke();
    }
    g.restore();
    g.save();
    g.clip(S.head);
    for (const x of [216, 264]) {
      const bl = g.createRadialGradient(x, 118, 1, x, 118, 10);
      bl.addColorStop(0, "rgba(236,120,110,0.55)");
      bl.addColorStop(1, "rgba(236,120,110,0)");
      g.fillStyle = bl;
      g.fillRect(x - 12, 106, 24, 24);
    }
    g.fillStyle = "#6a3c2a";
    for (const x of [225, 255]) {
      g.beginPath();
      g.ellipse(x, 108.5, 2.6, 3.6, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#fff6e6";
    for (const x of [226.5, 256.5]) {
      g.beginPath();
      g.arc(x, 104.5, 1.6, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "#1c120e";
    g.lineWidth = 1.4;
    for (const x of [225, 255]) {
      g.beginPath();
      g.arc(x, 108, 6.5, 1.15 * Math.PI, 1.85 * Math.PI);
      g.stroke();
    }
    g.strokeStyle = "#a96c52";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(242, 110);
    g.lineTo(239, 116);
    g.lineTo(242, 117);
    g.stroke();
    g.restore();
    g.save();
    g.clip(S.yoke);
    g.setLineDash([2.5, 2]);
    g.strokeStyle = "#7a5a3a";
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(211, 176);
    g.lineTo(204 + 66, 176);
    g.lineTo(262, 208);
    g.quadraticCurveTo(240, 232, 218, 208);
    g.closePath();
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = "#b8433a";
    g.lineWidth = 1.2;
    for (let x = 216; x <= 264; x += 6) {
      g.beginPath();
      g.moveTo(x - 2, 180);
      g.lineTo(x + 2, 184);
      g.moveTo(x + 2, 180);
      g.lineTo(x - 2, 184);
      g.stroke();
    }
    for (const [x, y, col] of [
      [222, 196, "#4a6a9a"],
      [258, 196, "#4a6a9a"],
      [240, 216, "#b8433a"],
      [230, 208, "#c9a33c"],
      [250, 208, "#c9a33c"]
    ])
      detailhierFlower(g, x, y, 3.4, col, "#f6ecd2");
    g.fillStyle = "#5f8a3a";
    for (const [x, y, a] of [
      [214, 190, 0.6],
      [266, 190, -0.6],
      [232, 222, 0.9],
      [248, 222, -0.9]
    ]) {
      g.beginPath();
      g.ellipse(x, y, 3.2, 1.5, a, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  });
  return { base, flat, focus };
}
P.detailhier = [
  3.9,
  (t, on) => {
    grid();
    const S = (detailhierCache ??= detailhierBuild());
    c.drawImage(S.base, 0, 0, 480, 300);
    const a = clamp((t - 0.4) / 2.6),
      y = 34 + 266 * a;
    if (a > 0) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 480, y);
      c.clip();
      c.drawImage(on ? S.focus : S.flat, 0, 0, 480, 300);
      c.restore();
    }
    oval(240, 194, 8, 8, ink);
    oval(240, 194, 6, 6, orange);
    if (a > 0 && a < 1) impastoBrush(240 + 120 * Math.sin(t * 9), y, "#3a2a20");
    if (t < 0.4) return "밑칠";
    if (a < 1) return "질감 넣는 중";
    return on ? "얼굴·브로치에 몰림" : "온몸이 같은 밀도";
  }
];

function handpaintCanvas(draw) {
  return detailhierCanvas(draw);
}
function handpaintShirt() {
  const p = new Path2D();
  p.moveTo(206, 52);
  p.quadraticCurveTo(240, 86, 274, 52);
  p.lineTo(330, 66);
  p.lineTo(380, 124);
  p.lineTo(352, 148);
  p.lineTo(322, 122);
  p.lineTo(328, 258);
  p.quadraticCurveTo(240, 270, 152, 258);
  p.lineTo(158, 122);
  p.lineTo(128, 148);
  p.lineTo(100, 124);
  p.lineTo(150, 66);
  p.closePath();
  return p;
}
function handpaintMasked(shirt, fn) {
  const baked = impastoBake(96, 44, 288, 232, fn);
  return handpaintCanvas((g) => {
    g.drawImage(baked, 96, 44, 288, 232);
    g.globalCompositeOperation = "destination-in";
    g.fill(shirt);
  });
}
function handpaintCrayon(g, rnd, pts, color, w) {
  for (let pass = 0; pass < 10; pass++) {
    g.strokeStyle = color;
    g.lineWidth = w * (0.25 + rnd() * 0.4);
    g.beginPath();
    let pen = false;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2);
      for (let k = 0; k <= n; k++) {
        const f = k / n,
          x = x0 + (x1 - x0) * f + (rnd() - 0.5) * 2.6,
          y = y0 + (y1 - y0) * f + (rnd() - 0.5) * 2.6;
        if (rnd() < 0.38 || !pen) g.moveTo(x, y);
        else g.lineTo(x, y);
        pen = true;
      }
    }
    g.stroke();
  }
}
let handpaintCache;
function handpaintBuild() {
  const shirt = handpaintShirt();
  const flat = handpaintCanvas((g) => {
    g.fillStyle = "#5f8088";
    g.fill(shirt);
  });
  const photo = handpaintMasked(shirt, (x, y, o) => {
    const X = x * 0.9,
      Y = y * 0.9,
      cx = Math.floor(X),
      cy = Math.floor(Y);
    const thread = (cx + cy) & 1 ? Math.sin((X - cx) * Math.PI) : Math.sin((Y - cy) * Math.PI);
    const k =
      0.8 +
      0.16 * thread +
      0.12 * (impastoHash(cx, cy, 3) - 0.5) +
      0.16 * (impastoNoise(x * 0.7, y * 0.1, 4) - 0.5) +
      0.1 * (impastoNoise(x / 26, y / 26, 5) - 0.5);
    o[0] = 98 * k;
    o[1] = 128 * k;
    o[2] = 134 * k;
  });
  const paint = handpaintMasked(shirt, (x, y, o) => {
    const u = (x - 240) / 95;
    let l = 0.3 + 0.45 * Math.sqrt(Math.max(0, 1 - u * u * 0.7)) - 0.26 * u - 0.32 * clamp((y - 60) / 200);
    l += 0.22 * Math.exp(-(((y - 70) / 20) ** 2));
    l += 0.18 * Math.sin((x - 240) * 0.08 + 0.6) * clamp((y - 160) / 90);
    for (const ax of [172, 308]) l -= 0.3 * Math.exp(-((x - ax) ** 2) / 260 - ((y - 150) ** 2) / 1400);
    if (x > 322) l -= 0.12;
    if (x < 158) l += 0.04;
    l += 0.18 * (impastoNoise((x * 0.8 - y * 0.6) / 14, (x * 0.6 + y * 0.8) / 3.2, 9) - 0.5);
    l = clamp(l * 0.5 + (Math.round(l * 4) / 4) * 0.5);
    const lo = [60, 66, 112],
      mid = [92, 136, 134],
      hi = [222, 210, 142];
    const [A, B, f] = l < 0.5 ? [lo, mid, l / 0.5] : [mid, hi, (l - 0.5) / 0.5];
    const k = 1 + 0.06 * (impastoNoise(x * 0.6, y * 0.6, 10) - 0.5);
    o[0] = mix(A[0], B[0], f) * k;
    o[1] = mix(A[1], B[1], f) * k;
    o[2] = mix(A[2], B[2], f) * k;
  });
  const crayon = handpaintCanvas((g) => {
    const rnd = impastoRng(71);
    g.save();
    g.clip(shirt);
    g.lineCap = "round";
    const dark = "rgba(34,32,74,0.3)",
      pale = "rgba(252,238,190,0.34)";
    for (const pts of [
      [[166, 128], [174, 172], [168, 214], [176, 252]],
      [[314, 128], [304, 172], [312, 214], [304, 252]],
      [[212, 196], [206, 230], [212, 258]],
      [[264, 192], [272, 228], [266, 258]],
      [[240, 212], [236, 236], [240, 260]],
      [[128, 122], [146, 104], [162, 98]],
      [[352, 122], [334, 104], [318, 98]]
    ])
      handpaintCrayon(g, rnd, pts, dark, 2.6);
    for (const pts of [
      [[166, 78], [186, 70], [204, 66]],
      [[180, 96], [200, 92]],
      [[190, 150], [196, 190]],
      [[226, 150], [222, 186]]
    ])
      handpaintCrayon(g, rnd, pts, pale, 2.4);
    g.restore();
  });
  const stitch = handpaintCanvas((g) => {
    g.strokeStyle = "#f3e6c2";
    g.lineWidth = 1.5;
    g.setLineDash([4, 3]);
    g.beginPath();
    g.moveTo(158, 250);
    g.quadraticCurveTo(240, 262, 322, 250);
    g.moveTo(212, 58);
    g.quadraticCurveTo(240, 92, 268, 58);
    g.moveTo(108, 120);
    g.lineTo(134, 142);
    g.moveTo(372, 120);
    g.lineTo(346, 142);
    g.moveTo(160, 124);
    g.lineTo(156, 244);
    g.moveTo(320, 124);
    g.lineTo(324, 244);
    g.stroke();
  });
  const embroid = handpaintCanvas((g) => {
    for (let i = 0; i < 10; i++) {
      const x = 170 + i * 15.6,
        y = 238;
      if (i % 2) {
        g.fillStyle = "#e3b54a";
        g.strokeStyle = "#3a2a22";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y - 6);
        g.lineTo(x + 4.5, y);
        g.lineTo(x, y + 6);
        g.lineTo(x - 4.5, y);
        g.closePath();
        g.fill();
        g.stroke();
      } else {
        detailhierFlower(g, x, y, 3.6, "#c8473a", "#f6ecd2");
        g.fillStyle = "#6a9a40";
        g.beginPath();
        g.ellipse(x - 6, y + 5, 3, 1.4, 0.5, 0, Math.PI * 2);
        g.ellipse(x + 6, y + 5, 3, 1.4, -0.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.strokeStyle = "#c8473a";
    g.lineWidth = 1.3;
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      if (Math.abs(f - 0.5) < 0.12) continue;
      const x = (1 - f) ** 2 * 214 + 2 * (1 - f) * f * 240 + f * f * 266,
        y = (1 - f) ** 2 * 64 + 2 * (1 - f) * f * 98 + f * f * 64;
      g.beginPath();
      g.moveTo(x - 2.4, y - 2.4);
      g.lineTo(x + 2.4, y + 2.4);
      g.moveTo(x + 2.4, y - 2.4);
      g.lineTo(x - 2.4, y + 2.4);
      g.stroke();
    }
    for (const x of [192, 288]) detailhierFlower(g, x, 74, 3.4, "#4a6a9a", "#f6ecd2");
  });
  return { flat, photo, paint, crayon, stitch, embroid };
}
P.handpaint = [
  4.3,
  (t, on) => {
    grid();
    const S = (handpaintCache ??= handpaintBuild());
    c.drawImage(S.flat, 0, 0, 480, 300);
    let front = -1;
    const wipe = (img, a, b) => {
      const f = clamp((t - a) / (b - a));
      if (f <= 0) return f;
      const x = 96 + 290 * f;
      c.save();
      c.beginPath();
      c.rect(0, 0, x, 300);
      c.clip();
      c.drawImage(img, 0, 0, 480, 300);
      c.restore();
      if (f < 1) front = x;
      return f;
    };
    let label;
    if (!on) {
      wipe(S.photo, 0.3, 3.7);
      label = t < 0.3 ? "밑색" : t < 3.7 ? "사진 천 까는 중" : "명암 없는 사진 천";
    } else {
      wipe(S.paint, 0.3, 1.5);
      wipe(S.crayon, 1.5, 2.4);
      wipe(S.stitch, 2.4, 3.1);
      wipe(S.embroid, 3.1, 3.8);
      label = t < 0.3 ? "밑색" : t < 1.5 ? "빛·그늘 칠하기" : t < 2.4 ? "크레파스 주름선" : t < 3.1 ? "스티치" : t < 3.8 ? "민속 자수" : "손으로 그린 천";
    }
    oval(240, 84, 6, 6, ink);
    oval(240, 84, 4.5, 4.5, orange);
    if (front >= 0) impastoBrush(front, 156 + 80 * Math.sin(t * 8), "#e2d6a8");
    return label;
  }
];

let nprCache;
function nprGeom() {
  const W = 560,
    H = 520,
    N = W * H;
  const type = new Uint8Array(N),
    nx = new Float32Array(N),
    ny = new Float32Array(N),
    nz = new Float32Array(N),
    n1 = new Float32Array(N),
    n2 = new Float32Array(N);
  const spots = [
    [200, 90, 13],
    [262, 76, 10],
    [300, 110, 9],
    [168, 120, 8],
    [238, 116, 8],
    [228, 72, 6]
  ];
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const x = 100 + (i + 0.5) / 2,
        y = 30 + (j + 0.5) / 2,
        k = j * W + i;
      n1[k] = impastoNoise((x * 0.8 + y * 0.6) / 16, (-x * 0.6 + y * 0.8) / 3.5, 50);
      n2[k] = impastoNoise(x * 0.9, y * 0.9, 51);
      const dx = (x - 240) / 112,
        dy = (y - 134) / 76,
        r2 = dx * dx + dy * dy;
      const hw = 30 + 0.12 * (y - 134);
      const gd = ((x - 240) / 130) ** 2 + ((y - 252) / 30) ** 2;
      let a, b, cz;
      if (y <= 134 && r2 < 1) {
        const dz = Math.sqrt(1 - r2);
        a = dx / 112;
        b = dy / 76;
        cz = dz / 90;
        type[k] = spots.some(([sx, sy, sr]) => (x - sx) ** 2 + (y - sy) ** 2 < sr * sr) ? 2 : 1;
      } else if (y > 134 && y < 240 && Math.abs(x - 240) < hw) {
        a = (x - 240) / hw;
        cz = Math.sqrt(Math.max(0, 1 - a * a));
        b = 0.05;
        type[k] = 4;
      } else if (y > 134 && dx * dx + ((y - 134) / 16) ** 2 < 1) {
        a = 0;
        b = 1;
        cz = 0.4;
        type[k] = 3;
      } else if (gd < 1) {
        a = 0;
        b = -0.8;
        cz = 0.6;
        type[k] = 5;
      } else continue;
      const L = Math.hypot(a, b, cz);
      nx[k] = a / L;
      ny[k] = b / L;
      nz[k] = cz / L;
    }
  return { W, H, type, nx, ny, nz, n1, n2, frames: [new Map(), new Map()] };
}
const nprSteps = 24;
function nprLight(s) {
  const lx = mix(0.8, -0.68, s / (nprSteps - 1)),
    ly = -0.5,
    lz = Math.sqrt(Math.max(0.06, 1 - lx * lx - ly * ly)),
    L = Math.hypot(lx, ly, lz);
  return [lx / L, ly / L, lz / L];
}
function nprFrame(on, s) {
  const G = (nprCache ??= nprGeom());
  const hit = G.frames[on].get(s);
  if (hit) return hit;
  const { W, H, type, nx, ny, nz, n1, n2 } = G;
  const [lx, ly, lz] = nprLight(s);
  let hx = lx,
    hy = ly,
    hz = lz + 1;
  const hn = Math.hypot(hx, hy, hz);
  hx /= hn;
  hy /= hn;
  hz /= hn;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d");
  const img = g.createImageData(W, H),
    d = img.data;
  const sx = 240 - lx * 95;
  const alb = [null, [150, 42, 32], [226, 216, 200], [170, 138, 110], [214, 198, 172], [78, 96, 58]];
  const pal = [
    null,
    [[96, 50, 100], [198, 80, 60], [248, 152, 98]],
    [[150, 138, 182], [226, 214, 196], [255, 246, 222]],
    [[104, 74, 108], [168, 118, 108], [204, 152, 120]],
    [[126, 106, 152], [214, 188, 158], [250, 234, 200]],
    [[70, 80, 122], [100, 140, 86], [172, 192, 106]]
  ];
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const k = j * W + i,
        ty = type[k];
      if (!ty) continue;
      const x = 100 + (i + 0.5) / 2,
        y = 30 + (j + 0.5) / 2;
      const Nx = nx[k],
        Ny = ny[k],
        Nz = nz[k];
      const ndl = Nx * lx + Ny * ly + Nz * lz,
        ndh = Nx * hx + Ny * hy + Nz * hz;
      let sh = 0;
      if (ty === 5) {
        const q = ((x - sx) / 74) ** 2 + ((y - 250) / 13) ** 2;
        sh = on ? clamp((1.3 - q + 0.5 * (n1[k] - 0.5)) / 0.6) : q < 1 ? 1 : 0;
      } else if (ty === 4) sh = on ? clamp((166 - y + 10 * (n1[k] - 0.5)) / 14) : y < 156 ? 1 : 0;
      else if (ty === 3) sh = on ? 0.7 : 1;
      let r, gr, b;
      const o = k * 4;
      if (!on) {
        const A = alb[ty],
          m = 1 + (ty === 5 ? 0.35 : 0.08) * (n2[k] - 0.5);
        const diff = Math.max(0, ndl) * (1 - 0.92 * sh);
        const amb = 0.1 + 0.08 * (1 - Ny) * 0.5;
        const gloss = ty <= 2 ? 1.3 : ty === 4 ? 0.22 : ty === 5 ? 0.04 : 0;
        const spec = Math.pow(Math.max(0, ndh), ty <= 2 ? 90 : 24) * gloss * (1 - sh);
        const fres = ty <= 2 ? 0.3 * (1 - Nz) ** 5 : 0;
        r = A[0] * m * (amb + diff) + 255 * (spec + fres);
        gr = A[1] * m * (amb + diff) + 255 * (spec + fres);
        b = A[2] * m * (amb + diff) + 255 * (spec + fres * 1.1);
      } else {
        const p = pal[ty];
        let v = ndl + 0.26 * (n1[k] - 0.5);
        v = v * (1 - sh) - 0.4 * sh;
        const s1 = clamp((v + 0.02) / 0.1),
          s2 = clamp((v - 0.48) / 0.1);
        const tone = (q) => mix(mix(p[0][q], p[1][q], s1), p[2][q], s2);
        const grain = 1 + 0.08 * (n1[k] - 0.5) + 0.05 * (n2[k] - 0.5);
        r = tone(0) * grain;
        gr = tone(1) * grain;
        b = tone(2) * grain;
        if (ty <= 2) {
          const hl = clamp((ndh - 0.955 + 0.06 * (n1[k] - 0.5)) / 0.02) * (1 - sh);
          r = mix(r, 255, hl * 0.85);
          gr = mix(gr, 238, hl * 0.85);
          b = mix(b, 208, hl * 0.85);
        }
        if (ty !== 5) {
          const rim = clamp((0.24 - Nz) / 0.14) * 0.75;
          r = mix(r, 74, rim);
          gr = mix(gr, 36, rim);
          b = mix(b, 64, rim);
        }
      }
      d[o] = r;
      d[o + 1] = gr;
      d[o + 2] = b;
      d[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  G.frames[on].set(s, cv);
  return cv;
}
P.npr = [
  4.0,
  (t, on) => {
    grid();
    const s = Math.round(ease(t, 0.3, 3.2) * (nprSteps - 1));
    c.drawImage(nprFrame(on ? 1 : 0, s), 100, 30, 280, 260);
    const [lx] = nprLight(s);
    oval(240 + lx * 210, 36, 9, 9, orange);
    if (t > 0.3 && t < 3.2) return "빛이 도는 중";
    return on ? "붓 결 명암" : "번들거리는 PBR";
  }
];
