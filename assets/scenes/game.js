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
  mix,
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
  cross,
  gem,
  burst
} from "../illustrations.js";

import { P as gameUX, ink as uxInk, cream, gold, mint, field, unit, foe, portraits, party, label, tap, battle, stamp, shield, staff, crystal } from "./game-ux.js";

export const P = { ...gameUX };

export function landscape(scroll = 0) {
  box(-30, -30, 540, 360, shade(0, 255, "#283333", "#a2a896"));
  oval(363, 75, 40, 40, "#f8ecd5bb");
  for (let k = 0; k < 2; k++) {
    const s = (scroll * (k + 1) * 0.23) % 150;
    for (let i = -2; i < 6; i++) {
      const x = i * 150 - s,
        y = 84 + k * 54 + (i % 2) * 15;
      path([x - 110, 280, x + 32, y, x + 202, 280], k ? "#414e49" : "#69766e");
      path([x + 32, y, x + 60, y + 117, x + 202, 280], k ? "#394640" : "#5b6961");
    }
  }
  box(-40, 225, 560, 120, "#26302d");
}
export function ledge(x, y, w) {
  box(x, y, w, 300, "#222927");
  box(x, y, w, 8, "#c3c8b4");
  box(x, y + 8, w, 9, "#59635a");
  for (let i = 8; i < w - 10; i += 27) box(x + i, y + 24, 8, 6, "#414c45");
}
export function bot(x, y, run = 0, spin = 0, scale = 1, accent = orange) {
  local(
    x,
    y,
    () => {
      for (const d of [-1, 1]) {
        const a = run * d;
        path([d * 8, -17, d * 9 + a * 10, -5 - Math.max(0, a * 6), d * 9 + a * 10 + 5, -5 - Math.max(0, a * 6)], ink, 10);
        path([d * 8, -17, d * 9 + a * 10, -5 - Math.max(0, a * 6), d * 9 + a * 10 + 5, -5 - Math.max(0, a * 6)], paper, 6);
      }
      box(-15, -37, 30, 22, ink, 7);
      box(-12, -35, 24, 18, accent, 5);
      box(-22, -60, 44, 30, ink, 10);
      box(-20, -58, 40, 25, paper, 8);
      box(-11, -53, 29, 15, ink, 5);
      box(-2, -49, 4, 7, accent);
      box(9, -49, 4, 7, accent);
      for (const d of [-1, 1]) oval(d * 15 - run * 7, -24 + d * 4, 6, 6, paper);
    },
    spin,
    scale
  );
}
function gdTrail(f, point, color = gdSea) {
  const points = [];
  for (let i = 0; i < 40 * f; i++) points.push(...point(i / 40));
  c.setLineDash([7, 5]);
  path([...points, ...point(f)], color, 3);
  c.setLineDash([]);
}
function gdMiss(x, y) {
  for (const d of [-1, 1]) path([x - 10, y - d * 10, x + 10, y + d * 10], gdRed, 4);
}
P.jump = [
  3.33,
  (t, on, p) => {
    const run = clamp(t / 1.4), late = clamp((t - 1.4) / 0.65), q = clamp((t - 2.05) / 1.85);
    const jump = p.grace >= 5;
    const flight = (u) => jump ? [198 + 177 * u, 163 - 360 * u * (1 - u) - 8 * u] : [198 + 68 * u, 163 + 175 * u * u];
    gdPlan();
    gdWall(35, 173, 113, 23);
    gdWall(335, 173, 110, 23);
    gdRoute(38, 145, 140);
    if (p.grace) {
      box(148, 170, p.grace * 10, 8, "#107e8444");
      for (let i = 0; i <= p.grace; i++) box(148 + i * 10, 169, 2, 11, gdSea);
      gdNote(p.grace + " F", 186, 208, gdSea);
    }
    if (t >= 2.05) {
      path([94, 65, 165, 65, 198, 103, 198, 152], gdInk, 1.5);
      gdNote("점프 +5 F", 96, 49);
      oval(198, 163, 5, 5, gdInk);
      gdTrail(q, flight, jump ? gdSea : gdRed);
    }
    const [x, y] = t < 2.05 ? [52 + run * 96 + late * 50, 155 + late * late * 8] : flight(q);
    gdPawn(x, y, false, 1, !jump ? q * 1.5 : 0);
    if (!jump && q > 0.81) gdMiss(244, 230);
    const label = t < 1.4 ? "달리기" : t < 2.05 ? "발판 이탈" : jump ? "점프 허용" : "입력 무시";
    gdNote(label, 103, 267, t < 2.05 ? gdInk : jump ? gdSea : gdRed);
    return label;
  }
];
P.nudge = [
  2.85,
  (t, on, p) => {
    const up = ease(t, 0.45, 1.9), shift = ease(t, 1.9, 2.11), after = ease(t, 2.11, 3.4);
    const clear = p.nudge >= 2;
    gdPlan();
    gdWall(39, 99, 184, 25);
    gdWall(297, 99, 144, 25);
    gdWall(39, 239, 402, 11);
    const x = 235 + (clear ? 16 * shift : 0), y = 222 - 47 * up + (clear ? -108 : 47) * after;
    gdTrail(up, (a) => [235, 223 - 47 * a]);
    if (clear && shift > 0) gdTrail(after, (a) => [251, 175 - 108 * a]);
    if (t >= 1.9) {
      ring(223, 129, 14, gdRed, 2);
      path([209, 137, 161, 171, 95, 171], gdInk, 1.6);
      gdNote("2 px", 118, 155, gdRed);
      if (clear) gdRoute(231, 141, 263);
      else if (after > 0.56) gdMiss(235, 141);
    }
    gdPawn(x, y, false, 1, !clear ? -0.4 * after : 0);
    const label = t < 1.9 ? "점프" : clear ? "옆으로 밀어 통과" : "모서리에 충돌";
    gdNote(label, 240, 276, t < 1.9 ? gdInk : clear ? gdSea : gdRed);
    return label;
  }
];
export function gdHall() {
  gdPlan();
  for (const y of [40, 225]) gdWall(34, y, 412, 13);
}
P.momentum = [
  3.42,
  (t, on) => {
    const stages = [0, 1.35, 2.28, 3.38, 5];
    const stage = stages.slice(1, 4).filter((at) => t >= at).length;
    const distance = (time) => {
      let x = 61;
      for (let i = 0; i < 4; i++) {
        const duration = stages[i + 1] - stages[i],
          u = clamp((time - stages[i]) / duration);
        x += 72 * duration * u * (!i ? 1 : on ? 1.25 : u / 2);
      }
      return Math.min(x, 421);
    };
    const x = distance(t),
      u = (t - stages[stage]) / (stages[stage + 1] - stages[stage]),
      speed = !stage ? 10 : on ? 12.5 : 10 * u,
      jump = stage === 2 ? Math.sin(Math.PI * u) : 0;
    gdHall();
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 15; j++) box(411 + i * 11, 59 + j * 11, 11, 11, (i + j) % 2 ? gdPaper : gdInk);
    path([42, 156, 411, 156], "#53778666", 2);
    for (let i = 0; i < t * 5; i++) oval(distance(i / 5), 156, 3.5, 3.5, gdSea);
    for (const at of stages.slice(1, 4)) {
      if (at > t) break;
      const mark = distance(at);
      path([mark, 170, mark, 191], gdInk, 1.5);
      ring(mark, 156, 7, gdInk, 2);
      path([mark - 7, 198, mark, 191, mark + 7, 198], gdInk, 2);
    }
    if (x < 362 && speed > 2) gdRoute(x + 23, 156, Math.min(410, x + 38 + speed * 3));
    if (speed > 9 && x > 114)
      for (const dy of [-9, 0, 9]) path([x - 71 + dy, 137 + dy - jump * 37, x - 29, 137 + dy - jump * 37], gdSea, 2);
    oval(x, 169, 21, 6, "#233f5926");
    gdPawn(x, 165 - 37 * jump, false, 1, stage === 1 ? 0.83 : 0);
    const action = ["달리기", "슬라이드", "점프", "착지"][stage];
    gdNote(action, 154, 268);
    gdNote(x === 421 ? "도착" : speed.toFixed(1) + " m/s", 306, 268, speed < 5 ? gdRed : gdSea);
    return x === 421 ? "도착" : action;
  }
];
P.burden = [
  4.35,
  (t, on, p) => {
    const n = Math.min(3, Math.floor(t / 0.8)), kg = 20 + 20 * n;
    const speed = on && kg > 60 ? p.cap : 1;
    const x = Math.min(424, 52 + 80 * (Math.min(t, 2.4) + Math.max(0, t - 2.4) * speed));
    gdPlan();
    for (const y of [86, 218]) gdWall(34, y, 412, 13);
    for (let i = 0; i < 10; i++) box(422, 104 + i * 11, 11, 11, i % 2 ? gdInk : gdPaper);
    gdRoute(37, 160, 419, "#53778677");
    if (x > 74) gdRoute(37, 160, x - 12);
    for (let i = 0; i < 3; i++) {
      const picked = i < n, u = picked ? x - 39 : 116 + i * 64, v = picked ? 174 - i * 17 : 160;
      box(u - 14, v - 10, 28, 19, gdInk, 3);
      box(u - 12, v - 8, 24, 14, gdRed, 2);
      for (const dx of [-8, 5]) box(u + dx, v - 8, 3, 14, "#ffbc66");
    }
    gdPawn(x, 174, false, 1, speed < 1 ? 0.25 : 0);
    gdNote(kg + (on ? " / 60" : "") + " kg", 240, 55, speed < 1 ? gdRed : gdInk);
    gdNote(8 * speed + " m/s", 240, 267, speed < 1 ? gdRed : gdSea);
    return speed < 1 ? "한도 초과" : n < 3 ? "짐 줍기" : "속도 유지";
  }
];
function gdExit(open) {
  for (const y of [60, 178]) gdWall(425, y, 20, 44);
  if (open) {
    box(425, 113, 20, 62, "#107e8433");
    gdRoute(393, 144, 453);
  } else {
    box(425, 111, 20, 66, gdInk);
    for (let i = 0; i < 5; i++) box(428, 114 + i * 13, 14, 8, gdRed);
  }
}
export function sightline(t, on) {
  gdHall();
  gdExit(true);
  const gap = on ? 144 : 92,
    x = 58 + 40 * ease(t, 0.4, 1.7),
    end = on ? 425 : 229,
    spread = (end - x) * 0.09;
  path([x, 144, end, 144 - spread, end, 144 + spread], on ? "#107e843b" : "#e2543638");
  for (const dy of [-spread, spread]) path([x, 144, end, 144 + dy], on ? gdSea : gdRed, 1.5);
  gdWall(230, 59, 20, gap - 83);
  gdWall(230, gap + 24, 20, 197 - gap);
  gdRoute(x + 19, 144, on ? 386 : 222, on ? gdSea : gdRed);
  if (!on) {
    oval(229, 144, 13, 13, gdPaper);
    for (const d of [-1, 1]) path([221, 144 - d * 8, 237, 144 + d * 8], gdRed, 4);
  }
  gdPawn(x, 159);
  gdNote("출구", 389, 93);
  gdNote(on ? "출구까지 보임" : "시야 차단", 240, 268, on ? gdSea : gdRed);
  return on ? "시야 확보" : "가림";
}
P.softlock = [
  4.32,
  (t, on) => {
    const push = ease(t, 0.5, 1.82),
      fall = ease(t, 1.82, 2.52),
      reset = on && t >= 2.83,
      retry = reset ? ease(t, 3.4, 4.24) : 0,
      solved = retry === 1;
    gdHall();
    gdExit(solved);
    box(225, 132, 76, 68, gdInk, 8);
    box(231, 142, 64, 52, "#112739", 5);
    for (const x of [235, 255, 275]) path([x, 154, x + 7, 163, x + 14, 154], "#547188", 3);
    box(114, 68, 52, 50, gdInk, 6);
    box(117, 71, 46, 44, solved ? gdSea : gdPaper, 4);
    ring(140, 93, 16, gdSea, 4);
    c.setLineDash([5, 4]);
    path([166, 93, 365, 93, 365, 144, 420, 144], solved ? gdSea : "#53778688", 2.5);
    c.setLineDash([]);
    if (reset) gdRoute(223, 166, 166);
    else gdRoute(147, 166, 218, gdRed);
    const x = reset ? 140 : 140 + 123 * push,
      size = reset ? ease(t, 2.83, 3.13) : 1 - fall;
    if (size > 0) local(x, 166 - retry * 73, () => {
      box(-21, -21, 42, 44, gdInk, 4);
      box(-18, -18, 36, 35, "#ffb15c", 2);
      for (const d of [-1, 1]) path([-14, 14 * d, 14, -14 * d], "#ac502d", 5);
      box(-18, -18, 36, 4, gdPaper);
    }, 0, size);
    gdPawn(reset ? 140 : 86 + 123 * push, reset ? 217 - 65 * retry : 179, false, 0.86);
    const status = solved ? "발판 작동 · 문 열림" : reset ? "상자 복구" : fall === 1 ? "상자 소실 · 문 잠김" : "상자 밀기";
    gdNote(status, 240, 268, solved ? gdSea : !reset && fall === 1 ? gdRed : gdInk);
    return solved ? "해결" : reset ? "재시도" : fall === 1 ? "진행 불가" : "밀기";
  }
];
function hazard(t, on, roll, p) {
  const impact = roll ? p.hit * 5 : 2.5,
    hit = t >= impact,
    safe = roll && on && t >= p.band[0] * 5 && t <= p.band[1] * 5,
    evaded = roll && on && p.hit >= p.band[0] && p.hit <= p.band[1],
    hp = !hit || evaded ? 100 : roll ? 65 : on ? 1 : 0;
  gdHall();
  const q = roll ? ease(t, p.act * 5, 2 * impact - p.act * 5) : 0,
    x = roll ? 94 + 292 * q : 240,
    strike = ease(t, 1.93, impact) - ease(t, impact + 0.15, 3.17);
  if (roll) {
    gdRoute(60, 142, 419);
    const a = 240 + (impact - t) * 122;
    if (a >= 40 && a <= 425) {
      path([a, 142, a + 51, 130, a + 38, 142, a + 51, 154], gdRed);
      oval(a, 142, 16, 16, gdInk);
      oval(a, 142, 13, 13, gdRed);
      oval(a - 4, 137, 5, 4, "#ffba65");
    }
    if (safe) {
      oval(x, 142, 40, 40, "#66d6c766");
      ring(x, 142, 40, gdSea, 4);
    }
    local(x, 142, () => gdPawn(0, 16), tau * q);
    for (let i = 0; i < 25; i++) {
      const covered = on && (i + 0.5) / 25 >= p.band[0] && (i + 0.5) / 25 <= p.band[1];
      box(65 + 14 * i, 201, 12, 12, covered ? gdSea : "#9cafb0", 1);
    }
    path([240, 198, 233, 188, 247, 188], gdRed);
    box(238 + (t - 2.5) * 70, 197, 4, 20, gdInk);
  } else {
    for (const r of [38, 62]) ring(240, 152, r, "#385f7644", 1.5);
    gdPawn(240, 106 + 29 * strike, true, 1);
    gdPawn(240, 190, false, 1, !hp ? -1.45 : hit ? -0.16 : 0);
    if (hit) gdNote("−120", 337, 146, gdRed);
  }
  if (hit && t < impact + 0.45 && !evaded) {
    const radius = 37 + 60 * (t - impact);
    for (let i = 0; i < 10; i++) local(240, 145, () => path([0, radius - 9, 0, radius], gdRed, 3), i * tau / 10);
  }
  const result = !hit ? (safe ? "무적 구간" : roll ? "회피" : "강공격") : evaded ? "피해 없음" : roll ? "피격" : hp ? "생존" : "탈락";
  gdNote("HP  " + hp, 157, 268, hit && !on ? gdRed : gdInk);
  gdNote(result, 314, 268, hit ? (on ? gdSea : gdRed) : gdInk);
  return result;
}
P.window = [2.68, (t, on, p) => hazard(t, on, true, p)];
P.oneshot = [3.44, (t, on, p) => hazard(t, on, false, p)];
export const gdInk = "#233f59",
  gdPaper = "#fff9e5",
  gdRed = "#e25436",
  gdSea = "#107e84";
