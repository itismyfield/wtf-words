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
  local,
  pill,
  meter,
  arrow,
  star,
  grid,
  gem,
  burst
} from "../illustrations.js";

export const P = {};
import {
  landscape,
  ledge,
  bot,
  chest,
  drone,
  gdInk,
  gdPaper,
  gdRed,
  gdSea,
  gdPlan,
  gdWall,
  gdRoute,
  gdPawn,
  gdNote
} from "./game.js";
function car(x, y, a, color) {
  local(
    x,
    y,
    () => {
      oval(3, 5, 36, 21, "#19181788");
      for (const dx of [-22, 12]) for (const dy of [-20, 12]) box(dx, dy, 14, 8, ink, 3);
      box(-33, -16, 66, 32, color, 10);
      box(-16, -14, 31, 28, ink, 6);
      box(-10, -12, 14, 24, color, 3);
      box(-32, -19, 6, 38, ink, 2);
      for (const dy of [-11, 6]) box(23, dy, 8, 5, light, 2);
    },
    a
  );
}
P.catchup = [
  4.18,
  (t, on) => {
    const time = Math.min(t, 4.64),
      lead = 91 + 66 * time;
    const gap = 30 + 34 * time - (on ? 43 * Math.max(0, time - 1.18) : 0);
    const tail = lead - gap;
    gdPlan();
    for (const y of [40, 225]) gdWall(34, y, 412, 13);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 15; j++) box(411 + 11 * i, 59 + 11 * j, 11, 11, (i + j) % 2 ? gdInk : gdPaper);
    for (const y of [97, 189]) {
      c.setLineDash([5, 6]);
      path([35, y, 408, y], "#43687e77", 1.5);
      c.setLineDash([]);
      for (let x = 47; x < 400; x += 40) path([x - 5, y - 6, x + 1, y, x - 5, y + 6], "#53778666", 2);
    }
    path([tail, 160, tail, 139, lead, 139, lead, 115], gdInk, 1.6);
    for (const x of [tail, lead]) oval(x, 139, 3.3, 3.3, gdInk);
    const labelX = (lead + tail) / 2;
    box(labelX - 36, 125, 72, 28, gdPaper, 4);
    gdNote(Math.round(gap) + " m", labelX, 140);
    for (const [x, y, red] of [
      [lead, 97, true],
      [tail, 189, false]
    ]) {
      const color = red ? gdRed : gdSea;
      if (x > 51) gdRoute(30, y, x - 16, color);
      if (x < 355) gdRoute(x + 28, y, Math.min(404, x + 80), color);
      if (!red && on && time > 1.18)
        for (const dy of [-12, 0, 12]) path([x - 68 + dy, y + dy, x - 30, y + dy], color, 2.7);
      gdPawn(x, y + 12, red);
    }
    gdNote(on && time > 1.18 ? "후발 가속" : "속도 유지", 240, 268, on && time > 1.18 ? gdSea : gdInk);
    return "선두와 거리";
  }
];
P.drift = [
  3.24,
  (t, on) => {
    const u = clamp((t - 0.2) / 4.25);
    const angle = -tau / 4 + u * 1.75;
    const x = 113 + 224 * Math.cos(angle),
      y = 301 + 208 * Math.sin(angle);
    grid();
    local(113, 301, () => {
      for (const [w, color] of [
        [144, muted],
        [131, "#323835"],
        [4, paper]
      ]) {
        c.beginPath();
        c.arc(0, 0, 216, -2.4, 0.5);
        if (w === 4) c.setLineDash([18, 18]);
        c.lineWidth = w;
        c.strokeStyle = color;
        c.stroke();
      }
    });
    const slip = 42 * ease(u, 0.14, 0.5) * (1 - ease(u, 0.61, 0.96));
    const spin = on ? 0 : ease(u, 0.39, 0.89) * tau * 1.25;
    const yaw = angle + tau / 4;
    local(
      x,
      y,
      () => {
        arrow(-52, 0, 71, 0, light);
        path([-56, -8, -102, -27, -133, -29], ink, 6);
        path([-60, 15, -108, 3, -135, 3], ink, 6);
      },
      yaw
    );
    car(x, y, yaw + (slip * tau) / 360 + spin, orange);
    pill("한계 " + (on ? 55 : 30) + "°", 96, 170);
    pill(!on && spin > 0 ? "스핀" : Math.round(slip) + "°", 96, 217, ink, orange, 27);
    return spin > 0 ? "제어 상실" : u > 0.61 ? "방향 회복" : "코너 진입";
  }
];
function tower(x, y, k) {
  local(
    x,
    y,
    () => {
      path([-21, 0, -12, -94, 12, -94, 21, 0], ink);
      box(-19, -98, 38, 8, ink);
      box(-13, -124, 26, 26, orange);
      path([-19, -124, 0, -146, 19, -124], ink);
      box(-6, -32, 12, 32, orange);
      star(0, -111, 26, light);
      oval(0, -111, 5, 5, paper);
    },
    0,
    k
  );
}
P.weenie = [
  3.76,
  (t, on) => {
    landscape();
    const f = ease(t, 0.6, 4.5),
      x = on ? 155 + 182 * f : 155 + 54 * Math.sin(t * 2.4);
    path([0, 181, 480, 165, 480, 315, 0, 315], "#596453");
    path([0, 211, 480, 178, 480, 190, 0, 252], "#8c8a74");
    for (let i = 0; i < 19; i++) {
      const a = (i * 71) % 480,
        b = 172 + ((i * 47) % 117);
      path([a, b, a - 6, b - 11, a + 4, b - 4, a + 9, b - 13, a + 6, b], panel);
    }
    if (on) tower(371, 184, 1.08);
    for (let i = 0; i < f * 15; i++) {
      const v = i / 15;
      oval(on ? 155 + 182 * v : 155 + 54 * Math.sin(v * 10), 253 - (on ? 65 : 9) * v, 5, 2, light);
    }
    bot(x, 253 - (on ? 65 : 9) * f, Math.sin(t * 15), 0, 1.1 - f * 0.44);
    return on ? "탑으로 이동" : "방향 탐색";
  }
];
P.forty = [
  3.09,
  (t, on, p) => {
    const sec = Math.min(p.sec, Math.max(0, (t - 0.33) * 38)),
      s = sec * 6;
    landscape(s);
    ledge(0, 212, 480);
    for (let i = 1; i <= 4; i++) {
      const x = 117 + i * 240 - s;
      if (!on && i !== 4) continue;
      if (i === 1 || i === 4) tower(x, 212, i === 1 ? 0.68 : 1);
      if (i === 2) {
        box(x - 38, 154, 76, 58, ink);
        box(x - 31, 166, 62, 30, light);
        for (let j = 0; j < 7; j++) box(x - 42 + j * 12, 142, 12, 24, j % 2 ? paper : orange, 3);
      }
      if (i === 3) chest(x, 212, 3);
    }
    bot(117, 212, Math.sin(t * 18));
    pill(Math.floor(sec) + "초", 82, 45);
    meter(40, 261, 400, sec / p.sec);
    for (let i = 1; i <= 4; i++) if (on || i === 4) oval(40 + i * 100, 267, 9, 9, paper);
    return "이동 시간";
  }
];
P.gradient = [
  4.03,
  (t, on) => {
    grid();
    const f = ease(t, 0.4, 4),
      x = 80 + 320 * f;
    for (let i = 0; i < 3; i++) {
      const a = 80 + i * 160,
        h = 69 + i * 45,
        level = on ? i + 1 : 1;
      box(a - 65, h, 130, 119, ink, 9);
      if (i < 2) path([a + 65, h + 60, a + 80, h + 60, a + 80, h + 105, a + 95, h + 105], grey, 7);
      chest(a, h + 68, level);
      text(["일반", "희귀", "전설"][level - 1], a, h + 94, 21, level === 1 ? paper : orange);
    }
    bot(x, 62 + f * 90, Math.sin(t * 15), 0, 0.76);
    text("입구", 70, 249, 21, muted);
    text("보스 방", 396, 73, 21, light);
    return "탐험 깊이";
  }
];
P.director = [
  3.41,
  (t, on) => {
    const rest = on && t > 2.14 && t < 4.29;
    const pressure = on
      ? Math.min(1, 0.19 + 0.38 * t) - 0.73 * ease(t, 2.1, 4.1) + 0.36 * ease(t, 4.2, 5)
      : Math.min(1, 0.19 + 0.38 * t);
    landscape();
    ledge(0, 233, 480);
    bot(90, 233, Math.sin(t * 7) * !rest);
    for (let i = 0; i < 12; i++) {
      const a = t - 0.41 * i;
      if (a < 0 || a > 1.3 || (on && i >= 5 && i <= 10)) continue;
      drone(480 - a * 284, 154 + 33 * Math.cos(3 * a + i));
    }
    meter(132, 36, 300, pressure);
    pill("긴장도", 69, 42);
    for (let i = 0; i <= t * 10; i++) {
      const h = on && i > 21 && i < 43 ? 5 : 24;
      box(40 + i * 8, 282 - h, 5, h, h === 5 ? muted : orange);
    }
    return rest ? "휴식 구간" : "출현 중";
  }
];
P.systemic = [
  3.72,
  (t, on) => {
    landscape();
    ledge(0, 228, 480);
    drone(389, 150, Math.sin(9 * t) * 0.1);
    for (let i = 0; i < 13; i++) {
      const x = 56 + i * 29,
        age = t - 0.9 - i * 0.188;
      const lit = on && age > 0;
      path([x - 14, 228, x - 21, 188, x - 4, 203, x, 175, x + 8, 199, x + 20, 181, x + 13, 228], lit ? ink : "#959f74");
      if (lit && age < 1.66) {
        const h = clamp(age * 4) * clamp(1.66 - age) * (80 + 19 * Math.cos(t * 18 + i));
        path(
          [x - 18, 221, x - 14, 214 - h * 0.7, x - 6, 197 - h * 0.5, x + 6, 212 - h, x + 19, 202 - h * 0.4, x + 14, 223],
          orange
        );
        path([x - 8, 224, x + 3, 224 - h * 0.63, x + 10, 224], light);
        star(x + 6, 185 - h, 5, light);
      }
    }
    if (t < 0.9) oval(54, 42 + 149 * (t / 0.9) ** 2, 12, 15, orange);
    if (t > 0.9 && t < 1.3) burst(54, 190, 61, (t - 0.9) / 0.4);
    if (on && t > 3.1) burst(389, 150, 85, (t - 3.1) % 1);
    text(on ? "불씨 → 마른 풀 → 다음 풀" : "불씨가 닿은 자리", 240, 265, 22, paper);
    return t < 0.9 ? "불씨" : on ? "연쇄 반응" : "소멸";
  }
];
P.paths = [
  3.73,
  (t, on, p) => {
    grid();
    const f = ease(t, 0.6, 3.9);
    for (let i = 0; i < 2; i++) {
      const y = 83 + 141 * i,
        active = i === on;
      const color = active ? orange : grey;
      path([56, 151, 137, y, 372, y], color, 8);
      if (i) for (let j = 0; j < 4; j++) path([151 + j * 39, y + 7, 163 + j * 39, y - 19, 175 + j * 39, y + 7], paper);
      chest(405, y + 14, i && on ? 3 : 1);
      text(i ? "위험한 길" : "안전한 길", 194, y - 44, 21, paper);
      text("기댓값 " + (i ? p.ev.risky : p.ev.safe), 331, y + 43, 21, active ? light : muted);
    }
    bot(56 + 316 * f, 166 + (-68 + 141 * on) * clamp(f * 4), Math.sin(t * 14), 0, 0.82);
    return on ? "위험 감수" : "안전 우선";
  }
];
P.stack = [
  4.47,
  (t, on, p) => {
    grid();
    const n = Math.min(p.n, Math.floor(t * 1.97));
    const chance = (i) => (on ? 1 - (1 - p.per) ** i : p.per * i);
    text(p.stat + " 확률", 110, 46, 24, paper);
    text(Math.round(chance(n) * 100) + "%", 375, 46, 37, orange);
    c.setLineDash([5, 5]);
    path([32, 100, 446, 100], muted, 2);
    c.setLineDash([]);
    for (let i = 1; i <= p.n; i++) {
      const x = 5 + i * 52,
        y = 241 - 141 * chance(i);
      if (i <= n) {
        box(x - 16, y, 32, 241 - y, grey, 4);
        box(x - 16, y, 32, 141 * (chance(i) - chance(i - 1)), orange, 2);
      }
      gem(x, 268, 13, i <= n ? orange : muted);
    }
    return n + "개 장착";
  }
];
P.sink = [
  4.4,
  (t, on) => {
    grid();
    const n = Math.floor(t * 1.49),
      total = 30 + (on ? 0 : n * 10);
    pill("유입 +10", 111, 42);
    pill(on ? "수리비 −10" : "소모 0", 355, 42, on ? light : muted);
    const phase = (t * 1.49) % 1;
    for (let i = 0; i < total / 2; i++) {
      const x = 112 + (i % 8) * 36,
        y = 226 - 13 * Math.floor(i / 8);
      oval(x, y, 16, 7, "#ba5e2b");
      oval(x, y - 4, 16, 6, light);
    }
    oval(111, 70 + 122 * phase, 14, 7, orange);
    if (on) oval(363 + 88 * phase, 200 - 111 * Math.sin(phase * Math.PI), 14, 7, orange);
    box(55, 232, 369, 4, muted);
    text("시중 골드  " + total, 240, 266, 26, paper);
    return "거래 " + n + "회";
  }
];
P.pity = [
  4.51,
  (t, on, p) => {
    const n = Math.min(90, Math.floor(50 + 40 * ease(t, 0.35, 4.31)));
    const win = on && n >= p.hard;
    gdPlan();
    gdWall(36, 39, 252, 12);
    gdWall(36, 226, 252, 12);
    gdWall(317, 39, 127, 12);
    gdWall(317, 226, 127, 12);
    const position = (i) => {
      const row = Math.floor((i - 50) / 10),
        col = (i - 50) % 10;
      return [46 + (row % 2 ? col : 9 - col) * 25, 82 + row * 40];
    };
    for (let i = 50; i < 90; i++) {
      const [x, y] = position(i),
        next = i === 89 ? [305, 202] : position(i + 1);
      path([x, y, ...next], i < n ? gdSea : "#96a6a5", 2);
      const bonus = on && i >= p.soft;
      const r = bonus ? 5 + (i - p.soft) * 0.28 : 5;
      oval(x, y, r + 1.6, r + 1.6, bonus ? gdRed : gdInk);
      oval(x, y, r, r, i >= n ? gdPaper : bonus ? "#ffa265" : "#5cc2b2");
    }
    gdRoute(216, 102, 97);
    gdRoute(97, 142, 216);
    gdRoute(216, 182, 97);
    gdRoute(292, 146, 333, win ? gdRed : gdInk);
    const [x, y] = n < 90 ? position(n) : [305, 194];
    gdPawn(x, y + 10, false, 0.78);
    local(386, 153, () => {
      if (win) {
        star(0, -17, 64, "#ffb94688", 12);
        for (let i = 0; i < 9; i++) local(0, -17, () => path([0, -52, 0, -64], gdRed, 2.5), (i * tau) / 9);
      }
      oval(4, 25, 42, 10, "#233f5933");
      box(-37, -7, 74, 35, gdInk, 5);
      box(-34, -5, 68, 29, "#bb5635", 3);
      for (const a of [-26, 18]) box(a, -5, 8, 29, "#ffba55");
      const lift = win ? 35 : 0;
      box(-37, -32 - lift, 74, 28, gdInk, 6);
      box(-34, -29 - lift, 68, 21, gdRed, 4);
      for (const a of [-26, 18]) box(a, -29 - lift, 8, 21, "#ffbf57");
      box(-34, -26 - lift, 68, 4, "#ffdc87");
      box(-10, -12, 20, 21, gdInk, 3);
      box(-7, -9, 14, 15, "#ffcf61", 2);
      oval(0, -2, 3, 4, gdInk);
      if (win) {
        path([-23, -36, -12, -47, 12, -47, 23, -36, 0, -11, -23, -36], gdInk, 6);
        path([-23, -36, -12, -47, 12, -47, 23, -36, 0, -11], "#ffc239");
        path([-23, -36, 0, -36, 0, -11], gdRed);
        path([-12, -47, 1, -47, -7, -36, -23, -36], gdPaper);
        star(20, -49, 13, gdPaper);
      }
    });
    gdNote(n + "회", 151, 268);
    gdNote(win ? "확정 보상" : on && n >= p.soft ? "확률 상승" : "미당첨", 384, 268, win ? gdRed : gdInk);
    return win ? "보상 획득" : "미당첨";
  }
];
P.ratio = [
  4.6,
  (t, on) => {
    grid();
    const n = Math.min(20, Math.floor(t * 4.65));
    const wins = on ? [2, 4, 15, 19] : [5, 10, 15, 20];
    for (let i = 0; i < 20; i++) {
      const x = 41 + (i % 10) * 44,
        y = 107 + 59 * Math.floor(i / 10);
      box(x - 18, y - 20, 36, 41, i < n ? grey : ink, 5);
      if (i < n && wins.includes(i + 1)) gem(x, y);
      else text(i + 1, x, y, 18, i < n ? paper : muted);
    }
    text("시도  " + n + " / 20", 116, 45, 22, paper);
    text("보상  " + wins.filter((v) => v <= n).length + "개", 373, 45, 22, light);
    text(on ? "간격  2 · 2 · 11 · 4" : "간격  5 · 5 · 5 · 5", 240, 248, 24, paper);
    return "보상 간격";
  }
];
