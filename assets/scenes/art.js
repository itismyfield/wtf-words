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

function paintRamp(g, ...colors) {
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function paintShape(g, d, color, width = 0) {
  const p = new Path2D(d);
  if (width) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(p);
  } else {
    g.fillStyle = color;
    g.fill(p);
  }
}
function paintWash(g, x, y, w, h, color) {
  g.save();
  g.translate(x, y);
  g.scale(w, h);
  g.fillStyle = paintRamp(g.createRadialGradient(0, 0, 0, 0, 0, 1), color, color.slice(0, 7) + "00");
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}
function paintPass(layer, f, x0, x1, y, height, color, bend = 0) {
  if (f <= 0) return;
  const sign = Math.sign(x1 - x0),
    x = mix(x0, x1, f);
  const row = (u) => y + bend * (Math.sin(u * 0.037) + 0.5 * Math.cos(u * 0.07)),
    edge = row(x);
  c.save();
  c.beginPath();
  c.moveTo(x0, row(x0) - height / 2);
  for (let u = x0; sign * (x - u) > 0; u += sign * 4) c.lineTo(u, row(u) - height / 2);
  for (let i = 0; i <= 40; i++) {
    const v = i / 40 - 0.5;
    c.lineTo(x + sign * (2 * Math.sin(i * 4.1) - 18 * v * v), edge + height * v);
  }
  for (let u = x; sign * (u - x0) > 0; u -= sign * 4) c.lineTo(u, row(u) + height / 2);
  c.lineTo(x0, row(x0) + height / 2);
  c.clip();
  c.drawImage(layer, 0, 0, 480, 300);
  c.restore();
  if (f >= 1) return;
  c.save();
  c.translate(x, edge);
  c.scale(sign, 1);
  c.transform(1, -0.42, 0, 1, 0, 0);
  c.scale(1, height / 80);
  paintShape(
    c,
    "M25 -14 Q64 -11 89 -13 L190 -8 Q210 -8 213 0 Q210 8 190 8 L89 13 Q55 10 25 15Z",
    paintRamp(c.createLinearGradient(0, -14, 0, 14), "#5c2c20", "#e57637", "#ffab5b", "#ae4121", "#47251d")
  );
  paintShape(
    c,
    "M0 -40 Q23 -40 44 -28 L44 28 Q26 39 0 40 Q-5 6 0 -40",
    paintRamp(c.createLinearGradient(0, -40, 0, 40), "#483325", "#b78d5e", "#edc38a", "#946236", "#50311d")
  );
  for (let i = 0; i < 40; i++) {
    const v = i * 2 - 40,
      off = 2 * Math.sin(i * 4.1) - 18 * (v / 80) ** 2;
    path([off, v, 37, v * 0.71], i % 3 ? "#36221455" : "#fff4c47f", 1.2);
    path([off, v, 14 + 3 * Math.sin(i * 0.5), v * 0.91], color, 3);
  }
  paintShape(
    c,
    "M34 -33 L76 -21 76 21 34 33Z",
    paintRamp(c.createLinearGradient(0, -32, 0, 32), "#372e24", "#ad9678", "#fff5d7", "#c7b89f", "#625d55", "#292421")
  );
  for (const xx of [36, 41, 70]) path([xx, -31 + (xx - 36) * 0.28, xx, 31 - (xx - 36) * 0.28], "#39281e99", 1.8);
  oval(59, -10, 3.4, 3.8, "#615b51");
  oval(58, -11, 2, 2, "#fffae7");
  c.restore();
}