let gdSheet;
export function gdPlan() {
  if (!gdSheet) {
    gdSheet = document.createElement("canvas");
    gdSheet.width = 960;
    gdSheet.height = 600;
    const ctx = gdSheet.getContext("2d");
    ctx.fillStyle = "#f5eed7";
    ctx.fillRect(0, 0, 960, 600);
    let seed = 27;
    for (let i = 0; i < 48000; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      ctx.fillStyle = i % 2 ? "#6c552815" : "#ffffff6a";
      ctx.fillRect(seed % 960, (seed >>> 12) % 600, 3, 1);
    }
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 5 ? "#477e9228" : "#477e9244";
      ctx.fillRect(i * 40, 0, 1, 600);
      ctx.fillRect(0, i * 40, 960, 1);
    }
  }
  c.drawImage(gdSheet, 0, 0, 480, 300);
  for (const x of [20, 460])
    for (const y of [20, 280]) {
      path([x - 9, y, x + 9, y], gdInk, 1.2);
      path([x, y - 9, x, y + 9], gdInk, 1.2);
      ring(x, y, 5, gdInk, 1);
    }
  for (let x = 40; x <= 440; x += 10) box(x, 18, 1, x % 50 ? 3 : 7, "#486a7f99");
  c.lineJoin = "round";
}
export function gdWall(x, y, w, h) {
  box(x + 5, y + 9, w, h, "#23476630");
  box(x - 1.5, y - 1.5, w + 3, h + 8, gdInk);
  box(x, y, w, h, "#a3b9bb");
  for (let i = 0; i < w + h; i += 7) {
    path([x + Math.max(0, i - h), y + Math.min(i, h), x + Math.min(i, w), y + Math.max(0, i - w)], "#527183", 1.2);
  }
  box(x, y, w, 2, "#e8f2e9");
  for (let i = 16; i < w; i += 40) box(x + i, y + h + 1, 3, 3, "#a3b9bb");
}
export function gdPawn(x, y, red = false, size = 1, tilt = 0) {
  const base = red ? "#ae342b" : "#085669",
    mid = red ? gdRed : gdSea,
    top = red ? "#ff9163" : "#54cbbf";
  local(
    x,
    y,
    () => {
      oval(8, 6, 29, 12, "#233f5933");
      oval(0, 0, 25, 13, gdInk);
      oval(0, -3, 23, 11, gdPaper);
      oval(0, -4, 20, 9, base);
      path([-20, -5, -9, -23, 9, -23, 20, -5], gdInk);
      path([-17, -5, -7, -23, 7, -23, 17, -5], mid);
      oval(0, -6, 17, 6, mid);
      path([-14, -6, -7, -18, -3, -16, -8, -4], top);
      oval(0, -28, 18, 18, gdInk);
      oval(0, -28, 15.5, 15.5, base);
      oval(-1, -30, 14, 13, mid);
      oval(-5, -34, 8, 7, top);
      oval(-8, -36, 3, 2.5, gdPaper);
      path([0, -29, 8, -26, 0, -23], gdPaper, 2.6);
    },
    tilt,
    size
  );
}
export function gdRoute(x, y, end, color = gdSea) {
  const d = Math.sign(end - x);
  c.setLineDash([7, 5]);
  path([x, y, end - 8 * d, y], color, 3);
  c.setLineDash([]);
  path([end, y, end - 15 * d, y - 8, end - 12 * d, y, end - 15 * d, y + 8], color);
}
export function gdNote(label, x, y, color = gdInk) {
  text(label, x, y, 18, color, 750);
}
P.telegraph = [
  2.42,
  (t, on) => {
    const elapsed = t - 2.6,
      warn = on && t >= 2 && elapsed < 0,
      hit = elapsed >= 0;
    const dodge = on ? ease(t, 2.12, 2.6) : 0;
    gdPlan();
    for (const x of [40, 340]) for (const y of [40, 220]) gdWall(x, y, 100, 20);
    for (const x of [40, 420]) for (const y of [62, 180]) gdWall(x, y, 20, 37);
    for (const r of [47, 80]) ring(240, 150, r, "#385f7644", 1.5);
    for (const x of [152, 328]) path([x, 150, x + (x < 240 ? 16 : -16), 150], gdInk, 2);
    if (warn || (hit && elapsed < 0.54)) {
      oval(240, 150, 80, 80, hit ? "#e8593288" : "#f77b4e47");
      ring(240, 150, 80, gdRed, 3);
      ring(240, 150, 72, gdRed, 6, warn ? clamp((t - 2) / 0.6) : 1);
      for (let i = 0; i < 8; i++) local(240, 150, () => path([-6, -63, 0, -54, 6, -63], gdRed), (i * tau) / 8);
      if (warn) {
        if (dodge > 0.27) text("!", 240, 150, 38, gdRed, 900);
        gdRoute(259, 150, 396);
      } else star(240, 150, 55, gdRed, 9);
    }
    gdPawn(240, 81 + 26 * (ease(t, 2.53, 2.6) - ease(t, 2.66, 2.97)), true, 1.12);
    gdPawn(240 + 131 * dodge, 164 - 16 * Math.sin(dodge * Math.PI), false, 1, hit && !on ? -1.14 : 0);
    gdNote(
      hit ? (on ? "회피 성공" : "피해 −35") : warn ? "공격 범위" : "대기",
      240,
      269,
      (hit && !on) || warn ? gdRed : gdInk
    );
    return hit ? (on ? "피해 없음" : "피격") : warn ? "경고" : "접근";
  }
];
export function drone(x, y, angle = 0) {
  local(
    x,
    y,
    () => {
      path([-49, -23, -7, -8, -16, 16, -42, 6], paper);
      path([49, -23, 7, -8, 16, 16, 42, 6], paper);
      oval(0, 0, 29, 29, ink);
      ring(0, 0, 19, orange, 6);
      oval(0, 0, 8, 8, paper);
      star(0, 38, 9, light);
    },
    angle
  );
}
function gdSight(x, y) {
  ring(x, y, 32, gdInk, 2);
  for (let i = 0; i < 4; i++) local(x, y, () => path([24, 0, 41, 0], gdInk, 3), i * tau / 4);
  oval(x, y, 3, 3, gdInk);
}
const gpMint = "#63f6cf", gpOrange = "#ffad58", gpInk = "#0d141d", gpSteel = "#9db7cd";
function gpLabel(str, x, y, color, size = 15, align = "center") {
  c.fillStyle = color;
  c.textBaseline = "middle";
  c.textAlign = align;
  c.font = `600 ${size}px Menlo, Consolas, monospace`;
  c.fillText(str, x, y);
}
export function gpOverlay(view, settings, metric, value, warn) {
  const accent = warn ? gpOrange : gpMint;
  box(0, 0, 480, 37, gpInk);
  box(0, 254, 480, 46, gpInk);
  box(15, 13, 10, 10, gpMint);
  gpLabel(view, 35, 19, "#edf6ff", 16, "left");
  gpLabel(settings, 464, 19, gpSteel, 15, "right");
  gpLabel(metric, 16, 277, gpSteel, 17, "left");
  gpLabel(value, 464, 277, accent, 20, "right");
  for (const [dx, dy, color] of [[22, 6, "#ff7e79"], [0, -23, gpMint], [-15, 10, "#76aeff"]]) {
    path([34, 229, 34+dx, 229+dy], color, 2);
    oval(34+dx, 229+dy, 3, 3, color);
  }
}
function gpOrb(x, y, r, color) {
  oval(x, y, r, r, "#1a3541");
  c.strokeStyle = color;
  c.lineWidth = 1.5;
  c.stroke();
  for (const f of [-0.6, 0, 0.6]) {
    c.beginPath();
    c.ellipse(x, y+f*r, r*Math.sqrt(1-f*f), r*0.19, 0, 0, tau);
    c.stroke();
  }
  for (const a of [-0.35, 0.35]) {
    c.beginPath();
    c.ellipse(x, y, r*0.38, r, a, 0, tau);
    c.stroke();
  }
}
P.objectpool = [
  3.22,
  (t, on) => {
    box(0, 0, 480, 300, shade(37, 254, "#101a27", "#273d50"));
    for (let i = -18; i <= 18; i++) path([240+i*19, 37, 240+i*69, 254], "#44617b", 0.8);
    for (let i = 0; i <= 12; i++) {
      const y = 37 + 217 * i / (36 - 2*i);
      path([0, y, 480, y], "#44617b", 0.8);
    }
    const shots = Math.max(0, Math.min(8, Math.floor((t-0.4)/0.38)+1));
    const active = new Set();
    for (let i = 0; i < shots; i++) {
      const f = (t-0.4-i*0.38)/1.32;
      if (f >= 1) continue;
      const x = 44 + f*396, y = 122 - Math.sin(f*Math.PI)*34;
      const id = on ? i%4 : i;
      active.add(id);
      oval(x, 152, 24, 6, "#050c1880");
      path([x, y+21, x, 152], gpSteel, 1);
      c.strokeStyle = gpMint;
      c.lineWidth = 1;
      c.strokeRect(x-21, y-21, 42, 42);
      gpOrb(x, y, 17, gpMint);
      gpLabel("#0"+(id+1), x, y-32, "#edf6ff");
    }
    for (let i = 0; i < 8; i++) {
      const x = 92+i*48, allocated = i < (on ? 4 : shots);
      const color = !allocated ? "#486177" : active.has(i) ? gpMint : on ? gpSteel : gpOrange;
      box(x-21, 181, 42, 57, gpInk);
      c.strokeStyle = color;
      c.lineWidth = 1.5;
      c.strokeRect(x-21, 181, 42, 57);
      if (allocated) {
        if (active.has(i) || on) gpOrb(x, 200, 11, color);
        else for (const sign of [-1, 1]) path([x-8,200-8*sign,x+8,200+8*sign], color, 2);
        gpLabel("0"+(i+1), x, 226, color);
      }
    }
    gpOverlay("OBJECTS", "LIVE " + active.size + "  /  POOL " + (on ? 4 : 0), "RUNTIME ALLOC", on ? "0" : String(shots), !on && shots);
    return shots ? "발사 " + shots + "회" : "대기";
  }
];
P.deltatime = [
  1.6,
  (t, on, p) => {
    box(0, 0, 480, 300, shade(37, 254, "#101a27", "#273d50"));
    for (let i = -18; i <= 18; i++) path([240 + i * 19, 37, 240 + i * 69, 254], "#44617b", 0.8);
    for (let i = 0; i <= 12; i++) {
      const y = 37 + 217 * i / (36 - 2 * i);
      path([0, y, 480, y], "#44617b", 0.8);
    }
    const elapsed = Math.min(t, 4);
    for (const [i, fps] of [30, 120].entries()) {
      const y = 112 + i * 84, frames = Math.floor(elapsed * fps);
      const distance = Math.min(240, frames * (p.scaled ? 60 / fps : 2));
      const x = 132 + 1.28 * distance, color = i && !p.scaled ? gpOrange : gpMint;
      box(12, y - 42, 88, 48, gpInk, 3);
      gpLabel(fps + " FPS", 56, y - 28, "#edf6ff", 16);
      gpLabel((1000 / fps).toFixed(1) + " ms", 56, y - 8, gpSteel, 14);
      path([132, y, 439, y], gpSteel, 1.5);
      for (let j = 0; j <= 12; j++) box(132 + j * 25.6, y, 1.5, j % 3 ? 5 : 10, gpSteel);
      path([132, y, x, y], color, 3);
      oval(x, y, 20, 5, "#050c1880");
      gpOrb(x, y - 20, 16, color);
      gpLabel(distance.toFixed(0) + " px", x, y - 49, color, 16);
    }
    gpOverlay("MOTION", "TIME  " + elapsed.toFixed(2) + " s", "MOVE / FRAME", p.scaled ? "60 px/s × Δt" : "+2 px", !p.scaled);
    return p.scaled ? (t >= 4 ? "동시에 도착" : "같은 속도") : t >= 1 ? "120 FPS가 4배 빠름" : "달리는 중";
  }
];

