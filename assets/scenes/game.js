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
  check,
  cross,
  gem,
  burst
} from "../illustrations.js";

export const P = {};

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
export function chest(x, y, level = 1) {
  local(x, y, () => {
    box(-28, -36, 56, 36, ink, 5);
    box(-25, -33, 50, 30, level > 1 ? orange : muted, 4);
    box(-25, -21, 50, 5, ink);
    box(-6, -24, 12, 14, paper, 2);
    box(-2, -20, 4, 6, ink);
    if (level >= 3) {
      gem(0, -50, 13);
      star(-29, -49, 8, paper);
      star(27, -38, 6, paper);
    }
  });
}
P.jump = [
  2.52,
  (t, on, p) => {
    const edge = 1.4,
      press = 2.05,
      age = Math.max(0, t - press),
      jumped = p.grace >= 5;
    const x = Math.min(403, 50 + 79 * t);
    const q = clamp(age / 1.88);
    const y =
      jumped && age > 0
        ? 205 - 95 * 4 * q * (1 - q) + 6 * (1 - q)
        : 205 + Math.min(190, 15 * Math.max(0, t - edge) ** 2 + age * age * 86);
    landscape();
    ledge(0, 205, 146);
    ledge(334, 205, 150);
    box(146, 205, 188, 95, "#141d1b");
    if (on) {
      path([161, 205, 243, 205], orange, 4);
      text("8 F", 204, 228, 19, light);
    }
    if (t >= edge) {
      c.setLineDash([4, 5]);
      path([161, 86, 161, 206], paper, 2);
      c.setLineDash([]);
      pill("발판 끝", 93, 84);
    }
    if (t >= press) {
      path([212, 116, 212, 195], "#f6f1df88", 2);
      pill("+5 F  점프", 93, 132, ink, orange);
      if (jumped)
        for (let i = 0; i < q * 20; i++) {
          const a = i / 20;
          oval(212 + 148 * a, 205 - 380 * a * (1 - a) + 6 * (1 - a), 3, 3, light);
        }
    }
    bot(x, y, t < edge || t > 3.95 ? Math.sin(t * 17) : 0.7);
    return t < edge ? "달리기" : t < press ? "공중" : jumped ? "점프 허용" : "입력 무시";
  }
];
P.strafe = [
  3.66,
  (t, on) => {
    grid();
    const f = ease(t, 0.5, 4),
      q = clamp((f - 0.18) / 0.82);
    box(180, 215, 145, 85, grey, 9);
    box(21, 24, 137, 100, grey, 9);
    box(35, 38, 109, 72, panel, 5);
    text("착지", 89, 74, 22, paper);
    box(284, 28, 170, 90, ink, 9);
    text("←  왼쪽 입력", 369, 54, 19, f > 0.18 ? orange : muted);
    text((on ? 12 + Math.round(q * 4) : 12) + " m/s", 369, 91, 26, paper);
    const X = (a) => 252 - (on ? 165 * a * a : 0);
    const Y = (a) => 219 - 142 * a;
    for (let i = 0; i <= 20 * q; i++) oval(X(i / 20), Y(i / 20), 3, 3, light);
    const x = X(q),
      y = Y(q) + 35 * (1 - clamp(f / 0.18));
    oval(x, y, 21, 10, "#14161988");
    if (on || t < 3.85) bot(x, y + 18 - Math.sin(q * Math.PI) * 23, 0.6, -0.25 * q * on, 1 + 0.45 * Math.sin(q * Math.PI));
    else cross(x, y);
    return t < 1.4 ? "도약" : q < 1 ? "공중 이동" : on ? "착지" : "발판 이탈";
  }
];
P.momentum = [
  3.42,
  (t, on) => {
    const a = clamp((t - 1.35) / 0.93),
      b = clamp((t - 2.28) / 1.1),
      d = clamp((t - 3.38) / 1.6);
    const lost = 0.93 * (a - (a * a) / 2) + 1.1 * (b - (b * b) / 2) + 1.6 * (d - (d * d) / 2);
    const x = Math.min(437, 37 + 81 * t + (on ? 16.2 * Math.max(0, t - 1.35) : -81 * lost));
    const speed = on ? (t >= 1.35 ? 12 : 10) : 10 * (t < 1.35 ? 1 : t < 2.28 ? a : t < 3.38 ? b : d);
    landscape(t * 22);
    ledge(0, 218, 480);
    box(425, 106, 5, 112, paper);
    path([430, 106, 471, 122, 430, 138], orange);
    const slide = t >= 1.35 && t < 2.28;
    if (on && a > 0) for (let i = 0; i < 3; i++) box(x - 80, 190 - 110 * 4 * b * (1 - b) + i * 8, 50 - i * 9, 2, light);
    bot(x, 218 - 110 * 4 * b * (1 - b), Math.sin(t * 14), slide ? -0.9 : 0, slide ? 0.76 : 1);
    pill(speed.toFixed(1) + " m/s", 87, 45);
    meter(40, 264, 400, speed / 12);
    return slide ? "슬라이드" : t < 1.35 ? "달리기" : b < 1 ? "점프" : "착지";
  }
];
P.burden = [
  4.1,
  (t, on) => {
    const n = [1, 2, 3].filter((v) => t >= v).length;
    const x = 45 + 84 * t - (on ? 60 * Math.max(0, t - 2) : 0);
    landscape();
    ledge(0, 236, 480);
    for (let i = n; i < 3; i++) gem(i === 2 && on ? 237 : 129 + 84 * i, 208, 18);
    const slow = on && n >= 2;
    bot(x, 236, Math.sin(slow ? 2 * t + 24 : 14 * t), slow ? 0.24 : 0, 1.2);
    for (let i = 0; i < n; i++) box(x - 35, 215 - i * 17, 24, 15, light, 3);
    pill(20 + 20 * n + " / 50 kg", 105, 50);
    meter(206, 43, 223, (20 + 20 * n) / 50, n >= 2 ? orange : paper);
    text(slow ? "2.4 m/s" : "8.4 m/s", 240, 272, 23, paper);
    return n >= 2 ? "한도 초과" : "짐 줍기";
  }
];
P.invisible = [
  1.5,
  (t, on) => {
    landscape();
    ledge(0, 231, 158);
    ledge(158, 185, 117);
    ledge(349, 185, 140);
    const x = 43 + 94 * Math.max(0, t - (on ? 0 : 1.85));
    const q = clamp((x - 113) / 97),
      v = clamp((x - 242) / 142);
    bot(x, 231 - 46 * q - 76 * 4 * q * (1 - q) - 82 * 4 * v * (1 - v), Math.sin(t * 14));
    if (!on && t < 1.85) {
      box(62, 39, 356, 132, ink, 14);
      text("장애물 넘기", 240, 77, 25, paper);
      pill("SPACE", 160, 125, ink, orange);
      text("점프하세요", 301, 125, 22, paper);
    }
    if (on) {
      gem(162, 61);
      gem(314, 56);
    }
    return x < 113 ? (on ? "낮은 턱" : "설명 창") : x < 242 ? "첫 점프" : "응용";
  }
];
P.softlock = [
  4.14,
  (t, on) => {
    landscape();
    ledge(0, 207, 225);
    ledge(304, 207, 176);
    box(332, 200, 63, 7, orange);
    box(405, 91, 56, 116, ink);
    const push = ease(t, 0.5, 1.82),
      lost = ease(t, 1.82, 2.52),
      reset = on && t >= 2.83;
    const solved = reset && t > 4;
    if (!solved) {
      for (let i = 0; i < 4; i++) box(410 + i * 13, 91, 7, 116, grey);
      pill("잠김", 428, 64);
    } else box(409, 95, 48, 112, orange);
    bot(reset ? 65 + 250 * ease(t, 3, 4) : 68 + 131 * push, 207, Math.sin(14 * t));
    const x = reset ? 114 + 246 * ease(t, 3, 4) : 117 + 145 * push;
    const y = reset ? 200 - 89 * Math.sin(Math.PI * ease(t, 3, 4)) : 207 + 156 * lost;
    box(x - 23, y - 46, 46, 46, orange, 4);
    path([x - 18, y - 40, x + 18, y - 5, x + 18, y - 40, x - 18, y - 5], ink, 4);
    text(solved ? "발판 작동" : "무게 발판", 370, 251, 20, paper);
    return solved ? "문 열림" : reset ? "상자 복구" : lost > 0 ? "상자 추락" : "밀기";
  }
];
P.deadzone = [
  3.65,
  (t, on, p) => {
    const release = ease(t, 0.54, 1.3);
    const input = mix(0.78, p.rest, release),
      v = clamp((input - (p.zone || 0)) / (1 - (p.zone || 0)));
    landscape();
    ledge(0, 239, 480);
    const x = 178 + Math.min(1.3, t) * 65 + (on ? 0 : Math.max(t - 1.3, 0) * 39);
    box(262, 187, 2, 52, light);
    bot(x, 239, v ? Math.sin(t * 9) : 0);
    oval(98, 113, 77, 77, ink);
    ring(98, 113, 61, grey, 2);
    if (on) ring(98, 113, 18, orange, 4);
    oval(98 + input * 80, 113, 12, 12, paper);
    pill("입력 " + Math.round(input * 100) + "%", 291, 56);
    pill("출력 " + Math.round(v * 100) + "%", 291, 103, ink, orange);
    return release < 1 ? "조작 중" : on ? "정지" : "표류";
  }
];
P.buffer = [
  3.2,
  (t, on, p) => {
    const f = Math.min(p.frames, Math.floor(t * 5)),
      pressed = f >= p.press,
      ready = f >= p.lock;
    const queued = on && pressed && !ready;
    const second = ready && on;
    landscape();
    ledge(0, 189, 480);
    const a = ease(f, 0, 6),
      b = second ? ease(f, 12, 16) : 0;
    bot(97 + 107 * a + 110 * b, 189, Math.sin(f), ready ? b * 0.4 : (1 - a) * 0.4, 1.28);
    if (pressed) pill(queued ? "입력 보관" : second ? "연속 동작" : "입력 소멸", 244, 50, ink, orange);
    for (let i = 0; i < p.frames; i++) {
      box(30 + i * 21, 223, 18, 20, i < p.lock ? grey : panel, 2);
      if (i === p.press || (i === p.lock && on)) box(30 + i * 21, 223, 18, 20, orange, 2);
    }
    box(29 + Math.min(19, f) * 21, 217, 3, 33, paper);
    text("8 F 입력", 157, 272, 20, light);
    text("12 F 실행 가능", 346, 272, 20, paper);
    return !ready ? "동작 중" : second ? "즉시 실행" : "대기";
  }
];

