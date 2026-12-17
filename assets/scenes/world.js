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
function gdKart(x, y, angle, spin) {
  local(x, y, () => {
    oval(4, 5, 39, 22, "#233f5933");
    for (const a of [-24, 14]) for (const b of [-21, 12]) box(a, b, 14, 9, gdInk, 3);
    box(-35, -17, 70, 34, gdInk, 10);
    box(-32, -14, 64, 28, spin ? gdRed : gdSea, 8);
    box(-16, -13, 31, 26, gdInk, 6);
    box(-11, -10, 15, 20, spin ? "#ff9163" : "#54cbbf", 4);
    path([15, -5, 23, 0, 15, 5], gdPaper, 3);
    for (const v of [-10, 5]) box(26, v, 4, 5, gdPaper, 2);
    box(-35, -20, 8, 40, gdInk, 3);
    box(-33, -17, 3, 34, gdPaper);
  }, angle);
}
P.drift = [
  2.76,
  (t, on) => {
    const q = clamp((t - 0.24) / 4.08), slip = 42 * ease(q, 0.13, 0.5) * (1 - ease(q, 0.62, 0.99));
    const spin = on ? 0 : ease(q, 0.375, 0.92), yaw = q * 1.48;
    const turn = (u) => [133 + 191 * Math.sin(u), 281 - 191 * Math.cos(u)];
    const [x, y] = turn(yaw);
    gdPlan();
    for (const r of [138, 242]) {
      gdWall(35, 281 - r - 5, 96, 10);
      for (let i = 0; i < 13; i++) {
        const a = (i + 0.5) * 0.112;
        local(133 + r * Math.sin(a), 281 - r * Math.cos(a), () => gdWall(-0.053 * r, -5, 0.106 * r, 10), a);
      }
    }
    gdRoute(36, 90, 119);
    for (let i = 0; i < 26; i++) {
      const a = i * 0.057;
      path([...turn(a), ...turn(a + 0.034)], a < yaw ? gdSea : "#53778677", 3);
    }
    local(x, y, () => gdRoute(0, 0, 59), yaw);
    gdKart(x, y, yaw + (slip / 360 + spin * 1.5) * tau, spin > 0);
    gdNote("허용각 " + (on ? 55 : 30) + "°", 107, 185);
    gdNote(spin > 0 ? "스핀" : Math.round(slip) + "°", 107, 220, spin > 0 ? gdRed : gdSea);
    return spin > 0 ? "제어 상실" : q > 0.62 ? "방향 회복" : "코너 진입";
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
  3.64,
  (t, on) => {
    const rest = on && t >= 2.1 && t < 4.2;
    const tension = Math.min(1, 0.16 + 0.4 * t) - on * (0.76 * ease(t, 2.1, 4.2) - 0.41 * ease(t, 4.2, 5));
    gdPlan();
    for (const y of [42, 222]) {
      gdWall(36, y, 130, 12);
      gdWall(209, y, 235, 12);
    }
    gdWall(36, 60, 13, 157);
    for (const y of [97, 151, 205]) gdRoute(425, y - 10, 177, "#53778655");
    for (let i = 0; i < 15; i++) {
      const u = (t - i * 0.35) / 1.44;
      if (u < 0 || u > 1 || (on && i >= 6 && i < 12)) continue;
      const x = 419 - u * 276, y = 157 + ((i * 2) % 3 - 1) * 54 * (1 - u * u);
      if (x > 175) gdRoute(x - 19, y - 9, x - 53, gdRed);
      gdPawn(x, y, true, 0.78);
    }
    gdPawn(92, 163);
    gdNote("긴장도", 77, 266);
    for (let i = 0; i < 16; i++) box(121 + i * 13, 258, 10, 15, i < tension * 16 ? tension > 0.72 ? gdRed : gdSea : "#233f5933", 2);
    gdNote(rest ? "휴식" : "적 출현", 390, 266, rest ? gdSea : gdRed);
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
    const n = Math.min(p.n, Math.floor(t * 1.97));
    const chance = (i) => on ? 1 - (1 - p.per) ** i : p.per * i;
    const end = (i) => 51 + 310 * chance(i);
    gdPlan();
    gdWall(35, 39, 410, 12);
    gdWall(35, 221, 410, 12);
    for (let i = 1; i <= p.n; i++) {
      const x = 51 + (i - 1) * 54, color = i <= n ? gdRed : "#96a6a5";
      local(x, 87, () => {
        path([-19, -4, -10, -14, 10, -14, 19, -4, 0, 16], gdInk);
        path([-15, -4, -9, -11, 9, -11, 15, -4, 0, 12], color);
        path([-15, -4, -9, -11, 0, -11, -6, -4, 0, 12], i <= n ? "#ffbc56" : gdPaper);
        path([-15, -4, 15, -4], gdInk, 1.5);
      });
    }
    path([361, 136, 361, 198], gdRed, 2);
    gdNote("100%", 361, 209, gdRed);
    gdRoute(42, 186, 445, "#53778677");
    for (let i = 1; i <= n; i++) {
      const x = end(i - 1), w = end(i) - x;
      box(x, 176, w - 2, 21, gdInk, 2);
      box(x + 1, 177, w - 4, 16, i === n ? gdRed : gdSea, 2);
      box(x + 2, 178, w - 6, 3, gdPaper);
    }
    gdPawn(end(n), 163, false, 0.85);
    gdNote(n + "개 장착", 102, 267);
    gdNote(p.stat + "  " + Math.round(chance(n) * 100) + "%", 339, 267, chance(n) >= 1 ? gdRed : gdSea);
    return n + "개 장착";
  }
];
function gdCoin(x, y) {
  oval(x, y + 3, 15, 8, gdInk);
  oval(x, y + 1, 13, 8, gdRed);
  oval(x, y - 2, 13, 6, "#ffba55");
  oval(x, y - 2, 8, 4, gdPaper);
  oval(x, y - 2, 6, 3, "#ffba55");
}
P.sink = [
  4.4,
  (t, on) => {
    const n = Math.floor(t * 1.49), phase = t * 1.49 - n, total = 30 + (on ? 0 : n * 10);
    gdPlan();
    gdWall(132, 46, 216, 13);
    gdWall(132, 220, 216, 13);
    for (const x of [132, 335]) for (const y of [64, 174]) gdWall(x, y, 13, 40);
    gdPawn(65, 153);
    gdRoute(94, 141, 166);
    gdNote("보상 +10", 72, 86, gdSea);
    gdNote(on ? "수리 −10" : "수리 0", 405, 86, on ? gdRed : gdInk);
    if (on) gdRoute(314, 141, 412, gdRed);
    else gdWall(335, 110, 13, 58);
    for (let i = 0; i < total / 2; i++) gdCoin(168 + (i % 5) * 36, 193 - 12 * Math.floor(i / 5));
    gdCoin(98 + 77 * phase, 140 - 17 * Math.sin(phase * Math.PI));
    if (on) gdCoin(313 + 114 * phase, 140 - 17 * Math.sin(phase * Math.PI));
    gdNote("시중 골드  " + total, 240, 268, on ? gdSea : gdInk);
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
function gdCloak(x, y, rare) {
  local(x, y, () => {
    if (rare) star(0, 0, 43, "#ffbf5755", 10);
    const hem = [-15, -21, 0, -27, 15, -21, 29, 22, 0, 29, -29, 22, -15, -21];
    path(hem, gdInk, 6);
    path(hem, rare ? "#ffbf57" : "#95a8aa");
    path([-11, -13, -16, 19, 0, 23, 17, 19, 11, -13, 0, -6], rare ? gdRed : "#55727e");
    path([-14, -19, 0, -10, 14, -19], gdInk, 3);
    gem(0, -10, 6, rare ? gdSea : gdPaper);
    if (rare) star(19, -18, 11, gdPaper);
  });
}
P.gearFear = [
  3.6,
  (t, on) => {
    gdHall();
    const move = ease(t, 0.8, 2.9);
    for (const x of [82, 175]) {
      box(x - 40, 99, 80, 85, gdInk, 5);
      box(x - 37, 102, 74, 79, gdPaper, 4);
    }
    gdRoute(224, 142, 303);
    gdPawn(371, 177, false, 1.95);
    gdCloak(82 + (on ? 0 : move * 289), 142 + (on ? 0 : move * 21), true);
    gdCloak(175 + (on ? move * 196 : 0), 142 + (on ? move * 21 : 0), false);
    gdNote("창고", 129, 268);
    gdNote("출격", 371, 268, gdSea);
    return move < 1 ? "장비 선택" : on ? "낡은 망토" : "황금 망토";
  }
];
P.noReturn = [
  3.4,
  (t, on) => {
    gdPlan();
    for (const y of [40, 230]) gdWall(34, y, 412, 10);
    gdWall(124, 135, 216, 10);
    for (const y of [58, 134]) gdWall(223, y, 14, 22);
    if (on) {
      gdWall(223, 80, 14, 54);
      for (const y of [88, 106, 124]) path([239, y - 6, 249, y, 239, y + 6], gdRed);
    } else {
      for (const y of [93, 119]) path([205, y, 256, y], gdInk, 4);
      for (let x = 210; x <= 253; x += 10) path([x, 93, x, 119], gdInk, 3);
    }
    gdNote("탈출", 77, 106, gdSea);
    gdChest(400, 103, 3, 0.69);
    gdPawn(231, 207, true, 0.89);
    const x = 167 + 146 * ease(t, 0.45, 1.6);
    gdPawn(x, 119 - (on ? 23 : 0) * Math.sin(Math.PI * ease(t, 0.45, 1.6)), false, 0.94);
    if (t > 1.65) {
      c.lineDashOffset = -t * 20;
      if (on) {
        c.setLineDash([7, 5]);
        path([336, 114, 380, 150, 380, 193, 261, 193], gdRed, 3);
        path([201, 193, 77, 193, 77, 128], gdRed, 3);
        c.setLineDash([]);
        arrow(285, 193, 260, 193, gdRed);
        arrow(77, 153, 77, 128, gdRed);
      } else gdRoute(280, 106, 108);
    }
    gdNote(on ? "일방통행 · 아래로 우회" : "사다리 · 바로 귀환", 240, 269, on ? gdRed : gdSea);
    return t < 1.65 ? "보물방 진입" : "귀환 경로";
  }
];
P.pushLuck = [
  3.2,
  (t, on) => {
    gdPlan();
    for (const y of [40, 227]) gdWall(34, y, 412, 12);
    for (const y of [58, 176]) gdWall(294, y, 12, 45);
    const pulse = 2 * Math.sin(5 * t);
    gdPawn(194, 158, false, 1.05);
    gdNote("탈출", 78, 140, gdSea);
    if (on) gdRoute(161, 140, 107);
    gdRoute(227, 140, 331, on ? gdRed : gdSea);
    gdPawn(363, 153, true);
    for (let i = 0; i < 2; i++) gem(389 + 31 * i, 90 + pulse, 13, "#ffa537");
    const x = on ? 194 : 78;
    for (let i = -1; i <= 1; i++) gem(x + i * 32, 84, 13, gdSea);
    gdNote(on ? "가방 3개" : "창고 3개", x, 199, on ? gdRed : gdSea);
    gdNote(on ? "지금 탈출 3개    /    한 방 더 0개 또는 5개" : "한 방 더 가도 최소 3개", 240, 269);
    return on ? "탈출할까?" : "다음 방으로";
  }
];
P.secureSlots = [
  3.6,
  (t, on) => {
    gdHall();
    const loss = ease(t, 1.5, 2.6);
    for (let i = 0; i < 4; i++) {
      const x = 87 + 102 * i, safe = on && i >= 2;
      box(x - 43, 94, 86, 86, safe ? gdSea : gdInk, 7);
      box(x - 39, 98, 78, 78, safe ? "#d4efe0" : gdPaper, 5);
      if (safe || loss < 1) gem(x, 137, 24 * (safe ? 1 : 1 - loss), i >= 2 ? "#ff9b23" : "#6fa7b3");
      if (safe) {
        box(x - 10, 82, 20, 21, gdInk, 9);
        box(x - 6, 86, 12, 13, gdPaper, 6);
        box(x - 14, 94, 28, 18, gdSea, 4);
        oval(x, 103, 3, 4, gdPaper);
      } else if (loss > 0) {
        const d = loss * 17;
        for (const dir of [-1, 1]) path([x - d, 137 - dir * d, x + d, 137 + dir * d], gdRed, 5);
      }
    }
    gdNote("일반 가방", on ? 138 : 240, 204);
    if (on) gdNote("보호 슬롯", 342, 204, gdSea);
    gdNote(loss < 1 ? "보석 4개" : on ? "전멸 후 2개" : "전멸 후 0개", 240, 268, loss && !on ? gdRed : gdInk);
    return loss ? "탈출 실패" : "전리품 정리";
  }
];
function gdFocus(x, y, u, v, t, color) {
  const a = Math.atan2(v - y, u - x), distance = Math.hypot(v - y, u - x);
  local(x, y, () => {
    c.lineDashOffset = -t * 24;
    gdRoute(33, 0, distance - 35, color);
  }, a);
  const r = 30 + Math.sin(t * 6) * 2;
  for (const dx of [-1, 1]) for (const dy of [-1, 1])
    path([u + dx * r, v + dy * 18, u + dx * r, v + dy * r, u + dx * 18, v + dy * r], color, 3);
}
P.aggro = [
  3.6,
  (t, on) => {
    gdHall();
    const taunt = t > 1.6;
    gdFocus(381, 141, 118, taunt && on ? 99 : 185, t, gdRed);
    gdPawn(381, 159, true, 1.22);
    gdPawn(118, 112, false, 0.89);
    gdPawn(118, 198, false, 0.89);
    gdNote("탱커", 59, 99);
    gdNote("힐러", 59, 185);
    if (on) {
      gdNote(taunt ? "80" : "0", 182, 84, gdSea);
      gdNote("30", 182, 204, gdSea);
    }
    gdNote(taunt ? "탱커 도발" : "첫 만남", 118, 268, gdSea);
    gdNote(taunt && on ? "탱커 추적" : "힐러 추적", 381, 268, gdRed);
    return on ? "위협도 비교" : "첫 대상 고정";
  }
];
P.targetPriority = [
  3.1,
  (t, on) => {
    gdHall();
    gdFocus(81, 143, on ? 387 : 259, on ? 106 : 176, t, gdSea);
    gdPawn(81, 158);
    gdPawn(259, 190, true, 0.95);
    gdPawn(387, 120, true, 0.9);
    gdNote("경비병", 259, 87);
    gdNote("적 힐러", 387, 171);
    if (!on) {
      const heal = (t * 0.85) % 1;
      text("+", 350 - 54 * heal, 127 + 30 * heal, 28, gdSea, 900);
    }
    gdNote("딜러", 81, 268, gdSea);
    gdNote(on ? "힐러 우선" : "가까운 적 우선", 327, 268);
    return "자동 공격";
  }
];
P.partySynergy = [
  3.5,
  (t, on) => {
    gdPlan();
    for (const x of [40, 355]) for (const y of [40, 229]) gdWall(x, y, 85, 12);
    const pull = on ? ease(t, 0.55, 1.8) : 0, cast = ease(t, 2, 2.6);
    gdPawn(82, 156);
    gdNote("딜러", 82, 192);
    gdPawn(199, 156);
    gdNote("탱커", 199, 192);
    if (cast) {
      const r = 71 * cast;
      oval(312, 143, r, r, "#ec592a33");
      c.beginPath();
      c.arc(312, 143, r, 0, tau);
      c.strokeStyle = gdRed;
      c.lineWidth = 3;
      c.stroke();
      for (let i = 0; i < 8; i++) local(312, 143, () => path([r - 7, -5, r - 14, 0, r - 7, 5], gdRed), i * tau / 8);
    }
    for (const dir of [-1, 1]) {
      const x = 414 - pull * 82, y = 143 + dir * (51 - pull * 25);
      if (pull && !cast) arrow(414, 143 + dir * 51, 359, 143 + dir * 36, gdSea);
      gdPawn(x, y + 11, true, 0.76);
    }
    gdPawn(289, 154, true, 0.76);
    gdNote(cast ? (on ? "3명 적중" : "1명 적중") : on ? "끌어모으기" : "대기", 240, 268, cast ? gdRed : gdInk);
    return cast ? "범위 공격" : "자리 잡기";
  }
];