let impastoCache;
function impastoScene() {
  const rand = impastoRng(19);
  const apple = new Path2D(
    "M228 71 C182 43 129 61 119 115 C110 158 135 217 171 240 C196 256 211 240 233 244 C272 255 292 248 320 205 C346 166 356 95 316 71 Q288 49 255 65 Q237 75 228 71Z"
  );
  const base = screentoneLayer((g) => {
    g.fillStyle = paintRamp(g.createLinearGradient(15, 0, 463, 210), "#243736", "#49605a", "#92947b");
    g.fillRect(0, 0, 480, 300);
    g.fillStyle = paintRamp(g.createLinearGradient(0, 198, 0, 300), "#b18b60", "#edcd93", "#bf885c");
    g.fillRect(0, 198, 480, 102);
    for (let i = 0; i < 1200; i++) {
      const x = rand() * 500,
        y = rand() * 310;
      g.save();
      g.translate(x, y);
      g.rotate(y < 198 ? -1.15 + rand() * 0.4 : rand() * 0.1);
      g.fillStyle = i % 2 ? "#ffebbc0b" : "#142c2d0d";
      g.fillRect(-25, -5, 30 + rand() * 60, 3 + rand() * 14);
      g.restore();
    }
    paintWash(g, 317, 236, 166, 32, "#492129d9");
    paintWash(g, 261, 242, 112, 19, "#291923ff");
    paintWash(g, 221, 251, 105, 14, "#a3351e83");
    g.fillStyle = paintRamp(g.createRadialGradient(171, 108, 4, 219, 140, 125), "#ffb05b", "#d76732", "#8a2e24", "#481e28");
    g.fill(apple);
    paintShape(g, "M210 73 Q229 85 260 71 Q240 88 211 78Z", "#622529");
    paintShape(g, "M230 79 Q230 47 255 23 L262 27 Q237 44 236 79Z", "#493125");
    paintShape(g, "M231 68 Q235 43 257 24", "#b88945", 2);
    paintShape(
      g,
      "M242 46 Q275 9 338 38 Q290 70 242 46Z",
      paintRamp(g.createLinearGradient(273, 25, 279, 56), "#cad368", "#758433", "#233b23")
    );
    paintShape(g, "M240 48 Q291 34 331 38", "#bac36a", 1.7);
    for (let i = 0; i < 7; i++) paintShape(g, `M${255 + i * 9} ${44 - i} l${10 + i} ${-10 + i * 0.7}`, "#dfe27966", 1.3);
  });
  const flat = screentoneLayer((g) => {
    g.clip(apple);
    g.fillStyle = paintRamp(g.createRadialGradient(169, 99, 4, 220, 144, 128), "#ffc06f", "#ff7534", "#dd3220", "#a91620", "#54132a");
    g.fillRect(100, 50, 260, 210);
    paintWash(g, 236, 69, 54, 25, "#651a18fa");
    paintWash(g, 180, 111, 32, 23, "#fff4c5cc");
    paintWash(g, 303, 222, 56, 29, "#fb6a3380");
  });
  const ctx = flat.getContext("2d"),
    img = ctx.getImageData(0, 0, 960, 600),
    d = img.data,
    h = new Float32Array(960 * 600);
  for (let i = 0; i < 600; i++) {
    const x = 110 + rand() * 241,
      y = 48 + rand() * 211,
      a = Math.atan2(y - 149, (x - 231) * 0.81) + Math.PI / 2 + rand() * 0.7 - 0.35;
    const ca = Math.cos(a),
      sa = Math.sin(a),
      half = 10 + rand() * 17,
      w = 4 + rand() * 8,
      phase = rand() * 6,
      shade = rand() * 40 - 20;
    const mid = (Math.floor(y * 2) * 960 + Math.floor(x * 2)) * 4;
    if (!d[mid + 3]) continue;
    const r = d[mid] + shade,
      g = d[mid + 1] + shade,
      b = d[mid + 2] + shade * 0.56;
    for (let j = Math.floor(2 * y) - 58; j < 2 * y + 58; j++)
      for (let k = Math.floor(2 * x) - 58; k < 2 * x + 58; k++) {
        const n = j * 960 + k;
        if (!d[4 * n + 3]) continue;
        const dx = k / 2 - x,
          dy = j / 2 - y,
          u = (ca * dx + sa * dy) / half;
        if (Math.abs(u) > 1) continue;
        const v = (-sa * dx + ca * dy + 3 * u * u) / (w * (1 - 0.22 * u * u)),
          edge = 1 - Math.abs(v);
        if (edge <= 0) continue;
        const bristle = Math.sin(15 * v + phase + 1.1 * u * u) + 0.5 * Math.sin(31 * v + 3 * u);
        const cover = clamp(edge * 6) * clamp((1 - Math.abs(u)) * 8 + 0.18 * bristle);
        const mound = 0.7 + 0.1 * bristle + 0.58 * Math.exp(-((edge - 0.16) ** 2) * 80) + 1.25 * Math.exp(-((u - 0.83) ** 2) * 52);
        h[n] = mix(h[n], mound + 0.16 * h[n], cover);
        d[4 * n] = mix(d[4 * n], r, cover * 0.68);
        d[4 * n + 1] = mix(d[4 * n + 1], g, cover * 0.68);
        d[4 * n + 2] = mix(d[4 * n + 2], b, cover * 0.68);
      }
  }
  ctx.putImageData(img, 0, 0);
  const relief = screentoneLayer((g) => {
    for (let i = 960; i < h.length - 960; i++) {
      if (!d[4 * i + 3]) continue;
      const dx = h[i + 1] - h[i - 1],
        dy = h[i + 960] - h[i - 960],
        norm = Math.sqrt(1 + dx * dx + dy * dy);
      const light = Math.max(0.43, (1 + 0.76 * dx + 0.91 * dy) / norm),
        glint = 148 * Math.max(0, (0.31 * dx + 0.37 * dy + 0.876) / norm) ** 36;
      for (let k = 0; k < 3; k++) d[4 * i + k] = d[4 * i + k] * light + glint * (1 - 0.13 * k);
    }
    g.putImageData(img, 0, 0);
  });
  return { base, flat, relief };
}
P.impasto = [
  4.2,
  (t, on) => {
    const { base, flat, relief } = (impastoCache ??= impastoScene());
    c.drawImage(base, 0, 0, 480, 300);
    for (let i = 0; i < 4; i++)
      paintPass(
        on ? relief : flat,
        ease(t, 0.35 + i * 0.82, 1.17 + i * 0.82),
        i % 2 ? 362 : 99,
        i % 2 ? 99 : 362,
        78 + i * 51,
        54,
        "#d33922",
        4
      );
    return t < 0.35 ? "사과 밑칠" : t < 3.63 ? "붓질하는 중" : on ? "솟은 물감의 반짝임" : "평평한 붓 자국";
  }
];

