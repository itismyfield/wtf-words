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
  gem
} from "../illustrations.js";

export const P = {};
import {
  landscape,
  ledge,
  bot,
  gdHall,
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
function gdChest(x, y, level, size = 1) {
  local(x, y, () => {
    const body = ["#869b9f", gdSea, gdRed][level - 1],
      trim = ["#cedbd3", "#69d5c7", "#ffbf57"][level - 1];
    if (level === 3) star(0, -4, 46, "#ffb94688", 12);
    oval(5, 20, 33, 8, "#233f5933");
    box(-30, -24, 60, 46, gdInk, 5);
    box(-27, -21, 54, 39, body, 3);
    for (const a of [-21, 15]) box(a, -21, 6, 39, trim);
    box(-27, -18, 54, 3, gdPaper);
    box(-29, -6, 58, 4, gdInk);
    box(-8, -8, 16, 17, gdInk, 3);
    box(-5, -5, 10, 11, "#ffcf61", 2);
    oval(0, 0, 2, 3, gdInk);
    if (level === 3) star(22, -21, 10, gdPaper);
  }, 0, size);
}
function gdFort(x) {
  gdWall(x - 20, 79, 40, 26);
  for (const dx of [-20, -4, 12]) box(x + dx, 71, 8, 9, gdInk);
  box(x - 6, 90, 12, 19, gdInk, 3);
  path([x, 72, x, 43], gdInk, 2);
  path([x, 43, x + 26, 51, x, 59], gdRed);
}
P.forty = [
  3.57,
  (t, on, p) => {
    const sec = Math.min(p.sec, Math.max(0, (t - 0.33) * 38)),
      x = 48 + 2.4 * sec;
    gdPlan();
    gdFort(48);
    gdFort(432);
    if (on) {
      gdWall(123, 95, 42, 10);
      gdWall(125, 65, 11, 28);
      gdWall(151, 80, 11, 13);
      gdWall(122, 55, 18, 7);
      box(215, 70, 50, 38, gdInk, 3);
      box(220, 77, 40, 20, gdPaper);
      box(217, 97, 46, 9, "#ffb15c");
      for (let j = 0; j < 7; j++) box(212 + j * 8, 58, 8, 23, j % 2 ? gdPaper : gdRed, 3);
      gdChest(336, 88, 3, 0.78);
    }
    path([48, 160, 432, 160], "#53778688", 2);
    for (let i = 0; i <= 4; i++) {
      const a = 48 + 96 * i;
      if (on || i === 0 || i === 4) {
        path([a, 115, a, 212], gdInk, 1.5);
        oval(a, 160, 7, 7, gdInk);
        oval(a, 160, 5, 5, x >= a ? gdSea : gdPaper);
      }
    }
    for (let i = 0; i < 4; i += on ? 1 : 4) {
      const start = 48 + 96 * i, span = on ? 96 : 384;
      path([start, 198, start + span, 198], gdInk, 1.5);
      box(start + span / 2 - 29, 185, 58, 26, gdPaper, 3);
      gdNote(on ? "40초" : "160초", start + span / 2, 199, on ? gdSea : gdRed);
    }
    if (x > 72) gdRoute(48, 160, x - 10);
    gdPawn(x, 170, false, 0.88);
    gdWall(34, 225, 412, 13);
    gdNote("이동  " + Math.floor(sec) + "초", 240, 268);
    return "이동 시간";
  }
];
P.gradient = [
  4.03,
  (t, on) => {
    const x = 54 + 326 * ease(t, 0.4, 4);
    gdHall();
    for (const a of [163, 303]) {
      gdWall(a, 59, 14, 78);
      gdWall(a, 205, 14, 17);
    }
    for (let i = 0; i < 3; i++) {
      const a = 100 + i * 140, level = on ? i + 1 : 1;
      gdChest(a, 101, level, 0.9);
      gdRoute(a - 52, 176, a + 51);
      for (let j = 0; j <= i; j++) {
        const px = a + (j - i / 2) * 19;
        path([px - 7, 214, px, 201, px + 7, 214], gdRed);
      }
      gdNote(["일반", "희귀", "전설"][level - 1], a, 268, [gdInk, gdSea, gdRed][level - 1]);
    }
    gdPawn(x, 188, false, 0.85);
    return x < 170 ? "입구" : x < 310 ? "중앙" : "보스 방";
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
function gdFlame(x, y, size) {
  local(x, y, () => {
    path([-13, -3, -17, -16, -10, -34, -5, -23, 3, -48, 17, -20, 15, -7, 5, 0, -6, 0], gdInk);
    path([-11, -5, -14, -16, -10, -27, -5, -17, 4, -40, 14, -19, 12, -9, 5, -3, -5, -3], gdRed);
    path([-7, -5, 2, -24, 8, -12, 4, -3, -4, -3], "#ffcf61");
  }, 0, size);
}
P.systemic = [
  3.72,
  (t, on) => {
    gdHall();
    const hit = on && t >= 3.3;
    for (let i = 0; i < 9; i++) {
      const x = 80 + 40 * i,
        age = t - 0.9 - i * 0.3,
        lit = on && age >= 0;
      for (let j = 0; j < 3; j++) {
        const y = 120 + 38 * j;
        oval(x, y, 17, 8, lit ? "#233f5936" : "#b4bd8955");
        path([x - 10, y, x - 17, y - 18, x - 5, y - 9, x, y - 27, x + 6, y - 10, x + 16, y - 19, x + 9, y], lit ? "#667881" : "#879d60");
        path([x, y, x, y - 14], gdInk, 2);
        if (lit && age < 1.8) {
          const scale = clamp(age * 4) * clamp(1.8 - age) * (0.85 + 0.1 * Math.sin(t * 17 + i + j));
          gdFlame(x, y + 3, scale);
        }
      }
    }
    if (t < 1.3) gdFlame(80, 84 + 74 * ease(t, 0.1, 0.9), on ? 0.9 : 0.9 * (1 - ease(t, 0.9, 1.3)));
    if (on && t > 0.9) gdRoute(80, 73, Math.min(400, 100 + (t - 0.9) * 133), gdRed);
    gdPawn(400, 160, true, 1, hit ? 1.08 : 0);
    if (hit) gdFlame(397, 174, 1.1);
    const status = t < 0.9 ? "불씨" : !on ? "불씨 소멸" : hit ? "적에게 번짐" : "풀에 번짐";
    gdNote(status, 240, 268, on && t > 0.9 ? gdRed : gdInk);
    return status;
  }
];
P.paths = [
  3.73,
  (t, on, p) => {
    gdPlan();
    const f = ease(t, 0.6, 3.9), risky = p.choose === "risky";
    for (const y of [36, 261]) gdWall(36, y, 408, 11);
    gdWall(140, 143, 304, 10);
    for (let i = 0; i < 2; i++) {
      const y = 103 + i * 114,
        active = !!i === risky,
        color = active ? gdSea : "#53778688";
      path([56, 157, 137, y], color, 3);
      gdRoute(137, y, 363, color);
      if (i) for (let j = 0; j < 4; j++) {
        const a = 157 + j * 33;
        path([a - 12, y + 26, a, y + 4, a + 12, y + 26], gdInk);
        path([a - 8, y + 24, a, y + 9, a + 8, y + 24], gdRed);
      }
      gdChest(403, y - 7, i && on ? 3 : 1, 0.9);
      gdNote(i ? "위험한 길" : "안전한 길", 173, y - 37, i ? gdRed : gdInk);
      gdNote("기댓값 " + (i ? p.ev.risky : p.ev.safe), 287, y - 37, active ? gdSea : gdInk);
    }
    gdPawn(56 + 283 * f, 169 + (risky ? 60 : -54) * clamp(f * 283 / 81), false, 0.78);
    return risky ? "위험 감수" : "안전 우선";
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
    const n = Math.min(20, Math.floor(t * 4.65)),
      wins = on ? [2, 4, 15, 19] : [5, 10, 15, 20],
      drops = wins.filter((v) => v <= n);
    gdHall();
    for (let row = 0; row < 2; row++) {
      const y = 112 + 83 * row;
      gdRoute(39, y, 446);
      for (let j = 0; j < 10; j++) {
        const x = 58 + 40 * j, i = row * 10 + j + 1;
        if (drops.includes(i)) gdChest(x, y, 3, 0.52);
        else {
          oval(x, y, 10, 10, gdInk);
          oval(x, y, 8, 8, i <= n ? "#5cc2b2" : gdPaper);
        }
        if (n === i) gdPawn(x, y - 23, false, 0.55);
      }
    }
    const gaps = drops.map((v, i) => v - (drops[i - 1] || 0));
    gdNote("간격  " + (gaps.join(" · ") || "—"), 151, 268);
    gdNote("보상  " + drops.length + "개", 375, 268, gdRed);
    return n + "회 처치";
  }
];
