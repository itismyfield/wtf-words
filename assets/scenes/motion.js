import {
  c,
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
import { landscape, ledge, bot, drone } from "./game.js";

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
P.hitstop = [2.69, (t, on, p) => impact(t, on, "hold", p)];
P.flash = [2.4, (t, on, p) => impact(t, on, "flash", p)];
P.trauma = [
  3.43,
  (t, on, p) => {
    const times = [0.7, 1.58, 2.46, 3.36];
    const power = times.reduce(
      (a, x, i) => (t < x ? a : Math.max(0, a + p.power[i] - 0.28 * (Math.min(t, times[i + 1] || 5) - x))),
      0
    );
    const index = times.filter((x) => x < t).length - 1,
      age = t - times[index];
    const magnitude = index < 0 ? 0 : on ? power ** 2 : Math.max(0, 0.16 - age * 0.23);
    local(
      240 + 47 * magnitude * Math.sin(53 * t),
      150 + 43 * magnitude * Math.sin(71 * t),
      () => {
        c.translate(-240, -150);
        landscape();
        ledge(-25, 223, 542);
        bot(139, 223);
        drone(317, 138);
        if (age < 0.54) burst(317, 140, index === 3 ? 110 : 72, age / 0.54);
      },
      0.09 * magnitude * Math.cos(71 * t)
    );
    box(0, 240, 480, 60, ink);
    text("진폭", 56, 270, 21, paper);
    meter(99, 262, 261, magnitude / 0.5, orange, 16, grey);
    text(magnitude.toFixed(2), 408, 271, 22, paper);
    for (const [i, x] of times.entries())
      pill(i < 3 ? "약" : "강", 69 + 114 * i, 44, t >= x ? ink : paper, t >= x ? orange : panel);
    return index < 0 ? "대기" : index === 3 ? "강한 충격" : "약한 충격";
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
    grid();
    const u = clamp((t - 0.48) / 1.65),
      v = clamp((t - 2.34) / 1.87);
    const y = 110 + 128 * u * u - 91 * 4 * v * (1 - v);
    const stretch =
      1 +
      on *
        (0.35 * u ** 3 * (1 - ease(t, 2.03, 2.14)) -
          0.44 * (ease(t, 2.1, 2.21) - ease(t, 2.24, 2.49)) +
          0.18 * Math.sin(tau * v) * Math.exp(-v));
    const h = 46 * stretch,
      w = 46 / stretch;
    box(0, 239, 480, 61, ink);
    oval(240, 239, 33 + u * 41 - v * 19, 9, "#12171488");
    oval(240, y - h, w, h, orange);
    oval(240 - w * 0.28, y - h * 1.48, w * 0.28, h * 0.21, light);
    for (const d of [-1, 1]) oval(240 + w * (0.22 + d * 0.19), y - h * 1.04, 4, h * 0.15, ink);
    if (t >= 2.13 && t < 2.45) for (const d of [-1, 1]) path([240 + d * (w + 5), 232, 240 + d * (w + 29), 215], light, 3);
    text("가로 " + Math.round(2 * w) + "   ×   세로 " + Math.round(2 * h), 240, 270, 22, paper);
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
