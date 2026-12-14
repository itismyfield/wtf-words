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
