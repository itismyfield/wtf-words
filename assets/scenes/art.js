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
const sssStore = {};
let sssGeo;
function sssGeometry() {
  if (sssGeo) return sssGeo;
  const x0 = 70,
    y0 = 50,
    w = 360,
    h = 240;
  const shapes = [
    [170, 160, 170, 160, 82],
    [306, 128, 302, 222, 15],
    [342, 104, 340, 218, 15.5],
    [378, 116, 376, 222, 15],
    [408, 150, 400, 226, 13],
    [312, 246, 390, 246, 34]
  ];
  const n = w * h,
    nx = new Float32Array(n),
    ny = new Float32Array(n),
    nz = new Float32Array(n),
    th = new Float32Array(n),
    hit = new Uint8Array(n);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const px = x0 + i + 0.5,
        py = y0 + j + 0.5;
      let best = -1;
      for (const [ax, ay, bx, by, r] of shapes) {
        const vx = bx - ax,
          vy = by - ay,
          len = vx * vx + vy * vy;
        const u = len ? clamp(((px - ax) * vx + (py - ay) * vy) / len) : 0;
        const dx = px - (ax + u * vx),
          dy = py - (ay + u * vy),
          d2 = dx * dx + dy * dy;
        if (d2 >= r * r) continue;
        const z = Math.sqrt(r * r - d2);
        if (z + (r > 50 ? 0 : 40) <= best) continue;
        best = z + (r > 50 ? 0 : 40);
        const k = j * w + i;
        nx[k] = dx / r;
        ny[k] = dy / r;
        nz[k] = z / r;
        th[k] = 2 * z;
        hit[k] = 1;
      }
    }
  return (sssGeo = { x0, y0, w, h, nx, ny, nz, th, hit });
}
P.sss = [
  3.3,
  (t, on) => {
    grid();
    const g = sssGeometry();
    const phi = ((-45 + 162 * ease(t, 0.4, 3.7)) * Math.PI) / 180;
    let lx = Math.sin(phi) * 0.92,
      ly = -0.38,
      lz = Math.cos(phi) * 0.92;
    const ll = Math.hypot(lx, ly, lz);
    lx /= ll;
    ly /= ll;
    lz /= ll;
    const sx = 240 + lx * 200,
      sy = 150 + ly * 190;
    const back = lz < 0;
    const glow = c.createRadialGradient(sx, sy, 0, sx, sy, back ? 150 : 90);
    glow.addColorStop(0, back ? "#ff884455" : "#ff884430");
    glow.addColorStop(1, "#ff884400");
    c.fillStyle = glow;
    c.fillRect(0, 0, 480, 300);
    if (back) oval(sx, sy, 11, 11, orange);
    const L = sssLayer(sssStore, g.w, g.h),
      d = L.img.data;
    let hx = lx,
      hy = ly,
      hz = lz + 1;
    const hl = Math.hypot(hx, hy, hz);
    hx /= hl;
    hy /= hl;
    hz /= hl;
    const back2 = Math.max(0, -lz);
    for (let k = 0, n = g.w * g.h; k < n; k++) {
      const p = k * 4;
      if (!g.hit[k]) {
        d[p + 3] = 0;
        continue;
      }
      const ndl = g.nx[k] * lx + g.ny[k] * ly + g.nz[k] * lz;
      const ndh = Math.max(0, g.nx[k] * hx + g.ny[k] * hy + g.nz[k] * hz);
      const spec = 0.22 * ndh ** 40 * (ndl > 0 ? 1 : 0);
      let r, gg, b;
      if (!on) {
        const dif = Math.max(0, ndl);
        r = 0.93 * (0.09 + dif) + spec;
        gg = 0.72 * (0.09 + dif) + spec;
        b = 0.62 * (0.09 + dif) + spec;
      } else {
        const wr = clamp((ndl + 0.42) / 1.42) ** 1.42,
          wg = clamp((ndl + 0.22) / 1.22) ** 1.22,
          wb = clamp((ndl + 0.14) / 1.14) ** 1.14;
        const band = Math.exp(-(((ndl + 0.04) / 0.15) ** 2)) * 0.16;
        const tr = back2 * Math.exp(-g.th[k] / 10) * 5;
        r = 0.93 * (0.09 + wr) + band + tr + spec;
        gg = 0.72 * (0.09 + wg) + band * 0.22 + tr * 0.42 + spec;
        b = 0.62 * (0.09 + wb) + band * 0.12 + tr * 0.2 + spec;
      }
      d[p] = Math.min(255, r * 235);
      d[p + 1] = Math.min(255, gg * 235);
      d[p + 2] = Math.min(255, b * 235);
      d[p + 3] = 255;
    }
    L.ctx.putImageData(L.img, 0, 0);
    c.drawImage(L.canvas, g.x0, g.y0);
    if (!back) oval(sx, sy, 11, 11, orange);
    return phi < 0.6 ? "정면광" : phi < 1.7 ? "측광" : "역광";
  }
];