let scumblingCache;
function scumblingScene() {
  const rand = impastoRng(44);
  const pine = (g, x, y, h, color) => {
    g.fillStyle = color;
    g.fillRect(x - h * 0.014, y - h, h * 0.028, h);
    g.beginPath();
    for (let i = 0; i < 23; i++) {
      const v = i / 25,
        side = i % 2 ? 1 : -1,
        w = h * (0.02 + 0.16 * v) * (0.7 + rand() * 0.6);
      g.moveTo(x, y - h + v * h - 3);
      g.lineTo(x + side * w, y - h + (v + 0.15) * h);
      g.lineTo(x, y - h + (v + 0.11) * h);
    }
    g.fill();
  };
  const under = screentoneLayer((g) => {
    g.fillStyle = paintRamp(g.createLinearGradient(0, 0, 0, 152), "#48577a", "#d68f79", "#ffda9a");
    g.fillRect(0, 0, 480, 300);
    paintWash(g, 343, 71, 107, 101, "#ffd58cbc");
    g.fillStyle = "#fff4ca";
    g.beginPath();
    g.arc(343, 72, 27, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 110; i++) {
      const x = rand() * 500,
        y = rand() * 110;
      g.fillStyle = i % 3 ? "#fff2c820" : "#984e6021";
      g.fillRect(x, y, rand() * 101, rand() * 3);
    }
    for (const [offset, base, color] of [
      [51, 108, "#ac7171"],
      [3, 136, "#735978"],
      [24, 159, "#423e61"]
    ]) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, 300);
      for (let x = 0; x <= 480; x++)
        g.lineTo(x, base - 50 * impastoNoise(x / 65, offset, 1) - 18 * impastoNoise(x / 19, offset, 3) - 5 * rand());
      g.lineTo(480, 300);
      g.fill();
    }
    const ridge = [
      [0, 114],
      [46, 94],
      [61, 99],
      [124, 47],
      [141, 71],
      [150, 67],
      [211, 128],
      [260, 89],
      [290, 120],
      [332, 139],
      [398, 102],
      [418, 108],
      [480, 65]
    ];
    for (let i = 1; i < ridge.length; i++) {
      const [x, y] = ridge[i - 1],
        [xx, yy] = ridge[i],
        lit = y < yy;
      for (let u = x; u < xx; u++) {
        const z = mix(y, yy, (u - x) / (xx - x)) + 8 * impastoNoise(u / 11, 1, 22) + rand() * 3;
        g.fillStyle = "#242e4c";
        g.fillRect(u, z, 1, 250);
        if (lit) {
          g.fillStyle = "#414362";
          g.fillRect(u, z, 1, 14 + rand() * 11);
        }
        const len = rand() * 36;
        if (!lit) paintShape(g, `M${u} ${z} l${-len * 0.6} ${len} 8 -9 Z`, "#8590b53b");
      }
    }
    for (const [x, y, w] of [
      [46, 98, 15],
      [124, 50, 74],
      [150, 71, 55],
      [260, 93, 65],
      [398, 106, 20],
      [480, 70, 39]
    ]) {
      paintShape(
        g,
        `M${x} ${y} l${w * 0.39} ${w * 0.63} ${-w * 0.3} ${w * 0.33} ${w * 0.11} ${-w * 0.28} ${-w * 0.42} ${w * 0.41} ${w * 0.13} ${-w * 0.67} Z`,
        "#95747a"
      );
      paintShape(g, `M${x} ${y} l${w * 0.19} ${w * 0.35} ${-w * 0.08} ${-w * 0.04} ${-w * 0.21} ${w * 0.29} Z`, "#ffcd99");
      for (let j = 0; j < 28; j++) {
        const u = rand() * w * 0.8,
          v = rand() * w * 0.63;
        paintShape(g, `M${x + u * 0.62 - v * 0.51} ${y + u + v} l${-w * 0.29} ${w * 0.42} 5 -16 Z`, j % 3 ? "#202d4b66" : "#cb928242");
      }
    }
    paintWash(g, 260, 211, 360, 92, "#697eb2b0");
  });
  const front = screentoneLayer((g) => {
    for (let j = 0; j < 3; j++) {
      const color = ["#303753", "#192840", "#111c2d"][j];
      for (let x = 0; x < 482; x += 2) {
        const y = 201 + j * 43 + (j % 2 ? -1 : 1) * (x - 240) * 0.22 + 17 * impastoNoise(x / 99, j, 7);
        g.fillStyle = color;
        g.fillRect(x, y, 2, 200);
        pine(g, x, y + 2, (5 + j * 4) * (1 + rand()), color);
      }
    }
    for (const [x, h] of [
      [7, 155],
      [35, 93],
      [65, 62],
      [452, 125],
      [420, 75],
      [476, 97]
    ])
      pine(g, x, 307, h, "#0c1727");
  });
  const fog = (rough) =>
    impastoBake(0, 0, 480, 300, (x, y, o) => {
      const center = 144 + 13 * Math.sin(x / 55) + 12 * Math.cos(x / 31),
        v = (y - center) / 42;
      const env = clamp(1 - v * v * 0.48) * ease(y, 75, 108) * ease(y, 217, 188);
      const body = impastoNoise(x / 34, y / 10, 22),
        n = impastoNoise(x / 7, y / 3 + Math.sin(x / 21), 45),
        grain = impastoNoise(x / 1.4, y / 0.93, 3);
      const tooth = 0.42 * body + 0.26 * n + 0.27 * grain + 0.05 * Math.sin(y * 3 + x * 0.36);
      o[0] = 247;
      o[1] = 225;
      o[2] = 207;
      o[3] = rough ? 255 * clamp((tooth + 0.31 * env - 0.66) * 7) * Math.sqrt(env) : 165 * env;
    });
  const mist = (rough) =>
    screentoneLayer((g) => {
      g.drawImage(under, 0, 0, 480, 300);
      g.drawImage(fog(rough), 0, 0, 480, 300);
    });
  return { under, front, flat: mist(false), veil: mist(true) };
}
P.scumbling = [
  4.1,
  (t, on) => {
    const { under, front, flat, veil } = (scumblingCache ??= scumblingScene());
    const layer = on ? veil : flat;
    c.drawImage(t >= 3.6 ? layer : under, 0, 0, 480, 300);
    for (let i = 0; i < 2 && t < 3.6; i++) {
      const progress = clamp((t - 0.3 - i * 1.65) / 1.65);
      const f = progress === 1 ? 1 : progress + 0.021 * Math.sin(progress * Math.PI * 14);
      paintPass(layer, f, i ? 495 : -15, i ? -15 : 495, 106 + i * 81, 84, "#f7e1cf", 4);
    }
    c.drawImage(front, 0, 0, 480, 300);
    return t < 0.3 ? "남색 능선" : t < 3.6 ? "안개를 얹는 중" : on ? "틈으로 비치는 바위" : "고르게 덮인 안개";
  }
];

