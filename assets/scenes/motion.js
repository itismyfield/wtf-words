import {
  c,
  bind,
  ink,
  paper,
  orange,
  light,
  muted,
  panel,
  grey,
  tau,
  clamp,
  ease,
  box,
  oval,
  path,
  text,
  shade,
  local,
  ring,
  pill,
  meter,
  arrow,
  star,
  grid,
  burst
} from "../illustrations.js";

export const P = {};
import { landscape, ledge, bot } from "./game.js";

function impact(t, on, kind, p) {
  const f = Math.floor((t - 2.24) * 9 + 0.0001);
  const hold = kind === "hold" ? p.hitstop : kind === "sync" && on ? 3 : 0;
  const motion = f < 0 ? f : Math.max(0, f - hold);
  const freeze = hold > 0 && f >= 0 && f < hold;
  const invert = kind === "flash" && on && f >= 0 && f < p.flash;
  const wind = kind === "wind" && on ? ease(t, 0.84, 1.93) * (1 - ease(t, 1.93, 2.24)) : 0;
  const fx = kind === "sync" && !on ? -3 : 0,
    sfx = kind === "sync" && !on ? 4 : 0;
  const advance = ease(motion, -3, 0),
    follow = ease(motion, 0, 10);
  const x = 127 + 69 * advance - 49 * wind + 51 * follow;
  const target = 267 + 156 * ease(motion, 0, 12);
  if (invert) box(0, 0, 480, 300, paper);
  else landscape();
  ledge(0, 200, 480);
  if (kind === "wind" && wind > 0.1) {
    arrow(167, 68, 167 - 81 * wind, 68, orange, 5);
    oval(127, 189, 30, 3, muted);
  }
  if (!invert) bot(x, 200, advance - wind, advance * 0.22 - wind * 0.31, 1.68);
  else {
    oval(x + 15, 122, 37, 27, ink);
    box(x - 13, 140, 45, 60, ink, 8);
  }
  path([x + 12, 153, x + 26, 151, x + 43, 148], ink, 21);
  oval(x + 43, 148, 15, 15, invert ? ink : orange);
  oval(target, 148, 28, 28, ink);
  ring(target, 148, 18, invert ? paper : orange, 4);
  if (f >= fx && f < fx + 5) {
    const a = (f - fx) / 5;
    if (invert) star(239, 148, 107, ink, 10);
    burst(239, 148, 102, a, invert ? paper : light);
    star(239, 148, 35 * (1 - a), invert ? orange : paper, 7);
  }
  box(0, 205, 480, 95, ink);
  if (kind === "sync") {
    const labels = ["판정", "효과", "소리"];
    for (const [i, at] of [0, fx, sfx].entries()) {
      const y = 223 + i * 29;
      text(labels[i], 58, y, 19, paper);
      box(112, y - 2, 329, 4, panel);
      box(251 + at * 21, y - 11, 16, 22, f >= at ? orange : muted, 3);
    }
    box(258 + Math.min(8, Math.max(-7, f)) * 21, 209, 3, 82, paper);
    return f < sfx ? "타이밍 비교" : "효과음";
  }
  if (kind === "wind") {
    text(on ? "뒤로 당기기   →   전진" : "제자리   →   전진", 240, 252, 24, paper);
    return wind > 0.25 ? "준비 동작" : f >= 0 ? "접촉" : "준비";
  }
  for (let i = -4; i <= 8; i++) {
    const lit = i >= 0 && i < (kind === "flash" ? p.flash || 0 : hold);
    const a = 29 + (i + 4) * 33;
    box(a, 223, 27, 33, lit ? orange : grey, 4);
    if (f === i) path([a, 215, a + 13, 223, a + 26, 215], paper);
    text(i < 0 ? i : Math.max(0, i - hold), a + 14, 240, 16, lit ? ink : paper);
  }
  text(kind === "flash" ? (on ? "반전 3 F" : "일반 프레임") : "정지 " + hold + " F", 240, 277, 20, paper);
  return freeze ? "정지" : invert ? "반전" : f === 0 ? "접촉" : "느린 재생";
}
P.impact = [2.31, (t, on, p) => impact(t, on, "sync", p)];
P.anticipate = [1.88, (t, on, p) => impact(t, on, "wind", p)];
P.flash = [2.4, (t, on, p) => impact(t, on, "flash", p)];
const gdirInk = "#0d0c22",
  gdirRim = "#a5f9ff",
  gdirFire = "#ff691e",
  gdirGold = "#ffcf5f";