const anisoStore = {};
let anisoGeo;
function anisoGeometry() {
  if (anisoGeo) return anisoGeo;
  const cx = 250,
    cy = 168,
    R = 112,
    x0 = cx - R,
    y0 = cy - R,
    w = 2 * R,
    h = 2 * R;
  const rand = sssRand(7),
    strand = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) strand[i] = rand();
  let C = [0, -0.96, 0.28];
  const cl = Math.hypot(...C);
  C = C.map((v) => v / cl);
  const B1 = [1, 0, 0],
    B2 = [0, C[2], -C[1]];
  const n = w * h,
    N = new Float32Array(n * 3),
    T = new Float32Array(n * 3),
    tex = new Float32Array(n),
    shift = new Float32Array(n),
    hit = new Uint8Array(n);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5 - R) / R,
        y = (j + 0.5 - R) / R,
        r2 = x * x + y * y;
      if (r2 >= 1) continue;
      const z = Math.sqrt(1 - r2),
        k = j * w + i;
      hit[k] = 1;
      N.set([x, y, z], k * 3);
      const cd = x * C[0] + y * C[1] + z * C[2];
      let tx = -(C[0] - x * cd),
        ty = -(C[1] - y * cd),
        tz = -(C[2] - z * cd);
      const tl = Math.hypot(tx, ty, tz) || 1;
      T.set([tx / tl, ty / tl, tz / tl], k * 3);
      const a = Math.atan2(x * B1[0] + y * B1[1] + z * B1[2], x * B2[0] + y * B2[1] + z * B2[2]);
      const u = a / (2 * Math.PI) + 0.5;
      const at = (f, o) => {
        const q = u * f,
          i0 = Math.floor(q),
          fr = q - i0;
        return mix(strand[(i0 + o) % 4096], strand[(i0 + 1 + o) % 4096], fr);
      };
      const fade = clamp((1 - cd) * 2.2);
      const s = 0.45 * at(520, 0) + 0.35 * at(160, 1500) + 0.2 * at(48, 3000);
      tex[k] = 1 + (s - 0.5) * 0.9 * fade;
      shift[k] = (at(260, 800) - 0.5) * 0.12;
    }
  return (anisoGeo = { cx, cy, R, x0, y0, w, h, N, T, tex, shift, hit });
}
P.aniso = [
  2.5,
  (t, on) => {
    grid();
    const g = anisoGeometry();
    path([110, 300, 150, 262, 205, 250, 295, 250, 350, 262, 390, 300], "#4a514b");
    box(222, 240, 56, 30, "#5d625c");
    const e = ease(t, 0.4, 4.2);
    let lx = -0.35,
      ly = -0.95 + 1.15 * e,
      lz = 0.75;
    const ll = Math.hypot(lx, ly, lz);
    lx /= ll;
    ly /= ll;
    lz /= ll;
    let hx = lx,
      hy = ly,
      hz = lz + 1;
    const hl = Math.hypot(hx, hy, hz);
    hx /= hl;
    hy /= hl;
    hz /= hl;
    const L = sssLayer(anisoStore, g.w, g.h),
      d = L.img.data;
    for (let k = 0, n = g.w * g.h; k < n; k++) {
      const p = k * 4;
      if (!g.hit[k]) {
        d[p + 3] = 0;
        continue;
      }
      const q = k * 3,
        nx = g.N[q],
        ny = g.N[q + 1],
        nz = g.N[q + 2];
      const ndl = nx * lx + ny * ly + nz * lz;
      const lit = clamp(ndl * 2 + 0.2);
      const dif = (0.28 + 0.72 * Math.max(0, ndl)) * g.tex[k];
      let spec;
      if (!on) {
        const ndh = Math.max(0, nx * hx + ny * hy + nz * hz);
        spec = 1.1 * ndh ** 70 * lit;
      } else {
        const s = g.shift[k] + 0.02;
        let tx = g.T[q] + nx * s,
          ty = g.T[q + 1] + ny * s,
          tz = g.T[q + 2] + nz * s;
        const tl = Math.hypot(tx, ty, tz);
        const th = (tx * hx + ty * hy + tz * hz) / tl;
        spec = 0.85 * (1 - th * th) ** 160 * lit * g.tex[k] ** 2;
      }
      d[p] = Math.min(255, (0.24 * dif + spec) * 255);
      d[p + 1] = Math.min(255, (0.15 * dif + spec * 0.9) * 255);
      d[p + 2] = Math.min(255, (0.11 * dif + spec * 0.78) * 255);
      d[p + 3] = 255;
    }
    L.ctx.putImageData(L.img, 0, 0);
    c.drawImage(L.canvas, g.x0, g.y0);
    const sy = 150 + ly * 150;
    path([66, 40, 66, 220], "#ffffff22", 2);
    oval(66, sy, 10, 10, orange);
    return e < 0.3 ? "빛 위" : e < 0.7 ? "빛 내려옴" : "빛 아래";
  }
];