let glazingCache;
function glazingScene() {
  const gold = ["#754222", "#ffe8a0", "#b77837", "#562f23"];
  const base = screentoneLayer((g) => {
    g.fillStyle = paintRamp(g.createLinearGradient(0, 0, 480, 205), "#526358", "#283631", "#132125");
    g.fillRect(0, 0, 480, 300);
    for (let x = 4; x < 480; x += 24) {
      g.fillStyle = "#111f2440";
      g.fillRect(x, 0, 2, 300);
      g.fillStyle = "#f5eaad11";
      g.fillRect(x + 2, 0, 2, 300);
    }
    g.fillStyle = "#09141550";
    g.fillRect(81, 50, 354, 235);
    g.fillStyle = paintRamp(g.createLinearGradient(0, 21, 0, 31), ...gold);
    g.fillRect(28, 21, 424, 10);
    for (const x of [25, 455]) {
      g.fillStyle = paintRamp(g.createRadialGradient(x - 4, 22, 0, x, 26, 13), ...gold.slice(1));
      g.beginPath();
      g.arc(x, 26, 11, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 7; i++) {
      const x = 94 + i * 48;
      g.strokeStyle = paintRamp(g.createLinearGradient(x - 8, 0, x + 8, 0), ...gold);
      g.lineWidth = 4;
      g.beginPath();
      g.ellipse(x, 32, 7, 15, 0, 0, Math.PI * 2);
      g.stroke();
    }
  });
  const gris = impastoBake(0, 0, 480, 300, (x, y, o) => {
    const v = (y - 42) / 230,
      u = (x - 238 + 15 * Math.sin(v * 4.6) * v + 13 * v) / (48 + 10 * v),
      a = u * 2 * Math.PI;
    const phase = a + 0.43 * Math.sin(a * 0.4 + v * 4) + 0.44 * Math.cos(a * 0.24 - v * 3);
    const hem = 264 + 9 * Math.sin(phase) + 4 * Math.sin(phase * 0.5);
    const top = 41 + 6 * (1 - Math.cos(a));
    if (Math.abs(u) > 3.49 || y < top || y > hem) {
      o[3] = 0;
      return;
    }
    const p = phase + 0.56 * Math.sin(phase - 0.32) + 0.42 * Math.cos(v * 3.4 + a * 0.5);
    const fold = 0.52 + 0.29 * Math.cos(p) + 0.13 * Math.cos(p * 2 + 0.8) + 0.08 * Math.sin(p * 3);
    const shine = 0.18 * Math.exp(-(Math.sin(p / 2 + 0.39) ** 2) * 21);
    const accent = 0.08 * Math.sin(phase * 3 + v * 4) * Math.exp(-v * 6) + 0.026 * impastoNoise(x * 0.87, y * 0.08, 29);
    let value = clamp((fold + shine + accent) * (1 - 0.07 * u) * (0.82 + 0.18 * Math.sin(v * 3.8)) + 0.04);
    if (hem - y < 3 || Math.abs(hem - y - 9) < 1.3 || y - top < 2) value *= 0.66;
    o[0] = o[1] = o[2] = value * 247;
  });
  const coat = (transparent, k) =>
    screentoneLayer((g) => {
      g.drawImage(gris, 0, 0, 480, 300);
      const img = g.getImageData(0, 0, 960, 600),
        d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const v = d[i] / 255;
        if (transparent) {
          d[i] = 255 * v ** 0.82;
          d[i + 1] *= 0.48 ** k;
          d[i + 2] *= 0.6 ** k;
        } else {
          const value = k === 1 ? 0.5 : k === 2 ? Math.max(0.45, v) : v;
          const highlight = clamp((value - 0.49) * 1.85),
            dark = clamp((0.52 - value) * 2.1);
          d[i] = 183 + 62 * highlight - 112 * dark;
          d[i + 1] = 68 + 136 * highlight - 14 * dark;
          d[i + 2] = 78 + 114 * highlight - 23 * dark;
        }
      }
      g.putImageData(img, 0, 0);
    });
  return { base, gris, glaze: [1, 2, 3].map((k) => coat(true, k)), opaque: [1, 2, 3].map((k) => coat(false, k)) };
}
P.glazing = [
  4.2,
  (t, on) => {
    const { base, gris, glaze, opaque } = (glazingCache ??= glazingScene()),
      layers = on ? glaze : opaque;
    c.drawImage(base, 0, 0, 480, 300);
    const i = Math.min(2, Math.floor(Math.max(0, t - 0.36) / 1.22)),
      f = ease(t, 0.36 + 1.22 * i, 1.44 + 1.22 * i);
    c.drawImage(i ? layers[i - 1] : gris, 0, 0, 480, 300);
    c.save();
    c.beginPath();
    const front = i % 2 ? mix(294, 22, f) : mix(22, 294, f);
    c.moveTo(0, i % 2 ? 300 : 0);
    for (let x = 0; x <= 480; x += 4) c.lineTo(x, front + 4 * Math.sin(x * 0.07) + 2 * Math.sin(x * 0.31));
    c.lineTo(480, i % 2 ? 300 : 0);
    c.clip();
    c.drawImage(layers[i], 0, 0, 480, 300);
    c.restore();
    return t < 0.36
      ? "흑백 밑칠"
      : f < 1
        ? (on ? `${i + 1}겹째 투명색` : ["바탕색", "밝은 주름", "어두운 골"][i]) + " 칠하는 중"
        : i < 2
          ? "마르는 중"
          : on
            ? "밑칠이 비치는 진홍"
            : "흰색과 검정을 섞은 빨강";
  }
];