function health(value, x = 35, y = 34) {
  box(x - 10, y - 15, 183, 44, ink, 8);
  meter(x, y, 102, value / 100, orange, 14, grey);
  text(value, x + 137, y + 8, 21, paper);
}
function hazard(t, on, kind) {
  const elapsed = t - 2.6,
    hit = elapsed >= 0,
    roll = kind === "roll",
    warn = kind === "warn";
  const q = ease(t, 1.72, 3.46);
  const x = roll ? 100 + 280 * q : 240 + (warn && on ? 147 * ease(t, 2, 2.61) : 0);
  const evade = (warn || roll) && on;
  const hp = !hit || evade ? 100 : warn || roll ? 65 : on ? 1 : 0;
  landscape();
  ledge(0, 232, 480);
  if (warn && on && t >= 2 && !hit) {
    oval(240, 227, 101, 20, "#ff894279");
    meter(139, 233, 202, (t - 2) / 0.6);
    pill("!", 240, 107, ink, orange, 27);
  }
  if (roll) {
    const safe = on && t > 1.9 && t < 3.1;
    if (safe) ring(x, 200, 41, light, 4);
    local(x, 200, () => bot(0, 31, 0, 0, 1, safe ? paper : orange), q * tau);
    const a = 520 - 107 * t;
    oval(a, 196, 18, 18, orange);
    path([a + 9, 190, a + 69, 196, a + 10, 202], light);
    box(65, 266, 350, 6, grey);
    if (on) box(198, 262, 84, 14, orange, 4);
    box(62 + 70 * t, 257, 6, 24, paper);
  } else {
    if (hp) bot(x, 232, 0, hit && !evade ? -0.32 : 0, 1.28);
    else local(x, 228, () => bot(0, 0), -1.45);
    const y = -70 + 239 * ease(t, 2.48, 2.6) - 239 * ease(t, 2.72, 3.3);
    path([191, y - 98, 289, y - 98, 289, y, 240, y + 48, 191, y], ink);
    path([198, y - 14, 240, y + 25, 282, y - 14], orange, 7);
    if (hit && !evade) pill(warn ? "−35" : "−120", 297, 98);
  }
  if (hit && elapsed < 0.5 && !(roll && on)) burst(240, 200, 114, elapsed * 2);
  health(hp);
  return !hit
    ? roll && on && t > 1.9
      ? "무적"
      : warn && on && t >= 2
        ? "경고"
        : "접근"
    : evade
      ? "피해 없음"
      : hp
        ? "생존"
        : "탈락";
}
P.window = [2.68, (t, on) => hazard(t, on, "roll")];
P.oneshot = [3.44, (t, on) => hazard(t, on, "hp")];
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
P.hud = [
  3.4,
  (t, on) => {
    landscape(48 * t);
    const x = 96 + 250 * ease(t, 0.4, 4.5),
      y = 220 + 4 * Math.sin(t * 13);
    ledge(0, 220, 480);
    bot(x, y, Math.sin(t * 13), 0, 2);
    box(x - 46, y - 82, 67, 48, ink, 10);
    box(x - 40, y - 75, 55, 34, panel, 6);
    const hp = t < 1.55 ? 100 : t < 2.75 ? 65 : 30;
    if (on) meter(x - 36, y - 66, 47, hp / 100, orange, 15);
    else health(hp);
    for (const at of [1.55, 2.75]) if (t >= at && t < at + 0.44) burst(x, y - 62, 85, (t - at) / 0.44);
    text(on ? "장비에 붙은 게이지" : "화면에 고정된 게이지", 240, 266, 21, paper);
    return "체력 " + hp;
  }
];
P.safearea = [
  3.58,
  (t, on) => {
    landscape();
    ledge(0, 233, 480);
    bot(250, 233, Math.sin(t * 8));
    const k = ease(t, 1, 2.7) - ease(t, 4, 4.75);
    const margin = on ? 60 : 13;
    health(75, margin, margin + 4);
    pill("860", 427 - (on ? 54 : 0), margin + 10);
    for (const s of [0, 1]) {
      box(s ? 480 - 45 * k : 0, 0, 45 * k, 300, ink);
      box(0, s ? 300 - 38 * k : 0, 480, 38 * k, ink);
    }
    c.setLineDash([7, 5]);
    path([47, 40, 433, 40, 433, 260, 47, 260, 47, 40], orange, 2);
    c.setLineDash([]);
    return k > 0.96 ? "화면 잘림" : "안전 영역";
  }
];
P.offscreen = [
  2.3,
  (t, on) => {
    const x = 767 - t * 99,
      y = 140 - 62 * Math.sin(1.8 * t);
    landscape();
    ledge(0, 230, 480);
    bot(169, 230);
    drone(x, y);
    if (on && x > 480) {
      const v = 186 + ((y - 186) * 276) / (x - 169);
      local(
        445,
        v,
        () => {
          path([-15, -20, 20, 0, -15, 20, -8, 0], ink);
          path([-10, -14, 15, 0, -10, 14, -5, 0], orange);
        },
        Math.atan2(y - 186, x - 169)
      );
      pill(Math.round((x - 480) / 10) + " m", 396, v - 38);
    }
    return x > 480 ? "화면 밖" : "진입";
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
function reticle(x, y) {
  ring(x, y, 12, paper, 2);
  for (let i = 0; i < 4; i++) local(x, y, () => path([16, 0, 25, 0], paper, 3), (i * tau) / 4);
}
P.assist = [
  3.52,
  (t, on) => {
    landscape();
    const u = ease(t, 0.3, 4.1),
      x = 195 + 112 * u,
      y = 126 + 34 * Math.cos(4 * u);
    const pull = on * ease(u, 0.3, 0.6);
    drone(x, y);
    reticle(mix(49 + 383 * u, x, pull), mix(140, y, pull));
    box(0, 225, 480, 75, ink);
    text("스틱 입력", 89, 261, 21, paper);
    meter(163, 255, 262, u);
    return pull > 0.8 ? "표적 추적" : "이동";
  }
];
P.magnet = [
  3.38,
  (t, on) => {
    grid();
    drone(382, 103);
    reticle(394, 179);
    const q = ease(t, 0.65, 3.45);
    const Y = (u) => 179 - on * 76 * ease(u, 0.53, 1);
    c.setLineDash([6, 7]);
    path([55, 179, 394, 179], muted, 2);
    c.setLineDash([]);
    for (let i = 0; i < q * 48; i++) oval(55 + (i * 327) / 48, Y(i / 48), 3, 3, light);
    oval(55 + 327 * q, Y(q), 10, 10, orange);
    if (q === 1 && on) ring(382, 103, 42, orange);
    text("조준점 고정", 382, 237, 20, paper);
    return q < 1 ? "이동" : on ? "명중" : "빗나감";
  }
];
P.favor = [
  3.48,
  (t, on) => {
    grid();
    const pass = ease(t, 1.41, 2.82),
      rewind = on * ease(t, 2.83, 3.5);
    const x = 212 + 147 * (pass - rewind);
    box(25, 192, 430, 5, grey);
    drone(x, 128);
    if (t >= 1.41) {
      ring(212, 128, 50, light, 2);
      if (pass === 1 && on) {
        c.globalAlpha = 0.32;
        drone(359, 128);
        c.globalAlpha = 1;
        arrow(349, 63, 227, 63, orange);
      }
      reticle(212, 128);
    }
    pill("입력 시점", 108, 256);
    pill("서버 도착", 372, 256);
    meter(105, 219, 270, pass, orange, 5, grey);
    oval(105 + 270 * pass, 221, 8, 8, paper);
    return pass < 1 ? "전송 중" : rewind === 1 ? "과거 위치 판정" : on ? "되감기" : "현재 위치 판정";
  }
];
function feedback(t, on, full) {
  landscape();
  const n = Math.floor(clamp((t - 0.38) / 3.8) * 3);
  const dt = t - (0.38 + (n * 3.8) / 3),
    hit = n > 0 && dt < 0.72;
  const x = 240 + (hit && on && full ? 24 * (1 - ease(dt, 0, 0.4)) : 0);
  drone(x, 146, hit && on && full ? -0.35 * (1 - dt / 0.72) : 0);
  if (full) health(100 - 23 * n);
  reticle(240, 146);
  if (hit && on) {
    for (let i = 0; i < 4; i++) local(240, 146, () => path([30, 0, 50, 0], light, 6), tau / 8 + (i * tau) / 4);
    if (full) pill("−23", 308, 107 - dt * 55, ink, orange);
  }
  for (let i = 0; i < 3; i++) {
    const x = 150 + 90 * i;
    ring(x, 261, 18, grey);
    if (i < n && on) check(x, 261);
    else text(i < n ? "?" : i + 1, x, 261, 19, paper);
  }
  return hit && on ? "명중" : n + " / 3";
}
P.confirm = [3.17, (t, on) => feedback(t, on, true)];
P.hitmarker = [3.17, (t, on) => feedback(t, on, false)];
function redundantMark(x, y, triangle, color) {
  if (triangle) {
    path([x, y - 16, x + 16, y + 12, x - 16, y + 12], ink);
    path([x, y - 10, x + 11, y + 9, x - 11, y + 9], color);
  } else {
    oval(x, y, 13, 13, ink);
    oval(x, y, 10, 10, color);
  }
}
P.redundant = [
  3.4,
  (t, on) => {
    const fade = ease(t, 1.53, 2.58), move = ease(t, 0.25, 4.64);
    const color = (enemy) => {
      const rgb = enemy ? [255, 125, 57] : [97, 221, 115];
      return "rgb(" + rgb.map((v, i) => mix(v, [231, 201, 99][i], fade)).join(",") + ")";
    };
    box(0, 0, 480, 300, "#192120");
    c.save();
    c.beginPath();
    c.roundRect(10, 10, 460, 226, 11);
    c.clip();
    box(0, 0, 480, 240, "#39443f");
    for (let i = 0; i < 7; i++) {
      ring(4, 239, 48 + i * 11, "#596256", 1);
      ring(443, 2, 65 + i * 10, "#596256", 1);
    }
    for (let x = 0; x < 480; x += 40) box(x, 0, 1, 240, "#f2ecd811");
    for (let y = 0; y < 240; y += 40) box(0, y, 480, 1, "#f2ecd811");
    const river = [180, -10, 257, 68, 257, 94, 205, 146, 205, 196, 260, 251];
    c.lineJoin = "round";
    path(river, "#81918a", 41);
    path(river, "#203539", 36);
    path(river, "#2d484a", 28);
    for (const road of [[0, 97, 84, 97, 132, 145, 276, 145, 359, 62, 483, 62], [113, 0, 166, 53, 345, 53, 345, 248], [93, 243, 93, 184, 132, 145, 132, 0]]) {
      path(road, "#26312f", 19);
      path(road, "#687065", 14);
      path(road, "#a2a18a", 1);
    }
    for (const [x, y, w, h] of [[33, 32, 50, 22], [66, 54, 17, 23], [38, 121, 32, 27], [157, 76, 30, 47], [187, 76, 20, 14], [112, 184, 51, 18], [278, 9, 43, 22], [261, 169, 21, 47], [282, 196, 35, 20], [385, 92, 57, 21], [385, 113, 19, 24], [365, 181, 29, 34], [405, 181, 42, 34]]) {
      box(x + 3, y + 5, w, h, "#1b2522");
      box(x, y, w, h, "#939887");
      box(x + 3, y + 3, w - 6, h - 6, "#535f54");
    }
    for (const [x, y, dx, dy, enemy] of [[59, 97, 41, 15, 1], [166, 53, 43, 0, 0], [345, 97, 0, -45, 1], [93, 204, 39, -59, 0], [241, 145, 42, -7, 1], [429, 158, -49, 0, 0]]) {
      redundantMark(x + dx * move, y + dy * move, on && enemy, color(enemy));
    }
    c.restore();
    for (const enemy of [0, 1]) {
      const x = enemy ? 143 : 43;
      redundantMark(x, 267, on && enemy, color(enemy));
      text(enemy ? "적" : "아군", x + (enemy ? 33 : 42), 268, 19, paper);
    }
    text(fade === 0 ? "원래 색" : fade < 1 ? "색 차이 줄이기" : "같은 색으로 보기", 370, 268, 18, muted);
    return fade === 0 ? "색 구분" : fade < 1 ? "색 변화" : on ? "모양으로 구분" : "구분 불가";
  }
];
P.objectpool = [
  3.4,
  (t, on) => {
    grid();
    text("총알 발사", 240, 40, 22, paper);
    const shots = Math.max(0, Math.min(8, Math.floor((t - 0.5) / 0.3) + 1));
    const slots = on ? 4 : 8;
    for (let i = 0; i < slots; i++) {
      const x = on ? 120 + i * 80 : 66 + i * 49;
      const w = on ? 60 : 38;
      let live = false;
      if (on) {
        for (let k = shots - 1; k >= 0; k--) {
          if (k % 4 === i) {
            live = t - (0.5 + 0.3 * k) < 0.7;
            break;
          }
        }
      } else live = i < shots;
      box(x - w / 2, 96, w, 56, live ? orange : "#3b443e", 8);
    }
    const gc = !on && t > 2.8;
    if (gc) text("GC 멈춤", 240, 178, 20, orange);
    box(60, 205, 360, 58, ink, 9);
    text("새로 할당", 150, 234, 19, paper);
    text((on ? Math.min(shots, 4) : shots) + "회", 340, 234, 21, orange);
    return gc ? "프레임 멈춤" : shots ? "발사 " + shots : "대기";
  }
];
P.deltatime = [
  1.6,
  (t, on, p) => {
    grid();
    text("달리기 4초", 240, 36, 21, paper);
    const lanes = [
      ["30 FPS", 1],
      ["120 FPS", 4]
    ];
    for (const [i, [label, speed]] of lanes.entries()) {
      const y = 92 + i * 78;
      text(label, 86, y - 26, 19, light);
      box(60, y, 360, 4, muted, 2);
      const v = p.scaled ? clamp(t / 4) : clamp((t / 4) * speed);
      box(60 + 330 * v, y - 22, 30, 36, v >= 1 ? orange : paper, 6);
      if (v >= 1) text("도착", 405, y - 40, 19, orange);
    }
    box(60, 232, 360, 44, ink, 9);
    text(p.scaled ? "이동 = 속도 × 프레임 간격" : "이동 = 프레임마다 +2", 240, 254, 20, paper);
    return p.scaled ? (t >= 4 ? "동시에 도착" : "같은 속도") : t >= 1 ? "120 FPS가 4배 빠름" : "달리는 중";
  }
];