P.gridInventory = [
  2.4,
  (t, on) => {
    field(true);
    party(t, 233, 147);
    box(0, 0, 480, 300, "#20142e88");
    box(39, 24, 402, 252, uxInk, 14);
    box(44, 29, 392, 242, "#4d4163", 10);
    text("가방", 88, 57, 22, cream);
    text("적재 무게", 250, 57, 15, cream);
    box(293, 51, 117, 12, uxInk, 3);
    box(295, 53, t < 1.7 ? 51 : 88, 8, gold, 2);
    const tile = (x, y, color, fill = uxInk) => {
      box(x, y, 54, 54, color, 6);
      box(x + 3, y + 3, 48, 48, fill, 4);
    };
    for (let i = 0; i < 12; i++) {
      const col = i % 4, row = Math.floor(i / 4);
      const blue = on ? col < 2 && row < 2 : i === 0;
      const picked = on ? col === 3 : i === 2;
      tile(64 + col * 59, 81 + row * 59, picked ? gold : blue ? "#90cbff" : "#867698", picked ? "#79503c" : blue ? "#393c75" : uxInk);
    }
    local(on ? 120 : 91, on ? 137 : 108, () => stamp(shield, -7, -8), 0, on ? 5 : 2.5);
    local(on ? 209 : 150, 108, () => stamp(crystal, -5, -5), 0, 3);
    text("보호 슬롯", 364, 100, 16, cream);
    for (const y of [122, 187]) {
      tile(337, y, mint);
      ring(364, y + 22, 7, mint, 3);
      box(354, y + 22, 21, 15, mint, 2);
    }
    const move = ease(t, 0.45, 1.7);
    local(mix(205, on ? 268 : 209, move), mix(222, on ? 167 : 108, move), () => stamp(staff, -5, -14), 0, mix(2, on ? 5 : 1.6, move));
    return move < 1 ? "지팡이 넣기" : on ? "세로 세 칸" : "한 칸";
  }
];
P.autoSkill = [
  1.75,
  (t, on) => {
    field(false, true);
    const manual = on && t >= 0.6, hit = t >= 2.8, heal = manual ? 3.55 : 1.25;
    const hp = 0.88 - (hit ? 0.65 : 0) + (t >= heal ? manual ? 0.55 : 0.12 : 0);
    const slam = ease(t, 2.43, 2.8) - ease(t, 2.88, 3.25);
    unit(1, 115, 126, t, 2);
    unit(2, 83, 222, t, 2);
    unit(0, 235, 198, t, 2.75, { hp });
    foe(385 - slam * 69, 179, t, 1, 3.5);
    if (t >= heal && t < heal + 1.15) {
      label(manual ? "+55" : "+12", 235, 57 - 23 * (t - heal), mint, 31);
      for (let i = 0; i < 5; i++) {
        const x = 188 + i * 25, y = 207 - ((t - heal) * 80 + i * 39) % 97;
        box(x - 7, y - 2, 14, 5, mint);
        box(x - 2, y - 7, 5, 15, mint);
      }
    }
    portraits(1, 166, 263, manual ? [1, 2] : [1]);
    if (manual) {
      box(288, 274, 52, 18, mint, 3);
      text("수동", 314, 284, 14, uxInk);
      tap(314, 282, t - 0.6);
    }
    return t >= heal ? hit && !manual ? "치유 대기 중" : "치유 사용" : manual ? "치유 보류" : "자동 치유";
  }
];
P.combatText = [
  2.26,
  (t, on) => {
    field(false, true);
    const swing = ease(t, 1.68, 2.02) - ease(t, 2.13, 2.54);
    unit(2, 69, 211, t, 2);
    unit(0, 165, 167, t, 2.25, { hp: t < 1.86 ? 0.36 : 0.91 });
    unit(1, 246 + 39 * swing, 205, t, 2.25, { swing });
    foe(371, 181, t, t < 1.26 ? 1 : t < 2.02 ? 0.84 : 0.36, 3.25);
    if (on) {
      const rise = (at, str, x, y, color, size) => {
        const age = t - at;
        if (age < 0 || age >= 1.5) return;
        c.save();
        c.globalAlpha = 1 - ease(age, 1.1, 1.5);
        label(str, x, y - age * 29, color, size);
        c.restore();
      };
      rise(1.26, "42", 312, 68, "#fff", 24);
      rise(1.86, "+68", 165, 49, mint, 29);
      rise(2.02, "126", 394, 61, "#ffac36", 42);
    }
    portraits(1);
    return on ? "피해와 치유" : "체력 변화";
  }
];
P.dragCommand = [
  1.85,
  (t, on) => {
    field(true);
    const drag = ease(t, 0.55, 1.95), move = ease(t, 2.05, 3.35);
    const x = 83 + 98 * move, y = 193 - 92 * move;
    const selected = !on && t >= 0.55 && t < 3.55;
    oval(181, 101, 30, 10, uxInk);
    oval(181, 101, 27, 8, gold);
    oval(181, 101, 22, 5, "#987144");
    unit(0, 290, 117, t, 2);
    unit(2, x, y, t, 2, { walk: move > 0 && move < 1 });
    unit(1, 248, 210, t, 2, { swing: Math.max(0, Math.sin(5 * t)) });
    foe(372, 185, t, 1 - 0.12 * t, 3);
    portraits(selected ? 2 : 1);
    if (on && t >= 0.55 && t < 2.2) {
      const u = 86 + drag * 95, v = 163 - drag * 62;
      for (let i = 0; i < 8; i++) {
        const f = (i + t * 3 % 1) / 8;
        oval(mix(86, u, f), mix(163, v, f), 5, 5, uxInk);
        oval(mix(86, u, f), mix(163, v, f), 3, 3, gold);
      }
      ring(u, v, 17, uxInk, 6);
      ring(u, v, 17, cream, 3);
      oval(u, v, 6, 6, cream);
    } else if (!on) {
      tap(314, 253, t - 0.55);
      tap(181, 101, t - 1.95);
      tap(240, 253, t - 3.55);
    }
    return selected ? "힐러 조작 중" : move === 1 ? "힐러 대기" : on && drag > 0 ? "딜러 조작 중" : "딜러 선택";
  }
];
P.lootBeam = [
  2.5,
  (t, on) => {
    field(true);
    party(t, 145, 163);
    for (const [x, y, height, color] of [[221, 126, 82, "#ffffff"], [310, 178, 158, "#ffb415"], [392, 123, 102, "#439aff"]]) {
      oval(x, y, 20, 6, "#30213f66");
      if (on) {
        oval(x, y, 31, 9, color + "88");
        oval(x, y, 23, 5, cream);
        for (let i = 0; i < 12; i++) {
          const h = height / 12;
          c.globalAlpha = 1 - i / 12;
          box(x - 19, y - (i + 1) * h, 38, h + 1, color + "66");
          box(x - 11, y - (i + 1) * h, 22, h + 1, color);
          box(x - 3, y - (i + 1) * h, 6, h + 1, cream);
        }
        c.globalAlpha = 1;
        for (let j = 0; j < 9; j++) {
          const u = x + (j % 2 ? 1 : -1) * (14 + j * 7 % 16), v = y - (j * 37 + t * 32) % height;
          box(u - 2, v - 4, 4, 8, color);
          box(u - 4, v - 1, 8, 2, cream);
        }
      }
      local(x, y - 12, () => stamp(crystal, -5, -5), 0, 2);
    }
    portraits(0);
    return on ? "희귀도별 빛기둥" : "전리품 발견";
  }
];
P.battleSpeed = [
  2.63,
  (t, on) => {
    const fast = on && t >= 0.5, clock = Math.max(0, t - 0.5) * (fast ? 2 : 1);
    const count = Math.floor(clock);
    const age = clock - count - (count === 0 || clock % 1 > 0.71 ? 1 : 0);
    battle(clock, age, 1 - count * 0.11, true, false, false);
    if (on) {
      box(18, 20, 77, 38, uxInk, 7);
      for (const x of [27, 37]) path([x, 31, x + 9, 39, x, 47], gold);
      text(fast ? "×2" : "×1", 68, 40, 22, gold);
      tap(66, 39, t - 0.5);
    }
    return `공격 ${count}회`;
  }
];
P.sightline = [2.4, sightline];

P["root-motion"] = [3.5, (t, on) => {
  const roll = ease(t, .85, 2.95);
  const distance = on ? 2 * roll : 0;
  const x = 105 + distance * 135;
  const color = on ? gpMint : gpOrange;
  box(0, 0, 480, 300, shade(37, 254, "#101a27", "#273d50"));
  for (let i = -3; i <= 3; i++) {
    const mark = 240 + i * 67.5;
    path([mark, 38, mark, 200], "#375267", 1);
    path([mark, 200, mark, 211], gpSteel, 2);
    if (i % 2 === 0) gpLabel((1 + i / 2) + " m", mark, 229, gpSteel);
  }
  path([0, 200, 480, 200], gpSteel, 2);
  oval(x, 199, 41, 5, gpInk);
  if (distance) path([105, 200, x, 200], color, 4);
  oval(x, 200, 5, 5, color);
  local(x, 158, () => bot(0, 42, 0, 0, 1.4, color), tau * roll);
  const value = distance.toFixed(1) + " m";
  gpOverlay("앞구르기", on ? "Root motion ON" : "Root motion OFF", "캐릭터 이동 거리", value, !on);
  return value;
}];