let drybrushCache;
function drybrushScene() {
  const base = screentoneLayer((g) => {
    g.fillStyle = paintRamp(g.createLinearGradient(0, 0, 340, 300), "#48544b", "#1a2324");
    g.fillRect(0, 0, 480, 300);
    for (let i = 0; i < 3; i++) {
      const y = 39 + 76 * i;
      g.shadowColor = "#080d10b0";
      g.shadowBlur = 28;
      g.shadowOffsetX = 12;
      g.shadowOffsetY = 18;
      g.fillStyle = "#301f1b";
      g.fillRect(22, y + 2, 436, 73);
    }
  });
  const heights = new Uint8Array(960 * 600);
  const bare = impastoBake(0, 0, 480, 300, (x, y, o) => {
    const j = Math.floor((y - 39) / 76),
      v = y - 39 - j * 76,
      edge = Math.min(v, 72 - v, x - 21, 459 - x);
    const chip = impastoNoise(x * 0.19, y * 0.45, 24) * 2 + impastoNoise(x * 0.056, y * 0.13, 18) * 2.6;
    if (j < 0 || j > 2 || edge < chip - 1) {
      o[3] = 0;
      return;
    }
    const dx = x - [167, 316, 224][j],
      dy = v - [41, 26, 49][j];
    const radial = Math.sqrt((dx * 0.5) ** 2 + dy ** 2),
      knot = Math.exp(-radial * 0.053);
    const grain = v + 4 * Math.sin(x * 0.019 + j) + 9 * impastoNoise(x / 110, v / 23, 14 + j) - dy * knot * 1.6;
    const f = impastoNoise(x / 60, grain * 0.63, j + 4),
      fiber = impastoNoise(x / 19, grain * 1.3, 20),
      fine = impastoNoise(x * 0.42, y * 1.8, 10);
    const ridge = Math.sin(grain * 0.74 + 2 * f + 3 * knot * Math.cos(radial * 1.17));
    let height = 0.46 * f + 0.22 * fiber + 0.12 * fine + 0.2 * ridge;
    if (radial < 11) height = 0.27 + 0.2 * Math.sin(radial * 1.63 + fiber) + 0.32 * fiber;
    if (edge < chip + 2.6) height = v < 6 || x < 30 ? 0.76 + 0.21 * fiber : 0.18 + 0.19 * f;
    const nail = Math.hypot(Math.min(x - 48, 432 - x), v - 36);
    let value = 0.55 + 0.7 * height,
      metal = 0;
    if (nail < 12) {
      const nx = (x < 240 ? x - 48 : x - 432) / 9,
        ny = (v - 36) / 9;
      metal = nail < 9 ? 1 : 0;
      height = metal ? clamp(0.82 - 0.31 * nx - 0.36 * ny + 0.1 * fine) : 0.03;
      value = metal ? 0.33 + height * 0.85 : 0.32;
    }
    o[0] = (metal ? 95 : 114) * value;
    o[1] = (metal ? 85 : 66) * value;
    o[2] = (metal ? 77 : 39) * value;
    heights[Math.floor(2 * y) * 960 + Math.floor(2 * x)] = 255 * clamp(height);
  });
  const g = bare.getContext("2d"),
    img = g.getImageData(0, 0, 960, 600),
    d = img.data;
  const coat = (dry) =>
    screentoneLayer((ctx) => {
      const tint = ctx.createImageData(960, 600),
        p = tint.data;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const streak = impastoNoise((i % 3840) / 140, Math.floor(i / 3840) * 0.75, 2);
        const amount = dry ? clamp((heights[i / 4] / 255 + 0.2 * streak - 0.61) * 6) : 0.88 + 0.08 * streak;
        p[i] = mix(d[i], 225 + 16 * streak, amount);
        p[i + 1] = mix(d[i + 1], 185 + 22 * streak, amount);
        p[i + 2] = mix(d[i + 2], 128 + 20 * streak, amount);
        p[i + 3] = 255;
      }
      ctx.putImageData(tint, 0, 0);
    });
  const wet = coat(false),
    dry = coat(true);
  base.getContext("2d").drawImage(bare, 0, 0, 480, 300);
  return { base, wet, dry };
}
P.drybrush = [
  4.1,
  (t, on) => {
    const { base, wet, dry } = (drybrushCache ??= drybrushScene());
    c.drawImage(base, 0, 0, 480, 300);
    for (let i = 0; i < 3; i++)
      paintPass(on ? dry : wet, ease(t, 0.3 + i * 1.13, 1.43 + i * 1.13), i % 2 ? 481 : -1, i % 2 ? -1 : 481, 75 + i * 76, 76, "#edcc97");
    return t < 0.3
      ? "어두운 밑색"
      : t < 3.69
        ? on
          ? "마른 붓으로 쓸기"
          : "물감이 가득한 붓"
        : on
          ? "결과 못 머리만 밝음"
          : "홈까지 메워짐";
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
let screentoneCache;
function screentoneBuild() {
  const rand = screentoneRng(8),
    ball = new Path2D();
  ball.arc(203, 146, 99, 0, Math.PI * 2);
  const shadow = new Path2D("M146 240 Q153 222 285 217 Q448 215 436 230 Q422 247 220 250 Q149 249 146 240Z");
  const lines = screentoneLayer((g) => {
    g.strokeStyle = "#171615";
    g.lineWidth = 3;
    g.strokeRect(10, 10, 460, 280);
    for (const d of [
      "M10 180 H470 M10 193 H470",
      "M10 279 L130 193 M367 193 L470 252",
      "M10 220 L470 209 M10 263 L470 241",
      "M18 10 V180 M460 10 V180"
    ])
      paintShape(g, d, "#191817", 1.6);
    paintShape(g, "M10 187 H470 V194 H10Z", "#161515");
    g.fillStyle = "#181716";
    g.fill(shadow);
    g.save();
    g.clip(ball);
    g.clearRect(99, 40, 210, 210);
    for (const d of [
      "M104 133 C153 159 247 153 281 82",
      "M110 184 Q172 172 214 137 Q256 180 255 240",
      "M214 137 Q190 83 132 73",
      "M113 114 Q192 116 234 53",
      "M138 221 Q195 198 246 184 Q277 169 301 129"
    ])
      paintShape(g, d, "#141414", 4.3);
    paintShape(g, "M120 199 Q194 270 282 203 Q223 284 120 199Z", "#131313");
    paintShape(g, "M130 126 Q136 93 167 81 L160 95 Q144 101 130 126Z", "#fff");
    g.restore();
    g.lineWidth = 4.5;
    g.stroke(ball);
    for (const [x, y, r] of [
      [330, 72, 17],
      [361, 48, 7],
      [74, 128, 9]
    ])
      paintShape(
        g,
        `M${x} ${y - r} l${r * 0.16} ${r * 0.8} ${r * 0.7} ${r * 0.2} ${-r * 0.7} ${r * 0.16} ${-r * 0.16} ${r * 0.84} ${-r * 0.18} ${-r * 0.84} ${-r * 0.65} ${-r * 0.16} ${r * 0.65} ${-r * 0.2}Z`,
        "#191919"
      );
  });
  const build = (tone) =>
    screentoneLayer((g) => {
      g.beginPath();
      g.rect(10, 10, 460, 280);
      g.clip();
      g.fillStyle = tone ? "#fff" : paintRamp(g.createLinearGradient(0, 10, 0, 180), "#bcbcbc", "#ededed");
      g.fillRect(10, 10, 460, 180);
      if (tone) {
        for (let x = -180; x < 481; x += 10) paintShape(g, `M${x} 10 l170 170 M${x + 170} 10 l-170 170`, "#141414", 0.94);
      }
      g.fillStyle = tone ? "#fff" : paintRamp(g.createLinearGradient(0, 190, 0, 290), "#ccc", "#eee");
      g.fillRect(10, 190, 460, 100);
      if (tone) {
        g.fillStyle = "#111";
        for (let i = 0; i < 5700; i++) g.fillRect(rand() * 480, 190 + rand() * 100, rand() * 1.5 + 0.6, rand() + 0.5);
      }
      g.fillStyle = tone ? "#fff" : "#ffffffb8";
      g.fill(new Path2D("M48 10 H138 L74 180 H10 V112Z M152 10 H178 L114 180 H88Z"));
      g.clip(ball);
      g.fillStyle = tone ? "#fff" : paintRamp(g.createRadialGradient(161, 98, 12, 177, 116, 135), "#fff", "#dedede", "#969696", "#333");
      g.fillRect(100, 40, 210, 210);
      if (tone) {
        g.fillStyle = "#121212";
        g.beginPath();
        for (let i = 0; i < 44; i++)
          for (let j = 0; j < 22; j++) {
            const x = 99 + j * 10 + (i % 2) * 5,
              y = 43 + i * 5,
              d = clamp((Math.hypot(x - 159, y - 95) - 20) / 139),
              r = 3.88 * d;
            if (r < 0.3) continue;
            g.moveTo(x + r, y);
            g.arc(x, y, r, 0, Math.PI * 2);
          }
        g.fill();
      }
    });
  return { lines, gray: build(false), tone: build(true) };
}
P.screentone = [
  4,
  (t, on) => {
    const { lines, gray, tone } = (screentoneCache ??= screentoneBuild());
    box(0, 0, 480, 300, "#fff");
    const f = ease(t, 0.35, 3.2),
      x = mix(-88, 483, f);
    c.save();
    c.beginPath();
    c.moveTo(-90, 0);
    c.lineTo(x + 86, 0);
    c.lineTo(x, 300);
    c.lineTo(-90, 300);
    c.clip();
    c.drawImage(on ? tone : gray, 0, 0, 480, 300);
    c.restore();
    c.drawImage(lines, 0, 0, 480, 300);
    if (f > 0 && f < 1) path([x + 83, 10, x + 3, 290], orange, 2.5);
    return f === 0 ? "선화" : f < 1 ? (on ? "톤 붙이는 중" : "회색 칠하는 중") : on ? "망점 · 그물 · 모래" : "회색 그라디언트";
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