let fresnelTex;
function fresnelBed() {
  if (fresnelTex) return fresnelTex;
  const cv = document.createElement("canvas");
  cv.width = 1536;
  cv.height = 1536;
  const x = cv.getContext("2d");
  x.fillStyle = "#6a5d45";
  x.fillRect(0, 0, 1536, 1536);
  const rand = sssRand(31);
  const tiles = (draw) => {
    for (const ox of [0, 512, 1024]) for (const oy of [0, 512, 1024, 1536]) draw(ox, oy);
  };
  for (let i = 0; i < 1400; i++) {
    const px = rand() * 512,
      py = rand() * 512,
      v = rand() < 0.5 ? "#53472f" : "#857558";
    tiles((ox, oy) => {
      x.fillStyle = v;
      x.fillRect(px + ox, py + oy, 2, 2);
    });
  }
  for (let i = 0; i < 170; i++) {
    const px = rand() * 512,
      py = rand() * 512,
      r = 6 + rand() ** 2 * 20,
      q = 0.55 + rand() * 0.25,
      rot = rand() * 3,
      v = 85 + rand() * 80,
      warm = rand() * 20;
    tiles((ox, oy) => {
      x.beginPath();
      x.ellipse(px + ox + 2, py + oy + 3, r, r * q, rot, 0, Math.PI * 2);
      x.fillStyle = "#2f2a1f";
      x.fill();
      x.beginPath();
      x.ellipse(px + ox, py + oy, r, r * q, rot, 0, Math.PI * 2);
      x.fillStyle = "rgb(" + (v + warm) + "," + (v + warm * 0.5) + "," + (v - 8) + ")";
      x.fill();
      x.beginPath();
      x.ellipse(px + ox - r * 0.25, py + oy - r * q * 0.3, r * 0.45, r * q * 0.3, rot, 0, Math.PI * 2);
      x.fillStyle = "rgba(255,240,210,0.22)";
      x.fill();
    });
  }
  const mips = [cv];
  for (let k = 1; k < 7; k++) {
    const prev = mips[k - 1],
      m = document.createElement("canvas");
    m.width = prev.width / 2;
    m.height = prev.height / 2;
    const mx = m.getContext("2d");
    mx.imageSmoothingQuality = "high";
    mx.drawImage(prev, 0, 0, m.width, m.height);
    mips.push(m);
  }
  return (fresnelTex = mips);
}
function fresnelSky(el) {
  const f = clamp(el / 0.5) ** 0.6;
  return [Math.round(mix(255, 64, f)), Math.round(mix(178, 104, f)), Math.round(mix(104, 190, f))];
}
P.fresnel = [
  3.4,
  (t, on) => {
    const mips = fresnelBed();
    const pitch = mix(0.9, 0.3, ease(t, 0.4, 3.2)),
      f = 200,
      sun = 0.095,
      k = 115,
      mirror = 150 + f * Math.tan(sun - pitch);
    for (let y = 0; y < 300; y++) {
      const a = pitch + Math.atan((y + 0.5 - 150) / f);
      if (a < 0.003) {
        const [r, g, b] = fresnelSky(-a);
        c.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
        c.fillRect(0, y, 480, 1);
        continue;
      }
      const dist = 1 / Math.tan(a),
        ray = 1 / Math.sin(a),
        above = pitch + Math.atan((y - 0.5 - 150) / f);
      const half = (240 * ray * k) / f,
        step = above > 0.003 ? (1 / Math.tan(above) - dist) * k : 1e9;
      const lv = half > 700 ? 6 : Math.min(6, Math.max(0, Math.floor(Math.log2(Math.max(1, step, (half * 2) / 480)))));
      const m = mips[lv],
        sc = 2 ** lv;
      const sy = 512 + ((((dist * k) % 512) + 512) % 512),
        hw = Math.min(700, half);
      c.drawImage(m, (768 - hw) / sc, sy / sc, (hw * 2) / sc, Math.min(512, Math.max(1, step)) / sc, 0, y, 480, 1);
      c.fillStyle = "rgba(8,34,40," + Math.min(0.62, 0.3 + dist * 0.02) + ")";
      c.fillRect(0, y, 480, 1);
      const F = on ? 0.02 + 0.98 * (1 - Math.sin(a)) ** 5 : 0.36;
      const wave = 0.004 * Math.sin(dist * 9 + t * 3);
      const [r, g, b] = fresnelSky(a + wave);
      c.fillStyle = "rgba(" + r + "," + g + "," + b + "," + F + ")";
      c.fillRect(0, y, 480, 1);
      const dy = y - mirror;
      if (Math.abs(dy) < 14) {
        const w = Math.sqrt(196 - dy * dy) + 4 * Math.sin(y * 1.7 + t * 6);
        c.fillStyle = "rgba(255,136,67," + F + ")";
        c.fillRect(330 - w, y, w * 2, 1);
      }
    }
    const hy = 150 - f * Math.tan(pitch);
    if (hy > -40) {
      const up = [],
        down = [];
      for (let x = 0; x <= 480; x += 8) {
        const h = 0.035 + 0.03 * (0.5 + 0.5 * Math.sin(x * 0.019 + 1)) + 0.012 * Math.sin(x * 0.061);
        up.push(x, 150 + f * Math.tan(-h - pitch));
        down.push(x, 150 + f * Math.tan(h - pitch));
      }
      oval(330, 150 + f * Math.tan(-sun - pitch), 14, 14, orange);
      path([0, hy, ...up, 480, hy], "#25302c");
      const Fh = on ? 0.02 + 0.98 * (1 - Math.sin(0.03)) ** 5 : 0.36;
      c.globalAlpha = Fh;
      path([0, hy, ...down, 480, hy], "#25302c");
      c.globalAlpha = 1;
    }
    return pitch > 0.75 ? "내려다봄" : pitch > 0.35 ? "고개 드는 중" : "비스듬히 봄";
  }
];