const gdirPaths = new Map();
function gdirShape(d, color, width = 0) {
  if (!gdirPaths.has(d)) gdirPaths.set(d, new Path2D(d));
  const shape = gdirPaths.get(d);
  c.fillStyle = color;
  c.fill(shape);
  if (width) {
    c.strokeStyle = gdirInk;
    c.lineWidth = width;
    c.lineJoin = "round";
    c.stroke(shape);
  }
}
let gdirBackdrop;
function gdirStage() {
  if (!gdirBackdrop) {
    const target = c;
    gdirBackdrop = document.createElement("canvas");
    gdirBackdrop.width = 1360;
    gdirBackdrop.height = 960;
    bind(gdirBackdrop.getContext("2d"));
    try {
      c.scale(2, 2);
      c.translate(100, 100);
      gdirPaintStage();
    } finally {
      bind(target);
    }
  }
  c.drawImage(gdirBackdrop, -100, -100, 680, 480);
}
function gdirPaintStage() {
  box(-100, -100, 680, 440, shade(-15, 216, "#101333", "#67549a"));
  const glow = c.createRadialGradient(321, 79, 34, 321, 79, 160);
  glow.addColorStop(0, "#92eaff77");
  glow.addColorStop(1, "#75badf00");
  box(156, -90, 330, 330, glow);
  oval(321, 79, 50, 50, shade(30, 130, "#baffff", "#74a4e3"));
  for (let i = 0; i < 42; i++) oval((i * 137) % 511, (i * i * 31) % 121, 0.8, 0.8, "#e1faffaa");
  for (let i = -3; i < 18; i++) {
    const x = i * 34,
      y = 101 + 33 * Math.sin(i * 3.8);
    box(x, y, 33, 150, "#37386c");
    box(x + 13, y - 9, 14, 10, "#37386c");
    for (let j = 0; j < 6; j++) box(x + 4, y + 6 + j * 10, j % 3 ? 6 : 21, 3, "#807ec0");
  }
  for (let i = -2; i < 11; i++) {
    const x = i * 57,
      y = 142 + 24 * Math.sin(i * 2.5);
    box(x, y, 56, 100, "#201f48");
    box(x + 7, y - 38, 2, 40, "#201f48");
    oval(x + 8, y - 38, 1.8, 1.8, "#fe8563");
    for (let j = 0; j < 4; j++) box(x + 12 + j * 9, y + 6, 5, 18, j === 2 ? "#e18a96" : "#454581");
  }
  for (const y of [183, 205]) {
    box(-100, y, 680, 6, gdirInk);
    box(-100, y, 680, 1, "#99b3ea");
  }
  for (let x = -72; x < 580; x += 93) box(x, 179, 6, 49, gdirInk);
  box(-100, 224, 680, 200, shade(224, 282, "#464575", gdirInk));
  box(-100, 224, 680, 2, "#878ac4");
  for (let i = -6; i <= 6; i++) path([240 + i * 62, 224, 240 + i * 204, 310], "#141436", 2);
  for (const y of [236, 262]) box(-100, y, 680, 2, "#13142e");
  for (let i = 0; i < 22; i++) {
    const x = (i * 133) % 480,
      y = 127 + ((i * 31) % 116);
    path([x, y, x + 8, y - 4, x + 3, y], i % 3 ? gdirFire : gdirGold);
  }
}
function gdirOrb(x, y, scale, stretch = 1, angle = 0) {
  local(
    x,
    y,
    () => {
      c.scale(1 / stretch, stretch);
      oval(0, 0, 52, 52, gdirInk);
      oval(0, 0, 48, 48, "#ad3040");
      oval(-4, -6, 43, 41, gdirFire);
      gdirShape("M-46 1Q-44-41-6-47Q24-50 40-24Q14-38-8-23Q-37-20-46 1", gdirGold);
      gdirShape("M-42 21Q-13 56 28 31L19 42Q-18 60-42 21", "#ff9952");
      gdirShape("M-38-13Q-34-26-18-25L20-22Q37-20 33-2Q29 19 10 16L-22 13Q-42 11-38-13", gdirInk);
      for (const u of [-24, 4]) {
        path([u, -11, u + 11, -4, u, 2], "#ffffc9", 5);
      }
      gdirShape("M-31-30Q-21-43-5-41L-11-36Z", "#fffde4");
      gdirShape("M33-16Q46-1 32 21L42 19Q54-5 33-16", "#ffd469");
    },
    angle,
    scale
  );
}
function gdirRunner(x, y, punch, scale) {
  local(
    x,
    y,
    () => {
      oval(-6, 0, 87, 8, "#0c0926ab");
      gdirShape("M-21-65L13-59L-37-22L-49-2L-86-2L-80-21L-61-25Z", "#353057", 5);
      gdirShape("M-19-63L-58-20L-80-17L-77-22L-62-26Z", gdirRim);
      gdirShape("M-18-64L27-65L49-53L40-19L60-9L62 0H15L17-34L-14-29Z", "#252340", 5);
      gdirShape("M12-59L42-53L34-29L31-46L-3-39Z", "#5c6199");
      gdirShape("M16-20L39-23L56-10L27-12L17-5Z", "#8b95bc");
      path([15, -3, 61, -3], gdirFire, 4);
      local(
        -8,
        -57,
        () => {
          gdirShape("M-8-51Q-46-38-78-62L-122-59L-97-49L-113-43Q-82-48-63-35Q-31-16 1-36Z", "#d63531", 4);
          gdirShape("M-8-51Q-39-37-77-62L-119-59L-82-54Q-38-26-8-51", "#ff9535");
          gdirShape("M-39-7L-13-54L25-51L39-29L7 6Z", "#39467d", 5);
          gdirShape("M-33-10L-11-51L6-46L-11-17L-4-8Z", "#81cddd");
          gdirShape("M-15-43L-48-31L-74-11L-58 6L-36-12L-10-17Z", "#23223f", 4);
          gdirShape("M-73-10L-56-23L-43-6L-55 9L-71 7Z", "#ee5732", 4);
          gdirShape("M-20-56L-35-97L-25-105L-2-82L8-114L20-117L23-82Q48-76 44-55L29-37L-3-36Z", "#e6f6ef", 5);
          gdirShape("M-30-96L-16-66L4-75L-10-55L13-41L-9-42L-22-58Z", "#7183a8");
          gdirShape("M-28-99L-15-76L-23-80ZM14-107L17-81L10-86Z", gdirFire);
          gdirShape("M-1-63L42-74L46-59L32-46L6-47Z", gdirInk, 2);
          gdirShape("M10-61L35-63L19-54Z", gdirRim);
          gdirShape("M-20-57L5-44L36-47L28-33L-6-31L-25-42Z", gdirFire, 4);
          path([-20, -54, 5, -43, 32, -46], gdirGold, 3);
          local(
            6,
            -29,
            () => {
              gdirShape("M-5-14L51-11L57 11L-1 16L-13 5Z", "#454d85", 5);
              gdirShape("M-6-12L43-10L37-4L-11-2Z", gdirRim);
              gdirShape("M34-17L64-24L79-16L83 4L72 18L35 16Z", "#ad3040", 5);
              gdirShape("M35-15L64-22L77-15L77 3L61 7L43 3Z", gdirFire);
              gdirShape("M36-14L63-22L76-15L61-15L50-9Z", "#ffde81");
              path([41, -16, 45, 13], gdirInk, 5);
              path([66, -10, 76, -9], "#c0402d", 3);
            },
            -1.15 * (1 - punch)
          );
        },
        0.39 * punch - 0.22
      );
    },
    0,
    scale
  );
}
function gdirSparks(x, y, age, size) {
  if (age < 0 || age >= 1) return;
  local(
    x,
    y,
    () => {
      for (let i = 0; i < 19; i++) {
        const r = 38 + ((i * 41) % 73),
          start = r * age;
        local(
          0,
          0,
          () => {
            path([start, -6 * (1 - age), r, 0, start, 7 * (1 - age)], i % 2 ? gdirFire : gdirGold);
            path([start, -2, start + (r - start) * 0.86, 0, start, 2], "#fff4ba");
          },
          i * 2.4
        );
      }
      star(0, 0, 49 * (1 - age), "#fffee0", 7);
    },
    0,
    size
  );
}
function gdirStrike(advance, retreat, flight, sparks, size) {
  const x = 109 + 67 * advance + 27 * retreat;
  gdirStage();
  oval(317 + 99 * flight, 246, 45 - 11 * flight, 6, "#0e092688");
  gdirOrb(317 + 99 * flight, 156 - 70 * flight, 0.84, 1, flight * 2);
  gdirRunner(x, 246, advance - retreat * 0.74, 1.12);
  gdirSparks(276, 159, sparks, size);
}
P.hitstop = [
  2.69,
  (t, on, p) => {
    const f = Math.floor((t - 2.24) * 9 + 0.0001);
    const frame = f < 0 ? f : Math.max(0, f - p.hitstop);
    gdirStrike(ease(frame, -5, 0), ease(frame, 0, 9), ease(frame, 0, 7), frame / 4, 1.1);
    for (let i = -3; i <= 8; i++) {
      const paused = i >= 0 && i < p.hitstop,
        x = 52 + 32 * (i + 3);
      box(x, 266, 25, 23, paused ? gdirFire : "#403e64", 3);
      text(i < 0 ? i : Math.max(0, i - p.hitstop), x + 12, 278, 15, paused ? gdirInk : "#ffffff");
      if (f === i) path([x + 4, 256, x + 21, 256, x + 12, 264], gdirGold);
    }
    return f >= 0 && f < p.hitstop ? "정지 · " + (f + 1) + " / " + p.hitstop + " F" : f < 0 ? "접근" : "느린 재생";
  }
];
P.trauma = [
  3.43,
  (t, on, p) => {
    const hits = [0.7, 1.58, 2.46, 3.36];
    let power = 0,
      index = -1;
    for (const [i, at] of hits.entries()) {
      if (at > t) break;
      power = Math.max(0, power + p.power[i] - 0.15 * (Math.min(t, hits[i + 1] ?? 5) - at));
      index = i;
    }
    const age = index < 0 ? 5 : t - hits[index],
      strong = index === 3;
    const shake = on ? power ** 2 : Math.max(0, 0.14 - age * 0.24);
    const next = hits[index + 1] ?? 6;
    const jab = 1 - ease(age, 0.07, 0.51) + ease(t, next - 0.31, next);
    local(
      240 + shake * 67 * Math.sin(64 * age),
      150 + shake * 44 * Math.sin(54 * age),
      () => {
        c.translate(-240, -150);
        gdirStrike(
          jab,
          0,
          (strong ? 0.65 : 0.21) * Math.sin(Math.PI * clamp(age / 0.64)),
          age / 0.46,
          strong ? 1.2 : 0.52
        );
      },
      shake * 0.23 * Math.sin(67 * age)
    );
    for (const x of [20, 460])
      for (const y of [20, 248])
        path([x, y + (y === 20 ? 16 : -16), x, y, x + (x === 20 ? 16 : -16), y], "#e5f8ffb3", 2);
    box(0, 261, 480, 39, gdirInk);
    text("진폭", 58, 281, 17, "#c5d9fa");
    for (let i = 0; i < 30; i++) box(97 + i * 9, 275, 6, 12, i < Math.round(shake * 50) ? gdirFire : "#393659");
    text(shake.toFixed(2), 415, 281, 18, gdirGold);
    return index < 0 ? "대기" : strong ? "강한 충격" : "약한 충격";
  }
];
P.smear = [
  2.38,
  (t, on) => {
    grid();
    const n = t < 2 ? 0 : t < 2.63 ? 1 : 2;
    function swing(i) {
      const a = -2.55 + 1.97 * i;
      oval(0, 0, 24, 24, panel);
      if (i === 1 && on) {
        c.beginPath();
        c.arc(0, 0, 126, -2.55, a);
        c.arc(0, 0, 56, a, -2.55, true);
        c.closePath();
        c.fillStyle = shade(-123, -40, light, "#ff884330");
        c.fill();
        c.beginPath();
        c.arc(0, 0, 136, -2.55, a);
        c.strokeStyle = orange;
        c.lineWidth = 4;
        c.stroke();
      }
      local(
        0,
        0,
        () => {
          box(0, -7, 111, 14, paper, 6);
          oval(114, 0, 18, 18, orange);
          star(114, 0, 12, light);
        },
        a
      );
    }
    local(189, 156, () => swing(n));
    for (let i = 0; i < 3; i++) {
      box(353, 15 + i * 94, 102, 82, i === n ? grey : ink, 8);
      local(404, 55 + i * 94, () => swing(i), 0, 0.27);
      text(i + 1, 333, 56 + i * 94, 19, i === n ? orange : muted);
    }
    return n + 1 + " / 3 F";
  }
];
P.follow = [
  2.33,
  (t, on) => {
    const age = Math.max(0, t - 1.91),
      x = 128 + 176 * clamp((t - 0.31) / 1.6);
    landscape();
    ledge(0, 234, 480);
    const tail = on ? -101 * Math.cos(age * 8.1) * Math.exp(-1.36 * age) : -101;
    const h = 55 - 0.21 * Math.abs(tail);
    const mid = tail * 0.21 - (on ? 21 * Math.sin(age * 8) * Math.exp(-1.36 * age) : 16);
    bot(x, 234, age > 0 ? 0 : Math.sin(15 * t), 0, 1.82);
    local(x - 12, 177, () => {
      c.beginPath();
      c.moveTo(7, -13);
      c.quadraticCurveTo(mid, 34, tail, h);
      c.lineTo(tail - 22, h - 13);
      c.lineTo(tail - 7, h - 21);
      c.quadraticCurveTo(mid - 30, 19, -14, -12);
      c.fillStyle = orange;
      c.fill();
      oval(tail, h, 6, 6, light);
    });
    if (age > 0) {
      path([x, 80, x, 110], paper, 2);
      pill("몸 정지", x, 58);
    }
    return age === 0 ? "달리기" : on && age < 2 ? "망토 흔들림" : "정지";
  }
];
P.ease = [
  1.1,
  (t, on) => {
    grid();
    const f = clamp((t - 0.47) / 3.55),
      pos = (u) => (on ? ease(u, 0, 1) : u);
    box(31, 43, 418, 181, ink, 10);
    box(50, 56, 380, 168, shade(56, 222, "#e28c50", "#f5d69c"));
    path([50, 178, 160, 126, 257, 161, 333, 123, 430, 192, 430, 224, 50, 224], grey);
    const width = 379 - 347 * pos(f);
    box(50, 56, width, 168, panel);
    box(41 + width, 56, 9, 168, muted);
    box(25 + width, 122, 8, 39, paper, 4);
    for (let i = 0; i <= 10; i++) {
      const x = 429 - 347 * pos(i / 10);
      box(x - 3, 246, 6, 29, i / 10 <= f ? orange : grey, 3);
    }
    return "같은 시간 간격";
  }
];
P.squash = [
  2.23,
  (t, on) => {
    const u = clamp((t - 0.48) / 1.65),
      v = clamp((t - 2.34) / 1.87);
    const y = 117 + 129 * u * u - 91 * 4 * v * (1 - v);
    const stretch = on
      ? 1 +
        0.32 * u ** 3 * (1 - ease(t, 2.03, 2.14)) -
        0.42 * (ease(t, 2.1, 2.21) - ease(t, 2.24, 2.49)) +
        0.18 * Math.sin(tau * v) * Math.exp(-v)
      : 1;
    gdirStage();
    oval(240, 246, 42 + (y - 117) * 0.39, 8, "#090828ac");
    if (t >= 2.13 && t < 2.46)
      for (const d of [-1, 1]) {
        local(240, 246, () => {
          c.scale(d, 1);
          c.globalAlpha = 1 - ease(t, 2.26, 2.46);
          path([32, 0, 140, -5, 95, -10, 151, -52, 81, -25, 94, -55], gdirFire);
          path([46, -2, 119, -7, 88, -10, 126, -35], gdirGold);
          path([131, -24, 168, -40, 149, -27], gdirGold);
        });
      }
    gdirOrb(240, y - 56 * stretch, 56 / 52, stretch);
    text(Math.round(112 / stretch) + "  ×  " + Math.round(112 * stretch), 240, 279, 18, gdirGold);
    return u < 1 ? "낙하" : v === 0 ? "접촉" : "반동";
  }
];
P.ragdoll = [
  3.84,
  (t, on) => {
    grid();
    ledge(0, 235, 480);
    const f = ease(t, 1.46, 2.45),
      a = t - 1.46;
    const wobble = a > 0 ? Math.sin(4.7 * a) * Math.exp(-1.23 * a) : 0;
    const lean = on ? wobble * 0.92 : f * 1.55;
    const x = 219 + (on ? 61 * ease(t, 1.75, 2.62) : 76 * f),
      y = 159 + f * (on ? 8 : 55);
    for (const d of [-1, 1]) {
      const foot = 217 + d * 27 + (on ? 61 * ease(t, d < 0 ? 2.47 : 1.73, d < 0 ? 3 : 2.29) : d * 14 * f);
      const lift = on && d === 1 ? 25 * Math.sin(Math.PI * ease(t, 1.73, 2.29)) : 0;
      const kx = (x + foot) / 2 - 19 * f,
        ky = (y + 226) / 2 - lift;
      path([foot, 227 - lift, kx, ky, x, y], muted, 15);
      oval(kx, ky, 9, 9, paper);
      oval(foot, 228 - lift, 16, 7, ink);
    }
    local(
      x,
      y,
      () => {
        box(-18, -74, 36, 80, paper, 14);
        oval(0, -93, 20, 21, paper);
        box(-19, -97, 28, 9, ink, 4);
        for (const d of [-1, 1]) {
          const ax = d * 21 + (on ? wobble * 88 : 0);
          path([0, -62, ax, -43, ax + d * 12, -12], grey, 12);
          oval(ax, -43, 8, 8, orange);
        }
        oval(0, 0, 10, 10, orange);
      },
      lean
    );
    const time = Math.max(0, t - 1.47);
    oval(Math.min(183, 12 + 116 * t) - 103 * time, 103 + Math.min(109, 93 * time * time), 18, 18, orange);
    if (a > 0 && a < 0.44) burst(193, 103, 60, a / 0.44);
    return a < 0 ? "접근" : a < 1.4 ? "충격" : on ? "균형 회복" : "쓰러짐";
  }
];
export function duckAmount(t) {
  return ease(t, 1.2, 1.4) - ease(t, 3.2, 3.8);
}
P.duck = [
  2.23,
  (t, on) => {
    grid();
    const active = t >= 1.2 && t < 3.2;
    for (let i = 0; i < 2; i++) {
      const y = 105 + i * 119;
      const db = on ? -8 * duckAmount(t) : 0;
      text(i ? "배경 음악" : "안내음", 86, y - 61, 21, paper);
      text(i ? Math.round(db) + " dB" : active ? "재생 중" : "대기", 385, y - 61, 20, light);
      box(26, y - 36, 428, 72, ink, 10);
      for (let j = 0; j < 50; j++) {
        const k = (0.45 + 0.55 * Math.abs(Math.cos(3 * t + j * 0.43))) * Math.abs(Math.sin(j * 1.9 + t * 6));
        const h = 1 + 31 * k * (i ? 10 ** (db / 20) : Number(active));
        box(42 + j * 8, y - h, 5, h * 2, i ? paper : orange, 2);
      }
    }
    return active ? "동시 재생" : "음악";
  }
];
P.voices = [
  2.87,
  (t, on) => {
    grid();
    const request = t >= 1.2 && t < 3.2;
    const rows = [["바람", 30], ["발소리", 50], request && on ? ["안내음", 100] : ["물방울", 10]];
    for (const [i, [name, priority]] of rows.entries()) {
      const y = 51 + i * 62;
      box(30, y - 25, 420, 51, ink, 8);
      text(name, 105, y, 22, paper);
      meter(180, y - 6, 169, priority / 100, priority === 100 ? orange : muted, 12, panel);
      text(priority, 400, y, 22, light);
    }
    if (request) pill(on ? "물방울 중단  →  안내음 재생" : "빈자리 없음  →  안내음 누락", 240, 248, ink, orange);
    else pill("동시 재생  3 / 3", 240, 248);
    return request ? "우선순위 100" : "재생 중";
  }
];