const edgewearStore = {};
let edgewearGeo;
function edgewearGeometry() {
  if (edgewearGeo) return edgewearGeo;
  const x0 = 110,
    y0 = 50,
    w = 260,
    h = 240;
  const V = { a: [240, 62], b: [362, 116], c: [240, 170], d: [118, 116], e: [118, 226], f: [240, 280], g: [362, 226] };
  const edges = [
    ["a", "b"],
    ["b", "c"],
    ["c", "d"],
    ["d", "a"],
    ["d", "e"],
    ["c", "f"],
    ["b", "g"],
    ["e", "f"],
    ["f", "g"]
  ];
  const inside = (px, py, pts) => {
    let s = 0;
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i],
        [bx, by] = pts[(i + 1) % pts.length];
      const cr = (bx - ax) * (py - ay) - (by - ay) * (px - ax);
      if (cr < 0) return false;
      s++;
    }
    return s > 0;
  };
  const faces = [
    [V.a, V.b, V.c, V.d],
    [V.d, V.c, V.f, V.e],
    [V.c, V.b, V.g, V.f]
  ];
  const rand = sssRand(91),
    G = 64,
    lat = new Float32Array(G * G);
  for (let i = 0; i < G * G; i++) lat[i] = rand();
  const vn = (x, y) => {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = x - ix,
      fy = y - iy;
    const at = (i, j) => lat[(((j % G) + G) % G) * G + (((i % G) + G) % G)];
    const sx = fx * fx * (3 - 2 * fx),
      sy = fy * fy * (3 - 2 * fy);
    return mix(mix(at(ix, iy), at(ix + 1, iy), sx), mix(at(ix, iy + 1), at(ix + 1, iy + 1), sx), sy);
  };
  const fbm = (x, y) => 0.5 * vn(x / 14, y / 14) + 0.3 * vn(x / 6, y / 6) + 0.2 * vn(x / 2.5, y / 2.5);
  const n = w * h,
    face = new Uint8Array(n),
    wear = new Float32Array(n),
    dirt = new Float32Array(n),
    grain = new Float32Array(n);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const px = x0 + i + 0.5,
        py = y0 + j + 0.5,
        k = j * w + i;
      const fi = faces.findIndex((p) => inside(px, py, p));
      if (fi < 0) continue;
      face[k] = fi + 1;
      let e = 1e9;
      for (const [p, q] of edges) {
        const [ax, ay] = V[p],
          [bx, by] = V[q];
        const vx = bx - ax,
          vy = by - ay;
        const u = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy));
        e = Math.min(e, Math.hypot(px - ax - u * vx, py - ay - u * vy));
      }
      let corner = 1e9;
      for (const key of "abcdefg") corner = Math.min(corner, Math.hypot(px - V[key][0], py - V[key][1]));
      const nz = fbm(px, py);
      const along = vn(px / 26 + 50, py / 26 + 9);
      wear[k] = Math.exp(-e / 6) * (0.3 + 1.2 * along) + 0.5 * Math.exp(-corner / 20) + (nz - 0.5) * 0.8;
      dirt[k] = fbm(px * 1.3 + 400, py * 1.3 + 200);
      grain[k] = vn(px / 1.5 + 90, py / 1.5);
    }
  return (edgewearGeo = { x0, y0, w, h, face, wear, dirt, grain });
}
P.edgewear = [
  3.8,
  (t, on) => {
    grid();
    const g = edgewearGeometry();
    oval(242, 284, 132, 12, "#11141288");
    const L = sssLayer(edgewearStore, g.w, g.h),
      d = L.img.data;
    const amt = ease(t, 0.5, 3.6);
    const thr = 1.22 - 0.6 * amt,
      dthr = 0.78 - 0.24 * amt;
    const shadeOf = [0, 1, 0.74, 0.56];
    for (let k = 0, n = g.w * g.h; k < n; k++) {
      const p = k * 4,
        f = g.face[k];
      if (!f) {
        d[p + 3] = 0;
        continue;
      }
      const s = shadeOf[f],
        gr = 0.94 + 0.12 * g.grain[k];
      let r = 255 * s * gr,
        gg = 136 * s * gr,
        b = 67 * s * gr;
      if (on) {
        const w = g.wear[k];
        if (w > thr) {
          const m = (140 + 85 * g.grain[k]) * (0.6 + 0.45 * s);
          r = m;
          gg = m * 1.02;
          b = m * 1.04;
        } else if (w > thr - 0.07) {
          r *= 0.55;
          gg *= 0.5;
          b *= 0.5;
        }
      } else {
        const v = clamp((g.dirt[k] - dthr) / 0.18) * amt;
        r = mix(r, 64 * s, v * 0.8);
        gg = mix(gg, 50 * s, v * 0.8);
        b = mix(b, 36 * s, v * 0.8);
      }
      d[p] = r;
      d[p + 1] = gg;
      d[p + 2] = b;
      d[p + 3] = 255;
    }
    L.ctx.putImageData(L.img, 0, 0);
    c.drawImage(L.canvas, g.x0, g.y0);
    return amt < 0.15 ? "새 도장" : amt < 0.7 ? "쓰는 중" : "오래 씀";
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

const aerialLayers = [];
function aerialLayer(i, haze) {
  const layer = document.createElement("canvas");
  layer.width = 1160;
  layer.height = 600;
  const g = layer.getContext("2d"), rand = impastoRng(392 + i);
  g.scale(2, 2);
  const ridges = [
    [83, 99, 74, 55, 70, 34, 62, 87, 102, 81, 94, 70, 64],
    [64, 87, 94, 116, 125, 118, 98, 106, 133, 116, 90, 109, 118],
    [148, 145, 153, 172, 166, 150, 131, 126, 112, 133, 117, 109, 96],
    [135, 165, 187, 192, 209, 215, 211, 205, 187, 172, 166, 150, 129]
  ][i];
  const height = (x) => {
    const j = Math.floor(x / 50);
    return mix(ridges[j], ridges[j + 1], x / 50 - j) + 8 * impastoNoise(x / 15, i, 9) + 4 * impastoNoise(x / 4, i, 7);
  };
  const poly = (points, color) => {
    g.beginPath();
    for (let j = 0; j < points.length; j += 2) g.lineTo(points[j], points[j + 1]);
    g.fillStyle = color;
    g.fill();
  };
  const edge = [];
  for (let x = 0; x <= 580; x++) edge.push(x, height(x));
  const slope = g.createLinearGradient(0, 53 + i * 42, 0, 155 + i * 45);
  slope.addColorStop(0, "#4a6257");
  slope.addColorStop(1, "#192f32");
  poly([...edge, 580, 300, 0, 300], slope);
  g.save();
  g.clip();
  for (let x = 0; x < 575; x += 3 + rand() * 14) {
    const y = height(x), d = 30 + rand() * 65;
    poly([x, y, x + 10, y + 4, x + d * 0.2, y + d * 0.3, x - d * 0.7, y + d, x - 8, y + 16],
      height(x + 4) > y ? "#ffdd912e" : "#0b202936");
  }
  g.restore();
  const pine = (x, y, h) => {
    const color = rand() < 0.5 ? "#163632" : "#24453c";
    for (let k = 0; k < 4; k++) {
      const w = h * (0.085 + k * 0.039), base = y - h * (0.61 - k * 0.2);
      poly([x, base - h * 0.39, x + w, base - 1, x + w * 0.4, base - h * 0.06, x, base, x - w, base], color);
      poly([x, base - h * 0.39, x + w, base - 1, x + w * 0.4, base - h * 0.06], "#ded58c55");
    }
  };
  if (!haze || i > 0) {
    const size = [6, 13, 25, 51][i];
    for (let row = 0; row < (i === 3 ? 10 : 4); row++) {
      for (let x = 0; x < 580; x += size * (0.1 + rand() * 0.23)) {
        const y = height(x) + size * (0.12 + row * 0.43 + rand() * 0.56);
        pine(x, y, size * (0.35 + rand() * 0.73));
      }
    }
  }
  if (haze) {
    g.globalCompositeOperation = "source-atop";
    const mist = g.createLinearGradient(0, 55 + i * 37, 0, 150 + i * 42);
    mist.addColorStop(0, ["#adc9d9d4", "#accdddba", "#93bdce8c", "#84a9b539"][i]);
    mist.addColorStop(1, ["#e2e5df", "#dbe6e7ee", "#cbdee5c2", "#a8c5c94a"][i]);
    g.fillStyle = mist;
    g.fillRect(0, 0, 580, 300);
  }
  return layer;
}
P.aerial = [
  2.6,
  (t, on) => {
    const pan = ease(t, 0.2, 4.7);
    box(0, 0, 480, 300, shade(0, 121, "#84afc6", "#ffebca"));
    oval(350, 57, 29, 29, "#fff5ce");
    for (let i = 0; i < 4; i++) {
      const layer = aerialLayers[4 * on + i] ??= aerialLayer(i, on);
      c.drawImage(layer, -pan * [5, 14, 33, 66][i], 0, 580, 300);
    }
    c.save();
    c.translate(186 - pan * 102, 224);
    path([-200, -6, -145, -20, -70, -9, -47, -15, 30, -4, 52, 5, 34, 30, 6, 36, 13, 53, -17, 82, -200, 82], "#19292b");
    path([-200, -6, -145, -20, -70, -9, -47, -15, 30, -4, 52, 5, -29, 10, -121, 0], "#a19a6a");
    path([-107, 1, -47, -15, 30, -4, -39, -1, -56, 6], "#e1c483");
    path([52, 5, 34, 30, 6, 36, -29, 10, 15, 13], "#485142");
    path([-29, 10, 6, 36, -21, 73, -16, 41, -68, 27], "#313e38");
    path([-78, 5, -41, 14, -72, 17, -115, 60], "#414d3d");
    oval(-14, -4, 25, 3, "#382f2c77");
    path([-9, -4, -3, -26, 2, -25, 7, -4], ink, 5);
    path([-9, -4, -3, -4], ink, 4);
    path([5, -4, 12, -4], ink, 4);
    box(-8, -45, 17, 24, orange, 6);
    box(-14, -42, 11, 20, "#8c4226", 4);
    box(-13, -42, 10, 6, light, 3);
    oval(2, -49, 6, 7, ink);
    oval(2, -53, 7, 5, orange);
    box(-6, -53, 16, 4, light, 2);
    path([6, -41, 10, -31, 18, -33], light, 5);
    path([18, -37, 21, -3], ink, 2);
    c.restore();
    return pan > 0 && pan < 1 ? "카메라 이동" : "산맥 전경";
  }
];

const lostfoundContour = (() => {
  const w = (y) => {
    if (y < 92) return 15 + (y - 66) * 0.05;
    const u = (y - 92) / 160;
    return 16 + 60 * Math.sin(Math.PI * u) ** 0.9 + 22 * u * u;
  };
  const right = [],
    left = [];
  for (let y = 66; y <= 252; y += 3) {
    right.push([240 + w(y), y]);
    left.push([240 - w(y), y]);
  }
  const base = [];
  for (let x = 240 + w(252) - 6; x > 240 - w(252); x -= 6) base.push([x, 252]);
  return [[240, 66], ...right, ...base, ...left.reverse(), [240, 66]];
})();
function lostfoundShape(g) {
  g.beginPath();
  for (const [x, y] of lostfoundContour) g.lineTo(x, y);
  g.closePath();
}
let lostfoundCache;
function lostfoundBuild() {
  const scene = (g) => {
    g.fillStyle = "#2a2623";
    g.fillRect(0, 0, 480, 300);
    const glow = g.createRadialGradient(150, 90, 10, 150, 90, 220);
    glow.addColorStop(0, "#4a443d");
    glow.addColorStop(1, "#2a2623");
    g.fillStyle = glow;
    g.fillRect(0, 0, 480, 252);
    g.fillStyle = "#211e1b";
    g.fillRect(0, 252, 480, 48);
    g.fillStyle = "#181614";
    g.beginPath();
    g.ellipse(276, 254, 78, 9, 0, 0, Math.PI * 2);
    g.fill();
    lostfoundShape(g);
    const body = g.createLinearGradient(172, 0, 316, 0);
    body.addColorStop(0, "#ffc58c");
    body.addColorStop(0.25, "#ec8c48");
    body.addColorStop(0.5, "#b0622e");
    body.addColorStop(0.75, "#5a3520");
    body.addColorStop(1, "#2d2622");
    g.fillStyle = body;
    g.fill();
    g.save();
    g.clip();
    const low = g.createLinearGradient(0, 170, 0, 252);
    low.addColorStop(0, "#2a242000");
    low.addColorStop(1, "#211e1bdd");
    g.fillStyle = low;
    g.fillRect(150, 170, 180, 90);
    const spot = g.createRadialGradient(204, 150, 2, 204, 150, 30);
    spot.addColorStop(0, "#fff1d8");
    spot.addColorStop(1, "#fff1d800");
    g.fillStyle = spot;
    g.fillRect(160, 110, 90, 90);
    g.restore();
  };
  const sharp = screentoneLayer(scene);
  const soft = screentoneLayer((g) => {
    g.filter = "blur(5px)";
    scene(g);
    g.filter = "none";
  });
  const mask = screentoneLayer((g) => {
    g.drawImage(sharp, 0, 0, 480, 300);
    g.globalCompositeOperation = "destination-in";
    const h = g.createLinearGradient(208, 0, 282, 0);
    h.addColorStop(0, "#000");
    h.addColorStop(1, "#0000");
    g.fillStyle = h;
    g.fillRect(0, 0, 480, 300);
    const v = g.createLinearGradient(0, 190, 0, 252);
    v.addColorStop(0, "#000");
    v.addColorStop(1, "#0000");
    g.fillStyle = v;
    g.fillRect(0, 0, 480, 300);
  });
  const done = screentoneLayer((g) => {
    g.drawImage(soft, 0, 0, 480, 300);
    g.drawImage(mask, 0, 0, 480, 300);
  });
  return { sharp, done };
}
P.lostfound = [
  3.6,
  (t, on) => {
    lostfoundCache ??= lostfoundBuild();
    const { sharp, done } = lostfoundCache;
    c.drawImage(sharp, 0, 0, 480, 300);
    const n = lostfoundContour.length;
    const k = Math.floor(n * ease(t, 0.5, 3.1));
    const traced = lostfoundContour.slice(0, k);
    if (k > 1) {
      if (on) {
        c.save();
        c.beginPath();
        for (const [x, y] of traced) {
          c.moveTo(x + 16, y);
          c.arc(x, y, 16, 0, Math.PI * 2);
        }
        c.clip();
        c.drawImage(done, 0, 0, 480, 300);
        c.restore();
      } else {
        c.lineJoin = "round";
        path(traced.flat(), "#0d0c0b", 3.2);
      }
    }
    if (k > 0 && k < n) {
      const [x, y] = lostfoundContour[k - 1];
      oval(x, y, 6, 6, paper);
      oval(x, y, 3, 3, ink);
    }
    if (on && k >= n) {
      text("또렷", 140, 150, 16, muted);
      text("녹아듦", 352, 200, 16, muted);
    }
    return k < 2 ? "덩어리만" : k < n ? (on ? "가장자리 고르는 중" : "외곽선 긋는 중") : "완료";
  }
];

let macrovarCache;
function macrovarBuild() {
  const tile = document.createElement("canvas"), rand = impastoRng(91);
  tile.width = tile.height = 360;
  const g = tile.getContext("2d");
  g.scale(3, 3);
  const petal = (x, y, w, h, angle, color) => {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    g.fill();
  };
  g.fillStyle = "#668043";
  g.fillRect(0, 0, 120, 120);
  for (let j = 0; j < 340; j++) {
    const x = 32 + (rand() - 0.5) * 42, y = 81 + (rand() - 0.5) * 25;
    if (Math.hypot((x - 32) / 22, (y - 81 + (x - 32) * 0.27) / 11) < 1)
      petal(x, y, 3 + rand() * 3, 2, -0.3, rand() > 0.5 ? "#a57f46" : "#b79257");
  }
  const tufts = Array.from({ length: 1700 }, () => [120 * rand(), 120 * rand()]).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of tufts) {
    const d = Math.hypot((x - 32) / 22, (y - 81 + (x - 32) * 0.27) / 11);
    if (d < 0.65 + rand() * 0.46) continue;
    const lean = 4 * Math.sin(x * Math.PI / 30 + Math.cos(y * Math.PI / 30));
    const bright = Math.sin(y * Math.PI / 20 + lean) + rand() > 0.65;
    for (let k = 0; k < 4; k++) {
      const h = 3 + rand() * 6, w = lean + k * 2 - 3;
      g.fillStyle = (bright ? ["#344f30", "#587332", "#94a94a", "#bac65c"] : ["#304f31", "#4a6c37", "#66893c", "#91ad4e"])[k];
      for (const dx of x < 9 ? [0, 120] : x > 111 ? [0, -120] : [0]) {
        for (const dy of y < 10 ? [0, 120] : [0]) {
          const u = x + dx, v = y + dy;
          g.beginPath();
          g.moveTo(u - 1, v);
          g.quadraticCurveTo(u - 1, v - h * 0.6, u + w, v - h);
          g.lineTo(u + 1.3, v);
          g.fill();
        }
      }
    }
  }
  for (const [x, y, r] of [[31, 80, 4], [39, 77, 2.7], [25, 85, 2], [43, 82, 1.5]]) {
    petal(x + 1, y + 1, r * 1.4, r, -0.2, "#734e2d");
    petal(x, y, r * 1.3, r, -0.2, "#c5af81");
    petal(x - 1, y - 1, r, r * 0.5, -0.2, "#efda9d");
  }
  for (const [x, y, r] of [[78, 38, 5], [92, 33, 4], [83, 26, 3], [90, 46, 2.8], [67, 42, 2]]) {
    petal(x + 1, y + 3, r + 1, r, 0, "#203d2e99");
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      petal(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.59, r * 0.35, a, "#fff8d8");
    }
    petal(x, y, r * 0.4, r * 0.4, 0, "#f4b136");
  }
  const tint = document.createElement("canvas");
  tint.width = 320;
  tint.height = 200;
  const ctx = tint.getContext("2d"), pixels = ctx.createImageData(320, 200);
  for (let y = 0; y < 200; y++) {
    for (let x = 0; x < 320; x++) {
      const field = impastoNoise(x / 86, y / 71, 78) + 0.37 * impastoNoise(x / 33, y / 25, 5) + 0.16 * impastoNoise(x / 9, y / 8, 2);
      const f = ease(field, 0.48, 1.03);
      pixels.data.set([mix(14, 244, f), mix(69, 183, f), mix(81, 76, f), 255], (320 * y + x) * 4);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return { tile, tint };
}
P.macrovar = [
  3.8,
  (t, on) => {
    const { tile, tint } = macrovarCache ??= macrovarBuild();
    const zoom = ease(t, 0.38, 3.7), scale = 1.65 * (0.5 / 1.65) ** zoom;
    const pattern = c.createPattern(tile, "repeat");
    c.save();
    c.translate(240, 150);
    c.scale(scale / 3, scale / 3);
    c.fillStyle = pattern;
    c.fillRect(-1440, -900, 2880, 1800);
    if (on) {
      c.globalCompositeOperation = "overlay";
      c.drawImage(tint, -1440, -900, 2880, 1800);
    }
    c.restore();
    return zoom === 0 ? "잔디 가까이" : zoom < 1 ? "줌 아웃" : "잔디밭 전경";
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
